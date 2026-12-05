## MODIFIED Requirements

### Requirement: The installer leaves the harness's own tools callable from a script

The installer of this repository SHALL write and check the harness's tool-selection setting as a list whose entries only add or remove tools from the selection the harness carries by default, naming the script door it adds and the harness's own search calls the standing text names as additions, and SHALL NOT write a plain tool list that replaces that default selection. A tool the harness enables but does not declare to the model SHALL stay callable from a script.

#### Scenario: The install writes the tool selection over a home that names none

- **WHEN** the installer runs against an agent home whose settings carry no tool-selection setting
- **THEN** the settings hold a list whose every entry names the script door or one of the harness's own search calls as an addition, and the tool set the harness enables by default stays enabled

#### Scenario: A plain name that switched the harness's own tools off is named as wrong

- **WHEN** the installer's check runs over an agent home whose settings name the script door as a plain tool name
- **THEN** the check names that setting as standing wrong, and the install that follows replaces it with the list of additions

#### Scenario: A run calls a tool the model was not shown

- **WHEN** a script of a session in the script-only tool mode calls one of the tools the harness enables by default
- **THEN** that call is made and answered, and the request the run sends carries no declaration for that tool

#### Scenario: The standing text names a search call the settings left out

- **WHEN** the standing text names one of the harness's search calls and the settings the installer writes do not enable it
- **THEN** the installer's check names that setting as standing wrong, and the install that follows writes the additions list that carries it
