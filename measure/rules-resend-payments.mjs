#!/usr/bin/env bun
// Row 1.5 of the-standing-rules-block-is-placed-and-counted: the standing block is re-sent when an event
// retires what the run held, and this measure reads whether that is what the records actually show.
//
//   bun run measure/rules-resend-payments.mjs [--store DIR] [--since YYYY-MM-DD]
//
// A payment is a whole standing block put back into a run after its first one: a compaction summary the
// extension wrote with the block inside it, or an entry the extension injected because a summary written by
// pi left no block behind. An event is the thing that retires what was held - a compaction entry in the
// record, or a notice that the rules moved. A payment with no event beside it is a re-send on a schedule.
// Reads only.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { requireSessionsHome } from "./agent-home.mjs";

// The ground is resolved when the reading runs, not when this module is imported (row 1.3 of
// the-workbench-extension-installs-on-any-machine): importing a standing reading must not throw on a machine that
// holds no session records, and calling it without naming a ground still names the path it looked for.
function storeDefault() {
	return requireSessionsHome();
}
const MARK = "[[pi-workbench:rules";

function walk(dir, out) {
	if (!existsSync(dir)) return out;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const at = join(dir, entry.name);
		if (entry.isDirectory()) { walk(at, out); continue; }
		if (entry.name.endsWith(".jsonl")) out.push(at);
	}
	return out;
}

function startedAt(file) {
	try { return Date.parse(String(JSON.parse(readFileSync(file, "utf8").split("\n")[0]).timestamp)); } catch { return NaN; }
}

export function readResendSession(file) {
	const payments = [];
	const events = [];
	let firstBlockAt = null;
	let order = 0;
	for (const line of readFileSync(file, "utf8").split("\n")) {
		if (!line) continue;
		let entry;
		try { entry = JSON.parse(line); } catch { continue; }
		order += 1;
		const type = String(entry.type || "");
		const stamp = String(entry.timestamp || "");
		if (type === "compaction") events.push({ at: order, stamp, kind: "compaction" });
		const message = entry.message || {};
		const customType = String(entry.customType || message.customType || "");
		const text = JSON.stringify(entry);
		if (customType === "workbench-rules-changed") events.push({ at: order, stamp, kind: "rules moved" });
		if (text.indexOf(MARK) === -1) continue;
		if (firstBlockAt === null) { firstBlockAt = order; continue; }
		if (order === firstBlockAt) continue;
		// The first block is what the run is met with. Anything later that carries the whole marked block -
		// a summary the extension wrote, or an entry injected after a summary that dropped it - is a payment.
		if (type === "compaction" || customType === "workbench-rules" || message.role === "system") {
			payments.push({ at: order, stamp, kind: type === "compaction" ? "summary carrying the block" : "injected entry" });
		}
	}
	// A payment is accounted for when an event stands at or before it: a compaction retires what was held,
	// and a rules move retires it too.
	let accounted = 0;
	const unaccounted = [];
	for (const payment of payments) {
		const beside = events.some((event) => event.at <= payment.at);
		if (beside) accounted += 1;
		else unaccounted.push(payment);
	}
	return { session: file.split("/").pop().replace(/\.jsonl$/, ""), payments: payments.length, accounted, unaccounted: unaccounted.length, events: events.length };
}

export function readResendPayments(files) {
	const perSession = files.map(readResendSession);
	const total = (key) => perSession.reduce((sum, one) => sum + one[key], 0);
	return {
		sessions: perSession.length,
		payments: total("payments"),
		accounted: total("accounted"),
		unaccounted: total("unaccounted"),
		events: total("events"),
		perSession,
	};
}

function main(argv) {
	const args = { store: storeDefault(), since: Date.parse("2026-11-18") };
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
	}
	const picked = walk(args.store, []).filter((f) => { const at = startedAt(f); return Number.isFinite(args.since) ? at >= args.since : true; });
	const read = readResendPayments(picked);
	console.log(`RULES RE-SEND PAYMENTS - store ${args.store}, window since ${new Date(args.since).toISOString().slice(0, 10)}`);
	console.log(`sessions ${read.sessions}; whole blocks re-sent ${read.payments}; beside an event ${read.accounted}; with no event beside them ${read.unaccounted}; events seen ${read.events}`);
	for (const one of read.perSession) {
		if (one.payments === 0 && one.events === 0) continue;
		console.log(`  run ${one.session}: re-sent ${one.payments} (${one.accounted} beside an event${one.unaccounted ? ", " + one.unaccounted + " with none" : ""}), events ${one.events}`);
	}
}

if (process.argv[1] && process.argv[1].endsWith("rules-resend-payments.mjs")) main(process.argv.slice(2));
