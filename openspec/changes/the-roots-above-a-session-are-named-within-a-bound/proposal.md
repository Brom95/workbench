# Why

Both the start-of-session briefing and the refusal handed to a call that named no root enumerate every OpenSpec root found under the session's directory. The list has no bound. On this machine the directories under `/tmp` include thousands of temporary OpenSpec roots left behind by test runs, so a coding agent started in `/tmp` was greeted with 39,156 root names in its first message and its first model request was refused by the provider for exceeding the context window: the run ended having done nothing.

# What Changes

- The briefing above several roots names a bounded number of them, in the order the reading already produces, and states the count of the rest instead of listing them.
- The refusal that a root-less call answers is bounded the same way and names the call that lists every root.
- The text a session is greeted with above roots stays under a character bound, so a machine with a littered temporary directory is not a machine that cannot start a run.
- The tests that create temporary OpenSpec roots remove them, so a suite run does not leave roots for the next session to be briefed on.

# Capabilities

- `openspec-subproject-roots`: what a run is told when its directory holds several OpenSpec roots.

# Impact

`units/workbench/index.ts` (`workBriefing`, `rootsAboveAnswer`), the tests that build temporary roots, and every session started in a directory with many sub-projects.