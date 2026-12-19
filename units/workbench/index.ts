// openspec.ts - the one openspec tool for a coding agent over the OpenSpec CLI: its action argument selects
// the question - the reads, the writes, the row close, the work record, the change lifecycle and the install -
// and restart_host, which ends the one process answering this session and no other.
//
// The action table, the row parser, the close rules and the version comparison live in
// openspec-core.js, plain JavaScript under node --test. This file is glue only: the pi registration,
// one child process per question, the file read and write a close needs, the upstream lookup, and the
// arming of the host's own close at the settle boundary.
//
// This file stands in its own repository (pi-workbench) and is declared with the harness's own package command
// (pi install <path>), so pi list names the checkout and a new pi process is what picks it up. It is not copied
// into the machine's package directory: the bridge's installer installs the bridge unit only.

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, realpathSync, rmSync, statSync, watch, writeFileSync } from "node:fs";
import { get } from "node:https";
import { homedir, tmpdir } from "node:os";
import { basename, delimiter, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// Tool discovery for the finding answer: BM25 search, name resolution, signature rendering and a catalog-group
// view, based on pi's discovery logic (@earendil-works/pi-codemode, packages/codemode/src/, v1.9.0, MIT).
import { searchTools, renderSignature, findTools, groupView, type DiscoveryEntry } from "./discovery.js";
import core from "./openspec-core.js";
import { buildBackgroundTools, createBackgroundQueue, createCommandRunner, createProcPressureReader, createScriptRunner } from "./background-work.js";
import { standingCallShapeTextOf, standingPromptReplacement } from "./standing-prompt.js";
import { KEEP_DECLARED, declarationCarrierTool } from "./declaration-carrier.js";
import { journalAppend } from "./journal.js";
import { cellOptionsOf, stripOptionsMarker } from "./cell-options.js";
import { MACHINE_RULES_SECTION, standingCallSpansOf, scriptDoorRulesOf, carriesRulesMark, DEFAULT_SHELL_BOUND_SECONDS, shellBoundNotice, shellCallBound, isShellStep, skillsListedFor, ruleNamedSkillsOf, ruleSkillsDanglingOf, SKILL_RULE_DANGLING_MARK, skillRoutesOf, routeSkillNamesOf, routeSituationOf, SKILL_RULE_SECTION_MARK, ruleSkillOpenCountingOf, loadedSkillWatchesOf, scriptParseAdvice, scriptToolRefusalAdvice, SCRIPT_DEAD_TEXT, SCRIPT_TOOL_WORK_RAN, changedRuleNumbers, forgetRulesReadingOf, liveRulesPathOf, machineRulesPathOf, machineRulesSection, markedMachineRulesBlock, markedRulesBlock, movedRuleLines, movedRulesOf, movedTextProbe, payloadWithRules, rulesLimitsViolationFor, rulesReading, rulesReadingsOf, rulesShapeOf, stepReminderOf, STEP_REMINDER_MARK, carriesNonLatinScript, systemTextOfPayload, standingMachineRules, watchedRulesTextsOf, defaultRulesSource } from "./kernel.js";
export { MACHINE_RULES_SECTION, liveRulesPathOf, machineRulesPathOf, machineRulesSection, markedMachineRulesBlock, markedRulesBlock, rulesReading, rulesReadingsOf, standingMachineRules, defaultRulesSource };

/**
 * The machine reads two rules texts: the reader's own at ~/.pi/agent/RULES.md and its machine text at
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
import { NodeReplRuntime, type NodeReplExecuteResult, type NodeReplRuntimeOptions, type NodeReplToolDetails } from "./repl/node-repl.js";
import { makeReplToolBridge } from "./repl/repl-tool-bridge.js";
import { PersistentEnv, type EnvResult } from "./repl/persistent-env.js";
import { PythonRunner } from "./repl/python-runner.js";
import { BashRunner } from "./repl/bash-runner.js";


export type RunResult = {
	code: number | null;
	stdout: string;
	stderr: string;
	killed: boolean;
	failedToStart: string | null;
};

export type Upstream = { tag: string | null; date: string | null };

// The repository that holds this extension's source, and the data home the installed extension keeps its own
// material in (its live rules text among it). Keeping the two named apart is what stops a run's own artifacts from
// landing in the checkout (row 1.4 of the-standing-rules-come-from-a-file-the-extension-re-reads).
// The unit stands at <repository>/units/workbench, so the repository is two levels above this file.
const WORKBENCH_SOURCE_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export type Deps = {
	/** The openspec binary: a path or a name on PATH. */
	binary: string;
	/** One CLI call, no shell. Tests fake it; the real one is a child process. */
	runCli: (argv: string[], timeoutMs: number, signal?: AbortSignal, cwd?: string) => Promise<RunResult>;
	/** Start a program of the machine by name: the head of argv is the program and the rest are its arguments.
	 * The journal readings go through this. A journal window belongs to `journalctl` and a unit's stamps to
	 * `systemctl`, and handing either to the OpenSpec CLI's argument line is the bug that made every reading on this
	 * machine answer "unknown command" (row 1.1 of the-journal-tool-runs-journalctl-and-systemctl, measured
	 * 2026-11-16, while its tests stayed green because the fake runner never looked at the program it was handed). */
	runProgram: (argv: string[], timeoutMs: number, signal?: AbortSignal, cwd?: string) => Promise<RunResult>;
	/** The directory the calling process works in, when it has one. */
	cwd: () => string;
	/** The REPL runtime the codemode door spawns for its session. Injectable so a measurement can drive the door's
	 * lifecycle and its resets without a live child process; left unset, the door spawns the real NodeReplRuntime. */
	replRuntimeFactory?: (options: NodeReplRuntimeOptions) => NodeReplRuntime;
	/** The environment directory ($REPL_ENV) the session's REPL runs with, when one is named. The door reads it on
	 * every call and resets the REPL when it moves, the way it does for the working directory. */
	replEnvDir?: () => string | undefined;
	/** Whether a non-js runtime's interpreter or shell is reachable on this machine. Injectable so a measurement
	 * can drive the unavailable-runtime refusal without removing the machine's python or bash; unset, the door
	 * checks PATH for the runtime's program (python3, bash). */
	runtimeAvailable?: (runtime: "python" | "bash") => boolean;
	/** The data home the installed extension keeps what it produces for itself in - its live rules text among it. */
	dataHome: () => string;
	/** The home the machine keeps its settings, packages and skills in - where the live rules text stands (row 1.1 of the-rules-file-is-one-file-in-the-agent-home). */
	agentHome: () => string;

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
	/** Installed version, or null when there is no binary to ask. */
	installedVersion: () => string | null;
	/** When the installed binary was built or copied, as a date. */
	binaryDate: () => string | null;
	/** The newest upstream release tag and its date, from the network. */
	fetchUpstream: () => Promise<Upstream>;
	/** Where upstream facts are kept between calls, so a question does not hammer the network. */
	stateFile: string;
	readJson: (p: string) => Record<string, unknown> | null;
	writeJson: (p: string, value: Record<string, unknown>) => void;
	/** How long upstream facts stay fresh (D: cached, with a stated age). */
	ttlMs: number;
	/** Milliseconds, injectable so a test crosses the cache bound without sleeping. */
	now: () => number;
	/** Where the binary lives, named in the update plan. */
	binPath: () => string;
	/** The install command the CLI itself declares, run only on the reader's named word. */
	runInstall: (version: string) => RunResult;
	callTimeoutMs: number;
	maxAnswerChars: number;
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
	sessionToolInventory: () => { registered: { name: string; exposure: string; source: string }[] | null; declared: string[] | null } | null;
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
	/** The python this machine runs, named by the tool that runs it (row 1.3 of
	 * a-python-tool-shaped-like-bash): the program to start and the version it reports for itself, or null when
	 * the machine answers neither python3 nor python. A tool that guesses at an interpreter is a tool that fails
	 * with a message the run cannot act on. */
	pythonInterpreter: () => { program: string; version: string } | null;
};

const DEFAULT_CALL_TIMEOUT_MS = 60000;
const DEFAULT_MAX_ANSWER_CHARS = 24000;
// Six hours: the state question is asked several times in a change, and a release does not move
// faster than that. The answer always states the age it used.
const DEFAULT_TTL_MS = 6 * 60 * 60 * 1000;

const RELEASE_API = "https://api.github.com/repos/Fission-AI/openspec/releases/latest";

// The tag every prompt this bridge writes for itself begins with, and the only thing that tells the extension a run
// was begun by the harness rather than by the human side of the conversation (row 3.4). The Go side spells it once as
// agent.HarnessPromptTag and pins every notice it writes to that constant in a test; the wiring test for this row
// matches the tag's own bytes, so if the two sides ever part the test fails before a live run can mistake the
// machine's words for the reader's. Measured live at 13:12:49: a driven self-restart wake-up cleared a block the
// agent had set on its own judgement at 13:09 - "openspec-work-cleared: work-resumes-on-the-readers-word - the goal
// was blocked" - with no reader message between the two journal lines.
const HARNESS_PROMPT_TAG = "[workbench]";

// Row 1.5 of the-workbench-unit-stands-in-its-own-package: the settings this unit reads, and the record it caches,
// carry this unit's own names. Before 2026-11-26 they carried the bridge's prefix and stood under the bridge's cache
// directory, and a machine that still sets one of those old names loses its value without a word - the unit reads
// the new name and never sees the old one. So the running process names what it does not read, and moves the record
// the old path wrote. This is the one place the old prefix may be written, and the names guard
// (units/workbench/names-are-own.test.mjs) states that exception with its reason.
const SETTING_SUFFIXES = [
	"OPENSPEC_BIN",
	"OPENSPEC_TTL_MS",
	"OPENSPEC_TIMEOUT_MS",
	"OPENSPEC_MAX_ANSWER",
	"SURFACE_READING_TIMEOUT_MS",
	"INSTALLER_CHECK_TIMEOUT_MS",
	"SELF_RESTART_WINDOW_MS",
];
const OWN_SETTING_PREFIX = "WORKBENCH_";
const BRIDGE_SETTING_PREFIX = "PIBOT_";
const STATE_FILE_NAME = "openspec-tool-state.json";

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

// Both paths come from the state file this process was given, so a test that injects its own path moves a file in
// its own directory and never reaches into the machine's cache.
export function legacyStateFileFor(stateFile: string): string {
	return join(dirname(stateFile), "..", "pibot", basename(stateFile) || STATE_FILE_NAME);
}

// One record of the OpenSpec version this machine last read. Two copies of that fact can disagree with each other,
// so the file moves rather than being copied: the newer one wins, and the stale one is removed with the move named.
export function legacyStateFileMove(oldPath: string, newPath: string): string {
	if (oldPath === newPath) return "";
	try {
		if (!existsSync(oldPath)) return "";
		if (existsSync(newPath)) {
			rmSync(oldPath, { force: true });
			return "workbench-settings: the record at " + newPath + " is the one this unit reads, the stale copy at " + oldPath + " is removed";
		}
		mkdirSync(dirname(newPath), { recursive: true });
		renameSync(oldPath, newPath);
		return "workbench-settings: the state file moved from " + oldPath + " to " + newPath;
	} catch {
		return "";
	}
}

// The interpreter the python tool runs, found the way this unit finds its other programs: ask the name for its
// own version. python3 first, then python; a machine with neither answers null and the tool refuses naming both.
function defaultPythonInterpreter(): { program: string; version: string } | null {
	for (const name of ["python3", "python"]) {
		const path = which(name);
		if (path === "") continue;
		const r = spawnSync(path, ["--version"], { encoding: "utf8" });
		if (r.status !== 0) continue;
		const version = String((r.stdout || "") + (r.stderr || "")).trim();
		return { program: path, version: version === "" ? name : version };
	}
	return null;
}

export function defaultDeps(): Deps {
	// Row 1.1 of the-repl-door-carries-a-persistent-env-directory: the REPL's persistent package directory
	// ($REPL_ENV) stands under the agent home - the machine's one directory, shared by every repl session.
	// The runtime's own constructor stands the directory and its package.json up on the first repl call.
	const agentHomeOf = () => process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
	return {
		// The journal stands in a file the operator reads. The process streams belong to the client that
		// draws with them: pi in fullscreen rebinds stdout to raw stderr, so a journaled line written
		// here would land among the bytes the console client is drawing.
		log: (line: string) => { journalAppend(depsRef(), line); },
		pythonInterpreter: () => defaultPythonInterpreter(),
		binary: process.env.WORKBENCH_OPENSPEC_BIN || "openspec",
		runCli: runCli,
		runProgram: runProgram,
		cwd: () => process.cwd(),
		dataHome: () => process.env.XDG_DATA_HOME || join(homedir(), ".local", "share"),
		agentHome: agentHomeOf,
		replEnvDir: () => join(agentHomeOf(), "repl-env"),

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
		// A delta lives at changes/<change>/specs/<capability>/spec.md, and that directory is not there until the
		// write puts it: the tool makes the parent and only the parent, because the capability directory under
		// openspec/specs/ is refused before this line is reached.
		mkdir: (p) => { mkdirSync(p, { recursive: true }); },
		installedVersion: () => {
			const r = spawnSync(which(depsRef().binary) || depsRef().binary, ["--version"], { encoding: "utf8" });
			if (r.status !== 0) return null;
			const m = /(\d+\.\d+\.\d+[^\s]*)/.exec((r.stdout || "") + (r.stderr || ""));
			return m ? m[1] : null;
		},
		binaryDate: () => {
			const p = which(depsRef().binary);
			if (p === "") return null;
			try {
				return statSync(p).mtime.toISOString().slice(0, 10);
			} catch {
				return null;
			}
		},
		fetchUpstream: () => fetchUpstream(RELEASE_API),
		stateFile: join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "pi-workbench", "openspec-tool-state.json"),
		readJson: (p) => {
			try {
				return JSON.parse(readFileSync(p, "utf8"));
			} catch {
				return null;
			}
		},
		writeJson: (p, value) => {
			try {
				mkdirSync(dirname(p), { recursive: true });
				writeFileSync(p, JSON.stringify(value));
			} catch {
				/* a cache that cannot be written costs the next call one network round trip */
			}
		},
		ttlMs: envInt("WORKBENCH_OPENSPEC_TTL_MS", DEFAULT_TTL_MS),
		now: () => Date.now(),
		binPath: () => which(depsRef().binary) || join(homedir(), ".local", "bin", "openspec"),
		runInstall: (version) => {
			const r = spawnSync(which(depsRef().binary) || depsRef().binary, ["install", version], { encoding: "utf8", timeout: 120000 });
			return { code: r.status, stdout: r.stdout || "", stderr: r.stderr || "", killed: !!r.error, failedToStart: r.error ? String(r.error.message) : null };
		},
		callTimeoutMs: envInt("WORKBENCH_OPENSPEC_TIMEOUT_MS", DEFAULT_CALL_TIMEOUT_MS),
		maxAnswerChars: envInt("WORKBENCH_OPENSPEC_MAX_ANSWER", DEFAULT_MAX_ANSWER_CHARS),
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

function runCli(argv: string[], timeoutMs: number, signal?: AbortSignal, cwd?: string): Promise<RunResult> {
	return runProcess(depsRef().binary, argv, timeoutMs, signal, cwd);
}

// What the release API answers through: a stream that carries data and says when it is done. Named here
// because this file declares no dependency on @types/node, so the http module's own type is not in reach.
// The two events are one overloaded member, not two members of the same name.
type StreamOut = {
	on: ((event: "data", listener: (chunk: unknown) => void) => unknown) & ((event: "end", listener: () => void) => unknown);
};

function fetchUpstream(url: string): Promise<Upstream> {
	return new Promise((done) => {
		const req = get(url, { headers: { "user-agent": "pi-workbench-openspec-tool", accept: "application/vnd.github+json" } }, (res: StreamOut) => {
			let body = "";
			res.on("data", (d: unknown) => (body += String(d)));
			res.on("end", () => {
				try {
					const j = JSON.parse(body);
					done({ tag: j.tag_name || null, date: j.published_at ? String(j.published_at).slice(0, 10) : null });
				} catch {
					done({ tag: null, date: null });
				}
			});
		});
		req.on("error", () => done({ tag: null, date: null }));
		req.setTimeout(15000, () => {
			req.destroy();
			done({ tag: null, date: null });
		});
	});
}

function clip(text: string, limit: number): string {
	if (text.length <= limit) return text;
	return text.slice(0, limit) + "\n... the answer is cut at " + limit + " characters; ask a narrower question or read the named file";
}

// Where the questions go: the repository directory that holds an openspec/ folder.
function locateRoot(deps: Deps, rawPath: string | undefined) {
	const base = rawPath && String(rawPath).trim() !== "" ? resolve(deps.cwd(), String(rawPath)) : deps.cwd();
	if (!existsSafe(deps, base)) return { root: "", reason: "no such directory: " + base };
	if (deps.existsDir(join(base, "openspec"))) return { root: base, reason: "" };
	// rootState answers { ok: true } when the directory is a root, so the message of the refused shape is
	// taken from that shape only.
	const said = core.rootState(false, "changes");
	return { root: "", reason: said.ok ? "no OpenSpec root here: " + base : String(said.message || "") };
}

// Row 1.2 of the-machine-arms-the-goal-and-the-goal-carries-the-run: the OpenSpec roots a boundary that carries
// a run can work in - the directory's own root, else the child roots standing one level under it, the same
// bound the session's greeting keeps (a walk of the tree is what row 1.2 of
// the-roots-above-a-session-are-named-within-a-bound refused). Measured before this existed: 45 of the 45
// settle decisions in the journals of 2026-12-03 and 2026-12-04 answered "no OpenSpec root to ask about" while
// the sessions stood above pi-workbench/ and pibot/.
function rootsForWork(deps: Deps, rawPath: string | undefined) {
	const dir = rawPath && String(rawPath).trim() !== "" ? resolve(deps.cwd(), String(rawPath)) : deps.cwd();
	if (!existsSafe(deps, dir)) return { dir, roots: [] as { id: string; root: string; open: string[] }[], reason: "no such directory: " + dir };
	if (deps.existsDir(join(dir, "openspec"))) return { dir, roots: [{ id: "", root: dir, open: activeChanges(deps, dir) }], reason: "" };
	const children = subProjectRoots(deps, dir);
	if (children.length === 0) {
		const said = core.rootState(false, "changes");
		return { dir, roots: [] as { id: string; root: string; open: string[] }[], reason: String(said.message || "no OpenSpec root here") + " (looked in " + dir + ", which holds no root of its own or one level under it)" };
	}
	return { dir, roots: children.map((c) => ({ id: c.id, root: c.root, open: activeChanges(deps, c.root) })), reason: "" };
}

// Which change one of those roots carries the run on with. A session that took a change is answered about that
// change in the root that holds it; a root holding open work names its own change; and two roots holding open
// work are handed up rather than guessed between, in the same shape the loop already uses for two changes
// inside one root (row 1.2, and row 4.1 of change-work-continuity).
function workTarget(deps: Deps, held: string, where: { dir: string; roots: { id: string; root: string; open: string[] }[] }) {
	const working = where.roots.filter((r) => r.open.length > 0);
	// No open change anywhere under the directory: the answer still names a root, because a rest can stand in a
	// record of a change that has just been archived and the notice has to reach it.
	const nowhere = { root: where.roots[0].root, store: where.roots[0].id, change: "", source: "no change is open under " + where.dir, open: [] as string[], pairs: [] as string[] };
	if (working.length === 0) return nowhere;
	const first = working[0];
	if (held !== "") {
		const heldAt = working.filter((r) => r.open.includes(held));
		if (heldAt.length === 1) return { root: heldAt[0].root, store: heldAt[0].id, change: held, source: "this session took it", open: heldAt[0].open, pairs: [] };
	}
	if (working.length === 1) {
		const picked = core.chooseChange({ sessionChange: held, activeChanges: first.open, goals: goalStates(deps, first.root) });
		return { root: first.root, store: first.id, change: picked.change, source: picked.source, open: picked.open, pairs: picked.open.map((c: string) => first.id === "" ? c : c + " (store " + JSON.stringify(first.id) + ")") };
	}
	const named = working
		.map((r) => ({ r, picked: core.chooseChange({ sessionChange: held, activeChanges: r.open, goals: goalStates(deps, r.root) }) }))
		.filter((b) => b.picked.change !== "");
	if (named.length === 1) return { root: named[0].r.root, store: named[0].r.id, change: named[0].picked.change, source: named[0].picked.source, open: named[0].r.open, pairs: [] };
	return {
		root: first.root, store: first.id, change: "",
		source: "several OpenSpec roots under " + where.dir + " hold open changes and this session has taken none of them",
		open: first.open,
		pairs: working.flatMap((r) => r.open.map((c) => c + " (store " + JSON.stringify(r.id === "" ? r.root : r.id) + ")")),
	};
}
// The root a decision read, carried into the line the journal keeps: a session inside one root is not told
// where it stands, and a session above child roots is (row 1.3).
function rootNote(target: { store: string; root: string }) {
	return target.store === "" ? "" : " at " + target.root;
}

function existsSafe(_deps: Deps, p: string): boolean {
	try {
		return statSync(p).isDirectory();
	} catch {
		return false;
	}
}

// The stores this machine registers, read from the CLI that owns the registry (openspec store list --json):
// a store is a standalone OpenSpec repository, and which ids exist is the CLI's answer, not a path this tool
// guesses. An empty list is an answer, not a failure: a machine with no registered store has none.
async function knownStores(deps: Deps): Promise<{ stores: { id: string; root: string }[]; problem: string }> {
	const built = core.buildArgv("stores", {});
	if (built.error) return { stores: [], problem: built.error };
	const run = await deps.runCli(built.argv, deps.callTimeoutMs);
	if (run.code !== 0) return { stores: [], problem: "openspec store list answered " + String(run.stderr || run.stdout || "").trim().split("\n")[0] };
	let parsed: { stores?: { id?: unknown; root?: unknown }[] } = {};
	try {
		parsed = JSON.parse(run.stdout || "{}");
	} catch {
		return { stores: [], problem: "openspec store list answered text this tool cannot read" };
	}
	const list = (parsed.stores || [])
		.map((s) => ({ id: String((s && s.id) || ""), root: String((s && s.root) || "") }))
		.filter((s) => s.id !== "" && s.root !== "");
	return { stores: list, problem: "" };
}

// Row 1.1 of the-cli-profiles-openspec-commands-reach-the-agent: a registration outlives the directory it points
// at. Measured 2026-11-28, `openspec store list --json` answered pi-translator for
// <workspace>/pibot_project/pi-translator, a root the checkout no longer held, and both
// stores answers printed the registry unchanged. The line names the registration, what a call naming it cannot
// answer, and the CLI verbs that check the registration or forget it without deleting files.
function missingStoreRootsLine(deps: Deps, registryStdout: string): string {
	let parsed: { stores?: { id?: unknown; root?: unknown }[] } = {};
	try {
		parsed = JSON.parse(registryStdout || "{}");
	} catch {
		return "";
	}
	const gone = (parsed.stores || [])
		.map((s) => ({ id: String((s && s.id) || ""), root: String((s && s.root) || "") }))
		.filter((s) => s.id !== "" && s.root !== "" && !deps.existsDir(s.root));
	if (gone.length === 0) return "";
	return (
		"\nregistrations whose root is not a directory here (" + gone.length + "):\n" +
		gone.map((s) =>
			"  " + s.id + " - registered at " + s.root + ", which is not a directory here: a call naming this store reads " +
			"nothing, and its changes are not in any listing. openspec store doctor " + s.id + " checks the registration; " +
			"openspec store unregister " + s.id + " forgets it and leaves any files alone.",
		).join("\n")
	);
}

// The OpenSpec root a tool call names. args.store asks for a registered store by id and reads the repository that
// store points at; a `project` path names a directory directly; neither is the session's own directory unless the
// call says so. Measured 2026-11-26 (row 1.3 of each-extension-stands-in-its-own-repository): the store argument
// passed the argument check and was dropped, so a call naming pi-workbench was answered with the bridge
// repository's changes and the answer looked like a store the tool had never read.
// The OpenSpec roots standing one level below a directory: the child repositories a session that stands above
// them could mean, each with the row counts of its own checklist (row 2.1 of
// an-extension-writes-its-own-openspec-change).
function subProjectRoots(deps: Deps, dir: string) {
	return deps
		.listDir(dir)
		.filter((name: string) => !name.startsWith(".") && name !== "node_modules" && deps.existsDir(join(dir, name, "openspec")))
		.sort()
		.map((name: string) => {
			const root = join(dir, name);
			const changes = activeChanges(deps, root);
			let open = 0;
			let total = 0;
			for (const change of changes) {
				const counts = rowSummary(deps, tasksPath(deps, root, change));
				open += counts.open;
				total += counts.total;
			}
			return { id: name, root: root, changes: changes.length, open: open, total: total };
		});
}

// Row 1.2 of the-roots-above-a-session-are-named-within-a-bound. Measured 2026-11-28: a coding agent started in
// /tmp was greeted with 39156 root names and its first model request was refused - "request exceeds the context
// window: prompt (934945 tokens) leaves no room". The naming carries a bound: the reading sorts roots by directory
// name, so the first twenty of that order are named and the rest is stated as a count.
// Row 1.4 of the-greeting-names-each-root-by-its-path: the bound, the cap and the naming itself stand in the
// pure module (openspec-core.js), because the greeting a session is handed and the refusal a call above several
// roots gets must be built from ONE naming. Until today index.ts composed its own list while the pure module
// sliced its own at a hardcoded 20 - two bounds for one fact.
export const ROOT_NAMING_BOUND = core.ROOT_NAMING_BOUND as number;
export const ROOT_NAMING_CAP = core.ROOT_NAMING_CAP as number;

// The facts one OpenSpec root contributes to a naming: the directory name, the path of the directory it stands
// in (row 1.1), and the counts of its own checklist.
type RootFacts = { id: string; root?: string; changes: number; open: number; total: number };

export function namedRootsOf(roots: RootFacts[]) {
	return { named: roots.slice(0, ROOT_NAMING_BOUND), rest: Math.max(0, roots.length - ROOT_NAMING_BOUND) };
}

export function briefingRootsLine(roots: RootFacts[], options?: { maxChars?: number }): string {
	return core.rootsNamingLine(roots, options) as string;
}
// What a call above several roots is answered with: the roots it could work in, and no pick. Choosing one for a
// run that did not name one is the defect this machine measured on 2026-11-26, when a store argument passed the
// argument check, was dropped, and the answer came from another repository.
export function rootsAboveAnswer(roots: RootFacts[]): string {
	return "this directory holds no openspec/ of its own, and " + roots.length + " of its sub-directories are OpenSpec roots: " +
		briefingRootsLine(roots) +
		". Name the one to work in with store; nothing was read or written.";
}

// Row 1.2 of the-tool-surface-answers-its-own-failures: one reading of a call's fields, whichever level the
// action's own arguments stood at. An argument that arrived at the top used to be refused here or dropped
// there - measured 2026-11-09, a top-level item on validate ran validate --all and a one-change check
// reported the whole tree - and two tools of one family asked for two shapes, which cost 42 refusals in one
// session record. Merging honours the argument at either level; what stays refused is one name standing at
// both levels saying different things.
export function argsOfCall(params: Record<string, unknown>): { call: Record<string, unknown>; conflict: string } {
	const declaredShape = ["action", "args", "project", "store", "root", "calls"];
	const nested = params && params.args && typeof params.args === "object" && !Array.isArray(params.args)
		? Object.assign({}, params.args as Record<string, unknown>)
		: {};
	const conflict: string[] = [];
	for (const [key, value] of Object.entries(params || {})) {
		// A call-level word stays where it is: an action is not one of its own action's arguments.
		if (key === "args" || value === undefined || declaredShape.includes(key)) continue;
		if (key in nested && JSON.stringify(nested[key]) !== JSON.stringify(value)) { conflict.push(key); continue; }
		nested[key] = value;
	}
	return { call: Object.assign({}, params, { args: nested }), conflict: conflict.join(", ") };
}

async function rootNamed(deps: Deps, params: Record<string, unknown>): Promise<{ root: string; reason: string; store: string; subProject: boolean }> {
	// is how openspec_change already takes it. A repository named by path is read at either level too: measured
	// 2026-11-27, a call carrying args.project was answered about the session's own directory (row 1.3 of
	// the-read-tool-reads-the-root-every-argument-level-names).
	const storeId = String((((params.args as Record<string, unknown>) || {}).store) || params.store || "").trim();
	// Row 1.1 of the-workbench-tools-take-the-shape-they-name: this tool prints `root:` in its own answer, so
	// a call that names the store under `root` can mean one thing and is taken; a path named there resolves the
	// way `project` does. `store` wins when both are present.
	const rootAlias = String((((params.args as Record<string, unknown>) || {}).root) || params.root || "").trim();
	const projectNamed = String((((params.args as Record<string, unknown>) || {}).project) || params.project || "").trim();
	if (storeId === "" && rootAlias !== "") {
		const known = await knownStores(deps);
		const subs = subProjectRoots(deps, deps.cwd());
		if (known.problem !== "" && subs.length === 0) return { root: "", reason: known.problem, store: rootAlias, subProject: false };
		const byId = namedRootAnswer(deps, rootAlias, known, subs);
		if (byId.reason === "") return byId;
		const asPath = locateRoot(deps, rootAlias);
		return asPath.reason === "" ? { root: asPath.root, reason: "", store: "", subProject: false } : byId;
	}
	if (storeId === "") {
		const where = locateRoot(deps, projectNamed);
		if (where.reason === "") return { root: where.root, reason: where.reason, store: "", subProject: false };
		const roots = subProjectRoots(deps, deps.cwd());
		if (roots.length === 0) return { root: where.root, reason: where.reason, store: "", subProject: false };
		// Row 1.2 of the-openspec-calls-find-their-root-by-the-change-name: the change a call names is a fact
		// about which repository the work is in, and when exactly one child holds it the call works there
		// instead of paying a refusal that asks for the root by hand. The 2026-11-26 guard stands for every
		// other call - a pick above several roots without a name is how an answer once came from another
		// repository - and for a change no child holds or two children both hold. The name is read as one
		// path piece: a name carrying a separator or a dot walks out of the changes folder and is no name.
		const changeNamed = String((((params.args as Record<string, unknown>) || {}).change) || params.change || "").trim();
		if (changeNamed !== "" && !changeNamed.includes("/") && !changeNamed.includes("\\") && changeNamed.indexOf(".") !== 0) {
			const holders = roots.filter((r) => deps.existsDir(join(r.root, "openspec", "changes", changeNamed)));
			if (holders.length === 1) return { root: holders[0].root, reason: "", store: holders[0].id, subProject: true };
		}
		return { root: "", reason: rootsAboveAnswer(roots), store: "", subProject: false };
	}
	const known = await knownStores(deps);
	const subs = subProjectRoots(deps, deps.cwd());
	if (known.problem !== "" && subs.length === 0) return { root: "", reason: known.problem, store: storeId, subProject: false };
	return namedRootAnswer(deps, storeId, known, subs);
}

// The answer for a root named by id: a registered store, then a sub-project of the working directory, then the
// refusal that names every id the machine knows. Shared by the two names one call can use (row 1.1 of
// the-workbench-tools-take-the-shape-they-name).
function namedRootAnswer(deps: Deps, named: string, known: { stores: { id: string; root: string }[]; problem: string }, subs: { id: string; root: string }[]): { root: string; reason: string; store: string; subProject: boolean } {
	const hit = known.stores.find((s) => s.id === named);
	if (hit) {
		const where = locateRoot(deps, hit.root);
		if (where.reason !== "") return { root: "", reason: "store " + JSON.stringify(named) + " points at " + hit.root + ": " + where.reason, store: named, subProject: false };
		return { root: where.root, reason: "", store: named, subProject: false };
	}
	const sub = subs.find((r) => r.id === named);
	if (sub) return { root: sub.root, reason: "", store: named, subProject: true };
	return {
		root: "",
		reason:
			"no store named " + JSON.stringify(named) + " is registered on this machine; the stores it knows: " +
			(known.stores.map((s) => s.id).join(", ") || "none") +
			"; the OpenSpec sub-projects of this directory: " + (subs.map((r) => r.id).join(", ") || "none") +
			" Nothing was read or written: a store is named by one of " +
			"those names, and a directory path is not one of them.",
		store: named,
		subProject: false,
	};
}

// The capabilities a change holds deltas for: the directories under its specs/ that carry a spec.md,
// named the way a proposal names them (a path with slashes for a nested capability). Row 1.2 of
// archive-refuses-while-a-named-capability-has-no-delta.
function specDeltaCapabilities(deps: Deps, changeDir: string): string[] {
	const base = join(changeDir, "specs");
	const found: string[] = [];
	const walk = (dir: string, prefix: string) => {
		for (const entry of deps.listDir(dir)) {
			const where = join(dir, entry);
			if (deps.existsDir(where)) walk(where, prefix ? prefix + "/" + entry : entry);
			else if (entry === "spec.md" && prefix) found.push(prefix);
		}
	};
	if (deps.existsDir(base)) walk(base, "");
	return found;
}

function changesDir(_deps: Deps, root: string): string {
	return join(root, "openspec", "changes");
}

// Where a spec lives, said in the words a caller can act on: the path under the root the call named. The
// answer names it as the last tool, after the narrowed question, not instead of it.
function specFileHint(root: string, item: string): string {
	return relative(root, join(root, "openspec", "specs", item, "spec.md"));
}

function activeChanges(deps: Deps, root: string): string[] {
	return deps
		.listDir(changesDir(deps, root))
		.filter((n) => n !== "archive" && !n.startsWith(".") && deps.existsDir(join(changesDir(deps, root), n)));
}

// The archive is where finished changes move, and its directories carry the date the archive prefixed. The
// command-line program answers active changes only (measured 2026-11-27: a question asked of an archived change
// answered "change_error ... not found"), so finished work is read here from the files that moved.
function archiveDir(deps: Deps, root: string): string {
	return join(changesDir(deps, root), "archive");
}

function archivedChanges(deps: Deps, root: string): string[] {
	const dir = archiveDir(deps, root);
	return deps.listDir(dir).filter((n) => !n.startsWith(".") && deps.existsDir(join(dir, n))).sort();
}

// Rows 2.3-2.4 of the-machine-arms-the-goal-and-the-goal-carries-the-run: which artifacts the change directory
// holds, read one comparison per kind. The delta counts as held when some capability under specs/ holds its
// spec.md; an empty specs/ directory holds no delta.
function changeArtifacts(deps: Deps, changeDir: string): Record<string, boolean> {
	const specsDir = join(changeDir, "specs");
	const caps = deps.existsDir(specsDir) ? deps.listDir(specsDir).filter((n) => deps.existsDir(join(specsDir, n)) && readOrEmpty(deps, join(specsDir, n, "spec.md")).trim() !== "") : [];
	return {
		proposal: readOrEmpty(deps, join(changeDir, "proposal.md")).trim() !== "",
		specs: caps.length > 0,
		design: readOrEmpty(deps, join(changeDir, "design.md")).trim() !== "",
		tasks: readOrEmpty(deps, join(changeDir, "tasks.md")).trim() !== "",
	};
}

// The archived directory a name reaches: the directory the caller named, or the one a bare name moved into when
// exactly one archived directory ends with it. Two matches are answered as two candidates rather than as a guess
// about which finished change a run meant.
// Row 2.1 of the-goal-follows-his-approval-and-the-archive: the clearing the archive does to the record it moved.
// The goal goes; the state it held closes the record's cleared trail; everything else in the record stands where
// it was. Answers the entry that was cleared, or null when the record held no goal - and the journal line names
// the change whose goal the archive cleared, which is what the next reader looks for.
function clearMovedGoal(deps: Deps, file: string, change: string) {
	const cleared = core.renderWork(deps.readFile(file), { kind: "goal_clear", at: new Date().toISOString().slice(0, 10) }, []) as unknown as {
		error?: string;
		text?: string;
		clearedGoal?: { state: string; reason: string; at: string; set_by: string; set_at: string; holder: string } | null;
	};
	if (cleared.error) {
		deps.log("openspec-work-loop: the archive of " + change + " left its work record as it stands: " + cleared.error);
		return null;
	}
	deps.writeFile(file, cleared.text || "");
	if (!cleared.clearedGoal) {
		deps.log("openspec-work-loop: the archive of " + change + " moved a record holding no goal to clear");
		return null;
	}
	deps.log("openspec-work-loop: the archive of " + change + " cleared the goal it held - " + cleared.clearedGoal.state
		+ (cleared.clearedGoal.set_by ? ", set by " + cleared.clearedGoal.set_by : "")
		+ (cleared.clearedGoal.set_at ? ", set at " + cleared.clearedGoal.set_at : "")
		+ "; the moved record holds no goal of its own");
	return cleared.clearedGoal;
}

function archivedChangeDir(deps: Deps, root: string, name: string): { dir: string; candidates: string[] } {
	if (name === "" || name === "." || name === ".." || name.includes("/")) return { dir: "", candidates: [] };
	const dir = archiveDir(deps, root);
	if (deps.existsDir(join(dir, name))) return { dir: join(dir, name), candidates: [name] };
	const hits = archivedChanges(deps, root).filter((n) => n.endsWith("-" + name));
	if (hits.length === 1) return { dir: join(dir, hits[0]), candidates: hits };
	return { dir: "", candidates: hits };
}

// The open rows of one checklist, listed as the file holds them. A bound cuts the list and never the
// counts, and what the bound leaves out is named with the call that lists the rest. Shared by the active row
// answer and the archived one, so finished work is not answered in a second shape.
// Row 1.3 of the-verify-line-leaves-the-checklist: a row is its labelled line, and no criterion line is printed
// beside it - what a row waits on is said by the preflight, which reads the work record.
function rowListLines(core: any, summary: { rows: { id: string; title: string; done: boolean }[] }, limit: unknown, change: string) {
	const cut = core.cutRowList(summary.rows.filter((r) => !r.done), Number(limit || 0));
	const lines: string[] = [];
	for (const r of cut.listed) {
		const label = r.title.startsWith(r.id + " ") ? r.title : r.id + " " + r.title;
		lines.push("  [ ] " + label);
	}
	if (cut.open === 0) lines.push("  (every row is closed)");
	const left = core.rowListOmission({ change: change, open: cut.open, shown: cut.shown });
	if (left !== "") lines.push("  " + left);
	return { cut: cut, lines: lines };
}

// Finished work, answered from the directory it moved into. The row question counts the archived checklist; the
// active-change question asked with the archived flag lists the archive; a question whose answer is the CLI's own
// artifact state is refused, naming the directory and the question this tool can answer there. Anything else is
// not an archive question and answers null.
function archiveAnswer(deps: Deps, core: any, root: string, action: string, args: Record<string, unknown>) {
	const said = (msg: string, details: Record<string, unknown>) => ({
		text: "openspec: " + msg,
		details: Object.assign({ refused: true }, details),
		refused: true,
	});
	if (action === "changes" && args.archived) {
		const dir = archiveDir(deps, root);
		const names = archivedChanges(deps, root);
		// Every archived change is counted first: the totals belong to the answer, and a bound cuts the list and
			// never the numbers - the rule the same tool keeps for a spec too big to fit (row 2.4).
			const counted = names.map((name) => ({ name: name, s: rowSummary(deps, join(dir, name, "tasks.md")) }));
			let finished = 0;
			let leftOpen = 0;
			let noChecklist = 0;
			for (const c of counted) {
				if (!c.s.present) noChecklist++;
				else if (c.s.open === 0) finished++;
				else leftOpen++;
			}
			const head = "Archived changes in " + root;
			const tailLine = "counts are read from every archived tasks.md: " + finished + " finished work, " + leftOpen + " with rows left open, "
				+ noChecklist + " holding no checklist, over " + names.length + " archived changes. The command-line program answers"
				+ " active changes only, so no command ran for this list.";
			const budget = Math.max(600, deps.maxAnswerChars - tailLine.length - head.length - 260);
			const lines: string[] = [head];
			let used = head.length;
			let listed = 0;
			let omitted = 0;
			for (const c of counted) {
				const entry: string[] = [];
				if (!c.s.present) entry.push("  " + c.name + ": an archive holding no checklist - moved without a tasks.md, so no rows are counted");
				else if (c.s.open === 0) entry.push("  " + c.name + ": finished work - " + c.s.done + " of " + c.s.total + " rows closed");
				else {
					entry.push("  " + c.name + ": rows left open - " + c.s.open + " open of " + c.s.total + " tasks (" + c.s.done + " closed)");
					for (const line of rowListLines(core, c.s, args.limit, c.name).lines) entry.push("  " + line);
				}
				const cost = entry.reduce((n, l) => n + l.length + 1, 0);
				if (used + cost > budget) { omitted++; continue; }
				used += cost;
				listed++;
				for (const line of entry) lines.push(line);
			}
			if (names.length === 0) lines.push("  (no archived changes)");
			if (omitted > 0) lines.push(omitted + " of " + names.length + " archived changes left out to keep the bound; ask one by name with { action: \"rows\", args: { change: \"<name>\" } }.");
			lines.push(tailLine);
			return { text: lines.join("\n"), details: { root: root, archived: names.length, finished: finished, leftOpen: leftOpen, noChecklist: noChecklist, listed: listed, omitted: omitted, cliRuns: 0 }, refused: false };
		}
	const ARCHIVED_ACTIONS = ["rows", "status", "linked", "validate", "instructions"];
	if (!ARCHIVED_ACTIONS.includes(action)) return null;
	const name = String(args.change !== undefined ? args.change : args.item !== undefined ? args.item : "");
	const active = activeChanges(deps, root);
	if (name === "" || active.includes(name)) return null;
	const arch = archivedChangeDir(deps, root, name);
	if (arch.candidates.length > 1) {
		return said(
			"\"" + name + "\" reaches " + arch.candidates.length + " archived directories: " + arch.candidates.join(", ")
			+ ". Name the one you mean. No command ran.",
			{ candidates: arch.candidates, cliRuns: 0 },
		);
	}
	if (arch.dir === "") return null;
	const archivedName = arch.dir.split("/").pop() || name;
	if (action === "rows") {
		const file = join(arch.dir, "tasks.md");
		const s = rowSummary(deps, file);
		if (!s.present) {
			return said(
				"the change lives in the archive at " + arch.dir + " and holds no tasks.md, so its rows cannot be counted. Finished work is a checklist that moved.",
				{ file: file, cliRuns: 0 },
			);
		}
		const listed = rowListLines(core, s, args.limit, archivedName);
		const lines: string[] = [
			"Archived change " + archivedName + ": " + listed.cut.open + " open of " + s.total + " tasks (" + s.done + " closed) - " + file,
			...listed.lines,
			"finished work, read from " + relative(root, file) + " under " + root + ". The command-line program answers active changes only, so no command ran for this answer.",
		];
		return {
			text: clip(lines.join("\n"), deps.maxAnswerChars),
			details: { root: root, change: archivedName, archived: true, open: listed.cut.open, shown: listed.cut.shown, omitted: listed.cut.omitted, done: s.done, total: s.total, file: file, cliRuns: 0 },
			refused: false,
		};
	}
	return said(
		action + " answers a change the command-line program knows, and it answers active changes only. \"" + name + "\" lives in the archive at "
		+ arch.dir + ". Its artifacts are the files in that directory. 0 commands ran.",
		{ archived: arch.dir, cliRuns: 0 },
	);
}


function tasksPath(deps: Deps, root: string, change: string): string {
	return change === "" || change === "." ? join(root, "openspec", "tasks.md") : join(changesDir(deps, root), change, "tasks.md");
}

// A file the answer quotes only if it is there: a change made by hand may keep no README.md at all, and a
// quote that is missing is answered in words, not as an empty line.
function readOrEmpty(deps: Deps, file: string): string {
	try {
		return deps.readFile(file);
	} catch {
		return "";
	}
}

/** The counts the CLI does not report: rows are counted here, in the call that read the file (D4). */
function rowSummary(deps: Deps, file: string) {
	let text = "";
	try {
		text = deps.readFile(file);
	} catch {
		return { present: false, open: 0, done: 0, total: 0, rows: [] as ReturnType<typeof core.parseTasks> };
	}
	const rows: ReturnType<typeof core.parseTasks> = core.parseTasks(text);
	const open = (rows as { done: boolean }[]).filter((r) => !r.done);
	return { present: true, open: open.length, done: rows.length - open.length, total: rows.length, rows: rows };
}

function queryParameters() {
	return {
		type: "object",
		properties: {
			action: {
				type: "string",
				// The write verbs sit in the action table for the tools that ask for a named word first; this
				// enum offers only what a read may ask (core.WRITE_ACTIONS names them).
				enum: Object.keys(core.ACTIONS).filter(core.isReadOnlyAction),
				// A change's own work - what is next, what is attached to it, what blocks it - is not this
				// tool's question. It belongs to openspec_work, asked with { action: "next", change: "<change>" };
				// the two tools answer different questions and each names the other's call.
					description:
						"What to ask: changes (every active change with its open/closed counts), rows (one change's open rows as the file holds them), status, linked (one call, six parts: identity, artifact states, open rows as the file holds them, the delta's capabilities, validation, and the counts), validate, show, spec, list, context, instructions, schemas, doctor. A write verb (new, archive, init) is refused here and belongs to openspec_change / openspec_project. Which row of a change is next to work, and what is attached to it, is not answered here: that is openspec_work, asked with { action: \"next\", change: \"<change>\" }.",
			},
			args: {
				type: "object",
				additionalProperties: true,
				// One value, one meaning, whichever word the caller already knows: the synonym is stated here as
				// well as in the tool description, because this is where an agent looks after a refusal. Measured
				// 2026-11-14: 2 of 14 openspec_read calls in one session were refused for giving validate the name
				// every other action of this tool uses.
				description:
					"The action's own arguments, and what each one changes in the answer. change and item name the same thing - a change for rows/status/linked/instructions/validate, a change or a spec for show/spec - and either word is accepted where the action reads the other, as long as the two do not disagree. requirements (a flag, on show or spec) asks for the spec with its scenarios left out; requirement (a whole number above 0) reads one requirement by the number the list printed - a number above the count is answered with the count. kind names which instructions to return (proposal, specs, design, tasks, apply). strict asks the CLI's own strict check on validate; for the standalone validation question there is a door of its own, openspec_validate, and this action stays for batch questions and the linked set. specs, changes and sort are the list action's own filters; archived: true on changes lists the archive. store is a registered store id - only the actions whose CLI takes --store accept it - and project names a repository by path.",
			},
			project: { type: "string", description: "Which OpenSpec project this question is about: leave it out for the working directory's own, name another repository when the question is about it - it names a project, never a file inside one. The command runs in that project. It is read here, in an action's own args, or in one question of the list." },
			store: { type: "string", description: "Which OpenSpec root this call reads, named by its registered store id. It may sit here, in an action's own args, or in one question of the list; the levels it sits at cannot name different roots." },
			root: { type: "string", description: "Accepted as the same thing as store: the OpenSpec root this call works in, named by its id. store wins when both are present (row 1.1 of the-workbench-tools-take-the-shape-they-name)." },
			calls: { type: "array", description: "Several questions in one call: a list of { action, args } objects, answered in order under their own headings, each read from the root its own arguments name and the call's root filling those that name none. the list alone is a complete call; with an action beside it that question answers first, and one the list already carries is answered once. Up to " + core.MAX_BATCH_CALLS + " at a time - a longer list is refused whole with the count it reached. A batch never writes." },
		},
		// A list of questions is a whole call on its own. The schema asked for `action` beside `calls`, and the
		// harness refused the call before this file ever saw it: measured 2026-11-15 at call #661 of one session,
		// three questions in the list refused for want of an action, one call lost to the refusal and one to redoing it.
		required: [],
	};
}

function changeParameters() {
	return {
		type: "object",
		properties: {
			action: { type: "string", enum: ["new", "archive"], description: "new opens a change directory, archive moves a finished one into openspec/changes/archive and syncs the specs." },
			change: { type: "string", description: "The change the call is about: for new the name to create (one kebab-case word), for archive the change to move." },
			confirm: { type: "string", description: "For archive only: the change name repeated exactly. Without it nothing runs." },
			schema: { type: "string", description: "Optional workflow schema for new; leave it out for the project's own default." },
			description: { type: "string", description: "Optional one-line description stored with a new change, and read back by the change's own answers." },
			whose: { type: "string", description: "For new only: the hand the reader's word stands on - \"the reader\". A change opens only with his word on the explore findings, and the creation call carries it." },
			reason: { type: "string", description: "For new only: his words on the explore findings, carried beside the creation and kept in the record beside the approval." },
			// Row 1.2 of the-tool-surface-answers-its-own-failures: the fields are taken from beside the action or
			// under args, so a call that nests them reaches this tool instead of being refused before it runs.
			args: { type: "object", additionalProperties: true, description: "This tool's own fields carried under args instead of beside the action: change, confirm, schema, description, store." },
			store: { type: "string", description: "Optional store id: a registered store is the OpenSpec root the change lives in. Both actions pass it to the CLI, which takes --store for new change and archive." },
			root: { type: "string", description: "Accepted as the same thing as store: the OpenSpec root this call works in, named by its id. store wins when both are present (row 1.1 of the-workbench-tools-take-the-shape-they-name)." },
			project: { type: "string", description: "Which OpenSpec project; leave it out for the working directory's own." },
		},
		required: ["action", "change"],
	};
}

function closeParameters() {
	return {
		type: "object",
		properties: {
			change: { type: "string", description: "The change whose row is closing." },
			row: { type: "string", description: "Which row: its number (2.1), its title, or a distinctive part of a title." },
			evidence: {
				type: "string",
				description:
					"What was measured, in the words you would quote in the report: the test named and its result, the commit, the command and its number. Required - a tick without evidence is refused.",
			},
			store: { type: "string", description: "Which OpenSpec root this call works in: a registered store id, or the name of a sub-project of the working directory that holds an openspec/ directory of its own. Leave it out for the working directory's own root." },
			root: { type: "string", description: "Accepted as the same thing as store: the OpenSpec root this call works in, named by its id. store wins when both are present (row 1.1 of the-workbench-tools-take-the-shape-they-name)." },
			project: { type: "string", description: "Which OpenSpec project; leave it out for the working directory's own." },
		},
		required: ["change", "row", "evidence"],
	};
}

function updateParameters() {
	return {
		type: "object",
		properties: {
			confirm: {
				type: "string",
				description: "Leave this out to get the plan. Give the exact target version (for example 1.16.1) to run openspec install - and only when the reader named the update in this conversation.",
			},
		},
		required: [],
	};
}

async function upstreamFacts(deps: Deps) {
	const cached = deps.readJson(deps.stateFile);
	const age = cached && typeof cached.at === "number" ? deps.now() - (cached.at as number) : null;
	if (cached && age !== null && age <= deps.ttlMs && (cached.tag || cached.unreachable)) {
		return { tag: (cached.tag as string) || null, date: (cached.date as string) || null, at: cached.at as number, fresh: true };
	}
	const got = await deps.fetchUpstream();
	const stamp = deps.now();
	deps.writeJson(deps.stateFile, { at: stamp, tag: got.tag, date: got.date, unreachable: got.tag === null });
	return { tag: got.tag, date: got.date, at: stamp, fresh: false };
}

/**
 * What one session is working on, held outside any tool call so that the work tool and the pushing at the
 * work read one answer.
 *
 * `heldChange` is the change this session last asked about or wrote to. The settle-boundary continuation
 * (change-work-continuity) reads the same value, so the tool that hands the next task and the loop that
 * hands it again cannot disagree about which change a run is working in.
 *
 * `archives` is what this session archived and has not been offered an analysis for yet: the archive
 * branch of openspec_change writes one entry per change it moved, the settle boundary hands one offer for the
 * entries it finds there, and only the reader's word turns that offer into an analysis (row 2 of
 * the-analysis-run-and-the-readers-words-are-kernel-work).
 *
 * `rulesTextLast`, `rulesMoved` and `rulesOutOfDate` are the standing machine rules as this session last read
 * them, which rules moved since, and whether the request about to leave has to be rewritten. The watch over the
 * rules file sets them; so does a rule written into that file by this session's own tool call (row 3 of
 * the-analysis-run-and-the-readers-words-are-kernel-work), because a write is a fact and a file watch noticing it
 * in time is not.
 */
// One change this session archived: the directory the archive moved it into, read back off the filesystem, and
// the two files an analysis would start from there.
export type SessionArchive = { change: string; root: string; dir: string };

export type MovedRule = { number: string; state: string; body: string };

export type MovedRuleText = { added: string[]; gone: string[]; truncated: boolean };

export type WorkState = { heldChange: string; briefedFor: string; sawToolCall: boolean; declaredRest: boolean; modeNoticed: boolean; archives: SessionArchive[]; archiveOffered: string[]; owedOffered: string[]; rulesTextLast: string; rulesMoved: string[] | null; rulesMovedEntries: MovedRule[] | null; rulesMovedText: MovedRuleText | null; rulesOutOfDate: boolean; readerMessages: number; steppedOverBound: boolean; };

export function makeWorkState(): WorkState {
	return { heldChange: "", briefedFor: "", sawToolCall: false, declaredRest: false, modeNoticed: false, archives: [], archiveOffered: [], owedOffered: [], rulesTextLast: "", rulesMoved: null, rulesMovedEntries: null, rulesMovedText: null, rulesOutOfDate: false, readerMessages: 0, steppedOverBound: false, };
}

/**
 * Which of the run's own boundaries stand right now (row 1.1 of
 * self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome). Both answers are read off state the extension
 * already holds - a session that called tools and is settling, a session that moved a change into the archive - and
 * neither is asked of the run: the withdrawn 2026-11-13 finish guard is why this stays a fact the machine sees
 * rather than a question put to a run about what it left open.
 */
export function runBoundariesOf(_deps: Deps, work: WorkState): Record<string, boolean> {
	return { "run-ending": work.sawToolCall, "change-archived": work.archives.length > 0 };
}

/**
 * A rule written into the machine's own rules file by this session's own call (row 3 of
 * the-analysis-run-and-the-readers-words-are-kernel-work): the held text is dropped, the session is marked
 * as carrying rules that moved, and the two boundaries that read that mark - the request about to leave and
 * the settle notice - do the rest. The watch over the rules file sets the same mark; neither route needs
 * the other one to notice in time, and a text that did not move marks nothing.
 */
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
	deps.log("rules write: the machine's rules text at " + liveRulesPathOf(deps) + " gained a rule in this run" + (moved.length ? " (rules " + moved.join(", ") + ")" : " (a rule's wording)") + "; the request this run sends next is rewritten with it");
}

