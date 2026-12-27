# Add connection diagnostics

## Why

The sidebar names a cause and a fix when Anki cannot be reached, but only while a
card is being added or the lists are loading. A user with an unusual AnkiConnect
setup has no place to see what Anklipper is trying, and none to check again after
changing something. This is what was left of milestone 9.

## What Changes

- A diagnostics view, opened from the sidebar at any time: the address in use, the
  current cause with its fix, and AnkiConnect's version when it answers.
- **Check again** runs the check without a reload of the browser or of Anki.
- The view shows this installation's origin, to copy, with the entry for
  `webCorsOriginList`. The tested AnkiConnect does not need it; another version
  might.
- When AnkiConnect wants a key, the sidebar offers a button that opens the
  settings.

## Capabilities

### New Capabilities

- `connection-diagnostics`: seeing why Anki cannot be reached, and checking again.

### Modified Capabilities

None.

## Impact

`src/sidebar/` (a new component and view-model), `error-copy.ts`, and `OriginPort`,
which is already there. No new permission.
