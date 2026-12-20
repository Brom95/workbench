// units/workbench/finding-answer-reads-cyrillic.test.mjs - the finding answer reads a question in the reader's own
// script. Row 1.1 of the-finding-door-reads-cyrillic-and-the-door-names-its-globals; row 1.2 of
// the-repositories-hold-no-russian-except-data-under-test rebuilt the questions from code points, on the reader's
// word of 2026-12-18, so this file's own text holds no Russian.
//
// Red first, measured live 2026-12-18 in a session of this machine: a question in Russian was refused with "names
// none of the work" where the work was named, while the same question in English ranked web_search and web_fetch -
// the ASCII-only cut yielded zero terms from a Cyrillic question.
//
// Run: bun test --timeout 30000 units/workbench/finding-answer-reads-cyrillic.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { findingAnswerOf } from "./index.ts";

// The two questions, as code points: "send the file to the reader through telegram" and "how do I graft apple
// saplings in Siberia" - the first carries a tool word in Latin script inside a Cyrillic question, the second names
// work no reported tool carries.
const QUESTION_WITH_A_TOOL_WORD = String.fromCodePoint(
	0x43e, 0x442, 0x43f, 0x440, 0x430, 0x432, 0x438, 0x442, 0x44c, 0x20, 0x444, 0x430,
	0x439, 0x43b, 0x20, 0x447, 0x438, 0x442, 0x430, 0x442, 0x435, 0x43b, 0x44e, 0x20,
	0x447, 0x435, 0x440, 0x435, 0x437, 0x20, 0x74, 0x65, 0x6c, 0x65, 0x67, 0x72,
	0x61, 0x6d,
);
const QUESTION_NO_TOOL_CARRIES = String.fromCodePoint(
	0x43a, 0x430, 0x43a, 0x20, 0x43f, 0x440, 0x438, 0x432, 0x438, 0x442, 0x44c, 0x20,
	0x441, 0x430, 0x436, 0x435, 0x43d, 0x446, 0x44b, 0x20, 0x44f, 0x431, 0x43b, 0x43e,
	0x43d, 0x438, 0x20, 0x43a, 0x20, 0x43f, 0x43e, 0x434, 0x432, 0x43e, 0x44e, 0x20,
	0x432, 0x20, 0x421, 0x438, 0x431, 0x438, 0x440, 0x438,
);

// A slice of the tool set a run of this machine reports, the shapes their own declarations carry. The python
// entry is reported by pi-stategate, not by this unit.
const REPORTED = [
	{ name: "send_file", args: ["path", "caption"], actionValues: null, description: "Ask the bridge to deliver one file to the reader's chat as a document, with a caption under it; a caption over Telegram's 1024-character bound is refused there." },
	{ name: "web_search", args: ["query", "maxResults", "timeoutMs"], actionValues: null, description: "Search the web and return snippets for the top results." },
	{ name: "read", args: ["path", "offset", "limit"], actionValues: null, description: "Read the contents of a file. Supports text files and images." },
	{ name: "python", args: ["code", "timeout"], actionValues: null, description: "Runs a python snippet and answers with what it printed." },
];

test("a Cyrillic question carrying a tool word ranks the tool that carries it (1.1)", () => {
	const answer = findingAnswerOf(REPORTED, QUESTION_WITH_A_TOOL_WORD);
	assert.ok(Array.isArray(answer.tools) && answer.tools.length > 0, `the answer ranked no tool for a question carrying a tool word in Latin script inside Cyrillic: ${JSON.stringify(answer).slice(0, 300)}`);
	assert.equal(answer.tools[0], "send_file", `the tool the question's own word names did not rank first: ${answer.tools.join(", ")}`);
	assert.notEqual(answer.refused, "", "the answer refused a question that names a tool");
});

test("a Cyrillic question no tool answers is met with the no-tool line, not a refusal that names no work (1.1)", () => {
	const answer = findingAnswerOf(REPORTED, QUESTION_NO_TOOL_CARRIES);
	assert.equal(answer.refused || "", "", `a question that names rankable work in Cyrillic was refused as naming no work: ${answer.refused || ""}`);
	assert.equal(answer.noFit, true, `the answer did not reach the no-tool reading for work no reported tool carries: ${JSON.stringify(answer).slice(0, 300)}`);
	assert.match(answer.text, /No tool this process reports answers that work/, `the no-tool answer does not name bash as the last resort: ${answer.text.slice(0, 200)}`);
});

test("a question carrying no rankable term at all is still refused (1.1)", () => {
	const answer = findingAnswerOf(REPORTED, "?? !!");
	assert.match(answer.refused || "", /names none|nothing is guessed|no work/i, `the guard for a question without rankable terms changed with the cut: ${JSON.stringify(answer).slice(0, 300)}`);
});
