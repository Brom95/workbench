// units/workbench/standing-prompt-carries-call-shape.test.mjs - the composed standing text carries one part naming
// the shape of a tool call written from a script.
// Row 4.1 of the-standing-prompt-carries-the-call-shape-when-codemode-stands. Red first is this machine's own composed
// greeting: composeStandingPrompt returns the ## Rules heading, the two marked rules blocks and the working-directory
// line (units/workbench/standing-prompt.js:31-42) and nothing beside them, so the part this row names is absent.
//
// Run: bun test --timeout 30000 units/workbench/standing-prompt-carries-call-shape.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { callShapePartOf, standingPromptReplacement } from "./standing-prompt.js";
import { RULES_MARK_OPEN, RULES_MARK_CLOSE, baseCallMismatchOf } from "./kernel.js";

const READER_RULES = "- **A rule of the reader.** The reader's own rule, as it stands in his text.\n";
// The machine rules text of the fixture carries its catalogue line and no line about writing a call from a script -
// which is what row 2.1 of this change leaves behind (rules/skill-and-tool-rules.md line 42 retired).
const MACHINE_RULES = "- **Writing code.** The order a run walks before it writes stands in the working-with-code skill at ~/.pi/agent/skills/working-with-code/SKILL.md.\n";

function fixtureHome() {
	const home = join(tmpdir(), "standing-call-shape-home");
	mkdirSync(home, { recursive: true });
	writeFileSync(join(home, "RULES.md"), READER_RULES);
	writeFileSync(join(home, "MACHINE_RULES.md"), MACHINE_RULES);
	return home;
}

async function composedOn(mode) {
	const home = fixtureHome();
	const logs = [];
	const deps = makeDeps({ cwd: () => home, dataHome: () => home, agentHome: () => home, log: (line) => { logs.push(String(line)); }, sessionMode: () => mode });
	const event = { systemPromptOptions: { skills: [], contextFiles: [], cwd: home } };
	const outcome = await standingPromptReplacement(deps)(event);
	return { text: String(event.systemPromptOptions.forceSystemPrompt || ""), logs, outcome, home };
}

const CALL_SHAPE_MARK = "## Writing a call from a script";

function blocksOf(text) {
	const open = text.indexOf(RULES_MARK_OPEN);
	const close = text.lastIndexOf(RULES_MARK_CLOSE);
	return open === -1 || close === -1 ? "" : text.slice(open, close + RULES_MARK_CLOSE.length);
}

test("a host that answers nothing about its own tool mode is met with no call-shape part, and the log names the reading it went on", async () => {
	const { text, logs } = await composedOn("");
	assert.notEqual(text, "", "no standing text was composed at all, so the mode reading was not the thing that stopped the part");
	assert.equal(text.indexOf(CALL_SHAPE_MARK), -1, "the composed text carries the call-shape part for a host that reported no mode: " + text.slice(0, 300));
	const named = logs.filter((line) => line.includes("no call-shape part composed"));
	assert.equal(named.length, 1, "the composition logged nothing about the missing part: " + JSON.stringify(logs.slice(-3)));
	assert.ok(/answered nothing about its own tool mode/.test(named[0]), "the log does not name the reading it went on: " + named[0]);
});

test("a host reporting plain-tools is met with no call-shape part, and the log names the mode it reported", async () => {
	const { text, logs } = await composedOn("on");
	assert.notEqual(text, "", "no standing text was composed for a plain-tools host");
	assert.equal(text.indexOf(CALL_SHAPE_MARK), -1, "the call-shape part stands in a plain-tools greeting: " + text.slice(0, 300));
	const named = logs.filter((line) => line.includes("no call-shape part composed"));
	assert.equal(named.length, 1, "the composition logged nothing about the mode it read: " + JSON.stringify(logs.slice(-3)));
	assert.ok(named[0].includes("plain-tools") || named[0].includes("\"on\""), "the log does not name the mode the host reported: " + named[0]);
});

