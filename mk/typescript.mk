# Shared by every TypeScript project that uses pnpm. Managed by frip: change it
# only in a pull request of its own, then run `frip adopt make typescript --pr`.
# A repository's own targets go in its Makefile.
#
# The targets run package.json's scripts, which have to be there: format,
# format:check, lint, check (the types) and test. What builds the project is its
# own: add it with a line such as `qa: build`.
#
# Settings, given in the Makefile above the include line:
#   AUDIT_LEVEL   the least severe vulnerability audit fails for: low,
#                 moderate, high (unless set) or critical
#   RELEASE_PREFIX  what .cz.toml's tag_format has before the version, for release:
#                 v unless set

.PHONY: setup fmt lint lint-fix typecheck test audit release qa

# pnpm writes node_modules/.modules.yaml on every install, so it stands for
# "installed": the targets below install first when it is missing (a fresh
# checkout) or older than the lockfile or package.json (a pull that changed
# them). It is touched after, because a no-op install may leave it alone.
INSTALL := pnpm install --frozen-lockfile && touch node_modules/.modules.yaml
INSTALLED := node_modules/.modules.yaml

$(INSTALLED): pnpm-lock.yaml package.json
	$(INSTALL)

setup: ## Prepare a clone: the dependencies from pnpm-lock.yaml, and the git hooks if there are any
	$(INSTALL)
	@if [ -f .pre-commit-config.yaml ]; then pre-commit install --install-hooks; fi

fmt: $(INSTALLED) ## Format the code
	pnpm format

lint: $(INSTALLED) ## Check the code and its formatting; changes no file
	pnpm format:check
	pnpm lint

lint-fix: $(INSTALLED) ## Apply ESLint's automatic fixes, then format
	pnpm lint --fix
	pnpm format

typecheck: $(INSTALLED) ## Check the types
	pnpm check

# Extra test arguments, e.g. make test ARGS="src/sidebar"
ARGS ?=

test: $(INSTALLED) ## Run the tests (narrow with ARGS="<path>")
	pnpm test $(ARGS)

# Not part of qa: its answer changes when a vulnerability is published.
AUDIT_LEVEL ?= high

audit: ## Check the locked packages for known vulnerabilities (needs jq)
	@AUDIT_LEVEL=$(AUDIT_LEVEL) bash mk/typescript/audit.sh

# No recipe here, so a repository can add its own checks: `qa: build`.
qa: lint typecheck test ## Everything that must pass before a PR; changes no file

RELEASE_PREFIX ?= v
CZ := uvx --from commitizen==4.20.1 cz

# Pushes nothing. The shared release workflow publishes the version after the merge.
release: ## Start a release branch: bump the version and CHANGELOG.md from the commits since the last tag (needs uv and .cz.toml)
	git diff --quiet HEAD || { echo "Commit or stash your changes first" >&2; exit 1; }
	git fetch origin main --tags
	git switch --detach origin/main
	set -e; next=$$($(CZ) bump --get-next --yes); \
	git switch -c chore-release-$(RELEASE_PREFIX)$$next; \
	$(CZ) bump --version-files-only --yes; \
	git add package.json CHANGELOG.md; \
	git commit -m "chore(release): $(RELEASE_PREFIX)$$next"; \
	echo "Push chore-release-$(RELEASE_PREFIX)$$next and open a PR; CI publishes $(RELEASE_PREFIX)$$next when it merges."
