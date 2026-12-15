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
import { Worker } from "node:worker_threads";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

// A unit past the bound with no repeat inside it: the streamed tail repeats it exactly, twice.
const UNIT = "I will read the file now and then write the answer in one pass; I will not stop to say the same thing again, because the work stands exactly where it stood and the reader waits for the result.";
const LOOP_TEXT = "The guard reads the message as it streams. " + UNIT + UNIT;

// A chain of short natural-language sentences circling one object: eight sentences, four distinct, the unique
// share under the repetition ratio. No unit past the unit bound repeats, so the tail scan stands quiet and the
// chain scan answers the run as a chain.
const CHAIN_TEXT = "let me check the file. let me check the file. let me check the file. let me look again. let me look again. let me review this. let me review this. let me confirm.";

function host() {
	const dataHome = mkdtempSync(join(tmpdir(), "thought-loop-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "thought-loop-home-"));
	const logs = [];
	const sent = [];
	const notified = [];
	let aborts = 0;
	let thinkingLevel = "medium";
	const thinkingCalls = [];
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
		getThinkingLevel: () => thinkingLevel,
		setThinkingLevel: (level) => { thinkingCalls.push(level); thinkingLevel = level; },
	};
	const handle = activate(pi, deps);
	const scanner = handle.scanner;
	const fire = async (name, event, ctx) => {
		for (const h of handlers[name] || []) await h(event || {}, ctx || { cwd: SOURCE_ROOT });
		if (name === "message_update") await new Promise((resolve) => { scanner.once("message", resolve); });
	};
	const streamCtx = { cwd: SOURCE_ROOT, abort: () => { aborts += 1; }, ui: { notify: (text, kind) => notified.push({ text, kind }) } };
	const plainCtx = { cwd: SOURCE_ROOT };
	const cutLines = () => logs.filter((line) => line.startsWith("thought-loop-cut:"));
	const restarts = () => sent.filter((entry) => String(entry.message.customType) === "workbench-thought-loop-cut");
	return { logs, sent, notified, fire, streamCtx, plainCtx, scanner, aborts: () => aborts, cutLines, restarts, thinkingCalls, level: () => thinkingLevel };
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
	const content = String(entry.message.content);
	assert.ok(/answer/.test(content) && /exit/.test(content), "the restart does not demand an answer or an exit: " + content);
	assert.equal(entry.options.triggerTurn, true, "the restart does not start the run again");
	assert.equal(entry.options.deliverAs, "followUp", "the restart does not wait for the run to end");
});

