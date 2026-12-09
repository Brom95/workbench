// Row 1.3 of the-doors-write-whole-refuse-unknown-ground-and-stop-in-time: a writing call is checked whole before
// any of its edits reaches the file. Written red first at HEAD 7d919af.
//
// Run: bun test units/workbench/edit-call-whole.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const BODY = ["alpha", "beta shared", "gamma", "delta shared", "epsilon"].join("\n");

function ground() {
	const dir = mkdtempSync(join(tmpdir(), "edit-whole-"));
	mkdirSync(join(dir, "src"), { recursive: true });
	const file = join(dir, "src", "body.txt");
	writeFileSync(file, BODY);
	const handlers = {};
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { handlers[name] = handlers[name] || []; handlers[name].push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode", "edit", "read", "write", "bash"],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({ cwd: () => dir, stateFile: join(dir, "state.json"), log: () => {} }));
	return { dir: dir, file: file, handlers: handlers };
}

async function fire(handlers, input) {
	const out = [];
	for (const handler of handlers["tool_call"] || []) {
		const answer = await handler({ toolName: "edit", toolCallId: "c1", input: input });
		if (answer) out.push(answer);
	}
	return out;
}

test("one ambiguous anchor refuses the whole writing call and leaves the file as it was (1.3)", async () => {
	const g = ground();
	const answers = await fire(g.handlers, {
		path: g.file,
		edits: [
			{ oldText: "alpha", newText: "ALPHA" },
			{ oldText: "gamma", newText: "GAMMA" },
			{ oldText: "shared", newText: "SHARED" },
		],
	});
	const blocked = answers.find((a) => a && a.block);
	assert.ok(blocked, "a call carrying an anchor that matches twice was not refused whole: " + JSON.stringify(answers).slice(0, 300));
	assert.match(String(blocked.reason), /shared/, "the refusal names the anchor that matched twice: " + String(blocked.reason).slice(0, 300));
	assert.equal(readFileSync(g.file, "utf8"), BODY, "the file stands exactly as it was: " + readFileSync(g.file, "utf8").slice(0, 120));
});

test("a writing call whose anchors are all sound is let through (1.3)", async () => {
	const g = ground();
	const answers = await fire(g.handlers, {
		path: g.file,
		edits: [
			{ oldText: "alpha", newText: "ALPHA" },
			{ oldText: "gamma", newText: "GAMMA" },
		],
	});
	const blocked = answers.find((a) => a && a.block);
	assert.ok(!blocked, "a sound writing call was refused: " + String(blocked && blocked.reason).slice(0, 300));
});

test("an anchor that is not in the file is refused with the read to make (1.3)", async () => {
	const g = ground();
	const answers = await fire(g.handlers, {
		path: g.file,
		edits: [
			{ oldText: "alpha", newText: "ALPHA" },
			{ oldText: "a sentence that is not in this file", newText: "NOPE" },
		],
	});
	const blocked = answers.find((a) => a && a.block);
	assert.ok(blocked, "an absent anchor was not refused: " + JSON.stringify(answers).slice(0, 300));
	assert.match(String(blocked.reason), /read/i, "the refusal names the read to make: " + String(blocked.reason).slice(0, 300));
});

// Row 1.1 of a-half-applied-edit-keeps-repeating: the writing calls of one script over one file are settled in the
// order the script writes them. A call that arrives while an earlier writing call to the same file has not answered
// waits for that answer, so its anchors are read against the file the calls before it left.
//
// Run: bun test units/workbench/edit-call-whole.test.mjs
async function results(handlers, event) {
	const out = [];
	for (const handler of handlers["tool_result"] || []) {
		const answer = await handler(event);
		if (answer) out.push(answer);
	}
	return out;
}

test("a writing call whose anchor an earlier call of the same script consumed is refused whole (1.1)", async () => {
	const g = ground();
	// The first call replaces the region the second call's anchor stands in.
	const first = fire(g.handlers, {
		path: g.file,
		edits: [{ oldText: "alpha\nbeta shared\ngamma", newText: "ALPHA" }],
	});
	// The second call is sent by the same script before the first has answered, and its own reading of the file
	// has run by the time the first call lands - a guard that reads the file when its call arrives has already
	// read the text the first call is about to change.
	const second = fire(g.handlers, {
		path: g.file,
		edits: [{ oldText: "beta shared\ngamma", newText: "BETA" }],
	});
	await new Promise((resolve) => setTimeout(resolve, 20));
	// The harness applies the first call, and answers it.
	writeFileSync(g.file, "ALPHA\ndelta shared\nepsilon\n");
	await results(g.handlers, { toolName: "edit", toolCallId: "c1", input: { path: g.file } });
	const answers = await second;
	await first;
	const blocked = answers.find((a) => a && a.block);
	assert.ok(blocked, "the second call of the pair was not refused: " + JSON.stringify(answers).slice(0, 300));
	assert.equal(readFileSync(g.file, "utf8"), "ALPHA\ndelta shared\nepsilon\n", "the file stands as the first call left it: " + readFileSync(g.file, "utf8").slice(0, 120));
});

// Row 2.1 of a-half-applied-edit-keeps-repeating: a session record carries the arguments of a nested call cut short
// and carries nothing of the file as it stood at the moment of the call, so a failure that answers "not found"
// cannot be attributed from the record. The line the door writes beside a call it lets through is what carries it.
//
// Run: bun test units/workbench/edit-call-whole.test.mjs
function groundWithLog() {
	const dir = mkdtempSync(join(tmpdir(), "edit-whole-log-"));
	mkdirSync(join(dir, "src"), { recursive: true });
	const file = join(dir, "src", "body.txt");
	writeFileSync(file, BODY);
	const handlers = {};
	const lines = [];
	const pi = {
		registerTool: () => undefined,
		on: (name, handler) => { handlers[name] = handlers[name] || []; handlers[name].push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode", "edit", "read", "write", "bash"],
		setActiveTools: () => undefined,
	};
	activate(pi, makeDeps({ cwd: () => dir, stateFile: join(dir, "state.json"), log: (line) => lines.push(String(line)) }));
	return { dir: dir, file: file, handlers: handlers, lines: lines };
}

test("a writing call the door lets through leaves a line naming what it counted (2.1)", async () => {
	const g = groundWithLog();
	await fire(g.handlers, {
		path: g.file,
		edits: [{ oldText: "alpha", newText: "ALPHA" }, { oldText: "gamma", newText: "GAMMA" }],
	});
	const line = g.lines.find((l) => l.indexOf("let through") !== -1);
	assert.ok(line, "no line names what the door counted for the call it let through: " + JSON.stringify(g.lines).slice(0, 300));
	assert.match(line, new RegExp(g.file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), "the line names the file it counted in: " + line);
	assert.match(line, /1,1/, "the line carries the count of each anchor: " + line);
});

test("a call that waited for the earlier writing call of the same file says so in its own line (2.1)", async () => {
	const g = groundWithLog();
	const first = fire(g.handlers, { path: g.file, edits: [{ oldText: "alpha\nbeta shared\ngamma", newText: "ALPHA" }] });
	const second = fire(g.handlers, { path: g.file, edits: [{ oldText: "beta shared\ngamma", newText: "BETA" }] });
	await new Promise((resolve) => setTimeout(resolve, 20));
	writeFileSync(g.file, "ALPHA\ndelta shared\nepsilon\n");
	await results(g.handlers, { toolName: "edit", toolCallId: "c1", input: { path: g.file } });
	await second;
	await first;
	const waited = g.lines.filter((l) => l.indexOf("waited") !== -1);
	assert.ok(waited.length, "no line says the call waited for the earlier writing call: " + JSON.stringify(g.lines).slice(0, 300));
	const refused = g.lines.filter((l) => l.indexOf("refused") !== -1);
	assert.ok(refused.length, "the refusal of the second call is named beside its wait: " + JSON.stringify(g.lines).slice(0, 300));
});
