#!/usr/bin/env bun
// Row 1.3 of rules-are-complied-with-and-reconciled-at-every-boundary: the reconciliation meets the run at the
// boundary the kernel already fires - a run settling after work, and a change it moved into the archive - and the
// run is asked to close it by naming the outcome it took for every rule that broke.
//
// The ground is planted here and nowhere else: a scratch agent home holding a planted rules text, and a planted
// conversation standing in for what pi hands the settle boundary (docs/extensions.md: event.context.contextMessages
// are the messages of the projected context). The live rules file of this machine is named nowhere in this file.
//
// Red first (2026-11-30, against pi-workbench commit 11ba591, where the settle boundary handed the next task, the
// analysis carry and the archive offer and nothing about the rules the run worked under):
//   bun test units/workbench/rule-reconciliation-at-boundary.test.mjs
// answered "SyntaxError: The requested module './kernel.js' does not provide an export named 'boundaryReconciliationOf'".
//
//   bun test units/workbench/rule-reconciliation-at-boundary.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";
import {
	RECONCILIATION_ENTRY_BOUND_CHARACTERS,
	RUN_OUTCOMES,
	boundaryReconciliationOf,
	runTraceEventsOf,
} from "./kernel.js";

const NL = String.fromCharCode(10);
const Q = String.fromCharCode(34);

// Four planted rules: two whose trace carries a breach in the planted run, one no trace of this machine can
// reach, and one whose trace the planted run never produced at all.
const RULES_TEXT = [
	"- **A step through the shell that repeats what a tool answers goes through the tool.** The shell is the last resort.",
	"- **An edit follows a read.** The file the run is about to change is read first.",
	"- Be recklessly ambitious.",
	"- Every answer the reader is given stands in a draft written down in scratch ground before it leaves.",
].join(NL) + NL;

// Words that stand in the planted rules and in no line of the reading. The answer is checked against them: it names
// a rule by its number and quotes the trace, never the wording of the rule.
const RULE_WORDS = ["last resort", "read first", "recklessly", "draft written down"];

const SHELL_DOOR = "const a = await tools.bash({ command: " + Q + "grep -n goal openspec/changes/a-store/tasks.md" + Q + " });" + NL + "return a;";
const EDIT_DOOR = "await tools.edit({ path: " + Q + "units/workbench/kernel.js" + Q + ", edits: [{ oldText: " + Q + "q" + Q + ", newText: " + Q + "w" + Q + " }] });";
const READ_THEN_EDIT_DOOR = "const r = await tools.read({ path: " + Q + "units/workbench/kernel.js" + Q + " });" + NL + "await tools.edit({ path: " + Q + "units/workbench/kernel.js" + Q + ", edits: [{ oldText: " + Q + "q" + Q + ", newText: " + Q + "w" + Q + " }] });" + NL + "return r.length;";

function scriptCall(id, code) {
	return { role: "assistant", content: [{ type: "toolCall", id: id, name: "codemode", arguments: { code: code } }] };
}

function scriptResult(id, text) {
	return { role: "toolResult", toolCallId: id, toolName: "codemode", content: [{ type: "text", text: text }] };
}

// A run that repeated a tool's work through the shell and edited a file it never read.
function brokenRun() {
	return [
		{ role: "user", content: [{ type: "text", text: "work the row" }] },
		scriptCall("c1", SHELL_DOOR),
		scriptResult("c1", "read ok"),
		scriptCall("c2", EDIT_DOOR),
		scriptResult("c2", "edited"),
	];
}

// A run that read before it edited and never stepped through the shell.
function cleanRun() {
	return [
		{ role: "user", content: [{ type: "text", text: "work the row" }] },
		scriptCall("c1", READ_THEN_EDIT_DOOR),
		scriptResult("c1", "edited"),
	];
}

function scratchHome(rulesText) {
	const home = mkdtempSync(join(tmpdir(), "rule-reconcile-home-"));
	writeFileSync(join(home, "RULES.md"), rulesText);
	return home;
}

function kernelDeps(rulesText) {
	const logs = [];
	const deps = makeDeps({
		cwd: () => mkdtempSync(join(tmpdir(), "rule-reconcile-cwd-")),
		agentHome: () => scratchHome(rulesText),
		dataHome: () => mkdtempSync(join(tmpdir(), "rule-reconcile-data-")),
		log: (line) => { logs.push(String(line)); },
	});
	return { deps: deps, logs: logs };
}

