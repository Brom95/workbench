# Design

## 1. A name is the job, said in a word the reader uses

The rule behind every rename: the name says what the tool does, in the plainest word that cannot be misread, and carries nothing the caller has to learn. `python_run` runs python - `python`. `agent_surface` answers where the installed agent's files came from - `agent_files`. `openspec_install_state` answers what is installed - `openspec_installed`. `openspec_row_close` closes a row the call names - `openspec_close`. `openspec_query` answers a question and never writes, which is what `openspec_read` says. Rejected: keeping the family prefix uniform everywhere (`openspec_install_update`) when a shorter word is unambiguous; and a rename that changes a name with no jargon in it (`openspec_write`) for the sake of symmetry - churn the reader gains nothing from.

## 2. No aliases for the old names

Keeping both names would double the text every session pays for these tools (this unit bounds it: 5400 characters per tool, 24400 in total) and would hand a run two names for one job, which is the shape that produces calls a run cannot explain. A running pi process keeps the tools it loaded when it started, so the switch is clean at the next process and no session ever sees both. Rejected: an alias window, and a deprecation refusal that redirects an old name - the old name simply stops being registered, and a call to it answers as an unknown tool.

## 3. The capability rename is a removal and an addition, not an edit

`planning-doors` names four requirements about this unit's own tools. Editing the directory in place would leave the archived changes that wrote them pointing at a capability that no longer exists under the name they named. The delta removes the four requirements and adds the same four under `planning-tools`, so the archive applies the move and the history stays readable. Rejected: keeping the directory name because it is internal - it is the word the reader objected to, and it reappears in every future spec question.

## 4. History keeps the word

Archived changes, dated measurement fixtures, analyses and session records are not rewritten: they are records of what was said and measured then. The rename reaches the live text - code, capability specs, skills, measures, this repository's `AGENTS.md`.

## 5. The bridge's other "door" is not this refactor's business

In the Go bridge the same word names something else: a port the centre hands down (the draft door, the reader door, the restart seam in `internal/app`). That vocabulary describes how the bridge is wired, not what a run calls, and renaming it would move the architecture spec without moving anything the reader can feel. Where a bridge requirement uses the word for a tool the run calls - the restart tool, the journal tool, the recall tool, the web-search tool - the sibling pibot change renames it; where it names a seam, the word stays and the pibot design says so.
