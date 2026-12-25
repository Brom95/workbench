// units/workbench/index.ts - pi registration and composition for the workbench's remaining tools.
// The kernel owns the standing rules; this module keeps tool registration, rules and skill composition,
// surface audit, background work and the host hooks. OpenSpec work belongs to its native CLI and skills.

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, realpathSync, rmSync, statSync, watch, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, delimiter, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Tool discovery for the finding answer: BM25 search, name resolution, signature rendering and a catalog-group
// view, based on pi's discovery logic (@earendil-works/pi-codemode, packages/codemode/src/, v1.9.0, MIT).
import { searchTools, renderSignature, findTools, groupView, type DiscoveryEntry } from "./discovery.js";
import * as coreHelpers from "./core-helpers.js";
import { buildBackgroundTools, createBackgroundQueue, createCommandRunner, createProcPressureReader, createScriptRunner } from "./background-work.js";
import { standingPromptReplacement } from "./standing-prompt.js";
import { journalAppend } from "./journal.js";
import { MACHINE_RULES_SECTION, standingCallSpansOf, carriesRulesMark, DEFAULT_SHELL_BOUND_SECONDS, shellBoundNotice, shellCallBound, isShellStep, skillsListedFor, ruleNamedSkillsOf, ruleSkillsDanglingOf, SKILL_RULE_DANGLING_MARK, skillRoutesOf, skillDirectoriesOf, routeSkillNamesOf, routeSituationOf, SKILL_RULE_SECTION_MARK, ruleSkillOpenCountingOf, loadedSkillWatchesOf, changedRuleNumbers, forgetRulesReadingOf, liveRulesPathOf, machineRulesPathOf, machineRulesSection, markedMachineRulesBlock, markedRulesBlock, markedWatchedRulesBlocks, markedBlocksOf, blockFileOf, localAgentsPathsOf, globalAgentsPathOf, movedRuleLines, movedRulesOf, movedTextProbe, payloadWithRules, rulesLimitsViolationFor, rulesReading, rulesReadingsOf, rulesShapeOf, carriesNonLatinScript, systemTextOfPayload, standingMachineRules, watchedRulesTextsOf, defaultRulesSource } from "./kernel.js";
export { MACHINE_RULES_SECTION, liveRulesPathOf, machineRulesPathOf, machineRulesSection, markedMachineRulesBlock, markedRulesBlock, rulesReading, rulesReadingsOf, standingMachineRules, defaultRulesSource };

/**
 * The machine reads the watched reader AGENTS.md files and its machine text at
 * ~/.pi/agent/MACHINE_RULES.md (row 1.2 of rules-carry-routes-and-machine-rules-stand-alone, the reader's word of
 * 2026-12-01). A third file at the top level of the agent home whose name presents itself as a rules text is named
 * rather than ignored - the guard was written on 2026-11-29 after a run wrote a rule into
 * ~/.pi/agent/machine-rules.md, a snapshot no code read, and reported that the machine's rules carried it. A copy
 * moved into a subdirectory has been retired and stops counting, and a markdown file nobody names as rules is none
 * of its business.
 */
export function rulesTextsOf(deps: Deps): { reader: string; machine: string; others: string[] } {
	const reader = liveRulesPathOf(deps);
	const machine = machineRulesPathOf(deps);
	const home = dirname(reader);
	const held = [reader, machine].map((p) => basename(p).toLowerCase());
	let names: string[] = [];
	try { names = deps.listDir(home); } catch { return { reader: reader, machine: machine, others: [] }; }
	const others = names
		.filter((n) => !n.startsWith("."))
		.filter((n) => !held.includes(n.toLowerCase()))
		.filter((n) => n.toLowerCase().endsWith("rules.md"))
		.map((n) => join(home, n))
		.filter((p) => !deps.existsDir(p))
		.sort();
	return { reader: reader, machine: machine, others: others };
}
// One source, installed as a byte-identical copy into each extension unit (decision 2 of
// bridge-tools-and-session-handoff): the child process that answers a machine question, the key of the marker an
// accepted host restart leaves behind, the mode word the exposure rule answers for, and the reading of which copy
// of this surface the answering process loaded.
import { DEFAULT_SELF_RESTART_WINDOW_MS, SCRIPT_ONLY_MODE, agentSurfaceInfo, envInt, modeFromHarness, restartMarkerFileOf, runProcess, runProgram, textResult } from "./unit-support-core.js";


export type RunResult = {
	code: number | null;
	stdout: string;
	stderr: string;
	killed: boolean;
	failedToStart: string | null;
};

// The repository that holds this extension's source, and the data home the installed extension keeps its own
// material in (its live rules text among it). Keeping the two named apart is what stops a run's own artifacts from
// landing in the checkout (row 1.4 of the-standing-rules-come-from-a-file-the-extension-re-reads).
// The unit stands at <repository>/units/workbench, so the repository is two levels above this file.
const WORKBENCH_SOURCE_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export type Deps = {
		/** Start a program of the machine by name: the head of argv is the program and the rest are its arguments.
	 * The journal readings go through this. A journal window belongs to `journalctl` and a unit's stamps to
	 * `systemctl`, and handing either to an unrelated command's argument line is the bug that made every reading on this
	 * machine answer "unknown command" (row 1.1 of the-journal-tool-runs-journalctl-and-systemctl, measured
	 * 2026-11-16, while its tests stayed green because the fake runner never looked at the program it was handed). */
	runProgram: (argv: string[], timeoutMs: number, signal?: AbortSignal, cwd?: string) => Promise<RunResult>;
	/** The directory the calling process works in, when it has one. */
	cwd: () => string;
	/** The data home the installed extension keeps what it produces for itself in - its live rules text among it. */
	dataHome: () => string;
	/** The home the machine keeps its settings, packages and skills in - where the live rules text stands (row 1.1 of the-rules-file-is-one-file-in-the-agent-home). */
	agentHome: () => string;
	/** Optional home seam for an isolated test machine; production uses os.homedir(). */
	homeDir?: () => string;

	/** The repository that holds this extension's source. */
	sourceRoot: () => string;
	readFile: (p: string) => string;
	writeFile: (p: string, text: string) => void;
	/** Whether a file changed since it was last looked at: its size and modification time, or null when it is not there. */
	stat: (p: string) => { size: number; mtimeMs: number } | null;
	/** Watch one file for as long as the handle is open, naming the file that moved. The watch is opened again when
	 * the file is replaced rather than written, because a watch stands on the file that was there. The returned
	 * handle closes it. */
	watchFile: (path: string, onChange: (file: string) => void) => { close: () => void };
	existsDir: (p: string) => boolean;
	listDir: (p: string) => string[];
	mkdir: (p: string) => void;
		/** Where the accepted ask of a host restart is remembered, outside this process (D4 of the change).
	 * One derivation of this path, shared with the bridge unit and with the Go side's key. */
	restartMarkerFile: () => string;
	/** How long one accepted host restart keeps a second ask out of the way. */
	selfRestartWindowMs: number;
	/** Where the shell pointer writes its one line per event: a block, and a pass after the block. */
	log: (line: string) => void;
	/** The session this process belongs to, as pi names it. The work record names it as the holder of a change,
	 * so another chat can be told who took the change. Empty when the harness has no session to name. */
	sessionId: () => string;
	/** The installers' own records of what they installed and from where, one entry per machine-wide surface
	 * (row 3.1 of agent-tool-surface-rework). Each file holds `installedPath<TAB>sha256<TAB>sourcePath` lines: the
	 * shape tools/agent-extensions/install.sh and tools/agent-skills/install.sh already keep, and which
	 * tools/agent-environment/agent-env.sh now keeps for the rules file too. A test points this at a fixture.
	 * The tool below only reads these; it never guesses a path of its own. */
	surfaceRecords: () => { surface: string; path: string }[];
	/** Installed files of one surface, compared with the sources their installer recorded (row 1.2 of
	 * skills-carry-their-end-and-a-measured-edit-gate): the counts that tell a session whether what it runs is what
	 * the repository holds. A test hands in its own fixture machine instead of this machine's records. */
	installedSurfaceDrift: (surface: string) => SurfaceDrift;
	/** The machine reading of the surface (rows 1.1-1.3 of the-agent-surface-tool-reads-the-machine): the seams
	 * below answer it. harnessBinary is the harness command on PATH, or the empty string when it is not there.
	 * readPackageDeclarations reads the settings file where the harness keeps the packages it declares.
	 * runInstallerCheck runs this repository's own check and takes the line it answered. startSurfaceReading
	 * starts a session of the harness in a scratch directory the tool made, under a timeout the tool owns.
	 * A seam that could not read names what it could not read; none of them answers nothing. */
	harnessBinary: () => string;
	readPackageDeclarations: () => { source: string; entries: string[] | null; problem: string | null };
	runInstallerCheck: (timeoutMs: number) => Promise<{ command: string; line: string | null; problem: string | null }> | { command: string; line: string | null; problem: string | null };
	startSurfaceReading: (opts: { scratchDir: string; timeoutMs: number }) => Promise<{ command: string; counts: string | null; startedIn: string; problem: string | null }> | { command: string; counts: string | null; startedIn: string; problem: string | null };
	/** Where the machine reading starts its session and how long it waits. The tool owns both; no caller
	 * argument moves either (row 1.2 of the-agent-surface-tool-reads-the-machine). */
	surfaceReadingTimeoutMs: number;
	installerCheckTimeoutMs: number;
	/** Seconds a shell step without its own stop time is given (rows 1.1-1.3 of
	 * no-foreground-shell-step-runs-unbounded). One setting, no second knob. */
	shellBoundSeconds: number;
	/** What the harness this process runs under says about its own tools (row 3.2 of agent-tool-surface-rework):
	 * pi.getAllTools() and pi.getActiveTools(), narrowed to the three fields the counts need. The default answers
	 * null, and a harness that says nothing is answered with a refusal rather than a number; activate() replaces this
	 * with the live reading once the tools are registered. */
	sessionToolInventory: () => { registered: { name: string; exposure: string; source: string; args: string[]; actionValues: string[] | null; description: string; parameters?: Record<string, unknown> }[] | null; declared: string[] | null } | null;
	/** Where the harness that runs this session is installed, read from the machine (row 2.1 of
	 * measurements-outlive-the-run-that-made-them). The need was measured, not supposed: one run wrote the same
	 * remembered path twice in two `cd` attempts and both were wrong. The default reads the installer's own files
	 * and answers null when the machine says nothing; the answer then says it located nothing, and no remembered
	 * path is printed. */
	/** What the harness reports for its own tool mode: pi's `codemode.mode`, "on" or "only". Empty when the
	 * host answers nothing (rows 3.1 to 3.3 of the-rules-name-the-way-to-a-tool-not-the-tools). activate()
	 * replaces the default with the live reading of the process. */
	sessionMode: () => string;
	/** Replace the set of tools the harness declares to the model, through pi.setActiveTools. False when the
	 * host offers no such call, which is what an old pi and a test host both answer. */
	setDeclaredTools: (names: string[]) => boolean;
	/** Row 4.1 of a-run-reaches-a-tool-by-its-own-words: the instrument of the probe that compares two routes to a
	 * tool the session is not shown - with the model-side finding call declared, and with it withdrawn as every
	 * ordinary run has it. Only the probe sets it (WORKBENCH_KEEP_FINDING_CALL=1); a run that does not ask keeps
	 * the loadout the mode rule states, and the journal line says which way this process went. */
	keepModelSideFindingCall: boolean;
	harnessInstall: () => { version: string; versionFile: string; binPath: string; packageDir: string } | null;
};

const HARNESS_PROMPT_TAG = "[workbench]";

// Row 1.5 of the-workbench-unit-stands-in-its-own-package: the settings this unit reads, and the record it caches,
// carry this unit's own names. Before 2026-11-26 they carried the bridge's prefix and stood under the bridge's cache
// directory, and a machine that still sets one of those old names loses its value without a word - the unit reads
// the new name and never sees the old one. So the running process names what it does not read, and moves the record
// the old path wrote. This is the one place the old prefix may be written, and the names guard
// (units/workbench/names-are-own.test.mjs) states that exception with its reason.
const SETTING_SUFFIXES = [
	"SURFACE_READING_TIMEOUT_MS",
	"INSTALLER_CHECK_TIMEOUT_MS",
	"SELF_RESTART_WINDOW_MS",
];
const OWN_SETTING_PREFIX = "WORKBENCH_";
const BRIDGE_SETTING_PREFIX = "PIBOT_";

export function legacySettingWarnings(env: Record<string, string | undefined>): string[] {
	const out: string[] = [];
	for (const suffix of SETTING_SUFFIXES) {
		const mine = OWN_SETTING_PREFIX + suffix;
		const carried = BRIDGE_SETTING_PREFIX + suffix;
		if (env[carried] === undefined) continue;
		if (env[mine] !== undefined) continue;
		out.push("workbench-settings: " + carried + " is set, this unit reads " + mine + "; move the value to " + mine);
	}
	return out;
}

export function defaultDeps(): Deps {
	const agentHomeOf = () => process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
	return {
		// The journal stands in a file the operator reads. The process streams belong to the client that
		// draws with them: pi in fullscreen rebinds stdout to raw stderr, so a journaled line written
		// here would land among the bytes the console client is drawing.
		log: (line: string) => { journalAppend(depsRef(), line); },
		runProgram: runProgram,
		cwd: () => process.cwd(),
		dataHome: () => process.env.XDG_DATA_HOME || join(homedir(), ".local", "share"),
		agentHome: agentHomeOf,

		sourceRoot: () => WORKBENCH_SOURCE_ROOT,
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, text) => writeFileSync(p, text),
		stat: (p) => {
			try {
				const s = statSync(p);
				return { size: s.size, mtimeMs: s.mtimeMs };
			} catch {
				return null;
			}
		},
		// A watch stands on one named file, and it is put back when that file is replaced rather than written: an
		// editor that saves a rules file moves a new file into its name, a watch stands on the old inode, and the
		// event arrives as a rename (pi's own footer provider carries the same comment, dist/core/footer-data-provider.js:288).
		// The re-open stands for that case only, for a bounded number of tries: a name that was never there is not
		// watched, and a rules text that appears is read by the next composition because a reading that found no
		// file is never held.
		watchFile: (path, onChange) => {
			const name = path.slice(path.lastIndexOf("/") + 1);
			let watcher: { close: () => void } | null = null;
			let timer: ReturnType<typeof setTimeout> | null = null;
			let tries = 0;
			let armed = true;
			const open = () => {
				timer = null;
				if (!armed) return;
				try {
					const handle = watch(path, (type, file) => {
						onChange(file ? String(file) : name);
						if (type !== "rename") return;
						try { handle.close(); } catch { /* the inode this watch stood on is gone */ }
						if (watcher === handle) watcher = null;
						if (tries >= 10) return;
						tries += 1;
						timer = setTimeout(open, 200);
					});
					handle.on("error", () => { /* the name moved away; the next session start opens the watch again */ });
					// A watch must not be the reason a process stays alive after its session is gone.
					const releasable = handle as { unref?: () => void };
					if (releasable.unref) releasable.unref();
					watcher = handle;
					tries = 0;
				} catch {
					// Between the rename that carries a file away and the rename that puts the new one in its place.
					if (tries >= 10) return;
					tries += 1;
					timer = setTimeout(open, 200);
				}
			};
			open();
			return {
				close: () => {
					armed = false;
					if (timer !== null) clearTimeout(timer);
					if (watcher !== null) { try { watcher.close(); } catch { /* already gone */ } }
				},
			};
		},
		existsDir: (p) => {
			try {
				return statSync(p).isDirectory();
			} catch {
				return false;
			}
		},
		listDir: (p) => {
			try {
				return readdirSync(p);
			} catch {
				return [];
			}
		},
		// A change directory is not created as a side effect of a rules or surface read: this dependency only
		// makes the parent directories that the remaining tools explicitly request.
		mkdir: (p) => { mkdirSync(p, { recursive: true }); },
		sessionId: () => process.env.PI_SESSION_ID || "",
		// The records the installers of this machine leave beside what they wrote; see
		// agentSurfaceRecordSources below, which is where the addresses live.
		surfaceRecords: () => agentSurfaceRecordSources(process.env),
		installedSurfaceDrift: (surface) => installedSurfaceDriftOf(depsRef(), surface),
		harnessBinary: () => which("pi"),
		readPackageDeclarations: () => readPackageDeclarationsFrom(agentDirOf(process.env)),
		runInstallerCheck: (timeoutMs) => runInstallerCheckOf(depsRef(), timeoutMs),
		startSurfaceReading: (opts) => startSurfaceReadingOf(depsRef(), opts),
		surfaceReadingTimeoutMs: envInt("WORKBENCH_SURFACE_READING_TIMEOUT_MS", DEFAULT_SURFACE_READING_TIMEOUT_MS),
		installerCheckTimeoutMs: envInt("WORKBENCH_INSTALLER_CHECK_TIMEOUT_MS", DEFAULT_INSTALLER_CHECK_TIMEOUT_MS),
		shellBoundSeconds: envInt("WORKBENCH_SHELL_BOUND_SECONDS", DEFAULT_SHELL_BOUND_SECONDS),
		sessionToolInventory: () => null,
		sessionMode: () => "",
		setDeclaredTools: () => false,
		keepModelSideFindingCall: /^(1|true|yes)$/i.test(String(process.env.WORKBENCH_KEEP_FINDING_CALL || "")),
		harnessInstall: () => readManagedPiInstall(),
		// Keyed by the working directory, not by pi's session file: a raised session may be resumed under a
		// new file name, and a guard that disarms itself at the moment it is needed guards nothing. Two chats
		// working in one directory share one window, and the refusal says so.
		restartMarkerFile: () => restartMarkerFileOf(process.env, process.cwd()),
		selfRestartWindowMs: envInt("WORKBENCH_SELF_RESTART_WINDOW_MS", DEFAULT_SELF_RESTART_WINDOW_MS),
	};
}

// Row 1.3 of the-workbench-unit-stands-in-its-own-package: one record file name for every installer, and the
// package directories that hold one come from what the harness declares - not from one repository's package name.
//   <agent dir>/packages/<package>     the directory of a package the machine declares, which is where its
//                                      extension units were installed
//   <agent dir>/extensions/            the layout an installer used to write, kept readable because a machine
//                                      being upgraded holds one of the two
//   <agent dir>/skills/, <agent dir>/  the skills and the machine rules file
// PI_CODING_AGENT_DIR is what the machine's own environment layer passes as `--agent-dir`, so the rules-file
// record is read from where it was written.
export const INSTALL_RECORD = ".installed-record";

export function agentSurfaceRecordSources(env: Record<string, string | undefined>): { surface: string; path: string }[] {
	const agentDir = env.PI_CONFIG_DIR || env.PI_CODING_AGENT_DIR || join(env.HOME || "", ".pi/agent");
	const sources = [
		{ surface: "extension files, layout before the package", path: join(agentDir, "extensions", INSTALL_RECORD) },
		{ surface: "skills", path: join(agentDir, "skills", INSTALL_RECORD) },
		{ surface: "rules file", path: join(agentDir, INSTALL_RECORD) },
	];
	for (const packageDir of declaredLocalPackageDirsOf(agentDir)) {
		sources.push({ surface: "extension files", path: join(packageDir, INSTALL_RECORD) });
	}
	return sources;
}

// The package directories this machine declares, read from the harness's own package list. An `npm:` entry is
// somebody else's install and holds no install record of ours.
function declaredLocalPackageDirsOf(agentDir: string): string[] {
	let entries: unknown[] = [];
	try {
		const settings = JSON.parse(readFileSync(join(agentDir, "settings.json"), "utf8"));
		entries = Array.isArray(settings.packages) ? settings.packages : [];
	} catch {
		return [];
	}
	const dirs: string[] = [];
	for (const raw of entries) {
		const text = String(raw || "").trim();
		if (!text || text.startsWith("npm:")) continue;
		const dir = isAbsolute(text) ? text : resolve(agentDir, text);
		if (!dirs.includes(dir)) dirs.push(dir);
	}
	return dirs;
}

// The agent directory the machine's installers write into, asked of the environment: PI_CODING_AGENT_DIR is
// what the machine's own environment layer passes as --agent-dir.
function agentDirOf(env: Record<string, string | undefined>): string {
	return env.PI_CONFIG_DIR || env.PI_CODING_AGENT_DIR || join(env.HOME || "", ".pi/agent");
}

// How long the machine reading may take. A reading allowed to wait forever is a tool no session can call.
const DEFAULT_SURFACE_READING_TIMEOUT_MS = 30000;
const DEFAULT_INSTALLER_CHECK_TIMEOUT_MS = 30000;

// The settings file where the harness keeps the packages the machine declares. The answer names the file it
// read, because a list of packages with no source is a claim about a machine nobody looked at.
function readPackageDeclarationsFrom(agentDir: string): { source: string; entries: string[] | null; problem: string | null } {
	const settings = join(agentDir, "settings.json");
	if (!existsSync(settings)) return { source: settings, entries: null, problem: "no settings file to read at " + settings };
	let parsed: unknown;
	try { parsed = JSON.parse(readFileSync(settings, "utf8")); } catch (err) { return { source: settings, entries: null, problem: "unreadable settings file: " + String(err) }; }
	const declared = parsed && typeof parsed === "object" ? (parsed as { packages?: unknown }).packages : undefined;
	if (!Array.isArray(declared)) return { source: settings, entries: null, problem: "the settings file declares no packages list" };
	return { source: settings, entries: declared.map((p) => String(p)), problem: null };
}

// This repository's own check of its installed surface, run from the checkout the install records name.
function installerScriptOf(deps: Deps): string {
	for (const record of deps.surfaceRecords()) {
		let text = "";
		try { text = deps.readFile(record.path); } catch { continue; }
		for (const line of String(text).split("\n")) {
			const source = line.split("\t")[2];
			if (!source) continue;
			let dir = dirname(source);
			for (let hop = 0; hop < 8; hop++) {
				const candidate = join(dir, "tools", "agent-extensions", "install.sh");
				if (existsSync(candidate)) return candidate;
				const parent = dirname(dir);
				if (parent === dir) break;
				dir = parent;
			}
		}
	}
	return "";
}

async function runInstallerCheckOf(deps: Deps, timeoutMs: number) {
	const script = installerScriptOf(deps);
	if (!script) return { command: "no installer script of this repository to run", line: null, problem: "no installer script named by the install records" };
	const command = "bash " + script + " --check";
	const run = await runProcess("bash", [script, "--check"], timeoutMs);
	if (run.failedToStart) return { command: command, line: null, problem: run.failedToStart };
	if (run.killed) return { command: command, line: null, problem: "killed at " + timeoutMs + " ms" };
	if (run.code !== 0) return { command: command, line: null, problem: "exited " + String(run.code) };
	const lines = String(run.stdout || "").split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
	const answer = lines.length > 0 ? lines[lines.length - 1] : "";
	if (!answer) return { command: command, line: null, problem: "printed no check line" };
	return { command: command, line: answer, problem: null };
}

// One prompt, one scratch directory, no project in sight. Measured 2026-11-25: a probe harness started inside
// this repository was handed this repository's tools and its work loop, and its own loop asked for a further
// turn on the open change. The counts line the surface notice prints is the reading taken here.
const SURFACE_READING_PROMPT = "reply with exactly the word ok";

function harnessBinaryOf(deps: Deps): string {
	const found = deps.harnessBinary();
	return found && existsSync(found) ? found : "";
}

async function startSurfaceReadingOf(deps: Deps, opts: { scratchDir: string; timeoutMs: number }) {
	const binary = harnessBinaryOf(deps);
	if (!binary) return { command: "no harness binary on PATH to ask", counts: null, startedIn: opts.scratchDir, problem: "no harness binary to ask" };
	const command = binary + " -p --no-session " + JSON.stringify(SURFACE_READING_PROMPT);
	const run = await runProcess(binary, ["-p", "--no-session", SURFACE_READING_PROMPT], opts.timeoutMs, undefined, opts.scratchDir);
	if (run.failedToStart) return { command: command, counts: null, startedIn: opts.scratchDir, problem: run.failedToStart };
	if (run.killed) return { command: command, counts: null, startedIn: opts.scratchDir, problem: "printed nothing inside " + opts.timeoutMs + " ms" };
	const found = String(run.stdout || "") .concat(String(run.stderr || "")).match(/counts (\d+)\/(\d+)\/(\d+)/);
	if (!found) return { command: command, counts: null, startedIn: opts.scratchDir, problem: "printed nothing inside the timeout" };
	const counts = found[1] + " registered, " + found[2] + " declared, " + found[3] + " hidden";
	return { command: command, counts: counts, startedIn: opts.scratchDir, problem: null };
}

// A binary on PATH, resolved once per call site: an empty answer means the file is not there and
// the CLI will fail with a named error the wrapper turns into words.
function which(binary: string): string {
	if (isAbsolute(binary)) return existsSync(binary) ? binary : "";
	const r = spawnSync("sh", ["-c", "command -v " + JSON.stringify(binary)], { encoding: "utf8" });
	return r.status === 0 ? (r.stdout || "").trim() : "";
}

// The defaults are built once, and read the environment and the filesystem lazily: a call site
// that asks where the binary lives does not rebuild the world.
let depsRefCache: Deps | null = null;
function depsRef(): Deps {
	if (!depsRefCache) depsRefCache = defaultDeps();
	return depsRefCache;
}

// A caller that wants the machine's own answers (a live pi process, a driver script) passes what
// it wants to override and nothing else.
export function makeDeps(overrides?: Partial<Deps>): Deps {
	const merged: Deps = { ...defaultDeps(), ...(overrides || {}) };
	// The journal writes into the home the caller names, so a caller that moves the agent home moves the
	// journal with it. A caller that names its own log keeps the log it named.
	if (!overrides || overrides.log === undefined) merged.log = (line: string) => { journalAppend(merged, line); };
	return merged;
}

export type MovedRule = { number: string; state: string; body: string };

export type MovedRuleText = { added: string[]; gone: string[]; truncated: boolean };

export type WorkState = { rulesTextLast: string; rulesMoved: string[] | null; rulesMovedEntries: MovedRule[] | null; rulesMovedText: MovedRuleText | null; rulesOutOfDate: boolean; readerMessages: number; steppedOverBound: boolean; };

export function makeWorkState(): WorkState {
	return { rulesTextLast: "", rulesMoved: null, rulesMovedEntries: null, rulesMovedText: null, rulesOutOfDate: false, readerMessages: 0, steppedOverBound: false, };
}

export function rulesWrittenDuringRun(deps: Deps, work: WorkState, after: string) {
	forgetRulesReadingOf(deps, liveRulesPathOf(deps));
	if (after === work.rulesTextLast) return;
	const moved = changedRuleNumbers(work.rulesTextLast, after);
	const entries = movedRulesOf(work.rulesTextLast, after);
	const movedText = movedRuleLines(work.rulesTextLast, after);
	work.rulesTextLast = after;
	if (work.rulesMoved === null) work.rulesMoved = moved;
	if (work.rulesMovedEntries === null) work.rulesMovedEntries = entries;
	if (work.rulesMovedText === null) work.rulesMovedText = movedText;
	work.rulesOutOfDate = true;
	deps.log("rules write: the global rules text at " + liveRulesPathOf(deps) + " gained a rule in this run" + (moved.length ? " (rules " + moved.join(", ") + ")" : " (a rule's wording)") + "; the request this run sends next is rewritten with it");
}

// Rows 2.1, 2.2, 2.3 and 3.1 of the-workbench-runs-background-work-and-reports-its-ends: the background queue
// lives in this process. It cannot live in a codemode script - a call started there is cancelled the moment that
// script answers (docs/codemode.md line 18, measured in row 1.1) - while this process outlives a run
// (docs/extensions.md line 2502: session.shutdown is not a process exit).
const BACKGROUND_LIMIT = 3;
// The floor this machine was read against: /proc/meminfo answered memory pressure 0.8881 with 7481962496 of
// 67011211264 bytes available on 2026-11-28, so a floor of 0.8 refuses every task on this machine at rest.
const BACKGROUND_PRESSURE_FLOOR = 0.95;
const BACKGROUND_OUTPUT_DIR = join(tmpdir(), "pi-workbench-background");

