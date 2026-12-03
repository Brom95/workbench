// Rows 1.1, 1.2 and 1.5 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: the standing rules ride the
// named prompt section pi rebuilds for every request (docs/extensions.md, before_agent_start: systemPromptOptions is
// mutable and pi answers a changed section with a patch for that section alone), a request whose system text already
// carries the section is not rewritten, the named moments each ask for a fresh look without reading the rules file
// again, and the window says how many requests it examined.
//
// Red first: at commit b381b53 the extension rewrites the payload of every request it sends and subscribes none of
// the named moments, so these cases fail before any of this change's code stands in the tree.
//
// Run: bun test units/workbench/rules-carried-in-the-prompt-section.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, liveRulesPathOf, rulesReading, default as activate } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const MARK_OPEN = "[[pi-workbench:rules";

function host() {
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "workbench-rules-carrier-"));
	const agentHome = mkdtempSync(join(tmpdir(), "workbench-rules-carrier-agent-"));
	const live = liveRulesPathOf(makeDeps({ cwd: () => SOURCE_ROOT, dataHome: () => dataHome, agentHome: () => agentHome }));
	let fileReads = 0;
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		readFile: (p) => { if (String(p) === live) fileReads += 1; return readFileSync(p, "utf8"); },
		watchFile: () => ({ close: () => undefined }),
	});
	mkdirSync(dirname(live), { recursive: true });
	writeFileSync(live, "1. **A rule the fixture writes.** The words a later run can verify.\n\n2. **A rule that moved mid-run is named to the run.**\n");
	activate(pi, deps);
	const fire = async (name, event, ctx) => {
		const results = [];
		for (const h of handlers[name] || []) results.push(await h(event || {}, ctx || { cwd: SOURCE_ROOT }));
		return results;
	};
	const promptEvent = (sectionText) => ({
		type: "before_agent_start",
		messageType: "user",
		prompt: "do the work",
		// Row 1.6 of the-standing-rules-block-is-placed-and-counted: the standing block rides inside the section
		// the harness renders as rules, so this fixture hands the harness text and reads the same section back.
		systemPrompt: "<rules>\n" + (sectionText === null ? "" : sectionText) + "\n</rules>",
		systemPromptOptions: { sections: sectionText === null ? {} : { rules: sectionText }, contextFiles: [] },
	});
	return { handlers, logs, deps, live, fire, promptEvent, readCount: () => fileReads, held: () => rulesReading(deps).text };
}

// Row 2.1 of the-standing-text-holds-only-rules-and-machine-rules put the way a script calls a tool into the
// machine rules text as one rule line; row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands
// took that line out and gave the words to the part the standing prompt composes for a session the host reports as
// writing its calls from a script. The words still reach the greeting, and they reach it from one place.
test("the greeted text carries the script's bound, the call shape and the bounds line, and no rule line of the machine text does (2.1)", async () => {
	const f = host();
	const machineLines = readFileSync(join(SOURCE_ROOT, "rules", "skill-and-tool-rules.md"), "utf8").split("\n").filter((line) => line.startsWith("- ")).join("\n") + "\n";
	writeFileSync(join(dirname(f.live), "MACHINE_RULES.md"), machineLines);
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const options = { cwd: SOURCE_ROOT, contextFiles: [], skills: [] };
	await f.fire("before_agent_start", { type: "before_agent_start", prompt: "carry on", systemPromptOptions: options }, { cwd: SOURCE_ROOT });
	const text = String(options.forceSystemPrompt || "");
	assert(text.length > 0, "no standing text was composed for this fixture");
	const parts = ["no file system, no network, no timer and no Node API", "await tools.read({ path: ", "max_output_tokens", "await tools.find_tool({ query })"];
	const missing = parts.filter((part) => text.indexOf(part) === -1);
	assert.deepEqual(missing, [], "the text the run is greeted with leaves out the script's own words: " + missing.join(" | ") + " in " + text.slice(0, 400));
	// The rule line they stood in is gone from the machine rules text: the greeting carries them once.
	const carried = parts.filter((part) => machineLines.indexOf(part) !== -1);
	assert.deepEqual(carried, [], "the machine rules text handed to this fixture still carries a script-door rule the standing prompt composes: " + carried.join(" | "));
});

