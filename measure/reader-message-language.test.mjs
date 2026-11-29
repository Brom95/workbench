// Row 2 of the-rules-a-run-writes-land-in-the-one-live-file: the standing rule "Every message to the reader is
// drafted twice before it is sent" (RULES.md line 35) had no reading that says whether it was kept. This is that
// reading: the words a sent message carries that belong to no language the message itself stands in. The reading
// is not the retired language half of measure/session-scan.mjs, which counted answers that were not English
// (drop-the-speaking-guidance took it out); it asks whether one word mixes scripts or belongs to a third script.
//
// Run: bun test measure/reader-message-language.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { foreignScriptWords } from "./reader-message-language.mjs";

test("a word written in another script inside a Cyrillic sentence is named", () => {
	const found = foreignScriptWords("Новая строка статуса содержит 新的 часть и это видно.");
	assert.equal(found.length, 1, "the Han word inside a Cyrillic sentence was not named: " + JSON.stringify(found));
	assert.equal(found[0].word, "新的", "the word named is not the one that was planted: " + JSON.stringify(found));
	assert.equal(found[0].reason, "other-script", "the reason named is not the script the word belongs to: " + JSON.stringify(found));
});

test("a Latin stem carrying Cyrillic endings is named as one mixed word", () => {
	const found = foreignScriptWords("Мы будем treatсить эту проверку и оставим её.");
	assert.equal(found.length, 1, "the mixed-script word was not named: " + JSON.stringify(found));
	assert.equal(found[0].word, "treatсить", "the word named is not the one that was planted: " + JSON.stringify(found));
	assert.equal(found[0].reason, "mixed-scripts", "the reason named is not the mixing the word carries: " + JSON.stringify(found));
});

test("a change name in its own script is not a defect", () => {
	const found = foreignScriptWords("Изменение the-rules-a-run-writes-land-in-the-one-live-file закрыто, строка 1 отмечена.");
	assert.deepEqual(found, [], "a Latin name inside Cyrillic prose was counted as a foreign word: " + JSON.stringify(found));
});

test("a sentence in Latin script carrying one Han word is named", () => {
	const found = foreignScriptWords("The report says the line closed 新的 and nothing else moved.");
	assert.equal(found.length, 1, "the Han word inside a Latin sentence was not named: " + JSON.stringify(found));
	assert.equal(found[0].word, "新的", "the word named is not the one that was planted: " + JSON.stringify(found));
});