// Row 2.1 of the-background-tools-answer-the-run-that-asks. The tools a background script reaches are handed in
// the argument names a script writes them with and answer in the shapes the session's own tools answer with, so a
// queued body reads `output` and `exit_code` from the shell call and can tell a write landed. Measured before this
// shape existed (background task script-tool-shapes, 2026-11-28): the shell call answered {code, stdout, stderr},
// the write answered nothing, and a call written with an argument object answered undefined.
export function backgroundScriptTools(deps: Deps) {
	return {
		bash: async (args: Record<string, unknown>) => {
			const command = String((args && args.command) || "");
			const res = await deps.runProgram(["sh", "-c", command], (Number(args && args.timeout) || 30) * 1000);
			const record = res as Record<string, unknown>;
			return {
				output: String(record.stdout || "") + (record.stderr ? "[stderr] " + String(record.stderr) : ""),
				exit_code: Number(record.code),
			};
		},
		read: (args: Record<string, unknown>) => deps.readFile(String((args && args.path) || "")),
		write: (args: Record<string, unknown>) => {
			const path = String((args && args.path) || "");
			const content = String((args && args.content) || "");
			deps.writeFile(path, content);
			return "wrote " + content.length + " characters to " + path;
		},
	};
}

function wireBackgroundWork(pi: any, deps: Deps, mode: string) {
	let inFlight = false;
	let queueRef: { deliverFinished: () => string[]; end: (why: string) => unknown } | null = null;
	const pump = () => { if (queueRef) queueRef.deliverFinished(); };
	const commandRunner = (task: Record<string, unknown>, onEnd: (res: Record<string, unknown>) => void) =>
		createCommandRunner({ baseDir: BACKGROUND_OUTPUT_DIR, writeFile: (path: string, content: string) => deps.writeFile(path, content), timeoutMs: 600000 })(task, (res: Record<string, unknown>) => { onEnd(res); pump(); });
	const scriptRunner = (task: Record<string, unknown>, onEnd: (res: Record<string, unknown>) => void) =>
		createScriptRunner({
			timeoutMs: 120000,
			tools: backgroundScriptTools(deps),
		})(task, (res: Record<string, unknown>) => { onEnd(res); pump(); });
	const queue = createBackgroundQueue({
		limit: BACKGROUND_LIMIT,
		pressureFloor: BACKGROUND_PRESSURE_FLOOR,
		readPressure: createProcPressureReader((path: string) => deps.readFile(path)),
		runCommand: commandRunner,
		runScript: scriptRunner,
		isInFlight: () => inFlight,
		deliver: (task: Record<string, unknown>, mode: string) => {
			const body = String(task.output || "").slice(0, 4000);
			const content = "Background task " + task.id + " (" + task.kind + " " + JSON.stringify(task.name) + ") finished." + (body === "" ? "" : "\n" + body) + (task.outputPath ? "\nIts output stands in " + task.outputPath : "");
			const message = { customType: "workbench-background-task", content, display: false, details: { id: task.id, kind: task.kind, outputPath: task.outputPath } };
			try {
				// A run in the middle of its work is met at its turn boundary; an idle run is started by the message.
				if (mode === "in-flight") pi.sendMessage(message, { deliverAs: "steer" });
				else pi.sendMessage(message, { triggerTurn: true, deliverAs: "followUp" });
			} catch (err) {
				deps.log("background: the finished task " + task.id + " could not be delivered: " + String(err));
			}
		},
	});
	queueRef = queue;
	const tools = buildBackgroundTools(queue).all.map((tool: Record<string, unknown>) => (mode === SCRIPT_ONLY_MODE ? { ...tool, exposure: "deferred" } : tool));
	// SAFETY: a host used to read the tool surface alone answers no events; every subscription here is checked first.
	const subscribe = (name: string, handler: () => void) => {
		const host = pi as unknown as { on?: (n: string, h: unknown) => void };
		if (typeof host.on !== "function") return;
		host.on(name, async () => { handler(); });
	};
	subscribe("agent_start", () => { inFlight = true; });
	// agent_before_settle is the last actionable boundary (docs/extensions.md line 665): a finished task lands
	// there with deliverAs "steer", before the next model call, without cutting a tool call already going.
	subscribe("agent_before_settle", () => { queue.deliverFinished(); });
	// agent_settled is the final-idle signal (line 336): what is still undelivered starts a run of its own.
	subscribe("agent_settled", () => { inFlight = false; queue.deliverFinished(); });
	// Row 3.1: the session that ends ends what it started, once, and a later ask names it ended.
	subscribe("session_shutdown", () => { queue.end("the session ended"); });
	return { queue, tools };
}

/** Whether a program is reachable on this machine's PATH, checked without spawning: the door refuses a runtime
 * whose interpreter or shell is absent, naming it, before a cell is handed to a child that could not run it. */
function programOnPath(program: string): boolean {
	const dirs = (process.env.PATH ?? "").split(delimiter);
	const exts = process.platform === "win32" ? (process.env.PATHEXT ?? "").split(";").filter(Boolean) : [""];
	for (const dir of dirs) {
		if (!dir) continue;
		for (const ext of exts) {
			if (existsSync(join(dir, program + ext))) return true;
		}
	}
	return false;
}

export function buildTools(deps: Deps, work: WorkState = makeWorkState(), mode: string = SCRIPT_ONLY_MODE) {
	const agentFilesTool = {
		name: "agent_files",
		label: "Name the checkout the installed agent surface was built from",
		description:
			"The machine-wide agent surface - the extension files, the skills and the" +
			" rules file a session runs on - read out of the installers' own records: the" +
			" source checkout the copies came from, said to be present or absent, and for" +
			" each surface one counted line and one line per installed file, marked same," +
			" differs (edited after install), not installed (the record names it and the" +
			" disk does not hold it), source gone (the checkout no longer carries it)" +
			" or generated (a destination the installer writes itself, answered against the" +
			" digest its record carries for the bytes it left)." +
			" Nothing is written here and no path is guessed: a checkout this machine does" +
			" not hold is reported absent, because an invented path sends a session to edit" +
			" the wrong tree. The map comes from" +
			" the installers' own records - `tools/agent-extensions/install.sh` for the" +
			" extension files, the harness's declared packages for the resources of a package," +
			" `tools/agent-environment/agent-env.sh` for the rules file - so the answer is as" +
			" current as the last install run, and it names the record each line came from." +
			" A session elsewhere carries this answer into its row notes, so a fix reaches" +
			" the source and not the copy the next install replaces." +
			" \`action: counts\` answers a second question about this very process: how many" +
			" tools this extension registered and how many this session was actually shown," +
			" refusing when the harness names only one of the two - a resumed session" +
			" restores the tool loadout recorded in its own transcript, so a deferral can" +
			" exist and still be invisible to the session that reads the answer.",
		promptSnippet: "Where the machine's own installed agent files come from: the source checkout and the installed-to-source map, read from the installers' records.",
		promptGuidelines: [
			"A defect found in an installed copy is a defect in the source it came from: carry the checkout path and the map line into the notes of the row that found it.",
		],
		parameters: {
			type: "object",
			properties: {
				surface: { type: "string", description: "One surface by name - extension files, skills, rules file - to answer that map alone. Leave it out for all three." },
				action: { type: "string", enum: ["map", "counts", "installed"], description: "\"map\" (the default) is the installed-to-source map; \"counts\" is the pair of numbers about this process; \"installed\" answers the machine: the packages the harness declares, this repository's own check line, and what a session started after the install registers." },
			},
		},
		execute: async (_id: string, params: Record<string, unknown>) => {
			const action = String((params && params.action) || "map");
			if (action === "counts") return surfaceCountsAnswer(deps);
			if (action === "installed") return surfaceInstalledAnswer(deps);
			if (action !== "map") return textResult(`agent_files answers three questions: action "map" (where the installed extension, skills and rules file came from), action "counts" (how many tools this extension registered, and how many this session was shown) and action "installed" (what this machine declares and what a session started on it registers). "${action}" is neither.`, { refused: "unknown action" });
			return surfaceMapAnswer(deps, params || {});
		},
		exposure: "deferred",
	};

	// Decision 5 of the-notice-for-an-unexecuted-call-names-the-mode: reach is a rule of the mode, not a field
	// written next to one tool and forgotten at the next. A codemode-only session is shown only pi's own codemode
	// and tool_search, so every tool registered here arrives deferred and stays reachable from inside a script
	// (measured 2026-11-18: 43 calls of these tools in one session record were made from inside scripts, and 2224
	// calls of codemode in another window; the old split of 30593 characters over 7 declared tools against the bound
	// of 34000, with 6839 more behind four deferred tools, is what this replaces for that mode). Any other mode
	// keeps the reach the tools carry in their own definitions, which is the second fixture of row 2.3.
	// Row 2.1 of bridge-tools-and-session-handoff: restart_host and journal are registered by
	// the bridge unit (pibot-integration.ts), which carries the same mode rule for them. A tool listed at both units
	// would be claimed twice; the wiring test for the workbench asserts that neither name is here.
	// Row 3.2 of rules-carry-routes-and-machine-rules-stand-alone: the finding answer is registered for the session.
	// The run-start message composes no catalog (row 3.1), so this is where a run that was never shown a tool asks
	// what answers the work it describes: one name, the shape its own declaration carries, and the one it passed over.
	const findTool = {
		name: "find_tool",
		description:
			"The finding answer: ask what tool this process reports for the work you describe. Up to three tools are named, in the order the finding answer ranked them, each with the argument names and action words its own declaration carries and the description it gives; the answer names the candidates it passed over, and any of the three its own text bound left out. When a skill of this machine carries the asked work, the answer names it after the tools with the file its own rule line points a run to. Nothing fitting says so plainly and names bash; a question naming no rankable work is refused with nothing guessed. It takes action (find | surface | offer | place, find when the call names none) with query for find and work for offer and place. It never names a tool this process does not report, and it is not the way to do the work - the answer is a shortlist of names and their declarations, not a call made for you.",
		promptSnippet: "one question in, up to three tools named with their declarations out and the skill of this machine that carries the work - or bash named when nothing fits.",
		parameters: {
			type: "object",
			properties: {
				action: { type: "string", enum: ["find", "surface", "offer", "place"], description: "find (the default when the call names none) answers up to three tools that fit the work, each carrying its signature; a question naming a tool by its whole name reaches that tool, and a question naming a catalog group reaches its tools; surface answers the tools extensions other than this unit register; offer weighs one piece of work against them and offers one rule sentence for the reader own text; place names the home of a tool or skill another extension ships." },
				query: { type: "string", description: "For action find: the work asked about, in the words you would use for it." },
				work: { type: "string", description: "For action offer or place: the work asked about, in the words you would use for it." },
				name: { type: "string", description: "For action place: the name of a tool or skill another extension ships, whose home this call weighs; it never names a thing this unit registers." },
				package: { type: "string", description: "For action place: the package that ships it, when the run already knows one; left out, the answer weighs only the rules texts and skills this machine reads." },
			},
		},
		execute: async (_id: string, params: Record<string, unknown>) => {
			const action = String((params && params.action) || "find");
			if (action !== "find") {
				if (!["surface", "offer", "place"].includes(action)) {
					return textResult("the finding tool answers find, surface, offer and place; " + JSON.stringify(action) + " is none of them. Nothing was guessed.", { refused: "action" });
				}
				return await surfaceReadingsAnswer(params, action);
			}
			const entries: CatalogEntry[] = tools.map((tool: Record<string, unknown>) => {
				const parameters = (tool.parameters || {}) as Record<string, unknown>;
				const props = (parameters.properties || {}) as Record<string, Record<string, unknown>>;
				const actionProp = props.action;
				const actionValues = actionProp && Array.isArray(actionProp.enum) ? (actionProp.enum as unknown[]).map(String) : null;
				return { name: String(tool.name), args: Object.keys(props), actionValues, description: typeof tool.description === "string" ? tool.description : "", parameters };
			});
			const inventory = deps.sessionToolInventory ? deps.sessionToolInventory() : null;
			if (inventory && Array.isArray(inventory.registered)) {
				for (const reported of inventory.registered) {
					const name = typeof reported === "string" ? reported : String(((reported as Record<string, unknown>) && (reported as Record<string, unknown>).name) || "");
					if (!name || entries.some((entry) => (typeof entry === "string" ? entry : entry.name) === name)) continue;
					// Row 3.2 of the-finding-tool-ranks-the-tools-the-script-reports: a tool this unit does not own
					// reached the answer as a bare name, so even when the process reported its declaration the answer
					// named it with no argument and no description. The declaration travels with the name.
					const shape = reported as Record<string, unknown>;
					if (typeof reported === "string") { entries.push(name); continue; }
					const parameters = shape.parameters && typeof shape.parameters === "object" ? shape.parameters as Record<string, unknown> : undefined;
					const declaredShape = parameters ? coreHelpers.declarationShape(parameters) : { args: [], actionValues: null };
					const args = Array.isArray(shape.args) ? (shape.args as unknown[]).map(String) : declaredShape.args;
					// A reported tool whose parameter list the harness does not answer stays a bare name: the shape
					// it prints then comes from TOOL_SHAPE_EXCEPTIONS, and the answer never says "no arguments" about
					// a call whose declaration it never read. A parameters object is itself an answer, even when the
					// harness did not separate args and actionValues from it.
					if (!args.length && !parameters) { entries.push(name); continue; }
					const actionValues = Array.isArray(shape.actionValues) ? (shape.actionValues as unknown[]).map(String) : declaredShape.actionValues;
					const description = typeof shape.description === "string" ? shape.description : "";
					entries.push({ name, args, actionValues, description, parameters });
				}
			}
			// Row 3.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of
			// 2026-12-04 («Skills in the same answer»): the same question the tools are ranked with is weighed against
			// the skills this machine holds - the ones its own rule list reaches by a situation and the ones whose own
			// front matter states the work - and the answer carries what it reached. A machine that answers no rules
			// text hands no skill reading, and the answer stays the tool ranking.
			const skillReading = (): SkillReading | undefined => {
				try {
					const home = deps.agentHome();
					const held = skillsListedFor(deps, [join(home, "skills"), join(deps.sourceRoot(), "skills"), join(home, "packages", "pi-workbench", "skills")]);
					return { listed: held, routes: skillRoutesOf(readTextOr(deps, join(home, "MACHINE_RULES.md")), held) };
				} catch {
					return undefined;
				}
			};
			const answer = findingAnswerOf(entries, String((params && params.query) || ""), skillReading());
			return textResult(answer.text === "" ? answer.refused || "" : answer.text, { tool: answer.tool, tools: answer.tools, passed_over: answer.passedOver, skills: answer.skills, no_fit: answer.noFit === true, refused: answer.refused || null });
		},
		exposure: "deferred",
	};

	// Row 1.2 of one-finding-door-answers-a-wrong-or-missing-tool-call: the three readings the foreign-tool door
// carried answer under the finding tool under their own action words. Each keeps its own guarantee: the offer
// writes nothing until the reader says so, and a placement names the home it weighed without touching another
// package file. An action word this tool does not answer is refused naming the words it does.
	const surfaceReadingsAnswer = async (params: Record<string, unknown>, action: string) => {
		const inventory = deps.sessionToolInventory ? deps.sessionToolInventory() : null;
		if (!inventory || !Array.isArray(inventory.registered)) {
			return textResult("the finding tool refuses: this harness answers no tool inventory, so nothing outside this unit can be read.", { refused: "no inventory" });
		}
		const oursNames = tools.map((tool: Record<string, unknown>) => String(tool.name));
		const declaredNames = Array.isArray(inventory.declared) ? inventory.declared.map((n: unknown) => String(n)) : [];
		const rows = foreignToolRowsOf(inventory.registered, declaredNames, oursNames);
		if (action === "place") {
			const agentHome = deps.agentHome();
			const machineText = readTextOr(deps, join(agentHome, "MACHINE_RULES.md"));
			const heldSkills = skillsListedFor(deps, [join(agentHome, "skills"), join(deps.sourceRoot(), "skills"), join(agentHome, "packages", "pi-workbench", "skills")]);
			const routes = skillRoutesOf(machineText, heldSkills).map((route: { skill: string; file: string; line: string }) => ({ skill: route.skill, file: route.file, rulesText: join(agentHome, "MACHINE_RULES.md"), situation: routeSituationOf(route.line) }));
			const place = coreHelpers.foreignPlaceReadingOf({ name: String(params.name || ""), work: String(params.work || ""), package: String(params.package || "") }, routes, declaredPackageSkills(deps), join(deps.sourceRoot(), "skills"));
			return textResult("the finding tool: " + place.name + " - " + place.home + (place.package ? " (shipped by " + place.package + ")" : "") + (place.grows !== "" ? "; the skill file this machine would have to grow: " + place.grows + ", not grown" : "") + ". Nothing was written.", { home: place.home, entrySkill: place.entrySkill, rulesText: place.rulesText, package: place.package, grows: place.grows, wrote: false });
		}
		if (action === "offer") {
			const offer = foreignOfferOf(rows, String((params && params.work) || ""), oursNames);
			return textResult(offer.sentence, { kind: offer.kind, tool: offer.tool, workbench_tool: offer.workbenchTool, target: offer.target, written: offer.written });
		}
		if (rows.length === 0) return textResult("This process reports no tool registered outside this unit - the machine runs alone.", { foreign: 0 });
		const lines = rows.map((row) => "- " + row.name + " { " + row.args.join(", ") + " } - " + (row.declared ? "declared to the model" : "hidden from the model"));
		return textResult("Tools this process reports outside this unit: " + rows.length + ". " + lines.join("\n"), { foreign: rows.length });
	};
	// Row 1.1 of the-rule-the-readers-word-is-written-by-its-own-tool: a standing rule is written by a tool that
	// answers no tool-specific planning question - the reader's word of 2026-11-30. Row 1.3 of the-rules-tool-writes-to-a-named-
	// place names its place by target - machine, user or project - and derives the file from it, by the reader's
	// word of 2026-12-05. The guards the write keeps: the two bounds, the duplicate refusal, the refusal of a call
	// naming no target or a file path instead of one, the path refusing the places that are not the project's, and
	// the home weighing that answers a situation a machine skill carries instead of writing it.
	const agentRulesTool = {
		name: "agent_rules",
		label: "Write a standing rule",
		description:
			"Write one standing rule into a rules text. " +
			"action write takes rule (one sentence in the voice that file already uses). The tool reads the owner from the sentence: workbench-owned tools, skills and mechanisms go to MACHINE_RULES.md, global reader behavior goes to the reader's global AGENTS.md, and one-project behavior or a project skill route goes to that project's local AGENTS.md. target - machine, user or project - is an optional fallback for a plain sentence; an optional path works only for the project place and names which project under the working root the rule belongs to. It refuses ambiguous homes, a rule the file already carries, a file path instead of a place, a path handed to the machine's or the reader's place, a path naming no existing directory, and a text whose bound this write would cross - and it writes nothing in any refusal. The answer names the file it wrote, the rule it wrote, the home fact and how many rules that file now holds.",
		promptSnippet: "Append one standing rule to a rules text; every refusal writes nothing.",
		parameters: {
			type: "object",
			properties: {
				action: { type: "string", description: "write is the only action this tool answers today: it appends one rule sentence to the rules file the target names." },
				target: { type: "string", description: "Optional fallback for a plain sentence: machine, user or project. The sentence itself normally chooses the home.", enum: ["machine", "user", "project"] },
				rule: { type: "string", description: "For action write: the standing sentence, one sentence, in the voice the rules file already uses. A rule the file already carries is refused." },
				path: { type: "string", description: "For action write aimed at the project place only: the project directory under the working root the rule belongs to, when that root holds several. It must name a directory that exists; leave it out for the working directory itself." },
			},
		},
		execute: async (_id: string, params: Record<string, unknown>) => {
			const action = String((params && params.action) || "").trim();
			if (action !== "write") {
				return textResult("agent_rules: the action this tool answers is write - target plus rule, the target one of machine, user and project, and an optional path for the project place." + (action === "" ? " The call named no action." : " " + JSON.stringify(action) + " is not an action this tool answers.") + " Nothing was written.", { refused: true, wrote: false, missing: "action" });
			}
			return await rulesWriteAnswer(deps, work, params, "agent_rules");
		},
		exposure: "deferred",
	};
	const tools = [agentFilesTool, findTool, agentRulesTool];
	if (mode !== "codemode-only") return tools;
	return tools.map((tool: Record<string, unknown>) => ({ ...tool, exposure: "deferred" }));
}

// The installed-to-source map, read out of the installers' own records (row 3.1 of agent-tool-surface-rework).
//
// A session working in some other repository can hit a defect in the extension, a skill or the rules file this
// machine installed, and it holds no tool that writes rows back into the repository that owns them. Measured
// 2026-11-17: two defects were fixed in the installed copy of the surface while the row that found them carried no
// source path, so the fix had nowhere to travel and the next install would have replaced it. The map is the
// installers' - each leaves `installedPath<TAB>sha256<TAB>sourcePath` lines beside what it wrote, with a fourth
// `generated` field on the line of a destination it writes rather than copies - and this reading repeats them: the
// sha column is re-derived only to answer such a line, which has no checkout file to compare against, and a
// checkout the records name that this machine does not hold comes back absent. An invented path would send a session to edit the wrong tree, which is the one
// outcome the row exists to prevent.
/** Where the harness running this session is installed, read from the files its installer leaves behind.
 *
 * Measured on this machine by reading the launcher itself (~/.pi/agent/bin/pi): it reads
 * $pi_agent_dir/install/current-version, execs $root/releases/<version>/node_modules/.bin/pi and exports
 * PI_MANAGED_INSTALL_ROOT=$pi_agent_dir/install. So the three reads are that environment value, that version file
 * and the real target of that .bin/pi link, and the package directory is found by walking up from the real target
 * to the first directory under a node_modules that carries its own package.json - a scoped or unscoped layout then
 * reads the same way, and no path is composed from a name the machine did not give.
 */
export function readManagedPiInstall(env: Record<string, string | undefined> = process.env): { version: string; versionFile: string; binPath: string; packageDir: string } | null {
	const root = env.PI_MANAGED_INSTALL_ROOT;
	if (!root) return null;
	const versionFile = join(root, "current-version");
	let version: string;
	let binPath: string;
	let target: string;
	try {
		version = readFileSync(versionFile, "utf8").trim();
		if (!version || !/^[A-Za-z0-9._+-]+$/.test(version)) return null;
		binPath = join(root, "releases", version, "node_modules", ".bin", "pi");
		target = realpathSync(binPath);
	} catch {
		return null;
	}
	let dir = dirname(target);
	while (dir !== dirname(dir)) {
		if (existsSync(join(dir, "package.json")) && dir.includes("/node_modules/")) break;
		dir = dirname(dir);
	}
	if (!existsSync(join(dir, "package.json"))) return null;
	return { version: version, versionFile: versionFile, binPath: binPath, packageDir: dir };
}

// One sentence, in both answers that describe this process: where the harness running it is installed, and the
// file each part was read from. A session that has to read pi's own code - the source of a surprise in a tool
// answer - reaches it from this line instead of from memory.
// The machine answer (rows 1.1-1.3 of the-agent-surface-tool-reads-the-machine): three readings, each naming
// where it came from, and a reading that could not be taken named as one. It is the only place the tool starts
// another session, and it starts one in a scratch directory it made - measured 2026-11-25, a probe harness
// started inside this repository was handed this repository's tools and its work loop.
async function surfaceInstalledAnswer(deps: Deps): Promise<ReturnType<typeof textResult>> {
	const lines: string[] = ["agent surface, installed machine: what this machine declares, and what a session started on it asks for"];
	const declared = deps.readPackageDeclarations();
	if (declared.entries) lines.push("packages of this machine: " + declared.entries.join(", ") + " (read from " + declared.source + ")");
	else lines.push("packages of this machine: nothing read - " + declared.problem + " (asked of " + declared.source + ")");
	const check = await deps.runInstallerCheck(deps.installerCheckTimeoutMs);
	if (check.line) lines.push("this repository check: " + check.line);
	else lines.push("this repository check answered: " + check.problem + " (asked: " + check.command + ")");
	for (const line of installedSurfaceDriftLines(deps.installedSurfaceDrift("skills"), "skills")) lines.push(line);
	if (!deps.harnessBinary()) {
		lines.push("no harness binary to ask: the machine reading needs one to start a session, and none is on PATH here");
		return textResult(lines.join("\n"), { packages: declared.entries, packagesFrom: declared.source, check: check.line, checkProblem: check.problem, reading: null });
	}
	const scratch = mkdtempSync(join(tmpdir(), "workbench-surface-reading-"));
	let reading: { command: string; counts: string | null; startedIn: string; problem: string | null };
	try {
		reading = await deps.startSurfaceReading({ scratchDir: scratch, timeoutMs: deps.surfaceReadingTimeoutMs });
	} finally {
		try { rmSync(scratch, { recursive: true, force: true }); } catch { /* the scratch directory is the tool's own mess */ }
	}
	if (reading.counts) lines.push("a session started after the install registers: " + reading.counts + " (started in " + reading.startedIn + ")");
	else lines.push("the reading printed nothing - " + reading.problem + " (asked: " + reading.command + ", started in " + reading.startedIn + ")");
	return textResult(lines.join("\n"), { packages: declared.entries, packagesFrom: declared.source, check: check.line, checkProblem: check.problem, reading: reading.counts, startedIn: reading.startedIn });
}

// The drift of one installed surface, read from the installer's own record lines: for each line the installer
// wrote, does the file on disk still hold what the source it names holds. Row 1.2 of
// skills-carry-their-end-and-a-measured-edit-gate: the map answer already classifies every recorded line, but the
// answer a session reads when it asks what this machine has installed carried the extension check and the tool
// counts and nothing about skills. Measured 2026-11-25: the live map answered "skills: 13 lines, same 2, differs 4,
// not installed 7" for four skills a session had edited in the repository without reinstalling, while
// action=installed named no skill at all - which is how a drifted skill travels as if it were the repository's own.
export type SurfaceDrift = { absent: number; differs: { installed: string; source: string }[]; matches: number; problem: string | null, noSource?: { installed: string; source: string }[], sourceGone?: number };

export function installedSurfaceDriftOf(deps: Deps, surface: string): SurfaceDrift {
	const drift: SurfaceDrift = { absent: 0, differs: [], matches: 0, problem: null, noSource: [], sourceGone: 0 };
	const records = deps.surfaceRecords().filter((r) => r.surface === surface);
	if (!records.length) {
		drift.problem = "no installer record names this surface";
		return drift;
	}
	for (const record of records) {
		let text: string | null = null;
		try { text = deps.readFile(record.path); } catch { text = null; }
		if (text === null) { drift.problem = "record unread at " + record.path; continue; }
		for (const columns of String(text).split("\n").filter((line) => line.trim()).map((line) => line.split("\t"))) {
			if (columns.length < 3) continue;
			const status = surfaceEntryStatus(deps, columns[0], columns[2]);
			if (status === "same") drift.matches += 1;
			else if (status === "differs") drift.differs.push({ installed: columns[0], source: columns[2] });
			// Rows 1.2-1.3 of installed-surface-names-a-skill-the-repository-stopped-building: the record line whose source
			// this checkout no longer holds is counted under its own name, because the count a run acts on is the one an
			// installer can satisfy. The map answer already splits these two ways and the words are the map's words.
			else if (status === SURFACE_NO_SOURCE) (drift.noSource = drift.noSource || []).push({ installed: columns[0], source: columns[2] });
			else if (status === "source gone") drift.sourceGone = (drift.sourceGone || 0) + 1;
			else drift.absent += 1;
		}
	}
	return drift;
}

