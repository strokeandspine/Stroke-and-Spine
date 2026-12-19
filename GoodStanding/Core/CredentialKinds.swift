import Foundation

// Pure value types shared by the models, views and tests. No SwiftData or UIKit here,
// so this file (and the rest of Core/) can be unit-tested on any platform.

enum VaultSection: String, CaseIterable, Identifiable {
    case licenses = "Licenses & registrations"
    case boardAndPrivileges = "Board & privileges"
    case insurance = "Malpractice insurance"
    case training = "CV & training"
    case health = "Immunizations & health"
    case other = "Other"

    var id: String { rawValue }
}

enum CredentialKind: String, CaseIterable, Codable, Identifiable {
    case stateLicense
    case dea
    case stateControlledSubstance
    case boardCertification
    case hospitalPrivileges
    case surgeryCenterPrivileges
    case malpractice
    case cv
    case training
    case lifeSupport
    case immunization
    case tbTest
    case npi
    case photoID
    case other

    var id: String { rawValue }

    var title: String {
        switch self {
        case .stateLicense: "State medical license"
        case .dea: "DEA registration"
        case .stateControlledSubstance: "State controlled substance registration"
        case .boardCertification: "Board certification"
        case .hospitalPrivileges: "Hospital privileges"
        case .surgeryCenterPrivileges: "Surgery center privileges"
        case .malpractice: "Malpractice certificate of insurance"
        case .cv: "Curriculum vitae"
        case .training: "Diploma or training certificate"
        case .lifeSupport: "BLS / ACLS / ATLS card"
        case .immunization: "Immunization record"
        case .tbTest: "TB test or screening"
        case .npi: "NPI"
        case .photoID: "Photo ID"
        case .other: "Other document"
        }
    }

    var systemImage: String {
        switch self {
        case .stateLicense: "building.columns"
        case .dea, .stateControlledSubstance: "pills"
        case .boardCertification: "rosette"
        case .hospitalPrivileges: "cross.case"
        case .surgeryCenterPrivileges: "stethoscope"
        case .malpractice: "shield.lefthalf.filled"
        case .cv: "doc.text"
        case .training: "graduationcap"
        case .lifeSupport: "heart.text.square"
        case .immunization: "syringe"
        case .tbTest: "lungs"
        case .npi: "number"
        case .photoID: "person.text.rectangle"
        case .other: "doc"
        }
    }

    var section: VaultSection {
        switch self {
        case .stateLicense, .dea, .stateControlledSubstance, .npi: .licenses
        case .boardCertification, .hospitalPrivileges, .surgeryCenterPrivileges: .boardAndPrivileges
        case .malpractice: .insurance
        case .cv, .training, .lifeSupport: .training
        case .immunization, .tbTest: .health
        case .photoID, .other: .other
        }
    }

    var numberLabel: String {
        switch self {
        case .stateLicense, .stateControlledSubstance: "License number"
        case .dea: "DEA number"
        case .boardCertification: "Certificate ID"
        case .malpractice: "Policy number"
        case .npi: "NPI number"
        case .photoID: "ID number"
        case .immunization: "Lot number"
        default: "Number"
        }
    }

    var issuerLabel: String {
        switch self {
        case .stateLicense, .stateControlledSubstance: "Licensing board"
        case .boardCertification: "Certifying board"
        case .hospitalPrivileges, .surgeryCenterPrivileges: "Facility"
        case .malpractice: "Carrier"
        case .training: "Institution"
        case .lifeSupport: "Course provider"
        case .immunization, .tbTest: "Given by"
        default: "Issued by"
        }
    }

    /// Whether this kind normally has an expiration or renewal date.
    var expires: Bool {
        switch self {
        case .cv, .training, .npi: false
        default: true
        }
    }

    var showsJurisdiction: Bool {
        switch self {
        case .stateLicense, .stateControlledSubstance, .dea, .photoID: true
        default: false
        }
    }

    /// How far ahead to start reminding. Reappointment and privilege paperwork is usually
    /// due well before the expiration date, so those start earlier.
    var defaultReminderLeadDays: Int {
        switch self {
        case .hospitalPrivileges, .surgeryCenterPrivileges: 120
        case .stateLicense, .boardCertification: 90
        case .dea, .stateControlledSubstance, .malpractice: 60
        default: 30
        }
    }

    /// The renewal kinds the dashboard counts down to most prominently.
    static let renewalKinds: [CredentialKind] = [
        .stateLicense, .dea, .stateControlledSubstance, .boardCertification,
        .hospitalPrivileges, .surgeryCenterPrivileges, .malpractice,
    ]

    /// Offered during setup.
    static let starterKinds: [CredentialKind] = [
        .stateLicense, .dea, .boardCertification, .hospitalPrivileges, .malpractice, .cv, .immunization, .lifeSupport,
    ]
}

// MARK: - CME