test("the budget spent cuts once, tells the model once, and tells the reader", async () => {
	const h = host();
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.aborts(), 2, "the budget of cuts was spent and a third cut was made");
	assert.equal(h.restarts().length, 2, "the budget of restarts was spent and a third restart was delivered");
	await oneLoop(h);
	assert.equal(h.aborts(), 3, "the spent-budget loop was not cut once: " + JSON.stringify(h.logs));
	assert.equal(h.restarts().length, 2, "a normal restart was delivered for the spent-budget loop: " + JSON.stringify(h.logs));
	const spent = h.logs.filter((line) => line.includes("budget spent"));
	assert.equal(spent.length >= 1, true, "the budget-spent reading did not stand in the journal: " + JSON.stringify(h.logs));
	assert.equal(h.notified.length >= 1, true, "the reader was not told: " + JSON.stringify(h.logs));
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	const told = h.sent.filter((entry) => String(entry.message.customType) === "workbench-thought-loop-spent");
	assert.equal(told.length, 1, "the spent-budget demand was not delivered once: " + JSON.stringify(h.logs));
	const content = String(told[0].message.content);
	assert.ok(/answer/.test(content) && /exit/.test(content), "the spent-budget demand does not demand an answer or an exit: " + content);
	await oneLoop(h);
	assert.equal(h.aborts(), 3, "a loop after the telling was cut: " + JSON.stringify(h.logs));
	assert.equal(h.restarts().length, 2, "a restart was delivered after the telling: " + JSON.stringify(h.logs));
	const toldAgain = h.sent.filter((entry) => String(entry.message.customType) === "workbench-thought-loop-spent");
	assert.equal(toldAgain.length, 1, "the spent-budget demand was delivered twice: " + JSON.stringify(h.logs));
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
		shortChars: process.env.WORKBENCH_THOUGHT_LOOP_SHORT_CHARS,
		chainMin: process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MIN,
		chainMaxRatio: process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MAX_RATIO,
	};
	try {
		delete process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT;
		delete process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS;
		delete process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES;
		delete process.env.WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS;
		delete process.env.WORKBENCH_THOUGHT_LOOP_SHORT_CHARS;
		delete process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MIN;
		delete process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MAX_RATIO;
		const d = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d.thoughtLoopMinUnitChars, 100, "the default unit bound is not 100: " + String(d.thoughtLoopMinUnitChars));
		assert.equal(d.thoughtLoopMaxRestarts, 2, "the default restart budget is not 2: " + String(d.thoughtLoopMaxRestarts));
		assert.deepEqual(d.thoughtLoopFillerPhrases, ["let me do that"], "the default phrase list is not the phrase the reader named: " + JSON.stringify(d.thoughtLoopFillerPhrases));
		assert.equal(d.thoughtLoopFillerRepeats, 3, "the default stall count is not 3: " + String(d.thoughtLoopFillerRepeats));
		assert.equal(d.thoughtLoopShortChars, 90, "the default short-sentence bound is not 90: " + String(d.thoughtLoopShortChars));
		assert.equal(d.thoughtLoopChainMin, 8, "the default chain length is not 8: " + String(d.thoughtLoopChainMin));
		assert.equal(d.thoughtLoopChainMaxRatio, 0.7, "the default repetition ratio is not 0.7: " + String(d.thoughtLoopChainMaxRatio));
		process.env.WORKBENCH_THOUGHT_LOOP_MIN_UNIT = "250";
		process.env.WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS = "5";
		process.env.WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES = "let me pause, let me stop,";
		process.env.WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS = "4";
		process.env.WORKBENCH_THOUGHT_LOOP_SHORT_CHARS = "120";
		process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MIN = "5";
		process.env.WORKBENCH_THOUGHT_LOOP_CHAIN_MAX_RATIO = "0.5";
		const d2 = makeDeps({ stateFile: join(tmpdir(), "thought-loop-settings.json"), log: () => undefined });
		assert.equal(d2.thoughtLoopMinUnitChars, 250, "the named unit bound was not read: " + String(d2.thoughtLoopMinUnitChars));
		assert.equal(d2.thoughtLoopMaxRestarts, 5, "the named restart budget was not read: " + String(d2.thoughtLoopMaxRestarts));
		assert.deepEqual(d2.thoughtLoopFillerPhrases, ["let me pause", "let me stop"], "the named phrase list was not read: " + JSON.stringify(d2.thoughtLoopFillerPhrases));
		assert.equal(d2.thoughtLoopFillerRepeats, 4, "the named stall count was not read: " + String(d2.thoughtLoopFillerRepeats));
		assert.equal(d2.thoughtLoopShortChars, 120, "the named short-sentence bound was not read: " + String(d2.thoughtLoopShortChars));
		assert.equal(d2.thoughtLoopChainMin, 5, "the named chain length was not read: " + String(d2.thoughtLoopChainMin));
		assert.equal(d2.thoughtLoopChainMaxRatio, 0.5, "the named repetition ratio was not read: " + String(d2.thoughtLoopChainMaxRatio));
	} finally {
		for (const [name, value] of [["WORKBENCH_THOUGHT_LOOP_MIN_UNIT", saved.min], ["WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS", saved.restarts], ["WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES", saved.phrases], ["WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS", saved.repeats], ["WORKBENCH_THOUGHT_LOOP_SHORT_CHARS", saved.shortChars], ["WORKBENCH_THOUGHT_LOOP_CHAIN_MIN", saved.chainMin], ["WORKBENCH_THOUGHT_LOOP_CHAIN_MAX_RATIO", saved.chainMaxRatio]]) {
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

// Rows 1.1-1.3 of the-chain-verdict-stands-on-a-run-without-tool-calls: the chain detection arms a suspect and cuts
// nothing at detection; the verdict stands at the settle on the shape of the run - a run carrying a tool call clears
// the suspect, and a run settling with none is the stall the restart path travels.
test("a chain of short low-entropy sentences arms the suspect and cuts nothing", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: CHAIN_TEXT }] } }, h.streamCtx);
	assert.equal(h.aborts(), 0, "the chain was cut at detection; the verdict stands at the settle: " + JSON.stringify(h.logs));
	assert.equal(h.cutLines().length, 0, "a cut line stands although the chain cuts nothing at detection");
	const armed = h.logs.filter((line) => line.startsWith("thought-loop-chain:"));
	assert.equal(armed.length, 1, "the arming did not stand as one journal line: " + JSON.stringify(h.logs));
	assert.ok(/chain suspect armed/.test(armed[0]), "the arming line does not name the suspect: " + armed[0]);
	assert.ok(/characters chained in \d+ short sentences/.test(armed[0]), "the arming line does not name the chain act: " + armed[0]);
});

test("a run carrying a tool call clears the chain suspect", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: CHAIN_TEXT }] } }, h.streamCtx);
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "toolCall", name: "bash", arguments: {} }] } }, h.streamCtx);
	await h.fire("agent_settled", { aborted: false }, h.plainCtx);
	assert.equal(h.restarts().length, 0, "the tool-carrying run was answered as a stall: " + JSON.stringify(h.logs));
	assert.equal(h.aborts(), 0, "the tool-carrying run was cut: " + JSON.stringify(h.logs));
	const cleared = h.logs.filter((line) => line.includes("cleared the chain suspect"));
	assert.equal(cleared.length, 1, "the clearing did not stand in the journal: " + JSON.stringify(h.logs));
});

