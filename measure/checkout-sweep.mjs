// measure/checkout-sweep.mjs - which tracked files nothing in the repository names (row 1.1 of
// the-checkout-is-swept-of-what-no-run-uses). It reads; it never writes.
//
// Run: bun measure/checkout-sweep.mjs [--root=<dir>] [--above=<dir>]  (no arguments: this checkout and the
// directory above the stores)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const EOL = String.fromCharCode(10);

// The name search and its limits, said beside every answer it produces.
export const LIMITS = [
	"the search looks for a file's own name in the text of other tracked files: a file reached through a computed or built name is missed",
	"a mention inside a comment or a document counts as a use, so a candidate is a question for a reader and not a verdict",
	"files under openspec/ are records a tool of the repository reads by path, so they are counted and never offered as candidates",
];

const TOOLING_NAMES = ["package.json", "package-lock.json", "bun.lock", "tsconfig.json", "go.mod", "go.sum", ".gitignore", "AGENTS.md"];

// A directory above the stores is read bounded: MAX_ABOVE_ENTRIES entries are looked at, a file bigger than
// MAX_ABOVE_BYTES is named by its size without being read, and only MAX_ABOVE_READ bytes of a smaller file are read
// for the shape the answer prints. An unnamed parent is never walked.
const MAX_ABOVE_ENTRIES = 40;
const MAX_ABOVE_BYTES = 200000;
const MAX_ABOVE_READ = 4096;

function knownByItsReader(path) {
	const base = basename(path);
	if (base.includes(".test.") || base.includes(".spec.")) return "test file: the test runner discovers it";
	if (path.includes("/fixtures/") || base.includes(".fixture.")) return "fixture: its test finds it by path";
	if (path.startsWith("openspec/")) return "OpenSpec record: a tool of this repository reads it";
	if (TOOLING_NAMES.includes(base)) return "the tooling reads it by name";
	if (base === "SKILL.md") return "skill body: the skill loader reads it by name";
	if (path.startsWith("units/gates/tasks/") || path.startsWith("units/gates/fixtures/")) return "gate fixture: the gate script finds it";
	return "";
}

function kindOf(path) {
	const base = basename(path);
	if (base.startsWith("probe-")) return "probe written for one row of one change";
	if (path.startsWith("measure/")) return "one-off measure";
	if (path.startsWith("units/gates/")) return "gate note";
	if (path.startsWith("skills/")) return "side file of a skill";
	if (path.startsWith("units/")) return "helper inside a unit";
	return "a file of a kind the sweep does not know";
}

function trackedFiles(dir) {
	try {
		return execFileSync("git", ["-C", dir, "ls-files"], { encoding: "utf8" }).split(EOL).filter(Boolean);
	} catch {
		return null;
	}
}

function digestAll(dir) {
	const list = trackedFiles(dir) || [];
	// A file git tracks that is not in the working tree (a deletion not committed yet) has no bytes to hash. The
	// fingerprint records that fact instead of throwing: it only has to be stable across one sweep, which reads nothing.
	return list.map((f) => {
		let body;
		try { body = readFileSync(join(dir, f)); } catch { body = "<absent from the working tree>"; }
		return f + "=" + createHash("sha256").update(body).digest("hex");
	}).join(";");
}

// The stores stand side by side under one directory, and only such a directory is swept without being named.
function storeParentOf(checkout) {
	const parent = dirname(checkout);
	let names = [];
	try { names = readdirSync(parent).slice(0, MAX_ABOVE_ENTRIES); } catch { return false; }
	let repos = 0;
	for (const name of names) {
		if (name === ".git" || name.startsWith(".")) continue;
		try { if (!statSync(join(parent, name)).isDirectory()) continue; } catch { continue; }
		if (existsSync(join(parent, name, ".git"))) repos += 1;
	}
	return repos > 1;
}

export function sweepCheckout(dir) {
	const files = trackedFiles(dir);
	if (files === null) return { dir: dir, ok: false, reason: "not a git checkout: " + dir, tracked: 0, skippedKnown: 0, candidates: [] };
	const blob = new Map();
	for (const f of files) {
		try { blob.set(f, readFileSync(join(dir, f), "utf8")); } catch { blob.set(f, ""); }
	}
	const candidates = [];
	let skipped = 0;
	for (const f of files) {
		if (knownByItsReader(f) !== "") { skipped += 1; continue; }
		const base = basename(f);
		let namedBy = 0;
		let namedByRecord = 0;
		for (const entry of blob) {
			if (entry[0] === f) continue;
			if (!entry[1].includes(base)) continue;
			namedBy += 1;
			if (entry[0].startsWith("openspec/changes/archive/")) namedByRecord += 1;
		}
		if (namedBy > 0 && namedBy > namedByRecord) continue;
		const present = existsSync(join(dir, f));
		const reason = !present
			? "tracked in git but absent from the working tree - a deletion not committed yet"
			: namedBy === 0
				? "no other tracked file names it"
				: "named only by " + namedByRecord + " archived change record(s): the row that used it is closed";
		candidates.push({ path: f, bytes: (blob.get(f) || "").length, kind: kindOf(f), reason: reason });
	}
	return { dir: dir, ok: true, reason: "", tracked: files.length, skippedKnown: skipped, candidates: candidates };
}

