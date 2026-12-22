// Tests for the background queue: units/workbench/background-work.js
// Rows 1.2, 1.3, 1.4, 2.1, 2.2 and 2.3 of the-workbench-runs-background-work-and-reports-its-ends.
// The fakes write the exits and the figures; nothing here waits on a real clock or a real machine.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { buildBackgroundTools, createBackgroundQueue, createCommandRunner, createScriptRunner } from "./background-work.js";

// The text a run actually receives is the answer's content blocks. Row 1.1 of
// the-background-tools-answer-the-run-that-asks: the three asks used to hand back { text, details }, a shape the
// harness has no text in, and every reading of an answer here was reading a field no caller ever got.
function said(answer) {
  return (answer.content || []).map((block) => block.text).join("\n");
}

function fakeRunner() {
  const started = [];
  return {
    started,
    // The queue hands the runner a settle callback; the test pulls it by hand, in the same turn.
    run(task, onEnd) {
      const handle = {
        pid: 1000 + started.length,
        outputPath: "/tmp/bg/" + task.id + ".out",
        kill() { onEnd({ outcome: "ended", note: "killed by the test" }); },
        finish(output) { onEnd({ outcome: "finished", output }); },
      };
      started.push({ id: task.id, kind: task.kind, source: task.source, handle });
      return handle;
    },
  };
}

function fakePressure(figure) {
  return () => ({ memoryPressure: figure.memoryPressure, memoryAvailableBytes: figure.memoryAvailableBytes, readAt: "2026-11-28T09:00:00Z" });
}

function fakeHarness() {
  const sent = [];
  return {
    sent,
    inFlight: false,
    deliver(task, mode) {
      sent.push({ id: task.id, mode: mode === "in-flight" ? "steer" : "triggerTurn", output: task.output });
    },
  };
}

function queue(over = {}) {
  const runner = fakeRunner();
  const harness = fakeHarness();
  const q = createBackgroundQueue({
    limit: over.limit ?? 2,
    pressureFloor: over.pressureFloor ?? 0.8,
    readPressure: over.readPressure ?? fakePressure({ memoryPressure: 0.2, memoryAvailableBytes: 4096 }),
    runCommand: runner.run,
    runScript: runner.run,
    deliver: (task, mode) => harness.deliver(task, mode),
    isInFlight: () => harness.inFlight,
  });
  return { q, runner, harness };
}

test("TestTheQueueCarriesTasksWithIdsStatesAndASlotCount", () => {
  const { q, runner } = queue();
  const a = q.start({ kind: "command", source: "make test", name: "make test" });
  const b = q.start({ kind: "script", source: "await tools.bash({ command: 'ls' })", name: "survey" });
  assert.equal(a.state, "running", "a task the runner took is running");
  assert.equal(b.state, "running");
  assert.notEqual(a.id, b.id, "every task carries its own id");
  assert.equal(q.bound(), 2, "the queue says how many may run at once");
  runner.started[0].handle.finish("all tests passed");
  let states = q.stateOf();
  assert.equal(states.find((t) => t.id === a.id).state, "finished");
  assert.equal(states.find((t) => t.id === b.id).state, "running");
  runner.started[1].handle.kill();
  states = q.stateOf();
  assert.equal(states.find((t) => t.id === b.id).state, "ended", "a killed task is named ended, not finished");
  assert.match(states.find((t) => t.id === b.id).note, /killed/);
  q.end("the session ended");
  const after = q.stateOf();
  assert.equal(after.find((t) => t.id === a.id).state, "finished", "a finished task keeps its result");
  assert.match(after.find((t) => t.id === b.id).note, /session ended|killed/);
});

test("TestAQueueFullRefusalNamesTheBoundItCrossed", () => {
  const { q } = queue({ limit: 2 });
  q.start({ kind: "command", source: "one", name: "one" });
  q.start({ kind: "command", source: "two", name: "two" });
  const third = q.start({ kind: "command", source: "three", name: "three" });
  assert.equal(third.ok, false, "the third task is refused");
  assert.match(third.reason, /bound of 2/, "the refusal names the bound");
  assert.match(third.reason, /2 running/, "and what holds it");
  assert.equal(q.stateOf().length, 2, "nothing was queued silently");
});

