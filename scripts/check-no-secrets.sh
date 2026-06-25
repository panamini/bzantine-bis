#!/usr/bin/env bash
set -euo pipefail

if grep -RInE '(sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA|EC|OPENSSH|PRIVATE) KEY-----)' \
  --exclude-dir=node_modules --exclude-dir=.git --exclude=package-lock.json .; then
  echo "Potential secret found." >&2
  exit 1
fi

echo "No common secret patterns found."
