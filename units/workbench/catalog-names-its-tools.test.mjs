// Rows 2.1-2.3 of a-run-reaches-a-tool-by-its-own-words, read against the catalog as it stands after row 3.1 of
// rules-carry-routes-and-machine-rules-stand-alone: the run-start message composes no catalog, and the catalog this
// guard reads is the one the finding answer is built from. It used to print an
// argument line copied by hand into TOOL_SHAPES, and the copy was wrong where it was wrong: openspec_write was
// named { action, change, row, files, notes }, and `row` is an argument that tool does not take. This guard reads
// the composed message against the declarations the process itself reports, so a line cannot say more than the
// tool declares and cannot leave out the action words the tool declares.
//
//   bun test --timeout 30000 units/workbench/catalog-names-its-tools.test.mjs
//
// Red first, run against a31244f in a worktree (the commit this change starts from): the guard answered
//   AssertionError: a catalog line names an argument the tool does not declare:
//   openspec_write names "row"; its declaration carries action, kind, capability, content, ...
// and named the tools whose declaration offers an action vocabulary while their line named none.

import test from "node:test";
import assert from "node:assert/strict";
import { buildTools, makeDeps, makeWorkState, catalogShape, toolCatalog, findingAnswerOf } from "./index.ts";

// The declarations this process reports for its own tools, read off the tools themselves rather than copied.
function declaredShape(tool) {
	const params = (tool && tool.parameters) || {};
	const props = params.properties || {};
	const actions = props.action && Array.isArray(props.action.enum) ? props.action.enum.map(String) : null;
	return { name: String(tool.name), args: Object.keys(props), actionValues: actions };
}

const ours = buildTools(makeDeps({ log: () => {} }), makeWorkState()).map(declaredShape);
// Tools another extension registers, with the parameters this session's own prompt carries for them: web
// search, the file writer, the search calls, and python reported by pi-stategate (code, timeout). None declares an action.
// Row 2.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the harness's own search calls, with
// the parameter lists read off its own declarations (pi 1.8.0, dist/core/tools/grep.js:11-21, find.js:18-24,
// ls.js:8-11). The live reading hands this process their names with no parameter list at all, which is the second
// half of the guard below.
const SEARCH_NAMES = ["grep", "find", "ls"];
const foreign = [
	{ name: "web_search", args: ["query", "maxResults", "timeoutMs"], actionValues: null, declared: true },
	{ name: "write", args: ["path", "content"], actionValues: null, declared: true },
	{ name: "python", args: ["code", "timeout"], actionValues: null, declared: true },
	{ name: "grep", args: ["pattern", "path", "glob", "ignoreCase", "literal", "context", "limit"], actionValues: null, declared: true },
	{ name: "find", args: ["pattern", "path", "limit"], actionValues: null, declared: true },
	{ name: "ls", args: ["path", "limit"], actionValues: null, declared: true },
];
const fixture = [...ours, ...foreign];
const message = toolCatalog(fixture).join("\n");
const names = fixture.map((t) => t.name);

// One tool's printed fragment: the text of a catalog line from its name to the next tool name it shares the
// line with. A tool named in no catalog line prints nothing and is reported as absent.
// A name is found where it stands as a name of its own - not inside a longer one: "write" must not match
// inside "openspec", which is how this guard first reported a tool that no line names at all.
// Row 2.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the shape a line prints names its
// arguments inside braces, and there an action word can read as another tool's name - find_tool's own line names
// "action: find | surface | offer | place" beside the call named `find`. A name that stands inside a brace region
// is an argument or an action word, not the next tool of the line.
function braceSpansOf(line) {
	const spans = [];
	let start = -1;
	for (let at = 0; at < line.length; at += 1) {
		if (line[at] === "{") { if (start === -1) start = at; continue; }
		if (line[at] === "}" && start !== -1) { spans.push([start, at]); start = -1; }
	}
	return spans;
}

function nameAt(line, name, from) {
	const re = new RegExp("(?:^|[,;\\s])" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=[ ,{]|$)", "g");
	re.lastIndex = from;
	const spans = braceSpansOf(line);
	for (let m = re.exec(line); m; m = re.exec(line)) {
		if (!spans.some((span) => m.index > span[0] && m.index < span[1])) return m.index;
	}
	return -1;
}

function printedFragment(name) {
	for (const raw of message.split("\n")) {
		if (!raw.startsWith("- ")) continue;
		// Only the tool list of the line: the prose after it says what the group takes over, and a word of that
		// prose is not a tool being named. (It is how this guard first mistook "... what they write" for the
		// file writer.)
		const cut = raw.indexOf(" - replaces ");
		const line = cut >= 0 ? raw.slice(0, cut) : raw;
		const at = nameAt(line, name, 0);
		if (at < 0) continue;
		let end = line.length;
		for (const other of names) {
			if (other === name) continue;
			const pos = nameAt(line, other, at + name.length + 1);
			if (pos >= 0 && pos < end) end = pos;
		}
		return line.slice(at, end);
	}
	return null;
}

function printedArgs(fragment) {
	const m = fragment.match(/\{([^}]*)\}/);
	if (!m) return [];
	// "action: new | archive" names the argument `action`; the words after it belong to it. "{ no arguments }"
	// is a shape, not an argument.
	return m[1]
		.split(",")
		.map((s) => s.split(":")[0].trim())
		.filter((s) => s !== "" && s !== "no arguments");
}

