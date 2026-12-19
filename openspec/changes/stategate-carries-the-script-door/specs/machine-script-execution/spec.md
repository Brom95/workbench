# machine-script-execution Specification

## REMOVED Requirements

### Requirement: A script call that never started is answered with the shape that broke

**Reason**: the advice answers a script call at the result boundary and travels with the door's advices into pi-stategate.
**Migration**: stands under pi-stategate-script-door as "A script call that never started is answered with the shape that broke".

### Requirement: A call refused for its argument shape is answered with the accepted shape

**Reason**: the advice reads the refused call of a script and travels with the door into pi-stategate.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: A tool name the process does not report is answered with the finding result

**Reason**: the advice answers a script's misfire and travels with the door; where the process reports no finding tool it degrades, which the moved requirement states.
**Migration**: stands under pi-stategate-script-door as "A tool name the process does not report is answered with the finding result", with the degraded shape named as a scenario.
