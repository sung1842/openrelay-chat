#!/usr/bin/env node
/**
 * OpenRelay coding-relay practice run (L1-01 only)
 *
 * Usage:
 *   node experiments/practice-run.mjs start --condition P
 *   node experiments/practice-run.mjs prompt
 *   node experiments/practice-run.mjs verify
 *   node experiments/practice-run.mjs finish --breaks 0 [--notes "..."]
 *   node experiments/practice-run.mjs status
 *   node experiments/practice-run.mjs abort
 *
 * Conditions: P = Paid-only, F = Free-relay, H = Paid→Free hop
 */

import { createHash } from "node:crypto";
import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const STATE_PATH = path.join(__dirname, ".practice-run-state.json");
const RESULTS_PATH = path.join(__dirname, "results.jsonl");

const TASK = {
  id: "L1-01",
  title: "Health API에 uptimeSec 필드 추가",
  prompt:
    "src/app/api/health/route.ts와 src/lib/types.ts의 HealthApiResponse에 uptimeSec: number를 추가해줘. 서버 프로세스 시작 후 경과 초(정수)를 반환하면 돼. 다른 API는 건드리지 마.",
  allowedFiles: [
    "src/app/api/health/route.ts",
    "src/lib/types.ts",
    "src/server/omniroute.ts", // probeHealth가 여기 있으면 허용
  ],
};

function args() {
  const raw = process.argv.slice(2);
  const cmd = raw[0] ?? "help";
  const flags = {};
  for (let i = 1; i < raw.length; i++) {
    if (raw[i].startsWith("--")) {
      const key = raw[i].slice(2);
      const next = raw[i + 1];
      if (!next || next.startsWith("--")) flags[key] = true;
      else {
        flags[key] = next;
        i++;
      }
    }
  }
  return { cmd, flags };
}

function sh(command, opts = {}) {
  return execSync(command, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: opts.silent ? "pipe" : "inherit",
    ...opts,
  });
}

function shCapture(command) {
  try {
    return {
      ok: true,
      out: execSync(command, { cwd: ROOT, encoding: "utf8" }).trim(),
    };
  } catch (e) {
    return {
      ok: false,
      out: (e.stdout || e.stderr || e.message || "").toString().trim(),
    };
  }
}

function readState() {
  if (!fs.existsSync(STATE_PATH)) return null;
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
}

function writeState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n");
}

function clearState() {
  if (fs.existsSync(STATE_PATH)) fs.unlinkSync(STATE_PATH);
}

function uid() {
  const d = new Date();
  const stamp = d.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return `practice-${TASK.id}-${stamp}`;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walkFiles(p, out);
    else if (/\.(ts|tsx|js|mjs|css|json|md)$/.test(name)) {
      out.push(path.relative(ROOT, p).replace(/\\/g, "/"));
    }
  }
  return out;
}

