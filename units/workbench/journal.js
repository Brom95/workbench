// The workbench's own journal: one line per act, written to a file the operator reads.
//
// The streams the process owns are the client's. pi in fullscreen rebinds process.stdout.write to the raw
// stderr writer (dist/core/output-guard.js, takeOverStdout), so a line written with console.error lands among
// the bytes the console client is drawing - which is where the reader met the journal. The journal therefore
// stands in <agentHome>/journal/workbench-<YYYY-MM-DD>.log, the same home the two rules texts live in, and the
// process streams are left to the process that owns them.
//
// A journal line never carries a rules text or a tool's answer: it names the act and the identifiers that act
// already carried (the change, the row, the tool call, the file). The journal is not part of what a run is
// greeted with, so a run never pays for it.

import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Where the journal stands under the agent home, and the name the file carries the day after.
export const JOURNAL_DIR_NAME = "journal";
export const JOURNAL_FILE_PREFIX = "workbench-";
// One day's journal holds this many newest lines; the file then names what it dropped. Read off what this
// machine actually journaled: the busiest measured session carried 135 journaled notices over 591 tool calls.
export const JOURNAL_DAY_BOUND_LINES = 2000;

function agentHomeOf(deps) {
  const home = deps && typeof deps.agentHome === "function" ? String(deps.agentHome()) : "";
  return home === "" ? join(".", ".pi", "agent") : home;
}

// The file this machine journals into: one per day, so the age of a line is readable from its address.
export function journalFileOf(deps) {
  const day = new Date().toISOString().slice(0, 10);
  return join(agentHomeOf(deps), JOURNAL_DIR_NAME, JOURNAL_FILE_PREFIX + day + ".log");
}

function oneLineOf(line) {
  return String(line === undefined || line === null ? "" : line).replace(/\s+/g, " ").trim();
}

// The journal must never stop the act it records, so a journal that cannot be written is left un-written rather
// than thrown at the run. Nothing else about the act is changed by that.
export function journalAppend(deps, line) {
  const text = oneLineOf(line);
  if (text === "") return "";
  const file = journalFileOf(deps);
  try {
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, new Date().toISOString() + " " + text + "\n", "utf8");
    keepWithinDayBound(file);
  } catch {
    return "";
  }
  return file;
}

// A day's journal is bounded: the newest lines keep their place and the file names the oldest it lost.
function keepWithinDayBound(file) {
  const lines = readFileSync(file, "utf8").split("\n").filter((l) => l !== "");
  // One line of the file's allowance is the notice itself, so this many acts keep their place.
  const heldActs = JOURNAL_DAY_BOUND_LINES - 1;
  const actsWritten = lines.filter((l) => !/journal bound: \d+ oldest/.test(l));
  if (actsWritten.length <= heldActs) return;
  // The notice keeps counting from the one the previous rewrite left, so the file states the whole loss and
  // not only what the newest rewrite took.
  const already = lines.map((l) => l.match(/journal bound: (\d+) oldest/)).find((m) => m !== null);
  const totalDropped = (already ? Number(already[1]) : 0) + (actsWritten.length - heldActs);
  const acts = actsWritten.slice(-heldActs);
  const notice = "journal bound: " + totalDropped + " oldest line(s) of this day's journal have been dropped to hold the file at " + JOURNAL_DAY_BOUND_LINES + " lines";
  writeFileSync(file, [new Date().toISOString() + " " + notice].concat(acts).join("\n") + "\n", "utf8");
}
