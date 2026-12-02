// Rows 1.1 and 1.3 of a-readers-message-becomes-work-or-a-rule, and row 3 of
// the-analysis-run-and-the-readers-words-are-kernel-work.
// A message the reader sends while a run is working has to land somewhere a later run can read: a row in an open
// change, a rule in a rules file, or a new change proposal. This suite guards the middle of those three - the
// writing tool appending a rule to the file the call names, creating it when the project holds none, and -
// since the reader's word of 2026-11-27 that a comment about how the agent should behave is a rule and
// belongs in the list - the capture reaching the machine's own rules file and reaching the request the run
// is about to send.
// Red first (2026-11-26, before the code): the writing tool answered
//   «openspec_write: action is "artifact" or "row", not "rule"»
// and wrote no file, and a call that left out `change` was refused outright: "Invalid input for openspec_write:
// path [\"change\"]: Expected string, got undefined".
//   bun test units/workbench/reader-rule-write.test.mjs

// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write goes through agent_rules;
// every case here reaches the same guards through that tool (openspec_write refuses the shape now).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState, liveRulesPathOf, default as activate } from "./index.ts";
import { payloadWithRules } from "./kernel.js";

const RULE = "A message the reader sends during work becomes a row in an open change, a rule in a rules file, or a new change proposal, and the run says which one.";
const MACHINE_RULE = "A rule answers HOW the agent works; a piece of work answers WHAT is to be done, and the agent makes that call himself.";

function scratch() {
	return mkdtempSync(join(tmpdir(), "reader-rule-"));
}

function writeTool(root) {
	const tool = buildTools(makeDeps({ cwd: () => root }), makeWorkState()).find((t) => t.name === "agent_rules");
	return tool;
}

function body(res) { return (res.content || []).map((c) => String(c.text || "")).join("\n"); }

