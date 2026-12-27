# AGENTS.md

Read these first. They apply here, and frip manages them: don't edit them in
this repository.

@.agents/rules/common.md
@.agents/rules/tdd.md
@.agents/rules/openspec.md
@.agents/rules/typescript.md

## Architecture

A browser extension that makes Anki cards from text selected on a page, through
a local AnkiConnect. Firefox first; Chrome is kept building. WXT, Svelte 5,
strict TypeScript, Vitest.

```text
src/core/          CardDraft, card generation, settings schema, and the ports; imports nothing
src/anki/          the AnkiConnect adapter: the only code that knows its protocol
src/platform/      the only code that calls browser.*
src/messaging/     typed messages between the contexts
src/manifest/      the permissions and identity we declare
src/background/, src/content/     the background and page contexts
src/sidebar/, src/options/        Svelte UI and its view models
src/entrypoints/   mounts and wires; no behaviour
```

Easy to break, and not obvious from any one file:

- **Ports and adapters.** Generation and the UI depend on interfaces, never on
  AnkiConnect or `browser.*`. Every port has an in-memory fake, which the tests
  run against. ESLint checks the imports.
- **`CardDraft` is the only contract** between generation, the editor and
  AnkiConnect. It holds no UI state and no browser object. The model, not the
  editor, decides what happens to entered content when the note type changes.
- **Cloze is a kind of note type, not another model.** Its markup is string work
  in `src/core/`, never in a Svelte handler.
- **Failures are typed results**, never a boolean or a bare throw. Each cause of
  "Anki is not available" has its own fix, so the adapter tells them apart.
- **Permissions have a ceiling**: `contextMenus`, `storage`, `activeTab`,
  `scripting`, the sidebar's own, the host `http://127.0.0.1:8765/*`, and as
  optional hosts `http://127.0.0.1/*` and `http://localhost/*`. Never
  `<all_urls>`. A new one is justified in its proposal first.
- **On Firefox a declared host permission is not granted at install.** Check it
  at run time, and ask for it from a user gesture.
- **The extension's identity is pinned, and its origin read at run time**
  (`runtime.getURL("")`), never hardcoded: Firefox makes a new one for each
  installation.
- **Never suggest `"*"` in `webCorsOriginList`**: any site the user visits could
  then drive their collection.
- **Selected text is private.** It goes only to the local Anki, unless the user
  turns on a feature that says what leaves the browser. Page content, cards and
  the `apiKey` are never logged.

`docs/initial-context.md` has the design of each part, and is long. Find the
section with `grep -n '^#' docs/initial-context.md`, and read only what your
change touches. Update it, and this section, before merging a change to the
architecture, boundaries, messaging, card model, AnkiConnect or permissions.

## Plans

- `docs/plans/00-plan.md` is the index: the milestones, and the pinned
  decisions. Do not open a pinned decision again without saying so, and
  recording it there.
- The other files in `docs/plans/` are the milestones from before OpenSpec that
  are not built yet. Read only the one you work on, and revise it against what
  was built since. A new change goes through OpenSpec.
- A finished plan moves to `docs/archive/` in the same PR, under the same name,
  with an "As built" section at the top. Its number is what links a changelog
  entry to it.

## Releases

Pull requests are squash-merged, so the title is the only commit that reaches
`main`. release-please reads it for the version and for `CHANGELOG.md`, which
nobody edits by hand.

- A milestone's PR is titled `feat(mN): <what shipped>`, where `m3` stands for
  `docs/archive/03-*.md`, and its description opens with an absolute link to
  that plan.
- There is no `milestone` commit type.

`docs/developer-guide.md` has the rest, under its release sections.

## Only here

- `README.md` is for people who use Anki and do not write software: plain
  language, no build steps, and nothing that is not built yet.
  `docs/developer-guide.md` is for people who build it. Update them when a
  change shows there. Scripts and versions stay in `package.json` and the files
  that pin them: point there.
- Accessible controls and labels, and tests of what the user sees.
- `make qa` also builds for both browsers. The pre-commit hooks run in CI too.
  Generated files and the ones frip writes are excluded from the formatters.
- frip manages `mk/`, `infra/` except `main.tf` and `imports.tf`, and the
  workflows `audit-javascript.yml`, `pr-title.yml` and `terraform.yml`: don't
  edit them here. This repository's own make targets go in `Makefile`.
- The repository's settings are in `infra/main.tf` (Terraform): change them
  there, not on GitHub. A PR that touches it gets a plan, and the merge to
  `main` applies it.
