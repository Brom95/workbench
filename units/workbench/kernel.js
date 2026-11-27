// The workbench kernel: the machine rules text, the home it lives in, and the composition of the standing rules a
// run is greeted with. It stands apart from the tools the workbench produced - the verbs over this project's OpenSpec
// and the translator - so that a change to what the machine watches and a change to a verb do not land in one file
// (row 1.1 of the-workbench-kernel-stands-apart-from-what-it-produced). It names no verb and imports no verb code.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// What the kernel needs from the machine: less than the extension's whole dependency shape, so the kernel can be
// read, tested and rewritten without the verb code in view.
// RulesSource - what the kernel needs from the machine: dataHome, sourceRoot, readFile, writeFile, mkdir, log.
// The extension's own dependency shape satisfies it; nothing here reaches for more.

// The source a call gets when nothing is handed to it: the same home and the same source root the extension uses.
export function defaultRulesSource() {
	const sourceRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
	const dataHome = process.env.XDG_DATA_HOME || join(homedir(), ".local", "share");
	return {
		dataHome: () => dataHome,
		sourceRoot: () => sourceRoot,
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, content) => writeFileSync(p, content),
		mkdir: (p) => mkdirSync(p, { recursive: true }),
		log: (line) => console.error(line),
	};
}
// Row 1.1 of the-machine-rules-come-from-the-extension: the standing machine rules are composed here instead of read
// from a file some installer copied into the machine beforehand. The section name becomes the tag pi renders
// (<machine_rules> ... </machine_rules>), so it must match /^[a-z][a-z0-9_-]*$/ and cannot be "preamble"
// (dist/core/system-prompt.js line 7). The empty composition below is the state row 1.1's Verify line asks to measure
// first: a test that prints "standing text: 0 characters" says the composition was not skipped by accident.
export const MACHINE_RULES_SECTION = "machine_rules";
// Row 1.1 of the-machine-rules-come-from-the-extension: the standing machine rules are composed here rather than
// copied into the machine by an installer. The blocks below are the numbered rules; the two paragraphs rule 1 used
// to carry about this machine's tool surface are gone (row 1.2), because the run-start message above reports the mode,
// the hidden tool names and the counts of this very process, live and current by construction. What stays is policy:
// the way to a tool the session was not shown is named, and asking it comes before a shell. pi renders a custom section as <machine_rules> newline content newline </machine_rules>,
// diffs the sections a model already has against the desired ones, and patches only the part that changed
// (dist/core/system-prompt.js lines 106-136); a section name must match the pattern in that file's line 7 and cannot
// be "preamble". tools/agent-extensions/tool-surface-budget.test.mjs measures what this text costs every request of
// every project on this machine, and prints the number against its bound.
// The machine rules text is data the extension reads, not constants in its source (rows 1.1 to 1.4 of
// the-standing-rules-come-from-a-file-the-extension-re-reads). The repository ships a default under rules/ as
// source, reviewed like source; the live text every run is greeted with stands in the home the installed extension
// owns - under the machine's data home - and is read afresh at every run start with nothing cached between runs.
// A rule a run rewrites goes into the live text, and the shipped default is what a fresh install seeds from.
const RULES_FILE_NAME = "machine-rules.md";

export function shippedRulesPathOf(deps) {
	return join(deps.sourceRoot(), "rules", RULES_FILE_NAME);
}

export function liveRulesPathOf(deps) {
	return join(deps.dataHome(), "pi-workbench", "rules", RULES_FILE_NAME);
}

// Read afresh at every composition: a rule written since the last run is in this run's text, and a state home with
// no text yet is written from the default the repository ships, naming both paths in the log.
export function rulesReading(deps) {
	const livePath = liveRulesPathOf(deps);
	const shippedPath = shippedRulesPathOf(deps);
	let seeded = false;
	let problem = "";
	let held = "";
	try {
		held = deps.readFile(livePath);
	} catch {
		let shipped = "";
		try { shipped = deps.readFile(shippedPath); } catch { shipped = ""; }
		if (shipped === "") {
			problem = "no rules text at " + livePath + " and no shipped default at " + shippedPath;
			deps.log("[workbench] " + problem);
			return { livePath: livePath, shippedPath: shippedPath, liveChars: 0, shippedChars: 0, seeded: false, problem: problem, text: "" };
		}
		try {
			deps.mkdir(join(deps.dataHome(), "pi-workbench", "rules"));
			deps.writeFile(livePath, shipped);
			deps.log("[workbench] standing rules seeded from " + shippedPath + " into " + livePath);
		} catch (e) {
			problem = "the state rules text could not be written at " + livePath + ": " + String(e);
			deps.log("[workbench] " + problem);
		}
		held = shipped;
		seeded = true;
	}
	const text = String(held).replace(/\s+$/, "");
	let shippedChars = 0;
	try { shippedChars = String(deps.readFile(shippedPath)).replace(/\s+$/, "").length; } catch { shippedChars = 0; }
	return { livePath: livePath, shippedPath: shippedPath, liveChars: text.length, shippedChars: shippedChars, seeded: seeded, problem: problem, text: text };
}

export function standingMachineRules(deps) {
	return rulesReading(deps || defaultRulesSource()).text;
}

// One phrase that only the standing rules carry, used to notice that a run was already handed them as a context file.
const RULE_HEADS_FOR_DUPLICATE_CHECK = "Documentation and code are written in English";

// Written on every run, not once per process: pi answers a changed section with a patch for that section alone, so
// re-stating it is what lets a corrected rule reach a session already running instead of only the next one.
export function machineRulesSection(deps) {
	return async function onRunStart(event, _ctx) {
		const options = event && event.systemPromptOptions;
		const sections = options && options.sections;
		if (!sections) {
			deps.log("machine-rules-section: the run hands no mutable systemPromptOptions.sections, so the standing rules are not sent to this run");
			return;
		}
		// The transition, until the row that withdraws the installed copy lands: a machine that still reads these rules
		// as a context file (the installer wrote it at the agent directory) is sent the same text once, not twice -
		// measured 2026-11-18, the standing composition is 8968 characters and the installed file carries 13742, so
		// paying both is 8968 characters on every request of every project. The guard reads the content of the context
		// files the run was handed (dist/core/system-prompt.js renderProjectContext, entries of { path, content }),
		// so it also stands when a reader keeps rules of his own at that path.
		const carried = (options.contextFiles || []).find((f) => String((f && f.content) || "").includes(RULE_HEADS_FOR_DUPLICATE_CHECK));
		if (carried) {
			deps.log("machine-rules-section: this run already reads the standing rules as a context file at " + String(carried.path || "(unnamed)") + ", so no section is added on top of it");
			return;
		}
		const section = standingMachineRules(deps);
		sections[MACHINE_RULES_SECTION] = section;
		// Row 2.2 of the-machine-rules-come-from-the-extension: this is the only trace, per process, that the standing text
		// was sent. pibot pipes pi's stderr into the journal (internal/agent/pi/stderr_journal_test.go), so a later
		// review asks the journal for this line and the character count instead of trying to read a prompt.
		deps.log("machine-rules-section: added " + section.length + " characters of standing rules as the \"" + MACHINE_RULES_SECTION + "\" part of this run's prompt");
	};
}

