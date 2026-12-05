// The watch that stands over every skill file whose text has entered the session's context.
//
// Row 1.1 of the-changed-skill-is-pulled-from-the-context-and-read-again: an opening of a skill file arms an
// asynchronous watch on it and holds the reading's stamp, and a model request reads no skill file for the check.
// The design (decision 1) puts the detection on deps.watchFile - the watch the rules texts stand on - armed at the
// moment the skill's text enters the context, with the file reading done by the callback off the request path.
// The opening is seen on the same tool_result channel ruleSkillOpenCountingOf stands on: a file-open call whose
// path names a skills/<name>/SKILL.md file. An opening through a tool the machine does not name is not seen.
//
// Run: bun test --timeout 30000 units/workbench/loaded-skill-watches.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";
import { loadedSkillWatchesOf } from "./kernel.js";

const READER_RULES = "- **A reader rule that stands.** Words a later run can verify.";
const MACHINE_RULES = "- **A machine rule that stands.** Words a later run can verify.";
const SKILL_BODY = "---\nname: alpha\n---\n\n# alpha\n\nThe body of the alpha skill.\n";

function host() {
	const root = mkdtempSync(join(tmpdir(), "loaded-skill-watches-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "loaded-skill-watches-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "loaded-skill-watches-data-"));
	writeFileSync(join(agentHome, "RULES.md"), READER_RULES + "\n");
	writeFileSync(join(agentHome, "MACHINE_RULES.md"), MACHINE_RULES + "\n");
	mkdirSync(join(agentHome, "skills", "alpha"), { recursive: true });
	writeFileSync(join(agentHome, "skills", "alpha", "SKILL.md"), SKILL_BODY);
	const skillPath = join(agentHome, "skills", "alpha", "SKILL.md");
	const handlers = {};
	const logs = [];
	const watches = [];
	const closed = [];
	// Every stat and read that names a SKILL.md is counted: this row holds that a model request reads no skill
	// file for the check, and the count is how the test sees it.
	const skillReads = [];
	const noteSkillRead = (p) => { if (/SKILL\.md$/.test(String(p))) skillReads.push(String(p)); };
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		stat: (p) => { noteSkillRead(p); try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		readFile: (p) => { noteSkillRead(p); return readFileSync(String(p), "utf8"); },
		watchFile: (path, onChange) => { watches.push({ path: String(path), onChange }); return { close: () => { closed.push(String(path)); } }; },
	});
	const pi = {
		registerTool: () => undefined,
		on: (name, fn) => { (handlers[name] = handlers[name] || []).push(fn); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, deps);
	const fire = async (name, event) => {
		const out = [];
		for (const h of handlers[name] || []) out.push(await h(event || {}, { cwd: root }));
		return out;
	};
	const request = async () => {
		let answer = undefined;
		for (const h of handlers["before_provider_request"] || []) {
			const out = await h({ payload: { messages: [{ role: "system", content: [{ type: "text", text: "front" }] }, { role: "user", content: "do the work" }] } }, { cwd: root });
			if (out !== undefined) answer = out;
		}
		return answer;
	};
	return { deps, logs, root, agentHome, skillPath, skillReads, watches, closed, fire, request };
}

test("an opening of a skill file arms an asynchronous watch on it and holds the reading's stamp", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	const onSkill = m.watches.filter((w) => w.path === m.skillPath);
	assert.equal(onSkill.length, 1, "no watch stands on the opened skill file: " + JSON.stringify(m.watches.map((w) => w.path)));
	assert(m.skillReads.includes(m.skillPath), "the reading's stamp was never taken: no stat named the skill file");
});

test("a model request reads no skill file for the check", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	m.skillReads.length = 0;
	await m.request();
	assert.deepEqual(m.skillReads, [], "a model request read a skill file: " + JSON.stringify(m.skillReads));
});

test("an opening through a tool the machine does not name as file-open is not seen", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "bash", input: { command: "cat " + m.skillPath } });
	assert.deepEqual(m.watches.filter((w) => /SKILL\.md$/.test(w.path)).map((w) => w.path), [], "a watch stands on a path opened through a tool the machine does not name");
});

// Row 1.2: the watch callback marks the moved skill stale outside the request path, and an opening of the same
// file again re-arms the watch. Driven at the registry itself, on deps that record: the stale set and the stamps
// are held memory the request path consults, and the test reads them where they stand.
const SKILL = "/home/x/skills/alpha/SKILL.md";

function registryHost() {
	const files = new Map();
	const logs = [];
	const watches = [];
	const deps = {
		log: (line) => { logs.push(String(line)); },
		stat: (p) => files.get(String(p)) || null,
		watchFile: (path, onChange) => {
			const entry = { path: String(path), onChange, closed: false };
			watches.push(entry);
			return { close: () => { entry.closed = true; } };
		},
	};
	const registry = loadedSkillWatchesOf(deps);
	return { files, logs, watches, registry };
}

test("the watch callback marks the moved skill stale outside the request path", () => {
	const h = registryHost();
	h.files.set(SKILL, { size: 10, mtimeMs: 100 });
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	assert.equal(h.watches.length, 1);
	assert.equal(h.registry.stale.size, 0, "the skill stands stale before anything moved");
	// the file moves while the session runs; the watch callback fires off the request path
	h.files.set(SKILL, { size: 12, mtimeMs: 200 });
	h.watches[0].onChange(SKILL);
	assert(h.registry.stale.has(SKILL), "the moved skill was not marked stale");
	assert(h.logs.some((l) => l.indexOf("moved") !== -1 && l.indexOf(SKILL) !== -1), "the marking wrote no line: " + JSON.stringify(h.logs));
});

