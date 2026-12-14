// Row 3.1 of thought-loop-guard: every cut, restart and budget-spent reading stands as one journal line naming
// the act. The test reads the journal through the injected log: the cut line names the block, the repeated
// characters and the copies; the restart line names the delivery and the budget; the spent line names the budget
// and the reader's word. No line carries a multi-line body.
//
// Run: bun test --timeout 30000 units/workbench/thought-loop-journal.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

const UNIT = "I will read the file now and then write the answer in one pass; I will not stop to say the same thing again, because the work stands exactly where it stood and the reader waits for the result.";
const LOOP_TEXT = "The guard reads the message as it streams. " + UNIT + UNIT;

// A chain of short natural-language sentences circling one object: eight sentences, four distinct, the unique
// share under the repetition ratio. No unit past the unit bound repeats, so the tail scan stands quiet and the
// chain scan answers the run as a chain.
const CHAIN_TEXT = "let me check the file. let me check the file. let me check the file. let me look again. let me look again. let me review this. let me review this. let me confirm.";

function host() {
	const dataHome = mkdtempSync(join(tmpdir(), "thought-loop-journal-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "thought-loop-journal-home-"));
	const logs = [];
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		watchFile: () => ({ close: () => undefined }),
	});
	const handlers = {};
	let aborts = 0;
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		sendMessage: () => undefined,
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const handle = activate(pi, deps);
	const scanner = handle.scanner;
	const fire = async (name, event, ctx) => {
		for (const h of handlers[name] || []) await h(event || {}, ctx || { cwd: SOURCE_ROOT });
		if (name === "message_update") await new Promise((resolve) => { scanner.once("message", resolve); });
	};
	const plainCtx = { cwd: SOURCE_ROOT };
	const streamCtx = { cwd: SOURCE_ROOT, abort: () => { aborts += 1; } };
	return { logs, fire, plainCtx, streamCtx, aborts: () => aborts };
}

async function oneLoop(h) {
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: LOOP_TEXT }] } }, h.streamCtx);
}

test("a cut, its restart and the spent-budget acts stand as journal lines naming the act", async () => {
	const h = host();
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);
	await oneLoop(h);

	const cuts = h.logs.filter((line) => line.startsWith("thought-loop-cut:"));
	const restarts = h.logs.filter((line) => line.startsWith("thought-loop-restart:"));
	const spentCut = h.logs.filter((line) => line.startsWith("thought-loop-cut:") && line.includes("budget spent"));
	const spentDemand = h.logs.filter((line) => line.startsWith("thought-loop-spent:"));

	assert.equal(cuts.length, 3, "the cuts of the turn did not stand as three lines: " + JSON.stringify(h.logs));
	assert.equal(restarts.length, 2, "the restarts of the turn did not stand as two lines: " + JSON.stringify(h.logs));
	assert.equal(spentCut.length, 1, "the spent-budget cut did not stand as one line: " + JSON.stringify(h.logs));
	assert.equal(spentDemand.length, 1, "the spent-budget demand did not stand as one line: " + JSON.stringify(h.logs));

	assert.ok(/block \d+ after \d+ repeated characters in \d+ copies/.test(cuts[0]), "the cut line does not name the act: " + cuts[0]);
	assert.ok(/restart words/.test(restarts[0]), "the restart line does not name the act: " + restarts[0]);
	assert.ok(/answer or an exit/.test(spentCut[0]), "the spent cut line does not name the demand: " + spentCut[0]);
	assert.ok(/spent-budget demand/.test(spentDemand[0]), "the spent demand line does not name the act: " + spentDemand[0]);

	for (const line of cuts.concat(restarts).concat(spentCut).concat(spentDemand)) {
		assert.equal(line.indexOf("\n"), -1, "a journal line carries more than one line: " + JSON.stringify(line));
	}
});

test("a declared stall cut stands as one journal line naming the act", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: "Работа идёт по плану. Я застрял в выборе пути и дальше не двинусь." }] } }, h.streamCtx);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);

	const cuts = h.logs.filter((line) => line.startsWith("thought-loop-cut:"));
	const restarts = h.logs.filter((line) => line.startsWith("thought-loop-restart:"));
	assert.equal(cuts.length, 1, "the declaration cut did not stand as one line: " + JSON.stringify(h.logs));
	assert.ok(/declared stall «я застрял»/.test(cuts[0]), "the cut line does not name the declared stall: " + cuts[0]);
	assert.equal(restarts.length, 1, "the restart did not stand as one line: " + JSON.stringify(h.logs));
	for (const line of cuts.concat(restarts)) {
		assert.equal(line.indexOf("\n"), -1, "a journal line carries more than one line: " + JSON.stringify(line));
	}
});

test("a chain cut stands as one journal line naming the act", async () => {
	const h = host();
	await h.fire("message_start", { message: { role: "assistant", content: [] } });
	await h.fire("message_update", { message: { role: "assistant", content: [{ type: "text", text: CHAIN_TEXT }] } }, h.streamCtx);
	await h.fire("agent_settled", { aborted: true }, h.plainCtx);

	const cuts = h.logs.filter((line) => line.startsWith("thought-loop-cut:"));
	const restarts = h.logs.filter((line) => line.startsWith("thought-loop-restart:"));
	assert.equal(cuts.length, 1, "the chain cut did not stand as one line: " + JSON.stringify(h.logs));
	assert.ok(/block \d+ after \d+ characters chained in \d+ short sentences/.test(cuts[0]), "the cut line does not name the chain act: " + cuts[0]);
	assert.equal(restarts.length, 1, "the restart did not stand as one line: " + JSON.stringify(h.logs));
	for (const line of cuts.concat(restarts)) {
		assert.equal(line.indexOf("\n"), -1, "a journal line carries more than one line: " + JSON.stringify(line));
	}
});
