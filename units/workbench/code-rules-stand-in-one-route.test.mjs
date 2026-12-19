// The rules that govern writing code stand in one route line of the machine's own rules text, and that line names
// one entry skill with the full path of its file. Codemode - the shape of the script a run writes, the call form a
// tool is reached with from inside it, and the doors to a tool the session was not shown - stands in the part the
// standing prompt composes for a session the host reports as writing its calls from a script, where a run reads it
// without opening anything (row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands
// took it out of the machine rules list, and rules/retired-rule-lines.md names the line it took out).
//
// The reader's words of 2026-12-02: the code rules are gathered into one rule naming a skill, and that skill is
// described in the machine rules text; what belongs to codemode and the `read` call stays in the text itself; and
// "paths to the skills are stated fully" - a route line names the file the run opens. Referring to entry skills is
// allowed: the code skill names the skills under it and says when each is read.
//
//   bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps } from "./index.ts";
import { routeDuplicatesOf, skillRoutesOf } from "./kernel.js";
import { callShapePartOf, standingPromptReplacement } from "./standing-prompt.js";

const HERE = dirnameOf(import.meta.url);
const SOURCE_ROOT = join(HERE, "..", "..");
const LIST = join(SOURCE_ROOT, "rules", "skill-and-tool-rules.md");
const RETIRED = join(SOURCE_ROOT, "rules", "retired-rule-lines.md");
const SKILL_HOME = "~/.pi/agent/packages/pi-workbench/skills/";

function dirnameOf(url) {
	return new URL(".", url).pathname;
}

function ruleLines() {
	return readFileSync(LIST, "utf8").split("\n").filter((line) => /^- /.test(line));
}

function skillFileOf(name) {
	return join(SOURCE_ROOT, "skills", name, "SKILL.md");
}

test("one rule line of the machine's list carries the rules for writing code, and it names one skill file", () => {
	const lines = ruleLines();
	const code = lines.filter((line) => /\bcode\b/i.test(line) && /SKILL\.md/.test(line));
	assert.equal(code.length, 1, "the machine rules text carries " + code.length + " lines sending a run to a skill for code work where one is asked for: " + code.map((line) => line.slice(0, 90)).join(" | "));
	const named = code[0].match(/[^\s`]*SKILL\.md/);
	assert(named, "the code rule names no skill file: " + code[0]);
	assert(named[0].startsWith(SKILL_HOME), "the code rule names a skill by a name rather than by the full path of its file: " + named[0]);
	const skillName = named[0].slice(SKILL_HOME.length, -"/SKILL.md".length);
	const file = skillFileOf(skillName);
	assert(readFileSync(file, "utf8").length > 400, "the code rule points at " + file + ", which the checkout does not hold as a skill with a body");
	const rest = lines.filter((line) => line !== code[0] && /\bcode\b/i.test(line));
	assert.deepEqual(rest, [], "a rule about writing code stands outside the one code route: " + rest.map((line) => line.slice(0, 80)).join(" | "));
});

test("every line that sends a run to a skill names the full path of that skill's file, and one file per line", () => {
	const named = ruleLines().filter((line) => /\bskill\b/i.test(line));
	assert(named.length >= 4, "the machine rules list names " + named.length + " skill routes where at least four are expected");
	const problems = [];
	for (const line of named) {
		const paths = line.match(/[^\s`]*SKILL\.md/g) || [];
		if (paths.length !== 1) problems.push("names " + paths.length + " skill files in one line: " + line.slice(0, 90));
		if (paths.length === 1 && !paths[0].startsWith(SKILL_HOME)) problems.push("names a skill without the full path a run opens: " + line.slice(0, 90));
		if (paths.length === 1) {
			const skillName = paths[0].slice(SKILL_HOME.length, -"/SKILL.md".length);
			try {
				readFileSync(skillFileOf(skillName), "utf8");
			} catch {
				problems.push("names " + paths[0] + ", a skill this checkout does not ship");
			}
		}
	}
	assert.deepEqual(problems, [], "a route line of the machine rules list is not a full route:\n" + problems.join("\n"));
});

