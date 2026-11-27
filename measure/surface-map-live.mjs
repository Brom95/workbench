// The installed-to-source map of this machine, read out of process: the same tool a session calls, built from the
// checkout's own code and asked of the records the installers left. A row about what the live machine answers is
// closed on its output, and the next review can re-take the figure without a pi process running.
//
// Run: node measure/surface-map-live.mjs [surface]
import { buildTools, makeDeps } from "../units/workbench/index.ts";

const tool = buildTools(makeDeps({})).find((tool) => tool.name === "agent_files");
if (!tool) { console.log("no agent_files tool to ask"); process.exit(1); }
const params = process.argv[2] ? { action: "map", surface: process.argv[2] } : { action: "map" };
const res = await tool.execute("surface-map-live", params);
console.log(res.content.map((item) => item.text || "").join(""));