function reconcile(deps, messages, boundaries) {
	return boundaryReconciliationOf(deps, {
		boundaries: boundaries || ["run-ending"],
		messages: messages,
		startedAt: "2026-11-30T09:00:00.000Z",
	});
}

test("the run's own conversation is read as the trace it left", () => {
	const events = runTraceEventsOf(brokenRun());
	const kinds = events.map((event) => event.traceKind);
	const shell = events.filter((event) => event.traceKind === "shell-repeats-a-tool");
	const edits = events.filter((event) => event.traceKind === "edit-after-read");
	assert.equal(shell.length, 1, "the planted shell step was not read from the conversation: " + JSON.stringify(kinds));
	assert.equal(shell[0].breach, true, "a shell call repeating a tool's work was not a breach: " + JSON.stringify(shell[0]));
	assert(shell[0].detail.indexOf("grep -n goal") !== -1, "the breach quotes no command: " + shell[0].detail);
	assert.equal(edits.length, 1, "the planted edit was not read from the conversation: " + JSON.stringify(kinds));
	assert.equal(edits[0].breach, true, "an edit of a file no read door opened was answered clean: " + JSON.stringify(edits[0]));
});

test("the boundary hands the run the reading over its own rules, naming the broken rules and the three outcomes", () => {
	const ground = kernelDeps(RULES_TEXT);
	const hand = reconcile(ground.deps, brokenRun(), ["run-ending"]);
	assert(hand.entry !== null, "a run that broke two rules was handed no reconciliation: " + JSON.stringify(hand.reading.totals));
	const body = String(hand.entry.content);
	assert(body.indexOf("rule 1 broken") !== -1 && body.indexOf("rule 2 broken") !== -1, "the answer does not name the broken rules: " + body.slice(0, 600));
	RUN_OUTCOMES.forEach((outcome) => {
		assert(body.indexOf(outcome) !== -1, "the answer does not name the outcome " + JSON.stringify(outcome) + ": " + body.slice(0, 600));
	});
	assert(body.indexOf("grep -n goal") !== -1, "the answer quotes no trace it ran: " + body.slice(0, 600));
	assert(/outcome you took|outcome it took/.test(body), "the answer never asks which outcome the run took: " + body.slice(0, 700));
	assert(/none of the three/.test(body), "the answer does not say that writing about the rule is none of the outcomes: " + body.slice(0, 700));
	assert(hand.entry.type === "custom_message", "the hand is not a message the run reads: " + String(hand.entry.type));
	assert(String(hand.entry.customType) === "workbench-rules-reconciliation", "the hand carries no name of its own: " + String(hand.entry.customType));
});

test("the answer names a rule by its number and quotes its trace, never the wording of the rule", () => {
	const ground = kernelDeps(RULES_TEXT);
	const body = String(reconcile(ground.deps, brokenRun(), ["run-ending"]).entry.content);
	RULE_WORDS.forEach((word) => {
		assert(body.indexOf(word) === -1, "the answer restates the wording of a planted rule (" + JSON.stringify(word) + "): " + body.slice(0, 700));
	});
});

test("a rule the run's own trace says nothing about is answered not measured, never kept", () => {
	const ground = kernelDeps(RULES_TEXT);
	const hand = reconcile(ground.deps, brokenRun(), ["run-ending"]);
	const draft = hand.reading.answers.filter((answer) => answer.shapes.indexOf("drafts-written-down") !== -1)[0];
	assert(draft !== undefined, "the planted draft rule reached no shape: " + JSON.stringify(hand.reading.answers.map((a) => [a.number, a.verdict])));
	assert.equal(draft.verdict, "unmeasured", "a rule whose trace produced no event in this run was answered " + draft.verdict + " with " + draft.traces + " traces");
	assert.equal(draft.traces, 0, "the unmeasured answer counts " + draft.traces + " traces");
	assert.equal(hand.reading.totals.unmeasured, 1, "the totals do not count the rule nothing measured: " + JSON.stringify(hand.reading.totals));
	const body = String(hand.entry.content);
	assert(body.indexOf("rule 4 unmeasured") !== -1, "the answer does not name the rule the run says nothing about: " + body.slice(0, 700));
});

