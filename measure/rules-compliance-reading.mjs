#!/usr/bin/env bun
// Row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary: the standing reading that answers each
// rule of the machine's rules text as kept, broken, or untraceable over a named window.
//
//   bun run measure/rules-compliance-reading.mjs [--store DIR] [--since YYYY-MM-DD] [--until YYYY-MM-DD]
//                                                 [--rules-file PATH] [--brief]
//
// --brief answers every rule on one line each, without the quoted traces: the measure tool cuts its answer at
// 6000 characters, and 16 rules with their quoted traces run past that, so the shorter ask is named here rather
// than left for the run to guess at.
//
// Two readings stand in one report. This file turns session records into trace events - what a run actually did,
// read out of the record rather than out of what the run said about itself. The kernel (units/workbench/kernel.js)
// holds the closed vocabulary of action shapes, the match from a rule to a shape, and the counting, and it answers
// each rule as kept, broken, or untraceable. A rule matched to no shape is answered that way rather than guessed
// at, and the answer names the reading that counted it and quotes the trace, never the wording of the rule.
//
// The evidence a rule is answered from is the executed call, not prose: a tool call that ran is evidence, and the
// same shape of check is what the outside method for auditing agent runs insists on (read 2026-11-30: freeCodeCamp,
// "Agentic AI Reliability", ch. 1 - "the words were never the evidence"; the reading grades the trajectory, not
// the answer). The event classifiers reused here are the ones this repository already keeps: SHELL_FOR_A_TOOL and
// walk from measure/session-scan.mjs, the same shell-versus-tool classification the baseline readings quote.
//
// Reads only. Writes nothing.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { complianceReadingOf, complianceReadingReport, defaultRulesSource, liveRulesPathOf, rulesListedOf } from "../units/workbench/kernel.js";
import { SHELL_FOR_A_TOOL, walk } from "./session-scan.mjs";
import { requireSessionsHome } from "./agent-home.mjs";

const WRAPPER_TOOL = "codemode";
const BACKTICK = String.fromCharCode(96);
// The planning verbs of this machine: the tool that records a change, as opposed to a write or an edit aimed at
// a planning file under openspec/.
const PLANNING_TOOLS = ["openspec_write", "openspec_close", "openspec_change", "openspec_work", "openspec_read"];
const PLANNING_PATH = /(?:^|\/)openspec\/(?:changes|specs)\//;
// Scratch ground is not documentation. The drafts path the machine's own rules text names, and the temporary
// directories a run writes a message or a payload into, hold text on its way to the reader rather than a document
// or a piece of code, so the written-in-english trace counts none of them (row 1.1).
const DRAFTS_ROOT = "/dev/shm/pi-drafts";
const SCRATCH_ROOTS = ["/tmp/", "/var/tmp/", "/dev/shm/"];
function scratchPath(path) {
	return path.startsWith(DRAFTS_ROOT) || SCRATCH_ROOTS.some((root) => path.startsWith(root));
}
// A message this long is one the reader reads as an answer rather than a line of passage. The bound is named here
// so the draft-pair count can be re-run against a different number rather than argued about.
const REPORT_MESSAGE_MIN_CHARACTERS = 700;
// The scripts this reading calls non-English: Cyrillic, the Japanese syllabaries, CJK, Arabic, Hangul. Latin,
// Greek and Cyrillic-adjacent Latin stay unflagged: the flag asks only about the script a file was written in.
const NON_LATIN_SCRIPT = /[\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\u0600-\u06FF\uAC00-\uD7AF]/;

/** Every .jsonl under the ground, in path order: an unordered walk would make the same window answer differently
 *  twice, and the reading compares its own windows. */
export function sessionFilesIn(dir) {
	const out = [];
	const step = (at) => {
		let entries = [];
		try { entries = readdirSync(at, { withFileTypes: true }); } catch { return; }
		for (const entry of entries) {
			const path = join(at, entry.name);
			if (entry.isDirectory()) { step(path); continue; }
			if (entry.name.endsWith(".jsonl")) out.push(path);
		}
	};
	step(dir);
	return out.sort();
}

function dateOf(ms) {
	return new Date(ms).toISOString().slice(0, 10);
}

/** The first timestamp a record carries is the moment its run started, the same rule the other window readings
 *  of this repository use. */
function startedAt(file) {
	try { return Date.parse(String(JSON.parse(readFileSync(file, "utf8").split("\n")[0]).timestamp)); } catch { return NaN; }
}

function insideWindow(file, since, until) {
	const at = startedAt(file);
	if (!Number.isFinite(at)) return false;
	if (Number.isFinite(since) && at < since) return false;
	if (Number.isFinite(until) && at > until) return false;
	return true;
}

