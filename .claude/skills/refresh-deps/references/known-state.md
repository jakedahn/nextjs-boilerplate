# Known state of this boilerplate's dependencies

Everything here was learned the hard way during a refresh, verified empirically (scratch
clones, real gate output), and is the starting point for the next one. Treat each item as
a **claim to re-verify**, not a permanent rule: most entries say what would make them
obsolete, and how to check. Update this file at the end of every refresh (SKILL.md step 6).

Last refresh: 2026-09-24. Refresh commit `24a5d80`, merged to main at `b032c55`.

## Contents
1. Held / intentionally absent packages
2. Pins and workarounds that must stay (until their exit condition)
3. Coupled upgrades
4. shadcn/ui rules
5. Environment notes
6. Orchestration lessons
7. Refresh history

---

## 1. Held / intentionally absent packages

### typescript: held on 6.x
- **Why:** typescript-eslint (every 8.x, pulled in by `eslint-config-next/typescript`) declares
  peer `typescript >=4.8.4 <6.1.0` and throws `typescript-eslint does not support TS 7.0` at
  load, so `npm run lint` exits 2. TS 7.0 (the Go-native compiler) also ships no JS compiler
  API. Upstream tracking: typescript-eslint#10940 (blocked on the TS 7.1 API); #12518 was
  closed as not planned.
- **Exit condition:** `npm view typescript-eslint peerDependencies` admits TS ≥ 7, and the
  version eslint-config-next depends on picks it up (`npm view eslint-config-next dependencies.typescript-eslint`). At that point it's a clean bump: the
  repo's code already type-checks with 0 errors under tsc 7.0.2 with no tsconfig changes, and
  Next ≥ 16.3 type-checks through the project's `tsc` CLI (`experimental.useTypeScriptCli`
  is on by default), so `next build` will work once `tsc` is 7.
- **Rejected alternative:** Microsoft's side-by-side alias (`typescript` →
  `npm:@typescript/typescript6`, `@typescript/native` → `npm:typescript@7`). It works (the alias
  must be named exactly `@typescript/native`, and it needs next ≥ 16.3.6), but only standalone
  `tsc --noEmit` gets faster (4s → 2s here). The cost is a fragile `.bin` link order, a broken
  VS Code workspace-TS setup and guaranteed rework when 7.1 ships. Not worth it for a
  boilerplate.

### @vitejs/plugin-react: intentionally not installed
- **Why:** Vitest doesn't need it. Vite 8's built-in Oxc transform compiles the test TSX with
  the automatic JSX runtime. Installing plugin-react 6.x fails with `ERESOLVE` on npm 11: its
  optional-peer chain (`@rolldown/plugin-babel` → `@babel/plugin-transform-runtime@8` →
  `@babel/core ^8`) conflicts with the `@babel/core` 7 required by shadcn and
  eslint-plugin-react-hooks. The only fix is a permanent `overrides` entry for a package that
  never actually gets installed.
- **Re-add only if** tests fail with JSX/transform errors ("React is not defined",
  "Unexpected token <"), or someone wants the React Compiler in tests. Fallback: add
  `"overrides": { "@babel/plugin-transform-runtime": "^7.29.0" }` **before** installing
  `@vitejs/plugin-react@^6`, and document the override in CLAUDE.md.

### Already-latest packages that rarely move
class-variance-authority, cmdk, embla-carousel-react, next-themes, react-day-picker,
tw-animate-css, recharts. Don't spend research effort on these unless the drift script shows
movement.

## 2. Pins and workarounds that must stay (until their exit condition)

| What | Where | Why | Remove when (check) |
|---|---|---|---|
| `settings: { react: { version: "19" } }` | `eslint.config.mjs` | eslint-plugin-react's `"detect"` calls `context.getFilename()`, which was removed in ESLint 10 | eslint-plugin-react supports ESLint 10 natively (`npm view eslint-plugin-react peerDependencies.eslint` includes `^10`); remove the pin and confirm `npm run lint` passes |
| 3 × `npm warn ERESOLVE overriding peer dependency` on install; `npm ls eslint` exits 1 (ELSPROBLEMS) | npm output | eslint-plugin-react 7.37.x, jsx-a11y 6.10.x and import 2.32.x bundled by eslint-config-next don't declare ESLint 10 peers yet | all three publish ESLint 10 peer ranges (`npm view <plugin> peerDependencies.eslint`). **Never** "fix" these with `--legacy-peer-deps`, `--force` or `.npmrc` |
| Next-managed `<!-- BEGIN/END:nextjs-agent-rules -->` block at the end of CLAUDE.md | `CLAUDE.md` | Next ≥ 16.3 `next dev` upserts it when it detects an AI agent (`agentRules`, default on). Committing it keeps the tree clean | never; don't edit inside the block. Put repo notes above it |
| `vite` and `@testing-library/dom` as explicit devDependencies | `package.json` | required peers of vitest 5 / jest-dom 7 / RTL 16; implicit peers are invisible to `npm outdated` | never |

