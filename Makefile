# Developer tasks. Run `make help` to list them. They have the names they have
# in every repository; the commands are package.json's scripts. The Node and
# pnpm versions are pinned in .nvmrc and package.json.

SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c

BROWSER ?= firefox

include mk/common.mk
include mk/typescript.mk

.PHONY: build dev hooks preview scenarios sign zip

# adds to the shared qa
qa: build hooks

build: $(INSTALLED) ## Build for Firefox and Chrome into .output/
	pnpm build
	pnpm build:chrome

dev: $(INSTALLED) ## Run in a browser, reloading on change (BROWSER=firefox or chrome)
	pnpm $(if $(filter chrome,$(BROWSER)),dev:chrome,dev)

# Those of qa itself run on their own.
hooks: $(INSTALLED) ## Run the pre-commit hooks that are not part of qa on every file (needs pre-commit)
	SKIP=prettier,eslint,vitest pre-commit run --all-files

preview: $(INSTALLED) ## Show each state of the sidebar in a plain page, without a browser extension
	pnpm preview

scenarios: $(INSTALLED) ## Check the specs, and that each scenario has a test (part of test)
	pnpm test tests/specs

sign: $(INSTALLED) ## Build for Firefox and sign it with Mozilla (see Releases in docs/developer-guide.md)
	pnpm run sign

zip: $(INSTALLED) ## Build for Firefox and zip it and its sources into .output/, as a release does
	pnpm build
