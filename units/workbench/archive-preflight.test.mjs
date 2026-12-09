// Rows 2.2 and 2.3 of the-session-analysis-names-what-keeps-repeating: what an archive will refuse, said before the
// archive is attempted, and the placeholder Purpose an archive leaves in a capability spec named in its own answer.
//
// Both are taken from this repository's own archive step on 2026-11-27. openspec_change action=archive refused twice:
// once because the proposal named a capability whose delta the change did not hold, and once printing
// "archive_spec_validation_failed ... This change removes the last requirement 'planning-doors' has. To retire the
// capability and delete its spec, add retire_capabilities: true to the change's .openspec.yaml". The archive that did
// run then wrote "TBD - created by archiving change the-tools-are-named-for-what-they-do. Update Purpose after
// archive." into the spec of the capability it created; the suite's own guard failed on it, and two further calls went
// into reading that guard to learn it wants at least two sentences.
//
// The seam is the same one openspec-archive-delta.test.mjs uses: every CLI run goes through deps.runCli, so the
// fixture points the root at a temporary project and the recorder answers with the shapes the real CLI gave.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const KEPT = "planning-tools";
const RETIRED = "planning-words";
const NEWCOMER = "a-newcomer";
const CHANGE = "names-a-capability-and-retires-another";
const PLACEHOLDER = "TBD - created by archiving change " + CHANGE + ". Update Purpose after archive.";

function specFile(capability, requirement) {
	return "# " + capability + " Specification\n\n## Purpose\n\nWhat this capability is for, stated in two sentences. It holds the requirements a run can rely on.\n\n### Requirement: " + requirement + "\n\nThe rule, as it stands in the live spec.\n";
}

function fixture(options) {
	const root = mkdtempSync(join(tmpdir(), "archive-preflight-"));
	mkdirSync(join(root, "openspec", "specs", KEPT), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", KEPT, "spec.md"), specFile(KEPT, "A rule that stands"));
	mkdirSync(join(root, "openspec", "specs", RETIRED), { recursive: true });
	writeFileSync(join(root, "openspec", "specs", RETIRED, "spec.md"), specFile(RETIRED, "A rule about words"));
	const change = join(root, "openspec", "changes", CHANGE);
	mkdirSync(change, { recursive: true });
	writeFileSync(join(change, "proposal.md"), [
		"# Proposal", "", "## Why", "", "A reason that stands on its own.", "", "## What Changes", "", "- One capability is added and one is retired.", "",
		"## Capabilities", "", "### Modified Capabilities", "", "- " + KEPT + ": a requirement is added.", "",
		"### Removed Capabilities", "", "- " + RETIRED + ": its last requirement goes with it.", "",
		"## Impact", "", "- The tools.", "",
	].join("\n"));
	writeFileSync(join(change, "tasks.md"), "# Tasks\n\n## 1. Work\n\n- [x] 1.1 the one row\n  Verify: it was measured, and the line says so.\n");
	writeFileSync(join(change, "work.json"), JSON.stringify({ change: CHANGE, goal: { state: "active", reason: "carried on" }, rows: [], stages: { explore: { state: "approved", at: "2026-11-27", set_at: "2026-11-27T09:00:00Z", set_by: "the reader", reason: "his word on the explore" } } }));
	if (options.promisedDelta) {
		mkdirSync(join(change, "specs", KEPT), { recursive: true });
		writeFileSync(join(change, "specs", KEPT, "spec.md"), "## ADDED Requirements\n\n### Requirement: A new rule\n\nThe new rule, written as a delta.\n");
	}
	if (options.removedDelta) {
		mkdirSync(join(change, "specs", RETIRED), { recursive: true });
		writeFileSync(join(change, "specs", RETIRED, "spec.md"), "## REMOVED Requirements\n\n### Requirement: A rule about words\n\nThe rule, as it stood.\n");
	}
	if (options.retireDeclared) writeFileSync(join(change, ".openspec.yaml"), "schema: spec-driven\nretire_capabilities: true\n");
	// Row 2.3: a delta the proposal never promised, which is how this repository's own archive came to create a
	// capability spec at all - the change held specs/planning-tools/spec.md and the CLI wrote the live spec.
	if (options.newcomerDelta) {
		mkdirSync(join(change, "specs", NEWCOMER), { recursive: true });
		writeFileSync(join(change, "specs", NEWCOMER, "spec.md"), "## ADDED Requirements\n\n### Requirement: A rule nobody promised\n\nIt arrived with the archive.\n");
	}
	return root;
}

// The CLI the fixture answers with: a validation that passes, and an archive that behaves like the real one - it
// syncs the deltas it is given, which means writing the new capability spec with the Purpose it actually writes.
function recorder(root, runs) {
	return (argv) => {
		runs.push(argv);
		if (argv[0] === "validate") {
			return Promise.resolve({ code: 0, stdout: JSON.stringify({ summary: { totals: { items: 1, passed: 1, failed: 0 } }, items: [{ valid: true }] }), stderr: "", killed: false });
		}
		mkdirSync(join(root, "openspec", "specs", NEWCOMER), { recursive: true });
		writeFileSync(join(root, "openspec", "specs", NEWCOMER, "spec.md"), "# " + NEWCOMER + " Specification\n\n## Purpose\n\n" + PLACEHOLDER + "\n\n## Requirements\n\n### Requirement: A rule nobody promised\n\nIt arrived with the archive.\n");
		return Promise.resolve({ code: 0, stdout: JSON.stringify({ archive: { change: CHANGE, archivedAs: "2026-11-27-" + CHANGE, specsUpdated: true, totals: { added: 2, modified: 0, removed: 1, renamed: 0 } } }), stderr: "", killed: false });
	};
}

async function askReady(root) {
	const runs = [];
	const deps = makeDeps({ cwd: () => root, log: () => undefined, runCli: recorder(root, runs) });
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === "openspec")[0];
	const answer = await tool.execute("call-1", { action: "ready", change: CHANGE });
	return String(answer.content[0].text);
}

