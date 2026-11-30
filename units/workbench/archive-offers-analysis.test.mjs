// Rows 1 and 2 of the-analysis-run-and-the-readers-words-are-kernel-work: the reader's word of 2026-12-03 is that
// the session analysis is kernel work and not a line in the standing rules. The kernel notices a change being
// archived and puts the offer into the session that archived it; whether an analysis runs is his alone. The standing
// rules no longer carry the obligation, so nothing but the kernel can make the offer.
//
// Run: bun test units/workbench/archive-offers-analysis.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeDeps, default as activate } from "./index.ts";

const CAP = "planning-tools";
const CHANGE = "a-change-whose-rows-are-closed";
const SECOND = "a-second-archived-change";

// One change planted in a scratch root: a live spec, a proposal that promises the capability, a delta that holds it,
// and a checklist whose single row is closed - the shape an archive is allowed to move.
function plantChange(root, name) {
	mkdirSync(join(root, "openspec", "specs", CAP), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", CAP, "spec.md"), "# " + CAP + " Specification\n\n## Purpose\n\nWhat this capability is for, in two sentences. It holds the requirements a run can rely on.\n\n### Requirement: A rule that stands\n\nThe rule, as it stands in the live spec.\n");
	const change = join(root, "openspec", "changes", name);
	mkdirSync(join(change, "specs", CAP), { recursive: true });
	writeFileSync(join(change, "proposal.md"), "# Proposal\n\n## Why\n\nA reason that stands on its own.\n\n## What Changes\n\n- One requirement is added to " + CAP + ".\n\n## Capabilities\n\n### Modified Capabilities\n\n- " + CAP + ": a requirement is added.\n\n## Impact\n\n- The tools.\n");
	writeFileSync(join(change, "tasks.md"), "# Tasks\n\n- [x] 1. The one row, closed.\n  Verify: it was measured, and the line says so.\n");
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: name, rows: [] }));
	writeFileSync(join(change, "specs", CAP, "spec.md"), "## MODIFIED Requirements\n\n### Requirement: A rule that stands\n\nThe rule, restated as a delta.\n");
	return change;
}

function fixture() {
	const root = mkdtempSync(join(tmpdir(), "archive-offers-analysis-"));
	plantChange(root, CHANGE);
	return root;
}

// The CLI the fixture answers with: a validation that passes and an archive that moves the change the way the real
// one moves it - by the name the command carries, into a date-prefixed directory - so the kernel sees an archive
// that happened rather than one asked for.
function recorder(root, runs) {
	let moved = 0;
	return (argv) => {
		runs.push(argv);
		if (argv[0] === "validate") {
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ summary: { totals: { items: 1, passed: 1, failed: 0 } }, items: [{ valid: true }] }), stderr: "", killed: false });
		}
		if (argv[0] === "archive") {
			const name = String(argv[1] || CHANGE);
			moved += 1;
			const where = join(root, "openspec", "changes", "archive", "2026-12-0" + moved + "-" + name);
			mkdirSync(join(root, "openspec", "changes", "archive"), { recursive: true });
			renameSync(join(root, "openspec", "changes", name), where);
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ archived: name, moved_to: where }), stderr: "", killed: false });
		}
		return Promise.resolve({ code: 0, stdout: "{}", stderr: "", killed: false });
	};
}

function session(root, logs) {
	const handlers = {};
	const tools = [];
	const pi = {
		registerTool: (tool) => { tools.push(tool); },
		on: (name, handler) => { (handlers[name] = handlers[name] || []).push(handler); },
		getSettings: () => ({ codemode: { mode: "only" } }),
		getAllTools: () => [{ name: "codemode", exposure: "model-only" }],
		getActiveTools: () => ["codemode"],
		setActiveTools: () => undefined,
	};
	const home = mkdtempSync(join(tmpdir(), "archive-offer-home-"));
	const runs = [];
	const deps = makeDeps({
		cwd: () => root,
		log: (line) => { logs.push(String(line)); },
		dataHome: () => home,
		agentHome: () => home,
		runCli: recorder(root, runs),
	});
	activate(pi, deps);
	return { logs, runs, tools, fire: async (name, event, ctx) => { const handed = []; for (const h of handlers[name] || []) { const out = await h(event || {}, ctx || {}); if (out && out.entries) handed.push(...out.entries); } return handed; } };
}

