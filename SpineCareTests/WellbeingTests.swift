import XCTest
@testable import SpineCare

final class EducationLibraryTests: XCTestCase {
    func testIDsAreUniqueAndEveryCategoryHasArticles() {
        let ids = EducationLibrary.all.map(\.id)
        XCTAssertEqual(ids.count, Set(ids).count)
        for category in ArticleCategory.allCases {
            XCTAssertFalse(EducationLibrary.articles(in: category).isEmpty, "\(category) has no articles")
        }
    }

    func testEveryArticleHasContentAndSources() {
        for article in EducationLibrary.all {
            XCTAssertFalse(article.sections.isEmpty, article.id)
            XCTAssertFalse(article.sources.isEmpty, article.id)
            XCTAssertFalse(article.keyPoint.isEmpty, article.id)
            XCTAssertGreaterThan(article.minutes, 0)
        }
    }

    func testTipIsStableWithinADayAndChangesNextDay() {
        let calendar = Calendar(identifier: .gregorian)
        let morning = Date(timeIntervalSince1970: 1_800_000_000)
        let evening = morning.addingTimeInterval(3600 * 6)
        let tomorrow = morning.addingTimeInterval(86_400)
        XCTAssertEqual(EducationLibrary.tip(for: morning, calendar: calendar).id, EducationLibrary.tip(for: evening, calendar: calendar).id)
        XCTAssertNotEqual(EducationLibrary.tip(for: morning, calendar: calendar).id, EducationLibrary.tip(for: tomorrow, calendar: calendar).id)
    }

    func testSearch() {
        XCTAssertTrue(EducationLibrary.search("MRI").contains { $0.id == "imaging" })
        XCTAssertEqual(EducationLibrary.search("  ").count, EducationLibrary.all.count)
        XCTAssertTrue(EducationLibrary.search("zzzqqq").isEmpty)
    }
}

final class NutritionTests: XCTestCase {
    func testPerfectDayScoresSeven() {
        let day = NutritionDay(fruitVegServings: 5, waterGlasses: 8, proteinAtMeals: true, wholeGrains: true)
        XCTAssertEqual(NutritionScore.score(day), 7)
        XCTAssertEqual(NutritionScore.band(7), "Great day")
        XCTAssertEqual(NutritionScore.tips(for: day), ["A great day of eating. Keep it up!"])
    }

    func testPartialCredit() {
        // 3/5 veg = 0.6, 3/6 water = 0.5, no protein, no grains, 1 sugary drink = 0.5,
        // 0 snacks = 1, late caffeine = 0 → 2.6
        let day = NutritionDay(fruitVegServings: 3, waterGlasses: 3, sugaryDrinks: 1, caffeineAfter2pm: true)
        XCTAssertEqual(NutritionScore.score(day), 2.6, accuracy: 0.001)
        XCTAssertEqual(NutritionScore.band(2.6), "Room to grow")
    }

    func testEmptyDay() {
        // Nothing logged still earns points for avoiding sugary drinks, snacks and late caffeine.
        XCTAssertEqual(NutritionScore.score(NutritionDay()), 3)
    }

    func testAlcoholAndAcetaminophenTipComesFirst() {
        let day = NutritionDay(alcoholDrinks: 3)
        let tips = NutritionScore.tips(for: day, takesAcetaminophen: true)
        XCTAssertTrue(tips[0].contains("acetaminophen"))
        XCTAssertLessThanOrEqual(tips.count, 3)
    }

    func testSurgeryProteinTip() {
        let tips = NutritionScore.tips(for: NutritionDay(), afterRecentSurgery: true)
        XCTAssertTrue(tips[0].contains("Protein"))
    }

    func testAverage() {
        XCTAssertNil(NutritionScore.average([]))
        XCTAssertEqual(NutritionScore.average([4, 5, 6]), 5)
    }
}

final class CopingTests: XCTestCase {
    func testBreathingPhases() throws {
        let slow = try XCTUnwrap(Relaxation.exercise("slow-breathing"))
        XCTAssertEqual(slow.cycleSeconds, 10)
        XCTAssertEqual(slow.phase(at: 0)?.phase.kind, .inhale)
        XCTAssertEqual(slow.phase(at: 0)?.remaining, 4)
        XCTAssertEqual(slow.phase(at: 4)?.phase.kind, .exhale)
        XCTAssertEqual(slow.phase(at: 9)?.remaining, 1)
        XCTAssertEqual(slow.phase(at: 10)?.phase.kind, .inhale)

        let scan = try XCTUnwrap(Relaxation.exercise("body-scan"))
        XCTAssertFalse(scan.isBreathing)
        XCTAssertNil(scan.phase(at: 3))
    }

    func testPacingBaseline() {
        XCTAssertEqual(PacingCalculator.baseline(fromTolerances: [20, 25, 15]), 16)
        XCTAssertEqual(PacingCalculator.baseline(fromTolerances: [1]), 1)
        XCTAssertNil(PacingCalculator.baseline(fromTolerances: []))
        XCTAssertNil(PacingCalculator.baseline(fromTolerances: [0, 0]))
    }

    func testPacingPlanGrowsAboutTenPercentAndCaps() {
        XCTAssertEqual(PacingCalculator.plan(baseline: 10, weeks: 4), [10, 11, 12, 13])
        XCTAssertEqual(PacingCalculator.plan(baseline: 20, weeks: 3), [20, 22, 24])
        XCTAssertEqual(PacingCalculator.plan(baseline: 20, weeks: 4, goal: 23), [20, 22, 23, 23])
        XCTAssertEqual(PacingCalculator.plan(baseline: 5, weeks: 0), [])
    }

    func testPacingAdvice() {
        XCTAssertEqual(PacingCalculator.advice(baseline: 10, week: 3, flaredThisWeek: false, wentOverTarget: false), .keepGoing)
        XCTAssertEqual(PacingCalculator.advice(baseline: 10, week: 3, flaredThisWeek: false, wentOverTarget: true), .holdSteady)
        XCTAssertEqual(PacingCalculator.advice(baseline: 10, week: 3, flaredThisWeek: true, wentOverTarget: false), .dropBack(to: 12))
        XCTAssertEqual(PacingCalculator.advice(baseline: 10, week: 0, flaredThisWeek: true, wentOverTarget: false), .dropBack(to: 8))
    }

    func testCurrentWeek() {
        let calendar = Calendar(identifier: .gregorian)
        let start = Date(timeIntervalSince1970: 1_800_000_000)
        XCTAssertEqual(PacingCalculator.currentWeek(startedOn: start, now: start, calendar: calendar), 0)
        XCTAssertEqual(PacingCalculator.currentWeek(startedOn: start, now: start.addingTimeInterval(86_400 * 7), calendar: calendar), 1)
        XCTAssertEqual(PacingCalculator.currentWeek(startedOn: start, now: start.addingTimeInterval(-86_400), calendar: calendar), 0)
    }

    func testThoughtRecordChange() {
        XCTAssertTrue(ThoughtRecordGuide.describeChange(before: 80, after: 40).contains("big shift"))
        XCTAssertTrue(ThoughtRecordGuide.describeChange(before: 60, after: 70).contains("stronger"))
    }

    func testCopingToolsArePremium() {
        XCTAssertFalse(PremiumFeature.copingTools.isAvailable(isPremium: false))
        XCTAssertTrue(PremiumFeature.copingTools.isAvailable(isPremium: true))
    }
}
