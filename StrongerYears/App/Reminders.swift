import Foundation
import UserNotifications

/// Weekly local notifications on training days. Nothing leaves the phone.
enum Reminders {
    static let prefix = "workout-reminder-"

    static func text(for day: ScheduledDay, name: String) -> (title: String, body: String) {
        let who = name.isEmpty ? "" : ", \(name)"
        let parts = day.bodyParts.map { $0.rawValue.lowercased() }
        let list = ListFormatter.localizedString(byJoining: Array(parts.prefix(3)))
        return ("Time for your workout\(who)", "Today: \(day.name) (\(list)). Start with your warm-up.")
    }

    static func requestPermission() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    /// Replaces all workout reminders with one per scheduled day.
    static func reschedule(for profile: TrainerProfile) async {
        let center = UNUserNotificationCenter.current()
        let ids = (1...7).map { "\(prefix)\($0)" }
        center.removePendingNotificationRequests(withIdentifiers: ids)
        guard profile.remindersEnabled else { return }

        let settings = await center.notificationSettings()
        guard settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional else { return }

        for day in profile.schedule {
            let text = text(for: day, name: profile.name)
            let content = UNMutableNotificationContent()
            content.title = text.title
            content.body = text.body
            content.sound = .default
            var when = profile.reminderTime
            when.weekday = day.weekday
            let trigger = UNCalendarNotificationTrigger(dateMatching: when, repeats: true)
            try? await center.add(UNNotificationRequest(identifier: "\(prefix)\(day.weekday)", content: content, trigger: trigger))
        }
    }
}