test("a run that broke nothing is handed no ask, and its reading is still written down", () => {
	const ground = kernelDeps(RULES_TEXT);
	const hand = reconcile(ground.deps, cleanRun(), ["run-ending"]);
	assert.equal(hand.reading.totals.broken, 0, "the clean run was answered with broken rules: " + JSON.stringify(hand.reading.answers.map((a) => [a.number, a.verdict, a.traces])));
	assert(hand.entry === null, "a run with nothing to close was asked to close something: " + String(hand.entry && hand.entry.content).slice(0, 400));
	assert(/untraceable|unmeasured/.test(hand.say), "the reading of a clean run was not stated for the journal: " + hand.say);
});

test("the entry is cut at its bound and says how many rules it left out", () => {
	const shellRule = RULES_TEXT.split(NL)[0];
	const many = [];
	for (let i = 0; i < 80; i += 1) many.push(shellRule);
	many.push(RULES_TEXT.split(NL)[2]);
	const ground = kernelDeps(many.join(NL) + NL);
	const hand = reconcile(ground.deps, brokenRun(), ["run-ending"]);
	assert(hand.entry !== null, "81 planted rules handed nothing");
	assert(hand.entry.content.length <= RECONCILIATION_ENTRY_BOUND_CHARACTERS, "the entry runs to " + hand.entry.content.length + " characters, past the bound " + RECONCILIATION_ENTRY_BOUND_CHARACTERS);
	assert(hand.omitted > 0, "a cut entry says nothing about what it left out: " + hand.say);
	assert(/left out/.test(String(hand.entry.content)), "the cut entry does not say it left rules out: " + String(hand.entry.content).slice(-400));
});

// The settle boundary as pi fires it: the handler proposes entries and the continuation decision.
const CAPABILITY = "planning-tools";
const CHANGED = "a-change-whose-rows-are-closed";

function plantChange(root, name) {
	const change = join(root, "openspec", "changes", name);
	mkdirSync(join(root, "openspec", "specs", CAPABILITY), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", CAPABILITY, "spec.md"), "# " + CAPABILITY + " Specification" + NL + NL + "## Purpose" + NL + NL + "What this capability is for." + NL);
	mkdirSync(join(change, "specs", CAPABILITY), { recursive: true });
	writeFileSync(join(change, "proposal.md"), "# Proposal" + NL + NL + "## Why" + NL + NL + "A reason that stands on its own." + NL + NL + "## What Changes" + NL + NL + "- One requirement is added to " + CAPABILITY + "." + NL + NL + "## Capabilities" + NL + NL + "### Modified Capabilities" + NL + NL + "- " + CAPABILITY + ": a requirement is added." + NL + NL + "## Impact" + NL + NL + "- The tools." + NL);
	writeFileSync(join(change, "tasks.md"), "# Tasks" + NL + NL + "- [x] 1. The one row, closed." + NL + "  Verify: it was measured, and the line says so." + NL);
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: name, rows: [] }));
	writeFileSync(join(change, "specs", CAPABILITY, "spec.md"), "## MODIFIED Requirements" + NL + NL + "### Requirement: A rule that stands" + NL + NL + "The rule, restated as a delta." + NL);
	return change;
}

function runMachine(rulesText) {
	const root = mkdtempSync(join(tmpdir(), "rule-reconcile-root-"));
	const logs = [];
	const handlers = {};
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
		cwd: () => root,
		agentHome: () => scratchHome(rulesText),
		dataHome: () => mkdtempSync(join(tmpdir(), "rule-reconcile-data-")),
		log: (line) => { logs.push(String(line)); },
		watchHome: () => ({ close: () => undefined }),
		runCli: (argv) => {
			if (argv[0] === "validate") return Promise.resolve({ code: 0, stdout: JSON.stringify({ summary: { totals: { items: 1, passed: 1, failed: 0 } }, items: [{ valid: true }] }), stderr: "", killed: false });
			if (argv[0] === "archive") {
				const where = join(root, "openspec", "changes", "archive", "2026-11-30-" + String(argv[1]));
				mkdirSync(join(root, "openspec", "changes", "archive"), { recursive: true });
				renameSync(join(root, "openspec", "changes", String(argv[1])), where);
				return Promise.resolve({ code: 0, stdout: JSON.stringify({ archived: argv[1], moved_to: where }), stderr: "", killed: false });
			}
			return Promise.resolve({ code: 0, stdout: "{}", stderr: "", killed: false });
		},
	});
	activate(pi, deps);
	const settle = async (messages) => {
		let last = undefined;
		for (const handler of handlers["agent_before_settle"] || []) {
			const out = await handler({ entries: [], context: { contextMessages: messages, canContinue: true } }, { cwd: root });
			if (out !== undefined) last = out;
		}
		return { handed: (last && last.entries) || [], asked: last };
	};
	const tool = (name) => {
		const found = tools.filter((t) => String(t.name) === name)[0];
		assert(found !== undefined, "the machine registered no " + name + ": " + tools.map((t) => String(t.name)).join(", "));
		return found;
	};
	const fire = async (name, event, ctx) => {
		for (const handler of handlers[name] || []) await handler(event || {}, ctx || {});
	};
	return { deps: deps, logs: logs, root: root, settle: settle, tool: tool, fire: fire };
}

