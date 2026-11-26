// Row 1.3 of the-workbench-unit-stands-in-its-own-package, worked in variant A (the reader's word of
// 2026-11-26: rename and migrate, rather than narrow the row). The unit that stands in its own repository
// must stop carrying the bridge's names: the bridge's package directory, the record file the installers
// write, the environment variables and the tag this extension puts on its own output.
// Run: bun test units/workbench/names-are-own.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const READ = ["units/workbench", "measure", "skills"];
const SKIP = new Set(["node_modules", ".git", "fixtures"]);
// The guard is the one file allowed to name the things it forbids: it reads every source but its own.
const SELF = "names-are-own.test.mjs";
const OWN_NAMES = [
	[/pibot-agent/gi, "the bridge's package directory name"],
	[/\.pibot-installed/gi, "the bridge installer's record file name"],
	[/PIBOT_[A-Z_]+/g, "an environment variable named for the bridge"],
	[/\[pibot\]/g, "the tag this extension puts on its own output"],
];

function sourceFiles(dir) {
	const found = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (SKIP.has(entry.name) || entry.name === SELF) continue;
		const path = join(dir, entry.name);
		if (entry.isDirectory()) found.push(...sourceFiles(path));
		else if (/\.(ts|js|mjs|md|json|py|sh)$/.test(entry.name)) found.push(path);
	}
	return found;
}

test("the unit's own sources carry no name borrowed from the bridge (1.3)", () => {
	const files = [];
	for (const dir of READ) files.push(...sourceFiles(join(ROOT, dir)));
	assert(files.length >= 20, "the guard read " + files.length + " files over " + READ.join(", ") + " - it is not reading the unit it guards");
	const hits = [];
	let filesRead = 0;
	for (const path of files) {
		const text = readFileSync(path, "utf8");
		filesRead++;
		for (const [pattern, what] of OWN_NAMES) {
			const matches = text.match(pattern) || [];
			if (!matches.length) continue;
			const at = text.split("\n").findIndex((line) => pattern.test(line));
			hits.push(what + " in " + path.replace(ROOT + "/", "") + " x" + matches.length + (at >= 0 ? " (line " + (at + 1) + ": " + text.split("\n")[at].trim().slice(0, 70) + ")" : ""));
		}
	}
	console.log("names borrowed from the bridge today: " + hits.length + " over " + filesRead + " files read");
	assert(hits.length === 0, "this repository still names the bridge's own things: " + hits.length + " hits\n" + hits.slice(0, 12).join("\n"));
});
