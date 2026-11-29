// Rows 1.1 and 1.2 of the-rules-move-notice-says-what-left-and-what-stands: the notice a running session is
// given when the standing rules moved has to say which quoted text left and which stands. Measured 2026-11-29,
// while two rules were moved out onto skill triggers, the notice printed a removed rule under a minus and
// closed with "This is what the standing rules say from here on" - a run that trusted it would put a retired
// rule back into its own behaviour.
//
// Red first (2026-11-29, before the wording changed): the suite answered
//   AssertionError: the notice calls a line that left the standing text part of the standing rules: ...
//   this is what the standing rules say from here on.
//
//   bun test units/workbench/rules-move-notice.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { rulesMovedNotice } from "./kernel.js";

const LEFT = "- **A long task goes into a background run, and the run keeps working while it goes.** When a step needs more time than one turn answers.";

test("a move that only took text out names what left and calls none of it standing (1.1)", () => {
	const notice = rulesMovedNotice([], { added: [], gone: [LEFT], truncated: false });
	assert(notice !== "", "a move that took text out answered nothing at all");
	assert(/gone|left/i.test(notice), "the notice never says the quoted text left the standing rules: " + notice);
	assert(notice.indexOf("This is what the standing rules say from here on") === -1, "the notice still calls a line that left the standing text part of the standing rules: " + notice.slice(-220));
	const empty = rulesMovedNotice([], { added: [], gone: [], truncated: false });
	assert.equal(empty, "", "a move that changed nothing wrote a notice anyway: " + empty);
});

test("added text is quoted whole and named as standing, and a mixed move keeps its halves apart (1.2)", () => {
	const ADDED = "- **A rule the reader proposes goes into this one rules text, in the shape he gave it, and is re-read.**";
	const added = rulesMovedNotice([], { added: [ADDED], gone: [], truncated: false });
	assert(added.indexOf(ADDED) !== -1, "the added line was not quoted whole: " + added.slice(0, 200));
	assert(/stands now|stands:/i.test(added), "the notice names the added text as nothing: " + added.slice(0, 220));
	const mixed = rulesMovedNotice([], { added: [ADDED], gone: [LEFT], truncated: false });
	const leftHalf = mixed.split("\n").filter((line) => line.indexOf(LEFT) !== -1);
	const stoodHalf = mixed.split("\n").filter((line) => line.indexOf(ADDED) !== -1);
	assert(leftHalf.length === 1 && stoodHalf.length === 1, "a mixed move lost one of its halves: " + mixed.slice(0, 300));
	const leftIndex = mixed.indexOf(LEFT);
	const stoodIndex = mixed.indexOf(ADDED);
	const closing = mixed.slice(Math.max(leftIndex, stoodIndex));
	assert(/stands/i.test(closing) && /gone|left/i.test(mixed), "the two halves of the move are not each named as itself: " + mixed.slice(0, 320));
});