test("an opening of the same file again re-arms the watch and refreshes the stamp", () => {
	const h = registryHost();
	h.files.set(SKILL, { size: 10, mtimeMs: 100 });
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	h.files.set(SKILL, { size: 12, mtimeMs: 200 });
	h.watches[0].onChange(SKILL);
	assert(h.registry.stale.has(SKILL), "the move was not marked before the re-read");
	// the session reads the skill anew: the opening arms again, the stamp refreshes and the mark clears
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	assert.equal(h.watches.length, 1, "a second watch stood beside the first");
	assert(!h.registry.stale.has(SKILL), "the fresh reading left the skill marked stale");
	// the file stands as the fresh reading found it: a watch event on it marks nothing
	h.watches[0].onChange(SKILL);
	assert(!h.registry.stale.has(SKILL), "an unchanged file was marked stale after the re-arm");
	// and a move after the re-read is marked the same way
	h.files.set(SKILL, { size: 13, mtimeMs: 300 });
	h.watches[0].onChange(SKILL);
	assert(h.registry.stale.has(SKILL), "the moved-again skill was not marked after the re-read");
});

test("the move of a watched skill file is named in the machine's log", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	const watch = m.watches.find((w) => w.path === m.skillPath);
	assert(watch, "no watch stands on the skill file");
	writeFileSync(m.skillPath, SKILL_BODY + "moved\n");
	watch.onChange(m.skillPath);
	assert(m.logs.some((l) => l.indexOf("loaded skill watch") !== -1 && l.indexOf("moved") !== -1), "the log names no move: " + JSON.stringify(m.logs));
});

// Row 1.3: a watch is released when the skill's text leaves the context, and every watch is closed on session
// shutdown. The release scan reads the messages the next request is built from - in memory, no file - and a
// watch is released when no opening of the skill's file stands among them any more.

test("a watch is released when the skill's text leaves the context", () => {
	const h = registryHost();
	h.files.set(SKILL, { size: 10, mtimeMs: 100 });
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	assert.equal(h.watches.length, 1);
	const gone = h.registry.releaseGoneOf([{ role: "user", content: "do the work" }]);
	assert.deepEqual(gone, [SKILL], "the watch was not released when the text left");
	assert.equal(h.registry.watches.size, 0);
	assert.equal(h.watches[0].closed, true, "the handle was left open");
	assert(h.logs.some((l) => l.indexOf("released") !== -1 && l.indexOf(SKILL) !== -1), "the release wrote no line: " + JSON.stringify(h.logs));
});

test("a watch stands while its opening stands in the context", () => {
	const h = registryHost();
	h.files.set(SKILL, { size: 10, mtimeMs: 100 });
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	const messages = [{ role: "assistant", content: [{ type: "toolCall", id: "c1", name: "read", arguments: { path: SKILL } }] }];
	const gone = h.registry.releaseGoneOf(messages);
	assert.deepEqual(gone, [], "the watch was released while its opening stands in the context");
	assert.equal(h.registry.watches.size, 1);
	assert.equal(h.watches[0].closed, false);
});

test("every watch is closed on session shutdown", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	await m.fire("session_shutdown", { reason: "quit" });
	assert(m.closed.includes(m.skillPath), "the session shutdown left a watch standing: " + JSON.stringify(m.closed));
});

// Row 1.4: a skill-shaped block standing in the context arms the watch on the file it names, and the release
// scan keeps the watch while its block stands. pi's /skill:name expansion writes the block into the user
// message (agent-session.js _expandSkillCommand, read 2026-12-05); message_end sees it as it arrives.

test("a skill-shaped block standing in the context arms the watch on the file it names", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	const blockText = '<skill name="alpha" location="' + m.skillPath + '">\nReferences are relative to /tmp.\n\nThe body of the alpha skill.\n</skill>';
	await m.fire("message_end", { message: { role: "user", content: blockText } });
	assert.equal(m.watches.filter((w) => w.path === m.skillPath).length, 1, "the block standing in the context armed no watch: " + JSON.stringify(m.watches.map((w) => w.path)));
	// the same block arriving again arms no second watch
	await m.fire("message_end", { message: { role: "user", content: [{ type: "text", text: blockText }] } });
	assert.equal(m.watches.filter((w) => w.path === m.skillPath).length, 1, "a second watch stood beside the first");
});

test("the release scan keeps a watch while its skill block stands in the context", () => {
	const h = registryHost();
	h.files.set(SKILL, { size: 10, mtimeMs: 100 });
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	const messages = [{ role: "user", content: '<skill name="alpha" location="' + SKILL + '">\nbody\n</skill>' }];
	const gone = h.registry.releaseGoneOf(messages);
	assert.deepEqual(gone, [], "the watch was released while its block stands in the context");
	assert.equal(h.watches[0].closed, false);
});

test("the release happens when the conversation no longer holds the opening", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	await m.fire("context", { messages: [{ role: "user", content: "do the work" }] });
	assert(m.logs.some((l) => l.indexOf("loaded skill watch") !== -1 && l.indexOf("released") !== -1), "the release wrote no line: " + JSON.stringify(m.logs));
});
