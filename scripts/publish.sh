#!/usr/bin/env bash
# Publish the built site without switching branches or changing the source index.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
test -f dist/index.html && test -f dist/zh/index.html && test -f dist/.nojekyll || exit 1
ref=refs/heads/gh-pages
previous=$(git ls-remote --heads origin "$ref")
parents=()
if [[ -n "$previous" ]]; then
  git fetch --no-tags origin "$ref"
  parents=(-p "$(git rev-parse FETCH_HEAD)")
fi
scratch=$(mktemp -d)
trap 'rm -f "$scratch/index" && rmdir "$scratch"' EXIT
export GIT_INDEX_FILE="$scratch/index"
git --work-tree="$PWD/dist" add -f --all
tree=$(git write-tree)
revision=$(git rev-parse --short HEAD)
commit=$(git commit-tree "$tree" "${parents[@]}" -m "Publish $revision")
git push origin "$commit:$ref"
