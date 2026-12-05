## Why

The goal is meant to keep a run at its work, and in this machine's own journal it never has. Over the two days read (2026-12-03 and 2026-12-04, `~/.pi/agent/journal/workbench-2026-12-03.log` and `.../workbench-2026-12-04.log`, measured 2026-12-04) the settle boundary reached the extension 45 times — 15 + 30 `openspec-settle: agent_before_settle reached` lines — and 45 of 45 decisions were `openspec-work-loop: none`, every one carrying the same reason: "no OpenSpec root to ask about: No OpenSpec root here: this directory has no openspec directory and no store is configured". Zero turns asked for, zero ends of the pushing named. The reason stands in the code: `boundaryContinue` resolves the root with `locateRoot` (units/workbench/index.ts:628, called at :1239), which accepts only a directory holding `openspec/`, while this machine's sessions run above two child roots (`pi-workbench/`, `pibot/`). The child reading `subProjectRoots` (index.ts:700) — the very one the session's own greeting uses to name those roots (journal 2026-12-04T14:54:41 `openspec-work-briefing: above 2 roots - pi-workbench, pibot`) — is consulted by none of the four boundaries that carry a run (`boundaryContinue` :1239, `clearAgentRest` :1359, `restStanding` :1390, `markUnannouncedEnd` :1311), and no test names the case: every boundary test passes `project: <root>` outright (`workbench.wiring.test.mjs:1846,1862,1868,1874`).

A goal appears today only where a call put it. His explore approval arms it (units/workbench/openspec-core.js:1445); `action=goal` writes it by the agent's hand; the first `close` or `unblock` writes "the work is carried on" into a record that held none (openspec-core.js:1538) — after the first row closed, not when the work starts, and with no hand named. Where the loop does see the work it still stops early: a change whose rows are all closed and whose goal is active is answered `the pushing ends ... the archive is the run's own next step` (index.ts:1266) with no step handed, so the goal the archive would clear stays active and the run settles; a change with an active goal and no checklist is answered `none` (index.ts:1258). The reader's word of 2026-12-04 («Goal должен продолжать ран, пока не будет снят или пока не будет указана причина, по которой работа не может быть продолжена. Выставляться цель должна автоматически!», and «После подтверждения explore работа дальше идет автоматически») is that the goal carries the run until it is cleared or a reason is named, and that the machine arms it itself.

## What Changes

- The settle boundary, the clearing of a rest at the start of a run, the notice that a rest stands and the mark of an unnamed end read the OpenSpec roots standing under the directory the session works in — that directory's own root, else its child roots within the bound the greeting already keeps — and each names the root its decision read.
- While a change's goal is active, the settle boundary asks for one further turn and hands the next thing the change owes: an open row, the artifact the change still lacks, or — when every row is closed — the archive that clears the goal. The pushing ends only on a state the record carries: a goal cleared, a rest naming the reason the work cannot go on, a run the reader stopped, or a question of his still unanswered.
- The machine arms the change's goal when it takes the change's work: a record holding no goal gains `goal: active` under the machine's hand with the moment to the second, and a goal a closing write leaves names the hand that moved it. A rest the run left stands; a goal is never armed on a change the loop is not handing.
- The archive is handed once per change per session, and a later settling ends naming that the archive was handed and the change still holds it — pi's own warning that an unconditional `continue: true` can create an endless loop is answered by a named end, not by a count of turns.
- The `openspec-pipeline` skill body says what the loop carries after his word, so no second copy of the order stands in a rules text.

## Capabilities

### New Capabilities

None — the behaviour belongs to two capabilities this repository already holds.

### Modified Capabilities

- `work-goal-lifecycle` — an active goal is what carries a run on to the step that clears it, and the machine arms the goal of the work it takes.
- `openspec-subproject-roots` — the boundaries that carry a run read the roots standing under the directory the session works in, and name the one they read.

## Impact

- `units/workbench/index.ts` — `boundaryContinue` and its root resolution, `clearAgentRest`, `restStanding`, `markUnannouncedEnd`, the `agent_before_settle` wiring, the loop's journal line.
- `units/workbench/openspec-core.js` — the goal entry a hand of work or a closing write leaves (the hand it names), and the next-thing answer the boundary composes.
- Tests: `units/workbench/workbench.wiring.test.mjs` (the assertion that closed rows are an end changes with the behaviour), `units/workbench/openspec-core.test.js`, and one new file for the roots under a boundary.
- Install: the installed copy at `~/.pi/agent/packages/pi-workbench` is re-installed and read back; the two live rules texts stand unchanged.
