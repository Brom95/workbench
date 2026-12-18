// The repl door's description names the door and its input before it describes the cell's interior.
//
// Red first: the repl variant opened inside the cell - "This machine's REPL door runs a call's body as a cell in a
// persistent REPL" - and never named the tool it belongs to nor the parameter its source arrives in. A run reading
// only that text had no way to tell a call written inside a cell from a call of the session, and wrote
// `await tools.bash(...)` as a tool call: measured 2026-12-18 in the session that found this, where four calls were
// sent under that name and the harness answered each that no tool of that name stands declared.
//
// The opening follows pi's built-in codemode description, which names its input first - "Run JavaScript in a sandbox:
// the input is the raw body of an async function (not JSON, no code fence)" - before any account of what the script
// may call. This test holds that order: the door and its parameter are named, and the interior comes after.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDeps, default as activate } from "./index.ts";
import { callShapePartOf, standingCallShapeTextOf } from "./standing-prompt.js";

function hostFixture(mode) {
	const registered = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: () => undefined,
		getSettings: () => (mode === null ? undefined : { codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => ["codemode", "tool_search"],
		setActiveTools: () => undefined,
	};
	return { pi, registered };
}

function doorOf(mode) {
	const f = hostFixture(mode);
	activate(f.pi, makeDeps({ log: () => {} }));
	const door = f.registered.find((tool) => tool.name === "codemode");
	if (typeof door?.close === "function") door.close();
	return door;
}

test("the repl door's description names the tool and the parameter its source arrives in", () => {
	const door = doorOf("repl");
	assert.ok(door, "no codemode door stands registered under repl");
	const description = String(door.description || "");
	assert.ok(description.includes("codemode"), "the door's description does not name the tool it answers under");
	assert.ok(
		/code`/.test(description) && /parameter/.test(description),
		"the door's description does not name the parameter its source arrives in: " + description.slice(0, 200),
	);
	assert.ok(
		/raw JavaScript source/.test(description),
		"the door's description does not say what the source is: " + description.slice(0, 200),
	);
});

test("the door is named before the cell's interior is described", () => {
	const door = doorOf("repl");
	const description = String(door.description || "");
	const namedAt = description.search(/codemode/);
	const interiorAt = description.search(/persistent REPL/);
	assert.ok(namedAt >= 0, "the description names no tool");
	assert.ok(interiorAt >= 0, "the description describes no cell");
	assert.ok(
		namedAt < interiorAt,
		`the description describes the cell before it names the door: the tool is named at ${namedAt} and the cell at ${interiorAt}`,
	);
});

// The composed part wraps its prose at about a hundred characters and joins the lines with a newline, so a phrase
// may fall across a break. Every reading here collapses the whitespace first: a test matching a phrase inside one
// line fails on a re-wrap that changed no word - which is what happened the first time this file was written.
const flat = (text) => String(text).replace(/\s+/g, " ");

test("the description says a call written inside the cell is not a call of the session", () => {
	const description = flat(callShapePartOf("repl"));
	assert.ok(
		description.includes("not tool calls of the session"),
		"the repl call shape does not separate a call inside the cell from a call of the session: " + description.slice(0, 300),
	);
});

test("the composed standing text carries the same opening as the door's own description", () => {
	const deps = makeDeps({ log: () => {}, sessionMode: () => "repl" });
	const standing = standingCallShapeTextOf(deps);
	assert.ok(flat(standing).includes("codemode"), "the standing text under repl names no tool");
	assert.ok(flat(standing).includes("parameter `code`"), "the standing text under repl names no parameter");
});

test("the description does not borrow the built-in's function-body opening", () => {
	// The built-in's input IS the body of an async function, where `return` answers. A cell here is not wrapped in
	// one, so the borrowed phrase would send a run to a syntax error. Measured 2026-12-18: `return 41+1` throws
	// "Illegal return statement" out of the vendored child.
	const description = callShapePartOf("repl");
	assert.ok(
		!/the raw body/.test(description),
		"the repl variant borrows the built-in's function-body phrase while a cell is not a function body",
	);
	assert.ok(
		/not wrapped in a function/.test(description),
		"the repl variant does not say the cell is not wrapped in a function: " + description.slice(0, 300),
	);
	assert.ok(
		/`return` is a syntax error/.test(description),
		"the repl variant does not name what a top-level return costs: " + description.slice(0, 300),
	);
});

// The description the door carries and the description the request is handed are two different things, and the
// carrier used to keep them apart: under repl the door carried the composed text while prepareLoadout rebuilt a
// summary of it from the spans and the two rule sentences, so the model never saw the composed text at all.
// Measured 2026-12-18: the door carried 5650 characters and the request was handed 1009, naming neither the tool
// nor its `code` parameter. These tests hold the two together under repl and hold the built-in mode's reading
// untouched, which script-door-description.test.mjs keeps.
function loadoutOf(mode) {
	const registered = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: () => undefined,
		getSettings: () => ({ codemode: { mode } }),
		getAllTools: () => registered,
		getActiveTools: () => registered.map((tool) => tool.name),
		setActiveTools: () => undefined,
		sendMessage: () => undefined,
	};
	activate(pi, makeDeps({ log: () => {} }));
	const carrier = registered.find((tool) => tool.name === "prompt_surface");
	assert.ok(carrier, "the machine registered no carrier of the loadout decision under " + mode);
	const decision = carrier.prepareLoadout({ declared: registered.map((tool) => ({ name: tool.name })) });
	return { handed: String((decision.descriptions && decision.descriptions.codemode) || ""), registered };
}

test("the request is handed the repl door's composed text, not a summary of it", () => {
	const { handed, registered } = loadoutOf("repl");
	const door = registered.find((tool) => tool.name === "codemode");
	assert.ok(door, "no codemode door stands registered under repl");
	assert.equal(
		flat(handed),
		flat(String(door.description || "")),
		"the request is handed a different text than the repl door carries",
	);
	assert.ok(flat(handed).includes("not tool calls of the session"), "the handed text does not separate a cell's call from a session's");
	assert.ok(handed.includes("512 MiB") && handed.includes("300 s"), "the handed text dropped the bounds the door names");
	if (typeof door.close === "function") door.close();
});

test("the built-in mode keeps the reading its own test holds", () => {
	const { handed } = loadoutOf("only");
	assert.ok(
		handed.includes("The calls the machine's standing rules name:"),
		"an on or only session no longer receives the summary its own test pins: " + handed.slice(0, 200),
	);
	assert.ok(
		!handed.includes("answers under the name `codemode`"),
		"an on or only session received the repl door's opening",
	);
});

test("the built-in variant still names no repl door", () => {
	const description = callShapePartOf();
	assert.ok(
		!/answers under the name `codemode`/.test(description),
		"the built-in variant carries the repl door's opening",
	);
});