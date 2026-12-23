import Foundation

// A simple daily eating-habits score. No calorie counting: seven quick questions,
// each worth up to 1 point, scored out of 7. Advice is general healthy-eating guidance
// (US Dietary Guidelines), never a prescribed diet.

struct NutritionDay: Equatable {
    var fruitVegServings: Int = 0
    var waterGlasses: Int = 0
    var proteinAtMeals: Bool = false
    var wholeGrains: Bool = false
    var sugaryDrinks: Int = 0
    var ultraProcessedSnacks: Int = 0
    var alcoholDrinks: Int = 0
    var caffeineAfter2pm: Bool = false
}

enum NutritionScore {
    static let maxScore = 7
    static let fruitVegGoal = 5
    static let waterGoal = 6

    struct Item: Identifiable, Equatable {
        let id: String
        let label: String
        let points: Double
    }

    static func items(for day: NutritionDay) -> [Item] {
        [
            Item(id: "fruitveg", label: "Fruit and vegetables",
                 points: min(Double(day.fruitVegServings) / Double(fruitVegGoal), 1)),
            Item(id: "water", label: "Water",
                 points: min(Double(day.waterGlasses) / Double(waterGoal), 1)),
            Item(id: "protein", label: "Protein at each meal", points: day.proteinAtMeals ? 1 : 0),
            Item(id: "grains", label: "Whole grains", points: day.wholeGrains ? 1 : 0),
            Item(id: "sugary", label: "No sugary drinks", points: day.sugaryDrinks == 0 ? 1 : (day.sugaryDrinks == 1 ? 0.5 : 0)),
            Item(id: "processed", label: "Few ultra-processed snacks", points: day.ultraProcessedSnacks == 0 ? 1 : (day.ultraProcessedSnacks == 1 ? 0.5 : 0)),
            Item(id: "caffeine", label: "No caffeine after 2 pm", points: day.caffeineAfter2pm ? 0 : 1),
        ]
    }

    /// 0...7, rounded to one decimal place.
    static func score(_ day: NutritionDay) -> Double {
        let total = items(for: day).reduce(0) { $0 + $1.points }
        return (total * 10).rounded() / 10
    }

    static func band(_ score: Double) -> String {
        switch score {
        case 6...: return "Great day"
        case 4..<6: return "Good day"
        case 2..<4: return "Room to grow"
        default: return "Tough day"
        }
    }

    /// Up to three tips, most helpful first.
    static func tips(for day: NutritionDay, afterRecentSurgery: Bool = false, takesAcetaminophen: Bool = false) -> [String] {
        var tips: [String] = []
        if day.alcoholDrinks >= 3 && takesAcetaminophen {
            tips.append("3 or more alcoholic drinks a day raises the risk of liver damage from acetaminophen. Talk to a pharmacist or doctor before taking it.")
        }
        if afterRecentSurgery && !day.proteinAtMeals {
            tips.append("Protein helps wounds and bone heal after surgery. Try adding eggs, dairy, fish, chicken, beans or tofu to each meal.")
        }
        if day.fruitVegServings < fruitVegGoal {
            let more = fruitVegGoal - day.fruitVegServings
            tips.append("Try adding \(more) more serving\(more == 1 ? "" : "s") of fruit or vegetables. A handful of berries or a side salad counts.")
        }
        if day.sugaryDrinks > 0 {
            tips.append("Swap a sugary drink for water, sparkling water or unsweetened tea.")
        }
        if day.waterGlasses < waterGoal {
            tips.append("Keep a water bottle nearby. Aim for about \(waterGoal) glasses a day, more if it is hot or you are active.")
        }
        if day.caffeineAfter2pm {
            tips.append("Caffeine late in the day can disturb sleep, and poor sleep makes pain worse. Try switching to decaf after 2 pm.")
        }
        if day.alcoholDrinks > 0 && tips.count < 3 {
            tips.append("Alcohol can make sleep lighter and interacts with some pain medicines. Keeping it low helps both sleep and pain.")
        }
        if day.ultraProcessedSnacks > 1 {
            tips.append("For snacks, try nuts, fruit, yogurt or vegetables with hummus instead of packaged snacks.")
        }
        if !day.wholeGrains {
            tips.append("Swap white bread, rice or pasta for whole-grain versions for more fibre and steadier energy.")
        }
        if tips.isEmpty {
            tips.append("A great day of eating. Keep it up!")
        }
        return Array(tips.prefix(3))
    }

    /// Average score over the most recent `days` entries. Nil if there are none.
    static func average(_ scores: [Double]) -> Double? {
        guard !scores.isEmpty else { return nil }
        return (scores.reduce(0, +) / Double(scores.count) * 10).rounded() / 10
    }
}
