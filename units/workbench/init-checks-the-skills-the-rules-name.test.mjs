// The stand-up check reads the skills the machine rules text itself names, not a list kept beside them.
//
// The drift this guards: /workbench_init carried a hard-coded list of entry skills that named openspec-entry - a
// skill no machine rule routes to, reached through working-with-code instead - and left out research-and-analysis,
// a skill the machine rules do route to. A check beside the rules drifts from them; a check that reads the rules
// cannot. The reader's word of 2026-12-12 named the structure: the rules stand as a catalogue of situations routing
// to the entry skill, and the stand-up answers against that catalogue.
//
// Red first: against the extension as it stood, the command named openspec-entry and named no research-and-analysis.
//
//   bun test --timeout 30000 units/workbench/init-checks-the-skills-the-rules-name.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeDeps, default as activate } from "./index.ts";

const LIST = join(import.meta.dirname, "..", "..", "rules", "skill-and-tool-rules.md");

function standUpHome(mode = "only") {
	const home = mkdtempSync(join(tmpdir(), "workbench-init-"));
	writeFileSync(
		join(home, "settings.json"),
		JSON.stringify({ defaultTools: ["+codemode", "+grep", "+find", "+ls"], codemode: { mode, inlineBudget: 0 } }, null, 2)
	);
	// The machine rules text carries the catalogue's route lines, the bytes the installer writes into it.
	const routes = readFileSync(LIST, "utf8").split("\n").filter((line) => /^- /.test(line));
	assert(routes.length >= 5, `the catalogue carries ${routes.length} route lines where five are expected`);
	writeFileSync(join(home, "MACHINE_RULES.md"), `${routes.join("\n")}\n`);
	// The skills the installer ships under the package, one per route line the catalogue carries.
	const skillsDir = join(home, "packages", "pi-workbench", "skills");
	for (const name of ["working-with-code", "long-steps-go-to-the-background", "review-agent-tools", "place-the-instruction", "research-and-analysis"]) {
		mkdirSync(join(skillsDir, name), { recursive: true });
		writeFileSync(join(skillsDir, name, "SKILL.md"), `---\nname: ${name}\ndescription: a skill the stand-up reads.\n---\nbody\n`);
	}
	return home;
}

test("the stand-up check reads the skills the machine rules name, not a list kept beside them", async () => {
	const home = standUpHome();
	const data = mkdtempSync(join(tmpdir(), "workbench-init-data-"));
	const commands = {};
	const pi = {
		registerTool: () => undefined,
		on: () => undefined,
		registerCommand: (name, def) => { commands[name] = def; },
	};
	const deps = makeDeps({
		agentHome: () => home,
		sourceRoot: () => home,
		dataHome: () => data,
		stateFile: join(data, "state.json"),
		log: () => {},
	});
	activate(pi, deps);
	assert(commands["workbench_init"], "the extension registers no workbench_init command for the reader to run");
	const res = await commands["workbench_init"].handler({}, {});
	const text = String(res.text);
	assert(text.includes("research-and-analysis"), `the stand-up check names no research-and-analysis, a skill the machine rules route to: ${text}`);
	assert(!text.includes("openspec-entry"), `the stand-up check names openspec-entry, a skill no machine rule routes to: ${text}`);
	assert(text.includes("all checks pass"), `the stand-up check reports the five skills the rules name as not standing: ${text}`);
	rmSync(home, { recursive: true, force: true });
	rmSync(data, { recursive: true, force: true });
});

// Row 2.2 of a-repl-door-the-codemode-block-names: the stand-up check reads the value repl and reports no MISSING
// in the codemode block - the session runs under a mode the machine stands.
test("the stand-up check reports a repl session without MISSING in the codemode block (2.2)", async () => {
	const home = standUpHome("repl");
	const data = mkdtempSync(join(tmpdir(), "workbench-init-data-"));
	const commands = {};
	const pi = {
		registerTool: () => undefined,
		on: () => undefined,
		registerCommand: (name, def) => { commands[name] = def; },
	};
	const deps = makeDeps({
		agentHome: () => home,
		sourceRoot: () => home,
		dataHome: () => data,
		stateFile: join(data, "state.json"),
		log: () => {},
	});
	activate(pi, deps);
	assert(commands["workbench_init"], "the extension registers no workbench_init command for the reader to run");
	const res = await commands["workbench_init"].handler({}, {});
	const text = String(res.text);
	assert(text.includes("codemode.mode: ok"), `the stand-up check names a MISSING where the mode stands repl: ${text}`);
	assert(!/MISSING/.test(text), `the stand-up check carries a MISSING under a repl stand-up: ${text}`);
	assert(text.includes("all checks pass"), `the repl stand-up reports a check it does not pass: ${text}`);
	rmSync(home, { recursive: true, force: true });
	rmSync(data, { recursive: true, force: true });
});
