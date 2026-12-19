import UIKit
import PDFKit

/// Builds one PDF: a cover sheet listing every item, an optional CME transcript,
/// then each item's current documents in order. PDFs are inserted page by page (text stays
/// selectable); photos become captioned pages.
struct PacketBuilder {
    struct Options {
        var recipient: String = ""
        var includeCoverSheet = true
        var includeCMETranscript = false
        var includeCMECertificates = false
        var cmeSince: Date = Calendar.current.date(byAdding: .year, value: -2, to: Date()) ?? Date()
    }

    var profile: ProviderProfile
    var credentials: [Credential]
    var activities: [CMEActivity]
    var preset: PacketPreset
    var options: Options

    private static let page = CGRect(x: 0, y: 0, width: 612, height: 792)
    private static let margin: CGFloat = 48

    private var cmeInRange: [CMEActivity] {
        activities.filter { $0.completedOn >= Calendar.current.startOfDay(for: options.cmeSince) }
            .sorted { $0.completedOn > $1.completedOn }
    }

    @MainActor
    func build() throws -> URL {
        let output = PDFDocument()
        // Copied pages can lose their content if the source document is released before the
        // packet is written, so keep every source alive until then.
        var sources: [PDFDocument] = []

        func append(_ data: Data) {
            guard let doc = PDFDocument(data: data), !doc.isLocked else { return }
            sources.append(doc)
            for index in 0..<doc.pageCount {
                if let page = doc.page(at: index)?.copy() as? PDFPage {
                    output.insert(page, at: output.pageCount)
                }
            }
        }

        if options.includeCoverSheet { append(summaryPages()) }

        for credential in credentials {
            for document in credential.currentDocuments {
                append(document.isPDF ? document.data : imagePage(document, caption: credential.displayTitle))
            }
        }

        if options.includeCMECertificates {
            for activity in cmeInRange {
                for document in activity.documents where !document.isArchived {
                    append(document.isPDF ? document.data : imagePage(document, caption: "CME: \(activity.title)"))
                }
            }
        }

        if output.pageCount == 0 { append(summaryPages()) }

        let name = PacketPlanner.fileName(preset: preset, recipient: options.recipient)
        let url = TempFiles.url(named: name)
        guard let data = output.dataRepresentation() else { throw BuildError.couldNotWrite }
        try data.write(to: url, options: [.atomic, .completeFileProtection])
        sources.removeAll()
        return url
    }

    enum BuildError: LocalizedError {
        case couldNotWrite
        var errorDescription: String? { "The packet could not be created." }
    }

    // MARK: Image pages

    private func imagePage(_ document: StoredDocument, caption: String) -> Data {
        UIGraphicsPDFRenderer(bounds: Self.page).pdfData { context in
            context.beginPage()
            let captionRect = CGRect(x: Self.margin, y: 24, width: Self.page.width - Self.margin * 2, height: 18)
            (caption as NSString).draw(in: captionRect, withAttributes: Style.caption)
            guard let image = UIImage(data: document.data) else { return }
            let area = CGRect(x: 24, y: 48, width: Self.page.width - 48, height: Self.page.height - 72)
            image.draw(in: DocumentFactory.aspectFit(image.size, in: area))
        }
    }

    // MARK: Cover sheet and CME transcript

    private func summaryPages() -> Data {
        let renderer = UIGraphicsPDFRenderer(bounds: Self.page)
        return renderer.pdfData { context in
            var writer = PageWriter(context: context, footer: footerText)
            writer.newPage()

            writer.text("Credentials packet", Style.title, spacingAfter: 4)
            let prepared = options.recipient.trimmingCharacters(in: .whitespaces)
            writer.text((prepared.isEmpty ? preset.title : "Prepared for \(prepared)") + " · " + Self.dateFormatter.string(from: Date()),
                        Style.subtitle, spacingAfter: 18)

            writer.text(profile.displayName.isEmpty ? "Name not set" : profile.displayName, Style.heading, spacingAfter: 4)
            var contact: [String] = []
            if !profile.specialty.isEmpty { contact.append(profile.specialty) }
            if !profile.npi.isEmpty { contact.append("NPI \(profile.npi)") }
            if !profile.email.isEmpty { contact.append(profile.email) }
            if !profile.phone.isEmpty { contact.append(profile.phone) }
            if !contact.isEmpty { writer.text(contact.joined(separator: " · "), Style.body, spacingAfter: 2) }
            if !profile.address.isEmpty { writer.text(profile.address, Style.body, spacingAfter: 2) }
            writer.space(16)

            writer.text("Contents", Style.heading, spacingAfter: 8)
            let columns: [CGFloat] = [0.40, 0.22, 0.19, 0.19]
            writer.row(["Item", "Number", "Issued", "Expires"], widths: columns, style: Style.tableHeader)
            writer.rule()
            if credentials.isEmpty {
                writer.text("No items selected.", Style.body, spacingAfter: 4)
            }
            for credential in credentials {
                var item = credential.displayTitle
                if !credential.issuer.isEmpty { item += "\n" + credential.issuer }
                let expires: String
                if !credential.kind.expires { expires = "—" }
                else if let date = credential.expiresOn {
                    expires = Self.dateFormatter.string(from: date) + (credential.urgency == .expired ? " (expired)" : "")
                } else { expires = "Not entered" }
                writer.row([item,
                            credential.number.isEmpty ? "—" : credential.number,
                            credential.issuedOn.map { Self.dateFormatter.string(from: $0) } ?? "—",
                            expires],
                           widths: columns, style: Style.body)
            }

            if options.includeCMETranscript {
                writer.space(20)
                let list = cmeInRange
                let total = list.reduce(0) { $0 + $1.credits }
                writer.text("CME transcript", Style.heading, spacingAfter: 2)
                writer.text("Since \(Self.dateFormatter.string(from: options.cmeSince)) · \(CMECalculator.format(total)) credits",
                            Style.subtitle, spacingAfter: 8)
                let byType = Dictionary(grouping: list, by: \.creditType)
                    .map { "\($0.key.title): \(CMECalculator.format($0.value.reduce(0) { $0 + $1.credits }))" }
                    .sorted()
                if !byType.isEmpty { writer.text(byType.joined(separator: " · "), Style.body, spacingAfter: 8) }
                let cmeColumns: [CGFloat] = [0.15, 0.47, 0.24, 0.14]
                writer.row(["Date", "Activity", "Type", "Credits"], widths: cmeColumns, style: Style.tableHeader)
                writer.rule()
                for activity in list {
                    let title = activity.provider.isEmpty ? activity.title : "\(activity.title)\n\(activity.provider)"
                    writer.row([Self.shortDate.string(from: activity.completedOn), title,
                                activity.creditType.title, CMECalculator.format(activity.credits)],
                               widths: cmeColumns, style: Style.body)
                }
            }

            writer.space(20)
            writer.text("Copies of the documents follow. Generated from the provider's own records with \(AppText.appName); verify with primary sources.",
                        Style.caption, spacingAfter: 0)
        }
    }

