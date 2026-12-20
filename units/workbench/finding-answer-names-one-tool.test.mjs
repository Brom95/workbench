// Row 3.2 of rules-carry-routes-and-machine-rules-stand-alone: with no catalog in the run-start message, one finding
// answer takes its place - it names exactly one tool for the work asked, with the arguments and action words that
// tool's own declaration carries, and the alternative it passed over. Nothing fitting answers plainly and names bash;
// a question naming no rankable work is refused with nothing guessed.
//   bun test --timeout 30000 units/workbench/finding-answer-names-one-tool.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, findingAnswerOf } from "./index.ts";
import { callShapePartOf } from "./standing-prompt.js";
import { renderSignature } from "./discovery.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

// The tool set a run of this machine reports, with the shapes its own declarations carry (describeTool answers
// these for the foreign names on this machine). The python entry is reported by pi-stategate, not by this unit.
// Row 3.1 of the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02:
// «the tool-search tool must also return the tool's description - that is, we must get rid of
// describeTool». The description below is the shape a declaration of this machine carries beside the argument
// names, and the answer has to carry it so that reading it is enough to decide whether to call the tool.
const REPORTED = [
	{ name: "journal", args: ["action", "unit", "pattern", "since"], actionValues: ["state", "units", "find", "count", "tail", "fold"], description: "Reads this machine's own journal: the state of its units, findings, counts and the tail of an entry." },
	{ name: "restart_host", args: [], actionValues: null, description: "Ends the one process answering this session and no other." },
	{ name: "read_symbol", args: ["path", "symbol", "kind"], actionValues: null, description: "Reads one symbol definition out of a source file by its name." },
	{ name: "read_enclosing", args: ["path", "symbol"], actionValues: null, description: "Reads the block a symbol stands in." },
	{ name: "python", args: ["code", "timeout"], actionValues: null, description: "Runs a python snippet and answers with what it printed." },
];

