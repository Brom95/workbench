// Row 1.1 of thought-loop-guard: the detection's answers. A trailing block that repeats one unit exactly, two or
// more contiguous copies, answers loop; varied prose, code and lists answer nothing; a unit under the bound answers
// nothing; a whitespace-only unit answers nothing; and a repeated tool call is not inspected, because the guard's
// watch stands over the generated text only. Written red first: the module does not exist yet.
//
// Run: bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { inspectThoughtTail, inspectThoughtFiller, inspectThoughtShortRun, inspectThoughtSignature, createThoughtLoopGuard } from "./thought-loop-guard.js";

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

// The signature scan: the reader's word of 2026-12-15 names the loop as a thought circling one object with light
// paraphrase - the sliding window of sentence signatures with the entropy of the window's tokens, the n-gram
// entropy signal of arXiv:2605.26670. A chain of long sentences reusing one pool of content words answers a
// loop; varied prose carrying new material answers nothing; a text under two windows answers nothing; a
// configured window of zero stands the scan down; the guard's feed answers the circling with its kind.
const SIG_POOL = [
	"Страж рубит фразу, которую модель цитирует в разборе, потому что слон стоит посреди обсуждения.",
	"Модель цитирует фразу в разборе, и страж рубит фразу посреди обсуждения.",
	"В разборе модель цитирует фразу, а страж рубит фразу, слон стоит посреди обсуждения.",
	"Слон стоит посреди обсуждения, страж рубит фразу, которую модель цитирует в разборе.",
	"Фразу в разборе цитирует модель, страж рубит фразу, слон стоит посреди обсуждения.",
	"Модель цитирует фразу, страж рубит фразу, обсуждение стоит посреди разбора и слона.",
	"Страж рубит фразу модели, модель цитирует фразу разбора, слон стоит посреди обсуждения.",
	"Обсуждение стоит посреди слона, модель цитирует фразу, страж рубит фразу разбора.",
	"Фразу цитирует модель, слон стоит посреди обсуждения, страж рубит фразу разбора.",
	"Страж рубит фразу, модель цитирует фразу, слон стоит посреди обсуждения разбора.",
];
const SIG_VARIED = [
	"Первым делом план называет модуль и его границы в репозитории.",
	"Затем тесты пишутся против формы, которую держит спецификация.",
	"Пороги стоят в окружении и читаются при старте воркера.",
	"Журнал называет акт одной строкой с временем и видом.",
	"Ряд закрывается измеренным свидетельством в отчёте.",
	"Архив синхронизирует спецификацию целиком и без потерь.",
	"Ворота гоняют весь набор тестов перед коммитом.",
	"Типизация печатает ничего и закрывает ход молча.",
	"Работа движется малыми шагами, каждый опирается на предыдущий.",
	"Итог собирается в один коммит с мерилом в сообщении.",
];

test("a chain of circling sentences with light paraphrase answers loop", () => {
	const said = inspectThoughtSignature(SIG_POOL.join(" "));
	assert.equal(said.loop, true, "a circling chain with light paraphrase did not answer loop: " + JSON.stringify(said));
	assert(said.repeats >= 3, "the answer does not count the repeating run at the tail: " + JSON.stringify(said));
	assert(said.uniqueShare <= 0.4, "the answer's unique share stands above the bound: " + JSON.stringify(said));
});

test("varied prose carrying new material answers nothing", () => {
	const said = inspectThoughtSignature(SIG_VARIED.join(" "));
	assert.equal(said.loop, false, "varied prose answered as a circling loop: " + JSON.stringify(said));
});

test("a text under two windows answers nothing", () => {
	const said = inspectThoughtSignature(SIG_POOL.slice(0, 3).join(" "));
	assert.equal(said.loop, false, "a text under two windows answered as a loop: " + JSON.stringify(said));
});

test("a configured window of zero stands the scan down", () => {
	const said = inspectThoughtSignature(SIG_POOL.join(" "), { signatureWindow: 0 });
	assert.equal(said.loop, false, "a configured window of zero answered as a loop: " + JSON.stringify(said));
});

// The measurement of 2026-12-15 over the session corpus: technical prose reuses one domain vocabulary and must
// not fire, because each window carries new material - paths, numbers, findings. The novelty of the windows is the
// discriminator: a circling window adds almost nothing, a working window adds details.
const TECH_FIXED_VOCAB = [
	"The game directory lives under the Steam compatdata prefix for the app id 1551980 on the second library.",
	"The crash log points at a context switch timeout with the Xid error 109 on the NVIDIA channel.",
	"Proton reads the dxvk configuration from the game directory for DXVK and not from vkd3d at all.",
	"journalctl shows the segfault line from yesterday with the process name GameThread and channel 0xd.",
	"The steamrt64 process exits after two seconds and the logger flushes its file before the edit.",
	"VKD3D_LOG_LEVEL comes out through the environment and the verification uses journalctl for the Xid.",
	"The chrome runtime starts with the user data directory under the debian installation config.",
	"The valve client build id and the steamid stand in the process list of the main steam process.",
];

test("technical prose with fixed vocabulary but new material per window answers nothing", () => {
	const said = inspectThoughtSignature(TECH_FIXED_VOCAB.join(" "));
	assert.equal(said.loop, false, "technical prose with new material per window answered as a circling loop: " + JSON.stringify(said));
});

test("the guard's feed answers a circling block with its kind", () => {
	const guard = createThoughtLoopGuard({});
	const said = guard.feedBlocks([{ type: "thinking", thinking: SIG_POOL.join(" ") }]);
	assert(said !== null, "the feed did not answer a circling block: " + JSON.stringify(said));
	assert.equal(said.kind, "signature", "the feed does not carry the signature's kind: " + JSON.stringify(said));
});
