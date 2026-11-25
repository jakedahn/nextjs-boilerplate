#!/usr/bin/env node
// Upstream drift of already-installed shadcn items, read-only.
//
// For each installed item, runs `shadcn@latest add <item> --diff <its file>`: a dry
// run that writes nothing. Each item gets its own call because the CLI only prints the
// first 5 files of a multi-item dry run. Then drops the noise every file carries (the
// registry's `import { cn } from "cn"` vs our `@/lib/utils` seam, plus blank-line moves)
// and reports what's left:
//   - real upstream changes you probably want,
//   - locally fixed files where upstream differs (usually upstream undoing our fix),
//   - import-only / identical files (no action).
// The locally fixed list is parsed from references/known-state.md so it lives in one place.
//
// Usage: node .claude/skills/refresh-deps/scripts/component-drift.mjs [--full]

import { execFile, execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

const run = promisify(execFile)
const root = process.cwd()
const showFull = process.argv.includes("--full")
const skillDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const env = { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0", CI: "1" }

const gitStatus = () => execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" })

const localFixes = new Map(
  [...readFileSync(path.join(skillDir, "references/known-state.md"), "utf8")
    .matchAll(/^\| `(src\/[^`]+)` \| ([0-9a-f]{7,})/gm)]
    .map(([, file, commit]) => [file, commit])
)

const items = readdirSync(path.join(root, "src/components/ui"))
  .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
  .map((file) => ({ name: file.replace(/\.tsx$/, ""), file: `src/components/ui/${file}` }))
if (existsSync(path.join(root, "src/hooks/use-mobile.ts"))) items.push({ name: "use-mobile", file: "src/hooks/use-mobile.ts" })
if (existsSync(path.join(root, "src/lib/utils.ts"))) items.push({ name: "utils", file: "src/lib/utils.ts" })

const isNoise = (diffLine) => {
  const content = diffLine.slice(1).trim()
  return content === "" || /^import \{ cn \} from "(cn|@\/lib\/utils)";?$/.test(content)
}

// Parse the CLI's boxed output for one file: "├ <path> (<action>)" then "│ │ <diff line>".
const parse = (output, file) => {
  let inTarget = false
  let action = null
  const changes = []
  for (const line of output.replace(/\x1b\[[0-9;]*m/g, "").split("\n")) {
    const header = /^[├└] (\S+) \(([^)]+)\)/.exec(line)
    if (header) {
      inTarget = header[1] === file
      if (inTarget) action = header[2]
      continue
    }
    const body = /^│ │ (.*)$/.exec(line)
    if (!inTarget || !body) continue
    if (/^(\+\+\+|---) /.test(body[1]) || !/^[+-]/.test(body[1])) continue
    changes.push(body[1])
  }
  return { action, meaningful: changes.filter((change) => !isNoise(change)) }
}

const diffItem = async (item) => {
  try {
    const { stdout } = await run("npx", ["--yes", "shadcn@latest", "add", item.name, "--diff", item.file], {
      env, maxBuffer: 16 * 1024 * 1024, timeout: 180_000,
    })
    return { ...item, ...parse(stdout, item.file) }
  } catch (error) {
    return { ...item, error: (error.stderr || error.stdout || error.message).trim().split("\n").slice(-3).join(" ") }
  }
}

const mapLimit = async (list, limit, fn) => {
  const results = new Array(list.length)
  let next = 0
  const worker = async () => {
    while (next < list.length) {
      const index = next++
      results[index] = await fn(list[index])
    }
  }
  await Promise.all(Array.from({ length: limit }, worker))
  return results
}

const before = gitStatus()
execFileSync("npx", ["--yes", "shadcn@latest", "--version"], { env, stdio: "ignore" }) // warm the npx cache once
const results = await mapLimit(items, 6, diffItem)
const after = gitStatus()
if (before !== after) {
  console.error("WARNING: the working tree changed during a --diff dry run. Inspect `git status` before continuing:")
  console.error(after)
}

const failed = results.filter((r) => r.error)
const noUpstreamFile = results.filter((r) => !r.error && r.action === null)
const compared = results.filter((r) => !r.error && r.action !== null)
const real = compared.filter((r) => !localFixes.has(r.file) && r.meaningful.length)
const localDiffers = compared.filter((r) => localFixes.has(r.file) && r.meaningful.length)
const localSame = compared.filter((r) => localFixes.has(r.file) && !r.meaningful.length)
const noAction = compared.filter((r) => !localFixes.has(r.file) && !r.meaningful.length)

const printChanges = (entry) => {
  const lines = showFull ? entry.meaningful : entry.meaningful.slice(0, 20)
  for (const change of lines) console.log(`      ${change.length > 160 ? `${change.slice(0, 157)}...` : change}`)
  if (lines.length < entry.meaningful.length) console.log(`      ... ${entry.meaningful.length - lines.length} more (use --full)`)
}

console.log(`Checked ${items.length} installed items against shadcn@latest.\n`)
console.log(`Real upstream changes (${real.length}): candidates to take (see known-state §4 for the overwrite recipe):`)
for (const entry of real) {
  console.log(`  ${entry.name} (${entry.file})`)
  printChanges(entry)
}
console.log(`\nLocally fixed, upstream differs (${localDiffers.length}): expected; keep local unless upstream now fixes the bug:`)
for (const entry of localDiffers) console.log(`  ${entry.name}: local fix ${localFixes.get(entry.file)} (${entry.meaningful.length} changed lines; --full to see)`)
if (showFull) localDiffers.forEach(printChanges)
if (localSame.length) {
  console.log(`\nLocally fixed but now identical to upstream (${localSame.length}): upstream may have adopted the fix; confirm, then drop it from known-state §4:`)
  for (const entry of localSame) console.log(`  ${entry.name}`)
}
if (noUpstreamFile.length) console.log(`\nUpstream item writes no file here (e.g. base-nova \`form\` is empty); keep local: ${noUpstreamFile.map((r) => r.name).join(", ")}`)
console.log(`\nNo action: identical or import-seam-only (${noAction.length}).`)
if (failed.length) {
  console.log(`\nFailed to diff (${failed.length}); check these manually:`)
  for (const entry of failed) console.log(`  ${entry.name}: ${entry.error}`)
}
