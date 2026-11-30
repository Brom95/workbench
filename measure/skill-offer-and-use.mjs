#!/usr/bin/env bun
// A standing measure of what a session is told about, against what it opens (row 1.1 of a-run-is-told-the-skills-it-chose).
//
//   bun run measure/skill-offer-and-use.mjs [--store DIR] [--since YYYY-MM-DD]
//
// The offered list is the system entry the harness writes (sections.skills, one <skill> block each). A load is a call
// that opens a skill file: the harness's own read tool, or - in a script-only session, which is how this machine runs -
// the nested tools.read call inside a codemode script. A path named in prose or in a comment is not a load; the first
// version of this measure counted 222 of those and called them skill reads.
//
// Reads only.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { requireSessionsHome } from "./agent-home.mjs";

// The ground is resolved when the reading runs, not when this module is imported (row 1.3 of
// the-workbench-extension-installs-on-any-machine): importing a standing reading must not throw on a machine that
// holds no session records, and calling it without naming a ground still names the path it looked for.
function storeDefault() {
	return requireSessionsHome();
}
const SKILL_PATH = /\/skills\/([^/\s]+)\/SKILL\.md/;
const NESTED_SKILL_READ = /tools\.read\(\s*\{[^)]*?path:\s*"[^"]*?\/skills\/([^/\s]+)\/SKILL\.md"/g;

function walk(dir, out) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		if (e.isDirectory()) { walk(join(dir, e.name), out); continue; }
		if (e.name.endsWith(".jsonl")) out.push(join(dir, e.name));
	}
	return out;
}

function startedAt(file) {
	try {
		return Date.parse(String(JSON.parse(readFileSync(file, "utf8").split("\n")[0]).timestamp));
	} catch {
		return NaN;
	}
}

function offeredNames(block) {
	return (String(block).match(/<name>([^<]+)<\/name>/g) || []).map((n) => n.slice(6, -7));
}

// Row 1.2 of a-skill-is-carried-when-its-trigger-holds: when a trigger holds, the extension writes the
// skill's body into the same skills section the offer lives in, naming the skill, the trigger, and the
// body that follows. This is the shape it writes, read back here.
const CARRIED_MARK = "Carried by trigger: ";
const CARRIED_BODY = new RegExp('"([^"]+)" is carried, not offered, because the trigger ([^.]+) holds in this run\\.', "s");

function addLoad(loads, skill) {
	loads.set(skill, (loads.get(skill) || 0) + 1);
}

export function readOneSession(file) {
	const offered = new Set();
	const loads = new Map();
	const carried = [];
	let offeredChars = 0;
	for (const line of readFileSync(file, "utf8").split("\n")) {
		if (!line) continue;
		let entry;
		try {
			entry = JSON.parse(line);
		} catch {
			continue;
		}
		const message = entry && entry.message;
		if (!message) continue;
		if (message.role === "system" && message.sections && message.sections.skills) {
			const block = String(message.sections.skills);
			for (const name of offeredNames(block)) offered.add(name);
			offeredChars += block.length;
			for (const part of block.split(CARRIED_MARK).slice(1)) {
				const hit = CARRIED_BODY.exec(part);
				if (!hit) continue;
				const body = part.slice(hit[0].length).trim();
				carried.push({ name: hit[1], trigger: hit[2].trim(), chars: body.length });
			}
			continue;
		}
		if (message.role !== "assistant" || !Array.isArray(message.content)) continue;
		for (const block of message.content) {
			if (!block || block.type !== "toolCall") continue;
			const args = block.arguments || block.params || {};
			const name = String(block.name || "");
			if (name === "read" || name === "Read") {
				const m = SKILL_PATH.exec(String(args.path || ""));
				if (m) addLoad(loads, m[1]);
				continue;
			}
			if (/skill/i.test(name)) {
				addLoad(loads, String(args.name || args.skill || "(skill tool)"));
				continue;
			}
			// A script-only session reaches a skill through the nested read call; count the call, not the mention.
			const code = String(args.code || args.script || "");
			if (code.indexOf("tools.read") < 0) continue;
			const re = new RegExp(NESTED_SKILL_READ.source, "g");
			let m = re.exec(code);
			while (m) {
				addLoad(loads, m[1]);
				m = re.exec(code);
			}
		}
	}
	const carriedNames = carried.map((item) => item.name);
	return { session: file.split("/").pop().replace(/\.jsonl$/, ""), offered: [...offered], offeredChars, loads, carried,
		// The offers that cost this run their characters and were never opened: named by description only -
		// no trigger carried a body for them - and no call opened their file.
		offeredNoTriggerNeverOpened: [...offered].filter((n) => carriedNames.indexOf(n) === -1 && !loads.has(n)).sort() };
}

