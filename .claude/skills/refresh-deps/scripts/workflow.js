export const meta = {
  name: 'refresh-deps',
  description: 'Orchestrated dependency + shadcn refresh: workers research and implement, an orchestrator model plans, reviews and steers each batch',
  whenToUse: 'Launched by the refresh-deps skill after the drift snapshot shows majors, held packages to re-check, or shadcn changes',
  phases: [
    { title: 'Research', detail: 'parallel read-only researchers; majors tested in private scratch clones' },
    { title: 'Plan', detail: 'orchestrator turns research into ordered, isolated upgrade batches' },
    { title: 'Implement', detail: 'per batch: worker implements -> orchestrator re-verifies and approves | revises | defers' },
    { title: 'Finalize', detail: 'worker: docs + clean install + gates + smoke; orchestrator: final sign-off' },
  ],
}

// args: {
//   repo, branch, scratch,            absolute repo path, working branch, scratch dir outside the repo
//   drift, baseline,                  text: drift.mjs output, baseline gate summary
//   userRequest,                      the user's words (verbatim)
//   skipAreas?: string[],             research area keys with nothing to do
//   orchestratorModel?: 'fable',      plans / reviews / signs off
//   workerModel?: 'opus',             researches / implements
// }
const A = args || {}
const missingArgs = ['repo', 'branch', 'scratch', 'drift', 'baseline', 'userRequest'].filter(k => !A[k])
if (missingArgs.length) throw new Error(`refresh-deps workflow: missing args: ${missingArgs.join(', ')}`)
const ORCH = A.orchestratorModel || 'fable'
const WORKER = A.workerModel || 'opus'
const KNOWN = `${A.repo}/.claude/skills/refresh-deps/references/known-state.md`
const SCRIPTS = `${A.repo}/.claude/skills/refresh-deps/scripts`

const COMMON = `
Repository: ${A.repo} (git branch ${A.branch}). npm + package-lock.json. Stack: see CLAUDE.md.
Baseline before any change: ${A.baseline}
Gates: npm run lint · npm run type-check · npm test · npm run build. CI (.github/workflows/ci.yml) runs npm ci + those four on ubuntu, Node 24.
REQUIRED READING before you act: ${KNOWN}. It records what previous refreshes proved: held packages with exit conditions, pins that must stay, things that must not come back, coupled upgrades, shadcn rules (never init / add --all / add chart / add calendar; 8 locally fixed files never overwritten; cn import seam), and CLI gotchas. Treat its claims as facts to re-verify, not to rediscover from scratch; if you find one is now obsolete, say so explicitly with evidence.
`.trim()

const DRIFT = `Drift snapshot (direct deps; latest = npm dist-tag latest; plus shadcn registry coverage):\n${A.drift}`

// ---------------- Schemas ----------------
const RESEARCH_SCHEMA = {
  type: 'object',
  properties: {
    area: { type: 'string' },
    packages: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' }, current: { type: 'string' }, latest: { type: 'string' },
      bump: { type: 'string', enum: ['patch', 'minor', 'major', 'none'] },
      breaking_changes: { type: 'string' },
      repo_impact: { type: 'string', description: 'files in THIS repo affected and how (cite paths)' },
      required_changes: { type: 'array', items: { type: 'string' } },
      peer_notes: { type: 'string' },
      empirically_tested: { type: 'boolean' },
      empirical_result: { type: 'string' },
      recommendation: { type: 'string', enum: ['upgrade', 'upgrade-with-changes', 'hold', 'remove'] },
      hold_reason: { type: 'string' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    }, required: ['name', 'current', 'latest', 'bump', 'breaking_changes', 'repo_impact', 'recommendation', 'confidence'] } },
    known_state_updates: { type: 'array', items: { type: 'string' }, description: 'entries in known-state.md that are now obsolete or need changing, with evidence' },
    notes: { type: 'string', description: 'cross-cutting findings, ordering constraints, gotchas' },
    sources: { type: 'array', items: { type: 'string' } },
  },
  required: ['area', 'packages', 'notes'],
}

