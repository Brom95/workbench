// Row 2.2 of a-small-local-decision-model-stands-beside-the-tool-choice: the shape is decided in that change's
// design (decision 5: one general call carrying a state and the run's own questions; decision 4: the answer advises
// and never blocks), so the guard is written first and read failing before the tool exists.
//
// Run: bun test --timeout 30000 units/workbench/decision-tool.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { default as activate, makeDeps } from "./index.ts";

const HERE = dirname(new URL(import.meta.url).pathname);
const SOURCE_ROOT = join(HERE, "..", "..");
const DECISION_URL = "http://127.0.0.1:9933/v1/systemone";

function host(overrides) {
	const posts = [];
	const logs = [];
	const fake = (overrides && overrides.post) || (() => ({ payload: null, problem: "no fake answer was arranged for this call" }));
	const deps = makeDeps({
		cwd: () => SOURCE_ROOT,
		log: (line) => { logs.push(String(line)); },
		dataHome: () => mkdtempSync(join(tmpdir(), "workbench-decision-home-")),
		env: { WORKBENCH_DECISION_URL: DECISION_URL, WORKBENCH_DECISION_MODEL: "kev-4b" },
		decisionPost: async (url, body, timeoutMs) => {
			posts.push({ url: url, body: body, timeoutMs: timeoutMs });
			return fake(url, body);
		},
	});
	const registered = [];
	activate({ registerTool: (tool) => { registered.push(tool); }, on: () => undefined }, deps);
	const tool = (name) => {
		const found = registered.filter((item) => String(item.name) === name)[0];
		assert(found !== undefined, `the machine registered no ${name}: ${registered.map((item) => String(item.name)).join(", ")}`);
		return found;
	};
	return { deps, logs, posts, registered, tool };
}

// The answer as the harness sees it: a tool answer is a list of text blocks.
const bodyOf = (call) => {
	if (typeof call === "string") return call;
	const parts = (call && call.content) || [];
	return parts.map((part) => (part && part.text) || "").join(" ");
};

test("a run asks a decision question and is told the option, the probabilities and the model that answered", async () => {
	const h = host({ post: () => ({ payload: { answers: { fits: { choice: "read", probabilities: { read: 0.72, bash: 0.18, write: 0.1 }, confidence: 0.78 } } }, problem: "" }) });
	const answer = bodyOf(await h.tool("decision_ask").execute("d1", {
		state: { request: "read the checklist of the open change" },
		questions: { fits: { type: "choice", instructions: "Which tool answers this request?", criteria: { read: "reads a file", bash: "runs a shell command", write: "writes a file" } } },
	}));
	console.log(`decision answer: ${answer.slice(0, 300)}`);
	assert(answer.includes("read"), `the answer did not name the option the model chose: ${answer.slice(0, 300)}`);
	assert(answer.includes("0.72") && answer.includes("0.18"), `the answer hid the probabilities behind the choice: ${answer.slice(0, 300)}`);
	assert(answer.includes("confidence"), `the answer said nothing about how sure the model was: ${answer.slice(0, 300)}`);
	assert(answer.includes("kev-4b"), `the answer did not name the model that was asked: ${answer.slice(0, 300)}`);
	assert(h.posts.length === 1, `the call reached the endpoint ${h.posts.length} times, want one question set per call`);
	assert(h.posts[0].url === DECISION_URL, `the question went somewhere else: ${h.posts[0].url}`);
	assert(h.posts[0].body.state !== undefined && h.posts[0].body.questions.fits.criteria.read !== undefined, `the request sent to the model is not the shape its endpoint takes: ${JSON.stringify(h.posts[0].body).slice(0, 300)}`);
});

test("a decision question about yes or no is carried as the endpoint's own type and answered with a probability", async () => {
	const h = host({ post: () => ({ payload: { answers: { failure: { noul: 0.86 } } }, problem: "" }) });
	const answer = bodyOf(await h.tool("decision_ask").execute("d2", {
		state: { toolResult: "AssertionError: the guard failed" },
		questions: { failure: { type: "noul", instructions: "Is this a failure the run has to chase now?" } },
	}));
	assert(answer.includes("0.86"), `the yes-or-no answer came back without the probability behind it: ${answer.slice(0, 240)}`);
	assert(h.posts[0].body.questions.failure.type === "noul", `the call rewrote the question type the endpoint documents: ${JSON.stringify(h.posts[0].body)}`);
});

test("a decision service that is not standing is named as missing, and no answer is invented", async () => {
	const h = host({ post: () => ({ payload: null, problem: "connect ECONNREFUSED 127.0.0.1:9933" }) });
	const answer = bodyOf(await h.tool("decision_ask").execute("d3", {
		state: { request: "which tool fits" },
		questions: { fits: { type: "choice", instructions: "Which tool?", criteria: { read: null, bash: null } } },
	}));
	console.log(`missing service answer: ${answer.slice(0, 260)}`);
	assert(/not standing|not running|is not there/.test(answer), `the call pretended an answer instead of naming the missing service: ${answer.slice(0, 260)}`);
	assert(answer.includes("pibot-decision.service"), `the answer does not say what starts the service: ${answer.slice(0, 260)}`);
	assert(answer.includes("install-decision-service.sh"), `the answer does not name the installer that writes it: ${answer.slice(0, 260)}`);
	assert(!answer.includes("read (0."), `the answer invented a judgement: ${answer.slice(0, 260)}`);
});

test("a question whose type the decision endpoint does not take is refused, and nothing is asked", async () => {
	const h = host({ post: () => ({ payload: { answers: {} }, problem: "" }) });
	const answer = bodyOf(await h.tool("decision_ask").execute("d4", {
		state: "anything",
		questions: { q: { type: "bool", instructions: "Is this true?" } },
	}));
	assert(/choice/.test(answer) && /score/.test(answer) && /noul/.test(answer), `the refusal did not name the types the endpoint takes: ${answer.slice(0, 240)}`);
	assert(h.posts.length === 0, `a refused call still reached the model ${h.posts.length} times`);
});

test("no question at all is refused before anything is asked", async () => {
	const h = host({ post: () => ({ payload: { answers: {} }, problem: "" }) });
	const answer = bodyOf(await h.tool("decision_ask").execute("d5", { state: "anything", questions: {} }));
	assert(/no question/.test(answer), `an empty question set was answered instead of refused: ${answer.slice(0, 200)}`);
	assert(h.posts.length === 0, "an empty call reached the model");
});

test("the tool says where the service stands and that its judgement never blocks a call", () => {
	const h = host({ post: () => ({ payload: { answers: {} }, problem: "" }) });
	const found = h.tool("decision_ask");
	const guide = (found.promptGuidelines || []).join(" ");
	assert(guide.includes("never") || guide.includes("advis"), `the guidance does not say the judgement cannot block a call: ${guide.slice(0, 300)}`);
	assert(`${found.description} ${found.promptSnippet}`.includes("9933"), `the tool never says where the service stands: ${String(found.description).slice(0, 200)}`);
});
