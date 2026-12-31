#!/usr/bin/env bash
# Finds the browser extension of the repository whose version has no GitHub release yet. `make release`
# writes the version and its section of CHANGELOG.md, on a branch.
#
#   release-extension.sh find                  prints folder=<folder> and tag=<tag>, or nothing
#   release-extension.sh notes <folder> <tag>  prints the version's section
#   release-extension.sh updates <manifest.json> <tag> <file> <out>
#                                              for a manifest whose update_url is updates.json on a branch of
#                                              this repository: writes the new version, in <file> of the release,
#                                              to <out>, and prints branch=<branch>. Else it does nothing
#
# An extension is a folder with a package.json, a CHANGELOG.md and a .cz.toml, whose tag_format gives the
# tag. Needs gh, jq, Python 3.11 or newer and GITHUB_REPOSITORY.
set -euo pipefail

notes() {
  awk -v tag="$2" '$1 == "##" && $2 == tag { found = 1; next } found && /^## / { exit } found' "$1/CHANGELOG.md"
}

# The tag of a folder's version, and on lines of their own the tags it would have had before.
tags_of() {
  python3 - "$1" <<'PY'
import json, pathlib, string, sys, tomllib

folder = pathlib.Path(sys.argv[1])
version = json.loads((folder / "package.json").read_text())["version"]
settings = tomllib.loads((folder / ".cz.toml").read_text())["tool"]["commitizen"]
for form in [settings.get("tag_format", "$version"), *settings.get("legacy_tag_formats", [])]:
    print(string.Template(form).substitute(version=version))
PY
}

find_one() {
  local file folder tags tag released found=""
  while IFS= read -r file; do
    folder="$(dirname "$file")"
    if [[ ! -f "$folder/package.json" || ! -f "$folder/CHANGELOG.md" ]]; then continue; fi
    tags="$(tags_of "$folder")"
    released=""
    while IFS= read -r tag; do
      if gh release view "$tag" --repo "$GITHUB_REPOSITORY" </dev/null >/dev/null 2>&1; then released="$tag"; fi
    done <<<"$tags"
    if [[ -n "$released" ]]; then
      echo "$released is already released" >&2
      continue
    fi
    tag="${tags%%$'\n'*}"
    if [[ -z "$(notes "$folder" "$tag")" ]]; then
      echo "$folder/CHANGELOG.md has no section for $tag" >&2
      exit 1
    fi
    if [[ -n "$found" ]]; then
      echo "$tag waits: one extension is released at a time, so run this again" >&2
      continue
    fi
    found="$tag"
    printf 'folder=%s\ntag=%s\n' "$folder" "$tag"
  done < <(git ls-files -- ':(glob)**/.cz.toml')
}

updates() {
  local url prefix="https://raw.githubusercontent.com/$GITHUB_REPOSITORY/" branch
  url="$(jq -r '.browser_specific_settings.gecko.update_url // empty' "$1")"
  if [[ -z "$url" ]]; then return; fi
  branch="${url#"$prefix"}"
  branch="${branch%/updates.json}"
  if [[ "$url" != "$prefix$branch/updates.json" ]]; then
    echo "::warning::Installed copies look for updates at $url, which is not updates.json on a branch of this repository" >&2
    return
  fi
  jq --arg link "https://github.com/$GITHUB_REPOSITORY/releases/download/$2/$3" \
    '{addons: {(.browser_specific_settings.gecko.id): {updates: [{version, update_link: $link}]}}}' "$1" >"$4"
  echo "branch=$branch"
}

case "${1:-}" in
  find) find_one ;;
  notes) notes "$2" "$3" ;;
  updates) updates "$2" "$3" "$4" "$5" ;;
  *)
    echo "usage: release-extension.sh find | notes <folder> <tag> | updates <manifest.json> <tag> <file> <out>" >&2
    exit 2
    ;;
esac
