// Row 1.1 of thought-loop-guard: the detection's answers. A trailing block that repeats one unit exactly, two or
// more contiguous copies, answers loop; varied prose, code and lists answer nothing; a unit under the bound answers
// nothing; a whitespace-only unit answers nothing; and a repeated tool call is not inspected, because the guard's
// watch stands over the generated text only. Written red first: the module does not exist yet.
//
// Run: bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { inspectThoughtTail, inspectThoughtFiller, inspectThoughtDeclaration, inspectThoughtShortRun, createThoughtLoopGuard } from "./thought-loop-guard.js";

// A unit past the bound with no repeat inside it: the answer names it whole.
const UNIT = "I will read the file now and then write the answer in one pass; I will not stop to say the same thing again, because the work stands exactly where it stood and the reader waits for the result.";

test("a trailing block that repeats one unit exactly answers loop", () => {
	const text = "The guard reads the message as it streams. " + UNIT + UNIT;
	const said = inspectThoughtTail(text);
	assert.equal(said.loop, true, "a trailing block repeating one unit exactly did not answer loop: " + JSON.stringify(said));
	assert.equal(said.unit, UNIT, "the answer does not name the repeated unit whole: " + JSON.stringify(said));
	assert.equal(said.copies, 2, "the answer does not count the contiguous copies: " + JSON.stringify(said));
	assert.equal(said.chars, UNIT.length * 2, "the answer does not count the repeated characters: " + JSON.stringify(said));

	const thrice = "The guard reads the message as it streams. " + UNIT + UNIT + UNIT;
	const saidThree = inspectThoughtTail(thrice);
	assert.equal(saidThree.loop, true, "three contiguous copies did not answer loop: " + JSON.stringify(saidThree));
	assert.equal(saidThree.copies, 3, "three contiguous copies were not counted: " + JSON.stringify(saidThree));
});

test("varied prose, code and lists answer nothing", () => {
	const varied = [
		"First, the plan names the module and its bounds.",
		"Then the tests are written against the shape they hold.",
		"",
		"function guard(text) {",
		"	const tail = text.slice(-200);",
		"	return inspect(tail);",
		"}",
		"",
		"- the unit bound is a setting",
		"- the copies are counted at the tail",
		"- whitespace-only units stand out",
		"The answer names the act and stays one line in the journal.",
	].join("\n");
	const said = inspectThoughtTail(varied);
	assert.equal(said.loop, false, "varied text answered as a loop: " + JSON.stringify(said));
});

test("a unit under the bound answers nothing", () => {
	const shortUnit = "the file is read again. ";
	const prefix = "The work moves in small steps: the plan is read, the row is taken, the test is written, and the answer is measured before the row is closed. Each step stands on the one before it and none of them repeats itself exactly.";
	const text = prefix + " " + shortUnit.repeat(4);
	const said = inspectThoughtTail(text);
	assert.equal(said.loop, false, "a unit under the bound answered as a loop: " + JSON.stringify(said));
});

test("a whitespace-only unit answers nothing", () => {
	const wsUnit = "\n".repeat(200);
	const text = "The answer stands here.\n" + wsUnit + wsUnit;
	const said = inspectThoughtTail(text);
	assert.equal(said.loop, false, "a whitespace-only unit past the bound answered as a loop: " + JSON.stringify(said));
});

test("a repeated tool call is not inspected", () => {
	const guard = createThoughtLoopGuard({});
	const blocks = [
		{ type: "toolCall", id: "c1", name: "bash", arguments: { command: "git status" } },
		{ type: "toolCall", id: "c2", name: "bash", arguments: { command: "git status" } },
	];
	const said = guard.feedBlocks(blocks);
	assert.equal(said, null, "a repeated tool call was answered as a loop; the guard's watch stands over the generated text only: " + JSON.stringify(said));
});

// Row 1.1 of the-filler-scan-reads-a-configured-phrase-list: the stall scan stands over the phrase list the
// reader configures, not over a regex family. The default list names the phrase the reader's word of
// 2026-12-10 named; narration carrying other "let me" shapes answers nothing - the false positive of
// 2026-12-10 dies at the default. Written red first against the regex scan the module carries today.
test("narration carrying other let-me shapes answers nothing under the default list", () => {
	const said = inspectThoughtFiller("Let me reconsider the plan. The file is read. Let me reconsider the bounds. The test stands. Let me reconsider the answer.");
	assert.equal(said.loop, false, "narration carrying three let-me-reconsider openers answered as a stall; the false positive of 2026-12-10 stands: " + JSON.stringify(said));
});

