import Foundation
import SwiftData
import UIKit

/// Sample records for the automated walkthrough and App Store screenshots.
/// Loaded only when the app is launched with `-demoData`. Every name and number is made up.
enum DemoData {
    @MainActor
    static func seed(into context: ModelContext) {
        let existing = (try? context.fetchCount(FetchDescriptor<ProviderProfile>())) ?? 0
        guard existing == 0 else { return }
        let calendar = Calendar.current
        func days(_ offset: Int) -> Date { calendar.date(byAdding: .day, value: offset, to: Date()) ?? Date() }

        let profile = ProviderProfile()
        profile.fullName = "Jordan Avery"
        profile.degree = "MD"
        profile.specialty = "Neurosurgery"
        profile.npi = "1234567893"
        profile.email = "jordan.avery@example.com"
        profile.phone = "(555) 010-0199"
        profile.isOnboarded = true
        context.insert(profile)

        func add(_ kind: CredentialKind, title: String? = nil, state: String = "", issuer: String = "", number: String = "",
                 issued: Int? = nil, expires: Int? = nil, document: Bool = true) {
            let credential = Credential(kind: kind, title: title)
            credential.jurisdiction = state
            credential.issuer = issuer
            credential.number = number
            credential.issuedOn = issued.map(days)
            credential.expiresOn = expires.map(days)
            context.insert(credential)
            if document, let doc = sampleDocument(title: credential.displayTitle, detail: number) {
                context.insert(doc)
                doc.credential = credential
            }
        }

        add(.stateLicense, state: "CA", issuer: "Medical Board of California", number: "A 000000", issued: -707, expires: 23)
        add(.dea, state: "CA", issuer: "Drug Enforcement Administration", number: "FA0000000", issued: -850, expires: 245)
        add(.boardCertification, title: "Neurological surgery board certification", issuer: "ABNS", number: "00000", issued: -2100, expires: 1550)
        add(.hospitalPrivileges, title: "Example General Hospital", issuer: "Example General Hospital", issued: -655, expires: 75)
        add(.malpractice, issuer: "Example Mutual Insurance", number: "POL-000000", issued: -368, expires: -3)
        add(.cv, document: true)
        add(.immunization, title: "Influenza vaccine", issuer: "Employee Health", issued: -60, expires: 305)
        add(.lifeSupport, title: "ACLS", issuer: "American Heart Association", issued: -400, expires: 330, document: false)

        func cme(_ title: String, _ provider: String, daysAgo: Int, credits: Double,
                 type: CreditType = .amaPRA1, topics: Set<CMETopic> = []) {
            let activity = CMEActivity()
            activity.title = title
            activity.provider = provider
            activity.completedOn = days(-daysAgo)
            activity.credits = credits
            activity.creditType = type
            activity.topics = topics
            context.insert(activity)
        }

        cme("Annual Scientific Meeting", "Example Neurosurgical Society", daysAgo: 40, credits: 18.5)
        cme("Safe Opioid Prescribing", "Example CME Institute", daysAgo: 95, credits: 4, topics: [.opioidPrescribing, .substanceUseDisorder])
        cme("Spine Journal Club", "Example General Hospital", daysAgo: 150, credits: 6, type: .amaPRA2)
        cme("Implicit Bias in Clinical Care", "Example CME Institute", daysAgo: 210, credits: 1, topics: [.implicitBias])
        cme("Stroke Update", "Example Stroke Association", daysAgo: 420, credits: 8.25)

        let license = CMERequirement(template: .stateLicense)
        license.name = "California license"
        license.requiredCredits = 50
        license.cycleStart = days(-707)
        license.cycleEnd = days(23)
        context.insert(license)

        let mate = CMERequirement(template: .deaMATE)
        mate.notes = RequirementTemplate.deaMATE.guidance
        context.insert(mate)

        try? context.save()
    }

    static func sampleDocument(title: String, detail: String) -> StoredDocument? {
        let size = CGSize(width: 850, height: 1100)
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: size, format: format).image { context in
            UIColor.white.setFill()
            context.fill(CGRect(origin: .zero, size: size))
            UIColor.darkGray.setStroke()
            context.stroke(CGRect(origin: .zero, size: size).insetBy(dx: 30, dy: 30))
            let center = NSMutableParagraphStyle()
            center.alignment = .center
            ("SAMPLE" as NSString).draw(in: CGRect(x: 60, y: 140, width: 730, height: 80),
                                        withAttributes: [.font: UIFont.boldSystemFont(ofSize: 56), .foregroundColor: UIColor.lightGray, .paragraphStyle: center])
            (title as NSString).draw(in: CGRect(x: 60, y: 300, width: 730, height: 160),
                                     withAttributes: [.font: UIFont.systemFont(ofSize: 40, weight: .semibold), .foregroundColor: UIColor.black, .paragraphStyle: center])
            (detail as NSString).draw(in: CGRect(x: 60, y: 500, width: 730, height: 60),
                                      withAttributes: [.font: UIFont.systemFont(ofSize: 30), .foregroundColor: UIColor.darkGray, .paragraphStyle: center])
        }
        return DocumentFactory.make(from: [image], name: title)
    }
}
