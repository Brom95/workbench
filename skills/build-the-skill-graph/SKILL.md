---
name: build-the-skill-graph
disable-model-invocation: true
description: The procedure for building and growing the machine's skill graph. Use when a skill or rule is added
  and the graph must place it, when a rule and its companion merge into a category, when meta-skills lift into a
  meta-category, when a skill stands reachable by more than one path, or when the graph is reviewed and a top-level
  placement must be re-weighed. States the graph's shape - depth, cycles carried by compaction, membership by more
  than one parent, and the criterion that separates a top-level line from a routing row - and the growth moments
  that move a rule under a meta-skill.
license: MIT
---

# Build the skill graph

The machine's skills stand as a graph, not a strict tree. A skill is reached by the route line that names its
situation and by any entry skill whose body routes to it; a skill may stand under more than one parent, and the
graph may carry a cycle. This skill states how the graph is built and grown when a rule or skill is added, so the
reader does not track the shape by hand.

## When this skill applies

A rule or skill is added and the graph must place it, or the graph is reviewed and a placement must be re-weighed:
a rule gains a companion and moves under a meta-skill, meta-skills form a meta-category, a skill stands reachable by
more than one path, or a top-level line is checked against the criterion below. The run reads this skill to build
and grow the graph so the reader does not track the shape by hand.

## What following it consists of

Place the new rule or skill by the nature of its situation - a top-level situation takes a route line, a part of a
meta-skill's domain takes a routing row in that meta-skill's body. When the graph is reviewed rather than grown,
every top-level route line is checked against the criterion below, and a line whose situation is a step of another
meta-skill's work leaves the catalogue for a routing row in that meta-skill's body. When the placement grows the
graph, move the routes and the guards with it: a rule and its companion form a category under a meta-skill, several
meta-skills form a meta-category, and the lines the guards count move with the change. The shape below states what
the graph holds and the moments that move it.

## The graph's shape

- **Depth.** Categories grow into sub-categories without a fixed level limit. A rule that stands alone gains a
  companion, the pair forms a category, and that category may itself join a meta-category as more meta-skills
  accumulate around it.
- **The criterion for a top-level line.** A situation takes a top-level route line when the run meets it as a
  concern of its own, outside any meta-skill's work - a question that needs evidence, a step longer than one turn,
  a review of the tool surface, a rule to place. A situation that is a step inside one meta-skill's work takes a
  routing row in that meta-skill's body, not a line of its own: working an OpenSpec change is a step of code work,
  so it stands under working-with-code.
- **Cycles.** A skill may route to another that routes back. The routes are a lookup of situation to skill, not a
  recursion: a run opens the skill for the situation it is in and descends, it does not walk the cycle in one turn.
  A cycle is carried by compaction - a skill washed out of context is read again, and the re-entry is a context
  boundary, not a tight loop.
- **Membership by more than one parent.** A skill may stand in more than one routing table. research-and-analysis
  stands as its own route line for a question that needs evidence, and again under working-with-code for the
  research a code question needs. One skill reached by two paths is a normal shape of the graph, not a conflict.
  This two-path shape belongs to a skill whose situation is cross-cutting; a skill bound to one meta-skill's domain
  stands in that meta-skill's body alone.
- **Re-reading.** A skill is read again when its body is not in context, above all when compaction washed it out.
  The bound counts the first opening of the session; re-reading after compaction is the norm, not a breach.

## The growth moments

- **A rule gains a companion.** A rule stands alone by a route line. When a related rule or skill appears, the pair
  forms a category and the rule moves under the meta-skill of that category: its route line leaves the catalogue
  and a routing row stands in the parent's body. The pair is named in the parent's body by the path each opens.
- **Meta-skills form a meta-category.** When several meta-skills in one domain accumulate, they form their own
  meta-category: a meta-meta-skill whose body routes to them, and their route lines lean out of the top catalogue
  into the meta-category's body.
- **A skill is added.** It is placed by the nature of its situation: a top-level situation the run meets directly
  takes a route line; a situation that is a part of a meta-skill's domain takes a routing row in that meta-skill's
  body.
- **The graph is reviewed.** When the graph is re-examined rather than grown, every top-level route line is checked
  against the criterion: a line whose situation is a step of another meta-skill's work leaves the catalogue and
  stands as a routing row in that meta-skill's body; a line whose situation is a concern of its own stays. This is
  the moment that catches a skill placed top-level before its domain was known.

## Restructuring

When a rule moves under a meta-skill or a meta-category forms, the routes and the guards move with it:

- The route line that leaves the catalogue is named in `rules/retired-rule-lines.md` and the installer, run by bash, takes it out
  of the live text.
- The routing row that stands in a parent's body names the skill by the path a run opens.
- The counts the guards hold move: the catalogue line count, the retired line count, and the entry list a skill is
  named in.
- The live text and the installed package are written by the installer, not by the checkout.

## Where this skill ends

It ends when the graph holds the new rule or skill: the routes stand where the shape places them, the guards count
the lines that stand, and the installer has written the live text. A placement that could belong to two homes at
once is named in both readings and nothing is written until the reader's word.
