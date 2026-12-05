#!/usr/bin/env node
// Row 3.5 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30 ("настройки
// тоже можешь править"): the three settings the installer ensures in the agent home's settings.json. Nothing else in
// that file is touched - a setting the reader wrote stands byte for byte.
//
// Why these three, read against the running pi (1.7.0). defaultTools decides which tools the session ENABLES:
// docs/settings.md - "Plain names replace the defaults" - and the defaults are read, bash, edit, write
// (dist/core/settings-manager.js:35 DEFAULT_TOOL_NAMES, :90-93 resolveDefaultTools), so a plain ["codemode"] switches
// the harness's own tools off and no script can call them any more: a tool of direct exposure is callable from a
// script only while it is active (dist/core/agent-session.js:1230-1233). ["+codemode"] is an addition, so the
// harness's own set stays enabled and only the script door is added. That answers a different question from which
// tools the model is DECLARED: codemode.mode "only" answers it - "active built-in and extension tools are hidden from
// the model, so it reaches them through codemode" - and the carrier in units/workbench/declaration-carrier.js hides
// the declarations that mode leaves standing. codemode.inlineBudget 0 means the codemode description "lists only
// namespaces", which keeps the tool text out of the standing surface and leaves searchTools as the door
// (docs/extensions.md, Tool Exposure).
//
// Run: node install-settings.mjs --agent-dir <agent home> [--check]

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const argv = process.argv.slice(2);
function flagValue(name) {
	const equal = argv.find((arg) => arg.startsWith(name + "="));
	if (equal) return equal.slice(name.length + 1);
	const at = argv.indexOf(name);
	return at !== -1 && argv[at + 1] !== undefined ? String(argv[at + 1]) : "";
}

const agentDir = flagValue("--agent-dir");
const check = argv.includes("--check");
if (agentDir === "") {
	process.stderr.write("install-settings: --agent-dir <agent home> is needed\n");
	process.exit(2);
}
const file = join(agentDir, "settings.json");

let settings = {};
if (existsSync(file)) {
	try {
		settings = JSON.parse(readFileSync(file, "utf8"));
	} catch {
		process.stdout.write("settings: settings.json is not readable json  (" + file + ")\n");
		process.exit(1);
	}
}

const wanted = [
	// Row 5.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
	// that the base calls are described in the settings so that a user can add his own. The additions list is where
	// the machine's base calls are named for the session: a "+" keeps the harness's own set enabled beside them, and
	// the three search calls stand here because the harness reports them by name while the script could not write
	// one until it was enabled (measured 2026-12-04: tools.grep of this session's own script answered that the name
	// does not exist).
	{ name: "defaultTools", value: ["+codemode", "+grep", "+find", "+ls"], read: (s) => s.defaultTools, holds: (v) => Array.isArray(v) && v.length === 4 && v[0] === "+codemode" && v[1] === "+grep" && v[2] === "+find" && v[3] === "+ls" },
	{ name: "codemode.mode", value: "only", read: (s) => ((s.codemode || {}).mode) },
	{ name: "codemode.inlineBudget", value: 0, read: (s) => ((s.codemode || {}).inlineBudget) },
];

function writePath(target, path, value) {
	const parts = path.split(".");
	let cursor = target;
	for (let index = 0; index < parts.length - 1; index += 1) {
		if (typeof cursor[parts[index]] !== "object" || cursor[parts[index]] === null) cursor[parts[index]] = {};
		cursor = cursor[parts[index]];
	}
	cursor[parts[parts.length - 1]] = value;
}

let written = 0;
let stood = 0;
const wrong = [];
for (const item of wanted) {
	const current = item.read(settings);
	const ok = item.holds ? item.holds(current) : current === item.value;
	if (ok) { stood += 1; continue; }
	wrong.push(item.name + (current === undefined ? " missing" : " stands as " + JSON.stringify(current)));
	if (check) continue;
	writePath(settings, item.name, item.value);
	written += 1;
}

if (!check && written > 0) writeFileSync(file, JSON.stringify(settings, null, 2) + "\n");
process.stdout.write("settings: " + written + " written, " + stood + " already standing  (" + file + ")\n");
if (check && wrong.length > 0) process.stdout.write("settings wrong: " + wrong.join("; ") + "\n");
process.exitCode = check && wrong.length > 0 ? 1 : 0;
