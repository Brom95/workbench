import { appendFileSync } from "node:fs";

const rules = String(process.env.PROBE_RULES_FILE || "");
const marker = String(process.env.PROBE_MARKER || "DELTA");
let wrote = false;

// The two places a moved rule could appear in a request: the text sent as instructions, which is the
// system part (payload.system, or a message whose role is system), and the conversation body. Only the first
// one is a rule the model is told to follow, so the reading separates them instead of searching the whole payload.
function instructionText(payload) {
  if (typeof payload.system === "string") return payload.system;
  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  return messages.filter((message) => message && message.role === "system")
    .map((message) => (typeof message.content === "string" ? message.content : JSON.stringify(message.content || "")))
    .join("\n");
}

function bodyText(payload) {
  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  return messages.filter((message) => message && message.role !== "system")
    .map((message) => JSON.stringify(message.content || "")).join("\n");
}

// The marker is written at the first tool result, so the request that follows has room to carry it, and the turn
// boundary is kept as a backstop for a session whose harness reports no tool result.
function writeMarker(where) {
  if (wrote) return undefined;
  wrote = true;
  appendFileSync(rules, "\n3. **The mid-run marker rule.** It says " + marker + "-VALUE.\n");
  console.error("probe: wrote the marker rule at the " + where);
  return undefined;
}

export default function (pi) {
  pi.on("tool_result", async () => writeMarker("first tool result"));
  pi.on("turn_end", async () => writeMarker("turn boundary"));
  pi.on("before_provider_request", async (event) => {
    const payload = (event && event.payload) || {};
    const instructions = instructionText(payload);
    const body = bodyText(payload);
    console.error("probe: request instructions carry marker=" + (instructions.includes(marker + "-VALUE") ? "yes" : "no") + " conversation=" + (body.includes(marker + "-VALUE") ? "yes" : "no") + " instructionsBytes=" + instructions.length + " systemMessages=" + (Array.isArray(payload.messages) ? payload.messages.filter((m) => m && m.role === "system").length : 0) + " topSystemField=" + (typeof payload.system === "string"));
    return undefined;
  });
}
