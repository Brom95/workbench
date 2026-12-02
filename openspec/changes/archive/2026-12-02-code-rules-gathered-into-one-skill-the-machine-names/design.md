# Design - 2026-12-02-code-rules-gathered-into-one-skill-the-machine-names

## Shape

One situation, one entry skill; one entry skill, one rule line. The machine rules text is the index: it names the
situation and the file of the entry skill, and says in one clause what that skill carries. Everything a run reads
once per situation lives under the entry skill; everything a run needs at the step of acting stays in the text it
is already greeted with.

The dividing line for the code rules: a rule a run applies once per piece of work (the walk before writing, what
is not cut, which skill to open) belongs under the entry skill. A rule a run applies at every call (the shape of
the script it writes, the call form a tool is reached with, the doors to a tool it was not shown, the bounds line a
script states for itself) stays in the machine rules text. A run must not have to open a file to know how to make a
call.

A path is named, not a name. `~/.pi/agent/packages/pi-workbench/skills/<skill>/SKILL.md` is the form a machine
route takes; a skill under an entry skill is named by the entry skill's own text with the same form, so a run opens
a file rather than guessing where a name lives.

## Safety

The gather moves rules that already stand, so each moved rule is quoted in the skill that now carries it before the
old line is taken out of the live text, and the live `~/.pi/agent/RULES.md` and `~/.pi/agent/MACHINE_RULES.md` are
copied to `/tmp` first. The installer writes only lines it cannot find, so the old lines have to be removed by the
hand that moves them: this change rewrites the live machine text from the checkout list it installs from, so the two
texts hold no stale copy.

## Removed

The machine rules text carries no ladder line of its own: the change that cut the standing length took the ladder
and the never-cut list out of the text, while the requirement in `agent-instruction-voice` went on asking for them -
the live tree held a requirement nothing carried. This change puts the order and the list where a run reads them
once per piece of work, in the entry skill, and removes the requirement that named them in the standing text.

The reader's own rules text loses two lines that spoke of code: the structure-search line and the English-only
line, both now carried by the entry skill. The live `~/.pi/agent/MACHINE_RULES.md` is rewritten from the checkout
list the installer installs from, so no stale line survives the gather.
