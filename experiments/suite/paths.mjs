import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, "../..");
export const BASELINE_DIR = path.join(ROOT, "experiments/baseline/snap");
export const RESULTS_PATH = path.join(ROOT, "experiments/results.jsonl");
export const SUITE_LOG = path.join(ROOT, "experiments/suite/suite.log");
