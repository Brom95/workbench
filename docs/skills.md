# How the skill tree stands

The skills stand as files the run opens by path, and the machine rules catalogue routes them - one situation
carries one entry skill, and the skills beside an entry skill are reached through the body that names them.

## The shape

- The route lines reach the system prompt; a skill body is opened on demand, so the prompt does not grow with the
  catalogue.
- An entry skill routes and opens nothing itself: it names the situation and the file the run opens.
- A body over the bound (8 000 characters) calls for the child split: the parts answering one situation of their
  own move into a child skill, which the entry names by the full path of its file, and the entry keeps the order
  and the route lines.
- The graph is built and grown through `build-the-skill-graph`: depth, cycles carried by compaction, membership by
  more than one parent.

## The shipped skills

| Skill | What it carries |
| --- | --- |
| `working-with-code` | the entry router for code work - the order a run walks before it writes, what it must not cut for brevity, and the table that names which skill to open for which situation |
| `openspec-entry` | the OpenSpec stages - explore, propose, apply, sync, archive - routed to the native stage skills `openspec update` generates |
| `long-steps-go-to-the-background` | a step that outlives one turn runs as a background session of its own, read when it lands, never polled |
| `review-agent-tools` | the review and writing standards a tool this repository adds to the agent's own session stands on |
| `review-a-change` | a change judged before it merges across correctness, readability, architecture, security and performance |
| `test-driven` | test-first work with lean tests - behavior through the public interface, one behavior per test, real code not mocks |
| `research-and-analysis` | the investigation order - hypotheses before the search, sources read whole, confidence from evidence, named stops |
| `place-the-instruction` | where a standing sentence belongs - a skill body, the machine rules text, the reader's own text |
| `build-the-skill-graph` | the procedure for building and growing the machine's skill graph |

## A project's own conventions

The instructions of a project reach a run through the AGENTS.md file the run reads at the root the work stands
in. Nothing injects them into the prompt - the replaced prompt carries the rules texts alone - and their reading
stands with the model.
