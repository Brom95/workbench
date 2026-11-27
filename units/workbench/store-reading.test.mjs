// A store is a root a door call can name. Each separated repository registers itself as a store
// (openspec store register <path>), so a call that says { args: { store: "pi-workbench" } } must read that
// repository's own changes rather than the repository the session happens to work in.
//   bun test units/workbench/store-reading.test.mjs
//
// Measured 2026-11-26 (row 1.3 of each-extension-stands-in-its-own-repository): the store argument was accepted
// by the argument check and then dropped, so a call naming a store was answered with the session's own changes.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

const TASKS = "- [x] 1.1 a closed row\n- [ ] 1.2 an open row\n";

function scratchRepo(root, changeName) {
	mkdirSync(join(root, "openspec", "changes", changeName), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", changeName, "tasks.md"), TASKS);
	return root;
}

// The seam is the CLI call and the disk: the store registry is the CLI's own answer (openspec store list --json),
// faked here; every OpenSpec reading runs against real scratch files.
function host(opts) {
	const o = opts || {};
	const dir = mkdtempSync(join(tmpdir(), "store-session-"));
	const stores = o.stores || [];
	const calls = { cli: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, _cwd) => {
			calls.cli.push(argv.slice());
			if (argv.join(" ").indexOf("store list --json") !== -1) {
				return { code: 0, stdout: JSON.stringify({ stores: stores, status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: '{"ok":true}', stderr: "", killed: false, failedToStart: null };
		},
		runProgram: async () => ({ code: 0, stdout: "", stderr: "", killed: false, failedToStart: null }),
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
	return { deps: deps, tools: buildTools(deps), dir: dir, calls: calls };
}

function door(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the door is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("a store named by the call is read as its own OpenSpec root (1.3)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_query").execute("q1", { action: "changes", args: { store: "pi-workbench" } }));

	assert.ok(answer.includes("the-stored-repos-change"), "the store's own change is the answer: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "the session directory's change is not answered: " + answer.slice(0, 500));
	assert.ok(answer.includes(stored), "the answer names the root it read: " + answer.slice(0, 500));
});

test("a store the machine does not register is refused with the ids it knows (1.3)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_query").execute("q2", { action: "changes", args: { store: "no-such-store" } }));

	assert.match(answer, /no store named "no-such-store"/, "the refusal names the id it could not find: " + answer.slice(0, 500));
	assert.match(answer, /pi-workbench/, "and names the stores this machine does register: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "no answer is built from the session's own repository: " + answer.slice(0, 500));
});

test("a project path still names the root it reads (1.3)", async () => {
	const other = scratchRepo(mkdtempSync(join(tmpdir(), "store-path-")), "the-other-repos-change");
	const h = host({});
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_query").execute("q3", { action: "changes", project: other }));
	assert.ok(answer.includes("the-other-repos-change"), "a path is read as the root it points at: " + answer.slice(0, 400));
	assert.ok(!answer.includes("the-sessions-own-change"), "and not as the session's own directory: " + answer.slice(0, 400));
});

test("the store registry answers which stores a call may name (1.3)", async () => {
	const h = host({ stores: [{ id: "pi-workbench", root: "/scratch/pi-workbench" }, { id: "pi-translator", root: "/scratch/pi-translator" }] });
	const answer = textOf(await door(h, "openspec_project").execute("p1", { action: "stores" }));
	assert.ok(answer.includes("pi-workbench") && answer.includes("pi-translator"), "both new stores are named: " + answer.slice(0, 600));
});

// Rows 1.2 and 1.3 of the-read-door-answers-finished-work-and-takes-store-either-way: the store names the root a
// call works in, which is the same decision the `project` argument makes and which the door already takes at the
// top of a call. An argument that belongs to one action is a different thing and stays refused.

test("a store written beside the action reads the store's own repository (1.2)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_query").execute("q4", { action: "changes", store: "pi-workbench" }));
	assert.ok(answer.includes("the-stored-repos-change"), "the store named at the top of the call was not used: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "the session's own directory answered instead: " + answer.slice(0, 500));
});

test("a batch entry keeps its own store and the call-level store fills the entries that name none (1.3)", async () => {
	const first = scratchRepo(mkdtempSync(join(tmpdir(), "store-batch-a-")), "the-first-stores-change");
	const second = scratchRepo(mkdtempSync(join(tmpdir(), "store-batch-b-")), "the-second-stores-change");
	const h = host({ stores: [{ id: "first", root: first }, { id: "second", root: second }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await door(h, "openspec_query").execute("q5", {
		store: "first",
		calls: [{ action: "changes", args: {} }, { action: "changes", args: { store: "second" } }],
	}));
	assert.ok(answer.includes("the-first-stores-change"), "the call-level store did not reach the entry naming none: " + answer.slice(0, 700));
	assert.ok(answer.includes("the-second-stores-change"), "the entry's own store was overridden: " + answer.slice(0, 700));
	assert.ok(!answer.includes("the-sessions-own-change"), "an entry was answered from the session's own directory: " + answer.slice(0, 700));
});

test("an argument that belongs to one action is still refused at the top of the call (1.3)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-refuse-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });

	const answer = textOf(await door(h, "openspec_query").execute("q6", { action: "validate", item: "the-stored-repos-change", store: "pi-workbench" }));
	assert.match(answer, /arrived at the top level of the call/, "the refusal did not fire for a top-level item: " + answer.slice(0, 400));
	assert.match(answer, /the arguments this action reads|as \{ action: "validate"/, "the refusal does not name the action's own arguments: " + answer.slice(0, 400));
	assert.equal(h.calls.cli.length, 0, "a refused call ran a command: " + JSON.stringify(h.calls.cli));
});