// Row 2.1 of 2026-12-03-the-standing-prompt-carries-the-call-shape-when-codemode-stands took the one line about
// calling a tool out of the machine rules list. The words it held stand in the part the standing prompt composes for
// a session the host reports as writing its calls from a script (units/workbench/standing-prompt.js), and that part
// is the one place they stand.
test("the shape of the script a run writes, the read call it makes from it, and the finding answer stand in one text", () => {
	const part = callShapePartOf();
	for (const piece of ["await tools.<name>({ ...args })", 'await tools.read({ path: "src/app.ts" })', "// @options:", "await tools.find_tool({ query })"]) {
		assert(part.includes(piece), "the composed call-shape part leaves out " + JSON.stringify(piece) + ": " + part.slice(0, 200));
	}
	const carried = ruleLines().filter((line) => /await tools\.<name>|find_tool|@options/.test(line));
	assert.deepEqual(carried, [], "the machine rules list carries " + carried.length + " line(s) about calling a tool beside the part the standing prompt composes: " + carried.map((line) => line.slice(0, 80)).join(" | "));
	const codeSkill = readFileSync(skillFileOf("working-with-code"), "utf8");
	for (const piece of ["await tools.read(", "@options", "find_tool"]) {
		assert(!codeSkill.includes(piece), "the script shape is carried twice - " + JSON.stringify(piece) + " stands in the code skill beside the standing prompt's own part");
	}
});

test("the code route names an entry skill that names the skills under it, with when each is read", () => {
	const text = readFileSync(skillFileOf("working-with-code"), "utf8");
	const paths = [...text.matchAll(/~\/\.pi\/agent\/packages\/pi-workbench\/skills\/([a-z0-9-]+)\/SKILL\.md/g)].map((match) => match[1]);
	assert(paths.length >= 4, "the code entry skill routes to " + paths.length + " skills where at least four are expected: " + paths.join(", "));
	assert(paths.includes("openspec-entry"), "the code entry skill does not name the OpenSpec entry skill it routes to: " + paths.join(", "));
	const missing = paths.filter((name) => {
		try {
			return !readFileSync(skillFileOf(name), "utf8");
		} catch {
			return true;
		}
	});
	assert.deepEqual(missing, [], "the code entry skill names skills the machine does not hold: " + missing.join(", "));
	for (const part of ["## When this skill applies", "## What following it consists of", "## Where this skill ends"]) {
		assert(text.includes(part), "the code skill carries no " + part);
	}
	assert(text.includes("the order a run walks") || text.includes("Walk the order"), "the code skill states no order to walk before writing: " + text.slice(0, 200));
	assert(/never cut/i.test(text), "the code skill names no list of what is not cut for brevity");
});

test("no situation of the machine's list is named by two route lines", () => {
	const routes = skillRoutesOf(ruleLines().join("\n"), ["working-with-code", "long-steps-go-to-the-background", "openspec-entry", "review-agent-tools", "place-the-instruction"].map((name) => ({ name: name, file: skillFileOf(name), characters: 1 })));
	const duplicates = routeDuplicatesOf(routes);
	assert.deepEqual(duplicates, [], "the machine rules list names one situation for two entry skills: " + JSON.stringify(duplicates).slice(0, 400));
});

test("the standing text a run is greeted with carries the code route with its path and the codemode line", async () => {
	const home = mkdtempSync(join(tmpdir(), "code-route-home-"));
	const data = mkdtempSync(join(tmpdir(), "code-route-data-"));
	const lines = ruleLines();
	writeFileSync(join(home, "RULES.md"), "- **A rule of the reader.** The reader's own rule, as it stands in his text.\n");
	writeFileSync(join(home, "MACHINE_RULES.md"), lines.join("\n") + "\n");
	for (const name of ["working-with-code", "long-steps-go-to-the-background", "openspec-entry", "review-agent-tools", "place-the-instruction"]) {
		mkdirSync(join(home, "skills", name), { recursive: true });
		writeFileSync(join(home, "skills", name, "SKILL.md"), readFileSync(skillFileOf(name), "utf8"));
	}
	const logs = [];
	// The call shape reaches the greeting only from the mode the host reports (row 1.2 of this change), so the fixture
	// reports the mode this machine's host reports.
	const deps = makeDeps({ cwd: () => home, agentHome: () => home, dataHome: () => data, log: (line) => { logs.push(String(line)); }, sessionMode: () => "only" });
	const event = { systemPromptOptions: { skills: [], contextFiles: [], cwd: home } };
	const outcome = await standingPromptReplacement(deps)(event);
	const text = String((event.systemPromptOptions && event.systemPromptOptions.forceSystemPrompt) || "");
	assert.equal(outcome, "forced", "no standing text was composed: " + JSON.stringify({ outcome, logs: logs.slice(0, 6) }));
	assert(text.includes(SKILL_HOME + "working-with-code/SKILL.md"), "the code route line is missing from the text a run is greeted with: " + text.slice(0, 300));
	assert(text.includes("Any code work"), "the standing text carries the path but not the situation it is for: " + text.slice(0, 300));
	assert(text.includes('await tools.read({ path: "src/app.ts" })'), "the codemode call shape left the standing text: " + text.slice(0, 300));
	assert(text.includes("find_tool"), "the tool door left the standing text: " + text.slice(0, 300));
	assert(logs.some((line) => /two route lines/.test(line)) === false, "the machine named a doubled situation for its own list: " + logs.filter((line) => /route/.test(line)).join(" | "));
});

