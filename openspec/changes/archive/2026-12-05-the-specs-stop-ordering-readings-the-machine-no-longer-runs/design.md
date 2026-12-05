# Design

## What each decision rests on

- **A test replaces each reading.** The 2026-12-02 change the-machine-stops-measuring-its-runs installed one rule in agent-tool-review: a claim about the machine is carried by a test result, a file read back after the write, or a document. The four requirements this change edits name readings the machine no longer runs, so each one's check moves onto the suite the repository already runs - a test beside the code it guards, per working-with-code's rule that a test belongs to the unit whose code it guards.
- **The bound stays, the printing goes.** session-skill-selection's entry-skill bound (8 000 characters of an entry skill's own body) is a stated rule with a real split consequence; only the standing reading that printed a figure beside every body is removed. The suite test states the bound and names the split a passing body would call for; the figure itself stays in the row that closes the edit, not in a reading.
- **The live-session reading is removed, not rewritten.** rules-reach-a-running-session's removed requirement ordered a reading that runs one live session and moves a rules file. No instrument of this repository runs a live session to answer a question about a rule, and the reader's standing word (in openspec-row-evidence) says the agent never drives the installed daemon to prove anything. The requirement beneath it - the standing rules stand in every request the run sends - already answers the question by construction and is untouched.
- **Purpose is not a requirement.** A delta carries requirements; a Purpose line is not one. The two Purpose lines that still name a standing measure and a re-measure are edited directly in openspec/specs/, and no delta pretends to carry them.
- **Seven skills gain a part, no skill loses content.** The three-parts test reads headings; a skill missing "when this skill applies", "what following it consists of" or "where this skill ends" gains that heading with the sentence the body already states elsewhere, reworded only where the heading forces a claim the body never made. Nothing a body carries is cut by this.
- **review-agent-tool-measurement keeps the re-runnable half.** The parts of the skill that say a finding must name what the repository can re-run (a test file, a read-back, a document) stand; the parts that order a run to build and keep an instrument - the four-numbers-per-task table, the histogram, the reachability probe with hidden tools - go with the instrument that measured them, and the skill says plainly that a finding the repository cannot re-run is stated as read off the shape of the code and named as such.

## What this change rules out

- **self-review's count lines** stay: they state what an analysis the reader opened prints from the finished run's own record, and he opens it on his word. Nothing there orders a standing instrument.
- **agent-tool-review's composed-rules guard scenario** ("the composed text is bounded by a figure its own guard quotes") stays: rules-text-is-bounded.test.mjs is a test in the suite and answers that scenario today.
- **The reader's own skills** (~/.pi/agent/skills) are outside this repository; appeal-to-the-reader is not touched.

## The risk this change carries

A skill that gains a heading without a claim behind it is a heading that says nothing. The row that closes the three-parts work names, per skill, the sentence the new heading carries and where the body already stated it; a heading with no sentence behind it is rejected in review, not kept for the shape.
