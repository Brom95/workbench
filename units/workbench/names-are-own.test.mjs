// Row 1.3 of the-workbench-unit-stands-in-its-own-package, worked in variant A (the reader's word of
// 2026-11-26: rename and migrate, rather than narrow the row). The unit that stands in its own repository
// must stop carrying the bridge's names: the bridge's package directory, the record file the installers
// write, the environment variables and the tag this extension puts on its own output.
// Run: bun test units/workbench/names-are-own.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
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

// Row 1.5, the part the rename left behind: a machine that still carries the bridge's name for a setting this
// unit reads loses the setting in silence, and the state file the old path wrote stands where nothing reads it.
const SETTINGS = [
	"OPENSPEC_BIN",
	"OPENSPEC_TTL_MS",
	"OPENSPEC_TIMEOUT_MS",
	"OPENSPEC_MAX_ANSWER",
	"SURFACE_READING_TIMEOUT_MS",
	"INSTALLER_CHECK_TIMEOUT_MS",
	"SELF_RESTART_WINDOW_MS",
];

test("a setting name the machine still carries under the bridge's prefix is reported, not ignored (1.5)", async () => {
	const mod = await import("./index.ts");
	const warn = mod.legacySettingWarnings;
	assert.equal(typeof warn, "function", "index.ts must answer legacySettingWarnings(env), which names a setting the unit no longer reads");
	const env = { PIBOT_OPENSPEC_TTL_MS: "60000", PIBOT_SELF_RESTART_WINDOW_MS: "900000" };
	const lines = warn(env);
	assert.equal(lines.length, 2, "two legacy names are set, so two are reported: " + JSON.stringify(lines));
	for (const line of lines) assert.match(line, /PIBOT_[A-Z_]+/);
	assert.ok(lines.some((line) => /WORKBENCH_OPENSPEC_TTL_MS/.test(line)), "the report names the new name beside the old one: " + lines.join(" | "));
	const both = { WORKBENCH_OPENSPEC_TTL_MS: "60000", PIBOT_OPENSPEC_TTL_MS: "60000" };
	assert.deepEqual(warn(both), [], "the name the unit reads is set too, so the old one is not a silent loss: " + JSON.stringify(warn(both)));
	assert.deepEqual(warn({}), [], "nothing set, nothing reported");
});

test("the state file the old path wrote is moved, and the move says where (1.5)", async () => {
	const mod = await import("./index.ts");
	const move = mod.legacyStateFileMove;
	assert.equal(typeof move, "function", "index.ts must answer legacyStateFileMove(oldPath, newPath)");
	const dir = mkdtempSync(join(tmpdir(), "state-move-"));
	try {
		const oldPath = join(dir, "pibot", "openspec-tool-state.json");
		mkdirSync(join(dir, "pibot"), { recursive: true });
		writeFileSync(oldPath, JSON.stringify({ at: 1, tag: "v2.2.0" }));
		const newPath = join(dir, "pi-workbench", "openspec-tool-state.json");
		assert.equal(mod.legacyStateFileFor(newPath), oldPath, "the old path is read off the one this process was given, so a test that injects a path moves its own file: " + mod.legacyStateFileFor(newPath));
		const line = move(oldPath, newPath);
		assert(line, "a state file standing at the old path must be moved, and the move reported");
		assert.match(line, /pibot[\s\S]*pi-workbench/);
		assert.ok(!existsSync(oldPath), "the old path must not keep a copy the unit no longer reads: " + oldPath);
		assert.equal(readFileSync(newPath, "utf8"), JSON.stringify({ at: 1, tag: "v2.2.0" }), "the record moves with its contents");
		assert.equal(move(oldPath, newPath), "", "nothing at the old path, nothing moved");
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("the migration note names every setting a running machine must carry to the new name (1.5)", () => {
	const note = readFileSync(join(ROOT, "AGENTS.md"), "utf8");
	const missing = SETTINGS.filter((suffix) => !note.includes("WORKBENCH_" + suffix));
	assert.deepEqual(missing, [], "AGENTS.md must name each setting the machine carries, and these are absent: " + missing.join(", "));
	assert.ok(/PIBOT_OPENSPEC_BIN/.test(note) && /PIBOT_SELF_RESTART_WINDOW_MS/.test(note), "the note has to name the old names too, or a running machine cannot tell what to rename: " + note.slice(0, 200));
	assert.ok(/\.cache[\s\S]{0,80}pibot[\s\S]{0,120}pi-workbench/.test(note), "the note names the state file's old path and its new one");
});
