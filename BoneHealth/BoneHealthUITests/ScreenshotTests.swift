import XCTest

/// Walks through every main screen with sample data and saves a screenshot of each.
/// CI sets SCREENSHOT_DIR (via TEST_RUNNER_SCREENSHOT_DIR) so the PNGs land on the Mac's disk.
@MainActor
final class ScreenshotTests: XCTestCase {
    private var app: XCUIApplication!
    private var counter = 0

    override func setUp() {
        continueAfterFailure = true
    }

    // MARK: Helpers

    private func launch(_ argument: String) {
        app = XCUIApplication()
        app.launchArguments = [argument, "-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
    }

    private func snap(_ name: String) {
        sleep(1)
        counter += 1
        let shot = app.screenshot()
        let attachment = XCTAttachment(screenshot: shot)
        let fileName = String(format: "%02d-%@", counter, name)
        attachment.name = fileName
        attachment.lifetime = .keepAlways
        add(attachment)
        if let dir = ProcessInfo.processInfo.environment["SCREENSHOT_DIR"], !dir.isEmpty {
            let url = URL(fileURLWithPath: dir).appendingPathComponent("\(fileName).png")
            try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try? shot.pngRepresentation.write(to: url)
        }
    }

    private func element(containing text: String) -> XCUIElement {
        let predicate = NSPredicate(format: "label CONTAINS[c] %@", text)
        let button = app.buttons.matching(predicate).firstMatch
        if button.exists { return button }
        return app.staticTexts.matching(predicate).firstMatch
    }

    /// Scrolls down until the element is on screen, then taps it. Returns false if it never appears.
    @discardableResult
    private func tap(_ text: String) -> Bool {
        var target = element(containing: text)
        if !target.waitForExistence(timeout: 3) {
            for _ in 0..<5 where !target.exists {
                app.swipeUp()
                target = element(containing: text)
            }
        }
        for _ in 0..<5 where target.exists && !target.isHittable {
            app.swipeUp()
        }
        guard target.exists else {
            XCTFail("Could not find \"\(text)\"")
            return false
        }
        target.tap()
        return true
    }

    private func tab(_ name: String) {
        let button = app.tabBars.buttons[name]
        XCTAssertTrue(button.waitForExistence(timeout: 5), "Missing tab \(name)")
        button.tap()
    }

    private func back() {
        let bar = app.navigationBars.firstMatch
        let button = bar.buttons.element(boundBy: 0)
        if button.exists { button.tap() }
        sleep(1)
    }

    private func visit(_ text: String, as name: String, scroll: Bool = false) {
        guard tap(text) else { return }
        snap(name)
        if scroll {
            app.swipeUp()
            snap("\(name)-more")
        }
        back()
    }

    // MARK: Tests

    func testOnboardingScreens() {
        launch("-fresh")
        snap("onboarding-welcome")
        if tap("Get started") {
            snap("onboarding-important")
        }
    }

    func testMainScreens() {
        launch("-demo")

        tab("Today")
        snap("today")
        app.swipeUp()
        snap("today-more")
        app.swipeUp()
        snap("today-bottom")

        tab("Records")
        snap("records")
        if tap("Radiology reports") {
            snap("radiology-list")
            if tap("DEXA (bone density) scan") {
                snap("dexa-report")
                app.swipeUp()
                snap("dexa-report-more")
                back()
            }
            back()
        }
        visit("Bone density over time", as: "dexa-trend", scroll: true)
        visit("Vitals", as: "vitals", scroll: true)
        visit("Lab results", as: "labs")
        visit("Conditions, surgeries", as: "medical-history")
        visit("Broken bones", as: "broken-bones")
        visit("Bone risk factors", as: "risk-factors")

        tab("Medicines")
        snap("medicines")
        visit("Alendronate", as: "alendronate-plan", scroll: true)
        if tap("All osteoporosis medicines") {
            snap("drug-library")
            visit("Denosumab", as: "drug-denosumab", scroll: true)
            back()
        }
        visit("Supplement history", as: "supplement-history", scroll: true)
        visit("Calcium, vitamin D and magnesium guide", as: "supplement-guide")
        if tap("Log a supplement or food") {
            snap("log-supplement")
            app.buttons["Cancel"].firstMatch.tap()
        }

        tab("Exercise")
        snap("exercise")
        app.swipeUp()
        snap("exercise-more")
        app.swipeDown()
        app.swipeDown()
        if tap("Strength (resistance)") {
            snap("exercise-strength")
            visit("Sit to stand", as: "exercise-sit-to-stand", scroll: true)
            back()
        }
        visit("Movements to avoid", as: "safe-movement")

        tab("More")
        snap("more")
        visit("Pain scores", as: "pain", scroll: true)
        if tap("Falls") {
            snap("falls")
            app.swipeUp()
            snap("falls-more")
            back()
        }
        visit("Bone health summary", as: "summary-pdf")
        visit("Understanding DEXA", as: "dexa-explainer")
        visit("After a fall", as: "after-a-fall")
        visit("Profile", as: "profile")
        visit("Privacy, reminders", as: "privacy")
    }
}
