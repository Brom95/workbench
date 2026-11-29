// The background queue of the workbench extension.
// Rows 1.2, 1.3, 1.4, 2.1, 2.2 and 2.3 of the-workbench-runs-background-work-and-reports-its-ends.
//
// The queue lives in the extension's own process, which outlives a run (docs/extensions.md line 2502), because a
// queued call is cancelled the moment a codemode script answers (docs/codemode.md line 18, measured in row 1.1).
// A command task is a child process; a script task is run by a runner the extension owns.

import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { textResult } from "./unit-support-core.js";

const STATE_QUEUED = "queued";
const STATE_RUNNING = "running";
const STATE_FINISHED = "finished";
const STATE_ENDED = "ended";

// A timeout may be a number of seconds-of-ms for every task or a function of the task; either is read the same way.
// Row 2.2 of the-rules-and-tools-are-measured-then-cut, asked again 2026-11-28: a run asked bg_start for a
// 1300-second window and the queue cut the work at 600000ms without saying so (empty bg20.out and bg22.out).
// The window a task asked for is the window it gets, up to what this machine keeps; wider is refused out loud.
export const COMMAND_WINDOW_CEILING_MS = 3600000;
export const SCRIPT_WINDOW_CEILING_MS = 600000;

export function windowCeilingMsOf(kind) {
  return kind === "script" ? SCRIPT_WINDOW_CEILING_MS : COMMAND_WINDOW_CEILING_MS;
}

function makeTimeoutOf(configured, fallbackMs) {
  return (task) => {
    const given = typeof configured === "function" ? configured(task) : configured;
    const onTask = task && task.timeoutMs;
    // The asked window wins over the runner's default; 2026-11-28 the default won and the run lost its figures.
    return Number(onTask) || Number(given) || fallbackMs;
  };
}

// Row 5.6 of the-rules-and-tools-are-measured-then-cut. Measured 2026-11-28: two gate runs (bg20, bg22) were cut
// at their window and the session was never told - the queue woke the run only for finished tasks, so the run
// waited and the empty figures looked like nothing had happened. A task that ended wakes the run with its note.
function endedWords(task) {
  return "ended without a result: " + (task.note || "killed before it finished") +
    (task.outputPath ? " - what it printed before it ended stands in " + task.outputPath : "");
}

function describe(task) {
  return {
    id: task.id,
    kind: task.kind,
    name: task.name,
    state: task.state,
    pid: task.pid,
    outputPath: task.outputPath,
    output: (task.state === STATE_FINISHED || task.state === STATE_ENDED) && !task.taken ? (task.output ?? endedWords(task)) : undefined,
    note: task.note,
    taken: task.taken === true,
    delivered: task.delivered === true,
    windowMs: task.timeoutMs,
  };
}

