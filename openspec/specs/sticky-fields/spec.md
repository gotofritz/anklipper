# sticky-fields Specification

## Purpose

Pinned fields, which keep their content for the next card.

## Requirements

### Requirement: Pinning a field
A field SHALL be pinned and unpinned with its own button, for that note type only.

#### Scenario: Pinned
- **WHEN** the pin is pressed
- **THEN** the field shows that it is pinned

#### Scenario: Unpinned
- **WHEN** the pin is pressed again
- **THEN** the field is no longer pinned

#### Scenario: Other note types
- **WHEN** another note type has a field of the same name
- **THEN** it is not pinned

### Requirement: The next card
The next card of that note type SHALL start with what a pinned field held when the last card was added, unless the field already has content.

#### Scenario: Carried over
- **WHEN** a card with a pinned field is added, and text is captured
- **THEN** the new card has the content, and nothing from fields that are not pinned

#### Scenario: Field already filled
- **WHEN** the capture filled the pinned field
- **THEN** the captured text stays

#### Scenario: Empty
- **WHEN** a field is pinned while empty
- **THEN** it stays pinned