test("varied let-me openers each standing once answer nothing", () => {
	const said = inspectThoughtFiller("Let me check the file. Let me read the test. Let me look at the import.");
	assert.equal(said.loop, false, "varied let-me openers answered as a stall: " + JSON.stringify(said));
});

test("a configured phrase reaching the allowed count answers a stall", () => {
	const said = inspectThoughtFiller("Let me do that. I need to check the file. Let me do that again. Let me do that once more.");
	assert.equal(said.loop, true, "three let-me-do-that openers did not answer a stall: " + JSON.stringify(said));
	assert.equal(said.copies, 3, "the stall scan did not count three copies: " + JSON.stringify(said));
	assert.equal(said.filler, "let me do that", "the answer does not name the configured phrase: " + JSON.stringify(said));
});

test("counting stands case-insensitive", () => {
	const said = inspectThoughtFiller("LET ME DO THAT. The work stands. let me do that. Again. Let Me Do That.");
	assert.equal(said.loop, true, "the configured phrase in varied case did not answer a stall: " + JSON.stringify(said));
	assert.equal(said.copies, 3, "the case-insensitive counting did not count three copies: " + JSON.stringify(said));
});

test("an empty phrase list stands the scan down", () => {
	const said = inspectThoughtFiller("Let me do that. Let me do that. Let me do that.", { phrases: [] });
	assert.equal(said.loop, false, "an empty configured list answered a stall: " + JSON.stringify(said));
});

test("a configured phrase outside the default list is counted", () => {
	const said = inspectThoughtFiller("I will pause here. Let me pause. The record stands. Let me pause. One more. Let me pause.", { phrases: ["let me pause"] });
	assert.equal(said.loop, true, "the configured phrase did not answer a stall: " + JSON.stringify(said));
	assert.equal(said.filler, "let me pause", "the answer does not name the configured phrase: " + JSON.stringify(said));
});

test("the guard's feed answers a stall in a thinking block", () => {
	const guard = createThoughtLoopGuard({});
	const said = guard.feedBlocks([{ type: "thinking", thinking: "Let me do that. The work stands here. Let me do that. Let me do that." }]);
	assert(said !== null, "the feed did not answer a stall in a thinking block: " + JSON.stringify(said));
	assert(said.copies >= 3, "the feed did not count the stall copies: " + JSON.stringify(said));
});

// Row 1.1 of the-thought-that-declares-a-stall-is-cut: the declaration scan. A block carrying one declaration
// phrase answers a stall at the first appearance - no allowed count; counting is case-insensitive; an empty list
// stands the scan down; "I'm stuck waiting" alone answers nothing, the real state the history showed.
// Written red first against the module as it stands.

test("a block declaring a stall in the reader's language answers at the first appearance", () => {
	const said = inspectThoughtDeclaration("Работа идёт по плану. Я застрял в выборе пути и дальше не двинусь.");
	assert.equal(said.loop, true, "a block declaring a stall did not answer: " + JSON.stringify(said));
	assert.equal(said.phrase, "я застрял", "the answer does not name the declaration: " + JSON.stringify(said));
	assert.equal(said.copies, 1, "the answer does not count the first appearance: " + JSON.stringify(said));
});

test("a block carrying the reader's second phrase answers at the first appearance", () => {
	const said = inspectThoughtDeclaration("Мой Владыка, я зациклился на поиске функции. Позвольте назвать блокер.");
	assert.equal(said.loop, true, "a block declaring a loop did not answer: " + JSON.stringify(said));
	assert.equal(said.phrase, "я зациклился", "the answer does not name the declaration: " + JSON.stringify(said));
});

test("the English declarations answer at the first appearance", () => {
	const circles = inspectThoughtDeclaration("Actually - I keep going in circles. Let me make a firm decision and execute.");
	assert.equal(circles.loop, true, "going in circles did not answer a stall: " + JSON.stringify(circles));
	assert.equal(circles.phrase, "going in circles", "the answer does not name the declaration: " + JSON.stringify(circles));
	const loopPhrase = inspectThoughtDeclaration("I realize I'm stuck in a loop. Let me just write the report and deliver it.");
	assert.equal(loopPhrase.loop, true, "stuck in a loop did not answer a stall: " + JSON.stringify(loopPhrase));
	const keepLooping = inspectThoughtDeclaration("I keep looping on deliberation instead of acting. Breaking out now by making the act.");
	assert.equal(keepLooping.loop, true, "keep looping did not answer a stall: " + JSON.stringify(keepLooping));
});

