import Foundation
import Observation

/// One logged glass (or more) of a smoothie. Nutrition is copied in, so the entry stays right
/// even if the recipe is later edited or deleted.
struct LogEntry: Codable, Identifiable, Hashable {
    let id: UUID
    let date: Date
    let recipeID: String
    let recipeName: String
    let glasses: Double
    let perGlass: NutrientValues

    var values: NutrientValues { perGlass.scaled(by: glasses) }
}

/// Daily totals the user aims for from smoothies.
struct DailyTargets: Codable, Hashable {
    var kcal: Double = 600
    var protein: Double = 60
    var carbs: Double = 60
    var fat: Double = 20
}

struct DayTotal: Identifiable, Hashable {
    let day: Date
    let values: NutrientValues
    let count: Int
    var id: Date { day }
}

/// What the user drank and when, kept on the device for the last `keepDays` days.
@Observable
final class DailyLog {
    private(set) var entries: [LogEntry]
    private(set) var targets: DailyTargets
    @ObservationIgnored private let entriesFile: JSONFile<[LogEntry]>
    @ObservationIgnored private let targetsFile: JSONFile<DailyTargets>
    @ObservationIgnored private let calendar: Calendar

    static let keepDays = 90

    init(entriesFile: JSONFile<[LogEntry]> = JSONFile(name: "daily-log"),
         targetsFile: JSONFile<DailyTargets> = JSONFile(name: "daily-targets"),
         calendar: Calendar = .current) {
        self.entriesFile = entriesFile
        self.targetsFile = targetsFile
        self.calendar = calendar
        self.entries = entriesFile.load() ?? []
        self.targets = targetsFile.load() ?? DailyTargets()
    }

    @discardableResult
    func log(_ recipe: Recipe, perGlass: Nutrition, glasses: Double = 1, date: Date = .now) -> LogEntry {
        let entry = LogEntry(id: UUID(), date: date, recipeID: recipe.id, recipeName: recipe.name,
                             glasses: glasses, perGlass: perGlass.values)
        entries.append(entry)
        entries.sort { $0.date < $1.date }
        trim(now: date)
        entriesFile.save(entries)
        return entry
    }

    func remove(_ entry: LogEntry) {
        entries.removeAll { $0.id == entry.id }
        entriesFile.save(entries)
    }

    func setTargets(_ newTargets: DailyTargets) {
        targets = newTargets
        targetsFile.save(targets)
    }

    func entries(on day: Date) -> [LogEntry] {
        entries.filter { calendar.isDate($0.date, inSameDayAs: day) }
    }

    func totals(on day: Date) -> NutrientValues {
        entries(on: day).reduce(NutrientValues.zero) { $0 + $1.values }
    }

    /// One total per day, oldest first, ending with `endingOn`. Days with nothing logged are included as zero.
    func dailyTotals(days: Int, endingOn end: Date = .now) -> [DayTotal] {
        let last = calendar.startOfDay(for: end)
        return (0..<max(days, 0)).reversed().compactMap { offset in
            guard let day = calendar.date(byAdding: .day, value: -offset, to: last) else { return nil }
            let dayEntries = entries(on: day)
            return DayTotal(day: day, values: dayEntries.reduce(NutrientValues.zero) { $0 + $1.values }, count: dayEntries.count)
        }
    }

    /// Days in a row, ending today or yesterday, with at least one smoothie logged.
    func streak(asOf now: Date = .now) -> Int {
        var day = calendar.startOfDay(for: now)
        if entries(on: day).isEmpty {
            guard let yesterday = calendar.date(byAdding: .day, value: -1, to: day) else { return 0 }
            day = yesterday
        }
        var count = 0
        while !entries(on: day).isEmpty {
            count += 1
            guard let previous = calendar.date(byAdding: .day, value: -1, to: day) else { break }
            day = previous
        }
        return count
    }

    private func trim(now: Date) {
        guard let cutoff = calendar.date(byAdding: .day, value: -Self.keepDays, to: calendar.startOfDay(for: now)) else { return }
        entries.removeAll { $0.date < cutoff }
    }
}
