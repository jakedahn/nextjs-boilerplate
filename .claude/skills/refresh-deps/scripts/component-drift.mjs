#!/usr/bin/env node
// UI SDK wrappers live in this repo. Check their package entries against the installed release.
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import ts from "typescript"

const read = (file) => readFileSync(file, "utf8")
const { dependencies } = JSON.parse(read("package.json"))
const version = dependencies["@ui-sdk/react"]
for (const name of ["@ui-sdk/core", "@ui-sdk/react"]) {
  const installed = JSON.parse(read(join("node_modules", name, "package.json"))).version
  if (dependencies[name] !== version || installed !== version) {
    throw new Error(`Pin both UI SDK packages to the same installed version. ${name} is ${installed}, requested ${dependencies[name]}.`)
  }
}

const entries = new Set()
for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.tsx?$/.test(file)) continue
  for (const { fileName } of ts.preProcessFile(read(join("src", file)), true, true).importedFiles) {
    if (fileName.startsWith("@ui-sdk/")) entries.add(fileName)
  }
}
for (const entry of entries) import.meta.resolve(entry)
console.log(`UI SDK ${version} · ${entries.size} public imports checked`)
if (process.argv.includes("--full")) console.log([...entries].sort().join("\n"))