const SHADCN_SCHEMA = {
  type: 'object',
  properties: {
    area: { type: 'string' },
    cli: { type: 'object', properties: { current: { type: 'string' }, latest: { type: 'string' }, notable_changes: { type: 'string' } } },
    config_changes: { type: 'string', description: 'components.json / globals.css / theme tokens / lib/utils changes upstream now expects' },
    items: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' },
      type: { type: 'string' },
      status: { type: 'string', enum: ['new-upstream', 'installed-changed-upstream', 'installed-unchanged', 'installed-local-only', 'removed-upstream'] },
      locally_customized: { type: 'boolean' },
      summary: { type: 'string' },
      new_dependencies: { type: 'array', items: { type: 'string' } },
      recommendation: { type: 'string', enum: ['add', 'overwrite', 'merge-manually', 'keep-local', 'skip'] },
      reason: { type: 'string' },
    }, required: ['name', 'status', 'summary', 'recommendation'] } },
    recommended_commands: { type: 'array', items: { type: 'string' } },
    known_state_updates: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
    sources: { type: 'array', items: { type: 'string' } },
  },
  required: ['area', 'items', 'notes'],
}

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    batches: { type: 'array', minItems: 1, items: { type: 'object', properties: {
      id: { type: 'string' }, title: { type: 'string' },
      targets: { type: 'array', items: { type: 'string' }, description: 'pkg@version or shadcn item names' },
      instructions: { type: 'string', description: 'self-contained, precise instructions for the implementer' },
      acceptance: { type: 'string' },
      risk: { type: 'string', enum: ['low', 'medium', 'high'] },
      allow_defer: { type: 'boolean' },
    }, required: ['id', 'title', 'targets', 'instructions', 'acceptance', 'risk', 'allow_defer'] } },
    held: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' }, target: { type: 'string' }, reason: { type: 'string' },
    }, required: ['name', 'reason'] } },
    docs_updates: { type: 'string' },
  },
  required: ['summary', 'batches', 'held', 'docs_updates'],
}

const IMPL_SCHEMA = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['done', 'partial', 'blocked'] },
    summary: { type: 'string' },
    installed_versions: { type: 'array', items: { type: 'string' } },
    files_changed: { type: 'array', items: { type: 'string' } },
    gates: { type: 'object', properties: {
      npm_ci: { type: 'string' }, lint: { type: 'string' }, type_check: { type: 'string' }, test: { type: 'string' }, build: { type: 'string' },
    } },
    gate_failures: { type: 'string' },
    deviations: { type: 'string', description: 'anything not done as instructed, and why' },
    open_questions: { type: 'string' },
  },
  required: ['status', 'summary', 'files_changed', 'gates'],
}

const deferredItems = { type: 'array', items: { type: 'object', properties: {
  name: { type: 'string' }, target: { type: 'string' }, reason: { type: 'string' },
}, required: ['name', 'reason'] } }

const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['approve', 'revise', 'defer'] },
    rationale: { type: 'string' },
    steering: { type: 'string', description: 'for revise: precise, actionable instructions for the next attempt' },
    deferred_items: deferredItems,
    gates_rerun: { type: 'string', description: 'which gates you re-ran yourself and their results' },
    action_taken: { type: 'string', description: 'git add -A checkpoint / revert / none' },
  },
  required: ['verdict', 'rationale', 'gates_rerun', 'action_taken'],
}
const REVIEW_FINAL_ROUND_SCHEMA = { ...REVIEW_SCHEMA, properties: { ...REVIEW_SCHEMA.properties, verdict: { type: 'string', enum: ['approve', 'defer'] } } }

const FINAL_SCHEMA = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['approve', 'revise'] },
    steering: { type: 'string' },
    rationale: { type: 'string' },
    upgraded: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, from: { type: 'string' }, to: { type: 'string' } }, required: ['name', 'from', 'to'] } },
    held: deferredItems,
    shadcn: { type: 'object', properties: {
      added: { type: 'array', items: { type: 'string' } },
      updated: { type: 'array', items: { type: 'string' } },
      kept_local: { type: 'array', items: { type: 'string' } },
      notes: { type: 'string' },
    } },
    code_changes: { type: 'array', items: { type: 'string' } },
    verification: { type: 'string' },
    known_state_updates: { type: 'array', items: { type: 'string' }, description: 'concrete edits to make to known-state.md: new holds, resolved holds, new gotchas, a history row' },
    risks_and_followups: { type: 'array', items: { type: 'string' } },
  },
  required: ['verdict', 'rationale', 'upgraded', 'held', 'verification', 'known_state_updates'],
}

