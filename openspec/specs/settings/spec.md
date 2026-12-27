# settings Specification

## Purpose

What the user can choose for new cards and for reaching Anki, and how it is kept.

## Requirements

### Requirement: The settings page
The settings SHALL be the default deck, note type and tags, the fields for the page's address and title, how the address is written, and Anki's address, time limit and key. The sidebar SHALL have a button that opens the page.

#### Scenario: Opened from the sidebar
- **WHEN** Settings is pressed
- **THEN** the settings page opens

#### Scenario: Chosen from Anki
- **WHEN** Anki can be reached
- **THEN** its decks and note types are offered

#### Scenario: Anki not reachable
- **WHEN** Anki cannot be reached
- **THEN** the page says so, and the rest can be edited

#### Scenario: Labelled
- **WHEN** the page is open
- **THEN** every control has a label

### Requirement: Saving
Settings SHALL be saved only when all are valid. Otherwise each problem SHALL be named.

#### Scenario: Saved
- **WHEN** valid settings are saved
- **THEN** they are there when the page is opened again

#### Scenario: Not valid
- **WHEN** a setting is wrong
- **THEN** nothing is saved, and the setting is named and marked

#### Scenario: Storage refuses
- **WHEN** the browser does not store them
- **THEN** the page says so

### Requirement: Fields for the source
Only the fields of the default note type SHALL be offered for the address and the title.

#### Scenario: Offered
- **WHEN** a note type is chosen
- **THEN** its fields are offered

#### Scenario: Note type changed
- **WHEN** the new note type lacks the chosen field
- **THEN** the choice is cleared

#### Scenario: Note type edited in Anki
- **WHEN** the field is gone from Anki when the page opens
- **THEN** the choice is dropped

### Requirement: Anki's address
The address SHALL be on this computer: `127.0.0.1` or `localhost`. Saving another port SHALL ask the browser for permission to reach it.

#### Scenario: Another computer
- **WHEN** an address elsewhere is saved
- **THEN** it is refused

#### Scenario: Another port
- **WHEN** an address with another port is saved
- **THEN** the browser asks for permission

#### Scenario: Permission refused
- **WHEN** the user refuses
- **THEN** the setting is kept, and the page says that it is not allowed yet

### Requirement: Reset
Resetting SHALL bring back the values Anklipper ships with, and keep the last deck and the pinned fields.

#### Scenario: Reset
- **WHEN** Reset to defaults is pressed
- **THEN** the settings are the shipped ones

#### Scenario: Remembered things stay
- **WHEN** the settings are reset
- **THEN** the next card still starts on the last deck

### Requirement: Stored settings never stop a card
A stored value that cannot be used SHALL be replaced by its default, and the others kept.

#### Scenario: One bad value
- **WHEN** one stored value is malformed
- **THEN** it has its default, and the rest are as stored

#### Scenario: All unreadable
- **WHEN** nothing stored makes sense
- **THEN** all have their defaults

### Requirement: Versions of the stored settings
Settings stored by an older version SHALL be brought up to date when read. What a newer version stored SHALL NOT be lost.

#### Scenario: Older
- **WHEN** settings without a version are read
- **THEN** they are brought to the current version, once

#### Scenario: Newer
- **WHEN** the settings were stored by a newer version
- **THEN** they are left as they are

#### Scenario: Unknown setting
- **WHEN** a stored setting is not known to this version, and the settings are saved or reset
- **THEN** it is still there
