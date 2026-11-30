#!/usr/bin/env bun
// Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary: a standing reading answers each rule
// the machine's rules text carries as kept, broken, or untraceable over a named window.
//
// The ground is planted here and nowhere else: a scratch session store and a scratch rules text. The live
// rules file of this machine is never written by this test and never read by it - the reading is asked for a
// planted text by name, and an answer saying three rules back is what proves it read the planted one.
//
// Red first (2026-11-30, against pi-workbench commit c57af21, before the reading existed):
//   bun test measure/rules-compliance-reading.test.mjs
// answered "Cannot find module './rules-compliance-reading.mjs'" - nothing in this repository answered a rule
// as kept, broken, or untraceable over a window.
//
//   bun test measure/rules-compliance-reading.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
	RUN_ACTION_SHAPES,
	complianceReadingOf,
	complianceReadingReport,
	UNTRACEABLE_OUTCOMES,
	ruleShapesOf,
	rulesListedOf,
} from "../units/workbench/kernel.js";
import { complianceEventsOf, sessionFilesIn, windowOf } from "./rules-compliance-reading.mjs";

function sessionRecord(timestamp, message) {
	return JSON.stringify({ type: "message", timestamp, message });
}

function scriptCall(timestamp, id, code) {
	return sessionRecord(timestamp, {
		role: "assistant",
		content: [{ type: "toolCall", id, name: "codemode", arguments: { code } }],
	});
}

function scriptResult(timestamp, id, text) {
	return sessionRecord(timestamp, {
		role: "toolResult",
		toolCallId: id,
		toolName: "codemode",
		content: [{ type: "text", text }],
	});
}

/** A scratch session store holding one run whose trace carries every planted case. */
function plantedStore() {
	const dir = mkdtempSync(join(tmpdir(), "rules-compliance-ground-"));
	const sessions = join(dir, "sessions");
	mkdirSync(sessions, { recursive: true });
	const shellCall = "const a = await tools.bash({ command: \"grep -n goal openspec/changes/a-store/tasks.md\" });\nconst b = await tools.bash({ command: \"openspec list\" });\nconsole.log(a, b);";
	const editCall = "const r = await tools.read({ path: \"units/workbench/kernel.js\" });\nawait tools.edit({ path: \"units/workbench/kernel.js\", edits: [{ oldText: \"x\", newText: \"y\" }] });\nreturn r.length;";
	const searchCall = "await tools.web_search({ query: \"how agent traces are audited\" });";
	const lines = [
		JSON.stringify({ type: "session", timestamp: "2026-11-25T10:00:00.000Z" }),
		sessionRecord("2026-11-25T10:00:01.000Z", { role: "user", content: [{ type: "text", text: "work the row" }] }),
		scriptCall("2026-11-25T10:00:02.000Z", "c1", shellCall),
		scriptResult("2026-11-25T10:00:03.000Z", "c1", "read ok"),
		scriptCall("2026-11-25T10:00:04.000Z", "c2", editCall),
		scriptResult("2026-11-25T10:00:05.000Z", "c2", "edited"),
		scriptCall("2026-11-25T10:00:06.000Z", "c3", searchCall),
		scriptResult("2026-11-25T10:00:07.000Z", "c3", "snippets"),
	];
	writeFileSync(join(sessions, "planted.jsonl"), lines.join("\n") + "\n");
	return { dir, sessions, file: join(sessions, "planted.jsonl") };
}

/** A planted rules text of three rules: one whose trace carries breaches, one whose trace is clean, and one
 * no trace of this machine can reach. Scratch only - the live rules file is named nowhere in this file. */
function plantedRulesFile() {
	const dir = mkdtempSync(join(tmpdir(), "rules-compliance-text-"));
	const path = join(dir, "PLANTED_RULES.md");
	const text = [
		"- **A step through the shell that repeats what a tool answers goes through the tool.** The shell is the last resort.",
		"- **An edit follows a read.** The file the run is about to change is read first.",
		"- **Be recklessly ambitious.**",
	].join("\n") + "\n";
	writeFileSync(path, text);
	return { path, text };
}

