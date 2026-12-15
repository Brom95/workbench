# The tools a run works through

The machine runs in `codemode-only` by default - the script door and the finding tools stand for the run, and the
plain tool surface does not. The harness's mode decides which surface a session receives.

- `codemode` - the script door: every piece of work arrives through a call the script writes. Its own description
  carries the call shape and the two names the standing text names.
- `find_tool` - the finding door for a tool the session was not shown: it answers up to three tools that fit the
  work, or says that none fits.
- `openspec` - one tool whose `action` carries every read (changes, rows, status, linked, spec, validate,
  doctor), every write (artifact, row, requirement), the work record (close, next, state, ready, note, block,
  unblock, goal, approve), the change lifecycle (new, archive) and the install and root questions (installed,
  update, stores, templates, init).
- `agent_files` - the machine-wide agent surface - the extension files, the skills and the rules file a session
  runs on - read out of the installers' own records.
- `agent_rules` - the one channel through which a run writes a rule at the reader's word.
- `python` - an inline call.
- `bg_start`, `bg_status`, `bg_take`, `bg_stop` - the background tools for a step that outlives one turn.
