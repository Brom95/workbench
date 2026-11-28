# Tasks

## 1. The queue and the bound

Goal: a background task is a thing this extension holds - an id, a state, a slot - and the machine's limits decide whether a new one starts.

- [x] 1.1 Measure whether a call an extension makes to another tool outlives the tool call that made it. Verify: this row's measurement is not a test but a probe script under units/workbench/ run with bun, printing the started call's outcome and the wall time it took after the calling tool answered; the note under the closed row quotes that printed line. If the started call is cancelled, design.md decision 5's driver-tool fallback is the shape the rest of the change ships.
  Measured 2026-11-28: Probe run 2026-11-28 with bun over units/workbench/probe-background-call-survival.mjs, three modes, printed lines quoted verbatim. detached: "[child] handler answered at 2ms child was unref-ed and the parent exits now" then "supervisor: outcome file exists, content: child-wrote-this". pinned: "[child] handler answered at 1ms child was left referenced and the parent exits now" then "supervisor: outcome file exists, content: child-wrote-this". inprocess: "[inprocess] handler answered at 0ms" then "[inprocess] started call finished at 1503ms outcome=promise-resolved". Run through the session's own codemode tool in the same hour, a nested bash call started and not awaited: "script answers at 0ms without awaiting the nested call", and five seconds later the file it would have written is absent: "NESTED CALL SURVIVAL: ls: cannot access '/tmp/bg-probe/nested.outcome': No such file or directory". What the measurement settles: a call started inside a codemode script is cancelled with the script (docs/codemode.md line 18 says the same), a child process outlives both its starter's answer and its starter's exit, and started work in the extension's own process completes while that process lives (docs/extensions.md line 2502: session.shutdown is not a process exit). design.md decision 5 was rewritten from these three lines: the queue runs in the extension's own process, a command task is a child process, a script task runs under bun with the tool implementations the queue owns, and the driver tool stays only as the pump at the agent_settled boundary for a call the queue does not own.
- [ ] 1.2 The queue exists as its own unit: tasks with ids, the states queued, running, finished and ended, and a slot count that says how many may run at once. Verify: units/workbench/background-work.test.mjs written first and run against the commit this change starts from, where it fails naming the unit it cannot resolve, then green once the unit stands.
- [ ] 1.3 A task is refused when the slots are full or the machine is under the pressure floor, and the refusal names the numbers it read. Verify: TestAQueueFullRefusalNamesTheBoundItCrossed and TestAPressureFloorRefusalQuotesTheFiguresItRead in background-work.test.mjs, red before the rule exists and green after it, over a fake pressure reader whose figures the test writes.

- [ ] 1.4 A single command is a task: it runs as a process this session started, and the task carries where its output stands.
  Verify: TestASingleCommandRunsAsAProcessTheSessionStarted and TestACommandTaskNamesWhereItsOutputStands in units/workbench/background-work.test.mjs, over a fake process runner whose exits the test writes - red before the kind exists, green after.

## 2. The run meets the work without waiting for it

Goal: a run can start a script and get on with something else, and the finished script's output reaches it - by itself when the run is idle, or on the ask when the run is busy.

- [ ] 2.1 Three tools the run can call by their own words: start a background script, ask what is running, take the finished results now.
  Verify: TestStartingABackgroundScriptAnswersBeforeItFinishes, TestTheStateAnswerCarriesEveryTaskAndNoOutputForOneStillRunning and TestTakingFinishedResultsLeavesRunningTasksAlone in units/workbench/background-work.test.mjs, each red before the tools exist and green after.

- [ ] 2.2 A finished task reaches a run that is idle: at the final-idle boundary its wrapped output starts a run, once per task.
  Verify: TestAFinishedTaskMeetsAnIdleRunOnce in background-work.test.mjs, over a fake harness recording the messages the extension sent - red before the delivery exists, green after, and the same task never delivers twice.

- [ ] 2.3 A finished task meets a run that is in the middle of its work: the output is delivered between turns, before the next model call, and never interrupts a tool call already in flight.
  Verify: TestAFinishedTaskMeetsARunningRunBeforeItsNextModelCall in background-work.test.mjs, over a fake harness recording how each message was delivered - red before the delivery exists, green after, with the same task never delivered twice.

## 3. What the session leaves behind, and what the machine says about it

- [ ] 3.1 A session that ends ends what it started: every task still running is ended once, and a later ask says the session ended it.
  Verify: TestAShutdownEndsEveryRunningTaskOnce and TestATaskEndedByItsSessionIsNamedAsEnded in background-work.test.mjs, red before the shutdown handler exists and green after it.
Goal: a session that ends ends what it started, and the installed surface tells the truth about the tools it added.
- [ ] 3.2 The installed surface says what it does: the new tools are declared to the model, and the installed copy matches the checkout.
  Verify: bun test --timeout 30000 in pi-workbench answers 0 failures and bun run typecheck exits clean; ./install-extension.sh --check answers installed for every file this installer wrote and declared for the package, with no line naming differs.