function readingOf(ground, planted, since) {
	return complianceReadingOf({
		rules: rulesListedOf(planted.text),
		events: complianceEventsOf(ground.file),
		window: windowOf(ground.file, Date.parse(since)),
	});
}

test("the rules text is split into rules, each with what it costs (1.1)", () => {
	const planted = plantedRulesFile();
	const rules = rulesListedOf(planted.text);
	assert.equal(rules.length, 3, "the planted text answered " + rules.length + " rules: " + JSON.stringify(rules.map((r) => r.text.slice(0, 40))));
	rules.forEach((rule, i) => {
		assert.equal(rule.number, i + 1, "rule " + (i + 1) + " is numbered " + rule.number);
		assert.equal(rule.characters, planted.text.split("\n")[i].length, "rule " + (i + 1) + " costs " + rule.characters + " characters, not the length of its line");
	});
});

test("a rule is matched to a trace through the fixed vocabulary, never by guessing (1.1)", () => {
	const planted = plantedRulesFile();
	const rules = rulesListedOf(planted.text);
	const shellTrace = ruleShapesOf(rules[0].text);
	assert.deepEqual(shellTrace.map((s) => s.shape), ["shell-step"], "the shell rule matched: " + JSON.stringify(shellTrace.map((s) => s.shape)));
	const editTrace = ruleShapesOf(rules[1].text);
	assert.deepEqual(editTrace.map((s) => s.shape), ["edit-follows-read"], "the edit rule matched: " + JSON.stringify(editTrace.map((s) => s.shape)));
	assert.deepEqual(ruleShapesOf(rules[2].text), [], "a rule the vocabulary does not reach was matched to something");
	RUN_ACTION_SHAPES.forEach((shape) => {
		assert(typeof shape.traceKind === "string" && shape.traceKind.length > 0, "shape " + shape.shape + " names no trace");
		assert(typeof shape.trace === "string" && shape.trace.length > 0, "shape " + shape.shape + " names no reading for its trace");
	});
});

test("the reading answers a planted rule whose trace carries breaches as broken, with the count and the trace (1.1)", () => {
	const ground = plantedStore();
	const planted = plantedRulesFile();
	const reading = readingOf(ground, planted, "2026-11-20");
	const broken = reading.answers.find((answer) => answer.verdict === "broken");
	assert(broken, "no rule was answered broken: " + JSON.stringify(reading.answers.map((a) => [a.number, a.verdict])));
	assert.equal(broken.number, 1, "the broken answer is rule " + broken.number + ", not the shell rule");
	assert.equal(broken.breaches, 2, "the planted record holds two shell steps that repeat a tool's work, the answer counts " + broken.breaches);
	assert(broken.shapes.indexOf("shell-step") !== -1, "the broken answer names no shape: " + JSON.stringify(broken.shapes));
	assert(broken.traceNamed.indexOf("SHELL_FOR_A_TOOL") !== -1, "the broken answer does not name the reading that counted it: " + broken.traceNamed);
	assert(broken.examples.length > 0 && broken.examples.join(" ").indexOf("openspec") !== -1, "the broken answer quotes no trace: " + JSON.stringify(broken.examples));
});

test("the reading answers a planted rule whose trace is clean as kept, with its count (1.1)", () => {
	const ground = plantedStore();
	const planted = plantedRulesFile();
	const reading = readingOf(ground, planted, "2026-11-20");
	const kept = reading.answers.find((answer) => answer.verdict === "kept");
	assert(kept, "no rule was answered kept: " + JSON.stringify(reading.answers.map((a) => [a.number, a.verdict])));
	assert.equal(kept.number, 2, "the kept answer is rule " + kept.number + ", not the edit rule");
	assert.equal(kept.traces, 1, "the planted record holds one edit that followed a read, the answer counted " + kept.traces);
	assert.equal(kept.breaches, 0, "the clean trace was answered with breaches: " + kept.breaches);
});

