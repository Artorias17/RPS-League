#!/usr/bin/env bash
# Sets "changed" if the app in $1 needs building, and "publish" if this is also a push.
# An unchanged app keeps its existing image. If $BASE is unknown, git fails and it builds.
set -e

# Changes to the app, or to how apps are built
paths=(
  "$1"
  .github/workflows/docker.yml
  .github/scripts/check-changes.sh
)

if git diff --quiet "$BASE" HEAD -- "${paths[@]}"; then
  exit 0
fi

echo "changed=true" >>"$GITHUB_OUTPUT"

if [ "$GITHUB_EVENT_NAME" = push ]; then
  echo "publish=true" >>"$GITHUB_OUTPUT"
fi