function reconciliationOf(handed) {
	return handed.filter((entry) => String((entry && entry.customType) || "") === "workbench-rules-reconciliation")[0];
}

function kindsOf(handed) {
	return JSON.stringify(handed.map((entry) => entry && entry.customType));
}

test("the settle boundary hands the reading once per session and asks for the turn to answer it", async () => {
	const run = runMachine(RULES_TEXT);
	await run.fire("session_start", { reason: "startup" }, { cwd: run.root });
	await run.fire("tool_call", { toolName: "openspec_read", toolCallId: "t1", input: { action: "changes" } }, { cwd: run.root });
	const first = await run.settle(brokenRun());
	assert(reconciliationOf(first.handed) !== undefined, "the settle boundary handed no rules reconciliation: " + kindsOf(first.handed));
	assert(first.asked && first.asked.continue === true, "the boundary asked for nothing, so the run never gets the turn to answer it: " + String(first.asked && first.asked.continue));
	const second = await run.settle(brokenRun());
	assert(reconciliationOf(second.handed) === undefined, "the boundary asks the same session to close its rules twice: " + kindsOf(second.handed));
	const lines = run.logs.filter((line) => /rules reconciliation/.test(line));
	assert(lines.length > 0, "the hand is not nameable in the journal afterwards: " + run.logs.slice(0, 8).join(" | "));
	assert(lines.some((line) => /broken 2/.test(line)), "the journal line carries no counts: " + lines.join(" | "));
	assert(lines[0].indexOf("handed to the run") !== -1, "the first settle line does not say the hand it made: " + lines.join(" | "));
	assert(lines[lines.length - 1].indexOf("asked once already") !== -1, "the second settle line claims a hand this session already spent: " + lines.join(" | "));
});

// The scratch run that showed this (2026-11-30: one pi process started in /tmp by this session, pid 3663679 of
// the journal): it called the measure tool, its agent_before_settle handler spoke, and no reading of the run
// own rules was ever stated, because the boundary this machine marks for a run is earned by working a planning
// document. The reading is what should stand everywhere; the ask belongs at a marked boundary - measured on
// this machine last 14 session records, where 11 of them break at least one rule.
test("a run that met no marked boundary is still read, and is asked for nothing", async () => {
	const run = runMachine(RULES_TEXT);
	await run.fire("session_start", { reason: "startup" }, { cwd: run.root });
	await run.fire("tool_call", { toolName: "bash", toolCallId: "t3", input: { command: "ls" } }, { cwd: run.root });
	const settled = await run.settle(brokenRun());
	assert(reconciliationOf(settled.handed) === undefined, "a run that worked no planning document was asked to close its rules: " + kindsOf(settled.handed));
	const lines = run.logs.filter((line) => /rules reconciliation/.test(line));
	assert(lines.length > 0, "the reading of a run that met no marked boundary was never stated: " + run.logs.slice(0, 8).join(" | "));
	assert(/no boundary/.test(lines.join(NL)), "the line names no boundary it stood at: " + lines.join(" | "));
	assert(lines[lines.length - 1].indexOf("not handed") !== -1, "a run that met no marked boundary was not told the reading was kept from it: " + lines.join(" | "));
});
test("the archive boundary is met too, and the entry names the boundary it stands at", async () => {
	const run = runMachine(RULES_TEXT);
	plantChange(run.root, CHANGED);
	await run.fire("session_start", { reason: "startup" }, { cwd: run.root });
	await run.fire("tool_call", { toolName: "openspec_read", toolCallId: "t2", input: { action: "changes" } }, { cwd: run.root });
	const archived = await run.tool("openspec_change").execute("call-1", { action: "archive", change: CHANGED, confirm: CHANGED });
	assert(JSON.stringify(archived).indexOf("refus") === -1, "the planted archive never happened: " + JSON.stringify(archived).slice(0, 300));
	const settled = await run.settle(brokenRun());
	const entry = reconciliationOf(settled.handed);
	assert(entry !== undefined, "a session that archived a change was handed no reconciliation at that boundary: " + kindsOf(settled.handed));
	assert(/archive/.test(String(entry.content)), "the entry does not name the boundary it stands at: " + String(entry.content).slice(0, 400));
});

