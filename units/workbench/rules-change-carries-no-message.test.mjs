// Row 1.1 and row 2.1 of a-changed-rules-file-rebuilds-context-and-prompt. The reader's word of 2026-12-01:
// «изменение файла правил (пользовательских или машинных) не должно уведомлять агента, но должно пересобрать
// контекст и системный промпт». A rules change reaches a running session through the standing text alone - the
// system prompt composed at a run's start, the marked block in its requests, the summary that carries the block
// through a compaction - and no message about the move is written into the conversation.
//
// Red first (2026-12-01, against the extension as it stood): the settle boundary answered with
//   { entries: [ { type: "custom_message", customType: "workbench-rules-changed", content: "The standing machine
//   rules changed during this run. ..." } ], continue: true }
// and the assertion about no rules message failed.
//
//   bun test --timeout 30000 units/workbench/rules-change-carries-no-message.test.mjs

// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write goes through agent_rules;
// every case here reaches the same guards through that tool (openspec_write refuses the shape now).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const NEW_RULE = "A changed rules file is met by the next composition and is never announced to the run.";
const MACHINE_TEXT = "A machine rule written between two requests stands in the machine rules part of the next one.";

function ruleLines(marker) {
	return "- **A rule that already stands.** It says something a run can act on and a check can see. " + marker + "\n";
}

function runMachine() {
	const root = mkdtempSync(join(tmpdir(), "rules-no-message-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "rules-no-message-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "rules-no-message-data-"));
	const handlers = {};
	const tools = [];
	const logs = [];
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
	});
	const rulesPath = join(agentHome, "RULES.md");
	writeFileSync(rulesPath, ruleLines("first"));
	activate({ registerTool: (tool) => { tools.push(tool); }, on: (name, fn) => { (handlers[name] = handlers[name] || []).push(fn); } }, deps);
	const call = async (name, event, ctx) => {
		const entries = [];
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || {});
			if (out && Array.isArray(out.entries)) entries.push(...out.entries);
		}
		return entries;
	};
	const last = async (name, event, ctx) => {
		let answer = undefined;
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || {});
			if (out !== undefined) answer = out;
		}
		return answer;
	};
	return {
		deps: deps, logs: logs, root: root, rulesPath: rulesPath, agentHome: agentHome,
		tool: (name) => { const found = tools.filter((t) => String(t.name) === name)[0]; assert(found !== undefined, "the machine registered no " + name); return found; },
		call: call, last: last,
	};
}

function rulesOf(payload) {
	const system = payload && typeof payload.system === "string" ? payload.system : "";
	return system;
}

function rulesMessages(entries) {
	return entries.filter((entry) => entry !== undefined && entry !== null && String(entry.customType || "") === "workbench-rules-changed");
}

test("a rule written during a run leaves no message about the move at the settle boundary", async () => {
	const mach = runMachine();
	await mach.call("session_start", { reason: "startup" }, { cwd: mach.root });
	await mach.tool("agent_rules").execute("nc-1", { action: "write", file: mach.rulesPath, rule: NEW_RULE, scope: "every project" });
	const entries = await mach.call("agent_before_settle", {}, { cwd: mach.root });
	const messages = rulesMessages(entries);
	assert.equal(messages.length, 0, "the settle boundary wrote a message about the moved rules into the session: " + JSON.stringify(messages).slice(0, 300));
	const said = mach.logs.join(" | ");
	assert(!/settle boundary carries/.test(said), "the journal still names a settle-boundary rules notice: " + said.slice(0, 300));
});

test("a rules file rewritten between two requests is carried by the second request", async () => {
	const mach = runMachine();
	await mach.call("session_start", { reason: "startup" }, { cwd: mach.root });
	const first = await mach.last("before_provider_request", { payload: { system: "front\n<machine_rules>\n" + ruleLines("first") + "</machine_rules>\nback", messages: [{ role: "user", content: "one" }] } }, { cwd: mach.root });
	assert(first !== undefined && rulesOf(first).includes("A rule that already stands"), "the first request was not met with the standing rules: " + rulesOf(first).slice(0, 240));
	writeFileSync(mach.rulesPath, ruleLines("second") + "\n" + NEW_RULE + "\n");
	// The move is a fact the file carries, not a millisecond the run lands in: the held reading is keyed on size
	// and modification time, so the timestamp is set to a date no reading can be confused with.
	utimesSync(mach.rulesPath, 1577923200, 1577923200);
	const second = await mach.last("before_provider_request", { payload: { system: "front\n<machine_rules>\n" + ruleLines("first") + "</machine_rules>\nback", messages: [{ role: "user", content: "two" }] } }, { cwd: mach.root });
	const sent = rulesOf(second);
	assert(second !== undefined && sent.includes(NEW_RULE), "the rules file moved and the next request still carries the text as it was: " + sent.slice(0, 320));
	assert(sent.includes("file=" + mach.rulesPath), "the carried block does not name the file it was read from: " + sent.slice(0, 320));
	assert(sent.includes("back"), "the rewrite touched more than the rules block: " + sent.slice(0, 240));
});

