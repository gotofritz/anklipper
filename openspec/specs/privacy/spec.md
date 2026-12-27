# privacy Specification

## Purpose

What Anklipper may reach, what it keeps, and what it never writes out.

## Requirements

### Requirement: Only this computer
Page text and cards SHALL go to Anki on this computer and nowhere else.

#### Scenario: Hosts in the manifest
- **WHEN** the add-on is built
- **THEN** it asks for AnkiConnect's address, and offers other addresses on this computer only

#### Scenario: Stored address elsewhere
- **WHEN** a stored address is not on this computer
- **THEN** the default address is used

### Requirement: Few permissions
The add-on SHALL ask for `activeTab`, `scripting`, `contextMenus` and `storage`, for Chrome's own sidebar permission, and never for every site.

#### Scenario: Firefox
- **WHEN** it is built for Firefox
- **THEN** it has exactly these permissions

#### Scenario: Chrome
- **WHEN** it is built for Chrome
- **THEN** it has these and the sidebar's

#### Scenario: Every site
- **WHEN** the permissions are read
- **THEN** none covers every site

### Requirement: The key
AnkiConnect's key SHALL NOT appear on the screen, in a message or in a diagnostic.

#### Scenario: On the settings page
- **WHEN** a key is set
- **THEN** it is not shown as text

#### Scenario: In errors
- **WHEN** a request with a key fails
- **THEN** no message contains the key

### Requirement: Reports hold no page content
A report of what a capture did SHALL NOT contain the text or the page.

#### Scenario: Report
- **WHEN** a capture is reported
- **THEN** the report has only its kind and Anklipper's own messages

### Requirement: One identity
The add-on's identity SHALL stay the same across reloads and updates, and its origin SHALL be read from the running installation.

#### Scenario: Pinned
- **WHEN** it is built
- **THEN** the identity is the same for each build

#### Scenario: Origin
- **WHEN** two installations have different origins
- **THEN** each reports its own
