import Foundation
import UserNotifications

/// Local reminders for shipping deadlines. Nothing leaves the phone.
enum Reminders {
    static func schedule(_ deadlines: [Deadline]) async -> Int {
        let center = UNUserNotificationCenter.current()
        guard (try? await center.requestAuthorization(options: [.alert, .sound, .badge])) == true else { return 0 }
        center.removePendingNotificationRequests(withIdentifiers: deadlines.map { "deadline-\($0.label)" })

        var count = 0
        var cal = Calendar(identifier: .gregorian); cal.timeZone = .current
        for d in deadlines {
            guard let dayString = d.lastOrderDay, let day = DayFormat.parse(dayString) else { continue }
            // DayFormat dates are UTC midnights; rebuild the same calendar day at 9am local time.
            var utc = Calendar(identifier: .gregorian); utc.timeZone = TimeZone(identifier: "UTC")!
            var comps = utc.dateComponents([.year, .month, .day], from: day)
            comps.hour = 9
            guard let fire = cal.date(from: comps), fire > .now else { continue }

            let content = UNMutableNotificationContent()
            content.title = "Last day for \(d.label.lowercased())"
            content.body = "Order today so your gifts arrive by Christmas. Open MerryCart to see what still makes it."
            content.sound = .default
            let trigger = UNCalendarNotificationTrigger(dateMatching: cal.dateComponents([.year, .month, .day, .hour], from: fire), repeats: false)
            try? await center.add(UNNotificationRequest(identifier: "deadline-\(d.label)", content: content, trigger: trigger))
            count += 1
        }
        return count
    }
}
