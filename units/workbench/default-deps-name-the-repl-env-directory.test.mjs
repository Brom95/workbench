// Row 1.1 of the-repl-door-carries-a-persistent-env-directory. The runtime carries the persistent env directory
// ($REPL_ENV) but production named none: deps.replEnvDir stood in the Deps interface with no provider in
// defaultDeps, and the live door ran with the mechanism disabled. This test holds the provider's reading: one
// directory under the agent home, following PI_CODING_AGENT_DIR when the environment names it.
//
//   bun test --timeout 30000 units/workbench/default-deps-name-the-repl-env-directory.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";

import { makeDeps } from "./index.ts";

test("the default deps answer one env directory under the agent home", () => {
	const home = mkdtempSync(join(tmpdir(), "repl-env-home-"));
	const saved = process.env.PI_CODING_AGENT_DIR;
	try {
		process.env.PI_CODING_AGENT_DIR = home;
		const deps = makeDeps();
		assert.equal(deps.replEnvDir(), join(home, "repl-env"), "the provider follows the named agent home");
		assert.equal(deps.agentHome(), home, "the env directory stands under the same agent home the deps carry");
		delete process.env.PI_CODING_AGENT_DIR;
		assert.equal(
			makeDeps().replEnvDir(),
			join(join(homedir(), ".pi", "agent"), "repl-env"),
			"the provider falls back to the default agent home",
		);
	} finally {
		if (saved === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = saved;
		rmSync(home, { recursive: true, force: true });
	}
});
