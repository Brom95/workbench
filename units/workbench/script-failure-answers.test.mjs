// Row 1.1 of the-tool-surface-answers-its-own-failures: a script call that never parsed says what broke and
// what to do instead, in the same answer that carries the error.
//
// Red first (2026-11-29, before the code): the suite answered
//   SyntaxError: Export named 'scriptParseAdvice' not found in module .../units/workbench/kernel.js
// - a run that spent 54 calls in this session rediscovering its own quoting got the raw parser text and
//   nothing beside it.
//
//   bun test units/workbench/script-failure-answers.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";
import { scriptParseAdvice, scriptToolRefusalAdvice, SCRIPT_PARSE_ADVICE_LINE } from "./kernel.js";
import { scriptMissingToolNameAdvice, findingAnswerOf } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function scratch() { return mkdtempSync(join(tmpdir(), "script-advice-")); }

function harness() {
	const logs = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (line) => logs.push(String(line)), dataHome: () => scratch(), agentHome: () => scratch(), watchFile: () => ({ close: () => undefined }) });
	return { advice: scriptParseAdvice(deps), logs };
}

function resultOf(text, isError) {
	return { toolName: "codemode", toolCallId: "c1", isError: Boolean(isError), content: [{ type: "text", text }] };
}

test("a script that never parsed comes back with the shape that broke and the cheaper form (1.1)", async () => {
	const f = harness();
	const out = await f.advice(resultOf("Script error:\nSyntaxError: Unexpected identifier 's'\n    at codemode.js:3:60", true));
	assert(out && Array.isArray(out.content), "the answer was left exactly as broken as it arrived: " + JSON.stringify(out));
	const added = String(out.content[out.content.length - 1].text || "");
	assert(added.startsWith("workbench:"), "the added line is not marked as the workbench speaking: " + added);
	assert(/string|quote|here-document|file/i.test(added), "the added line names no shape to avoid and no cheaper form: " + added);
	assert(f.logs.some((line) => line.includes("script never parsed")), "nothing was journalled about the advice: " + f.logs.join(" | "));
});

test("a script that ran and faulted, and one that worked, are left alone", async () => {
	const f = harness();
	const faulted = await f.advice(resultOf("Script error:\nTypeError: bounded.get is not a function", true));
	assert.equal(faulted, undefined, "a script that ran and faulted was annotated as if it had not parsed: " + JSON.stringify(faulted));
	const worked = await f.advice(resultOf("42 pass 0 fail", false));
	assert.equal(worked, undefined, "a call that answered was rewritten: " + JSON.stringify(worked));
	const quoted = await f.advice(resultOf("bun test output:\nSyntaxError: something in the file under test\n2 pass 0 fail", false));
	assert.equal(quoted, undefined, "a parser message quoted inside a living result was treated as a dead script: " + JSON.stringify(quoted));
});
// Row 2.1 of one-finding-door-answers-a-wrong-or-missing-tool-call: a script answer that carries a tool call the
// machine refused for its arguments comes back with the call shape the process declares. Red first (2026-12-02,
// before any answer text exists), over two refusals measured live in this session the same day:
//   Validation failed for tool "openspec":  - change: missing   (Received arguments: { "action": "new" })
//   Validation failed for tool "openspec":    - action: missing   (Received arguments: { "change": "some-change" })
// Each reached the run naming the one argument it refused and nothing else: not the other arguments the tool
// takes, not the action words its declaration carries. The tool set and every shape named below are read from the
// checkout's own declarations, not copied by hand.
function declaredInventory() {
	const registered = buildTools(makeDeps({ log: () => {} }), makeWorkState()).map((tool) => {
		const properties = (tool.parameters && tool.parameters.properties) || {};
		return { name: String(tool.name), args: Object.keys(properties), actionValues: (properties.action && properties.action.enum) || null };
	});
	return { registered, declared: registered.map((row) => row.name) };
}

function refusingHarness() {
	const logs = [];
	const inventory = declaredInventory();
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => scratch(),
		agentHome: () => scratch(),
		watchFile: () => ({ close: () => undefined }),
		sessionToolInventory: () => inventory,
	});
	// The handler the tool_result subscription installs beside scriptParseAdvice (design decision 3): the refusal
	// of a call the machine stopped for its arguments is answered on that channel, not by the parse reading.
	return { advice: scriptToolRefusalAdvice(deps), logs, inventory };
}

function acceptedShape(inventory, name) {
	return inventory.registered.find((row) => row.name === name);
}

