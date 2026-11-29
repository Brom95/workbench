// Rows 1.1 and 1.2 of the-standing-rules-stand-in-every-request-the-run-sends: the reader's word of 2026-11-29 is
// that the standing rules are always in the context a run works in, that the read text is held in memory instead of
// re-read per request, and that a change refreshes what is held. Today the extension rewrites a request only when
// this session is marked out of date, and payloadWithRules gives up when the request carries no rules section to
// replace - so a request that arrives without the rules keeps them out.
//
// Run: bun test units/workbench/rules-stand-in-every-request.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function rulesText(marker) {
	const one = (index) => String(index + 1) + ". **Rule " + String(index + 1) + " " + marker + " states something a run checks.** Words a later run can verify.";
	return [0, 1, 2, 3, 4, 5].map(one).join("\n\n");
}

function host() {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "rules-every-request-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-every-request-home-"));
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	let reads = 0;
	let live = "";
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		stat: (p) => { const s = statSafe(p); return s === null ? null : { size: s.size, mtimeMs: s.mtimeMs }; },
		watchHome: () => ({ close: () => undefined }),
		readFile: (p) => {
			if (live !== "" && p === live) reads += 1;
			return readFileSync(p, "utf8");
		},
	});
	live = liveRulesPathOf(deps);
	writeFileSync(live, rulesText("first"));
	activate(pi, deps);
	const fire = async (name, event) => {
		const out = [];
		for (const h of handlers[name] || []) out.push(await h(event || {}, { cwd: SOURCE_ROOT }));
		return out;
	};
	return { deps, logs, fire, live, reads: () => reads };
}

function statSafe(p) {
	try { return statSync(p); } catch { return null; }
}

const STALE = "1. **Rule 1 stale** repeats an obligation this machine stopped carrying. Words a later run can verify.";

// pi assigns what a before_provider_request handler returns AS the payload (dist/core/extensions/runner.js,
// emitBeforeProviderRequest), so a rewritten request answers as the payload itself; a wrapper is accepted too.
function systemOf(out) {
	if (out === undefined || out === null) return "";
	if (typeof out.system === "string") return out.system;
	if (out.payload !== undefined && typeof out.payload.system === "string") return out.payload.system;
	return "";
}

function carried(handed) {
	return handed.filter((out) => systemOf(out) !== "")[0];
}

test("a request that carries no rules section is given the held rules text", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" });
	const payload = { system: "Project instructions, tool surface, and nothing else.", messages: [{ role: "user", content: "next step" }] };
	const handed = await f.fire("before_provider_request", { payload });
	const patched = handed.filter((out) => systemOf(out).indexOf("<machine_rules>") !== -1)[0];
	assert(patched !== undefined, "a request whose system text carried no rules section was sent out without one: " + JSON.stringify(handed.map((o) => (o === undefined || o === null ? "nothing" : Object.keys(o).join("|")))).slice(0, 300));
	assert(systemOf(patched).indexOf("Rule 1 first") !== -1, "the rules section added to the request does not hold the held rules text: " + systemOf(patched).slice(0, 240));
	// Row 1.4 of the-standing-rules-block-is-placed-and-counted: the reader's word of 2026-11-29
	// is to try the reminder always first - the block reaches the run with a line telling it to check the
	// rulebook against the step being taken.
	assert(/rulebook against the step you are about to take/.test(systemOf(patched)), "the rules section reaches this run without the reminder to check it against the step being taken: " + systemOf(patched).slice(-260));
});

test("a request that carries the section is rewritten in place and only there", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" });
	const payload = { system: "Head text.\n<machine_rules>\n" + STALE + "\n</machine_rules>\nTail text.", messages: [{ role: "user", content: "next step" }] };
	const handed = await f.fire("before_provider_request", { payload });
	const patched = carried(handed);
	assert(patched !== undefined, "the stale rules section stood in the request and nothing replaced it: " + JSON.stringify(handed.map((o) => (o === undefined || o === null ? "nothing" : Object.keys(o).join("|")))).slice(0, 300));
	assert(systemOf(patched).indexOf("Rule 1 first") !== -1, "the held rules text did not replace the stale section: " + systemOf(patched).slice(0, 240));
	assert(systemOf(patched).indexOf("Head text.") === 0 && systemOf(patched).indexOf("Tail text.") !== -1, "the rewrite touched more than the rules section: " + systemOf(patched).slice(0, 240));
});