**Things that must NOT come back:**
- `overrides` for next's postcss/sharp. A stale `sharp` override once kept a vulnerable sharp
  0.35.3 locked under a patched Next. If a security override is ever needed, remove it in the
  same commit that bumps the parent to a fixed version.
- Platform `optionalDependencies` (`@tailwindcss/oxide-linux-x64-gnu`,
  `lightningcss-linux-x64-gnu`). This was a workaround for npm/cli#4828, fixed in npm ≥ 11.3.
  The macOS-generated lockfile now records the linux binaries itself. Confirmed by CI (ubuntu,
  `npm ci`) on 2026-09-24.
- `framer-motion` as a direct dependency. The canonical package is `motion` (import from
  `motion/react`; `motion/react-client` in Server Components). framer-motion appearing
  *transitively* under motion is expected.
- `clsx` / `tailwind-merge` as direct dependencies. `cn` (shadcn's zero-dependency package,
  github.com/shadcn-ui/cn) replaces both, re-exported from `@/lib/utils`.

## 3. Coupled upgrades

- `@supabase/ssr` and `@supabase/supabase-js` move together (ssr 0.12.7 peers supabase-js ≥ 2.114).
- `@shadcn/react` is 0.x, so a caret range does **not** admit the next minor (`^0.2.0` excludes
  0.3). Edit the range by hand. New registry components (e.g. questionnaire →
  `@shadcn/react/questionnaire`) fail type-check if it lags.
- `next` and `eslint-config-next` share a version. Bump them together, along with `react`,
  `react-dom` and `@types/react*`.