// The installed answer's line for a drift reading, with the differing paths named. The whole list stays in the map
// answer; this line carries enough to send a session to the right tree.
function installedSurfaceDriftLines(drift: SurfaceDrift, surface: string): string[] {
	const stopped = drift.noSource || [];
	const head = `installed ${surface} compared with their sources: ${drift.matches} match, ${drift.differs.length} differ, ${drift.absent} not installed (of which no source in this checkout ${stopped.length})` +
		(drift.sourceGone ? `, ${drift.sourceGone} installed with no source in this checkout` : "");
	const lines = [drift.problem ? head + " (" + drift.problem + ")" : head];
	for (const entry of stopped.slice(0, 4)) lines.push(`  no source in this checkout: ${entry.installed} <- ${entry.source} (the record keeps a file this checkout no longer builds - installing is not what fixes this line)`);
	if (stopped.length > 4) lines.push(`  ... and ${stopped.length - 4} more: agent_files action=map surface=${surface} names the whole list`);
	for (const entry of drift.differs.slice(0, 4)) lines.push(`  differs: ${entry.installed} <- ${entry.source}`);
	if (drift.differs.length > 4) lines.push(`  ... and ${drift.differs.length - 4} more: agent_files action=map surface=${surface} names the whole list`);
	return lines;
}

function harnessInstallLine(deps: Deps): string {
	const found = deps.harnessInstall();
	if (!found) return "the harness that runs this session: not located - PI_MANAGED_INSTALL_ROOT is unset or unreadable here, and this tool prints no path it did not read";
	return `the harness that runs this session: pi ${found.version}, version read from ${found.versionFile}; its code sits at ${found.packageDir}, read through ${found.binPath}`;
}

// The directory a declared package entry names, read the way the harness keeps it: an `npm:` entry lives under
// the agent directory's npm tree, `packages/<name>` and a relative path resolve from the directory the settings
// file itself stands in, and an absolute path is used as it is given.
function declaredPackageDirOf(agentDir: string, entry: string): string {
	const trimmed = String(entry || "").trim();
	if (trimmed === "") return "";
	if (trimmed.startsWith("npm:")) return join(agentDir, "npm", "node_modules", trimmed.slice(4));
	return isAbsolute(trimmed) ? trimmed : resolve(agentDir, trimmed);
}

// What a declared package carries of the machine's installed surface, named the way the package layout names
// it: units/<name>/ is a unit, skills/<name>/ is a skill, and anything else is said by its path inside the
// package. A session elsewhere carries these names into its row notes; the copied file paths are the map's
// own business.
function resourceNamesOf(dir: string, installed: string[]): string[] {
	const names: string[] = [];
	for (const file of installed) {
		const parts = relative(dir, file).split("/");
		if (parts.length >= 2 && parts[0] === "units") names.push("unit " + parts[1]);
		else if (parts.length >= 2 && parts[0] === "skills") names.push("skill " + parts[1]);
		else names.push(parts.join("/"));
	}
	return Array.from(new Set(names));
}

function surfaceMapAnswer(deps: Deps, params: Record<string, unknown>): ReturnType<typeof textResult> {
	const wanted = String((params && params.surface) || "");
	const declared = deps.surfaceRecords();
	const records = wanted ? declared.filter((r) => r.surface === wanted) : declared;
	const lines: string[] = ["agent surface: where the installed extension files, skills and rules file of this machine came from"];
	const refused = (body: string, details: Record<string, unknown>) => textResult(lines.concat(body).join("\n"), details);
	if (!records.length) return refused(`no installer record covers a surface called "${wanted}". The surfaces this machine declares: ${declared.map((r) => r.surface).join(", ")}`, { checkout: null, surfaces: [] });

	// Every installed file the readable records name, kept flat so the declared-package reading below can say
	// which package each of them stands in (row 2.3 of each-extension-stands-in-its-own-repository).
	const allEntries: { surface: string; installed: string }[] = [];
	const read = records.map((r) => {
		let text: string | null = null;
		try { text = deps.readFile(r.path); } catch { text = null; }
		return { surface: r.surface, path: r.path, text: text };
	});
	const readable = read.filter((r) => r.text !== null);
	if (!readable.length) {
		return refused(`no installer record to read: ${read.map((r) => `${r.surface} at ${r.path}`).join("; ")}`, { checkout: null, surfaces: [] });
	}

	lines.push("source checkout: derived from the source paths the records name, and checked against this machine; the fix belongs to that tree, not to the installed copies");
	const sources: string[] = [];
	const surfaces: Record<string, unknown>[] = [];
	for (const record of readable) {
		const entries = String(record.text).split("\n").filter((l) => l.trim()).map((l) => l.split("\t")).filter((c) => c.length >= 3).map((c) => {
			const installed = c[0];
			const source = c[2];
			const generated = String(c[3] || "").trim() === SURFACE_GENERATED;
			if (!generated) sources.push(source);
			return { installed: installed, source: source, digest: c[1], generated: generated, status: surfaceEntryStatus(deps, installed, source, c[1], c[3]) };
		});
		for (const entry of entries) allEntries.push({ surface: record.surface, installed: entry.installed });
		const counts = new Map<string, number>([["same", 0], ["differs", 0], ["not installed", 0], ["no source in this checkout", 0], ["source gone", 0], [SURFACE_GENERATED, 0], [SURFACE_GENERATED_EDITED, 0]]);
		for (const e of entries) {
			if (e.status === "same") counts.set("same", (counts.get("same") || 0) + 1);
			else if (e.status === SURFACE_GENERATED) counts.set(SURFACE_GENERATED, (counts.get(SURFACE_GENERATED) || 0) + 1);
			else if (e.status === SURFACE_GENERATED_EDITED) counts.set(SURFACE_GENERATED_EDITED, (counts.get(SURFACE_GENERATED_EDITED) || 0) + 1);
			else if (e.status === "differs") counts.set("differs", (counts.get("differs") || 0) + 1);
			else if (e.status === "source gone") counts.set("source gone", (counts.get("source gone") || 0) + 1);
			else {
				// One count for every file the disk does not hold, and a second count inside it for the lines that
				// cannot be brought back: the record is history, and a reader who is told only "not installed" will run
				// an installer that has nothing to install from.
				counts.set("not installed", (counts.get("not installed") || 0) + 1);
				if (e.status === SURFACE_NO_SOURCE) counts.set("no source in this checkout", (counts.get("no source in this checkout") || 0) + 1);
			}
		}
		const shown = entries.slice(0, 12);
		const head = [
			`${record.surface}: ${entries.length} ${entries.length === 1 ? "line" : "lines"}`,
			`same ${counts.get("same")}`,
			`differs ${counts.get("differs")}`,
			`not installed ${counts.get("not installed")} (of which no source in this checkout ${counts.get("no source in this checkout")})`,
			`source gone ${counts.get("source gone")}`,
			`generated ${counts.get(SURFACE_GENERATED)} (edited after install ${counts.get(SURFACE_GENERATED_EDITED)})`,
		].join(", ");
		lines.push(`${head} (record ${record.path})`);
		// A record line written before installers marked the files they generate carries no fourth field, so the map
		// keeps comparing it against the path the line names - and says which lines are still of that shape, rather
		// than leave a reader to guess why a file the installer wrote reads as a difference.
		// A record line with no fourth field keeps the byte-for-byte comparison it has always had, and the answer says
		// how many of its lines are of that shape. The sentence is printed where it can change what a reader does -
		// a line answered as a difference - and it names no more than the record says: the map does not infer from a
		// digest that a copy was generated, because install.sh records the digest of the bytes it left for copies too
		// (measured live 2026-11-26, when a first version of this rule called index.ts - a real drift, its source had
		// moved on since the install - a generated file).
		const unmarked = entries.filter((e) => !e.generated);
		const drifting = unmarked.filter((e) => e.status === "differs");
		if (drifting.length) lines.push(`  note: ${unmarked.length} ${unmarked.length === 1 ? "record line carries" : "record lines carry"} no generated marker, and ${drifting.length} of ${unmarked.length} ${unmarked.length === 1 ? "is" : "are"} answered as a difference; their status is the byte-for-byte comparison against the source the line names, and a re-run of the installer is what marks them`);
		for (const e of shown) lines.push(`  ${e.status}: ${e.installed} <- ${e.source}`);
		if (entries.length > shown.length) lines.push(`  ... and ${entries.length - shown.length} more: ask again with surface=${record.surface} and raise nothing, the count above is the whole list`);
		surfaces.push({ surface: record.surface, record: record.path, lines: entries.length, counts: Object.fromEntries(counts) });
	}

	const checkout = commonSourceDir(deps, sources);
	const present = checkout ? deps.existsDir(checkout.replace(/ \(the recorded sources share .*\)$/, "")) : false;
	lines.splice(1, 1, `source checkout: ${checkout ?? "unknown - the records name no source path"} (${present ? "present" : "absent - this machine does not hold that checkout; the records name it and nothing here invents a path"})`);
	// Row 2.3 of each-extension-stands-in-its-own-repository: a unit of this machine is a file of a declared
	// package, and the package is the name a session elsewhere has to carry - the thing to update, not one copied
	// file. The declaration is read from the harness's own settings file, never composed from a path of this
	// checkout.
	const declaredPackages = deps.readPackageDeclarations();
	const declaredEntries = declaredPackages.entries || [];
	if (declaredEntries.length) {
		const agentDir = dirname(declaredPackages.source);
		lines.push("declared packages of this machine, and what each one carries installed (read from " + declaredPackages.source + "):");
		for (const entry of declaredEntries) {
			const dir = declaredPackageDirOf(agentDir, entry);
			const mine = dir ? allEntries.filter((e) => e.installed === dir || e.installed.startsWith(dir + "/")) : [];
			const resources = resourceNamesOf(dir, mine.map((e) => e.installed));
			lines.push(
				`  declared package ${entry} (${dir || "no directory this machine holds"}): ${mine.length} ${mine.length === 1 ? "installed file" : "installed files"}${resources.length ? " - " + resources.join(", ") : " - nothing the records name stands inside it"}`
			);
		}
	} else {
		lines.push("declared packages of this machine: none read - " + declaredPackages.problem + " (asked of " + declaredPackages.source + ")");
	}
	lines.push(harnessInstallLine(deps));
	lines.push("Compared byte for byte against the source as it stands now; a line the installer marked generated is compared against the digest its record carries for the bytes it wrote, because no checkout file stands behind it. Nothing was written here.");
	return textResult(lines.join("\n"), { checkout: checkout, present: present, surfaces: surfaces });
}

// One record line, classified. Order matters: a destination the disk does not hold is reported first, since that is
// the state a reader can act on (install it), and a source the checkout no longer carries is the state that means
// the copy on disk is an orphan of an older revision.
// The digest of bytes in the shape the installers record them: sha256, hex - the form the second column of a
// record line holds.
function sha256Hex(text: string): string {
	return createHash("sha256").update(text).digest("hex");
}


function surfaceEntryStatus(deps: Deps, installed: string, source: string, digest?: string, marker?: string): string {
	let installedBytes: string | null = null;
	try { installedBytes = deps.readFile(installed); } catch { installedBytes = null; }
	// A destination the installer generates rather than copies has no checkout file to compare against - its record
	// line names the installer itself in the third field, and the fourth says the file is the installer's own output
	// (row 1.1 of a-generated-file-is-not-a-difference). Such a line is answered against the digest the installer
	// recorded for the bytes it left there.
	if (String(marker || "").trim() === SURFACE_GENERATED) {
		if (installedBytes === null) return SURFACE_NO_SOURCE;
		return digest && sha256Hex(String(installedBytes)) === digest ? SURFACE_GENERATED : SURFACE_GENERATED_EDITED;
	}
	let sourceBytes: string | null = null;
	try { sourceBytes = deps.readFile(source); } catch { sourceBytes = null; }
	if (installedBytes === null) return sourceBytes === null ? SURFACE_NO_SOURCE : "not installed";
	if (sourceBytes === null) return "source gone";
	return installedBytes === sourceBytes ? "same" : "differs";
}

// The word for a record line the disk does not hold and the checkout cannot supply either - a line of history an
// older install left behind. Measured live in another project on 2026-11-18: 18 of 23 extension lines and 7 of 13
// skill lines were in this state (extensions and skills this repository has since renamed or removed), and the
// answer called them simply "not installed", which reads as work to do.
const SURFACE_NO_SOURCE = "not installed (no source in this checkout)";

// A destination the installer writes rather than copies - the package manifest of the package pi loads - has no
// checkout counterpart: its record line names the installer's own script as its source. The fourth field,
// `generated`, is what says so, and these are the words the map counts such lines under. Measured live on
// 2026-11-26: the map of this machine read "same 7, differs 1" over exactly such a line - a difference no
// session could act on.
const SURFACE_GENERATED = "generated";
const SURFACE_GENERATED_EDITED = "generated, edited after install";

// The two numbers a session can otherwise only guess: how many tools this extension registered, and how many the
// model was actually shown (row 3.2 of agent-tool-surface-rework). The need is measured, not supposed: in the
// process restarted for row 2.2, all ten tools this extension registers were still declared to the model, because a
// resumed session restores the loadout recorded in its own transcript, and `tool_search` answered "No matching tools
// found." to four queries including the exact tool name - searchAndLoad keeps only candidates that are searchable
// AND not already active. A half answer is refused rather than printed: one number alone reads to the next session
// as the whole surface.
function surfaceCountsAnswer(deps: Deps): ReturnType<typeof textResult> {
	const inv = deps.sessionToolInventory();
	if (!inv || !inv.registered || !inv.declared) {
		const halves = inv
			? `the harness answered one half only: ${inv.registered ? "the registered list arrived" : "no registered list"}, ${inv.declared ? "the declared list arrived" : "no declared list"}`
			: "the harness answers neither question: it gives no registered list and no declared list";
		return textResult(`agent_files counts: refused - ${halves}. One count printed without the other reads like the whole surface, so neither number is given. The two readings this answer needs are pi.getAllTools() and pi.getActiveTools() (docs/extensions.md, "pi.getActiveTools() / pi.getAllTools()").`, { refused: inv ? "half an inventory" : "no inventory" });
	}
	const reading = surfaceReading(deps) as { ours: { name: string }[]; shown: { name: string }[]; hidden: { name: string }[]; dir: string; dirs: string[] };
	const list = (items: { name: string }[]) => items.map((t) => t.name).join(", ");
	const lines = [
		"agent_files counts, read from this process and not from the machine:",
		`this extension registered ${reading.ours.length} tools${reading.dirs && reading.dirs.length ? ` from ${reading.dirs.join(", ")}` : ""}: ${list(reading.ours)}`,
		`declared to this session ${reading.shown.length}: ${list(reading.shown)}`,
		`hidden from the model, registered and not declared ${reading.hidden.length}: ${reading.hidden.length ? list(reading.hidden) : "(none)"}`,
		harnessInstallLine(deps),
		"A deferred tool is callable from a codemode script the moment it is registered, and tool_search declares it for the next call only while it is not already active. A session resumed under an older transcript restores the older declared set, which is why this answer names the two numbers instead of one.",
	];
	return textResult(lines.join("\n"), { registered: reading.ours.length, declared: reading.shown.length, hidden: reading.hidden.map((t) => t.name), from: reading.dirs });
}

// The surface of this repository inside this process: the tools this extension registered, which of them the model was
// declared, and which are hidden. One reading for both answers that speak about it - the surface-counts tool and the
// mode notice below - so the two can never hand a session different numbers about one and the same process.
// The directories this bridge installs its extension units into, read from the installers' own record - the
// install-record files `deps.surfaceRecords` already reads, whose lines are `installedPath<TAB>sha256<TAB>
// sourcePath`. A repository surface is not one file: this repository installs a workbench unit and a bridge unit
// (row 1.1 and 2.1 of bridge-tools-and-session-handoff), and a tool of either is a tool of this repository.
// Row 2.1 of the-install-record-is-read-for-its-destinations: an entry of deps.surfaceRecords names the record FILE
// the installer left beside what it wrote, so the unit directories are taken from the CODE destinations on its lines.
// Row 3.2 of the-standing-rules-come-from-a-file-the-extension-re-reads: the surface belongs to the extension that
// composes the reading, not to every package the machine declares. The root of that extension is the package or
// checkout the running unit itself stands in - two levels above the file pi loaded - and a record line or a declared
// package joins this repository's units only when its own files stand under that root. Measured 2026-11-27, the day
// after each extension of this machine became its own declared package: the unfiltered reading took the translator
// package's unit directory as one of this repository's own and named it in the text every run is greeted with.
function extensionDirs(deps: Deps, primary: string): string[] {
	const dirs: string[] = primary ? [primary] : [];
	const declaredRoot = typeof deps.sourceRoot === "function" ? deps.sourceRoot() : "";
	const ownRoot = declaredRoot !== "" ? declaredRoot : (primary ? dirname(dirname(primary)) : "");
	const underOwn = (p: string): boolean => ownRoot !== "" && (p === ownRoot || p.startsWith(ownRoot + "/"));
	let records: { surface: string; path: string }[] = [];
	try {
		records = deps.surfaceRecords() || [];
	} catch {
		return dirs;
	}
	for (const rec of records) {
		const file = String((rec && rec.path) || "");
		if (!file) continue;
		// readRecord answers "" for a record that is not there: a machine running the checkout without an install
		// still has the directory of the extension that composes the message.
		for (const line of readRecord(deps, file).split("\n")) {
			const installed = (line.split("\t")[0] || "").trim();
			// Row 2.2: the same record convention holds the skills and the rules file. A destination that is not
			// code names no extension unit - the directory of a skill file would otherwise sweep every tool under the
			// agent home into this repository's counts.
			if (!installed || !/\.(ts|js|mjs)$/.test(installed)) continue;
			const source = (line.split("\t")[2] || "").trim();
			if (!underOwn(installed) && !underOwn(source)) continue;
			const dirOf = installed.replace(/[/\\][^/\\]*$/, "");
			if (dirOf && !dirs.includes(dirOf)) dirs.push(dirOf);
		}
	}
	// Row 3.1 of each-extension-stands-in-its-own-repository: a unit that stands in its own repository is declared
	// with the harness's own package command and leaves no install record of ours. The composition that counts the
	// tools of this repository's units reads the declared packages and the entry points their own manifests name,
	// so the tools of the units that stand apart are counted beside the tools of the unit that composes the
	// message - and a package that declares no extension entry point of ours names no unit, which keeps a tool of
	// somebody else's package out of this repository's count.
	let declared: { source: string; entries: string[] | null; problem: string | null } | null = null;
	try {
		declared = deps.readPackageDeclarations();
	} catch {
		declared = null;
	}
	if (declared && declared.entries && declared.entries.length) {
		const agentDir = dirname(String(declared.source || ""));
		for (const entry of declared.entries) {
			// An `npm:` package is somebody else's, declared on the same machine. Its manifest naming an entry point
			// does not make its tools this repository's surface - measured the same day on the live machine, an
			// unqualified version of this reading reported «30 tool names and the counts 30/13/17, plus 0 registered by
			// other extensions», which swept pi-lens's tools into the count.
			if (String(entry || "").trim().startsWith("npm:")) continue;
			const packageDir = declaredPackageDirOf(agentDir, entry);
			if (!packageDir) continue;
			// Row 3.2: a declared package belongs to this repository only when this extension is the one standing in it.
			if (!underOwn(packageDir)) continue;
			for (const unitDir of packageUnitDirsOf(deps, packageDir)) {
				if (!dirs.includes(unitDir)) dirs.push(unitDir);
			}
		}
	}
	return dirs;
}

// The unit directories a declared package names: the entry points its own package.json lists under pi.extensions,
// resolved against the package directory. A package whose manifest cannot be read, or which declares no extension
// entry point, names no unit here.
function packageUnitDirsOf(deps: Deps, packageDir: string): string[] {
	let manifest: Record<string, unknown>;
	try {
		manifest = JSON.parse(deps.readFile(join(packageDir, "package.json")));
	} catch {
		return [];
	}
	const piManifest = (manifest && (manifest.pi as Record<string, unknown>)) || {};
	const listed = Array.isArray(piManifest.extensions) ? (piManifest.extensions as unknown[]) : [];
	const found: string[] = [];
	for (const rel of listed) {
		const text = String(rel || "").trim();
		if (!/\.(ts|js|mjs|cjs)$/.test(text)) continue;
		const dirOf = dirname(resolve(join(packageDir, text)));
		if (dirOf && !found.includes(dirOf)) found.push(dirOf);
	}
	return found;
}

// Row 1.2 of the-mode-notice-names-the-web-tools: `foreign` carries every tool another extension registers,
// with a flag for whether this harness also declares it - the catalog needs both sets, the journal counts them
// apart. The three numbers the counts tool prints stay about THIS repository's own tools (ours/shown/hidden).
function surfaceReading(deps: Deps): { ours: any[]; shown: any[]; hidden: any[]; foreign: { name: string; declared: boolean; args?: string[]; actionValues?: string[] | null }[]; dir: string; dirs: string[] } | null {
	const inv = deps.sessionToolInventory();
	if (!inv || !inv.registered || !inv.declared) return null;
	const dir = agentSurfaceInfo().dir;
	// Row 6.1: the tools of this repository are the tools installed under ANY of its extension units, and which
	// units there are comes from the installers' record rather than from a guess about where this file sits.
	const dirs = extensionDirs(deps, dir);
	const underOurs = (t: any): boolean => dirs.some((d) => String(t.source || "").startsWith(d));
	const ours = dirs.length ? inv.registered.filter(underOurs) : inv.registered;
	const shownSet = new Set(inv.declared.map((n) => String(n)));
	// Row 1.2 of tool-catalog-in-the-mode-message-names-what-a-tool-replaces: a tool another extension registers is
	// still a ready-made call a script can make. pi's own built-ins (source "builtin:...") are left out of the
	// catalog on purpose: the shell sentence below already names the shell, and a tag line for pi's own read and
	// edit would teach the run nothing it does not already have.
	// Row 1.2 of the-mode-notice-names-the-web-tools: the catalog is built from what the process reports, and what
	// it reports includes the tools the harness declares. Measured 2026-11-25 on this machine
	// (PI_TOOL_DUMP=/tmp/tool-dump.json pi -e tools/agent-measure/pi-tool-table-probe.mjs --print --thinking off
	// "ok"): 16 tools come from other extensions and 11 of them stand in the harness's own active list -
	// web_search, web_fetch and nine of pi-lens and the recall tool. Dropping the declared ones is the gap the
	// backlog's Q5 names: in the script-only mode the harness hides the top-level declaration of an active direct
	// tool (docs/extensions.md, "Tool Exposure"), so such a tool reaches the model only as text inside the codemode
	// description, where nothing says which work in the shell it takes over.
	const foreign = inv.registered
		.filter((t) => !String(t.source || "").startsWith("builtin:") && !underOurs(t))
		// Row 2.2: the declaration travels with the name, so a tool another extension registers is named in the
		// catalog with the arguments that extension's own tool declares.
		.map((t) => ({ name: String(t.name), declared: shownSet.has(String(t.name)), args: (t as any).args, actionValues: (t as any).actionValues }));
	return {
		ours,
		shown: ours.filter((t) => shownSet.has(t.name)),
		hidden: ours.filter((t) => !shownSet.has(t.name)),
		foreign,
		dir,
		// Row 2.5: an answer that counts tools has to say what it counted them over.
		dirs,
	};
}

// Rows 3.1 and 3.3 of the-rules-name-the-way-to-a-tool-not-the-tools.
//
// A session whose harness routes every tool call through a script is nowhere told so: it is shown one call, it sees
// the shell inside that call, and it redoes in the shell the work a registered tool already answers. The notice is
// handed at the start of a run, once per process, and carries the mode in the harness's own word, the names this
// process holds hidden, the way a script reaches them, and the three counts of the reading above.
//
// The withdrawal is the other half of the row. pi hides the declarations of active `direct` tools in mode "only" but
// not of `deferred` ones (prepareCodemodeLoadout, dist/extensions/codemode/tool.js near line 284), so the model-side
// finding call is the one thing that can put this extension's tool text back into every later request: measured
// 2026-11-18 in one session of this bridge, a single call to it declared all eleven tools, and the counts of that
// process then answered "declared to this session 11" and "hidden 0" - 37432 characters back where the deferral had
// put them out of the request, while a script in the same session reached tools that had never been declared at all.
// Row 4.4 of the-rule-check-leaves-and-the-tool-notice-is-unified: a row may also carry the shell shape it
// answers - the programs a step runs for that work (`runs`), or the search verbs it takes over together with
// the tool that answers a question put by NAME and the one that answers a question put as a SHAPE (`search`).
// The shell guard reads its lists from these rows and holds no verb list and no pair of tool names of its own.
export type CatalogGroup = {
	work: string;
	tools: string[];
	replaces: string;
	runs?: { programs: string[] };
	search?: { verbs: string[]; nameTool: string; shapeTool: string };
}

// Rows 2.1-2.3 of a-run-reaches-a-tool-by-its-own-words: the table of hand-copied argument lines is gone. Every
// shape the catalog prints is composed from the declaration the process reports for that tool
// (coreHelpers.declarationShape over pi.getAllTools(), read in sessionToolInventory), so no argument name and no action
// word in the message is a copy a later change has to keep honest - and the copy that stood here named
// an argument a removed planning tool did not take. One exception is stated in the open rather
// than hidden in a shape: pi-lens registers its marking tool only after pi_lens_activate_tools runs, so when the
// notice is composed the process reports no declaration for it, and the line says what a run has to do first.
export const TOOL_SHAPE_EXCEPTIONS: Record<string, string> = {
	lens_diagnostic_mark: "activated by pi_lens_activate_tools { tools }",
	// Row 3.2 of the-finding-tool-ranks-the-tools-the-script-reports, on the reader's word of 2026-12-02. The
	// harness reports these four calls by name and answers no parameter list for them - measured through the finding
	// tool's own surface answer the same day, the reported line for each of them is a bare name - so the finding
	// answer would name the work a run asks for most often with no shape at all. The four shapes are read off the
	// declarations themselves (describeTool, 2026-12-02) and stand here, where a shape is stated in the open.
	read: "{ path, offset, limit }",
	write: "{ path, content }",
	edit: "{ path, edits }",
	bash: "{ command, timeout }",
	// Row 2.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the harness reports the three search
	// calls by name and answers no parameter list for them - measured through the finding tool's own surface reading
	// on 2026-12-04, the same line shape as the four above. The three shapes are read off the declarations
	// themselves (pi 1.8.0, dist/core/tools/grep.js:11-21, find.js:18-24, ls.js:8-11) and stand here beside them.
	grep: "{ pattern, path, glob, ignoreCase, literal, context, limit }",
	find: "{ pattern, path, limit }",
	ls: "{ path, limit }",
};

