# Smoothie Lab — Healthy Smoothie Recipes (iPhone)

An iPhone app with 48 flavorful, high-protein smoothie recipes organized by goal. Every recipe shows calories, protein, carbs, fat, fiber, net carbs, sugars and added sugar, with the macro split shown as a bar. Recipes are built mostly from whole foods, with protein powders, creatine, electrolytes and vitamins added where they help.

The full recipe list, grouped by goal with nutrition, is in [`RECIPES.md`](RECIPES.md).

## Goals

| Goal | Rule every recipe in it meets (per glass) | Recipes |
|---|---|---:|
| Strength Gain | 35 g+ protein and 30%+ of calories from protein | 16 |
| Weight Gain | 550 kcal+ with 30 g+ protein | 8 |
| Fat Loss | 350 kcal or less, 25 g+ protein, 5 g+ fiber | 16 |
| Low Calorie | 250 kcal or less, 15 g+ protein | 9 |
| High Calorie | 650 kcal+ with 30 g+ protein | 7 |
| Increased Energy | 30 g+ carbs plus natural caffeine or nitrates | 8 |
| Low Carb | 15 g or less net carbs, 20 g+ protein | 9 |
| High Carb | 65 g+ carbs, 15 g or less fat | 5 |
| Pre-Workout | 30 g+ carbs, 10 g or less fat, 8 g or less fiber, 400 kcal or less | 7 |
| Post-Workout | 30 g+ protein, 35 g+ carbs, 15 g or less fat | 12 |
| Intra-Workout | 80–250 kcal, 20 g+ carbs, low fat, fiber and protein, with electrolytes | 5 |

Many recipes fit more than one goal. Rules for every recipe: no more than 12 g of added sugar, no more than 900 kcal, and more whole food than supplement by weight.

## How the numbers work

Nutrition is never typed in by hand. Each recipe lists ingredients by weight, and the app adds up each ingredient's per-100 g values from `ingredients.json` (USDA FoodData Central for whole foods, typical label values for supplements). The same calculation runs in the app, in the unit tests and in `tools/validate_recipes.py`, and each recipe is checked against the rules of every goal it's listed under. If you change an ingredient amount and the recipe no longer qualifies, the validator tells you.

## What's in the app

| Screen | What it does |
|---|---|
| Goals | Today's blend, plus a card for each of the 11 goals. Each goal lists its recipes (sorted by the measure that matters for that goal), a short explanation and tips |
| Recipes | Search by name, flavor or ingredient; filter by goal, vegan, dairy-free, nut-free, no supplements, caffeine-free or no added sugar; sort by protein per calorie, protein, calories, carbs or net carbs |
| Recipe | Calories, macro bar and split, protein per 100 kcal, full nutrition, ingredients split into whole foods and supplements (with grams and calories per ingredient), scale to 1–6 glasses, method, why it works, when to drink it, swaps, nutrient highlights, allergens, share, save |
| Recipe actions | **Log a glass** adds it to today's totals; **Shopping list** adds its ingredients, scaled to the number of glasses |
| Build | Make your own smoothie from any of the 72 ingredients. Calories and macros update as you change amounts, every goal shows whether the blend meets it (and what it's missing if not), and warnings flag too much added sugar, too many calories or more supplement than food. Save it to My Recipes |
| Today | Calories, protein, carbs and fat from smoothies against your own targets, what you logged today (swipe to delete), a 7-day chart and a streak |
| More → Saved | Your favorites, stored on the device |
| More → My Recipes | Smoothies you built, with the same recipe page as the bundled ones |
| More → Shopping List | Ingredients merged across recipes with total grams and which recipes need them; tick off, clear and share |
| More → Guide | How recipes are built, macros in one minute, what each supplement does and who should check with a doctor, allergen and food safety notes |

A one-time welcome screen explains that recipes are general nutrition information, not medical advice.

## Files

| Path | Contents |
|---|---|
| `SmoothieLab/Resources/recipes.json` | The 48 recipes |
| `SmoothieLab/Resources/ingredients.json` | 72 ingredients (58 whole foods, 14 supplements) with per-100 g nutrition, allergens and highlights |
| `SmoothieLab/Resources/objectives.json` | The 11 goals, their rules, default sort and guidance text |
| `SmoothieLab/Core` | Models, nutrition and rule logic (`Models.swift`), data loading, filters, sort, search and builder helpers (`RecipeStore.swift`), favorites, custom recipes, shopping list, daily log, JSON file storage |
| `SmoothieLab/Views` | SwiftUI screens |
| `SmoothieLabTests` | Data, logic and feature tests (33) |
| `tools/validate_recipes.py` | Checks the data without Xcode. Add `--table` to print every recipe's numbers and which other goals it qualifies for |
| `tools/export_recipes_md.py` | Regenerates `RECIPES.md` |

## Build and run (requires a Mac)

With Xcode installed, one command installs XcodeGen if needed, generates the project, builds, runs the tests and launches the app in an iPhone simulator:

```bash
./scripts/build_and_run.sh             # newest iPhone simulator
./scripts/build_and_run.sh "iPhone 16" # or a specific one
```

Or by hand:

1. Install Xcode 15 or later and [XcodeGen](https://github.com/yonaskolb/XcodeGen): `brew install xcodegen`
2. From this folder (`SmoothieLab/`) run `xcodegen generate`. This creates `SmoothieLab.xcodeproj`.
3. Open it, choose your team under *Signing & Capabilities*, pick an iPhone simulator, and press **Run** (⌘R).
4. Run tests with **Product → Test** (⌘U).

Requires iOS 17. No account, network access or special permissions. Everything the user saves (favorites, own recipes, shopping list, log, targets) stays on the device.

> **Build status:** the non-UI code in `Core/` and all 33 unit tests have been compiled and run with the Swift 6.0.3 toolchain on Linux, and they pass. The SwiftUI screens need Apple's SDK, so they have **not been compiled yet**. Expect to fix a few small errors on the first Xcode build. The recipe data is also checked by `tools/validate_recipes.py`.

## Adding or changing a recipe

1. Edit `recipes.json` (and `ingredients.json` if you need a new ingredient).
2. Run `python3 tools/validate_recipes.py --table`.
3. Run `python3 tools/export_recipes_md.py` to refresh `RECIPES.md`.

## Before release

- Have a registered dietitian review the recipes and the supplement guidance.
- "Smoothie Lab" is a working name; check trademarks and App Store availability before you pick a final name.
- Replace the placeholder app icon.
- Add a privacy policy URL. The app collects no data, so the App Store privacy label is "Data Not Collected".

## Ideas for later

- Rank recipes against what's left of today's targets
- Edit a saved custom recipe in the builder, or remix a bundled one
- Log smoothies to Apple Health (dietary energy and macros)
- Swap protein powder brand to use your label's exact numbers
