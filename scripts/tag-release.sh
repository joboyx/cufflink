#!/usr/bin/env bash
# Tag the checked-out main commit with the next free vX.Y.Z and push the tag.
#
# Usage: scripts/tag-release.sh [--no-push]   (from a full clone whose origin is the repository)
#
# The script prints the version on stdout and nothing else. It prints nothing
# when it skips. Progress and git output go to stderr.
#
# - Skip (exit 0) when HEAD already has a `v*` tag.
# - Start from the version in package.json and bump the patch until
#   `v<version>` is not a tag, local or on origin. So package.json holds the
#   base version: a pull request that raises it releases that version, and
#   patch releases do not change it.
# - Make the annotated tag `v<version>` as github-actions[bot]. Unless
#   --no-push, push the tag. The script never commits: main is protected, and
#   the release builds the zip with the tag version set in package.json.
set -euo pipefail

push=1
case "${1:-}" in
  "") ;;
  --no-push) push=0 ;;
  *)
    echo 'usage: scripts/tag-release.sh [--no-push]' >&2
    exit 2
    ;;
esac

# Keep stdout for the chosen version.
exec 3>&1 1>&2

cd "$(git rev-parse --show-toplevel)"
git fetch --tags origin

head_tags=$(git tag --points-at HEAD --list 'v*')
if [[ -n "$head_tags" ]]; then
  echo "skip: HEAD is already tagged ${head_tags//$'\n'/ }"
  exit 0
fi

base=$(node -p 'require(process.argv[1]).version' "$PWD/package.json")
if [[ ! "$base" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "package.json version is not X.Y.Z: $base" >&2
  exit 1
fi

version="$base"
while git rev-parse -q --verify "refs/tags/v${version}" >/dev/null; do
  echo "tag v${version} is taken"
  IFS=. read -r major minor patch <<<"$version"
  version="${major}.${minor}.$((patch + 1))"
done

# The bot identity goes on the command, so the clone's config stays as it was.
git -c "user.name=github-actions[bot]" -c "user.email=41898282+github-actions[bot]@users.noreply.github.com" \
  tag -a "v${version}" -m "v${version}"
if ((push)); then
  git push --atomic origin "v${version}"
fi
echo "$version" >&3
