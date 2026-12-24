import Foundation

/// Weights are always stored in pounds; this only changes what people see and type.
enum WeightUnit: String, CaseIterable, Identifiable, Codable {
    case pounds = "lb"
    case kilograms = "kg"

    var id: String { rawValue }
    var title: String { self == .pounds ? "Pounds (lb)" : "Kilograms (kg)" }

    static let storageKey = "weightUnit"
    static let poundsPerKilogram = 2.20462

    /// The person's choice, from Settings.
    static var current: WeightUnit {
        WeightUnit(rawValue: UserDefaults.standard.string(forKey: storageKey) ?? "") ?? .pounds
    }

    func fromPounds(_ lb: Double) -> Double {
        self == .pounds ? lb : lb / Self.poundsPerKilogram
    }

    func toPounds(_ value: Double) -> Double {
        self == .pounds ? value : value * Self.poundsPerKilogram
    }

    /// Rounds to what you can actually load: whole pounds, or half kilograms.
    func rounded(_ value: Double) -> Double {
        self == .pounds ? value.rounded() : (value * 2).rounded() / 2
    }

    /// "12 lb" or "5.5 kg" from a weight stored in pounds.
    func format(pounds lb: Double) -> String {
        "\(Progression.formatWeight(rounded(fromPounds(lb)))) \(rawValue)"
    }

    /// Step for the +/- buttons when logging a set.
    func inputStep(for exercise: StrengthExercise) -> Double {
        switch (self, exercise.equipment) {
        case (.pounds, .machines): return 5
        case (.pounds, _): return 1
        case (.kilograms, .machines): return 2.5
        case (.kilograms, _): return 0.5
        }
    }
}

/// "1 minute", "2 minutes".
func plural(_ count: Int, _ word: String) -> String {
    "\(count) \(word)\(count == 1 ? "" : "s")"
}
