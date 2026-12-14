# Known state of this boilerplate's dependencies

Everything here was learned the hard way during a refresh, verified empirically (scratch
clones, real gate output), and is the starting point for the next one. Treat each item as
a **claim to re-verify**, not a permanent rule: most entries say what would make them
obsolete, and how to check. Update this file at the end of every refresh (SKILL.md step 6).

Last refresh: 2026-12-13, Next 16.5.1 and UI SDK beta.25. Previous refresh: 2026-11-25, on branch `chore/deps-refresh-2026-11-25`. Previous: 2026-09-24,
commit `24a5d80`.

## Contents
1. Held / intentionally absent packages
2. Pins and workarounds that must stay (until their exit condition)
3. Coupled upgrades
4. UI SDK components
5. Environment notes
6. Orchestration lessons
7. Refresh history

---

## 1. Held / intentionally absent packages

### typescript: held on 6.x
- **Why:** typescript-eslint (every 8.x, pulled in by `eslint-config-next/typescript`) declares
  peer `typescript >=4.8.4 <6.1.0` and throws `typescript-eslint does not support TS 7.0` at
  load, so `npm run lint` exits 2. TS 7.0 (the Go-native compiler) also ships no JS compiler
  API. Upstream tracking: typescript-eslint#10940 (still open; blocked on the TS 7.1 API, and
  7.1 is only at beta); #12518 was closed as not planned.
- **Re-verified 2026-11-25:** typescript-eslint 8.74.0 still peers `typescript >=4.8.4 <6.1.0`
  and eslint-config-next 16.4.6 depends on typescript-eslint `^8.56.0`. Since 8.73.0,
  `@typescript-eslint/typescript-estree` also declares an optional peer `@typescript/native`
  (TS ≥ 7.1 beta) for a tsgo backend. Its own error text calls that backend experimental, and
  it still needs classic TS 6 installed as `typescript`.
- **Trap:** `npm install -D typescript@7` exits 0, and type-check, test and build all pass.
  Only `npm run lint` fails (exit 2). A clean install is not a green light; run lint.
- **Exit condition:** TS 7.1 is stable (`npm view typescript dist-tags`), **and** either
  `npm view typescript-eslint peerDependencies.typescript` admits TS ≥ 7, or the tsgo backend
  is no longer experimental and no longer needs TS 6 alongside. Also check that the version
  eslint-config-next depends on picks it up
  (`npm view eslint-config-next dependencies.typescript-eslint`). At that point it's a clean
  bump: the repo's code already type-checks with 0 errors under tsc 7.0.2 with no tsconfig
  changes, and Next ≥ 16.3 type-checks through the project's `tsc` CLI
  (`experimental.useTypeScriptCli` is on by default), so `next build` will work once `tsc`
  is 7.
- **Rejected alternative:** Microsoft's side-by-side alias (`typescript` →
  `npm:@typescript/typescript6`, `@typescript/native` → `npm:typescript@7`). It works (the alias
  must be named exactly `@typescript/native`, and it needs next ≥ 16.3.6), but only standalone
  `tsc --noEmit` gets faster (4s → 2s here). The cost is a fragile `.bin` link order, a broken
  VS Code workspace-TS setup and guaranteed rework when 7.1 ships. Not worth it for a
  boilerplate. Re-evaluate once TS 7.1 is stable: that alias shape (classic `typescript` 6
  plus `@typescript/native` = TS 7.1) is what typescript-eslint's tsgo backend expects, so it
  may become the supported path instead of a workaround.

### @vitejs/plugin-react: intentionally not installed
- **Why:** Vitest doesn't need it. Vite 8's built-in Oxc transform compiles the test TSX with
  the automatic JSX runtime. Installing plugin-react 6.x fails with `ERESOLVE` on npm 11: its
  optional-peer chain (`@rolldown/plugin-babel` → `@babel/plugin-transform-runtime@8` →
  `@babel/core ^8`) conflicts with the `@babel/core` 7 required by eslint-plugin-react-hooks. The only fix is a permanent `overrides` entry for a package that
  never actually gets installed.
