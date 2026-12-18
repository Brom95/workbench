// units/workbench/script-door-names-its-globals.test.mjs - the composed call-shape part names the globals a script
// holds besides tool calls and the bounds the script states, so a run reads the door whole. Row 2.1 of
// the-finding-door-reads-cyrillic-and-the-door-names-its-globals.
//
// Red first: against today's composed part none of the four facts stands, and the test names each sentence it
// could not find.
//
// Run: bun test --timeout 30000 units/workbench/script-door-names-its-globals.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { callShapePartOf } from "./standing-prompt.js";

const part = callShapePartOf();
const flat = (text) => String(text).replace(/\s+/g, " ");
const has = (needle, what) => {
	assert.ok(flat(part).includes(needle), "the composed part carries no sentence naming " + what + " (looked for: " + needle + ")");
};

test("the part names the globals a script holds besides tool calls (2.1)", () => {
	has("`text(", "the text output and the top-level return as the way an answer comes back");
	has("`console.log", "the console block that collects after the rest");
	has("`image(", "the image output and the temp file each image is saved to");
	has("`exit()", "the exit that ends the script");
	has("`store(key, value)", "the store/load pair that keeps a value across the scripts of the session");
});

test("the part names the bounds the script states and what a long output does (2.1)", () => {
	has("max_output_tokens", "the output bound and the default it stands at");
	has("10000", "the figure the output default stands at");
	has("temp file", "the temp file a cut output keeps its full text in");
	has("timeout_ms", "the timeout as the script states it");
	assert.ok(/hard deadline/i.test(flat(part)), "the composed part carries no sentence stating the timeout as a hard deadline for the whole script");
});

test("the part names what a failed script leaves behind (2.1)", () => {
	has("Promise.allSettled()", "Promise.allSettled() keeping the answers of the calls that succeed");
	assert.ok(/partial output/i.test(flat(part)), "the composed part carries no sentence stating that a failed script keeps its partial output");
	assert.ok(/not undone|are not undone/i.test(flat(part)), "the composed part carries no sentence stating that the calls a failed script already made are not undone");
});

test("the part names the memory bound and no script inside a script (2.1)", () => {
	has("256 MB", "the memory bound a script holds");
	assert.ok(/cannot (start|run) another script|no script inside/i.test(flat(part)), "the composed part carries no sentence stating that a script cannot run another script through this door");
});