test("counting stands case-insensitive", () => {
	const said = inspectThoughtDeclaration("Я Застрял. Работа стоит. Я ЗАСТРЯЛ снова.");
	assert.equal(said.loop, true, "the declaration in varied case did not answer a stall: " + JSON.stringify(said));
	assert.equal(said.copies, 2, "the case-insensitive counting did not count two appearances: " + JSON.stringify(said));
});

test("an empty declaration list stands the scan down", () => {
	const said = inspectThoughtDeclaration("Я застрял. I keep going in circles.", { phrases: [] });
	assert.equal(said.loop, false, "an empty configured list answered a declaration: " + JSON.stringify(said));
});

test("a block carrying no declaration phrase answers nothing", () => {
	const waiting = inspectThoughtDeclaration("I'm stuck waiting for the background job to land. The plan is read and the row is taken.");
	assert.equal(waiting.loop, false, "the real state of a waiting job answered as a declared stall: " + JSON.stringify(waiting));
	const varied = inspectThoughtDeclaration("First the plan is read, then the test is written, and the answer is measured before the row is closed.");
	assert.equal(varied.loop, false, "varied narration answered as a declared stall: " + JSON.stringify(varied));
});

test("the guard's feed answers a declaration in a thinking block with its kind", () => {
	const guard = createThoughtLoopGuard({});
	const said = guard.feedBlocks([{ type: "thinking", thinking: "Так, работа идёт. Я застрял в середине шага и не двинусь." }]);
	assert(said !== null, "the feed did not answer a declaration in a thinking block: " + JSON.stringify(said));
	assert.equal(said.kind, "declaration", "the feed does not carry the detection's kind: " + JSON.stringify(said));
	assert.equal(said.unit, "я застрял", "the feed does not name the declaration: " + JSON.stringify(said));
});

// Row 1.1 of the-short-sentence-chain-is-cut: the chain scan. A recent tail carrying a chain of short
// natural-language sentences at the chain length with a unique share under the repetition ratio answers a loop;
// a chain below the length answers nothing; varied prose carrying new material answers nothing; a configured
// chain length of zero stands the scan down; the feed answers the detection with its kind. Written red first
// against the module as it stands - inspectThoughtShortRun does not exist yet.

const CHAIN = "Let me reconsider the plan. Let me look at the file. Let me check the test. Let me read the bounds. Let me reconsider the plan. Let me look at the file. Let me check the test. Let me read the bounds.";

test("a chain of short sentences at the chain length answers a loop", () => {
	const said = inspectThoughtShortRun(CHAIN);
	assert.equal(said.loop, true, "a chain of short sentences did not answer a loop: " + JSON.stringify(said));
	assert.equal(said.count, 8, "the chain scan did not count the chain's sentences: " + JSON.stringify(said));
	assert.ok(said.uniqueShare <= 0.7, "the chain's unique share stands over the repetition ratio: " + JSON.stringify(said));
});

test("a chain below the chain length answers nothing", () => {
	const below = "Let me reconsider the plan. Let me look at the file. Let me reconsider the plan. Let me look at the file. Let me reconsider the plan.";
	const said = inspectThoughtShortRun(below);
	assert.equal(said.loop, false, "a chain below the chain length answered as a loop: " + JSON.stringify(said));
});

test("varied prose carrying new material answers nothing", () => {
	const varied = "First the plan names the module. Then the tests are written against its shape. The bounds stand in the environment. The journal names the act in one line. The row is closed with its measured evidence. The archive syncs the spec whole. The gate runs the whole suite. The typecheck prints nothing at all. The work moves in small steps. Each step stands on the one before it.";
	const said = inspectThoughtShortRun(varied);
	assert.equal(said.loop, false, "varied prose carrying new material answered as a loop: " + JSON.stringify(said));
});

test("a configured chain length of zero stands the scan down", () => {
	const said = inspectThoughtShortRun(CHAIN, { chainMin: 0 });
	assert.equal(said.loop, false, "a configured chain length of zero answered as a loop: " + JSON.stringify(said));
});

test("the guard's feed answers a chain in a thinking block with its kind", () => {
	const guard = createThoughtLoopGuard({});
	const feedChain = "Let me reconsider the plan. Let me look at the file. Let me check the test. Let me read the bounds. Let me look at the file. Let me reconsider the plan. Let me check the test. The answer stands here now.";
	const said = guard.feedBlocks([{ type: "thinking", thinking: feedChain }]);
	assert(said !== null, "the feed did not answer a chain in a thinking block: " + JSON.stringify(said));
	assert.equal(said.kind, "chain", "the feed does not carry the chain's kind: " + JSON.stringify(said));
});
