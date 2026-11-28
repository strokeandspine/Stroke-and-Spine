#!/usr/bin/env bash
# Wraps sleep-app/sleep-compass.html (page body) into a standalone sleep-app/index.html.
set -euo pipefail
cd "$(dirname "$0")/../sleep-app"
{
  printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
  printf '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  printf '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="theme-color" content="#0d1721">\n'
  printf '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}[hidden]{display:none!important}</style>\n'
  printf '</head>\n<body>\n'
  cat sleep-compass.html
  printf '\n</body>\n</html>\n'
} > index.html
echo "Built sleep-app/index.html"
