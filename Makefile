# Developer tasks. Run `make help` to list them. They have the names they have
# in every repository; the commands are package.json's scripts. The Node and
# pnpm versions are pinned in .nvmrc and package.json.

SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c

BROWSER ?= firefox

# Extra vitest arguments, e.g. make test ARGS="src/sidebar"
ARGS ?=

include mk/common.mk

.PHONY: build dev fmt lint lint-fix preview qa setup sign test typecheck

# pnpm writes node_modules/.modules.yaml on every install, so it stands for
# "installed": the targets below install first when it is missing (a fresh
# checkout) or older than the lockfile or package.json (a pull that changed
# them). It is touched after, because a no-op install may leave it alone.
INSTALL := pnpm install --frozen-lockfile && touch node_modules/.modules.yaml
INSTALLED := node_modules/.modules.yaml

$(INSTALLED): pnpm-lock.yaml package.json
	$(INSTALL)

setup: ## Prepare a clone: the dependencies from pnpm-lock.yaml, and the git hooks
	$(INSTALL)
	pre-commit install --install-hooks

build: $(INSTALLED) ## Build for Firefox and Chrome into .output/
	pnpm build
	pnpm build:chrome

dev: $(INSTALLED) ## Run in a browser, reloading on change (BROWSER=firefox or chrome)
	pnpm $(if $(filter chrome,$(BROWSER)),dev:chrome,dev)

fmt: $(INSTALLED) ## Format the code
	pnpm format

lint: $(INSTALLED) ## Check the code and its formatting; changes no file
	pnpm format:check
	pnpm lint

lint-fix: $(INSTALLED) ## Apply ESLint's automatic fixes, then format
	pnpm lint --fix
	pnpm format

preview: $(INSTALLED) ## Show each state of the sidebar in a plain page, without a browser extension
	pnpm preview

qa: lint typecheck test test-hooks build ## Everything that must pass before a PR

sign: $(INSTALLED) ## Build for Firefox and sign it with Mozilla (see Releases in docs/developer-guide.md)
	pnpm run sign

test: $(INSTALLED) ## Run the tests (narrow with ARGS="<path>")
	pnpm test $(ARGS)

typecheck: $(INSTALLED) ## Check the types
	pnpm check
