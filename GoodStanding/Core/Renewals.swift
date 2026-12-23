import Foundation

/// How urgent a credential's renewal is. Ordered most urgent first.
enum RenewalUrgency: Int, Comparable, CaseIterable {
    case expired
    case critical   // within 30 days
    case soon       // within the reminder lead time (or 90 days)
    case ok
    case missingDate
    case noExpiration

    static func < (lhs: Self, rhs: Self) -> Bool { lhs.rawValue < rhs.rawValue }

    var title: String {
        switch self {
        case .expired: "Expired"
        case .critical: "Due within 30 days"
        case .soon: "Coming up"
        case .ok: "Current"
        case .missingDate: "Add expiration date"
        case .noExpiration: "Does not expire"
        }
    }

    var needsAttention: Bool { self == .expired || self == .critical || self == .soon || self == .missingDate }
}

enum Countdown {
    /// Whole calendar days from `now` to `date`. Negative once the date has passed.
    static func daysUntil(_ date: Date, from now: Date = Date(), calendar: Calendar = .current) -> Int {
        let start = calendar.startOfDay(for: now)
        let end = calendar.startOfDay(for: date)
        return calendar.dateComponents([.day], from: start, to: end).day ?? 0
    }

    static func urgency(expiresOn: Date?, expires: Bool, leadDays: Int,
                        now: Date = Date(), calendar: Calendar = .current) -> RenewalUrgency {
        guard expires else { return .noExpiration }
        guard let expiresOn else { return .missingDate }
        let days = daysUntil(expiresOn, from: now, calendar: calendar)
        if days < 0 { return .expired }
        if days <= 30 { return .critical }
        if days <= max(leadDays, 90) { return .soon }
        return .ok
    }

    /// "Expires today", "Expires tomorrow", "23 days left", "Expired 4 days ago", "1 yr 2 mo left".
    static func label(expiresOn: Date, now: Date = Date(), calendar: Calendar = .current) -> String {
        let days = daysUntil(expiresOn, from: now, calendar: calendar)
        switch days {
        case ..<(-1): return "Expired \(-days) days ago"
        case -1: return "Expired yesterday"
        case 0: return "Expires today"
        case 1: return "Expires tomorrow"
        case 2...120: return "\(days) days left"
        default:
            let parts = calendar.dateComponents([.year, .month],
                                                from: calendar.startOfDay(for: now),
                                                to: calendar.startOfDay(for: expiresOn))
            let years = parts.year ?? 0, months = parts.month ?? 0
            if years == 0 { return "\(months) mo left" }
            if months == 0 { return "\(years) yr left" }
            return "\(years) yr \(months) mo left"
        }
    }
}

/// When to send renewal reminders for one expiration date.
enum ReminderPlan {
    /// Days before expiration that always get a reminder if they fall inside the lead time.
    static let checkpoints = [180, 120, 90, 60, 30, 14, 7, 1, 0]

    /// Reminder offsets (days before expiration) for a lead time: the lead day itself plus
    /// every checkpoint inside it, largest first.
    static func offsets(leadDays: Int) -> [Int] {
        let lead = max(0, leadDays)
        return Array(Set([lead] + checkpoints.filter { $0 <= lead })).sorted(by: >)
    }

    /// Future reminder dates at `hour` local time, paired with days-before-expiration.
    static func reminders(expiresOn: Date, leadDays: Int, hour: Int = 9,
                          now: Date = Date(), calendar: Calendar = .current) -> [(daysBefore: Int, date: Date)] {
        let expiryDay = calendar.startOfDay(for: expiresOn)
        return offsets(leadDays: leadDays).compactMap { offset in
            guard let day = calendar.date(byAdding: .day, value: -offset, to: expiryDay),
                  let fire = calendar.date(bySettingHour: hour, minute: 0, second: 0, of: day),
                  fire > now else { return nil }
            return (offset, fire)
        }
    }

    static func message(title: String, daysBefore: Int) -> String {
        switch daysBefore {
        case 0: "\(title) expires today."
        case 1: "\(title) expires tomorrow."
        default: "\(title) expires in \(daysBefore) days. Start the renewal now."
        }
    }
}