function changeTool(run) {
	const tool = run.tools.filter((t) => t.name === "openspec_change")[0];
	assert(tool !== undefined, "the extension registered no openspec_change tool: " + run.tools.map((t) => t.name).join(", "));
	return tool;
}

test("a change archived during a run leaves an analysis offer in the session that archived it", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);
	const answer = await tool.execute("call-1", { action: "archive", change: CHANGE, confirm: CHANGE });
	const said = String((answer && answer.content && answer.content[0] && answer.content[0].text) || "");
	assert(/archiv/i.test(said) && !/refus/i.test(said), "the fixture archive never happened: " + said.slice(0, 300));
	const handed = await run.fire("agent_before_settle", {}, { cwd: root });
	const offer = handed.filter((entry) => /analysis/i.test(String((entry && entry.content) || "")))[0];
	assert(offer !== undefined, "the archive was reported as done and no analysis offer reached the session; the settle boundary handed " + handed.length + " entries: " + JSON.stringify(handed).slice(0, 400));
	const body = String(offer.content);
	assert(/reader/i.test(body), "the offer does not say the analysis runs on the reader's word: " + body.slice(0, 400));
	assert(/extension/i.test(body) && /rule/i.test(body), "the offer does not name what an analysis may change: " + body.slice(0, 400));
});