test("TestAPressureFloorRefusalQuotesTheFiguresItRead", () => {
  const { q } = queue({ readPressure: fakePressure({ memoryPressure: 0.91, memoryAvailableBytes: 220 }) });
  const r = q.start({ kind: "command", source: "make", name: "make" });
  assert.equal(r.ok, false);
  assert.match(r.reason, /0\.91/, "the pressure figure it read");
  assert.match(r.reason, /220/, "the available memory it read");
  assert.match(r.reason, /floor of 0\.8/, "the floor it stands on");
});

test("TestASingleCommandRunsAsAProcessTheSessionStarted", () => {
  const { q, runner } = queue();
  q.start({ kind: "command", source: "go test ./...", name: "go test" });
  assert.equal(runner.started.length, 1, "the queue started one thing");
  assert.equal(runner.started[0].kind, "command");
  assert.equal(runner.started[0].source, "go test ./...", "the command itself is what runs");
  assert.equal(typeof runner.started[0].handle.pid, "number", "it stands as a process with a pid");
  assert.equal(q.stateOf()[0].outputPath, runner.started[0].handle.outputPath, "the task says where its output stands");
});

test("TestTheQueueAnswersAScriptTaskAtOnce", () => {
  const { q } = queue();
  const t0 = Date.now();
  const r = q.start({ kind: "script", source: "await slowWork()", name: "slow survey" });
  assert.ok(Date.now() - t0 < 50, "the answer arrives at once");
  assert.equal(r.ok, true);
  assert.match(r.state, /running|queued/);
});

test("TestTheQueueStateAnswerInventsNothingForARunningTask", () => {
  const { q, runner } = queue();
  const a = q.start({ kind: "command", source: "one", name: "one" });
  const b = q.start({ kind: "command", source: "two", name: "two" });
  runner.started[0].handle.finish("first finished");
  const listed = q.stateOf();
  assert.equal(listed.length, 2);
  assert.equal(listed.find((t) => t.id === a.id).output, "first finished");
  assert.equal(listed.find((t) => t.id === b.id).output, undefined, "nothing is invented for a running task");
});

test("TestTheQueueTakeLeavesRunningTasksAlone", () => {
  const { q, runner } = queue();
  q.start({ kind: "command", source: "one", name: "one" });
  q.start({ kind: "script", source: "two", name: "two" });
  runner.started[0].handle.finish("done one");
  const taken = q.takeFinished();
  assert.equal(taken.length, 1);
  assert.equal(taken[0].output, "done one");
  assert.equal(q.stateOf().find((t) => t.id === taken[0].id).state, "finished");
  assert.equal(q.stateOf().find((t) => t.id === taken[0].id).taken, true, "a taken result is marked taken, not invented again");
  assert.equal(q.stateOf().find((t) => t.name === "two").state, "running");
});

test("TestAFinishedTaskMeetsAnIdleRunOnce", () => {
  const { q, runner, harness } = queue();
  harness.inFlight = false;
  q.start({ kind: "command", source: "one", name: "one" });
  runner.started[0].handle.finish("idle output");
  q.deliverFinished();
  q.deliverFinished();
  assert.equal(harness.sent.length, 1, "the same task is never delivered twice");
  assert.equal(harness.sent[0].mode, "triggerTurn", "an idle run is started by the message");
  assert.equal(harness.sent[0].output, "idle output");
});

test("TestAFinishedTaskMeetsARunningRunBeforeItsNextModelCall", () => {
  const { q, runner, harness } = queue();
  harness.inFlight = true;
  q.start({ kind: "command", source: "one", name: "one" });
  runner.started[0].handle.finish("in-flight output");
  q.deliverFinished();
  assert.equal(harness.sent.length, 1);
  assert.equal(harness.sent[0].mode, "steer", "delivered between the turns, not after the run");
});

