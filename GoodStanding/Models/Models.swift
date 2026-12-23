import Foundation
import SwiftData

// Everything is stored on the device with SwiftData. No account, no server.

@Model
final class ProviderProfile {
    var createdAt: Date
    var fullName: String
    var degree: String
    var specialty: String
    var npi: String
    var email: String
    var phone: String
    var address: String
    var appLockEnabled: Bool
    var remindersEnabled: Bool
    var reminderHour: Int
    var isOnboarded: Bool

    init() {
        createdAt = Date()
        fullName = ""
        degree = "MD"
        specialty = ""
        npi = ""
        email = ""
        phone = ""
        address = ""
        appLockEnabled = false
        remindersEnabled = true
        reminderHour = 9
        isOnboarded = false
    }

    var displayName: String {
        let name = fullName.trimmingCharacters(in: .whitespaces)
        guard !name.isEmpty else { return "" }
        return degree.isEmpty ? name : "\(name), \(degree)"
    }
}

/// A license, registration, certification, privilege, policy or record in the vault.
@Model
final class Credential {
    var id: UUID
    var createdAt: Date
    var kindRaw: String
    var title: String
    var issuer: String
    var number: String
    var jurisdiction: String
    var issuedOn: Date?
    var expiresOn: Date?
    var reminderLeadDays: Int
    var notes: String
    @Relationship(deleteRule: .cascade, inverse: \StoredDocument.credential)
    var documents: [StoredDocument] = []

    init(kind: CredentialKind, title: String? = nil) {
        id = UUID()
        createdAt = Date()
        kindRaw = kind.rawValue
        self.title = title ?? kind.title
        issuer = ""
        number = ""
        jurisdiction = ""
        reminderLeadDays = kind.defaultReminderLeadDays
        notes = ""
    }

    var kind: CredentialKind {
        get { CredentialKind(rawValue: kindRaw) ?? .other }
        set { kindRaw = newValue.rawValue }
    }

    var urgency: RenewalUrgency {
        Countdown.urgency(expiresOn: expiresOn, expires: kind.expires, leadDays: reminderLeadDays)
    }

    var currentDocuments: [StoredDocument] {
        documents.filter { !$0.isArchived }.sorted { $0.createdAt < $1.createdAt }
    }

    var archivedDocuments: [StoredDocument] {
        documents.filter(\.isArchived).sorted { $0.createdAt > $1.createdAt }
    }

    /// Title plus state, e.g. "State medical license · CA".
    var displayTitle: String {
        jurisdiction.isEmpty ? title : "\(title) · \(jurisdiction)"
    }

    var packetCandidate: PacketCandidate {
        PacketCandidate(id: id, kind: kind, title: displayTitle,
                        expiresOn: kind.expires ? expiresOn : nil, documentCount: currentDocuments.count)
    }
}

/// A CME activity with its certificate.
@Model
final class CMEActivity {
    var id: UUID
    var createdAt: Date
    var title: String
    var provider: String
    var completedOn: Date
    var credits: Double
    var creditTypeRaw: String
    var topicsRaw: [String]
    var notes: String
    @Relationship(deleteRule: .cascade, inverse: \StoredDocument.cmeActivity)
    var documents: [StoredDocument] = []

    init() {
        id = UUID()
        createdAt = Date()
        title = ""
        provider = ""
        completedOn = Date()
        credits = 1
        creditTypeRaw = CreditType.amaPRA1.rawValue
        topicsRaw = []
        notes = ""
    }

    var creditType: CreditType {
        get { CreditType(rawValue: creditTypeRaw) ?? .other }
        set { creditTypeRaw = newValue.rawValue }
    }

    var topics: Set<CMETopic> {
        get { Set(topicsRaw.compactMap(CMETopic.init(rawValue:))) }
        set { topicsRaw = newValue.map(\.rawValue).sorted() }
    }

    var entry: CMEEntry {
        CMEEntry(date: completedOn, credits: credits, type: creditType, topics: topics)
    }
}

/// How many credits are needed, by when, and which ones count.
@Model
final class CMERequirement {
    var id: UUID
    var createdAt: Date
    var name: String
    var requiredCredits: Double
    var cycleStart: Date?
    var cycleEnd: Date?
    var acceptedTypesRaw: [String]
    var topicRaw: String?
    var notes: String

    init(template: RequirementTemplate = .custom) {
        id = UUID()
        createdAt = Date()
        name = template.defaultName
        requiredCredits = template.defaultCredits
        topicRaw = template.defaultTopic?.rawValue
        acceptedTypesRaw = []
        notes = ""
        if !template.isOneTime {
            let calendar = Calendar.current
            let start = calendar.startOfDay(for: Date())
            cycleStart = start
            cycleEnd = calendar.date(byAdding: .year, value: template.defaultCycleYears, to: start)
        }
    }

    var acceptedTypes: Set<CreditType> {
        get { Set(acceptedTypesRaw.compactMap(CreditType.init(rawValue:))) }
        set { acceptedTypesRaw = newValue.map(\.rawValue).sorted() }
    }

    var topic: CMETopic? {
        get { topicRaw.flatMap(CMETopic.init(rawValue:)) }
        set { topicRaw = newValue?.rawValue }
    }

    var spec: CMERequirementSpec {
        CMERequirementSpec(requiredCredits: requiredCredits, cycleStart: cycleStart, cycleEnd: cycleEnd,
                           acceptedTypes: acceptedTypes, topic: topic)
    }

    func progress(_ activities: [CMEActivity]) -> CMEProgress {
        CMECalculator.progress(for: spec, entries: activities.map(\.entry))
    }
}

/// A scanned page set, photo or PDF. Images are stored as JPEG; scans with several pages as PDF.
@Model
final class StoredDocument {
    var id: UUID
    var createdAt: Date
    var name: String
    var isPDF: Bool
    var isArchived: Bool
    @Attribute(.externalStorage) var data: Data
    var credential: Credential?
    var cmeActivity: CMEActivity?

    init(name: String, data: Data, isPDF: Bool) {
        id = UUID()
        createdAt = Date()
        self.name = name
        self.data = data
        self.isPDF = isPDF
        isArchived = false
    }

    var fileExtension: String { isPDF ? "pdf" : "jpg" }
}

enum AppSchema {
    static let models: [any PersistentModel.Type] = [
        ProviderProfile.self, Credential.self, CMEActivity.self, CMERequirement.self, StoredDocument.self,
    ]
}
