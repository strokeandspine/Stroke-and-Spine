import Foundation

struct FinderQuery: Equatable {
    var age: Int = 30
    var gender: String = "any"          // any | female | male
    var relationship: String = "friend"
    var minPrice: Double = 0
    var maxPrice: Double = 100
    var interests: Set<String> = []
    var needBy: Date? = nil

    var items: [URLQueryItem] {
        var q: [URLQueryItem] = [
            .init(name: "age", value: String(age)),
            .init(name: "gender", value: gender),
            .init(name: "relationship", value: relationship),
            .init(name: "minPrice", value: String(Int(minPrice))),
            .init(name: "maxPrice", value: String(Int(maxPrice))),
        ]
        if !interests.isEmpty { q.append(.init(name: "interests", value: interests.sorted().joined(separator: ","))) }
        if let needBy { q.append(.init(name: "needBy", value: DayFormat.string(needBy))) }
        return q
    }
}

enum APIError: LocalizedError {
    case badStatus(Int)
    var errorDescription: String? {
        switch self { case .badStatus(let s): "The gift service returned an error (\(s)). Please try again." }
    }
}

struct API {
    static let shared = API()

    let base: URL = {
        let s = Bundle.main.object(forInfoDictionaryKey: "MerryCartAPIBase") as? String
        return URL(string: s ?? "https://merrycart.strokeandspine.workers.dev")!
    }()
    var session: URLSession = .shared
    private let decoder = JSONDecoder()

    func url(_ path: String, _ query: [URLQueryItem] = []) -> URL {
        var c = URLComponents(url: base.appending(path: path), resolvingAgainstBaseURL: false)!
        let all = query + [URLQueryItem(name: "src", value: "ios")]
        c.queryItems = all
        return c.url!
    }

    /// Tracked affiliate link for a product (records the click, then redirects to the retailer).
    func buyURL(for productID: String) -> URL { url("go/\(productID)") }
    func absolute(_ path: String) -> URL {
        URL(string: path, relativeTo: base)?.absoluteURL ?? base
    }

    private func get<T: Decodable>(_ type: T.Type, _ path: String, _ query: [URLQueryItem] = []) async throws -> T {
        let (data, resp) = try await session.data(from: url(path, query))
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(code) else { throw APIError.badStatus(code) }
        return try decoder.decode(T.self, from: data)
    }

    func meta() async throws -> Meta { try await get(Meta.self, "api/meta") }
    func recommendations(_ q: FinderQuery) async throws -> [Product] { try await get(ResultsResponse.self, "api/recommendations", q.items).results }
    func deals() async throws -> [Product] { try await get(ResultsResponse.self, "api/deals").results }
    func fast(overnightOnly: Bool, by: Date?) async throws -> [Product] {
        var q = [URLQueryItem(name: "overnight", value: overnightOnly ? "1" : "0")]
        if let by { q.append(.init(name: "by", value: DayFormat.string(by))) }
        return try await get(ResultsResponse.self, "api/fast", q).results
    }
    func search(_ text: String) async throws -> [Product] { try await get(ResultsResponse.self, "api/search", [.init(name: "q", value: text)]).results }
    func product(_ id: String) async throws -> Product { try await get(Product.self, "api/products/\(id)") }

    func checkout(_ lines: [(id: String, qty: Int)]) async throws -> CheckoutResponse {
        var req = URLRequest(url: url("api/checkout"))
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "content-type")
        req.httpBody = try JSONSerialization.data(withJSONObject: ["items": lines.map { ["id": $0.id, "qty": $0.qty] }])
        let (data, resp) = try await session.data(for: req)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(code) else { throw APIError.badStatus(code) }
        return try decoder.decode(CheckoutResponse.self, from: data)
    }
}
