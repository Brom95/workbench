// run_measure: the measures of this repository as a tool of the session (row 2.2 of
// the-rules-and-tools-are-measured-then-cut).
//
// Before this, a run reached a measure only by starting the shell itself and naming the script path, and a measure
// that did not exist answered as a shell failure. The tool hands the same scripts as a tool: the reading arrives as
// text, an unknown measure is refused with the list of what the repository holds, and a measure that crashed is
// answered as a crash with the code it exited with and what it wrote to stderr.
import { readdirSync } from "node:fs";
import { join } from "node:path";

const TEXT_CAP = 6000;
const DEFAULT_TIMEOUT_MS = 120000;

function textResult(text, details) {
  return { content: [{ type: "text", text: text }], details: details || {} };
}

export function buildMeasureTools(deps) {
  const measureDir = String(deps.measureDir || "");
  const timeoutMs = typeof deps.measureTimeoutMs === "number" ? deps.measureTimeoutMs : DEFAULT_TIMEOUT_MS;

  function availableMeasures() {
    if (Array.isArray(deps.availableMeasures)) return deps.availableMeasures.map(String).slice().sort();
    try {
      const names = [];
      for (const entry of readdirSync(measureDir)) {
        if (!entry.endsWith(".mjs") || entry.endsWith(".test.mjs")) continue;
        names.push(entry.replace(/\.mjs$/, ""));
      }
      return names.sort();
    } catch {
      return [];
    }
  }

  const run = {
    name: "run_measure",
    description:
      "Run one of the measures this repository keeps in its measure directory and take its printed reading as the answer. measure names the script without the .mjs ending (session-scan, tool-wall-time); flags carry whatever the measure's own instructions name (--behaviour, --since). The answer is the reading the measure printed, or its failure: a measure that exited non-zero is answered with the code and what it wrote to stderr, never as a pass. An unknown measure is refused with the measures that do stand.",
    promptSnippet: "run a measure this repository holds and read what it printed.",
    parameters: {
      type: "object",
      properties: {
        measure: { type: "string", description: "The measure's name without the .mjs ending, as it stands in the measure directory." },
        flags: { type: "array", items: { type: "string" }, description: "Flags the measure itself documents, in order." },
      },
      required: ["measure"],
    },
    execute: async (_id, params) => {
      const asked = String((params && params.measure) || "").replace(/\.mjs$/, "").trim();
      const known = availableMeasures();
      if (asked === "") {
        return textResult("run_measure refuses an empty measure name. This repository holds: " + (known.length ? known.join(", ") : "no measure directory") + ".", { refused: "no name" });
      }
      if (known.length > 0 && known.indexOf(asked) < 0) {
        return textResult("run_measure: this repository holds no measure " + JSON.stringify(asked) + ". It holds: " + known.join(", ") + ".", { refused: "no such measure", available: known });
      }
      const script = join(measureDir, asked + ".mjs");
      const flags = Array.isArray(params && params.flags) ? params.flags.map(String) : [];
      // deps.runCli is the OpenSpec command's own runner and puts the openspec binary in front of what it is
      // given; a measure is a script, so it starts through deps.runProgram - the runner the python tool uses.
      const result = await deps.runProgram(["bun", script].concat(flags), timeoutMs);
      const code = result && typeof result.code === "number" ? result.code : -1;
      const stdout = String((result && result.stdout) || "").trim();
      const stderr = String((result && result.stderr) || "").trim();
      if (code !== 0) {
        return textResult("run_measure: " + asked + " exited " + code + "." + (stderr === "" ? " It wrote nothing to stderr." : " " + stderr), { measure: asked, code: code, available: known });
      }
      if (stdout === "") {
        return textResult("run_measure: " + asked + " exited 0 and printed nothing.", { measure: asked, code: 0 });
      }
      const cut = stdout.length > TEXT_CAP;
      const body = cut ? stdout.slice(0, TEXT_CAP) : stdout;
      return textResult("run_measure: " + asked + "." + String.fromCharCode(10) + body + (cut ? String.fromCharCode(10) + "(the reading was cut at " + TEXT_CAP + " characters; the measure's own file names how to ask it for less)" : ""), { measure: asked, code: 0, truncated: cut });
    },
  };

  return { run: run, all: [run] };
}
