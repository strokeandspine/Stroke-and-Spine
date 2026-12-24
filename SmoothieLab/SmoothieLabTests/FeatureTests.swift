import XCTest
@testable import SmoothieLab

/// Builder, custom recipes, shopping list and daily log.
final class FeatureTests: XCTestCase {
    private var store: RecipeStore!
    private var dir: URL!

    override func setUp() {
        super.setUp()
        store = RecipeStore(bundle: Bundle(for: RecipeStore.self))
        dir = FileManager.default.temporaryDirectory.appendingPathComponent("SmoothieLabTests-\(UUID().uuidString)")
    }

    override func tearDown() {
        try? FileManager.default.removeItem(at: dir)
        super.tearDown()
    }

    private func file<T>(_ name: String) -> JSONFile<T> { JSONFile(url: dir.appendingPathComponent("\(name).json")) }

    // MARK: Builder

    func testLineNutritionMatchesRecipeNutrition() {
        for recipe in store.recipes {
            XCTAssertEqual(store.nutrition(lines: recipe.ingredients, servings: recipe.servings), store.nutrition(for: recipe), recipe.id)
        }
    }

    func testQualifyingObjectivesIncludeEveryTaggedGoal() {
        for recipe in store.recipes {
            let ids = Set(store.qualifyingObjectives(lines: recipe.ingredients, servings: recipe.servings).map(\.id))
            XCTAssertTrue(ids.isSuperset(of: recipe.objectives), recipe.id)
        }
    }

    func testBundledRecipesHaveNoHealthWarnings() {
        for recipe in store.recipes {
            XCTAssertEqual(store.healthWarnings(lines: recipe.ingredients, servings: recipe.servings), [], recipe.id)
        }
    }

    func testHealthWarningsCatchTooMuchSugarAndSupplement() {
        let sugary = [RecipeIngredient(id: "honey", grams: 60, measure: "")]
        XCTAssertTrue(store.healthWarnings(lines: sugary).contains { $0.contains("added sugar") })
        let powder = [RecipeIngredient(id: "water", grams: 20, measure: ""), RecipeIngredient(id: "whey-chocolate", grams: 31, measure: "")]
        XCTAssertTrue(store.healthWarnings(lines: powder).contains { $0.contains("supplement") })
    }

    func testTypicalGramsUsesRecipeAmounts() {
        XCTAssertEqual(store.typicalGrams(for: "whey-chocolate"), 31)
        XCTAssertGreaterThan(store.typicalGrams(for: "banana"), 0)
        XCTAssertEqual(store.typicalGrams(for: "not-an-ingredient"), 100)
    }

    func testIngredientGroupsCoverEveryIngredientOnce() {
        let groups = store.ingredientGroups
        XCTAssertEqual(groups.flatMap(\.items).count, store.ingredients.count)
        XCTAssertEqual(groups.first?.category, "liquid")
        XCTAssertFalse(groups.contains { $0.title.isEmpty })
    }

    // MARK: Custom recipes

    func testCustomRecipesPersistAndUpdate() {
        let lines = [RecipeIngredient(id: "banana", grams: 120, measure: "120 g"),
                     RecipeIngredient(id: "greek-yogurt", grams: 170, measure: "170 g")]
        let goals = store.qualifyingObjectives(lines: lines).map(\.id)
        var recipe = CustomRecipes.makeRecipe(name: "  Banana Yogurt  ", lines: lines, objectives: goals,
                                              ingredientNames: ["Banana", "Greek yogurt"])
        XCTAssertTrue(recipe.isCustom)
        XCTAssertEqual(recipe.name, "Banana Yogurt")
        XCTAssertEqual(recipe.flavor, "Banana, Greek yogurt")

        let custom = CustomRecipes(file: file("custom"))
        custom.save(recipe)
        recipe = CustomRecipes.makeRecipe(id: recipe.id, name: "Renamed", lines: lines, objectives: goals, ingredientNames: [])
        custom.save(recipe)

        let reloaded = CustomRecipes(file: file("custom"))
        XCTAssertEqual(reloaded.recipes.count, 1)
        XCTAssertEqual(reloaded.recipe(recipe.id)?.name, "Renamed")
        reloaded.delete(recipe)
        XCTAssertTrue(CustomRecipes(file: file("custom")).recipes.isEmpty)
    }

    func testEmptyNameGetsDefault() {
        XCTAssertEqual(CustomRecipes.makeRecipe(name: "   ", lines: [], objectives: [], ingredientNames: []).name, "My Smoothie")
    }

    // MARK: Shopping list

