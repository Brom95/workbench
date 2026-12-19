#!/usr/bin/env node
// install-settings.mjs - the settings the workbench installer ensures in the agent home's settings.json.
//
// Row 3.5 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30 that the
// settings are his to edit too: the additions list names the machine's base calls for the session, so a reader can
// add his own beside them. Nothing else in that file is touched - a setting the reader wrote stands byte for byte.
//
// defaultTools decides which tools the session ENABLES: plain names replace the defaults (read, bash, edit, write;
// dist/core/settings-manager.js:35 DEFAULT_TOOL_NAMES), so a plain list naming only codemode switches the
// harness's own tools off. An addition (a leading plus) keeps the harness's own set enabled and adds the script
// door and the three search calls beside it.
//
// The codemode settings - codemode.mode, codemode.inlineBudget and the -builtin:codemode entry - are stategate's
// to keep in step (row 1.8 of stategate-carries-the-script-door): the door a repl session is handed stands under
// pi-stategate and its installer writes those, so this installer stops touching them and the two packages never
// write the same setting. defaultTools and every other setting belong to the workbench or the reader.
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

if (!check && written > 0) { writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`); }
process.stdout.write(`settings: ${written} written, ${stood} already standing  (${file})\n`);
if (check && wrong.length > 0) { process.stdout.write(`settings wrong: ${wrong.join("; ")}\n`); }
process.exitCode = check && wrong.length > 0 ? 1 : 0;
