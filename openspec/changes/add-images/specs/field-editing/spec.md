## MODIFIED Requirements

### Requirement: Only safe markup

A field SHALL hold text, line breaks, the five formats and images, and nothing else, whatever its source. An image SHALL keep its file and its size, and no other attribute.

#### Scenario: Scripts and styles

- **WHEN** content with a script, a handler, a style or an embed reaches a field
- **THEN** none of it is kept

#### Scenario: Unknown tags

- **WHEN** content has a tag that is not allowed
- **THEN** the tag goes, and its text stays

#### Scenario: Captured text

- **WHEN** the captured text looks like markup
- **THEN** the card shows it as text

#### Scenario: Attributes of an image

- **WHEN** an image with a handler or a style reaches a field
- **THEN** the image stays, with its file and size only
