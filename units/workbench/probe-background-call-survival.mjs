// Probe for row 1.1 of the-workbench-runs-background-work-and-reports-its-ends.
// Question: does a call an extension starts outlive the tool call that started it?
// Run: bun units/workbench/probe-background-call-survival.mjs <detached|pinned|inprocess>
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
const mode = process.argv[2] ?? "detached";
const dir = "/tmp/bg-probe";
const out = dir + "/" + mode + ".outcome";
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const say = (line) => process.stdout.write(line + "\n");
const t0 = Date.now();
const ms = () => String(Date.now() - t0) + "ms";
const work = "sleep 2; echo child-wrote-this > " + out;
if (mode === "inprocess") {
  const started = new Promise((resolve) => setTimeout(() => resolve("promise-resolved"), 1500));
  say("[inprocess] handler answered at " + ms());
  const value = await started;
  say("[inprocess] started call finished at " + ms() + " outcome=" + value);
  process.exit(0);
}
const child = spawn("sh", ["-c", work], { stdio: "ignore" });
const how = mode === "detached" ? "unref-ed" : "left referenced";
if (mode === "detached") child.unref();
say("[child] handler answered at " + ms() + " child was " + how + " and the parent exits now");
process.exit(0);
