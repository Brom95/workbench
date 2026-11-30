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
// the answer). The classifiers are the ones this repository already keeps: the door extraction and SHELL_FOR_A_TOOL
// stand in units/workbench/kernel.js since row 1.3, where the reconciliation at one run's boundary reads the same
// events, and walk - the record walker - stands in measure/session-scan.mjs.
//
// Reads only. Writes nothing.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { complianceReadingOf, complianceReadingReport, defaultRulesSource, doorsOfCalls, liveRulesPathOf, rulesListedOf, traceEventsOfWindow } from "../units/workbench/kernel.js";
import { PLANNING_RECORD_TOOLS } from "../units/workbench/openspec-core.js";
import { walk } from "./session-scan.mjs";
import { requireSessionsHome } from "./agent-home.mjs";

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

/** The trace events one session record produced, in the order the record wrote them. The classifier itself stands
 *  in units/workbench/kernel.js (traceEventsOfWindow), where the boundary of one run reads the same events out of
 *  a conversation instead of out of a file. readPaths travels across the windows of one record. */
export function complianceEventsOf(file) {
	const body = (() => { try { return readFileSync(file, "utf8"); } catch { return ""; } })();
	const events = [];
	const readPaths = new Set();
	for (const win of walk(body.split("\n")).windows) {
		events.push.apply(events, traceEventsOfWindow({ doors: doorsOfCalls(win.calls), turns: win.turns, reader: win.reader, readPaths: readPaths, planningTools: PLANNING_RECORD_TOOLS }));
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
