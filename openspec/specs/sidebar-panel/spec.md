# sidebar-panel Specification

## Purpose

The frame around the card: the state of Anklipper, its name and version, and what shows without a card.

## Requirements

### Requirement: State
The sidebar SHALL show whether Anklipper's background was not asked yet, answered, or could not be reached.

#### Scenario: Not asked yet
- **WHEN** the background has not answered
- **THEN** the state is unchecked

#### Scenario: Answered
- **WHEN** it answered
- **THEN** the state is connected

#### Scenario: Not reachable
- **WHEN** it cannot be reached
- **THEN** the sidebar says so

### Requirement: Without a card
The sidebar SHALL say when nothing was captured yet, and when a stored card cannot be read.

#### Scenario: Nothing captured
- **WHEN** there is no card
- **THEN** the sidebar says so

#### Scenario: Unreadable card
- **WHEN** the stored card cannot be read
- **THEN** the sidebar says so

### Requirement: Name and version
The sidebar SHALL show Anklipper's name and version.

#### Scenario: Version
- **WHEN** the sidebar is open
- **THEN** it shows the version that is installed

### Requirement: Looks the same offline
The fonts SHALL be part of the add-on.

#### Scenario: Fonts
- **WHEN** the sidebar is shown
- **THEN** its fonts come from the add-on's own files