// ---------------- Phase 1: Research (workers, parallel, read-only) ----------------
const ALL_AREAS = [
  { key: 'framework', schema: RESEARCH_SCHEMA, title: 'Next.js / React / ESLint stack',
    focus: `next, react, react-dom, @types/react, @types/react-dom, @types/node, eslint-config-next, eslint. What changed that matters for src/app/*, src/proxy.ts, next.config.ts, src/lib/supabase/*? New conventions worth adopting in a boilerplate (report, don't mandate)? Do eslint-config-next's bundled plugins (eslint-plugin-react, react-hooks, jsx-a11y, import, @next/eslint-plugin-next, typescript-eslint) accept the latest eslint as a peer — and is the settings.react.version pin in known-state still needed? Verify with npm view peerDependencies AND empirically (npm run lint in your scratch clone). Are there security advisories (npm audit) that make a Next bump urgent?` },
  { key: 'typescript', schema: RESEARCH_SCHEMA, title: 'TypeScript',
    focus: `typescript. known-state.md holds TypeScript on 6.x because typescript-eslint rejects TS 7 — re-verify that exit condition first ('npm view typescript-eslint peerDependencies', and the version eslint-config-next depends on). If latest TS is still blocked, confirm with an empirical run and stop there (don't re-research the alias path; it was rejected). If it may be unblocked: in your scratch clone install typescript@latest and run all four gates; report exact output and any tsconfig changes needed.` },
  { key: 'test-toolchain', schema: RESEARCH_SCHEMA, title: 'Test toolchain',
    focus: `vitest, vite, jsdom, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, @testing-library/dom. Read vitest.config.ts, src/test/setup.ts and every *.test.ts(x). Breaking changes (config keys, environment options, required peers, Node engine floors) and exactly which lines here must change. @vitejs/plugin-react is intentionally absent (known-state §1) — confirm tests still pass without it on the new versions. Test empirically in your scratch clone.` },
  { key: 'runtime-libs', schema: RESEARCH_SCHEMA, title: 'Runtime & UI libraries',
    focus: `Every remaining direct dependency in package.json "dependencies" that the drift snapshot shows as outdated (e.g. @base-ui/react — every component in src/components/ui is built on it, so find changelog items affecting props/parts we use; motion; @shadcn/react (0.x: caret does not admit the next minor); lucide-react (renamed/removed icons we import?); supabase pair; tanstack query; react-hook-form + resolvers; zod; sonner; input-otp; react-resizable-panels; tailwindcss + @tailwindcss/postcss; cn; recharts; etc.). Also any direct dependency that has become unnecessary. Empirically bump them all together in your scratch clone and run the gates; test majors individually if the combined run fails.` },
  { key: 'shadcn-registry', schema: SHADCN_SCHEMA, title: 'shadcn CLI + new registry components',
    focus: `shadcn CLI: changelog from the installed version to latest. Enumerate every registry:ui item in the live registry for the style in components.json (https://ui.shadcn.com/r/styles/<style>/registry.json, or 'npx shadcn@latest search @shadcn' — NOT the shadcn MCP list, which was stale) and compare with src/components/ui. For every NEW component: one-line description, npm dependencies (and whether our ranges admit them), registryDependencies. Report components.json schema changes and globals.css / theme token changes upstream expects. In your scratch clone, verify the exact non-interactive commands that add all new components (see known-state §4 for prompt handling and the cn import seam), then run all four gates there.` },
  { key: 'shadcn-drift', schema: SHADCN_SCHEMA, title: 'shadcn drift of installed components',
    focus: `For EVERY installed shadcn item (src/components/ui/*.tsx, src/hooks/use-mobile.ts, src/lib/utils.ts), determine whether upstream changed it. Start with 'node ${SCRIPTS}/component-drift.mjs --full' run from your scratch clone (read-only per-item dry runs; ~80s; filters the cn-import noise and separates locally fixed files). For each real change classify: 'overwrite' (upstream fix, no local edits — check 'git log --follow' in the real repo), 'keep-local' (upstream undoing a local fix; the locally fixed files are listed in known-state §4), or 'merge-manually' (describe the hunks). Then, in your clone, apply the candidate overwrites with the known-state §4 recipe and run all four gates to prove they're safe. Flag it if upstream has since fixed any of the locally fixed files.` },
]
const skip = new Set(A.skipAreas || [])
const unknownAreas = [...skip].filter(k => !ALL_AREAS.find(a => a.key === k))
if (unknownAreas.length) throw new Error(`refresh-deps workflow: unknown skipAreas: ${unknownAreas.join(', ')} (valid: ${ALL_AREAS.map(a => a.key).join(', ')})`)
const AREAS = ALL_AREAS.filter(a => !skip.has(a.key))
if (skip.size) log(`Skipping research areas: ${[...skip].join(', ')}`)