// Row 2.1: the three tools the run calls by their own words, over the same queue and the same fakes.
test("TestStartingABackgroundScriptAnswersBeforeItFinishes", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  const t0 = Date.now();
  const answer = await tools.start.execute("t1", { kind: "script", script: "await sleep(500); log('surveyed')", name: "survey" });
  const took = Date.now() - t0;
  assert.ok(took < 50, "the answer arrives at once, took " + took + "ms");
  assert.match(said(answer), /bg\d+/, "the answer names the task id the run can use again");
  assert.equal(runner.started[0].kind, "script", "the script itself is what the queue runs");
});

test("TestTheStateAnswerCarriesEveryTaskAndNoOutputForOneStillRunning", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  const a = await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  const b = await tools.start.execute("t2", { kind: "command", command: "two", name: "two" });
  runner.started[0].handle.finish("first finished");
  const status = await tools.status.execute("t3", {});
  assert.match(said(status), /one/, "every task of the queue is carried");
  assert.match(said(status), /two/);
  assert.match(said(status), /first finished/);
  const lines = said(status).split("\n").filter((line) => line.includes("two"));
  assert.ok(!lines.some((line) => line.includes("first finished")), "nothing is invented for the task still running");
  assert.match(said(status), /bound of 2/, "and the answer says the bound it stands on");
  void a; void b;
});

test("TestTakingFinishedResultsLeavesRunningTasksAlone", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  await tools.start.execute("t2", { kind: "script", script: "two", name: "two" });
  runner.started[0].handle.finish("done one");
  const taken = await tools.take.execute("t3", {});
  assert.match(said(taken), /done one/);
  assert.ok(!said(taken).includes("two"), "the running task is left alone");
  assert.equal(q.stateOf().find((task) => task.name === "two").state, "running");
  const again = await tools.take.execute("t4", {});
  assert.match(said(again), /nothing finished/, "a result already taken is not invented a second time");
});

