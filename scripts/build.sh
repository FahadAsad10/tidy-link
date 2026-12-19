#!/usr/bin/env bash
# Builds the store zips:
#   dist/tidy-link-<version>.zip          Chrome Web Store and Microsoft Edge Add-ons
#   dist/tidy-link-firefox-<version>.zip  Firefox Add-ons (AMO)
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/check-manifest.mjs
VERSION=$(node -p "require('./extension/manifest.json').version")
mkdir -p dist
CHROME="dist/tidy-link-${VERSION}.zip"
FIREFOX="dist/tidy-link-firefox-${VERSION}.zip"
rm -f "$CHROME" "$FIREFOX"
(cd extension && zip -qr -X "../$CHROME" . -x 'icons/icon512.png' -x '*.DS_Store')

STAGE=$(mktemp -d)
cp -R extension/. "$STAGE/"
rm -f "$STAGE/icons/icon512.png" "$STAGE/offscreen.html" "$STAGE/offscreen.js"
node scripts/firefox-manifest.mjs "$STAGE/manifest.json"
(cd "$STAGE" && zip -qr -X "$OLDPWD/$FIREFOX" . -x '*.DS_Store')
rm -rf "$STAGE"

echo "Built $CHROME ($(du -h "$CHROME" | cut -f1)) and $FIREFOX ($(du -h "$FIREFOX" | cut -f1))"