    private var footerText: String {
        var parts = [profile.displayName.isEmpty ? "Credentials packet" : profile.displayName]
        let recipient = options.recipient.trimmingCharacters(in: .whitespaces)
        if !recipient.isEmpty { parts.append("for \(recipient)") }
        parts.append(Self.dateFormatter.string(from: Date()))
        return parts.joined(separator: " · ")
    }

    static let dateFormatter: DateFormatter = {
        let f = DateFormatter()
        f.dateFormat = "MMM d, yyyy"
        return f
    }()

    static let shortDate: DateFormatter = {
        let f = DateFormatter()
        f.dateFormat = "MM/dd/yy"
        return f
    }()

    // MARK: Layout helpers

    private enum Style {
        static func paragraph(_ font: UIFont, color: UIColor = .black) -> [NSAttributedString.Key: Any] {
            let p = NSMutableParagraphStyle()
            p.lineBreakMode = .byWordWrapping
            return [.font: font, .foregroundColor: color, .paragraphStyle: p]
        }
        static let title = paragraph(.systemFont(ofSize: 24, weight: .bold))
        static let subtitle = paragraph(.systemFont(ofSize: 11), color: .darkGray)
        static let heading = paragraph(.systemFont(ofSize: 14, weight: .semibold))
        static let body = paragraph(.systemFont(ofSize: 10))
        static let tableHeader = paragraph(.systemFont(ofSize: 9, weight: .semibold), color: .darkGray)
        static let caption = paragraph(.systemFont(ofSize: 8), color: .gray)
    }

    /// Top-to-bottom text layout with automatic page breaks.
    private struct PageWriter {
        let context: UIGraphicsPDFRendererContext
        let footer: String
        var y: CGFloat = 0
        var pageNumber = 0

        var width: CGFloat { PacketBuilder.page.width - PacketBuilder.margin * 2 }
        var bottom: CGFloat { PacketBuilder.page.height - PacketBuilder.margin }

        init(context: UIGraphicsPDFRendererContext, footer: String) {
            self.context = context
            self.footer = footer
        }

        mutating func newPage() {
            context.beginPage()
            pageNumber += 1
            y = PacketBuilder.margin
            let footerRect = CGRect(x: PacketBuilder.margin, y: PacketBuilder.page.height - 30, width: width, height: 12)
            ("\(footer) · Page \(pageNumber)" as NSString).draw(in: footerRect, withAttributes: Style.caption)
        }

        private func height(_ text: String, _ attrs: [NSAttributedString.Key: Any], width: CGFloat) -> CGFloat {
            ceil((text as NSString).boundingRect(with: CGSize(width: width, height: .greatestFiniteMagnitude),
                                                 options: [.usesLineFragmentOrigin, .usesFontLeading],
                                                 attributes: attrs, context: nil).height)
        }

        mutating func ensure(_ needed: CGFloat) {
            if y + needed > bottom { newPage() }
        }

        mutating func text(_ text: String, _ attrs: [NSAttributedString.Key: Any], spacingAfter: CGFloat) {
            let h = height(text, attrs, width: width)
            ensure(h)
            (text as NSString).draw(in: CGRect(x: PacketBuilder.margin, y: y, width: width, height: h), withAttributes: attrs)
            y += h + spacingAfter
        }

        mutating func row(_ cells: [String], widths: [CGFloat], style: [NSAttributedString.Key: Any]) {
            let gap: CGFloat = 8
            let cellWidths = widths.map { $0 * width - gap }
            let h = zip(cells, cellWidths).map { height($0, style, width: $1) }.max() ?? 0
            ensure(h + 6)
            var x = PacketBuilder.margin
            for (cell, cellWidth) in zip(cells, cellWidths) {
                (cell as NSString).draw(in: CGRect(x: x, y: y, width: cellWidth, height: h), withAttributes: style)
                x += cellWidth + gap
            }
            y += h + 6
        }

        mutating func rule() {
            let path = UIBezierPath()
            path.move(to: CGPoint(x: PacketBuilder.margin, y: y))
            path.addLine(to: CGPoint(x: PacketBuilder.margin + width, y: y))
            UIColor.lightGray.setStroke()
            path.lineWidth = 0.5
            path.stroke()
            y += 6
        }

        mutating func space(_ amount: CGFloat) { y += amount }
    }
}