// Row 3.1: the session that ends ends what it started, once.
test("TestASessionEndEndsEveryRunningTaskOnceAndALaterAskSaysSo", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  await tools.start.execute("t2", { kind: "script", script: "two", name: "two" });
  runner.started[0].handle.finish("done one");
  q.end("the session ended");
  q.end("the session ended again");
  const after = q.stateOf();
  assert.equal(after.find((task) => task.name === "two").state, "ended");
  assert.match(after.find((task) => task.name === "two").note, /session ended/);
  assert.equal(after.find((task) => task.name === "one").output, "done one", "a finished result survives its session");
  const status = await tools.status.execute("t3", {});
  assert.match(said(status), /session ended|killed by the run that asked for it/, "a later ask says how the task ended");
});
// Row 2.1: what a queued script can reach is guarded, not just described.
test("TestAQueuedScriptRefusesAToolTheQueueDoesNotHandIt", async () => {
  const runner = createScriptRunner({ timeoutMs: 5000, tools: { bash: async () => ({ out: "ok" }) } });
  const q = createBackgroundQueue({
    limit: 2,
    pressureFloor: 0.95,
    readPressure: fakePressure({ memoryPressure: 0.2, memoryAvailableBytes: 4096 }),
    runCommand: runner,
    runScript: runner,
    deliver: () => undefined,
    isInFlight: () => false,
  });
  q.start({ kind: "script", source: "const r = await tools.askTheMaster({ question: 'which one' }); log(JSON.stringify(r));", name: "ask" });
  await new Promise((resolve) => setTimeout(resolve, 250));
  const task = q.stateOf()[0];
  assert.equal(task.state, "ended", "the script that reached for a tool it was not handed does not finish");
  assert.match(task.note, /the queue does not hand it: askTheMaster/, "the note names the tool it asked for");
  assert.match(task.note, /hands bash/, "and names what it does hand");
});
// Rows 1.1 of the-background-tools-answer-the-run-that-asks. Measured 2026-11-28 in the live session: a script
// call of bg_start, bg_status or bg_take answered the empty string while the tasks themselves ran and delivered.
// The probe bun /tmp/probe-bg-shape.mjs printed keys=["text","details"] hasContent=false for all three, against
// the same unit's textResult which answers content=[{"type":"text",...}] - the shape the harness has text in.
test("TestEachBackgroundAskAnswersInTextTheCallingScriptReads", async () => {
	const { q, runner } = queue();
	const byName = {};
	for (const tool of buildBackgroundTools(q).all) byName[tool.name] = tool;
	const started = await byName.bg_start.execute("call-1", { kind: "command", command: "make test", name: "make test" });
	assert.ok(Array.isArray(started.content) && started.content.length > 0 && typeof started.content[0].text === "string" && started.content[0].text !== "", "bg_start handed the calling script no text at all: keys " + JSON.stringify(Object.keys(started)));
	assert.match(started.content[0].text, /started bg/, "the answer names the task id the run can ask again with");
	const status = await byName.bg_status.execute("call-2", {});
	assert.ok(Array.isArray(status.content) && status.content.length > 0 && status.content[0].text !== "", "bg_status handed the calling script no text at all");
	assert.match(status.content[0].text, /bound of 2/, "the ask says the bound the queue stands on");
	assert.match(status.content[0].text, /memory pressure 0\.2/, "and the figures it read");
	runner.started[0].handle.finish("all tests passed");
	const taken = await byName.bg_take.execute("call-3", {});
	assert.ok(Array.isArray(taken.content) && taken.content.length > 0 && taken.content[0].text !== "", "bg_take handed the calling script no text at all");
	assert.match(taken.content[0].text, /all tests passed/, "a finished result arrives to the run that asked for it");
	q.start({ kind: "command", source: "second", name: "second" });
	q.start({ kind: "command", source: "third", name: "third" });
	const refused = await byName.bg_start.execute("call-4", { kind: "command", command: "fourth", name: "fourth" });
	assert.ok(Array.isArray(refused.content) && refused.content.length > 0 && refused.content[0].text !== "", "a refusal reached the calling script as no text");
	assert.match(refused.content[0].text, /bound of 2/, "the refusal names the bound it crossed");
	q.end("the test ended");
});
// Row 2.1 of the-background-tools-answer-the-run-that-asks. Live measurement, background task
// script-tool-shapes of 2026-11-28: the shell call answered {"code":0,"stdout":"inner-probe\n",...} where a script
// reads `output`; the file write answered nothing so the script could not tell it landed; a call written with an
// argument object - read({path}) and write({path, content}) - answered undefined, while the same read written
// positionally answered the file's 21 characters.
test("TestABackgroundScriptCallsToolsTheWayAScriptWritesThem", async () => {
  const dir = mkdtempSync(join(tmpdir(), "bg-handoff-"));
  const file = join(dir, "handed.txt");
  const runProgramCalls = [];
  const fakeDeps = {
    readFile: (p) => readFileSync(p, "utf8"),
    writeFile: (p, text) => { writeFileSync(p, text); },
    runProgram: (argv, ms) => {
      runProgramCalls.push({ argv, ms });
      const res = spawnSync(argv[0], argv.slice(1), { encoding: "utf8" });
      return { code: res.status, stdout: res.stdout, stderr: res.stderr };
    },
  };
  const wiring = await import("./index.ts");
  assert.equal(typeof wiring.backgroundScriptTools, "function", "the wiring hands no named shape of tools for a background script to call: the module exports " + Object.keys(wiring).length + " names and none of them is backgroundScriptTools");
  const runner = createScriptRunner({ timeoutMs: 10000, tools: wiring.backgroundScriptTools(fakeDeps) });
  const q = createBackgroundQueue({
    limit: 1,
    pressureFloor: 0.95,
    readPressure: fakePressure({ memoryPressure: 0.2, memoryAvailableBytes: 4096 }),
    runCommand: runner,
    runScript: runner,
    deliver: () => undefined,
    isInFlight: () => false,
  });
  const body = [
    "const wrote = await tools.write({ path: '" + file + "', content: 'written by the script' });",
    "const back = await tools.read({ path: '" + file + "' });",
    "const cmd = await tools.bash({ command: 'echo from the background script', timeout: 5 });",
    "log(JSON.stringify({ wrote, back, out: cmd.output, code: cmd.exit_code }));",
  ].join("\n");
  q.start({ kind: "script", source: body, name: "handoff" });
  await new Promise((resolve) => setTimeout(resolve, 600));
  const task = q.stateOf()[0];
  assert.equal(task.state, "finished", "the queued script finished and did not trip over a call shape: " + (task.note || ""));
  assert.match(task.output, /"back":"written by the script"/, "a read written with an argument object answers the file's text");
  assert.match(task.output, /wrote 21 characters to /, "the write says what it did, so the script can tell it landed");
  assert.match(task.output, /"out":"from the background script\\n"/, "the shell answer carries the command's output under the name the session's own shell tool uses");
  assert.match(task.output, /"code":0/, "and the exit code under the name that tool uses");
  assert.equal(readFileSync(file, "utf8"), "written by the script", "the file really stands where the script wrote it");
  assert.deepEqual(runProgramCalls[0].argv, ["sh", "-c", "echo from the background script"], "the shell call runs as a shell command line");
  q.end("the test ended");
});

