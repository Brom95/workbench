# How the rules stand

The machine reads two rules texts at the agent home and replaces the whole system prompt with a composed text
that carries them and nothing else the harness would contribute. The script-door and tool-finding teaching is
owned by pi-stategate: its teaching block patches the session's text under `only` and `repl`, while this package
composes no codemode/repl call-shape part. Under `repl` the teaching is the repl door's own: the call shape as
a cell of a persistent REPL, the memory bound and its reset notice and the per-cell timeout.

## The two texts

- The reader's own `RULES.md` at the agent home - his situations, his wording, the order he is asked in. The
  installer never writes it.
- The machine's `MACHINE_RULES.md` - the catalogue of the situations a run meets, and the lines stating how a run
  calls a tool. The installer writes it from `rules/skill-and-tool-rules.md` and retires by name the lines it no
  longer ships (`rules/retired-rule-lines.md`).

## The catalogue shape

The list is a catalogue of the situations a run meets, not a store of procedures: a line names one situation and
the one entry skill that carries it, by the full path of the file the run opens. One situation carries one entry
skill; the skills under an entry skill are named by its own body with their paths - never by a second rule line.
A line stating the steps of a procedure the named body already carries is not written in the rules: it stands in
that body, and the body moves through a change.

The built-in rules the installer writes carry six situations:

- **Any code work the run undertakes** - `working-with-code`: reading, changing, generating or deleting code in a project,
  deciding whether work is a code change open the skill before the reading that serves the change or any code is
  written. A step that only runs an existing command, reads a file to answer a question, or measures
  the machine's records does not open it; the skill body carries the order, the brevity rules and the skill table.
- **A step that needs more time than one turn answers** - `long-steps-go-to-the-background`: the step runs as a
  background session of its own, read when it lands, never polled.
- **A review of a tool this repository adds** - `review-agent-tools`: the review and writing standards the tool
  stands on.
- **An instruction that has to be placed** - `place-the-instruction`: the weighing of where a standing sentence
  belongs.
- **Any research the run works** - `research-and-analysis`: the investigation order - hypotheses before the
  search, sources read whole, confidence from evidence, named stops.
- **An audit of the workbench surface** - `audit-surface`: the sequential read-only audit and the explicit approval
  handoff for its proposals.

Beside the catalogue the machine text carries the lines a run needs at the step of calling a tool: the bounds of
the script the call is made from, the call that reads a file, and the finding answer for a tool the session was
not shown. The tools a script can reach are not listed there - the finding answer names the one that fits the
work.

## The lifecycle

One live text is compiled to one file, carried through compaction and re-sent on events, and watched on disk -
hot reload: an edit reaches the running session through the payload patch without a restart. A line an install no
longer ships is retired by name; a line that names a skill without the file a run opens is refused before
anything is written. A rules text refused at the wrong home is refused at the write.

## Writing a rule

`agent_rules` is the one channel through which a run writes a rule at the reader's word. The target is `machine`,
`user` or `project`: the machine text, the reader's own text, or the AGENTS.md of the project the path names. A
rule is written whole, once, and a text that already carries it is refused.