// Row 1.1 of tool-catalog-in-the-mode-message-names-what-a-tool-replaces: the catalog the mode message carries, one
// group per kind of work, each tag naming the shell work that group takes over. Measured 2026-11-19 over one session
// file of 573 script runs: a shell call stood in 396 of them, grep in 246 and sed in 149, while the tools that answer
// the same work answered 2 calls between them. A tool the process reports that no group carries is named in the
// message, and the check in mode-notice-catalog.test.mjs refuses it, so adding a tool pays for its line in the change
// that adds it.
export const TOOL_CATALOG: CatalogGroup[] = [
	// Rows 3.2 of the-finding-tool-ranks-the-tools-the-script-reports, on the reader's word of 2026-12-02:
	// «the standard tools read, write, edit and bash must be made discoverable through search» and «bash for
	// directory listing - python suits better». These four calls belong to the script tool the harness ships, and
	// until this line no group carried them, so the finding answer could not name one however often a run asked for
	// that work. Measured in the session record 2026-12-02T19-29-32-494Z_01a2383b-cb4d-7061-9177-280bd87b9fa2.jsonl:
	// "read the contents of a file" reached agent_files, effective_config, lsp_navigation, and "run a bash command in
	// the working directory" reached python.
	{ work: "a file's contents, or a slice of it by line", tools: ["read"], replaces: "cat, head and sed -n over a file" },
	{ work: "writing a whole file at once", tools: ["write"], replaces: "a here-document redirected to a path" },
	{ work: "one file edited by exact text replacement", tools: ["edit"], replaces: "sed -i, and a python snippet that rewrites a file" },
	// Row 2.1 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the harness's own search calls join
	// the catalog the finding answer ranks from, as the narrower work they answer, and the shell row keeps the shell
	// work no narrower call answers. They stand before the shell row so a question that names their own work ranks
	// them first; the row carries no `search` field, so the notice a shell search step travels with keeps reading
	// the code-pattern row it reads today (design.md decision 4).
	{ work: "text searched through file contents", tools: ["grep"], replaces: "grep, rg and ag through the shell" },
	{ work: "a file found by the name it is written with", tools: ["find"], replaces: "find and fd through the shell" },
	{ work: "the contents of a directory, listed by name", tools: ["ls"], replaces: "ls over a path through the shell" },
	{ work: "a command run in the working directory, and the shell work no narrower call answers - counting lines, moving a file, a pipeline of both", tools: ["bash"], replaces: "nothing in the shell - this is the call the shell work goes to when no narrower tool answers it" },
	// Row 3.1 of validate-stands-as-its-own-tool: the validate question is a kind of work of its own, because the route
	// it replaces is a command the run measured reaching for - 4 of the 6 shell runs of tool-answered questions were
	// a shell validation command (session record 2026-11-09). The tool answers through the read tool's own glue.

	{ work: "the machine's own service: its log and its process state", tools: ["journal"], replaces: "journalctl and systemctl in a shell" },
	{ work: "the process that runs this session", tools: ["restart_host"], replaces: "a kill of the bridge, or a restart typed by hand" },
	// Rows 1.1 and 2.1 of the-background-tools-get-their-catalog-line. The kind is its own because the route it
	// replaces is not one command: a job put in the background with & or nohup, and the file it writes its output
	// into read by hand until the run trusts the job is done.
	// Row 5.2 of the-rules-and-tools-are-measured-then-cut added bg_stop: the queue could cancel a task while no tool reached the cancel.
	// Row 2.2 of the-rules-and-tools-are-measured-then-cut: the measures this repository keeps, handed as a tool.
	{ work: "work this run starts and does not wait for", tools: ["bg_start", "bg_status", "bg_take", "bg_stop"], replaces: "a job launched with & or nohup, and the file it writes its output into read by hand until the run believes the job finished" },
	// Row 6.1/6.2 of bridge-tools-and-session-handoff: the tool the bridge unit installs. Its tag names no shell
	// command because the work it takes over is not a command - it is the next session being started by hand, and
	// the reader carrying what this run left unfinished.
	{ work: "the session this run orders for the work it did not finish", tools: ["next_session"], replaces: "starting the next session by hand, and the reader holding what this run left undone" },
	{ work: "where this machine's extension, skills and rules file came from", tools: ["agent_files"], replaces: "diffing the installed copies against the checkout by hand" },
	// Row 1.1 of the-rule-tool-is-findable-and-named-in-its-skill, on the reader's word of 2026-12-05: the rules
	// tool the skills already name stands in no group, so the finding answer could not name it however often a run
	// asked for that work - measured live, «write a standing rule into a rules text» answered agent_files alone.
	{ work: "writing one standing rule into a rules text", tools: ["agent_rules"], replaces: "the agent home's rules file appended by hand" },
	// Rows 1.2-1.3 of a-python-tool-shaped-like-bash: the work is its own kind, because the route it replaces is not a
	// command of the shell - it is a here-document, with its quoting and its temp file.
	{ work: "running python the way the bash tool runs a command", tools: ["python"], replaces: "a python here-document through bash, with its quoting, its escaping and its temp file", runs: { programs: ["python", "python3"] } },
	// Row 2.1 of the-mode-notice-names-the-web-tools: the web tools are a kind of work of their own. Reading the
	// web is not reading the checkout - the run that goes for a fact this repository does not hold is a different
	// thought from the run that searches its own tree, and the standing machine rules already send it out there
	// without naming the tool. Shapes and the pair of names are what this machine answers (describeTool,
	// 2026-11-25); a machine that installs no web extension never prints the line.
	{ work: "reading the web for a fact this checkout does not hold", tools: ["web_search", "web_fetch"], replaces: "curl or wget through the shell, and a search engine swept by hand" },
	// Row 1.2: the tools another extension registers. These are the ones that answer the shell work the
	// baseline counts: over one session file, grep stood in 246 script runs and sed in 149, while these names were
	// called twice between them. A machine without these extensions simply never prints the lines.
	{ work: "searching the source by what it is rather than by its text", tools: ["symbol_search", "ast_grep_search", "ast_grep_outline", "ast_grep_replace"], replaces: "grep and sed over the source, then whole files read to see what matched", search: { verbs: ["grep", "egrep", "fgrep", "rg", "ag", "ack"], nameTool: "symbol_search", shapeTool: "ast_grep_search" } },
	// Row 2.2: the lens call that makes its situational tools callable is a tool itself, and its tag names no
	// shell command because no shell command stands in for it.
	{ work: "opening another extension's situational tools for the next turn", tools: ["pi_lens_activate_tools"], replaces: "nothing in the shell - this is the call that makes the lens tools named above callable" },
	{ work: "one symbol's source, or the shape of a module", tools: ["read_symbol", "read_enclosing", "module_report", "project_report"], replaces: "cat of a whole file and a scroll for the function inside it" },
	{ work: "what a setting resolves to, and what the types say about a file", tools: ["effective_config", "lsp_navigation", "lens_diagnostic_mark", "lens_diagnostics"], replaces: "config files read by hand, and a compile waited out to find the type error" },
	{ work: "what an earlier session of this machine decided", tools: ["vcc_recall"], replaces: "grep over the session files under ~/.pi/agent/sessions" },
	{ work: "a question put to the reader instead of written into the answer", tools: ["ask_user_question"], replaces: "a question left in the prose of a reply" },
	{ work: "naming the one tool that answers the work a run describes, and what extensions other than this unit register", tools: ["find_tool"], replaces: "nothing in the shell - this is the answer a run asks instead of walking a list of tools, and instead of reading another extension's manifest by hand" },
];

// Rows 4.4-4.5 of the-rule-check-leaves-and-the-tool-notice-is-unified: the two readings a shell step is matched
// against, taken from the rows above rather than from lists this file keeps beside them. A row carries `runs`
// when a step runs one of its programs, and `search` when a step searches with one of its verbs.
export const SHELL_PROGRAM_ROWS = TOOL_CATALOG.filter((group) => !!group.runs && group.runs.programs.length > 0);
export const SHELL_SEARCH_ROWS = TOOL_CATALOG.filter((group) => !!group.search && group.search.verbs.length > 0);
export const SHELL_SEARCH_VERBS = SHELL_SEARCH_ROWS.reduce((all: string[], group) => all.concat(group.search ? group.search.verbs : []), []);

// Row 4.3 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the places a call of this machine
// stands where a run reaches for that work. Four kinds, each read from the structure that carries it rather than
// from a list kept beside it: the base line of the standing text (the call span the script-door part names), a
// group of the catalog the finding answer ranks from, the sentence a shell step travels with (the pointer
// composed off a catalog row's own `search` pair, and the fallback that names the finding answer when the step
// found nothing - SHELL_FOUND_NOTHING_LINE and toolSentenceOf in this file), and the body of a skill whose
// procedure reaches for it (the pairing table with its body read back). A call no place carries is named in
// `uncovered` - the reading guesses no place for it.
export type CallPlace = { kind: string; detail: string };
export type CallCoverageReading = { readings: { call: string; places: CallPlace[] }[]; uncovered: string[] };

export type SurfaceAuditProblem = { source: string; message: string };
export type SurfaceAuditTool = { name: string; exposure: string; source: string; origin: string; description: string; parameters?: Record<string, unknown> };
export type SurfaceAuditSkill = { name: string; file: string; description: string; body: string; source: string; origin: string; enabled: boolean };
export type SurfaceAuditCommand = { name: string; description: string; source: string; path: string };
export type SurfaceAuditSnapshot = {
	tools?: SurfaceAuditTool[] | null;
	declaredTools?: string[] | null;
	commands?: SurfaceAuditCommand[] | null;
	skills?: SurfaceAuditSkill[] | null;
	rulesTexts?: { path: string; text: string }[];
	shapeText?: string;
	catalogGroups?: { work: string; tools: string[]; search?: { nameTool: string; shapeTool: string } }[];
	problems?: SurfaceAuditProblem[];
	reviews?: SurfaceAuditReviewInput[];
};
export type SurfaceAuditScope = "uncovered" | "all";
export type SurfaceAuditPlanOptions = { scope?: SurfaceAuditScope; reviews?: SurfaceAuditReviewInput[]; pathOptions?: SurfaceAuditPathOptions };
export type SurfaceAuditProposal = { home: string; text: string; wrote: false };
export type SurfaceAuditRow = {
	kind: "tool" | "skill";
	name: string;
	file: string;
	source: string;
	covered: boolean;
	places: CallPlace[];
	hidden: boolean;
	enabled: boolean;
	state: string;
	proposal: SurfaceAuditProposal | null;
	analysis: SurfaceAuditRuleProposal | null;
	tool?: SurfaceAuditTool;
	skill?: SurfaceAuditSkill;
};
export type SurfaceAuditCollision = { kind: string; name: string; paths: string[] };
export type SurfaceAuditPlan = {
	scope: SurfaceAuditScope;
	tools: SurfaceAuditRow[];
	skills: SurfaceAuditRow[];
	commands: SurfaceAuditCommand[];
	declaredTools: string[];
	problems: SurfaceAuditProblem[];
	collisions: SurfaceAuditCollision[];
	complete: boolean;
};

export const SURFACE_AUDIT_READER_HOME = '~/.pi/agent/AGENTS.md';
export type SurfaceAuditGraphAction = 'stand' | 'add' | 'move' | 'retire';
export type SurfaceAuditPathOptions = { resolvePath?: (path: string) => boolean; paths?: string[] };
export type SurfaceAuditGraphPlanInput = {
	item?: string; source?: string; action?: SurfaceAuditGraphAction; current?: string; target?: string; route?: string; parent?: string;
};
export type SurfaceAuditGraphPlan = {
	item: string; source: string; action: SurfaceAuditGraphAction; current: string; target: string; route: string;
	wrote: false; valid: boolean; problems: string[];
};
export type SurfaceAuditProposalInput = {
	item: string; source?: string; rule?: string; text?: string; home?: string | string[]; homes?: string[];
	placement?: string; graph?: SurfaceAuditGraphPlanInput | null; homeApproved?: boolean;
};
export type SurfaceAuditReviewInput = SurfaceAuditProposalInput & { kind?: "tool" | "skill" };
export type SurfaceAuditRuleProposal = {
	item: string; source: string; rule: string; text: string; home: string; homeAlternatives?: string[];
	placement: string; graph: SurfaceAuditGraphPlan | null; homeApproved?: boolean; wrote: false; valid: boolean; problems: string[];
};

function surfaceAuditMachineHome(home: string): boolean {
	const value = home.toLowerCase();
	return value.includes('machine_rules.md') || value.includes('machine-rules.md') || (value.includes('machine') && value.includes('rules'));
}

function surfaceAuditMinimalMachineRoute(rule: string): boolean {
	return /(audit-surface|workbench_audit|workbench audit|place-the-instruction|rule-addition)/i.test(rule) && !/(add|move|retire) +(the +)?(tool|skill) +[a-z0-9_-]+/i.test(rule);
}

function surfaceAuditPathMentioned(value: string): boolean {
	return value.includes('SKILL.md') || value.startsWith('/') || value.startsWith('~') || value.startsWith('./') || value.includes('/');
}

function surfaceAuditPathResolved(value: string, options: SurfaceAuditPathOptions): boolean {
	try {
		if (options.resolvePath) return options.resolvePath(value);
		if (options.paths) return options.paths.some((path) => surfaceAuditSameFile(path, value));
		const candidate = value.startsWith('~/') ? join(homedir(), value.slice(2)) : value;
		return existsSync(candidate);
	} catch { return false; }
}

function surfaceAuditPathProblem(value: string, options: SurfaceAuditPathOptions): string | null {
	return surfaceAuditPathMentioned(value) && !surfaceAuditPathResolved(value, options) ? 'unresolved path: ' + value : null;
}

export function validateSurfaceAuditGraphPlan(plan: SurfaceAuditGraphPlan, options: SurfaceAuditPathOptions = {}): string[] {
	const problems: string[] = [];
	if (!plan.item.trim()) problems.push('graph item is missing');
	if (!plan.source.trim()) problems.push('graph item source is missing');
	if (!['stand', 'add', 'move', 'retire'].includes(plan.action)) problems.push('graph action is invalid: ' + plan.action);
	if (['add', 'move', 'retire'].includes(plan.action) && !plan.target.trim()) problems.push('graph target or parent is missing');
	if (['move', 'retire'].includes(plan.action) && !plan.route.trim()) problems.push('graph route to move or retire is missing');
	for (const value of [plan.current, plan.target, plan.route]) {
		const problem = surfaceAuditPathProblem(value, options);
		if (problem) problems.push(problem);
	}
	return problems;
}

export function surfaceAuditGraphPlanOf(input: SurfaceAuditGraphPlanInput = {}, options: SurfaceAuditPathOptions = {}): SurfaceAuditGraphPlan {
	const current = String(input.current || input.route || '');
	const plan: SurfaceAuditGraphPlan = {
		item: String(input.item || ''), source: String(input.source || ''), action: input.action || 'stand',
		current, target: String(input.target || input.parent || ''), route: String(input.route || current),
		wrote: false, valid: true, problems: [],
	};
	const problems = validateSurfaceAuditGraphPlan(plan, options);
	return { ...plan, valid: problems.length === 0, problems };
}

export function validateSurfaceAuditProposal(proposal: SurfaceAuditRuleProposal, options: SurfaceAuditPathOptions = {}): string[] {
	const problems: string[] = [];
	if (!proposal.item.trim()) problems.push('proposal item is missing');
	if (!proposal.source.trim()) problems.push('proposal item source is missing');
	if ((proposal.homeAlternatives || []).length > 1) problems.push('ambiguous homes: ' + (proposal.homeAlternatives || []).join(' | '));
	if (!proposal.home.trim()) problems.push('proposal home is missing');
	if (surfaceAuditMachineHome(proposal.home) && !proposal.homeApproved && !surfaceAuditMinimalMachineRoute(proposal.rule)) problems.push('machine rules may carry only a minimal audit or rule-addition route');
	if (!proposal.rule.trim()) problems.push('proposal English rule text is missing');
	else if (carriesNonLatinScript(proposal.rule) || !/[A-Za-z]/.test(proposal.rule)) problems.push('proposal rule text must be English');
	if (!proposal.placement.trim()) problems.push('proposal placement is missing');
	const placementProblem = surfaceAuditPathProblem(proposal.placement, options);
	if (placementProblem) problems.push(placementProblem);
	if (proposal.graph) problems.push(...validateSurfaceAuditGraphPlan(proposal.graph, options).map((problem) => 'graph: ' + problem));
	return problems;
}

export function surfaceAuditProposalOf(input: SurfaceAuditProposalInput, options: SurfaceAuditPathOptions = {}): SurfaceAuditRuleProposal {
	const alternatives = input.homes || (Array.isArray(input.home) ? input.home : [input.home === undefined ? SURFACE_AUDIT_READER_HOME : input.home]);
	const graph = input.graph ? surfaceAuditGraphPlanOf({ ...input.graph, item: input.graph.item || input.item, source: input.graph.source || input.source }, options) : null;
	const proposal: SurfaceAuditRuleProposal = {
		item: String(input.item || ''), source: String(input.source || ''), rule: String(input.rule || input.text || ''),
		text: String(input.rule || input.text || ''), home: alternatives.length === 1 ? String(alternatives[0] || '') : '',
		homeAlternatives: alternatives.map(String), homeApproved: Boolean(input.homeApproved), placement: String(input.placement || ''), graph, wrote: false, valid: true, problems: [],
	};
	const problems = validateSurfaceAuditProposal(proposal, options);
	return { ...proposal, valid: problems.length === 0, problems };
}

export function renderSurfaceAuditGraphPlan(plan: SurfaceAuditGraphPlan): string {
	if (!plan.valid) return 'graph ' + (plan.item || 'unknown') + ' invalid: ' + plan.problems.join('; ') + '; wrote false';
	return 'graph ' + plan.item + ' [' + plan.source + ']: ' + plan.action + '; current ' + plan.current + '; target ' + plan.target + '; route ' + plan.route + '; wrote false';
}

export function renderSurfaceAuditProposal(proposal: SurfaceAuditRuleProposal): string {
	if (!proposal.valid) return 'proposal ' + (proposal.item || 'unknown') + ' invalid: ' + proposal.problems.join('; ') + '; wrote false';
	const graph = proposal.graph ? '; ' + renderSurfaceAuditGraphPlan(proposal.graph) : '';
	return 'proposal ' + proposal.item + ' [' + proposal.source + ']: ' + proposal.rule + '; home ' + proposal.home + '; placement ' + proposal.placement + graph + '; wrote false';
}

export type SurfaceAuditVariantId = 'agent' | 'reader';
export type SurfaceAuditVariant = { id: SurfaceAuditVariantId; proposal: SurfaceAuditRuleProposal };
export type SurfaceAuditVariantsInput = {
	item: string; agent: SurfaceAuditProposalInput; reader?: SurfaceAuditProposalInput;
	selected?: SurfaceAuditVariantId | null; approved?: boolean;
};
export type SurfaceAuditVariantSelection = {
	item: string; variants: SurfaceAuditVariant[]; selected: SurfaceAuditVariantId | null; selectedPlacement: string;
	approvalRequired: boolean; differs: boolean; approved: boolean; wrote: false; valid: boolean; problems: string[];
};

export function surfaceAuditVariantsOf(input: SurfaceAuditVariantsInput, options: SurfaceAuditPathOptions = {}): SurfaceAuditVariantSelection {
	const agent = surfaceAuditProposalOf({ ...input.agent, item: input.agent.item || input.item }, options);
	const reader = input.reader ? surfaceAuditProposalOf({ ...input.reader, item: input.reader.item || input.item }, options) : null;
	const variants: SurfaceAuditVariant[] = reader ? [{ id: 'agent', proposal: agent }, { id: 'reader', proposal: reader }] : [{ id: 'agent', proposal: agent }];
	const problems = [...agent.problems.map((problem) => 'agent: ' + problem), ...(reader ? reader.problems.map((problem) => 'reader: ' + problem) : [])];
	const differs = reader ? agent.item !== reader.item || agent.source !== reader.source || agent.rule !== reader.rule || agent.home !== reader.home || JSON.stringify(agent.homeAlternatives) !== JSON.stringify(reader.homeAlternatives) || agent.homeApproved !== reader.homeApproved || agent.placement !== reader.placement || JSON.stringify(agent.graph) !== JSON.stringify(reader.graph) : false;
	const approvalRequired = Boolean(reader && differs && !input.approved);
	if (input.selected && !input.approved) problems.push('variant selection requires reader approval');
	if (input.approved && input.selected && (!reader || !differs)) problems.push('selected variant is not a differing reader alternative');
	const selected = input.approved && input.selected && reader && differs ? input.selected : null;
	const selectedVariant = selected ? variants.find((variant) => variant.id === selected) : null;
	const valid = problems.length === 0 && variants.every((variant) => variant.proposal.valid);
	return { item: input.item, variants, selected, selectedPlacement: selectedVariant ? selectedVariant.proposal.placement : '', approvalRequired, differs, approved: Boolean(input.approved), wrote: false, valid, problems };
}

export function renderSurfaceAuditVariants(selection: SurfaceAuditVariantSelection): string {
	const lines = selection.variants.map((variant) => 'variant ' + variant.id + ': ' + renderSurfaceAuditProposal(variant.proposal));
	if (selection.selected) lines.push('selected ' + selection.selected + '; placement ' + selection.selectedPlacement + '; wrote false');
	else if (selection.differs) lines.push('selection: explicit reader selection and approval required; wrote false');
	else lines.push('selection: no differing reader alternative; wrote false');
	if (selection.problems.length > 0) lines.push('problems: ' + selection.problems.join('; '));
	return lines.join(String.fromCharCode(10));
}

function surfaceAuditCanonical(path: string): string {
	let value = String(path || "").replace(/\\/g, "/").trim();
	while (value.startsWith("./")) value = value.slice(2);
	return value.replace(/\/+$/, "");
}

function surfaceAuditSameFile(left: string, right: string): boolean {
	const a = surfaceAuditCanonical(left);
	const b = surfaceAuditCanonical(right);
	return a !== "" && b !== "" && a === b;
}

function surfaceAuditResolveSkills(reference: string, skills: SurfaceAuditSkill[]): SurfaceAuditSkill[] {
	const named = surfaceAuditCanonical(reference);
	if (named === "" || named === "SKILL.md") return [];
	const exact = skills.filter((skill) => surfaceAuditSameFile(skill.file, named));
	if (exact.length > 0) return exact;
	const parts = named.split("/");
	const tail = parts.slice(-2).join("/");
	if (tail === "SKILL.md") return [];
	return skills.filter((skill) => surfaceAuditCanonical(skill.file).endsWith("/" + tail));
}

function surfaceAuditSkillReferences(text: string): string[] {
	const found = String(text || "").match(/[A-Za-z0-9._~/-]*SKILL\.md/g) || [];
	return [...new Set(found)];
}

function surfaceAuditMark(row: SurfaceAuditRow, place: CallPlace): void {
	row.covered = true;
	if (!row.places.some((held) => held.kind === place.kind && held.detail === place.detail)) row.places.push(place);
}

function surfaceAuditCollisionsOf(tools: SurfaceAuditTool[], skills: SurfaceAuditSkill[]): SurfaceAuditCollision[] {
	const collisions: SurfaceAuditCollision[] = [];
	const groups = new Map<string, { kind: string; name: string; paths: string[] }>();
	for (const skill of skills) {
		const key = "name:" + skill.name;
		const held = groups.get(key) || { kind: "skill-name", name: skill.name, paths: [] };
		held.paths.push(skill.file);
		groups.set(key, held);
	}
	for (const tool of tools) {
		const key = "tool:" + tool.name;
		const held = groups.get(key) || { kind: "tool-name", name: tool.name, paths: [] };
		held.paths.push(tool.origin || tool.source);
		groups.set(key, held);
	}
	for (const held of groups.values()) {
		if (held.paths.length > 1 && (held.kind === "skill-name" || held.kind === "tool-name")) collisions.push(held);
	}
	const files = new Map<string, string[]>();
	for (const skill of skills) {
		const key = surfaceAuditCanonical(skill.file);
		files.set(key, (files.get(key) || []).concat(skill.name));
	}
	for (const [file, names] of files) if (names.length > 1) collisions.push({ kind: "skill-file", name: file, paths: names });
	return collisions;
}

function surfaceAuditReviewForRow(row: SurfaceAuditRow, reviews: SurfaceAuditReviewInput[], scope: SurfaceAuditScope, options: SurfaceAuditPathOptions): SurfaceAuditRuleProposal | null {
	if (scope === "uncovered" && row.covered) return null;
	const supplied = reviews.find((review) => review.item === row.name && (!review.kind || review.kind === row.kind));
	if (!supplied && scope === "uncovered" && (row.hidden || !row.enabled)) return null;
	if (supplied) return surfaceAuditProposalOf({ ...supplied, item: row.name, source: row.source }, options);
	const current = row.places.length > 0 ? row.places.map((place) => place.kind + " (" + place.detail + ")").join("; ") : (row.file || "gap");
	const stands = row.covered || row.hidden || !row.enabled;
	const placement = stands ? current : row.kind === "tool" ? "a catalog group or an entry skill" : "an entry skill route or a skill command";
	const action = stands ? "stand" : "add";
	const rule = stands ? "Keep " + row.name + " at its current placement." : "Add " + row.name + " through " + placement + ".";
	return surfaceAuditProposalOf({ item: row.name, source: row.source, rule, placement, graph: { action, current: stands ? current : "gap", target: placement, route: current } }, options);
}

// Pure reading of the installed surface. It never reads a file and never writes a route: the caller supplies
// the host inventory and the files it read. A missing inventory is a problem, not an empty successful audit.
export function surfaceAuditPlanOf(snapshot: SurfaceAuditSnapshot = {}, options: SurfaceAuditScope | SurfaceAuditPlanOptions = "uncovered"): SurfaceAuditPlan {
	const scope = typeof options === "string" ? options : (options.scope || "uncovered");
	const suppliedReviews = (snapshot.reviews || []).concat(typeof options === "object" && options.reviews ? options.reviews : []);
	const pathOptions: SurfaceAuditPathOptions = typeof options === "object" && options.pathOptions ? options.pathOptions : { resolvePath: () => true };
	const problems: SurfaceAuditProblem[] = [];
	const problemKeys = new Set<string>();
	const addProblem = (source: string, message: string) => {
		const key = source + "\u0000" + message;
		if (problemKeys.has(key)) return;
		problemKeys.add(key);
		problems.push({ source, message });
	};
	for (const problem of snapshot.problems || []) addProblem(String(problem.source || "inventory"), String(problem.message || "unknown problem"));
	if (!Array.isArray(snapshot.tools)) addProblem("pi.getAllTools", "tool inventory is unavailable");
	if (!Array.isArray(snapshot.commands)) addProblem("pi.getCommands", "command inventory is unavailable");
	if (!Array.isArray(snapshot.skills)) addProblem("skill files", "skill inventory is unavailable");
	if (!Array.isArray(snapshot.declaredTools)) addProblem("pi.getActiveTools", "active tool inventory is unavailable");
	const tools = Array.isArray(snapshot.tools) ? snapshot.tools : [];
	const skills = Array.isArray(snapshot.skills) ? snapshot.skills : [];
	const commands = Array.isArray(snapshot.commands) ? snapshot.commands : [];
	const rulesTexts = Array.isArray(snapshot.rulesTexts) ? snapshot.rulesTexts : [];
	const collisions = surfaceAuditCollisionsOf(tools, skills);
	const skillRows: SurfaceAuditRow[] = skills.map((skill) => ({
		kind: "skill", name: skill.name, file: skill.file, source: skill.source,
		covered: false, places: [], hidden: false, enabled: skill.enabled !== false, state: skill.enabled === false ? "disabled" : "enabled", proposal: null, analysis: null, skill,
	}));
	const declaredTools = Array.isArray(snapshot.declaredTools) ? snapshot.declaredTools.map(String) : null;
	const toolRows: SurfaceAuditRow[] = tools.map((tool) => {
		const exposure = String(tool.exposure || "unknown");
		const state = exposure === "direct" ? (declaredTools && declaredTools.includes(tool.name) ? "active" : declaredTools ? "inactive" : "direct") : exposure;
		return {
			kind: "tool", name: tool.name, file: tool.origin || tool.source, source: tool.source,
			covered: false, places: [], hidden: exposure === "hidden", enabled: true, state, proposal: null, analysis: null, tool,
		};
	});
	const entryFiles = new Set<string>();

	// A skill command is a route only when its command or its source path identifies this skill file. A bare
	// name with two files is a collision, not permission to mark both covered.
	for (const row of skillRows) {
		const matches = commands.filter((command) => command.source === "skill" &&
			(command.name === "skill:" + row.name || surfaceAuditSameFile(command.path, row.file)));
		if (matches.length === 0) continue;
		const pathMatches = matches.filter((command) => surfaceAuditSameFile(command.path, row.file));
		const sameName = skills.filter((skill) => skill.name === row.name);
		if (pathMatches.length > 0 || sameName.length === 1) {
			surfaceAuditMark(row, { kind: "a skill command", detail: matches[0].name });
		} else {
			collisions.push({ kind: "skill-command", name: row.name, paths: matches.map((command) => command.path) });
		}
	}

	// Rules routes and entry-skill references are followed to a fixed point. The body is read only after the
	// skill is reached by an entry route; a leaf is not promoted to an entry merely because it exists.
	const listed = skills.map((skill) => ({ name: skill.name, file: skill.file, characters: skill.body.length, description: skill.description }));
	for (const rules of rulesTexts) {
		for (const route of skillRoutesOf(rules.text, listed)) {
			const targets = surfaceAuditResolveSkills(route.named, skills);
			if (!route.holds || targets.length === 0) {
				addProblem(rules.path, "dangling skill route: " + route.line);
				continue;
			}
			if (targets.length > 1) {
				collisions.push({ kind: "skill-route", name: route.named, paths: targets.map((skill) => skill.file) });
				continue;
			}
			const target = targets[0];
			const row = skillRows.find((candidate) => candidate.skill === target);
			if (row) surfaceAuditMark(row, { kind: "a rules route", detail: rules.path + ": " + route.line });
			entryFiles.add(surfaceAuditCanonical(target.file));
		}
	}
	let changed = true;
	while (changed) {
		changed = false;
		for (const row of skillRows) {
			if (!row.skill || row.enabled === false || !entryFiles.has(surfaceAuditCanonical(row.file))) continue;
			for (const reference of surfaceAuditSkillReferences(row.skill.body)) {
				const targets = surfaceAuditResolveSkills(reference, skills);
				if (targets.length === 0) {
					addProblem(row.file, "entry skill names a skill file that is not held: " + reference);
					continue;
				}
				if (targets.length > 1) {
					collisions.push({ kind: "skill-reference", name: reference, paths: targets.map((skill) => skill.file) });
					continue;
				}
				const target = targets[0];
				const targetRow = skillRows.find((candidate) => candidate.skill === target);
				if (targetRow) surfaceAuditMark(targetRow, { kind: "an entry skill names this file", detail: row.name });
				if (!entryFiles.has(surfaceAuditCanonical(target.file))) {
					entryFiles.add(surfaceAuditCanonical(target.file));
					changed = true;
				}
			}
		}
	}

	const coverage = callCoverageReadingOf(tools.map((tool) => tool.name), {
		shapeText: snapshot.shapeText || rulesTexts.map((rules) => rules.text).join("\n"),
		bodies: skills.filter((skill) => skill.enabled !== false).map((skill) => ({ skill: skill.name, text: skill.body })),
		commands,
		catalogGroups: snapshot.catalogGroups,
	});
	const readings = new Map(coverage.readings.map((reading) => [reading.call, reading.places]));
	for (const row of toolRows) {
		const places = readings.get(row.name) || [];
		for (const place of places) surfaceAuditMark(row, place);
		if (!row.covered && !row.hidden) {
			row.proposal = { home: "a catalog group or an entry skill", text: "Add " + row.name + " to a catalog group, or name the call in an entry skill body.", wrote: false };
		}
	}
	for (const row of toolRows.concat(skillRows)) row.analysis = surfaceAuditReviewForRow(row, suppliedReviews, scope, pathOptions);
	for (const row of skillRows) {
		if (row.covered || row.hidden || !row.enabled) continue;
		row.proposal = { home: "an entry skill route or a skill command", text: "Add " + row.file + " to an entry skill route, or load /skill:" + row.name + ".", wrote: false };
	}
	return {
		scope, tools: toolRows, skills: skillRows, commands, declaredTools: declaredTools || [],
		problems, collisions, complete: problems.length === 0 && collisions.length === 0,
	};
}