    func testShoppingListMergesAndScales() throws {
        let list = ShoppingList(file: file("shopping"))
        let recipe = try XCTUnwrap(store.recipes.first { $0.ingredients.contains { $0.id == "banana" } })
        let other = try XCTUnwrap(store.recipes.first { $0.id != recipe.id && $0.ingredients.contains { $0.id == "banana" } })
        let bananaGrams = try XCTUnwrap(recipe.ingredients.first { $0.id == "banana" }).grams
        let otherGrams = try XCTUnwrap(other.ingredients.first { $0.id == "banana" }).grams

        list.add(recipe, glasses: 2)
        list.add(other)
        let banana = try XCTUnwrap(list.items.first { $0.ingredientID == "banana" })
        XCTAssertEqual(banana.grams, bananaGrams * 2 + otherGrams, accuracy: 0.001)
        XCTAssertEqual(banana.recipeNames, [recipe.name, other.name])
        XCTAssertFalse(list.items.contains { ShoppingList.skippedIngredients.contains($0.ingredientID) })
        XCTAssertEqual(Set(list.items.map(\.id)).count, list.items.count, "one row per ingredient")

        list.toggle(banana)
        XCTAssertEqual(ShoppingList(file: file("shopping")).checked.map(\.id), ["banana"])
        list.clearChecked()
        XCTAssertFalse(ShoppingList(file: file("shopping")).items.contains { $0.id == "banana" })
        list.clearAll()
        XCTAssertTrue(ShoppingList(file: file("shopping")).items.isEmpty)
    }

    func testAddingAgainUnchecksItem() throws {
        let list = ShoppingList(file: file("shopping"))
        let recipe = store.recipes[0]
        list.add(recipe)
        let first = try XCTUnwrap(list.items.first)
        list.toggle(first)
        list.add(recipe)
        XCTAssertTrue(list.checked.isEmpty)
    }

    // MARK: Daily log

    private var calendar: Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }

    private func date(_ day: Int, hour: Int = 9) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: 3, day: day, hour: hour))!
    }

    private func makeLog() -> DailyLog {
        DailyLog(entriesFile: file("log"), targetsFile: file("targets"), calendar: calendar)
    }

    func testLogTotalsByDay() {
        let log = makeLog()
        let recipe = store.recipes[0]
        let n = store.nutrition(for: recipe)
        log.log(recipe, perGlass: n, date: date(10, hour: 8))
        log.log(recipe, perGlass: n, glasses: 0.5, date: date(10, hour: 20))
        log.log(recipe, perGlass: n, date: date(11))

        XCTAssertEqual(log.entries(on: date(10)).count, 2)
        XCTAssertEqual(log.totals(on: date(10)).protein, n.protein * 1.5, accuracy: 0.001)
        XCTAssertEqual(log.totals(on: date(12)), .zero)

        let week = log.dailyTotals(days: 3, endingOn: date(12))
        XCTAssertEqual(week.map(\.count), [2, 1, 0])
        XCTAssertEqual(week.last?.day, calendar.startOfDay(for: date(12)))
    }

    func testLogPersistsAndRemoves() throws {
        let log = makeLog()
        let entry = log.log(store.recipes[0], perGlass: store.nutrition(for: store.recipes[0]), date: date(10))
        let reloaded = makeLog()
        XCTAssertEqual(reloaded.entries.map(\.id), [entry.id])
        XCTAssertEqual(reloaded.entries.first?.recipeName, store.recipes[0].name)
        reloaded.remove(entry)
        XCTAssertTrue(makeLog().entries.isEmpty)
    }

    func testTargetsPersist() {
        let log = makeLog()
        XCTAssertEqual(log.targets, DailyTargets())
        var t = log.targets
        t.protein = 90
        log.setTargets(t)
        XCTAssertEqual(makeLog().targets.protein, 90)
    }

    func testStreak() {
        let log = makeLog()
        let recipe = store.recipes[0]
        let n = store.nutrition(for: recipe)
        XCTAssertEqual(log.streak(asOf: date(12)), 0)
        for day in [8, 10, 11] { log.log(recipe, perGlass: n, date: date(day)) }
        XCTAssertEqual(log.streak(asOf: date(11, hour: 22)), 2)
        XCTAssertEqual(log.streak(asOf: date(12)), 2, "today not logged yet still counts yesterday's streak")
        XCTAssertEqual(log.streak(asOf: date(13)), 0)
    }

    func testOldEntriesAreTrimmed() {
        let log = makeLog()
        let recipe = store.recipes[0]
        let n = store.nutrition(for: recipe)
        let old = calendar.date(byAdding: .day, value: -(DailyLog.keepDays + 5), to: date(20))!
        log.log(recipe, perGlass: n, date: old)
        log.log(recipe, perGlass: n, date: date(20))
        XCTAssertEqual(log.entries.count, 1)
    }

    func testMinimumProteinRule() {
        XCTAssertEqual(HealthRules.minimumProtein(forObjectives: ["intra-workout"]), 0)
        XCTAssertEqual(HealthRules.minimumProtein(forObjectives: ["intra-workout", "energy"]), HealthRules.minProteinGrams)
        XCTAssertEqual(HealthRules.minimumProtein(forObjectives: []), HealthRules.minProteinGrams)
    }
}