// What the settle boundary hands the decision, as plain data: where the run works, which change this session
// took, whether the run was aborted, and the conversation - which is the only place a question to the reader
// can be seen, and the only honest source for whether it has been answered.
export type BoundaryFacts = { project?: string; change?: string; aborted?: boolean; messages?: unknown[]; piClosesOption?: boolean };

// The three answers the boundary can take: ask for one further turn with this entry, stop the pushing and say
// which end it took, or ask for nothing at all.
export type BoundaryAnswer = { kind: "continue" | "end" | "none"; entry: Record<string, unknown> | null; say: string };

// The decision at the boundary where a run would finish. The ends of the pushing are states, never a count of
// turns: every row closed, the goal set to blocked or paused, no open row left actionable, the reader stopping
// the run, and a question the reader has not answered. pi's own docs warn that an unconditional `continue: true`
// "can create an endless loop", and they are right - which is why every hand names the call that ends it, and
// why a row nobody can close is a row whose record says so before the loop stops.
export function boundaryContinue(deps: Deps, work: WorkState) {
	// The decision itself, unchanged in shape: it answers continue, end, or none and says why in one line.
	const decide = async (facts: BoundaryFacts): Promise<BoundaryAnswer> => {
		if (facts.aborted) return { kind: "none", entry: null, say: "the reader stopped this run: the loop asks for nothing over a run he stopped" };
		const asked = core.questionOutstanding(facts.messages || []);
		if (asked.open) return { kind: "none", entry: null, say: "a question to the reader is still standing in this conversation, and the pushing waits for his answer" };
		const where = rootsForWork(deps, facts.project);
		if (where.reason !== "") return { kind: "none", entry: null, say: "no OpenSpec root to ask about: " + where.reason };
		const target = workTarget(deps, facts.change || work.heldChange, where);
		if (target.change === "" && target.pairs.length === 0) return { kind: "none", entry: null, say: target.source + ": there is no work here for the loop to carry on" };
		if (target.change === "") {
			// Two changes open and neither taken - inside one root or across several of them: the loop does not
			// guess which one a run is working on. It hands the choice up, and the session asks the reader (row 4.1).
			return { kind: "continue", entry: { type: "custom_message", customType: "openspec-work-choose-change", content: core.pushChoose({ open: target.pairs, source: target.source }), display: false }, say: target.source };
		}
		const root = target.root;
		const change = target.change;
		const tasksFile = tasksPath(deps, root, change);
		const recordFile = recordPath(deps, root, change);
		let tasksText = "";
		// A change that holds no checklist at all is a state the boundary now reads rather than a state it stops
		// on: row 2.4 of the-machine-arms-the-goal-and-the-goal-carries-the-run hands it the artifact it owes.
		let tasksMissing = false;
		try {
			tasksText = deps.readFile(tasksFile);
			}
		catch {
			tasksMissing = true;
		}
		const recordText = readRecord(deps, recordFile);
		// Row 2.1-2.2 of the-goal-starts-only-after-confirmation-of-the-change: the reader's word of 2026-12-09
		// («the goal starts only after the change is confirmed») holds the push behind his confirmation. A change whose
		// record holds no approval of its explore stage is not pushed: the end names the change and the missing
		// confirmation, and no row of it is handed and no goal armed on it.
		const recorded = core.parseWork(recordText);
		if (!core.stageApproved(recorded.stages, core.CHANGE_STAGES[0])) {
			return { kind: "end", entry: null, say: change + ": the pushing ends - its record holds no approval of its " + core.CHANGE_STAGES[0] + " stage, so the work plan reaches the reader and his confirmation is required before the work continues (openspec_work { action: \"approve\", change: " + JSON.stringify(change) + ", stage: \"explore\", whose: \"the reader\", reason: \"<his words>\" })" + rootNote(target) };
		}
		const n = core.nextTask(tasksText, recordText);
		let goal = n.record.goal;
		if (goal && (goal.state === "blocked" || goal.state === "paused" || goal.state === "interrupted")) {
			return { kind: "end", entry: null, say: change + ": its goal is " + goal.state + (goal.reason ? " - " + goal.reason : " - the record names no reason for it") + " - the work is at rest by the agent's own record" + rootNote(target) };
		}
		// Rows 2.3-2.4: an active goal over a checklist that holds no row is a change that owes an artifact, not
		// a change that is done. The hand names the first one missing in the order the standing pipeline states -
		// proposal, the specs delta, design, the checklist - with the call that writes it. The state that used to
		// answer "holds no tasks.md" and ask for nothing is a handed turn when the goal is standing; with no goal
		// recorded it keeps the answer it gave today.
		if ((n.noOpen && n.counts.total === 0) || tasksMissing) {
			const owed = goal && goal.state === "active" ? core.owedArtifactOf(changeArtifacts(deps, join(changesDir(deps, root), change))) : null;
			if (owed) {
				const owedKey = root + "/" + change + "/" + owed.kind;
				const handed = work.owedOffered.includes(owedKey);
				work.owedOffered.push(owedKey);
				const owedContent = core.pushOwedArtifact({
					change: change, owed: owed, goal: goal,
					counts: { done: n.counts.done, open: n.counts.open, total: n.counts.total },
					store: target.store, root: root,
				});
				return { kind: "continue", entry: { type: "custom_message", customType: "openspec-work-owed-artifact", content: owedContent, display: false }, say: change + " holds no row to work and owes " + owed.label + " at " + owed.file + (handed ? " - the hand was made before in this session and the change still holds no row" : "") + " (named from " + target.source + ")" + rootNote(target) };
			}
			if (tasksMissing) return { kind: "end", entry: null, say: change + " holds no tasks.md at " + tasksFile + ": the checklist is the work, and there is none to hand - the pushing ends naming the missing checklist" + rootNote(target) };
		}
		if (n.noOpen) {
			// Rows 2.1-2.2 of the-open-change-holds-the-run-until-it-is-archived: closed rows are not an end while
			// the change still stands in openspec/changes - the archive is the step that clears its goal, and the
			// hand repeats at every settling until the change is archived. The once-per-session guard that ended the
			// pushing after one hand is the shape the reader named: the agent takes the hand once, the run ends, and
			// the change stands open. The session keeps the fact of the hand, and the line names it when it repeats.
			const key = root + "/" + change;
			if (n.counts.total > 0) {
				const handed = work.archiveOffered.includes(key);
				work.archiveOffered.push(key);
				const closedCounts = core.shareOf(n.counts);
				const archiveContent = core.pushArchiveHand({
					change: change,
					counts: { done: n.counts.done, open: n.counts.open, total: n.counts.total, share: closedCounts.percent },
					goal: goal, store: target.store, root: root,
				});
				return { kind: "continue", entry: { type: "custom_message", customType: "openspec-work-archive-change", content: archiveContent, display: false }, say: "every row of this change is closed (" + change + "): the archive is the step that clears its goal (named from " + target.source + ")" + (handed ? " - the archive was handed before in this session and the change still stands" : "") + rootNote(target) };
			}
			return { kind: "end", entry: null, say: "every row of this change is closed (" + change + "): the change is done, and the archive is the run's own next step" + rootNote(target) };
		}
		if (n.noneActionable) {
			return { kind: "end", entry: null, say: "no open row of the change is actionable: " + n.blocked.map((b: any) => b.id + " " + b.reason + " (" + b.whose + ")").join("; ") + rootNote(target) };
		}
		if (!n.row) return { kind: "end", entry: null, say: "no open row of " + change + " is handed: the checklist answered nothing - the pushing ends on that state" + rootNote(target) };
		const counts = n.counts;
		const share = core.shareOf(counts);
		// A row handed again is the work moving: the archive hand this session already made for this change is
		// spent, so a change that took a new row is offered the archive again when its rows close a second time.
		work.archiveOffered = work.archiveOffered.filter((k) => k !== root + "/" + change);
		// Row 3.1 of the-machine-arms-the-goal-and-the-goal-carries-the-run (design D2): the hand of a row is the
		// machine taking the work, and a record holding no goal gets its goal from that act - active, the machine's
		// own hand named, the moment to the second, and a reason naming the row whose hand armed it. A rest is not
		// reached here (the rest branch ends the pushing first), so the rest the run left stands where it was;
		// the pair handed up as a choice never reaches this line either (row 3.3).
		if (!goal) {
			const armed = core.renderWork(recordText, {
				kind: "goal", change: change, state: "active",
				reason: "armed at the hand of row " + n.row.id + ": the machine took this change and its record held no goal",
				setBy: "agent", holder: deps.sessionId() || "", setAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
			}, core.parseTasks(tasksText)) as unknown as {
				error?: string;
				text?: string;
				goal?: { state: string; reason: string; at: string; set_at: string; set_by: string; left_row: string; unfinished_at: string; unfinished_row: string; holder: string; history: { state: string; reason: string; at: string; set_at: string; set_by: string; left_row: string; holder: string }[] } | null;
			};
			if (!armed.error && armed.text && armed.goal) {
				deps.writeFile(recordFile, armed.text);
				goal = armed.goal;
				deps.log("openspec-work-loop: the hand of row " + n.row.id + " of " + change + " armed the goal its record held none for - active, set by " + armed.goal.set_by + " at " + armed.goal.set_at);
			} else {
				deps.log("openspec-work-loop: the hand of row " + n.row.id + " of " + change + " left the record's goal as it stood: " + (armed.error || "the write answered no goal"));
			}
		}
		const work0 = n.context || {};
		const content = core.pushHand({
			change: change,
			next: { id: n.row.id, title: n.row.title, note: (work0.notes || []).join("; ") || core.rowNote(n.row), files: work0.files || [], block: null },
			counts: { done: counts.done, open: counts.open, total: counts.total, share: share.percent },
			goal: goal,
			blocked: n.blocked,
			store: target.store,
			root: root,
		});
		return { kind: "continue", entry: { type: "custom_message", customType: "openspec-work-next-task", content: content, display: false }, say: "row " + n.row.id + " of " + change + " is still open (named from " + target.source + ")" + rootNote(target) };
	};
	// Every decision is written down, the asking-for-nothing included. Measured 2026-11-17: three hours of a
	// session holding a change with open rows and an active goal carried no `openspec-work-loop` line at all, and
	// that silence cannot be read afterwards as anything specific - a boundary that never fired and a boundary
	// that decided to ask for nothing look identical in the journal. One line per decision, in the words the
	// decision already uses, is what makes the question answerable next time: row 5.1 of
	// work-resumes-on-the-readers-word.
	return async (facts: BoundaryFacts): Promise<BoundaryAnswer> => {
		const a = await decide(facts);
		let line;
		if (a.kind === "continue") line = "openspec-work-loop: continue - " + a.say + "; one further turn asked for";
		else if (a.kind === "end") line = "openspec-work-loop: the pushing ends - " + a.say;
		else line = "openspec-work-loop: none - " + a.say;
		// Row 5.3 of work-resumes-on-the-readers-word: pi's canContinue flag describes the context at the moment it
		// was computed - before the boundary's drafts - and pi re-checks it after they are committed
		// (dist/core/agent-session.js:683 and 1641). It is carried into the same line as the decision the state of
		// the work took, so one journal line holds both facts and a reading cannot confuse the loop's own end with
		// pi's closed option.
		if (facts && facts.piClosesOption) line += " (pi reported canContinue false at this boundary)";
		deps.log(line);
		return a;
	};
}

// Row 7.3 of work-resumes-on-the-readers-word: a run that settles without the session naming a stop leaves a mark
// in the record and the goal stays active. The prose is never censored - only the pretence that the work came to
// rest by itself is refused. A run the reader stopped himself is his own act and owes no mark.
// Row 1 of the-goal-asks-an-interruption-reason-before-a-run-ends: the cap bounds the telling of an end
// the session did not name per user turn, so a run that keeps ending without working is not carried forever.
const UNFINISHED_TELL_CAP = 3;

function markUnannouncedEnd(deps: Deps, work: WorkState, facts: { project: string; aborted: boolean }): { change: string; row: string } | null {
	if (facts.aborted || work.declaredRest) return null;
	const where = rootsForWork(deps, facts.project);
	if (where.reason !== "") return null;
	// Row 1.2: the mark belongs to the change this session was working, in the root that holds it - a session
	// above child roots used to reach no root at all and leave no mark.
	const target = workTarget(deps, work.heldChange, where);
	const root = target.root;
	if (target.open.length === 0) return null;
	const change = target.change || target.open[0];
	let tasksText = "";
	try {
		tasksText = deps.readFile(tasksPath(deps, root, change));
	}
	catch {
		return null;
	}
	const file = recordPath(deps, root, change);
	const recordText = readRecord(deps, file);
	if (recordText === "") return null;
	const held = core.parseWork(recordText);
	if (!held.goal || String(held.goal.state || "") !== "active") return null;
	const n = core.nextTask(tasksText, recordText);
	if (n.noOpen) return null;
	// SAFETY: the pure module answers with a refusal shape or with this whole shape, never a mix; the cast states
	// which of the two the lines below read.
	const written = core.renderWork(recordText, {
		kind: "unfinished_run", change: change, leftRow: n.row ? n.row.id : "",
		setAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
	}, core.parseTasks(tasksText)) as unknown as { error?: string; text?: string; unfinished?: { at: string; row: string } | null };
	if (written.error || !written.text) {
		deps.log("openspec-work-unfinished: " + change + " - the record refused the mark: " + (written.error || "no text came back"));
		return null;
	}
	deps.writeFile(file, written.text);
	const mark = written.unfinished || { at: "", row: "" };
	deps.log("openspec-work-unfinished: " + change + " - the run settled without naming a stop, at " + mark.at
		+ (mark.row === "" ? "" : ", leaving row " + mark.row + " open") + "; the goal stays active");
	// Row 1 of the-goal-asks-an-interruption-reason-before-a-run-ends: the mark names the change and the row
	// it was left on, so the settle boundary tells the ending agent the work is not finished.
	return { change: change, row: mark.row };
}

// Row 3.1 of work-resumes-on-the-readers-word: a rest the agent declared on his own judgement is the one the
// reader's word lifts. The clearing lives in the extension because the extension is the only writer of the work
// record, and it runs where his word arrives - the start of a run. The hand the record names is what decides:
// readersWordClears in the pure module keeps a state the reader set himself, and one the record cannot name a hand
// for, and says why in the line this writes into the journal.
// Row 4.3 of work-resumes-on-the-readers-word: a rest that keeps standing while no clearing ran must say so. The
// measured hole: the reader's own message of 11:13 reached a record whose goal stood "interrupted", set by the agent
// on row 4.2, and the extension wrote no line at all - five silent returns and one run shape the handler does not
// recognise can each do that. One line per run that leaves a rest standing, naming the state that stands, the hand
// that set it, the row it was left on and the check that stopped the clearing. A record with no rest standing owes
// no line: that silence is the right answer, not the hole this row closes.
function restStanding(deps: Deps, work: WorkState, facts: { project: string; why: string }): void {
	const where = rootsForWork(deps, facts.project);
	if (where.reason !== "") {
		deps.log("openspec-work-rest: a rest may stand and no openspec root was found for "
			+ (facts.project === "" ? "this conversation" : facts.project) + "; the clearing did not run: " + facts.why);
		return;
	}
	// Row 1.2: the roots under this session's directory are read, so a rest standing in a child root is met by
	// the line instead of by the silence that "no root here" used to answer with.
	const target = workTarget(deps, work.heldChange, where);
	const root = target.root;
	// The change is named by the session's own hand when it holds one, so a project whose open-change list came back
	// empty is not silently let off while a rest stands in the change this session was working.
	const change = work.heldChange !== "" ? work.heldChange : (target.change || (target.open.length === 0 ? "" : target.open[0]));
	if (change === "" || root === "") return;
	const recordText = readRecord(deps, recordPath(deps, root, change));
	if (recordText === "") {
		deps.log("openspec-work-rest: " + change + " - a rest may stand and there is no work record to read; the clearing did not run: " + facts.why);
		return;
	}
	// SAFETY: the pure module's decode answers with a loose shape; the lines below read three fields by name and
	// test each for absence before printing it.
	const g = core.parseWork(recordText).goal as any;
	if (!g) return;
	const standing = String(g.state || "");
	if (standing === "" || standing === "active") return;
	deps.log("openspec-work-rest: " + change + " - the goal stands " + standing + " set by "
		+ (String(g.set_by || "") === "" ? "a hand this record does not name" : String(g.set_by))
		+ (String(g.left_row || "") === "" ? "" : ", leaving row " + String(g.left_row))
		+ "; the clearing did not run: " + facts.why);
}

function clearAgentRest(deps: Deps, work: WorkState, facts: { project: string; session: string }): { change: string; state: string; reason: string; set_by: string; left_row: string } | null {
	const where = rootsForWork(deps, facts.project);
	if (where.reason !== "") {
		restStanding(deps, work, { project: facts.project, why: "no openspec root was found for this conversation: " + where.reason });
		return null;
	}
	// Row 1.2: his word lifts the rest of the change this session works, wherever that change's root stands -
	// in the directory itself or in a child of it.
	const target = workTarget(deps, work.heldChange, where);
	const root = target.root;
	const open = target.open;
	if (open.length === 0) {
		restStanding(deps, work, { project: facts.project, why: "no open change was listed under " + root });
		return null;
	}
	const change = core.chooseChange({ sessionChange: work.heldChange, activeChanges: open, goals: goalStates(deps, root) }).change || open[0];
	let tasksText = "";
	try {
		tasksText = deps.readFile(tasksPath(deps, root, change));
	}
	catch {
		restStanding(deps, work, { project: facts.project, why: "the checklist could not be read: " + tasksPath(deps, root, change) });
		return null;
	}
	const file = recordPath(deps, root, change);
	const recordText = readRecord(deps, file);
	if (recordText === "") {
		restStanding(deps, work, { project: facts.project, why: "the work record is empty at " + relative(root, file) });
		return null;
	}
	// A goal that is active or absent is not a rest, so the run is not met with a sentence about nothing moving.
	const held = core.parseWork(recordText);
	if (!held.goal || String(held.goal.state || "") === "active") return null;
	// SAFETY: the pure module answers with a refusal shape or with this whole shape, never a mix; the cast states
	// which of the two the lines below read.
	const written = core.renderWork(recordText, {
		kind: "readers_word", change: change, agentHands: ["agent", facts.session], holder: facts.session, setBy: "agent",
		at: new Date().toISOString().slice(0, 10), setAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
	}, core.parseTasks(tasksText)) as unknown as {
		error?: string; text?: string; kept?: string;
		cleared?: { state: string; reason: string; set_by: string; left_row: string } | null;
	};
	if (written.error) {
		deps.log("openspec-work-cleared: " + change + " - the record refused the write: " + written.error);
		return null;
	}
	const lifted = written.cleared || null;
	if (!lifted) {
		deps.log("openspec-work-cleared: " + change + " - nothing lifted: " + (written.kept || "the record holds no goal state"));
		return null;
	}
	deps.writeFile(file, written.text || "");
	deps.log("openspec-work-cleared: " + change + " - the goal was " + lifted.state + (lifted.reason ? " (" + lifted.reason + ")" : "")
		+ " set by " + (lifted.set_by || "a hand this record does not name") + "; the reader's word returned it to active");
	return { change: change, state: lifted.state, reason: lifted.reason, set_by: lifted.set_by, left_row: lifted.left_row };
}

// The mark a previous run left when it settled without naming a stop (row 7.3 of
// work-resumes-on-the-readers-word), or null when the record carries none.
function leftOpenMark(recordText: string): { at: string; row: string } | null {
	if (recordText === "") return null;
	const g = core.parseWork(recordText).goal as any;
	if (!g || String(g.unfinished_at || "") === "") return null;
	return { at: String(g.unfinished_at), row: String(g.unfinished_row || "") };
}

// The mark is spent by the run it was written for: one unannounced end buys one meeting at the start of a run,
// not a notice repeated for the rest of the session.
function spendLeftMark(deps: Deps, file: string, recordText: string, change: string): void {
	// SAFETY: the pure module answers with a refusal shape or with this whole shape, never a mix; the cast states
	// which of the two the lines below read.
	const spent = core.renderWork(recordText, { kind: "unfinished_read", change: change }, core.parseTasks("")) as unknown as { error?: string; text?: string; unfinished?: { at: string; row: string } | null };
	if (spent.error || !spent.text) {
		deps.log("openspec-work-unfinished: " + change + " - the mark could not be spent: " + (spent.error || "no text came back"));
		return;
	}
	deps.writeFile(file, spent.text);
	const mark = spent.unfinished || { at: "", row: "" };
	deps.log("openspec-work-unfinished-read: " + change + " - the mark of the run that ended at " + mark.at + " was handed to this run"
		+ (mark.row === "" ? "" : " with row " + mark.row));
}

// The briefing a session's first run is handed, so a fresh context window starts from the state of the work
// instead of spending its first turns rediscovering it (row 5.1). One briefing per session, in one project.
export function workBriefing(deps: Deps, work: WorkState) {
	return (facts: { project?: string; cleared?: { change: string; state: string; reason: string; set_by: string; left_row: string } | null }): Record<string, unknown> | null => {
		const where = locateRoot(deps, facts.project);
		if (where.reason !== "") {
			// A session standing above several OpenSpec roots is told which ones it can write in (row 4.1 of
			// an-extension-writes-its-own-openspec-change): here it used to be handed nothing at all, and it found
			// its own sub-projects by running ls.
			const above = isAbsolute(String(facts.project || "")) ? String(facts.project) : deps.cwd();
			const roots = subProjectRoots(deps, above);
			if (roots.length === 0 || work.briefedFor === above) return null;
			work.briefedFor = above;
			deps.log("openspec-work-briefing: above " + roots.length + " roots - " + roots.map((r) => r.id).join(", ") + ", handed to this session's first run unasked");
			return {
				customType: "openspec-work-briefing",
				content: core.rootsAboveBriefingText({ dir: above, roots: roots }),
				display: false,
				// Row 1.3 of the-greeting-names-each-root-by-its-path: the paths the greeting names are the paths
				// its details carry, so a run that reads the structured answer needs no second read of the tree.
				details: { aboveRoots: roots.map((r) => r.id), aboveRootPaths: roots.map((r) => r.root), open: roots.reduce((n, r) => n + r.open, 0), quiet: false },
			};
		}
		const root = where.root;
		// Row 6.1: the once-per-session guard answers only the first briefing. A later run in a project whose goal
		// is active is met with the same facts restated, unless the run before it read one of the OpenSpec tools -
		// a state the session asked for a minute ago is not a state it needs handed to it again.
		const sawToolCall = work.sawToolCall;
		work.sawToolCall = false;
		const firstRun = work.briefedFor !== root;
		const open = activeChanges(deps, root);
		if (open.length === 0) return quietBriefing(deps, work, root, null);
		const goals = goalStates(deps, root);
		const picked = core.chooseChange({ sessionChange: work.heldChange, activeChanges: open, goals: goals });
		const change = picked.change === "" ? open[0] : picked.change;
		const tasksFile = tasksPath(deps, root, change);
		let tasksText = "";
		try {
			tasksText = deps.readFile(tasksFile);
		}
		catch {
			return null;
		}
		const recordText = readRecord(deps, recordPath(deps, root, change));
		// Row 7.3 of work-resumes-on-the-readers-word: the guard that keeps a run from being handed the state it
		// asked for a minute ago yields to a mark that the last run never named its own end. That is not a state the
		// session went looking for.
		const left = leftOpenMark(recordText);
		if (!firstRun && sawToolCall && left === null) return null;
		const n = core.nextTask(tasksText, recordText);
		if (n.noOpen) {
			const share = core.shareOf(n.counts);
			return quietBriefing(deps, work, root, {
				change: change,
				counts: { done: n.counts.done, open: n.counts.open, total: n.counts.total, share: share.percent === null ? 0 : share.percent },
			});
		}
		work.briefedFor = root;
		const counts = n.counts;
		const share = core.shareOf(counts);
		const goalActive = !!(n.record.goal && n.record.goal.state === "active");
		// A reminder is met to a goal that is being carried on. Without an active goal the restatement would be a
		// sentence about counts and a row with nothing holding them together, and the quiet answer is better.
		if (!firstRun && !goalActive) return null;
		// SAFETY: the pure module's row entries are keyed by row number, and TypeScript cannot see that key type
		// through the JavaScript it is written in. The cast states the shape the module always writes.
		const taskEntries = n.record.tasks as unknown as Record<string, { files?: unknown; notes?: unknown } | undefined>;
		// The row the goal was left on comes back before the checklist's own next row, when that row is still open
		// and nobody has it blocked: his word lifted the rest, and the work resumes where it stood (row 3.1).
		let rowForHand: any = n.row;
		let labelLeftRow = false;
		const lifted = facts.cleared || null;
		const leftOnRow = !!(lifted && String(lifted.left_row || "") !== "");
		if (lifted && leftOnRow) {
			const wanted = String(lifted.left_row);
			// SAFETY: the pure module's findRow answers with { row } when the number or title matches and with
			// { error, nearest } when it does not; the cast states which of the two the lines below read, and
			// TypeScript cannot see the either/or the module keeps.
			const back = core.findRow(core.parseTasks(tasksText), wanted) as unknown as { error?: string; row?: { id: string; title: string; verify: string; done: boolean } };
			const backRow = back.row;
			const blockedIds = n.blocked || [];
			if (!back.error && backRow && !backRow.done && !blockedIds.some((b: any) => b.id === backRow.id)) rowForHand = backRow;
		}
		// The label is only owed when the row handed is not the checklist's own next row: when they are the same row,
		// saying it twice would be a second name for one thing. The comparison is by the row's number, because the
		// two objects come from different reads of the same checklist.
		labelLeftRow = !rowForHand || !n.row ? false : String(rowForHand.id) !== String(n.row.id);
		const rowEntry = rowForHand ? taskEntries[rowForHand.id] : undefined;
		const hand = {
			change: change,
			root: root,
			counts: { done: counts.done, open: counts.open, total: counts.total, share: share.percent },
			goal: n.record.goal,
			cleared: lifted,
			unfinished: left,
			openRows: left === null ? [] : (core.parseTasks(tasksText).filter(function (r: any) { return !r.done; }).slice(0, 12) as any[]),
			blocked: (n.blocked || []).map(function (b: any) { return { id: b.id, reason: b.reason || "", whose: b.whose || "" }; }),
			leftOnRow: labelLeftRow,
			next: rowForHand
				? {
					id: rowForHand.id, title: rowForHand.title, verify: rowForHand.verify,
					files: rowEntry && Array.isArray(rowEntry.files) ? rowEntry.files : [],
					notes: rowEntry && Array.isArray(rowEntry.notes) ? rowEntry.notes : [],
				}
				: {},
			now: deps.now(),
			metBefore: !firstRun,
			stages: n.record.stages,
		};
		if (firstRun) {
			// A message the reader never sees and never asked for should at least be nameable afterwards: the journal
			// says what was injected, on whose first run, and how big it was.
			deps.log("openspec-work-briefing: " + change + " - the state of the work handed to this session's first run, unasked");
		} else {
			deps.log("openspec-work-reminder: " + change + " - the goal, its age and the row handed to this run, because the run before it read none of the OpenSpec tools");
		}
		// The mark is spent here, after the text carrying it was composed: one unannounced end buys one meeting, not
		// a notice repeated for the rest of the session (row 7.3).
		if (left !== null) spendLeftMark(deps, recordPath(deps, root, change), recordText, change);
		return {
			customType: firstRun ? "openspec-work-briefing" : "openspec-work-reminder",
			content: core.briefingText(hand),
			display: false,
			details: { change: change, root: root, open: counts.open, done: counts.done, total: counts.total },
		};
	};
}