phase('Research')
log(`Launching ${AREAS.length} researchers (${WORKER})`)
const research = (await parallel(AREAS.map(area => () => agent(
`You are a research engineer on a dependency-refresh team. An orchestrator will turn your findings into an upgrade plan and other engineers will implement it, so be concrete and evidence-based: exact versions, exact breaking changes, exact files in THIS repo that are affected.

${COMMON}

${DRIFT}

YOUR AREA: ${area.title}
${area.focus}

How to research:
- Read the actual usage in this repo so impact claims cite real paths.
- Use 'npm view <pkg> version|versions|peerDependencies|engines', official CHANGELOGs / GitHub releases / migration guides (WebFetch/WebSearch or jina search_web/read_url via ToolSearch), and installed sources under node_modules.
- Check peer-dependency compatibility across the whole upgraded set, not just in isolation.
- STRICTLY READ-ONLY in ${A.repo}: never run npm install/uninstall/update/ci, shadcn add/init/migrate, git checkout/stash/commit, or create/edit files there — other agents share this working tree.
- Your private scratch directory is ${A.scratch}/research-${area.key}. Create it, 'git clone --quiet ${A.repo} ${A.scratch}/research-${area.key}/repo', 'git -C <clone> checkout --quiet ${A.branch}', npm ci there, and experiment only inside it. Never read, write or delete other agents' directories under ${A.scratch}.
- Empirical evidence beats changelog reading — do it for every MAJOR bump in your area and report actual command output.
- Target is latest STABLE (no canary/beta/rc/next tags).
- Before returning, write your full findings (the same content as your structured output, plus any command output worth keeping) to ${A.scratch}/research-${area.key}/findings.md — implementers consult it when the plan leaves a gap.
- Return findings only (structured output). Keep text dense; no file dumps.`,
  { label: `research:${area.key}`, phase: 'Research', model: WORKER, schema: area.schema }
).then(r => (r ? { key: area.key, ...r } : null))))).filter(Boolean)

const missing = AREAS.filter(a => !research.find(r => r.key === a.key)).map(a => a.key)
if (missing.length) log(`WARNING: research missing for: ${missing.join(', ')}`)
log(`Research complete: ${research.length}/${AREAS.length} areas`)

// ---------------- Phase 2: Plan (orchestrator) ----------------
phase('Plan')
const plan = await agent(
`You are the orchestrator of a dependency refresh. Researchers produced the findings below; implementers will execute your plan one batch at a time and you will review every batch. The plan is how you steer them: they follow instructions literally, so write them precisely.

User's request (verbatim): "${A.userRequest}"

${COMMON}

${DRIFT}

RESEARCH (JSON, one object per area${missing.length ? `; MISSING areas: ${missing.join(', ')} — plan conservatively for those` : ''}${skip.size ? `; SKIPPED as having no drift: ${[...skip].join(', ')}` : ''}):
${JSON.stringify(research, null, 1)}

Produce ordered implementation batches that bring EVERY direct dependency to its latest stable version (or remove it when obsolete) and pull in ALL new shadcn registry:ui components, plus upstream fixes to installed components that don't clobber the locally fixed files.

Principles:
- Default to latest. Hold something only with a verified hard blocker (an npm peer range that can't be satisfied without --force/--legacy-peer-deps, or a tool that empirically does not work). For contested cases, give the risky upgrade its own batch with allow_defer=true so the implementer tries it and you decide on real evidence. Re-check every hold in known-state.md against the research: if its exit condition is met, un-hold it.
- Prefer removing an obsolete workaround over bumping it.
- Order (see known-state §3): framework + security fixes first; in-range runtime bumps; each risky major in its own batch; test toolchain as one batch; shadcn CLI + components after runtime deps settle. Do NOT plan a final verification/docs batch: a separate Finalize phase already does the clean install, smoke tests and docs alignment. Put doc edits caused by a specific batch (e.g. a changed import path) in that batch, and everything else in docs_updates.
- Every batch's instructions must be self-contained: exact npm install commands with versions (keep caret ranges), the specific code/config migrations with file paths, verification commands with expected output, a DO-NOT-TOUCH list, and a fallback path for anything uncertain.
- IMPORTANT: implementers never commit, stage, stash or reset. After you approve a batch you checkpoint it with 'git add -A' yourself. Do NOT write commit steps or commit messages into batch instructions.
- Keep existing tests passing; if an upstream change intentionally alters behavior a test asserts, say how to update the test.
- Aim for 3–7 batches; fewer when the drift is small.`,
  { label: 'plan', phase: 'Plan', model: ORCH, effort: 'high', schema: PLAN_SCHEMA })