export function renderSurfaceAuditPlan(plan: SurfaceAuditPlan): string {
	const lines = ["workbench audit" + (plan.scope === "all" ? " force" : "") + ": " + (plan.complete ? "complete" : "incomplete"),
		...(plan.scope === "all" ? ["scope: all (force); covered and uncovered items"] : []),
		"tools: " + plan.tools.length + "; skills: " + plan.skills.length + "; commands: " + plan.commands.length];
	for (const problem of plan.problems) lines.push("problem " + problem.source + ": " + problem.message);
	for (const collision of plan.collisions) lines.push("collision " + collision.kind + " " + collision.name + ": " + collision.paths.join(" | "));
	for (const row of plan.tools.concat(plan.skills)) {
		const state = row.covered ? "covered by " + row.places.map((place) => place.kind + " (" + place.detail + ")").join("; ") : "gap";
		const hidden = row.hidden ? "; hidden" : "";
		const exposure = row.kind === "tool" && !row.hidden ? "; state " + row.state : "";
		const enabled = row.enabled === false ? "; disabled" : "";
		const proposal = row.analysis ? " -> " + renderSurfaceAuditProposal(row.analysis) : row.proposal ? " -> " + row.proposal.text : "";
		lines.push(row.kind + " " + row.name + " [" + row.source + (row.file ? "; " + row.file : "") + "]: " + state + hidden + exposure + enabled + proposal);
	}
	return lines.join("\n");
}

type SurfaceAuditDeclaration = { source: string; scope: "user" | "project"; settingsPath: string; filters?: Record<string, unknown> };

function surfaceAuditMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

function surfaceAuditReadJson(path: string, problems: SurfaceAuditProblem[]): any {
	try {
		return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
	} catch (error) {
		if ((error as { code?: string }).code === "ENOENT") return null;
		problems.push({ source: path, message: surfaceAuditMessage(error) });
		return null;
	}
}

