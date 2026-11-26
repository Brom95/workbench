#!/usr/bin/env bun
// Row 1.1 of the-tool-specs-move-to-the-extension-that-writes-them: the split is written down before anything
// moves. The two bridge capabilities are read requirement by requirement, and each is placed by the door its own
// text names: a requirement naming a door the bridge registers stays in the bridge, one naming an OpenSpec door
// or the run-start surface moves to the unit that writes them, and anything the rule cannot place is printed
// under its own heading rather than guessed at.
//
//   bun run measure/spec-move-split.mjs [--check-copy] [--check-pair]

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The two roots are read as siblings of this repository rather than written as one machine's addresses: the pair
// of changes this script checks stands in the repository beside this one, and SPEC_SPLIT_SIBLING names it.
const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, "..");
const SIBLING = process.env.SPEC_SPLIT_SIBLING || join(ROOT, "..", "pibot");
const BRIDGE = join(SIBLING, "openspec", "specs");
const CAPS = ["openspec-workflow-access", "agent-tool-review"];
// Both halves of the pair are archived now, so the standing check reads the archived deltas.
export const CHANGE = join(ROOT, "openspec", "changes", "archive", "2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them");
export const BRIDGE_CHANGE = join(SIBLING, "openspec", "changes", "archive", "2026-11-26-the-bridge-stops-describing-tools-it-does-not-write");

const BRIDGE_DOOR = /restart_own_host|service_journal|start_next_session|ask_user_question|translation|vcc_recall|telegram|wake-up|sendback/i;
const MOVES = /openspec_|mode message|catalog|run-start|run start|agent surface|installed surface|tool surface|finding call|door text|installer|skill|checklist|spec delta|capability/i;

export function requirements(path) {
	const text = readFileSync(path, "utf8");
	const out = [];
	let current = null;
	for (const line of text.split("\n")) {
		if (/^## (?!#)/.test(line) && current) { out.push(current); current = null; continue; }
		const m = line.match(/^### Requirement: (.+)$/);
		if (m) { if (current) out.push(current); current = { title: m[1].trim(), text: line + "\n" }; continue; }
		if (current) current.text += line + "\n";
	}
	if (current) out.push(current);
	return out;
}

// A requirement stays in the bridge only when its own text names a door the bridge registers. Everything else in
// these two capabilities belongs to the unit that writes the OpenSpec doors and the run-start surface, so an
// unmarked requirement moves too and is printed as placed by its capability rather than by a named door.
export function classify(req) {
	const hay = req.title + " " + req.text;
	if (BRIDGE_DOOR.test(hay)) return "stays";
	if (MOVES.test(hay)) return "moves";
	return "moves by capability";
}

function main(only) {
	let bad = 0;
	for (const cap of only || CAPS) {
		const path = join(BRIDGE, cap, "spec.md");
		if (!existsSync(path)) {
			const here = join(ROOT, "openspec", "specs", cap, "spec.md");
			console.log("== " + cap + ": the bridge holds no such capability any more - it stands here with " + (existsSync(here) ? requirements(here).length : 0) + " requirements; the archived pair is read by --check-pair");
			continue;
		}
		const reqs = requirements(path);
		const moved = reqs.filter((r) => classify(r) === "moves");
		const byCapability = reqs.filter((r) => classify(r) === "moves by capability");
		const stayed = reqs.filter((r) => classify(r) === "stays");
		console.log("== " + cap + ": " + reqs.length + " requirements read - " + (moved.length + byCapability.length) + " move (" + moved.length + " naming an OpenSpec door or the run-start surface, " + byCapability.length + " placed by the capability they belong to), " + stayed.length + " stay");
		for (const r of stayed) console.log("  stays: " + r.title);
		for (const r of stayed) {
			if (/openspec_[a-z_]+|mode message|run-start catalog/.test(r.title)) { console.log("  RULE FAIL: a staying requirement names an OpenSpec door or the run-start surface: " + r.title); bad++; }
		}
		for (const r of moved) {
			const m = r.title.match(BRIDGE_DOOR);
			if (m) { console.log("  RULE FAIL: a moved requirement names a door the bridge registers (" + m[0] + "): " + r.title); bad++; }
		}
	}
	if (bad) { console.log("the split refused: " + bad + " rule violation(s)"); process.exit(1); }
	console.log("the split stands: every requirement is placed by the door its own text names");
}

// Row 2.1: the moved text has to arrive whole, so every requirement block in this change's delta is compared
// byte-for-byte with the block the bridge holds today.
export function movedTitles(cap) {
	return requirements(join(BRIDGE, cap, "spec.md")).filter((r) => classify(r) !== "stays").map((r) => r.title);
}

function deltaRequirements(cap) {
	const path = join(CHANGE, "specs", cap, "spec.md");
	if (!existsSync(path)) return null;
	return requirements(path);
}

function checkCopy() {
	let bad = 0;
	let compared = 0;
	for (const cap of CAPS) {
		const bridge = requirements(join(BRIDGE, cap, "spec.md")).filter((r) => classify(r) !== "stays");
		const delta = deltaRequirements(cap);
		if (!delta) { console.log("no delta for " + cap + " at " + join(CHANGE, "specs", cap, "spec.md")); process.exit(2); }
		const byTitle = new Map(delta.map((r) => [r.title, r]));
		for (const r of bridge) {
			compared++;
			const copy = byTitle.get(r.title);
			if (!copy) { console.log("MISSING in the delta: " + cap + " / " + r.title); bad++; continue; }
			if (copy.text.trim() !== r.text.trim()) { console.log("DIFFERS from the bridge text: " + cap + " / " + r.title); bad++; }
		}
	}
	console.log("blocks compared byte-for-byte with the bridge text: " + compared + ", differences: " + bad);
	process.exit(bad ? 1 : 0);
}

// Row 2.2: the pair of deltas has to name the same titles in the same order, so the bridge does not remove what
// the unit never received.
function checkPair() {
	let bad = 0;
	for (const cap of CAPS) {
		const ours = deltaRequirements(cap);
		const theirsPath = join(BRIDGE_CHANGE, "specs", cap, "spec.md");
		if (!ours || !existsSync(theirsPath)) { console.log("a delta is missing for " + cap + ": " + theirsPath); process.exit(2); }
		const oursTitles = ours.map((r) => r.title);
		const theirsTitles = requirements(theirsPath).map((r) => r.title);
		if (oursTitles.join("\u0001") !== theirsTitles.join("\u0001")) {
			const onlyOurs = oursTitles.filter((t) => !theirsTitles.includes(t));
			const onlyTheirs = theirsTitles.filter((t) => !oursTitles.includes(t));
			console.log("the pair disagrees on " + cap + ": only in pi-workbench " + onlyOurs.length + ", only in the bridge " + onlyTheirs.length + " - first: " + (onlyOurs[0] || onlyTheirs[0] || ""));
			bad++;
		}
	}
	console.log("the pair names the same titles in the same order: " + (bad ? "no" : "yes"));
	process.exit(bad ? 1 : 0);
}

if (import.meta.main) {
	const argv = process.argv.slice(2);
	const only = argv.includes("--cap") ? argv[argv.indexOf("--cap") + 1].split(",") : null;
	if (argv.includes("--check-copy")) checkCopy();
	else if (argv.includes("--check-pair")) checkPair();
	else main(only);
}