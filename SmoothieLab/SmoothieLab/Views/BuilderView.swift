import SwiftUI

/// One ingredient in the builder. Separate from RecipeIngredient so the weight can be edited in place.
struct BuilderLine: Identifiable, Hashable {
    let id = UUID()
    let ingredientID: String
    var grams: Double

    var recipeLine: RecipeIngredient { RecipeIngredient(id: ingredientID, grams: grams, measure: formatGrams(grams)) }
}

/// Build your own smoothie: add ingredients, see calories and macros update live, see which goals it meets, save it.
struct BuilderView: View {
    @Environment(RecipeStore.self) private var store
    @Environment(CustomRecipes.self) private var custom
    @State private var lines: [BuilderLine] = []
    @State private var name = ""
    @State private var showPicker = false
    @State private var savedName: String?

    var body: some View {
        let recipeLines = lines.map(\.recipeLine)
        let n = store.nutrition(lines: recipeLines)
        let highlights = store.highlights(lines: recipeLines)
        let warnings = store.healthWarnings(lines: recipeLines)

        NavigationStack {
            List {
                if lines.isEmpty {
                    Section {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Build your own smoothie", systemImage: "wand.and.stars").font(.headline)
                            Text("Add ingredients and adjust the amounts. Calories and macros update as you go, and you'll see which goals your blend meets.")
                                .font(.subheadline).foregroundStyle(.secondary)
                        }
                        .padding(.vertical, 4)
                    }
                } else {
                    Section {
                        NutritionCard(nutrition: n, accent: .accentColor)
                            .listRowInsets(EdgeInsets())
                            .listRowBackground(Color.clear)
                    }
                }

                Section("Ingredients") {
                    ForEach($lines) { $line in
                        BuilderLineRow(line: $line)
                    }
                    .onDelete { lines.remove(atOffsets: $0) }
                    Button {
                        showPicker = true
                    } label: {
                        Label("Add ingredient", systemImage: "plus.circle.fill")
                    }
                }

                if !lines.isEmpty {
                    if !warnings.isEmpty {
                        Section("Check this") {
                            ForEach(warnings, id: \.self) { warning in
                                Label(warning, systemImage: "exclamationmark.triangle.fill")
                                    .foregroundStyle(.orange)
                                    .font(.subheadline)
                            }
                        }
                    }

                    Section {
                        ForEach(store.objectives) { objective in
                            GoalCheckRow(objective: objective,
                                         failures: objective.rules.failures(for: n, highlights: highlights))
                        }
                    } header: {
                        Text("Goals")
                    } footer: {
                        Text("A blend is listed under a goal only when it meets every rule for that goal, per glass.")
                    }

                    Section("Save") {
                        TextField("Name your smoothie", text: $name)
                        Button {
                            save(recipeLines)
                        } label: {
                            Label("Save to My Recipes", systemImage: "square.and.arrow.down")
                        }
                    }
                }
            }
            .navigationTitle("Build")
            .toolbar {
                if !lines.isEmpty {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button("Clear", role: .destructive) {
                            lines.removeAll()
                            name = ""
                        }
                    }
                }
            }
            .sheet(isPresented: $showPicker) {
                IngredientPicker { ingredient in
                    lines.append(BuilderLine(ingredientID: ingredient.id, grams: store.typicalGrams(for: ingredient.id)))
                }
            }
            .alert("Saved", isPresented: Binding(get: { savedName != nil }, set: { if !$0 { savedName = nil } })) {
                Button("OK") { savedName = nil }
            } message: {
                Text("\(savedName ?? "Your smoothie") is in My Recipes, under the More tab.")
            }
        }
    }

    private func save(_ recipeLines: [RecipeIngredient]) {
        let names = lines.compactMap { store.ingredient($0.ingredientID)?.name }
        let goals = store.qualifyingObjectives(lines: recipeLines).map(\.id)
        let recipe = CustomRecipes.makeRecipe(name: name, lines: recipeLines, objectives: goals, ingredientNames: names)
        custom.save(recipe)
        savedName = recipe.name
        lines.removeAll()
        name = ""
    }
}

private struct BuilderLineRow: View {
    @Environment(RecipeStore.self) private var store
    @Binding var line: BuilderLine

    var body: some View {
        if let ingredient = store.ingredient(line.ingredientID) {
            // Small amounts (spices, extracts, powders) move by 1 g; bigger ones by 10 g.
            let step: Double = ingredient.isSupplement || line.grams < 20 ? 1 : 10
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Image(systemName: ingredient.isSupplement ? "pills.fill" : "leaf.fill")
                        .foregroundStyle(ingredient.isSupplement ? Color.purple : Color.green)
                        .imageScale(.small)
                        .accessibilityHidden(true)
                    Text(ingredient.name)
                    Spacer()
                    Text("\(whole(ingredient.per100g.kcal * line.grams / 100)) kcal")
                        .font(.caption).foregroundStyle(.secondary).monospacedDigit()
                }
                Stepper(value: $line.grams, in: 1...1000, step: step) {
                    Text(grams(line.grams)).font(.subheadline).monospacedDigit()
                }
            }
            .padding(.vertical, 2)
        }
    }
}

private struct GoalCheckRow: View {
    let objective: Objective
    let failures: [String]

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: failures.isEmpty ? "checkmark.circle.fill" : "circle")
                .foregroundStyle(failures.isEmpty ? objective.color : Color.secondary)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                Text(objective.title).font(.subheadline.weight(.semibold))
                if !failures.isEmpty {
                    Text(failures.joined(separator: " · ")).font(.caption).foregroundStyle(.secondary)
                }
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityValue(failures.isEmpty ? "Meets this goal" : "Doesn't meet this goal")
    }
}

/// Searchable list of every ingredient, grouped by kind.
struct IngredientPicker: View {
    @Environment(RecipeStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var query = ""
    let onPick: (Ingredient) -> Void

    var body: some View {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        NavigationStack {
            List {
                ForEach(store.ingredientGroups) { group in
                    let items = q.isEmpty ? group.items : group.items.filter { $0.name.localizedCaseInsensitiveContains(q) }
                    if !items.isEmpty {
                        Section(group.title) {
                            ForEach(items) { ingredient in
                                Button {
                                    onPick(ingredient)
                                    dismiss()
                                } label: {
                                    IngredientPickerRow(ingredient: ingredient)
                                }
                                .foregroundStyle(.primary)
                            }
                        }
                    }
                }
            }
            .searchable(text: $query, prompt: "Search ingredients")
            .navigationTitle("Add ingredient")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
        }
    }
}

private struct IngredientPickerRow: View {
    let ingredient: Ingredient

    var body: some View {
        let p = ingredient.per100g
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(ingredient.name)
                Text("Per 100 g: \(whole(p.kcal)) kcal · P \(whole(p.protein)) · C \(whole(p.carbs)) · F \(whole(p.fat))")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            if ingredient.isSupplement {
                Image(systemName: "pills.fill").foregroundStyle(.purple).accessibilityLabel("Supplement")
            }
        }
        .contentShape(Rectangle())
    }
}
