#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

function usage(code = 0) {
  console[code ? "error" : "log"](`Usage: check-docs-layout.mjs [target-repo] [--json]
Checks the product-delivery docs skeleton without creating files.`);
  process.exit(code);
}

const args = process.argv.slice(2);
let json = false;
let target = ".";
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--help" || arg === "-h") usage(0);
  if (arg === "--json") {
    json = true;
    continue;
  }
  if (arg.startsWith("-")) usage(1);
  if (target !== ".") usage(1);
  target = arg;
}

const root = path.resolve(target);
const checks = [];
function check(id, candidates, type) {
  const paths = candidates.map((candidate) => path.join(root, candidate));
  const ok = paths.some((candidate) => {
    if (!fs.existsSync(candidate)) return false;
    const stat = fs.statSync(candidate);
    return type === "directory" ? stat.isDirectory() : stat.isFile();
  });
  checks.push({ id, paths: candidates, type, ok });
}

check("product-dir", ["docs/product"], "directory");
check("vision", ["docs/product/VISION.md"], "file");
check("mvp", ["docs/product/MVP.md"], "file");
check("capabilities", ["docs/product/CAPABILITIES.md"], "file");
check("architecture-dir", ["docs/architecture"], "directory");
check("architecture-overview", ["docs/architecture/overview.md"], "file");
check("architecture-spine", ["docs/architecture/spine.md"], "file");
check("current-contracts", ["docs/contracts/current"], "directory");
check("change-root", ["docs/changes", "docs/requirements"], "directory");
check("changelog", ["CHANGELOG.md", "docs/CHANGELOG.md"], "file");

const result = { root, ok: checks.every((item) => item.ok), checks };
if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    console.error(`not a directory: ${root}`);
    process.exit(1);
  }
  for (const item of checks) {
    console.log(`${item.ok ? "OK" : "MISSING"} ${item.id}: ${item.paths.join(" | ")}`);
  }
  console.log(result.ok ? "Docs layout is ready." : "Docs layout is incomplete.");
}
process.exitCode = result.ok ? 0 : 1;
