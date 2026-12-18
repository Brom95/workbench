// Row 1.2 of a-repl-door-the-codemode-block-names: the child's file mutations pass through the guarded write
// path - a mutation under a guarded root is decided by the parent's guard before it runs, a refusal leaves the
// file as it was, and the record names every guarded mutation the cell made.
//
// Gates:
//   bun test --timeout 30000 units/workbench/repl-guards.test.mjs   - the live reading
//   node --test units/workbench/repl-guards.test.mjs                - the live reading, always
//
// The live reading runs under both hosts: the node child's protocol rides the parent's IPC channel under bun
// and node alike - node-repl.ts sets node's "advanced" serialization only when the host is node.
//
// Red first: the runtime refused the guardedRoots and guard options, so the first cell wrote without any guard
// answering and the journal stayed empty.

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Each cell names its own import: the REPL keeps its context between cells, and a second `const fsp` is a
// redeclaration the REPL refuses.
function cellWrite(name, target, content) {
	return `const ${name} = await import("node:fs/promises"); await ${name}.writeFile(${JSON.stringify(target)}, ${JSON.stringify(content)}); console.log("written")`;
}

test("a mutation under a guarded root passes the guard, and a refusal leaves the file as it was", async () => {
	const { NodeReplRuntime } = await import("./repl/node-repl.ts");
	const root = mkdtempSync(join(tmpdir(), "repl-guards-root-"));
	const elsewhere = mkdtempSync(join(tmpdir(), "repl-guards-elsewhere-"));
	const journal = [];
	const runtime = new NodeReplRuntime({
		cwd: root,
		defaultTimeout: 60,
		guardedRoots: [root],
		guard: (request) => {
			journal.push(`${request.op} ${request.paths.join(",")}`);
			return request.paths.some((p) => p.includes("forbidden"))
				? { ok: false, reason: "the guard refuses paths named forbidden" }
				: { ok: true };
		},
	});
	try {
		// 1. A mutation under the guarded root passes the guard and lands on disk.
		const allowed = await runtime.execute(cellWrite("fspA", join(root, "ok.txt"), "hello"));
		assert.ok(!allowed.isError, `the guarded write errored: ${allowed.details.error ?? ""}`);
		assert.equal(readFileSync(join(root, "ok.txt"), "utf8"), "hello", "the guarded write did not land");
		assert.ok(journal.some((line) => line.includes("writeFile") && line.includes("ok.txt")), `the record does not name the guarded write: ${JSON.stringify(journal)}`);

		// 2. A refusal leaves the file byte-identical: it existed before the cell and stands untouched after.
		const forbiddenPath = join(root, "forbidden.txt");
		writeFileSync(forbiddenPath, "original");
		const refused = await runtime.execute(cellWrite("fspB", forbiddenPath, "overwritten"));
		assert.ok(refused.isError, "the refused write did not answer an error");
		assert.equal(readFileSync(forbiddenPath, "utf8"), "original", "the refused write changed the file");
		assert.ok(journal.some((line) => line.includes("forbidden.txt")), `the record does not name the refused write: ${JSON.stringify(journal)}`);

		// 3. A mutation outside every guarded root runs as upstream does: no guard answers, the write lands.
		const outsidePath = join(elsewhere, "free.txt");
		const free = await runtime.execute(cellWrite("fspC", outsidePath, "free"));
		assert.ok(!free.isError, `the unguarded write errored: ${free.details.error ?? ""}`);
		assert.equal(readFileSync(outsidePath, "utf8"), "free", "the unguarded write did not land");
		assert.ok(!journal.some((line) => line.includes("free.txt")), `the guard answered a mutation outside every guarded root: ${JSON.stringify(journal)}`);
	} finally {
		runtime.close();
		rmSync(root, { recursive: true, force: true });
		rmSync(elsewhere, { recursive: true, force: true });
	}
});
