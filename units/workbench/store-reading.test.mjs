// A store is a root a tool call can name. Each separated repository registers itself as a store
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

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("a store named by the call is read as its own OpenSpec root (1.3)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q1", { action: "changes", args: { store: "pi-workbench" } }));

	assert.ok(answer.includes("the-stored-repos-change"), "the store's own change is the answer: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "the session directory's change is not answered: " + answer.slice(0, 500));
	assert.ok(answer.includes(stored), "the answer names the root it read: " + answer.slice(0, 500));
});

test("a store the machine does not register is refused with the ids it knows (1.3)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q2", { action: "changes", args: { store: "no-such-store" } }));

	assert.match(answer, /no store named "no-such-store"/, "the refusal names the id it could not find: " + answer.slice(0, 500));
	assert.match(answer, /pi-workbench/, "and names the stores this machine does register: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "no answer is built from the session's own repository: " + answer.slice(0, 500));
});

test("a project path still names the root it reads (1.3)", async () => {
	const other = scratchRepo(mkdtempSync(join(tmpdir(), "store-path-")), "the-other-repos-change");
	const h = host({});
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q3", { action: "changes", project: other }));
	assert.ok(answer.includes("the-other-repos-change"), "a path is read as the root it points at: " + answer.slice(0, 400));
	assert.ok(!answer.includes("the-sessions-own-change"), "and not as the session's own directory: " + answer.slice(0, 400));
});

test("the store registry answers which stores a call may name (1.3)", async () => {
	const h = host({ stores: [{ id: "pi-workbench", root: "/scratch/pi-workbench" }, { id: "pi-translator", root: "/scratch/pi-translator" }] });
	const answer = textOf(await tool(h, "openspec_project").execute("p1", { action: "stores" }));
	assert.ok(answer.includes("pi-workbench") && answer.includes("pi-translator"), "both new stores are named: " + answer.slice(0, 600));
});

// Rows 1.2 and 1.3 of the-read-tool-answers-finished-work-and-takes-store-either-way: the store names the root a
// call works in, which is the same decision the `project` argument makes and which the tool already takes at the
// top of a call. An argument that belongs to one action is a different thing and stays refused.

test("a store written beside the action reads the store's own repository (1.2)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-repo-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q4", { action: "changes", store: "pi-workbench" }));
	assert.ok(answer.includes("the-stored-repos-change"), "the store named at the top of the call was not used: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "the session's own directory answered instead: " + answer.slice(0, 500));
});

test("a batch entry keeps its own store and the call-level store fills the entries that name none (1.3)", async () => {
	const first = scratchRepo(mkdtempSync(join(tmpdir(), "store-batch-a-")), "the-first-stores-change");
	const second = scratchRepo(mkdtempSync(join(tmpdir(), "store-batch-b-")), "the-second-stores-change");
	const h = host({ stores: [{ id: "first", root: first }, { id: "second", root: second }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q5", {
		store: "first",
		calls: [{ action: "changes", args: {} }, { action: "changes", args: { store: "second" } }],
	}));
	assert.ok(answer.includes("the-first-stores-change"), "the call-level store did not reach the entry naming none: " + answer.slice(0, 700));
	assert.ok(answer.includes("the-second-stores-change"), "the entry's own store was overridden: " + answer.slice(0, 700));
	assert.ok(!answer.includes("the-sessions-own-change"), "an entry was answered from the session's own directory: " + answer.slice(0, 700));
});

