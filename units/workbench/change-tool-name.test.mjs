// Row 1.1 of opening-a-change-claims-its-name-before-the-cli-does.
// The tool used to look for the name and then ask another process to create it: units/workbench/index.ts ran
// deps.existsDir(target) and only then built the CLI command, which is the window pi-lens names toctou.
// Measured 2026-11-26 in a scratch OpenSpec root (/tmp/claim-test): with openspec/changes/pre-made standing,
// `openspec new change pre-made --description '...'` answered «✖ Error: Change 'pre-made' already exists at
// /tmp/claim-test/openspec/changes/pre-made» and created nothing - so the CLI already claims the name, and a tool
// that mkdir'd it first would break the command that fills it. These cases hold the tool to one claim, in the CLI.
//   bun test units/workbench/change-tool-name.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

function projectWith(changes) {
	const root = mkdtempSync(join(tmpdir(), "claim-project-"));
	mkdirSync(join(root, "openspec", "changes"), { recursive: true });
	for (const name of changes) mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	return root;
}

function toolOf(root, cliAnswer) {
	const calls = [];
	const deps = makeDeps({
		cwd: () => root,
		runCli: async (argv) => {
			calls.push(argv.slice());
			return cliAnswer(argv, root, calls.length);
		},
	});
	const tool = buildTools(deps, makeWorkState()).find((t) => t.name === "openspec_change");
	return { tool, calls };
}

function body(result) {
	return (result.content || []).map((c) => String(c.text || "")).join("\n");
}

test("a taken name is refused by the claim itself, not by a look before the claim (1.1)", async () => {
	const root = projectWith(["taken-change"]);
	const target = join(root, "openspec", "changes", "taken-change");
	const { tool, calls } = toolOf(root, () => ({ code: 1, stdout: "✖ Error: Change 'taken-change' already exists at " + target, stderr: "", killed: false, failedToStart: null }));
	const res = await tool.execute("claim-1", { action: "new", change: "taken-change", project: root, whose: "the reader", reason: "One word on the explore." });
	const text = body(res);
	assert.equal(calls.length, 1, "the claim is one act in the CLI: the tool ran " + calls.length + " commands - a look that refuses before any claim is the window this row closes: " + text);
	assert.deepEqual(calls[0].slice(0, 2), ["new", "change"], "the claim is the CLI's own new change: " + JSON.stringify(calls[0]));
	assert(/already exists/.test(text), "the refusal says the name is taken: " + text);
	assert(text.includes(target), "and names the path it is taken at: " + text);
	assert.equal((res.details || {}).created, false, "the answer says nothing was created: " + JSON.stringify(res.details));
	assert(existsSync(target), "the change that already stood is untouched: " + target);
	rmSync(root, { recursive: true, force: true });
});

test("a name nobody holds is claimed and filled in the same act (1.1)", async () => {
	const root = projectWith([]);
	const { tool, calls } = toolOf(root, () => {
		// The directory must not stand when the claim runs: the tool creates nothing of its own before the CLI.
		// Read at the claim, not after it - since the gate of the-change-opens-only-after-his-word-on-the-explore
		// the creation writes the record the claim succeeded with, so the directory stands after the fact.
		assert(!existsSync(join(root, "openspec", "changes", "fresh-change")), "the tool created a directory of its own before the CLI ran");
		return { code: 0, stdout: JSON.stringify({ change: { id: "fresh-change" } }), stderr: "", killed: false, failedToStart: null };
	});
	const res = await tool.execute("claim-2", { action: "new", change: "fresh-change", description: "a name nobody holds", project: root, whose: "the reader", reason: "One word on the explore." });
	assert.equal(calls.length, 1, "one claim, one fill: " + JSON.stringify(calls));
	assert.equal((res.details || {}).created, true, "the answer says the change was created: " + body(res));
	rmSync(root, { recursive: true, force: true });
});