test("a call refused for a missing argument comes back with the arguments the tool accepts (2.1)", async () => {
	const f = refusingHarness();
	const out = await f.advice(resultOf('Script error:\nError: Validation failed for tool "openspec":\n  - change: missing\n\nReceived arguments:\n{\n  "action": "new"\n}', true));
	assert(out && Array.isArray(out.content), "the refusal came back exactly as broken as it arrived: " + JSON.stringify(out));
	const added = String(out.content[out.content.length - 1].text || "");
	assert(added.startsWith("workbench:"), "the added line is not marked as the workbench speaking: " + added);
	const row = acceptedShape(f.inventory, "openspec");
	for (const arg of row.args) {
		assert(added.includes(arg), "the added line leaves out the accepted argument " + arg + ": " + added);
	}
	for (const word of row.actionValues || []) {
		assert(added.includes(word), "the added line leaves out the declared action word " + word + ": " + added);
	}
});

test("a call refused for its action word comes back with the action words the tool declares (2.1)", async () => {
	const f = refusingHarness();
	const out = await f.advice(resultOf('Script error:\nError: Validation failed for tool "openspec":\n  - action: missing\n\nReceived arguments:\n{\n  "change": "some-change"\n}', true));
	assert(out && Array.isArray(out.content), "the refusal came back exactly as broken as it arrived: " + JSON.stringify(out));
	const added = String(out.content[out.content.length - 1].text || "");
	const row = acceptedShape(f.inventory, "openspec");
	for (const word of row.actionValues || []) {
		assert(added.includes(word), "the added line names none of the action words " + JSON.stringify(row.actionValues) + " the declaration carries: " + added);
	}
});
// Row 2.3 of one-finding-door-answers-a-wrong-or-missing-tool-call: a script that reaches for a tool name this
// process does not report is answered with the finding answer's own result for the name the run wrote. Red first
// (2026-12-02, before the answer exists), over the text measured live in this machine's own process the same day
// (await tools.list_files({ path: "." }) from a script):
//   tools.list_files does not exist. ALL_TOOLS lists every tool; searchTools(query) finds tools by topic.
//   Check for a member with "list_files" in tools.
// and over the same shape read out of a driven session's record on the machine's own harness, written 17:43:40Z
// in --tmp-live-misfire-1fdd--: TypeError: tools.find_tool does not exist. Available: read.
function missingNameHarness() {
	const logs = [];
	const inventory = declaredInventory();
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => logs.push(String(line)),
		dataHome: () => scratch(),
		agentHome: () => scratch(),
		watchFile: () => ({ close: () => undefined }),
		sessionToolInventory: () => inventory,
	});
	return { advice: scriptMissingToolNameAdvice(deps), logs, inventory };
}

test("a script that reaches for a name the process does not report is answered with the finding result (2.3)", async () => {
	const f = missingNameHarness();
	const out = await f.advice(resultOf('Script error:\nTypeError: tools.list_files does not exist. Available: read, bash, edit, write, codemode. ALL_TOOLS lists every tool; searchTools(query) finds tools by topic. Check for a member with "list_files" in tools.\n    at <anonymous> (codemode.js:2:17)\n\nNo tool calls were made.', true));
	assert(out && Array.isArray(out.content), "the missing name came back with nothing beside it: " + JSON.stringify(out));
	const added = String(out.content[out.content.length - 1].text || "");
	assert(added.startsWith("workbench:"), "the added line is not marked as the workbench speaking: " + added);
	assert(added.includes("list_files"), "the added line does not name the name the run wrote: " + added);
	// The finding result names a tool the search ranks for the name the run reached for; the claim holds - the added
	// line names a tool the finding answer named, not an empty answer. Which tool that is is the search's ranking, not
	// a fixed name.
	assert(/(agent_files|openspec|read_symbol|read_enclosing|bash|python|write|edit|read|journal)/.test(added), "the finding result named no tool and the added line named none either: " + added);
	// The added line carries the finding answer for the name the run reached for. The guard compares the names the
	// line names against the names that answer ranks, so the claim it holds - no name the finding answer did not
	// name - stands. Which names that answer ranks is the search's ranking, not a fixed set.
	const answer = findingAnswerOf(f.inventory.registered, "list_files");
	const rankedNames = (answer.tools || []).slice().sort();
	const reported = f.inventory.registered.map((row) => row.name).filter((name) => added.includes(name)).sort();
	assert.deepEqual(reported, rankedNames, "the added line named a tool the finding answer did not name: " + JSON.stringify({ reported, rankedNames }) + " in " + added);
});
// Row 2.4 of one-finding-door-answers-a-wrong-or-missing-tool-call: the two answers stay where no work ran. Both
// fixtures are quoted from calls measured in this machine's own process on 2026-12-02: a script that ran bash and
// then wrote a call the harness refused (its answer lists "bash (ok), find_tool (error)"), and a script that
// caught a refusal or a missing name and printed it in an answer that completed.
const REFUSAL_BESIDE_WORK = 'Script error:\nError: Validation failed for tool "find_tool":\n  - query: missing\n\nReceived arguments:\n{\n  "action": "surfase"\n}\n\nTool calls made before the failure (they are not undone): bash (ok), find_tool (error)';
const MISSING_NAME_BESIDE_WORK = 'Script error:\nTypeError: tools.list_files does not exist. ALL_TOOLS lists every tool; searchTools(query) finds tools by topic. Check for a member with "list_files" in tools.\n    at <anonymous> (codemode.js:4:17)\n\nTool calls made before the failure (they are not undone): bash (ok)';
const REFUSAL_QUOTED_IN_LIVING_ANSWER = 'Script completed\nWall time 1.1 seconds\nOutput:\n\nREFUSED => Validation failed for tool "openspec":\n  - change: missing\n\nReceived arguments:\n{}\n';
const MISSING_NAME_QUOTED_IN_LIVING_ANSWER = 'Script completed\nWall time 0.6 seconds\nOutput:\n\nBOGUS NAME => tools.list_files does not exist. ALL_TOOLS lists every tool; searchTools(query) finds tools by topic. Check for a member with "list_files" in tools.\n';

