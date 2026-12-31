#!/usr/bin/env bash
# What the checks need besides Node, pnpm and OpenSpec. The shared CI runs it before `make qa`.
set -euo pipefail

pipx install pre-commit==4.6.0
