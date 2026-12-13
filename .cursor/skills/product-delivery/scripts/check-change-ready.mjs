#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";

function usage(code = 0) {
  console[code ? "error" : "log"](`Usage: check-change-ready.mjs <change-dir|brief.md> [--base GIT_REV] [--changed PATH] [--json]
Checks gate states and edits to other Frozen change packages. --changed may repeat.`);
  process.exit(code);
}

function parseArgs(argv) {
  const result = { target: null, base: null, changed: [], json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") usage(0);
    if (arg === "--json") {
      result.json = true;
      continue;
    }
    if (arg === "--base" || arg === "--changed") {
      const value = argv[++i];
      if (!value) usage(1);
      if (arg === "--base") result.base = value;
      else result.changed.push(value);
      continue;
    }
    if (arg.startsWith("-") || result.target) usage(1);
    result.target = arg;
  }
  if (!result.target) usage(1);
  return result;
}

function bulletProp(text, keys) {
  const escaped = keys.map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const match = text.match(new RegExp(`^-\\s+\\*{0,2}(?:${escaped})\\*{0,2}\\s*[:：]\\s*(.+?)\\s*$`, "mi"));
  return match?.[1].replace(/^\*{0,2}/, "").replace(/\*{0,2}$/, "").trim() ?? "";
}

function readStatus(briefPath) {
  try {
    return bulletProp(fs.readFileSync(briefPath, "utf8"), ["状态", "status"]);
  } catch {
    return "";
  }
}

function normalizeState(value) {
  const state = value.trim().toLowerCase().replace(/[_\s]+/g, "-");
  return {
    "已确认": "confirmed",
    "确认": "confirmed",
    "已通过": "approved",
    "通过": "approved",
    "不适用": "not-applicable",
    "待确认": "pending",
  }[state] ?? state;
}

function parseGates(text) {
  const gates = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 3) continue;
    const name = cells[0].toLowerCase();
    if (!["intent", "experience", "contract", "design", "acceptance"].includes(name)) continue;
    gates.set(name, { state: normalizeState(cells[1]), evidence: cells.slice(2).join(" | ").trim() });
  }
  return gates;
}

function git(root, args) {
  return spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
}

const args = parseArgs(process.argv.slice(2));
const input = path.resolve(args.target);
const briefPath = fs.existsSync(input) && fs.statSync(input).isDirectory() ? path.join(input, "brief.md") : input;
const changeDir = path.dirname(briefPath);
const errors = [];
const warnings = [];
let text = "";
if (!fs.existsSync(briefPath) || !fs.statSync(briefPath).isFile()) {
  errors.push(`brief not found: ${briefPath}`);
} else {
  text = fs.readFileSync(briefPath, "utf8");
}

const status = text ? bulletProp(text, ["状态", "status"]) : "";
const size = text ? bulletProp(text, ["档位", "size"]) : "";
if (text && !["Implementing", "Frozen"].includes(status)) {
  errors.push(`brief status must be Implementing or Frozen before final freeze; got ${status || "(missing)"}`);
}

const gates = parseGates(text);
const names = ["intent", "experience", "contract", "design", "acceptance"];
for (const name of names) {
  const gate = gates.get(name);
  if (!gate) {
    errors.push(`missing gate row: ${name}`);
    continue;
  }
  const expected = name === "acceptance" ? ["approved"] : ["confirmed", "not-applicable"];
  if (!expected.includes(gate.state)) {
    errors.push(`${name} must be ${expected.join(" or ")}; got ${gate.state || "(empty)"}`);
  }
  if (["confirmed", "approved"].includes(gate.state) && (!gate.evidence || /^(?:-|—|todo|tbd|pending|待确认)$/i.test(gate.evidence))) {
    errors.push(`${name} needs confirmation text or an evidence pointer`);
  }
  if (size.toUpperCase() === "L" && gate.state === "not-applicable") {
    errors.push(`L cannot mark ${name} not-applicable`);
  }
}

const root = path.resolve(changeDir, "../../..");
const changed = new Set(args.changed.map((item) => path.isAbsolute(item) ? path.relative(root, item) : item.replace(/\\/g, "/")));
const diff = git(root, ["diff", "--relative", "--name-only", "--diff-filter=ACDMRTUXB", args.base ?? "HEAD", "--", "docs/changes", "docs/requirements"]);
if (!diff.error && diff.status === 0) {
  for (const item of diff.stdout.split(/\r?\n/).filter(Boolean)) changed.add(item);
} else if (args.base) {
  errors.push(`cannot inspect git diff at ${args.base}: ${diff.stderr.trim() || diff.error?.message}`);
} else if (changed.size === 0) {
  warnings.push("git diff unavailable; Frozen-package edit check was not run");
}

const frozenEdits = [];
for (const changedPath of changed) {
  const match = changedPath.match(/^docs\/(?:changes|requirements)\/([^/]+)\//);
  if (!match) continue;
  const packageDir = path.join(root, "docs", changedPath.split("/")[1], match[1]);
  if (path.resolve(packageDir) === path.resolve(changeDir)) continue;
  if (readStatus(path.join(packageDir, "brief.md")).toLowerCase() === "frozen") frozenEdits.push(changedPath);
}
for (const item of frozenEdits) errors.push(`Frozen package edited: ${item}`);

const result = {
  brief: briefPath,
  status,
  size,
  gates: Object.fromEntries(gates),
  frozenEdits,
  errors,
  warnings,
  ok: errors.length === 0,
};
if (args.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const warning of warnings) console.warn(`WARN ${warning}`);
  for (const error of errors) console.error(`ERROR ${error}`);
  if (result.ok) console.log(`Change is ready: ${briefPath}`);
}
process.exitCode = result.ok ? 0 : 1;
