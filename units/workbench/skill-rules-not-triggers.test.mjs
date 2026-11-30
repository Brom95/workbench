// Rows 1.6 and 1.7 of rules-are-complied-with-and-reconciled-at-every-boundary, under the reader's words of
// 2026-11-30: "От тригеров отказываемся" and "Можешь внедрить правила, для уже существующих навыков, только
// правила должны быть короткими и лаконичными". The machine computes no situation for a skill and carries no body
// for one - the seven situations the trigger vocabulary named are met without any body being handed. What puts a
// skill in front of a run instead is a rule of the reader's own rules text naming it by name: the run is told
// which skill a rule names, the body is never carried, and the characters of that body are counted once, at the
// moment the run opens the file.
//
//   bun test units/workbench/skill-rules-not-triggers.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const NL = String.fromCharCode(10);
const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const BODY = "# Planted body" + NL + NL + "The body a run would be handed whole if the machine carried it.";
const TRIGGERS = ["change-open", "change-archived", "rules-file-moved", "session-compacted", "test-run-red", "edit-targeted", "run-ending"];

function skill(dir, name, triggers) {
	const where = join(dir, "skills", name);
	mkdirSync(where, { recursive: true });
	const front = ["---", "name: " + name, "description: A planted skill used by rows 1.6 and 1.7."].concat(triggers === null ? [] : ["triggers: " + triggers.join(", ")]).concat(["---"]).join(NL);
	writeFileSync(join(where, "SKILL.md"), front + NL + NL + BODY + NL);
	return join(where, "SKILL.md");
}

// A scratch root holding an active change, so the situation the vocabulary called change-open truly holds.
function changeRoot() {
	const root = mkdtempSync(join(tmpdir(), "no-trigger-root-"));
	const change = join(root, "openspec", "changes", "the-open-planted-change");
	mkdirSync(change, { recursive: true });
	writeFileSync(join(change, "tasks.md"), "# Tasks" + NL + NL + "## 1. A group" + NL + NL + "- [ ] 1.1 A row" + NL + "  Verify: a test names what fails" + NL);
	writeFileSync(join(change, "proposal.md"), "# Proposal" + NL + NL + "## Why" + NL + NL + "A planted reason." + NL);
	return root;
}

