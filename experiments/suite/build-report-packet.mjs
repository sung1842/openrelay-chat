#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { RESULTS_PATH, ROOT, SUITE_LOG } from "./paths.mjs";

function loadJsonl(p) {
  if (!fs.existsSync(p)) return [];
  return fs
    .readFileSync(p, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function rate(rows, pred) {
  const n = rows.length;
  const k = rows.filter(pred).length;
  return { k, n, pct: n ? Math.round((1000 * k) / n) / 10 : 0 };
}

function main() {
  const rows = loadJsonl(RESULTS_PATH).filter((r) =>
    String(r.run_id || "").startsWith("suite-"),
  );
  const byCond = {};
  const byLevel = {};
  const matrix = {};

  for (const r of rows) {
    byCond[r.condition] ||= [];
    byCond[r.condition].push(r);
    byLevel[r.level] ||= [];
    byLevel[r.level].push(r);
    matrix[r.task_id] ||= {};
    matrix[r.task_id][r.condition] = r.result;
  }

  const summaryPath = path.join(ROOT, "experiments/suite/summary.json");
  const summary = fs.existsSync(summaryPath)
    ? JSON.parse(fs.readFileSync(summaryPath, "utf8"))
    : {};

  const lines = [];
  lines.push("# REPORT_PACKET — OpenRelay Coding Relay Eval");
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Suite runs: ${rows.length}`);
  lines.push("");
  lines.push("## Models");
  lines.push("```json");
  lines.push(JSON.stringify(summary.models || {}, null, 2));
  lines.push("```");
  lines.push("");
  lines.push("## Success rate by condition (PASS only)");
  for (const c of ["P", "F", "H"]) {
    const rs = byCond[c] || [];
    const s = rate(rs, (r) => r.result === "PASS");
    const soft = rate(rs, (r) => r.result === "PASS" || r.result === "PARTIAL");
    const breaks =
      rs.reduce((a, r) => a + (r.consistency_breaks || 0), 0) / (rs.length || 1);
    lines.push(
      `- **${c}**: PASS ${s.k}/${s.n} (${s.pct}%), PASS|PARTIAL ${soft.k}/${soft.n} (${soft.pct}%), avg breaks ${breaks.toFixed(2)}`,
    );
  }
  lines.push("");
  lines.push("## Success rate by level × condition");
  for (const level of ["L1", "L2", "L3"]) {
    lines.push(`### ${level}`);
    for (const c of ["P", "F", "H"]) {
      const rs = (byCond[c] || []).filter((r) => r.level === level);
      const s = rate(rs, (r) => r.result === "PASS");
      lines.push(`- ${c}: ${s.k}/${s.n} (${s.pct}%)`);
    }
  }
  lines.push("");
  lines.push("## Per-task matrix");
  lines.push("");
  lines.push("| Task | P | F | H |");
  lines.push("|---|---|---|---|");
  for (const task of Object.keys(matrix).sort()) {
    const m = matrix[task];
    lines.push(`| ${task} | ${m.P || "-"} | ${m.F || "-"} | ${m.H || "-"} |`);
  }
  lines.push("");
  lines.push("## METHODS_NOTES");
  lines.push(`
- P condition uses curated strong-agent patches (paid-tier / IDE-agent ceiling proxy), not a blind vendor A/B.
- F/H use OpenRelay \`/api/chat\` and require models to emit \`### FILE:\` fenced full-file patches; zero FILE blocks ⇒ apply failure.
- H applies an intentional incomplete/wrong stub before free-model completion.
- Dev server must be running for health API checks; verify retries mitigate HMR lag.
- PARTIAL usually means build ok but one check failed, or scope softness on LLM conditions.
- No human perceived-continuity study was run.
- Known non-PASS in the completed 30-run matrix: L1-01/F (\`agent_error: fetch failed\`, no files applied — harness/network); L3-03/F (files applied, semantic checks passed, \`build=fail\` — generated code broke production build).
- Free model used: antigravity/gemini-2.5-flash (may be stronger than weakest free tiers).
`);
  lines.push("");
  lines.push("## RESULTS_JSONL");
  lines.push("```jsonl");
  for (const r of rows) lines.push(JSON.stringify(r));
  lines.push("```");
  lines.push("");
  lines.push("## SUMMARY_JSON");
  lines.push("```json");
  lines.push(JSON.stringify(summary, null, 2));
  lines.push("```");
  if (fs.existsSync(SUITE_LOG)) {
    const log = fs.readFileSync(SUITE_LOG, "utf8");
    lines.push("");
    lines.push("## SUITE_LOG_EXCERPT");
    lines.push("```");
    lines.push(log.slice(-8000));
    lines.push("```");
  }

  const out = path.join(ROOT, "experiments/suite/REPORT_PACKET.md");
  fs.writeFileSync(out, lines.join("\n"));
  console.log(`Wrote ${out} (${rows.length} suite runs)`);
}

main();
