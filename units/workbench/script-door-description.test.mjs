// The one tool declaration a script-only session is given names exactly the calls the machine's standing rules
// name - no catalog beside them and no second finding call. Row 2.2 of the-codemode-description-stands-in-the-
// rules-alone, on the reader's words of 2026-12-02: «убираем каталог инструментов полностью из правил», «bash уходит из правил» and
// «Инструмент поиска инструментов должен также возвращать описание инструмента». Measured 2026-12-02 in this machine's own
// process before the row: a prepareLoadout hook returning a description for codemode replaces the description the
// request carries (the carrier hook stands after codemode's in the active order), and the loadout reports 39
// callable tools - the route that names the cheapest tool of each group first could not reach find_tool without
// naming bash, edit and write beside it.
//   bun test --timeout 30000 units/workbench/script-door-description.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { declarationCarrierTool } from "./declaration-carrier.js";
import { standingCallSpansOf, scriptDoorRulesOf } from "./kernel.js";

const HERE = new URL(".", import.meta.url).pathname;
const LIST = join(HERE, "..", "..", "rules", "skill-and-tool-rules.md");

function namesIn(text) {
	return [...String(text).matchAll(/tools\.([a-z_]+)\x28/g)].map((match) => match[1]).sort();
}

function carrierFor(spans, sentences) {
	const logs = [];
	const tool = declarationCarrierTool({ log: (line) => { logs.push(String(line)); } }, () => spans, () => (Array.isArray(sentences) ? sentences : []));
	return { tool: tool, logs: logs };
}

test("the script door's declaration names the calls the standing rules name and nothing else", () => {
	const spans = standingCallSpansOf(readFileSync(LIST, "utf8"));
	assert(spans.length >= 2, "the standing rules name " + spans.length + " calls in the form a script writes, where the door needs the file call and the finding answer: " + spans.join(" | "));
	const carrier = carrierFor(spans);
	const loadout = carrier.tool.prepareLoadout({ declared: [{ name: "codemode" }, { name: "bash" }, { name: "read" }, { name: "edit" }, { name: "write" }, { name: "find_tool" }] });
	const description = String((loadout.descriptions && loadout.descriptions.codemode) || "");
	assert(description.length > 0, "the carrier hands no description for the one declaration a script-only session is given: " + JSON.stringify(Object.keys(loadout)));
	assert.deepEqual(namesIn(description), namesIn(spans.join(" ")), "the script door's description and the standing rules name different tools: " + JSON.stringify({ door: namesIn(description), rules: namesIn(spans.join(" ")) }));
	for (const span of spans) assert(description.indexOf(span) !== -1, "the standing rules name a call the door's declaration leaves out: " + span + " in " + description.slice(0, 400));
	assert(!/searchTools|describeTool|ALL_TOOLS|\bbash\b/.test(description), "the door's description names a second finding call or the shell: " + description.slice(0, 400));
});

test("a carrier reading no standing call hands no description, leaving the harness's own one standing", () => {
	const carrier = carrierFor([]);
	const loadout = carrier.tool.prepareLoadout({ declared: [{ name: "codemode" }, { name: "read" }] });
	assert(!loadout.descriptions || Object.keys(loadout.descriptions).length === 0, "the carrier composed a description over a standing text that names no call: " + JSON.stringify(loadout.descriptions));
	assert.deepEqual(loadout.hiddenDeclarations, ["read"], "the carrier stopped hiding the declarations it hides today: " + JSON.stringify(loadout.hiddenDeclarations));
});
// Row 3.1 of one-finding-door-answers-a-wrong-or-missing-tool-call: the machine rules text now carries the ask-first
// step and the rule about how a call is written, while the script door's description is filled from the call spans
// alone. Red first (2026-12-02, before the description is filled from that text): the guard names what the standing
// text carries and the one declaration a script-only session is given does not.
test("the script door's description carries the ask-first rule the machine rules text now stands (3.1)", () => {
	const rulesText = String(readFileSync(LIST, "utf8"));
	const askFirst = (rulesText.match(/Ask it before[^.]*\./) || [""])[0];
	const callShape = (rulesText.match(/Write every call[^.]*\./) || [""])[0];
	assert(askFirst !== "" && callShape !== "", "the standing rules name neither the ask-first sentence nor the rule about writing a call: " + rulesText.slice(-500));
	const spans = standingCallSpansOf(rulesText);
	const carrier = carrierFor(spans, scriptDoorRulesOf(rulesText));
	const loadout = carrier.tool.prepareLoadout({ declared: [{ name: "codemode" }, { name: "bash" }, { name: "read" }, { name: "find_tool" }] });
	const description = String((loadout.descriptions && loadout.descriptions.codemode) || "");
	assert(description.indexOf("await tools.read(") !== -1, "the description left out the call that reads a file: " + description.slice(0, 400));
	assert(description.indexOf("await tools.find_tool(") !== -1, "the description left out the call that finds a tool: " + description.slice(0, 400));
	assert(description.indexOf(askFirst) !== -1, "the standing rules carry the ask-first sentence and the declaration does not: " + askFirst + " || " + description.slice(0, 400));
	assert(description.indexOf(callShape) !== -1, "the standing rules carry the rule about writing a call and the declaration does not: " + callShape + " || " + description.slice(0, 400));
});