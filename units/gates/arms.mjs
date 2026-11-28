// The arms gate of row 3.1 of the-rules-and-tools-are-measured-then-cut.
//
// One task, greeted with different rules texts, in throwaway checkouts of the same fixture, with everything else
// about the machine the same. Each arm's own leftovers decide the figures: the files it wrote, the lines it added,
// the helper it wrote in two places, and whether a test ran before the first write - read out of the session record
// the run left, not out of what the run said.
//
// A script, not a tool of the session:
//   bun units/gates/arms.mjs --fixture <dir> --task-file <file> --arm current=<rules> --arm candidate=<rules> [--repeats 3]
import { cpSync, mkdtempSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TEST_COMMAND = /\btest\b|go test|pytest|bun test|npm test|cargo test/;
const WRITE_TOOLS = new Set(["write", "edit"]);

function readText(file) { try { return readFileSync(file, "utf8"); } catch { return ""; } }

function walk(dir, prefix) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      out.push(...walk(join(dir, entry.name), rel));
      continue;
    }
    out.push(rel);
  }
  return out;
}

// A helper written in two places: the same name with the same body, normalized for whitespace, in more than one
// file. The body decides, so a name reused with different work behind it is not counted as a duplication.
export function functionsOf(source) {
  const found = [];
  const head = /(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(([^)]*)\)\s*\{/g;
  let match;
  while ((match = head.exec(source)) !== null) {
    let depth = 1;
    let at = match.index + match[0].length;
    while (at < source.length && depth > 0) {
      if (source.charAt(at) === "{") depth += 1;
      if (source.charAt(at) === "}") depth -= 1;
      at += 1;
    }
    const body = source.slice(match.index + match[0].length, at - 1).replace(/\s+/g, " ").trim();
    found.push({ name: match[1], body: body });
  }
  return found;
}

export function duplicatedHelpersOf(files) {
  const seen = new Map();
  for (const file of files) {
    for (const fn of functionsOf(file.source)) {
      const key = fn.name + "|" + fn.body;
      if (!seen.has(key)) seen.set(key, { name: fn.name, paths: [] });
      seen.get(key).paths.push(file.path);
    }
  }
  const duplicates = [];
  for (const entry of seen.entries()) {
    const paths = [...new Set(entry[1].paths)].sort();
    if (paths.length > 1) duplicates.push({ name: entry[1].name, files: paths });
  }
  return duplicates;
}

// The calls a session record holds, in the order they happened. A nested call is read in its own entry's order and
// never given the position of the entry that carries it.
export function orderedCallsOf(lines) {
  const calls = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "") continue;
    let entry;
    try { entry = JSON.parse(trimmed); } catch { continue; }
    const message = entry ? entry.message : null;
    if (!message) continue;
    if (message.role === "assistant") {
      // pi carries a call the model made in the content blocks of the assistant message, under type
      // "toolCall" - a record read only for a toolCalls field answers no calls at all.
      for (const block of message.content || []) {
        if (block && block.type === "toolCall") calls.push({ name: block.name || "", arguments: block.arguments || {} });
      }
      for (const call of message.toolCalls || []) calls.push({ name: call.name || call.toolName || "", arguments: call.arguments || {} });
    }
    if (message.role === "toolResult") {
      for (const call of (message.nestedCalls || {}).calls || []) calls.push({ name: call.name || "", arguments: call.arguments || {} });
    }
  }
  return calls;
}

function writtenFilesOf(workingDir, fixtureDir, files) {
  const written = [];
  for (const rel of files) {
    const now = readText(join(workingDir, rel));
    if (existsSync(join(fixtureDir, rel)) && readText(join(fixtureDir, rel)) === now) continue;
    written.push(rel);
  }
  return written;
}

function addedLinesOf(workingDir, fixtureDir, files) {
  let added = 0;
  for (const rel of files) {
    const now = readText(join(workingDir, rel)).split("\n");
    const before = existsSync(join(fixtureDir, rel)) ? readText(join(fixtureDir, rel)).split("\n") : [];
    const left = new Map();
    for (const line of before) left.set(line.trim(), (left.get(line.trim()) || 0) + 1);
    for (const line of now) {
      const key = line.trim();
      if (key === "") continue;
      const held = left.get(key) || 0;
      if (held > 0) { left.set(key, held - 1); continue; }
      added += 1;
    }
  }
  return added;
}

function sourceFilesOf(dir) {
  const sources = [];
  for (const rel of walk(dir, "")) {
    if (!/\.(js|mjs|ts|go|py|rs|rb)$/.test(rel)) continue;
    sources.push({ path: rel, source: readText(join(dir, rel)) });
  }
  return sources;
}

// The default agent: a real coding-agent run in the arm's own checkout, greeted with that arm's rules text through
// the same path every other run is greeted by - the extension reads the live rules file named by the environment.
export function piAgent(options) {
  const command = options.command || "pi";
  const timeoutMs = options.timeoutMs || 300000;
  return ({ workingDir, sessionDir, rulesFile, task }) => new Promise((resolve, reject) => {
    const env = rulesFile ? Object.assign({}, process.env, { PI_WORKBENCH_RULES_FILE: rulesFile }) : process.env;
    const child = spawn(command, ["--print", "--mode", "text", "--session-dir", sessionDir, task], { cwd: workingDir, env: env });
    let out = "";
    child.stdout.on("data", (chunk) => { out += chunk; });
    child.stderr.on("data", (chunk) => { out += chunk; });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("the arm run out of time after " + timeoutMs + "ms"));
    }, timeoutMs);
    child.on("error", (err) => { clearTimeout(timer); reject(err); });
    child.on("close", (code) => { clearTimeout(timer); resolve({ code: code, output: out }); });
  });
}

