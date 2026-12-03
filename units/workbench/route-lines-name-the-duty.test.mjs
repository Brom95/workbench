// The route lines the installer writes from state the act the run owes, not only where the skill stands. Row 1.1 of
// the-route-lines-state-a-duty-to-apply-the-skill: the check is written first and is read failing on the list as it
// stands, before any line of it is rewritten.
//
// Run: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_ROOT = join(HERE, "..", "..");
const LIST = join(SOURCE_ROOT, "rules", "skill-and-tool-rules.md");

// A rule line opens with the act the run owes, in the imperative, directed at the run. A heading may stand before
// it, and nothing else may: the line is a route, so its first verb is the one the run carries out.
const IMPERATIVE = /^(?:[-*]\s*)?(?:\*\*[^*]+\*\*\s*)?(open|read|apply|follow|weigh|place|state|write|keep|check|run|take|carry|name|record|treat|work)\b/i;

function routeLines() {
	return readFileSync(LIST, "utf8").split("\n").filter((line) => /^[-]\s/.test(line));
}

test("every route line of the installer's list opens with the act the run owes", () => {
	const routes = routeLines().filter((line) => /SKILL\.md/.test(line));
	assert.ok(routes.length >= 3, "the list names " + routes.length + " route lines where at least three are expected");
	const noAct = routes.filter((line) => !IMPERATIVE.test(line));
	assert.deepEqual(
		noAct.map((line) => line.slice(0, 110)),
		[],
		"the list holds " + noAct.length + " route line(s) naming a skill file and stating no act: " + noAct.map((line) => line.slice(0, 110)).join(" | ")
	);
});

test("a heading is not the act, and a line without a heading still opens with one", () => {
	const descriptive = "- **Writing code.** The rules that govern code stand in the skill at `skills/working-with-code/SKILL.md`.";
	const duty = "- **Writing code.** Open the entry skill working-with-code at `skills/working-with-code/SKILL.md` and follow it.";
	assert.ok(!IMPERATIVE.test(descriptive), "a line whose first verb after the heading is a description passed the check: " + descriptive.slice(0, 90));
	assert.ok(IMPERATIVE.test(duty), "a line that opens with the imperative failed the check: " + duty.slice(0, 90));
});
