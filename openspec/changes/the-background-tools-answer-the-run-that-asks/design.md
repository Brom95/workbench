# Design

## Decision 1: the answer goes through the envelope this unit already uses

`textResult(text, details)` is what every other tool of this unit answers with and what the harness has text in. The
three background asks build their sentences already; only the envelope is wrong. They call `textResult` instead of
returning `{ text, details }`. No new envelope is invented beside it.

## Decision 2: the queue hands a script the shapes a script writes

The queue keeps its own implementations - a background script is not run through the session's codemode tool, where
a call started there is cancelled when that script answers. What changes is their surface: `bash` takes
`{ command, timeout }` and answers `{ output, exit_code }` with the command's stderr kept inside `output` under the
same `[stderr]` marker the session's shell tool uses; `read` takes `{ path }` and answers the file's text; `write`
takes `{ path, content }` and answers a line saying what it wrote. The positional signatures that today throw are
gone rather than kept beside the object ones, so one way to call each name exists.

## Decision 3: the handed set stays the three names

A background script does not reach the session's whole tool surface - the spec's scenario for a name the queue does
not hand is kept as it stands, and the refusal naming the asked-for tool stays.

## Options the explore left, and what was rejected

- Run the queued script through the session's own codemode tool so it gets every tool: rejected, measured in row 1.1
  of the-workbench-runs-background-work-and-reports-its-ends and quoted in docs/codemode.md line 18 - a call started
  there is cancelled when that script answers, which is the whole point of the queue.
- Give the three tools a second, background-specific answer envelope: rejected, it would put a second shape in the
  same unit and the guard that reads catalog and declaration agreement would have to price two envelopes.