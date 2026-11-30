// Rows 1.1-1.2 of a-run-is-told-the-skills-it-chose: what a session is told about, against what it opens.
// The offered list is read from the system entry the harness writes (sections.skills); a load is a call that opens a
// skill file - the harness's own read call, or the nested read call a script-only session uses - and a path named in
// prose is not a load.
//
//   bun test --timeout 30000 measure/skill-offer-and-use.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readSkillOfferAndUse } from "./skill-offer-and-use.mjs";

const NL = String.fromCharCode(10);

function skillsBlock(names) {
	return "<skills>" + names.map((n) => "<skill><name>" + n + "</name><description>d</description><location>/pkg/skills/" + n + "/SKILL.md</location></skill>").join("") + "</skills>";
}

function systemEntry(names) {
	return JSON.stringify({ type: "message", id: "s", parentId: null, timestamp: "2026-11-20T10:00:00.000Z", message: { role: "system", content: "", sections: { preamble: "p", skills: skillsBlock(names) } } });
}

function call(timestamp, name, args) {
	return JSON.stringify({ type: "message", id: "c", parentId: null, timestamp, message: { role: "assistant", content: [{ type: "toolCall", id: "x" + timestamp, name, arguments: args }] } });
}

test("the offered list comes from the system entry and the loads from the calls that open a skill file (1.1)", () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-offer-"));
	try {
		const a = join(dir, "a.jsonl");
		const scriptCall = "const s = await tools.read({ path: \"/pkg/skills/ask-the-master/SKILL.md\" }); return s;";
		const proseCall = "// mentions /pkg/skills/writing-for-the-reader/SKILL.md in a comment";
		writeFileSync(a, [
			systemEntry(["openspec-pipeline", "ask-the-master"]),
			call("2026-11-20T10:00:01.000Z", "read", { path: "/pkg/skills/openspec-pipeline/SKILL.md" }),
			call("2026-11-20T10:00:02.000Z", "codemode", { code: scriptCall }),
			call("2026-11-20T10:00:03.000Z", "codemode", { code: proseCall }),
		].join("\n") + "\n");
		const b = join(dir, "b.jsonl");
		writeFileSync(b, [
			systemEntry(["openspec-pipeline", "pi-lens-ast-grep"]),
		].join("\n") + "\n");
		const read = readSkillOfferAndUse([a, b]);
		assert.equal(read.sessions, 2, "sessions: " + read.sessions);
		assert.equal(read.offerTotal, 4, "two sessions of two skills each: " + read.offerTotal);
		assert.equal(read.avgOffered, 2, "the average offered per session: " + read.avgOffered);
		assert.deepEqual(read.loadedCounts, [{ skill: "openspec-pipeline", loads: 1 }, { skill: "ask-the-master", loads: 1 }], "the loads counted, direct call and nested call both: " + JSON.stringify(read.loadedCounts));
		assert.deepEqual(read.offeredNeverLoaded, ["pi-lens-ast-grep"], "skills named to a session and never opened: " + JSON.stringify(read.offeredNeverLoaded));
		// The cost the proposal claims is paid by every run: the text of the list, not the idea of it.
		// The cost the proposal claims is paid by every run: the text of the list, not the idea of it.
		const wanted = skillsBlock(["openspec-pipeline", "ask-the-master"]).length + skillsBlock(["openspec-pipeline", "pi-lens-ast-grep"]).length;
		assert.equal(read.offerCharTotal, wanted, "the characters of the skill lists handed to these two sessions: " + read.offerCharTotal + " wanted " + wanted);
		assert.equal(read.avgOfferedChars, wanted / 2, "the average characters of the list one run is handed: " + read.avgOfferedChars);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

// Row 1.2 of a-skill-is-carried-when-its-trigger-holds: the price of a carried body is read beside the
// offers that name a skill nobody opened.
function carriedEntry(names, carried) {
	const block = skillsBlock(names) + carried;
	return JSON.stringify({ type: "message", id: "s2", parentId: null, timestamp: "2026-11-29T10:00:00.000Z", message: { role: "system", content: "", sections: { preamble: "p", skills: block } } });
}

test("a body carried by a trigger is priced against the offers that were never opened (1.2)", () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-carried-"));
	try {
		const body = "\n# The pipeline\n\nSix questions, all answered by tools.";
		const carriedText = '\nCarried by trigger: "openspec-pipeline" is carried, not offered, because the trigger change-open holds in this run.' + body;
		const a = join(dir, "a.jsonl");
		writeFileSync(a, [
			carriedEntry(["ask-the-master", "pi-lens-ast-grep"], carriedText),
			call("2026-11-29T10:00:01.000Z", "read", { path: "/pkg/skills/ask-the-master/SKILL.md" }),
		].join("\n") + "\n");
		const read = readSkillOfferAndUse([a]);
		const one = read.perSession[0];
		assert.equal(one.carried.length, 1, "the carried body was not read from the section: " + JSON.stringify(one.carried));
		assert.equal(one.carried[0].name, "openspec-pipeline", "the carried skill: " + JSON.stringify(one.carried[0]));
		assert.equal(one.carried[0].trigger, "change-open", "the trigger that carried it: " + JSON.stringify(one.carried[0]));
		assert(one.carried[0].chars === body.trim().length, "the characters of the carried body: " + one.carried[0].chars + " wanted " + body.trim().length);
		assert.deepEqual(one.offeredNoTriggerNeverOpened, ["pi-lens-ast-grep"], "the offers named with no trigger and never opened: " + JSON.stringify(one.offeredNoTriggerNeverOpened));
		assert(read.carriedCharTotal === body.trim().length, "the window total of carried characters: " + read.carriedCharTotal);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

// Row 1.9 of rules-are-complied-with-and-reconciled-at-every-boundary: the reading names where a skill is
// missing, where an offered skill is never opened, and where a rule could stand behind a situation the records
// carry. The skill bodies are read from the locations the offer itself names, so the reading walks only ground
// it was pointed at.
function skillsBlockWithLocations(entries) {
	return "<skills>" + entries.map((e) => "<skill><name>" + e.name + "</name><description>" + (e.description || "d") + "</description><location>" + e.location + "</location></skill>").join("") + "</skills>";
}

function entryWithLocations(names) {
	return JSON.stringify({ type: "message", id: "s3", parentId: null, timestamp: "2026-11-29T12:00:00.000Z", message: { role: "system", content: "", sections: { preamble: "p", skills: skillsBlockWithLocations(names) } } });
}

test("the answer names each skill with the sessions it was offered in and the times it was opened, and the skill offered everywhere and opened nowhere (1.9)", () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-per-skill-"));
	try {
		// The paths carry the shape a skill file stands in, because that is how the reading knows a read opened one.
		const openedFile = join(dir, "skills", "openspec-pipeline", "SKILL.md");
		const neverFile = join(dir, "skills", "review-agent-tools", "SKILL.md");
		mkdirSync(join(dir, "skills", "openspec-pipeline"), { recursive: true });
		mkdirSync(join(dir, "skills", "review-agent-tools"), { recursive: true });
		writeFileSync(openedFile, "# The pipeline\n");
		writeFileSync(neverFile, "# Reviewing agent tools\n");
		const offered = [{ name: "openspec-pipeline", location: openedFile }, { name: "review-agent-tools", location: neverFile }];
		const a = join(dir, "a.jsonl");
		writeFileSync(a, [
			entryWithLocations(offered),
			call("2026-11-29T12:00:01.000Z", "read", { path: openedFile }),
		].join(NL) + NL);
		const b = join(dir, "b.jsonl");
		writeFileSync(b, [
			entryWithLocations(offered),
		].join(NL) + NL);
		const read = readSkillOfferAndUse([a, b]);
		const bySkill = read.perSkill.map((s) => s.skill);
		assert.deepEqual(bySkill, ["openspec-pipeline", "review-agent-tools"], "both skills named with their offer and open counts together: " + JSON.stringify(read.perSkill));
		const opened = read.perSkill[0];
		assert(opened.offeredSessions === 2 && opened.loads === 1, "the skill offered in both runs and opened once: " + JSON.stringify(opened));
		const never = read.perSkill[1];
		assert(never.offeredSessions === 2 && never.loads === 0, "the skill offered in both runs and opened in none: " + JSON.stringify(never));
		assert.deepEqual(read.offeredEverywhereNeverOpened, ["review-agent-tools"], "the skills named to every run that carries a list and opened in none of them: " + JSON.stringify(read.offeredEverywhereNeverOpened));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("a situation the records carry is named, and the reading says whether any skill stands behind it (1.9)", () => {
	const dir = mkdtempSync(join(tmpdir(), "skill-situations-"));
	try {
		writeFileSync(join(dir, "openspec-pipeline-SKILL.md"), "# The pipeline\n\nSix questions answered by tools.\n");
		writeFileSync(join(dir, "review-agent-tools-SKILL.md"), "# Reviewing agent tools\n\nMeasure the tool surface and record what the next review re-runs.\n");
		// A run that writes a draft and its rewrite in one step, and edits a file no call read first.
		const oneAct = "const draft = [\"first version\"].join(NL); const rewrite = [\"second version\"].join(NL); await tools.bash({ command: cat });";
		const editBlind = "await tools.edit({ path: \"/pkg/units/a.ts\", edits: [{ oldText: \"a\", newText: \"b\" }] });";
		const a = join(dir, "a.jsonl");
		writeFileSync(a, [
			entryWithLocations([{ name: "openspec-pipeline", location: join(dir, "openspec-pipeline-SKILL.md") }, { name: "review-agent-tools", location: join(dir, "review-agent-tools-SKILL.md") }]),
			call("2026-11-29T12:00:01.000Z", "codemode", { code: oneAct }),
			call("2026-11-29T12:00:02.000Z", "codemode", { code: editBlind }),
		].join(NL) + NL);
		const read = readSkillOfferAndUse([a]);
		const named = read.situations.map((s) => s.situation);
		assert(named.indexOf("draft-and-rewrite-in-one-act") >= 0, "the drafting situation the record carries is named: " + JSON.stringify(named));
		assert(named.indexOf("edit-without-a-read-before-it") >= 0, "the editing situation the record carries is named: " + JSON.stringify(named));
		const drafting = read.situations.find((s) => s.situation === "draft-and-rewrite-in-one-act");
		assert(drafting.runs === 1 && drafting.calls === 1, "one run, one call carrying both acts in one step: " + JSON.stringify(drafting));
		assert.deepEqual(drafting.coveredBy, [], "no skill named to this run speaks about drafting: " + JSON.stringify(drafting.coveredBy));
		assert(drafting.standsBehind === false, "the reading says the situation has no skill behind it: " + JSON.stringify(drafting));
		// The same record read beside a skill whose body does speak about drafting - the marker is not a constant "none".
		writeFileSync(join(dir, "review-agent-tools-SKILL.md"), "# Reviewing agent tools\n\nEvery message to the reader is drafted first, then read back and rewritten.\n");
		const read2 = readSkillOfferAndUse([a]);
		const covered = read2.situations.find((s) => s.situation === "draft-and-rewrite-in-one-act");
		assert.deepEqual(covered.coveredBy, ["review-agent-tools"], "a skill whose body names the drafting stage is named as standing behind it: " + JSON.stringify(covered.coveredBy));
		assert(covered.standsBehind === true, "the reading says a skill stands behind it now: " + JSON.stringify(covered));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