test("a settle without a tool call stands the stall verdict", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: CHAIN_TEXT }] } }, h.streamCtx);
	await h.fire("agent_settled", { aborted: false }, h.plainCtx);
	assert.equal(h.restarts().length, 1, "the stall did not restart the run: " + JSON.stringify(h.logs));
	const entry = h.restarts()[0];
	const content = String(entry.message.content);
	assert.ok(/short low-entropy sentences/.test(content), "the stall words do not name the chain: " + content);
	assert.ok(/no tool call/.test(content), "the stall words do not name the missing tool call: " + content);
	assert.ok(/answer/.test(content) && /exit/.test(content), "the stall does not demand an answer or an exit: " + content);
	assert.equal(entry.options.triggerTurn, true, "the stall does not start the run again");
	assert.equal(entry.options.deliverAs, "followUp", "the stall does not wait for the run to end");
	assert.equal(h.level(), "off", "the thinking was not turned off for the stall restart: " + JSON.stringify(h.thinkingCalls));
	const stalled = h.logs.filter((line) => line.startsWith("thought-loop-stall:"));
	assert.equal(stalled.length, 1, "the stall did not stand as one journal line: " + JSON.stringify(h.logs));
	await h.fire("agent_settled", { aborted: false }, h.plainCtx);
	assert.equal(h.level(), "medium", "the thinking was not turned back on at the answer run's settle: " + JSON.stringify(h.thinkingCalls));
});

test("the stall verdicts count against the restart budget", async () => {
	const h = host();
	const stallOnce = async () => {
		await h.fire("message_start", { message: { role: "assistant", content: [] } });
		await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: CHAIN_TEXT }] } }, h.streamCtx);
		await h.fire("agent_settled", { aborted: false }, h.plainCtx);
	};
	await stallOnce();
	await stallOnce();
	assert.equal(h.restarts().length, 2, "the two stalls did not each restart: " + JSON.stringify(h.logs));
	await stallOnce();
	assert.equal(h.restarts().length, 2, "a third stall was restarted although the budget stands spent: " + JSON.stringify(h.logs));
	const told = h.sent.filter((entry) => String(entry.message.customType) === "workbench-thought-loop-spent");
	assert.equal(told.length, 1, "the spent-budget demand was not delivered once: " + JSON.stringify(h.logs));
	assert.equal(h.notified.length >= 1, true, "the reader was not told: " + JSON.stringify(h.logs));
});

test("the scan runs off the generation path in its own thread", async () => {
	const h = host();
	assert.ok(h.scanner instanceof Worker, "the scan does not run in its own worker thread");
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: LOOP_TEXT }] } }, h.streamCtx);
	assert.equal(h.aborts(), 1, "the cut did not land on the worker's answer: " + JSON.stringify(h.logs));
	assert.equal(h.cutLines().length, 1, "the cut did not stand as one journal line: " + JSON.stringify(h.logs));
});

// Row 1.1 of the-loop-cut-ends-thinking-and-pushes-the-answer: a cut turns the session's thinking off so the
// restart generates the answer instead of re-entering the thinking that looped, and the restart words demand the
// answer to the reader rather than naming a row of work.
test("a cut turns the thinking off and the restart demands the answer", async () => {
	const h = host();
	await oneLoop(h);
	assert.equal(h.level(), "off", "the thinking was not turned off at the cut: " + JSON.stringify(h.logs));
	assert.equal(h.thinkingCalls.includes("off"), true, "the thinking was not turned off: " + JSON.stringify(h.thinkingCalls));
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.restarts().length, 1, "no restart message was delivered: " + JSON.stringify(h.logs));
	const content = String(h.restarts()[0].message.content);
	assert.ok(/answer/.test(content), "the restart does not demand an answer: " + content);
	assert.ok(!/owes row|work it next/.test(content), "the restart names a row of work: " + content);
});

// Row 1.2: the thinking level is turned back on at the settle of the run that followed the cut, so the session
// returns to the thinking it stood at before the cut. The turn off stands until that settle and no sooner.
test("the thinking level is turned back on at the answer run's settle", async () => {
	const h = host();
	await oneLoop(h);
	assert.equal(h.level(), "off", "the thinking was not turned off at the cut");
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	assert.equal(h.level(), "off", "the thinking was turned back on before the answer run settled");
	await h.fire("agent_settled", { aborted: false }, h.plainCtx);
	assert.equal(h.level(), "medium", "the thinking was not turned back on to its level after the answer: " + JSON.stringify(h.thinkingCalls));
	assert.deepEqual(h.thinkingCalls, ["off", "medium"], "the thinking off and the restore did not stand in order: " + JSON.stringify(h.thinkingCalls));
});

