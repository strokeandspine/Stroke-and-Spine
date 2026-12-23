import SwiftUI
import SwiftData
import Charts

/// Today's eating habits, the score, tips and the last two weeks.
struct NutritionView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \NutritionLog.date, order: .reverse) private var logs: [NutritionLog]
    @Query(sort: \SpineHistoryEntry.date, order: .reverse) private var history: [SpineHistoryEntry]
    @Query(sort: \MedicationDose.takenAt, order: .reverse) private var doses: [MedicationDose]

    @State private var day = NutritionDay()
    @State private var loaded = false

    private var todaysLog: NutritionLog? {
        logs.first { Calendar.current.isDateInToday($0.date) }
    }

    private var recentSurgery: Bool {
        let cutoff = Calendar.current.date(byAdding: .weekOfYear, value: -12, to: Date()) ?? Date()
        return history.contains { $0.kind == .surgery && $0.date >= cutoff && $0.date <= Date() }
    }

    private var takesAcetaminophen: Bool {
        let cutoff = Date().addingTimeInterval(-7 * 86_400)
        return doses.contains { dose in
            dose.takenAt >= cutoff && dose.totalAmounts.contains { $0.ingredient == .acetaminophen }
        }
    }

    private struct DayScore: Identifiable {
        let date: Date
        let score: Double
        var id: Date { date }
    }

    private var recentScores: [DayScore] {
        let cutoff = Calendar.current.date(byAdding: .day, value: -13, to: Calendar.current.startOfDay(for: Date())) ?? Date()
        return logs.filter { $0.date >= cutoff }.map { DayScore(date: $0.date, score: $0.score) }.sorted { $0.date < $1.date }
    }

    var body: some View {
        Form {
            Section {
                let score = NutritionScore.score(day)
                HStack(alignment: .firstTextBaseline) {
                    Text(String(format: "%.1f", score)).font(.largeTitle.bold()).monospacedDigit()
                    Text("/ \(NutritionScore.maxScore)").foregroundStyle(.secondary)
                    Spacer()
                    Text(NutritionScore.band(score)).font(.headline)
                }
                .accessibilityElement(children: .combine)
                ForEach(NutritionScore.tips(for: day, afterRecentSurgery: recentSurgery, takesAcetaminophen: takesAcetaminophen), id: \.self) { tip in
                    Label(tip, systemImage: "lightbulb").font(.subheadline)
                }
            } header: {
                Text("Today's eating score")
            }

            Section("Today") {
                Stepper("Fruit and vegetable servings: \(day.fruitVegServings)", value: $day.fruitVegServings, in: 0...15)
                Stepper("Glasses of water: \(day.waterGlasses)", value: $day.waterGlasses, in: 0...20)
                Toggle("Protein at each meal", isOn: $day.proteinAtMeals)
                Toggle("Chose whole grains", isOn: $day.wholeGrains)
                Stepper("Sugary drinks: \(day.sugaryDrinks)", value: $day.sugaryDrinks, in: 0...10)
                Stepper("Packaged or ultra-processed snacks: \(day.ultraProcessedSnacks)", value: $day.ultraProcessedSnacks, in: 0...10)
                Stepper("Alcoholic drinks: \(day.alcoholDrinks)", value: $day.alcoholDrinks, in: 0...15)
                Toggle("Caffeine after 2 pm", isOn: $day.caffeineAfter2pm)
            }

            if recentScores.count >= 2 {
                Section("Last 2 weeks") {
                    Chart(recentScores) { point in
                        BarMark(x: .value("Day", point.date, unit: .day), y: .value("Score", point.score))
                    }
                    .chartYScale(domain: 0...Double(NutritionScore.maxScore))
                    .frame(height: 160)
                    if let average = NutritionScore.average(recentScores.map { $0.score }) {
                        Text("Average \(String(format: "%.1f", average)) out of \(NutritionScore.maxScore)")
                            .font(.subheadline).foregroundStyle(.secondary)
                    }
                }
            }

            Section("Read more") {
                ForEach(EducationLibrary.articles(in: .nutrition)) { article in
                    NavigationLink(article.title) { ArticleView(article: article) }
                }
            }

            Section {
                Text("General healthy-eating guidance, not a prescribed diet. If you have diabetes, kidney disease or another condition that affects what you eat, follow your care team's advice.")
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
        .navigationTitle("Eating well")
        .onAppear {
            guard !loaded else { return }
            if let todaysLog { day = todaysLog.day }
            loaded = true
        }
        .onChange(of: day) { _, newValue in save(newValue) }
    }

    private func save(_ value: NutritionDay) {
        guard loaded else { return }
        if let todaysLog {
            todaysLog.day = value
        } else {
            context.insert(NutritionLog(day: value))
        }
        try? context.save()
    }
}