test("an argument that arrives at the top of the call is read there, not dropped (1.3, superseded by row 1.2 of the-tool-surface-answers-its-own-failures)", async () => {
	const stored = scratchRepo(mkdtempSync(join(tmpdir(), "store-refuse-")), "the-stored-repos-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });

	// What this case measured on 2026-11-09 was the hazard of a top-level argument dropped on the floor: validate
	// given an item there ran validate --all and a one-change check reported the whole tree. The hazard is closed
	// by reading the argument wherever it stands rather than refusing its position, so the same call now answers
	// the question that was asked.
	const answer = textOf(await tool(h, "openspec_read").execute("q6", { action: "validate", item: "the-stored-repos-change", store: "pi-workbench" }));
	const asked = h.calls.cli.filter((argv) => argv[0] === "validate");
	// The host lists its stores before the read resolves a store id, so the question is what the validate ran on.
	assert.equal(asked.length, 1, "the call that named its argument at the top ran no validate: " + JSON.stringify(h.calls.cli));
	assert.ok(asked[0].indexOf("the-stored-repos-change") !== -1, "the named item did not reach the command: " + JSON.stringify(asked[0]));
	assert.ok(asked[0].indexOf("--all") === -1, "the whole tree was checked instead of the item named: " + JSON.stringify(asked[0]));
	assert.ok(answer.indexOf("the-stored-repos-change") !== -1, "the answer is not about the change named: " + answer.slice(0, 300));

	// One name standing at both levels saying different things is still refused, and the refusal names both shapes.
	const clash = textOf(await tool(h, "openspec_read").execute("q7", { action: "validate", item: "the-stored-repos-change", args: { item: "a-different-change" }, store: "pi-workbench" }));
	assert.match(clash, /both levels/, "a disagreement between the two levels was answered instead of refused: " + clash.slice(0, 300));
	assert.match(clash, /item/, "the refusal does not name the field that disagrees: " + clash.slice(0, 300));
	assert.equal(h.calls.cli.filter((argv) => argv[0] === "validate").length, 1, "the refused call ran a second validate: " + JSON.stringify(h.calls.cli));
});

// Rows 1.1, 1.2 and 2.1 of the-read-tool-reads-the-root-every-argument-level-names: the repository a call names is
// read from every level that names it. Measured 2026-11-27 on the live tool: { action: "changes", args: { project:
// "<workspace>/pibot_project/pi-translator" } } was refused in words describing the
// session's own directory, and the element-level refusal that tells a caller to write the argument under args
// printed a shape the tool then refused.

test("a repository named inside the action's own arguments is read from that repository (1.1)", async () => {
	const other = scratchRepo(mkdtempSync(join(tmpdir(), "args-project-")), "the-args-named-repos-change");
	const h = host({});
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q7", { action: "changes", args: { project: other } }));
	assert.ok(answer.includes("the-args-named-repos-change"), "the repository named under args was not read: " + answer.slice(0, 500));
	assert.ok(!answer.includes("the-sessions-own-change"), "the answer came from the session's own directory: " + answer.slice(0, 500));
	assert.ok(answer.includes(other), "the answer does not name the root it read: " + answer.slice(0, 500));
});

test("a question of a list names its own repository by path (1.2)", async () => {
	const first = scratchRepo(mkdtempSync(join(tmpdir(), "list-project-a-")), "the-first-stores-change");
	const second = scratchRepo(mkdtempSync(join(tmpdir(), "list-project-b-")), "the-path-named-repos-change");
	const h = host({ stores: [{ id: "first", root: first }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec_read").execute("q8", {
		store: "first",
		calls: [{ action: "changes", args: {} }, { action: "changes", args: { project: second } }],
	}));
	assert.ok(answer.includes("the-first-stores-change"), "the call-level store did not reach the entry naming none: " + answer.slice(0, 800));
	assert.ok(answer.includes("the-path-named-repos-change"), "the entry naming a repository path was not read there: " + answer.slice(0, 800));
	assert.ok(answer.includes(second), "the entry naming a path does not say which root it read: " + answer.slice(0, 800));
	assert.ok(!answer.includes("the-sessions-own-change"), "an entry was answered from the session's own directory: " + answer.slice(0, 800));
});

test("the call a stray-argument refusal prints is a call the tool reads (2.1)", async () => {
	const named = scratchRepo(mkdtempSync(join(tmpdir(), "printed-shape-")), "the-printed-shape-change");
	const h = host({ stores: [{ id: "named", root: named }] });
	scratchRepo(h.dir, "the-sessions-own-change");

	const refused = textOf(await tool(h, "openspec_read").execute("q9", { calls: [{ action: "changes", store: "named" }] }));
	assert.match(refused, /arrived at the top level of batch element 1/, "the element-level stray key was not refused: " + refused.slice(0, 400));
	assert.match(refused, /as \{ action: "changes", args: \{ store: \.\.\. \} \}/, "the refusal did not print the shape it wants: " + refused.slice(0, 400));

	const rewritten = textOf(await tool(h, "openspec_read").execute("q10", {
		calls: [{ action: "changes", args: { store: "named" } }, { action: "changes", args: { project: named } }],
	}));
	assert.ok(rewritten.indexOf("does not take") === -1 && rewritten.indexOf("arrived at the top level") === -1,
		"the shape the refusal printed was refused again: " + rewritten.slice(0, 600));
	assert.ok(rewritten.includes("the-printed-shape-change"), "the rewritten call answered no repository: " + rewritten.slice(0, 600));
	assert.ok(!rewritten.includes("the-sessions-own-change"), "the rewritten call was answered from the session's own directory: " + rewritten.slice(0, 600));
});
// Row 1.1 of the-cli-profiles-openspec-commands-reach-the-agent. A registration outlives the directory it points
// at: openspec store list answered pi-translator for a root the checkout no longer held (measured 2026-11-28,
// before the reader removed it), and the listing this tool composes said nothing about it.
test("a store whose root is gone is named where stores are listed (1.1)", async () => {
	const held = scratchRepo(mkdtempSync(join(tmpdir(), "store-held-")), "one-change");
	const h = host({ stores: [{ id: "pi-held", root: held }, { id: "pi-gone", root: join(held, "root-that-is-not-there") }] });
	const listed = textOf(await tool(h, "openspec_project").execute("p1", { action: "stores" }));
	assert.ok(/pi-gone[^\n]*not a directory here/i.test(listed), "the stores listing names no root this machine does not hold: " + listed.slice(0, 600));
	assert.ok(listed.indexOf("openspec store unregister pi-gone") !== -1 && listed.indexOf("openspec store doctor pi-gone") !== -1, "the listing names no verb that checks or forgets the registration: " + listed.slice(0, 600));
	assert.ok(listed.indexOf("pi-held") !== -1 && listed.indexOf("pi-held - registered") === -1, "the store whose root stands is named once and not marked missing: " + listed.slice(0, 600));
	const readListed = textOf(await tool(h, "openspec_read").execute("r1", { action: "stores", project: held }));
	assert.ok(/not a directory here/i.test(readListed), "openspec_read answers the stores question with no word about the missing root: " + readListed.slice(0, 500));
});