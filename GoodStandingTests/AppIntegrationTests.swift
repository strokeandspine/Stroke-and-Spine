import XCTest
import SwiftData
import PDFKit
import UIKit
@testable import GoodStanding

/// Tests that need the iOS frameworks (SwiftData, PDFKit, Vision), so they run on a simulator only.
@MainActor
final class AppIntegrationTests: XCTestCase {
    /// Kept for the whole test: a context must not outlive its container.
    private var container: ModelContainer?

    private func makeContext() throws -> ModelContext {
        let schema = Schema(AppSchema.models)
        let container = try ModelContainer(for: schema, configurations: [ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)])
        self.container = container
        return container.mainContext
    }

    private func textImage(_ text: String) -> UIImage {
        let size = CGSize(width: 1700, height: 2200)
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { context in
            UIColor.white.setFill()
            context.fill(CGRect(origin: .zero, size: size))
            (text as NSString).draw(in: CGRect(x: 120, y: 160, width: 1460, height: 1900),
                                    withAttributes: [.font: UIFont.systemFont(ofSize: 44), .foregroundColor: UIColor.black])
        }
    }

    func testDemoDataSeedsOnceAndCascadesDeletes() throws {
        let context = try makeContext()
        DemoData.seed(into: context)
        DemoData.seed(into: context)
        XCTAssertEqual(try context.fetchCount(FetchDescriptor<ProviderProfile>()), 1)
        let credentials = try context.fetch(FetchDescriptor<Credential>())
        XCTAssertEqual(credentials.count, 8)
        let documentsBefore = try context.fetchCount(FetchDescriptor<StoredDocument>())
        XCTAssertEqual(documentsBefore, 7)

        let license = try XCTUnwrap(credentials.first { $0.kind == .stateLicense })
        XCTAssertEqual(license.urgency, .critical)
        XCTAssertEqual(license.currentDocuments.count, 1)
        context.delete(license)
        try context.save()
        XCTAssertEqual(try context.fetchCount(FetchDescriptor<StoredDocument>()), documentsBefore - 1)

        let requirement = try XCTUnwrap(try context.fetch(FetchDescriptor<CMERequirement>()).first { $0.name == "California license" })
        let progress = requirement.progress(try context.fetch(FetchDescriptor<CMEActivity>()))
        XCTAssertEqual(progress.earned, 37.75)
    }

    func testPacketContainsCoverSheetImagesAndPDFPages() throws {
        let context = try makeContext()
        let profile = ProviderProfile()
        profile.fullName = "Jordan Avery"
        context.insert(profile)

        let license = Credential(kind: .stateLicense)
        license.number = "A 123456"
        license.expiresOn = Date().addingTimeInterval(86_400 * 200)
        context.insert(license)
        let photo = try XCTUnwrap(DocumentFactory.make(from: [textImage("License")], name: "License"))
        XCTAssertFalse(photo.isPDF)
        context.insert(photo)
        photo.credential = license
        let old = try XCTUnwrap(DocumentFactory.make(from: [textImage("Old license")], name: "Old"))
        old.isArchived = true
        context.insert(old)
        old.credential = license

        let cv = Credential(kind: .cv)
        context.insert(cv)
        let twoPages = try XCTUnwrap(DocumentFactory.make(from: [textImage("CV page 1"), textImage("CV page 2")], name: "CV"))
        XCTAssertTrue(twoPages.isPDF)
        context.insert(twoPages)
        twoPages.credential = cv
        try context.save()

        var options = PacketBuilder.Options()
        options.recipient = "Example Hospital"
        let url = try PacketBuilder(profile: profile, credentials: [license, cv], activities: [],
                                    preset: .hospitalReappointment, options: options).build()
        let packet = try XCTUnwrap(PDFDocument(url: url))
        // Cover sheet + current license photo + 2 CV pages. The archived document is left out.
        XCTAssertEqual(packet.pageCount, 4)
        let cover = packet.page(at: 0)?.string ?? ""
        XCTAssertTrue(cover.contains("Credentials packet"), cover)
        XCTAssertTrue(cover.contains("Jordan Avery"), cover)
        XCTAssertTrue(cover.contains("A 123456"), cover)
        XCTAssertTrue(cover.contains("Example Hospital"), cover)
        XCTAssertTrue(url.lastPathComponent.hasPrefix("Credentials - Example Hospital - "))
        XCTAssertFalse(DocumentFactory.isUnlockedPDF(Data("not a pdf".utf8)))
        XCTAssertTrue(DocumentFactory.isUnlockedPDF(twoPages.data))
    }

    func testCertificateIsReadFromAnImage() async throws {
        let certificate = """
        Example Neurosurgical Society
        Certificate of Attendance
        Jordan Avery, MD
        has participated in
        Annual Scientific Meeting
        Credits awarded: 18.5 AMA PRA Category 1 Credits
        Issued April 28, 2026
        """
        let text = await TextRecognizer.text(in: [textImage(certificate)])
        try XCTSkipIf(text.isEmpty, "Text recognition is not available on this simulator")
        let suggestion = CertificateParser.parse(text)
        XCTAssertEqual(suggestion.credits, 18.5, text)
        XCTAssertEqual(suggestion.creditType, .amaPRA1, text)
        XCTAssertEqual(suggestion.title, "Annual Scientific Meeting", text)
        XCTAssertNotNil(suggestion.date, text)
    }
}