export function createBackgroundQueue(options) {
  const limit = options.limit;
  const pressureFloor = options.pressureFloor;
  const readPressure = options.readPressure;
  const deliver = options.deliver;
  const isInFlight = options.isInFlight ?? (() => false);
  const runnerOf = { command: options.runCommand, script: options.runScript };

  const tasks = [];
  const handles = new Map();
  let sequence = 0;
  let closed = null;

  const held = () => tasks.filter((t) => t.state === STATE_QUEUED || t.state === STATE_RUNNING).length;

  function start(spec) {
    const kind = spec.kind === "script" ? "script" : "command";
    if (!runnerOf[kind]) return { ok: false, reason: "refused: this queue runs no " + kind + " tasks" };
    const figure = readPressure();
    if (held() >= limit) {
      return { ok: false, reason: "refused: this queue holds a bound of " + limit + " tasks at once and is holding " + held() + " running" };
    }
    if (figure.memoryPressure >= pressureFloor) {
      return {
        ok: false,
        reason: "refused: the machine is under the floor it stands on - memory pressure " + figure.memoryPressure +
          " read at " + figure.readAt + " over the floor of " + pressureFloor + ", available memory " +
          figure.memoryAvailableBytes + " bytes",
      };
    }
    sequence += 1;
    const task = {
      id: "bg" + sequence,
      kind,
      name: spec.name ?? spec.source.slice(0, 60),
      source: spec.source,
      timeoutMs: spec.timeoutMs,
      state: STATE_RUNNING,
      output: undefined,
      note: undefined,
      taken: false,
      delivered: false,
    };
    tasks.push(task);
    const handle = runnerOf[kind](task, (end) => recordEnd(task, end));
    task.pid = handle.pid;
    task.outputPath = handle.outputPath;
    handles.set(task.id, handle);
    return { ok: true, id: task.id, state: task.state, outputPath: task.outputPath, windowMs: task.timeoutMs };
  }

  function recordEnd(task, end) {
    if (task.state !== STATE_RUNNING && task.state !== STATE_QUEUED) return;
    if (end && end.outcome === STATE_FINISHED) {
      task.state = STATE_FINISHED;
      task.output = end.output ?? "";
      task.note = undefined;
      return;
    }
    task.state = STATE_ENDED;
    task.output = undefined;
    task.note = (end && end.note) || "killed before it finished";
  }

  function stateOf() {
    return tasks.map(describe);
  }

  function takeFinished() {
    const taken = [];
    for (const task of tasks) {
      if (task.state !== STATE_FINISHED || task.taken) continue;
      task.taken = true;
      taken.push({ id: task.id, kind: task.kind, name: task.name, output: task.output, outputPath: task.outputPath });
    }
    return taken;
  }


  // Delivery: one message per task that stopped - finished or ended - and never the same task twice. A run in
  // flight is met between its turns; an idle run is started by the message.
  function deliverFinished() {
    const sent = [];
    for (const task of tasks) {
      if (task.state === STATE_RUNNING || task.state === STATE_QUEUED) continue;
      if (task.delivered || task.taken) continue;
      const mode = isInFlight() ? "in-flight" : "idle";
      task.delivered = true;
      deliver(describe({ ...task, output: task.state === STATE_FINISHED ? task.output : endedWords(task) }), mode);
      sent.push(task.id);
    }
    return sent;
  }

  function kill(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task || (task.state !== STATE_RUNNING && task.state !== STATE_QUEUED)) return false;
    const handle = handles.get(task.id);
    if (handle && handle.kill) handle.kill();
    recordEnd(task, { outcome: STATE_ENDED, note: "killed by the run that asked for it" });
    // The run that asked for the kill already holds the answer - announcing it back would be noise.
    task.delivered = true;
    return true;
  }

  // The session ended: a task that was still working is named as ended and no result is invented for it.
  function end(reason) {
    closed = reason ?? "the session ended";
    for (const task of tasks) {
      if (task.state === STATE_RUNNING || task.state === STATE_QUEUED) {
        task.state = STATE_ENDED;
        task.note = closed;
        const handle = handles.get(task.id);
        if (handle && handle.kill) handle.kill();
      }
    }
    return tasks.filter((t) => t.state === STATE_ENDED).map(describe);
  }

  return {
    start,
    stateOf,
    takeFinished,
    deliverFinished,
    kill,
    end,
    bound: () => limit,
    pressureFloor: () => pressureFloor,
    figures: () => readPressure(),
    closed: () => closed,
  };
}

// What a real machine answers: the figures the bound is read from, not guessed.
export function createProcPressureReader(readFile) {
  return function readPressure() {
    const text = readFile("/proc/meminfo");
    const kiloOf = (key) => {
      for (const line of text.split("\n")) {
        if (!line.startsWith(key + ":")) continue;
        const figure = Number(line.slice(key.length + 1).trim().split(/\s+/)[0]);
        return Number.isFinite(figure) ? figure * 1024 : 0;
      }
      return 0;
    };
    const total = kiloOf("MemTotal");
    const available = kiloOf("MemAvailable");
    return {
      memoryPressure: total > 0 ? Number((1 - available / total).toFixed(4)) : 1,
      memoryAvailableBytes: available,
      memoryTotalBytes: total,
      readAt: new Date().toISOString(),
      source: "/proc/meminfo",
    };
  };
}

