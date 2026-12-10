// Row 1.2 of the-workbench-extension-installs-on-any-machine: the package has to say the extension may be
// published, and the license its shipped skills claim has to stand in the repository.
//
// Red first (2026-11-29, before the package changed): the check answered
//   AssertionError: the package declares itself private, so no publication can carry it: true
//   AssertionError: the repository holds no LICENSE file while the shipped skills state license: MIT
//
//   bun test units/workbench/publish-shape.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname);
const ROOT = join(HERE, "..", "..");

function packageJson() {
	return JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
}

// The licenses the shipped skills claim for themselves, read from their own frontmatter.
function declaredSkillLicenses() {
	const found = new Set();
	for (const entry of readdirSync(join(ROOT, "skills"))) {
		try {
			const text = readFileSync(join(ROOT, "skills", entry, "SKILL.md"), "utf8");
			const hit = text.match(/^license:\s*(\S+)/m);
			if (hit) found.add(hit[1]);
		} catch {
			continue;
		}
	}
	return [...found];
}

test("the package says the extension may be published, and names where it lives (1.2)", () => {
	const pkg = packageJson();
	assert(pkg.private === undefined || pkg.private === false, `the package declares itself private, so no publication can carry it: ${JSON.stringify(pkg.private)}`);
	assert(typeof pkg.license === "string" && pkg.license !== "", `the package names no license: ${JSON.stringify(pkg.license)}`);
	// The clone URL is the reader's to name: it is the GitHub repository his account holds, and this
	// run does not invent one. What the package owes on its own is that it may be published at all.
	// The npm name may carry a scope (@brom95/pi-workbench) since the bare name is taken on the registry;
	// what the package owes is a publishable name whose basename is pi-workbench.
	const nameBase = typeof pkg.name === "string" ? pkg.name.replace(/^@[^/]+\//, "") : "";
	assert(nameBase === "pi-workbench", `the package names no publishable name: ${JSON.stringify(pkg.name)}`);
	assert(typeof pkg.pi === "object" && pkg.pi !== null && Array.isArray(pkg.pi.extensions), `the package names no pi extension entry for a stranger to install: ${JSON.stringify(pkg.pi)}`);
});

test("the license the shipped skills claim stands in the repository (1.2)", () => {
	let license = "";
	try {
		license = readFileSync(join(ROOT, "LICENSE"), "utf8");
	} catch {
		assert.fail("the repository holds no LICENSE file while the shipped skills state license: MIT");
	}
	assert(/MIT/i.test(license), `the LICENSE file does not name the license the skills claim: ${license.slice(0, 120)}`);
	const claimed = declaredSkillLicenses();
	assert(claimed.length > 0, "no shipped skill declares a license, so the repository file claims one nobody asked for");
	for (const name of claimed) {
		assert(license.toUpperCase().includes(name.toUpperCase()), `a shipped skill claims ${name} while the repository LICENSE file says otherwise`);
	}
});