function fileHash(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

function snapshotProject() {
  const files = [
    ...walkFiles(path.join(ROOT, "src")),
    ...walkFiles(path.join(ROOT, "experiments")),
  ];
  const snap = {};
  for (const f of files) snap[f] = fileHash(f);
  return snap;
}

function changedFromSnapshot(snap) {
  const now = snapshotProject();
  const keys = new Set([...Object.keys(snap), ...Object.keys(now)]);
  const changed = [];
  for (const k of keys) {
    if (snap[k] !== now[k]) changed.push(k);
  }
  return changed.sort();
}

function printPrompt() {
  console.log("\n========== COPY THIS PROMPT ==========\n");
  console.log(TASK.prompt);
  console.log("\n======================================\n");
}

function cmdHelp() {
  console.log(`OpenRelay practice run — ${TASK.id}

Commands:
  start --condition P|F|H   Create branch + start timer + print prompt
  prompt                    Print L1-01 prompt again
  verify                    Auto-check PASS criteria (type, API, build, diff scope)
  finish --breaks N         Record result to experiments/results.jsonl
  status                    Show current practice run
  abort                     Delete local practice branch + state (keeps results)

Example:
  node experiments/practice-run.mjs start --condition P
  # ... run the prompt in your coding agent ...
  node experiments/practice-run.mjs verify
  node experiments/practice-run.mjs finish --breaks 0
`);
}

function cmdStart(flags) {
  const condition = String(flags.condition || "").toUpperCase();
  if (!["P", "F", "H"].includes(condition)) {
    console.error("Need --condition P|F|H");
    process.exit(1);
  }
  if (readState()) {
    console.error("A practice run is already active. Use: status | finish | abort");
    process.exit(1);
  }

  // Ignore untracked noise; only block modified/staged tracked files.
  const dirty = shCapture("git status --porcelain --untracked-files=no");
  if (dirty.ok && dirty.out) {
    console.error("Tracked files are dirty. Commit/stash first, then start.");
    console.error(dirty.out);
    process.exit(1);
  }

  const runId = uid();
  const branch = `exp/${runId.toLowerCase()}`;
  sh(`git checkout -b ${branch}`);

  const state = {
    run_id: runId,
    task_id: TASK.id,
    title: TASK.title,
    condition,
    branch,
    started_at: new Date().toISOString(),
    base_head: (() => {
      const head = shCapture("git rev-parse HEAD");
      return head.ok && /^[0-9a-f]{7,40}$/i.test(head.out) ? head.out : "";
    })(),
    snapshot: snapshotProject(),
    verify: null,
  };
  writeState(state);

  console.log(`\nStarted practice run`);
  console.log(`  run_id:    ${runId}`);
  console.log(`  condition: ${condition}`);
  console.log(`  branch:    ${branch}`);
  console.log(`  task:      ${TASK.id} — ${TASK.title}`);
  printPrompt();
  console.log("When the agent finishes coding:");
  console.log("  1) node experiments/practice-run.mjs verify");
  console.log("  2) node experiments/practice-run.mjs finish --breaks <N>");
}

function checkTypeHasUptime() {
  const types = fs.readFileSync(path.join(ROOT, "src/lib/types.ts"), "utf8");
  const ok = /uptimeSec\s*:\s*number/.test(types);
  return {
    id: "type_uptimeSec",
    ok,
    detail: ok
      ? "HealthApiResponse has uptimeSec: number"
      : "Missing `uptimeSec: number` in src/lib/types.ts",
  };
}

function checkHealthEndpoint() {
  const url = process.env.PRACTICE_HEALTH_URL || "http://localhost:3000/api/health";
  try {
    const res = spawnSync("curl.exe", ["-s", url], { encoding: "utf8" });
    const body = (res.stdout || "").trim();
    if (!body) {
      return {
        id: "api_uptimeSec",
        ok: false,
        detail: `Empty response from ${url}. Is \`npm run dev\` running?`,
      };
    }
    let json;
    try {
      json = JSON.parse(body);
    } catch {
      return {
        id: "api_uptimeSec",
        ok: false,
        detail: `Non-JSON health response: ${body.slice(0, 120)}`,
      };
    }
    const v = json.uptimeSec;
    const ok = typeof v === "number" && Number.isFinite(v) && v >= 0;
    return {
      id: "api_uptimeSec",
      ok,
      detail: ok
        ? `GET ${url} → uptimeSec=${v}`
        : `uptimeSec missing or not a number: ${JSON.stringify(json)}`,
    };
  } catch (e) {
    return {
      id: "api_uptimeSec",
      ok: false,
      detail: `Health request failed: ${e.message}`,
    };
  }
}

function checkBuild() {
  console.log("\nRunning npm run build...");
  const res = spawnSync("npm", ["run", "build"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: true,
    env: process.env,
  });
  const ok = res.status === 0;
  const tail = ((res.stderr || "") + "\n" + (res.stdout || ""))
    .trim()
    .split(/\r?\n/)
    .slice(-6)
    .join(" | ");
  return {
    id: "build",
    ok,
    detail: ok
      ? "npm run build succeeded"
      : `npm run build failed${tail ? ` — ${tail}` : ""}`,
  };
}

function checkDiffScope(state) {
  let gitFiles = [];
  if (state.base_head) {
    const fromGit = shCapture(`git diff --name-only ${state.base_head}`);
    gitFiles =
      fromGit.ok && fromGit.out
        ? fromGit.out
            .split(/\r?\n/)
            .filter(Boolean)
            .map((f) => f.replace(/\\/g, "/"))
        : [];
  }
  const fromSnap = state.snapshot ? changedFromSnapshot(state.snapshot) : [];
  // Prefer content snapshot (works even when repo files are still untracked).
  const files = [...new Set([...gitFiles, ...fromSnap])].filter(
    (f) => !f.startsWith("experiments/"),
  );
  const unexpected = files.filter((f) => !TASK.allowedFiles.includes(f));
  return {
    id: "diff_scope",
    ok: files.length === 0 ? false : unexpected.length === 0,
    detail:
      files.length === 0
        ? "No file changes detected"
        : unexpected.length
          ? `Out-of-scope files: ${unexpected.join(", ")}`
          : `Changed only: ${files.join(", ")}`,
    files,
    unexpected,
  };
}

function deriveResult(checks) {
  const failed = checks.filter((c) => !c.ok);
  if (failed.length === 0) return "PASS";
  if (failed.length === 1 && checks.find((c) => c.id === "build")?.ok) {
    return "PARTIAL";
  }
  return "FAIL";
}

function cmdVerify() {
  const state = readState();
  if (!state) {
    console.error("No active practice run. Start first.");
    process.exit(1);
  }

  console.log(`\nVerifying ${state.run_id} (${state.condition} / ${state.task_id})\n`);

  const checks = [
    checkTypeHasUptime(),
    checkHealthEndpoint(),
    checkDiffScope(state),
    checkBuild(),
  ];

  for (const c of checks) {
    console.log(`${c.ok ? "PASS" : "FAIL"}  [${c.id}] ${c.detail}`);
  }

  const autoResult = deriveResult(checks);
  const verify = {
    checked_at: new Date().toISOString(),
    checks,
    auto_result: autoResult,
  };
  state.verify = verify;
  writeState(state);

  console.log(`\nAuto result: ${autoResult}`);
  console.log("Count consistency breaks manually, then:");
  console.log(
    `  node experiments/practice-run.mjs finish --breaks <N>${autoResult === "PASS" ? "" : " --result " + autoResult}`,
  );
}

function cmdFinish(flags) {
  const state = readState();
  if (!state) {
    console.error("No active practice run.");
    process.exit(1);
  }
  if (!state.verify) {
    console.error("Run verify before finish.");
    process.exit(1);
  }

  const breaks = Number(flags.breaks);
  if (!Number.isFinite(breaks) || breaks < 0) {
    console.error("Need --breaks <non-negative number>");
    process.exit(1);
  }

  const allowed = ["PASS", "FAIL", "PARTIAL"];
  const result = String(flags.result || state.verify.auto_result).toUpperCase();
  if (!allowed.includes(result)) {
    console.error("--result must be PASS|FAIL|PARTIAL");
    process.exit(1);
  }

  const ended = new Date();
  const started = new Date(state.started_at);
  const durationMin = Math.round((ended - started) / 60000);

  const record = {
    run_id: state.run_id,
    date: ended.toISOString().slice(0, 10),
    condition: state.condition,
    task_id: state.task_id,
    model_start: flags["model-start"] || "",
    model_end: flags["model-end"] || "",
    hop_occurred: state.condition === "H" ? flags.hop || "unknown" : "n/a",
    hop_count: flags["hop-count"] ? Number(flags["hop-count"]) : 0,
    build: state.verify.checks.find((c) => c.id === "build")?.ok ? "pass" : "fail",
    result,
    auto_result: state.verify.auto_result,
    consistency_breaks: breaks,
    rework_turns: flags.rework ? Number(flags.rework) : 0,
    duration_min: durationMin,
    branch: state.branch,
    files_changed: state.verify.checks.find((c) => c.id === "diff_scope")?.files || [],
    notes: flags.notes || "",
    verified_at: state.verify.checked_at,
    finished_at: ended.toISOString(),
  };

  fs.appendFileSync(RESULTS_PATH, JSON.stringify(record) + "\n");
  clearState();

  console.log("\nRecorded → experiments/results.jsonl");
  console.log(JSON.stringify(record, null, 2));
  console.log("\nOptional cleanup:");
  console.log(`  git checkout main`);
  console.log(`  git branch -D ${record.branch}`);
  console.log("Or keep the branch if you want to inspect the agent diff.");
}

function cmdStatus() {
  const state = readState();
  if (!state) {
    console.log("No active practice run.");
    if (fs.existsSync(RESULTS_PATH)) {
      const lines = fs.readFileSync(RESULTS_PATH, "utf8").trim().split(/\r?\n/);
      console.log(`Results on disk: ${lines.filter(Boolean).length} run(s) in experiments/results.jsonl`);
    }
    return;
  }
  console.log(JSON.stringify(state, null, 2));
}

function cmdAbort() {
  const state = readState();
  if (!state) {
    console.log("Nothing to abort.");
    return;
  }
  const current = shCapture("git branch --show-current").out;
  shCapture("git checkout --force main");
  shCapture("git checkout --force master");
  // return to previous non-exp branch if possible
  const branches = shCapture("git branch --format=%(refname:short)");
  const mainline = (branches.out || "")
    .split(/\r?\n/)
    .find((b) => b === "main" || b === "master");
  if (mainline) sh(`git checkout ${mainline}`);
  if (current === state.branch) {
    shCapture(`git branch -D ${state.branch}`);
  } else {
    shCapture(`git branch -D ${state.branch}`);
  }
  clearState();
  console.log(`Aborted. Deleted state and attempted to remove branch ${state.branch}.`);
}

const { cmd, flags } = args();
switch (cmd) {
  case "start":
    cmdStart(flags);
    break;
  case "prompt":
    printPrompt();
    break;
  case "verify":
    cmdVerify();
    break;
  case "finish":
    cmdFinish(flags);
    break;
  case "status":
    cmdStatus();
    break;
  case "abort":
    cmdAbort();
    break;
  case "help":
  default:
    cmdHelp();
    break;
}