test("a refusal beside work that ran, and one quoted in a living answer, gain no line (2.4)", async () => {
	const f = refusingHarness();
	const ranAndFaulted = await f.advice(resultOf(REFUSAL_BESIDE_WORK, true));
	assert.equal(ranAndFaulted, undefined, "the shape was written beside a script whose call got through: " + JSON.stringify(ranAndFaulted));
	const quoted = await f.advice(resultOf(REFUSAL_QUOTED_IN_LIVING_ANSWER, false));
	assert.equal(quoted, undefined, "a refusal quoted inside a living answer was answered as a dead call: " + JSON.stringify(quoted));
});

test("a missing name beside work that ran, and one quoted in a living answer, gain no line (2.4)", async () => {
	const f = missingNameHarness();
	const ranAndFaulted = await f.advice(resultOf(MISSING_NAME_BESIDE_WORK, true));
	assert.equal(ranAndFaulted, undefined, "the finding result was written beside a script that had already run a call: " + JSON.stringify(ranAndFaulted));
	const quoted = await f.advice(resultOf(MISSING_NAME_QUOTED_IN_LIVING_ANSWER, false));
	assert.equal(quoted, undefined, "a missing name quoted inside a living answer was answered as a dead script: " + JSON.stringify(quoted));
});

// Row 3.2 of a-repl-door-the-codemode-block-names, decision 4: the parse-failure advice line works under the REPL
// door, which answers under the tool name codemode. The REPL door's dead cell carries node's own frame for the
// cell file in place of the built-in wrapper's "Script error:" prefix - measured 2026-12-18 in the vendored
// runtime (a cell of "const = ;" answered isError with the frame opening the text and the parser's complaint
// beside it). The same advice line the built-in door's calls receive, and the journal names the call.
//
// Red first: the guard reads only the built-in wrapper's prefix, so the REPL door's dead cell gained no line.

const REPL_DEAD_CELL = "/tmp/repl-fixture/pi-repl-cell-1.mjs:1\nconst = ;\n      ^\n\nSyntaxError: Unexpected token '='\n    at makeContextifyScript (node:internal/vm:194:14)\n    at REPLServer.REPLEval [as eval] (node:repl:692:19)";
const REPL_FAULTED_CELL = "/tmp/repl-fixture/pi-repl-cell-1.mjs:3\nfoo()\n    ^\n\nTypeError: foo is not a function\n    at REPLServer.REPLEval [as eval] (node:repl:692:19)";
const REPL_QUOTED_COMPLAINT = "Script completed\nWall time 0.4 seconds\nOutput:\n\nQUOTED => pi-repl-cell-1.mjs:1\nSyntaxError: something in the cell under test\n";

test("a cell under the REPL door that never parsed comes back with the advice line and the journal names the call (3.2)", async () => {
	const f = harness();
	const out = await f.advice(resultOf(REPL_DEAD_CELL, true));
	assert(out && Array.isArray(out.content), "the REPL door's dead cell came back exactly as broken as it arrived: " + JSON.stringify(out));
	const added = String(out.content[out.content.length - 1].text || "");
	assert(added === SCRIPT_PARSE_ADVICE_LINE, "the REPL door's dead cell did not receive the same advice line the built-in door's calls receive: " + added);
	assert(f.logs.some((line) => line.includes("script never parsed") && line.includes("c1")), "the journal does not name the call under the REPL door: " + f.logs.join(" | "));
});

test("a cell under the REPL door that ran and faulted, and a complaint quoted in a living answer, gain no line (3.2)", async () => {
	const f = harness();
	const faulted = await f.advice(resultOf(REPL_FAULTED_CELL, true));
	assert.equal(faulted, undefined, "a REPL cell that ran and faulted was annotated as if it had not parsed: " + JSON.stringify(faulted));
	const quoted = await f.advice(resultOf(REPL_QUOTED_COMPLAINT, false));
	assert.equal(quoted, undefined, "a parser's complaint quoted inside a living answer under the REPL door was treated as a dead cell: " + JSON.stringify(quoted));
});