export function sweepAbove(above, checkoutResults) {
	if (!above || !existsSync(above)) return { dir: above, ok: false, reason: "no such directory: " + String(above), candidates: [] };
	let names = [];
	try { names = readdirSync(above); } catch { return { dir: above, ok: false, reason: "unreadable: " + above, candidates: [] }; }
	const texts = [];
	for (const result of checkoutResults) {
		for (const f of trackedFiles(result.dir) || []) {
			try { texts.push(readFileSync(join(result.dir, f), "utf8")); } catch { texts.push(""); }
		}
	}
	const candidates = [];
	for (const name of names.slice(0, MAX_ABOVE_ENTRIES)) {
		if (name === ".git" || name.startsWith(".")) continue;
		if (TOOLING_NAMES.includes(name)) continue;
		const p = join(above, name);
		const st = statSync(p);
		if (st.isDirectory()) continue;
		if (texts.some((t) => t.includes(name))) continue;
		if (st.size > MAX_ABOVE_BYTES) {
			candidates.push({ path: p, bytes: st.size, kind: "stray file above the stores", reason: "no tracked file of any store read names it; " + st.size + " bytes, beyond what the sweep reads" });
			continue;
		}
		let body = "";
		try { body = String(readFileSync(p, "utf8")).slice(0, MAX_ABOVE_READ); } catch { body = ""; }
		const shape = body.split(EOL).join(" ").split("  ").filter(Boolean).join(" ").slice(0, 60);
		candidates.push({ path: p, bytes: body.length, kind: "stray file above the stores", reason: "no tracked file of any store read names it; its contents read as: " + (shape || "empty") });
	}
	return { dir: above, ok: true, reason: "", candidates: candidates };
}

export function runSweep(options) {
	const opts = options || {};
	const roots = (opts.roots && opts.roots.length ? opts.roots : [resolve(HERE, "..")]).map((p) => resolve(p));
	const above = opts.above !== undefined ? resolve(opts.above) : (storeParentOf(roots[0]) ? dirname(roots[0]) : "");
	const before = roots.map((dir) => digestAll(dir));
	const checkouts = roots.map((dir) => sweepCheckout(dir));
	const aboveAnswer = sweepAbove(above, checkouts.filter((c) => c.ok));
	const after = roots.map((dir) => digestAll(dir));
	const touched = before.filter((digest, i) => digest !== after[i]).length;
	const candidates = [];
	for (const c of checkouts) { for (const item of c.candidates) candidates.push({ path: item.path, bytes: item.bytes, kind: item.kind, reason: item.reason, store: c.dir }); }
	for (const item of aboveAnswer.candidates) candidates.push({ path: item.path, bytes: item.bytes, kind: item.kind, reason: item.reason, store: above });
	return { rootsRead: aboveAnswer.ok ? roots.concat([above]) : roots, tracked: checkouts.reduce((sum, c) => sum + c.tracked, 0), candidates: candidates, limits: LIMITS, untouched: touched === 0 };
}

export function sweepCli(options) {
	const opts = options || {};
	const argv = opts.argv || process.argv.slice(2);
	const roots = [];
	let above;
	for (const arg of argv) {
		if (arg.startsWith("--root=")) roots.push(resolve(arg.slice(7)));
		else if (arg.startsWith("--above=")) above = resolve(arg.slice(8));
	}
	const cwd = resolve(opts.cwd || join(HERE, ".."));
	const answer = runSweep({ roots: roots.length ? roots : [cwd], above: above === undefined ? dirname(cwd) : above });
	const lines = [];
	lines.push("CHECKOUT SWEEP - tracked files that no other tracked file names it");
	lines.push("directories read: " + answer.rootsRead.join(", "));
	lines.push("tracked files read: " + answer.tracked + "; candidates: " + answer.candidates.length);
	for (const c of answer.candidates) lines.push("  candidate | " + c.path + " | " + c.bytes + " bytes | " + c.kind + " | " + c.reason);
	lines.push("what the name search cannot see:");
	for (const limit of answer.limits) lines.push("  - " + limit);
	lines.push(answer.untouched ? "nothing was written: every tracked file has the same bytes it had before the sweep" : "THE SWEEP CHANGED A TRACKED FILE - that is a defect in the sweep");
	return lines.join(EOL);
}

export default sweepCli;

if (process.argv[1] && String(process.argv[1]).endsWith("checkout-sweep.mjs")) console.log(sweepCli({ argv: process.argv.slice(2) }));
