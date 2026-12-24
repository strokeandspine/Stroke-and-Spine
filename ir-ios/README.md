# IR Atlas for iPhone and iPad

A native SwiftUI shell around the offline IR Atlas web app in [`../ir-app`](../ir-app). Every build copies the web app into the bundle and serves it from a private `iratlas://` URL inside a `WKWebView`, so:

- the app works fully offline, fonts included;
- saved items and recently viewed items persist (in `localStorage` under the app's own origin);
- **Copy** on a calculator result goes to the iOS clipboard through a native bridge, with a haptic tap;
- swipe-back navigation works, and web, mail and phone links open in the system apps;
- iPad gets the two-pane layout in every orientation.

You never edit HTML here: change `ir-app/`, rebuild, and the app picks it up.

## Build and run (on a Mac)

```sh
brew install xcodegen
cd ir-ios
xcodegen generate
open IRAtlas.xcodeproj
```

Choose the **IRAtlas** scheme and an iPhone or iPad simulator, then press Run. To run on your own device, select your team under *Signing & Capabilities*. The bundle ID is `com.strokeandspine.iratlas`; change it if that ID is taken in your developer account.

Command-line build and tests:

```sh
xcodebuild -project IRAtlas.xcodeproj -scheme IRAtlas \
  -destination 'platform=iOS Simulator,name=iPhone 16' CODE_SIGNING_ALLOWED=NO test
```

## Continuous integration

`.github/workflows/ir-atlas.yml` runs the web app's test suite and then builds the iOS app and runs its unit tests on a macOS simulator. It runs on every push that touches `ir-app/`, `ir-ios/` or the workflow file.

## Files

| File | Purpose |
| --- | --- |
| `project.yml` | XcodeGen spec (iOS 16+, iPhone and iPad). Bundles `../ir-app` as a folder resource. |
| `IRAtlas/IRAtlasApp.swift` | App entry point. |
| `IRAtlas/AtlasWebView.swift` | `WKWebView` host, link policy and clipboard bridge. |
| `IRAtlas/BundleSchemeHandler.swift` | Serves bundled files over `iratlas://app/`. It only serves files inside the bundled folder. |
| `IRAtlas/Assets.xcassets` | App icon (1024 px, no alpha), accent and launch colours (light and dark). |
| `IRAtlasTests/` | Checks that every script the page loads is in the bundle, plus the MIME mapping. |

## App Store

**[`APP_STORE.md`](APP_STORE.md)** is the step-by-step submission kit: bundle ID, App Store Connect fields, listing text, privacy answers, review notes and a one-click TestFlight upload from GitHub Actions (`.github/workflows/ir-atlas-release.yml`). Screenshots are in `AppStore/screenshots/`.

The iOS build leaves out the four drug and radiopharmaceutical dose calculators (thrombolytic, heparin, maximum contrast dose, Y-90) because of App Store guideline 1.4.2. `app.js` drops calculators marked `dosing: true` when it runs inside the app.
