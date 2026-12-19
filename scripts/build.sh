#!/usr/bin/env bash
# Packs extension/ into dist/tidy-link-<version>.zip, ready to upload to the Chrome Web Store.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/check-manifest.mjs
VERSION=$(node -p "require('./extension/manifest.json').version")
mkdir -p dist
OUT="dist/tidy-link-${VERSION}.zip"
rm -f "$OUT"
(cd extension && zip -qr -X "../$OUT" . -x 'icons/icon512.png' -x '*.DS_Store')
echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
