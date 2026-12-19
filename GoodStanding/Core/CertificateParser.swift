import Foundation

/// Suggestions read from the text of a scanned CME certificate. Every field is a guess the
/// user confirms before saving.
struct CertificateSuggestion: Equatable {
    var credits: Double?
    var creditType: CreditType?
    var date: Date?
    var title: String?
    var provider: String?
    var topics: Set<CMETopic> = []
}

enum CertificateParser {
    static func parse(_ text: String, calendar: Calendar = Calendar(identifier: .gregorian)) -> CertificateSuggestion {
        let lines = text.components(separatedBy: .newlines)
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }
        let flat = lines.joined(separator: " ")

        var suggestion = CertificateSuggestion()
        suggestion.creditType = creditType(in: flat)
        suggestion.credits = credits(in: flat)
        suggestion.date = latestDate(in: flat, calendar: calendar)
        suggestion.title = title(in: lines)
        suggestion.provider = provider(in: lines)
        suggestion.topics = topics(in: flat)
        return suggestion
    }

    // MARK: Credit type

    static func creditType(in text: String) -> CreditType? {
        let lower = text.lowercased()
        if lower.contains("category 1-a") || lower.contains("category 1a") { return .aoa1A }
        if lower.contains("category 1-b") || lower.contains("category 1b") { return .aoa1B }
        if lower.contains("ama pra category 1") || lower.contains("category 1 credit") { return .amaPRA1 }
        if lower.contains("ama pra category 2") || lower.contains("category 2 credit") { return .amaPRA2 }
        if lower.contains("prescribed credit") || lower.contains("aafp") { return .aafpPrescribed }
        if lower.contains("maintenance of certification") || lower.range(of: #"\bmoc\b"#, options: .regularExpression) != nil { return .moc }
        return nil
    }

    // MARK: Credits

    private static let numberPattern = #"(\d{1,3}(?:\.\d{1,2})?)"#
    private static let unitPattern = #"\s*(?:ama\s+pra\s+category\s+[12]|aoa\s+category\s+1-?[ab]|category\s+[12]|cme|credit|contact\s+hour|hour|moc|point)"#

    /// Prefers a number near "awarded", "earned" or "claimed" (credits actually received) over
    /// "a maximum of" (credits the activity is designated for).
    static func credits(in text: String) -> Double? {
        let lower = text.lowercased()
        let pattern = numberPattern + unitPattern
        guard let regex = try? NSRegularExpression(pattern: pattern) else { return nil }
        let range = NSRange(lower.startIndex..., in: lower)
        var best: (value: Double, score: Int)?
        for match in regex.matches(in: lower, range: range) {
            guard let numberRange = Range(match.range(at: 1), in: lower),
                  let value = Double(lower[numberRange]), value > 0, value <= 200 else { continue }
            let contextStart = lower.index(numberRange.lowerBound, offsetBy: -40, limitedBy: lower.startIndex) ?? lower.startIndex
            let context = lower[contextStart..<numberRange.lowerBound]
            // The "1" in "Category 1 Credits" is a category, not a count.
            if context.hasSuffix("category ") || context.hasSuffix("category") { continue }
            var score = 1
            if ["awarded", "earned", "claimed", "received", "credits:", "credit:", "total"].contains(where: context.contains) { score = 3 }
            if context.contains("maximum") { score = 0 }
            if best == nil || score > best!.score { best = (value, score) }
        }
        return best?.value
    }

    // MARK: Dates

    private static let months = ["january", "february", "march", "april", "may", "june", "july",
                                 "august", "september", "october", "november", "december"]

    static func dates(in text: String, calendar: Calendar) -> [Date] {
        let lower = text.lowercased()
        var results: [Date] = []
        func add(_ y: Int, _ m: Int, _ d: Int) {
            guard (1900...2100).contains(y), (1...12).contains(m), (1...31).contains(d) else { return }
            var c = DateComponents(); c.year = y; c.month = m; c.day = d; c.hour = 12
            if let date = calendar.date(from: c), calendar.component(.day, from: date) == d { results.append(date) }
        }
        let monthAlternation = months.map { String($0.prefix(3)) + "[a-z]*\\.?" }.joined(separator: "|")
        let patterns: [(String, ([String]) -> Void)] = [
            // January 5, 2026 / Jan. 5 2026
            ("\\b(\(monthAlternation))\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})", { g in
                if let m = monthIndex(g[0]), let d = Int(g[1]), let y = Int(g[2]) { add(y, m, d) }
            }),
            // 5 January 2026
            ("\\b(\\d{1,2})\\s+(\(monthAlternation))\\s+(\\d{4})", { g in
                if let d = Int(g[0]), let m = monthIndex(g[1]), let y = Int(g[2]) { add(y, m, d) }
            }),
            // 2026-01-05
            ("\\b(\\d{4})-(\\d{1,2})-(\\d{1,2})\\b", { g in
                if let y = Int(g[0]), let m = Int(g[1]), let d = Int(g[2]) { add(y, m, d) }
            }),
            // 01/05/2026 (US order)
            ("\\b(\\d{1,2})/(\\d{1,2})/(\\d{4})\\b", { g in
                if let m = Int(g[0]), let d = Int(g[1]), let y = Int(g[2]) { add(y, m, d) }
            }),
        ]
        for (pattern, handle) in patterns {
            guard let regex = try? NSRegularExpression(pattern: pattern) else { continue }
            for match in regex.matches(in: lower, range: NSRange(lower.startIndex..., in: lower)) {
                let groups = (1..<match.numberOfRanges).compactMap { i -> String? in
                    Range(match.range(at: i), in: lower).map { String(lower[$0]) }
                }
                if groups.count == match.numberOfRanges - 1 { handle(groups) }
            }
        }
        return results
    }

    /// Certificates often show the activity date and the issue date; the later one is when
    /// the credit was earned or awarded.
    static func latestDate(in text: String, calendar: Calendar) -> Date? {
        dates(in: text, calendar: calendar).max()
    }

    private static func monthIndex(_ token: String) -> Int? {
        let prefix = String(token.prefix(3))
        return months.firstIndex { $0.hasPrefix(prefix) }.map { $0 + 1 }
    }

    // MARK: Title and provider

    private static let titleLeads = ["for participating in", "for completing", "has completed", "successfully completed",
                                     "has participated in", "participated in", "attended", "for the activity", "activity title:", "title:"]

    static func title(in lines: [String]) -> String? {
        for (index, line) in lines.enumerated() {
            let lower = line.lowercased()
            guard let lead = titleLeads.first(where: { lower.contains($0) }),
                  let leadRange = lower.range(of: lead) else { continue }
            let rest = String(line[leadRange.upperBound...]).trimmingCharacters(in: .whitespacesAndNewlines.union(.punctuationCharacters))
            let candidate = rest.count >= 6 ? rest : (index + 1 < lines.count ? lines[index + 1] : "")
            let cleaned = candidate.trimmingCharacters(in: CharacterSet(charactersIn: "\"“”'‘’ .:"))
            if cleaned.count >= 4, !isBoilerplate(cleaned) { return cleaned }
        }
        return nil
    }

    private static let providerLeads = ["presented by", "provided by", "sponsored by", "jointly provided by", "accredited provider:", "provider:"]

    static func provider(in lines: [String]) -> String? {
        for (index, line) in lines.enumerated() {
            let lower = line.lowercased()
            guard let lead = providerLeads.first(where: { lower.contains($0) }),
                  let leadRange = lower.range(of: lead) else { continue }
            let rest = String(line[leadRange.upperBound...]).trimmingCharacters(in: .whitespacesAndNewlines.union(.punctuationCharacters))
            let candidate = rest.count >= 3 ? rest : (index + 1 < lines.count ? lines[index + 1] : "")
            if candidate.count >= 3 { return candidate }
        }
        return nil
    }

    private static func isBoilerplate(_ text: String) -> Bool {
        let lower = text.lowercased()
        return lower.hasPrefix("this activity") || lower.contains("ama pra") || lower.contains("accreditation council")
    }

    // MARK: Topics

    private static let topicKeywords: [CMETopic: [String]] = [
        .substanceUseDisorder: ["substance use", "addiction", "opioid use disorder", "mate act", "buprenorphine"],
        .opioidPrescribing: ["opioid prescribing", "controlled substance", "safe prescribing", "opioid"],
        .painManagement: ["pain management", "management of pain"],
        .implicitBias: ["implicit bias", "unconscious bias"],
        .ethics: ["ethics", "ethical"],
        .riskManagement: ["risk management"],
        .patientSafety: ["patient safety", "medical error"],
        .endOfLife: ["end-of-life", "end of life", "palliative"],
        .childAbuse: ["child abuse"],
        .domesticViolence: ["domestic violence", "intimate partner"],
        .humanTrafficking: ["human trafficking"],
        .infectionControl: ["infection control"],
        .suicidePrevention: ["suicide"],
        .radiationSafety: ["radiation safety", "fluoroscopy"],
        .culturalCompetency: ["cultural competency", "cultural competence"],
    ]

    static func topics(in text: String) -> Set<CMETopic> {
        let lower = text.lowercased()
        return Set(topicKeywords.filter { _, words in words.contains(where: lower.contains) }.map(\.key))
    }
}
