// The pull: when a watched skill file moves while the session runs, every stale standing of the skill's text is
// replaced by the duty to read it again in the context the next request is built from, and the session record is
// left untouched. Row 2.1 of the-changed-skill-is-pulled-from-the-context-and-read-again.
//
// The two doors the stale text stands at: the skill-shaped block body (pi's /skill:name expansion writes it into
// the user message) and the result of the file-open call that brought the body in. The pull runs at the context
// hook - the point every request is built from - on the messages in memory, and returns a changed list; the
// messages it was handed are never edited in place, which is how the record stays untouched.
//
// Run: bun test --timeout 30000 units/workbench/pull-marks-stale-skill-text.test.mjs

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
const STALE_MARK = "[[workbench:stale-skill]]";
const SKILL = "/home/x/skills/alpha/SKILL.md";

function textOf(message) {
	const content = message && message.content;
	if (typeof content === "string") return content;
	if (Array.isArray(content)) return content.map((block) => String((block && block.text) || "")).join("\n");
	return "";
}

// The registry itself, on deps that record: arm a watch, move the file, fire the watch callback, and the skill
// stands stale in held memory - the state the pull reads.
function staleRegistry() {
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
	files.set(SKILL, { size: 10, mtimeMs: 100 });
	registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	files.set(SKILL, { size: 12, mtimeMs: 200 });
	watches[0].onChange(SKILL);
	assert(registry.stale.has(SKILL), "the skill does not stand stale after the move");
	return { files, logs, watches, registry };
}

test("a stale skill block body is replaced by the marker line and the record is untouched", () => {
	const h = staleRegistry();
	const block = '<skill name="alpha" location="' + SKILL + '">\nReferences are relative to /home/x.\n\nThe old body.\n</skill>';
	const messages = [{ role: "user", content: block }];
	const pull = h.registry.pullFrom(messages);
	assert(pull, "the pull changed nothing");
	const text = textOf(pull.messages[0]);
	assert(text.indexOf("The old body.") === -1, "the stale body still stands: " + text);
	assert(text.indexOf(STALE_MARK) !== -1, "the replacement carries no marker: " + text);
	assert(messages[0].content.indexOf("The old body.") !== -1, "the messages handed in were edited in place");
});

test("a stale file opening's result is replaced by the marker line", () => {
	const h = staleRegistry();
	const messages = [
		{ role: "assistant", content: [{ type: "toolCall", id: "c1", name: "read", arguments: { path: SKILL } }] },
		{ role: "toolResult", toolCallId: "c1", toolName: "read", content: [{ type: "text", text: "The old body." }], isError: false },
	];
	const pull = h.registry.pullFrom(messages);
	assert(pull, "the pull changed nothing");
	assert(textOf(pull.messages[1]).indexOf("The old body.") === -1, "the stale result still stands: " + textOf(pull.messages[1]));
	assert(textOf(pull.messages[1]).indexOf(STALE_MARK) !== -1, "the replacement carries no marker: " + textOf(pull.messages[1]));
	assert(messages[1].content[0].text.indexOf("The old body.") !== -1, "the messages handed in were edited in place");
});

test("a skill whose text never moved is not pulled", () => {
	const h = staleRegistry();
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	assert(!h.registry.stale.has(SKILL), "the re-read left the skill marked stale");
	const messages = [{ role: "assistant", content: [{ type: "toolCall", id: "c1", name: "read", arguments: { path: SKILL } }] }];
	assert.equal(h.registry.pullFrom(messages), null, "the pull ran over a skill that never moved");
});

