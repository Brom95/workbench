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
import { makeDeps } from "./index.ts";
import { scriptParseAdvice } from "./kernel.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");

function scratch() { return mkdtempSync(join(tmpdir(), "script-advice-")); }

function harness() {
	const logs = [];
	const deps = makeDeps({ cwd: () => SOURCE_ROOT, log: (line) => logs.push(String(line)), dataHome: () => scratch(), agentHome: () => scratch(), watchHome: () => ({ close: () => undefined }) });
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
	assert(added.indexOf("workbench:") === 0, "the added line is not marked as the workbench speaking: " + added);
	assert(/string|quote|here-document|file/i.test(added), "the added line names no shape to avoid and no cheaper form: " + added);
	assert(f.logs.some((line) => line.indexOf("script never parsed") !== -1), "nothing was journalled about the advice: " + f.logs.join(" | "));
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