test("a rules change made mid-session is met by the section the next run is greeted with", async () => {
	const mach = runMachine();
	await mach.call("session_start", { reason: "startup" }, { cwd: mach.root });
	const promptEvent = () => ({
		type: "before_agent_start", messageType: "user", prompt: "carry on",
		systemPrompt: "<rules>\nOLD SECTION TEXT\n</rules>",
		systemPromptOptions: { sections: { rules: "OLD SECTION TEXT" }, contextFiles: [] },
	});
	const first = promptEvent();
	await mach.call("before_agent_start", first, { cwd: mach.root });
	assert(String(first.systemPromptOptions.sections.rules).includes("A rule that already stands"), "the first run was not greeted with the standing rules: " + String(first.systemPromptOptions.sections.rules).slice(0, 200));
	writeFileSync(mach.rulesPath, ruleLines("second") + "\n" + NEW_RULE + "\n");
	utimesSync(mach.rulesPath, 1577923200, 1577923200);
	const again = promptEvent();
	await mach.call("before_agent_start", again, { cwd: mach.root });
	const section = String(again.systemPromptOptions.sections.rules || "");
	assert(section.includes(NEW_RULE), "the rules file moved and the section the next run is greeted with still carries the old text: " + section.slice(0, 260));
	assert(section.includes("file=" + mach.rulesPath), "the rebuilt section does not name the file it was read from: " + section.slice(0, 260));
	const messages = rulesMessages(await mach.call("agent_before_settle", {}, { cwd: mach.root }));
	assert.equal(messages.length, 0, "the rebuild was accompanied by a message to the run: " + JSON.stringify(messages).slice(0, 240));
});

test("the machine rules text is rebuilt the same way - a changed machine rule stands in the next request", async () => {
	const mach = runMachine();
	writeFileSync(join(mach.agentHome, "MACHINE_RULES.md"), "- **A machine rule that already stands.** Words a later run can verify. first\n");
	await mach.call("session_start", { reason: "startup" }, { cwd: mach.root });
	const first = await mach.last("before_provider_request", { payload: { system: "front\n<machine_rules>\n- **A machine rule that already stands.** Words a later run can verify. first\n</machine_rules>\nback", messages: [{ role: "user", content: "one" }] } }, { cwd: mach.root });
	assert(first !== undefined && rulesOf(first).includes("already stands"), "the first request was not met with the machine rules: " + rulesOf(first).slice(0, 200));
	writeFileSync(join(mach.agentHome, "MACHINE_RULES.md"), "- **A machine rule that already stands.** Words a later run can verify. second\n- " + MACHINE_TEXT + "\n");
	utimesSync(join(mach.agentHome, "MACHINE_RULES.md"), 1577923200, 1577923200);
	const second = await mach.last("before_provider_request", { payload: { system: "front\n<machine_rules>\n- **A machine rule that already stands.** Words a later run can verify. first\n</machine_rules>\nback", messages: [{ role: "user", content: "two" }] } }, { cwd: mach.root });
	const sent = rulesOf(second);
	assert(second !== undefined && sent.includes(MACHINE_TEXT), "the machine rules file moved and the next request still carries the old machine rules: " + sent.slice(0, 300));
	assert(sent.includes("back"), "the rebuild touched more than the rules block: " + sent.slice(0, 200));
});

test("a session that changed nothing is given no rules message at its settle boundary", async () => {
	const mach = runMachine();
	await mach.call("session_start", { reason: "startup" }, { cwd: mach.root });
	await mach.call("agent_start", {}, { cwd: mach.root });
	const entries = await mach.call("agent_before_settle", {}, { cwd: mach.root });
	const messages = rulesMessages(entries);
	assert.equal(messages.length, 0, "a session whose rules never moved was handed a rules message: " + JSON.stringify(messages).slice(0, 240));
});