- **Re-add only if** tests fail with JSX/transform errors ("React is not defined",
  "Unexpected token <"), or someone wants the React Compiler in tests. Fallback: add
  `"overrides": { "@babel/plugin-transform-runtime": "^7.29.0" }` **before** installing
  `@vitejs/plugin-react@^6`, and document the override in CLAUDE.md.
- **Re-verified 2026-11-25** on vitest 5.1.1 / vite 8.3.8: all 26 tests pass without it, and a
  dry-run install of plugin-react 6.3.0 still fails with the same ERESOLVE.

### Direct dependencies the gates don't exercise
- `@hookform/resolvers` and `motion` are never imported in `src`. They stay as boilerplate
  affordances that CLAUDE.md and README document. Lint, type-check, test and build prove
  nothing about a major bump of either, so test one with a throwaway probe in a scratch clone.
  resolvers 5 → 7 and motion 13 → 14 needed no code changes (2026-11-25).
- `@supabase/supabase-js` isn't imported directly either, but it's the required peer of
  `@supabase/ssr`.

### Already-latest packages that rarely move
class-variance-authority, next-themes, tw-animate-css, @supabase/ssr, @testing-library/react, @testing-library/dom,
@types/react-dom. Don't spend research effort on these unless the drift script shows movement.

## 2. Pins and workarounds that must stay (until their exit condition)

| What | Where | Why | Remove when (check) |
|---|---|---|---|
| 3 × `npm warn ERESOLVE overriding peer dependency` on install; `npm ls eslint` exits 1 (ELSPROBLEMS) | npm output | eslint-plugin-react 7.37.x, jsx-a11y 6.10.x and import 2.32.x bundled by eslint-config-next don't declare ESLint 10 peers yet (still true 2026-11-25) | all three publish ESLint 10 peer ranges (`npm view <plugin> peerDependencies.eslint`). **Never** "fix" these with `--legacy-peer-deps`, `--force` or `.npmrc` |
| `AGENTS.md` including the Next-managed `<!-- BEGIN/END:nextjs-agent-rules -->` block, plus a final `@AGENTS.md` line in CLAUDE.md | repo root | Next ≥ 16.4 writes the block to `AGENTS.md` only (`node_modules/next/dist/server/lib/generate-agent-files.js` no longer mentions CLAUDE.md), and `next dev` re-creates it when an AI agent runs it (`agentRules`, default on). Committing it keeps the tree clean | never; don't edit between the markers. The alternative is `agentRules: false` in `next.config.ts`. Check: a `next dev` run leaves `git status` unchanged |
| `vite` and `@testing-library/dom` as explicit devDependencies | `package.json` | required peers of vitest 5 / jest-dom 8 / RTL 16; implicit peers are invisible to `npm outdated` | never |

**Removed 2026-11-25: the `settings.react.version: "19"` pin in `eslint.config.mjs`.**
eslint-config-next ≥ 16.4 wraps eslint-plugin-react and eslint-plugin-import with its own
`fixupPluginRules` (`node_modules/eslint-config-next/dist/rule-context.js`), so version
detection works on ESLint 10 and `react/jsx-key` still fires without the pin. The pin's written
exit condition (eslint-plugin-react declaring a `^10` peer) never fired; the fix came from a
different package. So at each refresh, try removing every pin in a scratch clone instead of
only checking its written exit condition. Don't re-add this one. If lint throws
`getFilename is not a function` again, check that eslint-config-next is ≥ 16.4 first.

**Things that must NOT come back:**
- `overrides` for next's postcss/sharp. A stale `sharp` override once kept a vulnerable sharp
  0.35.3 locked under a patched Next. If a security override is ever needed, remove it in the
  same commit that bumps the parent to a fixed version.
- Platform `optionalDependencies` (`@tailwindcss/oxide-linux-x64-gnu`,
  `lightningcss-linux-x64-gnu`). This was a workaround for npm/cli#4828, fixed in npm ≥ 11.3.
  The macOS-generated lockfile now records the linux binaries itself. Confirmed by CI (ubuntu,
  `npm ci`) on 2026-09-24. Since tailwindcss 4.3.4, `@tailwindcss/oxide-wasm32-wasi` also
  installs on every platform as a fallback; that's upstream behavior, not a regression.
