# Design

## Context

See proposal.md - Why. Two constraints shape the approach. The machine bounds the text a tool puts in a request
(5400 characters per tool declaration, 24400 in this unit), and the finding answer is one of the few answers a run
reads on the way to a call, so its own text is what this change grows. The second constraint is the reader's word
of 2026-12-03: the depth of the answer is to change, its ranking is not.

## Goals / Non-Goals

**Goals:**
- A finding answer hands the run a shortlist it can choose from, with enough of each candidate's own declaration to
  call it without a second look.
- The bound on that text is stated by the answer, not assumed by the reader of the code.
- The no-fit case keeps naming `bash`, and the two tests that guard it keep passing.

**Non-Goals:**
- A new ranking. The alternative measured during the explore - scoring each tool against its own name, argument
  names and description (BM25 with idf), 10 of 24 top-1 against the present 6 of 24 - is not taken, and design.md
  records the number rather than hiding it.
- Covering the 5 of 39 reported tools that stand in no catalog group, and passing the inventory's shapes for
  foreign tools. Both are left open and named in the proposal.
- A configurable depth, a score threshold, or a measuring apparatus over the answer.

## Decisions

### Decision 1. Up to three, not three

The answer carries at most three candidates and drops the tail when fewer pass the existing ranking. Cutting a
ranking that produced two candidates up to three would invent a third. Rejected: always pad to three - padding with
tools the query never met is how a run learns to distrust the answer. Rejected: five, which is the default limit of
Anthropic's tool search and what the arXiv 2605.24660 reading argues for in adaptive form: the reader named three,
and each candidate costs the request the text its declaration carries.

### Decision 2. Every candidate travels with its own declaration

Each of the three lines is the name, the argument names, the action words and the description the process reports
for that tool. The present requirement says the answer leaves the run no second call to learn what the named tool
does; a list where only the first candidate carries a declaration breaks that guarantee for the other two and
sends the run back to a lookup the machine removed on 2026-12-02. Rejected: names only, with the shapes behind a
verbosity knob - two call shapes for one job is the defect this repository's tool review names.

### Decision 3. The answer's own bound drops candidates and says so

The answer keeps whole declarations and stops adding candidates when the whole text would cross its bound, naming
what it left out. Measured with the 24 recorded asks: the present single answer averages 1047 characters and
reaches 2721; three whole declarations average 1354 and reach 5293. Rejected: clipping every description to a
fixed length - the sentence a run needs to tell two candidates apart is usually inside the description, and a
clipped description makes the no-second-call guarantee false while looking satisfied.

### Decision 4. The ranking stays the catalog word count

`findingAnswerOf` keeps counting the query's words against the catalog group's own words and weighting an exact
tool-name hit higher (`index.ts:4034-4076`). This is the reader's choice, and it is the reason the change is a
change of the answer's shape rather than of the tool's judgement. Recorded so a later change starts from the
number, not from the memory: with the ranking as it stands, cutting it at three names the right tool in the same
4 of 24 asks, because the top slots are filled by tools of one group.

### Decision 5. The standing line moves whole, not edited in place

The machine rules line that names the finding route is what fills the composed description of `codemode`
(`declaration-carrier.js` reads it from the rules text), and the installer removes a retired line byte for byte
from `~/.pi/agent/MACHINE_RULES.md`. So the old wording moves into `rules/retired-rule-lines.md` with its `> `
prefix and the new line enters the live text, instead of the live line being rewritten where it stands.

## Risks / Trade-offs

- Three candidates cost more text on every finding call (measured: 1047 to 1354 characters on average over the 24
  recorded asks, 2721 to 5293 at worst) -> Decision 3 bounds it inside the answer, and the answer names what it
  dropped rather than printing a floor and calling it a total.
- A candidate the question barely met now travels in the same answer as the best one, so a run may call it ->
  the answer keeps the ranking order, names the candidates it passed over, and says which of them it dropped for
  the bound.
- The change does not fix the ask the reader named first: "search file contents for a word across the repository"
  keeps ranking `agent_files` first, and its second and third candidates are the other tools whose group text
  carries the word "file" - `effective_config` and the lens navigation tools. The three-candidate answer at least
  shows the run that the answer is one cluster of matches rather than a verdict; the fix for the ask itself is the
  left-open ranking item.
- Tests and specs hold the present single-tool wording -> they change with the requirement they hold, and the
  guard that reads the standing line changes with the line.

## Migration Plan

No aliases and no second answer shape: the tool answers three candidates from the next process that loads it, and a
running pi process keeps the tools it loaded when it started. The installer re-writes the machine rules text, which
removes the retired line and puts the new one in its place.

## Open Questions

- Whether the cap should follow the difficulty of the ask rather than stand at three (the arXiv reading argues for
  adaptive depth). Deferrable: it changes no requirement this change writes.
- Whether `bash` should be a candidate inside the three rather than only the fallback when nothing fits. That
  belongs to the left-open ranking item, not to this change.
