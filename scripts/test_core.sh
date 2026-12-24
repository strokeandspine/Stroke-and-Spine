#!/usr/bin/env bash
# Compiles SpineCare/Core and runs SpineCareTests without Xcode, using a throwaway
# Swift package. Works on macOS or Linux with Swift 5.9+.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PKG="$(mktemp -d)"
trap 'rm -rf "$PKG"' EXIT
mkdir -p "$PKG/Sources/SpineCare" "$PKG/Tests/SpineCareTests"
ln -s "$ROOT"/SpineCare/Core/*.swift "$PKG/Sources/SpineCare/"
ln -s "$ROOT"/SpineCareTests/*.swift "$PKG/Tests/SpineCareTests/"
cat > "$PKG/Package.swift" <<'SWIFT'
// swift-tools-version:5.9
import PackageDescription
let package = Package(name: "SpineCare",
  targets: [.target(name: "SpineCare"), .testTarget(name: "SpineCareTests", dependencies: ["SpineCare"])])
SWIFT
cd "$PKG" && swift test