enum CreditType: String, CaseIterable, Codable, Identifiable {
    case amaPRA1
    case amaPRA2
    case aoa1A
    case aoa1B
    case moc
    case aafpPrescribed
    case other

    var id: String { rawValue }

    var title: String {
        switch self {
        case .amaPRA1: "AMA PRA Category 1"
        case .amaPRA2: "AMA PRA Category 2"
        case .aoa1A: "AOA Category 1-A"
        case .aoa1B: "AOA Category 1-B"
        case .moc: "MOC (board points)"
        case .aafpPrescribed: "AAFP Prescribed"
        case .other: "Other"
        }
    }

    var shortTitle: String {
        switch self {
        case .amaPRA1: "Cat 1"
        case .amaPRA2: "Cat 2"
        case .aoa1A: "AOA 1-A"
        case .aoa1B: "AOA 1-B"
        case .moc: "MOC"
        case .aafpPrescribed: "AAFP"
        case .other: "Other"
        }
    }
}

/// Topics that state boards, the DEA and hospitals commonly mandate. The app does not
/// claim which topics a given state requires: the user sets that up in a requirement.
enum CMETopic: String, CaseIterable, Codable, Identifiable {
    case substanceUseDisorder
    case opioidPrescribing
    case painManagement
    case implicitBias
    case ethics
    case riskManagement
    case patientSafety
    case endOfLife
    case childAbuse
    case domesticViolence
    case humanTrafficking
    case infectionControl
    case suicidePrevention
    case radiationSafety
    case culturalCompetency

    var id: String { rawValue }

    var title: String {
        switch self {
        case .substanceUseDisorder: "Substance use disorders"
        case .opioidPrescribing: "Opioid / controlled substance prescribing"
        case .painManagement: "Pain management"
        case .implicitBias: "Implicit bias"
        case .ethics: "Medical ethics"
        case .riskManagement: "Risk management"
        case .patientSafety: "Patient safety / medical errors"
        case .endOfLife: "End-of-life care"
        case .childAbuse: "Child abuse recognition"
        case .domesticViolence: "Domestic violence"
        case .humanTrafficking: "Human trafficking"
        case .infectionControl: "Infection control"
        case .suicidePrevention: "Suicide prevention"
        case .radiationSafety: "Radiation safety / fluoroscopy"
        case .culturalCompetency: "Cultural competency"
        }
    }
}

/// Starting points for a CME requirement. Numbers are placeholders the user confirms
/// against their own board's rules, except the DEA training, which is federal.
enum RequirementTemplate: String, CaseIterable, Identifiable {
    case stateLicense
    case deaMATE
    case boardMOC
    case hospital
    case topic
    case custom

    var id: String { rawValue }

    var title: String {
        switch self {
        case .stateLicense: "State license renewal"
        case .deaMATE: "DEA one-time 8-hour training (MATE Act)"
        case .boardMOC: "Board certification (MOC / continuing certification)"
        case .hospital: "Hospital medical staff requirement"
        case .topic: "State-mandated topic"
        case .custom: "Custom"
        }
    }

    var defaultName: String {
        switch self {
        case .stateLicense: "State license CME"
        case .deaMATE: "DEA 8-hour SUD training"
        case .boardMOC: "Board MOC"
        case .hospital: "Hospital CME"
        case .topic: "Mandated topic"
        case .custom: ""
        }
    }

    var defaultCredits: Double {
        switch self {
        case .deaMATE: 8
        case .stateLicense: 50
        case .boardMOC: 25
        case .hospital: 20
        case .topic: 2
        case .custom: 10
        }
    }

    var defaultTopic: CMETopic? {
        switch self {
        case .deaMATE: .substanceUseDisorder
        case .topic: .opioidPrescribing
        default: nil
        }
    }

    /// One-time requirements count credits from any date.
    var isOneTime: Bool { self == .deaMATE }

    var defaultCycleYears: Int {
        switch self {
        case .boardMOC: 2
        case .hospital: 2
        default: 2
        }
    }

    var guidance: String {
        switch self {
        case .stateLicense:
            "Enter the hours and cycle dates from your licensing board. Requirements differ by state and by MD vs DO."
        case .deaMATE:
            "Since June 27, 2023, DEA registrants must attest at their next registration (new or renewal) to a one-time total of 8 hours of training on treating and managing patients with opioid or other substance use disorders. Board certification in addiction medicine or addiction psychiatry also satisfies it, as does graduating within 5 years of June 27, 2023 from a US medical, dental, PA or advanced practice nursing school whose curriculum included at least 8 hours of this content. Check current DEA guidance."
        case .boardMOC:
            "Enter your board's continuing certification points and cycle. Many boards use 2- to 5-year cycles."
        case .hospital:
            "Some medical staffs require CME between reappointments. Check your bylaws."
        case .topic:
            "Add one requirement for each topic your state requires, such as opioid prescribing or implicit bias."
        case .custom:
            "Set the credits, cycle dates, accepted credit types and an optional topic."
        }
    }
}
