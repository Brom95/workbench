# Design: The changed skill is pulled from the context and read again

## Context

See proposal.md - Why. The workbench already carries the pieces this design reuses: `deps.watchFile` (index.ts,
the watch the rules texts stand on - it re-opens when the file is replaced rather than written and closes on
`session_shutdown`), the `context` hook that rewrites the request's messages without touching the session record
(the rules block is rewritten this way), and `SKILL_OPEN_FILE_TOOLS` in kernel.js - the file-open calls whose
openings the machine can see.

## Goals / Non-Goals

**Goals:**
- A skill that moves while a session runs loses its stale text from the context of the next request, and the
  context carries the duty to read it again.
- The request path pays no file reading for this; the check is held memory.

**Non-Goals:**
- No change to how pi loads skills, to `/reload`, or to the rules mechanism.
- No watching of skills whose text never entered this session's context.
- No compaction machinery that re-injects a skill body (the rules block needs it because the text it carries is
  data the extension owns; the marker carries no body).

## Decisions

1. **Detection runs on the asynchronous watch, not on a comparison before every request.** The reader's word of
   2026-12-05: «Перед каждым запросом это дорого, лучше сделать параллельный асинхронный механизм». The watch is
   `deps.watchFile`, one per loaded skill file, armed at the moment the skill's text enters the context; its
   callback reads the file and marks the skill stale in held memory, off the request path. The `context` hook
   consults held memory only. Rejected: the rules shape of a comparison standing before every model call - it puts
   a reading on the request path the reader refused. The trade named with the reader: a request racing the watch
   callback (a window of milliseconds) carries the stale text for one request; the next request after the callback
   catches it.
2. **The stale standing is replaced by a pointer marker, not by the new body.** The reader's word of 2026-12-05:
   «Указываем в контексте необходимость перечитать навык, так как старое прочтение устарело (вместо тела навыка)».
   The marker names the skill and its file and says the reading is stale and the skill is to be read again; the
   truth lives in the file. Rejected the same day, walked with the reader: in-place replacement with the new body
   (the record would hold only the stale body, the marker would never reach a compaction summary, and the tool
   result's provenance would be falsified), silent replacement (the model would not notice the instruction moved
   under it), and append-only (the stale copy would stand in the record forever and the reader's pull-outright
   word would be gone).
3. **Compaction carries the marker through; no machinery of the rules kind.** The reader's word of 2026-12-05:
   «Любое сжатие пронесет это через себя». The marker is short and is a duty, not data; the rules block needs the
   `session_before_compact`/`session_compact` carry because the text it carries is data, and the skill marker
   carries no body, so nothing is owed back at compaction.
4. **Scope: the skills whose text entered this session's context.** The reader's framing from the start: «текст
   этого навыка из контекста». A skill the session never loaded is watched by no one and costs nothing.
5. **Watches are released when the skill's text leaves the context and armed again at a further opening**, so the
   held watches equal the skills standing before the model. From the memory walk with the reader: the design holds
   metadata only - name, path and the reading's stamp per loaded skill; measured 2026-12-05: 18 `SKILL.md` files
   on this machine, 92 KB together, inotify bound 516 291; the widest body (14 801 characters) never enters memory.
6. **The pull is counted in the journal beside being written**, as the rules check counts its rewrites.

## Risks / Trade-offs

- [A request races the watch callback] → it carries the stale text for one request; the next request after the
  callback catches it. Accepted by the reader's word of 2026-12-05.
- [An opening through a tool the machine does not name is not seen] → the same bound `ruleSkillOpenCountingOf`
  already names (`SKILL_OPEN_FILE_TOOLS`); it is stated in the spec delta, not hidden.
- [The skill moves again after a re-read] → the same mechanism marks the new reading; the watch stays armed while
  the text stands.

## Migration Plan

The extension ships with the machine; a new pi process loads it. No state to migrate: the held state is per
session and starts empty.