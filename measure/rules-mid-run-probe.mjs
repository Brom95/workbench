// A live reading for the-rules-a-run-is-told-moved-rules-in-the-request-it-actually-sends.
// Question: when a standing rule moves while a run is in flight, does the request that run sends next carry the
// moved rule? A scratch agent home holds the rules text and the workbench extension is loaded from it; a probe
// extension writes a marker rule at the turn boundary and logs, for every request the session sends, whether the
// text the provider is about to receive carries the marker. The model is then asked to name the rule carrying it.
// Run: bun measure/rules-mid-run-probe.mjs
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const AGENT_HOME = process.env.PROBE_AGENT_SOURCE || join(process.env.HOME || "", ".pi", "agent");
const MARKER = "DELTA" + String(Date.now()).slice(-4);
const dir = mkdtempSync(join(tmpdir(), "rules-mid-run-"));
const agentDir = join(dir, "agent");
const projectDir = join(dir, "project");
mkdirSync(agentDir, { recursive: true });
mkdirSync(projectDir, { recursive: true });
symlinkSync(join(AGENT_HOME, "packages"), join(agentDir, "packages"));
for (const file of ["auth.json", "models.json"]) {
  if (existsSync(join(AGENT_HOME, file))) copyFileSync(join(AGENT_HOME, file), join(agentDir, file));
}
writeFileSync(join(agentDir, "settings.json"), JSON.stringify({ packages: ["packages/pi-workbench"], defaultTools: ["+codemode", "+tool_search"], codemode: { mode: "only" } }, null, 2));
const rulesPath = join(agentDir, "RULES.md");
const rulesBefore = ["# Rules", "", "1. **Standing rule one.** Do the work in small steps.", "", "2. **Standing rule two.** Write the finding down.", ""].join("\n");
writeFileSync(rulesPath, rulesBefore);
const extPath = join(import.meta.dirname, "rules-mid-run-probe.extension.mjs");
const promptText = [
  "Before answering anything, call the codemode tool twice, each time with a script whose whole body is: await tools.bash({ command: \"true\" }). Do not write the call as text; make the call.",
  "After that tool result, answer with the full text of every standing rule in your instructions whose text contains a made-up token of the shape AAAA-VALUE, where AAAA is digits. Say plainly whether you saw it in the instructions you were given or only in the conversation.",
  "If no standing rule mentions it, answer with exactly NO-MARKER.",
].join(" ");
const ran = spawnSync("pi", ["--agent-dir", agentDir, "--extension", extPath, "--print", "--thinking", "off", promptText], {
  cwd: projectDir,
  encoding: "utf8",
  timeout: 240000,
  env: { ...process.env, PI_CODING_AGENT_DIR: agentDir, PROBE_RULES_FILE: rulesPath, PROBE_MARKER: MARKER },
  maxBuffer: 16 * 1024 * 1024,
});
const out = String(ran.stdout || "");
const err = String(ran.stderr || "");
const probeLines = err.split("\n").filter((line) => line.includes("probe:"));
const watchLines = err.split("\n").filter((line) => line.includes("rules watch") || line.includes("machine-rules-section"));
console.log("marker: " + MARKER);
console.log("exit: " + ran.status + (ran.error ? " error " + ran.error.message : ""));
console.log("requests seen: " + probeLines.length);
for (const line of probeLines) console.log("  " + line);
console.log("workbench lines: " + watchLines.length);
for (const line of watchLines.slice(0, 8)) console.log("  " + line.slice(0, 200));
console.log("answer: " + out.trim().slice(0, 700));
console.log("answer quotes the marker: " + (out.includes(MARKER + "-VALUE") ? "yes" : "no"));
console.log("rules file after: " + JSON.stringify(readText(rulesPath)).slice(0, 400));
function readText(path) {
  const { readFileSync } = require("node:fs");
  return readFileSync(path, "utf8");
}
