// Row 3.1 of the-standing-prompt-carries-the-call-shape-when-codemode-stands, read beside row 3.2 of
// one-finding-door-answers-a-wrong-or-missing-tool-call: the text the script door is filled from is the part the
// standing prompt composes for a measured script-call mode - the one place the ask-first sentence and the generic
// call shape stand - and the door is filled from the readings of that part and from nothing else.
//
// The reading is read through the code that does the work: standingCallShapeTextOf over the composed part, the
// carrier the machine registers (units/workbench/index.ts) and the loadout decision that answer returns. No
// sentence is copied into this file to be compared with itself.
//
// Red was first taken against the machine rules line those readings were drawn from ("the standing rules name
// neither the ask-first sentence nor the rule about writing a call"); row 2.1 of this change retired that line
// before the green was taken, so the assertions name the composed part the Spec names.
//   bun test --timeout 30000 units/workbench/script-door-description.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { makeDeps, default as activate } from "./index.ts";
import { standingCallSpansOf, scriptDoorRulesOf } from "./kernel.js";
import { callShapePartOf, standingCallShapeTextOf } from "./standing-prompt.js";

// What the host reports for the mode every script of this machine is written in.
const SCRIPT_CALL_SETTINGS = { codemode: { mode: "only" } };

const standingText = callShapePartOf();
// Row 1.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the part is held to name the calls a
// script of this machine writes on nearly every turn - the file-reading call and the finding answer it names today,
// beside the shell call, the two file writes, this machine's own script call and the harness's three search calls.
const BASE_SPANS = [
	"await tools.bash({ command, timeout })",
	"await tools.write({ path, content })",
	"await tools.edit({ path, edits })",
	"await tools.python({ code, timeout })",
	// The grep shape is the whole list its declaration carries (pi 1.8.0 dist/core/tools/grep.js:11-21).
	"await tools.grep({ pattern, path, glob, ignoreCase, literal, context, limit })",
	"await tools.find({ pattern, path, limit })",
	"await tools.ls({ path, limit })",
];
const askFirst = String(standingText.match(/Ask it before[^.]*\./));
assert.match(askFirst, /any piece of work goes through that finding answer first/);
const callShapeRule = String(standingText.match(/Write every call[^.]*\./));
assert.match(callShapeRule, /the name this process reports/);
const flat = (text) => String(text).replace(/\s+/g, " ").trim();

// The door as the machine hands it: the carrier index.ts registers, and the description its loadout decision
// writes for the one declaration left standing. The mode is what the host reports - index.ts reads deps.sessionMode
// from pi.getSettings().codemode.mode, so the fixture reports it there and nowhere else.
function scriptDoorOf(settings) {
	const registered = [];
	const pi = {
		registerTool: (tool) => { registered.push(tool); },
		on: () => undefined,
		getSettings: () => settings,
		getAllTools: () => [],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({ log: () => {} }));
	const carrier = registered.find((tool) => tool.name === "prompt_surface");
	assert.ok(carrier, "the machine registered no carrier of the loadout decision");
	const decision = carrier.prepareLoadout({ declared: [{ name: "codemode" }, { name: "bash" }] });
	const written = decision && decision.descriptions ? decision.descriptions.codemode : undefined;
	return written === undefined ? "" : String(written);
}

test("the composed part hands the script door the calls it names and both rule sentences (3.1)", () => {
	// A real call a script can write, never a `<name>` placeholder - the same reading the harness declaration is
	// filled from (units/workbench/kernel.js, StandingCallSpansOf).
	assert.deepEqual(
		standingCallSpansOf(standingText),
		["await tools.read({ path: \"src/app.ts\" })", "await tools.find_tool({ query })"].concat(BASE_SPANS),
		"the composed part names " + standingCallSpansOf(standingText).length + " calls where the two it names today and the machine's seven base calls are expected");
	const rules = scriptDoorRulesOf(standingText);
	assert.equal(rules.length, 2);
	assert.ok(flat(rules).includes(flat(askFirst)), "the ask-first sentence is not read out of the composed part");
	assert.ok(flat(rules).includes(flat(callShapeRule)), "the rule about writing a call is not read out of the composed part");
});

test("the door is filled from the standing text only on a measured script-call mode (3.1)", () => {
	// No mode the host reports: no composed part, no readings, and the harness's own description stands.
	const unmeasured = scriptDoorOf(undefined);
	assert.equal(unmeasured, "", "a host that reports no mode still filled the script door");
	// A mode the host reports that is not the script call: the standing text composes no part, the door stands as it is.
	assert.equal(scriptDoorOf({ codemode: { mode: "on" } }), "", "a plain-tools session had its script door filled");
	// The one source of both readings (row 3.1): the part the standing text composes, or nothing.
	assert.equal(standingCallShapeTextOf({ sessionMode: () => "on" }), "");
	assert.equal(standingCallShapeTextOf({ sessionMode: () => "only" }), standingText);
	// A measured script-call mode: the door carries the finding answer span and the ask-first sentence.
	const door = scriptDoorOf(SCRIPT_CALL_SETTINGS);
	assert.ok(door.includes("await tools.find_tool({ query })"), "the script door names no call the script can write");
	assert.ok(flat(door).includes(flat(askFirst)), "the script door lacks the ask-first sentence the standing text composes");
	assert.ok(flat(door).includes(flat(callShapeRule)), "the script door lacks the rule about writing a call");
	// Row 1.1: the door is filled from the same part, so the base calls it names are the part's own spans.
	for (const span of BASE_SPANS) assert.ok(door.includes(span), "the script door names no base call: " + span);
});

test("the script door names the standing text's own span and states the call shape once (3.1)", () => {
	const door = scriptDoorOf(SCRIPT_CALL_SETTINGS);
	const named = flat(door).split("The calls the machine's standing rules name:")[1] || "";
	assert.ok(named.includes("`await tools.find_tool({ query })`"), "the named calls list lacks the finding answer span");
	assert.ok(!named.includes("<name>"), "the named calls list carries a placeholder span");
	// The generic call shape is stated by the standing text once, and no second copy reaches the door.
	const shape = flat(door).match(/await tools\.<name>\(\{ \.\.\.args \}\)/g) || [];
	assert.equal(shape.length, 1, "the script door duplicates the generic call shape (" + shape.length + ")");
});