test("action rule creates the rules file a project does not have and writes the sentence into it", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-1", { action: "write", file: "AGENTS.md", rule: RULE });
	const text = body(res);
	const path = join(root, "AGENTS.md");
	assert(existsSync(path), "the call named AGENTS.md and the project has no rules file to append to: " + text);
	const written = readFileSync(path, "utf8");
	assert(written.includes(RULE), "the sentence the reader wrote is not in the file the call named: " + written);
	assert.equal((res.details || {}).wrote, true, "the answer says a rule was written: " + JSON.stringify(res.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule the file already carries is refused and the file keeps one copy", async () => {
	const root = scratch();
	const tool = writeTool(root);
	await tool.execute("rr-2a", { action: "write", file: "AGENTS.md", rule: RULE });
	const again = await tool.execute("rr-2b", { action: "write", file: "AGENTS.md", rule: "  - " + RULE + "  " });
	const text = body(again);
	assert(/already/.test(text), "the second call repeats a rule the file carries and was accepted: " + text);
	const written = readFileSync(join(root, "AGENTS.md"), "utf8");
	const copies = written.split("\n").filter((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\s+/g, " ").trim() === RULE).length;
	assert.equal(copies, 1, "the rule was written twice into " + join(root, "AGENTS.md") + ": " + JSON.stringify(written));
	assert.equal((again.details || {}).wrote, false, "the refusal says nothing was written: " + JSON.stringify(again.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule call that names no file says which argument it wants and writes nothing", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-3", { action: "write", rule: RULE });
	const text = body(res);
	assert(/file/.test(text), "the refusal does not name the argument it needs: " + text);
	assert(!existsSync(join(root, "AGENTS.md")), "a refused rule call wrote a file anyway: " + text);
	assert.equal((res.details || {}).wrote, false, "the answer says nothing was written: " + JSON.stringify(res.details));
	rmSync(root, { recursive: true, force: true });
});

test("a rule lands in the rules file the call names under the root the call resolves", async () => {
	const root = scratch();
	const res = await writeTool(root).execute("rr-4", { action: "write", file: "notes/RULES.md", rule: RULE });
	const path = join(root, "notes", "RULES.md");
	assert(existsSync(path), "the call named notes/RULES.md under the resolved root and nothing stands there: " + body(res));
	assert(readFileSync(path, "utf8").includes(RULE), "the file holds no rule: " + path);
	rmSync(root, { recursive: true, force: true });
});

// Row 3 of the-analysis-run-and-the-readers-words-are-kernel-work: the machine's rules live in one file at the
// agent home, outside every project root, and a rule written there during a run has to reach that run. The
// watch is handed a handle that never fires, so what is measured is the write itself and not a file watcher
// happening to notice in time.
function runMachine() {
	const root = mkdtempSync(join(tmpdir(), "reader-rule-run-"));
	const agentHome = mkdtempSync(join(tmpdir(), "reader-rule-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "reader-rule-data-"));
	const handlers = {};
	const tools = [];
	const logs = [];
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		watchFile: () => ({ close: () => undefined }),
	});
	const rulesPath = join(agentHome, "RULES.md");
	writeFileSync(rulesPath, "- **A rule that already stands.** It says something a run can act on and a check can see.\n");
	activate({ registerTool: (tool) => { tools.push(tool); }, on: (name, fn) => { (handlers[name] = handlers[name] || []).push(fn); } }, deps);
	return {
		deps: deps,
		logs: logs,
		root: root,
		rulesPath: rulesPath,
		tool: (name) => { const found = tools.filter((t) => String(t.name) === name)[0]; assert(found !== undefined, "the machine registered no " + name + ": " + tools.map((t) => String(t.name)).join(", ")); return found; },
		fire: async (name, event, ctx) => { const handed = []; for (const h of handlers[name] || []) { const out = await h(event || {}, ctx || {}); if (out && out.entries) handed.push(...out.entries); } return handed; },
		ask: async (name, event, ctx) => { let last = undefined; for (const h of handlers[name] || []) { const out = await h(event || {}, ctx || {}); if (out !== undefined) last = out; } return last; },
	};
}

test("a rule written during a run reaches the machine's own rules file and the request about to leave", async () => {
	const mach = runMachine();
	await mach.fire("session_start", { reason: "startup" }, { cwd: mach.root });
	const answer = await mach.tool("agent_rules").execute("rr-5", { action: "write", file: mach.rulesPath, rule: MACHINE_RULE, scope: "every project" });
	const said = body(answer);
	assert(existsSync(mach.rulesPath) && readFileSync(mach.rulesPath, "utf8").includes(MACHINE_RULE), "the call named the machine's own rules file and the rule is not in it: " + said);
	assert(liveRulesPathOf(mach.deps) === mach.rulesPath, "the file the call wrote is not the one the extension reads: " + liveRulesPathOf(mach.deps));
	const payload = { system: "front\n<machine_rules>\n- **A rule that already stands.** It says something a run can act on and a check can see.\n</machine_rules>\nback" };
	// Row 2.2 of a-rules-rewrite-hands-back-a-wrapper-not-a-request: what the handler returns IS the request pi
	// sends (dist/core/extensions/runner.js, emitBeforeProviderRequest), so this reads the returned value itself.
	const returned = await mach.ask("before_provider_request", { payload: payload }, { cwd: mach.root });
	assert(returned !== undefined, "the rewrite answered with nothing, so the request about to leave still carries the rules as they were before the write");
	const sent = String((returned && returned.system) || "");
	assert(sent.includes(MACHINE_RULE), "the request this run is about to send still carries the rules as they were before the write: " + sent.slice(0, 400));
	assert(sent.includes("A rule that already stands"), "the rewrite replaced more than the machine rules part: " + sent.slice(0, 400));
	assert(mach.logs.some((line) => /rewritten/.test(line)), "the journal says nothing about a request being rewritten: " + mach.logs.slice(0, 8).join(" | "));
	rmSync(mach.root, { recursive: true, force: true });
	rmSync(mach.rulesPath, { recursive: true, force: true });
});

// Row 1.1 of a-changed-rules-file-rebuilds-context-and-prompt, on the reader's word of 2026-12-01:
// «изменение файла правил ... не должно уведомлять агента, но должно пересобрать контекст и системный
// промпт». The rule still reaches the request about to leave - the case above guards that - and nothing about
// the move is written into the session.
test("a rule the run wrote is not announced to the run at its settle boundary", async () => {
	const mach = runMachine();
	await mach.fire("session_start", { reason: "startup" }, { cwd: mach.root });
	await mach.tool("agent_rules").execute("rr-6", { action: "write", file: mach.rulesPath, rule: MACHINE_RULE, scope: "every project" });
	const handed = await mach.fire("agent_before_settle", { entries: [], context: { contextMessages: [] } }, { cwd: mach.root });
	const notice = handed.filter((entry) => /rules/i.test(String((entry && entry.content) || "")))[0];
	assert(notice === undefined, "the rule this run wrote was announced to the run at its settle boundary: " + JSON.stringify(handed.map((e) => e && e.customType)).slice(0, 300));
	rmSync(mach.root, { recursive: true, force: true });
	rmSync(mach.rulesPath, { recursive: true, force: true });
});

// Row 2.3 of a-changed-rules-file-rebuilds-context-and-prompt: the tool that writes the rule says what it
// wrote and where, and promises nothing about telling the run - the moved text reaches the run through its
// standing text and its requests, not through an announcement.
test("the answer of a machine rules write names the file and the rule and promises the run no tell", async () => {
	const mach = runMachine();
	await mach.fire("session_start", { reason: "startup" }, { cwd: mach.root });
	const answer = await mach.tool("agent_rules").execute("rr-8", { action: "write", file: mach.rulesPath, rule: MACHINE_RULE, scope: "every project" });
	const said = body(answer);
	assert(said.includes(mach.rulesPath), "the answer does not name the rules file it wrote: " + said.slice(0, 240));
	assert(said.includes(MACHINE_RULE.slice(0, 40)), "the answer does not carry the sentence it wrote: " + said.slice(0, 240));
	assert(!/is told|will be told|the rule moved/.test(said), "the answer promises the run a tell about the moved rule: " + said.slice(0, 420));
	rmSync(mach.root, { recursive: true, force: true });
	rmSync(mach.rulesPath, { recursive: true, force: true });
});

test("a rule call aimed at a ~ path refuses and names the machine's own rules file instead of writing a ~ directory", async () => {
	const mach = runMachine();
	const answer = await mach.tool("agent_rules").execute("rr-7", { action: "write", file: "~/.pi/agent/RULES.md", rule: MACHINE_RULE });
	const said = body(answer);
	assert(!existsSync(join(mach.root, "~")), "a ~ path was written as a directory named ~ under the working directory: " + said);
	assert((answer.details || {}).wrote === false, "a rule call whose path the tool cannot resolve wrote anyway: " + said);
	assert(said.includes(mach.rulesPath), "the refusal does not name the file the machine's own rules stand in: " + said.slice(0, 400));
	rmSync(mach.root, { recursive: true, force: true });
});

// The reader's word of 2026-11-27: "Rules that fall under RULES.md must be universal for any project." The tool
// does not judge a sentence - the call says which scope it writes for, and the machine's own rules file is
// written only by a call that says so.
test("a rule aimed at the machine's rules file without the statement that it holds in every project is refused", async () => {
	const mach = runMachine();
	const before = readFileSync(mach.rulesPath, "utf8");
	const answer = await mach.tool("agent_rules").execute("rr-8", { action: "write", file: mach.rulesPath, rule: "Every row of this repository's checklist carries the owner's name." });
	const said = body(answer);
	assert(readFileSync(mach.rulesPath, "utf8") === before, "the machine's rules text gained a rule no call said was universal: " + said.slice(0, 300));
	assert((answer.details || {}).wrote === false, "a rule call the tool should have refused wrote anyway: " + said.slice(0, 300));
	assert(/every project/i.test(said), "the refusal does not say what the call owes - that the rule holds in every project: " + said.slice(0, 400));
	rmSync(mach.root, { recursive: true, force: true });
});

// Measured live on this machine on 2026-11-27: three runs ended with the provider answering
// "400: messages must be a non-empty list", each one right after the journal line saying the request was
// rewritten with the live rules text. The rewrite built a copy of the payload it was handed, and a copy
// carries only the fields the original exposes as its own enumerable ones. The rewrite owns one field of
// that payload - the standing rules part of its system text - and it has to put it there and hand back
// the same payload it was given.
test("the rewrite puts the rules into the payload it was given and hands that payload back", () => {
	const OLD_RULE = "- **A rule that already stands.** It says something a run can act on and a check can see.";
	const body = { model: "a-model" };
	Object.defineProperty(body, "messages", {
		enumerable: false,
		value: [
			{ role: "system", content: "front\n<machine_rules>\n" + OLD_RULE + "\n</machine_rules>\nback" },
			{ role: "user", content: "the work" },
		],
	});
	const out = payloadWithRules(body, "- **A new standing rule.** A run acts on it and a check sees it.");
	assert(out.patched, "the rewrite said it patched nothing: " + JSON.stringify(out).slice(0, 300));
	assert(out.payload === body, "the rewrite replaced the payload with a copy of it, and a copy carries only the fields the original exposes as its own: " + JSON.stringify(Object.keys(out.payload)));
	const held = body.messages;
	assert(Array.isArray(held) && held.length === 2, "the payload no longer carries the messages it was given: " + JSON.stringify(held).slice(0, 300));
	assert(String(held[0].content).includes("A new standing rule"), "the fresh rules did not reach the system part of the payload: " + String(held[0].content).slice(0, 200));
	assert(String(held[0].content).includes("front") && String(held[0].content).includes("back"), "the rewrite replaced more than the standing rules part: " + String(held[0].content).slice(0, 200));
});
