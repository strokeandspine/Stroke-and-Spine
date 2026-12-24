import XCTest
@testable import MerryCart

final class MerryCartTests: XCTestCase {
    // Real responses captured from the live API, so a server change that breaks decoding fails here.
    static let recommendationsJSON = #"""
{"query":{"age":30,"gender":"any","relationship":"partner","minPrice":0,"maxPrice":100,"interests":[],"needBy":null,"limit":2},"results":[{"id":"amz-air-fryer","retailer":"amazon","sku":"B0SAMPLE11","title":"6-Quart Air Fryer","emoji":"🍟","category":"kitchen","price":79.99,"listPrice":129.99,"low30":74.99,"rating":4.7,"reviews":52300,"ageMin":18,"ageMax":99,"genders":["any"],"relationships":["parent","partner","sibling","grandparent"],"interests":["cooking","home"],"shipping":["overnight","two_day","standard"],"inStock":true,"sample":true,"dealEndsAt":"1970-01-03T00:00:00.000Z","retailerName":"Amazon","buyUrl":"/go/amz-air-fryer","deal":{"isDeal":true,"pct":38,"savings":50,"atLow":false,"endsAt":null,"score":53,"badges":["38% off"]},"delivery":{"method":"overnight","label":"Overnight (Prime)","businessDays":1,"cutoffHourET":12,"price":0,"saturday":true,"arrives":"2026-12-26"},"score":103.2,"reasons":["Popular gift for a partner","4.7★ from 52,300 reviews","38% off"]},{"id":"amz-tracker-tags","retailer":"amazon","sku":"B0SAMPLE05","title":"Bluetooth Item Tracker Tags, 4-pack","emoji":"📍","category":"electronics","price":69.99,"listPrice":99,"low30":69.99,"rating":4.7,"reviews":60200,"ageMin":16,"ageMax":99,"genders":["any"],"relationships":["partner","parent","child","sibling","friend","coworker","grandparent"],"interests":["tech","travel"],"shipping":["overnight","two_day","standard"],"inStock":true,"sample":true,"retailerName":"Amazon","buyUrl":"/go/amz-tracker-tags","deal":{"isDeal":true,"pct":29,"savings":29.01,"atLow":true,"endsAt":null,"score":57,"badges":["29% off","Lowest price in 30 days"]},"delivery":{"method":"overnight","label":"Overnight (Prime)","businessDays":1,"cutoffHourET":12,"price":0,"saturday":true,"arrives":"2026-12-26"},"score":101,"reasons":["Popular gift for a partner","4.7★ from 60,200 reviews","29% off"]}]}
"""#
    static let metaJSON = #"""
{"now":"2026-12-24T03:45:49.487Z","phase":"last_minute","phaseMessage":"Too late for shipping? Same-day delivery and instant e-gift cards still arrive in time.","christmasEve":"2026-12-24","daysToChristmas":2,"deadlines":[{"label":"Standard shipping","lastOrderDay":null,"lastOrderDayLabel":"Passed"},{"label":"2-day shipping","lastOrderDay":null,"lastOrderDayLabel":"Passed"},{"label":"Overnight","lastOrderDay":null,"lastOrderDayLabel":"Passed"}],"interests":["tech","gaming","cooking","coffee","fitness","outdoors","sports","reading","music","art","beauty","fashion","home","wellness","travel","pets"],"relationships":["partner","parent","child","sibling","friend","coworker","grandparent"],"retailers":[{"id":"amazon","name":"Amazon"},{"id":"walmart","name":"Walmart"},{"id":"target","name":"Target"},{"id":"bestbuy","name":"Best Buy"},{"id":"etsy","name":"Etsy"}],"sampleData":true,"disclosure":"We earn a commission from qualifying purchases made through links in this app, at no extra cost to you. As an Amazon Associate we earn from qualifying purchases."}
"""#

    func testDecodesRecommendations() throws {
        let r = try JSONDecoder().decode(ResultsResponse.self, from: Data(Self.recommendationsJSON.utf8))
        XCTAssertFalse(r.results.isEmpty)
        let p = r.results[0]
        XCTAssertFalse(p.title.isEmpty)
        XCTAssertGreaterThan(p.price, 0)
        XCTAssertNotNil(p.delivery)
        XCTAssertNotNil(DayFormat.parse(p.delivery!.arrives))
    }

    func testDecodesMeta() throws {
        let m = try JSONDecoder().decode(Meta.self, from: Data(Self.metaJSON.utf8))
        XCTAssertFalse(m.relationships.isEmpty)
        XCTAssertFalse(m.disclosure.isEmpty)
        XCTAssertEqual(m.deadlines.count, 3)
    }

    func testFinderQueryItems() {
        var q = FinderQuery()
        q.age = 12; q.relationship = "child"; q.maxPrice = 40; q.interests = ["gaming", "art"]
        let dict = Dictionary(uniqueKeysWithValues: q.items.map { ($0.name, $0.value ?? "") })
        XCTAssertEqual(dict["age"], "12")
        XCTAssertEqual(dict["relationship"], "child")
        XCTAssertEqual(dict["maxPrice"], "40")
        XCTAssertEqual(dict["interests"], "art,gaming")
        XCTAssertNil(dict["needBy"])
    }

    func testBuyURLGoesThroughTrackedRedirect() {
        let u = API.shared.buyURL(for: "amz-air-fryer").absoluteString
        XCTAssertTrue(u.contains("/go/amz-air-fryer"))
        XCTAssertTrue(u.contains("src=ios"))
    }

    func testGiftListPersistsAndBudgets() throws {
        let suite = "merrycart.tests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }

        let product = try JSONDecoder().decode(ResultsResponse.self, from: Data(Self.recommendationsJSON.utf8)).results[0]
        let list = GiftList(defaults: defaults)
        list.addPerson(name: "Mom", budget: 100)
        let mom = try XCTUnwrap(list.people.first)
        list.add(product, for: mom.id)
        list.add(product, for: mom.id)            // second add bumps quantity
        XCTAssertEqual(list.items.count, 1)
        XCTAssertEqual(list.items[0].qty, 2)
        XCTAssertEqual(list.spent(on: mom.id), product.price * 2, accuracy: 0.001)

        list.toggleBought(product.id)
        XCTAssertTrue(list.toBuy.isEmpty)

        let reloaded = GiftList(defaults: defaults)
        XCTAssertEqual(reloaded.items.first?.id, product.id)
        XCTAssertEqual(reloaded.people.first?.name, "Mom")

        reloaded.removePerson(mom.id)
        XCTAssertNil(reloaded.items.first?.personID)
    }

    func testDayFormatting() {
        XCTAssertEqual(DayFormat.string(DayFormat.parse("2026-12-24")!), "2026-12-24")
        XCTAssertNil(DayFormat.parse("Dec 24"))
    }
}