test("the preflight names a capability the proposal promises whose delta the change does not hold", async () => {
	const text = await askReady(fixture({ promisedDelta: false, removedDelta: true, retireDeclared: true }));
	assert(text.indexOf("the archive would refuse") >= 0, "the preflight said nothing about what the archive refuses: " + text.slice(0, 400));
	assert(text.indexOf(KEPT) >= 0, "the preflight does not name the capability whose delta is missing: " + text.slice(0, 400));
	assert(text.indexOf("specs/" + KEPT + "/spec.md") >= 0, "the preflight does not name the delta file it looked for: " + text.slice(0, 400));
});

test("the preflight names a requirement removal that empties a capability while no retirement is declared", async () => {
	const text = await askReady(fixture({ promisedDelta: true, removedDelta: true, retireDeclared: false }));
	assert(text.indexOf("the archive would refuse") >= 0, "the preflight said nothing while the archive would fail: " + text.slice(0, 400));
	assert(text.indexOf(RETIRED) >= 0, "the preflight does not name the capability the delta empties: " + text.slice(0, 400));
	assert(text.indexOf("retire_capabilities") >= 0, "the preflight does not name the declaration the archive needs: " + text.slice(0, 400));
});

test("the preflight says the archive has nothing to refuse when the deltas and the declaration agree", async () => {
	const text = await askReady(fixture({ promisedDelta: true, removedDelta: true, retireDeclared: true }));
	assert(text.indexOf("the archive has nothing to refuse") >= 0, "the clean preflight never says the archive is clear: " + text.slice(0, 500));
	assert(text.indexOf("the archive would refuse") < 0, "the preflight named a blocker this fixture declares: " + text.slice(0, 500));
});

test("the archive answer names the capability spec it left with a placeholder Purpose", async () => {
	const root = fixture({ promisedDelta: true, removedDelta: true, retireDeclared: true, newcomerDelta: true });
	const runs = [];
	const deps = makeDeps({ cwd: () => root, log: () => undefined, runCli: recorder(root, runs) });
	const tool = buildTools(deps, makeWorkState()).filter((t) => t.name === "openspec")[0];
	const answer = await tool.execute("call-2", { action: "archive", change: CHANGE, confirm: CHANGE });
	const text = String(answer.content[0].text);
	assert(text.indexOf(NEWCOMER) >= 0, "the archive answered with the CLI's JSON and never named the spec it left with a placeholder: " + text.slice(0, 400));
	assert(/two sentences/.test(text), "the answer does not say the shape this repository's guard asks for: " + text.slice(0, 400));
});
