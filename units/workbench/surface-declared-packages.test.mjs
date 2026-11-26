// Row 2.3 of each-extension-stands-in-its-own-repository: the installed-to-source map answers the declared
// package a unit stands in, not a bare copy line. The machine's packages are the harness's own declaration
// (settings.json), and a unit that lives inside a declared package is named through it - which is what a session
// elsewhere needs to carry: the package to update, not one copied file.
// Run: bun test units/workbench/surface-declared-packages.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { buildTools, makeDeps } from "./index.ts";

const UNIT_BYTES = "export default function register(pi) { pi.registerTool({ name: \"ask_user_question\", description: \"x\", parameters: {}, execute: async () => ({ content: [{ type: \"text\", text: \"ok\" }] }) }); }\n";
const SKILL_BYTES = "---\nname: ask-the-master\ndescription: Ask the reader through the bridge dialog.\n---\nbody\n";

function sha(text) {
	return createHash("sha256").update(text).digest("hex");
}

// A scratch machine: an agent directory holding the installed package, a checkout holding its sources, and the
// installer's record between them. The harness's declaration is a settings.json of the same scratch agent
// directory, so nothing here reads this machine.
function machine() {
	const agent = mkdtempSync(join(tmpdir(), "surface-agent-"));
	const checkout = mkdtempSync(join(tmpdir(), "surface-checkout-"));
	const pkg = join(agent, "packages", "bridge-package");
	mkdirSync(join(pkg, "units", "pibot-integration"), { recursive: true });
	mkdirSync(join(pkg, "skills", "ask-the-master"), { recursive: true });
	mkdirSync(join(checkout, "tools", "agent-extensions", "skills", "ask-the-master"), { recursive: true });
	writeFileSync(join(pkg, "units", "pibot-integration", "index.ts"), UNIT_BYTES);
	writeFileSync(join(pkg, "skills", "ask-the-master", "SKILL.md"), SKILL_BYTES);
	writeFileSync(join(checkout, "tools", "agent-extensions", "pibot-integration.ts"), UNIT_BYTES);
	writeFileSync(join(checkout, "tools", "agent-extensions", "skills", "ask-the-master", "SKILL.md"), SKILL_BYTES);
	const extRecord = join(pkg, ".installed-record");
	writeFileSync(extRecord, [
		join(pkg, "units", "pibot-integration", "index.ts") + "\t" + sha(UNIT_BYTES) + "\t" + join(checkout, "tools", "agent-extensions", "pibot-integration.ts"),
		join(pkg, "package.json") + "\t" + sha("{}\n") + "\t" + join(checkout, "tools", "agent-extensions", "install.sh") + "\tgenerated",
	].join("\n") + "\n");
	mkdirSync(join(agent, "skills"), { recursive: true }); // the record sits beside the loose copies the retired installer wrote
	const skillRecord = join(agent, "skills", ".pibot-skills-installed");
	writeFileSync(skillRecord, join(pkg, "skills", "ask-the-master", "SKILL.md") + "\t" + sha(SKILL_BYTES) + "\t" + join(checkout, "tools", "agent-extensions", "skills", "ask-the-master", "SKILL.md") + "\n");
	const settings = join(agent, "settings.json");
	writeFileSync(settings, JSON.stringify({ packages: ["npm:pi-lens", "packages/bridge-package", "../../../../media/x/pi-workbench"] }, null, 2));
	return { agent, checkout, pkg, extRecord, skillRecord, settings };
}

async function ask(deps, params) {
	const doors = buildTools(makeDeps(deps));
	const door = doors.find((t) => t.name === "agent_surface");
	assert.ok(door, "the map door is registered");
	const res = await door.execute("m1", params || {});
	return res.content.map((c) => c.text).join("");
}

test("the map names the declared package a unit stands in, beside the record line (2.3)", async () => {
	const m = machine();
	const body = await ask({
		surfaceRecords: () => [
			{ surface: "extension files", path: m.extRecord },
			{ surface: "skills", path: m.skillRecord },
		],
		readPackageDeclarations: () => ({ source: m.settings, entries: ["npm:pi-lens", "packages/bridge-package", "../../../../media/x/pi-workbench"], problem: null }),
	});

	assert.match(body, /declared package packages\/bridge-package/, "the unit is answered as a file of a declared package, not as a copy: " + body.slice(0, 900));
	assert.match(body, /pibot-integration/, "and the unit inside that package is named: " + body.slice(0, 900));
	assert.match(body, /ask-the-master/, "the declared skill is named through the same package: " + body.slice(0, 900));
	assert.match(body, /packages\/bridge-package \(.*packages\/bridge-package\)/, "the package line names the directory the declaration resolves to: " + body.slice(0, 900));
});

test("the map door no longer claims a skills installer this repository does not have (2.3)", async () => {
	const doors = buildTools(makeDeps({}));
	const door = doors.find((t) => t.name === "agent_surface");
	assert.ok(door, "the map door is registered");
	const described = String(door.description) + String((door.parameters || {}).properties ? JSON.stringify(door.parameters) : "");
	assert.ok(described.indexOf("tools/agent-skills/install.sh") < 0, "the description still names the retired skills installer: " + described.slice(0, 400));
});
