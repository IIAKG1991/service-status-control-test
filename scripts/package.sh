#!/usr/bin/env bash
set -euo pipefail
out=${1:?output directory required}
mkdir -p "$out"
tar --format=ustar --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=0644 -cf - local.mjs worker.mjs | gzip -n > "$out/status.tar.gz"
(cd "$out" && sha256sum status.tar.gz > status.sha256)
