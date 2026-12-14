// thought-loop-scanner.worker - the guard's scans run here, off the generation path. Pure: it imports the scan
// module and answers each block with the first detection, or null. The wiring owns this worker and the abort.
import { parentPort, workerData } from "node:worker_threads";
import { createThoughtLoopGuard } from "./thought-loop-guard.js";

const guard = createThoughtLoopGuard(workerData || {});
parentPort.on("message", (msg) => {
	const content = msg && msg.content;
	const said = guard.feedBlocks(content);
	parentPort.postMessage(said || null);
});
