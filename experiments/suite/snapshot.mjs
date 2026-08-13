import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { BASELINE_DIR, ROOT } from "./paths.mjs";

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const abs = path.join(dir, name);
    const st = fs.statSync(abs);
    if (st.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

export function saveBaseline() {
  fs.rmSync(BASELINE_DIR, { recursive: true, force: true });
  fs.mkdirSync(BASELINE_DIR, { recursive: true });
  const files = walk(path.join(ROOT, "src"));
  const manifest = [];
  for (const abs of files) {
    const rel = path.relative(ROOT, abs).replace(/\\/g, "/");
    const dest = path.join(BASELINE_DIR, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(abs, dest);
    manifest.push(rel);
  }
  // also clear StatusModeBadge / stick-to-bottom if present in baseline intent
  fs.writeFileSync(
    path.join(BASELINE_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  return manifest.length;
}

export function restoreBaseline() {
  const manifestPath = path.join(BASELINE_DIR, "manifest.json");
  if (!fs.existsSync(manifestPath)) throw new Error("No baseline snapshot");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  // Remove generated experiment files that may not be in baseline
  for (const extra of [
    "src/components/StatusModeBadge.tsx",
    "src/lib/stick-to-bottom.ts",
  ]) {
    const abs = path.join(ROOT, extra);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
  }

  for (const rel of manifest) {
    const src = path.join(BASELINE_DIR, rel);
    const dest = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

export function hashFile(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

export function changedFiles(before) {
  const after = {};
  const files = walk(path.join(ROOT, "src")).map((abs) =>
    path.relative(ROOT, abs).replace(/\\/g, "/"),
  );
  for (const rel of files) after[rel] = hashFile(rel);
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const changed = [];
  for (const k of keys) {
    if (before[k] !== after[k]) changed.push(k);
  }
  return changed.sort();
}

export function snapshotHashes() {
  const files = walk(path.join(ROOT, "src")).map((abs) =>
    path.relative(ROOT, abs).replace(/\\/g, "/"),
  );
  const snap = {};
  for (const rel of files) snap[rel] = hashFile(rel);
  return snap;
}
