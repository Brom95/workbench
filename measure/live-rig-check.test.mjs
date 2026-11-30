// Row 1.3 of the-workbench-extension-installs-on-any-machine: the reading of this machine's rig is a standing
// measure the operator runs, and its cases build the rig they read. Nothing here touches the agent home of the
// machine the suite happens to run on: every case plants its own home under the temporary directory and names it
// to the reading, so a case that expected this rig would fail here rather than pass quietly.
//
//   bun test measure/live-rig-check.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rigCheckOf } from "./live-rig-check.mjs";

function scratchHome(name) {
	return mkdtempSync(join(tmpdir(), name));
}

const RULES_KEEPING = [
	"1. **Documentation and code are written in English.** Every artifact is written in English.",
	"2. **Work that changes what the application does goes through an open change.**",
	"3. **A research step goes beyond the checkout: search the internet when the fact is not in the repository.**",
	"4. **A script is passed as written; a template literal ends at its backtick and a here-document at its name.**",
	"5. **Queued work is a change carrying a proposal, never a line in a backlog file.**",
	"6. **A message the reader sends during work becomes a row or a note or a new change.**",
	"7. **Knowledge about the project lives in its OpenSpec, not in a third file.**",
	"8. **A rule about how the agent works goes into AGENTS.md or the workbench rules text, never a separate file.**",
	"9. **A test sits with the code it guards.**",
	"10. **Merge tests that can be merged.**",
	"11. **A run walks a ladder and names the rung it passed.**",
	"12. **A report names what was skipped or not checked.**",
	"13. **A rule the reader proposed is written in the shape he gave it, and is re-read.**",
].join("\n");

function plantRig(home) {
	mkdirSync(join(home, "packages", "pi-workbench", "units", "workbench"), { recursive: true });
	writeFileSync(join(home, "RULES.md"), RULES_KEEPING + "\n");
	writeFileSync(join(home, "packages", "pi-workbench", "package.json"), JSON.stringify({ name: "pi-workbench", pi: { extensions: ["./units/workbench/index.ts"] } }));
	writeFileSync(join(home, "settings.json"), JSON.stringify({ packages: ["packages/pi-workbench", "npm:pi-lens"] }));
	return home;
}

const rowsOf = (rows, name) => rows.filter((row) => row.name === name)[0];

test("a rig that keeps everything is answered as kept, item by item (1.3)", () => {
	const rows = rigCheckOf(plantRig(scratchHome("rig-kept-")));
	const missing = rows.filter((row) => !row.kept).map((row) => row.name + ": " + row.detail);
	assert.deepEqual(missing, [], "a planted rig that keeps every check was answered as missing: " + missing.join(" | "));
	assert(rows.length >= 8, "the reading answers " + rows.length + " checks; the rig guards more than that: " + rows.map((row) => row.name).join(", "));
});

test("a rig with no rules text says so and names the path it looked for (1.3)", () => {
	const home = scratchHome("rig-no-rules-");
	const rows = rigCheckOf(home);
	const standing = rowsOf(rows, "the one rules file stands in the agent home");
	assert(standing.kept === false, "a home with no RULES.md was answered as keeping one: " + standing.detail);
	assert(standing.detail.includes(join(home, "RULES.md")), "the missing rules file is not named with the path it was looked for at: " + standing.detail);
});

test("invented words in the standing text are named, not counted (1.3)", () => {
	const home = plantRig(scratchHome("rig-voice-"));
	writeFileSync(join(home, "RULES.md"), "1. **The door refuses the act and hands the run to the reader.**\n");
	const rows = rigCheckOf(home);
	const voice = rowsOf(rows, "the standing text speaks in plain words");
	assert(voice.kept === false, "the invented shapes were answered as plain: " + voice.detail);
	for (const what of ["a tool is called a door", "an action is called the act", "a decision is attributed to a hand"]) {
		assert(voice.detail.includes(what), "the voice line does not name " + what + ": " + voice.detail);
	}
});

test("a policy the standing text lost is named by name (1.3)", () => {
	const home = plantRig(scratchHome("rig-lost-"));
	writeFileSync(join(home, "RULES.md"), "1. **Documentation and code are written in English.**\n");
	const rows = rigCheckOf(home);
	const carried = rowsOf(rows, "the standing text carries its named rules");
	assert(carried.kept === false, "a standing text holding one policy was answered as carrying them all: " + carried.detail);
	assert(/where a test sits/.test(carried.detail), "the lost policy is not named: " + carried.detail);
});

test("a second global rules text beside the one file is named (1.3)", () => {
	const home = plantRig(scratchHome("rig-second-"));
	writeFileSync(join(home, "AGENTS.md"), "1. **A second global rules text stands here.**\n");
	const rows = rigCheckOf(home);
	const single = rowsOf(rows, "no second global rules text stands beside it");
	assert(single.kept === false, "a second rules text in the agent home was answered as standing alone: " + single.detail);
	assert(single.detail.includes(join(home, "AGENTS.md")), "the second text is not named with its path: " + single.detail);
});

test("an extension declared as a checkout path is named as such (1.3)", () => {
	const home = plantRig(scratchHome("rig-checkout-"));
	writeFileSync(join(home, "settings.json"), JSON.stringify({ packages: ["/home/other/checkout/pi-workbench"] }));
	const rows = rigCheckOf(home);
	const declared = rowsOf(rows, "no extension is declared as a checkout path outside the agent home");
	assert(declared.kept === false, "a checkout declaration was answered as a package declaration: " + declared.detail);
	assert(declared.detail.includes("/home/other/checkout/pi-workbench"), "the checkout path is not quoted back: " + declared.detail);
	const own = rowsOf(rows, "the harness declares the installed package");
	assert(own.kept === false, "the installed package stopped being declared and the reading did not say so: " + own.detail);
});

test("an installed package that ships a rules text is named (1.3)", () => {
	const home = plantRig(scratchHome("rig-ships-rules-"));
	mkdirSync(join(home, "packages", "pi-workbench", "rules"), { recursive: true });
	writeFileSync(join(home, "packages", "pi-workbench", "rules", "RULES.md"), "1. **Rules shipped inside the package.**\n");
	const rows = rigCheckOf(home);
	const ships = rowsOf(rows, "the installed package ships no rules text");
	assert(ships.kept === false, "a package shipping its own rules text was answered as clean: " + ships.detail);
});
