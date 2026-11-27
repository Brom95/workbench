# Proposal

## Why

The reader's question of 2026-11-27: would separate extensions in the workspace make this setup a self-improving Swiss knife? The review that produced `2026-11-27-the-session-analysis-names-what-keeps-repeating` answered the same question in one sitting: five session records were read, the repeated mistakes were counted, and four of them were removed from the code every project's run loads. That review happened because the reader asked for it by hand, and it stopped when the asking stopped. Measured over those five records (python3 measure/wrapper-call-scan.py <session.jsonl> --top 60 --show-failures): 109 grouped script failures over 1770 script calls - 25 scripts dying on their own quoting, 18 edits aimed at text that was not there or half-applied, 17 argument refusals, 12 calls reaching for a name as a tool, 10 edits refused for want of a read.

The pieces of such a review already exist and are not the problem: `measure/session-scan.mjs`, `measure/wrapper-call-scan.py`, `measure/tool-call-friction.mjs`, and the skill `review-agent-tools`. What does not exist is the standing act of reading them, grouping what repeats, and opening the change each finding deserves. Today that act is a favour the reader has to ask for.

## What Changes

- A standing review reads the machine's own session records under `~/.pi/agent/sessions` and groups the failures by family, in the shape `measure/wrapper-call-scan.py` already prints, then states for each family what change would remove it. It needs no project, no running bridge and no live session.
- Each family it has seen more than once becomes a change proposal in the store whose code the mistake lives in: a name for the mistake, the measure that found it, the paths the fix would touch, and nothing else. The review writes no code, edits no rules file, closes no row, and archives nothing. Working a proposal and archiving it stay the reader's named word, which is the whole reason this is a proposal-opener and not an automatic loop.
- A family already covered by an open or archived change is told as covered, with that change named, instead of opening a second proposal for the same mistake.
- On separate extensions, stated plainly because the reader asked: the review needs a place that runs without a project directory, has its own tests, and can be updated without touching the tools a run calls. That is the test this project already uses for a unit of its own, and it is the honest argument for one new unit rather than several. The alternative - folding the review into the workbench unit - costs nothing in installation and buys nothing in reach, because the workbench unit is already loaded in every project. What decides it is one measured question, answered by building the review once and asking whether anything about it had to reach into the tools a run calls: if nothing did, it stands as its own unit; if it must, it stays inside the workbench unit.
- What is explicitly not proposed: a swarm of small extensions, an extension that rewrites its own rules, or a review that scores agents. The composed standing rules and the tool text are one carrier each, guarded by their own bounds; a second copy of either is the failure mode this project already wrote a rule against.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - the review becomes a standing act with a stated cadence, it names the repeated mistake and the change it opens, and it stops at the proposal: no code, no rules, no archive.

No spec delta is written yet: this is queued work, and the delta is written when a row of it is opened. The preflight of this change says the archive would refuse until that delta exists, which is the same preflight that names it for any other change.

## Impact

- `measure/`: the grouping the review needs already half-exists in `session-scan.mjs` and `wrapper-call-scan.py`; a reading that reports families across records is the new part.
- `units/workbench/`: only if the measured question above says the review must reach into the tools a run calls.
- A new unit in this repository, installed and updated by the same installer that writes the workbench unit, if it stands on its own.
- `skills/`: the hand review written today as steps a run can repeat, so a standing review and a hand review produce the same shape of answer.
