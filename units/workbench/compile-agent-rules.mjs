// The old compile command is retired with the RULES.md mechanism. It remains only as a read-only diagnostic for
// legacy state-home text; reader AGENTS files and legacy RULES.md are never compile inputs or removal targets.
//
// Run: bun run units/workbench/compile-agent-rules.mjs            (says what it would fold, writes nothing outside
//      the compiled file)
//      --remove-originals is refused: migration requires reader approval and the audit, not this command.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { compileRulesText, liveRulesPathOf, otherGlobalRulesTextsOf } from "./kernel.js";
import { makeDeps } from "./index.ts";

const removeOriginals = process.argv.includes("--remove-originals");
if (removeOriginals) {
	console.error("the legacy compile no longer removes originals: reader AGENTS.md and RULES.md migration requires the audit and explicit reader approval; nothing was written");
	process.exit(2);
}
const deps = makeDeps({});
const live = liveRulesPathOf(deps);
const base = existsSync(live) ? readFileSync(live, "utf8") : "";
if (base === "") {
	console.error("nothing to compile: " + live + " holds no rules text, and the extension ships no rules text of its own");
	process.exit(1);
}
const others = otherGlobalRulesTextsOf(deps).filter((text) => existsSync(text.path));
let extra = "";
for (const other of others) extra += readFileSync(other.path, "utf8") + "\n";
const out = compileRulesText(base, extra);
console.log("base: " + live + " (" + base.length + " characters)");
for (const other of others) console.log("compiled in: " + other.path + " (" + other.kind + ", " + readFileSync(other.path, "utf8").length + " characters)");
for (const item of out.folded) console.log("folded: " + JSON.stringify(item.line).slice(0, 120) + " -> carried by rule " + item.rule);
for (const line of out.carried) console.log("kept as a new rule: " + line.slice(0, 120));
if (removeOriginals) {
	writeFileSync(live, out.text.replace(/\s+$/, "") + "\n");
	for (const other of others) unlinkSync(other.path);
	console.log("wrote " + live + " (" + out.text.length + " characters) and removed " + others.length + " original texts");
} else {
	console.log("would write " + out.text.length + " characters to " + live + " and remove " + others.length + " original texts; nothing was written (pass --remove-originals)");
}
