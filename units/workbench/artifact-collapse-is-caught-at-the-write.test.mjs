// Row 1.2 of change-artifacts-are-written-by-the-tools-that-own-them: a write to a change artifact is followed by a
// reading of the file back. A collapse is reported as an incident naming the file and what went missing, and the
// recovery is the version the repository history holds - never an artifact retyped from memory.
//
// The planted change stands in its own scratch git repository, so a history version exists to be named and read
// back. The collapse is produced at the file seam the tools already inject: writeFile stands for the write that
// leaves a 0-byte checklist (measured 2026-11-30 in openspec/changes/rules-are-complied-with-and-reconciled-at-every-
// boundary/tasks.md) and for the whole-file delta write that dropped its `## ADDED Requirements` heading.
//
// RED FIRST: today nothing follows the write, so the same calls leave the damaged file in place and say nothing.
//   bun test --timeout 30000 units/workbench/artifact-collapse-is-caught-at-the-write.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";
import { runProgram } from "./unit-support-core.js";

const NL = String.fromCharCode(10);
const CHANGE = "collapse-planted-change";
const CAPABILITY = "planted-collapse-capability";

const TASKS = [
	"# Tasks", "",
	"## 1. The reading follows the write", "",
	"- [ ] 1.1 A planted row with its criterion.",
	"  Verify: a planted check ran.",
	"- [x] 1.2 A planted closed row.",
	"  Verify: a planted check ran.",
	"  Measured 2026-11-25: planted evidence.",
].join(NL) + NL;

const PROPOSAL = [
	"# Proposal", "",
	"## Why", "", "A planted change stands for one delta.", "",
	"## What Changes", "", "- A planted delta is written.", "",
	"## Capabilities", "", "### New Capabilities", "",
	"- `planted-collapse-capability`: one planted requirement.", "",
	"### Modified Capabilities", "", "None.", "",
	"## Impact", "", "- The planted files.",
].join(NL) + NL;

const DELTA = [
	"## ADDED Requirements", "",
	"### Requirement: A planted requirement",
	"The planted requirement SHALL hold.", "",
	"#### Scenario: The planted case",
	"- **WHEN** the planted case runs",
	"- **THEN** it holds",
].join(NL) + NL;

const STAGES = { stages: {
	explore: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T15:00:00Z", set_by: "the reader", reason: "planted for row 1.2" },
	propose: { state: "approved", at: "2026-12-01", set_at: "2026-12-01T15:00:00Z", set_by: "the reader", reason: "planted for row 1.2" },
} };

async function git(root, argv) {
	const res = await runProgram(["git"].concat(argv), 20000, undefined, root);
	assert(res.code === 0, "git " + argv.join(" ") + " failed: " + String(res.stderr).slice(0, 300));
	return String(res.stdout).trim();
}

