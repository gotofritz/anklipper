# Design

## Context

`AnkiClient`'s probe already answers with a cause or with the version, and
`error-copy.ts` has the words for each cause. `describeAnkiConnection` says what
may be shown: the address, and whether a key is set. This change shows them.

## Decisions

- **The view reuses `error-copy.ts`.** A second set of words would drift.
- **The manual entry is offered in the view, never as the first thing to try.** On
  the tested version it fixes nothing, so it must not be shown as the cause.
- **No handshake.** `requestPermission` stays out: see `docs/design.md`.
- **`"*"` is never shown** as a value for the list. It would let any site drive
  the collection.

## Risks

- A version of AnkiConnect that does refuse the origin has not been seen. Before
  building the manual entry, check with the current version whether it can matter
  at all, and drop it from this change if not.