export function readSkillOfferAndUse(files) {
	const perSession = files.map(readOneSession);
	const loads = new Map();
	const offered = new Map();
	// Row 1.2 of a-skill-is-carried-when-its-trigger-holds: what the triggers cost these runs,
	// beside what the offers cost and bought nothing.
	let carriedTotal = 0;
	let carriedCharTotal = 0;
	let unopenedOfferTotal = 0;
	let offerTotal = 0;
	let offerCharTotal = 0;
	let sessionsWithOffer = 0;
	for (const one of perSession) {
		carriedTotal += one.carried.length;
		carriedCharTotal += one.carried.reduce((sum, item) => sum + item.chars, 0);
		unopenedOfferTotal += one.offeredNoTriggerNeverOpened.length;
		offerTotal += one.offered.length;
		offerCharTotal += one.offeredChars;
		if (one.offered.length) sessionsWithOffer += 1;
		for (const n of one.offered) offered.set(n, (offered.get(n) || 0) + 1);
		for (const [skill, count] of one.loads) loads.set(skill, (loads.get(skill) || 0) + count);
	}
	return {
		sessions: perSession.length,
		sessionsWithOffer,
		offerTotal,
		offerCharTotal,
		avgOffered: sessionsWithOffer ? offerTotal / sessionsWithOffer : 0,
		avgOfferedChars: sessionsWithOffer ? offerCharTotal / sessionsWithOffer : 0,
		offeredCounts: [...offered.entries()].sort((a, b) => b[1] - a[1]).map(([skill, n]) => ({ skill, sessions: n })),
		loadedCounts: [...loads.entries()].sort((a, b) => b[1] - a[1]).map(([skill, n]) => ({ skill, loads: n })),
		offeredNeverLoaded: [...offered.keys()].filter((n) => !loads.has(n)).sort(),
		carriedTotal,
		carriedCharTotal,
		unopenedOfferTotal,
		loadTotal: [...loads.values()].reduce((a, b) => a + b, 0),
		perSession,
	};
}

function main(argv) {
	const args = { store: storeDefault(), since: Date.parse("2026-11-18") };
	for (let i = 0; i < argv.length; i += 1) {
		if (argv[i] === "--store") { args.store = argv[i + 1]; i += 1; }
		else if (argv[i] === "--since") { args.since = Date.parse(String(argv[i + 1])); i += 1; }
	}
	const all = walk(args.store, []);
	const picked = all.filter((f) => { const at = startedAt(f); return Number.isFinite(args.since) ? at >= args.since : true; });
	const read = readSkillOfferAndUse(picked);
	console.log("SKILL OFFER AND USE - store " + args.store + ", window since " + new Date(args.since).toISOString().slice(0, 10));
	console.log("sessions " + read.sessions + " (" + read.sessionsWithOffer + " carrying a skill list), average offered " + read.avgOffered.toFixed(2) + " skills costing " + Math.round(read.avgOfferedChars) + " characters of prompt per run, skill files opened " + read.loadTotal);
	console.log("offered: " + read.offeredCounts.map((o) => o.skill + " in " + o.sessions + " sessions").join(", "));
	console.log("opened: " + read.loadedCounts.map((o) => o.skill + " " + o.loads).join(", "));
	console.log("named to a session and never opened: " + (read.offeredNeverLoaded.length ? read.offeredNeverLoaded.join(", ") : "none"));
	// Row 1.2 of a-skill-is-carried-when-its-trigger-holds: carried bodies and the offers that carried
	// nothing are printed per run, so a run that pays for a body can be compared with a run that pays
	// for an offer nobody opened.
	console.log("carried by a trigger: " + read.carriedTotal + " bodies, " + read.carriedCharTotal + " characters; offers named with no trigger and never opened: " + read.unopenedOfferTotal);
	for (const one of read.perSession) {
		if (one.carried.length === 0 && one.offeredNoTriggerNeverOpened.length === 0) continue;
		const carriedLine = one.carried.map((item) => item.name + " by " + item.trigger + " (" + item.chars + " characters)").join(", ");
		console.log("  run " + one.session + ": carried " + (carriedLine || "nothing") + " | offered with no trigger, never opened: " + (one.offeredNoTriggerNeverOpened.join(", ") || "none"));
	}
}

if (process.argv[1] && process.argv[1].endsWith("skill-offer-and-use.mjs")) main(process.argv.slice(2));
