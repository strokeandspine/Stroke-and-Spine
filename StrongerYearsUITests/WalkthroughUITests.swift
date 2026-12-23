import XCTest

/// Taps through the main journeys like a new user would, and saves a screenshot of each screen.
/// CI exports the screenshots so they can be reviewed without a Mac.
final class WalkthroughUITests: XCTestCase {
    private var app: XCUIApplication!
    private var shot = 0

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchArguments = ["-uitesting"]
        app.launch()
    }

    func testFullWalkthrough() {
        // Onboarding
        XCTAssertTrue(app.staticTexts["Welcome to Stronger Years"].waitForExistence(timeout: 10))
        snap("01 Welcome")
        let agree = app.switches["I understand"]
        scrollTo(agree)
        turnOn(agree)
        tap(app.buttons["Continue"])

        XCTAssertTrue(app.staticTexts["About you"].waitForExistence(timeout: 5))
        snap("02 About you")
        tap(app.buttons["Continue"])

        XCTAssertTrue(app.staticTexts["Before you start"].waitForExistence(timeout: 5))
        snap("03 Health check")
        tap(app.buttons["Continue"])

        XCTAssertTrue(app.staticTexts["Your week"].waitForExistence(timeout: 5))
        snap("04 Your week")
        tap(app.buttons["Continue"])

        XCTAssertTrue(app.staticTexts["Your starting plan"].waitForExistence(timeout: 5))
        snap("05 Starting plan")
        tap(app.buttons["Start"])

        // Today
        XCTAssertTrue(app.tabBars.buttons["Today"].waitForExistence(timeout: 10))
        snap("06 Today")

        // A workout, start to finish
        let choose = app.buttons["Choose body parts for a different workout"]
        scrollTo(choose)
        tap(choose)
        XCTAssertTrue(app.staticTexts["Which body parts would you like to work?"].waitForExistence(timeout: 5))
        snap("07 Choose body parts")
        tap(app.buttons["Build my workout"])

        let start = app.buttons["Start workout"]
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        snap("08 Workout preview")
        scrollTo(start)
        tap(start)

        let warmUpDone = app.buttons["Warm-up done — start exercises"]
        XCTAssertTrue(warmUpDone.waitForExistence(timeout: 5))
        snap("09 Warm-up")
        scrollTo(warmUpDone)
        tap(warmUpDone)

        XCTAssertTrue(app.staticTexts["How hard was it?"].waitForExistence(timeout: 5))
        snap("10 Exercise")
        let saveSet = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Save set'")).firstMatch
        scrollTo(saveSet)
        tap(saveSet)

        // A rest timer follows each set or exercise.
        let skipRest = app.buttons["Skip rest"]
        if skipRest.waitForExistence(timeout: 3) {
            snap("11 Rest timer")
            tap(skipRest)
        }

        tap(app.buttons["End"])
        let saveSoFar = app.buttons["Save what I've done"]
        XCTAssertTrue(saveSoFar.waitForExistence(timeout: 5))
        tap(saveSoFar)

        let finish = app.buttons["Finish"]
        XCTAssertTrue(finish.waitForExistence(timeout: 5))
        snap("12 Cool-down")
        scrollTo(finish)
        tap(finish)

        let saveWorkout = app.buttons["Save workout"]
        XCTAssertTrue(saveWorkout.waitForExistence(timeout: 5))
        snap("13 Finished")
        scrollTo(saveWorkout)
        tap(saveWorkout)

        // Back on Today, the workout is counted.
        XCTAssertTrue(app.staticTexts["Workout done today. Well done!"].waitForExistence(timeout: 10))
        snap("14 Today after workout")

        // Plan
        tap(app.tabBars.buttons["My plan"])
        XCTAssertTrue(app.staticTexts["Weekly schedule"].waitForExistence(timeout: 5))
        snap("15 My plan")
        app.swipeUp()
        snap("16 Plan settings")

        // Log
        tap(app.tabBars.buttons["Log"])
        XCTAssertTrue(app.navigationBars["Training log"].waitForExistence(timeout: 5))
        let savedRow = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Custom workout'")).firstMatch
        XCTAssertTrue(savedRow.waitForExistence(timeout: 5), "The saved workout should be in the log")
        snap("17 Log")
        tap(savedRow)
        snap("18 Workout detail")
        app.navigationBars.buttons.firstMatch.tap()

        // Log a sauna session
        tap(app.navigationBars["Training log"].buttons["Log recovery"])
        XCTAssertTrue(app.navigationBars["Log recovery"].waitForExistence(timeout: 5))
        snap("19 Log recovery")
        tap(app.navigationBars["Log recovery"].buttons["Save"])
        tap(app.buttons["Recovery"])
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Sauna'")).firstMatch.waitForExistence(timeout: 5))
        snap("20 Recovery log")

        // Learn
        tap(app.tabBars.buttons["Learn"])
        XCTAssertTrue(app.navigationBars["Learn"].waitForExistence(timeout: 5))
        snap("21 Learn")
        for title in ["Warming up", "Using a sauna", "Cold plunge"] {
            let row = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", title)).firstMatch
            scrollTo(row)
            tap(row)
            XCTAssertTrue(app.navigationBars[title].waitForExistence(timeout: 5))
            snap("22 Guide – \(title)")
            app.navigationBars.buttons.firstMatch.tap()
        }

        // Settings and the doctor report
        tap(app.tabBars.buttons["Settings"])
        XCTAssertTrue(app.navigationBars["Settings"].waitForExistence(timeout: 5))
        snap("23 Settings")
        let report = app.buttons["Report for my doctor"]
        scrollTo(report)
        tap(report)
        XCTAssertTrue(app.staticTexts["Strength training report"].waitForExistence(timeout: 5))
        snap("24 Doctor report")
    }

    // MARK: Helpers

    private func snap(_ name: String) {
        shot += 1
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    private func tap(_ element: XCUIElement, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertTrue(element.waitForExistence(timeout: 5), "Missing: \(element)", file: file, line: line)
        element.tap()
    }

    private func scrollTo(_ element: XCUIElement) {
        var tries = 0
        while (!element.exists || !element.isHittable) && tries < 8 {
            app.swipeUp()
            tries += 1
        }
    }

    /// SwiftUI toggles don't always flip when tapped in the middle, so tap the switch itself.
    private func turnOn(_ toggle: XCUIElement) {
        XCTAssertTrue(toggle.waitForExistence(timeout: 5))
        if (toggle.value as? String) == "1" { return }
        toggle.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.5)).tap()
        if (toggle.value as? String) != "1" { toggle.tap() }
    }
}
