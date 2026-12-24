import Foundation

struct DealInfo: Codable, Hashable {
    var isDeal: Bool
    var pct: Double?
    var savings: Double?
    var atLow: Bool?
    var badges: [String]?
}

struct DeliveryInfo: Codable, Hashable {
    var method: String
    var label: String
    var arrives: String          // yyyy-MM-dd
    var price: Double?
    var instant: Bool?

    var arrivesDate: Date? { DayFormat.parse(arrives) }
    var isInstant: Bool { instant == true || method == "instant" }
}

struct Product: Codable, Identifiable, Hashable {
    var id: String
    var retailer: String
    var title: String
    var emoji: String?
    var category: String
    var price: Double
    var listPrice: Double?
    var rating: Double?
    var reviews: Int?
    var retailerName: String?
    var buyUrl: String?
    var deal: DealInfo?
    var delivery: DeliveryInfo?
    var deliveryOptions: [DeliveryInfo]?
    var reasons: [String]?
    var interests: [String]?
    var sample: Bool?

    var displayRetailer: String { retailerName ?? retailer.capitalized }
    var symbol: String { emoji ?? "🎁" }
    var isOnSale: Bool { deal?.isDeal == true }
}

struct Deadline: Codable, Hashable, Identifiable {
    var label: String
    var lastOrderDay: String?
    var lastOrderDayLabel: String
    var id: String { label }
}

struct Meta: Codable {
    var phase: String
    var phaseMessage: String?
    var christmasEve: String
    var daysToChristmas: Int
    var deadlines: [Deadline]
    var interests: [String]
    var relationships: [String]
    var sampleData: Bool?
    var disclosure: String
}

struct ResultsResponse: Codable { var results: [Product] }

struct CheckoutResponse: Codable {
    struct Item: Codable, Hashable { var id: String; var title: String; var qty: Int; var price: Double; var buyUrl: String }
    struct Retailer: Codable, Hashable, Identifiable {
        var retailer: String; var name: String; var subtotal: Double
        var checkoutUrl: String?; var items: [Item]
        var id: String { retailer }
    }
    var retailers: [Retailer]
    var total: Double
    var note: String
}

enum DayFormat {
    private static let parser: DateFormatter = {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()
    private static let display: DateFormatter = {
        let f = DateFormatter()
        f.timeZone = TimeZone(identifier: "UTC")
        f.setLocalizedDateFormatFromTemplate("EEE MMM d")
        return f
    }()
    static func parse(_ s: String) -> Date? { parser.date(from: s) }
    static func string(_ d: Date) -> String { parser.string(from: d) }
    static func pretty(_ s: String) -> String { parse(s).map { display.string(from: $0) } ?? s }

    /// "Today", "Tomorrow" or "Fri Dec 26", relative to the device's local calendar day.
    static func relative(_ s: String, now: Date = .now) -> String {
        let today = parser.string(from: localMidnightAsUTC(now))
        if s == today { return "Today" }
        if let d = parse(today), let t = Calendar(identifier: .gregorian).date(byAdding: .day, value: 1, to: d), parser.string(from: t) == s { return "Tomorrow" }
        return pretty(s)
    }
    private static func localMidnightAsUTC(_ d: Date) -> Date {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        var utc = Calendar(identifier: .gregorian); utc.timeZone = TimeZone(identifier: "UTC")!
        return utc.date(from: c) ?? d
    }
}

extension Double {
    var dollars: String { formatted(.currency(code: "USD")) }
}
