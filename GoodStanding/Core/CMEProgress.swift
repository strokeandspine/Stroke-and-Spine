import Foundation

/// A CME activity reduced to what progress needs.
struct CMEEntry: Equatable {
    var date: Date
    var credits: Double
    var type: CreditType
    var topics: Set<CMETopic>
}

/// A requirement reduced to what progress needs.
struct CMERequirementSpec: Equatable {
    var requiredCredits: Double
    /// nil = no start (one-time requirements count everything up to the end date).
    var cycleStart: Date?
    var cycleEnd: Date?
    /// Empty = any credit type counts.
    var acceptedTypes: Set<CreditType>
    var topic: CMETopic?
}

struct CMEProgress: Equatable {
    var earned: Double
    var required: Double
    /// Days until the cycle ends; nil if there is no end date.
    var daysLeft: Int?
    var matchingCount: Int

    var remaining: Double { max(0, required - earned) }
    var fraction: Double { required <= 0 ? 1 : min(1, earned / required) }
    var isMet: Bool { earned + 0.0001 >= required }

    /// Credits per month still needed to finish on time, or nil if met, no deadline, or
    /// under 45 days left (a monthly pace means nothing that close to the deadline).
    var creditsPerMonthNeeded: Double? {
        guard !isMet, let daysLeft, daysLeft >= 45 else { return nil }
        return remaining / max(1, Double(daysLeft) / 30.44)
    }

    var status: Status {
        if isMet { return .met }
        guard let daysLeft else { return .inProgress }
        if daysLeft < 0 { return .overdue }
        // Not complete with 60 days or less to go.
        if daysLeft <= 60 { return .atRisk }
        return .inProgress
    }

    enum Status: Equatable {
        case met, inProgress, atRisk, overdue

        var title: String {
            switch self {
            case .met: "Complete"
            case .inProgress: "In progress"
            case .atRisk: "Due soon"
            case .overdue: "Past due"
            }
        }
    }
}

enum CMECalculator {
    static func matches(_ entry: CMEEntry, _ spec: CMERequirementSpec, calendar: Calendar = .current) -> Bool {
        let day = calendar.startOfDay(for: entry.date)
        if let start = spec.cycleStart, day < calendar.startOfDay(for: start) { return false }
        if let end = spec.cycleEnd, day > calendar.startOfDay(for: end) { return false }
        if !spec.acceptedTypes.isEmpty && !spec.acceptedTypes.contains(entry.type) { return false }
        if let topic = spec.topic, !entry.topics.contains(topic) { return false }
        return true
    }

    static func progress(for spec: CMERequirementSpec, entries: [CMEEntry],
                         now: Date = Date(), calendar: Calendar = .current) -> CMEProgress {
        let matching = entries.filter { matches($0, spec, calendar: calendar) }
        let earned = matching.reduce(0) { $0 + max(0, $1.credits) }
        let daysLeft = spec.cycleEnd.map { Countdown.daysUntil($0, from: now, calendar: calendar) }
        return CMEProgress(earned: earned, required: spec.requiredCredits, daysLeft: daysLeft,
                           matchingCount: matching.count)
    }

    /// Credits per calendar year, newest year first.
    static func totalsByYear(_ entries: [CMEEntry], calendar: Calendar = .current) -> [(year: Int, credits: Double)] {
        var totals: [Int: Double] = [:]
        for entry in entries {
            totals[calendar.component(.year, from: entry.date), default: 0] += max(0, entry.credits)
        }
        return totals.map { ($0.key, $0.value) }.sorted { $0.year > $1.year }
    }

    /// "12.5", "8", "0.25"
    static func format(_ credits: Double) -> String {
        let rounded = (credits * 100).rounded() / 100
        if rounded == rounded.rounded() { return String(Int(rounded)) }
        var text = String(format: "%.2f", rounded)
        while text.hasSuffix("0") { text.removeLast() }
        return text
    }
}