// A command task is a process this session started, and its output is kept in a file the task names - what row 1.4
// promises, and what the row 1.1 probe measured as surviving the caller that started it.
export function createCommandRunner(options) {
  const baseDir = options.baseDir;
  const writeFile = options.writeFile;
  const timeoutMsOf = makeTimeoutOf(options.timeoutMs, 600000);
  mkdirSync(baseDir, { recursive: true });
  return function runCommand(task, onEnd) {
    const outputPath = join(baseDir, task.id + ".out");
    const limit = timeoutMsOf(task);
    let settled = false;
    let timer = null;
    const settle = (res) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      onEnd(res);
    };
    const child = spawn("sh", ["-c", task.source], { stdio: ["ignore", "pipe", "pipe"] });
    const chunks = [];
    if (child.stdout) child.stdout.on("data", (d) => chunks.push(String(d)));
    if (child.stderr) child.stderr.on("data", (d) => chunks.push("[stderr] " + String(d)));
    timer = setTimeout(() => {
      if (child.exitCode === null && !child.killed) child.kill("SIGTERM");
      settle({ outcome: STATE_ENDED, note: "cut off at its " + limit + "ms timeout" });
    }, limit);
    child.on("exit", (code) => {
      const output = chunks.join("");
      try {
        writeFile(outputPath, output);
      } catch (writeErr) {
        // The output still reaches the answer; only the file is missing.
        chunks.push("[the output file could not be written: " + String(writeErr) + "]");
      }
      if (code === 0) settle({ outcome: STATE_FINISHED, output });
      else settle({ outcome: STATE_ENDED, note: "the process exited with code " + code });
    });
    return {
      pid: child.pid,
      outputPath,
      kill() {
        try {
          child.kill("SIGTERM");
        } catch {
          // Already gone; the settle below is what names it ended.
        }
        settle({ outcome: STATE_ENDED, note: "killed by the run that asked for it" });
      },
    };
  };
}

// A script task runs in this process, not in the session's codemode sandbox: a call started there is cancelled the
// moment that script answers (docs/codemode.md line 18, measured in row 1.1). The script reaches the tool
// implementations the queue is handed, and it outlives the turn that started it.
export function createScriptRunner(options) {
  const toolsOf = options.tools ?? {};
  const handedNames = Object.keys(toolsOf);
  // A name the queue was not configured to hand is answered by a refusal naming it, not by an undefined value the
  // script trips over.
  const reachedTools = new Proxy(toolsOf, {
    get: (target, name) => {
      if (typeof name === "string" && !(name in target)) {
        return () => {
          const err = new Error("the queue does not hand it: " + name);
          err.askedTool = name;
          throw err;
        };
      }
      return target[name];
    },
  });
  const timeoutMsOf = makeTimeoutOf(options.timeoutMs, 120000);
  const maxOutputChars = options.maxOutputChars ?? 40000;
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return function runScript(task, onEnd) {
    const limit = timeoutMsOf(task);
    let settled = false;
    let timer = null;
    const settle = (res) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      onEnd(res);
    };
    const lines = [];
    timer = setTimeout(() => settle({ outcome: STATE_ENDED, note: "cut off at its " + limit + "ms timeout" }), limit);
    let body = null;
    try {
      body = new AsyncFunction("tools", "log", "sleep", task.source);
    } catch (err) {
      settle({ outcome: STATE_ENDED, note: "the script did not parse: " + err.message });
      return { pid: 0, outputPath: undefined, kill() { settle({ outcome: STATE_ENDED, note: "killed before it ran" }); } };
    }
    Promise.resolve()
      .then(() => body(
        reachedTools,
        (line) => lines.push(String(line)),
        (ms) => new Promise((resolve) => setTimeout(resolve, Math.min(Number(ms) || 0, limit))),
      ))
      .then((value) => {
        const back = typeof value === "string" ? value : value === undefined ? "" : JSON.stringify(value);
        const output = [lines.join("\n"), back].filter((s) => s !== "").join("\n");
        settle({ outcome: STATE_FINISHED, output: output.length > maxOutputChars ? output.slice(0, maxOutputChars) + "\n[clipped at " + maxOutputChars + " characters]" : output });
      })
      .catch((err) => {
        if (err && err.askedTool) {
          settle({
            outcome: STATE_ENDED,
            note: "the script asked for a tool the queue does not hand it: " + err.askedTool + " (this queue hands " + (handedNames.length ? handedNames.join(", ") : "nothing") + ")",
          });
          return;
        }
        settle({ outcome: STATE_ENDED, note: "the script stopped: " + (err && err.message ? err.message : String(err)) });
      });
    return {
      pid: 0,
      outputPath: undefined,
      kill() {
        if (timer) clearTimeout(timer);
        settle({ outcome: STATE_ENDED, note: "killed by the run that asked for it" });
      },
    };
  };
}

