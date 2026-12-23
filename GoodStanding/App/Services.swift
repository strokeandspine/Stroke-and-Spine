import Foundation
import LocalAuthentication
import UserNotifications
import UIKit
import Vision
import PDFKit

enum AppText {
    static let appName = "Good Standing"

    static let disclaimer = """
    Good Standing keeps your own records and reminds you of dates you enter. It does not check primary sources, \
    submit renewals or know your board's rules. Always confirm requirements and deadlines with your licensing board, \
    the DEA, your certifying board and each facility's medical staff office.
    """

    static let privacy = """
    Your documents are stored only on this iPhone, encrypted while the phone is locked. There is no account and no \
    server. A packet leaves your phone only when you share it.
    """
}

// MARK: - App lock

enum AppLock {
    static func authenticate() async -> Bool {
        let context = LAContext()
        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) else { return true }
        return (try? await context.evaluatePolicy(.deviceOwnerAuthentication,
                                                  localizedReason: "Unlock your credentials")) ?? false
    }
}

// MARK: - Temporary copies

/// Quick Look and the share sheet need real files. Copies go in one folder that is emptied
/// at launch, and cleared of anything older than an hour whenever the app comes forward,
/// so licenses and packets don't linger outside the encrypted store.
enum TempFiles {
    static var directory: URL {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("Shared", isDirectory: true)
        try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    static func url(named name: String) -> URL {
        let safe = name.components(separatedBy: CharacterSet(charactersIn: "/\\:")).joined(separator: "-")
        return directory.appendingPathComponent(safe.isEmpty ? "Document" : safe)
    }

    static func purge(olderThan age: TimeInterval = 0) {
        let files = (try? FileManager.default.contentsOfDirectory(at: directory,
                                                                  includingPropertiesForKeys: [.contentModificationDateKey])) ?? []
        let cutoff = Date().addingTimeInterval(-age)
        for file in files {
            let modified = (try? file.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? .distantPast
            if modified <= cutoff { try? FileManager.default.removeItem(at: file) }
        }
    }
}

// MARK: - Renewal reminders

/// Local notifications ahead of each expiration and CME deadline. iOS keeps at most 64
/// pending notifications per app, so only the soonest are scheduled; the list is rebuilt
/// whenever the app opens or a date changes.
enum RenewalReminders {
    static let prefix = "renewal-"
    static let limit = 60

    struct Item {
        var key: String
        var title: String
        var date: Date
        var body: String
    }

    static func requestPermission() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    static func cancelAll() async {
        let center = UNUserNotificationCenter.current()
        let pending = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix(prefix) }
        center.removePendingNotificationRequests(withIdentifiers: pending)
    }

    @MainActor
    static func reschedule(credentials: [Credential], requirements: [CMERequirement],
                           activities: [CMEActivity], hour: Int, enabled: Bool) async {
        let center = UNUserNotificationCenter.current()
        await cancelAll()
        guard enabled else { return }
        let settings = await center.notificationSettings()
        guard settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional else { return }

        var items: [Item] = []
        for credential in credentials where credential.kind.expires {
            guard let expires = credential.expiresOn else { continue }
            for reminder in ReminderPlan.reminders(expiresOn: expires, leadDays: credential.reminderLeadDays, hour: hour) {
                items.append(Item(key: "\(credential.id.uuidString)-\(reminder.daysBefore)",
                                  title: credential.displayTitle,
                                  date: reminder.date,
                                  body: ReminderPlan.message(title: credential.displayTitle, daysBefore: reminder.daysBefore)))
            }
        }
        for requirement in requirements {
            guard let end = requirement.cycleEnd else { continue }
            let progress = requirement.progress(activities)
            guard !progress.isMet else { continue }
            for reminder in ReminderPlan.reminders(expiresOn: end, leadDays: 90, hour: hour) where [90, 60, 30, 7].contains(reminder.daysBefore) {
                items.append(Item(key: "cme-\(requirement.id.uuidString)-\(reminder.daysBefore)",
                                  title: requirement.name,
                                  date: reminder.date,
                                  body: "\(CMECalculator.format(progress.remaining)) credits still needed for \(requirement.name). Due in \(reminder.daysBefore) days."))
            }
        }

        let calendar = Calendar.current
        for item in items.sorted(by: { $0.date < $1.date }).prefix(limit) {
            let content = UNMutableNotificationContent()
            content.title = item.title
            content.body = item.body
            content.sound = .default
            let parts = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: item.date)
            let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
            try? await center.add(UNNotificationRequest(identifier: prefix + item.key, content: content, trigger: trigger))
        }
    }
}

// MARK: - Documents

