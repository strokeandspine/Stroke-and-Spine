import XCTest

/// Taps through the app on a simulator and saves a screenshot of every screen.
/// Screenshots go to the folder in the SCREENSHOT_DIR environment variable when it is set.
final class WalkthroughUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
    }

    override func tearDown() {
        // A picture of wherever the walkthrough stopped.
        if (testRun?.failureCount ?? 0) > 0 { snap("zz-stopped-here-\(name.contains("Empty") ? "setup" : "sample")") }
    }

    private func snap(_ name: String) {
        let screenshot = XCUIScreen.main.screenshot()
        let attachment = XCTAttachment(screenshot: screenshot)
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
        if let directory = ProcessInfo.processInfo.environment["SCREENSHOT_DIR"], !directory.isEmpty {
            try? FileManager.default.createDirectory(atPath: directory, withIntermediateDirectories: true)
            let url = URL(fileURLWithPath: directory).appendingPathComponent("\(name).png")
            try? screenshot.pngRepresentation.write(to: url)
        }
    }

    private func tab(_ name: String) {
        let button = app.tabBars.buttons[name]
        XCTAssertTrue(button.waitForExistence(timeout: 10), "Missing tab \(name)")
        button.tap()
    }

    func testSetupFromEmpty() {
        app.launchArguments = ["-uiTest"]
        app.launch()

        XCTAssertTrue(app.buttons["Get started"].waitForExistence(timeout: 20))
        snap("01-welcome")
        app.buttons["Get started"].tap()

        let name = app.textFields["Full name"]
        XCTAssertTrue(name.waitForExistence(timeout: 10))
        name.tap()
        name.typeText("Jordan Avery")
        snap("02-about-you")
        app.buttons["Next"].tap()

        XCTAssertTrue(app.navigationBars["Your essentials"].waitForExistence(timeout: 10))
        snap("03-essentials")
        app.buttons["Done"].tap()

        XCTAssertTrue(app.tabBars.buttons["Vault"].waitForExistence(timeout: 10))
        XCTAssertTrue(app.staticTexts["State medical license"].waitForExistence(timeout: 10))
        snap("04-first-dashboard")

        // Add an expiration date to the license through the edit form.
        app.staticTexts["State medical license"].tap()
        XCTAssertTrue(app.buttons["Edit"].waitForExistence(timeout: 10))
        snap("05-empty-credential")
        app.buttons["Edit"].tap()
        let number = app.textFields["License number"]
        XCTAssertTrue(number.waitForExistence(timeout: 10))
        number.tap()
        number.typeText("A123456")
        snap("06-edit-credential")
        app.buttons["Save"].tap()
        let saved = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'A123456'")).firstMatch
        XCTAssertTrue(saved.waitForExistence(timeout: 10))
        snap("07-saved-credential")
    }

    func testWalkthroughWithSampleData() {
        app.launchArguments = ["-uiTest", "-demoData"]
        app.launch()

        XCTAssertTrue(app.tabBars.buttons["Renewals"].waitForExistence(timeout: 20))
        XCTAssertTrue(app.navigationBars["Dr. Avery"].waitForExistence(timeout: 10))
        snap("10-renewals")
        app.swipeUp()
        snap("11-renewals-lower")

        // CME: list, log one by hand, requirements.
        tab("CME")
        XCTAssertTrue(app.staticTexts["Annual Scientific Meeting"].waitForExistence(timeout: 10))
        snap("20-cme")
        app.buttons["Log CME"].firstMatch.tap()
        let title = app.textFields["Title"]
        XCTAssertTrue(title.waitForExistence(timeout: 10))
        snap("21-log-cme")
        title.tap()
        title.typeText("Grand Rounds")
        app.buttons["Save"].tap()
        XCTAssertTrue(app.staticTexts["Grand Rounds"].waitForExistence(timeout: 10))
        app.buttons["Requirements"].tap()
        XCTAssertTrue(app.staticTexts["California license"].waitForExistence(timeout: 10))
        snap("22-requirements")
        app.staticTexts["California license"].tap()
        XCTAssertTrue(app.staticTexts["Rules"].waitForExistence(timeout: 10) || app.staticTexts["RULES"].waitForExistence(timeout: 2))
        snap("23-requirement-detail")

        // Vault: list and a credential with a document.
        tab("Vault")
        XCTAssertTrue(app.staticTexts["DEA registration · CA"].waitForExistence(timeout: 10))
        snap("30-vault")
        app.staticTexts["DEA registration · CA"].tap()
        XCTAssertTrue(app.buttons["Edit"].waitForExistence(timeout: 10))
        snap("31-credential")
        app.swipeUp()
        XCTAssertTrue(app.buttons["Mark as renewed"].waitForExistence(timeout: 10))
        app.buttons["Mark as renewed"].tap()
        XCTAssertTrue(app.navigationBars["Renewed"].waitForExistence(timeout: 10))
        snap("32-renew")
        app.buttons["Cancel"].tap()

        // Packet: warnings, then export.
        tab("Packet")
        let export = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Export packet'")).firstMatch
        XCTAssertTrue(export.waitForExistence(timeout: 10))
        snap("40-packet")
        app.swipeUp()
        snap("41-packet-items")
        app.swipeDown()
        export.tap()
        sleep(4)
        snap("42-packet-share-sheet")
        XCTAssertFalse(app.alerts["Couldn't create packet"].exists)

        // Settings is reachable once the share sheet is closed.
        let close = app.buttons["Close"].firstMatch
        if close.exists { close.tap() } else { app.swipeDown(velocity: .fast) }
        tab("Settings")
        XCTAssertTrue(app.navigationBars["Settings"].waitForExistence(timeout: 10))
        snap("50-settings")
    }
}