// Row 1.4: the entry carries the standing window counts - the numbers a repair is meant to move - quoted from the
// reading that counted them, with the window it counted and the script that ran it. The counts stand in a dated
// answer the measure writes under the machine's state home; the boundary reads that answer rather than walking every
// record of every session a second time at the moment a run settles.
const CACHE_PARTS = ["pi-workbench", "rules-compliance-reading", "last-answer.json"];

function cacheGround(rulesText, cache) {
	const home = mkdtempSync(join(tmpdir(), "rule-reconcile-home-"));
	writeFileSync(join(home, "RULES.md"), rulesText);
	const data = mkdtempSync(join(tmpdir(), "rule-reconcile-data-"));
	if (cache !== null) {
		mkdirSync(join(data, CACHE_PARTS[0], CACHE_PARTS[1]), { recursive: true });
		writeFileSync(join(data, CACHE_PARTS[0], CACHE_PARTS[1], CACHE_PARTS[2]), JSON.stringify(cache));
	}
	const logs = [];
	const deps = makeDeps({
		cwd: () => mkdtempSync(join(tmpdir(), "rule-reconcile-cwd-")),
		agentHome: () => home,
		dataHome: () => data,
		log: (line) => { logs.push(String(line)); },
	});
	return { deps: deps, logs: logs, data: data };
}

const STANDING_ANSWER = {
	takenAt: "2026-11-30T10:14:00.000Z",
	rulesChars: RULES_TEXT.replace(/\s+$/, "").length,
	ruleCount: 4,
	window: { since: "2026-11-18", until: "" },
	sessions: 60,
	events: 29424,
	answers: [
		{ number: 1, verdict: "broken", traces: 470, breaches: 293 },
		{ number: 2, verdict: "broken", traces: 2854, breaches: 456 },
		{ number: 3, verdict: "untraceable", traces: 0, breaches: 0 },
		{ number: 4, verdict: "unmeasured", traces: 0, breaches: 0 },
	],
};

test("the entry carries the standing window counts the repair is meant to move, named by the reading that counted them", () => {
	const ground = cacheGround(RULES_TEXT, STANDING_ANSWER);
	const body = String(reconcile(ground.deps, brokenRun(), ["run-ending"]).entry.content);
	assert(/293/.test(body) && /456/.test(body), "the entry carries no window counts: " + body.slice(0, 900));
	assert(/since 2026-11-18/.test(body), "the window the counts stand over is not named: " + body.slice(0, 900));
	assert(/rules-compliance-reading/.test(body), "the reading that counted them is not named: " + body.slice(0, 900));
	assert(/meant to move/.test(body), "the entry never says these are the numbers a repair moves: " + body.slice(0, 900));
});

test("a machine with no standing reading says so and names the ask that produces one", () => {
	const ground = cacheGround(RULES_TEXT, null);
	const body = String(reconcile(ground.deps, brokenRun(), ["run-ending"]).entry.content);
	assert(/no standing reading/.test(body), "the entry invented or hid the missing window counts: " + body.slice(0, 900));
	assert(/run_measure/.test(body), "the entry does not name the ask that produces the counts: " + body.slice(0, 900));
});

test("counts taken over a different rules text are not blamed on these rules", () => {
	const stale = JSON.parse(JSON.stringify(STANDING_ANSWER));
	stale.rulesChars = 12429;
	stale.ruleCount = 17;
	const ground = cacheGround(RULES_TEXT, stale);
	const body = String(reconcile(ground.deps, brokenRun(), ["run-ending"]).entry.content);
	assert(/17 rules/.test(body) && /another rules text/.test(body), "the entry attributes counts of another rules text to these rules: " + body.slice(0, 900));
});