- `framer-motion` as a direct dependency. The canonical package is `motion` (import from
  `motion/react`; `motion/react-client` in Server Components). framer-motion appearing
  *transitively* under motion is expected (motion 14 also brings motion-dom and motion-utils).
- `clsx` / `tailwind-merge` as direct dependencies. `cn` (shadcn's zero-dependency package,
  github.com/shadcn-ui/cn) replaces both, re-exported from `@/lib/utils`.
- `react-day-picker` and `date-fns`. UI SDK Calendar works with ISO date strings.
- Anything installed by `npm audit fix --force`. On 2026-11-25 its only effect would have been
  to replace the shadcn CLI with shadcn 1.0.0. The plain `npm audit fix` (lockfile-only, in
  range) is fine; see §5.

## 3. Coupled upgrades

- `@supabase/ssr` and `@supabase/supabase-js` move together (ssr 0.12.7 peers supabase-js ≥ 2.114).
- `cn` is 0.x. Check whether the caret range admits a new minor release.
- `@ui-sdk/core` and `@ui-sdk/react` use the same exact version. Upgrade them together.
- jest-dom 8 peers `vitest >=5 <6`, so a future vitest major needs a jest-dom major in the
  same batch.
- `code-block` needs `shiki` (a runtime dependency, loaded lazily on the client) and two
  companion files for highlighting:
  `src/hooks/use-highlighted-code.ts` and `src/lib/highlighter.tsx`. `code-block.tsx` imports
  neither; the consumer wires highlighting in. Removing code-block means removing all three.
- `next` and `eslint-config-next` share a version. Bump them together, along with `react`,
  `react-dom` and `@types/react*`.