if (!plan) return { error: 'Planner failed', research }
log(`Plan: ${plan.batches.length} batches — ${plan.batches.map(b => b.id + ' ' + b.title).join(' | ')}`)
if (plan.held.length) log(`Held: ${plan.held.map(h => h.name).join(', ')}`)

// ---------------- Phase 3: Implement (workers) + review/steer (orchestrator) ----------------
const MAX_ROUNDS = 3
const ledger = []
const findingsFiles = AREAS.map(a => `${A.scratch}/research-${a.key}/findings.md`).join(', ')

const implPrompt = (b, steering, round) =>
`You are an implementation engineer working under an orchestrator. Execute exactly ONE upgrade batch in ${A.repo} (branch ${A.branch}).

BATCH ${b.id}: ${b.title}  (risk: ${b.risk}, attempt ${round}/${MAX_ROUNDS})
Targets: ${b.targets.join(', ')}

ORCHESTRATOR INSTRUCTIONS:
${b.instructions}

ACCEPTANCE:
${b.acceptance}
${steering ? `\nORCHESTRATOR STEERING after reviewing your previous attempt (takes priority over the instructions above where they conflict). The working tree still contains your previous attempt — continue from it:\n${steering}\n` : ''}
${COMMON}

Batches completed so far: ${JSON.stringify(ledger.map(l => ({ id: l.id, verdict: l.verdict, deferred: l.deferred_items })))}
Overall plan summary: ${plan.summary}

Working rules:
- Earlier approved batches are checkpointed in the git INDEX. Your work shows up as unstaged changes, so 'git diff' shows only this batch. Do NOT run git add / commit / stash / reset / checkout / restore / push. (To restore a file to its checkpointed state, use 'git show :<path> > <path>'.)
- npm only. Install with explicit versions and keep caret ranges in package.json. NEVER use --force or --legacy-peer-deps and do not add .npmrc peer workarounds. If a peer conflict blocks a target, stop and report it.
- Make the minimal migration changes needed; follow CLAUDE.md conventions; do not refactor unrelated code.
- No shortcuts: no @ts-ignore/@ts-expect-error, eslint-disable, skipped/deleted tests, or loosened tsconfig/eslint rules unless the instructions explicitly allow it.
- Temporary files (probes, logs) go under ${A.scratch}/impl-${b.id}, or are deleted before you finish.
- Run and report every gate after your changes, in order: 'npm ci' (proves the lockfile is consistent), 'npm run lint', 'npm run type-check', 'npm test', 'npm run build'. Fix failures caused by this batch. If something can't reach its target or a gate can't be made green within scope, report it precisely instead of hacking around it.
- Report status honestly ('partial'/'blocked' are acceptable answers).
- If the instructions leave a gap, the researchers' full findings are in: ${findingsFiles}. Orchestrator instructions take precedence over them.`