/** The planted change in its own scratch git repository, committed once so a history version exists to name. */
async function planted(opts) {
	const o = opts || {};
	const root = mkdtempSync(join(tmpdir(), "artifact-collapse-"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(join(change, "specs", CAPABILITY), { recursive: true });
	// The project holds the capability, so a MODIFIED delta aimed at it is a legal call - and the collapse the
	// reading must catch is that the file's own `## ADDED Requirements` heading is gone after the write.
	mkdirSync(join(root, "openspec", "specs", CAPABILITY), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", CAPABILITY, "spec.md"), "# planted-collapse-capability Specification" + NL + NL + "## Purpose" + NL + NL + "The planted capability carries one requirement." + NL + "Its delta is what the reading below checks." + NL + NL + "## Requirements" + NL + NL + "### Requirement: A planted requirement" + NL + "The planted requirement SHALL hold." + NL + NL + "#### Scenario: The planted case" + NL + "- **WHEN** the planted case runs" + NL + "- **THEN** it holds" + NL);
	const stores = { defaultStore: "root", stores: { root: { path: "." } } };
	writeFileSync(join(root, "openspec", "projects.json"), JSON.stringify(stores, null, 2) + NL);
	writeFileSync(join(change, "tasks.md"), o.tasks === undefined ? TASKS : o.tasks);
	writeFileSync(join(change, "proposal.md"), o.proposal === undefined ? PROPOSAL : o.proposal);
	writeFileSync(join(change, "specs", CAPABILITY, "spec.md"), o.delta === undefined ? DELTA : o.delta);
	writeFileSync(join(change, "work.json"), JSON.stringify(STAGES, null, 2) + NL);
	let writes = 0;
	const overrides = { cwd: () => root, log: () => {} };
	// The file seam stands for the collapse itself: the first write lands an empty file, every write after it lands
	// what it is given - so a recovery the tool performs is a recovery the test can read back.
	if (o.writeEmpty) overrides.writeFile = (p, text) => { writes += 1; writeFileSync(p, writes === 1 ? "" : text); };
	const tools = buildTools(makeDeps(overrides), makeWorkState());
	const named = (name) => {
		const tool = tools.filter((t) => t.name === name)[0];
		assert(tool !== undefined, "no " + name + " tool was registered");
		return tool;
	};
	if (o.commit !== false) {
		await git(root, ["init", "-q"]);
		await git(root, ["add", "-A"]);
		await git(root, ["-c", "user.email=planted@example.com", "-c", "user.name=planted", "commit", "-q", "-m", "planted"]);
	}
	return { root, change, write: named("openspec_write"), tasks: TASKS, delta: DELTA, proposal: PROPOSAL };
}

function bodyOf(answer) {
	return String(((answer && answer.content) || [])[0] ? answer.content[0].text : answer);
}

function deltaOf(f) {
	return readFileSync(join(f.change, "specs", CAPABILITY, "spec.md"), "utf8");
}

test("a write that leaves the checklist empty is reported as an incident and the file is raised from history (1.2)", async () => {
	const f = await planted({ writeEmpty: true });
	const answer = await f.write.execute("collapse-tasks", {
		action: "artifact", change: CHANGE, project: f.root, kind: "tasks",
		content: f.tasks + "- [ ] 1.3 A second planted row." + NL + "  Verify: a planted check ran." + NL,
	});
	const body = bodyOf(answer);
	assert(/incident/i.test(body), "the collapse left no incident in the answer: " + body.slice(0, 500));
	assert(/tasks\.md/.test(body), "the incident names no file: " + body.slice(0, 500));
	assert(/empty/i.test(body), "the incident does not say the file stands empty: " + body.slice(0, 500));
	assert(/history version/i.test(body), "the incident names no history version: " + body.slice(0, 500));
	assert(/[0-9a-f]{7,40}/.test(body), "the incident names no commit it restored from: " + body.slice(0, 500));
	const raised = readFileSync(join(f.change, "tasks.md"), "utf8");
	assert(raised.indexOf("- [x] 1.2 A planted closed row.") !== -1, "the checklist was not raised from history: " + raised.slice(0, 300));
	assert(raised.indexOf("1.3 A second planted row") === -1, "the write that collapsed was kept over the history version: " + raised.slice(0, 300));
});

test("a whole-file delta write that drops the section heading the file carried is reported and restored (1.2)", async () => {
	const f = await planted();
	const answer = await f.write.execute("collapse-delta", {
		action: "artifact", change: CHANGE, project: f.root, kind: "specs", capability: CAPABILITY,
		content: "## MODIFIED Requirements" + NL + NL + "### Requirement: A planted requirement" + NL +
			"The planted requirement SHALL hold in a rewritten section." + NL + NL + "#### Scenario: The planted case" + NL +
			"- **WHEN** the planted case runs" + NL + "- **THEN** it holds" + NL,
	});
	const body = bodyOf(answer);
	assert(/incident/i.test(body), "the lost section heading left no incident: " + body.slice(0, 500));
	assert(/spec\.md/.test(body), "the incident names no file: " + body.slice(0, 500));
	assert(/## ADDED Requirements/.test(body), "the incident does not name the section heading lost: " + body.slice(0, 500));
	assert(/history version/i.test(body) && /[0-9a-f]{7,40}/.test(body), "the incident names no history version it restored: " + body.slice(0, 500));
	assert(deltaOf(f) === f.delta, "the delta was not raised from the version the history holds: " + deltaOf(f).slice(0, 400));
});

test("a collapse in a file the repository history holds nothing for is reported without an invented recovery (1.2)", async () => {
	const f = await planted({ commit: false });
	const answer = await f.write.execute("collapse-proposal", {
		action: "artifact", change: CHANGE, project: f.root, kind: "proposal",
		content: f.proposal.replace("## Why", "## Purpose"),
	});
	const body = bodyOf(answer);
	assert(/incident/i.test(body), "the lost heading left no incident: " + body.slice(0, 500));
	assert(/proposal\.md/.test(body), "the incident names no file: " + body.slice(0, 500));
	assert(/## Why/.test(body), "the incident does not name the heading lost: " + body.slice(0, 500));
	assert(/no history version/i.test(body), "the answer invented a recovery the repository cannot name: " + body.slice(0, 500));
	const held = readFileSync(join(f.change, "proposal.md"), "utf8");
	assert(/## Purpose/.test(held), "a collapse with no history version was silently rewritten back: " + held.slice(0, 300));
});
