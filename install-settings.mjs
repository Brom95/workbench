#!/usr/bin/env node
// Row 3.5 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30 ("settings,
// you may edit them too"): the three settings the installer ensures in the agent home's settings.json. Nothing else in
// that file is touched - a setting the reader wrote stands byte for byte.
//
// Row 2.1 of a-repl-door-the-codemode-block-names adds one step beside them: while codemode.mode is "repl" the
// built-in codemode stands disabled, because pi resolves any mode it does not know to its default
// (dist/extensions/codemode/index.js:14) and the built-in door cannot stand beside the workbench's under one name.
// The extensions array carries the reader's own entries byte for byte: the machine adds its one entry
// ("-builtin:codemode") while the mode is repl and removes exactly that entry when the mode leaves repl.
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
	const equal = argv.find((arg) => arg.startsWith(`${name}=`));
	if (equal) { return equal.slice(name.length + 1); }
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
		process.stdout.write(`settings: settings.json is not readable json  (${file})\n`);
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
	// Row 2.1: the mode stands as the reader wrote it among the three the machine knows - "on", "only" and "repl" -
	// and is written over only when it stands none or a wrong one.
	{ name: "codemode.mode", value: "only", read: (s) => (s.codemode?.mode), holds: (v) => v === "on" || v === "only" || v === "repl" },
	{ name: "codemode.inlineBudget", value: 0, read: (s) => (s.codemode?.inlineBudget) },
];

function writePath(target, path, value) {
	const parts = path.split(".");
	let cursor = target;
	for (let index = 0; index < parts.length - 1; index += 1) {
		if (typeof cursor[parts[index]] !== "object" || cursor[parts[index]] === null) { cursor[parts[index]] = {}; }
		cursor = cursor[parts[index]];
	}
	cursor[parts.at(-1)] = value;
}

let written = 0;
let stood = 0;
const wrong = [];
for (const item of wanted) {
	const current = item.read(settings);
	const ok = item.holds ? item.holds(current) : current === item.value;
	if (ok) { stood += 1; continue; }
	wrong.push(item.name + (current === undefined ? " missing" : ` stands as ${JSON.stringify(current)}`));
	if (check) { continue; }
	writePath(settings, item.name, item.value);
	written += 1;
}

// Row 2.1 of a-repl-door-the-codemode-block-names: the built-in codemode stands disabled while the mode is repl,
// and the one disabling entry leaves when the mode does not. The reader's own extensions entries stand byte for
// byte; an emptied array leaves no key behind.
const BUILTIN_CODEMODE_OFF = "-builtin:codemode";
const effectiveMode = settings.codemode?.mode;
const extensions = Array.isArray(settings.extensions) ? settings.extensions.slice() : [];
if (effectiveMode === "repl") {
	if (!extensions.includes(BUILTIN_CODEMODE_OFF)) {
		if (check) { wrong.push("extensions missing " + BUILTIN_CODEMODE_OFF + " while the mode is repl"); }
		else { extensions.push(BUILTIN_CODEMODE_OFF); settings.extensions = extensions; written += 1; }
	} else { stood += 1; }
} else if (extensions.includes(BUILTIN_CODEMODE_OFF)) {
	if (check) { wrong.push("extensions still holds " + BUILTIN_CODEMODE_OFF + " while the mode stands " + JSON.stringify(effectiveMode)); }
	else {
		const kept = extensions.filter((entry) => entry !== BUILTIN_CODEMODE_OFF);
		if (kept.length === 0) { delete settings.extensions; } else { settings.extensions = kept; }
		written += 1;
	}
}

if (!check && written > 0) { writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`); }
process.stdout.write(`settings: ${written} written, ${stood} already standing  (${file})\n`);
if (check && wrong.length > 0) { process.stdout.write(`settings wrong: ${wrong.join("; ")}\n`); }
process.exitCode = check && wrong.length > 0 ? 1 : 0;
