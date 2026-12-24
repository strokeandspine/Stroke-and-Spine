import Foundation

/// Reads and writes one Codable value as a JSON file in Application Support.
/// A file that is missing or unreadable loads as nil, so the app starts fresh instead of crashing.
struct JSONFile<Value: Codable> {
    let url: URL

    init(url: URL) {
        self.url = url
    }

    init(name: String) {
        let fm = FileManager.default
        let dir = (try? fm.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true))
            ?? fm.temporaryDirectory
        self.url = dir.appendingPathComponent("\(name).json")
    }

    func load() -> Value? {
        guard let data = try? Data(contentsOf: url) else { return nil }
        return try? Self.decoder.decode(Value.self, from: data)
    }

    func save(_ value: Value) {
        do {
            try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try Self.encoder.encode(value).write(to: url, options: .atomic)
        } catch {
            print("Smoothie Lab couldn't save \(url.lastPathComponent): \(error)")
        }
    }

    private static var encoder: JSONEncoder {
        let e = JSONEncoder()
        e.dateEncodingStrategy = .iso8601
        return e
    }

    private static var decoder: JSONDecoder {
        let d = JSONDecoder()
        d.dateDecodingStrategy = .iso8601
        return d
    }
}
