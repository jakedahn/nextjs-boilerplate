---
name: refresh-deps
description: Refresh npm dependencies in this Next.js boilerplate, check for outdated packages and breaking changes, verify changes in isolated batches, and keep the local UI SDK components and docs current.
---

# Refresh dependencies

Bring this boilerplate to "latest and greatest" without breaking it. **Done** means:
- every direct dependency is at its latest stable version, or is held with hard evidence;
- UI SDK packages stay paired and pinned during beta. Update the local wrappers and callers together.
- lint, type-check, test and build all pass from a clean `npm ci`;
- CLAUDE.md and README.md match what's installed;
- `references/known-state.md` records what this refresh learned.

## Step 0: Read the institutional memory

Read `references/known-state.md` (next to this file) first. It records what past refreshes proved, including:
- held packages and their exit conditions;
- pins with their removal checks;
- workarounds that must not come back;
- the local UI SDK components.

Skipping it means paying again for mistakes that cost hours to find.

## Step 1: Snapshot (read-only)

Run these from the repo root:

```bash
node .claude/skills/refresh-deps/scripts/drift.mjs             # direct dependency versions
node .claude/skills/refresh-deps/scripts/component-drift.mjs   # paired UI SDK pins and package entries
```

- **`drift.mjs`** shows, for every direct dependency: range, installed version, latest stable (via `npm view`, because `npm outdated` under-reports when local Node is below a package's engine floor), bump size, and whether the caret range admits latest.
- **`component-drift.mjs`** verifies that both SDK packages match their exact pin and that the installed release exports the entry points used in `src/`. Pass `--full` for the list.

Then re-check the exit condition of every hold in known-state §1 and every pin in §2, using the check commands given there.

## Step 2: Decide the path

Classify what Step 1 found. A held package whose exit condition is **still unmet** counts as nothing to do, even though `drift.mjs` lists it as a major.

- **Already current.** Nothing moved beyond still-blocked holds and the SDK check passes. Report exactly that, including each hold's blocker and today's evidence, and stop. Don't create a branch.
- **Small.** Only patch/minor bumps (in range, or 0.x ranges needing a hand edit). No unblocked majors. Do it inline (Step 4a). A multi-agent workflow here is expensive ceremony.
- **Substantial.** Any major that isn't a still-blocked hold, a hold or pin whose exit condition cleared, or a breaking UI SDK change. Use the orchestrated workflow (Step 4b). Tell the user the rough cost first; see the Cost column in known-state's history table.

## Step 3: Preflight and baseline (only when changing things)

1. `git status --porcelain` must be empty, including untracked files. A later rollback deletes the untracked files a batch creates, and unrelated untracked work makes that ambiguous. If the tree isn't clean, ask the user whether to commit or stash first.
2. Start from an up-to-date `main`, then branch as `chore/deps-refresh-<YYYY-MM-DD>`. Check the name isn't taken (`git branch -a --list '*deps-refresh*'`).
3. `npm ci`, then run `npm run lint`, `npm run type-check`, `npm test` and `npm run build`, saving each log to the scratchpad. Record pass/fail and the test count; that's the `baseline` string. If the baseline is red, stop and tell the user: upgrading on a broken tree makes every later failure ambiguous.

## Step 4a: Inline path (small drift)

1. `npm install <pkg>@<latest> ...` (`-D` for devDependencies), keeping caret ranges and raising floors to the installed version. Use `--save-exact` for both UI SDK packages in the same command during beta.
2. Check the installed SDK docs for changes to the parts in use. Update the wrappers, callers and tests as needed. Follow known-state §4.
3. Run the four gates, then go to Step 5.

## Step 4b: Orchestrated workflow (substantial drift)

The user's preferred setup is **Fable as orchestrator**: it plans the batches, independently re-runs the gates, and approves, sends back with steering, or defers and rolls back each batch. **Opus workers** research and implement. Invoking this skill is the user's opt-in to run the workflow.

Call the Workflow tool with `scriptPath` set to `<repo>/.claude/skills/refresh-deps/scripts/workflow.js` and `args`:

```json
{
  "repo": "/absolute/path/to/nextjs-boilerplate",
  "branch": "chore/deps-refresh-2027-01-15",
  "scratch": "/absolute/scratchpad/dir/outside/the/repo",
  "drift": "<drift.mjs output, verbatim, plus the component-drift.mjs summary>",
  "baseline": "npm ci OK; lint PASS; type-check PASS; test PASS (8 files / 23 tests); build PASS",
  "userRequest": "<the user's request, verbatim>",
  "skipAreas": ["test-toolchain"]
}
```

Optional args:
- `orchestratorModel` (default `"fable"`) and `workerModel` (default `"opus"`).
- `skipAreas` names research areas with nothing to do; the script rejects unknown keys. Skip an area only when Step 1 showed nothing for it *and* it has no hold or pin to re-check.

| Area key | Covers |
|---|---|
| `framework` | next, react, react-dom, @types/react*, @types/node, eslint-config-next, eslint |
| `typescript` | typescript (keep while the TS hold exists; re-checking it is this area's job) |
| `test-toolchain` | vitest, vite, jsdom, @testing-library/* |
| `runtime-libs` | everything else in `dependencies` |

The workflow runs in the background, so wait for its completion notification. If it returns `aborted`, approved batches are staged and the failed batch is unstaged. Inspect with `git diff`, then either fix it inline or resume with `resumeFromRunId`.

**If the Workflow tool isn't available** (e.g. you're running as a subagent), run the same phases by hand with the Agent tool:
1. Spawn the research areas in parallel (model `opus`), reusing each area's `focus` text and the shared research rules from `workflow.js`.
2. Write the plan with a model `fable` agent, or yourself if that's unavailable.
3. Take each batch through an implementer agent, then review it with the checklist from `workflow.js`'s `reviewPrompt`.

## Step 5: Verify it yourself

The orchestrator's sign-off is strong evidence, but you own the result. Run these yourself:
- all four gates;
- `git diff main --stat`;
- both drift scripts (only still-blocked holds should remain, and all SDK imports should resolve).

Then grep the diff for what has gone wrong before:
- `--legacy-peer-deps`, `.npmrc`, `overrides`, `optionalDependencies`;
- `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.skip(`;
- `from "cn"` outside `src/lib/utils.ts`;
- `framer-motion`, `clsx`, `tailwind-merge` or `date-fns` in package.json.

Review the UI changes against known-state §4.

## Step 6: Update known-state.md

This step is how the skill gets smarter. Apply `finalReview.known_state_updates` and `researchKnownStateUpdates` from the workflow result (or your own findings on the inline path):
- drop holds and pins whose exit condition cleared;
- add new holds, each with an exit condition and a check command;
- correct claims that proved wrong;
- add new gotchas;
- update "Last refresh";
- append a history row, including cost.

Keep each entry's *why*, because a future reader has to judge whether it still applies.

## Step 7: Report, commit, confirm

Report to the user:
- upgrades (from → to);
- holds, with today's evidence;
- UI SDK changes and affected components;
- notable code changes;
- follow-ups.

Commit and push only when the user asks. Use a `chore(deps): ...` commit with the headline versions and holds in the body. Keep unrelated work (plans, docs-only changes) in its own commit. After pushing or merging, watch CI:

```bash
gh run list --branch <branch> --limit 1
gh run watch <run-id> --exit-status
```

CI runs on ubuntu, so it's the real test of lockfile/platform questions.

Offer an `improve` audit of the upgraded code as a follow-up. The user ran it with Fable last time, and it found a real bug.

## Guardrails, and why

- **No `--force`, `--legacy-peer-deps` or `.npmrc` peer hacks.** They hide real incompatibilities, and CI's `npm ci` would behave differently. A blocking peer range is either a hold or a documented, expected warning.
- **No suppressions** to get a gate green. A boilerplate that ships them teaches every downstream project to ignore them.
- **Latest stable only.** A starter template should be boring to depend on.
- **Removing an obsolete workaround beats bumping it.** Stale overrides have pinned vulnerable versions here before.
- **Research is read-only in the real repo.** Experiments go in private clones under the scratchpad, because parallel agents share the working tree.
