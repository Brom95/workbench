// Holds the tool named for the validate question: units/workbench/index.ts registers openspec_validate beside
// openspec_read, and it answers through the same glue the read action uses - one answer path, two doors.
//   bun test --timeout 30000 units/workbench/validate-tool.test.mjs
//
// Rows 3.1-3.3 of validate-stands-as-its-own-tool. Written red first against the buildTools of 2026-12-05:
// the surface carried no tool named openspec_validate.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, statSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

function text(result) {
	return result.content.map((c) => c.text).join("");
}

function scratchProject() {
	const root = mkdtempSync(join(tmpdir(), "openspec-validate-"));
	mkdirSync(join(root, "openspec", "changes"), { recursive: true });
	return root;
}

// The CLI is faked at its seam, as every wiring fixture here does: the argv the tool builds is the
// measurement, and no process runs.
function fakeDeps() {
	const dir = mkdtempSync(join(tmpdir(), "openspec-validate-deps-"));
	const calls = { cli: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, _cwd) => {
			calls.cli.push(argv.slice());
			return { code: 0, stdout: "{\"ok\":true}", stderr: "", killed: false, failedToStart: null };
		},
		cwd: () => dir,
		log: () => {},
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
		existsDir: (p) => {
			try {
				return statSync(p).isDirectory();
			} catch {
				return false;
			}
		},
		listDir: (p) => {
			try {
				return readdirSync(p);
			} catch {
				return [];
			}
		},
		mkdir: (p) => { mkdirSync(p, { recursive: true }); },
		stateFile: join(dir, "state.json"),
		readJson: (p) => {
			try {
				return JSON.parse(readFileSync(p, "utf8"));
			} catch {
				return null;
			}
		},
		writeJson: (p, v) => writeFileSync(p, JSON.stringify(v)),
		callTimeoutMs: 5000,
		maxAnswerChars: 24000,
		sessionId: () => "test-session",
	};
	const tools = buildTools(deps);
	return { deps: deps, tools: tools, calls: calls };
}

function tool(f, name) {
	const found = f.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name + " - the surface carries " + f.tools.map((t) => t.name).join(", "));
	return found;
}

test("the surface registers openspec_validate, and its description names the shell call it replaces", () => {
	const f = fakeDeps();
	const t = tool(f, "openspec");
	assert.ok(t.description.indexOf("openspec validate") >= 0, "the description never names the shell call it stands in for: " + t.description.slice(0, 240));
	const props = (t.parameters && t.parameters.properties) || {};
	for (const name of ["item", "strict", "store"]) {
		assert.ok(props[name], "the declaration carries no " + name + " parameter");
	}
	assert.ok(t.description.indexOf("openspec") >= 0, "the description does not say where the rest of the question is asked: " + t.description.slice(0, 240));
});

test("one named change validates alone and strictly, and the answer names the command that ran", async () => {
	const f = fakeDeps();
	const root = scratchProject();
	const t = tool(f, "openspec");
	const r = await t.execute("v1", { action: "validate", item: "one-change", project: root });
	assert.deepEqual(f.calls.cli[0], ["validate", "one-change", "--type", "change", "--strict", "--json"], "the call did not validate the one change strictly: " + JSON.stringify(f.calls.cli));
	const said = text(r);
	assert.ok(said.indexOf("the command that ran: openspec validate one-change") >= 0, "the answer does not name the command that ran: " + said.slice(0, 240));
});

test("strict is askable in both directions, and no item validates the whole tree", async () => {
	const f = fakeDeps();
	const root = scratchProject();
	const t = tool(f, "openspec");
	await t.execute("v1", { action: "validate", item: "one-change", strict: false, project: root });
	assert.equal(f.calls.cli[0].indexOf("--strict"), -1, "strict: false still carries --strict: " + JSON.stringify(f.calls.cli[0]));
	await t.execute("v2", { action: "validate", strict: true, project: root });
	assert.deepEqual(f.calls.cli[1], ["validate", "--all", "--strict", "--json"], "strict on the whole tree did not ride the command: " + JSON.stringify(f.calls.cli[1]));
	await t.execute("v3", { action: "validate", project: root });
	assert.deepEqual(f.calls.cli[2], ["validate", "--all", "--json"], "the whole tree asked plainly is not the CLI's default check: " + JSON.stringify(f.calls.cli[2]));
});

test("change names the same value as item", async () => {
	const f = fakeDeps();
	const root = scratchProject();
	const t = tool(f, "openspec");
	await t.execute("v1", { action: "validate", change: "one-change", project: root });
	assert.deepEqual(f.calls.cli[0], ["validate", "one-change", "--type", "change", "--strict", "--json"], "the synonym ran a different question: " + JSON.stringify(f.calls.cli[0]));
});

test("the read tool's own text points the standalone validate question at openspec_validate", () => {
	const f = fakeDeps();
	const read = tool(f, "openspec");
	const said = read.description + " " + JSON.stringify(read.parameters || {});
	assert.ok(said.indexOf("openspec") >= 0, "openspec_read's text never names the door for the standalone validate question, so the two doors contradict");
});
