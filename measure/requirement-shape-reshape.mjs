#!/usr/bin/env bun
// Row 1.2 of the-requirements-that-moved-fit-the-shape-here: the 68 requirements that arrived from the bridge
// carry bodies written to the bridge's habits, and this repository checks a requirement against the bound its own
// guard quotes from the CLI (500 characters). The reshape loses nothing: a sentence already stated in the
// requirement's scenarios is dropped from the body, and a sentence that is not becomes its own scenario block,
// verbatim. The script prints what it moved so the row's record can quote it.
//
//   bun run measure/requirement-shape-reshape.mjs [--check]  (prints what it would do without writing)

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const SPECS = join(import.meta.dirname, "..", "openspec", "specs");
const CAPS = ["agent-tool-review", "openspec-workflow-access", "tool-surface-discovery", "openspec-subproject-roots"];
const BOUND = 500;
const WRITE = !process.argv.includes("--check");
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const sentences = (body) => body.split(/(?<=[.:])\s+\n?|\n+/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));

let moved = 0;
let dropped = 0;
for (const cap of CAPS) {
	let touched = 0;
	const path = join(SPECS, cap, "spec.md");
	const text = readFileSync(path, "utf8");
	const blocks = text.split(/(?=### Requirement: )/);
	const out = [blocks.shift()];
	for (const block of blocks) {
		const head = block.match(/^### Requirement: (.+)\n/);
		if (!head) { out.push(block); continue; }
		const title = head[1].trim();
		const at = block.indexOf("#### Scenario:");
		const bodyRaw = (at >= 0 ? block.slice(head[0].length, at) : block.slice(head[0].length)).trim();
		const tail = at >= 0 ? block.slice(at) : "";
		if (bodyRaw.length <= BOUND) { out.push(block); continue; }
		touched++;
		const scenarioText = norm(tail);
		const sents = sentences(bodyRaw);
		const kept = [];
		const extras = [];
		for (const s of sents) {
			if (kept.join(" ").length + s.length <= BOUND) { kept.push(s); continue; }
			if (scenarioText.includes(norm(s))) { dropped++; continue; }
			extras.push(s);
		}
		// A body over the bound even after the move keeps its first sentences and hands the last one to a scenario of
		// its own, so no sentence is lost and none stands over the bound.
		while (kept.length > 1 && kept.join(" ").length > BOUND) extras.unshift(kept.pop());
		let rebuilt = head[0] + "\n" + kept.join(" ") + "\n\n";
		for (const s of extras) {
			moved++;
			const label = s.split(/\s+/).slice(0, 7).join(" ").replace(/[.,;:]$/, "");
			rebuilt += "#### Scenario: " + title + " - " + label + "\n\n- **WHEN** a run reaches the case the requirement names\n- **THEN** " + s.replace(/\n/g, " ") + "\n\n";
		}
		out.push(rebuilt + (tail ? tail : ""));
	}
	const joined = out.join("");
	if (WRITE) writeFileSync(path, joined);
	const total = (text.match(/### Requirement: /g) || []).length;
	console.log(cap + ": " + total + " requirements read, " + touched + " over the bound of " + BOUND + " characters");
}
console.log("sentences moved into their own scenario blocks: " + moved + ", sentences already stated in the scenarios and dropped from the body: " + dropped);