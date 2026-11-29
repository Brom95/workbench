## Why

The archived change a-moved-rule-is-handed-to-the-run-in-its-own-words put a moved rule into the session already running in the rule's own words. Its record names one thing it did not check: the rewrite logs the part of the request it touched as the message part, and whether that part is the text the provider sends as instructions - rather than a message inside the conversation - was never measured. A rule written into the wrong part of a request is a rule the model is never told.

## What Changes

- A standing measure runs one live session in a scratch agent home, moves a rule while the run is in flight, and reads two separate things: whether the text the session sends next carries the moved rule **as instructions**, and whether the model names the rule it was given.
- The reading names where the standing rules sit in the request for the endpoint this machine uses, read from the harness code and from the live session rather than assumed.
- No new behaviour is added to the extension: this change measures the path the earlier change built.

## Capabilities

### Modified Capabilities

- `rules-reach-a-running-session`: what a running session is handed when the standing rules move gains the requirement that the path is measured in the request the run actually sends.

## Impact

- `measure/rules-mid-run-probe.mjs` and `measure/rules-mid-run-probe.extension.mjs` - the live reading.
- `openspec/specs/rules-reach-a-running-session/spec.md` - the capability the archived change created.