/** The window one record stands in, named by its dates and by whether that record is in it. */
export function windowOf(file, since, until) {
	return { since: dateOf(since), until: Number.isFinite(until) ? dateOf(until) : "", sessions: insideWindow(file, since, until) ? 1 : 0, startedAt: startedAt(file) };
}

/** The window the reading reports over: the ground it walked and how many runs it counted. */
export function windowAcross(files, since, until) {
	return { since: Number.isFinite(since) ? dateOf(since) : "(the beginning)", until: Number.isFinite(until) ? dateOf(until) : "", sessions: files.length };
}

const DOOR_OPEN = /\btools\.([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*\{/g;

/** The region of a door's arguments, braces counted outside any quote: a command holding a brace must not make
 *  the next door disappear. */
function regionOf(text, openAt) {
	let depth = 0;
	let quote = null;
	for (let i = openAt; i < text.length; i += 1) {
		const ch = text[i];
		if (quote) {
			if (ch === quote && text[i - 1] !== "\\") quote = null;
			continue;
		}
		if (ch === "\"" || ch === "'" || ch === BACKTICK) { quote = ch; continue; }
		if (ch === "{") depth += 1;
		else if (ch === "}") {
			depth -= 1;
			if (depth === 0) return text.slice(openAt, i + 1);
		}
	}
	return text.slice(openAt);
}

/** The tools a codemode script called, each with the text of its arguments. In a wrapper-only session this is
 *  the only place a real call is visible (measure/session-scan.mjs, wrapperShare). */
function doorsOfScript(code) {
	const doors = [];
	for (const match of String(code).matchAll(DOOR_OPEN)) {
		const braceAt = match.index + match[0].length - 1;
		doors.push({ tool: match[1], region: regionOf(String(code), braceAt) });
	}
	return doors;
}

/** The first quoted value of a field of an argument region, with the escapes a script wrote unwound. */
function fieldOf(region, name) {
	const at = region.indexOf(name + ":");
	if (at < 0) return "";
	let i = at + name.length + 1;
	while (i < region.length && (region[i] === " " || region[i] === "\n" || region[i] === "\t")) i += 1;
	const quote = region[i];
	if (quote !== "\"" && quote !== "'" && quote !== BACKTICK) return "";
	i += 1;
	let out = "";
	while (i < region.length) {
		const ch = region[i];
		if (ch === "\\" && i + 1 < region.length) { out += region[i + 1]; i += 2; continue; }
		if (ch === quote) break;
		out += ch;
		i += 1;
	}
	return out;
}

function isPlanningDoor(door) {
	if (PLANNING_TOOLS.indexOf(door.tool) !== -1) return true;
	if (door.tool === "write" || door.tool === "edit") return PLANNING_PATH.test(fieldOf(door.region, "path"));
	return false;
}

/** The shape of a reader-facing message the machine's own rules text rules out: a heading line or a bullet line. */
function shapedLinesOf(text) {
	return String(text).split("\n").filter((line) => /^#{1,6}\s/.test(line) || /^\s*[-*]\s+\S/.test(line));
}

/** The trace events one session record produced, in the order the record wrote them. */
export function complianceEventsOf(file) {
	const body = (() => { try { return readFileSync(file, "utf8"); } catch { return ""; } })();
	const walked = walk(body.split("\n"));
	const events = [];
	const readPaths = new Set();
	for (const win of walked.windows) {
		const doors = [];
		for (const call of win.calls) {
			if (call.name === WRAPPER_TOOL) {
				for (const door of doorsOfScript(String((call.arguments && call.arguments.code) || ""))) doors.push(door);
				continue;
			}
			doors.push({ tool: call.name, region: JSON.stringify((call.arguments && call.arguments) || {}) });
		}
		// shell-repeats-a-tool: a shell call whose command repeats work a tool of this machine answers.
		for (const door of doors) {
			if (door.tool !== "bash") continue;
			const command = fieldOf(door.region, "command");
			if (command === "") continue;
			const rule = SHELL_FOR_A_TOOL.find((each) => each.pattern.test(command));
			events.push({ traceKind: "shell-repeats-a-tool", breach: Boolean(rule), detail: rule ? command.slice(0, 180) : "" });
		}
		// planning-write: the recording tool, beside a write or an edit aimed straight at a planning file.
		for (const door of doors) {
			if (PLANNING_TOOLS.indexOf(door.tool) !== -1) { events.push({ traceKind: "planning-write", breach: false, detail: "" }); continue; }
			if (door.tool !== "write" && door.tool !== "edit") continue;
			const path = fieldOf(door.region, "path");
			if (!PLANNING_PATH.test(path)) continue;
			events.push({ traceKind: "planning-write", breach: true, detail: path });
		}
		// written-document: what a write or an edit carried into a file, read for the script it was written in.
		for (const door of doors) {
			if (door.tool !== "write" && door.tool !== "edit") continue;
			const path = fieldOf(door.region, "path");
			if (path === "" || scratchPath(path)) continue;
			const foreign = NON_LATIN_SCRIPT.test(door.region);
			events.push({ traceKind: "written-document", breach: foreign, detail: foreign ? "non-Latin script written into " + path : "" });
		}
		// edit-after-read: an edit of a file no read door of the same record opened first.
		for (const door of doors) {
			if (door.tool === "read") { readPaths.add(fieldOf(door.region, "path")); continue; }
			if (door.tool !== "edit") continue;
			const path = fieldOf(door.region, "path");
			events.push({ traceKind: "edit-after-read", breach: !readPaths.has(path), detail: readPaths.has(path) ? "" : "edited without a read in this record: " + path });
		}
		// reader-message: the text a run answers with, read for the shape its rules text rules out.
		for (const turn of win.turns) {
			if (turn.kind !== "text" || String(turn.text).trim() === "") continue;
			const shaped = shapedLinesOf(turn.text);
			events.push({ traceKind: "reader-message", breach: shaped.length > 0, detail: shaped.length ? "line quoted: " + shaped[0].slice(0, 120) : "" });
		}
		// research-step and draft-write are facts about a window, not about one call.
		const research = doors.filter((door) => door.tool === "web_search" || door.tool === "web_fetch");
		research.forEach(() => events.push({ traceKind: "research-step", breach: false, detail: "" }));
		if (research.length === 0 && win.calls.length > 0 && doors.some(isPlanningDoor)) {
			events.push({ traceKind: "research-step", breach: true, detail: "window opened by " + JSON.stringify(win.reader) + ": planning work with no reading beyond the checkout" });
		}
		const drafts = doors.filter((door) => (door.tool === "write" || door.tool === "edit") && fieldOf(door.region, "path").startsWith(DRAFTS_ROOT));
		drafts.forEach(() => events.push({ traceKind: "draft-write", breach: false, detail: "" }));
		const longMessage = win.turns.find((turn) => turn.kind === "text" && String(turn.text).length >= REPORT_MESSAGE_MIN_CHARACTERS);
		if (longMessage && drafts.length === 0) {
			events.push({ traceKind: "draft-write", breach: true, detail: "a reader-facing message of " + String(longMessage.text).length + " characters with no draft written in the window" });
		}
	}
	return events;
}

function storeDefault() {
	return requireSessionsHome();
}

/** The reading over a ground: the rules text it answered, the window it answered over, the events it read. */
export function complianceReadingFor(options) {
	const store = options.store || storeDefault();
	const rulesFile = options.rulesFile || liveRulesPathOf(defaultRulesSource());
	const files = sessionFilesIn(store).filter((file) => insideWindow(file, options.since, options.until));
	const events = [];
	for (const file of files) events.push.apply(events, complianceEventsOf(file));
	const rulesText = readFileSync(rulesFile, "utf8");
	return complianceReadingOf({
		rules: rulesListedOf(rulesText),
		events: events,
		window: windowAcross(files, options.since, options.until),
		source: { ground: store, rulesPath: rulesFile, rulesChars: rulesText.length, reading: "measure/rules-compliance-reading.mjs" },
	});
}

if (process.argv[1] && process.argv[1].endsWith("rules-compliance-reading.mjs")) {
	const args = { store: storeDefault(), since: Date.parse("2026-11-18"), until: Number.POSITIVE_INFINITY, rulesFile: liveRulesPathOf(defaultRulesSource()), brief: false };
	const argv = process.argv.slice(2);
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--rules-file") { args.rulesFile = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
		else if (argv[i] === "--until") { args.until = Date.parse(String(argv[i + 1])); i += 1; }
		else if (argv[i] === "--brief") { args.brief = true; }
		else { console.error("rules-compliance-reading: unknown argument " + argv[i]); process.exit(2); }
	}
	if (!existsSync(args.rulesFile)) {
		console.error("rules-compliance-reading: no rules text at " + args.rulesFile + " - name one with --rules-file, and the machine's own stands where liveRulesPathOf points.");
		process.exit(1);
	}
	console.log(complianceReadingReport(complianceReadingFor(args), { brief: Boolean(args.brief) }));
}