// Row 5.2 of the-rules-and-tools-are-measured-then-cut. The measure counted the cancellation tool of an earlier
// surface (bg_kill) answering an error in 7 of 9 calls: a task that had already finished, an id the session does not
// hold, and a process that outlived its cancellation. The current surface names no cancellation tool at all while the
// queue can cancel, so the tool is added and each of those three answers says what happened and what to call instead
// of arriving as an error.
test("TestStopCancelsRunningWorkAndNamesWhatItLeftBehind", async () => {
  const { q } = queue();
  const tools = buildBackgroundTools(q);
  const started = await tools.start.execute("t1", { kind: "command", command: "sleep 30", name: "long" });
  const id = (started.details && started.details.id) || (said(started).match(/bg[0-9a-f]+/) || [])[0];
  const stopped = await tools.stop.execute("t2", { id: id });
  assert.match(said(stopped), /cancelled /, "the answer names the cancellation: " + said(stopped));
  assert.equal(q.stateOf()[0].state, "ended", "the task stops running: " + JSON.stringify(q.stateOf()[0]));
  assert.match(said(stopped), /output|wrote/, "and the answer says what the task left behind: " + said(stopped));
});

test("TestStopOnAnIdTheSessionDoesNotHoldRefusesAndNamesWhatItHolds", async () => {
  const { q } = queue();
  const tools = buildBackgroundTools(q);
  await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  const answer = await tools.stop.execute("t2", { id: "b73ff57dc" });
  assert.match(said(answer), /bg_stop refuses/, said(answer));
  assert.match(said(answer), /bg_status/, "the refusal names the call that lists what is held: " + said(answer));
  assert.ok(answer.details && answer.details.refused, "it arrives as a refusal, not as an error");
});

test("TestStopOnAFinishedTaskSaysItFinishedInsteadOfFailing", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  runner.started[0].handle.finish("done output");
  const answer = await tools.stop.execute("t2", { id: q.stateOf()[0].id });
  assert.match(said(answer), /already finished/, said(answer));
  assert.match(said(answer), /bg_take/, "and it names the call that hands the result over: " + said(answer));
});

// Row 2.2 of the-rules-and-tools-are-measured-then-cut, asked again on 2026-11-28: a run asked for a 1300-second
// window for a gate comparison and the queue cut it at 600000ms without saying so - the runs of 2026-11-28 left
// empty files in /tmp/pi-workbench-background/bg20.out and bg22.out. An asked window is either held or refused
// out loud.
test("TestTheWindowACommandWasAskedForIsTheWindowItGets", async () => {
  const baseDir = mkdtempSync(join(tmpdir(), "bg-window-"));
  try {
    const run = createCommandRunner({ baseDir: baseDir, writeFile: () => {}, timeoutMs: 600000 });
    const ended = await new Promise((resolve) => {
      const timer = setTimeout(() => resolve({ outcome: "still running" }), 2500);
      run({ id: "bgw1", kind: "command", source: "sleep 20", timeoutMs: 700 }, (res) => { clearTimeout(timer); resolve(res); });
    });
    assert(ended.outcome === "ended", `the task was still running past the window it was given: ${JSON.stringify(ended)}`);
    assert(String(ended.note).includes("700"), `the window the task was cut at is not the one it asked for: ${String(ended.note)}`);
  } finally {
    rmSync(baseDir, { recursive: true, force: true });
  }
});


