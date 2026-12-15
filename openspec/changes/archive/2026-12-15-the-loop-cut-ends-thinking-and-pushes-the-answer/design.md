# Design

The guard unit (units/workbench/thought-loop-guard.js) stays pure - it detects the loop and bounds the restarts. The thinking-off, the answer demand and the restore live in the wiring (units/workbench/index.ts), where the cut is logged and the restart is handed to the model.

When the guard cuts and the restart budget stands, the wiring saves the session's thinking level, turns the thinking off, and cuts the generation. The restart words demand the answer to the reader - not a row of work - and start the run again. With the thinking off, the restart run generates the answer instead of re-entering the thinking that looped. At the settle of that run the wiring turns the thinking level back on to the level it stood at before the cut, so the session returns to its own thinking.

The thinking level is read and set through the host's getThinkingLevel and setThinkingLevel, reached the way this file already reaches sendMessage: the host type does not declare them, so the call site checks that each is a function before calling it. A host that offers none keeps the journal line as its only reading, and a session whose thinking is already off stands the turn off and the restore as no-ops.

The push-forward the earlier plan named - the owed row of the active change - is out: the reader's word is that the guard pushes the answer, not the work. The change touches the wiring's cut-and-restart words and their test; the guard's detection, the cut itself and the restart budget are unchanged.