// The wiring: the pull runs at the context hook - the point every request is built from - and its changed list
// is the list the request carries. The session record stands outside this hook and is not touched by it.
function host() {
	const root = mkdtempSync(join(tmpdir(), "pull-stale-root-"));
	const agentHome = mkdtempSync(join(tmpdir(), "pull-stale-home-"));
	const dataHome = mkdtempSync(join(tmpdir(), "pull-stale-data-"));
	mkdirSync(join(agentHome, "skills", "alpha"), { recursive: true });
	writeFileSync(join(agentHome, "RULES.md"), READER_RULES + "\n");
	writeFileSync(join(agentHome, "MACHINE_RULES.md"), MACHINE_RULES + "\n");
	const skillPath = join(agentHome, "skills", "alpha", "SKILL.md");
	writeFileSync(skillPath, SKILL_BODY);
	const handlers = {};
	const logs = [];
	const watches = [];
	const deps = makeDeps({
		cwd: () => root,
		agentHome: () => agentHome,
		dataHome: () => dataHome,
		stateFile: join(dataHome, "state.json"),
		log: (line) => { logs.push(String(line)); },
		stat: (p) => { try { const s = statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch { return null; } },
		readFile: (p) => readFileSync(String(p), "utf8"),
		watchFile: (path, onChange) => { watches.push({ path: String(path), onChange }); return { close: () => undefined }; },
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
		for (const handler of handlers[name] || []) out.push(await handler(event || {}, { cwd: root }));
		return out;
	};
	return { logs, skillPath, watches, fire };
}

test("the context hook hands the next request the pulled list", async () => {
	const m = host();
	await m.fire("session_start", { reason: "startup" });
	await m.fire("tool_result", { toolName: "read", input: { path: m.skillPath } });
	const watch = m.watches.find((w) => w.path === m.skillPath);
	assert(watch, "no watch stands on the skill file");
	writeFileSync(m.skillPath, SKILL_BODY + "moved\n");
	watch.onChange(m.skillPath);
	const messages = [
		{ role: "assistant", content: [{ type: "toolCall", id: "c1", name: "read", arguments: { path: m.skillPath } }] },
		{ role: "toolResult", toolCallId: "c1", toolName: "read", content: [{ type: "text", text: SKILL_BODY }], isError: false },
	];
	const out = await m.fire("context", { messages });
	const pulled = out.find((answer) => answer && Array.isArray(answer.messages));
	assert(pulled, "the context hook returned no changed list");
	assert(textOf(pulled.messages[1]).indexOf("The body of the alpha skill.") === -1, "the stale body still stands in the request: " + textOf(pulled.messages[1]));
	assert(textOf(pulled.messages[1]).indexOf(STALE_MARK) !== -1, "the request carries no marker: " + textOf(pulled.messages[1]));
	assert(messages[1].content[0].text.indexOf("The body of the alpha skill.") !== -1, "the messages handed in were edited in place");
});

// Row 2.2: the marker is a pointer, not a general reminder - it names the skill, names its file, and states the
// responsibility to read it again. The journal counts the pull the way the rules check counts its rewrite: a line
// beside the other counts, naming the skill and the file and the number of stale standings replaced.
function openPair(path) {
	return [
		{ role: "assistant", content: [{ type: "toolCall", id: "c1", name: "read", arguments: { path } }] },
		{ role: "toolResult", toolCallId: "c1", toolName: "read", content: [{ type: "text", text: "The old body." }], isError: false },
	];
}

test("the marker names the skill, its file, and the duty to read it again", () => {
	const h = staleRegistry();
	const messages = openPair(SKILL);
	const pull = h.registry.pullFrom(messages);
	assert(pull, "the pull changed nothing");
	const text = textOf(pull.messages[1]);
	assert(text.indexOf("alpha") !== -1, "the marker does not name the skill: " + text);
	assert(text.indexOf(SKILL) !== -1, "the marker does not name the file: " + text);
	assert(text.indexOf("again") !== -1, "the marker carries no duty to read again: " + text);
});

test("the journal counts the pull beside the write", () => {
	const h = staleRegistry();
	const messages = openPair(SKILL);
	h.registry.pullFrom(messages);
	const line = h.logs.find((entry) => entry.indexOf("skill pull") !== -1);
	assert(line, "the journal carries no count of the pull");
	assert(line.indexOf("alpha") !== -1 && line.indexOf(SKILL) !== -1, "the count names neither the skill nor its file: " + line);
});

// Row 2.3: the cycle runs a second time. A skill that moves again after a re-read is marked the same way - the
// fresh reading is what the second pull replaces - and the watch stays armed while the text stands: the re-read
// neither doubles the watch nor closes it, and the second move marks the skill stale off the fresh stamp.
test("a skill that moves again after a re-read is marked the same way", () => {
	const h = staleRegistry();
	const first = h.registry.pullFrom(openPair(SKILL));
	assert(first, "the pull changed nothing after the first move");
	assert(textOf(first.messages[1]).indexOf(STALE_MARK) !== -1, "the first move is not marked: " + textOf(first.messages[1]));

	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	assert(!h.registry.stale.has(SKILL), "the re-read left the skill marked stale");

	h.files.set(SKILL, { size: 14, mtimeMs: 300 });
	h.watches[0].onChange(SKILL);
	assert(h.registry.stale.has(SKILL), "the second move did not mark the skill stale");
	const second = h.registry.pullFrom([
		{ role: "assistant", content: [{ type: "toolCall", id: "c2", name: "read", arguments: { path: SKILL } }] },
		{ role: "toolResult", toolCallId: "c2", toolName: "read", content: [{ type: "text", text: "The fresh body." }], isError: false },
	]);
	assert(second, "the pull changed nothing after the second move");
	const text = textOf(second.messages[1]);
	assert(text.indexOf("The fresh body.") === -1, "the fresh body still stands after the second move: " + text);
	assert(text.indexOf(STALE_MARK) !== -1, "the second move is not marked the same way: " + text);
});

test("the watch stays armed while the text stands", () => {
	const h = staleRegistry();
	assert(!h.watches[0].closed, "the watch closed while it stood");
	h.registry.onToolResult({ toolName: "read", input: { path: SKILL } });
	h.files.set(SKILL, { size: 14, mtimeMs: 300 });
	h.watches[0].onChange(SKILL);
	assert.equal(h.watches.length, 1, "the re-read doubled the watch");
	assert(!h.watches[0].closed, "the watch closed while its text still stands");
	assert(h.registry.stale.has(SKILL), "the second move did not mark the skill stale");
});
