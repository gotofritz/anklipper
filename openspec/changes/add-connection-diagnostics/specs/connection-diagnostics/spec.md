## Purpose

Seeing why Anki cannot be reached, how to fix it, and whether the fix worked.

## ADDED Requirements

### Requirement: Diagnostics view

The sidebar SHALL offer a view with the address in use, the current cause and its
fix, and AnkiConnect's version when it answers.

#### Scenario: Anki answers

- **WHEN** the view is opened and Anki answers
- **THEN** it shows the address and AnkiConnect's version

#### Scenario: Anki does not answer

- **WHEN** the view is opened and Anki cannot be reached
- **THEN** it shows the address, the cause and that cause's fix

#### Scenario: Key never shown

- **WHEN** a key is set and the view is opened
- **THEN** it says that a key is set, and does not show it

### Requirement: Checking again

The view SHALL check again on request, without a reload, and keep the open card.

#### Scenario: Fixed meanwhile

- **WHEN** the cause was fixed and the user checks again
- **THEN** the view shows that Anki answers, and the card is as it was

### Requirement: Manual entry for AnkiConnect

The view SHALL show this installation's own origin, to copy, as the entry to add to
`webCorsOriginList`. It SHALL NOT suggest `"*"`.

#### Scenario: Origin of this installation

- **WHEN** the user opens the manual entry
- **THEN** it holds the running installation's origin, which can be copied

#### Scenario: No wildcard

- **WHEN** any guidance is shown
- **THEN** `"*"` is not in it

### Requirement: The way to the key

When AnkiConnect wants a key, the sidebar SHALL offer a button that opens the
settings.

#### Scenario: Key required

- **WHEN** the cause is a missing or wrong key
- **THEN** the sidebar offers a button that opens the settings page
