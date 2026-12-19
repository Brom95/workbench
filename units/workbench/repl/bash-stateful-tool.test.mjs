// The bash stateful tool stands on the persistent-environment core (the-codemode-door-carries-a-runtime):
// a persistent bash is a store of state, changed by cells in bash. This gate runs the real child - the
// marker framing, the state that stands across cells, and a failed command framed as an error.
//
// Gate: bun test --timeout 30000 units/workbench/repl/bash-stateful-tool.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { PersistentEnv } = await import("./persistent-env.ts");
const { BashRunner } = await import("./bash-runner.ts");

test("a bash variable stands across cells", async () => {
	const dir = mkdtempSync(join(tmpdir(), "pi-bash-state-"));
	const env = new PersistentEnv(new BashRunner({ cwd: dir }), { defaultTimeout: 30 });
	try {
		const first = await env.execute("answer=42");
		assert.equal(first.isError, undefined, "the first cell errored: " + (first.error ?? ""));
		const second = await env.execute("echo the answer is $answer");
		assert.equal(second.isError, undefined, "the second cell errored: " + (second.error ?? ""));
		assert.ok(second.text.includes("the answer is 42"), "the state did not stand: " + JSON.stringify(second.text));
	} finally {
		env.close();
		rmSync(dir, { recursive: true, force: true });
	}
});

test("a cell runs in the configured cwd", async () => {
	const dir = mkdtempSync(join(tmpdir(), "pi-bash-cwd-"));
	const env = new PersistentEnv(new BashRunner({ cwd: dir }), { defaultTimeout: 30 });
	try {
		const result = await env.execute("pwd");
		assert.equal(result.isError, undefined, "the cell errored: " + (result.error ?? ""));
		assert.ok(result.text.includes("pi-bash-cwd-"), "pwd was not the configured cwd: " + JSON.stringify(result.text));
	} finally {
		env.close();
		rmSync(dir, { recursive: true, force: true });
	}
});

test("a failed command frames its error with the stderr tail", async () => {
	const dir = mkdtempSync(join(tmpdir(), "pi-bash-err-"));
	const env = new PersistentEnv(new BashRunner({ cwd: dir }), { defaultTimeout: 30 });
	try {
		const result = await env.execute("echo oops >&2; false");
		assert.equal(result.isError, true, "a failed command did not answer isError");
		assert.ok(result.text.includes("oops"), "the stderr tail was not framed: " + JSON.stringify(result.text));
	} finally {
		env.close();
		rmSync(dir, { recursive: true, force: true });
	}
});