// The quiet half of the briefing: what a session is told when the project it opened in holds no open row. The
// archive is read newest-first and stops at the first checklist it can count, because an archived change is named
// by a date-prefixed directory and reading every archive entry to find the last one is work the answer does not need.
function quietBriefing(deps: Deps, work: WorkState, root: string, active: { change: string; counts: { done: number; open: number; total: number; share: number } } | null) {
	if (work.briefedFor === root) return null;
	const archiveDir = join(changesDir(deps, root), "archive");
	let names: string[] = [];
	try {
		names = deps.listDir(archiveDir).filter((n) => !n.startsWith("."));
	} catch {
		names = [];
	}
	names.sort();
	let recent = null;
	for (let i = names.length - 1; i >= 0; i -= 1) {
		const text = readOrEmpty(deps, join(archiveDir, names[i], "tasks.md"));
		if (text === "") continue;
		const c = core.countRows(text);
		recent = { change: names[i], counts: { done: c.done, open: c.open, total: c.total, share: core.shareOf(c).percent ?? 0 } };
		break;
	}
	work.briefedFor = root;
	deps.log("openspec-work-briefing: quiet - the project holds no open row (active: " + (active ? active.change : "none") + ", most recent archive: " + (recent ? recent.change : "none") + "), handed to this session's first run unasked");
	return {
		customType: "openspec-work-briefing",
		content: core.quietBriefingText({ root: root, active: active, recent: recent }),
		display: false,
		details: { change: active ? active.change : "", quiet: true, archived: recent ? recent.change : "", open: active ? active.counts.open : 0 },
	};
}

// Where a change's work record lives: beside its checklist, in the change's own directory (design D2).
/**
 * The session this process runs in, as the harness names it (the-goal-keeps-up-with-the-work, row 1.2).
 *
 * The name used to be read from process.env.PI_SESSION_ID, which pi sets for the subprocess of a tool and not
 * for the process the extension itself runs in - so a session resumed after a bridge restart had nothing to
 * name, and the work record refused to say its change was being worked. Measured 2026-11-16: the goal of
 * render-agent-markdown-whole-in-telegram stayed paused across two restarts for that reason alone, while the
 * rows were being closed in between. The session manager the harness hands every tool call is the first name;
 * the environment is the second, for a harness that names no session at all.
 */
function sessionName(deps: Deps, ctx?: any): string {
	const named = ctx && ctx.sessionManager && typeof ctx.sessionManager.getSessionId === "function" ? String(ctx.sessionManager.getSessionId() || "") : "";
	return named || deps.sessionId();
}

function recordPath(deps: Deps, root: string, change: string): string {
	return join(changesDir(deps, root), change, core.WORK_FILE);
}

// The record, or "" when the change has none. An absent record is a state of the work, not an error: the
// checklist answers alone, and the answer says so.
function readRecord(deps: Deps, file: string): string {
	try {
		return deps.readFile(file);
	} catch {
		return "";
	}
}

// Every open change's goal state, read from whichever records exist. One project carries one active goal, and
// the question "which change is this project's work on" is answered from these, never from a guess.
function goalStates(deps: Deps, root: string) {
	return activeChanges(deps, root).map((name) => {
		const w = core.parseWork(readRecord(deps, recordPath(deps, root, name)));
		// Row 1.3 of the-goal-follows-his-approval-and-the-archive: the approval state travels with the goal state, so
		// the goal loop's own checks (which change to hand, what the machine works on) see both.
		return { change: name, state: w.goal ? w.goal.state : "", holder: w.goal ? w.goal.holder : "", reason: w.goal ? w.goal.reason : "", setBy: w.goal ? w.goal.set_by : "", stages: w.stages };
	});
}

// Row 2.2 of agent-tool-surface-rework, decision 6. The three OpenSpec setup tools were measured at ZERO
// calls over the last 30 days of this machine's own session transcripts (48 files, 12 projects, 14732 tool
// calls, counted 2026-11-17), and they cost 4362 characters on every request of every session on this
// machine. `exposure: "deferred"` (pi's own reach field, docs/extensions.md "Tool Exposure", pi 1.5.2) keeps
// a tool registered and callable - a codemode script reaches it the moment it is registered - while leaving
// it undeclared to the model, and the built-in `tool_search` finds it and declares it for the next call.
// The one-line class below is what a caller reads instead of the three tools' prose; the longer guidance
// travels in `instructions`, which pi does not list and a codemode script reads with describeNamespace.
// No loader of our own is added: measured in the same window, `tool_search` was called 119 times and
// `codemode` 2224 times, while a hand-made activation meta-tool (pi-lens's pi_lens_activate_tools) was
// called 0 times. Discovery goes through the two entries the agent already reaches for.
const openspecSetupNamespace = {
	name: "openspec_setup",
	aliases: ["openspec", "setup"],
	description:
		"the OpenSpec install and its project root: which stores are registered, what templates a schema resolves to, a project made an OpenSpec root behind a repeated path, and the installed version read against upstream",
	instructions:
		"A store is an argument (args.store), never a flag copied through prose; which stores exist is openspec_project action=stores. init runs only when confirm repeats the project's absolute path, and only when the reader wants a root there; it configures no agent instruction files, so the tool surface stays the surface. Never pass confirm on an update from your own judgement - the update replaces the binary a running agent may be using - and never on a version you did not read from the state answer. Quote the version pair from the answer, not from memory, and say whether the upstream facts were fresh or stale.",
};

// pi's own model-side finding call. The tool selection this repository's installer writes
// is the addition list `defaultTools: ["+codemode"]` (install-settings.mjs), which does not enable this
// call; when a resumed session restores it into the declared set, withdrawModelSideFindingCall takes it out.
export const MODEL_SIDE_FINDING_CALL = "tool_search";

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

// Row 1.1 of the-repl-door-is-wired-and-the-run-reaches-it: the door a repl session is handed. One tool named
// codemode - the name pi's built-in answers under, which the installer's -builtin:codemode extensions entry disables
// while the mode is repl - running the script in the vendored persistent REPL. The runtime is one instance per
// session, spawned on the first call, its state standing between the calls of the session. The tool bridge that
// carries a cell's tools.* calls to the host and the reset bounds are the rows that follow.
function replDoorTool(deps: Deps) {
	let runtime: NodeReplRuntime | null = null;
	let runtimeCwd: string | undefined;
	let runtimeEnvDir: string | undefined;
	// The session's one runtime, kept across its turns - until the session's working directory or its environment
	// configuration moves. Every call reads its cwd and env dir and sets them beside the running REPL's; when either
	// has moved, the running runtime is closed and a fresh one stands in its place, and the reason comes back with
	// the call's answer as a notice naming it.
	const ensureRuntime = (): { runtime: NodeReplRuntime; resetReason: string | undefined } => {
		const targetCwd = deps.cwd();
		const targetEnvDir = deps.replEnvDir ? deps.replEnvDir() : undefined;
		if (runtime && !runtime.closed && runtimeCwd === targetCwd && runtimeEnvDir === targetEnvDir) {
			return { runtime, resetReason: undefined };
		}
		const resetReason = runtime
			? runtimeCwd !== targetCwd
				? "working directory changed"
				: "REPL environment configuration changed"
			: undefined;
		if (runtime && !runtime.closed) runtime.close();
		const options: NodeReplRuntimeOptions = {
			cwd: targetCwd,
			envDir: targetEnvDir,
		};
		runtime = deps.replRuntimeFactory ? deps.replRuntimeFactory(options) : new NodeReplRuntime(options);
		runtimeCwd = targetCwd;
		runtimeEnvDir = targetEnvDir;
		return { runtime, resetReason };
	};
	// The python and bash runtimes stand on the shared core: a PersistentEnv over that language's runner, spawned
	// on the runtime's first cell and kept across the session's calls the way the js runtime is kept. Each is its
	// own persistent child; calls to one chain FIFO (the core's queue), calls to different runtimes run in parallel.
	let pythonEnv: PersistentEnv | null = null;
	let bashEnv: PersistentEnv | null = null;
	let pythonCwd: string | undefined;
	let bashCwd: string | undefined;
	const ensureStatefulEnv = (which: "python" | "bash"): { env: PersistentEnv; resetReason: string | undefined } => {
		const targetCwd = deps.cwd();
		const current = which === "python" ? pythonEnv : bashEnv;
		const currentCwd = which === "python" ? pythonCwd : bashCwd;
		if (current && currentCwd === targetCwd) return { env: current, resetReason: undefined };
		const resetReason = current ? "working directory changed" : undefined;
		if (current) current.close();
		const runner =
			which === "python"
				? new PythonRunner({ cwd: targetCwd, envDir: deps.replEnvDir ? deps.replEnvDir() : undefined })
				: new BashRunner({ cwd: targetCwd });
		const env = new PersistentEnv(runner, { cwd: targetCwd });
		if (which === "python") {
			pythonEnv = env;
			pythonCwd = targetCwd;
		} else {
			bashEnv = env;
			bashCwd = targetCwd;
		}
		return { env, resetReason };
	};
	// The core's answer shaped into the door's: framed text as content, the cell's state in details, an error
	// flagged isError - the shape the js runtime answers, so the door answers one way across runtimes.
	const shapeEnvResult = (r: EnvResult): NodeReplExecuteResult => ({
		content: [{ type: "text" as const, text: r.text }],
		details: {
			id: r.id,
			calls: [],
			aborted: r.aborted,
			timedOut: r.timedOut,
			truncated: r.truncated,
			...(r.fullOutputPath ? { fullOutputPath: r.fullOutputPath } : {}),
			...(r.error ? { error: r.error } : {}),
		},
		...(r.isError ? { isError: true } : {}),
	});
	return {
		name: "codemode",
		label: "codemode",
		// Row 4.1 of the-repl-door-is-wired-and-the-run-reaches-it: the door's own description is composed from the
		// standing text's repl variant - the same reading the standing prompt composes, so there is no second copy of
		// the rule - and it names the call shape, the memory bound and the per-cell timeout.
		description: standingCallShapeTextOf(deps),
		exposure: "model-only",
		// The snippet and the guidelines are what put the door into the system prompt's tool list, and without them the
		// door is invisible there. pi builds that section from the tools that carry a snippet alone
		// (dist/core/system-prompt.js:89-90: `declaredTools.filter((name) => !!toolSnippets[name])`, and `(none)` when
		// the list comes back empty), and a repl session declares this door and nothing else - measured 2026-12-18,
		// the carrier hid 24 declarations and `codemode` was the one left standing. So with no snippet the session was
		// told `<tools>(none)</tools>` while holding one callable tool, and it answered by writing the call as prose:
		// measured in the same pass, two fresh sessions sent `tools.bash` and `tools.codemode` as text with no toolCall
		// block in the transcript at all. pi's own door carries both fields (dist/extensions/codemode/tool.js:142-143),
		// so this is the same stand under the same name, in the words of this door.
		promptSnippet: "Run JavaScript in the session's persistent REPL; the host tools are called from inside the cell",
		promptGuidelines: [
			"This session declares no tool but codemode: a host tool is reached only from inside a cell, as `await tools.<name>({ ...args })`, and a call of that shape written as a tool of the session reaches nothing.",
			"Use codemode to batch independent tool calls (Promise.allSettled), chain them, or filter large output, instead of many separate calls.",
		],
		parameters: {
			type: "object",
			properties: {
				code: { type: "string", description: "Raw source for the chosen runtime." },
				runtime: {
					type: "string",
					enum: ["js", "python", "bash"],
					description: "The language's persistent environment the cell runs in. js (the default) keeps the tool bridge and the discovery globals; python and bash carry no bridge - the agent writes its own tools in the language. Each runtime is its own persistent child, spawned on its first cell.",
				},
			},
			required: ["code"],
		},
		execute: async (
			toolCallId: string,
			params: unknown,
			signal?: AbortSignal,
			onUpdate?: (update: any) => void,
			ctx?: { executeTool: (name: string, args: unknown, opts?: unknown) => Promise<any> },
		) => {
			const code = String((params as { code?: unknown } | null | undefined)?.code ?? "");
			// Row 1.1 of the-codemode-door-honours-the-options-line: the cell's own first-line marker reaches the
			// runtime's per-call timeout. A marker the door cannot honour answers the refusal and runs no cell - a
			// bound the call cannot read is worse than no bound.
			const cellOptions = cellOptionsOf(code);
			if (!cellOptions.ok) {
				const refusal = `workbench: ${cellOptions.error}. The cell ran nothing.`;
				return {
					content: [{ type: "text" as const, text: refusal }],
					details: { error: cellOptions.error },
					isError: true,
				};
			}
			const runtimeName = String((params as { runtime?: unknown } | null | undefined)?.runtime ?? "js");
			// python and bash stand on the shared core: a persistent child of that language, spawned on the
			// runtime's first cell and kept across the session's calls. An unknown runtime and an unavailable one
			// answer named refusals and run no cell.
			if (runtimeName === "python" || runtimeName === "bash") {
				const program = runtimeName === "python" ? "python3" : "bash";
				const available = deps.runtimeAvailable ? deps.runtimeAvailable(runtimeName) : programOnPath(program);
				if (!available) {
					return {
						content: [{ type: "text" as const, text: "workbench: the " + runtimeName + " runtime is not available on this machine - " + program + " is not on PATH. The cell ran nothing." }],
						details: { error: "runtime unavailable: " + runtimeName },
						isError: true,
					};
				}
				const ensuredStateful = ensureStatefulEnv(runtimeName);
				// The marker is the door's directive; python and bash carry no `//` comment, so the marked cell runs on the code below it.
				const envResult = await ensuredStateful.env.execute(stripOptionsMarker(code), {
					signal,
					...(cellOptions.options?.timeoutMs !== undefined ? { timeoutMs: cellOptions.options.timeoutMs } : {}),
				});
				const shaped = shapeEnvResult(envResult);
				const statefulReset = ensuredStateful.resetReason ?? envResult.resetReason;
				if (!statefulReset) return shaped;
				const statefulNotice = {
					type: "text" as const,
					text: "[REPL state reset: " + statefulReset + ". Previous in-memory variables, functions, and imports were cleared; this call ran in a fresh REPL.]",
				};
				return {
					...shaped,
					content: [statefulNotice, ...(shaped.content || [])],
					details: { ...(shaped.details || {}), replReset: true, replResetReason: statefulReset },
				};
			}
			if (runtimeName !== "js") {
				return {
					content: [{ type: "text" as const, text: "workbench: unknown runtime " + runtimeName + ". The runtimes are js, python and bash. The cell ran nothing." }],
					details: { error: "unknown runtime: " + runtimeName },
					isError: true,
				};
			}
			// SAFETY: the bridge comes from the untyped .js module; the vendored runtime reads it as ReplToolBridge.
			const toolBridge: any = ctx ? makeReplToolBridge({ toolCallId, ctx, deps, signal, onUpdate }) : undefined;
			const ensured = ensureRuntime();
			const result = await ensured.runtime.execute(code, {
				signal,
				toolBridge,
				...(cellOptions.options?.timeoutMs !== undefined ? { timeoutMs: cellOptions.options.timeoutMs } : {}),
			});
			if (!ensured.resetReason) return result;
			// The reset's answer: a notice naming the reason rides with the call's result, the way the runtime's own
			// memory-bound reset answers with one.
			const notice = {
				type: "text" as const,
				text: `[REPL state reset: ${ensured.resetReason}. Previous in-memory variables, functions, and imports were cleared; this call ran in a fresh REPL.]`,
			};
			return {
				...result,
				content: [notice, ...(result.content || [])],
				details: { ...(result.details || {}), replReset: true, replResetReason: ensured.resetReason },
			};
		},
		// The door holds the session's one runtime across its turns; closing it ends the child the
		// REPL lives in and releases the temp dirs it owns. This is the seam the measurement closes through, and the
		// way a session's end would let the runtime go.
		close: () => {
			if (runtime) {
				runtime.close();
				runtime = null;
			}
			runtimeCwd = undefined;
			runtimeEnvDir = undefined;
			if (pythonEnv) {
				pythonEnv.close();
				pythonEnv = null;
			}
			pythonCwd = undefined;
			if (bashEnv) {
				bashEnv.close();
				bashEnv = null;
			}
			bashCwd = undefined;
		},
	};
}

export function buildTools(deps: Deps, work: WorkState = makeWorkState(), mode: string = SCRIPT_ONLY_MODE) {
	// The lines about the record itself that every answer reading it says in the same words: whether it is
	// there, what it complains about, which of its entries name no row of the checklist.
	const recordLines = (record: { present: boolean; problems: string[]; stages?: Record<string, { state: string; set_by: string; set_at: string; reason: string } | null> | null }, stale: string[]) => {
		const out: string[] = [];
		if (!record.present) out.push("record: no " + core.WORK_FILE + " for this change, so the checklist answers alone (attaching context to a row is openspec { action: \"note\" })");
		// Row 1.3 of the-goal-follows-his-approval-and-the-archive: every answer that reads the record says which
		// stages the reader has cleared, in the same words it uses for the goal and its reason.
		if (record.stages) out.push(core.approvalLine(record.stages));
		for (const p of record.problems) out.push("  the record complains: " + p);
		if (stale.length) out.push("  entries that name no row of the checklist: " + stale.join(", ") + " - reported, and left where they are");
		return out;
	};
	// One question, answered exactly as a single call would answer it: the same argv, the same refusals,
	// the same clip. The batch branch and the single branch share this function, so a question asked inside
	// a list cannot come back shaped differently from the same question asked alone (design D1).
	async function answerOne(
		action: string,
		args: Record<string, unknown>,
		root: string,
		signal?: AbortSignal,
		countRun?: (n: number) => void,
	): Promise<{ text: string; details: Record<string, unknown>; refused: boolean }> {
		const refuse = (msg: string, details: Record<string, unknown>) => ({
			text: "openspec: " + msg,
			details: Object.assign({ refused: true }, details),
			refused: true,
		});
		// openspec_read answers reads. The write verbs live in the same action table because the argv must
		// come from what the CLI declares, and they are refused here (measured 2026-11-10: a query carrying
		// action "archive" built "archive <name> --json --yes" and ran it, so a read answered with an archive
		// and never asked for the reader's named word).
		if (!core.isReadOnlyAction(action)) {
			// The table is a plain JS object keyed by action name; the key here is any string the call carried.
			if (!(core.ACTIONS as Record<string, unknown>)[action]) {
				const built0 = core.buildArgv(action, args);
				return refuse(built0.error || "unknown action " + JSON.stringify(action), { actions: Object.keys(core.ACTIONS) });
			}
			return refuse(
				action + " writes to the project; a read of openspec never writes. Ask it as openspec with action " + JSON.stringify(action) + ", which asks for the name to be repeated first. 0 commands ran.",
				{ cliRuns: 0, action: action },
			);
		}
		const built = core.buildArgv(action, args);
		if (built.error) return refuse(built.error, { actions: Object.keys(core.ACTIONS) });
		// Finished work is readable through this tool (design decision 1 of
		// the-read-tool-answers-finished-work-and-takes-store-either-way): the command-line program answers active
		// changes only, so a change standing in openspec/changes/archive/ is answered from the files that moved
		// there, and a question whose answer is the CLI's own artifact state is refused naming what can be answered.
		const archived = archiveAnswer(deps, core, root, action, args);
		if (archived) return archived;
		// An instruction belongs to one change (measured 2026-11-09: the CLI answers "Missing required
		// option --change" whenever a second change is active). One active change is filled in; several are
		// listed and the caller picks; none is the CLI's own answer to give.
		if (action === "instructions" && !args.change) {
			const many = activeChanges(deps, root);
			if (many.length > 1) {
				return refuse(
					"the instructions for " + JSON.stringify(args.kind || "") + " belong to one change, and this root holds " + many.length + " active changes: " + many.join(", ") + ". Name it in args.change.",
					{ changes: many },
				);
			}
			if (many.length === 1) built.argv = built.argv.slice(0, 2).concat(["--change", many[0], "--json"]);
		}
		// The root the call named is the directory the CLI runs in. Measured 2026-11-10: the CLI was spawned
		// with no cwd, so a call that named another repository got that repository's rows (read through deps)
		// and this process's own CLI answer in the same response - two roots in one reply, which is exactly
		// what a caller cannot see and cannot correct.
		const ran = await deps.runCli(built.argv, deps.callTimeoutMs, signal, root);
		if (countRun) countRun(1);
		const answer = core.interpretRun(ran);
		// One requirement, asked by the number the title list prints. The CLI answers that question with its own
		// envelope holding the one requirement and its scenarios; a number above the count is a failure the CLI
		// names ("Requirement 999 not found", measured 2026-11-14), and this answers it with the count the
		// caller should have stayed inside, not with the code.
		if ((action === "show" || action === "spec") && args.requirement !== undefined) {
			const asked = String(args.item !== undefined ? args.item : args.change || "");
			// The raw stdout, not the interpreted one: a run that exits 1 keeps its envelope in stdout, and that
			// envelope is the sentence worth quoting (interpretRun would hand back only its first words).
			const raw = String(ran.stdout || "");
			const picked = core.requirementAnswered(raw);
			if (picked.ok) {
				return {
					text: "requirement " + String(args.requirement) + " of " + asked + ", in the CLI's own answer to openspec " + built.argv.join(" ") + " (" + raw.length + " characters, its scenarios included):" + "\n" + clip(raw, deps.maxAnswerChars),
					details: { root: root, argv: built.argv, cliRuns: 1, requirement: Number(args.requirement), chars: raw.length },
					refused: false,
				};
			}
			const narrow = core.buildArgv(action, Object.assign({}, args, { requirement: undefined, requirements: true }));
			let said = "the CLI answered the number asked (" + String(args.requirement) + ") with: " + picked.error;
			let runs = 1;
			if (!narrow.error) {
				runs = 2;
				const narrowRan = await deps.runCli(narrow.argv, deps.callTimeoutMs, signal, root);
				if (countRun) countRun(1);
				const narrowAns = core.interpretRun(narrowRan);
				const facts = narrowAns.ok ? core.specTitles(narrowAns.stdout) : { ok: false as const, count: 0, titles: [] as string[], error: narrowAns.message };
				if (facts.ok) said = "requirement " + String(args.requirement) + " is above the count: " + asked + " holds " + facts.count + " requirements, so the numbers that read one run 1 to " + facts.count + ". The CLI's own words were: " + picked.error;
				else said += ", and the question that would have counted them answered: " + facts.error;
			}
			return {
				text: said + ". Nothing else ran. Ask a number inside that count, or ask this item with no number at all and the answer is the numbered list of its requirements.",
				details: { root: root, argv: built.argv, cliRuns: runs, requirement: Number(args.requirement) },
				refused: false,
			};
		}
		if (!answer.ok) {
			// Row 2.1 of a-refused-read-question-names-the-call-and-where-it-stopped: a whole-tree check keeps its
			// per-item verdicts in the answer the CLI printed even when it exits non-zero. Measured 2026-11-26 in the
			// bridge root: the answer was the CLI's first sentence with no item named, over a tree holding ten queued
			// changes, and it read as a verdict about the project.
			const tree = action === "validate" && args.item === undefined ? core.wholeTreeVerdicts(String(ran.stdout || "")) : { ok: false as const };
			if (tree.ok) {
				const failed = tree.failed.map((f: { id: string; kind: string; message: string }) => "  " + f.id + " (" + f.kind + "): " + f.message).join("\n");
				return {
					text: clip(
						"the whole-tree check refused these items:\n" + failed +
						"\ncounts: " + tree.failed.length + " failed of " + tree.items + " items (" + tree.passed + " passed) - the verdict is about these items, not about the project."
						+ "\nAsk one item on its own with args: { item: \"<change>\" } for its own verdict and issues."
						+ "\n(the command that ran: openspec " + built.argv.join(" ") + ")",
						deps.maxAnswerChars,
					),
					details: { root: root, argv: built.argv, cliRuns: 1, failed: tree.failed.length, passed: tree.passed, items: tree.items, command: "openspec " + built.argv.join(" ") },
					refused: false,
				};
			}
			return refuse(answer.message || "the CLI answered with no message at all", { exit: (answer as any).exit ?? null, argv: built.argv, cliRuns: 1 });
		}
		// Two shapes of one question, both about size. Measured 2026-11-14 on this repository's biggest spec,
		// telegram-bridge: its whole JSON answer is 153,615 characters against the bound this tool keeps of
		// 24,000, and the clipped answer carried 88 of its 122 requirement names, stopped mid-string, with the
		// requirement the session had just archived in the part it stopped short of - which is why that session
		// went and read the file by hand. The bound is what keeps one reply from eating the session, so it
		// stays; what changes is that the tool asks the CLI's own narrower question when the whole one will not
		// fit, and says in the answer what it narrowed and how to read the rest.
		if (action === "show" || action === "spec") {
			const whole = String(answer.stdout);
			const asked = String(args.item !== undefined ? args.item : args.change || "");
			// The whole answer will not fit: ask the same item in the CLI's narrowed shape and answer with the
			// titles, numbered by the number that reads one.
			if (whole.length > deps.maxAnswerChars) {
				const narrow = core.buildArgv(action, Object.assign({}, args, { requirements: true }));
				if (!narrow.error) {
					const narrowRan = await deps.runCli(narrow.argv, deps.callTimeoutMs, signal, root);
					if (countRun) countRun(1);
					const narrowAns = core.interpretRun(narrowRan);
					const facts = narrowAns.ok ? core.specTitles(narrowAns.stdout) : { ok: false as const, count: 0, titles: [] as string[], error: narrowAns.message };
					if (facts.ok) {
						const askLine = "args: { item: " + JSON.stringify(asked) + ", requirement: <n> }";
						const listed = core.titleListAnswer(asked, facts, whole.length, deps.maxAnswerChars, askLine, specFileHint(root, asked));
						return {
							text: listed.overBound ? clip(listed.text, deps.maxAnswerChars) : listed.text,
							details: { root: root, argv: built.argv, narrowArgv: narrow.argv, cliRuns: 2, wholeChars: whole.length, requirements: listed.count, titlesShown: listed.shown, titlesLeftOut: listed.leftOut, overBound: listed.overBound },
							refused: false,
						};
					}
					// The item named no requirements to list, so it is a change rather than a spec. The clipped
					// whole answer stays, and the answer says that is what happened instead of hiding it.
					return {
						text: clip(whole, deps.maxAnswerChars) + "\n\nopenspec-workflow-access: this item names no requirements to list (" + facts.error + "), so the answer above is the whole answer clipped at " + deps.maxAnswerChars + " characters, from openspec " + built.argv.join(" ") + ".",
						details: { root: root, argv: built.argv, narrowArgv: narrow.argv, cliRuns: 2, wholeChars: whole.length },
						refused: false,
					};
				}
			}
		}
		// The counts are the wrapper's job (D4): the CLI reports artifact states, the project's completion
		// criterion is a row count, so they are added here, in the call that read them.
		if (action === "changes") {
			const list = activeChanges(deps, root);
			const lines: string[] = ["Active changes in " + root];
			let openTotal = 0;
			let fromNote = 0;
			let fromProposal = 0;
			let fromNothing = 0;
			for (const name of list) {
				const s = rowSummary(deps, tasksPath(deps, root, name));
				openTotal += s.open;
				lines.push("  " + name + ": " + (s.present ? s.open + " open of " + s.total + " tasks (" + s.done + " closed)" : "no tasks.md yet"));
				// What the change is about, in its own files (D7): the note its README.md keeps, else the
				// opening of its proposal. This is the reading a session paid for in shell on 2026-11-14.
				const dir = join(changesDir(deps, root), name);
				const a = core.changeAbout(readOrEmpty(deps, join(dir, "README.md")), readOrEmpty(deps, join(dir, "proposal.md")));
				if (!a.present) {
					fromNothing++;
					lines.push("      what it is about: this change keeps no words about itself - no note in its README.md, no opening paragraph under ## Why in its proposal.md");
					continue;
				}
				if (a.source === "README.md") fromNote++; else fromProposal++;
				const cut = a.truncated ? " (kept to " + core.CHANGE_ABOUT_MAX + " of " + a.wholeChars + " characters; " + a.leftOut + " left out)" : "";
				const stamp = a.source === "README.md" ? "" : " - words from proposal.md, the plan as it was written rather than a summary of the work";
				lines.push("      what it is about: " + a.text + cut + stamp);
			}
			if (list.length === 0) lines.push("  (no active changes)");
			lines.push("open rows across active changes: " + openTotal);
			lines.push("the counts are counted from each change's tasks.md and the words come from its own README.md note, the one `openspec new change --description` writes there, or else from the opening of its proposal.md, each kept to " + core.CHANGE_ABOUT_MAX + " characters: one CLI command for the list, the rest read from the files.");
			return { text: clip(lines.join("\n"), deps.maxAnswerChars), details: { root: root, changes: list.length, openRows: openTotal, aboutNote: fromNote, aboutProposal: fromProposal, aboutNone: fromNothing, argv: built.argv, cliRuns: 1 }, refused: false };
		}
		if (action === "rows") {
			const change = String(args.change || "");
			const file = tasksPath(deps, root, change);
			const s = rowSummary(deps, file);
			if (!s.present) return refuse("no tasks.md for change " + JSON.stringify(change) + " under " + changesDir(deps, root), { file: file });
			// A limit cuts the list and never the counts: the answer says 23 open whether it lists 5 or 23, and
			// what it left out is named with the call that lists the rest (row 6.1 of the change).
			const listed = rowListLines(core, s, args.limit, change);
			const cut = listed.cut;
			const lines: string[] = ["Change " + change + ": " + cut.open + " open of " + s.total + " tasks (" + s.done + " closed) - " + file, ...listed.lines];
			return { text: clip(lines.join("\n"), deps.maxAnswerChars), details: { root: root, change: change, open: cut.open, shown: cut.shown, omitted: cut.omitted, done: s.done, total: s.total, file: file, argv: built.argv, cliRuns: 1 }, refused: false };
		}
		if (action === "linked") {
			const change = String(args.change || "");
			const source = "openspec " + built.argv.join(" ");
			const file = tasksPath(deps, root, change);
			const s = rowSummary(deps, file);
			let status: any = null;
			try {
				status = JSON.parse(answer.stdout);
			} catch {
				status = null;
			}
			const lines: string[] = ["Linked answer for " + change + " - one call, six parts, each stamped with where it came from."];
			// Part 1: identity. The CLI's own words, not a re-derivation.
			lines.push("");
			lines.push("identity (from " + source + "):");
			if (status) {
				lines.push("  change: " + (status.changeName || change) + "; schema: " + (status.schemaName || "unknown") + "; planning home: " + ((status.planningHome && status.planningHome.kind) || "unknown"));
				lines.push("  root: " + ((status.planningHome && status.planningHome.root) || root));
			} else lines.push("  the CLI answer was not JSON; its own words: " + String(answer.stdout).slice(0, 200));
			// Part 2: artifact states, in the CLI's words.
			lines.push("");
			lines.push("artifacts (from " + source + "):");
			if (status && Array.isArray(status.artifacts)) {
				for (const a of status.artifacts) lines.push("  " + a.id + ": " + a.status);
				if (status.artifacts.length === 0) lines.push("  (none)");
			} else lines.push("  the CLI answer named no artifacts");
			// Part 3: the open rows, listed as the checklist holds them - the project's own work list.
			lines.push("");
			const rel = relative(root, file);
			if (!s.present) lines.push("open rows (from " + rel + "): no tasks.md for this change");
			else {
				const open = s.rows.filter((r: any) => !r.done);
				const cut = core.cutRowList(open, Number(args.limit || 0));
				lines.push("open rows (from " + rel + "): " + cut.open + " of " + s.total);
				for (const r of cut.listed) {
					const label = r.title.startsWith(r.id + " ") ? r.title : r.id + " " + r.title;
					lines.push("  [ ] " + label);
				}
				if (cut.open === 0) lines.push("  (every row is closed)");
				const left = core.rowListOmission({ change: change, open: cut.open, shown: cut.shown });
				if (left !== "") lines.push("  " + left);
			}
			// Part 4: the capabilities the delta touches - the one read the tool did not have before this
			// change, so the answer can say "no specs/" instead of being silent about it.
			lines.push("");
			const specsDir = join(root, "openspec", "changes", change, "specs");
			const caps: string[] = [];
			for (const name of deps.listDir(specsDir).sort()) {
				if (name.startsWith(".") || !deps.existsDir(join(specsDir, name))) continue;
				const files = deps.listDir(join(specsDir, name)).filter((n) => n.endsWith(".md"));
				caps.push("  " + name + " - " + files.map((n) => "specs/" + name + "/" + n).join(", "));
			}
			lines.push("delta capabilities (under openspec/changes/" + change + "/specs/):");
			if (caps.length) lines.push(...caps);
			else lines.push("  no specs/ directory for this change: its delta touches no capability");
			// Part 5: validation, in the same call. A refusal here is an answer, not a missing part.
			lines.push("");
			const vBuilt = core.buildArgv("validate", { item: change });
			let validationState = "not asked";
			const validationSource = "openspec " + (vBuilt.error ? "(not asked)" : vBuilt.argv.join(" "));
			let cliRuns = 2;
			if (!vBuilt.error) {
				const vRan = await deps.runCli(vBuilt.argv, deps.callTimeoutMs, signal, root);
				const vAns = core.interpretRun(vRan);
				if (vAns.ok) {
					let vJson: any = null;
					try {
						vJson = JSON.parse(vAns.stdout);
					} catch {
						vJson = null;
					}
						const t = vJson && vJson.summary && vJson.summary.totals ? vJson.summary.totals : null;
					validationState = t ? (t.failed ? "FAILED: " + t.failed + " of " + t.items + " items" : "passed (" + t.passed + " of " + t.items + " items)") : "answered without a summary";
				} else {
					// A refusal is an answer here, in the CLI's own words: the row's completion criterion reads
					// this part, and silence about a failing validation is the wrong-number shape this change stops.
					validationState = "refused - " + vAns.message;
				}
			} else validationState = "not asked: " + vBuilt.error;
			lines.push("validation (from " + validationSource + "): " + validationState);
			// Part 6: the counts - the row numbers the report quotes.
			lines.push("");
			lines.push("counts (from " + rel + "): " + (s.present ? s.open + " open, " + s.done + " closed, " + s.total + " total" : "no tasks.md, so no counts"));
			return {
				text: clip(lines.join("\n"), deps.maxAnswerChars),
				details: { root: root, change: change, open: s.open, done: s.done, total: s.total, capabilities: caps.length, cliRuns: cliRuns, argv: built.argv },
				refused: false,
			};
		}
		// The validation answer carries the command it ran, because the strict check is now a word the caller
		// chooses and an answer that does not say which check answered leaves the caller guessing. The CLI's own
		// JSON is kept whole; the stamp goes under it, in the voice the linked answer stamps its parts with.
		if (action === "validate") {
			const command = "openspec " + built.argv.join(" ");
			const which = args.strict === undefined
				? (args.item ? "strict by default for one named item, as this action has run it since 2026-11-09; pass strict: false for the CLI's own default check" : "the CLI's default check for a whole-tree validation; pass strict to ask it strictly")
				: args.strict ? "strict asked" : "strict asked as false: the CLI's default check";
			return { text: clip(String(answer.stdout).trimEnd() + "\n(the command that ran: " + command + " - " + which + ")", deps.maxAnswerChars), details: { root: root, argv: built.argv, cliRuns: 1, command: command }, refused: false };
		}
		const storesHealth = action === "stores" ? missingStoreRootsLine(deps, String(answer.stdout || "")) : "";
		return { text: clip(String(answer.stdout) + storesHealth, deps.maxAnswerChars), details: { root: root, argv: built.argv, cliRuns: 1, storesWithoutRoot: storesHealth === "" ? "none" : "named" }, refused: false };
	}

	const openspecQuery = {
		name: "openspec_read",
		label: "OpenSpec query",
		description:
			"Ask this OpenSpec project about itself without a shell - it never writes:" +
			" what changes are active, how many rows each has open and what each one is" +
			" about in its own words, which rows of one change are open, each one" +
			" listed as the file holds it, status, a spec, validate with strict, doctor, the" +
			" linked set. rows and status read args.change; validate reads args.item" +
			" (args.change names the same value); show and spec read args.item narrowed" +
			" by args.requirements or args.requirement. Several questions travel in one" +
			" call as a `calls` list: a call carrying that list without its own action" +
			" is answered from the list alone. The `project` argument names the" +
			" repository the command runs in, so a question about another repository is" +
			" answered there. A spec too big for the" +
			" bound comes back as the numbered list of its requirements, never as half" +
			" a spec; that number reads one whole. Ask { action: 'changes' } once, and" +
			" every active change" +
			" comes back with its open and closed row counts and with the words it keeps" +
			" about itself: the note in its README.md, else the opening of its" +
			" proposal.md. A shell loop over each change's proposal.md to learn what" +
			" each is about, and a read of a change's tasks.md with grep, cat or a" +
			" program counting lines, are the same question this call answers. In the" +
			" shell this is `openspec list`, `status`, `show`, `validate`, `doctor` and" +
			" those two readings, plus finished work: a change that lives in openspec/changes/archive/ is" +
			" answered by the row question read from that directory, and args.archived: true on changes lists" +
			" each archived change with its counts. A full-text search of the archive is not asked here, and a store" +
			" may sit inside args or at the top of the call - either names the root the answer" +
			" reads." +
			" " + core.toolNote("openspec_read"),
		promptSnippet: "Ask an OpenSpec project: active changes with row counts, a change's open rows as the file holds them, status, validate, linked set.",
		promptGuidelines: [
			"For what is open across changes, or a change's open rows as the file holds them, call openspec { action: \"changes\" } or { action: \"rows\" } instead of grepping tasks.md files.",
			"A rows answer is the completion criterion: quote its open count in a report from the answer, not from memory.",
			"When the read says there is no OpenSpec root here, believe it: it checked the directory and created nothing. Name the path of the project you meant.",
			"To open a change or archive one, use openspec { action: \"new\" } or { action: \"archive\" }, not the shell: it checks the name before anything runs.",
			"The pipeline is propose (openspec { action: \"new\" }, then write proposal, spec delta, design, tasks), apply (work the rows, close each with openspec { action: \"close\" } and its measured evidence), archive (openspec { action: \"archive\" }, the run's own step once every row is closed, with the change name repeated). Implementation belongs to the apply step, never to the propose step.",
			"Where an artifact's own guidance is wanted, ask for it: action=instructions with kind proposal|specs|design|tasks|apply and the change name. The CLI writes it, the tool passes it through; no skill restates it.",
			"A store is an argument of the call - args.store or store at the top of the call - never a flag copied through prose. Which stores exist is openspec { action: \"stores\" }.",
			"Finished work is readable: action=rows on a change under openspec/changes/archive/ counts the checklist that moved there, and action=changes with args.archived: true lists the archive; status, linked, validate and instructions about an archived change are refused naming that directory.",
			"A call that carries both an action and a list answers the action first, then the list; the same question in both places runs once. A list over the cap is refused whole with the count it reached.",
		],
		parameters: queryParameters(),
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal) {
			const action = String(params.action || "");
			// An argument belongs under args. Measured 2026-11-09: a validate asked with `item` at the top level was
			// dropped without a word, the call ran `validate --all`, and the whole tree came back as the answer to a
			// question about one change. This is the one mistake in the file that costs a wrong answer instead of a
			// refusal, so it is refused and nothing runs.
			// The store names the root a call works in - the same decision `project` makes, which this shape already
			// takes at the top of a call - so it is accepted at either level (row 1.2 of
			// the-read-tool-answers-finished-work-and-takes-store-either-way). An argument that belongs to one action,
			// like `item`, is a different thing and stays refused: measured 2026-11-09, a top-level item on validate
			// ran `validate --all` and returned the whole tree as the answer about one change.
			// Row 1.1 of the-workbench-tools-take-the-shape-they-name: `root` is the name this tool prints in its own
			// answer for the store it read, so a call that names the store under it is unambiguous and is taken.
			// Row 1.2 of the-tool-surface-answers-its-own-failures: the action's own arguments are read from
			// whichever level the call put them at. Only a name standing at both levels with different values is
			// refused, and the refusal below says which name and both shapes that would settle it.
			const callFields = argsOfCall(params);
			params = callFields.call;
			const stray = callFields.conflict !== "" ? callFields.conflict.split(", ") : [];
			if (stray.length > 0) {
				// Row 1.1 of a-refused-read-question-names-the-call-and-where-it-stopped: the corrected shape has to name
				// an action. Measured 2026-11-26, a call carrying a calls list and a top-level store was answered
				// "{ action: "", args: { store: ... } }" - the shape it hands back named nothing the caller had written.
				const askedList = Array.isArray(params.calls)
					? (params.calls as Record<string, unknown>[]).map((c) => String((c && c.action) || ""))
						.filter((a) => a !== "")
					: [];
				const shape = action !== ""
					? "as { action: " + JSON.stringify(action) + ", args: { " + stray[0] + ": ... } }"
					: askedList.length > 0
						? "as { action: " + JSON.stringify(askedList[0]) + ", args: { " + stray[0] + ": ... } } inside each element it belongs to"
						: "as { action: \"<one of " + Object.keys(core.ACTIONS).join(", ") + ">\", args: { " + stray[0] + ": ... } }";
				const named = askedList.length > 0
					? " The list this call carries asks: " + askedList.join(", ") + "."
					: "";
				return textResult("openspec: " + stray.map((k) => JSON.stringify(k)).join(", ") + " stands at both levels of this call saying different things - pass it once, " + shape + "." + named + " No command ran.", { refused: true, stray: stray, cliRuns: 0, actions: askedList });
			}
			// Neither a question of its own nor a list: the refusal names both shapes the call could have taken,
			// instead of reporting an unknown action the caller never wrote.
			if (action === "" && params.calls === undefined) {
				return textResult("openspec_read: the call asks nothing - give it action (one of " + Object.keys(core.ACTIONS).join(", ") + ") or calls (a list of { action, args } questions, answered in one call). No command ran.", { refused: true, cliRuns: 0, argv: null });
			}
			// A call names its root, or works in the directory it stands in. When that directory sits above several
			// OpenSpec roots, a batch is still answerable - every entry of one names its own root - so the refusal is
			// held back and each entry is asked on its own (row 3.2 of an-extension-writes-its-own-openspec-change).
			// A root-naming argument may sit at either level, so the two levels have to agree: store and project are
			// two names of one decision, and a call that names two different roots is refused, not pointed at one.
			const disagreeTwice = (name: string) => {
				const top = String(((params as Record<string, unknown>)[name] || "") as string).trim();
				const inner = String((((params.args as Record<string, unknown>) || {})[name] || "") as string).trim();
				return top !== "" && inner !== "" && top !== inner
					? name + "=" + JSON.stringify(top) + " at the top of the call, args." + name + "=" + JSON.stringify(inner)
					: "";
			};
			const twice = ["store", "project"].map(disagreeTwice).filter((s) => s !== "");
			if (twice.length > 0) {
				return textResult("openspec_read: the root argument" + (twice.length > 1 ? "s" : "") + " arrived twice and the two names disagree - " + twice.join("; ") + ". Name one of them. No command ran.", { refused: true, cliRuns: 0 });
			}
			const named = await rootNamed(deps, params);
			const aboveRoots = named.reason !== "" && params.calls !== undefined;
			if (named.reason !== "" && !aboveRoots) return textResult("openspec: " + named.reason, { refused: true, created: false, store: named.store });
			const root = named.root;
			if (params.calls !== undefined) {
				if (!Array.isArray(params.calls)) {
					return textResult("openspec_read: calls must be a list of { action, args }; it arrived as " + (params.calls === null ? "null" : typeof params.calls) + ". 0 commands ran.", { refused: true, cliRuns: 0 });
				}
				const list = params.calls as unknown[];
				// An agent that asks several questions at once may name one of them as the call's own action, or
				// leave the list to stand alone; both shapes are answered. Measured 2026-11-13: a call with both
				// alone and said nothing about the question it had dropped, and the agent paid two further calls for
				// it - the second for an argument name that action does not read. So the call's own action is the
				// first question of the batch it carries, unless the list already carries that same question, which
				// is what an agent does when it copies the first element into the field the schema demands.
				const topArgs = (params.args || {}) as Record<string, unknown>;
				const sameQuestion = (v: unknown) =>
					!!v && typeof v === "object" && !Array.isArray(v) && String((v as Record<string, unknown>).action || "") === action && JSON.stringify((v as Record<string, unknown>).args || {}) === JSON.stringify(topArgs);
				const asked: unknown[] = [];
				let joinedNote = "";
				if (action !== "") {
					if (list.some(sameQuestion)) joinedNote = "note: the call's own action " + JSON.stringify(action) + " is already in the list, so it was asked once.";
					else asked.push({ action: action, args: topArgs });
				}
				for (const el of list) asked.push(el);
				if (asked.length === 0) return textResult("openspec_read: calls arrived as an empty list, so there is nothing to answer. 0 commands ran.", { refused: true, cliRuns: 0 });
				if (asked.length > core.MAX_BATCH_CALLS) {
					return textResult("openspec_read: a batch of " + asked.length + " questions is over the cap this call answers at once (" + core.MAX_BATCH_CALLS + "); split it into two calls. 0 commands ran.", { refused: true, asked: asked.length, cap: core.MAX_BATCH_CALLS, cliRuns: 0 });
				}
				let cliRuns = 0;
				let refusedCount = 0;
				const answers: { label: string; text: string }[] = [];
				for (let i = 0; i < asked.length; i++) {
					const el = asked[i];
					if (!el || typeof el !== "object" || Array.isArray(el)) {
						refusedCount++;
						answers.push({ label: "element " + (i + 1), text: "openspec_read: element " + (i + 1) + " of the batch is not an { action, args } object, so nothing ran for it." });
						continue;
					}
					const element = el as Record<string, unknown>;
					const elStray = Object.keys(element).filter((k) => k !== "action" && k !== "args");
					if (elStray.length > 0) {
						// Row 1.1 of a-refused-read-question-names-the-call-and-where-it-stopped: the element's own action
						// belongs in the refusal, so the caller can write the element again without guessing which part of
						// its own call was meant.
						const elName = String(element.action || "");
						refusedCount++;
						answers.push({
							label: "element " + (i + 1),
							text: "openspec: " + elStray.map((k) => JSON.stringify(k)).join(", ") + " arrived at the top level of batch element " + (i + 1) + ""
								+ (elName !== "" ? " (the action it carries: " + JSON.stringify(elName) + "), " : ", ")
								+ "an action's own arguments belong under args"
								+ (elName !== "" ? ", as { action: " + JSON.stringify(elName) + ", args: { " + elStray[0] + ": ... } }" : "")
								+ ". No command ran for it.",
						});
						continue;
					}
					const elAction = String(element.action || "");
					const elArgs = (element.args || {}) as Record<string, unknown>;
					// Each entry carries its own root when it names one (row 3.2 of
					// an-extension-writes-its-own-openspec-change, carried over to a named path by row 1.2 of
					// the-read-tool-reads-the-root-every-argument-level-names): a batch whose entries name their own
					// store or their own repository is answered entry by entry, each from the root it names.
					let elRoot = root;
					let elLabel = core.batchLabel(elAction || "(no action)", elArgs);
					if (String(elArgs.store || "").trim() !== "" || String(elArgs.project || "").trim() !== "" || elRoot === "") {
						const elWhere = await rootNamed(deps, { args: elArgs });
						if (elWhere.reason !== "") {
							refusedCount++;
							answers.push({ label: elLabel, text: "openspec: " + elWhere.reason + " No command ran for this element." });
							continue;
						}
						elRoot = elWhere.root;
						elLabel = core.batchLabel(elAction || "(no action)", elArgs) + " [" + elWhere.root + "]";
					}
					const one = await answerOne(elAction, elArgs, elRoot, signal, (n: number) => {
						cliRuns += n;
					});
					if (one.refused) refusedCount++;
					answers.push({ label: core.batchLabel(elAction || "(no action)", elArgs), text: one.text });
				}
				const said = core.composeBatch(answers) + (joinedNote ? "\n\n" + joinedNote : "");
				if (asked.length > list.length) {
					return textResult(clip(said + "\n\nnote: the call's own action " + JSON.stringify(action) + " ran as question 1 of the batch, before its " + list.length + " question" + (list.length === 1 ? "" : "s") + ".", deps.maxAnswerChars), {
						root: root,
						questions: asked.length,
						answered: asked.length - refusedCount,
						refused: refusedCount,
						topLevelAsked: true,
						cliRuns: cliRuns,
					});
				}
				return textResult(clip(said, deps.maxAnswerChars), {
					root: root,
					questions: asked.length,
					answered: asked.length - refusedCount,
					refused: refusedCount,
					cliRuns: cliRuns,
				});
			}
			const one = await answerOne(action, (params.args || {}) as Record<string, unknown>, root, signal);
			// Row 1.1 of the-workbench-tools-take-the-shape-they-name: a call that named its root - under `store`
			// or under the name this tool prints in its own answer, `root` - is answered with the root it went to, said out loud.
			return textResult(
				one.text + (named.store !== "" ? "\nroot: " + root + " - named by store " + JSON.stringify(named.store) + "." : ""),
				one.details,
			);
		},
	};

	// The door named for the validate question (validate-stands-as-its-own-tool): an agent thinking "validate
	// this" looks for a tool called validate, and the question leaked to the shell most of all - 4 of the 6 shell
	// runs of tool-answered questions were `openspec validate` (measured 2026-11-09, recorded above LEAK_COVERED).
	// One answer path, two doors: the execute delegates to the same answerOne the read tool runs, so the strict
	// stamp, the per-item verdicts and the bounds cannot drift between them.
	const openspecValidate = {
		name: "openspec_validate",
		label: "OpenSpec validate",
		description:
			"Check that an OpenSpec change or the whole tree still validates, without a shell - it never writes. " +
			"In the shell this is `openspec validate <change> --type change --strict` for one change and " +
			"`openspec validate --all` for the tree; reaching for the shell here is what this tool is for. " +
			"item names one change (change is accepted as the same value) and the answer is the CLI's own verdict " +
			"for it, validated strictly; leave item out and the whole tree is validated with the CLI's default " +
			"check, and a refusal names each item with the reason the CLI gave it. strict asks the strict check " +
			"for the whole tree, and strict: false takes --strict off a named change. store names the OpenSpec root " +
			"to read, as everywhere on this surface. What it does not answer is a change's rows, status or " +
			"artifacts - those are openspec_read, which keeps a validate action for batch questions and the linked set.",
		promptSnippet: "Validate one OpenSpec change or the whole tree: the CLI's own verdict, strict or default, with the command that ran.",
		promptGuidelines: [
			"For the validation of one change or of the whole tree, call openspec_validate instead of `openspec validate` in a shell.",
			"A whole-tree refusal names the items it refused; ask one item on its own with item for its own verdict and issues.",
		],
		parameters: {
			type: "object",
			additionalProperties: true,
			properties: {
				item: {
					type: "string",
					description:
						"The change to validate, alone and strictly. change names the same value and is accepted. Leave it out and the whole tree is validated with the CLI's default check.",
				},
				strict: {
					type: "boolean",
					description:
						"The CLI's strict check by name: set it for the whole tree, or false to take --strict off a named change, which validates strictly by default. The answer names the command that ran and which check it carried.",
				},
				store: {
					type: "string",
					description: "Which OpenSpec root this call reads, named by its registered store id or by the name of a sub-project that holds an openspec/ directory of its own. Leave it out for the working directory's own.",
				},
				project: {
					type: "string",
					description: "Which repository the command runs in, by path: a question about another repository is answered there.",
				},
			},
			required: [],
		},
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal) {
			const named = await rootNamed(deps, params);
			if (named.reason !== "") return textResult("openspec: " + named.reason, { refused: true, created: false, store: named.store });
			const args: Record<string, unknown> = {};
			const item = params.item !== undefined ? params.item : params.change;
			if (item !== undefined) args.item = item;
			if (params.strict !== undefined) args.strict = params.strict;
			const one = await answerOne("validate", args, named.root, signal);
			// The shared answer path prefixes its refusals with the read tool's name; through this door the
			// refusal names this door, so a caller reading it is not sent back to a call it just made.
			const said = one.refused ? one.text.replace(/^openspec_read: /, "openspec: ") : one.text;
			return textResult(
				said + (named.store !== "" ? "\nroot: " + named.root + " - named by store " + JSON.stringify(named.store) + "." : ""),
				one.details,
			);
		},
	};

