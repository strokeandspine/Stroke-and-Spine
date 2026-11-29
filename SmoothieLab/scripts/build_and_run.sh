#!/usr/bin/env bash
# Generates the Xcode project, builds, runs the tests and launches Smoothie Lab in an iPhone simulator.
# Run on a Mac with Xcode installed:  ./scripts/build_and_run.sh   (optionally pass a simulator name)
set -euo pipefail
cd "$(dirname "$0")/.."

BUNDLE_ID="com.strokeandspine.smoothielab"
DERIVED="build/DerivedData"

if ! command -v xcodebuild >/dev/null; then
  echo "xcodebuild not found. Install Xcode from the App Store, then run: sudo xcode-select -s /Applications/Xcode.app" >&2
  exit 1
fi

if ! command -v xcodegen >/dev/null; then
  if command -v brew >/dev/null; then
    echo "==> Installing xcodegen"
    brew install xcodegen
  else
    echo "xcodegen not found and Homebrew isn't installed. Install Homebrew from https://brew.sh, then rerun." >&2
    exit 1
  fi
fi

echo "==> Generating SmoothieLab.xcodeproj"
xcodegen generate

# Pick a simulator: the name passed in, else the newest available iPhone.
SIM_NAME="${1:-}"
if [ -z "$SIM_NAME" ]; then
  SIM_NAME=$(xcrun simctl list devices available | grep -E '^\s+iPhone' | tail -1 | sed -E 's/^ +//; s/ \(.*//')
fi
if [ -z "$SIM_NAME" ]; then
  echo "No iPhone simulator found. Add one in Xcode > Settings > Components (iOS platform)." >&2
  exit 1
fi
SIM_ID=$(xcrun simctl list devices available | grep -F "    $SIM_NAME (" | tail -1 | grep -oE '[0-9A-F-]{36}')
echo "==> Using simulator: $SIM_NAME ($SIM_ID)"
DEST="platform=iOS Simulator,id=$SIM_ID"

echo "==> Building"
xcodebuild -project SmoothieLab.xcodeproj -scheme SmoothieLab -destination "$DEST" \
  -derivedDataPath "$DERIVED" build | (command -v xcpretty >/dev/null && xcpretty || cat)

echo "==> Running tests"
xcodebuild -project SmoothieLab.xcodeproj -scheme SmoothieLab -destination "$DEST" \
  -derivedDataPath "$DERIVED" test | (command -v xcpretty >/dev/null && xcpretty || cat)

echo "==> Launching in the simulator"
xcrun simctl boot "$SIM_ID" 2>/dev/null || true
open -a Simulator
APP="$DERIVED/Build/Products/Debug-iphonesimulator/SmoothieLab.app"
xcrun simctl install "$SIM_ID" "$APP"
xcrun simctl launch "$SIM_ID" "$BUNDLE_ID"
echo "==> Smoothie Lab is running on $SIM_NAME"