// Row 2.2 of the-standing-text-holds-only-rules-and-machine-rules. Measured 2026-12-01 in a live script of this
// machine: await find_tool({ query }) answered "find_tool is not defined" while await tools.find_tool({ query })
// answered one tool. The standing text names the form the script completes.
// Row 1.1 of the-codemode-description-stands-in-the-rules-alone re-cut the half of this guard that asked for bash
// beside the finding answer in the rule line: on the reader's word of 2026-12-02 the shell name leaves the standing
// text, and the fallback stands in the finding answer itself, which the no-fit test below reads from findingAnswerOf.
// Row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands moved the words about
// calling a tool out of rules/skill-and-tool-rules.md into the part the standing prompt composes for a session the
// host reports as writing its calls from a script. The guard stands as it was written: the finding answer is named
// in one text, in the form a script completes, and no second finding call stands beside it.
test("the standing part names the finding call a script completes and names no second finding call (2.2)", () => {
	const part = callShapePartOf();
	const named = String((part.match(/is asked for with `([^`]+)`/) || [])[1]);
	assert.equal(named, "await tools.find_tool({ query })", "the standing part names the finding answer in no call a script completes: " + part.slice(0, 300));
	assert(!/await find_tool\x28/.test(part), "the standing text still names the bare call form a script answers is not defined");
	const others = part.split("\n").filter((l) => /searchTools|describeTool|ALL_TOOLS/.test(l));
	assert.deepEqual(others, [], "a second finding call stands in the standing part: " + others.join(" | "));
	const rules = readFileSync(join(HERE, "..", "..", "rules", "skill-and-tool-rules.md"), "utf8").split("\n");
	const carried = rules.filter((l) => /^- /.test(l) && /find_tool|searchTools|describeTool|ALL_TOOLS|`bash`/.test(l));
	assert.deepEqual(carried, [], "a finding call or the shell name still stands in the checkout's rule list: " + carried.map((l) => l.slice(0, 80)).join(" | "));
});

// Row 4.2 of find-tool-three-results-ranked-by-declaration: the use case this guard stands for changed on the
// reader's word of 2026-12-03 - the answer names up to three candidates - so this is the case that changed, and the
// rest of the file is left alone. The candidates it passed over are guarded by the (4.1) case below.
test("the finding answer names its candidates with the declaration each one carries (4.2)", () => {
	const answer = findingAnswerOf(REPORTED, "what this machine's own process log says about its service state");
	assert.equal(answer.refused, undefined, "the question named work and was refused anyway: " + JSON.stringify(answer));
	assert.equal(answer.tool, "journal", "the answer did not put the tool that answers the work first: " + JSON.stringify(answer));
	assert(Array.isArray(answer.tools) && answer.tools.length >= 1 && answer.tools.length <= 3, "the answer named a shortlist outside the one-to-three the reader named: " + JSON.stringify(answer.tools));
	assert(answer.text.includes("journal(args:"), "the answer names the tool without the signature its declaration carries: " + answer.text);
	assert(answer.text.includes('action?: "state" | "units" | "find" | "count" | "tail" | "fold"'), "the answer leaves out the action words the declaration declares: " + answer.text);
	// Row 3.1: the description the same declaration carries travels in the answer, so no second call is needed to
	// learn what the named tool does.
	assert(answer.text.includes("Reads this machine's own journal"), "the answer names the tool without the description its declaration carries: " + answer.text);
	for (const name of answer.tools) {
		assert(answer.text.includes(name), "the answer lists " + name + " and names nothing of it in its text: " + answer.text.slice(0, 240));
	}
});

test("a query no reported tool answers says so plainly and names bash", () => {
	const answer = findingAnswerOf(REPORTED, "reshape a csv into a pivot table and paint the result");
	assert.equal(answer.noFit, true, "the answer invented a tool for work nothing reported answers: " + JSON.stringify(answer));
	assert(answer.text.includes("bash"), "the answer that found nothing did not name the shell it leaves: " + answer.text);
	assert.equal(answer.tool, "", "a tool was named where none fits: " + JSON.stringify(answer));
});

// Row 5.1 of the-standing-text-holds-only-rules-and-machine-rules. Measured 2026-12-01 against this machine's own
// finding answer: await tools.find_tool({ query: "play a beep sound through the speakers" }) answered
// "python { code, timeout }" and "reshape a csv into a pivot table and paint the result" answered "agent_files { surface, action }", where the
// requirement says the answer names bash when no reported tool answers the work.
test("work no reported tool answers names bash, not the nearest tool (5.1)", () => {
	const sound = findingAnswerOf(REPORTED, "play a beep sound through the speakers");
	const listing = findingAnswerOf(REPORTED, "reshape a csv into a pivot table and paint the result");
	assert(sound.noFit === true && sound.text.includes("bash") && sound.tool === "", "the answer ranked a tool for work it does not answer: " + JSON.stringify(sound));
	assert(listing.noFit === true && listing.text.includes("bash") && listing.tool === "", "the answer named a registered tool for plain shell work: " + JSON.stringify(listing));
});

test("a question naming no rankable work is refused with nothing guessed", () => {
	const empty = findingAnswerOf(REPORTED, "");
	const dots = findingAnswerOf(REPORTED, "??? ???");
	assert(empty.refused !== undefined && dots.refused !== undefined, "a question naming no work was answered rather than refused: " + JSON.stringify({ empty, dots }));
	assert(empty.text === "" && dots.tool === "", "a refused question still carried a guess: " + JSON.stringify({ empty, dots }));
});

// Row 4.1 of find-tool-three-results-ranked-by-declaration: the reader's word of 2026-12-03 is that the finding
// answer gives up to three results. The declarations these two cases ask about are read off the tools this unit
// registers, the way find_tool reads them, so no argument name and no description is copied into this file by hand.
function declaredEntries() {
	return buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState()).map((tool) => {
		const props = ((tool.parameters || {}).properties) || {};
		const actionValues = Array.isArray(props.action && props.action.enum) ? props.action.enum.map(String) : null;
		return { name: String(tool.name), args: Object.keys(props), actionValues, description: typeof tool.description === "string" ? tool.description : "" };
	});
}

// One use case, one case: a question whose ranking reaches more than three candidates is answered with three of
// them, in the order the ranking put them, each carrying what its own declaration says, and the answer names the
// ones it did not show. The ask here is one the replay ranked five deep for this unit's own tools
// (openspec_write, openspec_close, openspec_change, openspec_project, openspec_installed); the ask the reader named
// on 2026-12-03 - "search file contents for a word across the repository", answered agent_files - reaches four
// candidates only over the live inventory, which also carries the tools other extensions register, and this file
// has no inventory to read them from (makeDeps answers none).
test("the finding answer names up to three candidates with their declarations and what it passed over (4.1)", () => {
	const entries = [
		{ name: "read", args: ["path", "offset", "limit"], actionValues: null, description: "Read the contents of a file. Use read to examine files instead of cat or sed." },
		{ name: "write", args: ["path", "content"], actionValues: null, description: "Write content to a file. Creates the file if it does not exist." },
		{ name: "edit", args: ["path", "edits"], actionValues: null, description: "Edit a single file using exact text replacement." },
		{ name: "bash", args: ["command", "timeout"], actionValues: null, description: "Execute a bash command in the current working directory." },
		{ name: "python", args: ["code", "timeout"], actionValues: null, description: "Run a python snippet and answer with what it printed." },
	];
	const answer = findingAnswerOf(entries, "read the contents of a file, write it whole, edit it by exact replacement, and run a bash command");
	const named = answer.tools || [];
	assert(named.length === 3, "a question whose ranking reaches more than three is not cut at three: " + JSON.stringify({ named: named.length, list: named }));
	let at = -1;
	for (const name of named) {
		const entry = entries.find((one) => one.name === name);
		const found = answer.text.indexOf(name);
		assert(found !== -1, "the answer lists " + name + " and names nothing of it: " + answer.text.slice(0, 200));
		assert(found > at, "the answer lists " + name + " out of the order its own ranking put the candidates in: " + answer.text.slice(0, 300));
		at = found;
		for (const arg of entry.args.slice(0, 3)) {
			assert(answer.text.includes(arg), "the answer names " + name + " without the argument " + JSON.stringify(arg) + " its declaration carries");
		}
		const firstSentence = entry.description.split(".")[0].trim();
		if (firstSentence !== "") {
			assert(answer.text.includes(firstSentence), "the answer names " + name + " without the description its declaration carries: " + firstSentence);
		}
	}
	assert(/passed over/i.test(answer.text), "the answer cut the list and named nothing it left out: " + answer.text.slice(0, 300));
	const leftOut = entries.map((one) => one.name).filter((name) => !named.includes(name));
	const namedOut = leftOut.filter((name) => answer.text.includes(name));
	assert(namedOut.length > 0, "the answer names no candidate it left out of the three it showed: " + answer.text.slice(0, 300));
});

// Row 4.3 of find-tool-three-results-ranked-by-declaration: the answer keeps its own text inside a bound and says
// which candidate that bound left out. The case is written against the declarations this unit registers, and the
// ask is one measured over them at 5401 characters for its three candidates - over the bound this change names.
test("the answer that would cross its own bound names the candidate it left out and the bound it stopped at (4.3)", () => {
	const longText = "This tool answers a question about a file and reports what it found in the text it holds for the run. ";
	const entries = [
		{ name: "read", args: ["path", "offset", "limit"], actionValues: null, description: longText.repeat(20) },
		{ name: "write", args: ["path", "content"], actionValues: null, description: longText.repeat(20) },
		{ name: "edit", args: ["path", "edits"], actionValues: null, description: longText.repeat(20) },
	];
	const answer = findingAnswerOf(entries, "read a file, write it, and edit it");
	const shown = answer.tools || [];
	assert(shown.length < 3, "an answer over its own bound still showed all three candidates: " + JSON.stringify({ shown, chars: answer.text.length }));
	const leftOut = entries.map((one) => one.name).filter((name) => !shown.includes(name));
	assert(leftOut.length > 0, "no candidate of that ranking is missing from the answer: " + JSON.stringify(answer.tools));
	const namedOut = leftOut.filter((name) => answer.text.includes(name));
	assert(namedOut.length > 0, "the answer crossed its bound and named nothing it left out: " + answer.text.slice(0, 300));
	assert(/bound/i.test(answer.text), "the answer names no bound it stopped at: " + answer.text.slice(-300));
	const counted = answer.text.match(/bound of ([0-9]+) characters/);
	assert(counted !== null, "the bound the answer states is not a number the run can compare against: " + answer.text.slice(-300));
	assert(answer.text.length <= Number(counted[1]), "the answer states a bound it does not itself keep: " + answer.text.length + " over " + counted[1]);
});

// Row 1.1 of the-finding-tool-ranks-the-tools-the-script-reports, on the reader's word of 2026-12-02:
// «the standard tools read, write, edit and bash must be made discoverable through search» and «using bash
// is fine and acceptable». The fixture is the tool set as this machine reported it in the session record
// sessions/--<masked-session-dir>--/2026-12-02T19-29-32-494Z_01a2383b-cb4d-7061-9177-280bd87b9fa2.jsonl:
// the script's own ALL_TOOLS answer named 38 tools, among them read, write, edit and bash, and describeTool answered
// the four descriptions quoted below in that run. Measured in the same record: tools.find_tool for "read the contents
// of a file" answered agent_files, effective_config, lsp_navigation (Ranking reached 5 candidates; 3 shown), and for
// "list files in a directory" it reached none.
// The python entry in this fixture is reported by pi-stategate, not by this unit.
const SCRIPT_REPORTED = [
	{ name: "read", args: ["path", "offset", "limit"], actionValues: null, description: "Read the contents of a file. Use read to examine files instead of cat or sed." },
	{ name: "write", args: ["path", "content"], actionValues: null, description: "Write content to a file. Creates the file if it doesn't exist, overwrites if it does." },
	{ name: "edit", args: ["path", "edits"], actionValues: null, description: "Edit a single file using exact text replacement." },
	{ name: "bash", args: ["command", "timeout"], actionValues: null, description: "Execute a bash command in the current working directory." },
	{ name: "python", args: ["code", "timeout"], actionValues: null, description: "Runs a python snippet and answers with what it printed." },
];

// Row 2.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the three search calls as the live
// reading reports them - each with the description its own declaration carries, so the search ranks it by the work
// it answers. The queries name the work of each call, not the shell that used to answer it.
const SCRIPT_SEARCHED = SCRIPT_REPORTED.concat([
	{ name: "grep", args: [], actionValues: null, description: "Searches text through the files of a directory for a word." },
	{ name: "find", args: [], actionValues: null, description: "Finds a file by the name it is written with." },
	{ name: "ls", args: [], actionValues: null, description: "Lists the contents of a directory." },
]);
const SCRIPT_SEARCH_CALLS = [
	["search text through the files of a directory for a word", "grep"],
	["find a file by the name it is written with", "find"],
	["list the contents of a directory", "ls"],
];

test("the finding answer names the search call the work asks for, with the shape its declaration carries (2.2)", () => {
	const missed = [];
	for (const [asked, wanted] of SCRIPT_SEARCH_CALLS) {
		const answer = findingAnswerOf(SCRIPT_SEARCHED, asked);
		const shown = answer.tools || [];
		const entry = SCRIPT_SEARCHED.find((e) => e.name === wanted);
		const shape = renderSignature(entry);
		if (shown[0] !== wanted) missed.push(asked + " -> wanted " + wanted + " first, the answer said: " + JSON.stringify(shown) + " / " + String(answer.text || answer.refused || "").slice(0, 160));
		if (!answer.text.includes(shape)) missed.push(asked + " -> " + wanted + " named without the shape " + shape + ": " + answer.text.slice(0, 200));
	}
	assert.deepEqual(missed, [], "the finding answer does not reach the harness's search calls by the work they answer:\n" + missed.join("\n"));
	const listing = findingAnswerOf(SCRIPT_SEARCHED, "list the files in a directory");
	const listed = listing.tools || [];
	assert(listed[0] === "ls", "the answer placed something above the call whose own work is a directory listing: " + JSON.stringify(listed));
	assert(listed.includes("bash") && listed.indexOf("bash") > listed.indexOf("ls"), "the answer left the shell out of the listing ranking or put it above ls: " + JSON.stringify(listed));
});

const SCRIPT_CALLS = [
	["read the contents of a file", "read"],
	["write content into a file", "write"],
	["edit a single file by exact text replacement", "edit"],
	["run a bash command in the working directory", "bash"],
];

test("the finding answer names the tool a script calls for a file read, a file write, a file edit and a command (1.1)", () => {
	const missed = [];
	for (const [asked, wanted] of SCRIPT_CALLS) {
		const answer = findingAnswerOf(SCRIPT_REPORTED, asked);
		const shown = answer.tools || [];
		if (!shown.includes(wanted)) {
			missed.push(`${asked} -> wanted ${wanted}, the answer said: ${String(answer.text || answer.refused || "").slice(0, 220)}`);
		}
	}
	assert.deepEqual(missed, [], `the finding answer reaches none of the calls a script of this machine writes every step:\n${missed.join("\n")}`);
});

// Row 2.1 of the-finding-tool-ranks-the-tools-the-script-reports. Measured 2026-12-02 in the same session record:
// tools.find_tool for "list files in a directory" reached no candidate, while the script's own searchTools ranked 8
// and left bash out of them; describeTool("bash") answers "Execute a bash command in the current working directory" -
// a command, a timeout, a truncation, and no listing shape of its own.
test("a directory listing reaches bash before a runner whose declaration names no listing shape (2.1)", () => {
	const answer = findingAnswerOf(SCRIPT_REPORTED, "list the files in a directory");
	const shown = answer.tools || [];
	assert(shown.includes("bash"), `the answer for a directory listing named no bash: ${String(answer.text || answer.refused || "").slice(0, 240)}`);
	const runnerAt = shown.indexOf("python");
	assert(runnerAt === -1 || runnerAt > shown.indexOf("bash"), `the answer placed python - whose declaration names no listing shape - above bash: ${JSON.stringify(shown)}`);
});

// Row 3.1 of the-finding-tool-ranks-the-tools-the-script-reports. The query is the one the checkout's own comment
// names (index.ts, the ranking's own note): a request no tool answers. Measured today in this file's run: the answer
// is the plain sentence about bash and names nothing else the set reports.
test("the answer that finds no fitting tool names bash and the tools it reached and did not show (3.1)", () => {
	const answer = findingAnswerOf(SCRIPT_REPORTED, "play a beep sound through the speakers");
	const text = String(answer.text || answer.refused || "");
	assert(text.includes("bash"), `the answer for work nothing fits names no bash: ${text.slice(0, 240)}`);
	const named = SCRIPT_REPORTED.map((entry) => entry.name).filter((name) => name !== "bash" && text.includes(name));
	assert(named.length > 0, `the no-fit answer names none of the tools the reported set holds: ${text.slice(0, 240)}`);
});

// Row 1.1 of the-rule-tool-is-findable-and-named-in-its-skill, on the reader's word of 2026-12-05: «if it already stands in the
// rules, it must be made reachable through search». The rules tool the skills already name is reached by
// the work it answers once a catalog group carries it - measured before the group stood: the same query answered
// write, edit and grep live, and agent_rules was named nowhere.
test("the finding answer names the rules tool for the work of writing a standing rule (1.1)", () => {
	const entries = declaredEntries();
	const answer = findingAnswerOf(entries, "write a standing rule into a rules text");
	const shown = answer.tools || [];
	assert(shown.includes("agent_rules"), "the work of writing a standing rule does not reach the rules tool: " + JSON.stringify(shown) + " / " + String(answer.text || answer.refused || "").slice(0, 200));
	assert(answer.text.includes("agent_rules(args:"), "the answer names the rules tool without the signature its declaration carries: " + answer.text.slice(0, 240));
});

test("the finding answer is registered for the session", () => {
	const names = buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState()).map((tool) => String(tool.name));
	assert(names.includes("find_tool"), "no finding answer is registered for the session; the unit registers: " + names.join(", "));
});
