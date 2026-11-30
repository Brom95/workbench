#!/usr/bin/env bun
// Row 1.2 of rules-are-complied-with-and-reconciled-at-every-boundary: the rule-to-trace match goes through a
// fixed vocabulary of what a run does, not through the wording of the rule.
//
// The planted rules are written here and nowhere else; the machine's own rules file is named nowhere in this
// file. Two rules that say the same behaviour in different words must reach the same shape and so the same trace,
// because the match runs over the participants of the action the rule governs and the fact a trace takes of it -
// never over a phrase the rule happens to carry. A rule naming something the vocabulary does not carry is
// reported untraceable, with what it did name written down, instead of being matched to the nearest trace.
//
// The vocabulary itself - the ground a run acts on, the actions it performs over it, and the fact each trace
// takes of an action - is declared in units/workbench/kernel.js and closed: a shape may only name participants and
// a measure that list carries.
//
// Red first (2026-11-30, against pi-workbench commit dc927be, where the match ran over whole phrases of the
// machine's own rules text):
//   bun test units/workbench/rule-trace-vocabulary.test.mjs
// answered 1 pass 6 fail: the paraphrased shell rule reached no shape at all while the standing wording reached
// shell-step, and the paraphrase of the read-before-edit rule was left with nothing.

import test from "node:test";
import assert from "node:assert/strict";

import {
	RUN_ACTION_SHAPES,
	RUN_ACTIONS,
	RUN_GROUNDS,
	RUN_MEASURES,
	complianceReadingOf,
	complianceReadingReport,
	ruleShapesOf,
	ruleVocabularyOf,
} from "./kernel.js";

// Same behaviour, different words. The first stands in the shape the machine's rules text carries today; the
// second and third say it as another run would word it, carrying no phrase of the first.
const SHELL_RULE = "- **A step through the shell that repeats what a tool answers goes through the tool.** The shell is the last resort.";
const SHELL_RULE_OTHER_WORDS = "- The shell is the last resort: a bash call that redoes the work a ready-made call already answers is a defect of the call, not a style.";
const SHELL_RULE_THIRD_WORDS = "- A here-document or a command line that duplicates what a call of this machine answers is the wrong call, not a cheaper one.";

const READ_FIRST_RULE = "- **An edit follows a read.** The file the run is about to change is read first.";
const READ_FIRST_OTHER_WORDS = "- No replacement in a file stands unless that file was looked at beforehand.";

// A rule naming no participant of the vocabulary at all.
const OUTSIDE_RULE = "- The run keeps its workstation locked whenever it steps away from the keyboard.";
// A rule naming an action the machine performs, governing a fact no trace over that action takes.
const LANGUAGE_RULE = "- Answer the reader in the language he writes the message in.";
// A rule naming one participant of a shape - not the shape.
const HALF_SHAPE_RULE = "- The answer names the file it opened and read.";

function ruleList(texts) {
	return texts.map((text, i) => ({ number: i + 1, text, characters: text.length }));
}

/** A planted trace: two shell steps that repeat a tool's work, one edit that followed a read. */
function plantedEvents() {
	return [
		{ traceKind: "shell-repeats-a-tool", breach: true, detail: "grep -n goal openspec/changes/a-store/tasks.md" },
		{ traceKind: "shell-repeats-a-tool", breach: true, detail: "openspec list" },
		{ traceKind: "edit-after-read", breach: false, detail: "" },
	];
}

function shapesOf(text) {
	return ruleShapesOf(text).map((shape) => shape.shape);
}

test("two rules that word the same behaviour differently reach the same shape (1.2)", () => {
	const first = shapesOf(SHELL_RULE);
	const second = shapesOf(SHELL_RULE_OTHER_WORDS);
	const third = shapesOf(SHELL_RULE_THIRD_WORDS);
	assert.deepEqual(second, first, "the two wordings reached different traces: " + JSON.stringify(first) + " against " + JSON.stringify(second));
	assert.deepEqual(third, first, "a third wording reached " + JSON.stringify(third) + ", the first reached " + JSON.stringify(first));
	assert.deepEqual(first, ["shell-step"], "the shell rules reached " + JSON.stringify(first) + ", not the shell trace");
});

