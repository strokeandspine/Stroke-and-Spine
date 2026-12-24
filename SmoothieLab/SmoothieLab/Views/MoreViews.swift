import SwiftUI

/// Saved recipes, your own recipes, the shopping list and the guide.
struct MoreView: View {
    @Environment(Favorites.self) private var favorites
    @Environment(CustomRecipes.self) private var custom
    @Environment(ShoppingList.self) private var shopping

    var body: some View {
        NavigationStack {
            List {
                Section {
                    NavigationLink {
                        SavedRecipesView()
                    } label: {
                        CountLabel(title: "Saved", symbol: "heart", count: favorites.ids.count)
                    }
                    NavigationLink {
                        MyRecipesView()
                    } label: {
                        CountLabel(title: "My Recipes", symbol: "wand.and.stars", count: custom.recipes.count)
                    }
                    NavigationLink {
                        ShoppingListView()
                    } label: {
                        CountLabel(title: "Shopping List", symbol: "cart", count: shopping.unchecked.count)
                    }
                }
                Section {
                    NavigationLink {
                        GuideView()
                    } label: {
                        Label("Guide", systemImage: "book")
                    }
                }
            }
            .navigationTitle("More")
            .navigationDestination(for: Recipe.self) { RecipeDetailView(recipe: $0) }
        }
    }
}

private struct CountLabel: View {
    let title: String
    let symbol: String
    let count: Int

    var body: some View {
        HStack {
            Label(title, systemImage: symbol)
            Spacer()
            if count > 0 {
                Text("\(count)").foregroundStyle(.secondary).monospacedDigit()
            }
        }
    }
}

/// Favorites, from both the bundled recipes and your own.
struct SavedRecipesView: View {
    @Environment(RecipeStore.self) private var store
    @Environment(CustomRecipes.self) private var custom
    @Environment(Favorites.self) private var favorites

    var body: some View {
        let saved = store.sorted((custom.recipes + store.recipes).filter { favorites.contains($0) }, by: .name)
        Group {
            if saved.isEmpty {
                ContentUnavailableView("No saved smoothies",
                                       systemImage: "heart",
                                       description: Text("Tap the heart on any recipe to keep it here."))
            } else {
                List(saved) { recipe in
                    NavigationLink(value: recipe) { RecipeRow(recipe: recipe) }
                }
            }
        }
        .navigationTitle("Saved")
    }
}

/// Smoothies made in the builder.
struct MyRecipesView: View {
    @Environment(CustomRecipes.self) private var custom

    var body: some View {
        Group {
            if custom.recipes.isEmpty {
                ContentUnavailableView("No recipes of your own yet",
                                       systemImage: "wand.and.stars",
                                       description: Text("Use the Build tab to make a smoothie and save it here."))
            } else {
                List {
                    ForEach(custom.recipes) { recipe in
                        NavigationLink(value: recipe) { RecipeRow(recipe: recipe) }
                    }
                    .onDelete { offsets in
                        offsets.map { custom.recipes[$0] }.forEach(custom.delete)
                    }
                }
            }
        }
        .navigationTitle("My Recipes")
        .toolbar {
            if !custom.recipes.isEmpty {
                EditButton()
            }
        }
    }
}

/// Ingredients to buy for the recipes you added, merged by ingredient.
struct ShoppingListView: View {
    @Environment(RecipeStore.self) private var store
    @Environment(ShoppingList.self) private var shopping
    @State private var confirmClear = false

    var body: some View {
        Group {
            if shopping.items.isEmpty {
                ContentUnavailableView("Your list is empty",
                                       systemImage: "cart",
                                       description: Text("Open a recipe and tap Shopping list to add its ingredients."))
            } else {
                List {
                    if !shopping.unchecked.isEmpty {
                        Section("To buy") {
                            ForEach(shopping.unchecked) { item in
                                ShoppingRow(item: item)
                            }
                            .onDelete { offsets in
                                offsets.map { shopping.unchecked[$0] }.forEach(shopping.remove)
                            }
                        }
                    }
                    if !shopping.checked.isEmpty {
                        Section("In the cart") {
                            ForEach(shopping.checked) { item in
                                ShoppingRow(item: item)
                            }
                            .onDelete { offsets in
                                offsets.map { shopping.checked[$0] }.forEach(shopping.remove)
                            }
                        }
                    }
                }
            }
        }
        .navigationTitle("Shopping List")
        .toolbar {
            if !shopping.items.isEmpty {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    ShareLink(item: shareText) {
                        Image(systemName: "square.and.arrow.up")
                    }
                    .accessibilityLabel("Share list")
                    Menu {
                        Button("Remove checked items") { shopping.clearChecked() }
                            .disabled(shopping.checked.isEmpty)
                        Button("Clear the list", role: .destructive) { confirmClear = true }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                    }
                    .accessibilityLabel("List options")
                }
            }
        }
        .confirmationDialog("Clear the whole shopping list?", isPresented: $confirmClear, titleVisibility: .visible) {
            Button("Clear the list", role: .destructive) { shopping.clearAll() }
        }
    }

    private var shareText: String {
        let lines = shopping.unchecked.compactMap { item -> String? in
            guard let ingredient = store.ingredient(item.ingredientID) else { return nil }
            return "• \(ingredient.name), \(grams(item.grams))"
        }
        return (["Smoothie Lab shopping list"] + lines).joined(separator: "\n")
    }
}

private struct ShoppingRow: View {
    @Environment(RecipeStore.self) private var store
    @Environment(ShoppingList.self) private var shopping
    let item: ShoppingItem

    var body: some View {
        Button {
            shopping.toggle(item)
        } label: {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                Image(systemName: item.isChecked ? "checkmark.circle.fill" : "circle")
                    .foregroundStyle(item.isChecked ? Color.green : Color.secondary)
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(store.ingredient(item.ingredientID)?.name ?? item.ingredientID)
                        .strikethrough(item.isChecked)
                        .foregroundStyle(item.isChecked ? Color.secondary : Color.primary)
                    Text("\(grams(item.grams)) · for \(item.recipeNames.joined(separator: ", "))")
                        .font(.caption).foregroundStyle(.secondary).lineLimit(2)
                }
                Spacer()
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityValue(item.isChecked ? "In the cart" : "To buy")
    }
}