test("the call-shape part stands once, outside both marked rules blocks", async () => {
	const { text } = await composedOn("only");
	const blocks = blocksOf(text);
	const outside = text.replace(blocks, "");
	assert.equal(outside.split(CALL_SHAPE_MARK).length - 1, 1, "the composed text carries the call-shape part a second time, or not at all: " + outside.slice(0, 300));
	assert.equal(text.slice(0, text.indexOf(CALL_SHAPE_MARK)).indexOf(CALL_SHAPE_MARK), -1, "the part stands inside a rules block instead of beside it");
	assert.ok(blocks.length > 0 && text.indexOf(CALL_SHAPE_MARK) > blocks.length - 1, "the part does not stand after the marked rules blocks: " + text.slice(0, 200));
});

// Row 1.3 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the composition weighs the base calls
// it names against the calls the process reports, and a mismatch reaches the machine's own log while the composed
// text stays one text.
const BASE_NAMES_FOR_FIXTURE = ["bash", "read", "write", "edit", "python", "grep", "find"];
const MISSING_MARK = "base call named without the process reporting it";

test("the reading answers a base call the session was not given (1.3)", () => {
	assert.equal(typeof baseCallMismatchOf, "function", "kernel.js answers no baseCallMismatchOf(part, reportedNames)");
	const part = callShapePartOf();
	assert.deepEqual(baseCallMismatchOf(part, BASE_NAMES_FOR_FIXTURE), ["ls"], "the reading left a base call the fixture does not report unnamed: " + JSON.stringify(baseCallMismatchOf(part, BASE_NAMES_FOR_FIXTURE)));
	assert.deepEqual(baseCallMismatchOf(part, BASE_NAMES_FOR_FIXTURE.concat(["ls"])), [], "every base call is reported, so the reading named something: " + JSON.stringify(baseCallMismatchOf(part, BASE_NAMES_FOR_FIXTURE.concat(["ls"]))));
	assert.deepEqual(baseCallMismatchOf(part, []), [], "a bare name that is no call of the part reached the answer: " + JSON.stringify(baseCallMismatchOf(part, [])));
});

test("the composition names the base call the process does not report in its own log and still composes one text (1.3)", async () => {
	const home = fixtureHome();
	const logs = [];
	const deps = makeDeps({
		cwd: () => home,
		dataHome: () => home,
		agentHome: () => home,
		log: (line) => { logs.push(String(line)); },
		sessionMode: () => "only",
		sessionToolInventory: () => ({ registered: BASE_NAMES_FOR_FIXTURE.map((name) => ({ name })), declared: ["codemode"] }),
	});
	const event = { systemPromptOptions: { skills: [], contextFiles: [], cwd: home } };
	await standingPromptReplacement(deps)(event);
	const text = String(event.systemPromptOptions.forceSystemPrompt || "");
	const named = logs.filter((line) => line.includes(MISSING_MARK));
	assert.equal(named.length, 1, "the composition logged nothing about the base call the process does not report: " + JSON.stringify(logs.slice(-3)));
	assert.ok(/\bls\b/.test(named[0]), "the log did not name the call it weighed: " + named[0]);
	assert.equal(text.split("await tools.ls(").length - 1, 1, "the composition trimmed the part or stated it twice instead of logging the mismatch: " + (text.split("await tools.ls(").length - 1));
});

// Row 1.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the part names the calls a script of
// this machine writes on nearly every turn, each in the form a script writes it.
const BASE_CALL_MARKS = ["tools.bash({", "tools.read({", "tools.write({", "tools.edit({", "tools.python({", "tools.grep({", "tools.find({", "tools.ls({"];

test("the composed part names the machine's base calls in the form a script writes them", async () => {
	const { text } = await composedOn("only");
	const at = text.indexOf(CALL_SHAPE_MARK);
	assert.notEqual(at, -1, "no call-shape part was composed for a script-call host");
	const missing = BASE_CALL_MARKS.filter((mark) => !text.slice(at).includes(mark));
	assert.deepEqual(missing, [], "the composed part names no call for: " + missing.join(", ") + " -> " + text.slice(at, at + 400));
});

