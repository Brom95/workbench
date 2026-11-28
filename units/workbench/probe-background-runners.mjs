// Measurement for the wiring rows: the queue over the real runners on this machine.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createBackgroundQueue, createCommandRunner, createProcPressureReader, createScriptRunner, buildBackgroundTools } from "./background-work.js";

const baseDir = mkdtempSync(join(tmpdir(), "bg-real-"));
const figures = createProcPressureReader((p) => readFileSync(p, "utf8"));
const read = figures();
process.stdout.write("figures read from " + read.source + ": pressure " + read.memoryPressure + ", available " + read.memoryAvailableBytes + " bytes, total " + read.memoryTotalBytes + " at " + read.readAt + "\n");

const queue = createBackgroundQueue({
  limit: 3,
  pressureFloor: 0.95,
  readPressure: figures,
  runCommand: createCommandRunner({ baseDir, writeFile: (p, c) => writeFileSync(p, c) }),
  runScript: createScriptRunner({
    timeoutMs: 30000,
    tools: {
      bash: ({ command }) => new Promise((resolve) => {
        const child = spawn("sh", ["-c", command], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        if (child.stdout) child.stdout.on("data", (d) => { out += String(d); });
        child.on("exit", (code) => resolve({ out, code }));
      }),
    },
  }),
  deliver: (task, mode) => process.stdout.write("delivered " + task.id + " mode " + mode + "\n"),
  isInFlight: () => false,
});

const tools = buildBackgroundTools(queue);
const started = await tools.start.execute("p1", { kind: "command", command: "sleep 1; echo command-said-this", name: "real command" });
process.stdout.write(started.text + "\n");
const startedScript = await tools.start.execute("p2", { kind: "script", script: "const r = await tools.bash({ command: 'echo script-ran-a-tool' }); log(r.out.trim()); return 'script returned its own value';", name: "real script" });
process.stdout.write(startedScript.text + "\n");

await new Promise((resolve) => setTimeout(resolve, 2500));
process.stdout.write((await tools.status.execute("p3", {})).text + "\n");
for (const task of queue.stateOf()) {
  process.stdout.write("file " + task.id + " " + (task.outputPath ? String(existsSync(task.outputPath)) : "no output file") + "\n");
}
process.stdout.write("deliver: " + JSON.stringify(queue.deliverFinished()) + "\n");
process.stdout.write("deliver again: " + JSON.stringify(queue.deliverFinished()) + "\n");

const cutOff = await tools.start.execute("p4", { kind: "command", command: "sleep 5; echo never", name: "cut off", timeout: 0.5 });
await new Promise((resolve) => setTimeout(resolve, 1500));
const lines = (await tools.status.execute("p5", {})).text.split("\n");
process.stdout.write(lines.filter((line) => line.includes(cutOff.details.id)).join("\n") + "\n");
void mkdirSync;
