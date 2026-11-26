# Design

## 1. Where a rule is written, and by whom

The writing tool already resolves a root - a registered store, a sub-project name, a path - and already owns a
mkdir dependency. `action: "rule"` uses both and adds one argument, `file`, the rules file to append to, named
relative to that root or absolutely for the agent-home file at `~/.pi/agent/AGENTS.md`. Nothing in the tool
guesses a path: a call that names no file is refused and says which argument it wants, because the whole point of
the routing rule is that a reader's sentence ends up somewhere a later run can read.

## 2. A rule is a line, and a duplicate is the same line twice

Comparison folds whitespace and a leading markdown list marker, so "- Do X" and "Do X" are the same rule. The
refusal writes no byte and quotes the file it looked at. A created file starts with a `# Rules` heading so the file
is readable as a rules file rather than a stray paragraph.

## 3. The routing sentence is stated once and copied, not paraphrased

The composed standing rules carry it inside the existing OpenSpec workflow block (block 1), and the three
instruction files the standing guard reads - the bridge's AGENTS.md, this repository's AGENTS.md, and the agent-home
AGENTS.md - carry the same words. A new numbered block was considered and dropped: every character of the standing
text is paid on every request of every project on this machine, and routing belongs with the workflow rule it
describes.

## 4. The guard is the existing one

`units/workbench/standing-voice.test.mjs` already reads the composed rules and those three files for voice. It gains
a case for the routing sentence, so a future edit that drops the routing or restyles it into the figurative voice
fails the same suite that catches the voice today.
