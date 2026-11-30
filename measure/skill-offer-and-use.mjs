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

// Row 1.9 of rules-are-complied-with-and-reconciled-at-every-boundary: the shapes a run performs that a skill
// could stand behind, read from the same records. A call that writes a draft and its rewrite in one script is one
// act, not two; an edit of a file no earlier call read is an edit that stands on memory. Whether a skill stands
// behind such a situation is answered from the body of the skill the offer names (the location the offer itself
// prints), so the reading walks only the ground it was pointed at, and the marker each situation looks for in a
// body is named below rather than guessed.
const NESTED_READ_PATH = /tools\.read\(\s*\{[^)]*?path:\s*"([^"]+)"/g;
const NESTED_EDIT_PATH = /tools\.(?:edit|write)\(\s*\{[^)]*?path:\s*"([^"]+)"/g;
const DRAFT_MARKER = /draft|\u0447\u0435\u0440\u043d\u043e\u0432\u0438\u043a/i;
const REWRITE_MARKER = /rewrite|\u043f\u0440\u0430\u0432\u043a\u0430|\u0432\u0442\u043e\u0440\u0430\u044f \u0432\u0435\u0440\u0441\u0438\u044f/i;
const SITUATIONS = [
	{ situation: "draft-and-rewrite-in-one-act", counts: (one) => one.draftSingleAct, inBody: /draft|\u0447\u0435\u0440\u043d\u043e\u0432\u0438\u043a|rewritten|\u043f\u0435\u0440\u0435\u0447\u0438\u0442/i },
	{ situation: "edit-without-a-read-before-it", counts: (one) => one.blindEdits, inBody: /\bread\b[^.\n]{0,120}\bedit|\bedit[^.\n]{0,120}\bread\b/i },
];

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
	const offeredLocations = new Map();
	const firstReadOf = new Map();
	let offeredChars = 0;
	let callIndex = 0;
	let blindEdits = 0;
	let draftSingleAct = 0;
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
			for (const one of String(block).matchAll(/<skill>([\s\S]*?)<\/skill>/g)) {
				const nm = /<name>([^<]+)<\/name>/.exec(one[1]);
				const loc = /<location>([^<]+)<\/location>/.exec(one[1]);
				if (nm && loc) offeredLocations.set(nm[1], loc[1]);
			}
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
			// The shapes a skill could stand behind, in the order the run performed them.
			const pathsRead = [];
			const pathsEdited = [];
			if (name === "read" || name === "Read") {
				const m = SKILL_PATH.exec(String(args.path || ""));
				if (m) addLoad(loads, m[1]);
				if (args.path) pathsRead.push(String(args.path));
			} else if (name === "edit" || name === "write" || name === "Edit" || name === "Write") {
				if (args.path) pathsEdited.push(String(args.path));
			} else {
				const code = String(args.code || args.script || "");
				for (const re of [NESTED_READ_PATH, NESTED_EDIT_PATH]) {
					const rx = new RegExp(re.source, "g");
					let m = rx.exec(code);
					while (m) {
						(re === NESTED_READ_PATH ? pathsRead : pathsEdited).push(m[1]);
						m = rx.exec(code);
					}
				}
				if (DRAFT_MARKER.test(code) && REWRITE_MARKER.test(code)) draftSingleAct += 1;
			}
			for (const path of pathsRead) if (!firstReadOf.has(path)) firstReadOf.set(path, callIndex);
			for (const path of pathsEdited) {
				const seenAt = firstReadOf.get(path);
				if (seenAt === undefined || seenAt > callIndex) blindEdits += 1;
			}
			callIndex += 1;
			if (name === "read" || name === "Read") continue;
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
		offeredLocations, draftSingleAct, blindEdits,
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
	// Row 1.9 of rules-are-complied-with-and-reconciled-at-every-boundary: each skill named with the runs it was
	// offered in and the runs that opened it, and the situations the records carry beside the skills that stand
	// behind them. A skill body is read from the location the offer itself prints, once per location, and the marker
	// each situation looks for in that body is the one named in SITUATIONS above.
	const offeredLocations = new Map();
	for (const one of perSession) for (const [name, location] of one.offeredLocations) offeredLocations.set(name, location);
	const bodyCache = new Map();
	function skillBody(location) {
		if (bodyCache.has(location)) return bodyCache.get(location);
		let text = "";
		try { text = readFileSync(location, "utf8"); } catch { text = ""; }
		bodyCache.set(location, text);
		return text;
	}
	const perSkill = [...offered.entries()].map(([skill, sessions]) => ({
		skill,
		offeredSessions: sessions,
		loads: loads.get(skill) || 0,
		sessionsNeverOpened: perSession.filter((one) => one.offered.indexOf(skill) >= 0 && !one.loads.has(skill)).map((one) => one.session),
	})).sort((a, b) => (b.offeredSessions - a.offeredSessions) || (b.loads - a.loads) || (a.skill < b.skill ? -1 : 1));
	const offeredEverywhereNeverOpened = perSkill.filter((s) => s.offeredSessions === sessionsWithOffer && s.loads === 0).map((s) => s.skill);
	const situations = SITUATIONS.map((def) => {
		let runs = 0;
		let calls = 0;
		for (const one of perSession) {
			const n = def.counts(one);
			if (n > 0) { runs += 1; calls += n; }
		}
		const coveredBy = [];
		for (const [name, location] of offeredLocations) {
			if (def.inBody.test(skillBody(location))) coveredBy.push(name);
		}
		coveredBy.sort();
		return { situation: def.situation, runs, calls, coveredBy, standsBehind: coveredBy.length > 0 };
	});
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
		perSkill,
		offeredEverywhereNeverOpened,
		situations,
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
	// Row 1.9: the offer and the open of each skill in one line, and the situations the records carry with the
	// skills that stand behind them - or the lack of one.
	console.log("per skill (offered in runs / opened by calls): " + read.perSkill.map((s) => s.skill + " " + s.offeredSessions + " / " + s.loads).join(", "));
	console.log("offered in every run that carries a list and opened in none of them: " + (read.offeredEverywhereNeverOpened.length ? read.offeredEverywhereNeverOpened.join(", ") : "none"));
	for (const s of read.situations) {
		console.log("situation " + s.situation + ": " + s.runs + " runs, " + s.calls + " calls; stands behind: " + (s.coveredBy.length ? s.coveredBy.join(", ") : "no skill named to these runs"));
	}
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
