# Tasks

## 1. A shell call with no stop time gets the bound


- [ ] 1.1 A shell call with no stop time gets the bound
  Verify: a test that fires the tool-call event over a shell call naming no timeout is red until the input carries 120 seconds and the journal names the call it bounded
- [ ] 1.2 A call that names its own bound is left alone
  Verify: a test firing the same event over a call that names 300 seconds is red when the handler rewrites it to the bound
- [ ] 1.3 The bound is read from one setting and said in the journal
  Verify: a test with WORKBENCH_SHELL_BOUND_SECONDS set to 30 bounds a call at 30 seconds, and the journal line names the setting and the value; removing the setting leaves 120