test("the composed standing text carries one part naming the shape of a call written from a script", async () => {
	const { text, home } = await composedOn("only");
	assert.notEqual(text, "", "nothing was composed - the composition left the prompt to the harness");
	const outside = text.replace(blocksOf(text), "");
	const heading = outside.indexOf("\n## ", outside.indexOf("## Rules") + 1);
	assert.notEqual(heading, -1, "the composed text carries no part beside the rules blocks naming the shape of a call from a script: " + JSON.stringify({ outside: outside.slice(0, 300), home }));
	const part = outside.slice(heading);
	for (const mark of ["async", "tools.<name>", "@options"]) {
		assert.notEqual(part.indexOf(mark), -1, "the composed part names no " + mark + ": " + part.slice(0, 300));
	}
});

// Row 1.1 of the-call-shape-holds-the-habits-the-session-paid-for: the session of 2026-12-05 paid a re-run for each of
// two frictions of its own making - a call's answer printed by a plain string conversion and read as [object Object],
// and a text search written as a pattern and refused for a brace and quotes the pattern reading did not escape. The
// reader's word of that day is that the description of codemode is this machine's and both habits stand. Red first:
// CALL_SHAPE_LINES carries neither sentence today.

test("the composed part states that a call's answer is a value the script prints (1.1)", async () => {
	const { text } = await composedOn("only");
	const at = text.indexOf(CALL_SHAPE_MARK);
	assert.notEqual(at, -1, "no call-shape part was composed for a script-call host");
	const part = text.slice(at);
	assert(part.includes("[object Object]") && part.includes("JSON.stringify"), "the part does not state that a call's answer is printed with serialization: " + part.slice(-400));
});

test("the composed part states a search for text a script carries is written with the literal flag (1.1)", async () => {
	const { text } = await composedOn("only");
	const at = text.indexOf(CALL_SHAPE_MARK);
	assert.notEqual(at, -1, "no call-shape part was composed for a script-call host");
	const part = text.slice(at);
	assert(part.includes("literal flag"), "the part does not state the literal search: " + part.slice(-400));
});
// Row 3.1 of a-repl-door-the-codemode-block-names, decision 4: the standing text gains the repl variant of the
// door description - the call shape, the memory bound and its reset notice, the per-cell timeout - while a session
// on on or only sees the description it sees today. The guarded write mechanism came out with
// the-repl-guard-comes-out (the reader's ruling of 2026-12-19), and the variant names no guarded surface. Every sentence
// of the variant is measured in the vendored core the door runs on: the cell's captured console (node-repl-child.mjs
// - the context's console arrives over IPC in exact call order, and the value a cell ends on carries no answer),
// the discovery globals (tools-proxy.mjs, DISCOVERY_GLOBALS), the 512 MiB bound (repl-memory.ts,
// DEFAULT_MAX_MEMORY_MIB), the 300 s cell timeout (node-repl.ts, DEFAULT_CELL_TIMEOUT_SECONDS, and the timeout
// answer names the bound and says the REPL state was preserved).
//
// Red first: composeStandingPrompt knows no repl variant - a repl session is met with the built-in door's
// description, whose envelope (one async call, 256 MB, @options bounds) misdescribes the door it runs under.

const REPL_DOOR_MARK = "REPL door";

test("a repl session is met with the repl door's description: call shape, memory bound and timeout (3.1)", async () => {
	const { text } = await composedOn("repl");
	const at = text.indexOf(REPL_DOOR_MARK);
	assert.notEqual(at, -1, "no repl door description was composed for a repl session: " + text.slice(0, 300));
	const part = text.slice(at);
	assert(/cell/.test(part) && /persistent/.test(part), `the repl door's call shape does not name the cell and the persistent REPL: ${part.slice(0, 400)}`);
	assert(part.includes("top-level await"), `the repl door's description does not carry top-level await: ${part.slice(0, 400)}`);
	assert(part.includes("512 MiB"), `the repl door's description does not carry the memory bound: ${part.slice(0, 400)}`);
	assert(/reset/.test(part), `the repl door's description does not carry the reset: ${part.slice(0, 400)}`);
	assert(part.includes("300 s"), `the repl door's description does not carry the per-cell timeout: ${part.slice(0, 400)}`);
	assert(!/guard/i.test(part), `the repl door's description names a guarded surface that came out with the-repl-guard-comes-out: ${part.slice(0, 400)}`);
});