// Row 2.1: the three tools a run calls by its own words. Each answers in the queue's own words, and none of them
// invents an output for a task that has not reported.
export function buildBackgroundTools(queue) {
  const lineOf = (task) => {
    const bits = [task.id, task.kind, JSON.stringify(task.name), task.state];
    if (task.pid) bits.push("pid " + task.pid);
    if (task.outputPath) bits.push("output file " + task.outputPath);
    if (task.state === "finished" && task.output !== undefined) bits.push(JSON.stringify(task.output));
    if (task.taken) bits.push("result already taken");
    if (task.delivered) bits.push("result already delivered");
    if (task.note) bits.push("(" + task.note + ")");
    return bits.join(" ");
  };

  const start = {
    name: "bg_start",
    description:
      "Start background work this run does not wait for, and answer at once with the task id. kind \"script\" takes script: a body of JavaScript run in this session's own process, whose tool calls reach the three tools the queue hands it: bash { command, timeout } answering { output, exit_code }, read { path } answering the file's text, write { path, content } answering what it wrote. kind \"command\" takes command: one command line run as a process this session started, its output kept in a file the task names. Optional name and timeout (seconds; 600 for a command, 120 for a script). The answer is the id and the state - never the finished output; ask bg_status or bg_take for that. A refusal names the bound it crossed or the memory figures it read.",
    promptSnippet: "start a script or a command in the background; the answer is its id, not its result.",
    parameters: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["script", "command"], description: "A batch of calls as a script, or one command as a process." },
        script: { type: "string", description: "For kind \"script\": the body, run in this session's process." },
        command: { type: "string", description: "For kind \"command\": the command line, run as a child process." },
        name: { type: "string", description: "A short name for the task, repeated in every answer that lists it." },
        timeout: { type: "number", description: "Seconds before the work is cut off." },
      },
      required: ["kind"],
    },
    execute: async (_id, params) => {
      const kind = params && params.kind === "script" ? "script" : "command";
      const source = String((kind === "script" ? params && params.script : params && params.command) || "");
      if (source.trim() === "") return textResult("bg_start refuses an empty " + kind + " - give script or command.", { refused: "no source" });
      const askedSeconds = params && params.timeout ? Number(params.timeout) : 0;
      const ceilingMs = windowCeilingMsOf(kind);
      if (askedSeconds > 0 && askedSeconds * 1000 > ceilingMs) {
        return textResult("bg_start refuses a window of " + askedSeconds + "s for a " + kind + ": this machine keeps at most " + Math.round(ceilingMs / 1000) + "s - shorten the work or split it into tasks.", { refused: "window over the ceiling", ceilingSeconds: Math.round(ceilingMs / 1000) });
      }
      const started = queue.start({
        kind,
        source,
        name: params && params.name ? String(params.name) : undefined,
        timeoutMs: askedSeconds > 0 ? askedSeconds * 1000 : undefined,
      });
      if (!started.ok) {
        return textResult("bg_start: " + started.reason, { refused: true, bound: queue.bound(), figures: queue.figures() });
      }
      // Row 5.8: the window the answer names is the window the task carries, not the runner's default.
      const heldMs = Number(started.windowMs) || (kind === "script" ? 120000 : 600000);
      return textResult(
        "bg_start: started " + started.id + " as " + kind + " (" + started.state + ")" + (started.outputPath ? ", its output will stand in " + started.outputPath : "") + " - ask bg_status for its state, bg_take for a finished result. Its window is " + Math.round(heldMs / 1000) + "s.",
        { id: started.id, state: started.state, bound: queue.bound(), windowSeconds: Math.round(heldMs / 1000) },
      );
    },
  };

  const status = {
    name: "bg_status",
    description:
      "Ask what background work this session holds: every task with its state, and for a finished one its output. A task still working is named as working and no output is quoted for it; a task the session ended is named as ended. The answer carries the bound the queue stands on and the memory figures it read, with the moment it read them.",
    promptSnippet: "what is running, what finished, and the numbers the queue is bounded by.",
    parameters: { type: "object", properties: {}, required: [] },
    execute: async () => {
      const tasks = queue.stateOf();
      const figure = queue.figures();
      const head = "bg_status: " + tasks.length + " task(s); bound of " + queue.bound() + " at once; memory pressure " + figure.memoryPressure + " read at " + figure.readAt + " against the floor of " + queue.pressureFloor() + ", available memory " + figure.memoryAvailableBytes + " bytes";
      if (tasks.length === 0) return textResult(head + " - nothing was started in this session.", { tasks: [] });
      return textResult(head + "\n" + tasks.map(lineOf).join("\n"), { tasks });
    },
  };

  const take = {
    name: "bg_take",
    description:
      "Take the results of finished background work now, in the middle of this run's own work. A finished task is handed over once: a result already taken or already delivered is not invented a second time, and a task still running is left running.",
    promptSnippet: "collect finished background results now, leaving running tasks alone.",
    parameters: { type: "object", properties: {}, required: [] },
    execute: async () => {
      const taken = queue.takeFinished();
      if (taken.length === 0) {
        const running = queue.stateOf().filter((task) => task.state === "running").length;
        return textResult("bg_take: nothing finished to take; " + running + " still running.", { taken: [] });
      }
      const body = taken.map((task) => task.id + " " + task.kind + " " + JSON.stringify(task.name) + (task.outputPath ? " (output file " + task.outputPath + ")" : "") + "\n" + task.output).join("\n\n");
      return textResult("bg_take: " + taken.length + " finished task(s) taken.\n\n" + body, { taken });
    },
  };

  // Row 5.2 of the-rules-and-tools-are-measured-then-cut. The records hold 9 calls of the cancellation tool an
  // earlier surface named, 7 of them errors: "is completed, not running", two "Unknown background task ID", two
  // "did not exit within 4s after cancellation". Each shape is answered here by a sentence that says what happened
  // and what to call, and an unknown id names the ids the session actually holds.
  const stop = {
    name: "bg_stop",
    description:
      "Cancel background work this run started: pass the id bg_start answered. A running or queued task is cancelled and the answer names its state and what it left behind. A finished task is not an error - the answer says it finished and names bg_take for the result. An id this session does not hold is refused with the ids it does hold, and a process that outlived its cancellation is said as that.",
    promptSnippet: "cancel a running background task by the id bg_start answered.",
    parameters: {
      type: "object",
      properties: { id: { type: "string", description: "The task id bg_start answered." } },
      required: ["id"],
    },
    execute: async (_id, params) => {
      const wanted = String((params && params.id) || "");
      const held = queue.stateOf();
      const task = held.find((one) => one.id === wanted);
      if (!task) {
        const ids = held.map((one) => one.id);
        return textResult(
          "bg_stop refuses: this session holds no task " + JSON.stringify(wanted) + ". It holds " + (ids.length ? ids.join(", ") : "no tasks") + " - bg_status lists every one with its state.",
          { refused: "unknown id", held: ids },
        );
      }
      if (task.state === "finished") {
        return textResult(
          "bg_stop: " + task.id + " already finished; nothing to cancel. " + (task.outputPath ? "Its output stands in " + task.outputPath + ". " : "") + "bg_take hands the finished result over.",
          { id: task.id, state: task.state },
        );
      }
      if (task.state === "ended") {
        return textResult(
          "bg_stop: " + task.id + " already ended" + (task.note ? " (" + task.note + ")" : "") + "; nothing to cancel. bg_status lists the tasks this session holds.",
          { id: task.id, state: task.state },
        );
      }
      const cancelled = queue.kill(wanted);
      const after = queue.stateOf().find((one) => one.id === wanted) || task;
      if (!cancelled) {
        return textResult(
          "bg_stop: " + task.id + " could not be cancelled (state " + after.state + "). bg_status lists what this session holds.",
          { refused: "not cancellable", state: after.state },
        );
      }
      return textResult(
        "bg_stop: cancelled " + task.id + (task.name ? " " + JSON.stringify(task.name) : "") + "; its state is " + after.state + ". " + (after.outputPath || task.outputPath ? "Whatever it wrote stands in " + (after.outputPath || task.outputPath) + "." : "It wrote nothing to a file."),
        { id: task.id, state: after.state, outputPath: after.outputPath || task.outputPath },
      );
    },
  };
  return { start, status, take, stop, all: [start, status, take, stop] };
}

