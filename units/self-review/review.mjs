#!/usr/bin/env bun
// review.mjs - the standing reading, run by hand or by the bridge, over this machine's session records.
//
//   bun units/self-review/review.mjs [--since=YYYY-MM-DD] [--sessions=<dir>] [--store=<dir>]...
//
// It prints each failure family with its count, says which families a change already covers and names that change,
// and lists the families that repeat and are uncovered - the ones a proposal is owed. It opens nothing and writes
// nothing: opening the change, working it and archiving it are the reader's named word.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { scanSessions, coveredBy, proposalFor, compareWindows } from "./review-core.js";

const args = process.argv.slice(2);
const flag = (name) => {
	const hit = args.find((a) => a.startsWith("--" + name + "="));
	return hit ? hit.slice(("--" + name + "=").length) : "";
};

const sessions = flag("sessions") || join(homedir(), ".pi", "agent", "sessions");
if (!existsSync(sessions)) {
	console.log("no session records at " + sessions + " - the review reads the machine's own transcripts");
	process.exit(1);
}
const stores = args.filter((a) => a.startsWith("--store=")).map((a) => a.slice("--store=".length));
if (stores.length === 0) console.log("no --store named: nothing is checked for coverage, so every repeating family is offered");

// Row 3.1 of self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome: a count the machine reports about
// its own runs names the window it was counted over, and either names a window beside it or says that none exists.
// The split arrives as an argument so the comparison never waits on a hand.
const split = flag("split");
// The split day belongs to the side that follows the fix, so the two windows do not count it twice.
const dayBefore = (iso) => {
	const at = new Date(iso + "T12:00:00Z");
	at.setUTCDate(at.getUTCDate() - 1);
	return at.toISOString().slice(0, 10);
};
const reading = scanSessions(sessions, { since: flag("since"), until: split === "" ? "" : dayBefore(split) });
const windowLine = "window " + reading.window.from + " to " + reading.window.to + ", " + reading.records + " records, " + reading.calls + " script calls";
console.log("session records read: " + reading.records + ", script lines read: " + reading.calls + " (" + windowLine + ")");
const showFamily = flag("show-family");
for (const group of reading.groups) {
	const covered = coveredBy(group, stores);
	const line = group.count > 1 ? "repeats" : "once";
	// The unit the count names: an error a call reported, and not the words an answer carried.
	console.log(`family: ${group.family} - ${group.count} failures (${line}), counted from the error a call reported, ${windowLine}${covered ? `, covered by ${covered.change} (${covered.phrase} in ${covered.file})` : ""}`);
	if (showFamily && showFamily === group.family) {
		for (const sample of group.samples) console.log(`  matched: ${sample.replace(/\n/g, " | ")}`);
	}
}
// Row 1.1: an answer reporting an absent path is a plain reading, counted apart from the families and never owed a
// proposal, so its size is said here instead of being added to a family's count.
for (const read of reading.readings) console.log(`plain reading: ${read.name} - ${read.count} times, not a family`);

const owed = reading.groups.filter((g) => g.count > 1 && coveredBy(g, stores) === null);
console.log("proposals owed: " + owed.length);
for (const group of owed) {
	console.log("owed: " + group.family + " - " + group.count + " times, counted by " + group.measure);
	if (args.includes("--show-proposals")) console.log(proposalFor(group, reading));
}

// Row 3.1: a fix has evidence only when a window after it has been counted. --split names the date it landed,
// and both sides are printed as counts and as rates per thousand script calls, because windows of different size
// are not comparable by count.
if (split === "") {
	console.log("comparison: no comparison window - this reading counted one window, so a fix landed inside it has nothing measured after it. Pass --split=YYYY-MM-DD for the two sides.");
} else {
	const later = scanSessions(sessions, { since: split });
	const both = compareWindows(reading, later, split);
	console.log("comparison over both windows (split at " + split + "): before " + reading.window.from + " to " + reading.window.to + " = " + reading.records + " records, " + reading.calls + " script calls; after " + later.window.from + " to " + later.window.to + " = " + later.records + " records, " + later.calls + " script calls");
	for (const row of both.rows) {
		console.log("compared: " + row.family + " - before " + split + ": " + row.beforeCount + " (" + row.beforeRate + " per 1000 script calls) | after " + split + ": " + row.afterCount + " (" + row.afterRate + " per 1000 script calls) | higher per 1000 script calls: " + row.higher);
	}
}
