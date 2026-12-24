import Foundation
import Observation

/// Smoothies the user made in the builder, saved on the device.
@Observable
final class CustomRecipes {
    private(set) var recipes: [Recipe]
    @ObservationIgnored private let file: JSONFile<[Recipe]>

    init(file: JSONFile<[Recipe]> = JSONFile(name: "custom-recipes")) {
        self.file = file
        self.recipes = file.load() ?? []
    }

    func recipe(_ id: String) -> Recipe? { recipes.first { $0.id == id } }

    /// Adds a new recipe at the top, or replaces the one with the same id.
    func save(_ recipe: Recipe) {
        if let index = recipes.firstIndex(where: { $0.id == recipe.id }) {
            recipes[index] = recipe
        } else {
            recipes.insert(recipe, at: 0)
        }
        file.save(recipes)
    }

    func delete(_ recipe: Recipe) {
        recipes.removeAll { $0.id == recipe.id }
        file.save(recipes)
    }

    static func newID() -> String { Recipe.customPrefix + UUID().uuidString.lowercased() }

    /// Builds a recipe from builder lines. Objectives are the goals the blend actually qualifies for.
    static func makeRecipe(id: String = newID(), name: String, lines: [RecipeIngredient], objectives: [String],
                           ingredientNames: [String]) -> Recipe {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return Recipe(id: id,
                      name: trimmed.isEmpty ? "My Smoothie" : trimmed,
                      tagline: "My own blend.",
                      flavor: ingredientNames.prefix(3).joined(separator: ", "),
                      objectives: objectives,
                      servings: 1,
                      prepMinutes: 5,
                      ingredients: lines,
                      steps: ["Add the liquid first, then soft fruit and yogurt, then powders, frozen fruit and ice.",
                              "Blend on high until smooth, 45–60 seconds."],
                      whyItWorks: "You built this one in Smoothie Lab's builder. The goals it's listed under are the ones its numbers actually meet.",
                      swaps: nil,
                      timing: nil)
    }
}