const reviewPrompt = (b, impl, round, finalRound) =>
`You are the orchestrator reviewing an implementer's attempt at batch ${b.id} (round ${round}/${MAX_ROUNDS}). You steer; you do NOT write source code yourself — your only write operations are the git checkpoint/revert steps below.

BATCH SPEC: ${JSON.stringify(b)}
IMPLEMENTER REPORT: ${impl ? JSON.stringify(impl) : 'NULL — the implementer died; inspect the working tree to see what state it left.'}
Batches so far: ${JSON.stringify(ledger.map(l => ({ id: l.id, verdict: l.verdict, deferred: l.deferred_items })))}

${COMMON}

Steps:
1. Inspect in ${A.repo}: 'git status', 'git diff --stat', "git diff -- . ':!package-lock.json'" (unstaged = this batch only). Check package.json ranges and 'npm ls <targets>' for actually-installed versions.
2. Don't trust the report — independently re-run 'npm run lint', 'npm run type-check', 'npm test', 'npm run build' (and 'npm ci' if package-lock changed and the report lacks a clean npm ci).
3. Look for: suppressions (@ts-ignore/@ts-expect-error, eslint-disable, skipped tests, loosened config), --legacy-peer-deps/--force/.npmrc, re-introduced overrides/optionalDependencies/framer-motion/clsx/tailwind-merge, unrelated edits, versions below target, overwritten locally fixed shadcn files (known-state §4), stray probe files, behavior regressions.
4. Decide:
   - approve: gates pass, changes are sound and in scope. Run 'git add -A' in the repo and confirm 'git diff --stat' is empty. List legitimately dropped targets in deferred_items with reasons.
   ${finalRound ? '- (FINAL round: revise is not available. Choose approve or defer.)' : '- revise: precise, actionable steering for the next attempt — what is wrong, what to do instead, which targets to drop if blocked. Leave the working tree as-is. Prefer revise over defer when the batch is mostly good.'}
   - defer: ${b.allow_defer ? 'the target is not reachable now (hard incompatibility confirmed by evidence).' : 'only if the batch is fundamentally blocked (this batch is not allow_defer, so justify strongly).'} Revert this batch: run 'git status --porcelain' and identify the untracked ('??') paths this batch created (cross-check the implementer's files_changed). Then 'git restore --worktree -- .', delete ONLY those untracked paths by name (never a blanket 'git clean'; other untracked files may be the user's), 'npm ci', and confirm 'git diff --stat' is empty and 'npm run type-check' passes. Record every deferred package with target version and precise reason.
Report exactly which gates you re-ran and their results, and the git action you took.`

phase('Implement')
let aborted = null
for (const b of plan.batches) {
  let steering = ''
  let outcome = null
  let lastImpl = null
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const finalRound = round === MAX_ROUNDS
    const impl = await agent(implPrompt(b, steering, round),
      { label: `impl:${b.id}#${round}`, phase: 'Implement', model: WORKER, schema: IMPL_SCHEMA })
    lastImpl = impl
    const review = await agent(reviewPrompt(b, impl, round, finalRound),
      { label: `review:${b.id}#${round}`, phase: 'Implement', model: ORCH, effort: 'high',
        schema: finalRound ? REVIEW_FINAL_ROUND_SCHEMA : REVIEW_SCHEMA })
    if (!review) { outcome = null; break }
    log(`${b.id} round ${round}: ${review.verdict.toUpperCase()} — ${review.rationale.slice(0, 200)}`)
    if (review.verdict === 'revise') { steering = review.steering || review.rationale; continue }
    outcome = review
    break
  }
  if (!outcome) {
    aborted = `Review for batch ${b.id} failed (agent died). Working tree may contain unreviewed unstaged changes for this batch; approved batches are staged.`
    log(`ABORTING: ${aborted}`)
    ledger.push({ id: b.id, title: b.title, targets: b.targets, verdict: 'error', impl: lastImpl })
    break
  }
  ledger.push({ id: b.id, title: b.title, targets: b.targets, verdict: outcome.verdict, rationale: outcome.rationale,
    deferred_items: outcome.deferred_items || [], gates_rerun: outcome.gates_rerun, action_taken: outcome.action_taken,
    impl_summary: lastImpl ? lastImpl.summary : null, impl_open_questions: lastImpl ? lastImpl.open_questions : null,
    installed: lastImpl ? lastImpl.installed_versions : null })
}

if (aborted) return { aborted, plan, ledger, research }

