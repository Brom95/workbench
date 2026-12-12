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
	const cutLines = () => logs.filter((line) => line.startsWith("thought-loop-cut:"));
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
	assert.ok(line.includes("repeated characters"), "the cut line does not name the repeated characters: " + line);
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
	const spent = h.logs.filter((line) => line.includes("budget spent"));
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
	const named = h.logs.filter((line) => line.includes("no ctx.abort"));
	assert.equal(named.length >= 1, true, "the missing abort was not named in the journal: " + JSON.stringify(h.logs));
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 0, "a restart was delivered although the generation was never cut");
});

test("the bounds stand as settings of the unit, and the machine's values are read", () => {
	const saved = {
		min: process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT,
		restarts: process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS,
		phrases: process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES,
		repeats: process.env.WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS,
		declarations: process.env.WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES,
	};
	try {
		delete process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT;
		delete process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS;
		delete process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES;
		delete process.env.WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS;
		delete process.env.WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES;
		const d = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d.thoughtLoopMinUnitChars, 100, "the default unit bound is not 100: " + String(d.thoughtLoopMinUnitChars));
		assert.equal(d.thoughtLoopMaxRestarts, 2, "the default restart budget is not 2: " + String(d.thoughtLoopMaxRestarts));
		assert.deepEqual(d.thoughtLoopFillerPhrases, ["let me do that"], "the default phrase list is not the phrase the reader named: " + JSON.stringify(d.thoughtLoopFillerPhrases));
		assert.equal(d.thoughtLoopFillerRepeats, 3, "the default stall count is not 3: " + String(d.thoughtLoopFillerRepeats));
		assert.deepEqual(d.thoughtLoopDeclarationPhrases, ["я застрял", "я зациклился", "going in circles", "stuck in a loop", "keep looping"], "the default declaration list is not the phrases the record names: " + JSON.stringify(d.thoughtLoopDeclarationPhrases));
		process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT = "250";
		process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS = "5";
		process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES = "let me pause, let me stop,";
		process.env.WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS = "4";
		process.env.WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES = "я застрял, going in circles,";
		const d2 = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d2.thoughtLoopMinUnitChars, 250, "the named unit bound was not read: " + String(d2.thoughtLoopMinUnitChars));
		assert.equal(d2.thoughtLoopMaxRestarts, 5, "the named restart budget was not read: " + String(d2.thoughtLoopMaxRestarts));
		assert.deepEqual(d2.thoughtLoopFillerPhrases, ["let me pause", "let me stop"], "the named phrase list was not read: " + JSON.stringify(d2.thoughtLoopFillerPhrases));
		assert.equal(d2.thoughtLoopFillerRepeats, 4, "the named stall count was not read: " + String(d2.thoughtLoopFillerRepeats));
		assert.deepEqual(d2.thoughtLoopDeclarationPhrases, ["я застрял", "going in circles"], "the named declaration list was not read: " + JSON.stringify(d2.thoughtLoopDeclarationPhrases));
	} finally {
		for (const [name, value] of [["WORKBENCH_THOUGHT_LOOP_MIN_UNIT", saved.min], ["WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS", saved.restarts], ["WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES", saved.phrases], ["WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS", saved.repeats], ["WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES", saved.declarations]]) {
			if (value === undefined) delete process.env[name]; else process.env[name] = value;
		}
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

test("narration the default list does not name cuts nothing under the default settings", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: "Let me reconsider the plan. The file is read. Let me reconsider the bounds. The test stands. Let me reconsider the answer." }] } }, h.streamCtx);
	assert.equal(h.aborts(), 0, "narration carrying three let-me-reconsider openers was cut; the false positive of 2026-12-10 stands");
	assert.equal(h.cutLines().length, 0, "a cut line stands although the guard cut nothing");
});

test("the phrase list a machine names reaches the guard", async () => {
	process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES = "let me pause";
	try {
		const h = host();
		await h.fire("message_start", { message: { role: "assistant", content: [] } });
		await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: "Let me pause. The work stands. Let me pause. Let me pause." }] } }, h.streamCtx);
		assert.equal(h.aborts(), 1, "the configured phrase reaching its count was not cut: " + JSON.stringify(h.logs));
	} finally {
		delete process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES;
	}
});

test("a declared stall cuts the generation at its first appearance", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: "Работа идёт по плану. Я застрял в выборе пути и дальше не двинусь." }] } }, h.streamCtx);
	assert.equal(h.aborts(), 1, "the declared stall was not cut at its first appearance: " + JSON.stringify(h.logs));
	const line = h.cutLines()[0];
	assert.ok(/declared stall/.test(line), "the cut line does not name the declared stall: " + line);
	assert.ok(/я застрял/.test(line), "the cut line does not name the declaration: " + line);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 1, "no restart message was delivered after the declaration cut: " + JSON.stringify(h.logs));
	const content = String(h.restarts()[0].message.content);
	assert.ok(/declaration/.test(content), "the restart words do not name the declaration: " + content);
	assert.ok(/я застрял/.test(content), "the restart words do not name the declaration phrase: " + content);
});

test("the declaration list a machine names reaches the guard", async () => {
	process.env.WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES = "не двинусь";
	try {
		const h = host();
		await h.fire("message_start", { message: { role: "assistant", content: [] } });
		await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: "Решение принято. Дальше не двинусь." }] } }, h.streamCtx);
		assert.equal(h.aborts(), 1, "the configured declaration phrase reaching its first appearance was not cut: " + JSON.stringify(h.logs));
	} finally {
		delete process.env.WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES;
	}
});

