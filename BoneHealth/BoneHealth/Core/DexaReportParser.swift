import Foundation

/// Pulls DEXA results out of text read from a photo of a report (one string per table row).
/// The person always checks the numbers before saving — this only saves typing.
enum DexaReportParser {
    struct Result: Equatable {
        var sites: [DexaSiteResult] = []
        var trabecularBoneScore: Double?
        var fraxMajorPercent: Double?
        var fraxHipPercent: Double?
        var machine: String = ""

        var isEmpty: Bool { sites.isEmpty && trabecularBoneScore == nil && fraxMajorPercent == nil && fraxHipPercent == nil }

        static func == (a: Result, b: Result) -> Bool {
            a.sites.map(\.comparable) == b.sites.map(\.comparable) && a.trabecularBoneScore == b.trabecularBoneScore
                && a.fraxMajorPercent == b.fraxMajorPercent && a.fraxHipPercent == b.fraxHipPercent && a.machine == b.machine
        }
    }

    static func parse(lines: [String]) -> Result {
        var result = Result()
        var seen = Set<String>()
        /// Which table we're in, for bare "Total" rows (Hologic uses "Total" for the spine, the hip and the forearm).
        var section: DexaSite?
        /// Side named in the table heading ("Left Hip"), used when rows don't repeat it.
        var sectionSide = ""

        for raw in lines {
            let line = normalize(raw)
            let lower = line.lowercased()

            if result.machine.isEmpty {
                if lower.contains("hologic") || lower.contains("horizon") || lower.contains("discovery") { result.machine = "Hologic" }
                else if lower.contains("lunar") || lower.contains("prodigy") || lower.contains("idxa") { result.machine = "GE Lunar" }
            }

            // FRAX lines come first so "hip fracture" isn't read as a hip BMD row.
            if lower.contains("fracture") || lower.contains("frax") || lower.contains("probability") {
                if lower.contains("major") || lower.contains("osteoporotic") {
                    if result.fraxMajorPercent == nil, let v = percent(in: line) { result.fraxMajorPercent = v }
                    continue
                }
                if lower.contains("hip") {
                    if result.fraxHipPercent == nil, let v = percent(in: line) { result.fraxHipPercent = v }
                    continue
                }
            }

            if lower.contains("tbs") || lower.contains("trabecular bone score") {
                if result.trabecularBoneScore == nil,
                   let v = decimals(in: line).first(where: { (0.8...1.8).contains($0.value) && $0.places >= 2 }) {
                    result.trabecularBoneScore = v.value
                }
                continue
            }

            if let current = self.sectionHint(in: lower) {
                if current != section { sectionSide = "" }
                section = current
                let named = self.side(in: lower, site: current)
                if !named.isEmpty { sectionSide = named }
            }
            // Left–right differences and averages aren't separate results.
            if lower.contains("diff") || lower.contains("mean") || lower.contains("average") { continue }
            guard var site = self.site(in: lower) else { continue }
            if site == .totalHip, lower.hasPrefix("total"), !lower.contains("hip"), !lower.contains("femur"), let section {
                site = section == .femoralNeck ? .totalHip : section
            }
            var side = self.side(in: lower, site: site)
            if side.isEmpty, site != .lumbarSpine { side = sectionSide }
            let key = "\(site.rawValue)-\(side)"
            guard !seen.contains(key) else { continue }

            let numbers = decimals(in: line)
            let bmd = numbers.first { $0.places >= 3 && (0.2...2.0).contains($0.value) }?.value
            let scores = numbers.filter { $0.places == 1 && (-6.0...4.0).contains($0.value) }.map(\.value)
            guard bmd != nil || !scores.isEmpty else { continue }

            seen.insert(key)
            result.sites.append(DexaSiteResult(site: site, side: side, bmd: bmd,
                                               tScore: scores.first, zScore: scores.count > 1 ? scores[1] : nil))
        }
        return result
    }

    // MARK: Pieces

