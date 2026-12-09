// The tool that opens and archives a change must reach the root its call names, the way every other tool does:
// a registered store id, the name of a sub-project holding an openspec/, or a repository path.
//   bun test units/workbench/change-tool-root.test.mjs
//
// Measured 2026-11-26: openspec_change resolves its root with locateRoot(deps, params.project) and never reads
// params.store, so { action: "archive", change, confirm, store: "pi-translator" } was answered
// "No OpenSpec root here" against the session's own directory, while the same call with a project path moved the
// change and synced its specs.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

const CLOSED = "- [x] 1.1 a closed row\n";
const NO_CAPABILITIES = "# the-stored-change\n\n## Capabilities\n\n### New Capabilities\n\nNone.\n\n### Modified Capabilities\n\nNone.\n";

function scratchChange(root, name) {
	mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), CLOSED);
	writeFileSync(join(root, "openspec", "changes", name, "proposal.md"), NO_CAPABILITIES);
	writeFileSync(join(root, "openspec", "changes", name, "work.json"), JSON.stringify({ stages: { explore: { state: "approved", at: "2026-11-26", set_at: "2026-11-26T09:00:00Z", set_by: "the reader", reason: "his word on the explore" } } }));
	writeFileSync(join(root, "openspec", "changes", name, "README.md"), `# ${name}\n\na stored change\n`);
	return root;
}

function host(opts) {
	const o = opts || {};
	const dir = mkdtempSync(join(tmpdir(), "change-tool-session-"));
	const stores = o.stores || [];
	const calls = { cli: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, cwd) => {
			calls.cli.push({ argv: argv.slice(), cwd: cwd === undefined ? "" : String(cwd) });
			if (argv.join(" ").indexOf("store list --json") !== -1) {
				return { code: 0, stdout: JSON.stringify({ stores: stores, status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: JSON.stringify({ ok: true, change: { id: argv[1] } }), stderr: "", killed: false, failedToStart: null };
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
	return { deps: deps, tools: buildTools(deps), dir: dir, calls: calls };
}

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, `the tool is built: ${name}`);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("an archive asked through a store runs in that store's repository (1.1)", async () => {
	const stored = scratchChange(mkdtempSync(join(tmpdir(), "change-tool-repo-")), "the-stored-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchChange(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec").execute("c1", {
		action: "archive", change: "the-stored-change", confirm: "the-stored-change", store: "pi-workbench",
	}));

	assert.ok(answer.indexOf("No OpenSpec root") === -1, `the store names the root the archive works in: ${answer.slice(0, 400)}`);
	const ran = h.calls.cli.filter((c) => c.argv[0] === "archive");
	assert.equal(ran.length, 1, `one archive command ran: ${JSON.stringify(h.calls.cli)}`);
	assert.ok(ran[0].argv.join(" ").indexOf("--store pi-workbench") !== -1, `it carries the store the call named: ${ran[0].argv.join(" ")}`);
	assert.equal(ran[0].cwd, stored, `it ran in the store's repository: ${ran[0].cwd}`);
});

test("a change opened through a store runs its command in that store's repository (1.1)", async () => {
	const stored = mkdtempSync(join(tmpdir(), "change-tool-repo-"));
	mkdirSync(join(stored, "openspec", "changes"), { recursive: true });
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });

	const answer = textOf(await tool(h, "openspec").execute("c2", {
		action: "new", change: "a-change-named-by-store", store: "pi-workbench", description: "opened through a store id",
		whose: "the reader", reason: "One word on the explore.",
	}));

	assert.ok(answer.indexOf("No OpenSpec root") === -1, `the store names the root the open works in: ${answer.slice(0, 400)}`);
	const ran = h.calls.cli.filter((c) => c.argv.join(" ").indexOf("new") === 0);
	assert.equal(ran.length, 1, `one open command ran: ${JSON.stringify(h.calls.cli)}`);
	assert.ok(ran[0].argv.join(" ").indexOf("--store pi-workbench") !== -1, `it carries the store: ${ran[0].argv.join(" ")}`);
	assert.equal(ran[0].cwd, stored, `it ran in the store's repository: ${ran[0].cwd}`);
});