// Row 1.1 of 2026-12-02-the-codemode-description-stands-in-the-rules-alone, on the reader's words of 2026-12-02
// that took the tool catalog and the shell name out of the standing text («we take the tool catalog out
// of the rules entirely», «bash leaves the rules», «no restriction by tools»). The step of calling a tool stands in
// one line: the bounds of the script, the call that reads a file, and the finding answer. The lines the list no
// longer carries are named in rules/retired-rule-lines.md so the installer can take them out of the live text.
test("no line of the list calls a tool, and the line the list dropped is named in the retired record", () => {
	const lines = ruleLines();
	const calling = lines.filter((line) => /await tools\.<name>/.test(line) || /find_tool/.test(line) || /searchTools|describeTool|ALL_TOOLS/.test(line));
	assert.deepEqual(calling, [], "the machine rules list carries " + calling.length + " line(s) about calling or finding a tool where one is asked for: " + calling.map((line) => line.slice(0, 80)).join(" | "));
	// The line row 2.1 retired is the one that stated the shape of a call - the retired record holds five lines and
	// two of them name the finding answer, so the search names the shape, not the door.
	const dropped = String(readFileSync(RETIRED, "utf8").split("\n").filter((entry) => /^> /.test(entry)).map((entry) => entry.slice(2)).find((entry) => /await tools\.<name>/.test(entry)));
	for (const part of ["await tools.<name>({ ...args })", 'await tools.read({ path: "src/app.ts" })', "await tools.find_tool({ query })", "// @options:"]) {
		assert(dropped.includes(part), "the retired line about calling a tool leaves out " + JSON.stringify(part) + ": " + dropped.slice(0, 220));
	}
	for (const name of ["bash", "searchTools", "describeTool", "ALL_TOOLS"]) {
		assert(!lines.join("\n").includes(name), "the machine rules list names " + name + ", a tool or a finding call no run is greeted with a list of");
	}
	const retired = readFileSync(RETIRED, "utf8").split("\n").filter((entry) => /^> /.test(entry)).map((entry) => entry.slice(2));
	// Row 3.2 of one-finding-door-answers-a-wrong-or-missing-tool-call grew the ask-first step and the rule about the
	// shape of a call into the line about calling a tool. The installer matches a rule line byte for byte, so the
	// grown line arrives as a new one and the line as it stood is retired by rules/retired-rule-lines.md - which is
	// how the live text is left with one such line and not two.
	assert.equal(retired.length, 29, "the checkout names " + retired.length + " retired rule lines where twenty-nine are asked for: the five the file always carried, the six the list reworded itself, the seven the machine rules trimmed to what binds, the catalog line naming the old openspec entry skill, the line offering the analysis of a finished run, the two code sub-situation route lines moved under working-with-code, the openspec-entry route line moved under working-with-code, the abstract research route line reworded in place, the enumeration research route line reworded in place, the research route line naming the context an answer rests on reworded in place, the research rule line keying the opening on what the answer carries reworded in place, the code rule line that carried no timing and no prohibition reworded in place, and the code rule line that keyed the opening on the writing and timed it before any code is written reworded in place");
	for (const entry of retired) assert(!lines.includes(entry), "a line the checkout retires still stands in its own list: " + entry.slice(0, 80));
	assert.equal(lines.length, 5, "the machine rules list carries " + lines.length + " rule lines where five are asked for once the calling line, the appeal line, the line offering the analysis, the two code sub-situation route lines and the openspec-entry route line (all moved under working-with-code) are retired: " + lines.map((entry) => entry.slice(0, 40)).join(" | "));
});