- The test toolchain (vitest, vite, jsdom, @testing-library/*) moves as one batch.
- zod: avoid 4.5.x (OOM regression) and anything below 4.6.6 (GHSA-mrhx-c7xc-m3w5, memory
  exhaustion). Use the non-deprecated APIs `z.email()` and `z.flattenError(err)`.
- A package can publish again while the workflow runs. `@types/node` shipped 26.6.9 and then
  26.6.10 thirty minutes apart on 2026-11-25, so the workflow ended one patch behind. Take a
  late in-range patch like that yourself in Step 5 and re-run the gates; it isn't worth
  another orchestrated round.

## 4. UI SDK components

This repo owns the styled wrappers in `src/components/ui/`. Follow `AGENTS.md` and
the installed UI SDK skill. Read the matching component pages in
`node_modules/@ui-sdk/react/docs/components/` before changing the wrappers.
Keep the SDK layer first in globals.css. Import `cn` from `@/lib/utils`.

- Run `node .claude/skills/refresh-deps/scripts/component-drift.mjs --full`
  to check the paired SDK versions and public package entries. Type-check and
  run the component tests for changes to the props and behavior of those entries.
- Preserve calendar ISO dates, form submission and validation, keyboard focus after
  dialogs close, slider ranges, sidebar direction and the SSR-safe `use-mobile` hook.
- Browser-check popover placement, transitions, carousel sizing and resizable panels.
  jsdom cannot check layout. The single UI SDK Toaster is mounted in Providers.
- Keep charting in Recharts and highlighting in Shiki. Check the companion files in §3.

## 5. Environment notes

- jsdom 31 requires Node ≥ 24.15 (`^22.22.2 || ^24.15.0 || >=26.0.0`, the same floor as jsdom
  30). On older 24.x, installs print EBADENGINE warnings for jsdom and w3c-xmlserializer (tests
  still pass) and **`npm outdated` misreports jsdom's latest as 29.x**. That's one reason the
  drift script uses `npm view` instead.
- On npm 11.16, `npm ci` also prints `npm warn allow-scripts 2 packages have install scripts
  not yet covered by allowScripts` (fsevents, unrs-resolver). It's harmless and expected.
- CI (`.github/workflows/ci.yml`): ubuntu-latest, `setup-node` 24, `npm ci` → lint → type-check
  → test → build. A green CI run on the merged result is the final confirmation for anything
  lockfile/platform-related.
- Next ≥ 16.3 `next build` type-checks the **whole** tsconfig include (tests, vitest.config.mts,
  `.next/dev/types`) via the tsc CLI, so a test-only type error now fails the build.
- Re-run `npm audit` after any lockfile change. The old advisories through the
  registry CLI no longer apply since its removal.
- Next 16.4 sets `experimental.agentUpgrade: 'security'` by default. The framework researcher
  reported that when a coding agent runs `next dev` or `next build` on a Next with a known
  advisory, the first run stops with upgrade instructions and a retry continues. A gate that
  fails once this way on an outdated Next is not a real failure.
- Cache Components is not adopted. The framework researcher found that `cacheComponents: true`
  fails the build on `/` (the Calendar on the demo page reads `new Date()`), so it needs its
  own plan.
- Use `vitest.config.mts` for native ESM and keep `"**/*.mts"` in tsconfig. CI reads Node from `.nvmrc`.
- vitest ≥ 5.0.4 caches transformed modules in `node_modules/.vitest-cache`. Clear it along
  with `node_modules/.vite` when checking for transform problems, such as whether
  @vitejs/plugin-react is needed.

## 6. Orchestration lessons (from the Fable + Opus run)

- **Implementers must not commit.** The orchestrator checkpoints each approved batch with
  `git add -A`, so `git diff` (unstaged) shows only the batch under review. Last time the
  planner wrote "commit as one commit" into batch instructions, which contradicted the working
  rules. Every implementer flagged the conflict. Planner prompts must say: no commit steps.
- **Give every research agent its own scratch directory** (`<scratch>/research-<area>`) and
  forbid touching others. Two agents once collided in a shared clone path, and one `rm -rf`'d
  and re-cloned a directory another was using.
- **Test empirically before believing a changelog.** Every major bump was tried in a `git
  clone` of the repo with the full gate suite. That's how the TS 7 hold, the plugin-react
  ERESOLVE and the ESLint 10 settings pin were found.
- **Prefer removing obsolete workarounds to bumping them** (overrides, optionalDependencies,
  unused plugins). Each one removed is one less thing to maintain.
- **Precise batch instructions made first-try approvals possible:** exact install commands,
  verification commands with expected output, an explicit DO-NOT-TOUCH list, and a documented
  fallback path. All 6 batches passed review on the first attempt, in both refreshes.
- **Check which release introduced a change before writing it into the docs.** In the
  2026-11-25 run a batch report said the `@typescript/native` peer was new in typescript-eslint
  8.74.0; the final reviewer found it first appeared in 8.73.0.
- **The skill directory must be committed before the workflow starts.** The orchestrator
  checkpoints with `git add -A`, so an untracked skill would be swept into the first batch.
  Stashing it isn't an option, because the workflow runs from those files.

## 7. Refresh history

| Date | Commit | Highlights | Held | Cost |
|---|---|---|---|---|
| 2026-09-24 | 24a5d80 | next 16.3.6, react 19.3, eslint 10, vitest 5, jsdom 30, vite 8.3, motion 13 (from framer-motion), base-ui 1.8, shadcn CLI 4.21 + `cn`, +toast +questionnaire, 5 components refreshed; removed overrides, optionalDependencies, @vitejs/plugin-react | typescript 7 | 7 majors + shadcn: 21 agents (Fable + Opus), ~2.6M tokens, ~77 min; all 6 batches approved first try |
| 2026-11-25 | branch `chore/deps-refresh-2026-11-25` | next 16.4.6 (2 critical advisories), react 19.3.1, eslint 10.15, base-ui 1.9, zod 4.6.7, tailwind 4.3.5, cn 0.5, motion 14, @hookform/resolvers 7, vitest 5.1, vite 8.3.8, jsdom 31, jest-dom 8, shadcn CLI 4.23, +trace +code-block (+shiki); removed the ESLint react-version pin; agent-rules block moved to AGENTS.md; lockfile-only audit fix (31 findings → 4) | typescript 7 | 5 majors + shadcn, `shadcn-drift` area skipped: 20 agents (Fable + Opus), ~2.4M tokens, ~55 min; all 6 batches and the final sign-off approved first try |
| 2026-12-13 | Working tree | Next 16.5.1, React 19.3.1, UI SDK beta.25, local Tailwind components, one Toaster, removed the registry CLI and Base UI | TypeScript 7 | Three component migration workers plus integration checks |