function surfaceAuditSkillMetadata(text: string, file: string): { name: string; description: string; body: string; disable: boolean } | null {
	let front = "";
	let body = text;
	if (text.startsWith("---")) {
		const end = text.indexOf("\n---", 3);
		if (end < 0) return null;
		front = text.slice(3, end);
		body = text.slice(end + 4).trim();
	}
	const descriptionMatch = front.match(/^description:[ \t]*(.*)$/m);
	if (!descriptionMatch) return null;
	let description = descriptionMatch[1].trim();
	if (/^[|>]/.test(description)) {
		const rest = front.slice(front.indexOf(descriptionMatch[0]) + descriptionMatch[0].length);
		const folded = rest.split(/\r?\n/).filter((line) => /^[ \t]+\S/.test(line)).map((line) => line.trim()).join(" ");
		if (folded !== "") description = folded;
	}
	if (description === "") return null;
	const clean = (value: string) => value.trim().replace(/^(["'])(.*)\1$/, "$2");
	description = clean(description);
	const nameMatch = front.match(/^name:[ \t]*(.*)$/m);
	const name = nameMatch ? clean(nameMatch[1]) : basename(dirname(file));
	if (name === "") return null;
	return { name, description, body, disable: /^disable-model-invocation:[ \t]*true\s*$/m.test(front) };
}

function surfaceAuditFilesAt(path: string, problems: SurfaceAuditProblem[], includeRootFiles = true): string[] {
	let stats;
	try { stats = statSync(path); } catch (error) {
		problems.push({ source: path, message: surfaceAuditMessage(error) });
		return [];
	}
	if (stats.isFile()) return path.endsWith(".md") ? [path] : [];
	if (!stats.isDirectory()) return [];
	const files: string[] = [];
	const walk = (dir: string, includeFiles: boolean) => {
		let names: string[];
		try { names = readdirSync(dir).sort(); } catch (error) {
			problems.push({ source: dir, message: surfaceAuditMessage(error) });
			return;
		}
		const skill = join(dir, "SKILL.md");
		if (existsSync(skill)) {
			try { if (statSync(skill).isFile()) { files.push(skill); return; } } catch { /* the entry loop reports what it can read */ }
		}
		for (const name of names) {
			if (name.startsWith(".") || name === "node_modules") continue;
			const full = join(dir, name);
			let entryStats;
			try { entryStats = statSync(full); } catch (error) {
				problems.push({ source: full, message: surfaceAuditMessage(error) });
				continue;
			}
			if (entryStats.isDirectory()) walk(full, false);
			else if (entryStats.isFile() && includeFiles && name.endsWith(".md")) files.push(full);
		}
	};
	walk(path, includeRootFiles);
	return files;
}

function surfaceAuditAddSkillFiles(
	files: string[], source: string, origin: string, enabled: boolean | Set<string>,
	problems: SurfaceAuditProblem[], seen: Map<string, SurfaceAuditSkill>,
): void {
	for (const file of files) {
		const key = surfaceAuditCanonical(file);
		let real = key;
		try { real = surfaceAuditCanonical(realpathSync(file)); } catch { /* the original path is the key when realpath is unavailable */ }
		const prior = seen.get(real);
		const isEnabled = typeof enabled === "boolean" ? enabled : enabled.has(surfaceAuditCanonical(file));
		if (prior) {
			if (isEnabled) prior.enabled = true;
			continue;
		}
		let text: string;
		try { text = readFileSync(file, "utf8"); } catch (error) {
			problems.push({ source: file, message: surfaceAuditMessage(error) });
			continue;
		}
		const metadata = surfaceAuditSkillMetadata(text, file);
		if (!metadata) {
			problems.push({ source: file, message: "not a loadable skill: frontmatter description is required" });
			continue;
		}
		seen.set(real, {
			name: metadata.name, file, description: metadata.description, body: metadata.body,
			source, origin, enabled: isEnabled,
		});
	}
}

function surfaceAuditSettingsAt(path: string, scope: "user" | "project", problems: SurfaceAuditProblem[]): { declarations: SurfaceAuditDeclaration[]; skillPaths: string[] } {
	const raw = surfaceAuditReadJson(path, problems);
	if (!raw || typeof raw !== "object") return { declarations: [], skillPaths: [] };
	const declarations: SurfaceAuditDeclaration[] = [];
	if (raw.packages !== undefined && !Array.isArray(raw.packages)) problems.push({ source: path, message: "packages is not an array" });
	for (const entry of Array.isArray(raw.packages) ? raw.packages : []) {
		if (typeof entry === "string") declarations.push({ source: entry, scope, settingsPath: path });
		else if (entry && typeof entry === "object" && typeof entry.source === "string") declarations.push({ source: entry.source, scope, settingsPath: path, filters: entry as Record<string, unknown> });
		else problems.push({ source: path, message: "package declaration has no string source" });
	}
	const skillPaths = Array.isArray(raw.skills) ? raw.skills.filter((entry: unknown): entry is string => typeof entry === "string") : [];
	return { declarations, skillPaths };
}

function surfaceAuditLocalPath(value: string, base: string, home = homedir()): string {
	let path = String(value || "").trim();
	if (path === "~") path = home;
	else if (path.startsWith("~/")) path = join(home, path.slice(2));
	return isAbsolute(path) ? path : resolve(base, path);
}

function surfaceAuditNpmName(source: string): string {
	const spec = source.slice(4).trim();
	if (spec.startsWith("@")) {
		const slash = spec.indexOf("/");
		const at = spec.indexOf("@", slash < 0 ? 0 : slash);
		return at < 0 ? spec : spec.slice(0, at);
	}
	const at = spec.indexOf("@");
	return at < 0 ? spec : spec.slice(0, at);
}

function surfaceAuditDeclarationDir(declaration: SurfaceAuditDeclaration, agentHome: string, cwd: string, problems: SurfaceAuditProblem[], home = homedir()): string | null {
	const source = declaration.source.trim();
	const base = declaration.scope === "project" ? cwd : agentHome;
	let directory = "";
	if (source.startsWith("npm:")) {
		const name = surfaceAuditNpmName(source);
		if (name === "") problems.push({ source: declaration.settingsPath, message: "npm package has no name: " + source });
		else directory = declaration.scope === "project" ? join(cwd, ".pi", "npm", "node_modules", name) : join(agentHome, "npm", "node_modules", name);
	} else if (source.startsWith("git:")) {
		let rest = source.slice(4).trim().replace(/^https?:\/\//, "").replace(/^git@/, "").replace(":", "/");
		const parts = rest.split("/").filter(Boolean);
		const host = parts.shift() || "";
		const repository = parts.join("/").replace(/\.git$/, "");
		if (!host || !repository) problems.push({ source: declaration.settingsPath, message: "cannot resolve git package: " + source });
		else directory = declaration.scope === "project" ? join(cwd, ".pi", "git", host, repository) : join(agentHome, "git", host, repository);
	} else {
		directory = surfaceAuditLocalPath(source, base, home);
	}
	if (directory === "") return null;
	if (!existsSync(directory)) {
		problems.push({ source: declaration.settingsPath, message: "declared package is not installed: " + source + " (" + directory + ")" });
		return null;
	}
	return directory;
}

function surfaceAuditPatternPaths(pattern: string, baseDir: string, cache: Map<string, Set<string>>): Set<string> {
	const key = surfaceAuditCanonical(baseDir) + "\u0000" + pattern;
	const prior = cache.get(key);
	if (prior) return prior;
	const matches = new Set<string>();
	const normalized = pattern.replace(/\\/g, "/");
	const variants = [normalized];
	if (!isAbsolute(normalized) && !normalized.startsWith("**/")) variants.push("**/" + normalized);
	for (const variant of variants) {
		let found: string[];
		try { found = globSync(variant, { cwd: baseDir }); } catch { continue; }
		for (const match of found) {
			const absolute = resolve(baseDir, match);
			const rel = relative(baseDir, absolute);
			if (rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))) matches.add(surfaceAuditCanonical(absolute));
		}
	}
	cache.set(key, matches);
	return matches;
}

function surfaceAuditPatternMatches(file: string, pattern: string, baseDir: string, cache: Map<string, Set<string>>): boolean {
	const fileKey = surfaceAuditCanonical(file);
	for (const match of surfaceAuditPatternPaths(pattern, baseDir, cache)) {
		if (match === fileKey) return true;
		try { if (statSync(match).isDirectory() && fileKey.startsWith(match + "/")) return true; } catch { /* a vanished match cannot cover a file */ }
	}
	return false;
}

function surfaceAuditExactMatch(file: string, pattern: string, baseDir: string): boolean {
	const normalized = pattern.replace(/^\.\//, "").replace(/\\/g, "/");
	const rel = relative(baseDir, file).replace(/\\/g, "/");
	const absolute = surfaceAuditCanonical(file);
	if (normalized === rel || normalized === absolute) return true;
	if (basename(file) === "SKILL.md") {
		const parent = relative(baseDir, dirname(file)).replace(/\\/g, "/");
		return normalized === parent || normalized === surfaceAuditCanonical(dirname(file));
	}
	return false;
}

function surfaceAuditApplyPatterns(files: string[], patterns: string[], baseDir: string): Set<string> {
	if (patterns.length === 0) return new Set<string>();
	const includes: string[] = [];
	const excludes: string[] = [];
	const forceIncludes: string[] = [];
	const forceExcludes: string[] = [];
	for (const pattern of patterns) {
		if (pattern.startsWith("+")) forceIncludes.push(pattern.slice(1));
		else if (pattern.startsWith("-")) forceExcludes.push(pattern.slice(1));
		else if (pattern.startsWith("!")) excludes.push(pattern.slice(1));
		else includes.push(pattern);
	}
	const cache = new Map<string, Set<string>>();
	const matches = (file: string, list: string[]) => list.some((pattern) => surfaceAuditPatternMatches(file, pattern, baseDir, cache));
	let result = files.filter((file) => includes.length === 0 || matches(file, includes));
	result = result.filter((file) => !matches(file, excludes));
	for (const file of files) {
		if (!result.some((held) => surfaceAuditSameFile(held, file)) && forceIncludes.some((pattern) => surfaceAuditExactMatch(file, pattern, baseDir))) result.push(file);
	}
	result = result.filter((file) => !forceExcludes.some((pattern) => surfaceAuditExactMatch(file, pattern, baseDir)));
	return new Set(result.map((file) => surfaceAuditCanonical(file)));
}

function surfaceAuditCollectPackage(declaration: SurfaceAuditDeclaration, directory: string, problems: SurfaceAuditProblem[], seen: Map<string, SurfaceAuditSkill>): void {
	let manifest: any = null;
	const manifestPath = join(directory, "package.json");
	try { manifest = JSON.parse(readFileSync(manifestPath, "utf8").replace(/^\uFEFF/, "")); } catch (error) {
		if ((error as { code?: string }).code !== "ENOENT") problems.push({ source: manifestPath, message: surfaceAuditMessage(error) });
	}
	const pi = manifest && typeof manifest.pi === "object" && manifest.pi !== null ? manifest.pi : {};
	const fields = ["extensions", "skills", "prompts", "themes"];
	const hasManifest = fields.some((field) => Array.isArray(pi[field]));
	let candidates: string[] = [];
	let enabled = new Set<string>();
	if (hasManifest) {
		if (Array.isArray(pi.skills)) {
			const entries = pi.skills.filter((entry: unknown): entry is string => typeof entry === "string");
			const sources = entries.filter((entry: string) => !/^[!+-]/.test(entry));
			const overrides = entries.filter((entry: string) => /^[!+-]/.test(entry));
			const resolved: string[] = [];
			const cache = new Map<string, Set<string>>();
			for (const entry of sources) {
				if (entry.includes("*") || entry.includes("?")) {
					for (const match of surfaceAuditPatternPaths(entry, directory, cache)) resolved.push(match);
				} else resolved.push(resolve(directory, entry));
			}
			for (const entry of resolved) candidates.push(...surfaceAuditFilesAt(entry, problems, true));
			enabled = overrides.length > 0 ? surfaceAuditApplyPatterns(candidates, overrides, directory) : new Set(candidates.map((file) => surfaceAuditCanonical(file)));
		}
	} else {
		const conventional = join(directory, "skills");
		if (existsSync(conventional)) candidates = surfaceAuditFilesAt(conventional, problems, true);
		enabled = new Set(candidates.map((file) => surfaceAuditCanonical(file)));
	}
	const filters = declaration.filters;
	if (filters) {
		const patterns = Array.isArray(filters.skills) ? filters.skills.filter((entry): entry is string => typeof entry === "string") : null;
		if (filters.autoload === false) enabled = patterns ? surfaceAuditApplyPatterns(candidates, patterns, directory) : new Set<string>();
		else if (patterns) enabled = surfaceAuditApplyPatterns(candidates, patterns, directory);
	}
	surfaceAuditAddSkillFiles(candidates, "package", declaration.source, enabled, problems, seen);
}

function surfaceAuditHostTool(tool: any): SurfaceAuditTool {
	const info = tool && tool.sourceInfo ? tool.sourceInfo : {};
	return {
		name: String((tool && tool.name) || ""),
		exposure: String((tool && tool.exposure) || ""),
		source: String(info.source || (tool && tool.source) || "unknown"),
		origin: String(info.path || (tool && tool.source) || ""),
		description: String((tool && tool.description) || ""),
		parameters: tool && tool.parameters && typeof tool.parameters === "object" ? tool.parameters : undefined,
	};
}

export async function collectSurfaceAuditSnapshot(deps: Deps, pi: any): Promise<SurfaceAuditSnapshot> {
	const problems: SurfaceAuditProblem[] = [];
	let tools: SurfaceAuditTool[] | null = null;
	let declaredTools: string[] | null = null;
	let commands: SurfaceAuditCommand[] | null = null;
	const host = pi || {};
	try {
		let all: any[] | null = null;
		if (typeof host.getAllTools === "function") all = await host.getAllTools();
		if (!Array.isArray(all) && typeof deps.sessionToolInventory === "function") {
			const inventory = deps.sessionToolInventory();
			if (inventory && Array.isArray(inventory.registered)) all = inventory.registered;
			if (inventory && Array.isArray(inventory.declared)) declaredTools = inventory.declared.map(String);
		}
		if (!Array.isArray(all)) throw new Error("getAllTools and sessionToolInventory answered no registered tools");
		tools = all.map(surfaceAuditHostTool);
	} catch (error) {
		tools = null;
		problems.push({ source: "pi.getAllTools", message: surfaceAuditMessage(error) });
	}
	try {
		let declared = declaredTools;
		if (!Array.isArray(declared) && typeof host.getActiveTools === "function") declared = await host.getActiveTools();
		if (!Array.isArray(declared)) throw new Error("getActiveTools and sessionToolInventory answered no declared tools");
		declaredTools = declared.map(String);
	} catch (error) {
		declaredTools = null;
		problems.push({ source: "pi.getActiveTools", message: surfaceAuditMessage(error) });
	}
	try {
		if (typeof host.getCommands !== "function") throw new Error("getCommands is not available");
		const values = await host.getCommands();
		if (!Array.isArray(values)) throw new Error("getCommands answered no array");
		commands = values.map((command: any) => ({
			name: String(command && command.name || ""),
			description: String(command && command.description || ""),
			source: String(command && command.source || ""),
			path: String(command && command.sourceInfo && command.sourceInfo.path || ""),
		}));
	} catch (error) {
		commands = null;
		problems.push({ source: "pi.getCommands", message: surfaceAuditMessage(error) });
	}

	const seen = new Map<string, SurfaceAuditSkill>();
	let agentHome = "";
	let cwd = "";
	let sourceRoot = "";
	const home = typeof deps.homeDir === "function" ? String(deps.homeDir()) : homedir();
	try { agentHome = String(deps.agentHome()); cwd = String(deps.cwd()); } catch (error) {
		problems.push({ source: "paths", message: surfaceAuditMessage(error) });
	}
	try { sourceRoot = String(deps.sourceRoot()); } catch { /* the agent home and cwd still stand */ }
	const addRoot = (path: string, source: string, origin: string) => {
		if (!existsSync(path)) return;
		const files = surfaceAuditFilesAt(path, problems, true);
		surfaceAuditAddSkillFiles(files, source, origin, true, problems, seen);
	};
	try {
		addRoot(join(agentHome, "skills"), "user", "agent home skills");
		addRoot(join(cwd, ".pi", "skills"), "project", "project skills");
		addRoot(join(cwd, ".agents", "skills"), "project", "project agent skills");
		addRoot(join(home, ".agents", "skills"), "user", "home agent skills");
		if (sourceRoot) {
			addRoot(join(sourceRoot, "skills"), "path", "workbench source skills");
			addRoot(join(sourceRoot, ".agents", "skills"), "path", "workbench source agent skills");
		}
		let parent = dirname(cwd);
		while (parent !== cwd && parent !== dirname(parent)) {
			if (sourceRoot && parent === sourceRoot) break;
			if (existsSync(join(parent, ".git"))) break;
			const candidate = join(parent, ".agents", "skills");
			if (existsSync(candidate)) addRoot(candidate, "project", "ancestor agent skills");
			parent = dirname(parent);
		}
		for (const scope of ["user", "project"] as const) {
			const settingsPath = scope === "user" ? join(agentHome, "settings.json") : join(cwd, ".pi", "settings.json");
			const settings = surfaceAuditSettingsAt(settingsPath, scope, problems);
			for (const skillPath of settings.skillPaths) {
				const resolved = surfaceAuditLocalPath(skillPath, cwd, home);
				if (!existsSync(resolved)) problems.push({ source: settingsPath, message: "skill path does not exist: " + skillPath });
				else addRoot(resolved, "path", settingsPath);
			}
			for (const declaration of settings.declarations) {
				const directory = surfaceAuditDeclarationDir(declaration, agentHome, cwd, problems, home);
				if (directory) surfaceAuditCollectPackage(declaration, directory, problems, seen);
			}
		}
	} catch (error) {
		problems.push({ source: "skill files", message: surfaceAuditMessage(error) });
	}

	const rulesTexts: { path: string; text: string }[] = [];
	// The audit reads the same watched set as the running extension: global AGENTS.md, applicable local AGENTS.md
	// files and MACHINE_RULES.md. It no longer opens the retired RULES.md or a directory of unrelated settings.
	for (const path of watchedRulesTextsOf(deps)) {
		if (!existsSync(path)) continue;
		try { rulesTexts.push({ path, text: String(deps.readFile(path)) }); } catch (error) {
			problems.push({ source: path, message: surfaceAuditMessage(error) });
		}
	}
	return {
		tools, declaredTools, commands, skills: [...seen.values()], rulesTexts,
		shapeText: rulesTexts.map((rules) => rules.text).join("\n"), problems,
	};
}

function workbenchInitSettingsCheck(deps: Deps, home: string): { lines: string[]; missing: number } {
	const lines: string[] = [];
	let missing = 0;
	try {
		const settings = JSON.parse(deps.readFile(join(home, "settings.json")));
		const dt = settings.defaultTools;
		const okTools = Array.isArray(dt) && dt.length === 4 && dt[0] === "+codemode" && dt[1] === "+grep" && dt[2] === "+find" && dt[3] === "+ls";
		lines.push("  defaultTools: " + (okTools ? "ok" : "MISSING " + JSON.stringify(dt)));
		if (!okTools) missing += 1;
	} catch (e) {
		lines.push("  settings.json: cannot read (" + (e instanceof Error ? e.message : String(e)) + ")");
		missing += 1;
	}
	return { lines, missing };
}

function workbenchInitRulesCheck(deps: Deps, home: string): { lines: string[]; missing: number } {
	const lines: string[] = [];
	let missing = 0;
	let rulesText = "";
	let rulesRead = true;
	try {
		rulesText = String(deps.readFile(join(home, "MACHINE_RULES.md")));
	} catch {
		rulesRead = false;
	}
	// The entry skills the machine rules text itself names: each route line names the file a run opens, so
	// the stand-up reads the skills the rules send a run to, not a list kept beside them. A check beside the
	// rules drifts from them; a check that reads them cannot.
	const named = routeSkillNamesOf(rulesText);
	if (!rulesRead) {
		lines.push("  MACHINE_RULES.md: cannot read");
		missing += 1;
	} else if (named.length === 0) {
		lines.push("  rules catalogue (MACHINE_RULES.md): MISSING - no skill route lines");
		missing += 1;
	} else {
		lines.push("  rules catalogue (MACHINE_RULES.md): ok - " + named.length + " route lines");
		const skillRoots = [join(home, "skills"), join(deps.sourceRoot(), "skills"), join(home, "packages", "pi-workbench", "skills")];
		for (const s of named) {
			const ok = skillRoots.some((r) => existsSync(join(r, s, "SKILL.md")));
			lines.push("  skill " + s + ": " + (ok ? "ok" : "MISSING"));
			if (!ok) missing += 1;
		}
	}
	return { lines, missing };
}

type SurfaceAuditCommandResult = {
	text: string;
	audit: {
		scope: SurfaceAuditScope;
		complete: boolean;
		problems: SurfaceAuditProblem[];
		collisions: SurfaceAuditCollision[];
		tools: number;
		skills: number;
	};
};

async function surfaceAuditResultOf(deps: Deps, pi: any, scope: SurfaceAuditScope = "uncovered"): Promise<SurfaceAuditCommandResult> {
	const snapshot = await collectSurfaceAuditSnapshot(deps, pi);
	const plan = surfaceAuditPlanOf(snapshot, { scope });
	return {
		text: renderSurfaceAuditPlan(plan),
		audit: { scope: plan.scope, complete: plan.complete, problems: plan.problems, collisions: plan.collisions, tools: plan.tools.length, skills: plan.skills.length },
	};
}

async function workbenchInitHandler(deps: Deps, pi: any, ctx: any): Promise<SurfaceAuditCommandResult> {
	const home = deps.agentHome();
	const settings = workbenchInitSettingsCheck(deps, home);
	const rules = workbenchInitRulesCheck(deps, home);
	const lines = [...settings.lines, ...rules.lines];
	const missing = settings.missing + rules.missing;
	const head = "workbench init: " + (missing === 0 ? "all checks pass" : missing + " missing");
	const initText = [head, ...lines].join("\n");
	const audit = await surfaceAuditResultOf(deps, pi);
	const text = [initText, audit.text].join("\n");
	const level = missing === 0 && audit.audit.complete ? "info" : "warning";
	if (ctx && ctx.ui && typeof ctx.ui.notify === "function") ctx.ui.notify(text, level);
	return { text, audit: audit.audit };
}

function registerWorkbenchInitCommand(commandHost: { registerCommand: (name: string, def: unknown) => void }, deps: Deps, pi: any): void {
	commandHost.registerCommand("workbench_init", {
		description: "Check the workbench install and audit the installed tool and skill surface.",
		handler: async (_args: unknown, ctx: any) => workbenchInitHandler(deps, pi, ctx),
	});
}

function surfaceAuditScopeFromArgs(args: unknown): SurfaceAuditScope {
	if (typeof args === "string") return args.trim() === "force" ? "all" : "uncovered";
	if (args && typeof args === "object") {
		const value = args as Record<string, unknown>;
		if (value.force === true || value.force === "force" || value.args === "force" || value.argument === "force" || value.input === "force") return "all";
	}
	return "uncovered";
}

function registerSurfaceAuditCommand(commandHost: { registerCommand: (name: string, def: unknown) => void }, deps: Deps, pi: any): void {
	commandHost.registerCommand("workbench_audit", {
		description: "Audit installed tools and skills for routes; read only. Replaces grep and find over rules and skill files. Use the literal force argument to review every item.",
		handler: async (args: unknown, ctx: any) => {
			const result = await surfaceAuditResultOf(deps, pi, surfaceAuditScopeFromArgs(args));
			if (ctx && ctx.ui && typeof ctx.ui.notify === "function") ctx.ui.notify(result.text, result.audit.complete ? "info" : "warning");
			return result;
		},
	});
}

export function callCoverageReadingOf(
	calls: string[],
	input: {
		shapeText?: string;
		pairs?: { skill: string; calls: string[] }[];
		bodyOf?: (skill: string) => string;
		bodies?: { skill: string; text: string }[];
		commands?: { name: string; description?: string }[];
		catalogGroups?: { work: string; tools: string[]; search?: { nameTool: string; shapeTool: string } }[];
	},
): CallCoverageReading {
	const standing = new Map<string, string>();
	for (const span of standingCallSpansOf(String((input && input.shapeText) || ""))) {
		const named = String(span).match(/tools\.([a-zA-Z0-9_]+)\x28/);
		if (named && !standing.has(named[1])) standing.set(named[1], span);
	}
	const catalogGroups = (input && input.catalogGroups) || TOOL_CATALOG;
	const stepSentences = new Map<string, string>();
	const searchRows = input && input.catalogGroups ? catalogGroups.filter((group) => group.search) : SHELL_SEARCH_ROWS;
	for (const group of searchRows) {
		if (!group.search) continue;
		for (const tool of [group.search.nameTool, group.search.shapeTool]) {
			const name = String(tool || "");
			if (name !== "" && !stepSentences.has(name)) stepSentences.set(name, "the pointer a shell step travels with, for: " + group.work);
		}
	}
	if (!stepSentences.has("find_tool")) stepSentences.set("find_tool", "the sentence a shell step that found nothing travels with");
	const readings: { call: string; places: CallPlace[] }[] = [];
	const uncovered: string[] = [];
	const namesCall = (call: string, text: string) => {
		const escaped = call.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		return new RegExp("(^|[^A-Za-z0-9_-])" + escaped + "($|[^A-Za-z0-9_-])").test(text);
	};
	for (const raw of calls || []) {
		const call = String(raw);
		if (call === "") continue;
		const places: CallPlace[] = [];
		if (standing.has(call)) places.push({ kind: "the standing text names the call", detail: standing.get(call) || "" });
		for (const group of catalogGroups) if (group.tools.includes(call)) places.push({ kind: "a catalog group the finding answer ranks from", detail: group.work });
		if (stepSentences.has(call)) places.push({ kind: "the words a step travels with", detail: stepSentences.get(call) || "" });
		const bodySkills = new Set<string>();
		for (const row of (input && input.pairs) || []) {
			if (!(row.calls || []).includes(call)) continue;
			const body = String((input && typeof input.bodyOf === "function" ? input.bodyOf(row.skill) : "") || "");
			if (namesCall(call, body)) {
				places.push({ kind: "the body of the skill whose procedure uses it", detail: row.skill });
				bodySkills.add(row.skill);
			}
		}
		for (const row of (input && input.bodies) || []) {
			if (bodySkills.has(row.skill) || !namesCall(call, String(row.text || ""))) continue;
			places.push({ kind: "the body of the skill whose procedure uses it", detail: row.skill });
			bodySkills.add(row.skill);
		}
		for (const command of (input && input.commands) || []) {
			const text = String(command.name || "") + " " + String(command.description || "");
			if (namesCall(call, text)) places.push({ kind: "a command the reader can name", detail: command.name });
		}
		if (places.length === 0) { uncovered.push(call); continue; }
		readings.push({ call, places });
	}
	return { readings, uncovered };
}

// The catalog lines for the tools one process reports, and the untagged tail: a name the process reports that no
// group carries arrives in the message named as such, so a run never mistakes it for a tool that answers the work.
// A catalog entry is a tool the process reports: its name, and - when the harness answers its declaration - the
// argument names and the words its `action` parameter may take. A bare name is still accepted, and prints bare.
export type CatalogEntry = string | { name: string; args?: string[]; actionValues?: string[] | null; description?: string; parameters?: Record<string, unknown> };

function catalogName(entry: CatalogEntry): string { return typeof entry === "string" ? entry : String(entry.name); }

// The line one tool is named with: the argument names its own declaration carries, with the action words written
// beside the parameter they belong to. A tool the process reports without a declaration falls back to the stated
// exception, and a bare name stays bare - the guard in catalog-names-its-tools.test.mjs refuses a bare line for
// a tool whose declaration is answered, so the exception list is the only place a shape is written by hand.
export function catalogShape(entry: CatalogEntry): string {
	const name = catalogName(entry);
	if (typeof entry === "string") {
		const exception = TOOL_SHAPE_EXCEPTIONS[name];
		return exception ? name + " " + exception : name;
	}
	if (!entry.args) {
		const exception = TOOL_SHAPE_EXCEPTIONS[name];
		return exception ? name + " " + exception : name;
	}
	// A declaration that carries no parameters is an answer too: the tool takes nothing, and the line says so
	// instead of printing a bare name a run has to guess about.
	if (!entry.args.length) return name + " { no arguments }";
	const parts: string[] = [];
	for (const arg of entry.args) {
		if (arg === "action" && entry.actionValues && entry.actionValues.length) parts.push("action: " + entry.actionValues.join(" | "));
		else parts.push(arg);
	}
	return name + " { " + parts.join(", ") + " }";
}

export function toolCatalog(entries: CatalogEntry[]): string[] {
	const reported = new Map<string, CatalogEntry>();
	for (const entry of entries) if (!reported.has(catalogName(entry))) reported.set(catalogName(entry), entry);
	const names = [...reported.keys()];
	const lines: string[] = [];
	const covered = new Set<string>();
	for (const group of TOOL_CATALOG) {
		const present = group.tools.filter((n) => reported.has(n));
		if (!present.length) continue;
		present.forEach((n) => covered.add(n));
		lines.push(`- ${group.work}: ${present.map((n) => catalogShape(reported.get(n) || n)).join(", ")} - replaces ${group.replaces}`);
	}
	const untagged = names.filter((n) => !covered.has(n));
	if (untagged.length) {
		lines.push(`- no tag covers: ${untagged.map((n) => catalogShape(reported.get(n) || n)).join(", ")} - a check over the catalog fails for these names until a line says what they take over`);
	}
	return lines;
}

// Row 1.3 of tool-catalog-in-the-mode-message-names-what-a-tool-replaces: exported so tools/agent-measure/tool-surface.mjs
// can read the size of the message as this file composes it, instead of keeping a hand-counted figure in the measure.
// Row 3.2 of rules-carry-routes-and-machine-rules-stand-alone: with no catalog in the run-start message, one finding
// answer takes its place. It names exactly one tool for the work asked, out of the tools this process reports, and
// prints the arguments and action words that tool's own declaration carries - the shape a hand-written catalog line
// used to risk getting wrong (row 2.2 of a-run-reaches-a-tool-by-its-own-words). Nothing fitting says so plainly and
// names bash, which the rules already hold as the last resort; a question naming no rankable work is refused with
// nothing guessed.
// Row 4.2 of find-tool-three-results-ranked-by-declaration, on the reader's word of 2026-12-03 («only three
// results»): the finding answer carries the candidates it shows in `tools` as well as the first one in
// `tool`, so a guard or a caller can read the shortlist without re-reading its prose.
export type FindingAnswer = { tool: string; tools: string[]; text: string; passedOver: string; skills: string[]; noFit?: boolean; refused?: string };

const FINDING_STOP_WORDS = new Set(["the", "and", "for", "its", "from", "with", "this", "that", "into", "own", "says", "are", "was", "not", "does", "way", "one", "too", "how", "when", "then", "them", "they", "you", "your", "our", "who", "what", "which", "instead", "instead"]);

// Row 3.3 of rules-carry-routes-and-machine-rules-stand-alone: the tools other extensions register, read from the
// process, and the one rule sentence a foreign tool earns. Nothing here writes a rules text: the sentence is offered,
// and it goes to the reader's own text only after he says so.
export type ForeignToolRow = { name: string; args: string[]; declared: boolean };

export function foreignToolRowsOf(registered: unknown[], declaredNames: string[], oursNames: string[]): ForeignToolRow[] {
	const ours = new Set((oursNames || []).map((n) => String(n)));
	const declared = new Set((declaredNames || []).map((n) => String(n)));
	const rows: ForeignToolRow[] = [];
	for (const entry of Array.isArray(registered) ? registered : []) {
		const name = String((entry as Record<string, unknown>) && (entry as Record<string, unknown>).name || "");
		if (name === "" || ours.has(name)) continue;
		const parameters = ((entry as Record<string, unknown>) && (entry as Record<string, unknown>).parameters) as Record<string, unknown> | undefined;
		const props = ((parameters && parameters.properties) || {}) as Record<string, unknown>;
		rows.push({ name, args: Object.keys(props), declared: declared.has(name) });
	}
	return rows;
}

// Row 1.2 of the-finding-door-reads-cyrillic-and-the-door-names-its-globals: the one reading that cuts a question
// or a text into its words - letters and digits of every script survive the cut, so a question in Cyrillic carries
// its terms and is ranked, and the English ranking is untouched. The cut replaced the ASCII-only /[^a-z0-9]+/ that
// dropped every non-Latin letter, measured 2026-12-18: «ask the master a question» refused where the English question
// ranked web_search and web_fetch.
const wordsOf = (text: string): string[] => String(text || "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !FINDING_STOP_WORDS.has(w));

const findingWordsOf = (query: string): string[] => wordsOf(query);

export type ForeignOffer = { kind: "offer" | "already-answered" | "refused"; tool: string; workbenchTool: string; sentence: string; target: string; written: boolean };

export function foreignOfferOf(rows: ForeignToolRow[], work: string, oursNames: string[], opts: { rulesFile?: string } = {}): ForeignOffer {
	const words = findingWordsOf(work);
	const ours = new Set((oursNames || []).map((n) => String(n)));
	const REFUSED: ForeignOffer = { kind: "refused", tool: "", workbenchTool: "", sentence: "the foreign reading takes a sentence naming the work asked about; this one names none, and nothing is offered.", target: "", written: false };
	if (words.length === 0) return REFUSED;
	let best: CatalogGroup | null = null;
	let bestScore = 0;
	for (const group of TOOL_CATALOG) {
		const haystack = (group.work + " " + group.replaces).toLowerCase();
		const score = words.filter((w) => haystack.includes(w)).length;
		if (score > bestScore) { bestScore = score; best = group; }
	}
	if (!best) return REFUSED;
	const ownAnswer = best.tools.filter((n) => ours.has(n))[0] || "";
	if (ownAnswer !== "") {
		return {
			kind: "already-answered",
			tool: "",
			workbenchTool: ownAnswer,
			sentence: `The work ${best.work} is answered by the workbench tool ${ownAnswer}; the foreign tool reported for it is not offered as a rule.`,
			target: "no rules text: the work already stands answered by this unit",
			written: false,
		};
	}
	const named = rows.filter((row) => best && best.tools.includes(row.name))[0] || rows[0];
	if (!named) return { kind: "refused", tool: "", workbenchTool: "", sentence: "this process reports no tool outside this unit, so nothing is offered.", target: "", written: false };
	const shape = named.args.length ? ` ${named.name} { ${named.args.join(", ")} }` : ` ${named.name}`;
	return {
		kind: "offer",
		tool: named.name,
		workbenchTool: "",
		sentence: `A rule for the reader's own text: ${best.work} goes through${shape} rather than ${best.replaces}.`,
		target: "the reader's own rules text, written only after he says so" + (opts.rulesFile ? " (the file was read for comparison and stands untouched: " + opts.rulesFile + ")" : ""),
		written: false,
	};
}

// Rows 4.2 and 4.3 of find-tool-three-results-ranked-by-declaration, on the reader's word of 2026-12-03: the depth
// the finding answer shows. The ranking that produced the candidates is untouched - this is the answer's shape, not
// its judgement.
export const FINDING_ANSWER_CANDIDATES = 3;

// Row 4.3 of the same change: the bound the answer keeps for its own text, measured rather than picked. Read over
// this unit's own declarations (bun /dev/shm/pi-drafts/answer-len.mjs and answer-len2.mjs, 2026-12-02): a
// one-candidate answer stands at 843 to 1839 characters, a three-candidate answer at 4344 to 4369 for the asks that
// reach a planning tool family, and 5401 for a planning-status question. The
// bound sits above the common three-candidate answer and below the heavy one, so the answer shows three when three
// fit and says which one it left out when they do not.
export const FINDING_ANSWER_CHAR_LIMIT = 4500;

// The one line a candidate is shown with: the shape its own declaration carries, and what that declaration says
// the tool does. Composed here so no argument name and no description is written into this file by hand.
export function candidateFindingLine(entry: CatalogEntry): string {
	const shape = catalogShape(entry);
	const description = typeof entry !== "string" && typeof entry.description === "string" ? entry.description.trim() : "";
	return description !== "" ? shape + " - it does: " + description : shape;
}

// Row 3.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04
// («Skills in the same answer»): the words a query asks with, cut the one way the tool ranking and the skill
// ranking cut them, so the two readings of one answer weigh the same words.
export function findingWordSetOf(text: string): Set<string> {
	return new Set(wordsOf(text));
}

// The depth of the skill half of the answer and the least the reading has to meet before it names a skill. A query
// that meets a skill in one word - the word through, standing in three route lines - is that word meeting the
// reading, not the work meeting a skill. Measured 2026-12-04 over this unit's own skills and its own rule list:
// at two met words the ask «play a beep sound through the speakers» names no skill, while the two asks the machine
// answers itself reach the skill they belong to in six words and more.
export const SKILL_FINDING_LIMIT = 2;
export const SKILL_FINDING_MIN_WORDS = 2;

export type SkillListedEntry = { name: string; file: string; characters?: number; description?: string };
// A route reaches the skill reading in either shape: the rule line itself, or the situation the caller already cut
// out of it. Both are read; neither is rewritten.
export type SkillRouteEntry = { skill: string; file: string; line?: string; situation?: string; holds?: boolean };
export type SkillFinding = { name: string; file: string; situation: string; line: string; score: number; metWords: string[] };
export type SkillReading = { listed: SkillListedEntry[]; routes: SkillRouteEntry[] };

// The skills of this machine whose own text carries the asked work. A skill is reached by two readings: the route
// line that names the situation it is opened for (weighed heaviest - it is the machine's own statement of when),
// and the description the skill's own front matter states. A skill the ranking reached far below the one it ranked
// first is left out: the answer names the skill a run should open, not every skill that shares a word.
export function skillFindingOf(listed: SkillListedEntry[], routes: SkillRouteEntry[], query: string): SkillFinding[] {
	const words = findingWordSetOf(query);
	if (words.size === 0) return [];
	const routeTextOf = (route: SkillRouteEntry): string => {
		const line = String((route && route.line) || "");
		return line !== "" ? line : String((route && route.situation) || "");
	};
	const situations = new Map<string, { words: Set<string>; line: string }>();
	for (const route of routes || []) {
		const skill = String((route && route.skill) || "");
		if (skill === "" || (route && route.holds === false)) continue;
		const text = routeTextOf(route);
		const held = situations.get(skill) || { words: new Set<string>(), line: "" };
		for (const word of findingWordSetOf(routeSituationOf(text))) held.words.add(word);
		if (held.line === "") held.line = text;
		situations.set(skill, held);
	}
	const wordList = [...words];
	const scored: SkillFinding[] = [];
	for (const skill of listed || []) {
		const name = String((skill && skill.name) || "");
		if (name === "") continue;
		const situation = situations.get(name) || { words: new Set<string>(), line: "" };
		const described = findingWordSetOf(String((skill && skill.description) || ""));
		const called = findingWordSetOf(name.replace(/[-_]/g, " "));
		const met = wordList.filter((w) => situation.words.has(w) || described.has(w) || called.has(w));
		if (met.length < SKILL_FINDING_MIN_WORDS) continue;
		const score = wordList.reduce((total, w) => total
			+ (situation.words.has(w) ? 3 : 0)
			+ (called.has(w) ? 2 : 0)
			+ (described.has(w) && !situation.words.has(w) && !called.has(w) ? 1 : 0), 0);
		if (score === 0) continue;
		const namedRoute = (routes || []).find((route) => String((route && route.skill) || "") === name && routeTextOf(route) !== "");
		// The situation as the rule line states it: the words before the line begins to name the skill it points at.
		const situationWords = namedRoute ? routeSituationOf(routeTextOf(namedRoute)).split(/\.\s/)[0] : "";
		scored.push({ name, file: String((skill && skill.file) || ""), situation: situationWords, line: situation.line || (namedRoute ? String(namedRoute.line) : ""), score, metWords: met });
	}
	if (scored.length === 0) return [];
	scored.sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1));
	// A second skill is named only while it stands near the first one: the machine names the skill a run should open
	// for the work it asked about, not every skill that shares a word with the question.
	const top = scored[0];
	return scored.filter((skill) => skill.score * 2 >= top.score && skill.metWords.length * 2 >= top.metWords.length).slice(0, SKILL_FINDING_LIMIT);
}

// Row 3.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills: the line a named skill is shown with,
// and the bound it is weighed against. The tool lines the run asked for come first; a skill line that does not fit
// the answer's own bound is named as left out instead of crowding a tool out of the answer.
function skillFindingLinesOf(skills: SkillFinding[], budget: number): { name: string; text: string }[] {
	if (budget <= 0 || (skills || []).length === 0) return [];
	const kept: { name: string; text: string }[] = [];
	const dropped: string[] = [];
	let used = 0;
	for (const skill of skills) {
		const text = "A skill of this machine carries that work: " + skill.name + " - open it at " + skill.file
			+ (skill.situation !== "" ? " (the situation its rule line names: " + skill.situation + ")" : "")
			+ ". The reading met it in " + skill.metWords.join(", ") + ".";
		if (used + text.length + 1 > budget) { dropped.push(skill.name); continue; }
		used += text.length + 1;
		kept.push({ name: skill.name, text });
	}
	if (dropped.length) {
		const notice = "Left out for the answer's own bound: the skill " + dropped.join(", ") + ".";
		if (used + notice.length + 1 <= budget) kept.push({ name: "", text: notice });
	}
	return kept;
}

function toDiscoveryEntry(entry: CatalogEntry): DiscoveryEntry {
	if (typeof entry === "string") return { name: entry, args: [], actionValues: null, description: "" };
	return { name: entry.name, args: entry.args || [], actionValues: entry.actionValues || null, description: entry.description || "", parameters: entry.parameters };
}

export function findingAnswerOf(entries: CatalogEntry[], query: string, skillReading?: SkillReading): FindingAnswer {
	const words = wordsOf(query);
	if (words.length === 0) {
		return { tool: "", tools: [], text: "", passedOver: "", skills: [], refused: "the finding answer takes a question naming the work asked; this one names none, and nothing is guessed." };
	}
	const reported = new Map<string, CatalogEntry>();
	for (const entry of entries) if (!reported.has(catalogName(entry))) reported.set(catalogName(entry), entry);

	// Row 3.2 of the-rule-tool-is-findable-and-named-in-its-skill, on the reader's word of 2026-12-05: the name
	// reading folds the separators of both sides - a question of the whole name meets the name cut the one way the
	// question's words are cut - because a raw word can never equal a name carrying a separator, and the bonus read
	// this way was dead for every name carrying a separator that the machine reports.
	const discoveryEntries = [...reported.values()].map(toDiscoveryEntry);
	const groupTextOf = (name: string) => { const group = TOOL_CATALOG.find((g) => g.tools.includes(name)); return group ? group.work : undefined; };
	// A question that names a tool by its whole name in any spelling reaches that tool (looseName, suffix branch).
	const named = findTools(discoveryEntries, query);
	if (named.length > 0) {
		return { tool: named[0].name, tools: [named[0].name], passedOver: "", skills: [], text: renderSignature(named[0]) + " - it does: " + named[0].description };
	}
	// A question that names a catalog group reaches that group's tools: the question's own words are exactly the
	// group's work words, so the group is named by its work and not by a passing word of it.
	const queryTermSet = new Set(words);
	for (const group of TOOL_CATALOG) {
		const groupTerms = wordsOf(group.work);
		const groupTermSet = new Set(groupTerms);
		if (groupTermSet.size > 0 && groupTermSet.size === queryTermSet.size && groupTerms.every((t) => queryTermSet.has(t))) {
			return { tool: "", tools: group.tools.slice(0, FINDING_ANSWER_CANDIDATES), passedOver: "", skills: [], text: groupView(group, discoveryEntries) };
		}
	}
	// BM25 search over the reported tools, with the group's work as a separate field.
	const matches = searchTools(discoveryEntries, query, 10, groupTextOf);
	if (matches.length === 0) {
		// Row 3.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills: a question no tool answers is
		// still a question this machine may know how to work, and the skill that carries it is named beside bash.
		const carriedSkills = skillReading ? skillFindingOf(skillReading.listed, skillReading.routes, query) : [];
		const skillLines = skillFindingLinesOf(carriedSkills, FINDING_ANSWER_CHAR_LIMIT);
		return {
			tool: "",
			tools: [],
			noFit: true,
			passedOver: [...reported.keys()].slice(6).join(", "),
			skills: skillLines.map((line) => line.name),
			text: "No tool this process reports answers that work. It weighed the request against " + [...reported.keys()].slice(0, 6).join(", ") + ". What is left is the shell (bash), and it is the last resort, not the first call of a run."
				+ (skillLines.length ? "\n" + skillLines.map((line) => line.text).join("\n") : ""),
		};
	}
	// Rows 4.2 and 4.3 of find-tool-three-results-ranked-by-declaration, on the reader's word of 2026-12-03: the
	// answer shows up to three of the candidates its ranking reached, each carrying the shape and the description
	// that tool's own declaration reports, and it names what it did not show - the candidates the ranking reached
	// past the three, and any of the three the answer's own character bound could not fit.
	const shown = matches.slice(0, FINDING_ANSWER_CANDIDATES);
	const passedOver = matches.slice(FINDING_ANSWER_CANDIDATES).map((entry) => entry.name);
	const lines: string[] = [];
	const names: string[] = [];
	const droppedForBound: string[] = [];
	for (const entry of shown) {
		const line = renderSignature(entry) + " - it does: " + entry.description;
		// The first candidate is never dropped: an answer that shows one tool still shows the tool it ranked first.
		if (lines.length && lines.join("\n").length + line.length + 1 > FINDING_ANSWER_CHAR_LIMIT) {
			droppedForBound.push(entry.name);
			continue;
		}
		lines.push(line);
		names.push(entry.name);
	}
	// Row 3.1 of the-codemode-description-stands-in-the-rules-alone: every line was composed from the declaration
	// the process reports for that tool, so no second call is spent learning what a named tool does.
	const carriesDeclaration = lines.some((line) => line.includes(" - it does: "));
	// Row 3.2 of the-base-tools-are-named-and-the-finding-tool-searches-skills, on the reader's word of 2026-12-04:
	// the answer that ranks the tools names beside them the skill of this machine whose own text carries the asked
	// work, with the file a run opens it by. The skill lines stand after the tool lines they were ranked beside,
	// and the answer's own bound is kept over the whole text.
	const shownSkills = skillReading ? skillFindingOf(skillReading.listed, skillReading.routes, query) : [];
	const parts = [
		lines.join("\n"),
		`Ranking reached ${matches.length} candidate${matches.length === 1 ? "" : "s"} for that question; ${lines.length} shown.`,
		passedOver.length ? `Passed over: ${passedOver.join(", ")}.` : "",
		droppedForBound.length ? `Left out for the answer's own bound of ${FINDING_ANSWER_CHAR_LIMIT} characters: ${droppedForBound.join(", ")}.` : "",
		carriesDeclaration
			? "The arguments, the action words and what each tool does are taken from that tool's own declaration; nothing else has to be asked for."
			: "The arguments and action words are the ones each named tool's own declaration carries.",
	];
	const bodyParts = parts.filter((part) => part !== "");
	const skillLines = skillFindingLinesOf(shownSkills, FINDING_ANSWER_CHAR_LIMIT - bodyParts.join("\n").length - 1);
	const text = [...bodyParts.slice(0, 1), ...skillLines.map((line) => line.text), ...bodyParts.slice(1)].join("\n");
	return {
		tool: names[0] || "",
		tools: names,
		passedOver: passedOver.join(", "),
		skills: skillLines.map((line) => line.name).filter((name) => name !== ""),
		text,
	};
}

// Row 3.1 of enforced-drafts-and-mechanical-tool-choice. The names below are the ones this repository's own work table
// sends a session to for "searching the source by what it is rather than by its text"; the same table counts what
// stands in for them today (over one session file grep stood in 246 script runs and sed in 149, while these names
// were called twice between them). Asking the model to go and find them makes the tool choice a favour, so the run
// start puts them in the declared set. The list is repeated in that table on purpose: the table describes work for a
// reader, this list is what the code acts on, and the wiring test ties the two to the names it expects.
export const CODE_PATTERN_TOOLS = ["symbol_search", "ast_grep_search", "ast_grep_outline", "ast_grep_replace"];

// One run-start reading of the process: which of those names the process reports at all, and whether it already
// declares them. A process that reports none of them is a machine without the lens, and its surface is left as it is -
// with a journal line saying so, because a silent skip reads later like a declaration that worked.
function declareCodePatternTools(deps: Deps) {
	const inv = deps.sessionToolInventory();
	if (!inv || !Array.isArray(inv.registered) || !Array.isArray(inv.declared)) {
		deps.log("code-pattern-tools: the harness answers no tool inventory, so nothing could be read and the declared set stands as it is");
		return { declared: [], reason: "no inventory" };
	}
	const reported = inv.registered.map((entry) => String(entry && entry.name));
	const declaredNames = inv.declared.map((name) => String(name));
	const offered = CODE_PATTERN_TOOLS.filter((name) => reported.includes(name));
	if (offered.length === 0) {
		deps.log(`code-pattern-tools: this process reports none of ${CODE_PATTERN_TOOLS.join(", ")}, so the lens offers nothing and the declared set stands as it is`);
		return { declared: [], reason: "the lens offers nothing" };
	}
	const missing = offered.filter((name) => !declaredNames.includes(name));
	if (missing.length === 0) {
		deps.log(`code-pattern-tools: ${offered.join(", ")} already stand declared, nothing added`);
		return { declared: [], reason: "already declared" };
	}
	if (!deps.setDeclaredTools(declaredNames.concat(missing))) {
		deps.log(`code-pattern-tools: this process reports ${offered.join(", ")} but answers no setActiveTools, so the declared set stands as it is`);
		return { declared: [], reason: "no setActiveTools" };
	}
	deps.log(`code-pattern-tools: declared ${missing.join(", ")} for this run, from the tools the process reports; the declared set went from ${declaredNames.length} to ${declaredNames.length + missing.length} without a call by the model`);
	return { declared: missing, reason: "" };
}

// The standing rules are read, seeded and composed in units/workbench/kernel.ts - the module the workbench keeps
// apart from what it produced. It is imported at the top of this file and re-exported here, because the tests that
// guard the rules text ask this module for them.

// Rows 1.2-1.3 of a-run-is-told-the-skills-it-chose: which skills carry the work in front of the session, stated in
// the skills section that run already reads. The reading beside this change (the skill-offer the reading, since removed with the measure directory, 48
// sessions since 2026-11-18) found 8.65 skills offered per run for 4594 characters of prompt, 62 skill files opened
// between them, and four offered names never opened - which is why the choice is stated rather than the list cut:
// the four that stood unused in that window are the ones a source-search run opens, and nothing at run start knows
// which moment is coming.


// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the two live rules texts and the skills every
// declared package ships, read for the standing skill reading. Nothing here writes.
function readTextOr(deps: Deps, path: string): string {
	try { return String(deps.readFile(path)); } catch { return ""; }
}

function declaredPackageSkills(deps: Deps): { id: string; skillsDir: string; names: string[] }[] {
	const root = join(deps.agentHome(), "packages");
	let ids: string[] = [];
	try { ids = deps.listDir(root) || []; } catch { return []; }
	const found: { id: string; skillsDir: string; names: string[] }[] = [];
	for (const id of ids) {
		const skillsDir = join(root, id, "skills");
		let names: string[] = [];
		try { names = deps.listDir(skillsDir) || []; } catch { continue; }
		found.push({ id: id, skillsDir: skillsDir, names: names });
	}
	return found;
}

export function skillSelectionSection(deps: Deps, _work?: WorkState) {
	return async function onRunStart(event: any, ctx: any): Promise<void> {
		const options = event && event.systemPromptOptions;
		const sections = options && options.sections;
		if (!sections || typeof sections.skills !== "string" || sections.skills.trim() === "") {
			deps.log("skill-selection: the run hands no skills section, so the choice of skills is not stated to this run");
			return;
		}
				// Row 1.6 of rules-are-complied-with-and-reconciled-at-every-boundary (the reader's word of 2026-11-30:
		// "we give up on triggers"): no situation is computed for a skill and no body of one is carried
		// into the run. Row 1.7 of the same change stands in its place - the reader's own rules text names a skill
		// by name, the run is told which names its rules carry, and the body stays in the file the run opens when
		// its own description names the moment.
		const skillDirs = [join(deps.agentHome(), "skills"), join(deps.sourceRoot(), "skills"), join(deps.agentHome(), "packages", "pi-workbench", "skills")];
		const heldSkills = skillsListedFor(deps, skillDirs);
		const contextPaths = [];
		for (const file of (options.contextFiles || [])) contextPaths.push(String(file && file.path !== undefined ? file.path : file || ""));
		for (const file of (ctx && ctx.contextFiles) || []) contextPaths.push(String(file && file.path !== undefined ? file.path : file || ""));
		const readings = rulesReadingsOf(deps, contextPaths).watched;
		const named = ruleNamedSkillsOf(readings.map((entry) => entry.text).join("\n"), heldSkills);
		sections.skills += "\n" + SKILL_RULE_SECTION_MARK + " " + (named.length
			? named.map((skill: { name: string }) => skill.name).join(", ") + " - named by a rule of the rules text this run works under, opened by the run when its own description names the moment; no body is carried."
			: "none - the rules text this run works under names no skill by name.");
		deps.log("skill-rules: " + (named.length ? named.map((skill: { name: string }) => skill.name).join(", ") : "none") + " named by a rule of the reader's rules text");
		// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the same reading states a rule that
		// names a skill this machine does not hold - with the path a declared package gives when one carries it.
		const dangling = ruleSkillsDanglingOf(
			readings.map((entry) => ({ path: entry.livePath, text: entry.text })),
			heldSkills, declaredPackageSkills(deps),
		);
		sections.skills += "\n" + SKILL_RULE_DANGLING_MARK + " " + (dangling.length
			? dangling.map((entry: { name: string; path: string; rulesText: string }) => entry.name + " (" + (entry.path !== "" ? entry.path : "no skill file the machine holds") + ", named in " + entry.rulesText + ")").join("; ")
			: "no rule names a skill the machine does not hold");
		deps.log("skill-rules: " + (dangling.length ? dangling.map((entry: { name: string }) => entry.name).join(", ") + " named by a rule with no skill the machine holds" : "no rule names a skill the machine does not hold"));
	};
}
// The longest directory path shared by every recorded source. For a one-line record that is the directory of that
// one source, and the answer says so by naming the path it checked: the point is not a tidy repository root, it is
// a path the reader can cd into, or an honest statement that it is not there.
function sessionName(deps: Deps, ctx?: any): string {
	const named = ctx && ctx.sessionManager && typeof ctx.sessionManager.getSessionId === "function" ? String(ctx.sessionManager.getSessionId() || "") : "";
	return named || deps.sessionId();
}

function readRecord(deps: Deps, file: string): string {
	try { return deps.readFile(file); } catch { return ""; }
}

function commonSourceDir(deps: Deps, paths: string[]): string | null {
	if (!paths.length) return null;
	const parts = paths.map((p) => p.split("/"));
	let shared = parts[0].slice(0, -1);
	for (const p of parts) {
		let i = 0;
		while (i < shared.length && i < p.length - 1 && shared[i] === p[i]) i++;
		shared = shared.slice(0, i);
	}
	const joined = shared.join("/") || "/";
	// The common directory of the recorded sources is the deepest path the records prove. Where that directory sits
	// inside a git checkout, the checkout itself is the tree a fix belongs to, so it is named as well - but only when
	// a `.git` directory is actually seen above it: the alternative is a root guessed from the shape of the path.
	let root = joined;
	for (let hop = 0; hop < 5; hop++) {
		const parent = root.replace(/\/[^/]*\/?$/, "") || "/";
		if (parent === root || parent === "/") break;
		if (!deps.existsDir(join(parent, ".git"))) break;
		root = parent;
	}
	return root === joined ? joined : `${root} (the recorded sources share ${joined})`;
}


export type PiHost = {
	registerTool: (tool: unknown) => void;
	on?: (name: string, handler: (event: any, ctx?: any) => Promise<unknown> | unknown) => void;
	appendEntry?: (customType: string, data?: unknown) => void;
};

// Row 1.3 of the-doors-write-whole-refuse-unknown-ground-and-stop-in-time: a writing call is checked whole before
// any part of it reaches the file. The harness applies the edits of one call in order and commits the ones that
// match (measured 2026-11-30: a call of three edits committed one and refused the rest, leaving the file half
// changed), so the check runs here, in front of the tool, and a failing anchor refuses the whole call.
export function editCallWholeGuard(deps: Deps, hooks?: { on?: (name: string, handler: (event: any) => any) => void }) {
	const EDIT_TOOLS = ["edit", "multiedit", "multi_edit", "str_replace", "search_replace"];
	// Row 1.1 of a-half-applied-edit-keeps-repeating: the writing calls of one script over one file are settled in
	// the order the script writes them. A call that arrives while an earlier writing call to the same file has not
	// answered yet waits for that answer, bounded, and reads the file the calls before it left. Without it two calls
	// of one script over one file are both checked against the same text, and the second lands on a file the first
	// already changed (measured 2026-12-08: the first call landed, the second was refused by the writing tool).
	const SETTLE_BOUND_MS = 5000;
	const held = new Map<string, { done: Promise<void>; release: () => void }>();
	const settleOf = (path: string, entry?: { done: Promise<void>; release: () => void }) => {
		const standing = held.get(path);
		if (!standing || (entry && standing !== entry)) return false;
		held.delete(path);
		standing.release();
		return true;
	};
	if (hooks && typeof hooks.on === "function") {
		// The answer of a writing call is what releases the file it holds: the next writing call of the same script
		// waits for it, and the bound below releases a file whose call never answers.
		hooks.on("tool_result", async (event: any) => {
			const name = String((event && event.toolName) || "").toLowerCase();
			if (!EDIT_TOOLS.includes(name)) return undefined;
			const answerInput = (event && (event.input || event.args)) || {};
			const answeredPath = String(answerInput.path || answerInput.file_path || answerInput.filePath || "");
			if (answeredPath === "") return undefined;
			settleOf(isAbsolute(answeredPath) ? answeredPath : resolve(deps.cwd(), answeredPath));
			return undefined;
		});
	}
	const boundRace = () =>
		new Promise<void>((resolve) => {
			const timer = setTimeout(resolve, SETTLE_BOUND_MS);
			if (typeof timer.unref === "function") timer.unref();
		});
	return async function onEditCall(event: any): Promise<unknown> {
		const name = String((event && event.toolName) || "").toLowerCase();
		if (!EDIT_TOOLS.includes(name)) return undefined;
		const input = (event && (event.input || event.args)) || {};
		const rawPath = String(input.path || input.file_path || input.filePath || "");
		if (rawPath === "") return undefined;
		const where = isAbsolute(rawPath) ? rawPath : resolve(deps.cwd(), rawPath);
		const edits: any[] = Array.isArray(input.edits)
			? input.edits
			: (input.oldText !== undefined ? [{ oldText: input.oldText, newText: input.newText }] : []);
		if (edits.length === 0) return undefined;
		// The order the script writes: this call waits for the answer of the writing call before it over the same
		// file, so the anchors below are counted in the text that call left rather than in the text it is changing.
		const standing = held.get(where);
		let waitedMs = -1;
		if (standing) {
			const at = Date.now();
			await Promise.race([standing.done, boundRace()]);
			waitedMs = Date.now() - at;
		}
		let disk: string;
		try {
			disk = deps.readFile(where);
		} catch {
			return undefined; // a file the call creates has no anchors to check
		}
		const short = (text: string) => (text.length > 60 ? text.slice(0, 60) + "..." : text);
		const failing: { kind: string; anchor: string; count: number }[] = [];
		const counts: number[] = [];
		for (const one of edits) {
			const anchor = String((one && one.oldText) || "");
			if (anchor === "") continue;
			let count = 0;
			for (let at = disk.indexOf(anchor); at !== -1; at = disk.indexOf(anchor, at + anchor.length)) count += 1;
			counts.push(count);
			if (count === 0) failing.push({ kind: "absent", anchor: anchor, count: 0 });
			else if (count > 1) failing.push({ kind: "twice", anchor: anchor, count: count });
		}
		// Row 2.1 of a-half-applied-edit-keeps-repeating: a session record carries the arguments of a nested call cut
		// short and carries nothing of the file as it stood at the moment of the call, so the shape of a failure that
		// answers "not found" cannot be read out of the record. This line carries what the door saw: the counts it
		// read, and the wait it paid for the writing call before this one over the same file.
		const waited = waitedMs < 0 ? "" : "; waited " + waitedMs + " ms for the earlier writing call";
		for (let i = 0; i < edits.length; i += 1) {
			for (let j = i + 1; j < edits.length; j += 1) {
				const a = String((edits[i] && edits[i].oldText) || "");
				const b = String((edits[j] && edits[j].oldText) || "");
				if (a === "" || b === "" || a === b) continue;
				if (a.includes(b) || b.includes(a)) failing.push({ kind: "overlap", anchor: a.length >= b.length ? b : a, count: 1 });
			}
		}
		if (failing.length === 0) {
			// The call is let through and holds its file until its own answer arrives, so the next writing call of
			// this script is checked against the file it leaves. A call that never answers releases the file at the
			// bound, and the next call is checked against the text as it stands.
			let release: () => void = () => undefined;
			const done = new Promise<void>((resolve) => {
				release = () => resolve();
			});
			const mine = { done: done, release: release };
			held.set(where, mine);
			const timer = setTimeout(() => settleOf(where, mine), SETTLE_BOUND_MS);
			if (typeof timer.unref === "function") timer.unref();
			deps.log(
				"edit-whole: " + name + " let through at " + where + "; " + edits.length + " anchor(s), counts " +
				counts.slice(0, 8).join(",") + (edits.length > 8 ? " of " + edits.length : "") + waited
			);
			return undefined;
		}
		const first = failing[0];
		const why = first.kind === "twice"
			? "the anchor " + JSON.stringify(short(first.anchor)) + " matches " + first.count + " times in the file"
			: first.kind === "overlap"
				? "the anchors of two replacements in this call overlap: " + JSON.stringify(short(first.anchor)) + " stands inside another"
				: "the anchor " + JSON.stringify(short(first.anchor)) + " is not in the file";
		const reason =
			"edit call refused before the file changed, so nothing half-applied: " + why + ". All " + edits.length +
			" replacements of this call stand or none do. Read " + where + " and give one anchor that stands once.";
		deps.log(
			"edit-whole: " + name + " refused at " + where + "; " + failing.length + " anchor problem(s), first " + first.kind +
			"; counts " + counts.slice(0, 8).join(",") + (edits.length > 8 ? " of " + edits.length : "") + waited
		);
		return { block: true, reason: reason };
	};
}
// Row 1.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write is one body that the
// rules tool reaches, so the guards stand in one place. Row 1.2 closed the old action with a refusal naming
// agent_rules, and row 2.1 moved the texts that pointed at that action. The tool name travels into every
// refusal, so an answer says which tool spoke.
async function rulesWriteAnswer(deps: Deps, work: WorkState, params: Record<string, unknown>, toolName: string) {
const ruleText = String(params.rule || "").trim();
if (ruleText === "") return textResult(toolName + ": the write needs the sentence to write - pass rule. Nothing was written.", { refused: true, wrote: false, missing: "rule" });
if (carriesNonLatinScript(ruleText)) return textResult(toolName + ": a rule line is written in English - the rule this call would write carries non-Latin script (Cyrillic, the Japanese syllabaries, CJK, Arabic or Hangul) and is refused. Name the rule in English. Nothing was written.", { refused: true, wrote: false, missing: "english" });
const legacyFile = String(params.file || "").trim();
const target = String(params.target || "").trim();
const pathArg = String(params.path || "").trim();
const liveRules = liveRulesPathOf(deps);
const machineText = machineRulesPathOf(deps);
if (legacyFile !== "") return textResult(toolName + ": the write names its place by target or by the owner of the rule, not by a file path. The places are machine (the machine's own rules text at " + machineText + "), user (the reader's global AGENTS.md at " + liveRules + ") and project (the AGENTS.md of the project, named by an optional path when the working root holds several). Pass rule and, for a plain unrouted sentence, target. Nothing was written.", { refused: true, wrote: false, missing: "target" });
if (target !== "" && !["machine", "user", "project"].includes(target)) return textResult(toolName + ": the write names its place by target - machine, user or project - or lets the rule itself name its owner. Got " + JSON.stringify(target) + ". Nothing was written.", { refused: true, wrote: false, missing: "target" });
if ((target === "machine" || target === "user") && pathArg !== "") return textResult(toolName + ": the path argument works for the project's place alone - it names which project under the working root a rule belongs to when that root holds several. The " + target + " place stands at " + (target === "machine" ? machineText : liveRules) + " and needs no path. Nothing was written.", { refused: true, wrote: false, missing: "path" });
let projectDir = "";
if (target === "project" || (target === "" && pathArg !== "")) {
projectDir = pathArg === "" ? deps.cwd() : (pathArg.startsWith("/") ? pathArg : join(deps.cwd(), pathArg));
if (pathArg !== "" && !deps.existsDir(projectDir)) return textResult(toolName + ": the path names no existing directory - " + projectDir + " is not a directory this machine holds, and the write mints no directory for a path. Name a project the root already holds, or leave the path out for the working directory. Nothing was written.", { refused: true, wrote: false, missing: "path" });
}
const projectPath = projectDir === "" ? "" : join(projectDir, "AGENTS.md");
const explicitFile = target === "machine" ? machineText : target === "user" ? liveRules : target === "project" ? projectPath : "";
const heldSkills = skillsListedFor(deps, skillDirectoriesOf(deps));
const homeReading = coreHelpers.ruleHomeReadingOf(ruleText, explicitFile, heldSkills, {
target: target,
machinePath: machineText,
readerPath: liveRules,
projectPath: projectPath,
});
if (homeReading.home === "ambiguous") {
const candidates = (homeReading.candidates || []).map((candidate: any) => candidate.home + (candidate.path ? " at " + candidate.path : "") + " - " + candidate.fact).join("; ");
return textResult(toolName + ": no byte was written because more than one home fits. " + homeReading.fact + (candidates ? " Candidates: " + candidates : "") + ". Name the owner in the rule or choose one candidate explicitly.", { refused: true, wrote: false, home: "ambiguous", candidates: homeReading.candidates || [] });
}
if (homeReading.home === "skill") {
return textResult(toolName + ": the situation belongs to a skill this machine holds at " + homeReading.path + " - no rules sentence was written. The sentence that skill body would carry: " + homeReading.sentence + ". A skill body moves through the change that carries it.", { wrote: false, refused: false, home: "skill", skillFile: homeReading.path });
}
const path = String(homeReading.path || explicitFile || "");
if (path === "") return textResult(toolName + ": the rule has no rules-file home. Name target machine, user or project, or make the rule's owner explicit. Nothing was written.", { refused: true, wrote: false, missing: "target" });
const sentence = String(homeReading.sentence || ruleText);
const forUser = path === liveRules;
let held: string | null = null;
try { held = deps.readFile(path); } catch { held = null; }
if (held !== null && coreHelpers.ruleAlreadyPresent(held, sentence)) return textResult(toolName + ": the rule is already carried by " + path + "; nothing was written. " + coreHelpers.ruleLine(sentence), { refused: true, wrote: false, path: path });
const written = coreHelpers.appendRule(held, sentence);
const crossed = rulesLimitsViolationFor(path, written.text);
if (crossed !== null) return textResult(toolName + ": " + path + " would carry " + crossed.held + " " + crossed.limit + " and its own bound is " + crossed.bound + " (RULES_LIMITS and MACHINE_RULES_LIMITS in units/workbench/kernel.js). The rule this call would add cannot be kept beside the ones already held: " + coreHelpers.ruleLine(sentence) + ". Nothing was written - trade it for a rule the file already carries, or write it into the rules file of the repository it belongs to.", { refused: true, wrote: false, path: path, limit: crossed.limit, held: crossed.held, bound: crossed.bound });
deps.mkdir(dirname(path));
deps.writeFile(path, written.text);
// A write is a fact, not merely a file event. Invalidate the reading for every home; the next request and the
// next standing-prompt composition read the new text rather than waiting for a watch callback.
forgetRulesReadingOf(deps, path);
work.rulesOutOfDate = true;
if (forUser) rulesWrittenDuringRun(deps, work, written.text);
else deps.log("rules write: " + path + " gained a rule in this run; the next request and standing-prompt composition read it");
const routeNote = homeReading.routeSkill ? "\n\nSkill route written: " + homeReading.routeSkill.name + " at " + homeReading.routeSkill.file + ". The rules text carries the pointer, not the skill body." : "";
return textResult(
toolName + ": " + (written.created ? "created " : "appended to ") + path + (written.created ? " and wrote the rule into it" : " with the rule") + ". " + coreHelpers.ruleLine(sentence) +
(written.created ? "\n\nThe file had no rules of its own before this call, so it starts with a Rules heading." : "") +
"\n\nThe file now carries " + rulesShapeOf(written.text).rules + " rules." +
"\n\nHome weighed: " + homeReading.home + " - " + homeReading.fact + routeNote +
(forUser ? "\n\nThis is the one rules text every project's runs are greeted with: the standing text this run is met with and the request it sends next carry the rule, and nothing about the move is written into the session. It carries rules that hold for every project, not for one repository." : ""),
{ wrote: true, created: written.created, path: path, rules: rulesShapeOf(written.text).rules, liveRulesFile: forUser, home: homeReading.home, routeSkill: homeReading.routeSkill || null },
);
}

export default function activate(pi: PiHost, injected?: Partial<Deps>) {
	const deps = makeDeps(injected);
	const work = makeWorkState();
	// Row 1.5: a machine that still carries the bridge's name for a setting is told which names this process reads.
	for (const line of legacySettingWarnings(process.env)) deps.log(line);
	// Rows 3.1 to 3.3 of the-rules-name-the-way-to-a-tool-not-the-tools: three readings of the harness this process
	// runs under, wired before the tools are built because two of them decide what gets built. The mode is pi's own
	// setting, the surface is the two tool lists pi answers, and the declared set is something an extension is allowed
	// to change (docs/extensions.md, pi.getActiveTools() / pi.getAllTools() / pi.setActiveTools()). A host that answers
	// nothing keeps the surface this repository registers today, which is what the wiring tests whose fake host carries
	// only registerTool depend on.
	deps.sessionMode = () => {
		try {
	// SAFETY: pi's host interface does not declare getSettings yet (docs/extensions.md names it, and
		// pi's own codemode extension calls it); the call site checks that it is a function before calling it,
		// so the cast only describes what that check enforces.
		const host = pi as unknown as { getSettings?: () => { codemode?: { mode?: string } } | undefined };
			return typeof host.getSettings === "function" ? String(host.getSettings()?.codemode?.mode ?? "") : "";
		} catch {
			return "";
		}
	};
	deps.setDeclaredTools = (names: string[]) => {
// SAFETY: same host interface, same runtime check - pi documents setActiveTools as an extension
		// call and older hosts answer without it, which deps.setDeclaredTools reports as false.
		const host = pi as unknown as { setActiveTools?: (names: string[]) => void };
		if (typeof host.setActiveTools !== "function") return false;
		host.setActiveTools(names);
		return true;
	};
	// Decision 1: the exposure rule follows the mode the harness reports, not a name this repository keeps to itself.
	// On this machine codemode.mode is "only", the mode every tool here is registered deferred under.
	const background = wireBackgroundWork(pi, deps, modeFromHarness(deps.sessionMode()));
	for (const tool of buildTools(deps, work, modeFromHarness(deps.sessionMode()))) pi.registerTool(tool);
	for (const tool of background.tools) pi.registerTool(tool);
	// /workbench_init - the command a reader runs after an install to check the stand-up: settings, rules
	// catalogue, entry skills. pi does not run lifecycle scripts on a package install (docs/quickstart.md: "Pi does
	// not require dependency lifecycle scripts for a normal npm installation"), so this command carries the check.
	const commandHost = pi as unknown as { registerCommand: (name: string, def: unknown) => void };
	if (typeof commandHost.registerCommand === "function") {
		registerWorkbenchInitCommand(commandHost, deps, pi);
		registerSurfaceAuditCommand(commandHost, deps, pi);
	}
	// Row 2.2 of the-rules-and-tools-are-measured-then-cut used to hand the measures of this repository to the run
	// as a tool. Row 1.2 of the-machine-stops-measuring-its-runs took that registration out: nothing here runs a
	// reading over the machine's own runs.
	// Row 3.2: what this process was actually shown. A session resumed under its own transcript restores the tool
	// loadout recorded there - measured 2026-11-18 in the process restarted for row 2.2, where all ten tools were
	// still declared and `tool_search` answered "No matching tools found." to four queries including the exact tool
	// name, because searchAndLoad (dist/extensions/tool-search/tool.js) keeps only candidates that are searchable and
	// not already active. These two lists are the only honest way to answer "did the deferral reach this session?".
	deps.sessionToolInventory = () => {
		try {
			// SAFETY: pi's host interface does not declare these two methods yet; the call site checks at runtime
			// that each one is a function before calling it, so the cast only describes what that check enforces.
			const tools = pi as unknown as { getAllTools?: () => unknown[]; getActiveTools?: () => unknown[] };
			const all = typeof tools.getAllTools === "function" ? tools.getAllTools() : null;
			const active = typeof tools.getActiveTools === "function" ? tools.getActiveTools() : null;
			if (!all || !active) return null;
			// Row 2.2 of a-run-reaches-a-tool-by-its-own-words: the same reading carries what each tool's own
			// declaration says - its argument names and the words its `action` parameter may take - because the
			// catalog and the pointer are composed from that, not from a table copied into this file.
			return {
				registered: (all as any[]).map((t: any) => {
					const shape = coreHelpers.declarationShape(t.parameters);
					return { name: String(t.name), exposure: String(t.exposure ?? ""), source: String((t.sourceInfo && t.sourceInfo.path) || ""), args: shape.args, actionValues: shape.actionValues, description: typeof t.description === "string" ? t.description : "", parameters: t.parameters };
				}),
				declared: (active as any[]).map(String),
			};
		} catch {
			return null;
		}
	};
	if (typeof pi.on === "function") {
		// One subscription, three questions asked of every tool call: is this the CLI in a shell, is this a row
		// ticked without its evidence, and does a writing tool carry a substitution marker in its text. The guards
		// stand in one list, each with its own memory, and the first one that answers wins - so adding a guard is
		// adding it to the list, not rewriting the subscription. Row 1.4 of guards-declare-instead-of-refusing moved
		// two of them to the other side of a call: they no longer stop it, they carry the advice with its result,
		// and the map below is what the tool_result subscription reads.
		const callPointers = new Map<string, string>();
		// Rows 1.1-1.4 of no-foreground-shell-step-runs-unbounded: the calls this extension bounded, by id, holding
		// the value it put in so the result of one that ran into the bound can name it. Cleared when the run ends.
		const boundedCalls = new Map<string, number>();
		const searchAdvised = new Set<string>();
		const callAdvice = carryCallAdvice(deps, callPointers);
		const guards = [editCallWholeGuard(deps, pi), shellStepToolNotice(deps, callPointers, searchAdvised)];
		pi.on("tool_call", async (event: any) => {
			// Rows 1.1-1.3 of no-foreground-shell-step-runs-unbounded: the bound is written into the call in place
			// before the guards read its command text (docs/extensions.md: tool_call.input is an in-place mutation
			// later handlers see).
			const boundedSeconds = shellCallBound(deps, event);
			if (boundedSeconds > 0 && typeof event.toolCallId === "string") boundedCalls.set(event.toolCallId, boundedSeconds);
			for (const guard of guards) {
				const answer = await guard(event);
				if (answer !== undefined) return answer;
			}
			return undefined;
		});
		// Row 1.2 of guards-declare-instead-of-refusing: the search ran, so its result carries the pointer to the
		// ready-made tools. Its own subscription because a tool_call handler answers only {block, reason} - holding a
		// call back is the only thing that channel can do, and that is not this bridge's place (the reader's word of
		// 2026-11-20). tool_result is the channel that speaks to the model beside a call that ran
		// (docs/extensions.md: "tool_result ... Can modify result").
		pi.on("tool_result", callAdvice);
		// Row 1.4 of no-foreground-shell-step-runs-unbounded: a step the bound stopped says so in the answer the run
		// reads back and in the journal line.
		pi.on("tool_result", (event: any) => {
			// step-over-bound is the trigger the shell bound of rows 1.1-1.4 of no-foreground-shell-step-runs-unbounded
			// computes: a call this extension bounded came back cut.
			const cut = shellBoundNotice(deps, boundedCalls)(event);
			if (cut !== undefined) work.steppedOverBound = true;
			return cut;
		});
		// Row 1.7 of rules-are-complied-with-and-reconciled-at-every-boundary: the opening of a skill the reader's rules
		// text names is counted once per session, in the log alone - the body characters the run paid for it.
		const skillOpens = ruleSkillOpenCountingOf(deps, [join(deps.agentHome(), "skills"), join(deps.sourceRoot(), "skills")]);
		pi.on("tool_result", async (event: any) => skillOpens(event));
		// Row 1.1 of the-changed-skill-is-pulled-from-the-context-and-read-again: the watch over the skill files
		// whose text has entered this session's context. An opening of a skill file arms the asynchronous watch on
		// the same tool_result channel the rule-named opening count stands on; the registry holds the watch and the
		// reading's stamp, and a model request consults the held state only and reads no skill file.
		const skillWatches = loadedSkillWatchesOf(deps);
		pi.on("tool_result", async (event: any) => skillWatches.onToolResult(event));
		// Row 1.4 of the same change: a skill-shaped block standing in the context arms the watch on the file it
		// names - message_end sees pi's /skill:name expansion as it arrives, off the request path.
		pi.on("message_end", async (event: any) => skillWatches.onMessageEnd(event));
		// Row 1.3 of the-changed-skill-is-pulled-from-the-context-and-read-again: a watch is released when the
		// skill's text leaves the context - the conversation the next request is built from no longer holds an
		// opening of the file - and every watch is closed on session shutdown, as the rule watches are. The
		// release scan reads the messages in memory and reads no file.
		// Row 2.1 of the same change: the pull runs at the same point - the context the next request is built from.
		// A stale standing of a moved skill's text is replaced by the marker line in the list the request carries, and
		// the changed list is handed back so pi replays it; the session record stands outside this hook and is not touched.
		pi.on("context", async (event: any) => {
			const messages = event && Array.isArray(event.messages) ? event.messages : null;
			if (!messages) return undefined;
			skillWatches.releaseGoneOf(messages);
			const pull = skillWatches.pullFrom(messages);
			if (pull) return { messages: pull.messages };
			return undefined;
		});
		pi.on("session_shutdown", () => { skillWatches.closeAll(); });
		pi.on("agent_end", async () => { boundedCalls.clear(); });
		// Row 3.1: the declared set is read and, when the process reports the code-pattern tools, widened - before
		// the model is asked anything in the run. No message is handed with it: the widened set is the whole statement.
		pi.on("before_agent_start", async () => { declareCodePatternTools(deps); });
		// Row 4.1 of enforced-drafts-and-mechanical-tool-choice: one entry per compaction, naming the recall tool and the
		// arguments that make it travel. Its own subscription, because a compaction is an event of its own and a failed
		// entry write must not reach into the run-start handlers.
		pi.on("session_compact", async (event: any, ctx?: any) => { stateCompactionRecallPointer(pi, deps, event, ctx); });
		// Rows 1.1-1.3 of a-skill-is-carried-when-its-trigger-holds: reader-message is a trigger the extension counts
		// on this event. It stood here beside the reminder that stamped the duty line onto every reader message; the
		// duty stands in the standing text alone now, so only the counting is left (the-rules-reminder-stops-
		// interrupting-tool-results, row 1.2).
		pi.on("message_end", async (event: any) => {
			if (event && event.message && event.message.role === "user") work.readerMessages += 1;
			return undefined;
		});
		// Row 1.1: the standing machine rules ride the run's prompt as one named section. Its own subscription, because
		// it mutates systemPromptOptions.sections in place instead of injecting a message (docs/extensions.md,
		// before_agent_start: collections are mutable, and later handlers see the change).
		// Every watched rules text is read through the same path inventory. Pi's contextFiles can name a second
		// worktree; ancestry discovery covers the ordinary local and ancestor AGENTS.md files.
		let rulesContextPaths: string[] = [];
		const contextPathsFrom = (...values: any[]): string[] => {
			const paths: string[] = [];
			const add = (value: any) => {
				if (typeof value === "string") {
					if (basename(value).toLowerCase() === "agents.md" && !paths.includes(value)) paths.push(value);
					return;
				}
				if (Array.isArray(value)) { for (const entry of value) add(entry); return; }
				if (!value || typeof value !== "object") return;
				if (typeof value.path === "string") add(value.path);
				for (const key of ["contextFiles", "files"]) if (Array.isArray(value[key])) add(value[key]);
				for (const key of ["systemPromptOptions", "projectContext"]) if (value[key] && typeof value[key] === "object") add(value[key]);
			};
			for (const value of values) add(value);
			return paths;
		};
		const rememberContextPaths = (paths: string[]) => {
			for (const path of paths) if (!rulesContextPaths.includes(path)) rulesContextPaths.push(path);
		};
		const rulesSection = machineRulesSection(deps);
		const carrier = { examined: 0, rewritten: 0, right: 0 };
		let carriedBlock = "";
		const freshRulesBlock = () => {
			try { return markedWatchedRulesBlocks(deps, rulesContextPaths).join("\n\n"); } catch { return ""; }
		};
		const rulesLook = (moment: string, quiet: boolean, ...values: any[]) => {
			rememberContextPaths(contextPathsFrom(...values));
			const block = freshRulesBlock();
			if (block === "") return;
			const standing = carriedBlock !== "" && carriedBlock === block;
			carriedBlock = block;
			if (standing && quiet) return;
			deps.log("rules check at " + moment + ": " + (standing ? "the held reading already stands in the blocks this session carries" : "the blocks are restated for the next request"));
		};
		pi.on("before_agent_start", async (event: any, ctx: any) => {
			rememberContextPaths(contextPathsFrom(event, ctx));
			carriedBlock = freshRulesBlock();
			let outcome = "skipped";
			try { outcome = String((await rulesSection(event, ctx, rulesContextPaths)) || "skipped"); } catch { outcome = "skipped"; }
			carrier.examined += 1;
			if (outcome === "added" || outcome === "replaced") carrier.rewritten += 1;
			else if (outcome === "already right") carrier.right += 1;
		});
		pi.on("session_tree", async (event: any, ctx: any) => { rulesLook("session tree", false, event, ctx); });
		pi.on("session_compact_failed", async (event: any, ctx: any) => { rulesLook("failed compaction", false, event, ctx); });
		pi.on("session_start", async (event: any, ctx: any) => {
			if (event && event.reason !== "startup") rulesLook("session " + String(event.reason || "replaced"), false, event, ctx);
		});
		pi.on("context", async (event: any, ctx: any) => { rulesLook("a conversation another handler rewrote", true, event, ctx); });
		
		// One watch per watched file, never a watch over the agent home or a project directory. The registry is
		// reconciled when Pi hands a new context inventory, and every handle is closed at session shutdown.
		const rulesWatchers = new Map<string, { close: () => void }>();
		const closeRulesWatcher = (path: string) => {
			const key = resolve(path);
			const handle = rulesWatchers.get(key);
			if (handle) { try { handle.close(); } catch { /* already gone */ } }
			rulesWatchers.delete(key);
		};
		const syncRulesWatches = (suppliedPaths: string[] = []) => {
			rememberContextPaths(suppliedPaths);
			let paths: string[] = [];
			try { paths = watchedRulesTextsOf(deps, rulesContextPaths); } catch (error) {
				deps.log(`rules watch: cannot inventory watched rules: ${error instanceof Error ? error.message : String(error)}`);
			}
			const desired = new Set(paths.map((path) => resolve(path)));
			for (const key of [...rulesWatchers.keys()]) if (!desired.has(key)) closeRulesWatcher(key);
			for (const path of paths) {
				const key = resolve(path);
				if (rulesWatchers.has(key)) continue;
				try {
					const handle = deps.watchFile(path, (file) => {
						forgetRulesReadingOf(deps, path);
						work.rulesOutOfDate = true;
						deps.log(`rules watch: ${file || path} changed - the reading this session held of it is retired and the standing text is out of date`);
					});
					if (handle) rulesWatchers.set(key, handle);
				} catch (error) {
					deps.log(`rules watch: cannot watch ${path}: ${error instanceof Error ? error.message : String(error)}`);
				}
			}
		};
		pi.on("session_start", (event: any, ctx: any) => { syncRulesWatches(contextPathsFrom(event, ctx)); });
		pi.on("before_agent_start", (event: any, ctx: any) => { syncRulesWatches(contextPathsFrom(event, ctx)); });
		pi.on("session_shutdown", () => {
			for (const key of [...rulesWatchers.keys()]) closeRulesWatcher(key);
		});
		
		// An invalidated prompt cache is the right price for the right rules text. The decision reads the same
		// complete set as the request guard; a local AGENTS.md cannot be left out of that comparison.
		pi.on("cache_warming_decision", async (_event: any) => {
			const block = freshRulesBlock();
			if (block === "" || carriedBlock === block) return undefined;
			deps.log("cache warming: the standing rules moved since the blocks this run was met with; the out-of-date prompt is not kept warm (cache_warming_decision answered stop)");
			return { action: "stop" };
		});
		
		// A compaction summary is never rewritten. Each fresh watched block is restored as its own entry only when
		// the summary does not already carry a block naming that same file. Thus a summary with no marks receives
		// the complete set, and a summary with one mark does not receive a second copy of that file.
		pi.on("session_compact", async (event: any, ctx: any) => {
			const blocks = markedWatchedRulesBlocks(deps, rulesContextPaths);
			if (blocks.length === 0) return undefined;
			const summary = String(event && event.compactionEntry && event.compactionEntry.summary || "");
			const summaryFiles = markedBlocksOf(summary).map((entry) => entry.file).filter((file) => file !== "");
			const missing = blocks.filter((block) => {
				const file = blockFileOf(block);
				return file === "" || !summaryFiles.some((held) => held === file);
			});
			if (missing.length === 0) return undefined;
			const host = ctx && (ctx.pi || ctx);
			if (!host || typeof host.sendMessage !== "function") {
				deps.log("rules carry: the session hands no pi of its own, so the missing rules blocks cannot be injected after a compaction summary");
				return undefined;
			}
			for (const block of missing) {
				await host.sendMessage({ customType: "workbench-rules", content: block, display: false, details: { reason: String((event && event.reason) || "compact"), file: blockFileOf(block), injectedAfter: "a compaction summary" } }, { triggerTurn: false });
			}
			deps.log(`rules carry: restored ${missing.length} watched rules block(s) after a compaction summary`);
			return undefined;
		});
		pi.on("agent_end", async () => {
			if (carrier.examined === 0) return;
			deps.log("rules carrier: examined " + carrier.examined + ", rewritten " + carrier.rewritten + ", already right " + carrier.right);
			carrier.examined = 0; carrier.rewritten = 0; carrier.right = 0;
		});
		
		// The request guard is the last boundary before the provider. It always offers the complete live set, so a
		// request that arrived without a section is guarded too, and a changed local file is carried by the next request.
		pi.on("before_provider_request", async (event: any) => {
			let fresh = "";
			try { fresh = markedWatchedRulesBlocks(deps, rulesContextPaths).join("\n\n"); } catch { fresh = ""; }
			if (fresh === "") return undefined;
			const rewritten = payloadWithRules(event && event.payload, fresh);
			if (!rewritten.patched) return undefined;
			work.rulesOutOfDate = false;
			const instructionsAfter = systemTextOfPayload(rewritten.payload);
			const probe = movedTextProbe(work.rulesMovedEntries, work.rulesMovedText);
			const movedStands = probe !== "" && instructionsAfter.found && instructionsAfter.text.includes(probe);
			deps.log(`rules carry: the request this run is sending was rewritten with the live rules text (${rewritten.action} in its ${rewritten.where} part; ${work.rulesMoved && work.rulesMoved.length ? "rules moved: " + work.rulesMoved.join(", ") : "no rule had moved since the last reading"}; ${movedStands ? "it now carries the moved text" : (probe === "" ? "nothing had moved to carry" : "the moved text was not found in it")})`);
			work.rulesMovedEntries = null;
			work.rulesMovedText = null;
			work.rulesMoved = null;
			// Pi assigns this handler's return as the payload itself, never as a { payload } wrapper.
			return rewritten.payload;
		});
		// Rows 1.2-1.3 of a-run-is-told-the-skills-it-chose: the same section mechanism, used to state which of the
		// machine's skills carry the work in front of this run. Mutated rather than injected, for the same reason the
		// standing rules are.
		const skillsSection = skillSelectionSection(deps, work);
		pi.on("before_agent_start", async (event: any, ctx: any) => { await skillsSection(event, ctx); });
		// Row 3.2 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30: "We
		// replace the prompt whole; I want the agent to know only the rules we tell it". Registered after the
		// rules and skill sections so the text it composes carries what those handlers read; the forced text replaces the
		// whole prompt, and an empty rules text forces nothing (units/workbench/standing-prompt.js).
		const standingPrompt = standingPromptReplacement(deps);
		pi.on("before_agent_start", async (event: any, ctx: any) => { await standingPrompt(event, ctx); });
	}
}

// Row 3.2 of enforced-drafts-and-mechanical-tool-choice: a text search aimed at source files. The cost is counted by
// this repository's own session scanner (125 searches aimed at source files in one session, against 3 calls of the
// semantic tools) and by the work table above (grep stood in 246 script runs and sed in 149 over one transcript, while
// the code-pattern names were called twice between them). The suffixes below are the set the scanner counts with
// (tools/agent-measure/session-scan.mjs, its source-glob default); they stand a second time here because an installed
// extension carries no module from that directory, and the wiring test reads both files to tie them.
export const SOURCE_SUFFIXES = ["go", "ts", "tsx", "mjs", "js", "py"];
// Row 4.4: the verbs are the code-pattern row's own (SHELL_SEARCH_VERBS), read from the catalog - this file no
// longer keeps a verb list beside the table it is supposed to describe.
const TEXT_SEARCH_VERBS = SHELL_SEARCH_VERBS;

// Words of a shell piece, quoted runs kept whole. Not a shell parser: it answers one question, which token names a
// file or a glob.
function shellTokensOf(piece: string): string[] {
	const out: string[] = [];
	const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
	let token = re.exec(piece);
	while (token !== null) {
		const value = token[1] !== undefined ? token[1] : token[2] !== undefined ? token[2] : token[3];
		if (value) out.push(value);
		token = re.exec(piece);
	}
	return out;
}

// The suffix of a word, and only when the word names a file and the suffix is of a source kind. A directory, a log,
// a configuration file and a session transcript answer the empty string, which is what keeps the reading of them
// running: a .go file is source, settings.json and run.jsonl are not.
function sourceSuffixOf(word: string): string {
	const base = word.slice(word.lastIndexOf("/") + 1).replace(/"/g, "");
	const dot = base.lastIndexOf(".");
	if (dot <= 0) return "";
	const suffix = base.slice(dot + 1).toLowerCase();
	return SOURCE_SUFFIXES.includes(suffix) ? suffix : "";
}

// One notice per step, then the same step runs: the pointer with a memory the shell leak already uses.
// A guard that reads a step can be wrong about it, so what it says is said beside a call that ran rather than in
// front of a call it stopped: the reader's word of 2026-11-20 (in the proposal of guards-declare-instead-of-
// refusing) is that this side does not block a tool call, and a call the model makes that we did not want means the
// tools were declared or explained badly. Rows 4.4-4.5 of the-rule-check-leaves-and-the-tool-notice-is-unified give
// the two readings of a step: a search verb over files of a source kind, and a step that runs a program the catalog
// lists under `runs` as work a tool answers - the latter with no path rule at all. A search over a whole tree is
// left unmentioned (no path rule tells a source tree from a tree of records), and so is a program the catalog
// does not list.
function shellStepToolNotice(deps: Deps, pointers: Map<string, string>, advised: Set<string>) {
	return async function onToolCall(event: any): Promise<unknown> {
		if (!isShellStep(event)) return undefined;
		const command = event.input && typeof event.input.command === "string" ? event.input.command : "";
		if (!command.trim()) return undefined;
		const hit = searchHitOf(command);
		// Row 4.4: the same leak read the other way - a step that runs a program the catalog lists as work a tool
		// answers. The search reading wins when a step does both, and a program no row lists stays unmentioned.
		const programHit = hit ? null : programStepOf(command);
		if (!hit && !programHit) return undefined;
		const key = command.trim();
		// Once per step: the same command again is the writer's own reading, not a question to answer twice.
		if (advised.has(key)) return undefined;
		if (advised.size >= 256) advised.clear();
		advised.add(key);
		const notice = noticeOf(deps, hit, programHit);
		if (event && typeof event.toolCallId === "string" && event.toolCallId) {
			if (pointers.size >= 256) pointers.clear();
			pointers.set(event.toolCallId, notice.advice);
		}
		deps.log(notice.log);
		return undefined;
	};
}

// The search reading of a step, lifted out of the notice so the step reads as one question and one answer: a
// step is read piece by piece, and the first search verb over files of a source kind names the hit the notice
// carries - the verb, the pattern it was looking for, the target word and the suffix it found.
type SearchHit = { verb: string; pattern: string; target: string; suffix: string };

function searchHitOf(command: string): SearchHit | null {
	for (const piece of command.split(/[;&|]{1,2}/)) {
		const tokens = shellTokensOf(piece.trim());
		const verbIndex = tokens.findIndex((token) => TEXT_SEARCH_VERBS.includes(String(token).split("/").pop() ?? ""));
		if (verbIndex < 0) continue;
		const verb = String(tokens[verbIndex]).split("/").pop() ?? "";
		let pattern = "";
		for (const token of tokens.slice(verbIndex + 1)) {
			const word = String(token);
			if (word.startsWith("--include=") || word.startsWith("--exclude=")) {
				const includeSuffix = sourceSuffixOf(word.slice(word.indexOf("=") + 1));
				if (includeSuffix) return { verb, pattern, target: word, suffix: includeSuffix };
				continue;
			}
			if (word.startsWith("-")) continue;
			if (!pattern) { pattern = word; continue; }
			const suffix = sourceSuffixOf(word);
			if (suffix) return { verb, pattern, target: word, suffix };
		}
	}
	return null;
}

// The notice a step composes and the journal line beside it (rows 4.4-4.5): the search reading names the verb,
// the target and the suffix, and the program reading names the work the row carries and the tool of that row.
// The tool sentence is the same in both, and its fallback names the finding answer.
function noticeOf(deps: Deps, hit: SearchHit | null, programHit: { row: CatalogGroup; program: string } | null): { advice: string; log: string } {
	const searchRow = SHELL_SEARCH_ROWS[0];
	const tool = hit
		? searchToolOf(deps, searchRow, hit.pattern)
		: catalogToolOf(deps, programHit ? programHit.row.tools[0] : "");
	if (hit) {
		return {
			advice:
				hit.verb + " over " + hit.target + " searches the text of files of a source kind (*." + hit.suffix + ")." +
				toolSentenceOf(tool) +
				(hit.pattern ? " The pattern you were looking for stands in the call: " + hit.pattern.slice(0, 120) + "." : "") +
				" This search ran; the shell is not held back here.",
			log: "source-search: " + hit.verb + " over " + hit.target + " (suffix ." + hit.suffix + ") ran; the notice names " + (tool || "no tool this process reports") + " and travels with the result",
		};
	}
	const row = programHit ? programHit.row : searchRow;
	const program = programHit ? programHit.program : "";
	return {
		advice:
			"This step runs " + program + ". The work it does - " + row.work + " -" +
			toolSentenceOf(tool) +
			" This step ran; the shell is not held back here.",
		log: "tool-notice: " + program + " ran; the notice names " + (tool || "no tool this process reports") + " and travels with the result",
	};
}

// The tools this process actually reports, read from its own catalog: the rows of `this.registry.descriptors()`
// carry no extension name, so it is the manifest text - "name <params>", the shape the agent's own rules tell it
// to write calls in - that is searched for the name. A name no manifest carries is a tool this process does not
// answer with, and naming it would put a call in front of the agent that it cannot make.
function reportedCatalogTools(deps: Deps): Map<string, CatalogEntry> {
	const inventory = typeof deps.sessionToolInventory === "function" ? deps.sessionToolInventory() : null;
	// Row 2.3: the notice names the tool with the shape its own declaration carries, the same reading the catalog
	// uses - no hand-written argument line is left anywhere in this file.
	const reported = new Map<string, CatalogEntry>();
	if (inventory) {
		for (const tool of (inventory.registered || [])) reported.set(String(tool.name), tool as CatalogEntry);
		for (const name of (inventory.declared || [])) if (!reported.has(String(name))) reported.set(String(name), String(name));
	}
	return reported;
}

// A tool a catalog row names, spelled the way this machine spells a call to it - or nothing, when this process
// does not report it.
function catalogToolOf(deps: Deps, name: string): string {
	if (!name) return "";
	const reported = reportedCatalogTools(deps);
	if (!reported.has(name)) return "";
	return catalogShape(reported.get(name) || name);
}

// Row 4.4's shape rule, read from the row and not from the guard: a question put by NAME - one word that reads
// like a defined identifier - goes to the row's `nameTool`; a question put as a SHAPE goes to its `shapeTool`.
// That choice was measured wrong the other way round (issue 2026-12-06-03): naming ast_grep_search for a symbol
// ended three calls on Go method patterns the tool never matches.
function searchToolOf(deps: Deps, row: CatalogGroup, pattern: string): string {
	const byName = /^[A-Za-z_][A-Za-z0-9_]*$/.test(String(pattern || ""));
	const name = row.search ? (byName ? row.search.nameTool : row.search.shapeTool) : String(row.tools[0] || "");
	return catalogToolOf(deps, name);
}

// Row 4.4: the row a step belongs to, read from the first program it runs. A step is read piece by piece
// (`a | b`, `a; b`, `a && b`) and a row owns the step when it lists that program under `runs`.
function programStepOf(command: string): { row: CatalogGroup; program: string } | null {
	for (const piece of command.split(/[;&|]{1,2}/)) {
		const tokens = shellTokensOf(piece.trim());
		if (!tokens.length) continue;
		const program = String(tokens[0]).split("/").pop() || "";
		for (const group of SHELL_PROGRAM_ROWS) {
				if (group.runs && group.runs.programs.includes(program)) return { row: group, program };
		}
	}
	return null;
}

// Row 4.5: the sentence both readings end with. Its fallback names the finding answer (row 3.2 of the-codemode-
// description-stands-in-the-rules-alone - the mode notice carries no catalog since row 3.1 of rules-carry-routes-
// and-machine-rules-stand-alone, and no tool list stands in the standing text since the reader's word of 2026-12-02).
function toolSentenceOf(tool: string): string {
	return tool
		? " That question answers more directly from " + tool + ", called from a codemode script."
		: " No ready-made tool of this machine answers that question; ask await tools.find_tool({ query }) from the script for the tool that does.";
}

// The second half of the same guard, on the channel that can speak beside a call: the call ran, and the pointer to
// the ready-made tools is added to what the model reads back.
// What a shell step that found nothing is answered with. Row 3.2 of the-codemode-description-stands-in-the-
// rules-alone, on the reader's word of 2026-12-02: «bash must return the tool-search tool
// if it found nothing». Measured 2026-12-02 in this machine's own process through its own shell tool: grep -R and rg
// of a pattern no file holds answer an empty output with exit 1, and ls of a missing path answers its own line with
// exit 2 - a step carrying a fact, which gains nothing. Nothing found is read as a step whose answer carries no
// output of its own while the step did not succeed, on either signal the harness gives: the isError flag of the
// result, or the exit code the shell answer prints. A step that succeeded, or one whose answer carries text of
// its own, is passed as it arrived, and the line is never added beside a pointer that already travelled.
const SHELL_FOUND_NOTHING_LINE = "This step ran and answered with nothing of its own. Nothing found is a question for the finding answer: ask await tools.find_tool({ query }) from the script, or go on with what the step answered.";
function shellFoundNothingAdvice(content: unknown, isError: boolean): string {
	const text = (Array.isArray(content) ? content : []).map((part) => (part && typeof part.text === "string" ? part.text : "")).join("");
	const at = text.indexOf('"output":"');
	const rest = at === -1 ? text : text.slice(at + 10);
	const carriesText = at === -1 ? text.trim() !== "" : rest.length > 0 && rest[0] !== "\"";
	if (carriesText) return "";
	const exit = text.match(/"exit_code"\s*:\s*(-?\d+)/);
	const failed = isError === true || (exit !== null && exit[1] !== "0");
	if (!failed) return "";
	return SHELL_FOUND_NOTHING_LINE;
}

function carryCallAdvice(deps: Deps, pointers: Map<string, string>) {
	return async function onToolResult(event: any): Promise<unknown> {
		if (!isShellStep(event) || typeof event.toolCallId !== "string") return undefined;
		const content = Array.isArray(event.content) ? event.content.slice() : [];
		const advice = pointers.get(event.toolCallId);
		if (advice) {
			pointers.delete(event.toolCallId);
			content.push({ type: "text", text: "workbench: " + advice });
			deps.log("source-search: the pointer travelled with the result of " + event.toolCallId);
			return { content };
		}
		const found = shellFoundNothingAdvice(event.content, event.isError === true);
		if (!found) return undefined;
		content.push({ type: "text", text: "workbench: " + found });
		deps.log("shell-found-nothing: the finding answer travelled with the result of " + event.toolCallId + " (the step carried no output of its own and did not succeed)");
		return { content };
	};
}

// Row 4.1 of enforced-drafts-and-mechanical-tool-choice: a compaction takes text out of what the next run reads, and
// the tool back is the session's own recall call. One entry per compaction names that tool, the arguments that make it
// travel, the session and work tree it reads, and the instruments this repository ships for measuring its own sessions
// - so the run after a compaction does not spend its first turns rediscovering the way back. The argument shapes are
// the ones the tool's own description answers with today (keyword query, entry range, expand, touched files, page,
// scope); they are written out here because the tool belongs to another extension and a run may need the reminder
// before it reads that description again.
export const COMPACTION_RECALL_POINTER_ENTRY_TYPE = "compaction-recall-pointer";
const RECALL_TOOL = "vcc_recall";
const RECALL_ARGUMENT_SHAPES = [
	"query \"<words or a regex>\" - keyword search, five results per page",
	"range [from, to] - the entries #from..#to in order, twenty per page",
	"expand [N, ...] - the full text of those entries",
	"mode \"touched\" - the files worked on, with their entry indices",
	"query \"#N:<path>\" and \"#N:<path>:full\" - the content of a path as of entry N",
	"page <n> - the next page of a query, a range or a touched list",
	"scope \"lineage\" (the default) or \"all\" (edited and retried branches too)",
];

// What one entry carries. Nothing here is remembered from an earlier run: the session name is what the harness answers
// now, the instrument list is read from the work tree now, and the compaction fields come from the event being
// answered - which is what keeps a second compaction from repeating the first one's record.
function stateCompactionRecallPointer(pi: PiHost, deps: Deps, event: any, ctx?: any) {
	if (typeof pi.appendEntry !== "function") {
		deps.log(COMPACTION_RECALL_POINTER_ENTRY_TYPE + ": not written - this harness gives the extension no appendEntry, so a compaction leaves no way back in the agent's own record");
		return;
	}
	const workTree = String((ctx && typeof ctx.cwd === "string" && ctx.cwd) || (event && typeof event.cwd === "string" && event.cwd) || "");
	let instrumentsDir = "";
	let instruments: string[] = [];
	if (workTree) {
		const dir = join(workTree, "tools", "agent-measure");
		try {
			if (existsSync(dir)) {
				instrumentsDir = dir;
				instruments = readdirSync(dir).filter((name: string) => /\.(mjs|py|js)$/.test(name)).sort();
			}
		}
		catch (e: unknown) {
			deps.log(COMPACTION_RECALL_POINTER_ENTRY_TYPE + ": the instruments of " + dir + " could not be read - " + (e instanceof Error ? e.message : String(e)) + "; the entry is written without them");
		}
	}
	const statement = {
		compaction: {
			reason: String((event && event.reason) || ""),
			fromExtension: Boolean(event && event.fromExtension),
			willRetry: Boolean(event && event.willRetry),
			id: String((event && event.compactionEntry && event.compactionEntry.id) || ""),
		},
		recallTool: RECALL_TOOL,
		recallArguments: RECALL_ARGUMENT_SHAPES,
		session: { id: sessionName(deps, ctx), file: ctx && ctx.sessionManager && typeof ctx.sessionManager.getSessionFile === "function" ? String(ctx.sessionManager.getSessionFile() || "") : "" },
		workTree: workTree,
		instrumentsDir: instrumentsDir,
		instruments: instruments,
	};
	try {
		pi.appendEntry(COMPACTION_RECALL_POINTER_ENTRY_TYPE, statement);
	}
	catch (e: unknown) {
		deps.log(COMPACTION_RECALL_POINTER_ENTRY_TYPE + ": not written - the entry could not be appended to the agent's record - " + (e instanceof Error ? e.message : String(e)));
		return;
	}
	deps.log(COMPACTION_RECALL_POINTER_ENTRY_TYPE + ": one entry appended for a compaction of reason " + statement.compaction.reason + ", naming " + RECALL_TOOL + ", session " + statement.session.id.slice(0, 12) + ", the work tree " + workTree + " and " + instruments.length + " instrument(s)");
}
