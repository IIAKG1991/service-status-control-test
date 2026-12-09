#!/usr/bin/env bash
# Operator only: after QA, head CI, merge tree equality and Workers Free preflight.
set -euo pipefail
archive=${1:?accepted archive}
digest=${2:?independently approved SHA256}
name=${3:?approved Worker name}
[[ $digest =~ ^[0-9a-f]{64}$ && $name =~ ^[a-z0-9][a-z0-9-]*$ ]]
[[ ${CONFIRM_RELEASE:-} == "$name:$digest" ]]
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -- "$archive" "$tmp/status.tar.gz"
cd "$tmp"
printf '%s  status.tar.gz\n' "$digest" | sha256sum -c -
tar -xOzf status.tar.gz worker.mjs > worker.mjs
# Existing operator CLI/configuration; no build, install or repository auto-discovery.
printf '{"name":"%s","main":"worker.mjs","compatibility_date":"2026-12-09","keep_vars":true}\n' "$name" > wrangler.json
wrangler deploy --config wrangler.json --no-bundle
