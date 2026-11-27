// Row 1.2 of the-rules-file-is-one-file-in-the-agent-home: the compile the reader asked for on 2026-11-27 - the
// rules text the machine keeps under its state home and the text it appends to every run are folded into the one
// file at the agent home, ~/.pi/agent/RULES.md, and the originals are removed.
//
// Run: bun run units/workbench/compile-agent-rules.mjs            (says what it would fold, writes nothing outside
//      the compiled file)
//      bun run units/workbench/compile-agent-rules.mjs --remove-originals
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { compileRulesText, liveRulesPathOf, otherGlobalRulesTextsOf } from "./kernel.js";
import { makeDeps } from "./index.ts";

const removeOriginals = process.argv.includes("--remove-originals");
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