test("the repl session is met with the built-in door's envelope nowhere in its text (3.1)", async () => {
	const { text } = await composedOn("repl");
	// "@options" left this list with the-codemode-door-honours-the-options-line (row 2.1): the marker is no longer
	// the built-in door's alone - the repl door teaches its own timeout_ms reading of it. The built-in envelope's
	// marks that stay exclusive are the ones below, among them the output field the repl door refuses by name.
	for (const mark of ["256 MB", "max_output_tokens", "body of one async call", "text(value)"]) {
		assert(!text.includes(mark), `the repl greeting carries the built-in door's ${mark}: ` + text.slice(0, 400));
	}
});

// Row 1.1 of the-cell-holds-its-own-processes: the cell's own reach is stateful, and the teaching stands in the
// repl text alone - a built-in codemode script runs stateless per call in the QuickJS sandbox, with no process
// surface. The measurement the sentences rest on stands in scratch/repl-held-process-pattern.mjs.

test("a repl session is taught that a process the cell spawns stands between calls (1.1)", async () => {
	const { text } = await composedOn("repl");
	assert(text.includes("stands in a variable the REPL keeps between"), `the repl greeting does not teach the held-process capacity: ` + text.slice(0, 400));
	assert(text.includes("a marker written after each command"), `the repl greeting does not name the wiring a held process needs: ` + text.slice(0, 400));
	assert(text.includes("A reset clears the"), `the repl greeting does not say what a reset does to the held processes: ` + text.slice(0, 400));
});

test("an only session is taught nothing of the held processes (1.1)", async () => {
	const { text } = await composedOn("only");
	assert(!text.includes("stands in a variable the REPL keeps"), `an only session was taught the held-process capacity: ` + text.slice(0, 400));
});

test("the repl session keeps the call discipline the machine's scripts write from (3.1)", async () => {
	const { text } = await composedOn("repl");
	assert(text.includes(CALL_SHAPE_MARK), "the repl greeting carries no call-shape part: " + text.slice(0, 300));
	for (const mark of ["tools.<name>", "literal flag", "[object Object]"]) {
		assert(text.includes(mark), `the repl greeting dropped the discipline's ${mark}: ` + text.slice(0, 300));
	}
});

test("an only session sees the description it sees today: the built-in envelope stands and no repl door part (3.1)", async () => {
	const { text } = await composedOn("only");
	assert.equal(text.indexOf(REPL_DOOR_MARK), -1, "an only session was met with the repl door part: " + text.slice(0, 300));
	for (const mark of ["256 MB", "@options", "body of one async call"]) {
		assert(text.includes(mark), `the only session lost the built-in door's ${mark}: ` + text.slice(0, 300));
	}
});

// The container framing (the reader's words of 2026-12-19): the repl variant teaches that work with the door's
// entities is work with containers of state that change - the agent chooses the container and with it the syntax its
// state is read and rewritten with - and that rewriting is the runtime's own property, not the door's rule. The
// built-in variant carries none of it and stays byte for byte what it was.
test("a repl session is taught the containers of state and the runtime's own rewriting (the reader's framing)", async () => {
	const { text } = await composedOn("repl");
	for (const mark of ["container of state", "chooses the container", "syntax its state is read and rewritten with", "interactive interpreter", "not the door's rule", "carry no bridge", "side by side"]) {
		assert(text.includes(mark), `the repl greeting dropped the container framing's ${mark}: ` + text.slice(0, 300));
	}
});

test("an only session is taught nothing of the containers of state - the framing stands in the repl variant alone", async () => {
	const { text } = await composedOn("only");
	assert(!text.includes("container of state"), "an only session was taught the container framing: " + text.slice(0, 300));
});