test("a paraphrase of the read-before-edit rule reaches the same trace as the rule it paraphrases (1.2)", () => {
	const first = shapesOf(READ_FIRST_RULE);
	const second = shapesOf(READ_FIRST_OTHER_WORDS);
	assert.deepEqual(first, ["edit-follows-read"], "the standing wording reached " + JSON.stringify(first));
	assert.deepEqual(second, first, "the paraphrase reached " + JSON.stringify(second) + ", the standing wording reached " + JSON.stringify(first));
});

test("the reading answers both wordings with the same trace and the same counts (1.2)", () => {
	const reading = complianceReadingOf({
		rules: ruleList([SHELL_RULE, SHELL_RULE_OTHER_WORDS, SHELL_RULE_THIRD_WORDS]),
		events: plantedEvents(),
	});
	const answers = reading.answers;
	const shell = answers.filter((answer) => answer.verdict === "broken");
	assert.equal(shell.length, 3, "only " + shell.length + " of the three wordings was answered broken: " + JSON.stringify(answers.map((a) => [a.number, a.verdict])));
	shell.forEach((answer) => {
		assert.equal(answer.breaches, 2, "rule " + answer.number + " counts " + answer.breaches + " breaches, not the two planted shell steps");
		assert.equal(answer.traces, 2, "rule " + answer.number + " counts " + answer.traces + " traces, not the two planted shell steps");
		assert.deepEqual(answer.examples, [
			"grep -n goal openspec/changes/a-store/tasks.md",
			"openspec list",
		], "rule " + answer.number + " quotes " + JSON.stringify(answer.examples));
		assert(answer.traceNamed === answers[0].traceNamed, "the three wordings were answered with different traces: " + JSON.stringify(answers.map((a) => a.traceNamed)));
	});
});

test("a rule naming an action the vocabulary does not carry is answered untraceable (1.2)", () => {
	const reading = complianceReadingOf({ rules: ruleList([OUTSIDE_RULE]), events: plantedEvents() });
	const answer = reading.answers[0];
	assert.equal(answer.verdict, "untraceable", "a rule outside the vocabulary was answered " + answer.verdict + " with shapes " + JSON.stringify(answer.shapes));
	assert.deepEqual(answer.shapes, [], "the reading matched the rule to a shape it does not govern: " + JSON.stringify(answer.shapes));
	assert(answer.characters === OUTSIDE_RULE.length, "the untraceable rule is priced at " + answer.characters + " characters");
	const report = complianceReadingReport(reading);
	assert(/no action/i.test(report), "the report does not say that the rule named no action of the vocabulary: " + report);
});

test("a rule naming an action no trace measures is answered untraceable, not matched to the nearest trace (1.2)", () => {
	const reading = complianceReadingOf({ rules: ruleList([LANGUAGE_RULE]), events: plantedEvents() });
	const answer = reading.answers[0];
	assert.equal(answer.verdict, "untraceable", "a rule no trace measures was answered " + answer.verdict + " with shapes " + JSON.stringify(answer.shapes));
	assert.deepEqual(answer.shapes, [], "the reading guessed a shape for a rule whose fact no trace takes: " + JSON.stringify(answer.shapes));
	assert(/reader/i.test(String((answer.named && answer.named.actions) || "")) || /reader/i.test(String(answer.because)), "the answer does not name what the rule did reach: " + JSON.stringify(answer));
});

test("naming one participant of a shape reaches nothing (1.2)", () => {
	const shapes = shapesOf(HALF_SHAPE_RULE);
	assert(shapes.indexOf("edit-follows-read") === -1, "a rule naming only the read side was matched to the read-before-edit trace: " + JSON.stringify(shapes));
});

