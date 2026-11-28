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
import { scanSessions, coveredBy, proposalFor } from "./review-core.js";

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

const reading = scanSessions(sessions);
console.log("session records read: " + reading.records + ", script lines read: " + reading.calls);
const showFamily = flag("show-family");
for (const group of reading.groups) {
	const covered = coveredBy(group, stores);
	const line = group.count > 1 ? "repeats" : "once";
	console.log(`family: ${group.family} - ${group.count} times (${line})${covered ? `, covered by ${covered.change} (${covered.phrase} in ${covered.file})` : ""}`);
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