test("the held reading answers several requests and is read again only when the file moves", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" });
	const before = f.reads();
	for (let step = 0; step < 3; step += 1) {
		await f.fire("before_provider_request", { payload: { system: "Instructions with no rules in them.", messages: [{ role: "user", content: "step " + String(step) }] } });
	}
	assert.equal(f.reads(), before, "the rules file was read " + String(f.reads() - before) + " more times while three requests were served from the held text");
	writeFileSync(f.live, rulesText("moved"));
	// The move has to be a fact the file itself carries, not a millisecond the run happens to
	// land in: the held reading is keyed on size and modification time, and in a full-suite run the
	// rewrite can fall in the same millisecond as the read that first stat-ed it. Setting the
	// modification time to a date the run cannot confuse with the original makes the check order-proof.
	utimesSync(f.live, 1577923200, 1577923200);
	await f.fire("before_provider_request", { payload: { system: "Instructions with no rules in them.", messages: [{ role: "user", content: "after the move" }] } });
	assert(f.reads() > before, "the rules file moved and the held text was never refreshed: reads stayed at " + String(f.reads()));
	const said = f.logs.join(" | ");
	assert(/added|replaced/.test(said), "the journal never says whether the rules text was added to a request or replaced inside it: " + said.slice(0, 300));
});

// Row 1.5 of the-standing-rules-block-is-placed-and-counted: the reader's word of 2026-11-29 is that the
// reminder is put in as often as the machine can put it in without paying twice for the rules. It stands
// inside the rules block and again as the closing section of the composed prompt, at the end of what a run
// reads last.
test("the reminder closes the composed prompt as well as closing the rules block", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" });
	const sections = {};
	await f.fire("before_agent_start", { systemPromptOptions: { sections } });
	const names = Object.keys(sections);
	assert(names[names.length - 1] === "rules_check", "the composed prompt does not close with the section carrying the reminder: " + JSON.stringify(names));
	assert(/rulebook/.test(String(sections.rules_check || "")), "the closing section carries no reminder to check the rulebook: " + String(sections.rules_check || "(absent)").slice(0, 240));
});

// Row 1.7 of the-standing-rules-block-is-placed-and-counted: the reader's word of 2026-11-29 is that the
// reminder is stamped onto EVERY user message the run receives, once each, and onto no message of another
// role - the reader took the cost of the stored copies on his word of 2026-11-29.
test("every user message carries the reminder once and no other message carries it", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" });
	await f.fire("agent_start", {});
	const stampCount = (outputs) => {
		const stamped = outputs.filter((out) => out && out.message && JSON.stringify(out.message.content).indexOf("rulebook") !== -1)[0];
		return stamped === undefined ? -1 : JSON.stringify(stamped.message.content).split("rulebook").length - 1;
	};
	const first = await f.fire("message_end", { message: { role: "user", content: "make the change" } });
	assert(stampCount(first) === 1, "the message that opened the run did not carry the reminder exactly once: " + JSON.stringify(first).slice(0, 240));
	const second = await f.fire("message_end", { message: { role: "user", content: "keep going" } });
	assert(stampCount(second) === 1, "a later user message in the same run did not carry the reminder exactly once: " + JSON.stringify(second).slice(0, 240));
	const third = await f.fire("message_end", { message: { role: "user", content: [{ type: "text", text: "and one more" }] } });
	assert(stampCount(third) === 1, "a third user message in the same run did not carry the reminder exactly once: " + JSON.stringify(third).slice(0, 240));
	const carried = await f.fire("message_end", { message: { role: "user", content: [{ type: "text", text: "already read" }, { type: "text", text: "Check this rulebook against the step you are about to take, before you take it." }] } });
	const restamped = carried.filter((out) => out && out.message && JSON.stringify(out.message.content).split("rulebook").length - 1 >= 2)[0];
	assert(restamped === undefined, "a message that already carries the reminder was stamped with a second copy: " + JSON.stringify(carried).slice(0, 240));
	const assistant = await f.fire("message_end", { message: { role: "assistant", content: "here is the step" } });
	const stampedAssistant = assistant.filter((out) => out && out.message && JSON.stringify(out.message.content).indexOf("rulebook") !== -1)[0];
	assert(stampedAssistant === undefined, "the reminder was written into an assistant message: " + JSON.stringify(assistant).slice(0, 240));
});
