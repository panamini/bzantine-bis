#!/usr/bin/env bash
set -euo pipefail

if grep -RInE 'segment|amplitude|mixpanel|google-analytics' \
  --exclude-dir=node_modules --exclude-dir=.git --exclude=package-lock.json package.json apps shared services; then
  echo "Potential tracking SDK reference found." >&2
  exit 1
fi

if grep -RInE 'latitude|longitude' services/web-push/src | grep -v 'coordinateKeys' | grep -v 'coordinates' | grep -v 'must not contain raw coordinates'; then
  echo "Review coordinate handling in push service." >&2
  exit 1
fi

echo "Privacy checks passed."
