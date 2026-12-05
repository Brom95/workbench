// Row 1.1 of openspec/changes/the-change-opens-only-after-his-word-on-the-explore. The reader's word of 2026-12-05
// («Изменение создается только после того, как пользователь одобрил выводы сделанные в explore шаге. Иногда
// рассуждение не приводит к изменениям, по этому артефакты нужно заводить после того, как выводы explore одобрены.»)
// moves the gate: the change itself opens only with his word on the explore, and the creation call carries it.
//
// Against the 2026-12-05 tree both cases are red for the reason this change exists: openspec_change action=new
// (units/workbench/index.ts:2844) creates the directory with no approval check and writes no work record, so a
// creation with no word is answered with the CLI's ok and a creation with his word leaves no record born holding
// the approval and the armed goal.
//
// Run: bun test --timeout 30000 units/workbench/change-opens-only-with-his-word.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools } from "./index.ts";

const CH = "a-change-opened-after-his-word";

// The host shape units/workbench/change-tool-root.test.mjs carries: a scratch root and a CLI that answers ok, so
// the only thing this file measures is the gate the tool itself holds.
function host() {
	const dir = mkdtempSync(join(tmpdir(), "change-opens-only-with-his-word-"));
	mkdirSync(join(dir, "openspec", "changes"), { recursive: true });
	const deps = {
		binary: "openspec",
		runCli: async (argv) => {
			if (argv.join(" ").indexOf("store list --json") !== -1) {
				return { code: 0, stdout: JSON.stringify({ stores: [], status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: JSON.stringify({ ok: true, change: { id: argv[2] } }), stderr: "", killed: false, failedToStart: null };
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
		binaryDate: () => "2026-12-05",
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

function tool(h, name) {
	const found = h.tools.find((t) => t.name === name);
	assert.ok(found, "the tool is built: " + name);
	return found;
}

function textOf(result) {
	return (result.content || []).map((c) => c.text).join("");
}

test("a creation asked with no word of the reader is refused and creates nothing", async () => {
	const h = host();
	try {
		const answer = textOf(await tool(h, "openspec_change").execute("c1", { action: "new", change: CH }));
		assert.match(answer, /explore/, "the refusal names the stage whose word is missing: " + answer);
		assert.match(answer, /whose/, "the refusal names the arguments that carry his word: " + answer);
		assert.equal(existsSync(join(h.dir, "openspec", "changes", CH)), false, "the refused creation created the change directory");
	} finally {
		rmSync(h.dir, { recursive: true, force: true });
	}
});

test("the creation call carries his word: the change opens with its record born holding the explore approval and the goal armed under his hand", async () => {
	const h = host();
	try {
		const answer = textOf(await tool(h, "openspec_change").execute("c2", {
			action: "new", change: CH, whose: "the reader", reason: "One word on the explore.", goalText: "Carry the change to its archive.",
		}));
		const recordPath = join(h.dir, "openspec", "changes", CH, "work.json");
		assert.ok(existsSync(recordPath), "the creation wrote no work record; the answer said: " + answer);
		const record = JSON.parse(readFileSync(recordPath, "utf8"));
		assert.equal(record.stages.explore.state, "approved");
		assert.equal(record.stages.explore.set_by, "the reader");
		assert.equal(record.goal.state, "active");
		assert.equal(record.goal.set_by, "the reader");
		assert.match(record.goal.set_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
		assert.match(answer, /explore/, "the answer quotes the approval the record was born with: " + answer);
	} finally {
		rmSync(h.dir, { recursive: true, force: true });
	}
});
