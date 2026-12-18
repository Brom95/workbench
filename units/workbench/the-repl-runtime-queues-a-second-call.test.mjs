// Rows 1.1 and 1.2 of the-repl-door-queues-a-second-call. The runtime answered a call that arrived while another
// cell ran with the refusal "Another Node REPL cell is already executing..." - the model that sent two codemode
// calls in one message lost the second to it (measured 2026-12-18 in the reader's live session). The queue chains
// the session's cells: the second call waits and runs in the same REPL, seeing the state the first left.
//
// Red first is the refusal itself: against the runtime as it stood, the second of two parallel calls came back
// with isError and the busy text while the first ran.
//
//   bun test --timeout 60000 units/workbench/the-repl-runtime-queues-a-second-call.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeReplRuntime } from "./repl/node-repl.ts";

function textOf(result) {
	return ((result && result.content) || []).filter((b) => b && b.type === "text").map((b) => b.text).join("\n");
}

test("a second call waits for the first and runs in the same REPL, seeing the state the first left", async () => {
	const dir = mkdtempSync(join(tmpdir(), "repl-queue-"));
	const runtime = new NodeReplRuntime({ cwd: dir, defaultTimeout: 60 });
	try {
		// Two calls without awaiting between them - the shape the model reaches for in one turn.
		const firstP = runtime.execute('globalThis.marker = "from-the-first"; console.log("first done");');
		const secondP = runtime.execute('console.log("second sees:", globalThis.marker);');
		const [first, second] = await Promise.all([firstP, secondP]);

		for (const [name, r] of [["first", first], ["second", second]]) {
			assert.ok(!r.isError, name + " call came back as an error: " + JSON.stringify(r.details ?? {}).slice(0, 300));
			assert.ok(!r.details?.busy, name + " call carries the busy shape the queue replaced: " + JSON.stringify(r.details ?? {}));
			assert.ok(!/already executing/.test(textOf(r)), name + " call carries the refusal text: " + textOf(r).slice(0, 200));
		}
		assert.ok(textOf(first).includes("first done"), "the first call did not answer its own output: " + textOf(first));
		assert.ok(
			textOf(second).includes("second sees: from-the-first"),
			"the second call did not see the state the first left: " + textOf(second),
		);
	} finally {
		await runtime.close();
		rmSync(dir, { recursive: true, force: true });
	}
});

test("a call queued when the runtime closes answers the closed-runtime error", async () => {
	const dir = mkdtempSync(join(tmpdir(), "repl-queue-close-"));
	const runtime = new NodeReplRuntime({ cwd: dir, defaultTimeout: 60 });
	try {
		const firstP = runtime.execute('console.log("first done");');
		const secondP = runtime.execute('console.log("second never expected");');
		await firstP;
		runtime.close(); // the runtime closes while the second call stands queued.
		const second = await secondP;
		assert.ok(second.isError, "the queued call did not answer as an error after the close: " + JSON.stringify(second.details ?? {}));
		assert.ok(
			/closed/.test(String(second.details?.error ?? "")) || /closed/.test(textOf(second)),
			"the queued call's answer does not name the closed runtime: " + JSON.stringify(second.details ?? {}) + " | " + textOf(second),
		);
	} finally {
		if (!runtime.closed) await runtime.close();
		rmSync(dir, { recursive: true, force: true });
	}
});