enum DocumentFactory {
    /// JPEG for a single image, PDF for several pages.
    static func make(from images: [UIImage], name: String) -> StoredDocument? {
        guard !images.isEmpty else { return nil }
        if images.count == 1, let jpeg = jpegData(images[0]) {
            return StoredDocument(name: name, data: jpeg, isPDF: false)
        }
        return StoredDocument(name: name, data: pdfData(from: images), isPDF: true)
    }

    static func jpegData(_ image: UIImage) -> Data? {
        downscaled(image, maxDimension: 2400).jpegData(compressionQuality: 0.75)
    }

    static func pdfData(from images: [UIImage]) -> Data {
        let pageRect = CGRect(x: 0, y: 0, width: 612, height: 792)
        return UIGraphicsPDFRenderer(bounds: pageRect).pdfData { context in
            for image in images {
                context.beginPage()
                let scaled = downscaled(image, maxDimension: 2400)
                scaled.draw(in: aspectFit(scaled.size, in: pageRect.insetBy(dx: 18, dy: 18)))
            }
        }
    }

    static func aspectFit(_ size: CGSize, in rect: CGRect) -> CGRect {
        guard size.width > 0, size.height > 0 else { return rect }
        let scale = min(rect.width / size.width, rect.height / size.height)
        let fitted = CGSize(width: size.width * scale, height: size.height * scale)
        return CGRect(x: rect.midX - fitted.width / 2, y: rect.midY - fitted.height / 2,
                      width: fitted.width, height: fitted.height)
    }

    static func downscaled(_ image: UIImage, maxDimension: CGFloat) -> UIImage {
        let longest = max(image.size.width, image.size.height)
        guard longest > maxDimension else { return image }
        let scale = maxDimension / longest
        let size = CGSize(width: image.size.width * scale, height: image.size.height * scale)
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { _ in
            image.draw(in: CGRect(origin: .zero, size: size))
        }
    }

    /// A temporary file for Quick Look or sharing.
    static func temporaryURL(for document: StoredDocument) -> URL? {
        let url = TempFiles.url(named: "\(document.name.isEmpty ? "Document" : document.name)-\(document.id.uuidString.prefix(6))")
            .appendingPathExtension(document.fileExtension)
        do {
            try document.data.write(to: url, options: [.atomic, .completeFileProtection])
            return url
        } catch {
            return nil
        }
    }

    /// Password-protected PDFs can't be previewed or added to a packet.
    static func isUnlockedPDF(_ data: Data) -> Bool {
        guard let pdf = PDFDocument(data: data) else { return false }
        return !pdf.isLocked && pdf.pageCount > 0
    }

    static func thumbnail(for document: StoredDocument, size: CGSize = CGSize(width: 160, height: 200)) -> UIImage? {
        if document.isPDF {
            return PDFDocument(data: document.data)?.page(at: 0)?.thumbnail(of: size, for: .mediaBox)
        }
        return UIImage(data: document.data)
    }
}

// MARK: - Text recognition (for CME certificates)

enum TextRecognizer {
    static func text(in images: [UIImage]) async -> String {
        var pages: [String] = []
        for image in images {
            if let page = await text(in: image) { pages.append(page) }
        }
        return pages.joined(separator: "\n")
    }

    static func text(in document: StoredDocument) async -> String {
        if document.isPDF, let pdf = PDFDocument(data: document.data) {
            if let embedded = pdf.string, !embedded.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                return embedded
            }
            var images: [UIImage] = []
            for index in 0..<min(pdf.pageCount, 3) {
                if let page = pdf.page(at: index) {
                    images.append(page.thumbnail(of: CGSize(width: 1700, height: 2200), for: .mediaBox))
                }
            }
            return await text(in: images)
        }
        guard let image = UIImage(data: document.data) else { return "" }
        return await text(in: [image])
    }

    private static func text(in image: UIImage) async -> String? {
        guard let cgImage = image.cgImage else { return nil }
        let orientation = image.cgOrientation
        return await Task.detached(priority: .userInitiated) { () -> String? in
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.usesLanguageCorrection = true
            let handler = VNImageRequestHandler(cgImage: cgImage, orientation: orientation)
            guard (try? handler.perform([request])) != nil else { return nil }
            let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
            return lines.joined(separator: "\n")
        }.value
    }
}

private extension UIImage {
    var cgOrientation: CGImagePropertyOrientation {
        switch imageOrientation {
        case .up: .up
        case .down: .down
        case .left: .left
        case .right: .right
        case .upMirrored: .upMirrored
        case .downMirrored: .downMirrored
        case .leftMirrored: .leftMirrored
        case .rightMirrored: .rightMirrored
        @unknown default: .up
        }
    }
}