test("a run is met with the section holding the held text", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const event = f.promptEvent("AN OLD RULE TEXT THAT STOOD IN THE SECTION");
	await f.fire("before_agent_start", event, { cwd: SOURCE_ROOT });
	const section = event.systemPromptOptions.sections.rules || "";
	assert(section.includes("A rule the fixture writes"), "the section the run was met with does not hold the held rules text: " + section.slice(0, 120));
	assert(section.includes(MARK_OPEN), "the section carries no marked block naming the file and the moment it was read: " + section.slice(0, 120));
	assert(section.includes(f.live), "the marked block does not name the rules file " + f.live);
});

test("a request whose system text already carries the held section is not rewritten", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const event = f.promptEvent(null);
	await f.fire("before_agent_start", event, { cwd: SOURCE_ROOT });
	const section = event.systemPromptOptions.sections.rules || "";
	const payload = { model: "m", messages: [{ role: "user", content: "go" } ], system: "<rules>\n" + section + "\n</rules>" };
	const answers = await f.fire("before_provider_request", { type: "before_provider_request", payload }, { cwd: SOURCE_ROOT });
	const rewrote = f.logs.some((line) => /was rewritten with the live rules text/.test(line));
	assert(!rewrote, "a request carrying the held section was still rewritten: " + f.logs.filter((l) => /rules/.test(l)).join(" | ").slice(0, 300));
	assert(answers.every((answer) => answer === undefined), "a handler handed back a payload for a request that needed nothing");
});

test("a request carrying no rules section is still guarded", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	const payload = { model: "m", messages: [{ role: "user", content: "go" }], system: "a prompt with no rules section in it" };
	await f.fire("before_provider_request", { type: "before_provider_request", payload }, { cwd: SOURCE_ROOT });
	assert(String(payload.system).includes("<machine_rules>"), "the guard left a request without a rules section standing: " + String(payload.system).slice(0, 120));
});

test("a named moment asks for a fresh look and reads no rules file for it", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("before_agent_start", f.promptEvent("AN OLD RULE TEXT"), { cwd: SOURCE_ROOT });
	const readsBefore = f.readCount();
	for (const [name, event] of [["session_tree", { type: "session_tree", fromEntryId: "x" }], ["session_compact_failed", { type: "session_compact_failed", reason: "overflow" }], ["session_start", { reason: "resume" }]]) {
		await f.fire(name, event, { cwd: SOURCE_ROOT });
	}
	const looked = f.logs.filter((line) => /rules check at /.test(line));
	assert(looked.length >= 2, "the named moments left no trace of a fresh look: " + looked.join(" | ") + " (all rules lines: " + f.logs.filter((l) => /rules/.test(l)).length + ")");
	assert(f.readCount() === readsBefore, "the fresh look read the rules file " + (f.readCount() - readsBefore) + " time(s); the held reading is what should be compared");
});

test("the window says how many requests it examined", async () => {
	const f = host();
	await f.fire("session_start", { reason: "startup" }, { cwd: SOURCE_ROOT });
	await f.fire("before_agent_start", f.promptEvent("AN OLD RULE TEXT"), { cwd: SOURCE_ROOT });
	for (let i = 0; i < 2; i += 1) {
		const again = f.promptEvent(null);
		await f.fire("before_agent_start", again, { cwd: SOURCE_ROOT });
		assert(again.systemPromptOptions.sections.rules, "the second look handed the run no section at all");
	}
	await f.fire("agent_end", { type: "agent_end", messages: [] }, { cwd: SOURCE_ROOT });
	const counts = f.logs.find((line) => /rules carrier: examined \d+, rewritten \d+, already right \d+/.test(line));
	assert(counts, "the window closed without naming its counts: " + f.logs.filter((l) => /rules/.test(l)).slice(-3).join(" | ").slice(0, 300));
});