- The test toolchain (vitest, vite, jsdom, @testing-library/*) moves as one batch.
- Put the shadcn CLI and component work **after** runtime deps settle: new components may
  need newer `@base-ui/react` / `lucide-react` / `@shadcn/react`.
- zod: avoid 4.5.x (OOM regression). 4.6+ is fine. Use the non-deprecated APIs `z.email()` and
  `z.flattenError(err)`.

## 4. shadcn/ui rules

The style is `base-nova` (Base UI, not Radix). The live registry lives at
`https://ui.shadcn.com/r/styles/base-nova/registry.json`. Only `registry:ui` items count as
components (63 on 2026-09-24). Ignore examples, blocks, fonts and styles.

**Never:**
- `shadcn init` (with or without `--force`). It rewrites `--font-sans` in globals.css to a
  self-reference (breaking Geist, which layout.tsx sets via `--font-geist-sans`) and replaces
  the colorful `--chart-1..5` tokens with neutral grays.
- `shadcn add --all`. It overwrites the local fixes below, fails 3 tests and 2 lint rules,
  downgrades recharts and re-adds date-fns.
- `shadcn add chart`. The registry pins `recharts@3.8.0` and rewrites package.json to `^3.8.0`.
- `shadcn add calendar`. It re-adds `date-fns`, which was removed on purpose in f4eb95d.

**Locally fixed components (upstream still has the bug; never overwrite):**

| File | Local fix commit | Upstream problem |
|---|---|---|
| `src/components/ui/alert-dialog.tsx` | 9a8b75f | regression; covered by alert-dialog.test.tsx |
| `src/components/ui/slider.tsx` | c117bac | bug; covered by slider.test.tsx |
| `src/components/ui/carousel.tsx` | c022fa2 | fails `react-hooks/set-state-in-effect`, leaks a listener |
| `src/components/ui/calendar.tsx` | 503b148 | keyboard-focus bug; add re-pulls date-fns |
| `src/components/ui/sidebar.tsx` | 330df36 | RTL/`dir` bug |
| `src/components/ui/navigation-menu.tsx` | 62d52d2 | invalid Tailwind selectors for Base UI |
| `src/components/ui/form.tsx` | 45e5718 | hand-ported to Base UI; upstream base-nova `form` item writes no file at all |
| `src/hooks/use-mobile.ts` | f6b96b4 | upstream fails lint; local version is SSR-safe |

If upstream ever fixes one of these, confirm by diffing, then take it with `merge-manually`
and keep the test passing. Update this table either way.

**CLI mechanics that bit us:**
- `--yes` does **not** answer "file already exists, overwrite?" prompts. When adding new
  components: `printf 'n\n' | npx --no-install shadcn add <names> --yes` (declines overwriting
  shared registryDependencies). When refreshing chosen components:
  `npx --no-install shadcn add <names> --overwrite --yes </dev/null`. Avoid `yes n |`: under
  `pipefail` it exits 141 (SIGPIPE).
- Refreshing a component also rewrites its registryDependencies (e.g. `field` rewrites
  button, label and separator) with import-only churn. Restore those from git afterwards.
- New and overwritten files arrive with `import { cn } from "cn"`. Rewrite them to
  `import { cn } from "@/lib/utils"` so the repo keeps a single seam:
  `grep -rl '^import { cn } from "cn"$' src/components | xargs perl -pi -e 's#^import \{ cn \} from "cn"$#import { cn } from "\@/lib/utils"#'`
  Afterwards `grep -rn 'from "cn"' src` should list only `src/lib/utils.ts`.
- Read-only preview of what upstream would change: `npx shadcn@latest add <name> --diff`.
  (`shadcn diff` is deprecated.)
- The shadcn MCP `list_items_in_registries` returned a **stale** list (61 items, no toast or
  questionnaire). Trust the live registry JSON / `npx shadcn@latest search @shadcn` / the
  drift script.
- The CLI won't bump existing dependency ranges it needs (see `@shadcn/react` above).

**How to classify drift in installed components:** run
`node .claude/skills/refresh-deps/scripts/component-drift.mjs` (read-only, ~80s). It dry-runs
`shadcn@latest add <item> --diff <file>` once per item, because a multi-item dry run only
prints its first 5 files. It filters out the `cn` import noise and sorts the results into:
real upstream changes, locally fixed files where upstream differs (expected), and no action.
On 2026-09-24, before the refresh, 46 files differed only by that import, 5 had real
className-only upstream changes (taken), and the 7 locally fixed files plus use-mobile showed
upstream *undoing* local fixes (kept local). After the refresh: 0 real changes and 7 locally
fixed differing, which is the expected steady state.

**Two toast systems ship:** `toast.tsx` (Base UI) and `sonner.tsx` both export a `Toaster`.
Neither is mounted; mount only one.

## 5. Environment notes

- jsdom 30 requires Node ≥ 24.15. On older 24.x, installs print EBADENGINE warnings (tests
  still pass) and **`npm outdated` misreports jsdom's latest as 29.x**. That's one reason the
  drift script uses `npm view` instead.
- CI (`.github/workflows/ci.yml`): ubuntu-latest, `setup-node` 24, `npm ci` → lint → type-check
  → test → build. A green CI run on the merged result is the final confirmation for anything
  lockfile/platform-related.
- Next ≥ 16.3 `next build` type-checks the **whole** tsconfig include (tests, vitest.config.ts,
  `.next/dev/types`) via the tsc CLI, so a test-only type error now fails the build.
- The pre-existing `npm audit` findings on 2026-09-24 were fast-uri, js-yaml, hono and qs, all
  transitive and all fixable in range with `npm audit fix` (lockfile-only). Plan
  `plans/012-toolchain-hygiene.md` covers them.
- Vite warns that `vitest.config.ts` is ESM loaded as CJS. Harmless today; renaming it to
  `.mts` needs `"**/*.mts"` added to the tsconfig include (plan 012).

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
  fallback path. All 6 batches passed review on the first attempt.

## 7. Refresh history

| Date | Commit | Highlights | Held | Cost |
|---|---|---|---|---|
| 2026-09-24 | 24a5d80 | next 16.3.6, react 19.3, eslint 10, vitest 5, jsdom 30, vite 8.3, motion 13 (from framer-motion), base-ui 1.8, shadcn CLI 4.21 + `cn`, +toast +questionnaire, 5 components refreshed; removed overrides, optionalDependencies, @vitejs/plugin-react | typescript 7 | 7 majors + shadcn: 21 agents (Fable + Opus), ~2.6M tokens, ~77 min; all 6 batches approved first try |
