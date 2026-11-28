// Tests for the background queue: units/workbench/background-work.js
// Rows 1.2, 1.3, 1.4, 2.1, 2.2 and 2.3 of the-workbench-runs-background-work-and-reports-its-ends.
// The fakes write the exits and the figures; nothing here waits on a real clock or a real machine.
import test from "node:test";
import assert from "node:assert/strict";
import { buildBackgroundTools, createBackgroundQueue, createScriptRunner } from "./background-work.js";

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
  assert.match(answer.text, /bg\d+/, "the answer names the task id the run can use again");
  assert.equal(runner.started[0].kind, "script", "the script itself is what the queue runs");
});

test("TestTheStateAnswerCarriesEveryTaskAndNoOutputForOneStillRunning", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  const a = await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  const b = await tools.start.execute("t2", { kind: "command", command: "two", name: "two" });
  runner.started[0].handle.finish("first finished");
  const status = await tools.status.execute("t3", {});
  assert.match(status.text, /one/, "every task of the queue is carried");
  assert.match(status.text, /two/);
  assert.match(status.text, /first finished/);
  const lines = status.text.split("\n").filter((line) => line.includes("two"));
  assert.ok(!lines.some((line) => line.includes("first finished")), "nothing is invented for the task still running");
  assert.match(status.text, /bound of 2/, "and the answer says the bound it stands on");
  void a; void b;
});

test("TestTakingFinishedResultsLeavesRunningTasksAlone", async () => {
  const { q, runner } = queue();
  const tools = buildBackgroundTools(q);
  await tools.start.execute("t1", { kind: "command", command: "one", name: "one" });
  await tools.start.execute("t2", { kind: "script", script: "two", name: "two" });
  runner.started[0].handle.finish("done one");
  const taken = await tools.take.execute("t3", {});
  assert.match(taken.text, /done one/);
  assert.ok(!taken.text.includes("two"), "the running task is left alone");
  assert.equal(q.stateOf().find((task) => task.name === "two").state, "running");
  const again = await tools.take.execute("t4", {});
  assert.match(again.text, /nothing finished/, "a result already taken is not invented a second time");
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
  assert.match(status.text, /session ended|killed by the run that asked for it/, "a later ask says how the task ended");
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
