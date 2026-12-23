#!/usr/bin/env bash
# Copy the IR Atlas web app into the website so Cloudflare serves it at /ir/.
# Usage: scripts/sync_ir_atlas.sh   (then commit website/ir and deploy as usual)
set -euo pipefail
cd "$(dirname "$0")/.."
node ir-app/tests/run.mjs
rm -rf website/ir
mkdir -p website/ir
cp -R ir-app/index.html ir-app/styles.css ir-app/sw.js ir-app/manifest.webmanifest ir-app/icon.svg ir-app/js ir-app/fonts website/ir/
echo "Copied IR Atlas to website/ir/ ($(find website/ir -type f | wc -l | tr -d ' ') files)."
