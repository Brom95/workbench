// Row 1.2 of a-run-reaches-a-tool-by-its-own-words. The friction reading counts two things, and both were
// sighted counting the wrong text: a refusal sentence that a script merely *printed*, and a discovery name that
// appears only inside a string literal or a regular expression of a script's own source. Every fixture below is
// copied from a real transcript on this machine - the session directory named in the comment - not written to
// match the classifier.
//
//   bun test --timeout 30000 measure/tool-call-friction.test.mjs
//
// Red first (2026-11-26, against the first version of the classifiers): the case named
// "a refusal a script printed inside its own output is not a refusal of a call" answered
//   AssertionError: a refusal quoted inside output the script printed counted as an argument refusal: 1
// and the case named "a discovery name inside a string literal is not a call" answered
//   AssertionError: a name that appears only inside a string literal counted as a discovery call: {...}

import test from "node:test";
import assert from "node:assert/strict";
import { isArgumentRefusal, discoveryCalls, frictionOfSession } from "./tool-call-friction.mjs";

// Quoted from ~/.pi/agent/sessions/--<masked-session-dir>--/
// 2026-11-26T10-54-29-398Z_01a2177e-1816-75ef-ae6e-2f1ef60018d3.jsonl, the answer of a codemode call whose last
// tool call was refused by the harness.
const REAL_REFUSAL = "Script failed\nWall time 0.0 seconds\nOutput:\n\nScript error:\nError: Validation failed for tool \"openspec_project\":\n  - action: expected one of [\"stores\",\"templates\",\"init\"]\n\nReceived arguments:\n{\n  \"action\": \"state\"\n}\n";

// The same transcript: the refusal arrived after the calls the script ran before it had answered, so the frame
// sits in the middle of the result. It is still one refusal of one call.
const REFUSAL_AFTER_OUTPUT = "Script completed\nWall time 2.7 seconds\nOutput:\n\nDELTA: wrote specs/planning-doors/spec.md\n</console_output>\nScript error:\nError: Validation failed for tool \"openspec_row_close\":\n  - evidence: expected string, got array\n";

// This session printed the shape of a refusal it was reading out of another transcript. Nothing was refused.
const PRINTED_REFUSAL = "Script completed\nWall time 1.3 seconds\nOutput:\n\n[\n {\n  \"around\": \"Validation failed for tool \\\"openspec_row_close\\\":\\n  - evidence: expected string, got array\"\n }\n]\n";

test("a refusal the harness answered counts once", () => {
	assert.equal(isArgumentRefusal({ isError: true, text: REAL_REFUSAL }), true, "the harness's own refusal frame was not read as a refusal");
	assert.equal(isArgumentRefusal({ isError: true, text: REFUSAL_AFTER_OUTPUT }), true, "a refusal that arrived after other calls had answered was not read as a refusal");
});

test("a refusal a script printed inside its own output is not a refusal of a call", () => {
	const n = isArgumentRefusal({ isError: false, text: PRINTED_REFUSAL });
	assert.equal(n, false, "a refusal quoted inside output the script printed counted as an argument refusal: " + n);
});

test("a discovery call the script makes counts", () => {
	const code = "const d = await tools.describeTool(\"openspec_project\");\nconsole.log(String(d).slice(0, 1500));\n";
	const c = discoveryCalls(code);
	assert.equal(c.describeTool, 1, "a describeTool call in a script was not counted: " + JSON.stringify(c));
});

test("a discovery name inside a string literal is not a call", () => {
	// Quoted from this session's own script, which searched transcripts for the name and carried it in a regular
	// expression and in a string while making no call at all.
	const code = "if (b.type === \"toolCall\" && b.name === \"codemode\" && b.arguments && /describeTool\\\\(/.test(String(b.arguments.code || \"\"))) {\n\tconst needle = \"describeTool(\";\n\t// ALL_TOOLS is mentioned here in a comment and is not a use of it.\n}\n";
	const c = discoveryCalls(code);
	assert.equal(c.describeTool, 0, "a name that appears only inside a string literal counted as a discovery call: " + JSON.stringify(c));
	assert.equal(c.allTools, 0, "a name that appears only in a comment counted as a use of it: " + JSON.stringify(c));
});

test("the session walk counts a refusal and a discovery call exactly once each", () => {
	const lines = [
		JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "toolCall", id: "c1", name: "codemode", arguments: { code: "const d = await describeTool(\"openspec_write\");\nconsole.log(d);" } }] } }),
		JSON.stringify({ type: "message", message: { role: "toolResult", toolCallId: "c1", toolName: "codemode", isError: true, content: [{ type: "text", text: REAL_REFUSAL }] } }),
	];
	const c = frictionOfSession(lines);
	assert.equal(c.codemodeCalls, 1, "codemode calls: " + c.codemodeCalls);
	assert.equal(c.argumentRefusals, 1, "argument refusals: " + c.argumentRefusals);
	assert.equal(c.describeTool, 1, "describeTool calls: " + c.describeTool);
});
