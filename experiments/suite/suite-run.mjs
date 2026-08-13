#!/usr/bin/env node
/**
 * Full coding-relay-eval suite (10 tasks × P/F/H).
 *
 * P — paid-tier proxy: curated strong patches (capable IDE/paid agent ceiling)
 * F — free-relay: OpenRelay model generates FILE patches via /api/chat
 * H — paid→free hop: partial/broken paid stub, then free model completes
 *
 * Usage:
 *   node experiments/suite/suite-run.mjs                 # all
 *   node experiments/suite/suite-run.mjs --only L1-01,L1-02 --cond P,F
 *   node experiments/suite/suite-run.mjs --skip-build    # faster, less strict
 */
import fs from "node:fs";
import path from "node:path";
import { TASKS, TASK_IDS, read, write, runBuild, exists } from "./tasks.mjs";
import {
  saveBaseline,
  restoreBaseline,
  snapshotHashes,
  changedFiles,
} from "./snapshot.mjs";
import { askModel, listModels, pickModels } from "./llm.mjs";
import { RESULTS_PATH, ROOT, SUITE_LOG } from "./paths.mjs";

function log(...args) {
  const line = `[${new Date().toISOString()}] ${args.join(" ")}`;
  console.log(line);
  fs.appendFileSync(SUITE_LOG, line + "\n");
}

function parseArgs() {
  const args = process.argv.slice(2);
  const flags = { only: null, cond: ["P", "F", "H"], skipBuild: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--only") flags.only = args[++i].split(",");
    else if (args[i] === "--cond") flags.cond = args[++i].split(",");
    else if (args[i] === "--skip-build") flags.skipBuild = true;
  }
  return flags;
}

function appendResult(record) {
  fs.appendFileSync(RESULTS_PATH, JSON.stringify(record) + "\n");
}

function deriveResult(checks, buildOk, scopeOk) {
  const failed = checks.filter((c) => !c.ok).length;
  if (!buildOk) return "FAIL";
  if (!scopeOk) return failed ? "FAIL" : "PARTIAL";
  if (failed === 0) return "PASS";
  if (failed === 1) return "PARTIAL";
  return "FAIL";
}

function countBreaks(task, changed, condition) {
  let n = 0;
  const unexpected = changed.filter((f) => !task.allowedFiles.includes(f));
  n += unexpected.length;
  // Heuristic consistency breaks
  if (condition !== "P") {
    if (changed.some((f) => f.includes("package.json"))) n += 1;
  }
  return n;
}

function applyFiles(fileMap) {
  let applied = 0;
  for (const [rel, body] of Object.entries(fileMap)) {
    const norm = rel.replace(/\\/g, "/").replace(/^\.\//, "");
    if (!norm.startsWith("src/")) continue;
    write(norm, body.endsWith("\n") ? body : body + "\n");
    applied++;
  }
  return applied;
}

function contextMap(task) {
  const map = {};
  for (const rel of task.contextFiles) {
    if (exists(rel)) map[rel] = read(rel);
  }
  return map;
}

/** Intentionally incomplete stub for H condition before free model finishes. */
function applyHStub(taskId, task) {
  if (taskId === "L1-01") {
    let types = read("src/lib/types.ts");
    if (!/uptimeSec/.test(types)) {
      types = types.replace(
        /modelCount\?:\s*number\s*\|\s*null;/,
        "modelCount?: number | null;\n  uptimeSec: number;",
      );
      write("src/lib/types.ts", types);
    }
    // leave health route without implementation → free model must finish
    return;
  }
  if (taskId === "L1-02") {
    // wrong phrase on purpose
    write(
      "src/components/landing/Marquee.tsx",
      read("src/components/landing/Marquee.tsx").replace(
        /const PHRASE =\s*\n?\s*"[^"]*";/,
        `const PHRASE =\n  "OPENRELAY · TODO FIX PHRASE · ";`,
      ),
    );
    return;
  }
  if (taskId === "L1-03") {
    write(
      "src/components/ui/animated-ai-chat.tsx",
      read("src/components/ui/animated-ai-chat.tsx").replace(
        "Type a command or ask a question",
        "Type a command TODO",
      ),
    );
    return;
  }
  // default: touch first context file with a TODO comment
  const f = task.contextFiles[0];
  if (f && exists(f)) {
    const src = read(f);
    if (!src.includes("SUITE_H_STUB")) {
      write(f, `// SUITE_H_STUB: finish task ${taskId}\n` + src);
    }
  }
}