test("the offer names the run's tool and rule use, not the change's own record, and the kernel starts nothing itself", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);

	// The offer belongs to an archive and to nothing else: a settle with no archive behind it hands no message.
	const quiet = await run.fire("agent_before_settle", {}, { cwd: root });
	assert.equal(quiet.length, 0, "a settle with no archive behind it hands no offer: " + JSON.stringify(quiet).slice(0, 300));

	await tool.execute("call-2", { action: "archive", change: CHANGE, confirm: CHANGE });
	const handed = await run.fire("agent_before_settle", {}, { cwd: root });
	const kinds = handed.map((entry) => (entry && entry.customType) || "");
	const offers = kinds.filter((kind) => kind === "workbench-analysis-offer").length;
	const carries = kinds.filter((kind) => kind === "self-analysis-boundary").length;
	assert.equal(offers, 1, "the archive handed " + offers + " analysis offers where one is owed: " + JSON.stringify(kinds).slice(0, 300));
	assert.equal(carries, 0, "the archive boundary still carried a skill body whole - row 1.6 took the carriage out: " + JSON.stringify(kinds).slice(0, 300));
	const offer = handed.filter((entry) => ((entry && entry.customType) || "") === "workbench-analysis-offer")[0];
	const body = String(offer.content);
	assert(body.indexOf("tasks.md") === -1 && body.indexOf("work.json") === -1, "the offer still hands the analysis the change's own checklist and record: " + body.slice(0, 400));
	assert(/tool/i.test(body) && /rule/i.test(body), "the offer does not name the run's tool use and the rules it worked under as what the analysis reads: " + body.slice(0, 400));
	assert(/not the subject/.test(body), "the offer does not say the change's own paperwork is not the subject: " + body.slice(0, 400));
	assert(/reader's named word|only on the reader/.test(body), "the offer does not name the reader's named word for what it does not do: " + body.slice(0, 400));
	// Row 1 of the-analysis-rules-live-in-a-skill-the-offer-names: the offer states what the
	// analysis is for and names the skill that carries how it is run.
	assert(/session-harness-analysis/.test(body), "the offer does not name the skill that carries how an analysis is run: " + body.slice(0, 500));
	assert(/works faster and fail less/.test(body), "the offer does not state what the analysis is for: " + body.slice(0, 500));

	// Declining it costs nothing, and the kernel started nothing while waiting for his word: no new change, no
	// analysis of its own, and no second ask at the next settle.
	const left = readdirSync(join(root, "openspec", "changes")).filter((n) => n !== "archive").sort();
	assert.deepEqual(left, [], "the session that was handed the offer opened no change and started no analysis of its own: " + left.join(", "));
	const second = await run.fire("agent_before_settle", {}, { cwd: root });
	assert.equal(second.length, 0, "the offer is handed once, so the boundary asks for no further turn after it: " + JSON.stringify(second.map((e) => e && e.customType)).slice(0, 300));
	const lines = logs.filter((line) => /session-analysis/.test(line));
	assert(lines.length > 0, "the hand is nameable in the journal after the fact: " + logs.slice(0, 6).join(" | "));

	// And a later archive offers again: the offer is not a once-per-session favour.
	plantChange(root, SECOND);
	await tool.execute("call-3", { action: "archive", change: SECOND, confirm: SECOND });
	const later = await run.fire("agent_before_settle", {}, { cwd: root });
	const named = later.filter((e) => /analysis/i.test(String((e && e.content) || "")) && String((e && e.content) || "").indexOf(SECOND) !== -1)[0];
	assert(named !== undefined, "the next archive offers again, naming its own change: " + JSON.stringify(later.map((e) => e && e.customType)).slice(0, 300));
});
// Row 2 of the-analysis-rules-live-in-a-skill-the-offer-names: the method the offer points at is a file the
// workbench ships, and its aim is the first thing it states. This reads the checkout's own skill directory -
// not a temp ground - because the shipped bytes are what the installer copies.
test("the shipped analysis skill states its aim in its first lines", () => {
	const here = dirname(fileURLToPath(import.meta.url));
	const skill = join(here, "..", "..", "skills", "session-harness-analysis", "SKILL.md");
	const text = readFileSync(skill, "utf8");
	const head = text.split("\n").slice(0, 14).join("\n");
	assert(/session-harness-analysis/.test(text.slice(0, 200)), "the skill file does not carry its own name: " + text.slice(0, 120));
	assert(/faster/i.test(head) && /fail less/i.test(head), "the skill does not state its aim of a harness that works faster and fails less in its first lines: " + head.slice(0, 300));
	assert(/session's own record|its own record/i.test(text), "the skill does not name the session's own record as what the analysis reads: " + text.slice(0, 300));
	assert(/rule|extension/.test(text), "the skill does not name the shapes an outcome takes: " + text.slice(0, 300));
	// Row 1 of an-analysis-says-what-stops-happening: a finding is reported by what stops
	// happening once it is worked, and a mechanism left alone is named as such.
	assert(/stops happening/i.test(text), "the skill does not state that a finding is reported by what stops happening once it is worked: " + text.slice(-400));
	assert(/left alone|deliberately not proposed/i.test(text), "the skill does not say that a mechanism considered and not changed is reported as such: " + text.slice(-400));
});

test("the offer states what its own boundary already did (1.4)", async () => {
	const root = fixture();
	const logs = [];
	const run = session(root, logs);
	await run.fire("session_start", { reason: "startup" }, { cwd: root });
	const tool = changeTool(run);
	await tool.execute("call-3", { action: "archive", change: CHANGE, confirm: CHANGE });
	const handed = await run.fire("agent_before_settle", {}, { cwd: root });
	const offer = handed.filter((entry) => ((entry && entry.customType) || "") === "workbench-analysis-offer")[0];
	assert(offer !== undefined, "no offer reached the session: " + JSON.stringify(handed.map((entry) => entry && entry.customType)));
	const body = String(offer.content);
	assert(/carried/.test(body), "the offer says nothing about the analysis skill the same boundary carried: " + body.slice(0, 600));
	assert(/proposal per finding/.test(body) && /or nothing/.test(body), "the offer does not state what the session may write at this boundary and what it may leave unwritten: " + body.slice(0, 700));
	assert(/wrote nothing itself/.test(body), "the offer does not say the kernel wrote nothing of its own at the boundary: " + body.slice(0, 700));
	assert(/task rows/.test(body) && /reader's named word/.test(body), "the offer does not name opening a change with rows, working it and archiving as the reader's named word: " + body.slice(0, 700));
});
