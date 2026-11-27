// Rows 1.1 and 1.2 of the-workbench-kernel-stands-apart-from-what-it-produced: the boundary between the part of the
// workbench that watches this machine's runs and the tools that part produced. A reader deciding where a change lands
// should not have to know which of two halves a 4500-line file holds.
// Run: bun test units/workbench/kernel-boundary.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const KERNEL = join(HERE, "kernel.js");
const INDEX = join(HERE, "index.ts");
const CORE = join(HERE, "openspec-core.js");
const VERBS = ["openspec_read", "openspec_write", "openspec_work", "openspec_close", "openspec_change", "openspec_project", "openspec_installed", "openspec_update"];
const KERNEL_HELD = ["shippedRulesPathOf", "liveRulesPathOf", "rulesReading", "standingMachineRules", "machineRulesSection"];

test("the rules kernel stands in a module of its own and the extension reads it from there (1.1)", () => {
	assert(existsSync(KERNEL), "there is no units/workbench/kernel.js: the kernel has no module of its own");
	const kernel = readFileSync(KERNEL, "utf8");
	for (const name of KERNEL_HELD) {
		assert(kernel.includes("function " + name) || kernel.includes("const " + name), "the kernel module does not hold " + name);
	}
	const index = readFileSync(INDEX, "utf8");
	assert(index.includes("from \"./kernel.js\""), "index.ts does not import the kernel module: " + (index.match(/from "\.\/[a-z-]+\.js"/g) || []).join(", "));
	assert(!index.includes("export function machineRulesSection"), "the composition is still defined in the extension file: index.ts holds machineRulesSection itself");
	for (const name of ["rulesReading", "standingMachineRules", "machineRulesSection"]) {
		assert(!new RegExp("export function " + name + "\\b").test(index), "the reading is held twice - " + name + " is defined in index.ts as well as in the kernel");
	}
});

test("the kernel names no OpenSpec verb, and no verb code reaches back into it (1.2)", () => {
	assert(existsSync(KERNEL), "there is no units/workbench/kernel.ts to guard");
	const kernel = readFileSync(KERNEL, "utf8");
	for (const verb of VERBS) {
		assert(!kernel.includes(verb), "the kernel module names the verb " + verb + ", which is a by-product it is meant to leave alone");
	}
	assert(!kernel.includes("openspec-core"), "the kernel imports the verb code it stands apart from");
	const core = readFileSync(CORE, "utf8");
	assert(!core.includes("kernel"), "openspec-core.js reaches back into the kernel module");
});