test("TestAWindowWiderThanTheMachineKeepsIsRefusedOutLoud", async () => {
  const built = queue();
  const tools = buildBackgroundTools(built.q);
  const answer = await tools.start.execute("t9", { kind: "command", command: "sleep 1", name: "too wide", timeout: 7200 });
  assert.match(said(answer), /refus/, `a window of two hours was accepted quietly: ${said(answer)}`);
  assert(built.runner.started.length === 0, `a task was started for a window the machine does not keep: ${JSON.stringify(built.runner.started)}`);
  assert(/3600|1\s?hour|ceiling/.test(said(answer)), `the refusal does not name the window the machine keeps: ${said(answer)}`);
});

// Row 5.6 of the-rules-and-tools-are-measured-then-cut. Measured 2026-11-28: two gate runs (bg20, bg22) were cut
// at their window and the session was never told - it waited for a wake-up that the queue does not send for a
// task that ended, and the reader had to notice it. A task that ended has to wake the run with its note.
test("TestATaskThatEndedIsAnnouncedToTheRun", async () => {
  const built = queue();
  const tools = buildBackgroundTools(built.q);
  const started = await tools.start.execute("t11", { kind: "command", command: "sleep 9", name: "cut off" });
  const id = built.runner.started[0].id;
  built.runner.started[0].handle.kill();
  built.q.deliverFinished();
  const sent = built.harness.sent.filter((row) => row.id === id);
  assert(sent.length > 0, `a task that ended was never announced: ${said(started)} / sent ${JSON.stringify(built.harness.sent.map((row) => row.id))}`);
  assert(String(sent[0].output).includes("test"), `the announcement carries no word about how the task ended: ${JSON.stringify(sent[0])}`);
});

// Row 5.8 of the-rules-and-tools-are-measured-then-cut. Measured 2026-11-29: a gate task was asked for a 1000s
// window and the answer said "Its window is 600s", while the runner applied the asked window - the answer read the
// runner's default instead of the window the task holds. A run that believes the answer splits its work at the
// wrong line.
test("TestTheWindowNamedInTheAnswerIsTheWindowTheTaskGets", async () => {
  const built = queue();
  const tools = buildBackgroundTools(built.q);
  const answer = await tools.start.execute("t12", { kind: "command", command: "sleep 5", name: "wide window", timeout: 1000 });
  const words = said(answer);
  assert(words.includes("Its window is 1000s"), `the answer does not name the window the task was given: ${words}`);
  const held = built.q.stateOf().find((task) => task.name === "wide window");
  assert(held && Number(held.windowMs) === 1000000, `the task does not carry the window the answer names: ${JSON.stringify(held)}`);
});

test("TestABackgroundCommandDoesNotShareTheSessionsProcessGroup", async () => {
  if (process.platform === "win32") return;
  const baseDir = mkdtempSync(join(tmpdir(), "bg-process-group-"));
  try {
    const run = createCommandRunner({ baseDir, writeFile: () => {}, timeoutMs: 5000 });
    const output = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("background command did not finish")), 3000);
      run({
        id: "bgpg",
        kind: "command",
        source: "echo \"child $$ $(ps -o pgid= -p $$ | tr -d ' ') parent $PPID $(ps -o pgid= -p $PPID | tr -d ' ')\"",
        timeoutMs: 5000,
      }, (res) => {
        clearTimeout(timer);
        if (res.outcome !== "finished") reject(new Error(res.note || JSON.stringify(res)));
        else resolve(res.output);
      });
    });
    const fields = output.trim().split(" ");
    assert.equal(fields.length, 6, "unexpected command output: " + output);
    assert.equal(fields[0], "child");
    assert.equal(fields[3], "parent");
    const childPgid = Number(fields[2]);
    const parentPgid = Number(fields[5]);
    assert.notEqual(childPgid, parentPgid, "the background command shared the session process group: " + output);
  } finally {
    rmSync(baseDir, { recursive: true, force: true });
  }
});
