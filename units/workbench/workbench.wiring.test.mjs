// Holds units/workbench/index.ts - the pi glue over openspec-core.js.
// The seam is pi and the child process: the test builds scratch OpenSpec projects on disk and fakes
// the CLI call, the binary facts and the network, so a refusal, a count or a written note is asserted
// against real files, not against a mock of the file layer.
//   bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState, boundaryContinue, workBriefing, default as activate } from "./index.ts";
import core from "./openspec-core.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
// A change the repository withdrew and left open on purpose: open rows to close, Verify lines to quote.
const OPEN_FIXTURE = join(HERE, "fixtures", "2026-11-05-blackhole-config-tuner-measured-on-the-model", "tasks.md");
const FIXTURE_TEXT = readFileSync(OPEN_FIXTURE, "utf8");
// What grep -c over the same fixture reports, so the wrapper and the shell are held to one number.
const FIXTURE_OPEN = FIXTURE_TEXT.split("\n").filter((l) => /^- \[ \]/.test(l)).length;
const FIXTURE_DONE = FIXTURE_TEXT.split("\n").filter((l) => /^- \[x\]/.test(l)).length;

function text(result) {
	return result.content.map((c) => c.text).join("");
}

function shaOf(file) {
	return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function scratchProject(changes) {
	const root = mkdtempSync(join(tmpdir(), "openspec-project-"));
	for (const name of changes) {
		mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
		writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), FIXTURE_TEXT);
		// Row 1.1-1.2 of the-goal-starts-only-after-confirmation-of-the-change: a change stands on the reader's word
		// for its explore stage, so the fixture plants that approval and a close of its row is carried.
		writeFileSync(join(root, "openspec", "changes", name, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	}
	return root;
}

// Everything the glue needs is an argument: the CLI call, the filesystem, the version facts, the
// network, the clock. The test drives all five.
function fakeDeps(opts) {
	const o = opts || {};
	const dir = mkdtempSync(join(tmpdir(), "openspec-tool-"));
	const binaryFile = join(dir, "fake-openspec-binary");
	writeFileSync(binaryFile, "fake binary v1\n");
	const calls = { cli: [], cwd: [], install: [], upstream: 0, log: [] };
	const deps = {
		binary: "openspec",
		runCli: async (argv, _timeoutMs, _signal, cwd) => {
			calls.cli.push(argv.slice());
			calls.cwd.push(cwd === undefined ? null : cwd);
			if (o.cliAnswer) return o.cliAnswer(argv, cwd);
			if (o.cliFail) return { code: o.cliFail.code, stdout: o.cliFail.stdout || "", stderr: o.cliFail.stderr || "", killed: false, failedToStart: null };
			if (o.cliHang) return { code: null, stdout: "", stderr: "", killed: true, failedToStart: null };
			return { code: 0, stdout: o.cliStdout || "{\"ok\":true}", stderr: "", killed: false, failedToStart: null };
		},
		cwd: () => dir,
		log: (line) => { calls.log.push(String(line)); },
		readFile: (p) => readFileSync(p, "utf8"),
		writeFile: (p, t) => writeFileSync(p, t),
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
		// The writing tool makes the parent directory of the one file it writes; the fixture does it on the real
		// disk, as the default dependency does.
		mkdir: (p) => { mkdirSync(p, { recursive: true }); },
		installedVersion: () => (o.installed === null ? null : o.installed || "1.15.0"),
		binaryDate: () => o.binaryDate || "2026-10-26",
		fetchUpstream: async () => {
			calls.upstream++;
			return o.upstream === undefined ? { tag: "v1.16.1", date: "2026-11-07" } : o.upstream;
		},
		stateFile: join(dir, "state.json"),
		// The marker restart_host leaves outside the process (D4 of the-agent-restarts-its-own-host). The
		// directory is made here because the real default dependency makes it too; a test that wants the write to
		// fail says so itself.
		restartMarkerFile: () => join(dir, "self-restart", "marker.json"),
		selfRestartWindowMs: o.windowMs === undefined ? 600000 : o.windowMs,
		readJson: (p) => {
			try {
				return JSON.parse(readFileSync(p, "utf8"));
			} catch {
				return null;
			}
		},
		writeJson: (p, v) => writeFileSync(p, JSON.stringify(v)),
		ttlMs: o.ttlMs === undefined ? 60000 : o.ttlMs,
		now: () => (o.clock ? o.clock.value : 1000),
		binPath: () => binaryFile,
		runInstall: (version) => {
			calls.install.push(version);
			writeFileSync(binaryFile, `fake binary v${version}\n`);
			return { code: 0, stdout: `installed ${version}`, stderr: "", killed: false, failedToStart: null };
		},
		callTimeoutMs: 5000,
		maxAnswerChars: 24000,
		// The session this process belongs to, which the record names as the holder of a change.
		sessionId: () => (o.sessionId === undefined ? "test-session" : o.sessionId),
		// Row 3.1: the shared fixture answers "no installer record anywhere" unless a test points it at one, so a test
		// that reaches the map tool fails on an assertion of its own rather than on a missing function.
		surfaceRecords: () => (o.records === undefined ? [] : o.records),
		// Row 3.2: what the harness says about its own tools. A fixture that never asks gets the same answer the
		// default gives on a harness with no tool lists: nothing, which the tool refuses rather than counts.
		sessionToolInventory: () => (o.inventory === undefined ? null : o.inventory),
		// The seam row 2.1 added, carried by the fake as an explicit answer rather than left missing: measured
		// 2026-11-17, a fake that did not know it turned the counts answer into "deps.harnessInstall is not a
		// function". Paths a fake names are marked as its own, so no test can read them as this machine's.
		harnessInstall: () => (o.harnessInstall === undefined ? null : o.harnessInstall),
	};
	return { deps: deps, tools: buildTools(deps), dir: dir, binaryFile: binaryFile, calls: calls };
}

function tool(f, name) {
	const found = f.tools.find((t) => t.name === name);
	assert.ok(found, `the tool is built: ${name}`);
	return found;
}

// Thirteen tools since the-workbench-runs-background-work-and-reports-its-ends added bg_start, bg_status and
// bg_take. The count before that was ten - a-small-local-decision-model-stands-beside-the-tool-choice added
// decision_ask and the reader's word of 2026-11-28 took that model out of the machine again, and the count a
// python tool left behind is what the list held. The list is the project's own inventory, and a tool that arrives
// here without being named in it is a tool nobody reviewed.
// Row 5.2 added the fourteenth: bg_stop, because the background queue could cancel a task and no tool of the
// session reached that cancel. Row 2.2 added the fifteenth: run_measure, the measures this repository keeps handed
// to the run as a tool instead of a shell command the run has to assemble - unregistered by row 1.2 of
// the-machine-stops-measuring-its-runs, which stopped the measuring.
// Row 3.7 of the-system-prompt-holds-rules-not-tool-or-skill-lists added the sixteenth: prompt_surface, the carrier of
// the prepareLoadout decision - a tool the model is never meant to call and its own hook hides, named here because an
// inventory that leaves a registered tool out is an inventory nobody can check.
// Row 3.2 of rules-carry-routes-and-machine-rules-stand-alone added the seventeenth: find_tool, the finding answer a
// run asks once the run-start message composes no catalog of tools (row 3.1) - the name is asked for instead of read.
// Row 3.3 added the eighteenth: foreign_tools, the reading of what other extensions register and the one rule sentence
// a foreign tool earns - offered, never written into the reader's text. Row 1.3 of
// one-finding-door-answers-a-wrong-or-missing-tool-call took that reading into find_tool's action words, so the
// inventory the guard below counts is seventeen again.
// Row 1.1 of the-rule-the-readers-word-is-written-by-its-own-tool added the nineteenth: agent_rules, the tool a standing
// rule goes through, answering no OpenSpec question (the reader's word of 2026-11-30).
// Row 3.1 of validate-stands-as-its-own-tool added the twentieth: openspec_validate, the door a validate question
// goes through instead of a shell call (measured 2026-11-09: 4 of the 6 shell runs were `openspec validate`).
// Row 2.1 of python-tool-moves-to-stategate: python left this inventory for pi-stategate.
test("the workbench unit registers exactly the eight tools the project keeps here", () => {
	const registered = [];
	activate({ registerTool: (t) => registered.push(t.name) }, {
		runCli: async () => ({ code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }),
		cwd: () => process.cwd(),
		stateFile: join(tmpdir(), `openspec-activate-${process.pid}.json`),
	});
	assert.deepEqual(registered.sort(), ["agent_files", "agent_rules", "bg_start", "bg_status", "bg_stop", "bg_take", "find_tool", "openspec"].sort());
});

// Row 1.1 of python-tool-moves-to-stategate: both sides of the inventory leave python to pi-stategate.
test("the workbench inventory leaves python to pi-stategate", () => {
	const names = buildTools(makeDeps({ stateFile: join(tmpdir(), `openspec-python-moves-${process.pid}.json`) })).map((t) => String(t.name));
	const registered = [];
	activate({ registerTool: (t) => registered.push(t.name) }, {
		runCli: async () => ({ code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }),
		cwd: () => process.cwd(),
		stateFile: join(tmpdir(), `openspec-python-moves-activate-${process.pid}.json`),
	});
	assert.deepEqual(
		{ buildTools: names.includes("python"), activate: registered.includes("python") },
		{ buildTools: false, activate: false },
		`the inventory still claims python: ${JSON.stringify({ buildTools: names.includes("python"), activate: registered.includes("python") })}`,
	);
});

// Row 2.1 of bridge-tools-and-session-handoff: the three tools whose act is the bridge's or the process's own are
// not this unit's to register, and nothing here takes them back. Both sides of the seam are asked - the list
// buildTools hands and the list activate registers - because a tool standing on one side only is a tool no run is
// ever handed, and a tool that stands on both sides of the split is a tool two units claim.
test("the workbench registers none of the three tools the bridge unit owns", () => {
	const names = buildTools(makeDeps({ stateFile: join(tmpdir(), `openspec-absent-${process.pid}.json`) })).map((t) => String(t.name));
	for (const gone of ["restart_host", "journal", "ask_user_question"]) {
		assert.equal(names.indexOf(gone), -1, `buildTools still hands back ${gone}: ${names.join(", ")}`);
	}
	const registered = [];
	activate({ registerTool: (t) => registered.push(t.name) }, {
		runCli: async () => ({ code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }),
		cwd: () => process.cwd(),
		stateFile: join(tmpdir(), `openspec-absent-activate-${process.pid}.json`),
	});
	for (const gone of ["ask_user_question", "restart_host", "journal"]) {
		assert.equal(registered.indexOf(gone), -1, `activate() still registers ${gone}: ${registered.join(", ")}`);
	}
});

test("and it subscribes to the events its guards and its settle probe need", () => {
	const events = [];
	// Task 2.1 of the-rules-file-watch-is-put-back-and-says-nothing records every watch this call opens.
	const watches = [];
	activate({ registerTool: () => undefined, on: (name) => events.push(name) }, {
		runCli: async () => ({ code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }),
		stateFile: join(tmpdir(), `openspec-events-${process.pid}.json`),
		watchFile: (path) => { watches.push({ path: String(path) }); return { close: () => undefined }; },
	});
	assert.deepEqual(
		events.sort(),
		[
			"agent_before_settle",
			"agent_before_settle",
			"agent_end",
			"agent_end",
			"agent_end",
			"agent_settled",
			"agent_settled",
			"agent_start",
			"before_agent_start",
			"before_agent_start",
			"before_agent_start",
			"before_agent_start",
			"before_agent_start",
			"before_provider_request",
			"cache_warming_decision",
			"context",
			"context",
			"input",
			"message_end",
			"message_end",
			"session_compact",
			"session_compact",
			"session_compact_failed",
			"session_shutdown",
			"session_shutdown",
			"session_shutdown",
			"session_start",
			"session_start",
			"session_start",
			"session_tree",
			"tool_call",
			"tool_result",
			"tool_result",
			"tool_result",
			"tool_result",
			"tool_result",
		],
		"and for task 2.1 of the-rules-file-watch-is-put-back-and-says-nothing a second session_start and a second session_shutdown - the watch over the home of the live rules texts is opened by a session start and closed by the session end, and it names no file it cares about; tool_call for the two pointers, and tool_result five times - the source-search pointer of row 1.2 of guards-declare-instead-of-refusing, which travels with the result of a search that ran rather than in front of a call it would have stopped, the shell bound of row 3.2 of no-foreground-shell-step-runs-unbounded, the wrapper-parse advice of row 1.1 of the-tool-surface-answers-its-own-failures, and the count of a rule-named skill opened once per session that row 1.7 of rules-are-complied-with-and-reconciled-at-every-boundary adds, which writes a journal line and injects nothing - one tool_result subscription fewer than before, because the handler that stamped the duty line onto every sixth tool result left with row 1.1 of the-rules-reminder-stops-interrupting-tool-results and a tool now answers with its own result alone; before_agent_start six times - the mode notice of row 3.1 and the work briefing, because one run-start handler injects one message, the standing machine rules of row 1.1 of the-machine-rules-come-from-the-extension, which mutates systemPromptOptions.sections in place instead of injecting a message, the code-pattern declaration of row 3.1 of enforced-drafts-and-mechanical-tool-choice, which widens the declared set and hands no message, the skill selection of rows 1.2-1.3 of a-run-is-told-the-skills-it-chose, which restates the skills section in place for the same reason the standing rules do, and the standing prompt of row 3.2 of the-system-prompt-holds-rules-not-tool-or-skill-lists, which forces the composed text as the whole prompt and hands no message; session_compact once for the recall pointer of row 4.1 of that change, which appends one entry to the agent's own record and writes nothing into the prompt; agent_end, agent_before_settle and agent_settled for the settle events whose arrival the loop and the probe write down; and for rows 1.1-1.4 of unexecuted-calls-are-carried-back-in-the-run a second agent_before_settle, plus message_end, turn_end and agent_start - the written-call correction reads the closing assistant message at message_end, asks at both boundaries because pi dispatches turn_end only when the loop continues, and clears its own bound at agent_start; and for rows 1.2-1.3 of the-standing-rules-are-watched-not-re-read-every-run a third agent_before_settle, which names the numbered rules that moved while that run was going - the boundary that used to name the moved rules to the run is gone with row 1.1 of a-changed-rules-file-rebuilds-context-and-prompt - a rule a session writes with its own tool call reaches its requests, not its conversation; the session_start left in the list is the named moment of the paragraph below it, and the session_shutdown ends the queue of written calls that were never run; and before_provider_request for row 1.5, which rewrites the machine_rules block of a request the run is about to send when that section stands stale or stands nowhere - once per request that needs it, and a request that already carries the block is sent the payload it was given; and for rows 1.2-1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives session_start, session_tree, context and session_compact_failed - the named moments each ask for a look at the block from the held reading rather than a new reading of the file - a second agent_end, which names what that look examined, and a second session_compact, which puts the marked block back as its own entry after any summary that holds no block, whoever wrote the summary - rows 1.1-1.2 of compaction-leaves-the-summary-to-its-writer leave the extension no session_before_compact subscription, so the summary stands as its writer wrote it - together with cache_warming_decision, which stops a prompt whose rules moved from being kept warm; and for rows 1.7-1.8 of the-standing-rules-block-is-placed-and-counted a second message_end, which writes the reminder onto the last line of every user message the run receives and onto no message of another role; and for rows 1.1-1.4 of no-foreground-shell-step-runs-unbounded a third agent_end, which forgets the shell calls this extension bounded so the next run starts with none, and a second tool_result, which says beside a call the bound stopped that the bound stopped it; and for row 1.5 of rules-are-complied-with-and-reconciled-at-every-boundary a fourth tool_result, which carries the reminder to check the step against the rules at the interval kernel.js names, so the reminder recurs during the work instead of riding only the reader's message; and for row 2.2 of one-finding-door-answers-a-wrong-or-missing-tool-call a sixth tool_result, which answers a call the machine refused for its arguments with the argument names and the action words its own declaration carries, and speaks only where nothing in the script ran; and for row 2.3 of the same change a seventh tool_result, which carries the finding result for a tool name the script reached for that this process does not report - the one tool that fits or the plain statement that the work goes to bash; and for row 1.1 of the-changed-skill-is-pulled-from-the-context-and-read-again one more tool_result, which arms an asynchronous watch on a skill file the moment a file-open call opens it and holds the reading's stamp - the watch the pull of that change consults, held memory a request never reads a file for; and for row 1.3 of the same change a second context, which releases a watch when the conversation the next request is built from no longer holds an opening of the skill's file - the scan reads the messages in memory and reads no file - and a third session_shutdown, which closes every watch when the session ends, as the rule watches close; and for row 1.4 of the same change a third message_end, which arms the watch on the file a skill-shaped block names - pi's /skill:name expansion writes the block into the user message and message_end sees it as it arrives, off the request path; and for row 1.1 of a-half-applied-edit-keeps-repeating an eighth tool_result, which settles the file a writing call holds when its own answer arrives, so the next writing call of the same script is checked against the file that call left; and for rows 1.1-2.1 of remove-the-thought-loop-guard the guard's subscriptions stand removed - no message_start and no message_update, one agent_settled and one session_shutdown fewer than the guard's shape carried - while an input and a session_start stay, clearing the unfinished-work tell's counter on a new user turn and a new session, the counter the settle probe's telling is bounded by"
	);
	// The watch of task 2.1 is opened by a session start: a factory that registers its handlers and starts no session
	// has opened no watcher - the case the removed watch carried as "the factory that starts no session opens no
	// watcher", stated again in the shape this change gives it.
	assert.equal(watches.length, 0, `activate() opened a watcher before any session started: ${JSON.stringify(watches.map((w) => w.path))}`);
});

test("changes: every active change comes back with its open and closed row counts", async () => {
	const f = fakeDeps();
	const root = scratchProject(["alpha-change", "beta-change"]);
	const res = await tool(f, "openspec").execute("c1", { action: "changes", project: root });
	const body = text(res);
	assert.ok(body.includes(`alpha-change: ${FIXTURE_OPEN} open of ${FIXTURE_OPEN + FIXTURE_DONE} tasks (${FIXTURE_DONE} closed)`), `the counts come from the rows, not the CLI: ${body.split("\n")[1]}`);
	assert.ok(body.includes(`beta-change: ${FIXTURE_OPEN} open`), "every change is listed");
	assert.ok(body.includes(`open rows across active changes: ${2 * FIXTURE_OPEN}`), "and the total across changes is counted in the same call");
	assert.equal(res.details.openRows, 2 * FIXTURE_OPEN, "the total is in the details too");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// The half of that answer this repository read out of three proposal.md files in the shell on 2026-11-14: what
// each active change is about. The words come from the change's own files, and the answer says which file they
// came from, because a proposal is the plan as written and not a summary of the work done since.
test("the active-change answer carries each change's own words about itself (7.2)", async () => {
	const root = scratchProject(["alpha-change", "beta-change", "gamma-change", "delta-change"]);
	const dir = (n) => join(root, "openspec", "changes", n);
	writeFileSync(join(dir("alpha-change"), "README.md"), "# alpha-change\n\nThe centre lives in one package today; this change moves it into three.\n");
	writeFileSync(join(dir("beta-change"), "README.md"), "# beta-change\n\n");
	writeFileSync(join(dir("gamma-change"), "proposal.md"), "# gamma-change\n\n## Why\n\nA change made by hand keeps no note, so its proposal\nis the only place its purpose is written down at all.\n\n## What Changes\n\n- a bullet\n");
	const longNote = "The answer lists the active changes and says what each of them is about, in its own words, bounded and stamped. ".repeat(6).trim();
	writeFileSync(join(dir("delta-change"), "README.md"), `# delta-change\n\n${longNote}\n`);
	const f = fakeDeps();
	const res = await tool(f, "openspec").execute("c1b", { action: "changes", project: root });
	const body = text(res);
	assert.match(body, /alpha-change: \d+ open of \d+ tasks/, "the row counts keep their place in the line");
	assert.ok(body.includes("what it is about: The centre lives in one package today; this change moves it into three."), `alpha's own note arrives under its counts: ${body}`);
	assert.ok(body.includes("what it is about: A change made by hand keeps no note, so its proposal is the only place its purpose is written down at all."), `gamma, which has no README.md at all, is answered from the opening of its proposal: ${body}`);
	assert.match(body, /written down at all\. - words from proposal\.md, the plan as it was written/, `and the answer says in words that those words came from the proposal, not from a note: ${body}`);
	assert.match(body, /what it is about: this change keeps no words about itself - no note in its README\.md, no opening paragraph under ## Why in its proposal\.md/, `beta, whose README holds only its title and which has no proposal at all, is answered in words rather than as a blank: ${body}`);
	const cutLine = body.split("\n").find((l) => l.includes("what it is about: The answer lists the active changes"));
	assert.ok(cutLine, `delta's long note is kept as far as the bound, not dropped whole: ${body}`);
	const bound = /\(kept to (\d+) of (\d+) characters; (\d+) left out\)/.exec(cutLine);
	assert.ok(bound, `and the line counts what the bound cost: ${cutLine}`);
	assert.equal(Number(bound[1]), core.CHANGE_ABOUT_MAX, `the bound it names is the bound the tool keeps: ${bound[1]}`);
	const kept = cutLine.slice("      what it is about: ".length, cutLine.length - bound[0].length - 1);
	assert.ok(kept.length <= core.CHANGE_ABOUT_MAX, `the kept text is inside that bound: ${kept.length}`);
	assert.ok(/\w$/.test(kept), `and it stops at the end of a word, never inside one: ${JSON.stringify(kept.slice(-24))}`);
	assert.equal(Number(bound[3]), Number(bound[2]) - kept.length, `the characters it names left out are the characters that are missing: ${bound[3]} of ${bound[2]}`);
	assert.equal(res.details.aboutNote, 2, `two changes answered from their own note: ${JSON.stringify(res.details)}`);
	assert.equal(res.details.aboutProposal, 1, "one answered from its proposal");
	assert.equal(res.details.aboutNone, 1, "one had neither, and the answer says which change that was by counting them");
	assert.equal(f.calls.cli.length, 1, `the words and the counts cost no second CLI run: ${JSON.stringify(f.calls.cli)}`);
	assert.equal(res.details.cliRuns, 1, "and the answer's own count says one command");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// Row 1.3 of the-verify-line-leaves-the-checklist: an open row arrives as the labelled line the file holds.
test("rows: the open rows arrive as the labelled lines the file holds", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps();
	const res = await tool(f, "openspec").execute("c2", { action: "rows", args: { change: "one-change" }, project: root });
	const body = text(res);
	assert.ok(body.includes(`one-change: ${FIXTURE_OPEN} open of ${FIXTURE_OPEN + FIXTURE_DONE} tasks`), "the header counts the rows");
	assert.ok(body.includes("Store each result"), "an open row is quoted with its title");
	assert.ok(body.includes("  [ ] "), `a listed row is its own labelled line: ${body.slice(0, 240)}`);
	assert.equal(res.details.open, FIXTURE_OPEN, "the wrapper and grep agree about this file");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a failing CLI is an answer that carries the exit code and the CLI's own words", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliFail: { code: 6, stdout: 'Unknown item "no-such-thing". Available items:', stderr: "" } });
	const res = await tool(f, "openspec").execute("c3", { action: "show", args: { item: "no-such-thing" }, project: root });
	const body = text(res);
	assert.equal(res.details.refused, true, "a CLI failure is reported as a refusal, not as a success");
	assert.ok(body.includes("exited 6"), "the exit code is in the answer");
	assert.ok(body.includes("Unknown item"), "and so is the CLI's own message");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a directory without an OpenSpec root is named as one, and nothing is created there", async () => {
	const bare = mkdtempSync(join(tmpdir(), "openspec-noroot-"));
	const f = fakeDeps();
	const res = await tool(f, "openspec").execute("c4", { action: "changes", project: bare });
	assert.ok(text(res).includes("No OpenSpec root"), "the answer says there is no root");
	assert.equal(existsSync(join(bare, "openspec")), false, "and the directory still has no openspec folder");
	assert.equal(f.calls.cli.length, 0, "the CLI was never called where there is no root, so it could not fill one");
	const close = await tool(f, "openspec").execute("c5", { action: "close", change: "x", row: "7.1", evidence: "e", project: bare });
	assert.ok(text(close).includes("No OpenSpec root"), "the close refuses for the same reason");
	assert.equal(existsSync(join(bare, "openspec")), false, "and the close created nothing either");
	rmSync(bare, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a named path answers about that repository, not the one this process sits in", async () => {
	const here = scratchProject(["this-repo-change"]);
	const there = scratchProject(["elsewhere-change"]);
	const f = fakeDeps();
	f.deps.cwd = () => here;
	const res = await tool(f, "openspec").execute("c6", { action: "changes", project: there });
	const body = text(res);
	assert.ok(body.includes("elsewhere-change"), "the answer names the repository that was asked about");
	assert.ok(!body.includes("this-repo-change"), "and the working repository does not leak into the answer");
	assert.ok(body.includes(there), "the answer says where it looked");
	rmSync(here, { recursive: true, force: true });
	rmSync(there, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a close ticks the row, writes the evidence note, and its diff touches nothing else", async () => {
	const root = scratchProject(["one-change"]);
	const file = join(root, "openspec", "changes", "one-change", "tasks.md");
	const before = readFileSync(file, "utf8");
	const f = fakeDeps();
	const res = await tool(f, "openspec").execute("c7", { action: "close", change: "one-change", row: "7.1", evidence: "node --test: 24 tests green; commit eb4d594", project: root });
	const after = readFileSync(file, "utf8");
	const body = text(res);
	assert.ok(body.includes("Closed row 7.1"), "the answer names the row it closed");
	assert.ok(body.includes("before: - [ ] 7.1"), "with the line as it was");
	assert.ok(body.includes("after:  - [x] 7.1"), "and as it is now");
	assert.ok(after.includes("- [x] 7.1 Store each result"), "the tick is on disk");
	assert.match(after, /^ {2}- Measured .*node --test: 24 tests green; commit eb4d594$/m, "the note is on disk in the repository shape");
	const beforeLines = before.split("\n");
	const afterLines = after.split("\n");
	assert.equal(afterLines.length, beforeLines.length + 1, "one line added");
	// What left the file and what entered it: the unticked line out, the ticked line and the note in.
	// Anything else that had been in the file is still in it, line for line.
	const removed = beforeLines.filter((l) => !afterLines.includes(l));
	const added = afterLines.filter((l) => !beforeLines.includes(l));
	assert.equal(removed.length, 1, `exactly one line left the file: got ${JSON.stringify(removed)}`);
	assert.match(removed[0], /^- \[ \] 7\.1 Store each result/, "and it is the addressed row as it was");
	assert.equal(added.length, 2, `exactly two lines entered the file: got ${JSON.stringify(added)}`);
	assert.match(added[0], /^- \[x\] 7\.1 Store each result/, "the ticked row");
	assert.match(added[1], /^ {2}- Measured \d{4}-\d{2}-\d{2}: node --test/, "and the note under it");
	assert.ok(body.includes(`counts now: ${FIXTURE_OPEN - 1} open, ${FIXTURE_DONE + 1} closed, ${FIXTURE_OPEN + FIXTURE_DONE} total`), "the new counts come back in the same answer");
	assert.equal(res.details.open, FIXTURE_OPEN - 1);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a close without evidence, a repeated close, an unknown row and an escaping name are refused, and the file keeps its bytes", async () => {
	const root = scratchProject(["one-change"]);
	const file = join(root, "openspec", "changes", "one-change", "tasks.md");
	const digest = shaOf(file);
	const f = fakeDeps();
	const noEvidence = await tool(f, "openspec").execute("c8", { action: "close", change: "one-change", row: "7.1", evidence: "   ", project: root });
	assert.equal(noEvidence.details.refused, true, "an empty evidence is refused");
	assert.ok(text(noEvidence).includes("without evidence"), "and the refusal says why");
	assert.ok(text(noEvidence).includes('refusing to tick'), `the refusal names the row it refused: ${text(noEvidence).slice(0, 200)}`);
	assert.ok(text(noEvidence).includes('openspec { action: "close" }'), `the refusal names the closer to send: ${text(noEvidence).slice(0, 200)}`);
	assert(!/Verify/.test(text(noEvidence)), `the refusal quotes a criterion: ${text(noEvidence).slice(0, 200)}`);
	const first = await tool(f, "openspec").execute("c9", { action: "close", change: "one-change", row: "1.1", evidence: "measured once", project: root });
	assert.match(text(first), /already closed/, "a row the fixture had closed refuses a second close");
	const again = await tool(f, "openspec").execute("c10", { action: "close", change: "one-change", row: "1.1", evidence: "measured twice", project: root });
	assert.ok(text(again).includes("already closed"), "the same row refuses a second close");
	const unknown = await tool(f, "openspec").execute("c11", { action: "close", change: "one-change", row: "99.9 nothing resembling a row here at all", evidence: "e", project: root });
	assert.ok(text(unknown).includes("no row"), "an unknown row is refused");
	const escaped = await tool(f, "openspec").execute("c12", { action: "close", change: "one-change/../..", row: "7.1", evidence: "e", project: root });
	assert.match(text(escaped), /no tasks.md|No OpenSpec root|refusing to write/, `a change name that points outside its own directory is refused: ${text(escaped).split("\n")[0]}`);
	assert.equal(shaOf(file), digest, "the file on disk is exactly what it was before any refusal");
	const noFile = await tool(f, "openspec").execute("c13", { action: "close", change: "no-such-change", row: "7.1", evidence: "e", project: root });
	assert.match(text(noFile), /no tasks.md/, "a change with no tasks.md is named as such");
	assert.equal(shaOf(file), digest, "and that refusal wrote nothing either");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the state answer reads the version pair once and states the age of its upstream facts", async () => {
	const f = fakeDeps();
	const first = await tool(f, "openspec").execute("s1", { action: "installed",});
	assert.ok(text(first).includes("installed: 1.15.0"), "the installed version");
	assert.ok(text(first).includes("upstream release: v1.16.1 (2026-11-07)"), "the newest upstream tag and its date");
	assert.ok(text(first).includes("behind upstream: yes"), "behind or not");
	assert.equal(f.calls.upstream, 1, "the first call asked the network");
	const second = await tool(f, "openspec").execute("s2", { action: "installed",});
	assert.equal(f.calls.upstream, 1, "the second call used the cache instead of the network");
	assert.ok(text(second).includes("upstream data age"), "and the answer states the age it used");
	rmSync(f.dir, { recursive: true, force: true });

	const stale = fakeDeps({ ttlMs: 1, clock: { value: 1000 } });
	await tool(stale, "openspec").execute("s3", { action: "installed",});
	stale.deps.now = () => 5000;
	const afterBound = await tool(stale, "openspec").execute("s4", { action: "installed",});
	assert.equal(stale.calls.upstream, 2, "past the freshness bound the facts are fetched again");
	assert.ok(text(afterBound).includes("upstream data age"), "and the answer names the age it worked with");
	rmSync(stale.dir, { recursive: true, force: true });

	const dark = fakeDeps({ upstream: { tag: null, date: null } });
	assert.ok(text(await tool(dark, "openspec").execute("s5", { action: "installed",})).includes("behind upstream: unknown"), "an unreachable channel is admitted, not guessed");
	const none = fakeDeps({ installed: null });
	assert.ok(text(await tool(none, "openspec").execute("s6", { action: "installed",})).includes("not installed"), "and a missing binary is said as missing");
	rmSync(dark.dir, { recursive: true, force: true });
	rmSync(none.dir, { recursive: true, force: true });
});

test("the install-state answer reads the installed version once", async () => {
	const f = fakeDeps();
	let reads = 0;
	f.deps.installedVersion = () => {
		reads++;
		return "1.15.0";
	};
	const result = await tool(f, "openspec").execute("install-state-once", { action: "installed" });
	assert.equal(reads, 1, `the answer asked the binary twice: ${reads}`);
	assert.equal(result.details.installed, "1.15.0", "the details and the text use the same reading");
	rmSync(f.dir, { recursive: true, force: true });
});

test("the update plan runs nothing: two calls leave the installed binary byte-identical", async () => {
	const f = fakeDeps();
	const digest = shaOf(f.binaryFile);
	const plan1 = text(await tool(f, "openspec").execute("u1", { action: "update",}));
	const plan2 = text(await tool(f, "openspec").execute("u2", { action: "update",}));
	assert.equal(plan1, plan2, "the plan is the same answer every time it is asked");
	assert.ok(plan1.includes("plan: openspec install 1.16.1"), "it names the command the CLI itself declares");
	assert.ok(plan1.includes(`effect: replaces ${f.binaryFile}`), "and the file it would replace");
	assert.ok(plan1.includes("only after the reader names the update"), "and says whose word runs it");
	assert.equal(f.calls.install.length, 0, "no install ran");
	assert.equal(shaOf(f.binaryFile), digest, "the binary is byte-identical after two plan calls");

	const wrong = await tool(f, "openspec").execute("u3", { action: "update", confirm: "yes" });
	assert.equal(wrong.details.refused, true, "a confirm that is not the target version is refused");
	assert.equal(f.calls.install.length, 0, "and still nothing ran");

	// The reader's named word: the exact target version. The answer carries the before/after pair.
	f.deps.installedVersion = () => (f.calls.install.length === 0 ? "1.15.0" : "1.16.1");
	const applied = await tool(f, "openspec").execute("u4", { action: "update", confirm: "1.16.1" });
	assert.deepEqual(f.calls.install, ["1.16.1"], "the approved run installs exactly that version");
	assert.ok(text(applied).includes("version before: 1.15.0"), "the answer names the version before");
	assert.ok(text(applied).includes("version after:") && text(applied).includes("1.16.1"), "and the version after");
	rmSync(f.dir, { recursive: true, force: true });
});

// Measured 2026-11-09, in the first run that worked a real change through this tool. Two places it
// still reached for the shell: the instruction call, which the CLI refuses without --change while a
// second change is active, and opening or archiving a change, which had no action in the table at all.
test("an instruction names its change: refused among several, filled in when one is active", async () => {
	const many = fakeDeps();
	const root = scratchProject(["one-change", "two-change"]);
	const res = await tool(many, "openspec").execute("i1", { action: "instructions", args: { kind: "proposal" }, project: root });
	assert.match(text(res), /belong to one change/, `the refusal says an instruction belongs to one change: ${text(res).slice(0, 90)}`);
	assert.ok(text(res).includes("one-change") && text(res).includes("two-change"), "and it lists the active changes");
	assert.equal(many.calls.cli.length, 0, "nothing ran while the question was ambiguous");
	const one = fakeDeps();
	const solo = scratchProject(["only-change"]);
	await tool(one, "openspec").execute("i2", { action: "instructions", args: { kind: "proposal" }, project: solo });
	assert.deepEqual(one.calls.cli[0], ["instructions", "proposal", "--change", "only-change", "--json"], "one active change is named for the caller");
});

test("a change opens only on a name that is a name, and never over an existing one", async () => {
	// Row 1.1 of opening-a-change-claims-its-name-before-the-cli-does: the CLI is what claims the name. The fake
	// answers as the real one did on 2026-11-26 in a scratch root at /tmp/claim-test, where an existing
	// openspec/changes/pre-made drew «✖ Error: Change 'pre-made' already exists at …/pre-made» on stderr and an
	// empty stdout, and the directory kept what it held.
	const f = fakeDeps({
		cliAnswer: (argv, cwd) => {
			const name = argv[0] === "new" && argv[1] === "change" ? argv[2] : "";
			const target = join(cwd, "openspec", "changes", name);
			if (name && existsSync(target)) return { code: 1, stdout: "", stderr: `- Creating change '${name}' with schema 'spec-driven'...\n✖ Error: Change '${name}' already exists at ${target}`, killed: false, failedToStart: null };
			return { code: 0, stdout: "{\"ok\":true}", stderr: "", killed: false, failedToStart: null };
		},
	});
	const root = scratchProject(["taken-change"]);
	for (const bad of ["Bad Name", "snake_case", "with/slash", ".."]) {
		const res = await tool(f, "openspec").execute(`n-${bad}`, { action: "new", change: bad, project: root });
		assert.match(text(res), /kebab-case/, `refused ${JSON.stringify(bad)}: ${text(res).slice(0, 80)}`);
	}
	assert.equal(f.calls.cli.length, 0, `a name that is not a name never reaches the CLI: ${JSON.stringify(f.calls.cli)}`);
	const taken = await tool(f, "openspec").execute("n5", { action: "new", change: "taken-change", whose: "the reader", reason: "His word on the explore findings.", project: root });
	assert.match(text(taken), /already exists/, `an existing change is refused, not merged into: ${text(taken)}`);
	assert.equal((taken.details || {}).created, false, `and the answer says nothing was created: ${JSON.stringify(taken.details)}`);
	assert.equal(f.calls.cli.length, 1, `the refusal came from the claim itself - the tool no longer looks first and then creates: ${JSON.stringify(f.calls.cli)}`);
	const reserved = await tool(f, "openspec").execute("n6", { action: "new", change: "archive", project: root });
	assert.match(text(reserved), /not a change name/, "and the archive directory is not a name to take");
	await tool(f, "openspec").execute("n7", { action: "new", change: "fresh-change", whose: "the reader", reason: "His word on the explore findings.", project: root });
	assert.deepEqual(f.calls.cli[1], ["new", "change", "fresh-change", "--json"], `a clean name makes exactly one call, the argv the table builds: ${JSON.stringify(f.calls.cli)}`);
	assert.equal(f.calls.cli.length, 2, `one claim refused by the CLI, one accepted: ${JSON.stringify(f.calls.cli)}`);
});

test("an archive waits for the change name repeated and quotes the open rows first", async () => {
	const f = fakeDeps();
	const root = scratchProject(["one-change"]);
	const asked = await tool(f, "openspec").execute("a1", { action: "archive", change: "one-change", project: root });
	assert.match(text(asked), /needs confirm/, "the refusal says what it wants");
	assert.ok(text(asked).includes(String(FIXTURE_OPEN)), `and it quotes the open rows: ${text(asked).slice(0, 160)}`);
	assert.equal(f.calls.cli.length, 0, "nothing moved");
	const wrong = await tool(f, "openspec").execute("a2", { action: "archive", change: "one-change", confirm: "one-changes", project: root });
	assert.match(text(wrong), /needs confirm/, "a near miss is not the repeat");
	assert.equal(f.calls.cli.length, 0, "and still nothing moved");
	await tool(f, "openspec").execute("a3", { action: "archive", change: "one-change", confirm: "one-change", project: root });
	assert.deepEqual(f.calls.cli[0], ["archive", "one-change", "--json", "--yes"], "the exact name lets exactly one non-interactive confirmed call through");
});

// A query argument that belongs under args used to be dropped when it arrived at the top level, and the call
// then answered a different question than the one asked: measured 2026-11-09, validate given a top-level
// `item` ran `validate --all` and a one-change check reported the whole tree as its answer. A refusal costs
// a call; that shape costs an agent its confidence in every number it quoted from the run. Row 1.2 of
// the-tool-surface-answers-its-own-failures closed it the other way: the argument is read wherever it stands.
test("openspec_read reads an argument that arrived at the top level, and refuses only a disagreement between levels", async () => {
	const f = fakeDeps();
	const root = scratchProject(["one-change"]);
	const flat = await tool(f, "openspec").execute("q1", { action: "validate", item: "one-change", project: root });
	assert.equal(f.calls.cli.length, 1, `the call that named its argument beside the action ran nothing: ${JSON.stringify(f.calls.cli)}`);
	assert.equal(f.calls.cli[0][0], "validate");
	assert.equal(f.calls.cli[0][1], "one-change", "one item, not --all");
	assert.equal(f.calls.cli[0].indexOf("--all"), -1, "and the whole tree is not what was asked for");
	const nested = await tool(f, "openspec").execute("q2", { action: "validate", args: { item: "one-change" }, project: root });
	assert.equal(f.calls.cli.length, 2, `the nested shape was not taken at its word: ${JSON.stringify(f.calls.cli)}`);
	const flatText = text(flat).replace(/\s+/g, " ").trim();
	const nestedText = text(nested).replace(/\s+/g, " ").trim();
	assert.equal(nestedText, flatText, "the two levels answered different questions");
	const clash = await tool(f, "openspec").execute("q3", { action: "validate", item: "one-change", args: { item: "other-change" }, project: root });
	assert.match(text(clash), /both levels/, `one name at both levels saying different things was answered: ${text(clash).slice(0, 240)}`);
	assert.equal(f.calls.cli.length, 2, `the refused call ran a command: ${JSON.stringify(f.calls.cli)}`);
});

// --- the shell pointer (change the-openspec-skills-call-the-tools-not-the-shell, row 1.2, and row 1.4 of
// guards-declare-instead-of-refusing): the hook runs a covered shell question and carries the call to make with
// its result.
test("the shell pointer runs a covered question and carries the call to make with its result", async () => {
	const handlers = {};
	const lines = [];
	const cli = [];
	activate({
		registerTool: () => undefined,
			// Every subscription of this extension is kept, in registration order: the extension now
		// holds more than one tool_result handler (the source-search pointer of row 1.2 of
		// guards-declare-instead-of-refusing and the bound notice of row 1.4 of
		// no-foreground-shell-step-runs-unbounded), and a fixture that kept only the last one would lose the first.
		on: (name, h) => {
			const held = handlers[name] || [];
			held.push(h);
			handlers[name] = held;
		},
	}, {
		runCli: async (argv) => { cli.push(argv); return { code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }; },
		cwd: () => process.cwd(),
		stateFile: join(tmpdir(), `openspec-pointer-${process.pid}.json`),
		log: (line) => { lines.push(line); },
	});
	assert.ok(handlers["tool_call"], "the extension subscribes to tool_call");
	const handle = async (event) => {
		for (const h of handlers["tool_call"]) {
			const answer = await h(event);
			if (answer !== undefined) return answer;
		}
		return undefined;
	};
	// tool_result handlers chain: each one receives the content the previous one returned (docs/extensions.md).
	const carryResult = async (event, initial) => {
		let blocks = initial;
		for (const h of handlers["tool_result"]) {
			const patch = await h(Object.assign({}, event, { content: blocks }));
			if (patch && patch.content) blocks = patch.content;
		}
		return blocks;
	};
	const attempt = { toolName: "bash", toolCallId: "t1", input: { command: "cd /repo && openspec validate some-change --type change --strict --json" } };

	const first = await handle(attempt);
	assert.equal(first, undefined, `the first attempt is blocked instead of run: ${JSON.stringify(first)}`);

	// Row 1.4 of guards-declare-instead-of-refusing moved this pointer from the blocking half of tool_call to the
	// channel beside a call that ran: tool_result can modify the result (docs/extensions.md), and the exact call
	// to make instead travels with it.
	let resultBlocks = [{ type: "text", text: "the shell answered" }];
	for (const h of handlers["tool_result"]) {
		const patch = await h({ toolName: "bash", toolCallId: "t1", input: attempt.input, content: resultBlocks, isError: false });
		if (patch && patch.content) resultBlocks = patch.content;
	}
	const carried = { content: resultBlocks };
	const text = ((carried && carried.content) || []).map((part) => (part && part.text) || "").join(" ");
	// Row 3.4 of validate-stands-as-its-own-tool: the pointer names the validate door of its own, not the read action.
	assert.ok(text.includes('openspec({ action: "validate", args: { item: "some-change", strict: true } })'), `the result carries no call to make instead: ${text}`);
	assert.equal(cli.length, 0, "the extension ran no command of its own");

	// The chained case is the reason the block is gone rather than a rule to keep: measured 2026-11-18 at call
	// 3167 of one session, a covered question chained to a `git commit` was refused and the commit went with the
	// line without a word - the next command's log is what showed it missing. A line that runs loses nothing.
	const chained = await handle({ toolName: "bash", toolCallId: "t2", input: { command: "cd /repo && openspec status another-change --json && git commit -q -F /tmp/msg.txt" } });
	assert.equal(chained, undefined, `a covered question chained to other commands stopped the whole line: ${JSON.stringify(chained)}`);
	assert.equal(lines.filter((l) => l.startsWith("openspec-pointer: a shell run of openspec status ran")).length, 1, `the run is logged with the call that answers the same question: ${lines.join(" | ")}`);
	assert.equal(lines.filter((l) => l.startsWith("openspec-pointer:") && /was blocked/.test(l)).length, 0, `a line still refuses somewhere: ${lines.join(" | ")}`);

	// what the pointer has no opinion about (init, store list and templates were the tool's own
	// answers before the evening was out - see the covered assertions below)
	assert.equal(await handle({ toolName: "bash", input: { command: "openspec update" } }), undefined, "refreshing generated files is not the tool's question");
	assert.equal(await handle({ toolName: "bash", input: { command: "openspec view" } }), undefined, "the interactive dashboard is not a question");
	assert.equal(await handle({ toolName: "bash", input: { command: "openspec store setup my-store" } }), undefined, "registering a store is the machine's business");
	assert.equal(await handle({ toolName: "read", input: { path: "tools/agent-extensions/workbench.ts" } }), undefined, "another tool is not bash");
	assert.equal(await handle({ toolName: "bash", input: {} }), undefined, "a bash call with no command is nobody's business");

	// a different command is a different question, and it is answered the same way: it runs, its result carries
	// its own call.
	const otherEvent = { toolName: "bash", toolCallId: "t3", input: { command: "openspec archive done-change --json --yes" } };
	const other = await handle(otherEvent);
	assert.equal(other, undefined, `another command was blocked on its own first attempt: ${JSON.stringify(other)}`);
	let otherBlocks = [{ type: "text", text: "the shell answered" }];
	for (const h of handlers["tool_result"]) {
		const patch = await h({ toolName: "bash", toolCallId: "t3", input: otherEvent.input, content: otherBlocks, isError: false });
		if (patch && patch.content) otherBlocks = patch.content;
	}
	const otherText = otherBlocks.map((part) => (part && part.text) || "").join(" ");
	assert.ok(otherText.includes("openspec({"), `its result carries no call to make instead: ${otherText}`);
	assert.ok(otherText.includes('openspec({ action: "archive", change: "done-change", confirm: "done-change" })'), `the archive pointer carries the confirm the tool asks for: ${otherText}`);

	// the three verbs that became answers this evening
	const nowOurs = [
		["openspec store list --json", 'openspec({ action: "stores" })'],
		["openspec templates --json", 'openspec({ action: "templates" })'],
		['openspec init /srv/project --tools pi', 'openspec({ action: "init", project: "/srv/project", confirm: "/srv/project" })'],
	];
	for (const [index, pair] of nowOurs.entries()) {
		const command = { toolName: "bash", toolCallId: `ours-${index}`, input: { command: pair[0] } };
		const ran = await handle(command);
		assert.equal(ran, undefined, `covered now, so run rather than blocked: ${pair[0]}`);
		const carried = (await carryResult({ toolName: "bash", toolCallId: `ours-${index}`, input: command.input, isError: false }, [{ type: "text", text: "the shell answered" }])).map((part) => (part && part.text) || "").join(" ");
		assert.ok(carried.includes(pair[1]), `the pointer names the call for ${pair[0]}: ${carried}`);
	}
	// and the CLI's own help stays somebody's reading matter
	assert.equal(await handle({ toolName: "bash", input: { command: "openspec validate --help" } }), undefined, "the CLI's own help is not a question");
	assert.equal(await handle({ toolName: "bash", input: { command: "grep -rn openspec.validate .pi/skills/" } }), undefined, "a mention inside a command is not a run");
});

// --- the three project questions that were steps in the shell (change one-openspec-skill-carries-the-pipeline, rows 1.2-1.5)
test("the project tool answers stores and templates, and refuses to make a root without the path repeated", async () => {
	const f = fakeDeps({ cliStdout: JSON.stringify({ stores: [], status: [] }) });
	const project = tool(f, "openspec");

	const stores = await project.execute("p1", { action: "stores" });
	assert.deepEqual(f.calls.cli[f.calls.cli.length - 1], ["store", "list", "--json"], "the CLI is asked the way it declares the question");
	assert.match(text(stores), /stores/, `the CLI's own words come through: ${text(stores).split("\n")[0]}`);

	// The answer itself is not what this row holds: the row is about the argv the CLI is asked with, and the
	// assertion below reads it from the recorded calls. The call is the point, so no name is given to its text.
	await project.execute("p2", { action: "templates" });
	assert.deepEqual(f.calls.cli[f.calls.cli.length - 1], ["templates", "--json"]);
	const withSchema = await project.execute("p3", { action: "templates", schema: "spec-driven" });
	assert.deepEqual(f.calls.cli[f.calls.cli.length - 1], ["templates", "--json", "--schema", "spec-driven"], "the schema is the CLI's own argument");
	assert.ok(!text(withSchema).startsWith("openspec_project:"), `a read answers, it does not refuse: ${text(withSchema).slice(0, 60)}`);

	const before = f.calls.cli.length;
	const noPath = await project.execute("p4", { action: "init" });
	assert.match(text(noPath), /needs the project in project, given as its absolute path/, `a relative or missing project is refused by name: ${text(noPath).slice(0, 96)}`);
	const noConfirm = await project.execute("p5", { action: "init", project: "/srv/project" });
	assert.match(text(noConfirm), /confirm repeats that path exactly/, `the write waits for the path repeated: ${text(noConfirm).slice(0, 90)}`);
	assert.match(text(noConfirm), /--tools none/, `and says what it would configure: ${text(noConfirm).slice(0, 160)}`);
	assert.equal(f.calls.cli.length, before, "no CLI ran for either refusal");

	const done = await project.execute("p6", { action: "init", project: "/srv/project", confirm: "/srv/project" });
	assert.deepEqual(f.calls.cli[before], ["init", "/srv/project", "--tools", "none"], "the one write runs once, with no agent instruction files");
	assert.equal(f.calls.cli.length, before + 1, "and exactly once");
	assert.equal(done.details.created, true, "the answer says a root was created");
	assert.equal(done.details.agentFiles, "none", "and names what it refused to configure");
});

test("the guidelines carry the pipeline and the store, so no skill has to restate them", async () => {
	const f = fakeDeps();
	const q = tool(f, "openspec");
	const joined = (q.promptGuidelines || []).join("\n");
	assert.match(joined, /propose .* apply .* archive/, `the order of the pipeline is in the guidance: ${joined.slice(0, 120)}`);
	assert.match(joined, /Implementation belongs to the apply step/, "and the boundary is stated, not implied");
	assert.match(joined, /action=instructions with kind/, "the artifact guidance is named as a call, not a skill");
	assert.match(joined, /A store is an argument/, "the store rule is one line, not twelve recipes");
	const project = tool(f, "openspec");
	assert.match((project.promptGuidelines || []).join("\n"), /Never initialize on the side/, "the no-side-initialization rule is where the write lives");
	const change = tool(f, "openspec");
	assert.ok((change.parameters.properties.store || {}).type === "string", "the writes take the store as an argument");
	assert.ok((q.parameters.properties.args || {}).description.includes("store"), "and the query says so in its own argument description");
});

// Row 1.3 of each-extension-stands-in-its-own-repository: a store is a registered repository, and the
// registry is the CLI's own answer. A call naming one reads that repository - on the CLI line and in the
// files the tool reads - and a call naming an id the machine does not register is refused with the ids it
// does know, never answered from the session's own directory.
test("a registered store arrives on the CLI line and names its own root; an unknown id is refused (1.3)", async () => {
	const stored = scratchProject(["stored-change"]);
	const session = scratchProject(["sessions-change"]);
	const f = fakeDeps({
		cliAnswer: (argv) => {
			if (argv.join(" ").includes("store list --json")) {
				return { code: 0, stdout: JSON.stringify({ stores: [{ id: "team-store", root: stored }], status: [] }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: "{\"changes\":[]}", stderr: "", killed: false, failedToStart: null };
		},
	});
	const q = tool(f, "openspec");
	const asked = await q.execute("s1", { action: "changes", args: { store: "team-store" } });
	const line = f.calls.cli[f.calls.cli.length - 1];
	assert.deepEqual(line.slice(line.length - 2), ["--store", "team-store"], `the flag arrives last, where the CLI wants it: ${line.join(" ")}`);
	assert.deepEqual(line.slice(0, 2), ["list", "--json"], `and the question itself is unchanged: ${line.join(" ")}`);
	assert.match(text(asked), /stored-change/, `the answer is the store repository's own change: ${text(asked).slice(0, 200)}`);
	assert.ok(!text(asked).includes("sessions-change"), `and not the change sitting in the session's directory: ${text(asked).slice(0, 200)}`);

	const unknown = await q.execute("s1b", { action: "changes", args: { store: "no-such-store" } });
	assert.match(text(unknown), /no store named "no-such-store"/, `an id the machine does not register is refused: ${text(unknown).slice(0, 160)}`);
	assert.match(text(unknown), /team-store/, `and the refusal names the stores it does know: ${text(unknown).slice(0, 160)}`);
	assert.ok(!text(unknown).includes("sessions-change"), `no answer is built from the calling project: ${text(unknown).slice(0, 160)}`);

	const byPath = await q.execute("s1c", { action: "changes", project: stored });
	assert.match(text(byPath), /stored-change/, `a path still names its own root: ${text(byPath).slice(0, 160)}`);

	const refused = await q.execute("s2", { action: "doctor", project: session, args: { storey: "misspelled" } });
	assert.match(text(refused), /does not take storey/, `an argument the action does not declare is refused, not dropped: ${text(refused).slice(0, 90)}`);
});

// --- one call answers a batch, and the whole-change answer (change
// one-openspec-call-answers-a-batch-or-a-whole-change, rows 1.1-1.3, 2.1)

const STATUS_JSON = JSON.stringify({
	changeName: "one-change",
	schemaName: "spec-driven",
	planningHome: { kind: "repo", root: "THE-PROCESS-ROOT", changesDir: "openspec/changes", defaultSchema: "spec-driven" },
	changeRoot: "openspec/changes/one-change",
	isComplete: true,
	artifacts: [
		{ id: "proposal", outputPath: "proposal.md", status: "done", requires: [] },
		{ id: "specs", outputPath: "specs/**/*.md", status: "done", requires: ["proposal"] },
		{ id: "design", outputPath: "design.md", status: "done", requires: ["proposal"] },
		{ id: "tasks", outputPath: "tasks.md", status: "done", requires: ["specs", "design"] },
	],
	root: { path: "THE-PROCESS-ROOT", source: "nearest" },
});

const VALIDATE_OK = JSON.stringify({ items: [{ id: "one-change", type: "change", valid: true, issues: [] }], summary: { totals: { items: 1, passed: 1, failed: 0 } }, version: "1.0" });

function cliStdoutFor(argv) {
	if (argv[0] === "status") return STATUS_JSON;
	if (argv[0] === "validate") return VALIDATE_OK;
	return "{\"ok\":true}";
}

function listFiles(dir, base, out) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, entry.name);
		if (entry.isDirectory()) listFiles(p, base, out);
		else out.push(`${relative(base, p)} ${shaOf(p)}`);
	}
	return out.sort();
}

test("a batch of questions comes back under its own headings, in the order asked, from one call", async () => {
	const root = scratchProject(["one-change", "second-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b1", {
		calls: [{ action: "changes" }, { action: "rows", args: { change: "one-change" } }, { action: "context" }],
		project: root,
	});
	const body = text(res);
	assert.ok(body.startsWith("=== 1 of 3: changes ===\n"), `the first heading stands over the first answer: ${body.slice(0, 30)}`);
	assert.ok(body.indexOf("=== 2 of 3: rows change=one-change ===") > body.indexOf("=== 1 of 3"), "the second question keeps the caller's order and names its change");
	assert.ok(body.indexOf("=== 3 of 3: context ===") > body.indexOf("=== 2 of 3"), "and the third keeps it too");
	assert.ok(body.includes(`one-change: ${FIXTURE_OPEN} open of`), `the counts ride inside the answer they came from: ${body.split("\n")[1]}`);
	assert.ok((body.match(/  \[ \] /g) || []).length >= 2, `the rows answer lists each open row as its labelled line: ${body.slice(0, 240)}`);
	assert.equal(res.details.cliRuns, 3, "one CLI run per question, no more");
	assert.equal(res.details.questions, 3, "the call says how many questions it answered");
	assert.equal(f.calls.cli.length, 3, "and the CLI was asked exactly that");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("exact duplicate batch questions share one read and keep every heading", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("batch-duplicates", {
		calls: [
			{ action: "rows", args: { change: "one-change", limit: 1 } },
			{ action: "rows", args: { limit: 1, change: "one-change" } },
			{ action: "context" },
		],
		project: root,
	});
	const body = text(res);
	assert.equal(res.details.questions, 3, "both requested questions remain in the answer");
	assert.equal(res.details.answered, 3, "the duplicate is answered, not dropped");
	assert.equal(res.details.cliRuns, 2, `the same action, arguments and root run once: ${JSON.stringify(res.details)}`);
	assert.equal(f.calls.cli.length, 2, "the CLI saw one rows read and one context read");
	assert.ok(body.indexOf("=== 1 of 3: rows") >= 0 && body.indexOf("=== 2 of 3: rows") > body.indexOf("=== 1 of 3"), `the duplicate keeps its own heading and position: ${body.slice(0, 300)}`);
	assert.ok(body.indexOf("=== 3 of 3: context") > body.indexOf("=== 2 of 3"), "the following question keeps its order");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("independent batch reads run in a bounded pool", async () => {
	const root = scratchProject(["one-change"]);
	let active = 0;
	let maxActive = 0;
	const f = fakeDeps({
		cliAnswer: async () => {
			active++;
			maxActive = Math.max(maxActive, active);
			await new Promise((resolve) => setTimeout(resolve, 25));
			active--;
			return { code: 0, stdout: "{\"ok\":true}", stderr: "", killed: false, failedToStart: null };
		},
	});
	const res = await tool(f, "openspec").execute("batch-pool", {
		calls: [{ action: "changes" }, { action: "rows", args: { change: "one-change" } }, { action: "context" }, { action: "status" }],
		project: root,
	});
	assert.equal(res.details.cliRuns, 4, "each distinct question pays its own read");
	assert.equal(f.calls.cli.length, 4);
	assert.ok(maxActive > 1, "independent reads overlap instead of waiting one after another");
	assert.ok(maxActive <= 3, `the pool remains bounded: ${maxActive}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a batch over the cap is refused whole, naming its length, and 0 commands run", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: () => ({ code: 0, stdout: "{\"ok\":true}", stderr: "", killed: false, failedToStart: null }) });
	const asked = [];
	for (let i = 0; i < core.MAX_BATCH_CALLS + 1; i++) asked.push({ action: "changes" });
	const res = await tool(f, "openspec").execute("b2", { calls: asked, project: root });
	const body = text(res);
	assert.match(body, new RegExp(`batch of ${asked.length} questions`), `the refusal states the length it was given: ${body.slice(0, 90)}`);
	assert.match(body, new RegExp(`cap this call answers at once \\(${core.MAX_BATCH_CALLS}\\)`), `and names the cap it broke: ${body.slice(0, 140)}`);
	assert.match(body, /0 commands ran/, "and says plainly that nothing ran");
	assert.equal(f.calls.cli.length, 0, "0 CLI runs for a refused batch");
	assert.equal(res.details.cliRuns, 0, "the details agree with the sentence the reader reads");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("one malformed element answers as it would alone, and the rest of the batch is answered", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b3", {
		calls: [{ action: "no-such-action" }, { action: "changes" }, { action: "rows", args: { change: "one-change" }, item: "stray" }],
		project: root,
	});
	const body = text(res);
	assert.match(body, /unknown action "no-such-action"/, `the bad question answers with the refusal it would get alone: ${body.slice(0, 120)}`);
	assert.ok(body.indexOf("=== 2 of 3: changes ===") > 0 && body.indexOf(`one-change: ${FIXTURE_OPEN} open of`) > 0, "the next question is still answered");
	assert.match(body, /"item" arrived at the top level of batch element 3/, `an argument outside args is refused for that element alone, in the words the single call uses: ${body.slice(-160)}`);
	assert.equal(res.details.refused, 2, "two elements refused");
	assert.equal(res.details.answered, 1, "one answered");
	assert.equal(res.details.cliRuns, 1, "and only the answered one reached the CLI");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a batch that asks every read action the tool has changes no byte of the project", async () => {
	const root = scratchProject(["one-change", "second-change"]);
	mkdirSync(join(root, "openspec", "changes", "one-change", "specs", "probe-capability"), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", "one-change", "specs", "probe-capability", "spec.md"), "# Delta\n");
	writeFileSync(join(root, "openspec", "changes", "one-change", "proposal.md"), "# Proposal\n");
	const before = listFiles(root, root, []);
	const asks = Object.keys(core.ACTIONS).filter(core.isReadOnlyAction).map((action) => {
		const args = {};
		if (action === "rows" || action === "linked") args.change = "one-change";
		if (action === "show" || action === "spec" || action === "validate") args.item = "one-change";
		if (action === "instructions") args.kind = "proposal";
		return { action: action, args: args };
	});
	assert.ok(asks.length <= core.MAX_BATCH_CALLS, `every read action fits in one batch: ${asks.length} against the cap ${core.MAX_BATCH_CALLS}`);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b4", { calls: asks, project: root });
	const body = text(res);
	for (const heading of asks.map((_a, i) => `=== ${i + 1} of ${asks.length}:`)) {
		assert.ok(body.includes(heading), `every question carries its own heading, saw ${heading}`);
	}
	assert.equal(f.calls.cli.length, asks.length, `one run per question: ${f.calls.cli.length}`);
	assert.deepEqual(listFiles(root, root, []), before, "the project is byte-for-byte what it was before the batch");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// --- a call that carries both an action and a list answers both of them (change
// batch-answers-the-whole-question, rows 1.1-1.4). Measured 2026-11-13: a call asking `validate` at the top
// level and `rows` in the list answered the rows alone, and the agent paid two further calls for the question
// the tool had dropped - the second of them for an argument name that action does not read.

// The argument shape that cost two calls of one session's 200 (the transcript of 2026-11-15, #661): a list of
// questions was refused because the schema demanded an `action` the caller had already given inside the list.
test("the read tool's schema stops demanding a repeated action (2.1)", () => {
	const q = tool(fakeDeps(), "openspec");
	const required = q.parameters.required || [];
	assert.ok(!required.includes("action"), `a list of questions is a whole call, so the schema does not require action on top of it: ${JSON.stringify(required)}`);
	assert.ok(q.parameters.properties.calls, `and the list is still offered in the argument list: ${Object.keys(q.parameters.properties).join(", ")}`);
});

test("a call that carries only the list is answered in full, in the order given (2.2)", async () => {
	const root = scratchProject(["one-change", "second-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b7", {
		calls: [{ action: "changes" }, { action: "rows", args: { change: "one-change" } }, { action: "context" }],
		project: root,
	});
	const body = text(res);
	assert.ok(!res.details.refused, `no refusal for want of a question outside the list: ${body.split("\n")[0]}`);
	assert.match(body, /1 of 3: changes/, `the first element keeps its heading: ${body.split("\n").slice(0, 2).join(" / ")}`);
	assert.match(body, /2 of 3: rows/, `the second is answered under its own heading: ${body.split("\n").filter((l) => /^=== /.test(l)).join(" / ")}`);
	assert.match(body, /3 of 3: context/, `and the third: ${body.split("\n").filter((l) => /^=== /.test(l)).join(" / ")}`);
});

test("a call that asks nothing at all names the two arguments it could have carried (2.2)", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b8", { project: root });
	assert.ok(res.details.refused, `a call that carries neither an action nor a list is refused, not answered empty: ${text(res).split("\n")[0]}`);
	const body = text(res);
	assert.match(body, /action/, `and the refusal names the first argument it could have taken: ${body.split("\n")[0]}`);
	assert.match(body, /calls/, `and the second: ${body.split("\n")[0]}`);
	assert.equal(res.details.cliRuns, 0, `and nothing ran for it: ${JSON.stringify(res.details.argv || null)}`);
});

test("the read tool's description says a list without its own action is answered (2.3)", () => {
	const q = tool(fakeDeps(), "openspec");
	assert.match(q.description, /a list of questions[^.]*without[^.]*action[^.]*is answered|without its own action[^.]*answered|the list alone is a complete call/i, `the description carries the shape the caller can reach for: ${q.description.slice(0, 400)}`);
	const callsText = q.parameters.properties.calls.description;
	assert.match(callsText, /without its own action|the list alone/, `and the list's own argument text says the same: ${callsText.slice(0, 300)}`);
	assert.doesNotMatch(callsText, /which the schema requires/, `and no longer claims the schema requires the action it does not: ${callsText.slice(0, 300)}`);
	console.log(`DESCRIPTION LENGTH openspec_read now: ${q.description.length} characters; calls argument text: ${callsText.length}`);
});

// Row 2.2 of the-read-tool-reads-the-root-every-argument-level-names: the tool's account of a list has to say what
// a list does. Measured 2026-11-27 in units/workbench/index.ts:839, the calls text claims the batch is answered
// "against the one root this call resolves" while the batch loop resolves a root per entry.
test("the account of a list says each question is answered from the root its own arguments name (2.2)", () => {
	const q = tool(fakeDeps(), "openspec");
	const callsText = q.parameters.properties.calls.description;
	const storeText = String((q.parameters.properties.store || {}).description || "");
	const projectText = String((q.parameters.properties.project || {}).description || "");
	assert.doesNotMatch(callsText, /against the one root this call resolves/, `the account still claims one root for the whole list: ${callsText.slice(0, 400)}`);
	assert.match(callsText, /its own (store|project)|the root its own arguments name|names its own root/i, `the account never says a question may name its own root: ${callsText.slice(0, 400)}`);
	assert.match(storeText, /args/, `the store argument does not name the level it is read from: ${storeText.slice(0, 300)}`);
	assert.match(projectText, /args|element|question of the list/, `the project argument does not say it is read from an entry's own arguments too: ${projectText.slice(0, 300)}`);
});

test("an action and a list come back as one answered batch", async () => {
	const root = scratchProject(["one-change", "second-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b5", {
		action: "changes",
		calls: [{ action: "rows", args: { change: "one-change" } }, { action: "context" }],
		project: root,
	});
	const body = text(res);
	assert.ok(body.startsWith("=== 1 of 3: changes ===\n"), `the call's own question leads the batch: ${body.slice(0, 40)}`);
	assert.ok(body.includes("=== 2 of 3: rows change=one-change ==="), `the list keeps its order after it: ${body.slice(0, 200)}`);
	assert.ok(body.includes("=== 3 of 3: context ==="), "and the last question of the list is answered too");
	assert.match(body, /the call's own action "changes" ran as question 1 of the batch/, `the answer says what it ran: ${body.slice(0, 200)}`);
	assert.equal(res.details.questions, 3, "the call answered three questions");
	assert.equal(f.calls.cli.length, 3, "three CLI runs for three questions");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a question carried by both the action and the list is answered once", async () => {
	const root = scratchProject(["one-change", "second-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("b6", {
		action: "changes",
		calls: [{ action: "changes" }, { action: "context" }],
		project: root,
	});
	const body = text(res);
	assert.ok(body.startsWith("=== 1 of 2: changes ===\n"), `two questions, not three: ${body.slice(0, 40)}`);
	assert.equal((body.match(/=== \d+ of 2:/g) || []).length, 2, `no heading for a question that was not run: ${body.slice(0, 200)}`);
	assert.match(body, /already in the list/, `and the answer says the question was asked once: ${body.slice(0, 200)}`);
	assert.equal(res.details.questions, 2);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a batch at the cap plus the call's own action is refused whole, naming the count it reached", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const asked = [];
	for (let i = 0; i < core.MAX_BATCH_CALLS; i++) asked.push({ action: "changes" });
	const res = await tool(f, "openspec").execute("b7", { action: "context", calls: asked, project: root });
	assert.match(text(res), new RegExp(`batch of ${core.MAX_BATCH_CALLS + 1} questions`), `the cap counts the call's own question too: ${text(res).slice(0, 120)}`);
	assert.match(text(res), new RegExp(`\\(${core.MAX_BATCH_CALLS}\\)`), "and names the cap");
	assert.equal(f.calls.cli.length, 0, "0 commands run for a refused batch");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a batch one short of the cap plus the call's own action is answered whole", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const asked = [];
	for (let i = 0; i < core.MAX_BATCH_CALLS - 1; i++) asked.push({ action: "changes" });
	const res = await tool(f, "openspec").execute("b8", { action: "context", calls: asked, project: root });
	const body = text(res);
	assert.ok(body.startsWith(`=== 1 of ${core.MAX_BATCH_CALLS}: context ===\n`), `the action's question is the first of ${core.MAX_BATCH_CALLS}: ${body.slice(0, 40)}`);
	assert.equal(res.details.questions, core.MAX_BATCH_CALLS, "the call answered the whole batch up to the cap");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the tool states that a call carrying both an action and a list answers the action first", () => {
	const f = fakeDeps({});
	const t = tool(f, "openspec");
	const hit = (t.promptGuidelines || []).filter((g) => /answers the action first/i.test(g));
	assert.ok(hit.length >= 1, `a promptGuidelines entry must state the rule an agent will read: ${JSON.stringify(t.promptGuidelines)}`);
	rmSync(f.dir, { recursive: true, force: true });
});

test("linked answers the whole change: five parts, each stamped with where it came from", async () => {
	const root = scratchProject(["one-change"]);
	mkdirSync(join(root, "openspec", "changes", "one-change", "specs", "probe-capability"), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", "one-change", "specs", "probe-capability", "spec.md"), "# probe-capability Specification Delta\n");
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
	const res = await tool(f, "openspec").execute("l1", { action: "linked", args: { change: "one-change" }, project: root });
	const body = text(res);
	assert.match(body, /^Linked answer for one-change/, `the answer says what it is: ${body.slice(0, 40)}`);
	assert.match(body, /identity \(from openspec status --change one-change --json\):\n  change: one-change; schema: spec-driven/, "identity in the CLI's own words");
	assert.match(body, /artifacts \(from openspec status --change one-change --json\):\n  proposal: done/, "artifact states in the CLI's own words");
	assert.ok(body.includes(`open rows (from openspec/changes/one-change/tasks.md): ${FIXTURE_OPEN} of`), `the open rows come from the file, stamped with its path: ${body.slice(0, 300)}`);
	assert.ok(/  \[ \] /.test(body), `with the rows listed as the file holds them: ${body.slice(0, 240)}`);
	assert.match(body, /delta capabilities \(under openspec\/changes\/one-change\/specs\/\):\n  probe-capability - specs\/probe-capability\/spec.md/, "the capabilities the delta touches, read from the change directory");
	assert.ok(body.includes("validation (from openspec validate one-change --type change --strict --json): passed (1 of 1 items)"), `validation in the same call: ${body.split("\n").filter((l) => l.startsWith("validation")).join(" | ")}`);
	assert.ok(body.includes(`counts (from openspec/changes/one-change/tasks.md): ${FIXTURE_OPEN} open, ${FIXTURE_DONE} closed`), "and the counts the report quotes");
	assert.equal(res.details.cliRuns, 2, "status and validation: two runs, no more");
	assert.equal(res.details.capabilities, 1, "the capability count is in the details too");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a change with no delta and a validation that refuses still answers its other parts", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps({
		cliAnswer: (argv) => {
			if (argv[0] === "validate") {
				return { code: 1, stdout: JSON.stringify({ items: [{ id: "one-change", issues: [{ level: "ERROR", path: "specs/x/spec.md", message: "must include at least one scenario" }] }], summary: { totals: { items: 1, passed: 0, failed: 1 } } }), stderr: "", killed: false, failedToStart: null };
			}
			return { code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null };
		},
	});
	const res = await tool(f, "openspec").execute("l2", { action: "linked", args: { change: "one-change" }, project: root });
	const body = text(res);
	assert.match(body, /delta capabilities \(under openspec\/changes\/one-change\/specs\/\):\n  no specs\/ directory for this change: its delta touches no capability/, "the missing part says what it is, in words");
	assert.ok(body.includes("validation (from openspec validate one-change --type change --strict --json): refused - openspec exited 1: ERROR specs/x/spec.md: must include at least one scenario"), `a refused validation is the CLI own sentence, not silence: ${body.split("\n").filter((l) => l.startsWith("validation")).join(" | ")}`);
	assert.match(body, /identity \(from openspec status/, "and the other parts are still answered");
	assert.ok(body.includes(`counts (from openspec/changes/one-change/tasks.md): ${FIXTURE_OPEN} open`), "down to the counts");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the CLI is run in the project the call names, not in the directory this process sits in", async () => {
	const here = scratchProject(["this-repo-change"]);
	const there = scratchProject(["elsewhere-change"]);
	const f = fakeDeps({
		cliAnswer: (_argv, cwd) => ({ code: 0, stdout: JSON.stringify({ answeredFrom: cwd || "the-process-directory" }, null, 0), stderr: "", killed: false, failedToStart: null }),
	});
	f.deps.cwd = () => here;
	const res = await tool(f, "openspec").execute("r1", { action: "status", project: there });
	const body = text(res);
	assert.ok(body.includes(there), `the child was spawned in the root the call named: ${body.slice(0, 160)}`);
	assert.ok(!body.includes(here), `and this process's own directory never leaks into the answer: ${body.slice(0, 200)}`);
	assert.equal(f.calls.cwd[f.calls.cwd.length - 1], there, "the working directory the child was given");
	rmSync(here, { recursive: true, force: true });
	rmSync(there, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("write actions ride the one tool and ask for the named word first", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps();
	const q = tool(f, "openspec");
	const res = await q.execute("w-archive", { action: "archive", change: "one-change", project: root });
	assert.ok(res.details.refused || /confirm/i.test(text(res)), `archive asks for the change name repeated: ${text(res).slice(0, 160)}`);
	assert.equal(f.calls.cli.length, 0, `and not one command ran without it: ${JSON.stringify(f.calls.cli)}`);
	assert.ok(q.parameters.properties.action.enum.includes("archive"), "the write actions are the tool's own questions now");
	assert.ok(q.parameters.properties.action.enum.includes("changes"), "while the reads stay in the schema");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// --- the hand tick (change the-tool-surface-pays-for-itself, rows 7.1 and 7.2): a call that closes a row's box
// without carrying its evidence is met by the tool that writes the evidence. Measured 2026-11-12 over three
// transcripts: 16 rows ticked this way, 9 closed by the closer.
test("a row ticked by hand meets the closer first, and the repeat is met the same way", async () => {
	const root = mkdtempSync(join(tmpdir(), "openspec-rowtick-"));
	const changeDir = join(root, "openspec", "changes", "one-change");
	mkdirSync(changeDir, { recursive: true });
	const file = join(changeDir, "tasks.md");
	const text = [
		"# Tasks",
		"",
		"## 1. The group",
		"",
		"- [ ] 1.1 Close a row by hand.",
		"      Verify: the refusal names the row and the call that closes it.",
		"- [x] 1.2 Already closed, with its note.",
		"",
	].join("\n");
	writeFileSync(file, text);
	const handlers = {};
	const lines = [];
	const cli = [];
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, {
		runCli: async (argv) => { cli.push(argv); return { code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }; },
		cwd: () => root,
		log: (line) => { lines.push(line); },
		stateFile: join(root, "state.json"),
	});
	const handle = handlers["tool_call"];
	const flip = {
		toolName: "edit",
		toolCallId: "t1",
		input: { path: file, edits: [{ oldText: "- [ ] 1.1 Close a row by hand.", newText: "- [x] 1.1 Close a row by hand." }] },
	};

	const first = await handle(flip);
	assert.equal(first && first.block, true, `the hand tick is blocked: ${JSON.stringify(first)}`);
	assert.ok(/openspec \{ action: "close"/.test(first.reason), `the reason names the consolidated closer: ${first.reason.slice(0, 200)}`);
	assert.ok(first.reason.includes('change: "one-change"') && first.reason.includes('row: "1.1"'), `and the exact arguments: ${first.reason}`);
	assert.ok(/without carrying any/.test(first.reason), `and the reason says what the tick left out: ${first.reason.slice(0, 240)}`);
	assert.equal(cli.length, 0, "no command ran");

	const prose = { toolName: "edit", toolCallId: "t2", input: { path: file, edits: [{ oldText: "# Tasks", newText: "# Tasks and notes" }] } };
	assert.equal(await handle(prose), undefined, "an edit of prose in the same file is nobody's business");
	const proposal = { toolName: "write", toolCallId: "t3", input: { path: join(changeDir, "proposal.md"), content: "# Why\n" } };
	assert.equal(await handle(proposal), undefined, "an artifact body is written by hand: no verb of ours owns that");
	const other = { toolName: "edit", toolCallId: "t4", input: { path: join(root, "notes.md"), edits: [{ oldText: "- [ ] 9.9 Elsewhere.", newText: "- [x] 9.9 Elsewhere." }] } };
	assert.equal(await handle(other), undefined, "a checkbox outside openspec/changes is not a task row");

	// Row 1.4 of guards-declare-instead-of-refusing retired the byte-identical second chance here: a repeat of a
	// tick with no evidence under it is the same defect asked twice, and what this guard demands - the evidence -
	// is something the very same call can carry through openspec { action: "close" }.
	const again = await handle(flip);
	assert.equal(again && again.block, true, `the same hand tick ran on the second ask: ${JSON.stringify(again)}`);
	assert.ok(again && /openspec \{ action: "close"/.test(String(again.reason)), `and the repeat is answered with the same consolidated closer: ${JSON.stringify(again)}`);
	assert.equal(lines.filter((l) => l.startsWith("openspec-rowtick: a hand tick")).length, 2, `both asks are logged as refusals: ${lines.join(" | ")}`);

	// A whole-file write that reticks an open row is met the same way, and so is the second ask of the same row:
	// row 1.4 of guards-declare-instead-of-refusing took the per-session memory out of this guard, so the refusal is
	// the answer a hand tick gets every time it is brought, in whatever tool it arrives.
	const second = join(root, "openspec", "changes", "second-change");
	mkdirSync(second, { recursive: true });
	writeFileSync(join(second, "tasks.md"), text);
	const rewrite = { toolName: "write", toolCallId: "t5", input: { path: join(second, "tasks.md"), content: text.replace("- [ ] 1.1", "- [x] 1.1") } };
	const fifth = await handle(rewrite);
	assert.equal(fifth && fifth.block, true, "a write that reticks a row the file holds open is met the same way");
	assert.ok(fifth.reason.includes("1.1"), `and it names which row it came to tick: ${fifth.reason.slice(0, 200)}`);

	const rewriteAgain = { toolName: "write", toolCallId: "t6", input: { path: join(second, "tasks.md"), content: text.replace("- [ ] 1.1", "- [x] 1.1") } };
	const sixth = await handle(rewriteAgain);
	assert.equal(sixth && sixth.block, true, `a row is refused every time it is brought, whatever tool carries it: ${JSON.stringify(sixth)}`);

	const evidenced = {
		toolName: "edit",
		toolCallId: "t1-evidenced",
		input: { path: file, edits: [{ oldText: "- [ ] 1.1 Close a row by hand.", newText: "- [x] 1.1 Close a row by hand.\n      Measured 2026-12-22: the focused test passed." }] },
	};
	const allowed = await handle(evidenced);
	assert.equal(allowed, undefined, `a hand tick with measured evidence under the row is allowed: ${JSON.stringify(allowed)}`);

	rmSync(root, { recursive: true, force: true });
});


// Rows 2.1, 3.1 and 3.2 of descriptions-name-what-they-replace. A description is the whole interface
// before the first call: the wasted shell run is prevented in the text, or it is not prevented at all.
test("every tool description names the shell call it stands in for (2.1)", () => {
	const f = fakeDeps();
	for (const t of f.tools) {
		if (t.name !== "openspec") continue;
		assert.match(String(t.description), /In the shell these are greps over openspec/, "the description must name the shell questions it replaces");
	}
	rmSync(f.dir, { recursive: true, force: true });
});

test("the two tools about the install are named for the install (3.1)", () => {
	const f = fakeDeps();
	const names = f.tools.map((t) => t.name);
	assert.ok(names.includes("openspec"), `the state tool is named for the install: ${names.join(", ")}`);
	assert.ok(names.includes("openspec"), `the update tool is named for the install: ${names.join(", ")}`);
	const stale = names.filter((n) => /^openspec_tool_/.test(n));
	assert.deepEqual(stale, [], `the old names are gone: ${names.join(", ")}`);
	rmSync(f.dir, { recursive: true, force: true });
});

test("the project argument is `project`, and the one tool offering `path` offers it for the project place alone (3.2)", async () => {
	const f = fakeDeps();
	const offenders = [];
	for (const t of f.tools) {
		const props = (t.parameters && t.parameters.properties) || {};
		// Row 1.3 of the-rules-tool-writes-to-a-named-place: agent_rules carries an optional path by the
		// reader's word of 2026-12-05 - it names which project under the working root a local rule belongs to,
		// and works for the project target alone. No other tool of the extension offers a property named path.
		if (Object.prototype.hasOwnProperty.call(props, "path") && t.name !== "agent_rules") offenders.push(t.name);
	}
	assert.deepEqual(offenders, [], `no tool of this extension other than agent_rules offers a property named path: ${offenders.join(", ")}`);
	const root = scratchProject(["alpha-change"]);
	const res = await tool(f, "openspec").execute("c1", { action: "changes", project: root });
	assert.ok(text(res).includes("alpha-change: "), `the project argument answers for the named repository: ${text(res).split("\n")[0]}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// --- the criterion reaches the agent whole: in the rows answer, in the whole-change answer, and in the
// refusal of a close without evidence (change rows-answer-carries-the-verify-line, rows 1.3-1.5). Measured
// 2026-11-13: 6 of 28 wasted calls were a shell read of a tasks.md, each one starting where a quoted Verify
// stopped mid-sentence.

const WRAP_TASKS = [
	"# Tasks",
	"",
	"## 1. The criterion is read whole",
	"",
	"- [ ] 1.1 First row of the fixture.",
	"  - Verify: the answer names the field it looked for, says what it did not find, and states",
	"    that no client floor is added; the word that lives only on the last",
	"    line is zephyr-line.",
	"- [x] 1.2 Second row, already closed.",
	"  - Verify: a criterion that fits one line.",
	"  - Measured 2026-11-12: the note that proves the second row, with its own tail.",
	"",
].join("\n");

function wrapProject() {
	const root = scratchProject(["wrap-change"]);
	writeFileSync(join(root, "openspec", "changes", "wrap-change", "tasks.md"), WRAP_TASKS);
	return root;
}

function wrapDeps() {
	return fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }) });
}

// Row 1.3 of the-verify-line-leaves-the-checklist: the rows answer hands the row as the file holds it - one
// labelled line - and does not rebuild the wrapped writing under it into a sentence.
test("the rows answer hands the wrapped row as the file holds it (1.3)", async () => {
	const root = wrapProject();
	const f = wrapDeps();
	const res = await tool(f, "openspec").execute("v1", { action: "rows", args: { change: "wrap-change" }, project: root });
	const body = text(res);
	assert.match(body, /1 open of 2 tasks \(1 closed\)/, `the counts stay the counts: ${body.split("\n")[0]}`);
	assert.match(body, /\[ \] 1\.1 First row of the fixture\./, `the open row arrives as its own labelled line: ${body.slice(0, 500)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the whole-change answer lists the open row the same way (1.4)", async () => {
	const root = wrapProject();
	const f = wrapDeps();
	const res = await tool(f, "openspec").execute("v2", { action: "linked", args: { change: "wrap-change" }, project: root });
	assert.match(text(res), /\[ \] 1\.1 First row of the fixture\./, `the open-rows part of the linked answer carries the row whole: ${text(res).slice(0, 500)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the closer of a wrapped project names the row, the gap and itself when it refuses a tick (1.2)", async () => {
	const root = wrapProject();
	const f = wrapDeps();
	const res = await tool(f, "openspec").execute("v3", { action: "close", change: "wrap-change", row: "1.1", evidence: "", project: root });
	const body = text(res);
	assert.ok(body.includes('refusing to tick'), `the refusal does not name the row it refused: ${body.slice(0, 300)}`);
	assert.ok(body.includes('no evidence'), `the refusal does not say what the call lacks: ${body.slice(0, 300)}`);
	assert.ok(body.includes('openspec { action: "close" }'), `the refusal does not name the closer to send: ${body.slice(0, 300)}`);
	assert(!/Verify/.test(body), `the refusal quotes a criterion: ${body.slice(0, 300)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("the query description names the shell read it replaces, and the read it does not (11)", () => {
	// Measured 2026-11-14 over the last 100 calls of a live session: five shell runs of openspec
	// files, three of them asking for a row count this tool answers. The description has named the
	// CLI verbs since change descriptions-name-what-they-replace; the file read was still unnamed,
	// so the sentence below is the one that had been missing.
	const f = fakeDeps();
	const d = String(tool(f, "openspec").description);
	assert.match(d, /tasks\.md/, "the description names the file an agent reaches for with a grep");
	assert.match(d, /greps over openspec/, `and names the shell readings the call replaces: ${d.slice(0, 200)}`);
	assert.match(d, /What it does not answer/, "and draws the line where the shell is the right tool");
	rmSync(f.dir, { recursive: true, force: true });
});

// ---------- openspec-tool-answers-narrowed-and-described ----------
// The bound (24,000 characters) stays; what changes is that a question too big for it is asked again in
// the CLI's own narrowed shape. Measured 2026-11-14 on this repository's biggest spec, telegram-bridge:
// 153,615 characters whole, 49,743 with --requirements, 1,148 for one requirement, and 88 of its 122
// requirement names in the clipped answer, the newest requirement among the ones cut.

// A CLI that answers like the installed one: the whole spec JSON, or the narrowed one, or one requirement
// in the spec's own markdown, according to the argv it was given.
function specCli(wholeChars, titles) {
	const whole = JSON.stringify({ id: "big", requirementCount: titles.length, overview: "o", requirements: titles.map((t) => ({ name: t, text: "x".repeat(wholeChars) })) });
	return async (argv) => {
		if (argv.includes("--requirements")) return { code: 0, stdout: JSON.stringify({ id: "big", requirementCount: titles.length, requirements: titles.map((t) => ({ name: t })) }), stderr: "", killed: false, failedToStart: null };
		const at = argv.indexOf("--requirement");
		if (at >= 0) {
			const n = Number(argv[at + 1]);
			if (n > titles.length || !titles[n - 1]) {
				// Measured 2026-11-14 on openspec 1.16.1: a number above the count exits 1 with this envelope,
				// pretty-printed like every other JSON answer of the CLI.
				return { code: 1, stdout: JSON.stringify({ status: [{ severity: "error", code: "show_error", message: `Requirement ${n} not found` }] }, null, 2), stderr: "", killed: false, failedToStart: null };
			}
			// And a number the spec holds answers the same envelope with one requirement in it - name, text, and
			// its scenarios carried as rawText (3,107 characters for the largest requirement of telegram-bridge).
			return { code: 0, stdout: JSON.stringify({ id: "big", requirementCount: 1, requirements: [{ name: titles[n - 1], text: "The system SHALL do the thing.", scenarios: [{ name: "It works", rawText: "- **WHEN** a call is made\n- **THEN** it answers" }] }] }, null, 2), stderr: "", killed: false, failedToStart: null };
		}
		return { code: 0, stdout: whole, stderr: "", killed: false, failedToStart: null };
	};
}

test("a spec too big for the bound is asked again in the CLI's narrowed shape (2.1)", async () => {
	const titles = [];
	for (let i = 1; i <= 30; i++) titles.push(`Requirement number ${i} of the big spec`);
	const f = fakeDeps({ cliAnswer: specCli(900, titles) });
	mkdirSync(join(f.dir, "openspec"), { recursive: true }); // a root the tool will accept, with no changes in it
	const res = await tool(f, "openspec").execute("n1", { action: "spec", args: { item: "big" }, project: f.dir });
	const body = text(res);
	assert.match(body, /^big: 30 requirements\. The whole answer is \d+ characters and this call keeps 24000/, `the answer says what it counted and why it narrowed: ${body.split("\n")[0]}`);
	assert.ok(body.includes("  1. Requirement number 1 of the big spec"), "the titles arrive numbered");
	assert.ok(!body.includes("cut at"), `and nothing is stopped mid-document: ${body.slice(-160)}`);
	assert.match(body, /requirement: <n>/, "the answer names the call that reads one requirement whole");
	assert.deepEqual(f.calls.cli[0], ["show", "big", "--type", "spec", "--json"], "the whole question first, in the form the CLI declares");
	assert.deepEqual(f.calls.cli[1], ["show", "big", "--type", "spec", "--requirements", "--json"], "then the same item in the CLI's narrowed shape");
	assert.equal(res.details.cliRuns, 2, "two runs, and the answer says so");
	assert.equal(res.details.requirements, 30, "the count is in the details too");
	rmSync(f.dir, { recursive: true, force: true });
});

test("a bound small enough to cut the list says how many titles it left out (2.3)", async () => {
	const titles = [];
	for (let i = 1; i <= 30; i++) titles.push(`Requirement number ${i} of the big spec with a longer title to fill the bound up`);
	const f = fakeDeps({ cliAnswer: specCli(900, titles) });
	mkdirSync(join(f.dir, "openspec"), { recursive: true }); // a root the tool will accept, with no changes in it
	f.deps.maxAnswerChars = 900;
	const res = await tool(f, "openspec").execute("n2", { action: "spec", args: { item: "big" }, project: f.dir });
	const body = text(res);
	assert.match(body, /this call keeps 900/, `the bound the answer was held to is named: ${body.split("\n")[0]}`);
	const shown = body.split("\n").filter((l) => /^\s+\d+\./.test(l)).length;
	assert.ok(shown > 0 && shown < 30, `some titles fit, some do not: ${shown}`);
	assert.match(body, new RegExp(`${30 - shown} of 30 titles left out to keep the bound`), `and the answer says how many: ${body.split("\n").pop()}`);
	assert.match(body, /openspec\/specs\/big\/spec\.md/, "and where the whole spec lives");
	rmSync(f.dir, { recursive: true, force: true });
});

test("one requirement by number comes back as the CLI's own answer of it, scenarios and all (1.3)", async () => {
	const titles = ["First requirement of the big spec", "Second requirement of the big spec"];
	const f = fakeDeps({ cliAnswer: specCli(900, titles) });
	mkdirSync(join(f.dir, "openspec"), { recursive: true }); // a root the tool will accept, with no changes in it
	const res = await tool(f, "openspec").execute("n3", { action: "spec", args: { item: "big", requirement: 2 }, project: f.dir });
	const body = text(res);
	assert.match(body, /^requirement 2 of big, in the CLI's own answer to openspec /, `the answer says which number it fetched and from what command: ${body.split("\n")[0]}`);
	assert.ok(body.includes('"name": "Second requirement of the big spec"'), `the requirement the number names: ${body.slice(0, 200)}`);
	assert.ok(body.includes("scenarios"), "with its scenarios, which --requirements leaves out");
	assert.ok(!body.includes("First requirement"), "and nothing else of the spec");
	assert.deepEqual(f.calls.cli[0], ["show", "big", "--type", "spec", "--requirement", "2", "--json"], "one run, and --requirement is a JSON-only option");
	assert.equal(res.details.cliRuns, 1);
	rmSync(f.dir, { recursive: true, force: true });
});

test("a requirement number above the count is answered with the count (2.2)", async () => {
	const titles = ["First requirement of the big spec", "Second requirement of the big spec"];
	const f = fakeDeps({ cliAnswer: specCli(900, titles) });
	mkdirSync(join(f.dir, "openspec"), { recursive: true }); // a root the tool will accept, with no changes in it
	const res = await tool(f, "openspec").execute("n4", { action: "spec", args: { item: "big", requirement: 999 }, project: f.dir });
	const body = text(res);
	assert.match(body, /big holds 2 requirements, so the numbers that read one run 1 to 2/, `the count is named, not an error code: ${body}`);
	assert.match(body, /Requirement 999 not found/, "and the CLI's own sentence rides with it");
	assert.equal(f.calls.cli.length, 2, `the one run that asked, and the one that counted - no third: ${JSON.stringify(f.calls.cli)}`);
	assert.deepEqual(f.calls.cli[1], ["show", "big", "--type", "spec", "--requirements", "--json"]);
	rmSync(f.dir, { recursive: true, force: true });
});

test("an item that names no requirements says so instead of pretending to be a spec", async () => {
	const f = fakeDeps({ cliStdout: JSON.stringify({ id: "a-change", deltas: [] }).padEnd(26000, "z") });
	mkdirSync(join(f.dir, "openspec"), { recursive: true }); // a root the tool will accept, with no changes in it
	const res = await tool(f, "openspec").execute("n5", { action: "show", args: { item: "a-change" }, project: f.dir });
	const body = text(res);
	assert.match(body, /names no requirements to list/, `the answer owns what the narrowed question found: ${body.slice(-200)}`);
	assert.match(body, /the whole answer clipped at 24000 characters/, "and says the answer above is clipped, from which command");
	rmSync(f.dir, { recursive: true, force: true });
});

// The narrowed-spec answer this file used to take live against openspec/specs/telegram-bridge/spec.md is
// guarded by the unit cases above - "a spec too big for the bound is asked again in the CLI's narrowed
// shape (2.1)", "a bound small enough to cut the list says how many titles it left out (2.3)" and "one
// requirement by number comes back as the CLI's own answer of it, scenarios and all (1.3)" - which build
// the CLI's own narrowed envelope as a fixture. The live version was deleted 2026-11-27 (row 3.4 of
// the-read-tool-answers-finished-work-and-takes-store-either-way): it skipped on every run here because
// telegram-bridge moved to the pibot root in 2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them,
// so this repository holds no such spec to read, and an end-to-end test needs a scenario it can reach.

// The same reading for the other question this change widens: the active changes of this repository, asked
// through the tool against the CLI and the files on this machine. It replaces the shell loop this session ran
// on 2026-11-14: one query call, then a `for` loop over three proposal.md files to find out what each change
// was about. Live because the point is the repository's own three changes, one of which keeps no note at all.
test("live: this repository's active changes answer what each is about in one call (7.4)", async () => {
	const changesDir = join(REPO, "openspec", "changes");
	const names = readdirSync(changesDir).filter((n) => n !== "archive" && !n.startsWith(".") && statSync(join(changesDir, n)).isDirectory());
	const q = buildTools(makeDeps()).find((x) => x.name === "openspec");
	const res = await q.execute("live-5", { action: "changes", project: REPO });
	const body = text(res);
	if (names.length === 0) {
		// A change is archived when it ends, and a live check may not assume the checkout is mid-work. With no
		// active change the question has a real answer, and this asserts it: the answer says there is nothing,
		// counts nothing, invents nothing, and still costs one CLI command for the list.
		assert.match(body, /\(no active changes\)/, `a checkout with no active change is answered as holding none: ${body.slice(0, 200)}`);
		assert.doesNotMatch(body, /open of \d+ tasks/, `and no row count is invented for a change that is not there: ${body.slice(0, 300)}`);
		assert.equal(res.details.changes, 0, "the details count no change");
		assert.equal(res.details.openRows, 0, "and no open row");
		assert.equal(res.details.aboutNote + res.details.aboutProposal + res.details.aboutNone, 0, "no change was read by any of the three tools");
		assert.equal(res.details.cliRuns, 1, `the empty answer still costs the one CLI command that lists changes: ${JSON.stringify(res.details.argv)}`);
		console.log(`CHANGES LIVE chars=${body.length} changes=0 (this checkout holds no active change: the archive answers instead)`);
		return;
	}
	for (const n of names) assert.ok(body.includes(`${n}:`), `every active change is named: ${n}`);
	const aboutLines = body.split("\n").filter((l) => /^\s+what it is about: /.test(l));
	assert.equal(aboutLines.length, names.length, `and each of them carries a line of words about itself, in ${names.length} changes: ${aboutLines.length}`);
	assert.equal(res.details.changes, names.length, "the change count in the details is the number of directories read");
	assert.equal(res.details.aboutNote + res.details.aboutProposal + res.details.aboutNone, names.length, `every change is counted in exactly one of the three tools: ${JSON.stringify(res.details)}`);
	assert.equal(res.details.cliRuns, 1, `names, counts and words in one CLI command: ${JSON.stringify(res.details.argv)}`);
	assert.ok(body.length < 24000, `and the whole answer fits the bound this tool keeps: ${body.length} characters for ${names.length} changes`);
	console.log(`CHANGES LIVE chars=${body.length} changes=${res.details.changes} note=${res.details.aboutNote} proposal=${res.details.aboutProposal} none=${res.details.aboutNone} open=${res.details.openRows}`);
	assert.ok(res.details.changes >= 1, "the answer counted the changes it listed");
	assert.ok(names.length >= 1, `reached only when the checkout holds at least one active change: ${names.join(", ")}`);
});

// The description check this change took from two outside guides: a definition says what the tool answers, the
// call it stands in for, what each argument does to the answer, and what the tool does not answer and where
// that belongs - in at least three or four sentences, with a worked example where the arguments are not
// obvious, and parameter names that mean one thing. Measured before this change, in one session log: 4 of 14
// openspec_read calls refused over an argument name, 15 reads of live specs the tool could answer.
// The row listing keeps its bound without hiding the work: the counts in the answer stay the whole counts,
// and what was left out is named with the call that lists the rest (row 6.1).
function manyRowsTasks(total) {
	const lines = ["## 1. A group", ""];
	for (let i = 1; i <= total; i += 1) {
		lines.push(`- [ ] 1.${i} A row of work number ${i}`);
		lines.push(`  - Verify: the fixture prints ${i}, and prints nothing else.`);
		lines.push("");
	}
	return lines.join("\n");
}

function manyRowsProject(name, total) {
	const root = mkdtempSync(join(tmpdir(), "rows-limit-"));
	mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), manyRowsTasks(total));
	return root;
}

test("a limited rows answer lists the rows it was asked for and keeps the whole counts (6.1)", async () => {
	const f = fakeDeps();
	const root = manyRowsProject("many-change", 23);
	const res = await tool(f, "openspec").execute("rl1", { action: "rows", args: { change: "many-change", limit: 5 }, project: root });
	const body = text(res);
	assert.equal((body.match(/^  \[ \] 1\./gm) || []).length, 5, `five rows are listed, no more: ${(body.match(/^  \[ \] 1\./gm) || []).length}`);
	assert.equal((body.match(/^  \[ \] 1\./gm) || []).length, 5, `and the five listed rows arrive as labelled lines, each one line: ${body.slice(0, 300)}`);
	assert.match(body, /23 open of 23 tasks/, `the counts stay the whole counts, never the number listed: ${body.split("\n")[0]}`);
	assert.equal(res.details.open, 23, `the open count in the details is 23: ${JSON.stringify(res.details)}`);
	assert.equal(res.details.shown, 5, `and the answer says how many it showed: ${JSON.stringify(res.details)}`);
	assert.match(body, /18 open rows are not listed here/, `the left-out count is named: ${body.split("\n").slice(-3).join(" / ")}`);
	assert.match(body, /openspec \{ action: "rows", args: \{ change: "many-change", limit: 23 \} \}/, `with the call that lists the rest spelled out: ${body.split("\n").slice(-3).join(" / ")}`);
	rmSync(root, { recursive: true, force: true });
});

test("a rows answer with no limit lists every open row, as it did before the limit existed (6.1)", async () => {
	const f = fakeDeps();
	const root = manyRowsProject("many-change", 23);
	const body = text(await tool(f, "openspec").execute("rl2", { action: "rows", args: { change: "many-change" }, project: root }));
	assert.equal((body.match(/^  \[ \] 1\./gm) || []).length, 23, `every open row is listed: ${(body.match(/^  \[ \] 1\./gm) || []).length}`);
	assert.ok(!/are not listed here/.test(body), "and nothing is named as left out");
	rmSync(root, { recursive: true, force: true });
});

test("a limit that is not a number is refused naming the argument, and the linked answer honours the same limit (6.1)", async () => {
	const f = fakeDeps();
	const root = manyRowsProject("many-change", 23);
	const bad = await tool(f, "openspec").execute("rl3", { action: "rows", args: { change: "many-change", limit: "plenty" }, project: root });
	assert.ok(bad.details.refused, `a limit that is not a count is refused: ${text(bad).split("\n")[0]}`);
	assert.match(text(bad), /limit/, `naming the argument it refuses: ${text(bad).split("\n")[0]}`);
	const cli = f.calls.cli.length;
	const linked = await tool(f, "openspec").execute("rl4", { action: "linked", args: { change: "many-change", limit: 5 }, project: root });
	const lbody = text(linked);
	assert.equal((lbody.match(/^  \[ \] 1\./gm) || []).length, 5, `the linked answer's row part lists five: ${(lbody.match(/^  \[ \] 1\./gm) || []).length}`);
	assert.match(lbody, /open rows \(from [^)]*\): 23 of 23/, `with the whole counts named: ${lbody.split("\n").filter((l) => /open rows \(from/.test(l)).join(" / ")}`);
	assert.match(lbody, /18 open rows are not listed here/, "and the left-out count with the call that lists the rest");
	assert.equal(f.calls.cli.length, cli + 2, `one limit costs no extra CLI call: ${JSON.stringify(f.calls.cli.slice(cli))}`);
	rmSync(root, { recursive: true, force: true });
});

test("the tool names the argument each action reads, and says it never writes (4.1)", () => {
	const f = fakeDeps();
	const q = tool(f, "openspec");
	const d = q.description;
	const args = q.parameters.properties.args.description;
	assert.match(args, /change and item name the same thing/, "the argument each action reads is named where an agent looks after a refusal");
	assert.match(args, /requirements/, "the narrowing argument is named with what it leaves out");
	assert.match(d, /Reads - never writing/, `and the text says in words that the reads do not write: ${d.slice(-300)}`);
	rmSync(f.dir, { recursive: true, force: true });
});

// The description carries the new half of the `changes` answer, because the description is what tells an
// agent the tool exists before it reads the proposals in the shell. Measured 2026-11-14 in the session that
// needed it: one `changes` call, then a shell loop over three proposal.md files - the call was made, and the
// answer it returned did not say what any change was about.
test("the description says what `changes` carries and which shell reading it closes (7.3)", () => {
	const f = fakeDeps();
	const d = tool(f, "openspec").description;
	assert.match(d, /changes \(every active change, its open and closed rows and what it is about\)/, `the description names what changes carries: ${d.slice(0, 200)}`);
	assert.match(d, /In the shell these are greps over openspec/, "and it names the shell reading this answer closes");
	console.log(`DESCRIPTION LENGTH openspec now=${d.length}`);
	rmSync(f.dir, { recursive: true, force: true });
});

test("the query tool's parameter descriptions say what each argument changes (4.3)", () => {
	const f = fakeDeps();
	const p = tool(f, "openspec").parameters.properties;
	const args = p.args.description;
	assert.match(args, /requirements[^\n]{0,220}scenarios/, "requirements says what it leaves out of the answer");
	assert.match(args, /requirement \(a whole number[^\n]{0,240}count/, "requirement says what a number above the count costs");
	assert.match(args, /change and item name the same thing[^\n]{0,260}either word/, "one value, two names, said where an agent looks after a refusal");
	for (const name of ["action", "args", "project", "calls"]) {
		assert.ok((p[name].description || "").length >= 120, `${name}: the parameter carries its own sentence about what it does`);
	}
	rmSync(f.dir, { recursive: true, force: true });
});

test("every tool this extension registers describes its parameters and its own limits (4.2)", () => {
	const f = fakeDeps();
	for (const t of f.tools) {
		const props = Object.keys((t.parameters && t.parameters.properties) || {});
		for (const name of props) {
			const own = String(((t.parameters.properties[name] || {}).description || "")).trim();
			assert.ok(t.description.includes(name) || own.length >= 80, `${t.name}: the parameter ${name} is either named in the description or carries its own sentence, saw: ${own.slice(0, 70)}`);
		}
		const sentences = t.description.split(/(?<=[.!?])\s+/).length;
		assert.ok(sentences >= 4, `${t.name}: ${sentences} sentences is not enough for an agent to act on without guessing`);
		assert.match(t.description, /(does not|never|instead|rather than)/, `${t.name}: the description says what it does not answer, or where that belongs instead`);
	}
	rmSync(f.dir, { recursive: true, force: true });
});

test("the cost of the longer descriptions is printed, not assumed (4.4)", () => {
	const f = fakeDeps();
	const parts = [];
	let total = 0;
	for (const t of f.tools) {
		total += t.description.length;
		parts.push(`${t.name}=${t.description.length}`);
	}
	console.log(`DESCRIPTION LENGTHS now: ${parts.join(" ")} total=${total} | before this change: openspec_read=1191 openspec_close=432 openspec_change=532 openspec_installed=378 openspec_update=464 openspec_project=597 total=3594 | the six, after the 2026-11-13 change: total=6490 | the seven, before the widened changes answer of 2026-11-14: openspec_read=2048 total=7979, held to an 8000 budget | the seven, after that widening: total=8390, held to an 8500 budget`);
	// The budget moved 8,000 -> 8,500 on 2026-11-14, by the number the line above prints and not by habit: the
	// `changes` answer grew by 300-odd characters of description, and what it buys is measured in the session
	// that asked for it - one query call where that session made one query call plus a shell loop over three
	// change proposals, because the answer it was given named the changes and never said what any of them was.
	// The budget moved 8,500 -> 10,500 on 2026-11-15, on the number the line above prints: openspec_work adds
	// 1,521 characters, and what it buys is measured in the session this change was proposed from - 6 shell runs
	// of tasks.md reads and greps for the same next-task question, in a 130-call window. The headroom over the
	// measured total is the same shape as the last raise: 6%.
	// The budget moved 10,500 -> 12,500 on 2026-11-16, on the number the line above prints: journal adds
	// 1,654 characters and the eight it already had grew to 10,158 between them. What it buys is measured in the
	// session the change was proposed from: 23 hand-built `journalctl` shell calls answering the same four
	// questions about one run, one `grep -c` that answered 1 for an event that had never happened because the
	// phrase sat in a quoted payload, and one 4 KB log line entering the context twice - and a restart armed on
	// the belief that a unit with no ExecStartPre rebuilds the binary it starts, which cost the reader 31 minutes
	// of an empty screen. Headroom over the measured total, again 6%.
	// Headroom over the measured total, again 6%.
	// The budget moved 12,500 -> 13,900 on 2026-11-17, on the number the line above prints: the writing tool
	// openspec_write adds 849 characters, and the nine it already had grew between them as their descriptions
	// learned to name the tool that holds a question. What the new tool buys, measured the same day in the session
	// that wrote two changes by hand: every artifact of both changes went to disk through hand `write` calls, and
	// the context those rows needed arrived afterwards - the record beside one of those changes carries eight
	// notes on a single row, attached after the row had already entered the checklist. The tool makes the row and
	// its context one act, and refuses the row that carries neither.
	// The budget moved 13,900 -> 15,600 on 2026-11-17, again on the number the line above prints (14,736 measured):
	// the three OpenSpec tools now name each other's questions in the description an agent reads, which costs 1,862
	// characters between them - openspec_read 3,069, openspec_work 2,217, openspec_write 1,250 - because the text
	// is generated from one table of question-to-tool in openspec-core.js and no question can be written at two
	// tools. What it buys is the requirement itself, and one fact about this repository measured in its own git
	// history: the writing tool's core landed on 2026-11-16 (commit b674dd1) and nothing named it for a day - a
	// session that needed to create a row with its context had no word to search for, and found it only because a
	// task row said so. From this change on, the description of the tool an agent is already reading points at it.
	// Row 2.1 of bridge-tools-and-session-handoff moved two of these tools (restart_host, journal) to
	// the bridge unit, so the figure this case prints is the workbench unit alone; the whole surface this repository
	// installs - both units, every tool - is measured by tools/agent-extensions/tool-surface-budget.test.mjs.
	assert.ok(total <= 15600, `the descriptions of the workbench unit's tools stay inside the budget this repository raises by measurement (15600 characters for the unit alone): ${total} measured, of which openspec_read costs 3069, openspec_work 2217 and openspec_write 1250`);
	rmSync(f.dir, { recursive: true, force: true });
});

// ---------- the tool that answers where the work stands (group 2) ----------

// A checklist of its own, so the wrapped criterion, the counts and the order are measured against known
// numbers: one row closed of four, one Verify line written over three physical lines.
const WORK_TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [x] 1.1 A closed row",
	"  - Verify: the closed row's own measurement.",
	"  Measured 2026-11-15: 4 of 4.",
	"- [ ] 1.2 An open row with a wrapped criterion",
	"  - Verify: the fixture names the row and",
	"    the count it must print,",
	"    and prints nothing else.",
	"- [ ] 1.3 Another open row",
	"  - Verify: a test that cannot pass without the work.",
	"- [ ] 1.4 A third open row",
	"  - Verify: one more criterion for what follows.",
	"",
].join("\n");
const WORK_VERIFY = "the fixture names the row and the count it must print, and prints nothing else.";
const APPROVED_STAGES = {
	explore: { state: "approved", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z", set_by: "the reader", reason: "the reader's word, recorded by the tool" },
};

// Row 1.1 of the-goal-follows-his-approval-and-the-archive, re-cut for row 2.2 of
// the-explore-approval-carries-the-change-to-its-archive: a change whose rows are offered and whose artifacts are
// written stands on his approval of the one stage he approves. These fixtures are about the row answers, the goal
// rule and the writing doors - not about the gate - so they carry his word; the gate's own cases are in
// explore-approval-carries-the-change.test.mjs. Pass `approved: false` for a change that holds no approval of its own.
function approvedStages(o) {
	if (o && o.approved === false) return undefined;
	return APPROVED_STAGES;
}

function workProject(name, opts) {
	const o = opts || {};
	const root = mkdtempSync(join(tmpdir(), "work-project-"));
	const dir = join(root, "openspec", "changes", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), o.tasks === undefined ? WORK_TASKS : o.tasks);
	const held = typeof o.work === "string" ? o.work : Object.assign({}, o.work || {}, approvedStages(o) ? { stages: approvedStages(o) } : {});
	if (o.work !== undefined || o.approved !== false) writeFileSync(join(root, "openspec", "changes", name, "work.json"), typeof o.work === "string" ? o.work : JSON.stringify(held));
	return root;
}

function workFile(root, name) {
	return join(root, "openspec", "changes", name, "work.json");
}

function readWork(root, name) {
	try {
		return JSON.parse(readFileSync(workFile(root, name), "utf8"));
	} catch {
		return null;
	}
}

test("the work actions ride the one tool, and its actions are the questions it answers (2.1)", () => {
	const f = fakeDeps();
	const w = tool(f, "openspec");
	const enumActions = w.parameters.properties.action.enum;
	for (const a of ["next", "state", "ready", "note", "block", "unblock", "goal", "approve"]) {
		assert.ok(enumActions.includes(a), `the record question ${a} is among the tool's actions: ${JSON.stringify(enumActions)}`);
	}
	assert.ok(w.description.length > 300, `the description carries the parts, not a stub: ${w.description.length}`);
	assert.match(w.description, /tasks\.md/, `and it names the hand read of the checklist it replaces: ${w.description.slice(0, 200)}`);
	assert.match(w.description, /Reads - never writing/, `and it draws the read-never-writes line: ${w.description.slice(0, 200)}`);
	assert.ok((w.promptGuidelines || []).length >= 3, `the rules section carries bullets for this tool: ${JSON.stringify(w.promptGuidelines)}`);
	for (const g of w.promptGuidelines) assert.match(g, /openspec|action/, `a guideline that says this tool teaches nothing: ${g}`);
});

test("the one tool names its actions and the questions they ask (2.5)", () => {
	const f = fakeDeps();
	const q = tool(f, "openspec");
	const actions = q.parameters.properties.action;
	for (const a of ["changes", "rows", "status", "validate", "close", "artifact", "row", "next", "goal", "new", "archive", "stores", "init", "installed", "update"]) {
		assert.ok(actions.enum.includes(a), `the action list carries ${a}: ${JSON.stringify(actions.enum)}`);
	}
	assert.match(actions.description, /question this call asks/, `the argument names what it carries: ${actions.description}`);
	assert.match(q.description, /Reads - never writing/, "and the description draws the read-never-writes line");
});

// Row 1.3 of the-verify-line-leaves-the-checklist: the row is handed as the labelled line the file holds.
test("next hands the first open row whole, and the counts beside it (2.2)", async () => {
	const f = fakeDeps();
	const root = workProject("alpha-change");
	const w = tool(f, "openspec");
	const res = await w.execute("t1", { action: "next", project: root });
	const body = text(res);
	assert.match(body, /alpha-change/, `the answer names the change it is about, and one open change names itself: ${body.split("\n")[0]}`);
	assert.match(body, /1\.2/, `the first open row in the file's own order: ${body.split("\n").slice(0, 6).join(" / ")}`);
	assert.match(body, /row 1\.2: 1\.2 An open row with a wrapped criterion/, `the row arrives with its number and its whole title: ${body.slice(0, 300)}`);
	assert.match(body, /1\/4 \(25%\)/, `the counts of the checklist travel with the row: ${body}`);
	assert.match(body, /1\.3/, `and what follows is named by number: ${body}`);
	assert.match(body, /no attached context|nothing is attached/, `a row with no record entry says so: ${body}`);
});

test("next carries the files and the notes attached to the row (2.2)", async () => {
	const f = fakeDeps();
	const root = workProject("alpha-change", { work: { tasks: { "1.2": { files: ["internal/manager/chatstate.go"], notes: ["the element order is canonical"] } } } });
	const res = await tool(f, "openspec").execute("t2", { action: "next", change: "alpha-change", project: root });
	const body = text(res);
	assert.ok(body.includes("internal/manager/chatstate.go"), `the files the row touches arrive with the row: ${body}`);
	assert.ok(body.includes("the element order is canonical"), `and so do the pitfalls: ${body}`);
});

test("a blocked row is skipped and its reason and its hands travel with the answer (2.3)", async () => {
	const f = fakeDeps();
	const root = workProject("alpha-change", { work: { tasks: { "1.2": { block: { reason: "the transport is not merged", whose: "another change" } } } } });
	const body = text(await tool(f, "openspec").execute("t3", { action: "next", change: "alpha-change", project: root }));
	assert.match(body, /1\.3/, `the next task is the later open row: ${body.split("\n").slice(0, 6).join(" / ")}`);
	assert.ok(body.includes("the transport is not merged"), `the blocked row's reason is quoted, not hidden: ${body}`);
	assert.ok(body.includes("another change"), `and so are the hands it names: ${body}`);
	const all = workProject("beta-change", { work: { tasks: { "1.2": { block: { reason: "a", whose: "the reader" } }, "1.3": { block: { reason: "b", whose: "another row" } }, "1.4": { block: { reason: "c", whose: "the reader" } } } } });
	const second = text(await tool(f, "openspec").execute("t4", { action: "next", change: "beta-change", project: all }));
	assert.match(second, /no row of the change is actionable|nothing is actionable/, `every open row blocked is an answer, not an empty row: ${second}`);
	assert.ok(second.includes("the reader") && second.includes("another row"), `and each row names whose hands it is in: ${second}`);
	// The block is not a wall: the tool that declared it can lift it, and the row is offered again. This is the
	// half of the row that keeps a block from becoming a silent dead end.
	const lifted = text(await tool(f, "openspec").execute("t4b", { action: "unblock", change: "alpha-change", row: "1.2", project: root }));
	assert.ok(!/refused/.test(JSON.stringify((await tool(f, "openspec").execute("t4c", { action: "next", change: "alpha-change", project: root })).details || {})), lifted);
	const again = text(await tool(f, "openspec").execute("t4d", { action: "next", change: "alpha-change", project: root }));
	assert.match(again, /row 1\.2/, `with the block lifted, the row is offered again: ${again.split("\n").slice(0, 6).join(" / ")}`);
});

test("note, block and goal write the record, and the tool answers what it wrote (2.4)", async () => {
	const f = fakeDeps();
	const root = workProject("gamma-change");
	const w = tool(f, "openspec");
	const noted = await w.execute("t5", { action: "note", change: "gamma-change", row: "1.2", files: ["internal/manager/chatstate.go", "internal/ui/telegram/bot.go"], notes: ["the element order is canonical"], project: root });
	assert.ok(!/refused/.test(JSON.stringify(noted.details || {})), text(noted));
	const rec = readWork(root, "gamma-change");
	assert.deepEqual(rec.tasks["1.2"].files, ["internal/manager/chatstate.go", "internal/ui/telegram/bot.go"], `the record holds the files against the row's number: ${JSON.stringify(rec)}`);
	const before = shaOf(join(root, "openspec", "changes", "gamma-change", "tasks.md"));
	await w.execute("t6", { action: "block", change: "gamma-change", row: "7.2", reason: "the transport is not merged", whose: "another change", project: root });
	const next = text(await w.execute("t7", { action: "next", change: "gamma-change", project: root }));
	assert.match(next, /1\.3/, `and the block is read back by the next answer: ${next.split("\n").slice(0, 6).join(" / ")}`);
	await w.execute("t8", { action: "goal", change: "gamma-change", state: "active", project: root });
	const rec2 = readWork(root, "gamma-change");
	assert.equal(rec2.goal.state, "active", `the goal lands in the record: ${JSON.stringify(rec2.goal)}`);
	assert.equal(rec2.goal.holder, "test-session", `and an active goal names the session that took the change: ${JSON.stringify(rec2.goal)}`);
	assert.equal(shaOf(join(root, "openspec", "changes", "gamma-change", "tasks.md")), before, "no write of the record touched the checklist");
});

test("a second active goal in the same project is refused naming both changes (2.4)", async () => {
	const f = fakeDeps();
	const root = mkdtempSync(join(tmpdir(), "work-two-"));
	for (const name of ["alpha-change", "beta-change"]) {
		mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
		writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), WORK_TASKS);
		// Row 1.1 of the-goal-follows-his-approval-and-the-archive: this case is about one active goal per project, so
		// the changes it compares stand on his word for both stages.
		writeFileSync(join(root, "openspec", "changes", name, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	}
	const w = tool(f, "openspec");
	await w.execute("t9", { action: "goal", change: "alpha-change", state: "active", project: root });
	const second = await w.execute("t10", { action: "goal", change: "beta-change", state: "active", project: root });
	const body = text(second);
	assert.ok(second.details.refused, `the second active goal is refused: ${body}`);
	assert.ok(body.includes("alpha-change") && body.includes("beta-change"), `and the refusal names both changes: ${body}`);
	// A session that has taken neither change, in a project where no record names an active goal: the answer
	// names both rather than guessing. (On the root above, alpha-change IS the project's active goal, and the
	// pick is legitimate - the spec's refusal is for the case where nothing names the work.)
	const neither = mkdtempSync(join(tmpdir(), "work-neither-"));
	for (const name of ["alpha-change", "beta-change"]) {
		mkdirSync(join(neither, "openspec", "changes", name), { recursive: true });
		writeFileSync(join(neither, "openspec", "changes", name, "tasks.md"), WORK_TASKS);
		writeFileSync(join(neither, "openspec", "changes", name, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	}
	const fresh = tool(fakeDeps(), "openspec");
	const next = text(await fresh.execute("t11", { action: "next", project: neither }));
	assert.match(next, /changes are open and none of them has been taken|two changes are open and neither has been taken/, `an unheld pair is named, not guessed between: ${next.split("\n").slice(0, 6).join(" / ")}`);
	assert.ok(next.includes("alpha-change") && next.includes("beta-change"), `and both names are in the answer: ${next.split("\n")[0]}`);
	assert.ok(!/^row /m.test(next), `no row is offered from a change that was not chosen: ${next}`);
	// A session that did take one is answered about that one, and says the change is its own: this is the seam
	// the goal loop leans on, where the held change outranks the goal rule (design D3).
	const held = text(await w.execute("t11b", { action: "next", project: root }));
	assert.match(held, /beta-change/, `the session that took beta-change is answered about beta-change: ${held.split("\n")[0]}`);
	assert.match(held, /session took it|this session took/, `and the answer says why that change: ${held.split("\n")[0]}`);
});

// The wiring of the loop: the extension subscribes to pi's final actionable boundary and to the start of a
// run, and what those handlers return is the whole of what the loop can do.
function fakePi(f) {
	const handlers = {};
	const pi = {
		handlers: handlers,
		registerTool: () => {},
		on: (name, fn) => {
			handlers[name] = fn;
		},
	};
	activate(pi, f.deps);
	return pi;
}

test("the extension subscribes to the settle boundary and to the start of a run (4.2, 5.1)", () => {
	const pi = fakePi(fakeDeps());
	assert.ok(pi.handlers.agent_before_settle, `the loop registers at pi's final actionable boundary: ${Object.keys(pi.handlers).join(", ")}`);
	assert.ok(pi.handlers.before_agent_start, `and at the start of a run, where the briefing belongs: ${Object.keys(pi.handlers).join(", ")}`);
});

test("the settle handler appends its entry beside the ones already proposed and asks for one turn (4.2)", async () => {
	const f = fakeDeps();
	const pi = fakePi(f);
	const root = workProject("kappa-change");
	const event = { type: "agent_before_settle", entries: [{ type: "custom", customType: "someone-else" }], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } };
	const out = await pi.handlers.agent_before_settle(event, { cwd: root });
	assert.equal(out.continue, true, `the run that stopped short is asked for one further turn: ${JSON.stringify(out.continue)}`);
	assert.equal(out.entries.length, 2, `the entry joins the ones already proposed, not replacing them: ${JSON.stringify(out.entries.map((e) => e.customType || e.type))}`);
	assert.equal(out.entries[0].customType, "someone-else", `a proposal another handler made keeps its place: ${JSON.stringify(out.entries[0].customType)}`);
	assert.equal(out.entries[1].customType, "openspec-work-next-task", `and this handler's entry is appended beside it, not in place of it: ${JSON.stringify(out.entries[1].customType)}`);
	rmSync(root, { recursive: true, force: true });
});

test("the settle handler answers nothing when the loop takes no turn, and leaves the other proposals alone (4.3)", async () => {
	const f = fakeDeps();
	const pi = fakePi(f);
	const root = mkdtempSync(join(tmpdir(), "no-change-"));
	mkdirSync(join(root, "openspec", "changes"), { recursive: true });
	const event = { type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } };
	const out = await pi.handlers.agent_before_settle(event, { cwd: root });
	assert.equal(out, undefined, `a project with no open change gets no proposal from this handler at all: ${JSON.stringify(out)}`);
	// A project with nothing open is not an end the loop announces - it is the ordinary state of most of this
	// machine's sessions, and naming it at every settle would be noise. A change whose rows are all closed is
	// other work: the archive is the step that clears its goal, so the loop hands it (row 2.1 of
	// the-machine-arms-the-goal-and-the-goal-carries-the-run, the reader's word of 2026-12-04 that the goal
	// carries the run until the goal is cleared) and the hand is written in words the reader can quote back.
	const closed = workProject("mu-change", { tasks: WORK_TASKS.replace(/- \[ \] 1\.2/, "- [x] 1.2").replace(/- \[ \] 1\.3/, "- [x] 1.3").replace(/- \[ \] 1\.4/, "- [x] 1.4") });
	const closedOut = await pi.handlers.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } }, { cwd: closed });
	assert.ok(closedOut && closedOut.continue === true, `a change with every row closed is asked for the turn that archives it: ${JSON.stringify(closedOut)}`);
	assert.equal((closedOut.entries || [])[0].customType, "openspec-work-archive-change", `the entry names the step it hands: ${JSON.stringify((closedOut.entries || []).map((e) => e.customType || e.type))}`);
	assert.match(f.calls.log.join("\n"), /openspec-work-loop: continue - every row of this change is closed/, `the hand is written where the next reader looks: ${f.calls.log.join(" | ")}`);
	rmSync(root, { recursive: true, force: true });
});

test("the first run of a session is briefed, the second is not, and neither touches the other's shape (5.1, 5.2)", async () => {
	const f = fakeDeps();
	const pi = fakePi(f);
	const root = workProject("lambda-change");
	const briefEvent = { type: "before_agent_start", prompt: "work on it", images: [] };
	const first = await pi.handlers.before_agent_start(briefEvent, { cwd: root });
	assert.ok(first && first.message, `the first run is handed the state of the work: ${JSON.stringify(first)}`);
	assert.equal(first.message.customType, "openspec-work-briefing");
	assert.equal(first.message.display, false, `the briefing is not shown as a reader's message: ${JSON.stringify(first.message.display)}`);
	assert.match(first.message.content, /lambda-change/, `it names the change: ${first.message.content}`);
	assert.equal(briefEvent.prompt, "work on it", `the briefing is an injected message, never a prompt rewrite: the run's own prompt text is untouched: ${JSON.stringify(briefEvent.prompt)}`);
	assert.ok(!("systemPrompt" in first), `and the handler returns no system-prompt change at all: ${Object.keys(first).join(", ")}`);
	// The journal is where a machine-injected message leaves a trace: an entry the reader never sees and never
	// asked for should at least be nameable after the fact.
	const logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-work-briefing/, `the injected briefing is written to the journal: ${logged}`);
	assert.match(logged, /lambda-change/, `and names the change it speaks of: ${logged}`);

	const again = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "go on", images: [] }, { cwd: root });
	assert.ok(!again || again.message === undefined, `the second run of the same session is not briefed again: ${JSON.stringify(again)}`);
	const other = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "elsewhere", images: [] }, { cwd: join(root, "openspec") });
	assert.ok(!other || other.message === undefined, `a run in a directory with no open change is not briefed: ${JSON.stringify(other)}`);
	rmSync(root, { recursive: true, force: true });
});

// ---- the pushing at the settle boundary (change-work-continuity) ----

// The seam is the function pi's agent_before_settle handler calls. It is driven directly here, with the facts
// the boundary has: the project directory, the change this session took, whether the run was aborted, and
// whether a question the reader owes is still open in the conversation. pi's own docs put it plainly: an
// unconditional continue: true "can create an endless loop" - so the guard, not the ask, is what this change
// is responsible for.
async function boundary(f, work, facts) {
	const opts = Object.assign({ aborted: false, question: null }, facts || {});
	return await boundaryContinue(depsOf(f), work)(opts);
}

function depsOf(f) {
	return f.deps;
}

function askFixture(question, answered) {
	const call = { type: "toolCall", id: "q1", name: "ask_user_question", arguments: { questions: [{ question: question }] } };
	const resultText = answered ? "The reader chose: keep going." : `Question 1 of 1 [park]: ${question}: the answer never came - the wait ran out.`;
	const result = { role: "toolResult", toolCallId: "q1", toolName: "ask_user_question", content: [{ type: "text", text: resultText }] };
	const messages = [{ role: "assistant", content: [call] }];
	if (answered !== null) messages.push(result);
	return messages;
}

test("at the boundary an open change with an open row asks for one further turn, carrying the row whole (4.2)", async () => {
	const f = fakeDeps();
	const work = makeWorkState();
	const root = workProject("alpha-change");
	const got = await boundary(f, work, { project: root, now: { value: 1000 } });
	assert.equal(got.kind, "continue", `a change with open rows does not settle: ${got.kind} - ${got.say || ""}`);
	assert.equal(got.entry.customType, "openspec-work-next-task", `the entry is the machine's own, named for what it carries: ${got.entry.customType}`);
	assert.equal(got.entry.display, false, `the pushed entry is not shown as a chat message: ${JSON.stringify(got.entry.display)}`);
	assert.match(got.entry.content, /^The agent harness of this repository added this entry, not the reader and not the model:/, `the entry says the machine made it: ${got.entry.content.slice(0, 120)}`);
	assert.match(got.entry.content, /row 1\.2: 1\.2 An open row with a wrapped criterion/, `it carries the row's number and title: ${got.entry.content}`);
	assert.match(got.entry.content, /To close a row: openspec \{ action: "close"/, `and it names the call that closes the row it pushes: ${got.entry.content.slice(0, 300)}`);
	assert.match(got.entry.content, /1\/4 \(25%\) closed, 3 open/, `and the counts of the checklist: ${got.entry.content}`);
	assert.match(got.entry.content, /openspec \{ action: "goal".*state: "paused"/s, `it spells out the one call that ends the pushing: ${got.entry.content}`);
	rmSync(root, { recursive: true, force: true });
});

test("the ends of the pushing are the named ones, and each says which end it took (4.3)", async () => {
	// Every row closed - the hand that repeats. Row 2.1-2.2 of the-open-change-holds-the-run-until-it-is-archived
	// put the archive between the closed checklist and the run: the settling hands the step that clears the goal,
	// and the hand repeats at every settling while the change stands open.
	const closed = fakeDeps();
	const closedWork = makeWorkState();
	const closedRoot = workProject("closed-change", { tasks: WORK_TASKS.replace(/- \[ \] 1\.2/, "- [x] 1.2").replace(/- \[ \] 1\.3/, "- [x] 1.3").replace(/- \[ \] 1\.4/, "- [x] 1.4") });
	const one = await boundary(closed, closedWork, { project: closedRoot });
	assert.equal(one.kind, "continue", `closed rows are not an end while the change stands: ${one.say}`);
	assert.equal(one.entry.customType, "openspec-work-archive-change", `the archive is handed as the next step: ${one.say}`);
	assert.match(one.say, /every row of this change is closed/i, `and the hand names the state of the checklist: ${one.say}`);
	const after = await boundary(closed, closedWork, { project: closedRoot });
	assert.equal(after.kind, "continue", `the archive hand repeats at every settling while the change stands open: ${after.say}`);
	assert.equal(after.entry.customType, "openspec-work-archive-change", `and the hand is the archive again: ${after.say}`);
	// The goal of the change set to blocked with a reason.
	const blockedGoal = fakeDeps();
	const bg = workProject("bg-change", { work: { goal: { state: "blocked", reason: "the reader stopped it", at: "2026-11-15", holder: "s" } } });
	const two = await boundary(blockedGoal, makeWorkState(), { project: bg });
	assert.equal(two.kind, "end");
	assert.match(two.say, /its goal is blocked - the reader stopped it/, `a blocked goal is an end, with its reason quoted: ${two.say}`);
	// Every open row declared blocked.
	const blockedRows = fakeDeps();
	const br = workProject("br-change", { work: { tasks: { "1.2": { block: { reason: "the transport is not merged", whose: "another change" } }, "1.3": { block: { reason: "waiting on the reader", whose: "the reader" } }, "1.4": { block: { reason: "waiting on 1.2", whose: "another row" } } } } });
	const three = await boundary(blockedRows, makeWorkState(), { project: br });
	assert.equal(three.kind, "end");
	assert.match(three.say, /no open row of the change is actionable/, `nothing actionable is an end: ${three.say}`);
	assert.ok(three.say.includes("the transport is not merged"), `and the reasons travel to the reader's line: ${three.say}`);
	// A goal set to blocked in the middle of a run: the first pass hands the row, the next pass ends. The words
	// this fixture used to carry - "while the goal is unset the work goes on" - moved with the use case (design D6
	// of the-machine-arms-the-goal-and-the-goal-carries-the-run): with row 3.1 the hand of that row writes the goal
	// the record held none for, so a record holding no goal is no longer the state a running change is read in.
	const mid = fakeDeps();
	const midRoot = workProject("mid-change");
	const midWork = makeWorkState();
	const first = await boundary(mid, midWork, { project: midRoot });
	assert.equal(first.kind, "continue", `the row is handed as it was: ${first.kind}`);
	const midRecord = JSON.parse(readFileSync(join(midRoot, "openspec", "changes", "mid-change", core.WORK_FILE), "utf8"));
	assert.equal(midRecord.goal && midRecord.goal.state, "active", `and the hand armed the goal its record held none for: ${JSON.stringify(midRecord.goal)}`);
	assert.equal(midRecord.goal.set_by, "agent", `naming the hand that did it: ${JSON.stringify(midRecord.goal)}`);
	await tool(mid, "openspec").execute("mid-1", { action: "goal", change: "mid-change", state: "blocked", reason: "the shape of the seam is wrong", project: midRoot });
	const second = await boundary(mid, midWork, { project: midRoot });
	assert.equal(second.kind, "end", `a goal set mid-run ends the pushing at the next boundary: ${second.kind}`);
	assert.match(second.say, /the shape of the seam is wrong/, `with the reason the agent recorded: ${second.say}`);
	// An aborted run asks for nothing, and pi suppresses a requested continuation anyway.
	const aborted = await boundary(fakeDeps(), makeWorkState(), { project: workProject("alpha-change"), aborted: true });
	assert.equal(aborted.kind, "none");
	assert.equal(aborted.entry, null, `an aborted run appends nothing: ${JSON.stringify(aborted.entry)}`);
	rmSync(closedRoot, { recursive: true, force: true });
	rmSync(bg, { recursive: true, force: true });
	rmSync(br, { recursive: true, force: true });
	rmSync(midRoot, { recursive: true, force: true });
});

test("the same row is handed again with the same counts, and no counter ends the pushing (4.4)", async () => {
	const f = fakeDeps();
	const root = workProject("epsilon-change");
	const work = makeWorkState();
	const first = await boundary(f, work, { project: root });
	const second = await boundary(f, work, { project: root });
	const third = await boundary(f, work, { project: root });
	assert.equal(first.kind, "continue");
	assert.equal(second.kind, "continue", `a turn that closed nothing is followed by another: ${second.say}`);
	assert.equal(third.kind, "continue", `and a third, and a fourth: the pushing ends at a named end, never at a count: ${third.say}`);
	assert.deepEqual(
		{ row: second.entry.content.match(/row ([0-9.]+)/)[1], counts: second.entry.content.match(/\d+\/\d+ \(\d+%\) closed, \d+ open/)[0] },
		{ row: first.entry.content.match(/row ([0-9.]+)/)[1], counts: first.entry.content.match(/\d+\/\d+ \(\d+%\) closed, \d+ open/)[0] },
		"the same row and the same counts travel again, which is what the delta's scenario asks for"
	);
	rmSync(root, { recursive: true, force: true });
});

test("a hand is not only a row: the row's own state and its attached context change what is handed (4.2)", async () => {
	const f = fakeDeps();
	const root = workProject("theta-change");
	const work = makeWorkState();
	const plain = await boundary(f, work, { project: root });
	assert.ok(!/in the middle - work attached:/.test(plain.entry.content), `with nothing attached the hand says nothing about attachments: ${plain.entry.content}`);
	// The agent records where it got to, and the next hand carries it.
	await tool(f, "openspec").execute("t1", { action: "note", change: "theta-change", row: "1.2", files: ["tools/agent-extensions/workbench.ts", "tools/agent-extensions/openspec-core.js"], notes: ["the parser reads the wrapped line", "the writer is next"], project: root });
	const attached = await boundary(f, work, { project: root });
	assert.match(attached.entry.content, /work attached: the parser reads the wrapped line; the writer is next/, `the note travels: ${attached.entry.content}`);
	assert.match(attached.entry.content, /files: tools\/agent-extensions\/workbench\.ts, tools\/agent-extensions\/openspec-core\.js/, `and so do the files: ${attached.entry.content}`);
	// A row declared blocked is not handed again, and the hand names whose hand it is in.
	const blocked = fakeDeps();
	const broot = workProject("iota-change");
	await tool(blocked, "openspec").execute("i1", { action: "block", change: "iota-change", row: "1.2", reason: "the transport is not merged", whose: "another change", project: broot });
	const handed = await boundary(blocked, makeWorkState(), { project: broot });
	assert.match(handed.entry.content, /row 1\.3/, `the blocked row is stepped over: ${handed.entry.content.split("\n")[1]}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(broot, { recursive: true, force: true });
});

test("two open changes with nothing held are handed up to the session, not guessed by the loop (4.1)", async () => {
	const f = fakeDeps();
	const root = mkdtempSync(join(tmpdir(), "two-changes-"));
	mkdirSync(join(root, "openspec", "changes", "alpha-change"), { recursive: true });
	mkdirSync(join(root, "openspec", "changes", "beta-change"), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", "alpha-change", "tasks.md"), WORK_TASKS);
	writeFileSync(join(root, "openspec", "changes", "beta-change", "tasks.md"), WORK_TASKS);
	writeFileSync(join(root, "openspec", "changes", "alpha-change", "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	writeFileSync(join(root, "openspec", "changes", "beta-change", "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	const work = makeWorkState();
	const got = await boundary(f, work, { project: root });
	assert.equal(got.kind, "continue", `the boundary still asks for a turn, so the session can ask the reader: ${got.kind} - ${got.say || ""}`);
	assert.match(got.entry.content, /alpha-change.*beta-change|beta-change.*alpha-change/s, `and the entry names both changes rather than picking one: ${got.entry.content}`);
	assert.match(got.entry.content, /ask the reader which change this session works/, `and says plainly what to do about it: ${got.entry.content}`);
	assert.ok(!/row 1\.2/.test(got.entry.content), `it does not hand a row of a change it did not choose: ${got.entry.content}`);
	// The session takes one; from then on the loop knows which change the run concerns.
	work.heldChange = "beta-change";
	const chose = await boundary(f, work, { project: root });
	assert.match(chose.entry.content, /row 1\.2/, `with one change held the row is handed again: ${chose.entry.content.split("\n")[1]}`);
	rmSync(root, { recursive: true, force: true });
});

test("a question the reader has not answered holds the pushing back, and an answered one does not (4.5)", async () => {
	const f = fakeDeps();
	const root = workProject("zeta-change");
	const work = makeWorkState();
	// A question asked at the boundary whose answer never came: the reader owes nothing, and the machine waits.
	const parked = await boundary(f, work, { project: root, messages: askFixture("keep the sidecar or not?", null) });
	assert.equal(parked.kind, "none", `an unanswered question at the boundary stops the pushing: ${parked.kind} - ${parked.say || ""}`);
	assert.equal(parked.entry, null, `and nothing is appended while the reader has the floor: ${JSON.stringify(parked.entry)}`);
	// The same state with the answer recorded: the pushing is back on.
	const answered = await boundary(f, work, { project: root, messages: askFixture("keep the sidecar or not?", true) });
	assert.equal(answered.kind, "continue", `with the answer in the conversation the work goes on: ${answered.kind} - ${answered.say || ""}`);
	assert.match(answered.entry.content, /row 1\.2/, `and the row is handed as before: ${answered.entry.content.split("\n").slice(0, 3).join(" / ")}`);
	rmSync(root, { recursive: true, force: true });
});

test("the first run of a session in a project holding an open change is briefed once, and the briefing is small (5.1, 5.2)", async () => {
	const f = fakeDeps();
	const root = workProject("eta-change");
	const work = makeWorkState();
	const first = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	assert.ok(first, "the first run of a session is handed the state of the work");
	assert.equal(first.customType, "openspec-work-briefing", `the injected message is named for what it is: ${first.customType}`);
	assert.match(first.content, /eta-change/, `it names the change: ${first.content}`);
	assert.match(first.content, /1\/4 \(25%\) closed, 3 open of 4/, `with closed, open, total and the share: ${first.content}`);
	assert.match(first.content, /goal: none recorded|goal: /, `and the goal state: ${first.content}`);
	assert.match(first.content, /next row 1\.2/, `and the row that is next: ${first.content}`);
	console.log(`WORK BRIEFING LENGTH now: ${first.content.length} characters for a change of 4 rows`);
	assert.ok(first.content.length < 700, `the briefing is small enough to pay once: ${first.content.length} characters`);
	// A later run of the same session gets no second briefing.
	const later = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	assert.equal(later, null, `one briefing per session, not one per run: ${JSON.stringify(later)}`);
	// A project with a planning root and no open change is not a project with nothing to say: row 1.1 replaces
	// the silence this test used to assert, because the silence is what a session pays for with ls and cat.
	const empty = mkdtempSync(join(tmpdir(), "brief-empty-"));
	mkdirSync(join(empty, "openspec", "changes"), { recursive: true });
	const none = await workBriefing(depsOf(f), work)({ project: empty, firstRunOfSession: true });
	assert.ok(none, `a root with no open change is briefed with that state, not left silent: ${JSON.stringify(none)}`);
	assert.equal(none.customType, "openspec-work-briefing", `the same kind of message as an open change gets: ${none.customType}`);
	assert.match(none.content, /no .*change is open|nothing is open/i, `and it says the work is not there: ${none.content}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(empty, { recursive: true, force: true });
});

// The state on the other side of an archive. Every change ends by being archived, and the repository it leaves
// behind holds no open change: that is the state the transcript of 2026-11-15 measured a session paying for with
// ls and cat over the planning tree. Rows 1.1 and 1.2 write that state as something the first run is told.
function archivedProject(name, tasks) {
	const root = mkdtempSync(join(tmpdir(), "work-archived-"));
	const dir = join(root, "openspec", "changes", "archive", name);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "tasks.md"), tasks === undefined ? WORK_TASKS_CLOSED : tasks);
	return root;
}

const WORK_TASKS_CLOSED = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [x] 1.1 A closed row",
	"  - Verify: the closed row's own measurement.",
	"  Measured 2026-11-15: 4 of 4.",
	"- [x] 1.2 Another closed row",
	"  - Verify: the count it prints.",
	"  Measured 2026-11-15: 3 of 3.",
	"",
].join("\n");

test("a project whose changes are all archived is briefed with the quiet state (1.1)", async () => {
	const f = fakeDeps();
	const root = archivedProject("2026-11-16-eta-change");
	const work = makeWorkState();
	const first = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	assert.ok(first, `a session that opens on an archived change is told so, instead of finding out with ls: ${JSON.stringify(first)}`);
	assert.equal(first.customType, "openspec-work-briefing", `the same kind of message the open state gets: ${first.customType}`);
	assert.match(first.content, /no (active |open )?change is open|nothing is open/i, `it says the work is finished here: ${first.content}`);
	assert.ok(first.content.includes("2026-11-16-eta-change"), `it names the most recent change the archive holds: ${first.content}`);
	assert.match(first.content, /4\/4 \(100%\) closed|2\/2 \(100%\) closed/, `with the counts its checklist holds: ${first.content}`);
	console.log(`QUIET BRIEFING (archived) ${first.content.length} characters: ${first.content.replace(/\n/g, " | ")}`);
	rmSync(root, { recursive: true, force: true });
});

test("an active change with every row closed is briefed with that state, and no row is invented (1.2)", async () => {
	const f = fakeDeps();
	const root = workProject("theta-change", { tasks: WORK_TASKS_CLOSED });
	const work = makeWorkState();
	const first = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	assert.ok(first, `a checklist with no open row is a state, not a reason to say nothing: ${JSON.stringify(first)}`);
	assert.match(first.content, /theta-change/, `it names the change the session opened on: ${first.content}`);
	assert.match(first.content, /no open row|every row is closed|0 open of 2/, `it says which of its rows are open: ${first.content}`);
	assert.ok(!/next row /.test(first.content), `and it hands no row as next when none is open: ${first.content}`);
	console.log(`QUIET BRIEFING (all closed) ${first.content.length} characters: ${first.content.replace(/\n/g, " | ")}`);
	rmSync(root, { recursive: true, force: true });
});

// The bound the open briefing keeps is the bound the quiet one keeps too, and the point of naming the tools is
// that the session stops reading the planning tree with ls and cat (row 1.3).
test("the quiet briefing stays under the bound and names the tools by their calls (1.3)", async () => {
	const f = fakeDeps();
	const archived = archivedProject("2026-11-16-zeta-change");
	const open = mkdtempSync(join(tmpdir(), "work-quiet-open-"));
	mkdirSync(join(open, "openspec", "changes", "kappa-change"), { recursive: true });
	writeFileSync(join(open, "openspec", "changes", "kappa-change", "tasks.md"), WORK_TASKS_CLOSED);
	const lengths = [];
	for (const [label, root] of [["archived", archived], ["all rows closed", open]]) {
		const work = makeWorkState();
		const brief = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
		assert.ok(brief, `${label}: the quiet state is briefed`);
		lengths.push(brief.content.length);
		assert.ok(brief.content.length < 700, `${label}: the quiet briefing is small enough to pay once: ${brief.content.length} characters`);
		assert.match(brief.content, /openspec \{ action: "changes" \}/, `${label}: it names the project tool by the call the session makes at it: ${brief.content}`);
		assert.match(brief.content, /openspec \{ action: "next"/, `${label}: and the work tool by the call that asks a row: ${brief.content}`);
		assert.match(brief.content, /Do not read openspec\//, `${label}: and says plainly what not to do instead: ${brief.content}`);
		console.log(`QUIET BRIEFING LENGTH (${label}): ${brief.content.length} characters`);
	}
	rmSync(archived, { recursive: true, force: true });
	rmSync(open, { recursive: true, force: true });
});

// The one-per-session guard is the same guard the open state runs on; the quiet state must not become a message
// that arrives every run (row 1.4). And a directory with no planning at all gets no briefing of either kind.
test("one quiet briefing per session, and none where there is no planning (1.4)", async () => {
	const f = fakeDeps();
	const root = archivedProject("2026-11-16-iota-change");
	const work = makeWorkState();
	const first = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	const second = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	const third = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	const handed = [first, second, third].filter((b) => b !== null).length;
	assert.equal(handed, 1, `one quiet briefing per session, whatever the state carries: ${handed}`);
	// A directory with no openspec at all: no briefing, and no invented root.
	const bare = mkdtempSync(join(tmpdir(), "work-no-planning-"));
	const bareWork = makeWorkState();
	const none = await workBriefing(depsOf(f), bareWork)({ project: bare, firstRunOfSession: true });
	assert.equal(none, null, `no OpenSpec root, no briefing of either kind: ${JSON.stringify(none)}`);
	console.log(`QUIET BRIEFINGS per session: ${handed}; over a directory with no planning: ${none === null ? 0 : 1}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(bare, { recursive: true, force: true });
});

// The rule the pushing at the settle boundary leans on, asked before the loop exists: which change a run's
// stopping concerns. Four recorded rules, in this order, and no fifth way to decide (design D3).
async function twoChanges(extra) {
	const root = mkdtempSync(join(tmpdir(), "work-concerns-"));
	for (const name of ["alpha-change", "beta-change"]) {
		mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
		writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), WORK_TASKS);
		writeFileSync(join(root, "openspec", "changes", name, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	}
	if (extra) extra(root);
	return root;
}

test("which change a run's stopping concerns is one of four recorded answers, never a guess (4.1)", async () => {
	// One open change: it concerns that change, and the answer says which rule picked.
	const one = workProject("solo-change");
	const first = text(await tool(fakeDeps(), "openspec").execute("c1", { action: "next", project: one }));
	assert.match(first, /solo-change/, `exactly one open change concerns it: ${first.split("\n")[0]}`);
	assert.match(first, /holds exactly one open change/, `and the answer names the rule that chose it: ${first.split("\n")[0]}`);
	// Two open changes, no goal recorded, a session that took neither: both are named, and the call that picks
	// one is spelled out. Nothing is offered from a change nobody chose.
	const pair = await twoChanges();
	const second = await tool(fakeDeps(), "openspec").execute("c2", { action: "next", project: pair });
	assert.ok(second.details.refused, `two unheld changes are refused, not guessed between: ${text(second).split("\n")[0]}`);
	assert.ok(text(second).includes("alpha-change") && text(second).includes("beta-change"), `and both are named: ${text(second).split("\n")[0]}`);
	assert.match(text(second), /action: "next", change: "<change>"/, `with the call that picks one spelled out: ${text(second).split("\n")[0]}`);
	// A session that did take one is answered about that one: the held change outranks the goal rule, which is
	// the seam the loop reads at the boundary.
	const heldTool = tool(fakeDeps(), "openspec");
	await heldTool.execute("c3", { action: "state", change: "beta-change", project: pair });
	const third = text(await heldTool.execute("c4", { action: "next", project: pair }));
	assert.match(third, /^next task in beta-change/, `the change this session took is the one answered about: ${third.split("\n")[0]}`);
	assert.match(third, /this session took it/, `and the answer says so: ${third.split("\n")[0]}`);
	// A project with nothing open concerns nothing: refused in words, with no row and no counts invented.
	const empty = mkdtempSync(join(tmpdir(), "work-empty-"));
	mkdirSync(join(empty, "openspec", "changes"), { recursive: true });
	const fourth = await tool(fakeDeps(), "openspec").execute("c5", { action: "next", project: empty });
	assert.ok(fourth.details.refused, `no open change is an answer, not an empty row: ${text(fourth).split("\n")[0]}`);
	assert.match(text(fourth), /no open change|Nothing is open/, `said in words the agent can act on: ${text(fourth).split("\n")[0]}`);
	assert.ok(!/^row /m.test(text(fourth)), `and no row is invented for a change that is not there: ${text(fourth).split("\n")[0]}`);
});

test("state answers the record as it stands, and names an entry that no row of the checklist holds (2.4)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change", { work: { goal: { state: "paused", reason: "the reader asked to stop", at: "2026-11-15", holder: "s" }, tasks: { "1.2": { notes: ["kept"] }, "9.9": { notes: ["orphan"] } } } });
	const body = text(await tool(f, "openspec").execute("t12", { action: "state", change: "delta-change", project: root }));
	assert.match(body, /paused/, `the goal state reads back: ${body.split("\n")[0]}`);
	assert.ok(body.includes("the reader asked to stop"), `with its reason: ${body}`);
	assert.match(body, /2026-11-15/, `and the moment it was set: ${body}`);
	assert.match(body, /9\.9/, `a record entry naming no row is named as stale: ${body}`);
});

// ---------- the preflight that says whether a change can be carried to its close (group 3) ----------

// A fixture with one row whose Verify line is missing, one whose number is named by a later row while it is
// still open, and one that is closed - so each part of the preflight has a row to name and a row to leave out.
const PREFLIGHT_TASKS = [
	"# Tasks",
	"",
	"## 1. A group",
	"",
	"- [ ] 1.1 A row with no criterion at all",
	"- [ ] 1.2 A row that names row 1.1 as its prerequisite",
	"  - Verify: a test that names the row it waits on.",
	"- [ ] 1.3 A row with its own criterion",
	"  - Verify: a test that cannot pass without the work.",
	"",
].join("\n");

function preflightProject(root, name, tasks) {
	mkdirSync(join(root, "openspec", "changes", name), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", name, "tasks.md"), tasks);
	writeFileSync(join(root, "openspec", "changes", name, "proposal.md"), "# Proposal\n\n## Why\n\nscratch fixture for the preflight\n\n## What Changes\n\n- scratch\n\n## Capabilities\n\n### New Capabilities\n\nNone.\n\n### Modified Capabilities\n\nNone.\n\n## Impact\n\nscratch\n");
	return root;
}

function validCli(answer) {
	return { cliAnswer: (argv) => (argv[0] === "validate" ? { code: answer ? 0 : 1, stdout: JSON.stringify(answer || { items: [{ id: "x", type: "change", valid: true, issues: [] }], summary: { totals: { items: 1, passed: 1, failed: 0 } } }), stderr: "", killed: false, failedToStart: null } : { code: 0, stdout: "{}", stderr: "", killed: false, failedToStart: null }) };
}

test("ready answers each part of the preflight over a fixture change (3.1)", async () => {
	const f = fakeDeps(validCli(null));
	const root = preflightProject(mkdtempSync(join(tmpdir(), "preflight-")), "alpha-change", PREFLIGHT_TASKS);
	const res = await tool(f, "openspec").execute("p1", { action: "ready", change: "alpha-change", project: root });
	const body = text(res);
	// Row 1.3 of the-verify-line-leaves-the-checklist: the preflight names the rows created with nothing attached,
	// and says the call that attaches them.
	assert.match(body, /open rows with nothing attached: 3/, `every open row of the fixture is named: ${body.slice(0, 500)}`);
	assert.match(body, /openspec_work \{ action: "note"/, `and the answer says the call that attaches the context: ${body.slice(0, 500)}`);
	assert.match(body, /valid/i, `the change's own validation is part of the answer: ${body}`);
	assert.ok(f.calls.cli.some((a) => a[0] === "validate" && a.includes("--strict")), `and it asks the CLI strictly: ${JSON.stringify(f.calls.cli)}`);
});

test("ready stops naming a row once its Verify line is there, and names the CLI's reason when it refuses (3.1)", async () => {
	const fixed = PREFLIGHT_TASKS.replace("- [ ] 1.1 A row with no criterion at all\n", "- [ ] 1.1 A row with its criterion\n  - Verify: a test that fails without the work.\n");
	const f = fakeDeps(validCli(null));
	const root = preflightProject(mkdtempSync(join(tmpdir(), "preflight-")), "beta-change", fixed);
	// Row 1.3 of the-verify-line-leaves-the-checklist: what the preflight stops naming is a row whose record entry
	// holds the files and the note - the context the row was created with.
	const w = tool(f, "openspec");
	for (const id of ["1.1", "1.2", "1.3"]) await w.execute(`pc-${id}`, { action: "note", change: "beta-change", row: id, files: ["units/workbench/openspec-core.js"], notes: ["context attached by the fixture"], project: root });
	const body = text(await w.execute("p2", { action: "ready", change: "beta-change", project: root }));
	assert.ok(body.includes("open rows with nothing attached: none"), `with an entry holding files and a note for every open row, the preflight names none: ${body.slice(0, 500)}`);
	const broken = fakeDeps(validCli({ items: [{ id: "beta-change", type: "change", valid: false, issues: [{ level: "error", path: "specs/x/spec.md", message: "Requirement text is very long" }] }], summary: { totals: { items: 1, passed: 0, failed: 1 } } }));
	const brokenRoot = preflightProject(mkdtempSync(join(tmpdir(), "preflight-")), "beta-change", fixed);
	const second = text(await tool(broken, "openspec").execute("p3", { action: "ready", change: "beta-change", project: brokenRoot }));
	assert.match(second, /Requirement text is very long/, `a refusing CLI is quoted in its own words: ${second}`);
});

test("ready names a row that waits on a still-open row of its own change, and stops when it is closed (3.2)", async () => {
	const f = fakeDeps(validCli(null));
	const root = preflightProject(mkdtempSync(join(tmpdir(), "preflight-")), "gamma-change", PREFLIGHT_TASKS);
	const body = text(await tool(f, "openspec").execute("p4", { action: "ready", change: "gamma-change", project: root }));
	assert.match(body, /1\.2/, `the waiting row is named: ${body.split("\n").join(" / ")}`);
	assert.match(body, /waits on 1\.1|waits on row 1\.1/, `and the row it waits on with it: ${body.split("\n").join(" / ")}`);
	assert.match(body, /does not carry|should not carry/, `the answer calls it a dependency the checklist should not carry: ${body.split("\n").join(" / ")}`);
	const closedFirst = PREFLIGHT_TASKS.replace("- [ ] 1.1 A row", "- [x] 1.1 A row");
	const secondRoot = preflightProject(mkdtempSync(join(tmpdir(), "preflight-")), "delta-change", closedFirst);
	const second = text(await tool(f, "openspec").execute("p5", { action: "ready", change: "delta-change", project: secondRoot }));
	assert.ok(!/waits on 1\.1/.test(second), `with 1.1 closed, no row waits on anything: ${second.split("\n").join(" / ")}`);
});

// The strict check asked by word through the tool, and the answer that says which command answered. Measured
// 2026-11-15 at call #657 of one session: the caller was told "action \"validate\" does not take strict", and the
// answer that did arrive carried the CLI's JSON with no word about the check behind it.
test("the validation answer says which command it ran, strict asked or not (3.2)", async () => {
	const root = scratchProject(["one-change"]);
	const ran = [];
	const f = fakeDeps({ cliAnswer: (argv) => { ran.push(argv.slice()); return { code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }; } });
	const asked = await tool(f, "openspec").execute("v1", { action: "validate", args: { item: "one-change", strict: true }, project: root });
	assert.match(JSON.stringify(asked.details.argv), /--strict/, `the command carried the CLI's flag: ${JSON.stringify(asked.details.argv)}`);
	assert.match(text(asked), /--strict/, `and the answer names the check that answered: ${text(asked).slice(0, 240)}`);
	const plain = await tool(f, "openspec").execute("v2", { action: "validate", args: { item: "one-change", strict: false }, project: root });
	assert.ok(!JSON.stringify(plain.details.argv).includes("--strict"), `asked as false, no flag ran: ${JSON.stringify(plain.details.argv)}`);
	assert.match(text(plain), /openspec validate one-change/, `and the answer still says which command ran: ${text(plain).slice(0, 240)}`);
	assert.deepEqual(ran[0], ["validate", "one-change", "--type", "change", "--strict", "--json"], `the CLI saw the first command word for word: ${JSON.stringify(ran[0])}`);
	assert.deepEqual(ran[1], ["validate", "one-change", "--type", "change", "--json"], `and the second: ${JSON.stringify(ran[1])}`);
	const argsText = tool(f, "openspec").parameters.properties.args.description;
	assert.match(argsText, /strict/, `and the argument text names the word the caller can now use: ${argsText.slice(0, 200)}`);
	rmSync(root, { recursive: true, force: true });
});

// the-goal-keeps-up-with-the-work, rows 1.2 and 2.4: the holder comes from the session the harness names, and
// the row close carries the change's goal and says so in its answer.
test("the holder of an active goal is the session the harness names, not the subprocess environment (1.2)", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps();
	f.deps.sessionId = () => "";
	const record = join(root, "openspec", "changes", "one-change", core.WORK_FILE);
	// A process with no name at all: the goal is written, and the answer says the holder is unnamed.
	const unnamed = await tool(f, "openspec").execute("g1", { action: "goal", change: "one-change", state: "active", project: root });
	assert.match(text(unnamed), /the holder is unnamed/, `a process with no name to give is told the gap, not refused: ${text(unnamed)}`);
	assert.equal(JSON.parse(readFileSync(record, "utf8")).goal.state, "active", `and the goal is active all the same: ${readFileSync(record, "utf8")}`);
	assert.equal(JSON.parse(readFileSync(record, "utf8")).goal.holder, "", "with nobody named yet");
	// The next call, which can ask the harness, writes the name into the live goal.
	const named = await tool(f, "openspec").execute("g2", { action: "goal", change: "one-change", state: "active", project: root }, undefined, undefined, { sessionManager: { getSessionId: () => "harness-sess-42" } });
	assert.match(text(named), /goal: active/, text(named));
	assert.equal(JSON.parse(readFileSync(record, "utf8")).goal.holder, "harness-sess-42", "the harness named the session, so the record says so");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("row close reports the goal it moved (2.4)", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps();
	f.deps.sessionId = () => "";
	const closed = await tool(f, "openspec").execute("g3", { action: "close", change: "one-change", row: "7.1", evidence: "node --test tools/agent-extensions/: 4 tests green", project: root }, undefined, undefined, { sessionManager: { getSessionId: () => "harness-sess-7" } });
	const body = text(closed);
	assert.match(body, /goal: active - the closing of row 7\.1/, `the answer says the goal came back to active: ${body}`);
	const recordFile = join(root, "openspec", "changes", "one-change", core.WORK_FILE);
	assert.ok(existsSync(recordFile), "the record exists beside the checklist");
	const doc = JSON.parse(readFileSync(recordFile, "utf8"));
	assert.equal(doc.goal.state, "active", `a change whose row was closed holds an active goal: ${readFileSync(recordFile, "utf8")}`);
	assert.equal(doc.goal.holder, "harness-sess-7", "held by the session the harness named");
	assert.equal(closed.details.goalMoved, true, "and the details carry it, for a caller that reads fields");
	assert.match(tool(f, "openspec").description, /work record/, "the tool's own description names the record among the files it writes");
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

test("a row close on a change with a blocked row leaves the goal where it was (2.4)", async () => {
	const root = scratchProject(["one-change"]);
	const f = fakeDeps();
	const blocked = await tool(f, "openspec").execute("g4", { action: "block", change: "one-change", row: "7.2", reason: "the transport is not merged", whose: "another change", project: root });
	assert.match(text(blocked), /blocked/, text(blocked));
	const closed = await tool(f, "openspec").execute("g5", { action: "close", change: "one-change", row: "7.1", evidence: "node --test: green", project: root });
	const body = text(closed);
	assert.match(body, /goal left where it was: row 7.2 is blocked, in the hands of another change/, `the answer names the row that holds the goal down: ${body}`);
	assert.equal(closed.details.goalMoved, false, `and nothing moved: ${JSON.stringify(closed.details)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(f.dir, { recursive: true, force: true });
});

// Row 5.1 of work-resumes-on-the-readers-word: the boundary is the only place that knows why a run was left
// alone. Today the paths that decide "ask for nothing" return without a word, so after the fact a quiet hour
// and a boundary that never fired read the same in the journal - and this session's own diagnosis went wrong
// on exactly that ambiguity (measured 2026-11-17: three hours of a session holding a change with open rows and
// an active goal, two matches for the log string in the journal, both of them that session's own thinking).
test("the boundary writes the decision it took, including the decision that asks for nothing (5.1)", async () => {
	const nowhere = fakeDeps();
	const got1 = await boundary(nowhere, makeWorkState(), { project: `/tmp/definitely-not-an-openspec-root-${process.pid}` });
	assert.equal(got1.kind, "none", `a directory with no OpenSpec root asks for nothing: ${JSON.stringify(got1)}`);
	let logged = nowhere.calls.log.join("\n");
	assert.match(logged, /openspec-work-loop: none/, `and the asking-for-nothing is still written down: ${logged}`);
	assert.match(logged, /no OpenSpec root/, `the line names the reason the reader would ask about: ${logged}`);

	const askedFor = fakeDeps();
	const rootQ = workProject("delta-change");
	const got2 = await boundary(askedFor, makeWorkState(), {
		project: rootQ, change: "delta-change", messages: askFixture("which change first?", null),
	});
	assert.equal(got2.kind, "none", `a standing question to the reader stops the pushing from asking: ${JSON.stringify(got2)}`);
	logged = askedFor.calls.log.join("\n");
	assert.match(logged, /openspec-work-loop: none/, `the wait for the reader is a decision, and it is written: ${logged}`);
	assert.match(logged, /question/, `naming what it waits on: ${logged}`);
	rmSync(rootQ, { recursive: true, force: true });

	const going = fakeDeps();
	const rootGo = workProject("epsilon-change");
	const got3 = await boundary(going, makeWorkState(), { project: rootGo, change: "epsilon-change" });
	assert.equal(got3.kind, "continue", `an open row with an active goal asks for one further turn: ${JSON.stringify(got3)}`);
	logged = going.calls.log.join("\n");
	const asks = (logged.match(/one further turn asked for/g) || []).length;
	assert.equal(asks, 1, `the ask is written once, not once by the decider and again by the handler: ${logged}`);
	assert.match(logged, /epsilon-change/, `and that one line names the change it pushed for: ${logged}`);
	rmSync(rootGo, { recursive: true, force: true });
});

// ---- row 3.1 of the-machine-names-its-own-moves: text that still carries a substitution marker ----

// The marker shape, copied out of the diffs of the two archived commits that had to repair their evidence
// afterwards: ffde67f fixed two notes written with the marker in place of the numbers measured, 638ac26 one.
// It is the escape a template literal needs around a dollar sign, left standing inside a plain string.
const MARKER = "${'$'}HOME/.pi/agent/sessions/one.jsonl";

test("a write whose text still carries a substitution marker is refused before the file (3.1)", async () => {
	const TASKS = "# Tasks\n\n## 1. One group\n\n- [ ] 1.1 One row is open.\n  Verify: the tool writes.\n";
	const f = fakeDeps();
	const root = workProject("marker-change", { tasks: TASKS });
	const dir = join(root, "openspec", "changes", "marker-change");
	const w = tool(f, "openspec");
	const leak = `Why\n\nThe instrument read ${MARKER} and printed 3.\n`;

	const first = await w.execute("w-leak", { change: "marker-change", action: "artifact", kind: "proposal", content: leak, project: root });
	assert.ok(first.details.refused && !first.details.created, `a text carrying the marker is refused, not written: ${first.content[0].text.slice(0, 240)}`);
	assert.ok(!existsSync(join(dir, "proposal.md")), `the refusal wrote no byte and no directory: ${JSON.stringify(f.calls.log)}`);
	assert.match(first.content[0].text, /substitution marker/, `the refusal says what it found: ${first.content[0].text}`);
	assert.ok(first.content[0].text.includes("${'$'}"), `and shows the marker itself: ${first.content[0].text}`);
	assert.match(first.content[0].text, /line 3, character \d+/, `and names where it stands: ${first.content[0].text}`);

	const clean = leak.replace(MARKER, "the transcript at ~/.pi/agent/sessions/one.jsonl");
	const again = await w.execute("w-clean", { change: "marker-change", action: "artifact", kind: "proposal", content: clean, project: root });
	assert.ok(again.details.created, `the same call with the marker replaced by its value writes the file: ${again.content[0].text.slice(0, 240)}`);
	assert.equal(readFileSync(join(dir, "proposal.md"), "utf8"), clean, "and the bytes on disk are the text without the marker");
	const writeLines = f.calls.log.filter((line) => /openspec-write: wrote/.test(line));
	assert.equal(writeLines.length, 1, `the refused call logged nothing about writing, the accepted one left one line: ${writeLines.join(" | ")} | all: ${f.calls.log.join(" | ")} (row 3.2 adds a separate openspec-marker line for the refusal)`);

	// The row half of the same tool: a note carrying the marker is refused, and the checklist keeps its shape.
	const rowLeak = await w.execute("w-row-leak", { change: "marker-change", action: "row", title: "A row about readings", verify: "the tool writes", notes: [`read ${MARKER} again`], project: root });
	assert.ok(rowLeak.details.refused && !rowLeak.details.created, `a row note carrying the marker is refused: ${rowLeak.content[0].text.slice(0, 240)}`);
	assert.equal(readFileSync(join(dir, "tasks.md"), "utf8"), TASKS, `the checklist did not change: ${readFileSync(join(dir, "tasks.md"), "utf8").slice(0, 140)}`);

	// The evidence path, which is where the three archived repairs came from in the first place.
	const c = tool(f, "openspec");
	const closeLeak = await c.execute("c-leak", { change: "marker-change", row: "1.1", evidence: `Measured: the reading of ${MARKER} printed 3.`, project: root });
	assert.ok(closeLeak.details.refused, `evidence carrying the marker is refused before the tick: ${closeLeak.content[0].text.slice(0, 240)}`);
	assert.match(readFileSync(join(dir, "tasks.md"), "utf8"), /- \[ \] 1\.1/, "and the row is still unticked afterwards");

	// The shape inside backticks is documentation of the guard, not a leak: the archived session analysis quotes
	// it that way, and a rule that refused the quote would refuse its own documentation.
	const doc = await w.execute("w-doc", { change: "marker-change", action: "artifact", kind: "design", content: `Design\n\nThe marker (\`${MARKER}\`-style) lands in the artifact.\n`, project: root });
	assert.ok(doc.details.created, `a marker quoted inside backticks is documentation of the shape: ${doc.content[0].text.slice(0, 240)}`);
	rmSync(root, { recursive: true, force: true });
});

// ---- row 3.2 of the-machine-names-its-own-moves: the guard sits with the other guards ----

test("the marker guard is subscribed and writes one journal line per event (3.2)", async () => {
	const f = fakeDeps();
	const pi = fakePi(f);
	const handle = pi.handlers.tool_call;
	const ev = (toolName, input) => ({ type: "tool_call", toolName: toolName, input: input });

	const leak = `Why\n\nread ${MARKER}\n`;
	const first = await handle(ev("openspec", { change: "guard-change", action: "artifact", kind: "proposal", content: leak }));
	const show = (value) => String(value === undefined ? "(no guard answered)" : JSON.stringify(value)).slice(0, 200);
	assert.ok(first !== undefined, `the chain answers a write that carries the marker, before the tool runs: ${show(first)}`);
	assert.match(String(first && first.reason), /substitution marker/, `and the answer names the shape: ${show(first)}`);
	assert.match(String(first && first.reason), /line 3, character 6/, `with the place it stands at: ${show(first)}`);
	assert.equal(f.calls.log.filter((line) => /openspec-marker/.test(line)).length, 1, `one journal line for the event: ${f.calls.log.join(" | ")}`);
	assert.match(f.calls.log.join("\n"), /openspec.*content/, `and the line names the tool and the argument it found it in: ${f.calls.log.join(" | ")}`);

	const again = await handle(ev("openspec", { change: "guard-change", action: "artifact", kind: "proposal", content: leak }));
	assert.ok(again !== undefined, "an identical repeat is refused too, unlike the shell pointer: writing the same bytes would write the leak");
	assert.equal(f.calls.log.filter((line) => /openspec-marker/.test(line)).length, 2, `and that event leaves its own line: ${f.calls.log.join(" | ")}`);

	// A clean call to the same tool is the guards' business for other reasons only: the marker guard stays silent.
	const clean = await handle(ev("openspec", { change: "guard-change", row: "1.1", evidence: "node --test: 3 tests green" }));
	assert.equal(f.calls.log.filter((line) => /openspec-marker/.test(line)).length, 2, `the clean call added no marker line: ${f.calls.log.join(" | ")} | answered: ${String(clean).slice(0, 120)}`);

	// A shell line is left out on purpose: splitting one line into commands is what the archived change's row on
	// chained shell lines showed to be unreliable, and a shape inside a commit message wants a different fix.
	const shell = await handle(ev("bash", { command: `echo ${MARKER}` }));
	assert.ok(shell === undefined || !/substitution marker/.test(String((shell && shell.reason) || "")), `the marker guard does not read a shell line: ${String(shell === undefined ? "(nothing)" : JSON.stringify(shell)).slice(0, 160)}`);
});

// ---- row 1.1 of artifacts-are-written-through-the-tool: the writing tool, end to end ----

// The core rules are held in openspec-core.test.js; what is held here is that the registered tool reaches the
// disk: the four artifacts land at the paths the layout names, a refusal leaves no file and no directory, and the
// answer carries the checklist's counts as they stand after the write.
test("the writing tool writes the four artifacts where the layout names them and answers with the counts after the write (1.1)", async () => {
	const f = fakeDeps();
	const root = workProject("write-tool-change", {
		tasks: "# Tasks\n\n## 1. The tool exists\n\n- [ ] 1.1 One row is open.\n  Verify: the tool writes.\n\n- [ ] 1.2 Another row is open.\n  Verify: the tool writes.\n",
	});
	mkdirSync(join(root, "openspec", "specs", "alpha-capability"), { recursive: true });
	const w = tool(f, "openspec");
	const dir = join(root, "openspec", "changes", "write-tool-change");

	for (const [kind, rel, body] of [
		["proposal", "proposal.md", "# Why\n\nThe writing tool exists.\n"],
		["design", "design.md", "# Design\n\n## Decision 1. No shell-out.\n"],
		["specs", join("specs", "alpha-capability", "spec.md"), "# alpha-capability delta\n\n## ADDED Requirements\n"],
	]) {
		const res = await w.execute(`w-${kind}`, { change: "write-tool-change", action: "artifact", kind: kind, capability: "alpha-capability", content: body, project: root });
		assert.ok(res.details.created, `${kind} must be written, got: ${res.content[0].text.slice(0, 240)}`);
		assert.equal(readFileSync(join(dir, rel), "utf8"), body, `${kind}: the bytes on disk are the content the call carried`);
		assert.match(res.content[0].text, /0\/2 closed, 2 open of 2/, `${kind}: the answer carries the checklist's counts: ${res.content[0].text}`);
	}

	// The fourth artifact: a whole checklist rewritten, and the counts that come back are the new file's.
	const NEW_TASKS = "# Tasks\n\n## 1. The tool exists\n\n- [x] 1.1 One row is closed.\n  Verify: the test named it.\n\n- [ ] 1.2 Another row is open.\n  Verify: the tool writes.\n\n- [ ] 1.3 A third row is open.\n  Verify: the tool writes.\n";
	const tasksRes = await w.execute("w-tasks", { change: "write-tool-change", action: "artifact", kind: "tasks", content: NEW_TASKS, project: root });
	assert.ok(tasksRes.details.created, `a checklist is written whole: ${tasksRes.content[0].text.slice(0, 200)}`);
	assert.equal(readFileSync(join(dir, "tasks.md"), "utf8"), NEW_TASKS, "the checklist on disk is the content the call carried");
	assert.match(tasksRes.content[0].text, /1\/3 closed, 2 open of 3/, `the counts are the file after the write, not before it: ${tasksRes.content[0].text}`);

	// Row 1.2 of an-extension-writes-its-own-openspec-change, the tool half: a delta of ADDED requirements opens a
	// capability the project has never held, and the answer says the directory under openspec/specs/ is the archive's
	// act. A delta that claims to change an absent capability stays refused, naming what the project does hold.
	const opener = await w.execute("w-new", { change: "write-tool-change", action: "artifact", kind: "specs", capability: "beta-capability", content: "# beta-capability delta\n\n## ADDED Requirements\n\n### Requirement: A capability enters through a change\n", project: root });
	assert.ok(opener.details.created, `a delta of ADDED requirements opens a capability: ${JSON.stringify(opener.details).slice(0, 200)}`);
	assert.equal(readFileSync(join(dir, "specs", "beta-capability", "spec.md"), "utf8"), "# beta-capability delta\n\n## ADDED Requirements\n\n### Requirement: A capability enters through a change\n", "the delta lands inside the change that names the capability");
	assert.match(opener.content[0].text, /beta-capability is new/, `the answer names the capability as new: ${opener.content[0].text}`);
	assert.match(opener.content[0].text, /openspec\/specs\/beta-capability\/spec\.md/, `and names what the archive is what creates: ${opener.content[0].text}`);
	assert.ok(!existsSync(join(root, "openspec", "specs", "beta-capability")), "the main spec directory is the archive's act, not this call's");

	const bad = await w.execute("w-bad", { change: "write-tool-change", action: "artifact", kind: "specs", capability: "gamma-capability", content: "# gamma-capability delta\n\n## MODIFIED Requirements\n\n### Requirement: A requirement the project does not hold\n", project: root });
	assert.ok(bad.details.refused && !bad.details.created, `a MODIFIED delta aimed at a capability the project has no directory for is refused: ${JSON.stringify(bad.details).slice(0, 200)}`);
	assert.match(bad.content[0].text, /alpha-capability/, `the refusal names the capability the project does hold: ${bad.content[0].text}`);
	assert.ok(!/NaN/.test(bad.content[0].text), `and the list of names it prints is names only: ${bad.content[0].text}`);
	assert.ok(!existsSync(join(dir, "specs", "gamma-capability")), "a refused delta created no directory and no file");

	// A row through the tool: the checklist gains it and the record beside it gains its context, in one act.
	const row = await w.execute("w-row", { change: "write-tool-change", action: "row", title: "A row created through the tool.", verify: "the wiring test reads it back.", files: ["tools/agent-extensions/workbench.ts"], notes: ["The tool writes both halves or neither."], project: root });
	assert.ok(row.details.created, `a row with its context is written: ${row.content[0].text.slice(0, 240)}`);
	const tasksNow = readFileSync(join(dir, "tasks.md"), "utf8");
	assert.match(tasksNow, /^- \[ \] 1\.4 A row created through the tool\.$/m, `the row joined its group with the group's number: ${tasksNow}`);
	const rec = readWork(root, "write-tool-change");
	assert.ok(rec && JSON.stringify(rec).includes("1.4"), `the record beside the checklist holds the row's number: ${JSON.stringify(rec).slice(0, 240)}`);
	assert.match(row.content[0].text, /1\/4 closed, 3 open of 4/, `the counts come after the write: ${row.content[0].text}`);

	// The same tool refuses a row that carries no context, and the checklist keeps its bytes.
	const before = readFileSync(join(dir, "tasks.md"), "utf8");
	const bare = await w.execute("w-bare", { change: "write-tool-change", action: "row", title: "A row with nothing attached.", verify: "nothing refuses it yet.", project: root });
	assert.ok(bare.details.refused, `a bare row is refused: ${JSON.stringify(bare.details).slice(0, 200)}`);
	assert.equal(readFileSync(join(dir, "tasks.md"), "utf8"), before, "the refused row wrote nothing at all");

	// An action the tool does not take sends the caller to the tools that hold the question.
	const none = await w.execute("w-none", { change: "write-tool-change", action: "spike", project: root });
	assert.ok(none.details.refused, `an unknown action is refused: ${JSON.stringify(none.details).slice(0, 200)}`);
	for (const name of ["openspec", "openspec", "openspec", "openspec"]) {
		assert.ok(none.content[0].text.includes(name), `the refusal names the tool that holds the question (${name}): ${none.content[0].text}`);
	}
	rmSync(root, { recursive: true, force: true });
});

// Rows 1.1 and 2.1 of a-row-asked-of-a-change-with-no-checklist-writes-one. The sighting the change was opened
// from is quoted in its proposal: one script call in the session
// 2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088 asked five rows of
// a-blocked-wake-up-asks-again-before-it-names-the-block and every one came back
// "openspec_write: no tasks.md for ...: a row joins a checklist".
test("a row asked of a change with no checklist writes the checklist and the row in one call (1.1, 2.1)", async () => {
	const f = fakeDeps();
	const root = mkdtempSync(join(tmpdir(), "no-checklist-project-"));
	// Row 1.1 of the-goal-follows-his-approval-and-the-archive: a row is written on a change his word cleared, so the
	// directories this case builds carry his word - except the one built to hold nothing at all.
	const openDir = (name, files, approved) => {
		const dir = join(root, "openspec", "changes", name);
		mkdirSync(dir, { recursive: true });
		for (const [file, body] of files) writeFileSync(join(dir, file), body);
		if (approved !== false) writeFileSync(join(dir, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
		return dir;
	};
	const w = tool(f, "openspec");
	const rowCall = (id, args) => w.execute(id, { action: "row", project: root, ...args });

	// The case a run actually lands in: the proposal is written, the checklist is not.
	const plain = openDir("first-row-change", [["proposal.md", "# Why\n\nThe change exists before its checklist does.\n"]]);
	const first = await rowCall("w-first-row", { change: "first-row-change", title: "The first row of a change with no checklist.", verify: "the tool wrote the file the row was written into.", files: ["units/workbench/index.ts"], notes: ["The row arrives before the checklist does."] });
	assert.ok(first.details.created, `a row asked of a change with no checklist writes rather than being refused: ${first.content[0].text.slice(0, 300)}`);
	const plainText = readFileSync(join(plain, "tasks.md"), "utf8");
	assert.match(plainText, /^# Tasks$/m, `the file carries the checklist heading: ${plainText}`);
	assert.match(plainText, /^## 1\. The first row of a change with no checklist\.$/m, `the first group is titled with the row's own title: ${plainText}`);
	assert.match(plainText, /^- \[ \] 1\.1 The first row of a change with no checklist\.$/m, `the row took that group's first number: ${plainText}`);
	assert.match(first.content[0].text, /this call wrote the checklist/, `the answer says the file came from this call: ${first.content[0].text}`);
	const rec = readWork(root, "first-row-change");
	assert.ok(rec && JSON.stringify(rec).includes("1.1"), `the record beside the checklist holds the row's number: ${JSON.stringify(rec).slice(0, 200)}`);

	// The group the call names is the group written, not a placeholder.
	const titled = openDir("named-group-change", [["proposal.md", "# Why\n\nRows before a checklist.\n"]]);
	const named = await rowCall("w-named-group", { change: "named-group-change", group: "Readings", title: "A row in the group the call named.", verify: "the heading the call named stands over the row.", notes: ["the group came from the call"] });
	assert.ok(named.details.created, `a row naming its group writes it: ${named.content[0].text.slice(0, 240)}`);
	const titledText = readFileSync(join(titled, "tasks.md"), "utf8");
	const headingAt = titledText.split("\n").findIndex((l) => l === "## 1. Readings");
	const rowAt = titledText.split("\n").findIndex((l) => l === "- [ ] 1.1 A row in the group the call named.");
	assert.ok(headingAt >= 0 && rowAt > headingAt, `the named group was written and the row sits under it: ${titledText}`);

	// A checklist that holds nothing is no checklist.
	const empty = openDir("empty-checklist-change", [["proposal.md", "# Why\n\nAn artifact write stopped short.\n"], ["tasks.md", ""]]);
	const fromEmpty = await rowCall("w-empty-checklist", { change: "empty-checklist-change", title: "A row asked of an empty checklist.", verify: "the empty file gains the group and the row.", notes: ["empty is the same as none"] });
	assert.ok(fromEmpty.details.created, `an empty tasks.md does not buy a refusal: ${fromEmpty.content[0].text.slice(0, 240)}`);
	assert.match(readFileSync(join(empty, "tasks.md"), "utf8"), /^- \[ \] 1\.1 A row asked of an empty checklist\.$/m, `the empty file gained the group and the row: ${readFileSync(join(empty, "tasks.md"), "utf8")}`);

	// A name the store holds no change under is refused for the change, not for a file nobody asked for, and
	// writes nothing: the writing tool answers it before the row half is reached.
	const ghost = await rowCall("w-ghost-row", { change: "no-such-change-here", title: "A row for a name that is not a change.", verify: "nothing is written for a name nobody opened.", notes: ["the name is wrong"] });
	assert.ok(ghost.details.refused && !ghost.details.created, `a row asked of a name that is no change stays refused: ${JSON.stringify(ghost.details).slice(0, 200)}`);
	assert.match(ghost.content[0].text, /holds no change named "no-such-change-here"/, `the refusal says the change is what is missing: ${ghost.content[0].text}`);
	assert.doesNotMatch(ghost.content[0].text, /openspec_change \{/, `the refusal names a call to make instead of stopping at the change it could not find: ${ghost.content[0].text}`);
	assert.ok(!existsSync(join(root, "openspec", "changes", "no-such-change-here")), "the refused call wrote no directory and no checklist");

	// A directory that holds nothing is no change either: the refusal names what it holds, not a tasks.md path.
	const bare = openDir("bare-directory-change", [], false);
	const fromBare = await rowCall("w-bare-directory", { change: "bare-directory-change", title: "A row asked of a directory that holds nothing.", verify: "the refusal names what the directory holds.", notes: ["no metadata, no proposal"] });
	assert.ok(fromBare.details.refused && !fromBare.details.created, `a row asked of a directory holding nothing is refused: ${JSON.stringify(fromBare.details).slice(0, 200)}`);
	assert.match(fromBare.content[0].text, /holds nothing this project keeps as a change/, `the refusal says what the directory holds: ${fromBare.content[0].text}`);
	assert.ok(!existsSync(join(bare, "tasks.md")), `the refused call wrote no checklist at ${join(bare, "tasks.md")}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 1.2, the half that belongs to the surface: the naming text must be inside the description an agent actually
// reads, not only inside the module that builds it. Today neither existing tool carries any word about the
// writing tool, which is what this test is red for.
test("the one tool carries the naming text in the description an agent reads (1.2)", () => {
	const f = fakeDeps();
	const t = tool(f, "openspec");
	const note = core.toolNote("openspec");
	assert.ok(t.description.includes(note.trim()), `its registered description carries the naming text: ${t.description.slice(-320)}`);
	assert.match(note, /What this tool never does/, `the naming text says what the tool never does: ${note}`);
	rmSync(f.dir, { recursive: true, force: true });
});

// Row 1.1 of work-resumes-on-the-readers-word: a goal state the tool sets says which hand set it and the moment it
// was set. The hand is not decoration: the reader's next message clears a state the agent set and leaves his own
// pause alone, and that judgment cannot be made from a record that cannot say who acted. The moment is not
// decoration either: a goal that has stood for hours is met differently from one set a minute ago, and an age is
// read from a stamp that carries the time.
test("a goal the tool sets names the hand and the moment, and the state it replaces stays as a trail (1.1)", async () => {
	const f = fakeDeps();
	const root = workProject("trail-change");
	const w = tool(f, "openspec");
	await w.execute("h1", { action: "goal", change: "trail-change", state: "blocked", reason: "the transport is not merged", project: root });
	const first = readWork(root, "trail-change");
	assert.equal(first.goal.state, "blocked", `the state lands: ${JSON.stringify(first.goal)}`);
	assert.equal(first.goal.set_by, "agent", `the hand that set it is written by the tool, not guessed later: ${JSON.stringify(first.goal)}`);
	assert.match(first.goal.set_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, `the moment carries the time, not just the day: ${JSON.stringify(first.goal)}`);

	await w.execute("h2", { action: "goal", change: "trail-change", state: "paused", reason: "the reader asked to stop", project: root });
	const second = readWork(root, "trail-change");
	assert.equal(second.goal.set_by, "agent", `the new state names its hand too: ${JSON.stringify(second.goal)}`);
	assert.equal(second.goal.history.length, 1, `the state that was replaced leaves its trail in the record: ${JSON.stringify(second.goal)}`);
	assert.equal(second.goal.history[0].state, "blocked", `the trail names the state that was cleared: ${JSON.stringify(second.goal.history)}`);
	assert.equal(second.goal.history[0].set_by, "agent", `and the hand that set it: ${JSON.stringify(second.goal.history)}`);
	assert.ok(second.goal.history[0].set_at, `and the moment it was set: ${JSON.stringify(second.goal.history)}`);
});

// Row 1.2 of work-resumes-on-the-readers-word: the tool's own answers speak the hand and the moment beside the goal
// state. A reader who is told a change is blocked and not told whose block it is cannot act on the sentence - his
// next message lifts a state the agent set and leaves a pause he chose alone, and which of the two it is sits in
// the record, not in his memory of the session.
test("the tool's answers name the hand and the moment beside a goal that is not moving (1.2)", async () => {
	const f = fakeDeps();
	const root = workProject("speak-change");
	const w = tool(f, "openspec");
	await w.execute("g1", { action: "goal", change: "speak-change", state: "blocked", reason: "the transport is not merged", project: root });
	const head = (r) => String(r).split("\n").slice(0, 8).join("\n");

	const nxt = text(await w.execute("g2", { action: "next", change: "speak-change", project: root }));
	assert.match(nxt, /goal: blocked - the transport is not merged/, head(nxt));
	assert.match(nxt, /set by agent/, `the next answer names the hand that set the state: ${head(nxt)}`);
	assert.match(nxt, /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/, `and the moment it was set, to the second: ${head(nxt)}`);

	const st = text(await w.execute("g3", { action: "state", change: "speak-change", project: root }));
	assert.match(st, /goal: blocked - the transport is not merged/, head(st));
	assert.match(st, /set by agent/, `the state answer names the hand too: ${head(st)}`);

	const rd = text(await w.execute("g4", { action: "ready", change: "speak-change", project: root }));
	assert.match(rd, /goal: blocked/, `the ready answer reports a goal that is not moving: ${head(rd)}`);
	assert.match(rd, /set by agent|held by a hand|blocked by the agent/, `and says whose state it is: ${head(rd)}`);
});

// Row 6.1 of work-resumes-on-the-readers-word: a run that begins in a project holding an active goal is met with
// that goal, its age and the row the work is on - even when it is not the session's first run. The guard today is
// `work.briefedFor === root`, which answers once per session, and a session that has been working for an hour
// forgets what it was working on between turns while the record remembers it perfectly well.
test("a run that begins with an active goal is met with the goal, its age and its row, and so is the next one (6.1)", async () => {
	const f = fakeDeps({ clock: { value: Date.parse("2026-11-17T12:00:00Z") } });
	const pi = fakePi(f);
	const root = workProject("omega-change", {
		work: {
			goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z", set_by: "agent", holder: "test-session" },
			tasks: { "1.2": { files: ["internal/manager/manager.go"], notes: ["the trap: one carry per run"] } },
		},
	});

	const first = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "start the work", images: [] }, { cwd: root });
	assert.ok(first && first.message, `the first run is handed the state of the work: ${JSON.stringify(first)}`);

	// The second run of the same session. Nothing between the two runs read one of the OpenSpec tools, so the
	// state of the work is restated rather than assumed.
	const second = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "go on", images: [] }, { cwd: root });
	const body = second && second.message && second.message.content;
	assert.ok(body, `the second run of the session is met with the goal too: ${JSON.stringify(second)}`);
	assert.equal(second.message.display, false, `and it is not shown to the reader as a message of his own: ${JSON.stringify(second.message.display)}`);
	assert.match(body, /omega-change/, `it names the change: ${body}`);
	assert.match(body, /row 1\.2/, `the row the work is on: ${body}`);
	assert.match(body, /25%/, `the closed share: ${body}`);
	assert.match(body, /3 hours/, `and the age of the goal in hours: ${body}`);
	assert.match(body, /the reader asked for the loop/, `the reason the goal carries: ${body}`);
	assert.match(body, /internal\/manager\/manager\.go/, `the files attached to the row: ${body}`);
	assert.match(body, /the trap: one carry per run/, `the notes attached to the row: ${body}`);

	// A run whose previous turn did read one of the tools is not reminded: the agent asked for the state a
	// moment ago, and repeating it would be a sentence the session already has.
	const toolCall = await pi.handlers.tool_call({ type: "tool_call", toolName: "openspec", args: { action: "next", change: "omega-change" } });
	const third = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "and now?", images: [] }, { cwd: root });
	assert.ok(!third || third.message === undefined, `the run after a turn that read the tools is met with nothing: ${JSON.stringify(third)} (the tool_call answered ${JSON.stringify(toolCall)})`);

	// And the reminder comes back on the run after that one, because the turn that read the tools is now two
	// turns old.
	const fourth = await pi.handlers.before_agent_start({ type: "before_agent_start", prompt: "still going", images: [] }, { cwd: root });
	const again = fourth && fourth.message && fourth.message.content;
	assert.ok(again && /row 1\.2/.test(again), `the run after a tool-reading turn is reminded again: ${JSON.stringify(fourth)}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 7.2 of work-resumes-on-the-readers-word: a tool that refuses writes no byte. An agent who wants to rest his
// work without saying why finds the record exactly as he left it, active goal and all, so the only way to stop the
// pushing is the way that names a reason the reader can read.
test("a goal write refused for want of a reason leaves the record byte for byte as it was (7.2)", async () => {
	const f = fakeDeps();
	const root = workProject("reason-change");
	const w = tool(f, "openspec");
	// Row 1.1 of a-goal-that-moves-on-says-who-moved-it: a reason in his voice now has to say whose hand it is, so this fixture names his.
	await w.execute("r1", { action: "goal", change: "reason-change", state: "active", reason: "the reader asked for the loop", whose: "the reader", project: root });
	const file = join(root, "openspec", "changes", "reason-change", "work.json");
	const before = shaOf(file);
	for (const state of ["interrupted", "paused", "blocked"]) {
		const refused = await w.execute(`r2-${state}`, { action: "goal", change: "reason-change", state: state, project: root });
		const body = text(refused);
		assert.match(body, /owes the reason/, `${state}: the refusal says what is owed: ${body}`);
		assert.match(body, /reason/, `${state}: and names the argument: ${body}`);
		assert.equal(shaOf(file), before, `${state}: the record is not one byte different: ${body}`);
	}
	const read = JSON.parse(readFileSync(file, "utf8"));
	assert.equal(read.goal.state, "active", `and the work keeps its active goal through all three refusals: ${JSON.stringify(read.goal)}`);
	assert.equal(read.goal.set_by, "the reader", `with the hand the reason claims named in the record: ${JSON.stringify(read.goal)}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 5.2 of work-resumes-on-the-readers-word: the change a session holds has to survive the death of the host that
// held it. The extension remembers "which change am I working on" in the process, and a process that died takes that
// memory with it; what is left is the record each change keeps in the project, and the boundary at the end of a run
// must read that rather than mourn the memory. The test starts from a fresh WorkState - exactly what a new host
// process has - in a project holding two open changes, so the answer cannot come from there being only one.
test("the change the record holds active survives the death of the host that held it (5.2)", async () => {
	const f = fakeDeps();
	const root = workProject("held-change", { work: { goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z", set_by: "agent", holder: "a-session-whose-host-died" } } });
	// A second open change, holding no goal at all: the project is no longer one change deep, so the only thing
	// that can name which one the work stands on is the record.
	mkdirSync(join(root, "openspec", "changes", "other-change"), { recursive: true });
	writeFileSync(join(root, "openspec", "changes", "other-change", "tasks.md"), `# Tasks\n\n## 1. Another group\n\n- [ ] 1.1 A row of the change nobody is carrying\n  - Verify: ${WORK_VERIFY}\n`);

	const afterDeath = makeWorkState();
	assert.equal(afterDeath.heldChange, "", `a process that has just started holds no change in memory: ${JSON.stringify(afterDeath)}`);
	const got = await boundary(f, afterDeath, { project: root });
	assert.equal(got.kind, "continue", `the pushing does not stop because the memory of a dead process is gone: ${got.kind} - ${got.say || ""}`);
	assert.match(got.say, /held-change/, `the boundary names the change the record holds active: ${got.say}`);
	assert.match(got.entry.content, /held-change/, `and the entry it hands names the same change: ${got.entry.content.slice(0, 200)}`);
	assert.match(got.entry.content, /row 1\.2/, `with the row the work stands on: ${got.entry.content.slice(0, 240)}`);
	assert.ok(!got.entry.content.includes("other-change"), `the change with no goal record is not the one carried on: ${got.entry.content.slice(0, 240)}`);

	// And the dead holder does not make the change somebody else's: the loop's choice comes from the record's goal,
	// not from a holder string that names a session which no longer exists.
	// The same project, with a live memory of a different change: the session's own memory is read first, which is
	// what shows the answer above came out of the record rather than out of the order the directory lists things in.
	const remembering = makeWorkState();
	remembering.heldChange = "other-change";
	const remembered = await boundary(f, remembering, { project: root });
	assert.match(remembered.say, /other-change/, `a session that remembers carries the change it remembers: ${remembered.say}`);
	assert.match(got.say, /held-change/, `while a session that remembers nothing carries the change the record holds active: ${got.say}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 5.4 of work-resumes-on-the-readers-word: the boundary a run ends on has to be named, not assumed. pi's docs
// draw two settle events after a run - agent_end, then the actionable agent_before_settle, then agent_settled - and
// they say an aborted run goes from agent_end straight to agent_settled, skipping the actionable one. Which of
// those reaches this extension for a run a bridge drove is not a claim to reason out but a line to read, so the
// extension writes one arrival line per settle event, at the entry of each handler, before its guards: a reading of
// the journal for one pid then says which arrived, and a missing line means the event never came.
test("the extension writes an arrival line for each settle event, at the entry and before its guards (5.4)", async () => {
	const f = fakeDeps();
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	assert.ok(handlers.agent_end, `the extension subscribes to agent_end: ${Object.keys(handlers).join(", ")}`);
	await handlers.agent_end({ type: "agent_end", messages: [] }, { cwd: "/tmp" });
	let logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-settle: agent_end/, `agent_end writes that it arrived: ${logged}`);

	// The actionable boundary: the arrival line comes before the guards, so a boundary that reaches the handler and
	// then asks for nothing still shows that pi handed it over at all. That is the difference a journal cannot draw
	// today between a boundary never delivered and a boundary that decided to be quiet.
	const quiet = `/tmp/definitely-not-an-openspec-root-${process.pid}-5-4`;
	await handlers.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } }, { cwd: quiet });
	logged = f.calls.log.join("\n");
	const lines = f.calls.log.map((c) => String(c));
	const arrived = lines.findIndex((l) => /openspec-settle: agent_before_settle/.test(l));
	const decided = lines.findIndex((l) => /openspec-work-loop:/.test(l));
	assert.ok(arrived !== -1, `the actionable boundary writes that it arrived: ${logged}`);
	assert.ok(decided !== -1, `and writes the decision it took: ${logged}`);
	assert.ok(arrived < decided, `the arrival comes first, before the guards: ${JSON.stringify(lines.slice(arrived, decided + 1))}`);

	// A boundary pi closes from the harness side still writes its arrival line, and names whose decision it was.
	await handlers.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: false } }, { cwd: quiet });
	logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-settle: agent_before_settle/, `the arrival line stands even when pi says the conversation cannot continue: ${logged}`);

	// And the final, notification-only boundary writes its own arrival, which is the line that shows a run ended by
	// the abort path: agent_end reached, agent_before_settle not, agent_settled reached.
	await handlers.agent_settled({ type: "agent_settled" }, { cwd: quiet });
	logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-settle: agent_settled/, `the final boundary writes that it arrived: ${logged}`);
});

// Row 5.3 of work-resumes-on-the-readers-word: the cause of "no further turn was ever asked for" is named by a
// reading, not assumed. Measured 2026-11-17 at 09:43:52 (pid 2112596, one bridge-driven turn): agent_end,
// agent_before_settle and agent_settled all reached, in the same second, and the boundary decision line said
// canContinue false. pi's own code computes that flag from the context before the boundary's drafts and re-checks
// it after they are committed (dist/core/agent-session.js:683 and 1641), and the entry this loop hands is a
// custom_message - the thing that makes the context runnable. So the handler treats pi's first flag as a fact to
// carry, not as a verdict that ends the loop before the work is even read.
test("a boundary where pi reports canContinue false is decided from the state of the work, and the line says both (5.3)", async () => {
	const f = fakeDeps();
	const handlers = {};
	const root = workProject("delta-change", { work: { goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17", holder: "s" } } });
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	const out = await handlers.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: false } }, { cwd: root });
	assert.ok(out && out.continue === true, `the further turn is asked for, because the entry appended here is the runnable context pi was missing: ${JSON.stringify(out)}`);
	const handed = (out.entries || []).filter((e) => e.customType === "openspec-work-next-task");
	assert.equal(handed.length, 1, `exactly one entry is appended: ${JSON.stringify(out.entries)}`);
	assert.match(handed[0].content, /row 1\.2/, `and it carries the row the work stands on: ${String(handed[0].content).slice(0, 220)}`);
	const logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-work-loop: continue - .*one further turn asked for/, `the decision line names the decision taken: ${logged}`);
	assert.match(logged, /canContinue false/, `and it says pi reported the flag false at this boundary: ${logged}`);

	// The flag is carried, not swallowed: a boundary that decides to end says so beside pi's flag too, so a reading
	// can tell the loop's own end from pi's closed option.
	const done = fakeDeps();
	const doneRoot = workProject("zeta-change", { tasks: WORK_TASKS.replace(/- \[ \] 1\.2/, "- [x] 1.2").replace(/- \[ \] 1\.3/, "- [x] 1.3").replace(/- \[ \] 1\.4/, "- [x] 1.4"), work: { goal: { state: "active", reason: "working", at: "2026-11-17" } } });
	const handlers2 = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers2[name] = h; } }, done.deps);
	const closed = await handlers2.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: false } }, { cwd: doneRoot });
	assert.ok(closed && closed.continue === true, `a closed checklist is handed its archive at this boundary, flag or no flag: ${JSON.stringify(closed)}`);
	const logged2 = done.calls.log.join("\n");
	assert.match(logged2, /openspec-work-loop: continue - .*every row of this change is closed/, `and says which step it handed: ${logged2}`);
	assert.match(logged2, /canContinue false/, `with pi's flag named beside that decision: ${logged2}`);
	const second = await handlers2.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: false } }, { cwd: doneRoot });
	assert.ok(second && second.continue === true, `the archive hand repeats at every settling while the change stands open: ${JSON.stringify(second)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(doneRoot, { recursive: true, force: true });
});

// Row 5.2 of work-resumes-on-the-readers-word: the live reading can only say what the line says, so the line the
// boundary writes now names the rule that picked the change. Measured 2026-11-17 at 10:06:50 in the host started at
// 10:03:52: the boundary handed a row of work-resumes-on-the-readers-word although that run made no tool call - a
// window over the run's own minutes answers 0 lines matching first="openspec_ ... call=open - so the name came from
// the project and its records, not from the session's memory. But the project holds exactly one open change, and
// that one is also the one whose record holds the active goal: the live line cannot tell those two rules apart.
// The two-change fixture below can, and the line now names whichever rule spoke, so the next boundary says it too.
test("the boundary line says which rule named the change it hands a row for (5.2)", async () => {
	const one = fakeDeps();
	const oneRoot = workProject("solo-change", { work: { goal: { state: "active", reason: "carried on", at: "2026-11-17" } } });
	const h1 = {};
	activate({ registerTool: () => undefined, on: (name, hh) => { h1[name] = hh; } }, one.deps);
	await h1.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } }, { cwd: oneRoot });
	const line1 = one.calls.log.filter((l) => String(l).startsWith("openspec-work-loop:")).join("\n");
	assert.match(line1, /row 1\.2 of solo-change is still open \(named from the project holds exactly one open change\)/, `one open change names itself by its count: ${line1}`);

	const two = fakeDeps();
	const twoRoot = workProject("quiet-change", { tasks: WORK_TASKS });
	mkdirSync(join(twoRoot, "openspec", "changes", "carried-change"), { recursive: true });
	writeFileSync(join(twoRoot, "openspec", "changes", "carried-change", "tasks.md"), WORK_TASKS);
	writeFileSync(join(twoRoot, "openspec", "changes", "carried-change", "work.json"), JSON.stringify({ goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17" }, stages: APPROVED_STAGES }));
	const h2 = {};
	activate({ registerTool: () => undefined, on: (name, hh) => { h2[name] = hh; } }, two.deps);
	await h2.agent_before_settle({ type: "agent_before_settle", entries: [], continue: false, outcome: {}, context: { contextMessages: [], canContinue: true } }, { cwd: twoRoot });
	const line2 = two.calls.log.filter((l) => String(l).startsWith("openspec-work-loop:")).join("\n");
	assert.match(line2, /named from its record is the one holding an active goal/, `with two changes open and neither taken, the record is what names one: ${line2}`);
	assert.match(line2, /row 1\.2 of carried-change/, `and the row handed belongs to that change: ${line2}`);
	rmSync(oneRoot, { recursive: true, force: true });
	rmSync(twoRoot, { recursive: true, force: true });
});

// Row 3.1 of work-resumes-on-the-readers-word: a rest the agent declared on his own judgement is the one the
// reader's word lifts, and the place his word arrives is the start of a run. The extension is the only writer of
// the work record, so the clearing lives there; the hand that set the state is the whole criterion, and the reason
// that hand wrote travels - the reader is shown what was overridden rather than a silent change of state.
test("the readers word clears a goal state the agent set (3.1)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change", {
		work: {
			goal: { state: "paused", reason: "the agent chose to rest while the fixtures settled", at: "2026-11-17", set_by: "agent", set_at: "2026-11-17T09:00:00Z", left_row: "1.2" },
			tasks: { "1.2": { files: ["tools/x.ts"], notes: ["the trap sits in the fixture"] } },
		},
	});
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	const handed = await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "continue the work" }, { cwd: root });

	const rec = readWork(root, "delta-change");
	assert.equal(rec.goal.state, "active", `the reader's word returns a state the agent set to active: ${JSON.stringify(rec.goal)}`);
	const trail = Array.isArray(rec.goal.history) ? rec.goal.history : [];
	const resting = trail.filter((h) => h.state === "paused")[0] || {};
	assert.equal(resting.reason, "the agent chose to rest while the fixtures settled", `the reason that hand wrote is kept in the trail: ${JSON.stringify(trail)}`);
	assert.equal(resting.set_by, "agent", `and so is the hand that set it: ${JSON.stringify(trail)}`);

	const text = String((handed && handed.message && handed.message.content) || "");
	assert.match(text, /paused/, `the run is met with what was overridden: ${text.slice(0, 500)}`);
	assert.match(text, /the agent chose to rest while the fixtures settled/, `named in the words that hand wrote: ${text.slice(0, 500)}`);
	assert.match(text, /row 1\.2/, `and the row the goal was left on is offered again: ${text.slice(0, 500)}`);
	assert.match(text, /the trap sits in the fixture/, `with the context attached to that row: ${text.slice(0, 500)}`);
	assert.match(f.calls.log.join("\n"), /openspec-work-cleared: delta-change/, `and the journal says which run lifted it: ${f.calls.log.join("\n")}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 3.2 of the-open-change-holds-the-run-until-it-is-archived: the reader's answer sets the goal again over a
// rest the record names no hand for - a rest no hand can answer to cannot stand over the work when he has spoken.
test("the readers word lifts a rest the record names no hand for (3.2)", async () => {
	const f = fakeDeps();
	const root = workProject("handless-change", {
		work: { goal: { state: "paused", reason: "the run settled into a pause no hand named", at: "2026-11-17", set_at: "2026-11-17T09:00:00Z" } },
	});
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on" }, { cwd: root });

	const rec = readWork(root, "handless-change");
	assert.equal(rec.goal.state, "active", `the reader's word returns a rest no hand names to active: ${JSON.stringify(rec.goal)}`);
	assert.match(f.calls.log.join("\n"), /openspec-work-cleared: handless-change/, `and the journal names the rest that was lifted: ${f.calls.log.join("\n")}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 3.2 of work-resumes-on-the-readers-word: the same word that lifts a rest the agent chose leaves a rest the
// reader chose standing, and it leaves a row that waits on his hands waiting on his hands. The setter is the whole
// difference, and the hands must be readable in the answer rather than only in the record file.
test("a pause the reader chose survives his next message (3.2)", async () => {
	const f = fakeDeps();
	const root = workProject("beta-change", {
		work: {
			goal: { state: "paused", reason: "he asked for a pause to think about the archive", at: "2026-11-17", set_by: "reader", set_at: "2026-11-17T08:00:00Z", left_row: "1.2" },
			tasks: { "1.2": { block: { reason: "awaits his word on which change to archive first", whose: "the reader" }, notes: ["the archive is his word to give"] } },
		},
	});
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	const handed = await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on with what you can" }, { cwd: root });

	const rec = readWork(root, "beta-change");
	assert.equal(rec.goal.state, "paused", `his own pause stands across his own next message: ${JSON.stringify(rec.goal)}`);
	assert.equal(rec.goal.reason, "he asked for a pause to think about the archive", `with the reason he gave: ${JSON.stringify(rec.goal)}`);
	assert.equal(rec.goal.set_by, "reader", `and the hand that set it: ${JSON.stringify(rec.goal)}`);
	const entry = (rec.tasks && rec.tasks["1.2"]) || {};
	assert.ok(entry.block, `the row blocked in his hands stays blocked in the record: ${JSON.stringify(rec.tasks)}`);
	assert.equal(entry.block.whose, "the reader", `with those hands still named: ${JSON.stringify(entry.block)}`);

	const text = String((handed && handed.message && handed.message.content) || "");
	assert.match(text, /set by reader/, `the answer says whose rest this is, so it is clear why nothing moved: ${text.slice(0, 600)}`);
	assert.match(text, /1\.2 .*awaits his word on which change to archive first \(the reader\)/s, `and names the row nobody can work from this side, with the hands it is in: ${text.slice(0, 600)}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 3.3 of work-resumes-on-the-readers-word: the clearing at the start of a run answers to the hand the record
// names, and the tool that writes a goal state had no way to name his. A rest the reader chose was stamped as the
// agent's own, so his next message would have lifted a state that was never his to lift.
test("the tool records whose hand set the goal (3.3)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change");
	const w = tool(f, "openspec");
	const wrote = await w.execute("h1", { action: "goal", change: "delta-change", state: "paused", reason: "he asked for a pause to think about the archive", whose: "the reader", project: root });
	assert.ok(!/refused/.test(JSON.stringify(wrote.details || {})), `the tool takes his hand: ${text(wrote)}`);
	const rec = readWork(root, "delta-change");
	assert.equal(rec.goal.set_by, "the reader", `and the record says whose rest this is: ${JSON.stringify(rec.goal)}`);

	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);
	await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on with what you can" }, { cwd: root });
	const rec2 = readWork(root, "delta-change");
	assert.equal(rec2.goal.state, "paused", `his word does not speak over a pause his own hand set: ${JSON.stringify(rec2.goal)}`);
	assert.equal(rec2.goal.set_by, "the reader", `and the hand is still his: ${JSON.stringify(rec2.goal)}`);

	const refused = await w.execute("h2", { action: "goal", change: "delta-change", state: "blocked", reason: "a hand nobody recognises", whose: "the moon", project: root });
	assert.match(text(refused), /the reader/, `an unrecognised hand is refused naming the hands the record answers to: ${text(refused)}`);
	const rec3 = readWork(root, "delta-change");
	assert.equal(rec3.goal.set_by, "the reader", `and a refused write changes nothing in the record: ${JSON.stringify(rec3.goal)}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 7.3 of work-resumes-on-the-readers-word: an answer to the reader is either a stop the session names, with a
// reason and the row it leaves open, or it is not a stop at all. The mark that says which it was belongs in the
// work record - one file, one writer - and the notice belongs where a run is met, which is the same notice group 6
// hands. Nothing here censors prose: the record only refuses to let an unannounced end look like the work came to rest.
test("a run that ends without an interruption leaves its mark, and the next run is met with the rows it left open (7.3)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change", { work: { goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17", set_by: "agent", holder: "test-session" } } });
	const handlers = {};
	const tools = {};
	activate({ registerTool: (t) => { tools[t.name] = t; }, on: (name, h) => { handlers[name] = h; } }, f.deps);
	await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on" }, { cwd: root });
	await handlers.agent_settled({ type: "agent_settled", outcome: {} }, { cwd: root });

	const rec = readWork(root, "delta-change");
	assert.equal(rec.goal.state, "active", `a run that ends without saying so does not rest the work: ${JSON.stringify(rec.goal)}`);
	assert.match(String(rec.goal.unfinished_at || ""), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, `the record marks the run that ended without a declared stop, with its stamp: ${JSON.stringify(rec.goal)}`);
	assert.equal(rec.goal.unfinished_row, "1.2", `and names the row it was left on: ${JSON.stringify(rec.goal)}`);
	assert.match(f.calls.log.join("\n"), /openspec-work-unfinished: delta-change/, `and the journal names it too: ${f.calls.log.join("\n")}`);

	const again = await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on" }, { cwd: root });
	const met = String((again && again.message && again.message.content) || "");
	assert.match(met, /ended without saying it stopped/, `the next run is told why it is met again: ${met.slice(0, 700)}`);
	for (const id of ["1.2", "1.3", "1.4"]) assert.match(met, new RegExp(`row ${id.replace(".", "\\.")}`), `and the open row ${id} is named: ${met.slice(0, 700)}`);
	assert.ok((met.match(/row 1\.[234]/g) || []).length >= 3, `and each open row is carried by its number: ${met.slice(0, 700)}`);

	// A stop the session did name is a different fact and owes no mark.
	const g = fakeDeps();
	const declared = workProject("zeta-change", { work: { goal: { state: "active", reason: "carried on", at: "2026-11-17", set_by: "agent", holder: "test-session" } } });
	const h2 = {};
	const t2 = {};
	activate({ registerTool: (t) => { t2[t.name] = t; }, on: (name, hh) => { h2[name] = hh; } }, g.deps);
	await t2.openspec.execute("d1", { action: "goal", change: "zeta-change", state: "interrupted", reason: "stopped to answer him", project: declared });
	await h2.agent_settled({ type: "agent_settled", outcome: {} }, { cwd: declared });
	const rec2 = readWork(declared, "zeta-change");
	assert.equal(rec2.goal.state, "interrupted", `the declared stop stands as it was written: ${JSON.stringify(rec2.goal)}`);
	assert.ok(!rec2.goal.unfinished_at, `and it needs no mark beside it: ${JSON.stringify(rec2.goal)}`);
	assert.ok(!g.calls.log.some((l) => String(l).includes("openspec-work-unfinished")), `the journal says nothing about a stop that was named: ${g.calls.log.join("\n")}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(declared, { recursive: true, force: true });
});

// Row 4.3 of work-resumes-on-the-readers-word: measured live on 2026-11-17 at 11:13, the reader's own message reached
// a record whose goal stood "interrupted", set by the agent on row 4.2, and the extension wrote no line at all about
// leaving it standing - the journal window from 11:11:40 held no "openspec-work-*" line (journal find, 0
// matched, anchor on). Five silent returns in the clearing and one run shape the handler does not recognise can each
// do that, so each one owes a line naming the state, the hand that set it, and the check that stopped the clearing.
test("a rest left standing names the check that left it (4.3)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change", {
		work: { goal: { state: "interrupted", reason: "the agent stopped to answer the reader", at: "2026-11-17", set_by: "agent", set_at: "2026-11-17T08:10:24Z", left_row: "4.2" } },
	});
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);

	// A run that did not come from the reader - a wake-up entry, a custom message. The rest stands, and the line says
	// which run shape left it standing in the words the event itself used.
	await handlers.before_agent_start({ type: "before_agent_start", messageType: "custom", message: { customType: "wake" } }, { cwd: root });
	const logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-work-rest: delta-change/, `a rest left standing leaves one line behind: ${logged}`);
	assert.match(logged, /interrupted/, `naming the state that stands: ${logged}`);
	assert.match(logged, /set by agent/, `and the hand that set it: ${logged}`);
	assert.match(logged, /not a reader message/, `and the check that stopped the clearing: ${logged}`);
	assert.match(logged, /messageType .custom/, `in the words the event itself carried: ${logged}`);

	// A run that did come from the reader, where the clearing could not reach the checklist at all.
	rmSync(join(root, "openspec", "changes", "delta-change", "tasks.md"), { force: true });
	await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: "carry on" }, { cwd: root });
	const logged2 = f.calls.log.join("\n");
	assert.match(logged2, /the checklist could not be read/, `a reader run names the check that stopped it: ${logged2.split("\n").slice(-4).join(" | ")}`);

	// A record that holds no rest owes no line: the silence there is the right answer, not the hole this row closes.
	const quiet = workProject("alpha-change", { work: { goal: { state: "active", reason: "working it", at: "2026-11-17", set_by: "agent", set_at: "2026-11-17T08:00:00Z" } } });
	const f2 = fakeDeps();
	const handlers2 = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers2[name] = h; } }, f2.deps);
	await handlers2.before_agent_start({ type: "before_agent_start", messageType: "custom", message: { customType: "wake" } }, { cwd: quiet });
	assert.doesNotMatch(f2.calls.log.join("\n"), /openspec-work-rest:/, `no rest standing, no line: ${f2.calls.log.join("\n")}`);

	rmSync(root, { recursive: true, force: true });
	rmSync(quiet, { recursive: true, force: true });
});

// Row 7.5 of work-resumes-on-the-readers-word: the reader's words of 2026-11-17 - "a status report is not a reason for
// interruption; interruption is possible only because of unresolvable questions or because you worked poorly in the
// explore stage and now make up for it during the work." The sentence being replaced is the guidance this extension itself
// injects (workbench.ts:1641), and the misuse it licensed is measured: at 11:31 the session wrote an `interrupted`
// goal whose reason was a report, and the loop spent four minutes not pushing at three open rows.
test("the interruption state owes a question or an explore miss (7.5)", () => {
	const f = fakeDeps();
	const w = tool(f, "openspec");
	// The rule reaches the agent from three places at once: the description read before the first call, the argument
	// text read while the call is being composed, and the guideline injected into the system prompt. The union is
	// what the agent actually reads, so the union is what is asserted here.
	const d = [w.description, JSON.stringify(w.parameters), (w.promptGuidelines || []).join("\n")].join("\n");
	assert.match(d, /unresolvable question|question[^.]{0,80}(cannot|nobody)/i, `the description names the first reason the state is honest: ${d.slice(0, 500)}`);
	assert.match(d, /explore/i, `and the second: a finding the explore stage missed, compensated while working: ${d.slice(0, 500)}`);
	assert.match(d, /(report|status)[^.]{0,80}(is not|never)/i, `and says that telling him where the work stands is not one of them: ${d.slice(0, 500)}`);
	assert.doesNotMatch(d, /An answer you write to the reader in prose is an interruption you declare/, `and no longer hands the state to every answer in prose: ${d.slice(0, 500)}`);
	const stateText = (w.parameters.properties.state || {}).description || "";
	assert.match(stateText, /report/i, `the state's own argument text says it too: ${stateText.slice(0, 400)}`);
	const actionText = (w.parameters.properties.action || {}).description || "";
	assert.ok(JSON.stringify(w.parameters).includes("interrupted"), `and the state the goal can take is in the call's own arguments: ${actionText.slice(-320)}`);
	rmSync(f.dir, { recursive: true, force: true });
});

// Row 3.4 of work-resumes-on-the-readers-word: a prompt the harness wrote is not the reader's word. Measured live
// at 13:12:49, one second after a self-restart wake-up this session asked for: the bridge drove the wake-up, a fresh
// host began, and the extension cleared a block the agent had set on its own judgement fourteen minutes earlier -
// "openspec-work-cleared: work-resumes-on-the-readers-word - the goal was blocked (26 of 27 rows are closed and the
// one that remains cannot be carried from this side...)". No reader message sits between the two lines.
test("the harness notice is not the reader's word (3.4)", async () => {
	const f = fakeDeps();
	const root = workProject("delta-change", {
		work: {
			goal: { state: "blocked", reason: "the work cannot be carried on from this side until the reader names the row", at: "2026-11-17", set_by: "agent", set_at: "2026-11-17T09:00:00Z" },
			tasks: { "1.2": { files: ["tools/x.ts"], notes: ["the trap sits in the fixture"] } },
		},
	});
	const handlers = {};
	activate({ registerTool: () => undefined, on: (name, h) => { handlers[name] = h; } }, f.deps);

	// The bridge's own words for a self-restart wake-up, tag and all - the case the journal read at 13:12:49.
	const notice = "[workbench] You ended yourself: the reader's tap was accepted, this session's host shut down at its run's settle, and the bridge is waking you back up.";
	const handed = await handlers.before_agent_start({ type: "before_agent_start", messageType: "user", prompt: notice }, { cwd: root });

	const rec = readWork(root, "delta-change");
	assert.equal(rec.goal.state, "blocked", `a run the harness began leaves an agent-set rest exactly where it stands: ${JSON.stringify(rec.goal)}`);
	assert.equal(rec.goal.reason, "the work cannot be carried on from this side until the reader names the row", `with the reason that hand wrote: ${JSON.stringify(rec.goal)}`);
	assert.equal(rec.goal.set_by, "agent", `and the hand that set it: ${JSON.stringify(rec.goal)}`);

	const logs = f.calls.log.join("\n");
	assert.doesNotMatch(logs, /openspec-work-cleared: delta-change/, `a driven wake-up must not answer for his word: ${logs}`);
	assert.match(logs, /openspec-work-rest: delta-change/, `the check that stopped the clearing names itself: ${logs}`);
	assert.match(logs, /\[workbench\]/, `and says the tag is the reason, in the tag's own bytes: ${logs}`);

	const text = String((handed && handed.message && handed.message.content) || "");
	assert.match(text, /blocked/, `and the run is met with the rest that stands: ${text.slice(0, 500)}`);
	rmSync(root, { recursive: true, force: true });
});

// Row 3.2 of agent-tool-surface-rework: what a session is shown, said as two numbers rather than inferred.
//
// Measured 2026-11-18 in the process restarted for row 2.2: a session resumed under its own transcript restored all
// ten tools its earlier process had been declared, so the deferral changed nothing for it, and `tool_search` answered
// "No matching tools found." to four queries including the exact tool name - searchAndLoad
// (dist/extensions/tool-search/tool.js) keeps only candidates that are searchable AND not already active. A tool that
// quietly disappeared is the failure mode of a deferral, so the surface has to be able to say, in one answer, how many
// tools it registered and how many this session was actually shown.
test("the surface names two counts of its own tools, and refuses when only half the inventory is knowable", async () => {
	const f = fakeDeps();
	const here = import.meta.dirname;
	const mine = (name, exposure) => ({ name: name, exposure: exposure, source: join(here, "workbench.ts") });
	f.deps.sessionToolInventory = () => ({
		registered: [mine("openspec", "direct"), mine("journal", "direct"), mine("agent_files", "deferred"), { name: "read", exposure: "direct", source: "/somewhere/else/built-in.js" }],
		declared: ["openspec", "journal", "read"],
	});
	const body = text(await tool(f, "agent_files").execute("s1", { action: "counts" }));
	assert.match(body, /this extension registered 3 tools/, `the count of tools this extension registered is missing:\n${body}`);
	assert.match(body, /declared to this session 2/, `the count this session was actually shown is missing:\n${body}`);
	assert.match(body, /not declared 1: agent_files/, `the tools hidden from the model are not named:\n${body}`);
	// The same answer also says where the harness running the session is installed - here the fake's own marked
	// paths, so a reader cannot mistake them for this machine's (row 2.1).
	f.deps.harnessInstall = () => ({ version: "0.0.0-test", versionFile: "/fake/install/current-version", binPath: "/fake/install/releases/0.0.0-test/node_modules/.bin/pi", packageDir: "/fake/install/releases/0.0.0-test/node_modules/@someone/pi-coding-agent" });
	const withHarness = text(await tool(f, "agent_files").execute("s1b", { action: "counts" }));
	assert.match(withHarness, /the harness that runs this session: pi 0\.0\.0-test/, `the counts answer does not say where the harness runs from:\n${withHarness}`);
	assert.ok(withHarness.includes("/fake/install/releases/0.0.0-test/node_modules/@someone/pi-coding-agent"), `the named package directory is missing:\n${withHarness}`);
	f.deps.harnessInstall = () => null;
	const blind = text(await tool(f, "agent_files").execute("s1c", { action: "counts" }));
	assert.match(blind, /the harness that runs this session: not located/, `an unreadable machine must be answered honestly:\n${blind}`);

	// Half an inventory must not come back as one number: a single count reads like the whole surface.
	f.deps.sessionToolInventory = () => ({ registered: [mine("agent_files", "deferred"), mine("openspec", "direct")], declared: null });
	const half = text(await tool(f, "agent_files").execute("s2", { action: "counts" }));
	assert.match(half, /refused/, `half an inventory was printed as a number instead of refused:\n${half}`);
	assert.doesNotMatch(half, /registered 2/, `one count printed without the other:\n${half}`);

	f.deps.sessionToolInventory = () => null;
	const none = text(await tool(f, "agent_files").execute("s3", { action: "counts" }));
	assert.match(none, /harness answers neither/, `a harness with no tool lists is not told so:\n${none}`);
});


// Row 2.2 of bridge-tools-and-session-handoff took the statement of a run's ending to the bridge unit. What
// stays here is this unit's own half of the same boundaries: the arrival lines the settle probe reads, and the
// mark of an end the session did not name (row 7.3 of work-resumes-on-the-readers-word). The case also pins
// that this unit appends no ending statement, so the two units cannot both write one.
test("the workbench keeps its arrival lines and its mark, and writes no ending statement of its own (2.2)", async () => {
	const f = fakeDeps();
	const handlers = {};
	const appended = [];
	activate({ registerTool: () => undefined, on: (name, fn) => { handlers[name] = fn; }, appendEntry: (customType, data) => { appended.push({ customType: customType, data: data }); } }, f.deps);
	const root = workProject("theta-change", { work: { goal: { state: "active", reason: "the reader asked for the loop", at: "2026-11-17", set_by: "agent", holder: "test-session" } } });
	await handlers.agent_end({ type: "agent_end", messages: [{ role: "assistant", stopReason: "end_turn", content: [{ type: "text", text: "An answer the reader will get." }] }] }, { cwd: root });
	await handlers.agent_settled({ type: "agent_settled", outcome: {} }, { cwd: root });
	const logged = f.calls.log.join("\n");
	assert.match(logged, /openspec-settle: agent_end reached/, `the arrival line of this unit's agent_end boundary is gone: ${logged}`);
	assert.match(logged, /openspec-settle: agent_settled reached/, `and so is the line of its final boundary: ${logged}`);
	assert.match(logged, /openspec-work-unfinished: theta-change/, `and the mark of an end the session did not name is still made here: ${logged}`);
	assert.deepEqual(appended.map((e) => e.customType).filter((t) => t === "pibot:run-ending"), [], `this unit appended an ending statement, where the bridge unit is the writer: ${JSON.stringify(appended.map((e) => e.customType))}`);
	rmSync(root, { recursive: true, force: true });
});

// ---------- rows 2.1, 2.2, 3.1 and 3.2 of an-extension-writes-its-own-openspec-change ----------
// A session standing above several repositories: the tools name the OpenSpec roots they can work in, refuse to
// pick one for a run that did not name one, and write into the one a call does name.
function aboveTwoRepos(opts) {
	const o = opts || {};
	const f = fakeDeps({ cliAnswer: (argv) => ({ code: 0, stdout: cliStdoutFor(argv), stderr: "", killed: false, failedToStart: null }), records: o.records, inventory: o.inventory });
	for (const pair of [["repo-a", "alpha-change", 2], ["repo-b", "beta-change", 1]]) {
		const dir = join(f.dir, pair[0], "openspec", "changes", pair[1]);
		mkdirSync(dir, { recursive: true });
		const rows = ["# Tasks", "", "## 1. A group", ""];
		for (let i = 1; i <= pair[2]; i++) rows.push(`- [ ] 1.${i} One open row of ${pair[0]}.\n  Verify: the tool answers.`);
		writeFileSync(join(dir, "tasks.md"), `${rows.join("\n")}\n`);
		// Row 1.1 of the-goal-follows-his-approval-and-the-archive: the writing tool writes in a change his word cleared.
		writeFileSync(join(dir, "work.json"), JSON.stringify({ stages: APPROVED_STAGES }));
	}
	return f;
}

test("a tool standing above two OpenSpec sub-projects names both and writes nothing until one is named (2.1, 3.1)", async () => {
	const f = aboveTwoRepos();
	const q = tool(f, "openspec");
	const asked = await q.execute("q-above", { action: "changes" });
	assert.ok(asked.details.refused, `a question above two roots is refused until one is named: ${JSON.stringify(asked.details).slice(0, 200)}`);
	for (const repo of ["repo-a", "repo-b"]) {
		assert.ok(asked.content[0].text.includes(repo), `the answer names the sub-project ${repo}: ${asked.content[0].text.slice(0, 400)}`);
	}
	assert.match(asked.content[0].text, /2 open/, `and it carries the open-row count of each root: ${asked.content[0].text.slice(0, 500)}`);
	assert.match(asked.content[0].text, /store/, `and names the argument that picks one: ${asked.content[0].text.slice(0, 500)}`);
	// Row 1.2 of the-openspec-calls-find-their-root-by-the-change-name: the write above two roots names a change
	// exactly one child holds, and the resolution works in that child instead of refusing - the contract this
	// test held as "writes nothing until one is named" moved with the reader's word of 2026-12-05. A write naming
	// a change no child holds still meets the refusal.
	const w = tool(f, "openspec");
	const resolved = await w.execute("w-resolved", { change: "alpha-change", action: "artifact", kind: "proposal", content: "# Why\n\nA tool above two roots naming a change one child holds.\n" });
	assert.ok(resolved.details.created, `a write above two roots that names a change one child holds works in that child: ${JSON.stringify(resolved.details).slice(0, 200)}`);
	assert.ok(existsSync(join(f.dir, "repo-a", "openspec", "changes", "alpha-change", "proposal.md")), "the resolved write did not land in the child that holds the change");
	const nowhere = await w.execute("w-nowhere", { change: "no-such-change", action: "artifact", kind: "proposal", content: "# Why\n\nA tool above two roots naming a change no child holds.\n" });
	assert.ok(nowhere.details.refused && !nowhere.details.created, `a write naming a change no child holds writes nothing: ${JSON.stringify(nowhere.details).slice(0, 200)}`);
	const named = await w.execute("w-named", { change: "alpha-change", action: "artifact", kind: "proposal", content: "# Why\n\nA tool that named repo-a.\n", store: "repo-a" });
	assert.ok(named.details.created, `a call naming a sub-project writes in it: ${named.content[0].text.slice(0, 300)}`);
	assert.equal(readFileSync(join(f.dir, "repo-a", "openspec", "changes", "alpha-change", "proposal.md"), "utf8"), "# Why\n\nA tool that named repo-a.\n", "the artifact lands under the repository the call named");
	assert.match(named.content[0].text, /repo-a/, `and the answer names the root it wrote into: ${named.content[0].text.slice(0, 300)}`);
});

test("every entry of a batch carries its own store (3.2)", async () => {
	const f = aboveTwoRepos();
	const q = tool(f, "openspec");
	const res = await q.execute("q-batch", { calls: [{ action: "changes", args: { store: "repo-a" } }, { action: "changes", args: { store: "repo-b" } }] });
	const text = (res.content || []).map((c) => String(c.text || "")).join("\n");
	assert.ok(!res.details.refused, `a batch whose entries name their roots is answered, not refused: ${text.slice(0, 400)}`);
	assert.match(text, /alpha-change/, `the first answer came from repo-a: ${text.slice(0, 600)}`);
	assert.match(text, /beta-change/, `the second came from repo-b: ${text.slice(0, 600)}`);
});

test("the stores question answers registered stores and sub-projects in one list, each marked (2.2)", async () => {
	const f = aboveTwoRepos();
	const p = tool(f, "openspec");
	const res = await p.execute("p-stores", { action: "stores" });
	const text = (res.content || []).map((c) => String(c.text || "")).join("\n");
	for (const repo of ["repo-a", "repo-b"]) assert.ok(text.includes(repo), `the sub-project ${repo} is in the answer: ${text.slice(0, 600)}`);
	assert.match(text, /sub-project/, `each entry says which kind it is: ${text.slice(0, 600)}`);
});

test("a session standing above two OpenSpec sub-projects is told which roots it can write in (4.1)", async () => {
	const f = aboveTwoRepos();
	const work = makeWorkState();
	const brief = await workBriefing(depsOf(f), work)({ firstRunOfSession: true });
	assert.ok(brief !== null, `a session above two roots is handed more than nothing: ${JSON.stringify(brief)}`);
	const text = String(brief.content);
	for (const repo of ["repo-a", "repo-b"]) {
		assert.ok(text.includes(repo), `the briefing names ${repo}: ${text.slice(0, 400)}`);
	}
	assert.match(text, /2 open/, `and names each root by its open rows: ${text.slice(0, 400)}`);
	assert.match(text, /store/, `and names the argument that picks one: ${text.slice(0, 400)}`);
	const again = await workBriefing(depsOf(f), work)({ firstRunOfSession: true });
	assert.equal(again, null, `the briefing above several roots is handed once per session: ${JSON.stringify(again)}`);
});

// ---------- rows 1.1, 1.2 and 1.3 of the-greeting-names-each-root-by-its-path ----------
// Measured 2026-12-03: a session opened at <workspace>/pibot_project was greeted with
// 13 OpenSpec roots named by directory name only, and the longest of those names stood 132 characters deep under
// /tmp. A name on its own does not say which directory a repository is, and the greeting spoken from inside a root
// named no directory at all.
test("a greeting above several roots names each one by the path of its directory (1.1, 1.2, 1.3)", async () => {
	const f = aboveTwoRepos();
	const work = makeWorkState();
	const brief = await workBriefing(depsOf(f), work)({ firstRunOfSession: true });
	assert.ok(brief !== null, `a session above two roots is handed the roots it can write in: ${JSON.stringify(brief)}`);
	const text = String(brief.content);
	for (const repo of ["repo-a", "repo-b"]) {
		assert.ok(text.includes(join(f.dir, repo)), `the greeting names ${repo} by the path of its directory: ${text.slice(0, 600)}`);
	}
	assert.ok(text.includes(f.dir), `and it names the directory the session itself stands in: ${text.slice(0, 600)}`);
	const paths = (brief.details && brief.details.aboveRootPaths) || [];
	for (const repo of ["repo-a", "repo-b"]) {
		assert.ok(paths.includes(join(f.dir, repo)), `the details carry the same paths the text carries: ${JSON.stringify(brief.details)}`);
	}
	rmSync(f.dir, { recursive: true, force: true });
});

test("a greeting spoken from inside a root names that root by its path (1.1, 1.2, 1.3)", async () => {
	const f = fakeDeps();
	const root = workProject("iota-change");
	const work = makeWorkState();
	const first = await workBriefing(depsOf(f), work)({ project: root, firstRunOfSession: true });
	assert.ok(first, "the first run of a session is handed the state of the work");
	assert.ok(String(first.content).includes(root), `the briefing names the directory the root it speaks of stands in: ${first.content}`);
	assert.equal(first.details.root, root, `and its details carry the same path: ${JSON.stringify(first.details)}`);
	rmSync(root, { recursive: true, force: true });
});

// ---------- row 1.2 of a-goal-that-moves-on-says-who-moved-it ----------
// Measured 2026-11-26: a run put its finished change's goal to blocked - reason «6 of 6 rows closed; the archive
// is the reader's word» - and at 05:23:42Z wrote an active goal on a change it had created minutes earlier. The
// machine was pushing on new work in a project that still held a rest only he can lift, and nothing in the record
// said so: the standing rule counted only another ACTIVE goal, and a rest is not active.

test("a new active goal is refused while a change of the project holds a rest only the reader can lift (1.2)", async () => {
	const f = fakeDeps();
	const root = workProject("finished-change", {
		work: { goal: { state: "blocked", reason: "6 of 6 rows closed; the archive is the reader's word", at: "2026-11-26", set_at: "2026-11-26T04:46:23Z", set_by: "agent" } },
	});
	mkdirSync(join(root, "openspec", "changes", "new-change"), { recursive: true });
	const w = tool(f, "openspec");
	const taken = await w.execute("goal-1", { action: "goal", change: "new-change", state: "active", reason: "row 1.1 is the next thing this run can work", project: root });
	const body = text(taken);
	assert.equal((taken.details || {}).refused, true, `the machine may not walk past a rest only he can lift: ${body}`);
	assert.match(body, /finished-change/, `the refusal names the change whose rest stands: ${body}`);
	assert.match(body, /the reader's word/, `and the reason that makes the lifting his: ${body}`);
	assert.match(body, /whose: "the reader"/, `and the call that carries his word: ${body}`);
	assert.ok(!existsSync(join(root, "openspec", "changes", "new-change", "work.json")), `a refused goal write leaves no record behind: ${body}`);
	// The next row the machine offers is still the one under the rest, not the one under the change it tried to start.
	const next = text(await w.execute("goal-2", { action: "next", change: "finished-change", project: root }));
	assert.ok(/finished-change/.test(next), `the work it offers next belongs to the change that holds the rest: ${next.slice(0, 300)}`);
});

test("his own word takes the new goal, and a rest he did not choose is not a wall (1.2)", async () => {
	const f = fakeDeps();
	const root = workProject("rested-change", {
		work: { goal: { state: "paused", reason: "the measure is red and this run cannot fix it", at: "2026-11-26", set_at: "2026-11-26T04:46:23Z", set_by: "agent" } },
	});
	mkdirSync(join(root, "openspec", "changes", "other-change"), { recursive: true });
	const w = tool(f, "openspec");
	// An agent's own rest, with no claim on his word in its reason, does not stop the machine from starting elsewhere.
	const mine = await w.execute("goal-3", { action: "goal", change: "other-change", state: "active", reason: "row 2.1 is the next thing this run can work", project: root });
	assert.ok(!/refused/.test(JSON.stringify(mine.details || {})), `a rest that names no claim on his word is not a wall: ${text(mine)}`);
	// And when he is the hand, the refusal is not in the way: his message may carry the work onto another change.
	const other = workProject("held-rest", {
		work: { goal: { state: "blocked", reason: "the archive is the reader's word", at: "2026-11-26", set_at: "2026-11-26T04:46:23Z", set_by: "agent" } },
	});
	mkdirSync(join(other, "openspec", "changes", "next-work"), { recursive: true });
	const his = await w.execute("goal-4", { action: "goal", change: "next-work", state: "active", reason: "the reader said to work the next change", whose: "the reader", project: other });
	assert.ok(!/refused/.test(JSON.stringify(his.details || {})), `his word is the hand that may move on: ${text(his)}`);
	rmSync(root, { recursive: true, force: true });
	rmSync(other, { recursive: true, force: true });
});
