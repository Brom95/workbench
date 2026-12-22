import test from "node:test";
import assert from "node:assert/strict";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTools, makeDeps, makeWorkState } from "./index.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

function textOf(result) {
	return (result.content || []).map((block) => String(block.text || "")).join("\n");
}

test("the finding answer carries a foreign tool's parameter schema, not just its name", async () => {
	const deps = makeDeps({ log: () => {}, sourceRoot: () => HERE });
	deps.sessionToolInventory = () => ({
		registered: [{
			name: "web_search",
			exposure: "direct",
			source: "/foreign/web.js",
			description: "Search the web for a fact.",
			parameters: {
				type: "object",
				properties: { query: { type: "string" }, maxResults: { type: "number" } },
				required: ["query"],
			},
		}],
		declared: [],
	});
	const find = buildTools(deps, makeWorkState()).find((tool) => tool.name === "find_tool");
	const answer = textOf(await find.execute("parameters-1", { action: "find", query: "web_search" }));
	assert.match(answer, /web_search\(args:/, answer);
	assert.match(answer, /query: string/, answer);
	assert.match(answer, /maxResults\?: number/, answer);
	assert.match(answer, /Search the web for a fact/, answer);
});

test("a parameters object is enough when the inventory has no separate args array", async () => {
	const deps = makeDeps({ log: () => {}, sourceRoot: () => HERE });
	deps.sessionToolInventory = () => ({
		registered: [{
			name: "web_fetch",
			exposure: "direct",
			source: "/foreign/web.js",
			description: "Fetch one web address.",
			parameters: { type: "object", properties: { url: { type: "string" } }, required: ["url"] },
		}],
		declared: [],
	});
	const find = buildTools(deps, makeWorkState()).find((tool) => tool.name === "find_tool");
	const answer = textOf(await find.execute("parameters-2", { action: "find", query: "web_fetch" }));
	assert.match(answer, /web_fetch\(args:/, answer);
	assert.match(answer, /url: string/, answer);
});