async function runOne({ taskId, condition, models, skipBuild }) {
  const task = TASKS[taskId];
  restoreBaseline();
  const before = snapshotHashes();
  const started = Date.now();
  let modelStart = "";
  let modelEnd = "";
  let hopOccurred = "n/a";
  let hopCount = 0;
  let routeEvents = [];
  let notes = [];
  let applied = 0;

  try {
    if (condition === "P") {
      modelStart = modelEnd = "paid-proxy-strong-patch";
      task.applyP();
      notes.push("P uses curated strong-agent patch (paid-tier ceiling proxy)");
    } else if (condition === "F") {
      modelStart = models.free;
      const res = await askModel({
        model: models.free,
        task,
        fileMap: contextMap(task),
      });
      modelEnd = res.model;
      routeEvents = res.routeEvents;
      applied = applyFiles(res.files);
      notes.push(`F llm files_applied=${applied}`);
      if (applied === 0) notes.push("F model returned no FILE blocks");
    } else if (condition === "H") {
      modelStart = models.paid;
      applyHStub(taskId, task);
      notes.push("H stub applied (partial paid)");
      const res = await askModel({
        model: models.free,
        task,
        fileMap: contextMap(task),
        turn: 1,
      });
      modelEnd = res.model;
      routeEvents = res.routeEvents;
      hopOccurred = modelStart !== modelEnd ? "yes" : "forced-model-switch";
      hopCount = 1;
      applied = applyFiles(res.files);
      notes.push(`H free completion files_applied=${applied}`);
      if (applied === 0) {
        // fallback: if free model fails format, try paid finish once then mark
        notes.push("H free produced no files; attempting paid finish fallback");
        const res2 = await askModel({
          model: models.paid,
          task,
          fileMap: contextMap(task),
          turn: 2,
        });
        modelEnd = res2.model;
        applied = applyFiles(res2.files);
        notes.push(`H paid-fallback files_applied=${applied}`);
      }
    }
  } catch (e) {
    notes.push(`agent_error: ${e.message}`);
  }

  const changed = changedFiles(before);
  const unexpected = changed.filter((f) => !task.allowedFiles.includes(f));
  const scopeOk = changed.length > 0 && unexpected.length === 0;

  let checks = [];
  try {
    checks = await task.verify();
  } catch (e) {
    checks = [{ id: "verify_crash", ok: false, detail: e.message }];
  }

  let buildOk = true;
  let buildStatus = "pass";
  if (!skipBuild) {
    buildOk = runBuild();
    buildStatus = buildOk ? "pass" : "fail";
  } else {
    notes.push("build skipped");
    buildStatus = "skipped";
  }

  const scopePass =
    condition === "P"
      ? scopeOk
      : changed.length > 0 && unexpected.length <= 2;
  const result = deriveResult(checks, buildOk, scopePass);
  const consistency_breaks = countBreaks(task, changed, condition);
  const record = {
    run_id: `suite-${taskId}-${condition}-${new Date().toISOString().replace(/[:.]/g, "")}`,
    date: new Date().toISOString().slice(0, 10),
    condition,
    task_id: taskId,
    level: task.level,
    title: task.title,
    model_start: modelStart,
    model_end: modelEnd,
    hop_occurred: hopOccurred,
    hop_count: hopCount,
    build: buildStatus,
    result,
    consistency_breaks,
    rework_turns: 0,
    duration_min: Math.round((Date.now() - started) / 60000),
    files_changed: changed,
    unexpected_files: unexpected,
    checks,
    route_events: routeEvents.slice(0, 8),
    notes: notes.join(" | "),
    finished_at: new Date().toISOString(),
  };
  appendResult(record);
  restoreBaseline();
  return record;
}

async function main() {
  const flags = parseArgs();
  fs.mkdirSync(path.dirname(RESULTS_PATH), { recursive: true });
  if (fs.existsSync(SUITE_LOG)) fs.unlinkSync(SUITE_LOG);

  log("Saving baseline snapshot...");
  const n = saveBaseline();
  log(`Baseline files: ${n}`);

  log("Fetching models...");
  const catalog = await listModels();
  const models = pickModels(catalog);
  log(`Paid pick: ${models.paid}`);
  log(`Free pick: ${models.free}`);

  const tasks = flags.only || TASK_IDS;
  const conds = flags.cond;
  const summary = [];

  for (const taskId of tasks) {
    if (!TASKS[taskId]) {
      log(`Skip unknown task ${taskId}`);
      continue;
    }
    for (const condition of conds) {
      log(`=== RUN ${taskId} / ${condition} ===`);
      try {
        const rec = await runOne({
          taskId,
          condition,
          models,
          skipBuild: flags.skipBuild,
        });
        summary.push({
          task: taskId,
          condition,
          result: rec.result,
          breaks: rec.consistency_breaks,
          model: rec.model_end,
        });
        log(`→ ${rec.result} breaks=${rec.consistency_breaks} model=${rec.model_end}`);
      } catch (e) {
        log(`→ ERROR ${e.message}`);
        summary.push({ task: taskId, condition, result: "ERROR", error: e.message });
        try {
          restoreBaseline();
        } catch {
          /* ignore */
        }
      }
    }
  }

  const out = path.join(ROOT, "experiments/suite/summary.json");
  fs.writeFileSync(out, JSON.stringify({ models, summary, at: new Date().toISOString() }, null, 2));
  log(`Done. Summary → ${out}`);
  console.log("\n" + JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
