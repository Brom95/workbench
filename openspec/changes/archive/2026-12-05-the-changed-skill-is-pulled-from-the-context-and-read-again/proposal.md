# Proposal: The changed skill is pulled from the context and read again

## Why

The reader's word of 2026-12-05: a skill that changes must take its own text out of the context and put the duty
to read it again in its place. Measured 2026-12-05 in the installed pi (docs/skills.md and dist/core/agent-session.js,
read in this run): skill text stands in a session's context by two doors - a `/skill:name` expansion writes a
`<skill name=... location=...>` block into the conversation (`_expandSkillCommand`, agent-session.js line 1850), and
a file-open tool result carries the body of a `SKILL.md` the session read (dist/core/tools/read.js returns the file
text as it stands). When the skill file moves after either door, nothing pulls the stale text: pi's own docs answer
the situation with "/reload after editing a skill during an active session", and a reload rereads the skill
resources while the text already standing in the conversation stays as it was. The workbench holds the parallel
mechanism for rules texts (`rules-reach-a-running-session`) and already sees every skill opening
(`ruleSkillOpenCountingOf`, units/workbench/kernel.js - counted for the log, invalidating nothing), but no
requirement holds the pull and the duty for skills.

## What Changes

- The machine watches, asynchronously, every skill file whose text has entered the session's context - through a
  skill-shaped block or through the opening of its file by a file-open call. The watch callback does the file
  reading off the request path; a model request reads no skill file.
- When such a file moves while the session runs, each stale standing of the skill's text is replaced in the context
  the next request is built from by one line naming the skill and its file and saying the reading is stale and the
  skill is to be read again. No skill body is held in memory for the check and none travels in the request after
  the pull. The session record itself is not edited; the pull travels in the request, the way the rules block is
  rewritten.
- A watch is released when the skill's text leaves the context and armed again at a further opening, so the held
  watches equal the skills standing before the model.
- Compaction needs no machinery of the rules kind: the marker is a duty, not data, and any compaction carries it
  through itself.
- The pull is counted in the machine's journal beside being written, as the rules check counts its rewrites.

## Capabilities

### New Capabilities

- `skills-reach-a-running-session`: how a skill that moves while a session runs reaches that session - the
  skill's stale text is pulled from the context of the next request and replaced by the duty to read it again.

### Modified Capabilities

None.

## Impact

- `units/workbench/index.ts` and `units/workbench/kernel.js` of pi-workbench, and the suite
  `units/workbench/*.test.mjs`.
- No change to pi itself, to the shipped skills, or to the rules mechanism; a session that never loaded a skill
  pays nothing for this.
- Memory: the design holds metadata only. Measured 2026-12-05: 18 `SKILL.md` files stand on this machine, 92 KB
  all together, and the inotify bound is 516 291; the widest body measured (14 801 characters, kernel.js 2026-12-02)
  never enters the held state.