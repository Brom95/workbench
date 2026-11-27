// Row 1.4 of the-standing-rules-are-watched-not-re-read-every-run: the price of the arrangement, measured from a
// real run's own record rather than quoted from the last measurement. It reads the session file of the run that is
// writing it, takes the system text of that run, and says how much of it the standing rules are.
//
// Run: PI_SESSION_FILE=<a real session file> bun run units/workbench/rules-cost-measured.mjs
import { readFileSync } from "node:fs";
import { defaultRulesSource, numberedRulesOf, standingMachineRules } from "./kernel.js";

const file = process.env.PI_SESSION_FILE || "";
if (file === "") {
	console.log("no session file named (PI_SESSION_FILE); nothing measured");
	process.exit(1);
}
const lines = readFileSync(file, "utf8").split("\n").filter((line) => line.trim() !== "");
const systemTexts = [];
for (const line of lines) {
	let entry;
	try { entry = JSON.parse(line); } catch { continue; }
	const message = entry && entry.message;
	if (!message || message.role !== "system") continue;
	// The record keeps a system message as its sections, not as one string: dist/core/messages.js
	// buildSystemPrompt(parts) returns { systemPrompt, sections } and the session stores that.
	const sections = message.sections || {};
	const named = Object.keys(sections).map((name) => [name, String(sections[name] || "")]);
	const whole = named.map(([, body]) => body).join("\n");
	if (whole.includes("machine_rules") || named.some(([name]) => name === "machine_rules")) systemTexts.push({ whole: whole, named: named });
}
if (systemTexts.length === 0) {
	console.log("the session record holds no system text carrying machine_rules; nothing measured");
	process.exit(1);
}
const last = systemTexts[systemTexts.length - 1];
const standingEntry = last.named.find(([name]) => name === "machine_rules") || ["machine_rules", ""];
const standing = standingEntry[1];
const carried = last.named.map(([name, body]) => name + "=" + body.length).join(", ");
const live = standingMachineRules(defaultRulesSource());
const rules = numberedRulesOf(live);
const pauseRule = [...rules.values()].find((body) => body.includes("A question the reader asks is answered before the work goes on")) || "";
const share = last.whole.length === 0 ? 0 : Math.round((standing.length / last.whole.length) * 1000) / 10;
console.log("system texts in this run's record: " + systemTexts.length);
// A run's record holds the sections that were written into it, not the whole prompt the model was sent; the
// measurement says so instead of pretending the sum is the request.
console.log("sections the last system text of this run's record holds: " + carried);
console.log("the standing rules section of it: " + standing.length + " characters" + (last.named.length === 1 ? " (the record names one section, so no share of the whole prompt can be read from it)" : ", which is " + share + "% of the sections named)"));
console.log("the live rules text this unit would compose now: " + live.length + " characters, " + rules.size + " numbered rules");
console.log("the pause rule stands in the live text: " + (pauseRule !== "") + ", numbered " + ([...rules.keys()].find((n) => rules.get(n) === pauseRule) || "?"));
console.log("the pause rule reached this run's system text: " + (last.whole.includes("A question the reader asks is answered before the work goes on") || standing.includes("A question the reader asks is answered before the work goes on")));