test("every shape names participants and a measure the closed vocabulary carries (1.2)", () => {
	const actions = RUN_ACTIONS.map((action) => action.action);
	const measures = RUN_MEASURES.map((measure) => measure.measure);
	const grounds = RUN_GROUNDS.map((ground) => ground.ground);
	RUN_ACTION_SHAPES.forEach((shape) => {
		assert(Array.isArray(shape.actions) && shape.actions.length > 0, "shape " + shape.shape + " declares no action participants");
		shape.actions.forEach((action) => assert(actions.indexOf(action) !== -1, "shape " + shape.shape + " names an action the vocabulary does not carry: " + action));
		assert(measures.indexOf(shape.measure) !== -1, "shape " + shape.shape + " names a measure no trace takes: " + shape.measure);
		assert(typeof shape.traceKind === "string" && shape.traceKind.length > 0, "shape " + shape.shape + " names no trace");
		assert(typeof shape.trace === "string" && shape.trace.length > 0, "shape " + shape.shape + " names no reading for its trace");
	});
	RUN_ACTIONS.forEach((action) => assert(grounds.indexOf(action.ground) !== -1, "action " + action.action + " stands over ground the vocabulary does not carry: " + action.ground));
	const kinds = RUN_ACTION_SHAPES.map((shape) => shape.traceKind);
	assert.equal(new Set(kinds).size, kinds.length, "two shapes read the same trace kind: " + JSON.stringify(kinds));
	assert(RUN_GROUNDS.length > 0 && RUN_ACTIONS.length > 0 && RUN_MEASURES.length > 0, "the vocabulary answered empty");
	[RUN_GROUNDS, RUN_ACTIONS, RUN_MEASURES, RUN_ACTION_SHAPES].forEach((list) => assert(Object.isFrozen(list), "the vocabulary can be extended by a run while it works"));
});

// The words the vocabulary first carried and that named something else entirely: a code pattern matched by
// structure, a work list, a script handed to a tool, and a skill whose own name carries the word grep. Each one
// made the reading answer a rule with a trace it does not govern.
test("a word naming something else reaches no trace (1.2)", () => {
	const planted = [
		"- A code pattern matched by structure rather than by text goes through the skill that searches by shape.",
		"- A repository keeps no work list in a file its tools do not read.",
		"- A script handed to a tool is source, not a string to be wrapped.",
		"- The run opens the skill ast-grep to search a pattern.",
	];
	planted.forEach((text) => {
		const shapes = shapesOf(text);
		assert(shapes.indexOf("shaped-by-headings-or-bullets") === -1, "a rule about something other than a message was answered by the message-shape trace: " + text + " -> " + JSON.stringify(shapes));
		assert(shapes.indexOf("written-text-script") === -1, "a rule naming no alphabet was answered by the written-text trace: " + text + " -> " + JSON.stringify(shapes));
		assert(shapes.indexOf("shell-step") === -1, "a rule naming no shell was answered by the shell trace: " + text + " -> " + JSON.stringify(shapes));
	});
});

test("the match reads what a rule names out of the vocabulary, and writes down what it named (1.2)", () => {
	const shell = ruleVocabularyOf(SHELL_RULE_OTHER_WORDS);
	assert(shell.actions.indexOf("shell-call") !== -1 && shell.actions.indexOf("tool-call") !== -1, "the paraphrase named " + JSON.stringify(shell.actions));
	assert(shell.measures.indexOf("repeats-a-tools-work") !== -1, "the paraphrase named no measure: " + JSON.stringify(shell.measures));
	const outside = ruleVocabularyOf(OUTSIDE_RULE);
	assert.deepEqual(outside.actions, [], "a rule outside the vocabulary named actions: " + JSON.stringify(outside.actions));
	const half = ruleVocabularyOf(HALF_SHAPE_RULE);
	assert(half.actions.indexOf("read-file") !== -1 && half.actions.indexOf("edit-file") === -1, "naming one side named the other: " + JSON.stringify(half.actions));
	const reading = complianceReadingOf({ rules: ruleList([LANGUAGE_RULE, OUTSIDE_RULE]), events: plantedEvents() });
	const report = complianceReadingReport(reading);
	assert(report.indexOf("no action of the vocabulary") !== -1, "the report does not say the rule named no action: " + report);
	assert(report.indexOf("none of them measures the fact this rule governs") !== -1, "the report does not say the traces over the named action measure something else: " + report);
	reading.answers.forEach((answer) => assert(Object.isFrozen(answer.shapes) === false || Array.isArray(answer.shapes), "the answer carries no record of what the rule named"));
});