test("a store the machine does not register is refused with the ids it knows (1.2)", async () => {
	const stored = scratchChange(mkdtempSync(join(tmpdir(), "change-tool-repo-")), "the-stored-change");
	const h = host({ stores: [{ id: "pi-workbench", root: stored }] });
	scratchChange(h.dir, "the-sessions-own-change");

	const answer = textOf(await tool(h, "openspec").execute("c3", {
		action: "archive", change: "the-sessions-own-change", confirm: "the-sessions-own-change", store: "no-such-store",
	}));

	assert.match(answer, /no-such-store/, `the refusal names the store it could not resolve: ${answer.slice(0, 400)}`);
	assert.match(answer, /pi-workbench/, `and names the ids the machine registers: ${answer.slice(0, 400)}`);
	assert.equal(h.calls.cli.filter((c) => c.argv[0] === "archive").length, 0, `no archive ran in a directory the call did not name: ${JSON.stringify(h.calls.cli)}`);
});

// Row 1.1 of the-openspec-calls-find-their-root-by-the-change-name: a call that names a change names which
// repository the work is in, and a working directory above two roots answers the call in the root that holds it
// instead of refusing and asking for the root by hand. Red first (2026-12-05): the refusal above several roots
// stands for every call today, including the one that names a change exactly one child holds.

const REFUSAL_MARK = "this directory holds no openspec/ of its own";

function hostAboveTwoRoots() {
	const h = host();
	mkdirSync(join(h.dir, "alpha", "openspec", "changes"), { recursive: true });
	mkdirSync(join(h.dir, "beta", "openspec", "changes"), { recursive: true });
	return h;
}

test("a call above two roots that names a change one child holds works in that child (1.1)", async () => {
	const h = hostAboveTwoRoots();
	mkdirSync(join(h.dir, "alpha", "openspec", "changes", "the-held-change"), { recursive: true });
	writeFileSync(join(h.dir, "alpha", "openspec", "changes", "the-held-change", "tasks.md"), "- [x] 1.1 a closed row\n");
	writeFileSync(join(h.dir, "alpha", "openspec", "changes", "the-held-change", "proposal.md"), NO_CAPABILITIES);

	const answer = textOf(await tool(h, "openspec").execute("c1", { action: "rows", change: "the-held-change" }));

	assert.ok(answer.indexOf(REFUSAL_MARK) === -1, `the call was refused above the roots although exactly one holds the change it names: ${answer.slice(0, 400)}`);
});

test("a change no child holds leaves the refusal standing (1.1)", async () => {
	const h = hostAboveTwoRoots();
	const answer = textOf(await tool(h, "openspec").execute("c2", { action: "rows", change: "no-such-change" }));
	assert.ok(answer.indexOf(REFUSAL_MARK) !== -1, `the refusal went away for a change no root holds: ${answer.slice(0, 400)}`);
});

test("a change two children both hold leaves the refusal standing (1.1)", async () => {
	const h = hostAboveTwoRoots();
	mkdirSync(join(h.dir, "alpha", "openspec", "changes", "the-twin-change"), { recursive: true });
	mkdirSync(join(h.dir, "beta", "openspec", "changes", "the-twin-change"), { recursive: true });
	writeFileSync(join(h.dir, "alpha", "openspec", "changes", "the-twin-change", "tasks.md"), "- [x] 1.1 a closed row\n");
	writeFileSync(join(h.dir, "beta", "openspec", "changes", "the-twin-change", "tasks.md"), "- [x] 1.1 a closed row\n");
	const answer = textOf(await tool(h, "openspec").execute("c3", { action: "rows", change: "the-twin-change" }));
	assert.ok(answer.indexOf(REFUSAL_MARK) !== -1, `the machine picked between two roots that both hold the change: ${answer.slice(0, 400)}`);
});
