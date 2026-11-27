# Design

## Context

See proposal.md - Why. Two things move from the standing rules into the workbench kernel: the analysis offer that follows an archive, and the capture of a comment about how the agent or the machine should behave into the one machine rules file (~/.pi/agent/RULES.md) during the run the comment is made in. The kernel already watches that file and rewrites the standing-rules part of a request about to leave (the-standing-rules-come-from-a-file-the-extension-re-reads). Each session carries its own work state (makeWorkState in units/workbench/index.ts), which is where a fact written by one handler can be read back by another handler of the same run.

## Goals / Non-Goals

**Goals:**
- The archive offer and the rules capture are kernel work: they happen because the kernel does them, not because a run remembers a line of advice.
- A rule written into the machine's rules file during a run is carried by that run's next request, and the run is told which numbered rules moved.
- The reader chooses whether an analysis runs and what his comment says; nothing else about either is his job.

**Non-Goals:**
- The machine does not decide whether a message states a rule. That judgement belongs to the agent (it is written into the standing rules as rule 13).
- No second rules file, no per-project copy of the machine rules, no analysis daemon started by the kernel.
- No file-format change for the rules text: it stays the numbered list the extension composes today.

## Decisions

1. **A comment becomes a rule through a tool call the agent makes, not through a guess by the machine.** The write tool keeps only the checks a machine can make: the machine's own rules file is written by a call that states the rule holds in every project (the scope argument), a path beginning with ~ is refused and the answer names the file the machine's rules really stand in, and a rule the file already carries is refused. Alternative considered: the tool reading the reader's message and deciding for itself - rejected on the reader's word of 2026-11-27, that an agent understands the difference between a rule (HOW) and a piece of work (WHAT), and a machine guess would write into the text every later run is greeted with.
2. **The write marks the session's own work state; the file watch is a second route, not the first.** rulesWrittenDuringRun records the new rules text and the numbers that moved onto the work state immediately after the write, so the rewrite of the next request never waits for a watcher to notice the bytes. The watch stays for changes made outside the session and deduplicates against the text the session already recorded, so a run is told once, not twice. Alternative considered: the watch alone - a race between a watcher event and the request the run is about to send.
3. **The rewrite writes into the payload the harness hands it and hands that same payload back.** systemTextOfPayload names the object carrying the system text and the field of it; payloadWithRules writes the fresh rules text there. Alternative: return a rebuilt payload, which is what stood here before - measured live on this machine on 2026-11-27, three runs ended with the provider answering "messages must be a non-empty list: send at least one message", each immediately after the journal line naming the rewrite. A copy built with a spread carries only the fields the original exposes as its own enumerable ones, and a request object built by the harness carries more than that.
4. **Universality is stated by the call, not judged by the tool.** A rule reaching the machine's rules text must come with the statement that it holds for every project; a rule for one repository goes to that repository's rules file. The tool checks the statement, not the sentence.

## Risks / Trade-offs

- [The agent calls the write tool for a message that was work, not a rule] -> the machine's rules file is reached only by a call that states the rule holds in every project, the write is refused when the file already carries it, and the reader reads the list the run leaves behind.
- [A provider carries its system text in a shape the rewrite does not know] -> payloadWithRules reports that it patched nothing and the payload goes out as it came; the journal line names which part was rewritten and how many messages the payload carries, so the next such case is readable instead of mysterious.
- [The rules file is edited outside the session while a run works] -> the watch reports the rule numbers that moved, once, at the settle boundary.

## Migration Plan

No data to move. The change is live once the installed copy of the extension (under ~/.pi/agent/packages/pi-workbench) carries the new index.ts and kernel.js and the process running sessions is restarted; a session already in progress keeps its own copy until then.