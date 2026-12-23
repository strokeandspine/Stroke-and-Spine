import Foundation
import Observation

/// One ingredient to buy, with the total weight across every recipe added.
struct ShoppingItem: Codable, Identifiable, Hashable {
    var id: String { ingredientID }
    let ingredientID: String
    var grams: Double
    var recipeNames: [String]
    var isChecked: Bool
}

/// Ingredients for the recipes the user plans to make, merged by ingredient and saved on the device.
@Observable
final class ShoppingList {
    private(set) var items: [ShoppingItem]
    @ObservationIgnored private let file: JSONFile<[ShoppingItem]>

    /// Things nobody needs to buy.
    static let skippedIngredients: Set<String> = ["water", "ice"]

    init(file: JSONFile<[ShoppingItem]> = JSONFile(name: "shopping-list")) {
        self.file = file
        self.items = file.load() ?? []
    }

    var unchecked: [ShoppingItem] { items.filter { !$0.isChecked } }
    var checked: [ShoppingItem] { items.filter(\.isChecked) }

    /// Adds every ingredient of a recipe, scaled to the number of glasses.
    func add(_ recipe: Recipe, glasses: Int = 1) {
        let factor = Double(max(glasses, 1)) / Double(max(recipe.servings, 1))
        for line in recipe.ingredients where !Self.skippedIngredients.contains(line.id) {
            let grams = line.grams * factor
            if let index = items.firstIndex(where: { $0.ingredientID == line.id }) {
                items[index].grams += grams
                items[index].isChecked = false
                if !items[index].recipeNames.contains(recipe.name) {
                    items[index].recipeNames.append(recipe.name)
                }
            } else {
                items.append(ShoppingItem(ingredientID: line.id, grams: grams, recipeNames: [recipe.name], isChecked: false))
            }
        }
        file.save(items)
    }

    func toggle(_ item: ShoppingItem) {
        guard let index = items.firstIndex(where: { $0.id == item.id }) else { return }
        items[index].isChecked.toggle()
        file.save(items)
    }

    func remove(_ item: ShoppingItem) {
        items.removeAll { $0.id == item.id }
        file.save(items)
    }

    func clearChecked() {
        items.removeAll(where: \.isChecked)
        file.save(items)
    }

    func clearAll() {
        items.removeAll()
        file.save(items)
    }
}
