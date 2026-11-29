// Row 1.1 of the-workbench-extension-installs-on-any-machine: a standing reading of a run's records has to
// find the agent home of the machine it runs on, not the one written into its source. The operator can name it
// (PI_AGENT_HOME); otherwise it is the agent home under the current user's home directory. Where that home
// holds no records the reading refuses and names the path it looked for, because an invented default answers a
// stranger's machine with someone else's runs.
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export function agentHome() {
	return process.env.PI_AGENT_HOME || join(process.env.HOME || homedir(), ".pi", "agent");
}

export function sessionsHome() {
	return join(agentHome(), "sessions");
}

export function requireSessionsHome() {
	const dir = sessionsHome();
	if (!existsSync(dir)) {
		throw new Error(`no session records: ${dir} does not exist. Set PI_AGENT_HOME to this machine's agent home.`);
	}
	let holds = false;
	try {
		holds = readdirSync(dir, { recursive: true, encoding: "utf8" }).some((entry) => String(entry).endsWith(".jsonl"));
	} catch {
		holds = false;
	}
	if (!holds) {
		throw new Error(`no session records: ${dir} holds no .jsonl file. Set PI_AGENT_HOME to this machine's agent home.`);
	}
	return dir;
}