// ---------------- Phase 4: Finalize (worker) + sign-off (orchestrator) ----------------
phase('Finalize')
let fsteer = ''
let finalReview = null
let fin = null
for (let round = 1; round <= 2; round++) {
  fin = await agent(
`You are an engineer doing the final pass of a dependency refresh in ${A.repo} (branch ${A.branch}), under an orchestrator.

${COMMON}

Plan summary: ${plan.summary}
Batch outcomes: ${JSON.stringify(ledger)}
Held by plan: ${JSON.stringify(plan.held)}
Docs updates requested: ${plan.docs_updates}
${fsteer ? `\nORCHESTRATOR STEERING from the previous final review (priority):\n${fsteer}\n` : ''}
Tasks:
1. Docs: make CLAUDE.md (above the Next-managed nextjs-agent-rules block — never edit inside it) and README.md match what is ACTUALLY installed ('npm ls --depth=0'): stack line, component count/list, changed APIs, the "Dependency notes" section. Minimal edits in the existing style. Skip if already accurate.
2. Clean verification: 'rm -rf node_modules .next && npm ci', then 'npm run lint', 'npm run type-check', 'npm test', 'npm run build'. Fix anything broken (minimal, no suppressions).
3. Runtime smoke: after the build, start 'npx next start -p 3123' in the background (log to ${A.scratch}/final-start.log), curl http://localhost:3123/ and /auth/login (expect 200 and real HTML), scan the log for errors, kill it. Then 'npx next dev -p 3124' the same way (log to ${A.scratch}/final-dev.log), curl / once ready, kill it, and confirm the dev run left no unstaged changes.
4. Report: 'node ${SCRIPTS}/drift.mjs' output (should list only intentionally held packages), 'node ${SCRIPTS}/component-drift.mjs' summary (no real upstream changes should remain unless deliberately skipped), and an 'npm audit' one-line summary.
Rules: do NOT git add/commit/stash/reset/checkout/push. Report honestly.`,
    { label: `finalize#${round}`, phase: 'Finalize', model: WORKER, schema: IMPL_SCHEMA })

  finalReview = await agent(
`You are the orchestrator doing final sign-off on the whole dependency refresh in ${A.repo} (branch ${A.branch}). You do not edit source code yourself.

User's request (verbatim): "${A.userRequest}"
${COMMON}
${DRIFT}
Plan: ${JSON.stringify({ summary: plan.summary, held: plan.held, batches: plan.batches.map(b => ({ id: b.id, title: b.title, targets: b.targets })) })}
Batch outcomes: ${JSON.stringify(ledger)}
Final-pass report: ${fin ? JSON.stringify(fin) : 'NULL (agent died) — inspect the tree yourself'}

Steps:
1. Review the whole change: 'git diff HEAD --stat' and "git diff HEAD -- . ':!package-lock.json'" (staged + unstaged vs the branch base). Run the drift script and 'npm ls --depth=0'.
2. Independently re-run 'npm run lint', 'npm run type-check', 'npm test', 'npm run build'.
3. Judge: is every direct dependency at latest stable or held with hard evidence? Were all new shadcn registry:ui components pulled in and the locally fixed files left intact? Any suppressions, resurrected workarounds, doc inaccuracies or regressions?
4. ${round === 2 ? 'Last round — approve unless something is actually broken; list remaining issues in risks_and_followups.' : 'If something must be fixed, verdict=revise with precise steering (the worker gets one more pass).'} On approve run 'git add -A' (do NOT commit).
5. known_state_updates: list the concrete edits ${KNOWN} needs — holds resolved or added (with exit conditions), new pins/gotchas, entries that proved wrong, and a refresh-history row. The main agent applies these; be specific.
Return the full structured summary: every upgraded package with from->to (use the drift snapshot for 'from'), held items with reasons, shadcn added/updated/kept_local, notable code changes, verification results, known-state updates, risks/follow-ups.`,
    { label: `final-review#${round}`, phase: 'Finalize', model: ORCH, effort: 'high', schema: FINAL_SCHEMA })

  if (!finalReview) break
  log(`Final review round ${round}: ${finalReview.verdict.toUpperCase()} — ${finalReview.rationale.slice(0, 200)}`)
  if (finalReview.verdict === 'approve') break
  fsteer = finalReview.steering || finalReview.rationale
}

return {
  plan: { summary: plan.summary, held: plan.held, batches: plan.batches.map(b => ({ id: b.id, title: b.title, targets: b.targets, risk: b.risk })) },
  ledger,
  researchKnownStateUpdates: research.flatMap(r => (r.known_state_updates || []).map(u => `[${r.key}] ${u}`)),
  finalPass: fin,
  finalReview,
}