test("a planted rule no trace can reach is answered untraceable beside what it costs (1.1)", () => {
	const ground = plantedStore();
	const planted = plantedRulesFile();
	const reading = readingOf(ground, planted, "2026-11-20");
	const unreachable = reading.answers.find((answer) => answer.verdict === "untraceable");
	assert(unreachable, "no rule was answered untraceable: " + JSON.stringify(reading.answers.map((a) => [a.number, a.verdict])));
	assert.equal(unreachable.characters, "- **Be recklessly ambitious.**".length, "the untraceable rule is priced at " + unreachable.characters + " characters");
	assert(UNTRACEABLE_OUTCOMES.indexOf(unreachable.outcome) !== -1, "the untraceable rule names no outcome of the three: " + unreachable.outcome);
	const report = complianceReadingReport(reading);
	assert(report.indexOf("recklessly") === -1, "the report restates the rule instead of quoting its trace: " + report);
	assert(report.indexOf("untraceable") !== -1 && report.indexOf("kept") !== -1 && report.indexOf("broken") !== -1, "the report omits one of the three answers: " + report);
});

test("the window and the ground it read are named in the reading (1.1)", () => {
	const ground = plantedStore();
	const planted = plantedRulesFile();
	const reading = readingOf(ground, planted, "2026-12-01");
	assert.equal(reading.window.sessions, 0, "a window closed to the run's date still counted " + reading.window.sessions + " sessions");
	const files = sessionFilesIn(ground.sessions);
	assert.deepEqual(files, [ground.file], "the ground walk answered " + JSON.stringify(files));
	assert(sessionFilesIn(join(ground.dir, "no-such-dir")).length === 0, "a ground that does not exist answered files");
});

// Row 1.1: the written-document trace answers the rule about the language of documentation and code, so a file
// of scratch ground is not its subject. A planted run writes Cyrillic into /tmp/msg-42.txt (a message on its way
// to the reader, not a document) and Cyrillic into a source file. Only the second is a breach.
test("scratch ground is not documentation, so the written-document trace does not count it (1.1)", () => {
	const ground = plantedStore();
	const dir = mkdtempSync(join(tmpdir(), "rules-compliance-scratch-"));
	const sessions = join(dir, "sessions");
	mkdirSync(sessions, { recursive: true });
	const scratchWrite = "await tools.write({ path: \"/tmp/msg-42.txt\", content: \"\u0417\u0430\u043a\u043e\u043d\u0447\u0438 \u0440\u0430\u0431\u043e\u0442\u0443\" });";
	const sourceWrite = "await tools.write({ path: \"internal/ui/plain_answer_test.go\", content: \"package ui // \u043f\u0440\u043e\u0432\u0435\u0440\u043a\u0430\" });";
	const lines = [
		JSON.stringify({ type: "session", timestamp: "2026-11-25T10:00:00.000Z" }),
		scriptCall("2026-11-25T10:00:01.000Z", "w1", scratchWrite),
		scriptResult("2026-11-25T10:00:02.000Z", "w1", "written"),
		scriptCall("2026-11-25T10:00:03.000Z", "w2", sourceWrite),
		scriptResult("2026-11-25T10:00:04.000Z", "w2", "written"),
	];
	writeFileSync(join(sessions, "scratch.jsonl"), lines.join("\n") + "\n");
	const written = complianceEventsOf(join(sessions, "scratch.jsonl")).filter((event) => event.traceKind === "written-document");
	assert.equal(written.length, 1, "the scratch write was counted as a document: " + JSON.stringify(written));
	assert.equal(written[0].breach, true, "the source file written in another script was not counted as a breach");
	const plantedWritten = complianceEventsOf(ground.file).filter((event) => event.traceKind === "written-document");
	assert(plantedWritten.length >= 1, "the planted run writes into a source file; the trace answered " + plantedWritten.length);
	assert(plantedWritten.every((event) => event.breach === false), "a Latin source write was answered as a breach: " + JSON.stringify(plantedWritten));
});
