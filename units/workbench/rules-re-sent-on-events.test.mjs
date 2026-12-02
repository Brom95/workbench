// Row 1.5 of the-standing-rules-block-is-placed-and-counted: the whole standing block is re-sent when an
// event retires what the run held - the rules text moved, or the run's history was compacted - and a request
// in an unchanged run is answered from the held reading with no second payment.
//
// Red first (2026-11-29, before the code): the case named for compended history failed -
//   AssertionError: a compaction emptied what the run held, and the next request went out without the standing block
// - the extension re-sent the block only when the rules file moved.
//
//   bun test units/workbench/rules-re-sent-on-events.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, default as activate } from "./index.ts";
import { RULES_MARK_OPEN } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function rulesText(marker) {
	const one = (index) => String(index + 1) + ". **Rule " + String(index + 1) + " " + marker + " states something a run checks.** Words a later run can verify.";
	return [0, 1, 2, 3, 4, 5].map(one).join("\n\n");
}

function statSafe(p) { try { return statSync(p); } catch { return null; } }

function host() {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "rules-events-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-events-home-"));
	const sent = [];
	const pi = {
		sendMessage: (message) => { sent.push(message); },
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	let reads = 0;
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		stat: (p) => { const s = statSafe(p); return s === null ? null : { size: s.size, mtimeMs: s.mtimeMs }; },
		watchFile: () => ({ close: () => undefined }),
		readFile: (p) => { if (live !== "" && p === live) reads += 1; return readFileSync(p, "utf8"); },
	});
	const live = liveRulesPathOf(deps);
	writeFileSync(live, rulesText("first"));
	activate(pi, deps);
	const fire = async (name, event, ctx) => {
		const results = [];
		for (const h of handlers[name] || []) results.push(await h(event || {}, ctx || { cwd: SOURCE_ROOT, pi }));
		return results;
	};
	return { deps, logs, fire, live, reads: () => reads, sent: () => sent, pi };
}

// A request as pi hands it: one text built from named sections, the standing block among them.
function requestPayload(blockText) {
	return { system: "Instructions for this run.\n\n<machine_rules>\n" + blockText + "\n</machine_rules>", messages: [{ role: "user", content: "step" }] };
}

function carried(handed) {
	return handed.filter((out) => systemOf(out) !== "")[0];
}

function systemOf(out) {
	if (out === undefined || out === null) return "";
	if (typeof out.system === "string") return out.system;
	if (out.payload !== undefined && typeof out.payload.system === "string") return out.payload.system;
	return "";
}

const STALE = "STALE BLOCK FROM A READING THAT NO LONGER STANDS";

test("the whole block is re-sent when the rules text moved", async () => {
	const f = await hostReady();
	const out = await f.fire("before_provider_request", { payload: requestPayload(STALE) });
	const system = systemOf(carried(out) || {});
	assert(system.indexOf(RULES_MARK_OPEN) !== -1 && system.indexOf(STALE) === -1, "the request did not carry the standing block: " + system.slice(0, 160));
	const before = f.reads();
	writeFileSync(f.live, rulesText("moved"));
	utimesSync(f.live, 1577923200, 1577923200);
	const out2 = await f.fire("before_provider_request", { payload: requestPayload(STALE) });
	const system2 = systemOf(carried(out2) || {});
	assert(system2.indexOf("Rule 1 moved") !== -1, "the moved rules never reached the request: " + system2.slice(0, 200));
	assert(f.reads() > before, "the moved text was sent without being read again: reads stayed at " + String(f.reads()));
});

test("the whole block is re-sent when the run's history was compacted (1.5)", async () => {
	const f = await hostReady();
	// A summary written by pi, carrying no block: the compaction retires what the run held, and the whole
	// standing block has to go back into the run.
	await f.fire("session_compact", { reason: "manual", tokensBefore: 90000, compactionEntry: { type: "compaction", summary: "a summary pi wrote, with no rules in it" } }, { cwd: SOURCE_ROOT, pi: f.pi });
	const sent = f.sent();
	assert(sent.length > 0, "the compaction left the run holding nothing and no block was sent back: " + f.logs.join(" | ").slice(0, 300));
	assert(String(sent[0].content || "").indexOf(RULES_MARK_OPEN) !== -1, "what came back after the compaction was not the whole standing block: " + JSON.stringify(sent[0]).slice(0, 200));
	const fired = await f.fire("before_provider_request", { payload: requestPayload(STALE) });
	const system = systemOf(carried(fired) || {});
	assert(system.indexOf(RULES_MARK_OPEN) !== -1 && system.indexOf(STALE) === -1, "the request after the compaction went out without the standing block: " + system.slice(0, 200));
	const lines = f.logs.filter((line) => line.indexOf("rules carry") !== -1);
	assert(lines.length > 0, "nothing in the journal says a compaction retired the held rules text: " + f.logs.join(" | ").slice(0, 300));
});

test("a request in an unchanged run is answered from the held reading with no second payment", async () => {
	const f = await hostReady();
	const first = f.reads();
	await f.fire("before_provider_request", { payload: requestPayload("Rules as held by this run.") });
	await f.fire("before_provider_request", { payload: requestPayload("Rules as held by this run.") });
	assert.equal(f.reads(), first, "the unchanged run read the rules file again: reads went from " + String(first) + " to " + String(f.reads()));
});

async function hostReady() {
	const f = host();
	await f.fire("before_agent_start", { systemPromptOptions: { sections: {} } });
	return f;
}
