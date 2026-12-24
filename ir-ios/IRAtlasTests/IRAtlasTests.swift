import XCTest
@testable import IRAtlas

final class IRAtlasTests: XCTestCase {
    private var webRoot: URL? { Bundle(for: BundleSchemeHandler.self).url(forResource: "ir-app", withExtension: nil) }

    func testWebAppIsBundled() throws {
        let root = try XCTUnwrap(webRoot, "ir-app folder missing from the app bundle")
        let index = root.appendingPathComponent("index.html")
        XCTAssertTrue(FileManager.default.fileExists(atPath: index.path))
        let html = try String(contentsOf: index, encoding: .utf8)
        // Every script the page loads must be in the bundle.
        let regex = try NSRegularExpression(pattern: #"src="(js/[^"]+)""#)
        let matches = regex.matches(in: html, range: NSRange(html.startIndex..., in: html))
        XCTAssertGreaterThan(matches.count, 10)
        for m in matches {
            let rel = String(html[Range(m.range(at: 1), in: html)!])
            XCTAssertTrue(FileManager.default.fileExists(atPath: root.appendingPathComponent(rel).path), "missing \(rel)")
        }
        XCTAssertTrue(FileManager.default.fileExists(atPath: root.appendingPathComponent("fonts/fonts.css").path))
    }

    func testMimeTypes() {
        XCTAssertEqual(BundleSchemeHandler.mimeType(for: URL(fileURLWithPath: "/a/index.html")), "text/html; charset=utf-8")
        XCTAssertEqual(BundleSchemeHandler.mimeType(for: URL(fileURLWithPath: "/a/app.js")), "text/javascript; charset=utf-8")
        XCTAssertEqual(BundleSchemeHandler.mimeType(for: URL(fileURLWithPath: "/a/styles.css")), "text/css; charset=utf-8")
        XCTAssertEqual(BundleSchemeHandler.mimeType(for: URL(fileURLWithPath: "/a/f.woff2")), "font/woff2")
    }

    func testStartURL() {
        XCTAssertEqual(BundleSchemeHandler.startURL.scheme, BundleSchemeHandler.scheme)
        XCTAssertEqual(BundleSchemeHandler.startURL.path, "/index.html")
    }
}
