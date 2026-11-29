// Row 1.3 of the-roots-above-a-session-are-named-within-a-bound.
//
// A test run leaves its scratch OpenSpec roots under the machine's temporary directory: measured 2026-11-28
// there were 67423 /tmp/openspec-tool-* directories and 39156 of the children of /tmp held an openspec/, which
// is what a session standing in /tmp was briefed with. The sweep takes the prefixes back out of the repository's
// own test sources - the names appear in the mkdtempSync(join(tmpdir(), "<prefix>…")) calls - and removes only
// directories directly under the temporary directory whose names start with one of them.
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SOURCE_SUFFIXES = [".mjs", ".ts"];
const PREFIX_PATTERN = /mkdtempSync\(join\(tmpdir\(\),\s*"([^"]+)"/g;

// The prefixes this repository's own scripts ask the temporary directory for.
export function tempRootPrefixes(root) {
	const found = new Set();
	const walk = (dir) => {
		let names = [];
		try { names = readdirSync(dir); } catch { return; }
		for (const name of names) {
			if (name === "node_modules" || name === ".git" || name.startsWith(".")) continue;
			const full = join(dir, name);
			let isDir = false;
			try { isDir = statSync(full).isDirectory(); } catch { continue; }
			if (isDir) { walk(full); continue; }
			if (!SOURCE_SUFFIXES.some((s) => name.endsWith(s))) continue;
			let text = "";
			try { text = readFileSync(full, "utf8"); } catch { continue; }
			for (const match of text.matchAll(PREFIX_PATTERN)) found.add(match[1]);
		}
	};
	walk(root);
	return Array.from(found).sort();
}

export function sweepTempRoots(options) {
	const opts = options || {};
	const where = String(opts.tmpDir || tmpdir());
	const prefixes = Array.isArray(opts.prefixes) ? opts.prefixes.slice().sort() : tempRootPrefixes(String(opts.root || "."));
	const dryRun = opts.dryRun === true;
	const names = (() => { try { return readdirSync(where); } catch { return []; } })();

	let removed = 0;
	const byPrefix = {};
	// Row 5.7 of the-rules-and-tools-are-measured-then-cut. Measured 2026-11-28: the suite ran its sweep while a gate
	// chain was mid-flight and removed the scratch root the gate process was standing in; the gate died with ENOENT
	// inside its own directory walk and its figures were never written. A scratch directory that was touched within
	// this bound may belong to a run that is still working in it, so it is left alone. Thirty minutes is longer than
	// any single measured run of the gate or of the suite.
	const keepYoungerThanMs = typeof opts.keepYoungerThanMs === "number" ? opts.keepYoungerThanMs : 30 * 60 * 1000;
	for (const name of names) {
		const hit = prefixes.find((prefix) => name.startsWith(prefix));
		if (!hit) continue;
		const full = join(where, name);
		let st = null;
		try { st = statSync(full); } catch { continue; }
		if (!st.isDirectory() || st.isSymbolicLink()) continue;
		if (Date.now() - st.mtimeMs < keepYoungerThanMs) continue;
		if (dryRun) { removed += 1; byPrefix[hit] = (byPrefix[hit] || 0) + 1; continue; }
		try { rmSync(full, { recursive: true, force: true }); } catch { continue; }
		removed += 1;
		byPrefix[hit] = (byPrefix[hit] || 0) + 1;
	}
	return { dir: where, prefixes: prefixes.length, removed: removed, byPrefix: byPrefix };
}

const DIRECT = process.argv[1] && process.argv[1].endsWith("temp-roots-sweep.mjs");
if (DIRECT) {
	const dry = process.argv.indexOf("--dry-run") >= 0;
	const result = sweepTempRoots({ root: process.cwd(), dryRun: dry });
	console.log("temp-roots-sweep: " + (dry ? "would remove " : "removed ") + result.removed + " directory set(s) under " + result.dir + " found from " + result.prefixes + " prefixes named by this repository's sources");
	const lines = Object.entries(result.byPrefix).sort((a, b) => b[1] - a[1]).slice(0, 10);
	for (const [prefix, count] of lines) console.log("  " + prefix + " " + count);
}
