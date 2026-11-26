// Two answers of the reading door that leave the caller to guess: a refused call that hands back a shape with no
// action in it, and a whole-tree check that answers with the CLI's bare error and never says which item it stopped at.
//   bun test units/workbench/read-answer-refusals.test.mjs
//
// Measured 2026-11-26: openspec_query { calls: [...], store: "pi-translator" } was answered
// { action: "", args: { store: ... } }; openspec_query { action: "validate", args: { strict: true } } over a root
// holding ten queued changes came back as "openspec exited 1: ERROR file: Change must have at least one delta" with
// no item named, although the CLI had printed per-item verdicts.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

function host(opts) {
	const o = opts || {};
	const dir = mkdtempSync(join(tmpdir(), "read-answer-"));
	mkdirSync(join(dir, "openspec", "changes"), { recursive: true });
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, _cwd) => {
			const key = argv.join(" ");
			if (o.validateAll !== undefined && key.indexOf("validate --all") === 0) return o.validateAll;
			if (key.indexOf("store list --json") !== -1) return { code: 0, stdout: JSON.stringify({ stores: [], status: [] }), stderr: "", killed: false, failedToStart: null };
			return { code: 0, stdout: JSON.stringify({ ok: true }), stderr: "", killed: false, failedToStart: null };
		},
		runProgram: async () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		cwd: () => dir,
		log: () => {},
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
		existsDir: (p) => { try { return statSync(p).isDirectory(); } catch { return false; } },
		listDir: (p) => { try { return readdirSync(p); } catch { return []; } },
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		installedVersion: () => "1.16.1",
		binaryDate: () => "2026-11-26",
		fetchUpstream: async () => ({ tag: "v1.16.1", date: "2026-11-07" }),
		stateFile: join(dir, "state.json"),
		restartMarkerFile: () => join(dir, "self-restart", "marker.json"),
		selfRestartWindowMs: 600000,
		readJson: () => null,
		writeJson: () => {},
		ttlMs: 60000,
		now: () => 1000,
		binPath: () => join(dir, "openspec-bin"),
		runInstall: () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
		callTimeoutMs: 5000,
		maxAnswerChars: 24000,
		sessionId: () => "test-session",
		surfaceRecords: () => [],
		sessionToolInventory: () => null,
	};
	return { deps: deps, tools: buildTools(deps), dir: dir };
}

function door(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the door is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("a batch call refused at the top names the actions its list carries (1.1)", async () => {
	const h = host({});
	const answer = textOf(await door(h, "openspec_query").execute("q1", {
		calls: [{ action: "changes", args: {} }, { action: "rows", args: { change: "one-change" } }],
		store: "pi-workbench",
	}));
	assert.ok(answer.indexOf('action: ""') === -1, "the corrected shape carries no empty action: " + answer.slice(0, 500));
	assert.match(answer, /changes/, "it names the actions the list carried: " + answer.slice(0, 500));
	assert.match(answer, /rows/, "both of them: " + answer.slice(0, 500));
});

test("a batch element with its argument at the wrong level names that element's action (1.1)", async () => {
	const h = host({});
	const answer = textOf(await door(h, "openspec_query").execute("q2", {
		calls: [{ action: "changes", store: "pi-workbench" }],
	}));
	assert.match(answer, /element 1/, "it says which element it refused: " + answer.slice(0, 500));
	assert.match(answer, /changes/, "and names the action that element asked: " + answer.slice(0, 500));
});

test("a whole-tree check that stopped names the item it stopped at (2.1)", async () => {
	const stopped = {
		code: 1,
		stdout: JSON.stringify({
			items: [
				{ id: "a-queued-change", type: "change", valid: false, issues: [{ level: "ERROR", path: "file", message: "Change must have at least one delta. No deltas found." }] },
				{ id: "a-finished-change", type: "change", valid: true, issues: [] },
				{ id: "telegram-bridge", type: "spec", valid: true, issues: [] },
			],
			summary: { totals: { items: 3, passed: 2, failed: 1 } },
		}),
		stderr: "",
		killed: false,
		failedToStart: null,
	};
	const h = host({ validateAll: stopped });
	const answer = textOf(await door(h, "openspec_query").execute("q3", { action: "validate", args: { strict: true } }));
	assert.match(answer, /a-queued-change/, "the answer names the item the CLI refused: " + answer.slice(0, 700));
	assert.match(answer, /1 failed of 3|1 of 3 items failed/, "and gives the counts the CLI printed: " + answer.slice(0, 700));
	assert.match(answer, /args: \{ item: "<change>" \}/, "and the question that checks one item: " + answer.slice(0, 700));
});