test("a catalog line names no argument the tool does not declare (2.1-2.2)", () => {
	const wrong = [];
	for (const tool of fixture) {
		const fragment = printedFragment(tool.name);
		if (fragment === null) continue;
		for (const arg of printedArgs(fragment)) {
			if (!tool.args.includes(arg)) wrong.push(`${tool.name} names ${JSON.stringify(arg)}; its declaration carries ${tool.args.join(", ")} -> ${fragment.trim()}`);
		}
	}
	assert.deepEqual(wrong, [], `a catalog line names an argument the tool does not declare:\n${wrong.join("\n")}`);
});

test("a tool whose declaration offers an action vocabulary is named with it (2.1-2.2)", () => {
	const missing = [];
	for (const tool of fixture) {
		if (!tool.actionValues || !tool.actionValues.length) continue;
		const fragment = printedFragment(tool.name);
		if (fragment === null) { missing.push(`${tool.name} is in no catalog line at all`); continue; }
		const wanted = tool.actionValues.join(" | ");
		if (!fragment.includes(wanted)) missing.push(`${tool.name} declares action: ${wanted} but its line says ${JSON.stringify(fragment.trim())}`);
	}
	assert.deepEqual(missing, [], `the catalog hides an action vocabulary the declaration states:\n${missing.join("\n")}`);
});

test("every tool named in the catalog carries a shape or a stated reason (2.3)", () => {
	// A tool whose declaration the harness answers has no business carrying a hand-written shape: the line that
	// prints one for it is the drift this change closes. lens_diagnostic_mark answers no declaration until
	// pi_lens_activate_tools runs, and its line says so in words.
	const bare = fixture.filter((tool) => {
		const fragment = printedFragment(tool.name);
		return fragment !== null && !fragment.includes("{") && !/activated by /.test(fragment);
	}).map((tool) => tool.name);
	assert.deepEqual(bare, [], `catalog lines name a tool with no shape and no stated reason: ${bare.join(", ")}`);
});

test("the catalog composes the shape the declaration carries for the two names the row names (2.2)", () => {
	const writeLine = printedFragment("openspec") || "";
	const declared = ours.find((t) => t.name === "openspec");
	for (const arg of printedArgs(writeLine)) {
		assert(declared.args.includes(arg), `openspec_write line names ${arg}, which its declaration does not carry: ${writeLine.trim()}`);
	}
	const surface = printedFragment("agent_files") || "";
	const surfaceTool = ours.find((t) => t.name === "agent_files");
	for (const value of surfaceTool.actionValues) {
		assert(surface.includes(value), `agent_files declares ${value} and the line does not name it: ${surface.trim()}`);
	}
});

// Row 2.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the search calls are reached by the
// finding answer only when a group carries them, and the answer prints a shape only where the machine states one.
test("the harness's search calls carry a catalog group and a stated shape (2.1)", () => {
	const tail = String(message.split("\n").find((line) => /no tag covers/.test(line)) || "");
	// A name counts only as a name of its own - the tail line says "agent_rules ... until a line says", and "ls"
	// stands inside neither.
	const ungrouped = SEARCH_NAMES.filter((name) => printedFragment(name) === null || nameAt(tail, name, 0) !== -1);
	assert.deepEqual(ungrouped, [], "no catalog group carries these search calls: " + ungrouped.join(", ") + " -> tail: " + tail.slice(0, 200));
	const bare = SEARCH_NAMES.filter((name) => catalogShape(name) === name);
	assert.deepEqual(bare, [], "the harness reports these calls with no parameter list and the machine states no shape for them: " + bare.join(", "));
	for (const name of SEARCH_NAMES) {
		const shape = catalogShape(name);
		for (const arg of (printedFragment(name) || "").match(/\{([^}]*)\}/)[1].split(",")) {
			const word = String(arg).trim();
			if (word === "" || word === "no arguments") continue;
			assert(shape.includes(word), "the stated shape for " + name + " does not carry " + JSON.stringify(word) + " the catalog line prints: " + shape);
		}
	}
});

// Row 1.2 of the-tools-are-named-for-what-they-do. The names are the product a run reads in every refusal,
// every catalog line and every standing sentence. The reader asked for plain ones on 2026-11-27.
// Row 1.3 of one-finding-door-answers-a-wrong-or-missing-tool-call: foreign_tools is no longer among the plain
// names - the reading of what other extensions register answers under find_tool's action words.
// Row 2.1 of python-tool-moves-to-stategate: python is reported by pi-stategate, not registered by this unit.
test("the unit registers its tools under the plain names (1.2)", () => {
	const expected = ["openspec", "agent_files", "agent_rules", "find_tool"];
	assert.deepEqual(ours.map((t) => t.name).slice().sort(), expected.slice().sort(), "the unit registers: " + ours.map((t) => t.name).join(", "));
});

// Row 1.1 of one-finding-door-answers-a-wrong-or-missing-tool-call: the work of finding a tool and the reading
// of the tool surface reach one door. Red first, run against the tool set as it stands today: this unit registers
// find_tool for the finding work and foreign_tools for the surface reading, so the two questions land on two
// doors and the guard below names the extra one.
test("the finding work and the tool-surface reading reach one door (1.1)", () => {
	const askingForATool = findingAnswerOf(fixture, "which tool names the one tool that answers the work a run describes");
	const askingForTheSurface = findingAnswerOf(fixture, "what tools do extensions other than the workbench register");
	const ownNames = ours.map((t) => t.name);
	const doors = [];
	for (const named of [askingForATool.tool, askingForTheSurface.tool]) {
		if (named && ownNames.includes(named) && !doors.includes(named)) doors.push(named);
	}
	assert.deepEqual(doors.slice(1), [], "the unit registers more than one door for finding a tool: " + doors.join(", ") + " - the finding answer lands on " + askingForATool.tool + " and the tool-surface reading on " + askingForTheSurface.tool);
});
