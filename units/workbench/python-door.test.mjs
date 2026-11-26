// Rows 1.2-1.3 of a-python-door-shaped-like-bash: a door shaped like the shell door for python - the code travels as
// its own value, the answer is stdout, stderr and an exit code, a timeout bounds it, an oversized answer lands in a
// file the answer names, and the interpreter is named rather than guessed.
//
//   bun test --timeout 30000 units/workbench/python-door.test.mjs
//
// The fake interpreter records the argv it was handed, which is where the whole point of the door lives: the source
// arrives as one argument, so nothing between the run and the interpreter can re-quote it. One test stands at the
// real interpreter of this machine, because a door that only works against a fake is not a door.

import test from "node:test";
import assert from "node:assert/strict";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const INTERPRETER = { program: "/usr/bin/python3", version: "Python 3.12.3" };

function doorWith(overrides) {
	const calls = [];
	const written = new Map();
	const over = (overrides && overrides.deps) || {};
	const deps = makeDeps({
		pythonInterpreter: () => INTERPRETER,
		runProgram: (argv, timeoutMs) => {
			calls.push({ argv, timeoutMs });
			return Promise.resolve({
				code: (overrides && overrides.code !== undefined) ? overrides.code : 0,
				stdout: (overrides && overrides.stdout) || "hello\n",
				stderr: (overrides && overrides.stderr) || "",
				killed: (overrides && overrides.killed) || false,
				failedToStart: null,
			});
		},
		writeFile: (p, text) => { written.set(p, text); },
		log: () => {},
		...over,
	});
	const door = buildTools(deps, makeWorkState(), "only").find((t) => String(t.name) === "python_run");
	return { door, calls, written, deps };
}

function body(result) {
	const value = result && (result.content !== undefined ? result.content : result.text);
	if (typeof value === "string") return value;
	if (Array.isArray(value)) return value.map((b) => (b && b.text) || "").join("");
	return String(value);
}

test("the door exists, and in a codemode-only session it arrives deferred like every other door here (1.2, 1.3)", () => {
	const names = buildTools(makeDeps({ log: () => {} }), makeWorkState(), "only").map((t) => String(t.name));
	const { door } = doorWith({});
	assert.ok(door, "buildTools hands back no python_run: " + names.join(", "));
	assert.equal(door.exposure, "deferred", "the door is not marked deferred, so the mode rule that reaches it is broken");
});

test("the code is one argument of its own, so no shell gets a chance to re-quote it (1.2)", async () => {
	const { door, calls } = doorWith({});
	const code = "import sys\nprint(sys.argv)\nprint('a here-document marker: EOF')\n";
	await door.execute("call-1", { code });
	assert.equal(calls.length, 1, "the door did not start one process per call: " + calls.length);
	assert.deepEqual(calls[0].argv, [INTERPRETER.program, "-c", code], "the source did not arrive as its own argument: " + JSON.stringify(calls[0].argv));
});

test("the answer is stdout, stderr and the exit code, with the interpreter named (1.2)", async () => {
	const { door } = doorWith({ stdout: "hello\n", stderr: "a warning\n" });
	const text = body(await door.execute("call-2", { code: "print('hello')" }));
	assert.ok(text.includes("hello"), "stdout is missing from the answer: " + text.slice(0, 200));
	assert.ok(text.includes("a warning"), "stderr is missing from the answer: " + text.slice(0, 200));
	assert.ok(/exit 0/.test(text), "the exit code is not named: " + text.slice(0, 200));
	assert.ok(text.includes(INTERPRETER.program) && text.includes(INTERPRETER.version), "the interpreter that ran is not named: " + text.slice(0, 200));
});

test("a failing exit and a run cut off by its timeout are said, not smoothed over (1.2)", async () => {
	const failing = doorWith({ code: 1, stdout: "", stderr: "SyntaxError: invalid syntax\n" });
	const text1 = body(await failing.door.execute("call-3", { code: "print(" }));
	assert.ok(/exit 1/.test(text1), "a failing run is not answered with its exit code: " + text1.slice(0, 200));
	const slow = doorWith({ killed: true, code: null });
	const text2 = body(await slow.door.execute("call-4", { code: "import time; time.sleep(99)", timeout: 2 }));
	assert.ok(/timeout/i.test(text2), "a run cut off by its timeout does not say so: " + text2.slice(0, 200));
	assert.equal(slow.calls[0].timeoutMs, 2000, "the timeout the caller named was not the bound the process got: " + slow.calls[0].timeoutMs);
});

test("the timeout defaults to 30s and is capped, so a call cannot hang a session (1.2)", async () => {
	const { door, calls } = doorWith({});
	await door.execute("call-5", { code: "print(1)" });
	assert.equal(calls[0].timeoutMs, 30000, "the default bound is not 30s: " + calls[0].timeoutMs);
	await door.execute("call-6", { code: "print(1)", timeout: 9999 });
	assert.equal(calls[1].timeoutMs, 300000, "the bound is not capped at 300s: " + calls[1].timeoutMs);
});

test("an oversized answer lands in a file the answer names, with the head kept in view (1.2)", async () => {
	const big = "x".repeat(60000);
	const { door, written } = doorWith({ stdout: big });
	const text = body(await door.execute("call-7", { code: "print('x' * 60000)" }));
	const paths = [...written.keys()];
	assert.equal(paths.length, 1, "the oversized answer was not written to a file of its own: " + text.slice(0, 200));
	assert.equal(written.get(paths[0]), big, "the file does not hold the whole answer: " + String(written.get(paths[0])).length + " chars");
	assert.ok(text.includes(paths[0]), "the answer does not name the file it wrote: " + text.slice(0, 200));
	assert.ok(text.length < 20000, "the answer still carries the whole oversized stdout: " + text.length + " chars");
});

test("no interpreter on this machine is a refusal naming what was looked for (1.2)", async () => {
	const { door } = doorWith({ deps: { pythonInterpreter: () => null } });
	const text = body(await door.execute("call-8", { code: "print(1)" }));
	assert.match(text, /python/, "the refusal does not name what it looked for: " + text.slice(0, 200));
	assert.ok(/refus/i.test(text), "and does not say it refused: " + text.slice(0, 200));
});

test("the real interpreter of this machine answers through the door (1.3)", async () => {
	const deps = makeDeps({ log: () => {} });
	const door = buildTools(deps, makeWorkState(), "only").find((t) => String(t.name) === "python_run");
	assert.ok(door, "no python_run to call on the real machine");
	const text = body(await door.execute("call-live", { code: "print(2+2)" }));
	assert.ok(text.includes("4"), "the live call did not answer 4: " + text.slice(0, 300));
});