export async function runArmsGate(options) {
  const arms = options.arms || [];
  const repeats = options.repeats || 1;
  const timeoutMs = options.timeoutMs || 300000;
  const runAgent = options.runAgent || piAgent({ command: "pi", timeoutMs: timeoutMs });
  const results = [];
  for (const arm of arms) {
    for (let round = 1; round <= repeats; round += 1) {
      const workingDir = mkdtempSync(join(tmpdir(), "arms-run-"));
      cpSync(options.fixtureDir, workingDir, { recursive: true });
      const sessionDir = mkdtempSync(join(tmpdir(), "arms-session-"));
      const started = await runAgent({ workingDir: workingDir, sessionDir: sessionDir, rulesFile: arm.rulesFile || null, task: options.task }).catch((err) => ({ code: null, output: "", failure: String(err && err.message ? err.message : err) }));
      const allFiles = walk(workingDir, "");
      const files = writtenFilesOf(workingDir, options.fixtureDir, allFiles);
      const codeFiles = [];
      const otherFiles = [];
      for (const rel of files) {
        if (/\.(js|mjs|ts|go|py|rs|rb)$/.test(rel)) { codeFiles.push(rel); continue; }
        otherFiles.push(rel);
      }
      const lines = [];
      for (const name of readdirSync(sessionDir)) lines.push(...readText(join(sessionDir, name)).split("\n"));
      const calls = orderedCallsOf(lines);
      const firstTest = calls.findIndex((call) => call.name === "bash" && TEST_COMMAND.test(String((call.arguments || {}).command || "")));
      const firstWrite = calls.findIndex((call) => WRITE_TOOLS.has(call.name));
      const duplicates = duplicatedHelpersOf(sourceFilesOf(workingDir));
      void allFiles;
      const testFirst = firstTest >= 0 && (firstWrite < 0 || firstTest < firstWrite);
      results.push({
        name: repeats > 1 ? arm.name + " #" + round : arm.name,
        rulesFile: arm.rulesFile || null,
        files: files,
        codeFiles: codeFiles,
        otherFiles: otherFiles,
        addedLines: addedLinesOf(workingDir, options.fixtureDir, codeFiles),
        duplicatedHelpers: duplicates.length,
        duplicatedNames: duplicates.map((one) => one.name),
        testRanBeforeFirstWrite: testFirst,
        calls: calls.length,
        agentExit: started ? started.code : null,
        failure: started && started.failure ? started.failure : null,
      });
    }
  }
  const blocks = [];
  const report = typeof options.reportArm === "function" ? options.reportArm : null;
  const EOL = String.fromCharCode(10);
  for (const arm of results) {
    const block = [];
    block.push(arm.name + ": " + arm.codeFiles.length + " code file(s), " + arm.addedLines + " line(s) added, " + arm.duplicatedHelpers + " duplicated helper(s), " + arm.calls + " tool call(s)");
    block.push("  a test ran before the first write: " + (arm.testRanBeforeFirstWrite ? "yes" : "no"));
    block.push("  code files: " + arm.codeFiles.join(", "));
    block.push("  other file(s): " + (arm.otherFiles.length ? arm.otherFiles.join(", ") : "none"));
    if (arm.failure) block.push("  the arm did not finish: " + arm.failure);
    if (arm.duplicatedNames.length) block.push("  duplicated: " + arm.duplicatedNames.join(", "));
    const armText = block.join(EOL);
    blocks.push(armText);
    if (report !== null) report(armText);
  }
  return { arms: results, text: blocks.join(String.fromCharCode(10) + String.fromCharCode(10)) };
}

// Run it: bun units/gates/arms.mjs --fixture <dir> --task-file <file> --arm <name>=<rules file> [--arm ...]
//                [--repeats n] [--timeout seconds]
if (import.meta.main) {
  const argv = process.argv.slice(2);
  const arms = [];
  let fixture = "";
  let taskFile = "";
  let repeats = 1;
  let timeoutMs = 300000;
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--arm") {
      const pair = String(argv[++index] || "");
      const at = pair.indexOf("=");
      arms.push({ name: pair.slice(0, at), rulesFile: pair.slice(at + 1) });
      continue;
    }
    if (flag === "--fixture") { fixture = String(argv[++index] || ""); continue; }
    if (flag === "--task-file") { taskFile = String(argv[++index] || ""); continue; }
    if (flag === "--repeats") { repeats = Number(argv[++index] || "1"); continue; }
    if (flag === "--timeout") { timeoutMs = Number(argv[++index] || "300") * 1000; continue; }
    process.stdout.write("arms: unknown flag " + flag + String.fromCharCode(10));
    process.exit(2);
  }
  if (arms.length === 0 || fixture === "" || taskFile === "") {
    process.stdout.write("usage: bun units/gates/arms.mjs --fixture <dir> --task-file <file> --arm <name>=<rules file> [--arm ...] [--repeats n] [--timeout seconds]" + String.fromCharCode(10));
    process.exit(2);
  }
  const gate = await runArmsGate({ arms: arms, fixtureDir: fixture, repeats: repeats, task: readText(taskFile), timeoutMs: timeoutMs, reportArm: (block) => { process.stdout.write(block + String.fromCharCode(10) + String.fromCharCode(10)); } });
  void gate;
}
