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
