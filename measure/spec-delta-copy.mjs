#!/usr/bin/env bun
// Row 2.1 and 2.2 of the-tool-specs-move-to-the-extension-that-writes-them: the moved requirements are copied
// whole. The block the bridge spec holds today is the block pi-workbench's change carries as ADDED and the block
// the bridge's own change carries as REMOVED, so the pair names the same titles in the same order and neither
// side rewrites the behaviour on the way. measure/spec-move-split.mjs --check-copy is what proves the copy is
// byte-for-byte, and --check-pair is what proves the two deltas name the same list.
//
//   bun run measure/spec-delta-copy.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { requirements, classify } from "./spec-move-split.mjs";

// The sibling repository is named by the environment or taken as the one beside this repository, the same rule
// measure/spec-move-split.mjs reads.
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const SIBLING = process.env.SPEC_SPLIT_SIBLING || join(ROOT, "..", "pibot");
const BRIDGE = join(SIBLING, "openspec", "specs");
const OURS = join(ROOT, "openspec", "changes", "archive", "2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them");
const THEIRS = join(SIBLING, "openspec", "changes", "archive", "2026-11-26-the-bridge-stops-describing-tools-it-does-not-write");
const CAPS = ["openspec-workflow-access", "agent-tool-review"];
const REMOVAL_NOTE = [
	"// The behaviour stays; only its home moves. Every block below is copied whole from this repository's own",
	"// spec file, and the matching ADDED blocks stand in pi-workbench's change",
	"// 2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them, which is archived first so the text is",
	"// never held by neither side.",
].join("\n");

for (const cap of CAPS) {
	const moved = requirements(join(BRIDGE, cap, "spec.md")).filter((r) => classify(r) !== "stays");
	const added = ["## ADDED Requirements", ""].concat(moved.map((r) => r.text.trimEnd())).join("\n") + "\n";
	const removed = ["## REMOVED Requirements", "", REMOVAL_NOTE, ""].concat(moved.map((r) => r.text.trimEnd())).join("\n") + "\n";
	mkdirSync(join(OURS, "specs", cap), { recursive: true });
	mkdirSync(join(THEIRS, "specs", cap), { recursive: true });
	writeFileSync(join(OURS, "specs", cap, "spec.md"), added);
	writeFileSync(join(THEIRS, "specs", cap, "spec.md"), removed);
	console.log(cap + ": " + moved.length + " requirements copied whole - ADDED " + added.length + " chars into " + join(OURS, "specs", cap, "spec.md") + ", REMOVED " + removed.length + " chars into " + join(THEIRS, "specs", cap, "spec.md"));
}

console.log("the two changes were asked of the pair " + CAPS.join(", ") + "; run measure/spec-move-split.mjs --check-copy and --check-pair to read the copies back");