    /// OCR often reads the minus sign as a dash or en dash, and commas as decimal points.
    static func normalize(_ s: String) -> String {
        var t = s.replacingOccurrences(of: "−", with: "-")
            .replacingOccurrences(of: "–", with: "-")
            .replacingOccurrences(of: "—", with: "-")
        // "-2,6" → "-2.6" when a comma sits between digits.
        t = t.replacingOccurrences(of: #"(\d),(\d)"#, with: "$1.$2", options: .regularExpression)
        // "- 2.6" → "-2.6"
        t = t.replacingOccurrences(of: #"-\s+(\d)"#, with: "-$1", options: .regularExpression)
        return t
    }

    static func site(in lower: String) -> DexaSite? {
        if lower.contains("neck") { return .femoralNeck }
        if lower.contains("total") && (lower.contains("hip") || lower.contains("femur")) { return .totalHip }
        if lower.contains("radius") || lower.contains("forearm") || lower.contains("1/3") || lower.contains("33%") { return .forearm }
        if lower.range(of: #"l\s?[1-4]\s?-\s?l\s?[1-4]"#, options: .regularExpression) != nil
            || lower.contains("lumbar") || lower.contains("ap spine") || lower.hasPrefix("spine") { return .lumbarSpine }
        if lower.hasPrefix("total") || lower.hasPrefix("hip") { return .totalHip }
        return nil
    }

    /// Headings and single-vertebra rows tell us which table the following rows belong to.
    static func sectionHint(in lower: String) -> DexaSite? {
        if lower.range(of: #"\bl[1-4]\b"#, options: .regularExpression) != nil || lower.contains("spine") || lower.contains("lumbar") {
            return .lumbarSpine
        }
        if lower.contains("radius") || lower.contains("forearm") || lower.contains("ulna") { return .forearm }
        if lower.contains("femur") || lower.contains("hip") || lower.contains("neck") || lower.contains("troch") { return .totalHip }
        return nil
    }

    static func side(in lower: String, site: DexaSite) -> String {
        guard site != .lumbarSpine else { return "" }
        if lower.range(of: #"\b(left|lt)\b"#, options: .regularExpression) != nil { return "Left" }
        if lower.range(of: #"\b(right|rt)\b"#, options: .regularExpression) != nil { return "Right" }
        return ""
    }

    struct Number: Equatable {
        var value: Double
        var places: Int
    }

    /// Signed decimal numbers in reading order, with how many decimal places each had.
    /// Region labels like "L1-L4" have no decimal point, so they are skipped.
    static func decimals(in line: String) -> [Number] {
        guard let regex = try? NSRegularExpression(pattern: #"(?<![\d.])-?\d+\.\d+(?![\d.])"#) else { return [] }
        let range = NSRange(line.startIndex..., in: line)
        return regex.matches(in: line, range: range).compactMap { match in
            guard let r = Range(match.range, in: line) else { return nil }
            let text = String(line[r])
            guard let value = Double(text), let dot = text.firstIndex(of: ".") else { return nil }
            return Number(value: value, places: text.distance(from: dot, to: text.endIndex) - 1)
        }
    }

    /// The last number in the line that looks like a percentage (0–100).
    static func percent(in line: String) -> Double? {
        guard let regex = try? NSRegularExpression(pattern: #"(\d{1,2}(?:\.\d)?)\s*%"#) else { return nil }
        let range = NSRange(line.startIndex..., in: line)
        let values = regex.matches(in: line, range: range).compactMap { m -> Double? in
            guard let r = Range(m.range(at: 1), in: line) else { return nil }
            return Double(line[r])
        }
        if let last = values.last { return last }
        // Some reports leave out the % sign: take the last plain number under 100.
        return decimalsOrIntegers(in: line).last { $0 > 0 && $0 < 100 }
    }

    private static func decimalsOrIntegers(in line: String) -> [Double] {
        guard let regex = try? NSRegularExpression(pattern: #"(?<![\d.\-])\d{1,2}(?:\.\d)?(?![\d.])"#) else { return [] }
        let range = NSRange(line.startIndex..., in: line)
        return regex.matches(in: line, range: range).compactMap { m in
            Range(m.range, in: line).flatMap { Double(line[$0]) }
        }
    }
}

private extension DexaSiteResult {
    var comparable: String { "\(site.rawValue)|\(side)|\(bmd.map { String($0) } ?? "-")|\(tScore.map { String($0) } ?? "-")|\(zScore.map { String($0) } ?? "-")" }
}
