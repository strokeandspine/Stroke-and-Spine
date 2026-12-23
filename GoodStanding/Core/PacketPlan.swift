import Foundation

/// Ready-made packet recipes. Each one picks the vault items a typical application asks for.
enum PacketPreset: String, CaseIterable, Identifiable, Codable {
    case hospitalReappointment
    case newPrivileges
    case surgeryCenter
    case payerEnrollment
    case locums
    case everything

    var id: String { rawValue }

    var title: String {
        switch self {
        case .hospitalReappointment: "Hospital reappointment"
        case .newPrivileges: "New hospital privileges"
        case .surgeryCenter: "Surgery center"
        case .payerEnrollment: "Payer enrollment"
        case .locums: "Locums / new job"
        case .everything: "Everything"
        }
    }

    var systemImage: String {
        switch self {
        case .hospitalReappointment: "arrow.triangle.2.circlepath"
        case .newPrivileges: "cross.case"
        case .surgeryCenter: "stethoscope"
        case .payerEnrollment: "creditcard"
        case .locums: "briefcase"
        case .everything: "tray.full"
        }
    }

    /// Kinds this preset includes by default.
    var kinds: Set<CredentialKind> {
        switch self {
        case .hospitalReappointment:
            [.stateLicense, .dea, .stateControlledSubstance, .boardCertification, .malpractice, .cv,
             .lifeSupport, .immunization, .tbTest]
        case .newPrivileges, .locums:
            [.stateLicense, .dea, .stateControlledSubstance, .boardCertification, .hospitalPrivileges,
             .surgeryCenterPrivileges, .malpractice, .cv, .training, .lifeSupport, .immunization, .tbTest, .npi, .photoID]
        case .surgeryCenter:
            [.stateLicense, .dea, .stateControlledSubstance, .boardCertification, .hospitalPrivileges,
             .malpractice, .cv, .lifeSupport, .immunization, .tbTest, .photoID]
        case .payerEnrollment:
            [.stateLicense, .dea, .stateControlledSubstance, .boardCertification, .hospitalPrivileges,
             .malpractice, .cv, .training, .npi]
        case .everything:
            Set(CredentialKind.allCases)
        }
    }

    /// Kinds an application of this type almost always asks for; flagged if missing.
    var essentialKinds: [CredentialKind] {
        switch self {
        case .everything: []
        case .payerEnrollment: [.stateLicense, .malpractice, .cv, .npi]
        default: [.stateLicense, .dea, .boardCertification, .malpractice, .cv]
        }
    }

    var includesCMEByDefault: Bool { self == .hospitalReappointment || self == .everything }
}

/// What the packet builder needs to know about one vault item.
struct PacketCandidate: Equatable, Identifiable {
    var id: UUID
    var kind: CredentialKind
    var title: String
    var expiresOn: Date?
    var documentCount: Int
}

struct PacketWarning: Equatable, Identifiable {
    enum Level: Equatable { case problem, notice }
    var level: Level
    var message: String
    var id: String { message }
}

enum PacketPlanner {
    /// Items a preset selects by default, in packet order.
    static func defaultSelection(for preset: PacketPreset, from candidates: [PacketCandidate]) -> [UUID] {
        ordered(candidates.filter { preset.kinds.contains($0.kind) }).map(\.id)
    }

    /// A recipe's remembered selection, updated for the vault as it is now: deleted items drop out,
    /// and items added since the selection was saved join if the recipe includes their kind.
    /// Items the user had seen and left unticked stay unticked.
    static func mergedSelection(saved: Set<UUID>, seen: Set<UUID>, preset: PacketPreset,
                                candidates: [PacketCandidate]) -> Set<UUID> {
        let existing = Set(candidates.map(\.id))
        let added = candidates.filter { !seen.contains($0.id) && preset.kinds.contains($0.kind) }.map(\.id)
        return saved.intersection(existing).union(added)
    }

    /// Packet order: by kind (the order of `CredentialKind.allCases`), then title.
    static func ordered(_ candidates: [PacketCandidate]) -> [PacketCandidate] {
        let rank = Dictionary(uniqueKeysWithValues: CredentialKind.allCases.enumerated().map { ($1, $0) })
        return candidates.sorted {
            let a = rank[$0.kind] ?? 0, b = rank[$1.kind] ?? 0
            return a != b ? a < b : $0.title.localizedCaseInsensitiveCompare($1.title) == .orderedAscending
        }
    }

    static func warnings(preset: PacketPreset, selected: [PacketCandidate],
                         now: Date = Date(), calendar: Calendar = .current) -> [PacketWarning] {
        var warnings: [PacketWarning] = []
        let selectedKinds = Set(selected.map(\.kind))
        for kind in preset.essentialKinds where !selectedKinds.contains(kind) {
            warnings.append(PacketWarning(level: .notice, message: "No \(kind.title.lowercased()) included."))
        }
        for item in ordered(selected) {
            if let expires = item.expiresOn {
                let days = Countdown.daysUntil(expires, from: now, calendar: calendar)
                if days < 0 {
                    warnings.append(PacketWarning(level: .problem, message: "\(item.title) has expired."))
                } else if days <= 30 {
                    warnings.append(PacketWarning(level: .notice, message: "\(item.title) expires in \(days) day\(days == 1 ? "" : "s")."))
                }
            }
            if item.documentCount == 0 {
                warnings.append(PacketWarning(level: .notice, message: "\(item.title) has no document attached. It will appear on the cover sheet only."))
            }
        }
        return warnings
    }

    /// A safe file name like "Credentials - Mercy Hospital - 2026-12-19.pdf".
    static func fileName(preset: PacketPreset, recipient: String, date: Date = Date()) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        let label = recipient.trimmingCharacters(in: .whitespaces).isEmpty ? preset.title : recipient
        let safe = label.components(separatedBy: CharacterSet(charactersIn: "/\\:?%*|\"<>")).joined(separator: "-")
        return "Credentials - \(safe) - \(formatter.string(from: date)).pdf"
    }
}