// The calls that pay what a step owes, named by the tools that perform the step (rules-are-kept-by-reminders-at-
// the-step, row 2.1). The kernel names the debt; the tool that carries it names the payment, because this file is
// the half that owns the planning tools.
// The reminder line, with its price named (row 2.2). The line names the action the step performed, what the step
// owes, and the call that pays it. It names no rule by its number: the number is an index into a moving text, and
// the run is told what the step owes at the step, not asked to look the rule up. Every action the step reaches is
// composed in, and no length bound cuts the line (row 5.1 of the-machine-stops-measuring-its-runs).
function stepReminderLineOf(owed: { action: string; owes: string }[]): string {
	const parts: string[] = [];
	for (const entry of owed) {
		const pays = STEP_PAYS[entry.action] || "the step's own tool";
		parts.push(entry.action + ": " + entry.owes + " - paid by " + pays);
	}
	return STEP_REMINDER_MARK + " " + parts.join("; ") + ".";
}

const STEP_PAYS: Record<string, string> = {
	"write-planning-record": "openspec { action: \"close\" } with measured evidence, or openspec { action: \"row\" } for a new row",
	"research-step": "web_search or web_fetch naming the engine and the day, journal, agent_files, vcc_recall - recorded with openspec { action: \"note\" }",
	"edit-file": "read, read_symbol, read_enclosing",
};

	const openspecRowClose = {
		name: "openspec_close",
		label: "OpenSpec row close",
		description:
			"Tick one task row in a change's tasks.md and write the evidence under it, in the shape this repository already uses. Evidence is required: a tick without measured evidence is refused, and the refusal quotes the row's Verify line. A close never refuses for a reading the change lacks: it ticks the row and names the gap in its own answer, with the files it read for a reading and the calls that would pay it. It writes two files and says so: the checklist, and one line of the change's work record - the goal, which the closing of a row carries back to active unless open rows of that change are still declared blocked. In the shell this is an editor over one line of a tasks.md, a note written by hand in the shape of the notes around it, and a grep to count what the tick changed. It answers one row per call, and its own arguments are those four: the change, the row by number or by a part of its title, the evidence that satisfies that row's Verify line, and the project when the work is not in the working directory. What it does not answer is the state of a change - that is openspec_read, whose `rows` and `linked` answers count the rows and quote the Verify lines - and no other OpenSpec file is written.",
		promptSnippet: "Close one OpenSpec task row: tick it, write the measured evidence as its note, return the diff and the new counts.",
		promptGuidelines: [
			"Put in the evidence what was measured - the test named and its result, the commit, the number measured - in the words you would quote in the report.",
			"quote those counts from the answer.",
			"If the closer refuses for want of evidence, the row stays open: say so in the report instead of ticking it.",
			"If the answer carries the line naming a reading the change lacks, pay it in the same change - web_search or web_fetch naming the engine and the day, journal, agent_files - and record it with openspec_work action \"note\". The close is not stopped by the gap, and the gap is not left unspoken.",
		],
			parameters: closeParameters(),
		async execute(_id: string, params: Record<string, unknown>, _signal?: AbortSignal, _onUpdate?: unknown, ctx?: any) {
			// The root the call names - a store, a sub-project, a path - the way the reading tools read it.
			const where = await rootNamed(deps, params);
			if (where.reason !== "") return textResult("openspec: " + where.reason, { refused: true, created: false });
			const change = String(params.change || "");
			const file = tasksPath(deps, where.root, change);
			const rel = relative(where.root, file);
			if (!core.isWritablePath(rel)) return textResult("openspec_close: refusing to write " + rel + "; the only file this tool writes is a change's tasks.md", { refused: true });
			let text: string;
			try {
				text = deps.readFile(file);
			} catch {
				return textResult("openspec_close: no tasks.md for change " + JSON.stringify(change) + " at " + file, { refused: true, file: file });
			}
			// Row 1.1-1.2 of the-goal-starts-only-after-confirmation-of-the-change: the reader's word of 2026-12-09
			// («the goal starts only after the change is confirmed») holds the close of a row behind his confirmation.
			// A change whose record holds no approval of its explore stage is not closed: the refusal names explore and
			// the call that carries his word, and nothing is written.
			const staged = core.parseWork(readRecord(deps, recordPath(deps, where.root, change)));
			if (!core.stageApproved(staged.stages, core.CHANGE_STAGES[0])) {
				return textResult(
					"openspec_close: " + change + " holds no approval of its " + core.CHANGE_STAGES[0] + " stage, so its rows are not closed: " + core.approvalLine(staged.stages) + ". The work plan reaches the reader and his confirmation is required before the work continues - openspec_work { action: \"approve\", change: " + JSON.stringify(change) + ", stage: \"explore\", whose: \"the reader\", reason: \"<his words>\" }. Nothing was written.",
				{ refused: true, created: false, waitsOn: core.CHANGE_STAGES[0], change: change },
				);
			}
			const res = core.renderClose(text, params.row as string, params.evidence as string, { now: new Date(deps.now()).toISOString().slice(0, 10) });
			// Row 1.2 of the-verify-line-leaves-the-checklist: a close refusal carries the row it refused and the
			// file it did not touch - no criterion travels with it.
			if (res.error) return textResult("openspec: " + res.error, { refused: true, row: String(params.row || ""), file: file });
			// What the refusal used to gate, now carried as a line instead (rules-are-kept-by-reminders-at-the-step,
			// row 1.1; the reader's word of 2026-11-30: rules are established, tools are not restricted). The explore
			// stage owes one reading taken from outside the checkout; a close that finds the change holds none ticks the
			// row anyway and says so in its own answer, naming the files it read and the calls that would pay.
			const changeDir = dirname(file);
			const gateFiles: { file: string; text: string }[] = [];
			for (const name of ["proposal.md", "design.md", "tasks.md", "work.json"]) {
				try {
					gateFiles.push({ file: name, text: deps.readFile(join(changeDir, name)) });
				} catch {
					gateFiles.push({ file: name, text: "" });
				}
			}
			try {
				for (const cap of readdirSync(join(changeDir, "specs"))) {
					const deltaPath = join(changeDir, "specs", cap, "spec.md");
					try {
						gateFiles.push({ file: join("specs", cap, "spec.md"), text: deps.readFile(deltaPath) });
					} catch {
						gateFiles.push({ file: join("specs", cap, "spec.md"), text: "" });
					}
				}
			} catch {
				// A change that carries no spec delta folder has no delta to read.
			}
			const gate = core.researchReadingOf(gateFiles);
			// The rules of this run's own rules text that govern the step this call is (rules-are-kept-by-reminders-at-
			// the-step, row 2.1): the line names the rule number, the action, what the step owes, and the call that pays
			// it. It quotes no rule wording and stops nothing - the row is ticked before the run reads it.
			const stepOwed = stepReminderOf(rulesReading(deps).text, gate.found.length ? ["write-planning-record"] : ["write-planning-record", "research-step"]);
			const readingLine = [
				stepOwed.length ? stepReminderLineOf(stepOwed) : "",
				gate.found.length ? "" : "change " + JSON.stringify(change) + " names no reading beyond its own checkout. The calls that pay one are web_search or web_fetch (naming the engine and the day it was read), journal, agent_files, vcc_recall; record it with openspec_work { action: \"note\", change: " + JSON.stringify(change) + ", row: " + JSON.stringify(String(params.row)) + ", notes: [\"<what was read, where it came from, and the day>\"] }. Read for it in: " + gateFiles.map((entry) => entry.file + (entry.text === "" ? " (absent)" : "")).join(", ") + "; looked for: " + gate.looked.join("; ") + ".",
			].filter((line) => line !== "").map((line) => "  " + line).join("\n");
			// SAFETY: renderClose answers with the refusal shape or with this whole shape, never a mix, and the
			// refusal shape was returned a line ago - so every field named below is present on this path. The
			// pure module keeps that either/or (openspec-core.js renderClose), which is what TypeScript cannot see.
			const closed = res as unknown as { rowId: string; before: string; after: string; note: string; diff: string; text: string; counts: { open: number; done: number; total: number } };
			deps.writeFile(file, closed.text);
			// The goal of the change moves with the row that closed (the-goal-keeps-up-with-the-work, row 2.4).
			// One line of the work record is written here and nowhere else in this call; the checklist above is
			// already on disk, and the refusal of a row without evidence returned a line ago.
			const recordFile = recordPath(deps, where.root, change);
			// SAFETY: the pure module answers with a refusal shape or with this whole shape, never a mix; the cast
			// states which of the two the lines below read. TypeScript cannot see the either/or it keeps.
			const moved = core.renderWork(readRecord(deps, recordFile), {
				kind: "close",
				change: change,
				row: closed.rowId,
				holder: sessionName(deps, ctx),
				// The hand that sets a goal state through this tool is the agent at work, and the record says so: the
				// reader's next message clears a state the agent set and leaves a pause he set himself alone, and that
				// judgment needs the record to name the hand rather than a later reader to guess it.
				setBy: "agent",
				at: new Date(deps.now()).toISOString().slice(0, 10),
			}, core.parseTasks(closed.text)) as unknown as {
				error?: string;
				text?: string;
				goal?: { state: string; reason: string; at: string; holder: string } | null;
				goalMoved?: boolean;
				goalHeld?: { id: string; reason: string; whose: string }[];
			};
			let goalLine = "";
			if (moved.error) {
				goalLine = "the work record was not moved: " + moved.error;
			} else if (moved.text) {
				deps.writeFile(recordFile, moved.text);
				if (moved.goalMoved) {
					goalLine = "goal: active - the closing of row " + closed.rowId + " carried the record back to active" + (moved.goal && moved.goal.holder ? " (held by session " + moved.goal.holder + ")" : ", held by an unnamed session until a call names one");
				} else if (moved.goalHeld && moved.goalHeld.length) {
					goalLine = "goal left where it was: " + moved.goalHeld.map((h) => "row " + h.id + " is blocked, in the hands of " + (h.whose || "someone")).join("; ");
				} else {
					goalLine = "goal: " + (moved.goal ? moved.goal.state : "none recorded") + ", unchanged by this row";
				}
			}
			const lines = [
				"Closed row " + closed.rowId + " of change " + change + " (" + file + ")",
				"  before: " + closed.before.trim(),
				"  after:  " + closed.after.trim(),
				"  note:   " + closed.note.trim(),
				"counts now: " + closed.counts.open + " open, " + closed.counts.done + " closed, " + closed.counts.total + " total",
				...(readingLine ? [readingLine] : []),
				...(goalLine ? [goalLine] : []),
				"diff:",
				closed.diff,
			];
			return textResult(clip(lines.join("\n"), deps.maxAnswerChars), {
				change: change,
				row: closed.rowId,
				open: closed.counts.open,
				done: closed.counts.done,
				total: closed.counts.total,
				file: file,
				record: recordFile,
				goal: moved.goal ? moved.goal.state : "",
				goalMoved: !!moved.goalMoved,
			});
		},
	};

	// The writing tool (artifacts-are-written-through-the-tool, row 1.1): the four artifacts of a change and one
	// row of its checklist, written through the same root resolution the read tool uses. It does not shell out:
	// the CLI's surface already has its own tool, and a second copy of it is what this project's spec forbids.
	// Every refusal returns before a single byte is written.
	const openspecWrite = {
		name: "openspec_write",
		label: "OpenSpec write",
		description:
			"Write an OpenSpec change's artifacts through the tool instead of by hand - its proposal.md, design.md and tasks.md, and a delta under specs/<capability>/spec.md - from content the call carries, written whole. The same tool adds a task row to that change's checklist together with the context it was created with: the files the row touches go in `files`, what the next session would otherwise rediscover go in `notes`, and a call that carries neither is refused. A refused call writes no byte, and the answer carries the checklist's counts as they stand after the write." + " " + core.toolNote("openspec_write"),
		promptSnippet: "Write one OpenSpec artifact whole, or create one task row with the context it was created with; a refusal writes nothing.",
		promptGuidelines: [
		"Write artifacts with openspec_write, not by hand: first ask openspec_read for the shape the kind keeps - openspec_read { action: \"instructions\", args: { kind: \"proposal | specs | design | tasks | apply\" }, change: ... } - then write it whole in one call.",
		"A comment of the reader's about how the agent should behave is a rule (a rule answers HOW, work answers WHAT) and goes into a live rules text in the same run, through agent_rules: the call names its place by target - machine, user or project - and carries the one sentence. A rule that binds every project the machine works in goes to the machine's or the reader's rules text, and a rule about how one project is worked goes to that project's AGENTS.md, named by the optional path when the working root holds several projects. Work that belongs to one repository is worked as its OpenSpec change.",
		],
		parameters: {
			type: "object",
			properties: {
				change: { type: "string", description: "The change the artifact or the row belongs to (one kebab-case word)." },
				action: {
					type: "string",
					description:
						"\"artifact\" writes one artifact whole into the change directory; \"row\" adds one task row to that change's checklist with the context it was created with; \"requirement\" replaces one requirement of a delta whole. A standing rule is not written here: that write belongs to agent_rules, and a call asking for it is refused. This tool takes no other action, and the questions it does not answer live in the tools its description names: openspec_read for the project's own questions and the guidance a kind keeps, openspec_work for the next row to work, openspec_close to close a row with its evidence, openspec_change to open or archive a change."
				},
				kind: { type: "string", description: "For action artifact: proposal | design | tasks | specs (specs is the delta under specs/<capability>/spec.md)." },
				capability: { type: "string", description: "For a specs delta: the capability it is about - a directory name under openspec/specs/. A delta of ADDED requirements may open a capability the project does not hold yet; a MODIFIED or REMOVED delta aimed at an absent one is refused." },
				heading: { type: "string", description: "For action requirement: the requirement the call replaces whole, named by the heading its delta carries (\"A planted requirement\"). The `content` is the whole block - the `### Requirement:` heading, its body and every `#### Scenario:` under it." },
				content: { type: "string", description: "For action artifact: the whole text of the artifact, its sections included, in one call." },
				title: { type: "string", description: "For action row: the row's own line of work in the shape that checklist already uses - a sentence naming what gets done, not a heading over one." },
				verify: { type: "string", description: "For action row: the criterion that says the row is done - the test named and run, or the command with the number it prints, or the document read. A row enters a checklist carrying one." },
				group: { type: "string", description: "For action row: which numbered group of the checklist takes the row, given by its number (\"2\"); leave it out and the row joins the last group the file holds." },
				files: { type: "array", items: { type: "string" }, description: "For action row: the paths this row touches." },
				notes: { type: "array", items: { type: "string" }, description: "For action row: what the row needs that its title does not say - the fact a later session would otherwise rediscover." },
				store: { type: "string", description: "Which OpenSpec root this call works in: a registered store id, or the name of a sub-project of the working directory that holds an openspec/ directory of its own. Leave it out for the working directory's own root." },
				root: { type: "string", description: "Accepted as the same thing as store: the OpenSpec root this call works in, named by its id. store wins when both are present (row 1.1 of the-workbench-tools-take-the-shape-they-name)." },
				project: { type: "string", description: "Which OpenSpec project; leave it out for the working directory's own." },
			},
			// Row 1.2 of the-workbench-tools-take-the-shape-they-name: the action is no longer required by the
			// argument shape, because a call whose arguments can mean one action only is taken; writeActionOf below
			// works out which one, and a call that could mean two is refused by the dispatch, naming both.
		},
		async execute(_id: string, params: Record<string, unknown>, _signal?: AbortSignal, _onUpdate?: unknown, _ctx?: any) {
			// Rows 1.1-1.3 of a-readers-message-becomes-work-or-a-rule: a message the reader sends during work lands in
			// a row, the rules text, or a new proposal. The rules-text route left this tool (row 2.1 of
			// the-rule-the-readers-word-is-written-by-its-own-tool): the dispatch below works out which action the
			// arguments mean, and a rule shape is refused here and named to agent_rules.
			const writeAction = writeActionOf(params);
			// Row 1.2 of the-rule-the-readers-word-is-written-by-its-own-tool: a standing rule is not OpenSpec work - the
			// reader's word of 2026-11-30 - so this tool refuses the shape and names the tool that answers it. The write
			// itself stands in rulesWriteAnswer, reached from agent_rules.
			if (writeAction === "rule") return textResult("openspec_write: a standing rule is not OpenSpec work - the reader's word of 2026-11-30 - and this tool no longer writes one. agent_rules answers the write: agent_rules { action: \"write\", target: <machine | user | project>, rule: <one sentence> }, with the optional path naming the project when the call targets the project place and the working root holds several. Nothing was written here.", { refused: "rule write belongs to agent_rules", wrote: false, useTool: "agent_rules" });
			// The root the call names - a store, a sub-project, a path - the way the reading tools read it.
			const where = await rootNamed(deps, params);
			if (where.reason !== "") return textResult("openspec: " + where.reason, { refused: true, created: false });
			const change = String(params.change || "");
			const named = core.changeNameProblem(change);
			if (named) return textResult("openspec: " + named, { refused: true, created: false });
			const changeDir = join(changesDir(deps, where.root), change);
			if (!deps.existsDir(changeDir)) {
				return textResult(
					"openspec_write: the project holds no change named " + JSON.stringify(change) + " at " + changeDir +
					": an artifact belongs to a change the project already holds.",
					{ refused: true, created: false });
			}
			const action = writeAction;
			// Row 1.1 of the-goal-follows-his-approval-and-the-archive: the artifacts and the checklist of a change
			// are written only after he has approved its explore - the reading he then judges. His word is taken by
			// openspec_work action=approve, and the refusal says that call out in full.
			// The shape check comes first: a directory the project keeps no change under is refused for what it holds,
			// not for an approval it never had a chance to carry.
			const heldChange = [".openspec.yaml", "proposal.md", "README.md", core.WORK_FILE].some((name) => {
				try { return deps.readFile(join(changeDir, name)).trim() !== ""; } catch { return false; }
			});
			if ((action === "artifact" || action === "row" || action === "requirement") && heldChange) {
				const staged = core.parseWork(readRecord(deps, recordPath(deps, where.root, change)));
				if (!core.stageApproved(staged.stages, "explore")) {
					return textResult(
						"openspec: " + change + " holds no approval of its explore stage, so its artifacts and its checklist are not written: " + core.approvalLine(staged.stages) + ". Nothing was written.",
						{ refused: true, created: false, waitsOn: "explore", change: change },
					);
				}
			}
			if (action === "artifact") return writeArtifactAnswer(deps, where.root, change, params, where.store);
			if (action === "row") return writeRowAnswer(deps, where.root, change, params, work);
			if (action === "requirement") return writeRequirementAnswer(deps, where.root, change, params, where.store);
			return textResult(
				"openspec_write: this tool writes no action " + JSON.stringify(action) + (String(params.action || "") === "" ? " - the call named none, and what it carries could mean " + writeActionCandidates(params).join(" or ") + "; name the action you meant. " : ". ") + "It takes \"artifact\" (kind: " + core.ARTIFACT_KINDS.join(" | ") + ", with `content`, and `capability` for a delta), \"row\" (`title`, `verify`, and either `files` or `notes`) and \"requirement\" (`capability`, `heading`, and `content` - the whole block). The rest of the surface: openspec_read asks the project's questions, openspec_work answers where the work stands, openspec_close closes a row with its evidence, openspec_change opens or archives a change.",
				{ refused: true, created: false });
		},
	};

	const openspecInstallState = {
		name: "openspec_installed",
		label: "OpenSpec tool state",
		exposure: "deferred",
		namespace: openspecSetupNamespace,
		description:
			"Say what OpenSpec this machine runs and what upstream has: installed version, when the binary was built, the newest release tag and its date, whether the install is behind, and the age of the cached upstream facts. Reads only - it never updates anything. In the shell this is `openspec --version` read next to the install cache and the release channel, by hand, twice a session. It answers one thing: the install and its upstream. The update itself belongs to openspec_update, which prints a plan and runs nothing without the reader's named version, and nothing here changes a byte on disk.",
		promptSnippet: "Report the installed OpenSpec version against the newest upstream release, with the cache age; reads only.",
		promptGuidelines: [
			"Ask openspec_installed before blaming the CLI for a surprise in its answers: a behind install explains a missing command.",
			"Quote the version pair from the answer, never from memory, and say whether the upstream facts were fresh or stale.",
		],
		parameters: { type: "object", properties: {}, required: [] },
		async execute() {
			const facts = await upstreamFacts(deps);
			const answer = core.stateAnswer({
				installed: deps.installedVersion(),
				binaryDate: deps.binaryDate(),
				upstream: facts.tag,
				upstreamDate: facts.date,
				cachedAt: facts.at,
				now: deps.now(),
				ttlMs: deps.ttlMs,
			});
			return textResult(answer.text + "\nthis answer read no project files and wrote nothing", { behind: answer.behind, fresh: facts.fresh, installed: deps.installedVersion() });
		},
	};

	const openspecChange = {
		name: "openspec_change",
		label: "OpenSpec change lifecycle",
		description:
			"Open a change directory or archive a finished one through the CLI, without a shell. Opening refuses a name that is not one kebab-case word, or one already taken, and opens only with the reader's word on the explore findings: `whose` names the hand (\"the reader\") and `reason` carries his words; a creation without them is refused and creates nothing, and an explore that owes no change makes no call. Archiving refuses until the caller repeats the change name exactly, and says how many rows are still open: an archive moves the directory and syncs the specs, so the name is repeated, and the caller that closed every row of a change is the one who archives it. Its own arguments: `action` is new or archive; `change` is the name in both cases; `confirm` is the change name repeated, and without it nothing runs; `schema` and `description` belong to new only (a workflow schema, and a one-line note kept with the change); `store` is a registered store id when the change lives in one; `project` names another repository. Ask openspec_read first when you are not sure the change is open or whether its rows are shut: its `linked` answer arrives with the open rows and their Verify lines, and the refusal that quotes them is cheaper than an archive that will be refused. In the shell this is `openspec new change <name>` and `openspec archive <name>`, with the name and the open-row count checked by eye first. What this tool never does is write inside a change: proposal.md, tasks.md, design.md and the spec deltas are files, and a row is closed by openspec_close.",
		promptSnippet: "Open a change, or archive one behind a repeated name; refuses on a bad name and quotes the open rows.",
		promptGuidelines: [
			"Archive a change whose rows are all closed yourself, passing confirm equal to the change name, and report the CLI's own answer about what it moved and synced; a refusal naming open rows is the completion criterion speaking.",
			"A refusal that names open rows is the completion criterion speaking: close the rows, do not pass confirm to get past it.",
		],
		parameters: changeParameters(),
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal) {
			// Row 1.2 of the-tool-surface-answers-its-own-failures: the fields this tool names beside the action are
			// read from either level, and the refusal that stays quotes the shape in a form the next call copies.
			const callFields = argsOfCall(params);
			if (callFields.conflict !== "") {
				return textResult('openspec_change: ' + callFields.conflict + ' stands at both levels of this call saying different things - pass it once, either beside the action or under args. Nothing was created.', { refused: true, ran: false });
			}
			params = callFields.call;
			const action = String(params.action || "");
			const name = String((params.change as string) || String(((params.args as Record<string, unknown>) || {}).change || ""));
			// Rows 1.1-1.2 of the-change-tool-takes-the-root-the-other-tools-take: the root comes from the same
			// resolver every other tool uses, so a registered store id or a sub-project name reaches this tool too.
			// Measured 2026-11-26 before this line existed: an archive asked with store "pi-translator" was refused for
			// want of a root, and units/workbench/change-tool-root.test.mjs showed an unregistered store id archiving
			// in the session's own directory instead of refusing.
			const where = await rootNamed(deps, params);
			if (where.reason !== "") return textResult("openspec: " + where.reason, { refused: true, ran: false });
			if (action === "new") {
				const problem = core.changeNameProblem(name);
				if (problem) {
					const shape = name === "" ? ' Pass the name as { action: "new", change: "<kebab-name>" }, or the same field under args: { action: "new", args: { change: "<kebab-name>" } }.' : "";
					return textResult("openspec: " + problem + ";" + shape + " Nothing was created.", { refused: true, created: false });
				}
				if (name === "archive") return textResult('openspec_change: "archive" names the directory finished changes move into, so it is not a change name.', { refused: true, created: false });
				// Rows 1.1-1.2 of the-change-opens-only-after-his-word-on-the-explore: the reader's word of 2026-12-05
				// («a change is created only after the user has approved the findings made in the explore step») moves
				// the gate from the artifacts to the change itself: the creation call carries his word - whose names the hand
				// and reason his words - and the record the opening writes is born holding the explore approval with the goal
				// armed under his hand. An explore that owes no change asks for no word and creates nothing.
				const hand = String(params.whose || "").trim();
				const words = String(params.reason || "").replace(/\s+/g, " ").trim();
				if (hand !== core.APPROVAL_HAND || words === "") {
					return textResult(
						"openspec_change: a change opens only with the reader's word on the explore findings - the call carries whose: \"the reader\" and reason: \"<his words>\" beside { action: \"new\", change: " + JSON.stringify(name) + " }. A creation without them is work started he never started. Nothing was created.",
						{ refused: true, created: false, waitsOn: "explore", change: name },
					);
				}
				const armed = goalStates(deps, where.root).filter((g) => g.state === "active" && g.change !== name);
				if (armed.length) {
					return textResult(
						"openspec: " + name + " cannot be armed by his approval of the explore stage while " + armed.map((o) => o.change + (o.holder ? " (held by session " + o.holder + ")" : "")).join(" and ") + " already holds this project's active goal. One project carries one active goal. Put that one to rest first - openspec_work { action: \"goal\", change: " + JSON.stringify(armed[0].change) + ", state: \"paused\", reason: \"<why>\" } - and nothing was created.",
						{ refused: true, created: false, activeGoal: armed[0].change, wouldArm: name },
					);
				}
				const target = join(changesDir(deps, where.root), name);
				// Rows 1.1-1.2 of opening-a-change-claims-its-name-before-the-cli-does: what used to sit here was a look
				// (deps.existsDir(target) refused) and a create by another process - a check and a create in two acts,
				// the window pi-lens names toctou, measured twice on 2026-11-26 at line 1920 and again at 1847 before
				// the store-root mend. The CLI already claims the name: in a scratch root at /tmp/claim-test, with
				// openspec/changes/pre-made standing, `openspec new change pre-made` answered «✖ Error: Change
				// 'pre-made' already exists at .../pre-made» on stderr and created nothing. So the claim is asked of the
				// CLI and its answer is read as this tool's refusal - and a tool that mkdir'd the name first would break
				// the very command that fills it.
				const asked: Record<string, string> = { name: name };
				if (params.schema) asked.schema = String(params.schema);
				if (params.description) asked.description = String(params.description);
				// The store rides the command only when it is a registered id; a sub-project name is this wrapper's
				// reading of the directory and the CLI would refuse it as unknown_store.
				if (where.store !== "" && !where.subProject) asked.store = where.store;
				const built = core.buildArgv("new", asked);
				if (built.error) return textResult("openspec: " + built.error, { refused: true, created: false });
				const answer = core.interpretRun(await deps.runCli(built.argv, deps.callTimeoutMs, signal, where.root));
				if (!answer.ok) {
					// The CLI's refusal of a name it could not claim is said in this tool's own words, the ones the
					// spec quotes: the name, the path it is taken at, and that nothing was created.
					if (/already exists/i.test(String(answer.message || ""))) {
						return textResult("openspec_change: change " + JSON.stringify(name) + " already exists at " + target + "; the CLI refused the claim and nothing was created.", { refused: true, created: false, path: target, argv: built.argv });
					}
					return textResult("openspec: " + answer.message, { refused: true, created: false, exit: (answer as any).exit ?? null, argv: built.argv });
				}
				// The record the opening writes is born holding his approval: the same renderWork the work tool's approve
				// walks, so the one word arrives in one act - approval recorded, goal armed under his hand (design decision
				// 4 of this change). A change opened before this gate still carries its word through openspec_work approve.
				const recordFile = recordPath(deps, where.root, name);
				const born = core.renderWork("", { kind: "approve", change: name, whose: hand, reason: words, stage: core.CHANGE_STAGES[0], holder: sessionName(deps), setBy: core.APPROVAL_HAND, at: new Date().toISOString().slice(0, 10) }, []) as unknown as { error?: string; text?: string };
				if (born.error) {
					return textResult(
						"openspec_change: the change is open but its record was not written: " + born.error + " Carry the word again with openspec_work { action: \"approve\", change: " + JSON.stringify(name) + ", stage: \"explore\", whose: \"the reader\", reason: \"<his words>\" }.",
						{ refused: true, created: true, root: where.root, change: name },
					);
				}
				deps.mkdir(dirname(recordFile));
				deps.writeFile(recordFile, String(born.text || ""));
				return textResult(
					clip(answer.stdout, deps.maxAnswerChars) + "\nthe work record for " + name + " was written at " + relative(where.root, recordFile) + " born holding the explore approval: " + core.approvalLine(core.parseWork(String(born.text || "")).stages) + ", and the goal was armed by it under his hand.",
					{ created: true, root: where.root, change: name, argv: built.argv, record: recordFile },
				);
			}
			if (action === "archive") {
				// Row 2.1-2.2 of the-goal-starts-only-after-confirmation-of-the-change: the reader's word of 2026-12-09
				// («the goal starts only after the change is confirmed») holds the archive behind his confirmation. A change
				// whose record holds no approval of its explore stage is not moved: the refusal names explore and the call
				// that carries his word, and nothing runs and nothing moved.
				const staged = core.parseWork(readRecord(deps, recordPath(deps, where.root, name)));
				if (!core.stageApproved(staged.stages, core.CHANGE_STAGES[0])) {
					return textResult(
						"openspec_change: " + name + " holds no approval of its " + core.CHANGE_STAGES[0] + " stage, so it is not archived: " + core.approvalLine(staged.stages) + ". The work plan reaches the reader and his confirmation is required before the work continues - openspec_work { action: \"approve\", change: " + JSON.stringify(name) + ", stage: \"explore\", whose: \"the reader\", reason: \"<his words>\" }. Nothing was moved.",
					{ refused: true, moved: false, ran: false, waitsOn: core.CHANGE_STAGES[0], change: name },
					);
				}
				const s = rowSummary(deps, tasksPath(deps, where.root, name));
				if (String(params.confirm || "") !== name || name === "") {
					return textResult(
						"openspec_change: archive needs confirm equal to the change name " + JSON.stringify(name) + " - the name repeated is what the caller that closed every row of the change pays to move it. Nothing ran. " +
							(s.present ? "Its open rows: " + s.open + " of " + s.total + " - the change's own completion criterion." : "No tasks.md was found for it at " + tasksPath(deps, where.root, name) + "."),
						{ refused: true, moved: false, open: s.open, total: s.total, ran: false },
					);
				}
				const archiveAsked: Record<string, string> = { change: name };
				if (where.store !== "" && !where.subProject) archiveAsked.store = where.store;
				// Row 1.2 of archive-refuses-while-a-named-capability-has-no-delta: the promise in proposal.md is
				// checked against the deltas this change holds, before any command is built. Measured 2026-11-19:
				// without this, a change naming a capability and holding no delta was archived in silence (the CLI
				// answered specsUpdated false and the wrapper said nothing), and the requirement never reached the
				// live spec.
				const promisedDir = join(changesDir(deps, where.root), name);
				let promisedProposal = "";
				try { promisedProposal = deps.readFile(join(promisedDir, "proposal.md")); } catch { promisedProposal = ""; }
				const promised = core.checkCapabilityDeltas(promisedProposal, specDeltaCapabilities(deps, promisedDir));
				if (promised.missing.length) {
					return textResult(
						"openspec_change: the proposal names capabilities whose delta this change does not hold - " +
						promised.missing.map((c: string) => c + " (expected " + join(promisedDir, "specs", c, "spec.md") + ")").join("; ") +
						". Nothing ran and nothing moved: an archive that syncs no delta drops the promise the proposal made. Write the delta with openspec_write action=artifact kind=specs, or take the capability out of the proposal.",
						{ refused: true, moved: false, ran: false, missing: promised.missing, named: promised.named },
					);
				}
				const built = core.buildArgv("archive", archiveAsked);
				if (built.error) return textResult("openspec: " + built.error, { refused: true, moved: false });
				const answer = core.interpretRun(await deps.runCli(built.argv, deps.callTimeoutMs, signal, where.root));
				if (!answer.ok) return textResult("openspec: " + answer.message, { refused: true, moved: false, exit: (answer as any).exit ?? null, argv: built.argv });
				// A delta no capability line promised (row 1.3): the archive still runs - a change that documents
				// more than it promised is not punished - but the answer says which spec change arrived unpromised.
				const unpromisedNote = promised.unpromised.length
					? "\n\nspec deltas this change holds that no capability line in its proposal names: " + promised.unpromised.join(", ") + " - the sync applies them; the proposal did not promise them."
					: "";
				// Row 2.3 of the-session-analysis-names-what-keeps-repeating: the Purpose the archive writes in place of
				// one, named by the answer that wrote it. Measured 2026-11-27 in this repository's own archive step: the
				// archive created a capability spec whose Purpose was "TBD - created by archiving change ... Update
				// Purpose after archive.", the suite's guard failed on it, and two calls went into reading that guard to
				// learn it asks for at least two sentences.
				const placeholderSpecs = promised.named.concat(promised.unpromised).map((cap: string) => ({ cap: cap, at: join(where.root, "openspec", "specs", cap, "spec.md"), line: core.purposePlaceholder(readOrEmpty(deps, join(where.root, "openspec", "specs", cap, "spec.md"))) })).filter((p: { line: string }) => p.line !== "");
				const purposeNote = placeholderSpecs.length
					? "\n\nthe archive left a placeholder Purpose in " + placeholderSpecs.map((p: { cap: string; at: string; line: string }) => relative(where.root, p.at) + ": " + JSON.stringify(p.line)).join("; ") + ". Write a Purpose of at least two sentences there - the guard over this repository's own specs fails its suite while the placeholder stands."
					: "";
				// Row 2 of the-analysis-run-and-the-readers-words-are-kernel-work: the archive is marked on this session's
				// memory, and the settle boundary turns the mark into one offer. What is marked is what the archive did - the
				// directory it moved the change into, read back with the same helper the read tools use - and nothing else:
				// no row is re-read here, no change is opened, no rules text is written, because starting the analysis is the
				// reader's word alone.
				const moved = archivedChangeDir(deps, where.root, name);
				// Row 2.1 of the-goal-follows-his-approval-and-the-archive: the archive clears the goal of the change it
				// moves. The moved record holds no goal of its own, the state it held closes that record's cleared trail,
				// and the journal names the change whose goal went with the move. A change that holds no work record is
				// moved as it stands, and no record is written for it.
				const movedRecord = moved.dir === "" ? "" : join(moved.dir, core.WORK_FILE);
				const heldRecord = movedRecord === "" ? "" : readOrEmpty(deps, movedRecord);
				const clearedGoal = heldRecord === "" ? null : clearMovedGoal(deps, movedRecord, name);
				const clearedNote = moved.dir === ""
					? "\n\nno archived directory was found under " + changesDir(deps, where.root) + " after the move, so no work record was cleared."
					: heldRecord === ""
						? "\n\nthe change held no " + core.WORK_FILE + ", so it held no goal to clear and no record was written for it."
						: clearedGoal === null
							? "\n\nthe record the archive moved held no goal to clear: " + relative(where.root, movedRecord) + " stands as it was."
							: "\n\nthe archive cleared the goal " + name + " held - " + clearedGoal.state + (clearedGoal.set_by ? ", set by " + clearedGoal.set_by : "") + (clearedGoal.set_at ? " at " + clearedGoal.set_at : "") + ": " + relative(where.root, movedRecord) + " now holds no goal of its own, and the state it held closes its cleared trail.";
				work.archives.push({
						change: name,
						root: where.root,
						dir: moved.dir,
				});
				deps.log("session-analysis: the archive of " + name + " in " + where.root + " is recorded for this run; nothing is offered to the session at this boundary, and an analysis starts only on the reader's word");
								return textResult(clip(answer.stdout + unpromisedNote + purposeNote + clearedNote, deps.maxAnswerChars), { moved: true, change: name, argv: built.argv, unpromised: promised.unpromised, placeholderPurposes: placeholderSpecs.map((p: { cap: string; at: string }) => p.cap), archivedDir: moved.dir, goalCleared: clearedGoal ? clearedGoal.state : "" });
			}
			return textResult("openspec_change: action is new or archive, not " + JSON.stringify(action), { refused: true, ran: false });
		},
	};

	const openspecInstallUpdate = {
		name: "openspec_update",
		label: "OpenSpec update plan",
		exposure: "deferred",
		namespace: openspecSetupNamespace,
		description:
			"Print the command that would bring the OpenSpec install up to the newest release tag, and what it replaces, and write nothing. It runs the install only when the exact target version is given as confirm - and that belongs to the reader's named word in this conversation, because a running agent may be mid-task on the old version. In the shell this is `openspec install <version>` - the command this tool prints instead, and runs only on the reader's named version. It answers one question, the update; the state of the install is openspec_installed, and the version numbers a report quotes come from that answer rather than from memory. A project's changes are nobody's business here: openspec_read reads them and openspec_change moves them.",
		promptSnippet: "Plan the OpenSpec update in words (runs nothing); apply it only on the reader's named version.",
		promptGuidelines: [
			"Never pass confirm on your own judgement: the update replaces the binary a running agent may be using. Ask the reader first.",
			"After an approved run, report the version before and after from the answer.",
		],
		parameters: updateParameters(),
		async execute(_id: string, params: Record<string, unknown>) {
			const before = deps.installedVersion();
			const facts = await upstreamFacts(deps);
			const target = facts.tag ? String(facts.tag).replace(/^[vV]/, "") : null;
			const bin = deps.binPath();
			if (!target) {
				return textResult("openspec_update: the newest upstream release is unknown right now (the release channel did not answer), so there is nothing to plan. Nothing was run.", { refused: true, installed: before });
			}
			const cmp = core.compareVersions(before, facts.tag);
			const plan = [
				"plan: openspec install " + target,
				"effect: replaces " + bin + " (currently " + (before || "not installed") + ", dated " + (deps.binaryDate() || "unknown") + ")",
				"upstream: " + facts.tag + (facts.date ? ", published " + facts.date : ""),
				"behind: " + (cmp.behind === null ? "unknown - " + cmp.note : cmp.behind ? "yes" : "no - this install is already at or past " + target),
				"this call ran nothing and wrote nothing; confirm=" + JSON.stringify(target) + " runs it, and only after the reader names the update in this conversation.",
			];
			const confirm = String(params.confirm || "");
			if (confirm === "") return textResult(plan.join("\n"), { planned: target, installed: before, behind: cmp.behind, ran: false });
			if (confirm !== target) {
				return textResult(
					"openspec_update: confirm must be the exact target version (" + target + ") - and only the reader's named word entitles it. Nothing was run.",
					{ refused: true, expected: target, got: confirm, ran: false },
				);
			}
			const ran = deps.runInstall(target);
			const after = deps.installedVersion();
			// SAFETY: runInstall answers with the same record runCli does - code, stdout, stderr, killed,
			// failedToStart - and the tests build both by hand in that shape. The cast states that invariant;
			// nothing in this call reads a field the two do not share.
			const answer = core.interpretRun(ran as unknown as RunResult);
			const lines = [
				"ran: openspec install " + target,
				"version before: " + (before || "not installed"),
				"version after:  " + (after || "unknown"),
				"replaced: " + bin,
				"the agent's own next question to openspec_installed will report the new version",
			];
			if (!answer.ok) lines.push("the CLI said: " + answer.message);
			return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { ran: true, before: before, after: after, ok: answer.ok });
		},
	};

	function projectParameters() {
		return {
			type: "object",
			properties: {
				action: { type: "string", enum: ["stores", "templates", "init"], description: "stores (which stores are registered on this machine), templates (the artifact templates a schema resolves to), init (make a project an OpenSpec root)." },
				project: { type: "string", description: "For init: the project to initialize, given as its absolute path. Left out for the reads." },
				schema: { type: "string", description: "For templates: which schema to resolve (the CLI's default otherwise)." },
				confirm: { type: "string", description: "For init only: the same absolute path, repeated exactly. Without it nothing runs - this is the one action of this tool that writes a directory." },
			},
			required: ["action"],
		};
	}

	const openspecProject = {
		name: "openspec_project",
		label: "OpenSpec project questions",
		exposure: "deferred",
		namespace: openspecSetupNamespace,
		description:
			"The three OpenSpec questions that were steps in the shell until now: which stores are registered, what templates a schema resolves to, and making a project into an OpenSpec root. Initialization configures no agent instruction files (--tools none), so a project initialized through this tool does not acquire a set of generated skills with it: the tools are the surface. init runs only when confirm repeats that project's path exactly - the `project` argument names the project, never a file inside it. In the shell this is `openspec store list`, `openspec templates` and `openspec init <project>`. What it does not do is move a change: opening and archiving belong to openspec_change, which takes a store id as an argument too. And of the three actions here, only `init` writes, and only on that repeated path - read it as the question that needs the reader's word, not as a step to take on the side of another one.",
		promptSnippet: "Which stores exist, what a schema's templates are, and a project root created only on a repeated path.",
		promptGuidelines: [
			"A project without a root is initialized with action=init and confirm equal to its absolute path, and only when the reader wants a root there. Never initialize on the side of another question.",
		],
		parameters: projectParameters(),
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal) {
			const action = String(params.action || "");
			if (action === "init") {
				const target = String(params.project || "");
				if (!isAbsolute(target)) return textResult("openspec_project: init needs the project in project, given as its absolute path (it was " + JSON.stringify(target) + "); nothing ran.", { refused: true, created: false, ran: false });
				if (String(params.confirm || "") !== target) {
					return textResult(
						"openspec_project: init writes an openspec/ directory into " + target + " and configures no agent instruction files (--tools none). It runs only when confirm repeats that path exactly - creating a root belongs to the reader's named word, not to a question that failed. Nothing ran.",
						{ refused: true, created: false, ran: false, path: target },
					);
				}
				const built = core.buildArgv("init", { project: target });
				if (built.error) return textResult("openspec: " + built.error, { refused: true, created: false });
				const answer = core.interpretRun(await deps.runCli(built.argv, deps.callTimeoutMs, signal));
				if (!answer.ok) return textResult("openspec: " + answer.message, { refused: true, created: false, exit: (answer as any).exit ?? null, argv: built.argv });
				return textResult(clip(answer.stdout, deps.maxAnswerChars), { created: true, root: target, agentFiles: "none", argv: built.argv });
			}
			const asked: Record<string, string> = {};
			if (action === "templates" && params.schema) asked.schema = String(params.schema);
			const built = core.buildArgv(action, asked);
			if (built.error) return textResult("openspec: " + built.error, { refused: true, argv: null });
			const answer = core.interpretRun(await deps.runCli(built.argv, deps.callTimeoutMs, signal));
			if (!answer.ok) return textResult("openspec: " + answer.message, { refused: true, exit: (answer as any).exit ?? null, argv: built.argv });
			// The registry is one half of the stores answer. The OpenSpec roots standing under the directory this
			// call works in are the other half (row 2.2 of an-extension-writes-its-own-openspec-change).
			const storesHealth = action === "stores" ? missingStoreRootsLine(deps, String(answer.stdout || "")) : "";
			const subs = action === "stores" ? subProjectRoots(deps, deps.cwd()) : [];
			const subsLine = subs.length === 0 ? "" : "\nsub-projects of " + deps.cwd() + " holding an OpenSpec root (" + subs.length + "):\n" + subs.map((r) => "  " + r.id + " - sub-project, " + r.changes + " active change" + (r.changes === 1 ? "" : "s") + ", " + r.open + " open of " + r.total + " rows").join("\n");
			return textResult(clip(String(answer.stdout) + storesHealth + subsLine, deps.maxAnswerChars), { action: action, argv: built.argv, subProjects: subs.map((r) => r.id), storesWithoutRoot: storesHealth === "" ? "none" : "named" });
		},
	};

	// The work tool: one change's work in one call. It takes its counts and its rows from the same pure
	// functions the wiring of the goal loop calls, so the task it hands a run and the task the loop would
	// hand it again are the same row, and the progress it quotes is the progress the footer quotes.
	const openspecWork = {
		name: "openspec_work",
		label: "OpenSpec work state",
		description:
			"Where one change's work stands, in one call: which row to work now (its number, its title, the files and notes attached to it) and how far the checklist has come (closed, open, total, and their share, counted from the file); everything the work record holds (the goal state with its reason and holder, each row's attached context, the blocked rows and whose hands they are in); whether the change can be carried to its close at all (the preflight: artifacts, strict validation, rows with no Verify line, rows waiting on a still-open row of the same change); and how to move that record (note, block, unblock, goal, approve - his approval of one stage, the explore, is what the artifacts, the rows and the archive of that change stand on). In the shell this is a hand read of tasks.md and a grep for the next unchecked box: the reading this replaces. The record is one file beside the checklist, openspec/changes/<change>/" + core.WORK_FILE + ", and a write here never touches the checklist: the row, its Verify line, its tick and its Measured evidence stay in tasks.md, and a row closes only through openspec_close. " + " " + core.toolNote("openspec_work"),
		promptSnippet: "One change's work: the next task with its attached context, its preflight, its blockers and its goal state.",
		promptGuidelines: [
			"When you learn something about a row that the next session would otherwise rediscover - which files it touches, a trap in it - record it with openspec_work action=note; say why a row is blocked with openspec_work action=block instead of leaving it open silently.",
			"openspec_work action=ready is the question to ask before starting work on a change: it names the rows nobody can close, the rows with nothing attached, and the rows that wait on a still-open row of the same change.",
			"An interruption is declared for two reasons only: a question nobody on this side can answer, whose hand is the reader's or another change's, or a finding the explore stage missed that you are compensating while working. openspec_work { action: \"goal\", state: \"interrupted\", reason: \"<the question, or what the explore stage missed>\" } then names the row it leaves open. A report of where the work stands is not a reason: a run that ends with a report declares nothing, the goal stays active, and the open rows are read back to the next run.",
		],
		parameters: {
			type: "object",
			properties: {
				action: {
					type: "string",
					enum: ["next", "state", "ready", "note", "block", "unblock", "goal", "approve"],
					description:
						"What to ask or write about one change's work: next (the row to work now, whole, with what is attached to it), state (the work record as it stands), ready (the preflight: can this change be carried to its close), note (attach files and notes to a row), block (declare a row blocked, with its reason and whose hands it is in), unblock (lift that block and offer the row again), goal (set the change's goal state: active, blocked, paused or interrupted - the guideline says what an interruption may be said for), approve (record his word for the one stage he approves, named by `stage`; that word arms the goal and carries the change to its archive). A reason written in the reader's voice names the hand it claims (whose: the reader or agent), and while another change of the project holds a rest whose reason names his word, no new active goal is taken here - lifting it is his act. The project's own OpenSpec questions - every change's counts, one change's whole open row list, status, instructions, doctor, and above all strict validation - are openspec_read's questions, asked there with { action: \"validate\", args: { item: \"<change>\" } }; a write to the change itself (new, archive) belongs to openspec_change.",
				},
				change: { type: "string", description: "Which change the question is about. Leave it out when this session already took one, or when the project holds exactly one open change: two open changes with no goal recorded are answered by naming both, not by a guess." },
				store: { type: "string", description: "Which OpenSpec root this call works in: a registered store id, or the name of a sub-project of the working directory that holds an openspec/ directory of its own. Leave it out for the working directory's own root." },
				root: { type: "string", description: "Accepted as the same thing as store: the OpenSpec root this call works in, named by its id. store wins when both are present (row 1.1 of the-workbench-tools-take-the-shape-they-name)." },
				project: { type: "string", description: "Which OpenSpec project: leave it out for the working directory's own; it names a project, never a file inside one." },
				row: { type: "string", description: "For note, block and unblock: the row the writing belongs to - its number (2.1), its title, or a distinctive part of a title. A row the checklist does not hold is refused with the numbers it does hold." },
				files: { type: "array", items: { type: "string" }, description: "For note: the paths this row touches, as paths - the files a session would otherwise go and find again. Stored against the row's number in the record, never in the checklist." },
				notes: { type: "array", items: { type: "string" }, description: "For note: what the row needs that its title does not say - a trap in it, an invariant to hold, the seam to use - one short sentence each. These travel with the row to whoever works it next." },
				reason: { type: "string", description: "For block, goal and approve: why. A blocked row's reason and a blocked or paused goal's reason are what /status quotes and what the next session reads first; a state set without one is refused." },
				whose: { type: "string", description: "For block: whose hands the row is in - the reader, another change, another row. It is what makes a block an end rather than a pause. For goal: the hand that set the state - \"the reader\" when his word chose it, a pause he asked for or a rest he agreed to; left out (or \"agent\") when your own judgement did. An approval names only \"the reader\". The clearing at the start of his next run answers to this name, and an unrecognised one is refused rather than guessed." },
				stage: { type: "string", enum: [...core.CHANGE_STAGES], description: "For approve: the one stage his word clears - the explore, the reading he judges - and that same word arms the goal and carries the change to its archive; a call naming any other stage is refused." },
				state: { type: "string", enum: ["active", "blocked", "paused", "interrupted"], description: "For goal: the state to set. active means the work is being carried on, and one project holds one active goal; blocked means it cannot be carried on from this side and names a reason; paused means someone with a hand on it chose to stop it; interrupted is for the two cases that stop the work rather than pausing it - an unresolvable question whose hand is outside this session, or an explore-stage miss being compensated while working - and it names the reason and the row it leaves open. It is never the shape a report of where the work stands takes: after a report the goal stays active and the next run is met with the open rows." },
			},
			required: ["action"],
		},
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal, _onUpdate?: unknown, ctx?: any) {
			const action = String(params.action || "");
			// The root the call names - a store, a sub-project, a path - the way the reading tools read it.
			const where = await rootNamed(deps, params);
			if (where.reason !== "") return textResult("openspec: " + where.reason, { refused: true, ran: false });
			const root = where.root;
			const open = activeChanges(deps, root);
			const goals = goalStates(deps, root);
			const asked = String(params.change || "").trim();
			let change = asked;
			let source = asked !== "" ? "named in the call" : "";
			if (change === "") {
				const picked = core.chooseChange({ sessionChange: work.heldChange, activeChanges: open, goals: goals });
				if (picked.change === "") {
					return textResult(
						"openspec: " + picked.source + ". Name the change the question is about: { action: " + JSON.stringify(action) + ", change: \"<change>\" }. " + (picked.open.length ? "Open here: " + picked.open.join(", ") + "." : "Nothing is open in " + root + "."),
						{ refused: true, changes: picked.open, ran: false },
					);
				}
				change = picked.change;
				source = picked.source;
			}
			const changeDir = join(changesDir(deps, root), change);
			if (!deps.existsDir(changeDir)) {
				return textResult("openspec_work: no change " + JSON.stringify(change) + " is open in " + root + "; open here: " + (open.join(", ") || "(none)") + ". Nothing was written.", { refused: true, changes: open, ran: false });
			}
			// The session has taken this change: from here the goal loop, the footer and the next answer all
			// speak of the same one.
			work.heldChange = change;
			const tasksFile = tasksPath(deps, root, change);
			let tasksText = "";
			let tasksPresent = true;
			try {
				tasksText = deps.readFile(tasksFile);
			} catch {
				tasksPresent = false;
			}
			const file = recordPath(deps, root, change);
			const recordText = readRecord(deps, file);
			const rows = core.parseTasks(tasksText);

			if (action === "next") {
				// Row 1.3 of the-explore-approval-carries-the-change-to-its-archive: the reader's word of 2026-12-03 -
				// one approval, at the explore, and the change is worked to its archive without another confirmation. No
				// row is offered while the change holds no approval of its explore stage, and the refusal names the call
				// that carries his word instead of leaving the run to guess which hand is missing.
				const staged = core.parseWork(recordText);
				if (!core.stageApproved(staged.stages, core.CHANGE_STAGES[0])) {
					return textResult(
						"openspec: " + change + " holds no approval of its " + core.CHANGE_STAGES[0] + " stage, so no row of it is offered: " + core.approvalLine(staged.stages) + ". Nothing was offered and nothing was written.",
						{ refused: true, ran: false, waitsOn: core.CHANGE_STAGES[0], change: change, cliRuns: 0 },
					);
				}
				const n = core.nextTask(tasksText, recordText);
				const goal = n.record.goal;
				const lines: string[] = [
					"next task in " + change + " - " + (n.share.text === "" ? "no checklist at " + relative(root, tasksFile) : n.share.text + " closed") + ", " + n.counts.open + " open of " + n.counts.total + " (the change is " + source + ")",
					core.goalLine(goal),
				];
				if (n.row) {
					lines.push("row " + n.row.id + ": " + n.row.title);
							const c = n.context;
					if (c && (c.files.length || c.notes.length)) {
						if (c.files.length) lines.push("  files this row touches: " + c.files.join(", "));
						for (const note of c.notes) lines.push("  note: " + note);
					} else lines.push("  no attached context for this row: the first thing it asks is which files it touches (openspec_work action=note, or a note under the row in tasks.md, which openspec_work also reads)");
					if (n.follow.length) lines.push("  what follows it, by number: " + n.follow.join(", "));
					lines.push("  close it with openspec_close { change: " + JSON.stringify(change) + ", row: " + JSON.stringify(n.row.id) + ", evidence: \"<what you measured>\" }");
				} else if (n.noneActionable) {
				lines.push("no row of the change is actionable: every open row is declared blocked. The reader's /status carries the change with the reason; ending the work is openspec_work action=goal.");
				} else {
					lines.push("every row of this change is closed - " + n.counts.done + " of " + n.counts.total + ". Take the archive yourself - openspec { action: \"archive\", change: " + JSON.stringify(change) + ", confirm: " + JSON.stringify(change) + " }: the run that closed every row of a change is the one that moves it.");
				}
				if (n.blocked.length) {
					lines.push("blocked rows passed over: " + n.blocked.length);
					for (const b of n.blocked) lines.push("  " + b.id + ": " + (b.reason || "no reason recorded") + " - in the hands of " + (b.whose || "not recorded") + " (lift it with openspec_work { action: \"unblock\", change: " + JSON.stringify(change) + ", row: " + JSON.stringify(b.id) + " })");
				}
				lines.push(...recordLines(n.record, n.stale));
				return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { root: root, change: change, row: n.row ? n.row.id : "", open: n.counts.open, done: n.counts.done, total: n.counts.total, percent: n.share.percent, blocked: n.blocked.length, goal: goal ? goal.state : "", cliRuns: 0 });
			}

			if (action === "state") {
				const w = core.parseWork(recordText);
				const counts = core.countRows(tasksText);
				const share = core.shareOf(counts);
				const known: Record<string, boolean> = {};
				for (const r of rows) known[r.id] = true;
				const recordTasks = w.tasks as Record<string, { files: string[]; notes: string[]; block?: { reason: string; whose: string } }>;
				const entries = Object.keys(recordTasks);
				const lines: string[] = ["the work record of " + change + " (the change is " + source + ")", "counts: " + (share.text === "" ? "no checklist at " + relative(root, tasksFile) : share.text + " closed, " + counts.open + " open of " + counts.total)];
				lines.push(core.goalLine(w.goal));
				lines.push("rows with an entry in the record: " + (entries.length ? entries.join(", ") : "none"));
				for (const id of entries) {
					const e = recordTasks[id];
					const bits: string[] = [];
					if (e.files.length) bits.push(e.files.length + " file" + (e.files.length === 1 ? "" : "s") + ": " + e.files.join(", "));
					if (e.notes.length) bits.push(e.notes.length + " note" + (e.notes.length === 1 ? "" : "s") + ": " + e.notes.join(" | "));
					if (e.block) bits.push("blocked - " + (e.block.reason || "no reason recorded") + " (in the hands of " + (e.block.whose || "not recorded") + ")");
					lines.push("  " + id + (known[id] ? "" : " (this entry names no row of the checklist, so it is stale)") + ": " + (bits.join("; ") || "an empty entry"));
				}
				lines.push(...recordLines(w, core.staleWorkEntries(w, rows)));
				return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { root: root, change: change, goal: w.goal ? w.goal.state : "", entries: entries.length, stale: core.staleWorkEntries(w, rows).length, open: counts.open, done: counts.done, total: counts.total, cliRuns: 0 });
			}

			if (action === "ready") {
				const p = core.preflightRows(tasksText, recordText);
				const artifacts = ["proposal.md", "tasks.md", "design.md"].map((n) => n + ": " + (readOrEmpty(deps, join(changeDir, n)) !== "" ? "present" : "absent"));
				const specsDir = join(changeDir, "specs");
				const caps = deps.existsDir(specsDir) ? deps.listDir(specsDir).filter((n) => deps.existsDir(join(specsDir, n))).length : -1;
				artifacts.push("specs/: " + (caps < 0 ? "absent" : caps + (caps === 1 ? " capability" : " capabilities")));
				const vBuilt = core.buildArgv("validate", { item: change });
				let validation = "not asked: " + (vBuilt.error || "");
				let totals: { items: number; passed: number; failed: number } | null = null;
				if (!vBuilt.error) {
					const ans = core.interpretRun(await deps.runCli(vBuilt.argv, deps.callTimeoutMs, signal, root));
					if (ans.ok) {
						let j: any = null;
						try {
							j = JSON.parse(ans.stdout);
						} catch {
							j = null;
						}
						totals = j && j.summary && j.summary.totals ? j.summary.totals : null;
						if (!totals) validation = "the CLI answered without a summary";
						else if (totals.failed) {
							// The CLI's own words, not a paraphrase: the issue lines are what says which part of the
							// change has to be fixed before a row of it can be carried to a close.
							const issues: string[] = [];
							for (const it of (j.items || [])) {
								if (it.valid) continue;
								for (const iss of it.issues || []) {
									if (issues.length >= 3) break;
									issues.push((iss.level ? iss.level + ": " : "") + (iss.message || "") + (iss.path ? " (" + iss.path + ")" : ""));
								}
							}
							validation = "the CLI refuses it: " + totals.failed + " of " + totals.items + " item(s) failed" + (issues.length ? " - " + issues.join("; ") : "");
						} else validation = "valid: " + totals.passed + " of " + totals.items + " item(s), the CLI's strict check";
					} else validation = "the CLI refuses it: " + ans.message;
				}
				const lines: string[] = ["the preflight for " + change + " - can this change be carried to its close?", "artifacts (" + relative(root, changeDir) + "): " + artifacts.join(", ")];
				lines.push("validation (openspec " + (vBuilt.argv ? vBuilt.argv.join(" ") : "not asked") + "): " + validation);
				// Row 2.2 of the-session-analysis-names-what-keeps-repeating: what the archive would refuse, said where a
				// run can still fix it. Measured 2026-11-27 in this repository's own archive step: a capability the proposal
				// named with no delta held, and a delta emptying a live capability with no retirement declared, were both
				// found only when the archive ran, the second one after an edit to a file no earlier check had read.
				const archiveCaps = specDeltaCapabilities(deps, changeDir);
				const promisedHere = core.checkCapabilityDeltas(readOrEmpty(deps, join(changeDir, "proposal.md")), archiveCaps);
				const retireDeclared = /retire_capabilities:\s*true/.test(readOrEmpty(deps, join(changeDir, ".openspec.yaml")));
				const retirements = core.checkRequirementRetirements(
					archiveCaps.map((cap: string) => ({ capability: cap, deltaText: readOrEmpty(deps, join(changeDir, "specs", cap, "spec.md")), liveSpecText: readOrEmpty(deps, join(root, "openspec", "specs", cap, "spec.md")) })),
					retireDeclared,
				);
				const archiveBlockers: string[] = promisedHere.missing.map((c: string) => c + " - the proposal names it and this change holds no delta at " + join(changeDir, "specs", c, "spec.md"));
				for (const it of retirements) archiveBlockers.push(it.capability + " - its delta removes every requirement the live spec holds (" + it.removed.join(", ") + "); declare retire_capabilities: true in " + relative(root, join(changeDir, ".openspec.yaml")) + " or leave one requirement standing");
				lines.push(archiveBlockers.length
					? "the archive would refuse: " + archiveBlockers.join("; ")
					: "the archive has nothing to refuse: every capability the proposal names holds its delta, and every requirement a delta removes has its retirement declared.");
				if (!tasksPresent) {
					lines.push("no tasks.md at " + relative(root, tasksFile) + ": the change has no checklist to carry to a close, so there are no rows to name and no numbers to quote");
					return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { root: root, change: change, ready: false, noContext: 0, waiting: 0, validation: validation, cliRuns: 1 });
				}
				// Row 1.3 of the-verify-line-leaves-the-checklist: what the preflight names is a row created with nothing
				// attached to it - no files and no notes in the record - and it says the call that attaches them.
				if (p.noContext.length) {
					lines.push("open rows with nothing attached: " + p.noContext.length + " - whoever works one starts by finding its files again; attach them with openspec_work { action: \"note\", change: " + JSON.stringify(change) + ", row: \"<number>\", files: [<paths>], notes: [<what was learned>] }:");
					for (const r of p.noContext.slice(0, 20)) lines.push("  " + r.id + ": " + r.title);
					if (p.noContext.length > 20) lines.push("  (" + (p.noContext.length - 20) + " more: openspec_read { action: \"rows\", args: { change: " + JSON.stringify(change) + " } })");
				} else lines.push("open rows with nothing attached: none");
				if (p.waiting.length) {
					lines.push("open rows that wait on another open row of this change: " + p.waiting.length + " - a checklist should not carry a dependency of that shape, and it blocks the row asked for next:");
					for (const w of p.waiting) lines.push("  " + w.id + " waits on " + w.waitsOn + ", which is still open: put the rows in order, or open a change for what waits");
				} else lines.push("open rows that wait on another open row of this change: none - the checklist does not hold that shape");
				const goal = core.parseWork(recordText).goal;
				if (goal && (goal.state === "blocked" || goal.state === "paused" || goal.state === "interrupted")) lines.push(core.goalLine(goal) + (goal.state === "interrupted" ? " - the agent stopped working in order to speak, and this change's work waits on that answer" : ", so this change's work is not being carried on from here"));
				const ready = !p.noContext.length && !p.waiting.length && !totals?.failed;
				const nextRow = ready && p.open ? core.nextTask(tasksText, recordText).row : null;
				lines.push("answer: " + (ready ? "ready - " + (nextRow ? "work row " + nextRow.id + " first" : "nothing is open") : "not ready: the parts named above are what has to be fixed before the first row of work"));
				lines.push(...recordLines(core.parseWork(recordText), p.stale));
				return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { root: root, change: change, ready: ready, noContext: p.noContext.length, waiting: p.waiting.length, validation: validation, cliRuns: 1 });
			}

			if (!["note", "block", "unblock", "goal", "approve"].includes(action)) {
				return textResult(
					"openspec_work: action is next, state, ready, note, block, unblock, goal or approve - not " + JSON.stringify(action) + ". A stage of a change is his to approve: { action: \"approve\", change: \"<change>\", stage: \"explore\", whose: \"the reader\", reason: \"<his words>\" }. The project's own questions (every change's counts, the whole row list, status, instructions, doctor, validation) are openspec_read's, and a change's archive belongs to openspec_change, taken by the run that closed every row of it with the change name repeated.",
					{ refused: true, ran: false },
				);
			}
			// Row 3.3 of work-resumes-on-the-readers-word: the hand that set a goal state is the fact the clearing at
			// the start of a run answers to - his word lifts a rest the agent declared and leaves a rest he chose
			// standing. Two names are recognised; a third is refused rather than guessed, because guessing one decides
			// silently whether his next message lifts the rest.
			// Row 1.3 of the-explore-approval-carries-the-change-to-its-archive: the one approval his word writes is
			// the arming, so the guard against a second armed goal stands on that approval. The stage list is the
			// core's: a call naming a stage he no longer approves is refused by the core before it reaches the record.
			if (action === "approve" && core.CHANGE_STAGES.includes(String(params.stage || "").trim())) {
				const armed = goals.filter((g) => g.state === "active" && g.change !== change);
				if (armed.length) {
					return textResult(
						"openspec: " + change + " cannot be armed by his approval of the " + core.CHANGE_STAGES[0] + " stage while " + armed.map((o) => o.change + (o.holder ? " (held by session " + o.holder + ")" : "")).join(" and ") + " already holds this project's active goal. One project carries one active goal. Put that one to rest first - openspec_work { action: \"goal\", change: " + JSON.stringify(armed[0].change) + ", state: \"paused\", reason: \"<why>\" } - and nothing was written for " + change + ".",
						{ refused: true, ran: false, activeGoal: armed[0].change, wouldArm: change },
					);
				}
			}
			let goalHand = "agent";
			if (action === "goal") {
				const named = String(params.whose || "").trim();
				if (named !== "" && named !== "agent" && named !== "the reader") {
					return textResult(
						"openspec_work: the hand that set a goal state is either left out - your own judgement, written as \"agent\" - or named \"the reader\" when his word chose it: got " + JSON.stringify(named) + ". Nothing was written.",
						{ refused: true, ran: false, hands: ["agent", "the reader"] },
					);
				}
				goalHand = named === "" ? "agent" : named;
			}
			if (action === "goal" && String(params.state || "") === "active") {
				const others = goals.filter((g) => g.state === "active" && g.change !== change);
				if (others.length) {
					return textResult(
						"openspec: " + change + " cannot take an active goal: " + others.map((o) => o.change + (o.holder ? " (held by session " + o.holder + ")" : "")).join(" and ") + " already " + (others.length === 1 ? "holds" : "hold") + " this project's active goal. One project carries one active goal, or the machine pushing at the work cannot say which change it is pushing on. Put that one to rest first: openspec_work { action: \"goal\", change: " + JSON.stringify(others[0].change) + ", state: \"paused\", reason: \"<why>\" }. Nothing was written.",
						{ refused: true, activeGoal: others[0].change, active: goals.filter((g) => g.state === "active").map((g) => g.change), ran: false },
					);
				}
				// Row 1.2 of a-goal-that-moves-on-says-who-moved-it: a rest whose reason names the reader's word is his
				// to lift, and the standing rule counted only another ACTIVE goal. Measured 2026-11-26: the same run put
				// its finished change's goal to blocked at 04:46:23Z - «6 of 6 rows closed; the archive is the reader's
				// word» - and wrote an active goal on a change it had created itself at 05:23:42Z, so the machine was
				// pushing on new work in a project that still held a decision it did not own.
				const awaitingHim = goals.filter((g) => g.change !== change && g.state !== "" && g.state !== "active" && core.goalReasonNamesReader(String(g.reason || "")));
				if (awaitingHim.length && goalHand !== "the reader") {
					const named = awaitingHim.map((g) => g.change + " holds " + g.state + ": " + JSON.stringify(g.reason) + (g.setBy ? " (set by " + g.setBy + ")" : "")).join("; ");
					return textResult(
						"openspec: " + change + " cannot take an active goal while " + named + " stands in this project. That rest names the reader's word, so lifting it is his act and not the machine's. Close what his word has already finished - openspec_change { action: \"archive\", change: " + JSON.stringify(awaitingHim[0].change) + ", confirm: " + JSON.stringify(awaitingHim[0].change) + " } - or carry his words into the record: openspec_work { action: \"goal\", change: " + JSON.stringify(awaitingHim[0].change) + ", state: \"active\", reason: \"<his words>\", whose: \"the reader\" }. Nothing was written.",
						{ refused: true, ran: false, heldForReader: awaitingHim.map((g) => g.change), goals: goals.map((g) => g.change + ":" + g.state) },
					);
				}
				// The holder used to be a precondition of this branch, and the name it wanted came from a variable
				// the harness does not hand this process - so a session resumed after a restart was told its own
				// work was not active (the-goal-keeps-up-with-the-work, row 1.1). The state of the work is the
				// fact the record owes; the missing name is a detail the answer says out loud instead of a refusal.
			}
			// SAFETY: the pure module answers with a refusal shape or with this whole shape, never a mix; the cast
			// states which of the two the lines below read, and TypeScript cannot see the either/or it keeps.
			const written = core.renderWork(
				recordText,
				{ kind: action, change: change, row: String(params.row || ""), files: params.files as string[] | undefined, notes: params.notes as string[] | undefined, reason: String(params.reason || ""), whose: String(params.whose || ""), state: String(params.state || ""), stage: String(params.stage || ""), holder: sessionName(deps, ctx), setBy: goalHand, at: new Date().toISOString().slice(0, 10) },
				rows,
			) as unknown as {
				error?: string;
				text?: string;
				goal?: { state: string; reason: string; at: string; holder: string } | null;
				goalMoved?: boolean;
				goalHeld?: { id: string; reason: string; whose: string }[];
				approved?: { stage: string; entry: { state: string; set_by: string; set_at: string; reason: string } | null; goalArmed: boolean };
			};
			if (written.error) return textResult("openspec: " + written.error + " Nothing was written.", { refused: true, ran: false });
			deps.writeFile(file, written.text || "");
			if (action === "goal" && String(params.state || "") !== "active") {
				// Row 7.3: the session named where it stopped, so the settle boundary owes no mark for this run.
				work.declaredRest = true;
			}
			const after = core.parseWork(written.text || "");
			const share = core.shareOf(core.countRows(tasksText));
			const lines = ["the record for " + change + " was written at " + relative(root, file) + " (" + (share.text === "" ? "no checklist read" : share.text + " closed") + ")"];
			if (after.goal) lines.push(core.goalLine(after.goal));
			if (after.goal && after.goal.state === "active" && !after.goal.holder) {
				lines.push("the holder is unnamed: this process was given no session to name, and the next call that knows one writes it into the record");
			}
			if (written.goalMoved) {
				lines.push("the goal moved with this call: the work on this change is carried on again");
			} else if (written.goalHeld && written.goalHeld.length) {
				lines.push("the goal was left where it was: " + written.goalHeld.map((h) => "row " + h.id + " is blocked, in the hands of " + (h.whose || "someone")).join("; "));
			}
			if (action === "approve") {
				lines.push(core.approvalLine(after.stages));
				if (written.approved && written.approved.goalArmed) lines.push("the goal was armed by this approval: his word on " + written.approved.stage + " started the work on this change, under his hand at " + String((after.goal && after.goal.set_at) || ""));
				// Row 1.3 of the-explore-approval-carries-the-change-to-its-archive: the sentence that used to say an
				// approval armed nothing is gone with the stage it spoke of - every approval this tool takes arms.
			}
			if (action !== "goal" && action !== "approve") {
				const found = core.findRow(rows, String(params.row || ""));
				const id = found.row ? found.row.id : String(params.row || "");
				const e = (after.tasks as Record<string, { files: string[]; notes: string[]; block?: { reason: string; whose: string } }>)[id];
				const bits = e ? [e.files.length ? e.files.length + " file(s) attached: " + e.files.join(", ") : "", e.notes.length ? e.notes.length + " note(s): " + e.notes.join(" | ") : "", e.block ? "blocked - " + e.block.reason + " (in the hands of " + e.block.whose + ")" : "", action === "unblock" ? "the block is lifted: the row is offered again, and work may be taken up again where it stopped" : ""].filter(Boolean).join("; ") : "no entry left for it";
				lines.push("row " + id + ": " + bits);
			}
			lines.push("the checklist was not touched: a row closes with openspec_close and its measured evidence");
			return textResult(clip(lines.join("\n"), deps.maxAnswerChars), { root: root, change: change, record: file, goal: after.goal ? after.goal.state : "", cliRuns: 0 });
		},
	};

	// Where the machine's own installed agent files come from. Deferred on purpose (decision 6 of this change):
	// the question is asked when a session is carrying a finding against an installed copy, not on every request,
	// and a deferred tool is reachable from a codemode script the moment it is registered - measured the same day,
	// one script call answered the deferred stores question with no search at all.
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
	// Rows 1.2-1.3 of a-python-tool-shaped-like-bash: python reaches this machine through a tool of its own rather than
	// a here-document inside a shell command. Measured over 2026-11-18 to 2026-11-26 by
	// The python-through-shell the reading, since removed with the measure directory: 542 of 14381 codemode scripts ran python through a shell - 569 runs over
	// 13 of 48 sessions - each paying for quoting, an escaping layer and a temp file this tool has none of, because
	// the source is one argument of the interpreter's own and no shell is started to hold it.
	const PYTHON_HEAD_CHARS = 6000;
	const pythonTool = {
		name: "python",
		description:
			`Run python the way the bash tool runs a command: the code travels as its own value, and the answer is stdout, stderr and the exit code, with the interpreter that ran named. One process per call - no kernel kept between calls - bounded by a timeout (default 30s, cap 300s); an answer over ${PYTHON_HEAD_CHARS} characters is kept whole in a file the answer names, with its head shown. It takes code (the source) and timeout (seconds). It does not install packages, does not keep a process alive between calls, and does not run anything in the background - a job that must outlive the turn that started it is not what this tool answers.`,
		promptSnippet: "python in, stdout/stderr/exit back, no shell in between - the code is the interpreter's own argument, so there is no quoting layer to get wrong.",
		parameters: {
			type: "object",
			properties: {
				code: { type: "string", description: "The python source, handed to the interpreter as one argument." },
				timeout: { type: "number", description: "Seconds before the process is cut off. Default 30, capped at 300." },
			},
			required: ["code"],
		},
		execute: async (_id: string, params: Record<string, unknown>) => {
			const code = String((params && params.code) || "");
			if (code.trim() === "") return textResult("python refuses an empty code - the tool takes the source as its own value.", { refused: "no code" });
			const interpreter = deps.pythonInterpreter();
			if (!interpreter) return textResult("python refuses: this machine answers no version for python3 or python, so there is no interpreter to name.", { refused: "no interpreter" });
			const seconds = Math.min(300, Math.max(1, Number(params && params.timeout) || 30));
			const run = await deps.runProgram([interpreter.program, "-c", code], seconds * 1000);
			const stdout = run.stdout || "";
			const stderr = run.stderr || "";
			const headLine = interpreter.program + " (" + interpreter.version + ") " + (run.killed ? "cut off at its " + seconds + "s timeout" : run.failedToStart ? "could not start: " + run.failedToStart : "exit " + run.code);
			const full = stdout + (stderr === "" ? "" : "\n[stderr]\n" + stderr);
			if (full.length > PYTHON_HEAD_CHARS) {
				const file = join(mkdtempSync(join(tmpdir(), "python-tool-")), "answer.txt");
				deps.writeFile(file, full);
				return textResult(headLine + "\nthe answer is " + full.length + " characters, kept whole in " + file + "\n\n" + stdout.slice(0, PYTHON_HEAD_CHARS) + (stderr === "" ? "" : "\n[stderr head]\n" + stderr.slice(0, 1000)));
			}
			return textResult(headLine + "\n\n" + full);
		},
		exposure: "deferred",
	};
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
					const args = Array.isArray(shape.args) ? (shape.args as unknown[]).map(String) : [];
					// A reported tool whose parameter list the harness does not answer stays a bare name: the shape
					// it prints then comes from TOOL_SHAPE_EXCEPTIONS, and the answer never says "no arguments" about
					// a call whose declaration it never read.
					if (!args.length) { entries.push(name); continue; }
					const actionValues = Array.isArray(shape.actionValues) ? (shape.actionValues as unknown[]).map(String) : null;
					const description = typeof shape.description === "string" ? shape.description : "";
					entries.push({ name, args, actionValues, description });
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
			const place = core.foreignPlaceReadingOf({ name: String(params.name || ""), work: String(params.work || ""), package: String(params.package || "") }, routes, declaredPackageSkills(deps), join(deps.sourceRoot(), "skills"));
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
	// answers no OpenSpec question - the reader's word of 2026-11-30. Row 1.3 of the-rules-tool-writes-to-a-named-
	// place names its place by target - machine, user or project - and derives the file from it, by the reader's
	// word of 2026-12-05. The guards the write keeps: the two bounds, the duplicate refusal, the refusal of a call
	// naming no target or a file path instead of one, the path refusing the places that are not the project's, and
	// the home weighing that answers a situation a machine skill carries instead of writing it.
	const agentRulesTool = {
		name: "agent_rules",
		label: "Write a standing rule",
		description:
			"Write one standing rule into a rules text, through a tool that answers no OpenSpec question. " +
			"action write takes target - machine (the machine's own rules text), user (the reader's rules text) or project (the AGENTS.md of the project) - and rule (one sentence in the voice that file already uses), plus an optional path that works only for the project target and names which project under the working root the rule belongs to when that root holds several; the path must name a directory that exists. It creates a rules file that does not exist with a Rules heading, refuses a rule the file already carries, a call naming no target or a file path instead of one, a path handed to the machine's or the reader's place, a path naming no existing directory, and a text whose bound this write would cross - and it writes nothing in any refusal. The answer names the file it wrote, the rule it wrote and how many rules that file now holds. The artifacts of a change go to openspec_write.",
		promptSnippet: "Append one standing rule to a rules text; every refusal writes nothing.",
		parameters: {
			type: "object",
			properties: {
				action: { type: "string", description: "write is the only action this tool answers today: it appends one rule sentence to the rules file the target names." },
				target: { type: "string", description: "For action write: the place the rule goes - machine (the machine's own rules text), user (the reader's rules text) or project (the AGENTS.md of the project under the working directory).", enum: ["machine", "user", "project"] },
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
	// openspec-procedure-lives-in-native-skills: the ten OpenSpec tools stand as one. The `action` argument selects
	// the question and the role that answers it; the read actions never write, and the write actions carry the name
	// they change, so the read-never-writes guarantee stands through the action names and this description. The role
	// executors are unchanged - this tool dispatches to them - and the deferred namespace of the three install tools
	// is retired with their registrations: one description rides the request where nine did.
	const OPENSPEC_ROLES: Record<string, { execute: (...args: any[]) => Promise<any> }> = {
		changes: openspecQuery, rows: openspecQuery, status: openspecQuery, linked: openspecQuery,
		show: openspecQuery, spec: openspecQuery, list: openspecQuery, context: openspecQuery,
		instructions: openspecQuery, schemas: openspecQuery, doctor: openspecQuery,
		validate: openspecQuery,
		close: openspecRowClose,
		artifact: openspecWrite, row: openspecWrite, requirement: openspecWrite,
		next: openspecWork, state: openspecWork, ready: openspecWork, note: openspecWork,
		block: openspecWork, unblock: openspecWork, goal: openspecWork, approve: openspecWork,
		new: openspecChange, archive: openspecChange,
		stores: openspecProject, templates: openspecProject, init: openspecProject,
		installed: openspecInstallState,
		update: openspecInstallUpdate,
	};
	const openspecTool = {
		name: "openspec",
		label: "OpenSpec",
		description:
			"The one OpenSpec tool: `action` selects the question and the tool answers it with a bounded reading. " +
			"Reads - never writing: changes (every active change, its open and closed rows and what it is about), rows (one change's open rows as the file holds them), status, linked (identity, artifacts, open rows, delta capabilities, validation and counts in one call), show and spec (a change or a spec, narrowed by requirements or requirement), list, context, instructions, schemas, doctor, validate (the verdict of one change or of the whole tree, strict by argument). Several reads travel in one call as a `calls` list - a list of questions without its own action is answered in full, in the order given. " +
		"a change that lives in openspec/changes/archive/ is answered by the row question, and the answer names the archive. " +
			"Writes - each carries the name it changes: artifact (a whole artifact: proposal, specs delta, design, tasks), row (a checklist row with its Verify line, files and notes), requirement (one requirement of a delta). " +
			"The work record: close (tick one row with the measured evidence that satisfies its Verify line - the arguments are change, row, evidence, and the project when the work is not in the working directory), next, state, ready, note, block, unblock, goal and approve (one change's work, record and goal). " +
			"The lifecycle: new (open a change) and archive (move it to the archive, confirm repeating its name). " +
			"The install and the root: installed (the installed version and its state), update (plan the update in words; confirm with the exact target version runs it, and only on the reader's named word), stores, templates and init (a project made an OpenSpec root, confirm repeating its absolute path). " +
			"Which stores exist is openspec { action: \"stores\" }; a store may sit inside args or at the top of the call (store or args.store), never a flag copied through prose, and the archive reading answers a change that stands in openspec/changes/archive/ by name. " +
			"In the shell these are greps over openspec/ and the reads of tasks.md and specs/, openspec validate, openspec new, openspec archive, openspec store list, openspec templates and openspec init - the tool asks them with its own quoting and reads its own exit code. An argument arrives at the top of the call or under args, and a call carrying both an action and a calls list answers the action first. " +
			"What it does not answer: any question outside the OpenSpec root the call reads. " +
			core.toolNote("openspec"),
		promptSnippet: "One OpenSpec tool: action selects the question - the reads, the writes, the row close, the work record, the change lifecycle and the install.",
		promptGuidelines: [
			"openspec action=ready is the question to ask before starting work on a change: it names the rows nobody can close.",
			"Put in the close call's evidence what was measured - openspec { action: \"close\" } with the row number, the test named and its result.",
			"Never pass confirm on your own judgement: openspec update replaces the binary a running agent may be using, and openspec archive moves a change only after every row is closed.",
			"The pipeline is propose (openspec { action: \"new\" }, then write proposal, spec delta, design, tasks), apply (work the rows, close each with openspec { action: \"close\" } and its measured evidence), archive (openspec { action: \"archive\" }, the run's own step once every row is closed, with the change name repeated). Implementation belongs to the apply step, never to the propose step.",
			"Where an artifact's own guidance is wanted, ask for it: action=instructions with kind proposal|specs|design|tasks|apply and the change name. The CLI writes it, the tool passes it through; no skill restates it.",
			"A store is an argument of the call - args.store or store at the top of the call - never a flag copied through prose. Which stores exist is openspec { action: \"stores\" }.",
			"A project without a root is initialized with openspec { action: \"init\" } and confirm equal to its absolute path, and only when the reader wants a root there. Never initialize on the side of another question.",
			"An interruption is declared for two reasons only - a question nobody on this side can answer, or an explore-stage miss you compensate while working: openspec { action: \"goal\", state: \"interrupted\", reason } names the row it leaves open. A report of where the work stands is not a reason.",
			"A call that carries both an action and a list answers the action first, then the list; the same question in both places runs once. A list over the cap is refused whole with the count it reached.",
			"A change that stands in openspec/changes/archive/ is answered by the row question (action=rows) with the change name, and the answer names the archive directory - the active-change questions do not reach it.",
		],
		parameters: {
			type: "object",
			properties: Object.assign(
				{},
				...(([openspecValidate, openspecRowClose, openspecWrite, openspecWork, openspecChange, openspecInstallState, openspecInstallUpdate, openspecProject, openspecQuery] as any[]).map((t) => (t.parameters && t.parameters.properties) || {})),
				{
					action: {
						type: "string",
						enum: Object.keys(OPENSPEC_ROLES),
						description: "The question this call asks: one of the read, write, record, lifecycle, install and root actions the description names, and the tool answers it with a bounded reading.",
					},
				},
			),
			required: [],
		},
		async execute(_id: string, params: Record<string, unknown>, signal?: AbortSignal, _onUpdate?: unknown, ctx?: any) {
			let action = String((params && params.action) || "").trim();
			let role = OPENSPEC_ROLES[action];
			// A call carrying no action is read for the write shape its fields mean, the way openspec_write read
			// them; the rule shape is openspec_write's to refuse, naming agent_rules.
			if (!role && !action && params && !Array.isArray(params.calls)) {
				const inferred = writeActionOf(params);
				if (inferred !== "") {
					action = inferred;
					role = inferred === "rule" ? openspecWrite : OPENSPEC_ROLES[inferred];
				}
			}
			if (!role && action === "rule") role = openspecWrite;
			if (!role) {
				const candidates = writeActionCandidates(params);
				if (!action && candidates.length > 1) {
					return textResult("openspec: the call named no action and what it carries could mean " + candidates.join(" or ") + "; name the action you meant. It takes \"artifact\" (kind, with content), \"row\" (title and verify, with files or notes) and \"requirement\" (capability, heading and content). No command ran.", { refused: true, cliRuns: 0, actions: Object.keys(OPENSPEC_ROLES) });
				}
				if (params && Array.isArray(params.calls)) return openspecQuery.execute(_id, params, signal);
				return textResult("openspec: the call asks nothing this tool answers - give it action (one of " + Object.keys(OPENSPEC_ROLES).join(", ") + ") or a calls list of them" + (action === "" ? "." : ", not " + JSON.stringify(action) + ".") + " No command ran.", { refused: true, cliRuns: 0, actions: Object.keys(OPENSPEC_ROLES) });
			}
			return role.execute(_id, params, signal, _onUpdate, ctx);
		},
	};
	const tools = [openspecTool, agentFilesTool, pythonTool, findTool, agentRulesTool];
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
// (core.declarationShape over pi.getAllTools(), read in sessionToolInventory), so no argument name and no action
// word in the message is a copy a later change has to keep honest - and the copy that stood here named
// `row` for openspec_write, an argument that tool does not take. One exception is stated in the open rather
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
	{ work: "what a change holds and where it stands, and the verdict that an OpenSpec change or the whole tree still validates", tools: ["openspec"], replaces: "grep over openspec/ and the reading of tasks.md and specs/, and openspec validate through the shell with its quoting and its exit code read by hand" },
	// Row 3.1 of validate-stands-as-its-own-tool: the validate question is a kind of work of its own, because the route
	// it replaces is a command the run measured reaching for - 4 of the 6 shell runs of tool-answered questions were
	// `openspec validate` (session record 2026-11-09). The tool answers through the read tool's own glue.

	{ work: "which row is next, and the preflight before the first edit", tools: ["openspec_work"], replaces: "the openspec command line, and a guess read off tasks.md" },
	{ work: "a change's artifacts, its checklist rows and their close", tools: ["openspec_write", "openspec_close", "openspec_change"], replaces: "editing proposal.md and tasks.md by hand, and git add of what they write" },
	{ work: "the project root, its stores and the OpenSpec install", tools: ["openspec_project", "openspec_installed", "openspec_update"], replaces: "ls over openspec/ and the install files read by hand" },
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
	{ work: "writing one standing rule into a rules text", tools: ["agent_rules"], replaces: "the agent home's rules file appended by hand, and the openspec_write call that refuses the rule write" },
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

export function callCoverageReadingOf(
	calls: string[],
	input: { shapeText: string; pairs: { skill: string; calls: string[] }[]; bodyOf: (skill: string) => string },
): CallCoverageReading {
	const standing = new Map<string, string>();
	for (const span of standingCallSpansOf(String((input && input.shapeText) || ""))) {
		const named = String(span).match(/tools\.([a-z_]+)\x28/);
		if (named && !standing.has(named[1])) standing.set(named[1], span);
	}
	const stepSentences = new Map<string, string>();
	for (const group of SHELL_SEARCH_ROWS) {
		if (!group.search) continue;
		for (const tool of [group.search.nameTool, group.search.shapeTool]) {
			const name = String(tool || "");
			if (name !== "" && !stepSentences.has(name)) stepSentences.set(name, "the pointer a shell step travels with, for: " + group.work);
		}
	}
	if (!stepSentences.has("find_tool")) stepSentences.set("find_tool", "the sentence a shell step that found nothing travels with");
	const readings: { call: string; places: CallPlace[] }[] = [];
	const uncovered: string[] = [];
	for (const raw of calls || []) {
		const call = String(raw);
		if (call === "") continue;
		const places: CallPlace[] = [];
		if (standing.has(call)) places.push({ kind: "the standing text names the call", detail: standing.get(call) || "" });
		for (const group of TOOL_CATALOG) if (group.tools.includes(call)) places.push({ kind: "a catalog group the finding answer ranks from", detail: group.work });
		if (stepSentences.has(call)) places.push({ kind: "the words a step travels with", detail: stepSentences.get(call) || "" });
		for (const row of (input && input.pairs) || []) {
			if (!(row.calls || []).includes(call)) continue;
			const body = String((input && typeof input.bodyOf === "function" ? input.bodyOf(row.skill) : "") || "");
			if (new RegExp("\\b" + call + "\\b").test(body)) places.push({ kind: "the body of the skill whose procedure uses it", detail: row.skill });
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
// reach the openspec tools, and 5401 for "read a change's status and write its proposal, design and tasks". The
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
	// this way was dead for every openspec_*, agent_* and bg_* name the machine reports.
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


// Row 2.3 of one-finding-door-answers-a-wrong-or-missing-tool-call: a script that reaches for a tool name this
// process does not report is answered with the finding answer's own result for the name the run wrote - the one
// tool that fits, with the shape and the description its declaration carries, or the plain statement that no tool
// fits and the work goes to bash. The name is asked of the finding answer as the run wrote it: no near name is
// guessed, and the line names no tool the finding answer did not name. The same ground as the refusal answer -
// a script that got a call through before it faulted is passed as it arrived.
const SCRIPT_MISSING_TOOL_NAME = /tools\.([A-Za-z_][A-Za-z0-9_]*) does not exist/;

export function scriptMissingToolNameAdvice(deps: Deps) {
	return async function onToolResult(event: Record<string, unknown>): Promise<Record<string, unknown> | undefined> {
		if (!event || event.toolName !== "codemode" || !Array.isArray(event.content)) return undefined;
		const text = (event.content as unknown[]).map((block) => String((block as Record<string, unknown>) && ((block as Record<string, unknown>).text || (block as Record<string, unknown>).content) || "")).join("\n");
		if (!SCRIPT_DEAD_TEXT.test(text)) return undefined;
		const match = SCRIPT_MISSING_TOOL_NAME.exec(text);
		if (!match) return undefined;
		if (SCRIPT_TOOL_WORK_RAN.test(text)) return undefined;
		const name = String(match[1]);
		const inventory = typeof deps.sessionToolInventory === "function" ? deps.sessionToolInventory() : null;
		// The live reading carries each tool's own argument names, action words and description (activate: core.declarationShape
		// over pi.getAllTools()); the Deps type names only the three fields the counts need.
		const entries: CatalogEntry[] = inventory && Array.isArray(inventory.registered) ? (inventory.registered as unknown as CatalogEntry[]) : [];
		const answer = findingAnswerOf(entries, name);
		const line = "workbench: the script reached for " + name + ", a name this process does not report. " + (answer.refused || answer.text);
		deps.log("script missing tool name: " + name + " is not a name this process reports; the answer carries the finding result - " + (answer.tool !== "" ? answer.tool : answer.noFit === true ? "no tool fits and the work goes to bash" : "nothing guessed"));
		return { content: (event.content as unknown[]).slice().concat([{ type: "text", text: line }]) };
	};
}

// The sentence a repl session is handed at the start of its run, beside the notice every script-call session gets.
//
// It stands here rather than in the door's own declaration because the two routes do not meet. The workbench forces
// the whole system prompt (standing-prompt.js: `options.forceSystemPrompt = text`), so the tool list pi composes from
// each tool's `promptSnippet` (dist/core/system-prompt.js:89-90) never reaches the request - measured 2026-12-18, a
// repl session's transcript carried `<tools>(none)</tools>` while holding one callable tool, and two fresh sessions
// answered by writing the call as prose with no toolCall block in the transcript at all. A notice injected at run
// start is the route this machine already has for a fact only the process can state, so the call shape rides it.
// The shape is named here and denied in the same breath: `tools.<name>` is what a cell writes, and no tool of that
// name stands declared in the session.
export function replDoorNoticeText(): string {
	return "This session declares one tool: `codemode`. Every tool of the session is reached from inside a cell of it, written `await tools.<name>({ ...args })` - and a call of that shape sent as a tool of the session reaches nothing, because no tool of that name is declared here.";
}

export function modeNoticeText(
	reading: { ours: { name: string }[]; shown: { name: string }[]; hidden: CatalogEntry[]; foreign?: { name: string; declared?: boolean; args?: string[]; actionValues?: string[] | null }[]; dirs?: string[] },
	findingCall: FindingCallState,
	declaredNames: string[] = [],
): string {
	const names = Array.isArray(declaredNames) ? declaredNames.map((n) => String(n)) : [];
	const holds = names.includes(MODEL_SIDE_FINDING_CALL);
	// The clause names what the declared set holds now. Row 2.1 of the-notice-says-what-it-did-to-the-declared-set;
	// row 1.1 of the-machine-stops-counting-lengths-and-time took the tool counts out of the notice this clause sits in.
	const outcome = holds ? `This session's declared tools still name ${MODEL_SIDE_FINDING_CALL}.` : `This session's declared tools do not name ${MODEL_SIDE_FINDING_CALL}.`;
	// Row 2.1 of the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02 that the tool
	// catalog leaves the standing text (we take the tool catalog out of the rules entirely). The notice keeps the two
	// facts only this process can state: which state of the model-side finding call was measured, and - added beside
	// it by stepBoundSentence - the stop time a step that names none is given. The mode itself, the way to call a
	// tool and the way to find one stand in the machine rules text and in the script door's own declaration
	// (units/workbench/declaration-carrier.js); a shell step that found nothing names the finding answer back.
	// The measurement this row rests on stands from 2026-12-02: a script of this machine answered
	// "find_tool is not defined" for the bare call form and one tool for await tools.find_tool({ query }).
	return findingCallSentence(findingCall, outcome);
}

// Row 1.1 of the-notice-says-what-it-did-to-the-declared-set: the notice names which of these states it measured,
// because two different states used to print the same sentence.
export type FindingCallState = "withdrawn" | "refused" | "not-declared" | "kept-for-measurement";

function findingCallSentence(state: FindingCallState, outcome: string): string {
	switch (state) {
		case "withdrawn":
			return `The model-side finding call ${MODEL_SIDE_FINDING_CALL} was withdrawn from this session's declared tools, because every tool it would load is already callable from a script. ${outcome}`;
		case "refused":
			return `The model-side finding call ${MODEL_SIDE_FINDING_CALL} is still declared: this harness answers no call to change the declared set. ${outcome}`;
		case "not-declared":
			return `The model-side finding call ${MODEL_SIDE_FINDING_CALL} is not declared to this session: nothing had to be taken out. ${outcome}`;
		case "kept-for-measurement":
			return `The model-side finding call ${MODEL_SIDE_FINDING_CALL} is declared because WORKBENCH_KEEP_FINDING_CALL asked for it - the switch this machine carries for comparing the two routes. ${outcome}`;
		default:
			return `The model-side finding call ${MODEL_SIDE_FINDING_CALL} stands as this harness reported it. ${outcome}`;
	}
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

// Row 3.3, applied on every run of such a session: a resumed session restores the declared set its own transcript
// carries, so the finding call comes back and is taken out again rather than remembered as gone.
function withdrawModelSideFindingCall(deps: Deps): FindingCallState {
	const inv = deps.sessionToolInventory();
	if (!inv || !inv.declared || !inv.declared.includes(MODEL_SIDE_FINDING_CALL)) return "not-declared";
	if (deps.keepModelSideFindingCall) {
		deps.log(`codemode-mode-notice: ${MODEL_SIDE_FINDING_CALL} is kept declared because WORKBENCH_KEEP_FINDING_CALL asks for it - the switch exists to compare the two routes to a tool a session is not shown; an ordinary run leaves it unset`);
		return "kept-for-measurement";
	}
	const kept = inv.declared.filter((n: string) => n !== MODEL_SIDE_FINDING_CALL);
	if (!deps.setDeclaredTools(kept)) {
		deps.log(`codemode-mode-notice: the harness declares ${MODEL_SIDE_FINDING_CALL} to a ${SCRIPT_ONLY_MODE} session and answers no setActiveTools, so the declared set stands as it is`);
		return "refused";
	}
	deps.log(`codemode-mode-notice: ${MODEL_SIDE_FINDING_CALL} was withdrawn from the declared tools of a ${SCRIPT_ONLY_MODE} session; every tool it loads is callable from a script`);
	return "withdrawn";
}

// The other half of the same move, on the repl side: the door is put into the set the harness declares.
//
// Under `only` the declared name comes from pi's own codemode extension, which registers the tool and leaves it
// standing - and the installer takes that extension out of the session while the mode is repl (the `-builtin:codemode`
// entry), which is what makes the workbench's door the session's script door. Registering a tool is not the same as
// declaring it: measured 2026-12-18, four repl sessions carried one system record whose `toolsAdded` named 23 tools -
// read, bash, edit, write, grep, find, ls and the extensions' ones - and `codemode` stood in none of them, which is
// the set the model is actually handed. The door was registered, its description was read out of it, the notice ran,
// and there was nothing for a model to call: every session answered in prose and no REPL child ever started. So the
// workbench puts its own door into the declared set, by the same call and with the same answer on a host that
// refuses it as the withdrawal above already uses.
function declareReplDoor(deps: Deps): boolean {
	const inv = deps.sessionToolInventory();
	if (!inv || !Array.isArray(inv.declared)) {
		deps.log(`repl-door-declared: the harness answers no tool inventory, so the door could not be read and the declared set stands as it is`);
		return false;
	}
	if (inv.declared.includes(KEEP_DECLARED)) return true;
	if (!deps.setDeclaredTools((inv.declared as string[]).concat([KEEP_DECLARED]))) {
		deps.log(`repl-door-declared: this harness answers no setActiveTools, so the workbench cannot put its own door into the declared set and the session is left without a callable script door`);
		return false;
	}
	// Read the set back after the call rather than trusting the answer. The harness reports success for a name it drops -
	// setActiveToolsByName documents "only tools in the registry can be enabled" and ignores the rest - and a session
	// with no callable door looks like a model that answers in prose, which is nothing the journal would carry on its own.
	// 2026-12-18 the success line stood in the journal while the session's own record of its tools named 23 tools and no
	// door; the read-back is what turned that into a named fact instead of a guess.
	const after = deps.sessionToolInventory();
	const list = after && Array.isArray(after.declared) ? (after.declared as string[]) : [];
	deps.log(
		list.includes(KEEP_DECLARED)
			? `repl-door-declared: ${KEEP_DECLARED} stands in the declared tools of this repl session, read back after the call from a set of ${inv.declared.length}`
			: `repl-door-declared: the harness took the call and dropped ${KEEP_DECLARED} - the declared set holds ${list.length} name(s) and no door, so this session has no script door to call`,
	);
	return true;
}

// Whether this session's harness keeps a declared name out of what the model is shown. pi's own rule, not a
// name table kept here: in mode "only" its loadout hides the callable tools of direct exposure that stand in the
// declared list (prepareCodemodeLoadout, dist/extensions/codemode/tool.js near line 284), so the declared list
// answers "was this call offered to the model" only together with the exposure the host records for the name.
// The two modes in which a run writes its calls from a script, and so the boundary below answers: under `only`
// pi's built-in door carries the calls and under `repl` the workbench's own does. Both take the session's direct
// declarations out of the request, and in both a call written as text is a call that runs nothing. Measured
// 2026-12-18, three fresh repl sessions wrote `tools.bash`, `tools.codemode` and a cell for 6*7 as text with no
// toolCall block in the transcript and nothing answered any of them: the correction written for exactly this
// shape stood behind `mode !== "only"`, and a repl session never reached it.
function writesCallsFromScript(deps: Deps): boolean {
	const mode = deps.sessionMode();
	return mode === "only" || mode === "repl";
}

function nameHiddenFromModel(deps: Deps, name: string): boolean {
	if (!writesCallsFromScript(deps)) return false;
	// Under repl the hiding is this extension's own: the carrier keeps one declaration standing and every other
	// one leaves the request (units/workbench/declaration-carrier.js, KEEP_DECLARED). The exposure reading below
	// is pi's built-in door's rule and says nothing about a name this extension hid itself, so under repl the
	// answer is that one standing name and no other.
	if (deps.sessionMode() === "repl") return String(name || "").trim() !== KEEP_DECLARED;
	const inv = deps.sessionToolInventory();
	if (!inv || !Array.isArray(inv.registered)) return false;
	for (const entry of inv.registered) {
		if (String(entry.name) !== name) continue;
		return String(entry.exposure) === "direct";
	}
	return false;
}

// Rows 1.1-1.4 of unexecuted-calls-are-carried-back-in-the-run. A run of a codemode-only session that writes its whole
// tool call as text ends today with the reader told about it and the agent told afterwards. The turn boundary pi offers
// is earlier: the finalized assistant message is already there, and the decision whether the run continues is still
// open, so the correction is handed to the model in the same run and one further provider request is asked for.
//
// The trigger is narrow on purpose: a message that is nothing but harness call markup, which is the bridge's own rule
// (harnessCallIsWhole in internal/ui/telegram/bot.go). Prose that quotes markup is the model answering, not asking, and
// it stays with the line the bridge writes beside an answer. Only names the script of this session can actually reach
// are corrected with a form; a name it cannot reach is left to the bridge's ending, because an invented form is the
// failure commit 1ac0616 closed on the Go side.
const HARNESS_CALL_OPEN = "<tool_call>";
const HARNESS_CALL_CLOSE = "</tool_call>";
// The same shape the bridge reads the name from (internal/contract/run_ending.go harnessCallFuncName).
const HARNESS_CALL_FUNC_NAME = /<function\s*(?:[=:]\s*([A-Za-z0-9_.\-]+)|name\s*=\s*"([^"]+)")/i;
// What a codemode script reaches without this repository registering anything: the four names the bridge's own
// codemodeCarriesToolName answers true for.
const PI_SCRIPT_TOOLS = ["read", "write", "edit", "bash"];

function assistantTextOf(message: any): string {
	if (!message) return "";
	if (typeof message === "string") return message;
	const blocks = Array.isArray(message.content) ? message.content : [];
	return blocks.filter((b: any) => b && b.type === "text" && typeof b.text === "string").map((b: any) => b.text).join("\n");
}

// The bridge's harnessCallStripTags, in TypeScript: from <tool_call> to its </tool_call> inclusive, and an
// opener with no closer swallows the rest of the text.
function stripHarnessCallBlocks(text: string): string {
	let out = "";
	let rest = text;
	for (;;) {
		const start = rest.indexOf(HARNESS_CALL_OPEN);
		if (start < 0) return out + rest;
		out += rest.slice(0, start);
		const end = rest.indexOf(HARNESS_CALL_CLOSE, start);
		if (end < 0) return out;
		rest = rest.slice(start + end + HARNESS_CALL_CLOSE.length);
	}
}

function isWholeWrittenCall(text: string): boolean {
	if (!text.includes(HARNESS_CALL_OPEN) || !text.includes("<function=")) return false;
	return stripHarnessCallBlocks(text).trim() === "";
}

function writtenCallName(text: string): string {
	const found = HARNESS_CALL_FUNC_NAME.exec(text);
	if (!found) return "";
	for (const group of found.slice(1)) {
		const trimmed = String(group || "").trim();
		if (trimmed !== "") return trimmed;
	}
	return "";
}

// protocol.go's nestedToolScriptName, in TypeScript: the underscores after the tools prefix belong to the shape, not
// to the name, and a prefix that was never followed by one gets no claim about a form at all.
export function nestedInnerToolName(name: string): string {
	const trimmed = String(name || "").trim();
	if (!trimmed.startsWith("tools")) return "";
	const rest = trimmed.slice("tools".length);
	// Both separators a call of this shape is written with. The bridge's protocol spells it with underscores
	// (protocol.go's nestedToolScriptName, the shape the tests below were written against), and both codemode doors
	// spell it with a dot - `await tools.<name>(args)` in pi's built-in description and in this repository's repl
	// door alike. Measured 2026-12-18, three fresh repl sessions wrote `tools.bash` and the reading answered that
	// the session declares no tool of that name, while `bash` is one of the four a script reaches without anything
	// being registered here: a separator the reading did not strip turned a name it could answer into a name it
	// could not. A separator that was never followed by a name still gets no claim about a form.
	const inner = rest.replace(/^[_.]+/, "");
	if (inner === rest || inner === "" || /[\s"']/.test(inner)) return "";
	return inner;
}

function scriptNameLists(deps: Deps): { ours: string[]; shown: string[] } | null {
	const reading = surfaceReading(deps);
	if (!reading) return null;
	const nameOf = (entry: any) => (entry && typeof entry.name === "string" ? entry.name : String(entry));
	return { ours: reading.ours.map(nameOf), shown: reading.shown.map(nameOf) };
}

// The name a script of this session can reach, and the form that reaches it: pi's own four, or one of the tools this
// extension registered and the mode keeps hidden. Nothing else gets a form offered to it.
function scriptFormFor(names: { ours: string[] } | null, name: string): string {
	const inner = nestedInnerToolName(name);
	const bare = inner === "" ? String(name || "").trim() : "";
	const candidates = [inner, bare].filter((n) => n !== "");
	for (const candidate of candidates) {
		if (PI_SCRIPT_TOOLS.includes(candidate)) return "tools." + candidate + "({ ... })";
		if (names && names.ours.includes(candidate)) return "tools." + candidate + "({ ... })";
	}
	return "";
}

// Row 1.3 and 1.4 of the same change: how far the boundary may go. pi's own docs warn that an unconditional
// continuation request is re-evaluated after the next response and can loop, so the correction carries a bound - two
// asks for one run, and a name already corrected is refused before the bound is spent, because the first message
// already named the exact form. The bound is per run, not per session: measured 2026-11-18 one session wrote three such
// calls in a row, which is three runs of one process, and a session-long counter would let the first run spend it.
// Row 1.4: each ask writes one line, so the number of endings repaired inside a run is read from the journal.
export function writtenCallCorrection(deps: Deps, activeNames: () => string[] = () => []) {
	const bound = { asked: 0, names: [] as string[] };
	// Row 2.1, read live from a nested pi of this project: the message that ends a run without a tool call is never
	// seen by turn_end, because pi dispatches that boundary from the loop's finishTurn (dist/core/agent-session.js,
	// _dispatchTurnEndBoundary near line 569) and the ending this change answers does not pass through it.
	// agent_before_settle does fire there (near line 1636), and its event carries outcome and no message - so the
	// finalized assistant text is captured at message_end and read back at that boundary.
	let carried: { text: string; turnIndex: number } | null = null;
	const onMessageEnd = async function onMessageEnd(event: any): Promise<undefined> {
		if (!writesCallsFromScript(deps)) return undefined;
		const message = event && event.message;
		if (message && message.role === "assistant") carried = { text: assistantTextOf(message), turnIndex: Number(event.turnIndex ?? -1) };
		else carried = null;
		return undefined;
	};
	async function decide(text: string, turnIndex: number, entriesRaw: unknown, outcome: string, boundary: string): Promise<Record<string, unknown> | undefined> {
		if (outcome !== "completed") return undefined;
		if (!isWholeWrittenCall(text)) return undefined;
		const asked = writtenCallName(text);
		if (asked === "") return undefined;
		const names = scriptNameLists(deps);
		// A name the model is shown as a call of its own is left to the ending the bridge writes: sending such a call
		// into a script would be the wrong correction on purpose. The reading is pi's own list of declared tools, not
		// this extension's filtered subset - codemode and the finding call are declared in this mode and are not ours,
		// and the fixture once handed a written codemode call a correction because only the filtered subset was asked.
		// A name the harness hides from the model is not that case: it stands on the declared list while the prompt
		// carries it nowhere (nameHiddenFromModel), so nothing was offered and the written text is the whole ask
		// (row 1.1 of a-written-call-to-a-hidden-tool-name-is-corrected-in-the-run, measured at 2026-11-19 02:43:55).
		if (activeNames().includes(asked) && !nameHiddenFromModel(deps, asked)) return undefined;
		if (bound.names.includes(asked)) return undefined;
		if (bound.asked >= 2) return undefined;
		bound.names.push(asked);
		bound.asked += 1;
		const form = scriptFormFor(names, asked);
		const head = "Your last message was a tool call written as text: " + asked + ". Nothing ran, and no call of that name is offered to a model of this session. ";
		const body = form !== ""
			? head + "In this mode the call belongs inside a codemode script, as " + form + ". Make that call now, or write the answer the reader is waiting for."
			: head +
			  (nestedInnerToolName(asked) !== ""
					? "The shape tools_<name> says how a codemode script addresses a tool; this session's script declares no tool of that inner name, and no form is being claimed for it. "
					: "This session's script declares no tool of that name, and no form is being claimed for it. ") +
			  "From inside a codemode script, await tools.find_tool({ query }) answers the tool that fits the work asked, with its arguments, its action words and what it does. Ask there, then make the call, or write the answer the reader is waiting for.";
		deps.log(
			// The boundary the correction answers is named because pi fires both of them, and which one a
			// given ending reached is the thing a later reading asks of the journal (row 2.1 measured the live process
			// answering at turn where the first reading expected settle).
			"written-call-caught: turn=" + String(turnIndex) + " boundary=" + boundary + " name=" + asked + " form=" + (form !== "" ? form : "none") + " attempt=" + bound.asked,
		);
		return {
			entries: (Array.isArray(entriesRaw) ? (entriesRaw as unknown[]).slice() : []).concat([
				{
					type: "custom_message",
					customType: "written-call-correction",
					content: body,
					display: false,
					details: { asked: asked, form: form, turn: turnIndex },
				},
			]),
			continue: true,
		};
	}
	const onTurnEnd = async function onTurnEnd(event: any): Promise<Record<string, unknown> | undefined> {
		// Row 1.2's live defect: the mode is asked when the event arrives, not when the extension is loaded.
		// Gating registration on the activation-time read measured wrong on 2026-11-18 - three probes of this
		// project's own pi process printed the mode notice (which asks at run start) and never a correction.
		if (!writesCallsFromScript(deps)) return undefined;
		if (!event) return undefined;
		// A turn that ran a call has nothing to correct: the model asked, and the harness heard it.
		if (Array.isArray(event.toolResults) && event.toolResults.length > 0) return undefined;
		const out = await decide(assistantTextOf(event.message), Number(event.turnIndex ?? -1), event.entries, String(event.outcome ?? "completed"), "turn");
		if (out) carried = null;
		return out;
	};
	const onBeforeSettle = async function onBeforeSettle(event: any): Promise<Record<string, unknown> | undefined> {
		if (!writesCallsFromScript(deps)) return undefined;
		if (!carried) return undefined;
		const out = await decide(carried.text, carried.turnIndex, event && event.entries, String((event && event.outcome) || "completed"), "settle");
		carried = null;
		return out;
	};
	return {
		onTurnEnd,
		onBeforeSettle,
		onMessageEnd,
		// The bound belongs to one run, not to the session: pi starts a run for each prompt of the reader, and the
		// three written calls measured 2026-11-18 stood in three runs of one process, so a session-long counter would
		// let the first run spend what the next one is owed. The carried message belongs to a run too.
		reset: (): void => {
			bound.asked = 0;
			bound.names = [];
			carried = null;
		},
	};
}

// Row 1.4 of the-doors-write-whole-refuse-unknown-ground-and-stop-in-time: the stop time the machine gives a
// step that names none is quoted from the setting that applies it, beside the answer a step that reached it gets,
// in the text the run is handed before it plans anything. No number is invented here.
function stepBoundSentence(deps: Deps): string {
	return "\nA step with no stop time is given " + deps.shellBoundSeconds + " s; a step the bound stopped answers as cut and is split, and a step known to outlive it goes to a background run.";
}

export function codemodeModeNotice(deps: Deps, work: WorkState) {
	return async function onRunStart(): Promise<Record<string, unknown> | undefined> {
		// Row 2.2 of a-repl-door-the-codemode-block-names: the notice reads the value repl too - the REPL door makes
		// every tool callable from a script, so the session's mode is reported from it as it stands.
		const mode = deps.sessionMode();
		if (mode !== "only" && mode !== "repl") return undefined;
		// The withdrawal first: the clause the notice carries then states the declared set as it now stands.
		const findingCall = withdrawModelSideFindingCall(deps);
		// Under repl the door is this extension's own and no built-in stands in its place, so the declared set is
		// read and the door is put into it before anything asks the model to call it.
		if (mode === "repl") declareReplDoor(deps);
		const declaredAfter = (deps.sessionToolInventory() || { declared: [] }).declared || [];
		if (work.modeNoticed) return undefined;
		const reading = surfaceReading(deps);
		if (!reading) return undefined;
		work.modeNoticed = true;
		const reportedMode = mode === "repl" ? "repl" : SCRIPT_ONLY_MODE;
		deps.log(`codemode-mode-notice: a ${reportedMode} session was handed its mode with ${reading.ours.length} tool names and the counts ${reading.ours.length}/${reading.shown.length}/${reading.hidden.length}, plus ${reading.foreign.length} registered by other extensions, ${reading.foreign.filter((t) => t.declared).length} of them declared to this session: ${(reading.foreign || []).map((t) => t.name).join(", ") || "none"}`);
		// Row 2.2 of a-repl-door-the-codemode-block-names, carried forward: the repl notice leads with the call shape
		// this session's one declared tool asks for, because under repl the door is the whole surface and the sentence
		// that names it has nowhere else to stand - the system prompt is forced whole and carries no tool list.
		const callShape = mode === "repl" ? replDoorNoticeText() + "\n" : "";
		return {
			message: {
				customType: "codemode-mode-notice",
				content: callShape + modeNoticeText(reading, findingCall, declaredAfter) + stepBoundSentence(deps),
				display: false,
				details: { mode: reportedMode, registered: reading.ours.length, declared: reading.shown.length, hidden: reading.hidden.length, finding_call_state: findingCall, finding_call_withdrawn: findingCall === "withdrawn" },
			},
		};
	};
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
const SKILL_SELECTION_MARK = "Skills in play for this session:";
const PIPELINE_SKILLS = ["openspec-entry"];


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

export function skillSelectionOf(deps: Deps, dir: string): { carrying: string[]; because: string } {
	const where = locateRoot(deps, dir);
	if (where.reason !== "") return { carrying: [], because: "this session stands where it holds no OpenSpec root of its own" };
	const open = activeChanges(deps, where.root);
	if (!open.length) return { carrying: [], because: "no change is open in " + where.root };
	return { carrying: PIPELINE_SKILLS, because: "an active change stands in " + where.root + ": " + open[0] };
}

export function skillSelectionSection(deps: Deps, _work?: WorkState) {
	return async function onRunStart(event: any, ctx: any): Promise<void> {
		const options = event && event.systemPromptOptions;
		const sections = options && options.sections;
		if (!sections || typeof sections.skills !== "string" || sections.skills.trim() === "") {
			deps.log("skill-selection: the run hands no skills section, so the choice of skills is not stated to this run");
			return;
		}
		const chosen = skillSelectionOf(deps, (ctx && ctx.cwd) || deps.cwd());
		const said = chosen.carrying.length ? chosen.carrying.join(" and ") + " - " + chosen.because : "none - " + chosen.because;
		// pi patches the section that changed and keeps the rest of the prompt the model already carries, so a section
		// this extension rewrote at an earlier run can arrive already holding its line: the mark is cut before it is
		// restated, so a session is told once per run rather than once per run plus every run before it.
		const base = String(sections.skills);
		const at = base.indexOf(SKILL_SELECTION_MARK);
		const kept = (at >= 0 ? base.slice(0, at) : base).replace(/\s+$/, "");
		sections.skills = kept + "\n" + SKILL_SELECTION_MARK + " " + said + ". The rest of the list stands for the moment its own description names.";
		deps.log("skill-selection: " + (chosen.carrying.length ? chosen.carrying.join(", ") : "none") + " - " + chosen.because);
				// Row 1.6 of rules-are-complied-with-and-reconciled-at-every-boundary (the reader's word of 2026-11-30:
		// "we give up on triggers"): no situation is computed for a skill and no body of one is carried
		// into the run. Row 1.7 of the same change stands in its place - the reader's own rules text names a skill
		// by name, the run is told which names its rules carry, and the body stays in the file the run opens when
		// its own description names the moment.
		const skillDirs = [join(deps.agentHome(), "skills"), join(deps.sourceRoot(), "skills"), join(deps.agentHome(), "packages", "pi-workbench", "skills")];
		const heldSkills = skillsListedFor(deps, skillDirs);
		const named = ruleNamedSkillsOf(rulesReading(deps).text, heldSkills);
		sections.skills += "\n" + SKILL_RULE_SECTION_MARK + " " + (named.length
			? named.map((skill: { name: string }) => skill.name).join(", ") + " - named by a rule of the rules text this run works under, opened by the run when its own description names the moment; no body is carried."
			: "none - the rules text this run works under names no skill by name.");
		deps.log("skill-rules: " + (named.length ? named.map((skill: { name: string }) => skill.name).join(", ") : "none") + " named by a rule of the reader's rules text");
		// Row 3.3 of the-rule-the-readers-word-is-written-by-its-own-tool: the same reading states a rule that
		// names a skill this machine does not hold - with the path a declared package gives when one carries it.
		const agentHome = deps.agentHome();
		const machineText = readTextOr(deps, join(agentHome, "MACHINE_RULES.md"));
		const dangling = ruleSkillsDanglingOf([
			{ path: join(agentHome, "RULES.md"), text: rulesReading(deps).text },
			{ path: join(agentHome, "MACHINE_RULES.md"), text: machineText },
		], heldSkills, declaredPackageSkills(deps));
		sections.skills += "\n" + SKILL_RULE_DANGLING_MARK + " " + (dangling.length
			? dangling.map((entry: { name: string; path: string; rulesText: string }) => entry.name + " (" + (entry.path !== "" ? entry.path : "no skill file the machine holds") + ", named in " + entry.rulesText + ")").join("; ")
			: "no rule names a skill the machine does not hold");
		deps.log("skill-rules: " + (dangling.length ? dangling.map((entry: { name: string }) => entry.name).join(", ") + " named by a rule with no skill the machine holds" : "no rule names a skill the machine does not hold"));
	};
}
// The longest directory path shared by every recorded source. For a one-line record that is the directory of that
// one source, and the answer says so by naming the path it checked: the point is not a tidy repository root, it is
// a path the reader can cd into, or an honest statement that it is not there.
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

/**
 * The shell pointer (change the-openspec-skills-call-the-tools-not-the-shell).
 *
 * The six generated openspec-* skills name the CLI 110 times, 84 of them questions the tools here answer;
 * a measurement window of 130 tool calls still held 6 shell runs of those same questions (openspec-core.js,
 * the LEAK_COVERED table, carries the numbers). The skills cannot be edited - they are regenerated by
 * "openspec update" - so the pointer lives here. Row 1.4 of guards-declare-instead-of-refusing moved it off
 * pi's blocking half of tool_call onto the channel beside a call that ran: the reader's word of 2026-11-20 is
 * that this side does not stop a tool call, and a shell run of an OpenSpec question means the declaration of
 * the tools did not reach the run that wrote the shell line. The advice - the exact call to make instead -
 * travels with the result, and one journal line stands per event.
 *
 * Removing the block also removes the damage the block did on its own: measured 2026-11-18 at call 3167 of
 * one session, "openspec validate ... && git commit -q -F /tmp/msg.txt" was refused and the commit went with
 * the line without a word. A line that runs loses nothing.
 */
export function shellPointer(deps: Deps, pointers: Map<string, string>) {
	return async function onToolCall(event: any): Promise<unknown> {
		if (!isShellStep(event)) return undefined;
		const command = event.input && typeof event.input.command === "string" ? event.input.command : "";
		const leak = core.shellLeak(command);
		if (!leak) return undefined;
		const advice =
			"openspec " + leak.verb + " is a question the openspec tool answers. Make this call instead: " + leak.callText +
			" This shell line ran as it was written, with whatever stood chained to it; nothing was stopped with it.";
		if (event && typeof event.toolCallId === "string" && event.toolCallId) {
			if (pointers.size >= 256) pointers.clear();
			pointers.set(event.toolCallId, advice);
		}
		deps.log("openspec-pointer: a shell run of openspec " + leak.verb + " ran; the call that asks the same question is " + leak.callText + " and travels with the result");
		return undefined;
	};
}

/**
 * A row ticked by hand meets the closer first (2026-11-12, the reader's "why write instead of the openspec tools").
 *
 * Measured that day over three transcripts: 16 `edit` calls ticked rows of `tasks.md` while `openspec_close`
 * was called 9 times - and every hand tick is a closed row with no evidence under it, which is the exact defect
 * the closer was built to refuse. The shell leak of the same family (an `openspec` command in a shell) has had a
 * pointer since change 6; the edit path had nothing, because the census only looked at the shell.
 *
 * Row 1.4 of guards-declare-instead-of-refusing read this guard against the reader rule of 2026-11-20 and it
 * stayed a refusal, for the reason the row states: what it demands - the evidence a closed row carries - is
 * something the very same call can carry, through openspec_close. What was taken out is the second chance
 * of a byte-identical repeat: a repeat of a tick with no evidence is the same defect asked twice, and letting
 * it through on the second ask is the shape the reader named as wrong. The refusal says the requirement, so the
 * run answers it in the call rather than by insisting.
 */
/** The marker guard, standing with the shell pointer and the row-tick guard: a writing tool whose text still
 *  carries the escape a template literal leaves behind is answered before the tool runs, and each such event
 *  leaves one journal line. The shape list and the wording of the refusal live with the other writing rules, in
 *  openspec-core.js, so the guard, the tool and the tests read one table and cannot name different arguments.
 *  One deliberate difference from the two guards beside it: an identical repeat is answered the same way rather
 *  than let through. For a shell line a repeat means the agent insists on a question the tool could answer; for a
 *  write the repeat would write the leak, which is the thing being refused. A false refusal is answered by
 *  changing the text - the shape quoted inside backticks is documentation of it, and the archived session
 *  analysis writes it that way - so the guard still costs one call and cannot wedge a run.
 *
 *  A shell line is not read here on purpose: splitting one line into its commands is what the archived change's
 *  row on chained shell lines showed to be unreliable, and a shape inside a commit message wants a different fix
 *  (the message is not a file this machine writes).
 */
export function markerGuard(deps: Deps) {
	return async function onWriteCall(event: any): Promise<unknown> {
		const name = String((event && event.toolName) || "");
		if (name !== "openspec") return undefined;
		// The host hands a tool call's arguments in `input`; `args` is what the wiring fixtures of this repository
		// send. Reading either keeps the guard from silently doing nothing when one of the two shapes changes.
		const input = (event && (event.input || event.args)) || {};
		const hit = core.markerInParams(name, input);
		if (!hit) return undefined;
		deps.log(
			"openspec-marker: " + name + " refused before the file; " + hit.piece + " carries " + hit.where.shape +
			" at line " + hit.where.line + ", character " + hit.where.character + " of the text (" + hit.where.sighted + ")"
		);
		return { block: true, reason: hit.text };
	};
}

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
export function rowTickGuard(deps: Deps) {
	const TICK_TOOLS = ["edit", "multiedit", "multi_edit", "write", "create_file", "write_file", "str_replace"];
	return async function onTick(event: any): Promise<unknown> {
		const name = String((event && event.toolName) || "").toLowerCase();
		if (!TICK_TOOLS.includes(name)) return undefined;
		const input = (event && event.input) || {};
		const rawPath = String(input.path || input.file_path || input.filePath || "");
		if (rawPath === "" || core.activeTasksChange(rawPath) === null) return undefined;
		const where = isAbsolute(rawPath) ? rawPath : resolve(deps.cwd(), rawPath);
		let disk: string | null = null;
		try {
			disk = deps.readFile(where);
		} catch {
			disk = null;
		}
		const hit = core.handTickedRows({ toolName: name, input: { ...input, path: where } }, disk);
		if (!hit) return undefined;
		const ids = hit.ticks.map((t: any) => t.id);
		const lines = hit.ticks.map((t: any) =>
			"  - " + t.id + ": " + t.title.slice(0, 80) +
			" - open in the checklist, and this call would tick it by hand"
		);
		const one = hit.ticks[0];
		deps.log("openspec-rowtick: a hand tick of row(s) " + ids.join(", ") + " of " + hit.change + " was refused; the closer is openspec_close");
		return {
			block: true,
			reason:
				"A row of an OpenSpec change closes with its evidence, and this call ticks the box without carrying any, so nothing ran. " +
				"It came to close, by hand, " + hit.ticks.length + " row(s) of " + hit.change + ":\n" + lines.join("\n") +
				"\nMake this call instead: openspec_close { change: " + JSON.stringify(hit.change) + ", row: " + JSON.stringify(one.id) +
				", evidence: \"<what you measured>\" } - it ticks the row and writes the evidence under it, in the shape this repository already uses."
				+ (hit.ticks.length > 1 ? " (one call per row, so each row keeps its own evidence)" : "") +
				" The file stays yours to edit: prose, a new row, a retitle all pass untouched. A hand tick with no evidence under it is refused every time it is asked, and the call above is the one that carries the evidence."
		};
	};
}

// The artifact half of the writing tool: the four artifacts of one change, each at the path the project's layout
// names, from content the call carries. It reads what the rules need before asking the pure writer - the
// capabilities the project holds (the directory names under openspec/specs/) and this change's checklist, whose
// counts come back with the answer - and it writes only after the guard on the path has passed. A refusal writes
// no byte: every return before the writeFile line leaves the disk as it was.
// Row 1.2 of the-workbench-tools-take-the-shape-they-name: a call whose arguments can mean exactly one action
// is taken without the action named. A call whose arguments could mean two are not guessed - the dispatch in
// openspec_write refuses them, and writeActionCandidates below is what the refusal names.
function writeActionCandidates(params: Record<string, unknown>): string[] {
	const carried = (key: string) => params[key] !== undefined && String(params[key] || "").trim() !== "";
	const shapes: string[] = [];
	if (carried("kind") && carried("content")) shapes.push("artifact");
	if ((carried("title") && carried("verify")) || carried("files") || carried("notes")) shapes.push("row");
	if (carried("file") && carried("rule")) shapes.push("rule");
	if (carried("heading") && carried("content")) shapes.push("requirement");
	return shapes;
}

function writeActionOf(params: Record<string, unknown>): string {
	const named = String(params.action || "").trim();
	if (named !== "") return named;
	const shapes = writeActionCandidates(params);
	return shapes.length === 1 ? shapes[0] : "";
}

// The reading that follows every write to a change artifact (row 1.2 of
// change-artifacts-are-written-by-the-tools-that-own-them): the file is read back and compared with the text it
// carried before the write. A collapse is raised from the version the repository history holds and reported as an
// incident naming the file and what went missing; the extension never retypes an artifact from memory, and where the
// history holds nothing it says that instead of restoring something.
async function artifactWriteGuard(deps: Deps, root: string, file: string, rel: string, kind: string, before: string): Promise<string[]> {
	let after = "";
	try { after = deps.readFile(file); } catch { after = ""; }
	const problem = core.artifactCollapseOf(kind, before, after) as { lost: string[] };
	if (!problem.lost.length) return [];
	const gitRel = relative(root, file);
	const lines = ["incident: " + rel + " lost " + problem.lost.join("; ") + " after this write."];
	const search = await deps.runProgram(["git", "log", "-1", "--format=%H", "--", gitRel], deps.callTimeoutMs, undefined, root);
	const hash = search.code === 0 ? String(search.stdout || "").trim().split("\n")[0] : "";
	if (!/^[0-9a-f]{7,40}$/.test(hash)) {
		lines.push("no history version of " + gitRel + " was found in this repository, so nothing was restored: the file stands as this write left it, and the version to raise it from is the reader's to name.");
		deps.log("openspec-collapse: " + rel + " lost " + problem.lost.join("; ") + "; no history version found");
		return lines;
	}
	const held = await deps.runProgram(["git", "show", hash + ":" + gitRel], deps.callTimeoutMs, undefined, root);
	if (held.code !== 0 || String(held.stdout || "").trim() === "") {
		lines.push("no history version of " + gitRel + " was readable at " + hash + ", so nothing was restored: the file stands as this write left it.");
		deps.log("openspec-collapse: " + rel + " lost " + problem.lost.join("; ") + "; " + hash + " unreadable");
		return lines;
	}
	deps.writeFile(file, String(held.stdout));
	lines.push("restored from the history version " + hash + " of " + gitRel + "; the artifact was not retyped.");
	deps.log("openspec-collapse: " + rel + " restored from " + hash);
	return lines;
}

// Row 1.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the standing-rule write is one body that the
// rules tool reaches, so the guards stand in one place. Row 1.2 closed the old action with a refusal naming
// agent_rules, and row 2.1 moved the texts that pointed at that action. The tool name travels into every
// refusal, so an answer says which tool spoke.
async function rulesWriteAnswer(deps: Deps, work: WorkState, params: Record<string, unknown>, toolName: string) {
		// Row 1.3 of the-rules-tool-writes-to-a-named-place: the call names its place by target - machine, user
		// or project - and the file is derived from it. A file argument is refused, not mapped: one shape for one
		// thing (the reader's word of 2026-12-05).
		const ruleText = String(params.rule || "").trim();
		if (ruleText === "") return textResult(toolName + ": the write needs the sentence to write - pass rule. Nothing was written.", { refused: true, wrote: false, missing: "rule" });
		// The reader's word of 2026-12-12: «let all rules be written in English». A rule line carrying non-Latin
		// script is refused at the write, before a byte stands: the rules texts are English, and the vocabulary that
		// matches a rule to a step is English words, so a non-English line names nothing and the reminder never reaches it.
		if (carriesNonLatinScript(ruleText)) return textResult(toolName + ": a rule line is written in English - the rule this call would write carries non-Latin script (Cyrillic, the Japanese syllabaries, CJK, Arabic or Hangul) and is refused. Name the rule in English. Nothing was written.", { refused: true, wrote: false, missing: "english" });
		const legacyFile = String(params.file || "").trim();
		const target = String(params.target || "").trim();
		const pathArg = String(params.path || "").trim();
		const liveRules = liveRulesPathOf(deps);
		const machineText = machineRulesPathOf(deps);
		if (legacyFile !== "") return textResult(toolName + ": the write names its place by target, not by a file path - the reader's word of 2026-12-05. The places are machine (the machine's own rules text at " + machineText + "), user (the reader's rules text at " + liveRules + ") and project (the AGENTS.md of the project, named by an optional path when the working root holds several). Pass target with rule. Nothing was written.", { refused: true, wrote: false, missing: "target" });
		let ruleFile = "";
		if (target === "machine" || target === "user") {
			if (pathArg !== "") return textResult(toolName + ": the path argument works for the project's place alone - it names which project under the working root a rule belongs to when that root holds several. The " + target + " place stands at " + (target === "machine" ? machineText : liveRules) + " and needs no path. Nothing was written.", { refused: true, wrote: false, missing: "path" });
			ruleFile = target === "machine" ? machineText : liveRules;
		} else if (target === "project") {
			const dir = pathArg === "" ? deps.cwd() : (pathArg.startsWith("/") ? pathArg : join(deps.cwd(), pathArg));
			if (pathArg !== "" && !deps.existsDir(dir)) return textResult(toolName + ": the path names no existing directory - " + dir + " is not a directory this machine holds, and the write mints no directory for a path. Name a project the root already holds, or leave the path out for the working directory. Nothing was written.", { refused: true, wrote: false, missing: "path" });
			ruleFile = join(dir, "AGENTS.md");
		} else {
			return textResult(toolName + ": the write names its place by target - machine (the machine's own rules text at " + machineText + "), user (the reader's rules text at " + liveRules + ") or project (the AGENTS.md of the project under the working directory, or under a path naming one of the projects the root holds). Got " + JSON.stringify(target) + ". Nothing was written.", { refused: true, wrote: false, missing: "target" });
		}
		const path = ruleFile;
		// Row 3.1 of the-rule-the-readers-word-is-written-by-its-own-tool: the four homes an instruction can
		// live in are weighed before a byte is written, and the chosen home travels into the answer with the
		// fact the choice was read from. A situation an entry skill of the machine carries is answered, not written.
		const heldSkills = skillsListedFor(deps, [join(deps.agentHome(), "skills"), join(deps.sourceRoot(), "skills"), join(deps.agentHome(), "packages", "pi-workbench", "skills")]);
		const homeReading = core.ruleHomeReadingOf(ruleText, ruleFile, heldSkills);
		if (homeReading.home === "skill") {
				return textResult(toolName + ": the situation belongs to a skill this machine holds at " + homeReading.path + " - no rules sentence was written. The sentence that skill body would carry: " + homeReading.sentence + ". A skill body moves through the change that carries it.", { wrote: false, refused: false, home: "skill", skillFile: homeReading.path });
		}
		// Row 1.3 of the-rules-tool-writes-to-a-named-place: the guards that existed for the shapes a fixed
		// target cannot make left with those shapes - the ~ path, the relative resolution, the skill file, the
		// source tree and the scope ritual. The live rules text keeps the mark that reaches the run about to
		// leave: a rule written into it during a run is carried by that run's next request.
		const forUser = ruleFile === liveRules;
		let held: string | null = null;
		try { held = deps.readFile(path); } catch { held = null; }
		if (held !== null && core.ruleAlreadyPresent(held, ruleText)) {
			return textResult(toolName + ": the rule is already carried by " + path + "; nothing was written. " + core.ruleLine(ruleText), { refused: true, wrote: false, path: path });
		}
		const written = core.appendRule(held, ruleText);
		// Row 1.2 of the-standing-rules-block-is-placed-and-counted: the bounds are measured on the text
		// this call would produce, so a run that would push the rules text past one says so instead of writing,
		// and the refusal names the rule it could not keep beside the ones already held.
		// Row 2.3 of rules-carry-routes-and-machine-rules-stand-alone: the bound measured is the one belonging to
		// the file this call writes - the machine rules text carries its own figures, not the reader's.
		const crossed = rulesLimitsViolationFor(path, written.text);
		if (crossed !== null) {
			return textResult(
				toolName + ": " + path + " would carry " + crossed.held + " " + crossed.limit + " and its own bound is " + crossed.bound + " (RULES_LIMITS and MACHINE_RULES_LIMITS in units/workbench/kernel.js). The rule this call would add cannot be kept beside the ones already held: " + core.ruleLine(ruleText) + ". Nothing was written - trade it for a rule the file already carries, or write it into the rules file of the repository it belongs to.",
				{ refused: true, wrote: false, path: path, limit: crossed.limit, held: crossed.held, bound: crossed.bound },
			);
		}
		deps.mkdir(dirname(path));
		deps.writeFile(path, written.text);
		// Row 3: the write is the fact, not a file watch that happens to notice it. When the machine's own rules
		// text moved, this session is marked, and the boundary that reads the mark rewrites the request about to
		// leave. Row 1.1 of a-changed-rules-file-rebuilds-context-and-prompt removed the second thing that mark
		// used to drive: the run is told nothing about the move.
		if (forUser) rulesWrittenDuringRun(deps, work, written.text);
		return textResult(
			toolName + ": " + (written.created ? "created " : "appended to ") + path + (written.created ? " and wrote the rule into it" : " with the rule") + ". " + core.ruleLine(ruleText) +
			(written.created ? "\n\nThe file had no rules of its own before this call, so it starts with a Rules heading." : "") +
				"\n\nThe file now carries " + rulesShapeOf(written.text).rules + " rules." +
				"\n\nHome weighed: " + homeReading.home + " - " + homeReading.fact +
			(forUser ? "\n\nThis is the one rules text every project's runs are greeted with: the standing text this run is met with and the request it sends next carry the rule, and nothing about the move is written into the session. It carries rules that hold for every project, not for one repository." : ""),
			{ wrote: true, created: written.created, path: path, rules: rulesShapeOf(written.text).rules, liveRulesFile: forUser },
		);
}

async function writeArtifactAnswer(deps: Deps, root: string, change: string, params: Record<string, unknown>, namedStore?: string) {
	const caps = deps.listDir(join(root, "openspec", "specs")).filter((n: string) => deps.existsDir(join(root, "openspec", "specs", n)));
	let tasksText = "";
	try { tasksText = deps.readFile(tasksPath(deps, root, change)); } catch { tasksText = ""; }
	// SAFETY: the pure writer answers with a refusal shape or with this whole shape, never a mix; the cast states
	// which of the two the lines below read. TypeScript cannot see the either/or the module keeps.
	const res = core.renderArtifactWrite(
		{ kind: params.kind, capability: params.capability, content: params.content },
		{ capabilities: caps, tasksText: tasksText },
	) as unknown as { error?: string; file?: string; text?: string; kind?: string; newCapability?: boolean; counts?: { open: number; done: number; total: number } };
	if (res.error) return textResult("openspec: " + res.error, { refused: true, created: false });
	const rel = join("changes", change, String(res.file)).split("\\").join("/");
	if (!core.isArtifactPath(rel)) {
		return textResult("openspec_write: refusing to write " + rel + ": openspec_write writes only a change's proposal.md, design.md, tasks.md and specs/<capability>/spec.md - never a path outside one change directory.", { refused: true, created: false });
	}
	const file = join(root, "openspec", "changes", change, String(res.file));
	const chars = String(res.text);
	// The text the file carried before this write is what the reading after the write is compared with.
	let carriedArtifact = "";
	try { carriedArtifact = deps.readFile(file); } catch { carriedArtifact = ""; }
	deps.mkdir(dirname(file));
	deps.writeFile(file, chars);
	// The number named here is the length of the text the call carried, in characters. It is not the size of the
	// file on disk: this project's prose holds em-dashes, and a UTF-8 file with them is larger in bytes than the
	// string it was written from (measured 2026-11-17: the answer said 7,061 for a file wc counts at 7,067).
	deps.log("openspec-write: wrote " + rel + " (" + chars.length + " characters) of " + change);
	// For a rewritten checklist the counts the answer carries are the counts of the file the call just wrote -
	// "after the write" is not "before it" (the row-creation requirement says so in as many words).
	const counts = (res.kind === "tasks" ? core.countRows(chars) : res.counts) as { open: number; done: number; total: number };
	// Rows 2.1-2.2 of a-checklist-rewrite-refuses-to-drop-rows: a checklist the tool did write is checked against the
	// record beside it, because that record is keyed by row number and a whole-file rewrite can leave entries naming no
	// row. The entries are reported, never pruned - a record entry is context a run attached to a row.
	let recordLine = "";
	let staleCount = 0;
	if (res.kind === "tasks") {
		const work = core.parseWork(readRecord(deps, recordPath(deps, root, change)));
		const written = core.parseTasks(chars);
		const entries = Object.keys(work.tasks);
		const stale = core.staleWorkEntries(work, written);
		staleCount = stale.length;
		recordLine = work.present
			? "\nthe record beside the checklist was checked against it: " + entries.length + " record entries over " +
				written.length + " rows, " + (entries.length - stale.length) + " naming a row of the checklist just written" +
				(stale.length ? "; " + stale.length + " name no row of it: " + stale.join(", ") +
					" (re-attach one with openspec_work { action: \"note\", change, row }, or remove it by hand beside a row you mean to retire)" : "") + "."
			: "\nthe record beside the checklist was checked against it: this change holds no record yet - a row written with { action: \"row\", ... } writes its entry in the same act.";
	}
	// A capability the project has never held is written here as a delta inside the change; the directory under
	// openspec/specs/ is the archive's act, and the answer says which of the two this call did (row 1.2 of
	// an-extension-writes-its-own-openspec-change).
	const newCapabilityLine = res.newCapability
		? "\ncapability " + String(params.capability) + " is new to this project: this call wrote the delta inside the change, and the archive is what creates openspec/specs/" + String(params.capability) + "/spec.md."
		: "";
	// Row 1.2: the write is followed by a reading of the file back, before any counts are quoted.
	const guardLines = await artifactWriteGuard(deps, root, file, rel, String(res.kind), carriedArtifact);
	return textResult(
		"openspec_write: wrote " + rel + " (" + chars.length + " characters), kind " + res.kind + ".\n" + countsLine(change, counts) +
			(namedStore ? "\nroot: " + root + " - named by store " + JSON.stringify(namedStore) + "." : "") + newCapabilityLine +
		(tasksText === "" && res.kind !== "tasks"
			? " - this change holds no tasks.md yet: write it with { action: \"artifact\", kind: \"tasks\", ... }, then its rows with { action: \"row\" }, each carrying its files or its notes."
			: "") + recordLine +
		(guardLines.length ? "\n" + guardLines.join("\n") : ""),
		{ file: file, rel: rel, kind: res.kind, counts: counts, recordStale: staleCount, incident: guardLines.length > 0, created: true, refused: false });
}

// The delta half of the writing tool: one requirement of a change's spec delta, replaced whole. The file is read
// before the pure writer is asked, so a refusal can name the requirements the delta actually holds, and a refusal
// leaves the file exactly as it stood (row 1.1 of change-artifacts-are-written-by-the-tools-that-own-them).
async function writeRequirementAnswer(deps: Deps, root: string, change: string, params: Record<string, unknown>, namedStore?: string) {
	const caps = deps.listDir(join(root, "openspec", "specs")).filter((n: string) => deps.existsDir(join(root, "openspec", "specs", n)));
	// SAFETY: specsDeltaFile answers with a refusal shape or with this whole shape, never a mix; the cast states which
	// of the two the lines below read. TypeScript cannot see the either/or the pure module keeps.
	const delta = core.specsDeltaFile({ capability: params.capability }, { capabilities: caps }) as unknown as { error?: string; file?: string };
	if (delta.error) return textResult("openspec: " + delta.error, { refused: true, created: false });
	const rel = join("changes", change, String(delta.file)).split("\\").join("/");
	if (!core.isArtifactPath(rel)) {
		return textResult("openspec_write: refusing to write " + rel + ": openspec_write writes only a change's proposal.md, design.md, tasks.md and specs/<capability>/spec.md - never a path outside one change directory.", { refused: true, created: false });
	}
	const file = join(root, "openspec", "changes", change, String(delta.file));
	let held: string | null = null;
	try { held = deps.readFile(file); } catch { held = null; }
	if (held === null || held.trim() === "") {
		return textResult(
			"openspec: " + rel + " holds no delta to take a requirement replacement: " + (held === null ? "the change carries no file at that path" : "the file is empty") + ". A whole delta is written with { action: \"artifact\", kind: \"specs\", capability, content }. Nothing was written.",
			{ refused: true, created: false, file: file });
	}
	// SAFETY: the pure writer answers with a refusal shape or with this whole shape, never a mix; the cast states which
	// of the two the lines below read.
	const res = core.renderRequirementReplacement(held, { heading: params.heading, content: params.content }) as unknown as { error?: string; text?: string; heading?: string; before?: string; after?: string; requirements?: number; scenarios?: number };
	if (res.error) return textResult("openspec: " + res.error, { refused: true, created: false, file: file });
	deps.writeFile(file, String(res.text));
	deps.log("openspec-write: replaced one requirement of " + change + " in " + rel);
	// Row 1.2: the delta is read back beside the text it carried, before the answer quotes what it now holds.
	const deltaGuard = await artifactWriteGuard(deps, root, file, rel, "specs", String(held));
	return textResult(
		"openspec_write: replaced " + JSON.stringify(String(res.heading)) + " whole in " + rel + " - the delta after this write carries " + String(res.requirements) + " requirement(s) and " + String(res.scenarios) + " scenario(s).\n" +
		"before:\n" + String(res.before) + "\nafter:\n" + String(res.after) +
		(namedStore ? "\nroot: " + root + " - named by store " + JSON.stringify(namedStore) + "." : "") +
		(deltaGuard.length ? "\n" + deltaGuard.join("\n") : ""),
		{ file: file, rel: rel, heading: res.heading, incident: deltaGuard.length > 0, refused: false, created: true, requirements: res.requirements, scenarios: res.scenarios });
}

// The checklist a row writes when the change holds none: the heading every checklist of this repository carries,
// and the group the call named - by its number or by the title it carries - or the first group titled with the
// row's own title. A name the store holds no change under is refused here, rather than answered with the path
// of a file nobody asked for.
function freshChecklistFor(deps: Deps, root: string, change: string, params: Record<string, unknown>): { text?: string; heading?: string; refusal?: string } {
	const dir = join(changesDir(deps, root), change);
	const held = [".openspec.yaml", "proposal.md", "README.md", core.WORK_FILE].some((name) => {
		try {
			return deps.readFile(join(dir, name)).trim() !== "";
		} catch {
			return false;
		}
	});
	if (!held) {
		return {
			refusal: "openspec: " + JSON.stringify(change) + " under " + changesDir(deps, root) + " holds nothing this project keeps as a change" +
				" - no .openspec.yaml, no proposal.md, no README.md note, no " + core.WORK_FILE + ": a row joins the checklist of a change.",
		};
	}
	const named = String(params.group === undefined || params.group === null ? "" : params.group).trim();
	const asNumber = Number(named);
	const number = named !== "" && Number.isFinite(asNumber) && asNumber >= 1 ? String(Math.floor(asNumber)) : "1";
	const ownTitle = String(params.title || "").trim().replace(/\s+/g, " ");
	const title = named !== "" && !Number.isFinite(asNumber) ? named : ownTitle;
	const heading = "## " + number + ". " + title;
	return { text: "# Tasks\n\n" + heading + "\n\n", heading: heading };
}
// The row half of the writing tool: one act for both halves, the checklist gaining the row and the record beside it
// gaining the context that row was created with, under the number the checklist actually gave the row. A refusal in
// either half wrote nothing at all, which is what this tool exists to make impossible.
async function writeRowAnswer(deps: Deps, root: string, change: string, params: Record<string, unknown>, work: WorkState) {
	const file = tasksPath(deps, root, change);
	let tasksText = "";
	try {
		tasksText = deps.readFile(file);
	} catch {
		tasksText = "";
	}
	// What the checklist carried before this call is what the reading after the write is compared with; a checklist
	// this call writes for the first time carried nothing, and there is nothing for it to lose.
	const carriedTasks = tasksText;
	// A row asked of a change that holds no checklist is the state every change begins in: the proposal is
	// written and the run reaches for its first row. Refusing that costs a call to write a skeleton and one
	// refused call per row - measured 2026-11-27, five row calls refused in one script against
	// a-blocked-wake-up-asks-again-before-it-names-the-block - so the checklist is written here, for a change
	// the store actually holds. A name it holds no change under stays refused, and says that is what is missing.
	let wroteChecklist = "";
	if (tasksText.trim() === "") {
		const fresh = freshChecklistFor(deps, root, change, params);
		if (fresh.refusal) return textResult(fresh.refusal, { refused: true, created: false });
		tasksText = String(fresh.text);
		wroteChecklist = String(fresh.heading);
	}
	const recordFile = recordPath(deps, root, change);
	// SAFETY: composeRowWrites answers with a refusal shape or with this whole shape, never a mix; the cast states
	// which of the two the lines below read. TypeScript cannot see the either/or the pure module keeps.
	const res = core.composeRowWrites(tasksText, readRecord(deps, recordFile), {
		group: params.group, title: params.title, files: params.files, notes: params.notes,
	}) as unknown as { error?: string; verify?: string; tasksText?: string; workText?: string; rowId?: string; title?: string; counts?: { open: number; done: number; total: number }; context?: { files: string[]; notes: string[] } };
	if (res.error) return textResult("openspec: " + res.error, { refused: true, created: false });
	deps.writeFile(file, String(res.tasksText));
	deps.mkdir(dirname(recordFile));
	deps.writeFile(recordFile, String(res.workText));
	// Row 1.2: the checklist is read back beside the text it carried, before the answer quotes its counts.
	const rowGuard = await artifactWriteGuard(deps, root, file, join("changes", change, "tasks.md").split("\\").join("/"), "tasks", carriedTasks);
	const attached = res.context || { files: [], notes: [] };
	deps.log("openspec-write: added row " + res.rowId + " of " + change + " with " + attached.files.length + " file(s) and " + attached.notes.length + " note(s)");
	// The row just written is the row the work tool offers next, and the change is now the one this session holds.
	work.heldChange = change;
	const counts = res.counts as { open: number; done: number; total: number };
	return textResult(
		"openspec_write: wrote row " + res.rowId + " of " + change + " (" + res.title + ") with " + attached.files.length +
		" file(s) and " + attached.notes.length + " note(s) attached in " + core.WORK_FILE + ".\n" + countsLine(change, counts) +
		(wroteChecklist === "" ? "" : "\nthis call wrote the checklist itself at " + file + ": the change held none, and the row joins the group " + wroteChecklist + " written with it.") +
		"\nAsk openspec_work for it: openspec_work { action: \"next\", change: " + JSON.stringify(change) + " }." +
		(rowGuard.length ? "\n" + rowGuard.join("\n") : ""),
		{ rowId: res.rowId, checklistWritten: wroteChecklist !== "", counts: counts, files: attached.files, notes: attached.notes, file: file, record: recordFile, created: true, refused: false });
}

// What the writing tool answers about the checklist it just changed: the same counts the project tool answers for
// that change, in the words the work tool uses.
function countsLine(change: string, c: { open: number; done: number; total: number }) {
	return "the checklist of " + change + " after this write: " + c.done + "/" + c.total + " closed, " + c.open + " open of " + c.total;
}

export default function activate(pi: PiHost, injected?: Partial<Deps>) {
	const deps = makeDeps(injected);
	// One session's memory of which change it is working on: the work tool writes it, the loop at the settle
	// boundary reads it, and the two cannot disagree about which change a run concerns.
	const work = makeWorkState();
	// Row 1.5: a machine that still carries the bridge's name for a setting, or the record the old cache path wrote,
	// is told which names this process reads. The move happens before any tool reads the state file.
	for (const line of legacySettingWarnings(process.env)) deps.log(line);
	const movedRecord = legacyStateFileMove(legacyStateFileFor(deps.stateFile), deps.stateFile);
	if (movedRecord) deps.log(movedRecord);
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
	// Row 1.1 of the-repl-door-is-wired-and-the-run-reaches-it: under repl the workbench owns the script door - one
	// tool named codemode running the vendored persistent REPL. Under on or only pi's built-in keeps the session and
	// no door stands here, so the two never answer under one name.
	// The door is put up on the first run, not here. pi's own codemode extension registers its tool unconditionally and
	// reads the mode lazily inside a handler (`getMode = () => options.mode ?? readMode(pi)`, its index.js line 25); the
	// mode is a setting, and a setting is not readable while an extension is still loading - pi answers "Extension
	// runtime not initialized" to any action method of the session in that window. A registration gated on
	// `deps.sessionMode() === "repl"` at this line therefore read an empty mode on every live session and never put the
	// door up: measured 2026-12-18 across five fresh runs the journal carried `repl-door-register: mode=` with an empty
	// mode and a registry holding 0 names, and the sessions answered in prose because the session had no tool to call.
	// So the mode is read where it is answerable, at the first run, and the door is put up there.
	let doorStood = false;
	const putUpTheDoor = (when: string) => {
		if (doorStood) return;
		// An empty reading is a mode that has not been answered yet, not a mode that says no: at load a live host has
		// not initialised its runtime, so the decision waits for the next reading instead of standing no door up for the
		// session. A test host answers its settings at once and the door goes up on this line, as it always has.
		const mode = deps.sessionMode();
		if (mode === "") {
			deps.log(`repl-door-register: the harness has not answered this session's mode at ${when}, so the decision waits for the next reading`);
			return;
		}
		doorStood = true;
		if (mode !== "repl") {
			deps.log(`repl-door-register: this session's mode is ${JSON.stringify(mode)}, so no door stands here; the mode that puts one up is repl`);
			return;
		}
		pi.registerTool(replDoorTool(deps));
		// Read the host's registry back after the call: a registration the host did not take is a session with no script
		// door, and the journal is where that shows rather than in a model answering in prose.
		const seen = deps.sessionToolInventory();
		const names = seen && Array.isArray(seen.registered) ? (seen.registered as any[]).map((t) => String(t.name)) : [];
		deps.log(`repl-door-register: the door was put up at ${when} under mode repl; the host's registry holds ${names.length} name(s) and carries codemode: ${names.includes("codemode")}`);
	};
	putUpTheDoor("load");
	if (typeof pi.on === "function") pi.on("before_agent_start", () => { putUpTheDoor("the first run"); });
	// /workbench_init - the command a reader runs after an install to check the stand-up: settings, rules
	// catalogue, entry skills. pi does not run lifecycle scripts on a package install (docs/quickstart.md: "Pi does
	// not require dependency lifecycle scripts for a normal npm installation"), so this command carries the check.
	const commandHost = pi as unknown as { registerCommand?: (name: string, def: unknown) => void };
	if (typeof commandHost.registerCommand === "function") {
		commandHost.registerCommand("workbench_init", {
			description: "Check the workbench install: settings, rules catalogue, entry skills.",
			handler: async (_args: unknown, ctx: any) => {
				const home = deps.agentHome();
				const lines: string[] = [];
				let missing = 0;
				try {
					const settings = JSON.parse(deps.readFile(join(home, "settings.json")));
					const dt = settings.defaultTools;
					const okTools = Array.isArray(dt) && dt.length === 4 && dt[0] === "+codemode" && dt[1] === "+grep" && dt[2] === "+find" && dt[3] === "+ls";
					lines.push("  defaultTools: " + (okTools ? "ok" : "MISSING " + JSON.stringify(dt)));
					if (!okTools) missing += 1;
					// Row 2.2 of a-repl-door-the-codemode-block-names: the stand-up check reads the value repl - a session
					// runs under a mode the machine stands.
					const cm = settings.codemode && settings.codemode.mode;
					const modeOk = cm === "only" || cm === "repl";
					lines.push("  codemode.mode: " + (modeOk ? "ok" : "MISSING " + JSON.stringify(cm)));
					if (!modeOk) missing += 1;
					const ib = settings.codemode && settings.codemode.inlineBudget;
					lines.push("  codemode.inlineBudget: " + (ib === 0 ? "ok" : "MISSING " + JSON.stringify(ib)));
					if (ib !== 0) missing += 1;
				} catch (e) {
					lines.push("  settings.json: cannot read (" + (e instanceof Error ? e.message : String(e)) + ")");
					missing += 3;
				}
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
				const head = "workbench init: " + (missing === 0 ? "all checks pass" : missing + " missing");
				const text = [head, ...lines].join("\n");
				if (ctx && ctx.ui && typeof ctx.ui.notify === "function") ctx.ui.notify(text, missing === 0 ? "info" : "warning");
				return { text };
			},
		});
	}
	// Row 3.7 of the-system-prompt-holds-rules-not-tool-or-skill-lists, on the reader's word of 2026-11-30: "instead of the
	// declaration there must be our rules text". The decision about which declarations leave the request can only ride a
	// prepareLoadout hook of a tool in the active set (dist/core/agent-session.js:1253-1256, 1273-1290), so it rides a
	// model-only carrier of our own: activated on registration, hidden by its own hook, never callable, and the single
	// declaration left standing is the script door (units/workbench/declaration-carrier.js).
	// Row 2.2 of the-codemode-description-stands-in-the-rules-alone: the description of the one declaration left
	// standing is composed from the calls the live machine rules text names, read the same way the standing prompt
	// reads that text. A reading that names no call hands no description, and the harness's own one stands.
	// Row 3.2 of one-finding-door-answers-a-wrong-or-missing-tool-call, re-homed by row 3.1 of
	// the-standing-prompt-carries-the-call-shape-when-codemode-stands: the two readings the script door is filled
	// from - the calls named in the form a script writes them, and the two rule sentences beside them - come from the
	// part the standing text composes for a measured script-call mode. No mode reading hands no text, and the
	// harness's own description stands.
	pi.registerTool(declarationCarrierTool(deps, () => {
		const part = standingCallShapeTextOf(deps);
		if (part === "") return [];
		try {
			return standingCallSpansOf(part);
		} catch {
			return [];
		}
	}, () => {
		const part = standingCallShapeTextOf(deps);
		if (part === "") return [];
		try {
			return scriptDoorRulesOf(part);
		} catch {
			return [];
		}
	// The composed text the carrier hands the request is the repl variant and only the repl variant. Under on and
	// only the session's door is pi's built-in, whose description the carrier fills from the spans and the two rule
	// sentences - the reading script-door-description.test.mjs holds. Under repl the workbench's own door stands and
	// already carries the composed text, so the carrier hands that text through instead of rebuilding a summary of it:
	// measured 2026-12-18, the rebuild replaced the door's 5650 characters with a 1009-character summary that named
	// neither the tool nor its `code` parameter, which is what sent a run to call `await tools.bash(...)` as a tool of
	// the session rather than as the body of a cell.
	}, () => (deps.sessionMode() === "repl" ? standingCallShapeTextOf(deps) : "")));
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
					const shape = core.declarationShape(t.parameters);
					return { name: String(t.name), exposure: String(t.exposure ?? ""), source: String((t.sourceInfo && t.sourceInfo.path) || ""), args: shape.args, actionValues: shape.actionValues, description: typeof t.description === "string" ? t.description : "" };
				}),
				declared: (active as any[]).map(String),
			};
		} catch {
			return null;
		}
	};
	// The declared set is put right on the way up, not only at a run start. The harness writes the record of the tools
	// a session carries before any `before_agent_start` handler runs, so a door put in at that later moment reaches the
	// run's messages while the record already written still names the direct tools and no door - measured 2026-12-18,
	// where the journal said the door was put in and the session's own tool record still carried 23 names without it.
	// This is the step pi's own codemode extension takes for itself under `only`, which the installer disables for a
	// repl session; under repl the workbench is the one that owes it.
	if (deps.sessionMode() === "repl") declareReplDoor(deps);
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
		const guards = [shellPointer(deps, callPointers), rowTickGuard(deps), editCallWholeGuard(deps, pi), markerGuard(deps), shellStepToolNotice(deps, callPointers, searchAdvised)];
		pi.on("tool_call", async (event: any) => {
			// Row 6.1 keeps one memory of its own: whether the run that just finished asked the OpenSpec tools
			// anything. A run that did already holds the state of the work, so the next one is not handed it again.
			if (event && typeof event.toolName === "string" && event.toolName.startsWith("openspec")) work.sawToolCall = true;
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
		// Row 1.1 of the-tool-surface-answers-its-own-failures: the same channel, the second guard on it - a
		// wrapper call whose script never parsed answers with the shape that broke and the cheaper form.
		pi.on("tool_result", scriptParseAdvice(deps));
		// Row 2.2 of one-finding-door-answers-a-wrong-or-missing-tool-call: the same channel, the other misfire on it -
		// a tool call the machine refused for its arguments answers with the argument names and action words its own
		// declaration carries, and only where nothing in the script ran.
		pi.on("tool_result", scriptToolRefusalAdvice(deps));
		// Row 2.3 of one-finding-door-answers-a-wrong-or-missing-tool-call: the name the script reached for that this
		// process does not report is answered with the finding result for that name, on the same channel.
		pi.on("tool_result", scriptMissingToolNameAdvice(deps));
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
		// A session's first run in a project holding an open change is handed the state of that work, unasked, so
		// a fresh context window does not spend its first turns rediscovering what the checklist already says.
		// Rows 3.1 and 3.3: the mode reports itself at the start of a run, once per process, and pi's model-side finding
		// call is taken out of the declared set of every run of such a session. Registered as its own subscription
		// because one run-start handler injects one message, and pi keeps the message of each (agent-session.js,
		// _prepareRun: every handler's message is pushed into the starting messages).
		const modeNotice = codemodeModeNotice(deps, work);
		pi.on("before_agent_start", async () => modeNotice());
		// Row 3.1: the declared set is read and, when the process reports the code-pattern tools, widened - before
		// the model is asked anything in the run. No message is handed with it: the widened set is the whole statement.
		pi.on("before_agent_start", async () => { declareCodePatternTools(deps); });
		// Row 4.1 of enforced-drafts-and-mechanical-tool-choice: one entry per compaction, naming the recall tool and the
		// arguments that make it travel. Its own subscription, because a compaction is an event of its own and a failed
		// entry write must not reach into the run-start handlers.
		pi.on("session_compact", async (event: any, ctx?: any) => { stateCompactionRecallPointer(pi, deps, event, ctx); });
		// Rows 1.1-1.4 of unexecuted-calls-are-carried-back-in-the-run: the boundary where pi still decides
		// whether a run continues. These subscriptions are made for every host, and each handler asks the harness its
		// mode when the event arrives. Gating the registration itself on the activation-time mode read was measured
		// wrong live on 2026-11-18: three probes of this project's own pi process printed the mode notice (which asks
		// at run start) every time and printed no correction once, because at activation the host answered nothing for
		// codemode.mode - and a correction that exists only when the harness happened to be ready early is no
		// correction (the fixture in written-call-pi-runner.test.mjs drives that host shape).
		const declaredNames = (): string[] => {
			// SAFETY: pi documents getActiveTools() as the tools a session is declared (docs/extensions.md,
			// "pi.getActiveTools() / pi.getAllTools() / pi.setActiveTools()"), and this harness hands extensions no type
			// for the host object; the code below re-reads the entry shape before trusting it, and a host that answers
			// nothing yields an empty list, which only means every name is treated as undeclared.
			const host = pi as unknown as { getActiveTools?: () => unknown[] };
			if (typeof host.getActiveTools !== "function") return [];
			return host
				.getActiveTools()
				.map((entry: any) => (typeof entry === "string" ? entry : entry && typeof entry.name === "string" ? entry.name : ""))
				.filter((name: string) => name !== "");
		};
		// Rows 1.1-1.3 of a-skill-is-carried-when-its-trigger-holds: reader-message is a trigger the extension counts
		// on this event. It stood here beside the reminder that stamped the duty line onto every reader message; the
		// duty stands in the standing text alone now, so only the counting is left (the-rules-reminder-stops-
		// interrupting-tool-results, row 1.2).
		pi.on("message_end", async (event: any) => {
			if (event && event.message && event.message.role === "user") work.readerMessages += 1;
			return undefined;
		});
		const correctWrittenCall = writtenCallCorrection(deps, declaredNames);
		pi.on("agent_start", async () => correctWrittenCall.reset());
		pi.on("message_end", async (event: any) => correctWrittenCall.onMessageEnd(event));
		pi.on("turn_end", async (event: any) => correctWrittenCall.onTurnEnd(event));
		pi.on("agent_before_settle", async (event: any) => correctWrittenCall.onBeforeSettle(event));
		// Row 1.1: the standing machine rules ride the run's prompt as one named section. Its own subscription, because
		// it mutates systemPromptOptions.sections in place instead of injecting a message (docs/extensions.md,
		// before_agent_start: collections are mutable, and later handlers see the change).
		const rulesSection = machineRulesSection(deps);
		// Rows 1.2 and 1.5 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: the named moments - a session that
		// starts or is replaced, a move through the tree, a compaction that failed, a conversation another handler
		// rewrote - each ask for a look, and one look stands before every request. A look compares the held reading with
		// the block this session was last met with and reads no rules file: the held reading is what the block is built
		// from. What was examined, rewritten and already right is named when the run ends, so silence is not an answer.
		const carrier = { examined: 0, rewritten: 0, right: 0 };
		let carriedBlock = "";
		const rulesLook = (moment: string, quiet: boolean) => {
			let block = "";
			try { block = markedRulesBlock(deps); } catch { block = ""; }
			if (block === "") return;
			const standing = carriedBlock !== "" && carriedBlock === block;
			carriedBlock = block;
			if (standing && quiet) return;
			deps.log("rules check at " + moment + ": " + (standing ? "the held reading already stands in the block this session carries" : "the block is restated for the next request"));
		};
		pi.on("before_agent_start", async (event: any, ctx: any) => {
			let block = "";
			try { block = markedRulesBlock(deps); } catch { block = ""; }
			carriedBlock = block;
			let outcome = "skipped";
			try { outcome = String((await rulesSection(event, ctx)) || "skipped"); } catch { outcome = "skipped"; }
			carrier.examined += 1;
			if (outcome === "added" || outcome === "replaced") carrier.rewritten += 1;
			else if (outcome === "already right") carrier.right += 1;
		});
		pi.on("session_tree", async () => { rulesLook("session tree", false); });
		pi.on("session_compact_failed", async () => { rulesLook("failed compaction", false); });
		pi.on("session_start", async (event: any) => {
			// Row 1.1 of measures-of-a-run-wait-for-the-readers-word, the reader's word of 2026-12-01: no
			// boundary answers a run over a window any more, so no window is stamped at the session start.
			if (event && event.reason !== "startup") rulesLook("session " + String(event.reason || "replaced"), false);
		});


		// The watch over the live rules texts, on the reader's word of 2026-12-01 («put it back silent») and his word of
		// 2026-12-02 that it stands on the two rules files and on nothing more. One watch per watched rules text -
		// the reader's own file and the machine's - because the home those files stand in is the agent home, which
		// holds the machine's own state beside the rules. Measured on this machine 2026-12-02, a watch over that home
		// wrote 307 lines in one day over settings.json and its .lock siblings, trust.json.lock, auth.json.lock,
		// models-store.json.lock, pibot-runs.json and its .tmpNNNN-NN write siblings and pibot-poll.json, and every
		// one of them retired the held reading: 54 request rewrites that day, each logging "no rule had moved since
		// the last reading". A retired reading costs nothing when the text stands (kernel.js keeps the moment of the
		// reading a re-read answers unchanged), the request guard is what carries a text that moved, and no message
		// about the change is produced.
		// Opened with the session and closed with it, never from the factory: pi documents that a factory must not start a
		// watcher, because no session shutdown closes a watcher made before a session exists.
		let rulesWatchers: { close: () => void }[] = [];
		pi.on("session_start", () => {
			if (rulesWatchers.length > 0) return;
			const watched = watchedRulesTextsOf(deps);
			for (const path of watched) {
				rulesWatchers.push(deps.watchFile(path, (file) => {
					forgetRulesReadingOf(deps, path);
					work.rulesOutOfDate = true;
					deps.log(`rules watch: ${file || path} changed - the reading this session held of it is retired and the standing text is out of date`);
				}));
			}
			deps.log(`rules watch: watching ${watched.join(", ")} for the life of this session`);
		});


		pi.on("session_shutdown", () => {
			for (const handle of rulesWatchers) {
				try { handle.close(); } catch { /* already gone */ }
			}
			rulesWatchers = [];
		});
		pi.on("context", async () => { rulesLook("a conversation another handler rewrote", true); });
		// Row 1.3 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives, on the reader's word of 2026-11-29:
		// an invalidated prompt cache is the right price for the right rules text. pi asks this hook before each refresh
		// with its own decision filled in (dist/core/cache-warmer.d.ts), and the answer here is one field: stop warming
		// a prompt whose rules text no longer matches what this extension holds.
		pi.on("cache_warming_decision", async (_event: any) => {
			let block = "";
			try { block = markedRulesBlock(deps); } catch { block = ""; }
			if (block === "" || carriedBlock === block) return undefined;
			deps.log("cache warming: the standing rules moved since the block this run was met with; the out-of-date prompt is not kept warm (cache_warming_decision answered stop)");
			return { action: "stop" };
		});
		// Rows 1.1-1.2 of compaction-leaves-the-summary-to-its-writer stand here instead of a subscription: no
		// session_before_compact handler answers any more. The stub this change measured on 2026-12-11 won every
		// compaction scanned on this machine and replaced the writer's summary - pi-vcc's structured summary among
		// them - with a chain of copies of the block. The summary stands as its writer wrote it, and the carry below
		// puts the block back after any summary that holds none, whoever wrote the summary (rows 2.1-2.2: the handler
		// answers from the saved summary alone - the fromExtension skip left an extension's summary without the block,
		// measured with pi-vcc on this machine, and the mark check is the whole answer).
		pi.on("session_compact", async (event: any, ctx: any) => {
			const block = markedRulesBlock(deps);
			if (block === "") return undefined;
			const carried = event && event.compactionEntry && carriesRulesMark(event.compactionEntry.summary);
			if (carried) return undefined;
			const host = ctx && ctx.pi;
			if (!host || typeof host.sendMessage !== "function") {
				deps.log("rules carry: the session hands no pi of its own, so the block cannot be injected after a summary that holds no block");
				return undefined;
			}
			host.sendMessage({ customType: "workbench-rules", content: block, display: false, details: { reason: String((event && event.reason) || "compact"), injectedAfter: "a compaction summary carrying no rules block" } }, { triggerTurn: false });
			deps.log("rules carry: the compaction summary left no block behind, so " + block.length + " characters of standing rules were injected as their own entry");
		});
		pi.on("agent_end", async () => {
			if (carrier.examined === 0) return;
			deps.log("rules carrier: examined " + carrier.examined + ", rewritten " + carrier.rewritten + ", already right " + carrier.right);
			carrier.examined = 0; carrier.rewritten = 0; carrier.right = 0;
		});
		// Row 1.5: pi lets a handler inspect or replace the payload of a request that is about to be sent
		// (docs/extensions.md, before_provider_request), and a payload's system text is one text built from named sections,
		// so only the machine_rules block is rewritten and the sections standing beside it are left alone. Once per
		// change: the flag is cleared when the rewrite is done, and a run whose rules never moved sends the payload it was
		// given, untouched.
		pi.on("before_provider_request", async (event: any) => {
			// Row 1.1 of the-standing-rules-stand-in-every-request-the-run-sends: the reading is held, and every
			// request is answered from it - replaced where a rules section stands, added where none stands. The flag that
			// once gated this hook says only that a rule moved, and a request that arrived with no rules in it needed
			// the same text whether or not anything had moved.
			// Row 1.1 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives: this hook is the guard for a request
			// that carries no rules section. The section carries the marked block, so a request met at its start answers
			// "unchanged" here and no request is rewritten for nothing.
			// Row 1.3 of rules-carry-routes-and-machine-rules-stand-alone: the request guard is handed the block of
			// every watched rules text, so each one is rewritten where it stands instead of a fresh text appended
			// beside a block that already carries it.
			let fresh = "";
			try { fresh = [markedRulesBlock(deps), markedMachineRulesBlock(deps)].filter((block) => block !== "").join("\n\n"); } catch { fresh = ""; }
			if (fresh === "") return undefined;
					const rewritten = payloadWithRules(event && event.payload, fresh);
			if (!rewritten.patched) return undefined;
			work.rulesOutOfDate = false;
			// What was rewritten is worth one line. On 2026-11-27 the rewrite was followed three times in a row by the
			// provider answering that the request carried no messages, and the line written then named only how long the
			// rules text was - it could not say which part of the payload it had touched or what the payload still held.
			// Row 1.2 of moved-rules-reach-the-request-a-run-actually-sends adds the other half: a reading of a live
			// session showed that a probe standing on this same hook sees the payload before this rewrite runs, so the
			// line has to say what the instruction text was, what it became, and whether a piece of the moved rule
			// stands in it now.
			const instructionsAfter = systemTextOfPayload(rewritten.payload);
			const probe = movedTextProbe(work.rulesMovedEntries, work.rulesMovedText);
			const movedStands = probe !== "" && instructionsAfter.found && instructionsAfter.text.includes(probe);
							deps.log(`rules carry: the request this run is sending was rewritten with the live rules text (${rewritten.action} in its ${rewritten.where} part; ${work.rulesMoved && work.rulesMoved.length ? "rules moved: " + work.rulesMoved.join(", ") : "no rule had moved since the last reading"}; ${movedStands ? "it now carries the moved text" : (probe === "" ? "nothing had moved to carry" : "the moved text was not found in it")})`);
			// Row 1.1 of a-changed-rules-file-rebuilds-context-and-prompt: that a rule moved is a fact this
			// rewrite spends. It says what the request now carries; it is not a thing the run is told, and
			// nothing keeps it standing for a later boundary.
			work.rulesMovedEntries = null;
			work.rulesMovedText = null;
			work.rulesMoved = null;
			// Row 2.2 of a-rules-rewrite-hands-back-a-wrapper-not-a-request: pi assigns the value a handler returns
			// AS the payload (dist/core/extensions/runner.js, emitBeforeProviderRequest: currentPayload =
			// handlerResult), so the answer to this hook is the request itself. An answer shaped { payload: ... }
			// replaces the request with a one-field object carrying no messages and no model of its own, and the
			// provider answers that the request carried no messages: four runs of this machine ended that way on
			// 2026-11-27 and 2026-11-28, each in the same second as the line above.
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
		pi.on("before_agent_start", async (event: any) => { await standingPrompt(event); });
		const brief = workBriefing(deps, work);
		pi.on("before_agent_start", async (event: any, ctx: any) => {
			// Row 3.1 of work-resumes-on-the-readers-word: a run begun by the human side of this conversation lifts a
			// rest the agent declared on his own judgement. pi runs this hook only from _prepareRun, the one place a
			// prompt begins a run (dist/core/agent-session.js:1552), and a continuation the loop asked for does not go
			// through it - measured 2026-11-17 at 10:06:50, where the pushed turn wrote no briefing and no reminder -
			// so a turn the loop asked for cannot be mistaken for his word.
			const promptText = event && event.messageType === "user" && typeof event.prompt === "string" ? String(event.prompt).trim() : "";
			// A prompt the harness wrote is not his word, and a rest the agent set on its own judgement stands through
			// it: the tag names whose hand opened the run.
			const words = promptText.startsWith(HARNESS_PROMPT_TAG) ? "" : promptText;
			// A run begins: whatever the last one declared about its own end stops being true of this one.
			work.declaredRest = false;
			// Row 4.3: a run that did not come from the reader leaves a rest standing, and that is the answer - but it
			// is the answer the journal has to give, because the same silence hides the five checks that can stop a
			// clearing over a message that did come from him.
			let cleared: { change: string; state: string; reason: string; set_by: string; left_row: string } | null = null;
			if (words === "") {
				restStanding(deps, work, {
					project: (ctx && ctx.cwd) || "",
					why: "this run is not a reader message (messageType \"" + String((event && event.messageType) || "none") + "\", promptChars="
						+ (typeof (event && event.prompt) === "string" ? String(event.prompt).length : 0) + ")"
						+ (promptText.startsWith(HARNESS_PROMPT_TAG)
							? " - the prompt begins with the harness tag \"" + HARNESS_PROMPT_TAG
							+ "\", which is how this bridge names the prompts it writes itself, so the clearing answers to the reader's words and not to this one"
							: ""),
				});
			}
			else {
				cleared = clearAgentRest(deps, work, { project: (ctx && ctx.cwd) || "", session: sessionName(deps, ctx) });
			}
			const handed = brief({ project: (ctx && ctx.cwd) || "", cleared: cleared });
			return handed ? { message: handed } : undefined;
		});
		// The loop that keeps a run at its change: pi's final actionable boundary, where a handler may append
		// entries and ask for one further turn. pi's docs warn that an unconditional `continue: true` "can create
		// an endless loop", and they are right - so the decision belongs to the state of the work and its record,
		// and every hand names the one call that ends the pushing. An aborted run never reaches this boundary:
		// pi goes from agent_end to agent_settled, skipping it (docs, the lifecycle diagram).
		// Row 5.4 of work-resumes-on-the-readers-word: the boundary a run ends on is named, not assumed. pi's
		// lifecycle draws agent_end, then the actionable agent_before_settle, then agent_settled, and its docs say an
		// aborted run goes from agent_end straight to agent_settled, skipping the middle one. Which of the three
		// reaches this extension for a run the bridge drove is a line to read rather than a claim to reason out, so
		// each settle event writes one arrival line at the entry of its handler, before its guards: a reading of one
		// pid's window then says which arrived, and a missing line means the event never came. Without these lines a
		// quiet run and an undelivered boundary look identical in the journal, which is how this question stayed open
		// for three hours of a session holding an active goal.
		pi.on("agent_end", async (_event: any) => {
			deps.log("openspec-settle: agent_end reached");
			// Row 1.1 of run-ending-policy-belongs-to-the-extension: the run says what it reached, into the
			// record the agent keeps. pi hands this boundary the run's own messages (docs/extensions.md:
			// event.messages are the messages of that low-level run), so the measurement is made while the
			// words are still here, and the entry that carries it outlives the process that writes it.
			// Row 2.2 of bridge-tools-and-session-handoff: the statement of how this run ended is written by the
			// bridge unit, which subscribes its own agent_end boundary for it. What stays here is the arrival
			// line, which is what this unit's settle probe reads.
		});
		const push = boundaryContinue(deps, work);
		pi.on("agent_before_settle", async (event: any, ctx: any) => {
			deps.log("openspec-settle: agent_before_settle reached");
			// Row 5.3 of work-resumes-on-the-readers-word: this handler used to end itself on pi's flag before it
			// read the state of the work. Measured 2026-11-17 at 09:43:52 (pid 2112596, one bridge-driven turn): the
			// arrival lines for agent_end, agent_before_settle and agent_settled all came in the same second, so the
			// boundary is delivered; and pi computes canContinue from the context before the boundary's drafts, then
			// re-checks it after they are committed. The entry this loop appends is a custom_message, which is what
			// makes the context runnable - so pi's first flag is a fact to carry in the line, and the decision belongs
			// to the work and its record. A real refusal from pi is still reported by pi itself, in its own words.
			const got = await push({
				project: (ctx && ctx.cwd) || "",
				change: work.heldChange,
				messages: (event && event.context && event.context.contextMessages) || [],
				piClosesOption: !!(event && event.context && event.context.canContinue === false),
			});
			// Row 2 of the-analysis-run-and-the-readers-words-are-kernel-work: a change this session archived is
			// offered at this same boundary, because the offer is a thing the reader has to be told and this is the
			// last moment a run can still be asked to say it. The mark is spent when the offer is handed, so the ask
			// below is one turn per archive and cannot repeat itself.
			// Row 1.1 of measures-of-a-run-wait-for-the-readers-word, the reader's word of 2026-12-01: a settle or an
			// archive boundary hands no reading over the run's rules and writes no journal line about handing one. The
			// nothing at this boundary reaches for a standing reading; an analysis the reader opened reads the run's own record.
			// The archive mark is spent at the first boundary that stands after it (row 1.1 of
			// no-analysis-is-offered-to-a-run-unasked): nothing else consumes it now.
			if (work.archives.length > 0) work.archives = [];
			const added: Record<string, unknown>[] = [];
			if (got.kind === "continue" && got.entry) added.push(got.entry);
			if (added.length === 0) return undefined;
			// The decider writes the one line this decision deserves; the handler adds nothing else, so a quiet run
			// leaves one line, a pushing run leaves one line naming the row it handed, and an archive leaves no offer at all.
			return { entries: [...((event && event.entries) || []), ...added], continue: true };
		});
		// The unfinished-work tell of the-goal-asks-an-interruption-reason-before-a-run-ends is
		// bounded per user turn: a new user turn and a new session clear its counter. The counter
		// survives the guard removal (row D2 of remove-the-thought-loop-guard).
		let unfinishedTells = 0;
		pi.on("input", async () => { unfinishedTells = 0; });
		pi.on("session_start", async () => { unfinishedTells = 0; });
		pi.on("agent_settled", (event: any, ctx: any) => {
			// The arrival line is written here too: agent_end reached, agent_before_settle not reached and
			// agent_settled reached is the shape of a run pi ended as aborted, and it is only readable if all three
			// events speak when they come.
			deps.log("openspec-settle: agent_settled reached");
			// Row 7.3 of work-resumes-on-the-readers-word: this is where a run is known to have ended without the
			// session naming a stop, so it is where the mark belongs. The restart ask below is untouched by it.
			const mark = markUnannouncedEnd(deps, work, { project: (ctx && ctx.cwd) || "", aborted: !!(event && event.aborted) });
		// Row 1 of the-goal-asks-an-interruption-reason-before-a-run-ends, under the reader's word of
		// 2026-12-12: the goal must not let a run end with open rows unless it names an interruption reason,
		// and a report or an answer to the reader is not one. The mark of an end the session did not name
		// now tells the ending agent too: the work is not finished, the row it was left on, and that ending
		// owes an interruption reason. The tell is bounded per user turn so a run that keeps ending
		// without working is not carried forever.
		if (mark && unfinishedTells < UNFINISHED_TELL_CAP) {
			unfinishedTells += 1;
			const host = pi as unknown as { sendMessage?: (message: unknown, options: unknown) => void };
			if (typeof host.sendMessage === "function") {
				const words = "The work is not finished: row " + (mark.row || "?") + " is open under an active goal. A run does not end with open rows unless it names an interruption reason - a report or an answer to the reader is not one. Carry the work on from where it stopped.";
				try {
					host.sendMessage({ customType: "workbench-work-not-finished", content: words, display: true }, { triggerTurn: true, deliverAs: "followUp" });
				} catch (err) {
					deps.log("openspec-work-unfinished: the telling message could not be delivered: " + String(err));
				}
			} else {
				deps.log("openspec-work-unfinished: this harness offers no sendMessage, so the ending agent was not told");
			}
		}
			// Row 2.1 of bridge-tools-and-session-handoff: the armed host-restart ask used to make its one shutdown
			// request here. The ask and its request now stand together in the bridge unit, which subscribes its own
			// agent_settled handler for it; this handler keeps only the mark of an end the session did not name.
		});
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

// One notice per step, then the same step runs: the pointer with a memory the OpenSpec shell leak already uses.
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
