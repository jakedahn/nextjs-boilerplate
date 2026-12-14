#!/usr/bin/env node
// Drift snapshot for the boilerplate: every direct dependency (range, installed,
// latest stable, bump size).
//
// Uses `npm view <pkg> dist-tags.latest` rather than `npm outdated`, because
// `npm outdated` filters by the local Node's engines and under-reports (e.g. it
// showed jsdom 29.x as "latest" on Node 24.12 when 30.x was out).
//
// Usage: node .claude/skills/refresh-deps/scripts/drift.mjs [--json]

import { execFile } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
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
  if (!range.startsWith("^") && !range.startsWith("~")) return range === version
  const floor = parseVersion(range.replace(/^[\^~]/, ""))
  const candidate = parseVersion(version)
  if (!floor || !candidate || compare(candidate, floor) < 0) return false
  if (range.startsWith("~")) return candidate[0] === floor[0] && candidate[1] === floor[1]
  if (floor[0] > 0) return candidate[0] === floor[0]
  if (floor[1] > 0) return candidate[0] === 0 && candidate[1] === floor[1]
  return compare(candidate, floor) === 0
}

const bumpKind = (from, to) => {
  const a = parseVersion(from)
  const b = parseVersion(to)
  if (!a || !b) return "unknown"
  // A new UI SDK beta can change only the suffix of an exact pin.
  if (from.includes("-") && from !== to && compare(a, b) === 0) return "prerelease"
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

const report = { node: process.version, npm: (await run("npm", ["-v"])).stdout.trim(), packages }

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
  process.exit(0)
}

const outdated = packages.filter((p) => p.bump !== "none")
const pad = (value, width) => String(value ?? "-").padEnd(width)
console.log(`Node ${report.node} · npm ${report.npm}\n`)
if (outdated.length === 0) {
  console.log("All direct dependencies match npm's latest tags.")
} else {
  console.log(`${pad("package", 34)}${pad("section", 16)}${pad("range", 18)}${pad("installed", 18)}${pad("latest", 18)}${pad("bump", 13)}range-ok`)
  for (const p of outdated.sort((a, b) => a.bump.localeCompare(b.bump) || a.name.localeCompare(b.name))) {
    const status = p.rangeAdmitsLatest === null ? "unknown" : p.rangeAdmitsLatest ? "yes" : "NO (edit range)"
    console.log(`${pad(p.name, 34)}${pad(p.section, 16)}${pad(p.range, 18)}${pad(p.installed, 18)}${pad(p.latest, 18)}${pad(p.bump, 13)}${status}`)
  }
}
const notInstalled = packages.filter((p) => !p.installed).map((p) => p.name)
if (notInstalled.length) console.log(`\nNot installed locally (run npm ci for accurate "installed"): ${notInstalled.join(", ")}`)
