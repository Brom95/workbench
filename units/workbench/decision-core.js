// decision-core.js - the reading half of the local decision model: what a question set has to look like before
// the endpoint is asked anything, the body the decision endpoint takes, and the text a run is given back. The
// endpoint is llama.cpp's own (tools/server/README.md, POST /v1/systemone): a state, a map of questions typed
// choice / score / noul, and answers carrying the chosen option, the probabilities and the confidence.
//
// Rows 2.1-2.2 of a-small-local-decision-model-stands-beside-the-tool-choice. Design decision 4: the answer is
// carried to the run with its probabilities and never blocks a tool call.

export const DECISION_TYPES = ["choice", "score", "noul"];
export const DECISION_UNIT = "pibot-decision.service";
export const DECISION_INSTALLER = "install-decision-service.sh";
export const DEFAULT_DECISION_PORT = 9933;
export const DEFAULT_DECISION_MODEL = "Kev-4B-Q4_K_M";

/** Where the decision service answers. WORKBENCH_DECISION_URL names the whole address, otherwise the port. */
export function decisionEndpointOf(deps) {
	const env = (deps && deps.env) || {};
	const named = String(env.WORKBENCH_DECISION_URL || "").trim();
	if (named !== "") return named;
	const port = Number(env.WORKBENCH_DECISION_PORT) || DEFAULT_DECISION_PORT;
	return `http://127.0.0.1:${port}/v1/systemone`;
}

/** Which model a call asks when the call names none. */
export function decisionModelOf(deps, params) {
	const named = String((params && params.model) || "").trim();
	if (named !== "") return named;
	const env = (deps && deps.env) || {};
	return String(env.WORKBENCH_DECISION_MODEL || DEFAULT_DECISION_MODEL).trim() || DEFAULT_DECISION_MODEL;
}

// What each question type needs beside its instructions, read from the endpoint's own contract: choice names
// its options, score names 2 to 10 level descriptions lowest first, noul takes an optional true/false pair.
function criteriaProblem(id, type, question) {
	const criteria = question.criteria;
	if (type === "choice") {
		if (criteria && typeof criteria === "object" && !Array.isArray(criteria) && Object.keys(criteria).length > 0) return "";
		return `the choice question "${id}" names no options: criteria maps each option to its description or null`;
	}
	if (type === "score") {
		if (Array.isArray(criteria) && criteria.length >= 2 && criteria.length <= 10) return "";
		return `the score question "${id}" needs criteria: 2 to 10 level descriptions, lowest level first`;
	}
	if (criteria === undefined || criteria === null || (typeof criteria === "object" && !Array.isArray(criteria))) return "";
	return `the noul question "${id}" takes no criteria or an object naming the description of true and of false`;
}

/**
* Is the question set one the decision endpoint can answer? Refused here rather than at the model: a call that
* reaches the endpoint with a type it does not take comes back as an HTTP error the run cannot read as its own
* mistake.
*/
export function validateDecisionQuestions(questions) {
	if (!questions || typeof questions !== "object" || Array.isArray(questions)) {
		return { ok: false, problem: "questions must be an object mapping each question id to its question" };
	}
	const ids = Object.keys(questions);
	if (ids.length === 0) return { ok: false, problem: `no question was given: ask at least one question of type ${DECISION_TYPES.join(", ")}` };
	for (const id of ids) {
		const question = questions[id] || {};
		const type = String(question.type || "");
		if (!DECISION_TYPES.includes(type)) {
			return { ok: false, problem: `question "${id}" names type "${type}"; the decision endpoint takes ${DECISION_TYPES.join(", ")}` };
		}
		const problem = criteriaProblem(id, type, question);
		if (problem !== "") return { ok: false, problem: problem };
	}
	return { ok: true, problem: "" };
}

/** The body the endpoint takes: the state, the questions, and the model the router is asked to answer with. */
export function decisionRequestBody(deps, params) {
	return {
		model: decisionModelOf(deps, params),
		state: params && params.state !== undefined ? params.state : "",
		questions: params && params.questions,
	};
}

const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value.toFixed(2) : String(value));

const probabilityParts = (probabilities) => Object.keys(probabilities || {}).map((key) => `${key} ${num(probabilities[key])}`).join(", ");

function choiceLines(id, answer) {
	return [
		`  ${id}: chose ${String(answer.choice)} (confidence ${num(answer.confidence)})`,
		`    probabilities: ${probabilityParts(answer.probabilities) || "none reported"}`,
	];
}

function scoreLines(id, answer) {
	const lines = [
		`  ${id}: score ${num(answer.score)} (confidence ${num(answer.confidence)})`,
		`    probabilities: ${probabilityParts(answer.probabilities) || "none reported"}`,
	];
	if (answer.legend) lines.push(`    levels: ${JSON.stringify(answer.legend)}`);
	return lines;
}

/**
* The text a run is handed. The model that answered and the address it answered from are named in every answer,
* because a judgement read without knowing which model spoke is the one a later run mistakes for its own.
*/
export function decisionAnswerText(endpoint, model, questions, answers) {
	const ids = Object.keys(answers || {});
	const lines = [`decision asked of ${model} at ${endpoint}:`];
	if (ids.length === 0) {
		lines.push("  the endpoint answered no question - it took the request and returned nothing");
		return lines.join("\n");
	}
	for (const id of ids) {
		const answer = answers[id];
		const type = String(((questions && questions[id] && questions[id].type) || "").trim());
		if (!answer || typeof answer !== "object") {
			lines.push(`  ${id}: the endpoint returned nothing for this question`);
			continue;
		}
		if (type === "choice") lines.push(...choiceLines(id, answer));
		else if (type === "score") lines.push(...scoreLines(id, answer));
		else lines.push(`  ${id}: probability of yes ${num(answer.noul)}`);
	}
	lines.push("this is a judgement about your state, not a decision about your next call: it blocks nothing.");
	return lines.join("\n");
}

/** The answer a run gets when the service is not there. Nothing was asked, and nothing is invented. */
export function decisionMissingText(endpoint, problem) {
	return [
		`decision service is not standing at ${endpoint}: ${problem || "no answer came"}`,
		`  the service is ${DECISION_UNIT} (systemd --user), written by ./${DECISION_INSTALLER} of the workbench repository`,
		"  nothing was asked of a model that is not there, so no judgement is offered here",
	].join("\n");
}

/** Ask the service. The answer text is the same shape whether the call came back or did not. */
export async function askDecision(deps, params) {
	const endpoint = decisionEndpointOf(deps);
	const model = decisionModelOf(deps, params);
	const body = decisionRequestBody(deps, params);
	const timeoutMs = Number((deps.env && deps.env.WORKBENCH_DECISION_TIMEOUT_MS) || 20000);
	const out = await deps.decisionPost(endpoint, body, timeoutMs);
	const payload = out && out.payload;
	if (!payload || !payload.answers) {
		return { ok: false, text: decisionMissingText(endpoint, (out && out.problem) || "the endpoint answered without answers") };
	}
	return { ok: true, text: decisionAnswerText(endpoint, model, params.questions, payload.answers) };
}