// Row 2.1 of thought-loop-guard: the wiring into activate(). The streaming subscription cuts the generation at
// detection, the restart stands at the settle boundary with words saying the model looped and triggerTurn, the
// budget bounds the guard's own cuts per user turn, an input or a session start resets the counter, and a host
// offering no ctx.abort leaves the guard journal-only.
//
// Run: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

// A unit past the bound with no repeat inside it: the streamed tail repeats it exactly, twice.
const UNIT = "I will read the file now and then write the answer in one pass; I will not stop to say the same thing again, because the work stands exactly where it stood and the reader waits for the result.";
const LOOP_TEXT = "The guard reads the message as it streams. " + UNIT + UNIT;

function host() {
	const dataHome = mkdtempSync(join(tmpdir(), "thought-loop-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "thought-loop-home-"));
	const logs = [];
	const sent = [];
	const notified = [];
	let aborts = 0;
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		watchFile: () => ({ close: () => undefined }),
	});
	const handlers = {};
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		sendMessage: (message, options) => { sent.push({ message, options }); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, deps);
	const fire = async (name, event, ctx) => { for (const h of handlers[name] || []) await h(event || {}, ctx || { cwd: SOURCE_ROOT }); };
	const streamCtx = { cwd: SOURCE_ROOT, abort: () => { aborts += 1; }, ui: { notify: (text, kind) => notified.push({ text, kind }) } };
	const plainCtx = { cwd: SOURCE_ROOT };
	const cutLines = () => logs.filter((line) => line.indexOf("thought-loop-cut:") === 0);
	const restarts = () => sent.filter((entry) => String(entry.message.customType) === "workbench-thought-loop-cut");
	return { logs, sent, notified, fire, streamCtx, plainCtx, aborts: () => aborts, cutLines, restarts };
}

async function oneLoop(h) {
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: LOOP_TEXT }] } }, h.streamCtx);
}

test("a streamed message that repeats one unit ends with the generation cut", async () => {
	const h = host();
	await oneLoop(h);
	assert.equal(h.aborts(), 1, "the generation was not cut: " + JSON.stringify(h.logs));
	assert.equal(h.cutLines().length, 1, "the cut did not stand as one journal line: " + JSON.stringify(h.logs));
	const line = h.cutLines()[0];
	assert.ok(line.indexOf("repeated characters") >= 0, "the cut line does not name the repeated characters: " + line);
});

test("the restart names the loop and starts the run again", async () => {
	const h = host();
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 1, "no restart message was delivered: " + JSON.stringify(h.logs));
	const entry = h.restarts()[0];
	assert.ok(/loop/i.test(String(entry.message.content)), "the restart does not say the model looped: " + String(entry.message.content));
	assert.equal(entry.options.triggerTurn, true, "the restart does not start the run again");
	assert.equal(entry.options.deliverAs, "followUp", "the restart does not wait for the run to end");
});

test("the budget spent cuts nothing and restarts nothing, and the reader is told", async () => {
	const h = host();
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.aborts(), 2, "the budget of cuts was spent and a third cut was made");
	assert.equal(h.restarts().length, 2, "the budget of restarts was spent and a third restart was delivered");
	await oneLoop(h);
	assert.equal(h.aborts(), 2, "the generation was cut after the restarts were spent");
	assert.equal(h.restarts().length, 2, "a restart was delivered after the restarts were spent");
	const spent = h.logs.filter((line) => line.indexOf("budget spent") >= 0);
	assert.equal(spent.length >= 1, true, "the budget-spent reading did not stand in the journal: " + JSON.stringify(h.logs));
	assert.equal(h.notified.length >= 1, true, "the reader was not told: " + JSON.stringify(h.logs));
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 2, "a restart was delivered after the restarts were spent");
});

test("an input or a session start resets the counter", async () => {
	const h = host();
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.aborts(), 2, "the two cuts of the turn did not stand");
	await h.fire("input", { text: "a new ask", source: "interactive" }, h.plainCtx);
	await oneLoop(h);
	assert.equal(h.aborts(), 3, "the input did not reset the counter: the loop after it was not cut");
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await h.fire("session_start", {}, h.plainCtx);
	await oneLoop(h);
	assert.equal(h.aborts(), 5, "the session start did not reset the counter: the loop after it was not cut");
});

test("a host offering no ctx.abort leaves the guard journal-only", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: LOOP_TEXT }] } }, h.plainCtx);
	assert.equal(h.aborts(), 0, "an abort was reached on a host that offers none");
	const named = h.logs.filter((line) => line.indexOf("no ctx.abort") >= 0);
	assert.equal(named.length >= 1, true, "the missing abort was not named in the journal: " + JSON.stringify(h.logs));
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 0, "a restart was delivered although the generation was never cut");
});

test("the bounds stand as settings of the unit, and the machine's values are read", () => {
	const saved = { min: process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT, restarts: process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS };
	try {
		delete process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT;
		delete process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS;
		const d = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d.thoughtLoopMinUnitChars, 100, "the default unit bound is not 100: " + String(d.thoughtLoopMinUnitChars));
		assert.equal(d.thoughtLoopMaxRestarts, 2, "the default restart budget is not 2: " + String(d.thoughtLoopMaxRestarts));
		process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT = "250";
		process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS = "5";
		const d2 = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d2.thoughtLoopMinUnitChars, 250, "the named unit bound was not read: " + String(d2.thoughtLoopMinUnitChars));
		assert.equal(d2.thoughtLoopMaxRestarts, 5, "the named restart budget was not read: " + String(d2.thoughtLoopMaxRestarts));
	} finally {
		if (saved.min === undefined) delete process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT; else process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT = saved.min;
		if (saved.restarts === undefined) delete process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS; else process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS = saved.restarts;
	}
});

test("the unit bound a machine names reaches the guard", async () => {
	process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT = "500";
	try {
		const h = host();
		await oneLoop(h);
		assert.equal(h.aborts(), 0, "the guard cut although the unit of the loop stands under the named bound");
		assert.equal(h.cutLines().length, 0, "a cut line stands although the guard cut nothing");
	} finally {
		delete process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT;
	}
});

