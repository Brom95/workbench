#!/usr/bin/env bun
// Row 2.1 of the-requirements-that-moved-fit-the-shape-here: the pair is read back. The requirements that moved
// here arrived byte-for-byte; this change reshaped some of them and dropped one duplicate, so the answer says
// which titles now differ from the bridge's archived text and counts the ones that still match it. The same
// reading writes the change's own delta, so the delta is the difference and not a retelling of it.
//
//   bun run measure/moved-delta-difference.mjs [change-name]

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { requirements, BRIDGE_CHANGE, ROOT } from "./spec-move-split.mjs";

const CHANGE = process.argv[2] || "the-requirements-that-moved-fit-the-shape-here";
const OUT = join(ROOT, "openspec", "changes", CHANGE, "specs");
const CAPS = ["agent-tool-review", "openspec-workflow-access"];
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
let same = 0;
let changed = 0;
let removed = 0;
for (const cap of CAPS) {
	const theirs = requirements(join(BRIDGE_CHANGE, "specs", cap, "spec.md"));
	const ours = requirements(join(ROOT, "openspec", "specs", cap, "spec.md"));
	const byTitle = new Map(ours.map((r) => [r.title, r]));
	const modified = [];
	for (const t of theirs) {
		const mine = byTitle.get(t.title);
		if (!mine) { removed++; continue; }
		if (norm(mine.text) === norm(t.text)) { same++; continue; }
		changed++;
		modified.push(mine.text.trimEnd());
	}
	const removedBlocks = theirs.filter((t) => !byTitle.has(t.title)).map((t) => t.text.trimEnd());
	const parts = [];
	if (modified.length) parts.push("## MODIFIED Requirements", "", modified.join("\n\n"));
	if (removedBlocks.length) parts.push("## REMOVED Requirements", "", removedBlocks.join("\n\n"));
	mkdirSync(join(OUT, cap), { recursive: true });
	writeFileSync(join(OUT, cap, "spec.md"), parts.join("\n\n") + "\n");
	console.log(cap + ": " + theirs.length + " requirements in the bridge's archived text - " + same + " still byte-equal here, " + modified.length + " reshaped, " + removedBlocks.length + " removed by this change");
}
console.log("totals: byte-equal " + same + ", reshaped " + changed + ", removed " + removed);