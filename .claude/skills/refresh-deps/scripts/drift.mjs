#!/usr/bin/env node
// Drift snapshot for the boilerplate: every direct dependency (range, installed,
// latest stable, bump size) plus shadcn registry coverage for the configured style.
//
// Uses `npm view <pkg> dist-tags.latest` rather than `npm outdated`, because
// `npm outdated` filters by the local Node's engines and under-reports (e.g. it
// showed jsdom 29.x as "latest" on Node 24.12 when 30.x was out).
//
// Usage: node .claude/skills/refresh-deps/scripts/drift.mjs [--json]

import { execFile } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { promisify } from "node:util"

const run = promisify(execFile)
const root = process.cwd()
const asJson = process.argv.includes("--json")

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"))

const parseVersion = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? "")
  return match ? match.slice(1, 4).map(Number) : null
}

const compare = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

// Caret semantics: ^1.2.3 -> <2.0.0, ^0.2.3 -> <0.3.0, ^0.0.3 -> <0.0.4
const caretAdmits = (range, version) => {
  const floor = parseVersion(range.replace(/^[\^~]/, ""))
  const candidate = parseVersion(version)
  if (!floor || !candidate || compare(candidate, floor) < 0) return false
  if (range.startsWith("~")) return candidate[0] === floor[0] && candidate[1] === floor[1]
  if (!range.startsWith("^")) return compare(candidate, floor) === 0
  if (floor[0] > 0) return candidate[0] === floor[0]
  if (floor[1] > 0) return candidate[0] === 0 && candidate[1] === floor[1]
  return compare(candidate, floor) === 0
}

const bumpKind = (from, to) => {
  const a = parseVersion(from)
  const b = parseVersion(to)
  if (!a || !b) return "unknown"
  if (compare(a, b) >= 0) return "none"
  if (a[0] !== b[0] || (a[0] === 0 && a[1] !== b[1])) return "major"
  if (a[1] !== b[1]) return "minor"
  return "patch"
}

const installedVersion = (name) => {
  const file = path.join(root, "node_modules", name, "package.json")
  return existsSync(file) ? readJson(file).version : null
}

const latestVersion = async (name) => {
  try {
    const { stdout } = await run("npm", ["view", name, "dist-tags.latest"], { timeout: 60_000 })
    return stdout.trim() || null
  } catch {
    return null
  }
}

const mapLimit = async (items, limit, fn) => {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await fn(items[index])
    }
  }
  await Promise.all(Array.from({ length: limit }, worker))
  return results
}

const pkg = readJson(path.join(root, "package.json"))
const sections = ["dependencies", "devDependencies", "optionalDependencies"]
const entries = sections.flatMap((section) =>
  Object.entries(pkg[section] ?? {}).map(([name, range]) => ({ name, range, section }))
)

const packages = await mapLimit(entries, 8, async (entry) => {
  const installed = installedVersion(entry.name)
  const latest = await latestVersion(entry.name)
  const from = installed ?? entry.range.replace(/^[\^~]/, "")
  return {
    ...entry,
    installed,
    latest,
    bump: latest ? bumpKind(from, latest) : "unknown",
    rangeAdmitsLatest: latest ? caretAdmits(entry.range, latest) : null,
  }
})

// shadcn registry coverage for the style in components.json
let shadcn = null
const componentsFile = path.join(root, "components.json")
if (existsSync(componentsFile)) {
  const { style } = readJson(componentsFile)
  const uiDir = path.join(root, "src/components/ui")
  const local = readdirSync(uiDir)
    .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
    .map((file) => file.replace(/\.tsx$/, ""))
  try {
    const response = await fetch(`https://ui.shadcn.com/r/styles/${style}/registry.json`)
    const registry = await response.json()
    const upstream = registry.items
      .filter((item) => item.type === "registry:ui")
      .map((item) => ({ name: item.name, dependencies: item.dependencies ?? [] }))
    const upstreamNames = new Set(upstream.map((item) => item.name))
    shadcn = {
      style,
      upstreamCount: upstream.length,
      localCount: local.length,
      newUpstream: upstream.filter((item) => !local.includes(item.name)),
      localOnly: local.filter((name) => !upstreamNames.has(name)),
    }
  } catch (error) {
    shadcn = { style, error: `registry fetch failed: ${error.message}` }
  }
}

const report = { node: process.version, npm: (await run("npm", ["-v"])).stdout.trim(), packages, shadcn }

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
  process.exit(0)
}

const outdated = packages.filter((p) => p.bump !== "none")
const pad = (value, width) => String(value ?? "-").padEnd(width)
console.log(`Node ${report.node} · npm ${report.npm}\n`)
if (outdated.length === 0) {
  console.log("All direct dependencies are at latest stable.")
} else {
  console.log(`${pad("package", 34)}${pad("section", 16)}${pad("range", 12)}${pad("installed", 11)}${pad("latest", 11)}${pad("bump", 8)}range-ok`)
  for (const p of outdated.sort((a, b) => a.bump.localeCompare(b.bump) || a.name.localeCompare(b.name))) {
    console.log(`${pad(p.name, 34)}${pad(p.section, 16)}${pad(p.range, 12)}${pad(p.installed, 11)}${pad(p.latest, 11)}${pad(p.bump, 8)}${p.rangeAdmitsLatest ? "yes" : "NO (edit range)"}`)
  }
}
const notInstalled = packages.filter((p) => !p.installed).map((p) => p.name)
if (notInstalled.length) console.log(`\nNot installed locally (run npm ci for accurate "installed"): ${notInstalled.join(", ")}`)

if (shadcn?.error) {
  console.log(`\nshadcn: ${shadcn.error}`)
} else if (shadcn) {
  console.log(`\nshadcn (${shadcn.style}): ${shadcn.upstreamCount} registry:ui upstream, ${shadcn.localCount} local`)
  console.log(`  new upstream: ${shadcn.newUpstream.map((i) => `${i.name}${i.dependencies.length ? ` [${i.dependencies.join(", ")}]` : ""}`).join(", ") || "none"}`)
  console.log(`  local-only:   ${shadcn.localOnly.join(", ") || "none"}`)
  console.log("  (changes to already-installed components need the scratch-clone diff; see known-state.md)")
}