function host(options) {
	const o = options || {};
	const handlers = {};
	const logs = [];
	const dataHome = mkdtempSync(join(tmpdir(), "no-trigger-data-"));
	const agentHome = mkdtempSync(join(tmpdir(), "no-trigger-home-"));
	const cwd = o.cwd || mkdtempSync(join(tmpdir(), "no-trigger-cwd-"));
	if (o.rules !== undefined) writeFileSync(join(agentHome, "RULES.md"), o.rules);
	const tools = [];
	const pi = {
		registerTool: (tool) => { tools.push(tool); },
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const deps = makeDeps({
		cwd: () => cwd,
		log: (line) => logs.push(String(line)),
		dataHome: () => dataHome,
		agentHome: () => agentHome,
		watchHome: () => ({ close: () => undefined }),
	});
	activate(pi, deps);
	const fire = async (name, event, ctx) => {
		const handed = [];
		for (const h of handlers[name] || []) {
			const out = await h(event || {}, ctx || { cwd });
			if (out && Array.isArray(out.entries)) handed.push(...out.entries);
			if (out && out.message) handed.push(out.message);
		}
		return handed;
	};
	return { agentHome, cwd, fire, logs, tools };
}

async function runStart(f, sections) {
	return runStartIn(f, f.cwd, sections);
}

async function runStartIn(f, cwd, sections) {
	await f.fire("before_agent_start", { systemPromptOptions: { sections } }, { cwd });
	return String(sections.skills || "");
}

test("no body is carried for any of the seven situations the trigger vocabulary named (1.6)", async () => {
	const root = changeRoot();
	const f = host({ cwd: root });
	skill(f.agentHome, "planted-skill", TRIGGERS);
	await f.fire("session_start", { reason: "startup" }, { cwd: root });
	const sections = { skills: "- planted-skill: A planted skill used by rows 1.6 and 1.7." };
	const carried = await runStart(f, sections);
	assert(carried.indexOf("Planted body") === -1, "a body was carried for a situation the machine computed (" + TRIGGERS.join(", ") + "): " + carried.slice(0, 400));
	assert(/change-open/.test(carried) === false || carried.indexOf("Planted body") === -1, "the carried body names a computed trigger: " + carried.slice(0, 400));
});

test("the boundary a session reaches on its own carries no skill body (1.6)", async () => {
	const root = changeRoot();
	const f = host({ cwd: root });
	skill(f.agentHome, "planted-boundary-skill", ["run-ending", "change-archived"]);
	await f.fire("session_start", { reason: "startup" }, { cwd: root });
	await f.fire("tool_call", { toolName: "openspec_read", toolCallId: "call-1", input: { action: "changes" } }, { cwd: root });
	const handed = await f.fire("agent_before_settle", {}, { cwd: root });
	const kinds = handed.map((entry) => (entry && entry.customType) || "");
	assert(f.logs.some((line) => /openspec-settle: agent_before_settle reached/.test(line)), "the settle boundary was never reached, so this case proves nothing about it: " + f.logs.slice(-6).join(" | "));
	assert(kinds.indexOf("self-analysis-boundary") === -1, "the boundary carried a skill body whole into the session: " + JSON.stringify(kinds) + " | logs: " + f.logs.filter((line) => /carry|self-analysis/.test(line)).slice(-4).join(" | "));
});
test("no shipped skill declares a trigger any more (1.6)", () => {
	const names = ["answer-the-reader-before-going-on", "long-steps-go-to-the-background", "session-harness-analysis"];
	for (const name of names) {
		const text = readFileSync(join(SOURCE_ROOT, "skills", name, "SKILL.md"), "utf8");
		assert(/^\s*triggers\s*:/m.test(text) === false, "the shipped skill " + name + " still declares a triggers line in its frontmatter");
	}
});

test("a rule of the reader's rules text names the skill that stands for the situation (1.7)", async () => {
	const f = host({ rules: "# Rules" + NL + NL + "- answering the reader while work is in progress goes through the skill answer-plant" + NL });
	skill(f.agentHome, "answer-plant", null);
	const root = changeRoot();
	const sections = { skills: "- answer-plant: A planted skill used by rows 1.6 and 1.7." };
	const said = await runStartIn(f, root, sections);
	assert(/Named by a rule/.test(said), "the run was never told which skill a rule of its own rules text names: " + said.slice(0, 400));
	assert(/answer-plant/.test(said), "the rule-named line does not name the skill the rule names: " + said.slice(0, 400));
	assert(said.indexOf("Planted body") === -1, "a rule-named skill's body was carried into the run instead of named: " + said.slice(0, 400));
});

test("the body of a rule-named skill is counted once, at the moment the run opens it (1.7)", async () => {
	const f = host({ rules: "# Rules" + NL + NL + "- answering the reader while work is in progress goes through the skill answer-plant" + NL });
	const file = skill(f.agentHome, "answer-plant", null);
	const sections = { skills: "- answer-plant: A planted skill used by rows 1.6 and 1.7." };
	await runStart(f, sections);
	await f.fire("tool_result", { toolName: "read", toolCallId: "open-1", input: { path: file }, content: [{ type: "text", text: BODY }] }, { cwd: f.cwd });
	const counted = f.logs.filter((line) => /rule-named skill opened: answer-plant/.test(line));
	assert.equal(counted.length, 1, "the opening of the rule-named skill was counted " + counted.length + " times, not once: " + f.logs.slice(-4).join(" | "));
	assert(new RegExp("answer-plant \\(" + BODY.length + " characters\\)").test(counted[0]), "the count does not name the body characters of the skill opened: " + counted[0]);
	await f.fire("tool_result", { toolName: "read", toolCallId: "open-2", input: { path: file }, content: [{ type: "text", text: BODY }] }, { cwd: f.cwd });
	const twice = f.logs.filter((line) => /rule-named skill opened: answer-plant/.test(line));
	assert.equal(twice.length, 1, "a second opening of the same skill was counted again: " + twice.join(" | "));
});
