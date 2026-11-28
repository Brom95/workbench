// Row 3.1 of the-standing-rules-come-from-a-file-the-extension-re-reads, and the reader's architecture word of
// 2026-11-27: the extensions this machine runs are installed packages the harness declares, not checkouts it
// loads in place, so the running copy is material the extension can work on and the checkout stays source.
// The order the reader named: the translator first, then the workbench. Measured before this row:
// settings.json declared one installed package (the bridge's) together with the checkout paths of pi-workbench
// and pi-translator, and the agent home's package directory held only that one installed package.
// Run: bun test units/workbench/installed-package.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const AGENT_DIR = (() => {
	const fromEnv = process.env.PI_CONFIG_DIR;
	if (fromEnv && fromEnv.trim() !== "") return fromEnv;
	return join(process.env.HOME || "~", ".pi", "agent");
})();
const SETTINGS = join(AGENT_DIR, "settings.json");

function declaredPackages() {
	return JSON.parse(readFileSync(SETTINGS, "utf8")).packages.map((p) => String(p));
}

test("the harness declares each extension of this machine as an installed package (3.1)", () => {
	const declared = declaredPackages();
	// The workbench's own package. The translator's declaration is the translator repository's business, and on
	// 2026-11-28 the reader switched that service and its package off on this machine - a machine state a guard in
	// another repository has no standing to insist on.
	for (const name of ["pi-workbench"]) {
		assert(declared.includes("packages/" + name), "the harness declares no installed package for " + name + "; it declares: " + declared.join(", "));
		const at = join(AGENT_DIR, "packages", name, "package.json");
		assert(existsSync(at), "the declared package is not installed at " + at);
	}
});

test("no extension of this machine is declared as a checkout path (3.1)", () => {
	const fromCheckout = declaredPackages().filter((p) => p.includes("pibot_project") || p.startsWith("./") || p.startsWith("../"));
	assert.deepEqual(fromCheckout, [], "the harness still loads an extension straight from a checkout: " + fromCheckout.join(", "));
});

test("the installed workbench package carries the unit that reads the machine's one rules file, and no rules text (3.1)", () => {
	const pkg = join(AGENT_DIR, "packages", "pi-workbench");
	const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
	const extensions = (manifest.pi && manifest.pi.extensions) || [];
	assert(extensions.some((p) => String(p).includes("units/workbench/index.ts")), "the installed manifest names no workbench entry point: " + JSON.stringify(extensions));
	assert(existsSync(join(pkg, "units", "workbench", "index.ts")), "the installed package holds no unit to load");
	const shippedRules = existsSync(join(pkg, "rules")) ? readdirSync(join(pkg, "rules")) : [];
	assert(shippedRules.length === 0, "the installed package still ships a rules text: " + shippedRules.map((name) => join(pkg, "rules", name)).join(", ") + " - the machine's rules live in RULES.md at the agent home");
	const kernel = readFileSync(join(pkg, "units", "workbench", "kernel.js"), "utf8");
	assert(kernel.includes("RULES.md"), "the installed kernel names no RULES.md, so a refreshed machine would read rules from somewhere else");
});
