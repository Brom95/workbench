// Rows 1.1-1.2 of a-run-is-told-the-skills-it-chose: what a session is told about, against what it opens.
// The offered list is read from the system entry the harness writes (sections.skills); a load is a call that opens a
// skill file - the harness's own read call, or the nested read call a script-only session uses - and a path named in
// prose is not a load.
//
//   bun test --timeout 30000 measure/skill-offer-and-use.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readSkillOfferAndUse } from "./skill-offer-and-use.mjs";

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
