import Foundation
import Observation

struct Person: Codable, Identifiable, Hashable {
    var id = UUID()
    var name: String
    var budget: Double
}

struct ListItem: Codable, Identifiable, Hashable {
    var id: String              // product id
    var title: String
    var emoji: String
    var price: Double
    var retailerName: String
    var qty: Int = 1
    var personID: UUID?
    var bought = false
}

/// The shopper's gift list and the people they're buying for. Stored on the device only.
@Observable
final class GiftList {
    private(set) var items: [ListItem] = []
    private(set) var people: [Person] = []
    var shoppingFor: UUID?

    private let defaults: UserDefaults
    private static let itemsKey = "merrycart.items.v1"
    private static let peopleKey = "merrycart.people.v1"

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        items = Self.load([ListItem].self, Self.itemsKey, defaults) ?? []
        people = Self.load([Person].self, Self.peopleKey, defaults) ?? []
    }

    // MARK: items
    func contains(_ productID: String) -> Bool { items.contains { $0.id == productID } }

    func add(_ p: Product, for person: UUID? = nil) {
        let who = person ?? shoppingFor
        if let i = items.firstIndex(where: { $0.id == p.id }) {
            items[i].qty = min(items[i].qty + 1, 10)
            if who != nil { items[i].personID = who }
        } else {
            items.append(ListItem(id: p.id, title: p.title, emoji: p.symbol, price: p.price, retailerName: p.displayRetailer, personID: who))
        }
        save()
    }
    func remove(_ productID: String) { items.removeAll { $0.id == productID }; save() }
    func toggleBought(_ productID: String) {
        guard let i = items.firstIndex(where: { $0.id == productID }) else { return }
        items[i].bought.toggle(); save()
    }
    func setQty(_ productID: String, _ qty: Int) {
        guard let i = items.firstIndex(where: { $0.id == productID }) else { return }
        items[i].qty = max(1, min(qty, 10)); save()
    }
    func assign(_ productID: String, to person: UUID?) {
        guard let i = items.firstIndex(where: { $0.id == productID }) else { return }
        items[i].personID = person; save()
    }

    var total: Double { items.reduce(0) { $0 + $1.price * Double($1.qty) } }
    var toBuy: [ListItem] { items.filter { !$0.bought } }

    // MARK: people
    func addPerson(name: String, budget: Double) {
        let n = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !n.isEmpty else { return }
        people.append(Person(name: n, budget: max(0, budget))); save()
    }
    func removePerson(_ id: UUID) {
        people.removeAll { $0.id == id }
        for i in items.indices where items[i].personID == id { items[i].personID = nil }
        if shoppingFor == id { shoppingFor = nil }
        save()
    }
    func person(_ id: UUID?) -> Person? { id.flatMap { pid in people.first { $0.id == pid } } }
    func spent(on id: UUID) -> Double { items.filter { $0.personID == id }.reduce(0) { $0 + $1.price * Double($1.qty) } }

    // MARK: persistence
    private func save() {
        if let d = try? JSONEncoder().encode(items) { defaults.set(d, forKey: Self.itemsKey) }
        if let d = try? JSONEncoder().encode(people) { defaults.set(d, forKey: Self.peopleKey) }
    }
    private static func load<T: Decodable>(_ t: T.Type, _ key: String, _ d: UserDefaults) -> T? {
        d.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
    }
}

/// Season info from the server: countdown, shipping deadlines, options.
@Observable
final class MetaModel {
    var meta: Meta?
    var error: String?

    func load() async {
        do { meta = try await API.shared.meta(); error = nil }
        catch { self.error = error.localizedDescription }
    }

    var interests: [String] { meta?.interests ?? ["tech", "cooking", "coffee", "fitness", "outdoors", "reading", "music", "art", "beauty", "home", "gaming", "pets"] }
    var relationships: [String] { meta?.relationships ?? ["partner", "parent", "child", "sibling", "friend", "coworker", "grandparent"] }
    var isLastMinute: Bool { meta?.phase == "last_minute" }
}
