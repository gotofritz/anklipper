# anki-connection Specification

## Purpose

Reaching the user's own Anki, and telling them why when that fails.

## Requirements

### Requirement: Causes
Each reason for not reaching Anki SHALL be told apart and shown with its own fix.

#### Scenario: Anki closed
- **WHEN** nothing answers
- **THEN** the cause is that Anki is not running

#### Scenario: Add-on missing
- **WHEN** something answers that is not AnkiConnect
- **THEN** the cause is that the add-on is missing

#### Scenario: No reply in time
- **WHEN** Anki accepts the connection and never answers
- **THEN** the wait ends, and the cause is the time limit

#### Scenario: Key needed
- **WHEN** AnkiConnect wants a key
- **THEN** the cause is the missing or wrong key

#### Scenario: Refused by Anki
- **WHEN** Anki answers with an error of its own
- **THEN** its words are shown

#### Scenario: Strange reply
- **WHEN** a reply does not have the expected form
- **THEN** it is an error, and is not used

#### Scenario: Each with its fix
- **WHEN** any of these causes is shown
- **THEN** it comes with its own next step

### Requirement: The browser's permission
Without the browser's permission to reach Anki's address, nothing SHALL be sent, and the sidebar SHALL offer a button that asks for it.

#### Scenario: Not granted
- **WHEN** the permission is missing
- **THEN** no request is made, and the button that asks is shown in place of Try again

#### Scenario: Granted
- **WHEN** the user allows it
- **THEN** the card is added

#### Scenario: Declined
- **WHEN** the user declines
- **THEN** the button stays

#### Scenario: Other causes
- **WHEN** the cause is another one
- **THEN** Try again is offered

### Requirement: Settings take effect at once
Each request SHALL use the address, the time limit and the key that are stored at that moment.

#### Scenario: Changed while open
- **WHEN** the address is changed while the sidebar is open
- **THEN** the next request goes to the new one

#### Scenario: Key set
- **WHEN** a key is set
- **THEN** every request carries it

#### Scenario: No key
- **WHEN** no key is set
- **THEN** none is sent
