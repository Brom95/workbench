// units/workbench/skill-bodies-name-their-calls.test.mjs - row 4.1 of
// the-base-tools-are-named-and-the-finding-tool-searches-skills: the machine carries one named table pairing each
// of its skills with the calls that skill's procedure reaches for, and this check reads every paired body against
// its row of that table. Red first is the import: kernel.js answers no skillCallTableOf, and the table file the
// reader names does not stand yet.
//   bun test --timeout 30000 units/workbench/skill-bodies-name-their-calls.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, TOOL_CATALOG } from "./index.ts";
import { BASE_CALL_NAMES, skillsListedFor } from "./kernel.js";
import { SKILL_CALL_PAIRS, skillCallTableOf } from "./skill-call-pairs.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const source = { listDir: (dir) => (existsSync(dir) ? readdirSync(dir) : []), readFile: (path) => readFileSync(path, "utf8") };
const listed = skillsListedFor(source, [join(ROOT, "skills")]);
// The one table the machine carries - read from the code that carries it. Its shape is checked by the case below:
// a table that answered no row would leave every skill name in `withoutRow`.
const rows = skillCallTableOf();

// The calls a session of this machine can write: the base calls the standing text names, every name the catalog
// the finding answer ranks from carries, and every name this unit registers off its own declarations.
function writableNames() {
	const names = new Set(BASE_CALL_NAMES);
	for (const group of TOOL_CATALOG) for (const tool of group.tools) names.add(String(tool));
	for (const tool of buildTools(makeDeps({ log: () => {}, sourceRoot: () => HERE }), makeWorkState())) names.add(String(tool.name));
	return names;
}

test("the table carries a row for every skill the machine holds and for no skill it does not hold (4.1)", () => {
	assert(Array.isArray(SKILL_CALL_PAIRS) && SKILL_CALL_PAIRS.length > 0, "the machine carries no named skill-call table");
	assert(listed.length >= 10, "the skill reading read " + listed.length + " skills from " + join(ROOT, "skills"));
	const held = new Set(listed.map((skill) => skill.name));
	const rowNames = rows.map((row) => row.skill);
	const withoutRow = [...held].filter((name) => rowNames.indexOf(name) === -1);
	assert.deepEqual(withoutRow, [], "the table carries no row for the skill: " + withoutRow.join(", "));
	const dangling = rowNames.filter((name) => !held.has(name));
	assert.deepEqual(dangling, [], "the table pairs a skill this machine does not hold: " + dangling.join(", "));
});

test("every call the table pairs with a skill is a call a session of this machine writes (4.1)", () => {
	const writable = writableNames();
	const unreachable = [];
	for (const row of rows) for (const call of row.calls) if (!writable.has(call)) unreachable.push(row.skill + " -> " + call);
	assert.deepEqual(unreachable, [], "the table pairs a skill with a call no session of this machine can write: " + unreachable.join("; "));
});

test("every paired body names the calls its row pairs with it (4.1)", () => {
	const gaps = [];
	for (const row of rows) {
		if (row.calls.length === 0) continue;
		let body = "";
		try { body = source.readFile(join(ROOT, "skills", row.skill, "SKILL.md")); } catch { gaps.push(row.skill + " - the body its row pairs was not read"); continue; }
		for (const call of row.calls) {
			if (!new RegExp("\\b" + call + "\\b").test(body)) gaps.push(row.skill + " left out " + call);
		}
	}
	assert.deepEqual(gaps, [], "these bodies do not name the calls their row of the table pairs with them: " + gaps.join("; "));
});
