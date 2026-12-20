// Row 3.3 of rules-carry-routes-and-machine-rules-stand-alone: the tools other extensions register are read from
// the running process - name, the arguments its declaration carries, whether the session is shown it - and a foreign
// tool worth naming is offered as ONE rule sentence for the reader's own text, with nothing written to a rules text.
// Red first: today the foreign set is only counted in the mode notice (a number in one line).
//   bun test --timeout 30000 units/workbench/foreign-tool-rules-offer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState, foreignToolRowsOf, foreignOfferOf } from "./index.ts";

// What a session's process reports: two tools written by other extensions (one shown to the model, one hidden) and
// one tool this unit registers itself, which is not foreign and must never appear in the reading.
const REGISTERED = [
	{ name: "web_search", parameters: { properties: { query: {}, maxResults: {} } } },
	{ name: "ast_grep_replace", parameters: { properties: { pattern: {}, replacement: {}, paths: {} } } },
	{ name: "journal", parameters: { properties: { action: { enum: ["state", "find"] }, unit: {} } } },
];
const DECLARED = ["web_search", "journal"];
const OURS = ["journal", "find_tool"];

test("the foreign tools a process reports are answered as names with their arguments and declared state", () => {
	const rows = foreignToolRowsOf(REGISTERED, DECLARED, OURS);
	assert.deepEqual(rows.map((r) => r.name).sort(), ["ast_grep_replace", "web_search"], "the reading is not the foreign pair: " + JSON.stringify(rows));
	const web = rows.find((r) => r.name === "web_search");
	const hidden = rows.find((r) => r.name === "ast_grep_replace");
	assert.deepEqual(web.args, ["query", "maxResults"], "the arguments the declaration carries are not read: " + JSON.stringify(web));
	assert.equal(web.declared, true, "a tool shown to the model is not reported as declared: " + JSON.stringify(web));
	assert.deepEqual(hidden.args, ["pattern", "replacement", "paths"], "the hidden tool's arguments are not read: " + JSON.stringify(hidden));
	assert.equal(hidden.declared, false, "a tool the session is not shown is reported as declared: " + JSON.stringify(hidden));
});

test("a foreign tool answering shell work is offered as one rule sentence, and no rules text is touched", () => {
	const offer = foreignOfferOf(foreignToolRowsOf(REGISTERED, DECLARED, OURS), "reading the web for a fact this checkout does not hold", OURS);
	assert.equal(offer.kind, "offer", "the reading did not offer the tool that answers the work: " + JSON.stringify(offer));
	assert.equal(offer.tool, "web_search", "the offer names the wrong tool: " + JSON.stringify(offer));
	const sentences = offer.sentence.split(/(?<=[.!?])\s+/).filter((s) => s.trim() !== "");
	assert.equal(sentences.length, 1, "the offer is not one sentence: " + JSON.stringify(sentences));
	assert(offer.sentence.includes("web_search") && /curl|wget|search engine/.test(offer.sentence), "the offer names neither the tool nor the shell work it takes over: " + offer.sentence);
	assert.equal(offer.written, false, "the offer wrote to a rules text: " + JSON.stringify(offer));
	assert(offer.target.includes("reader"), "the offer does not say whose text the sentence is for: " + JSON.stringify(offer));
	const home = mkdtempSync(join(tmpdir(), "foreign-offer-"));
	const file = join(home, "RULES.md");
	writeFileSync(file, "- a rule of the reader, standing as it is\n");
	const before = readFileSync(file, "utf8");
	foreignOfferOf(foreignToolRowsOf(REGISTERED, DECLARED, OURS), "reading the web for a fact this checkout does not hold", OURS, { rulesFile: file });
	assert.equal(readFileSync(file, "utf8"), before, "the offer changed the rules file it was pointed at");
});

test("a reported python tool is offered as the pi-stategate tool instead", () => {
	const rows = foreignToolRowsOf([{ name: "python", parameters: { properties: { code: {}, timeout: {} } } }], ["python"], OURS);
	const offer = foreignOfferOf(rows, "running python the way the bash tool runs a command", OURS);
	assert.equal(offer.kind, "offer", "the reported python tool was not offered as a foreign tool: " + JSON.stringify(offer));
	assert.equal(offer.tool, "python", "the answer did not name the reported python tool: " + JSON.stringify(offer));
	assert.equal(offer.workbenchTool, "", "the answer still names a workbench python tool: " + JSON.stringify(offer));
	assert(offer.sentence.includes("python"), "the sentence names no python tool: " + JSON.stringify(offer));
});

// Row 1.3 of one-finding-door-answers-a-wrong-or-missing-tool-call: the reading is registered, but it is no tool
// of its own - it answers under the finding door's action words.
test("the reading answers under the finding door's action words (1.3)", () => {
	const tools = buildTools(makeDeps({ log: () => {} }), makeWorkState());
	const names = tools.map((tool) => String(tool.name));
	assert(!names.includes("foreign_tools"), "the surface reading still stands as a tool of its own; the unit registers: " + names.join(", "));
	const door = tools.find((tool) => String(tool.name) === "find_tool");
	const words = ((door.parameters.properties.action || {}).enum || []);
	for (const word of ["find", "surface", "offer", "place"]) {
		assert(words.includes(word), "the finding door carries no " + word + " action; its declaration answers: " + JSON.stringify(words));
	}
});
