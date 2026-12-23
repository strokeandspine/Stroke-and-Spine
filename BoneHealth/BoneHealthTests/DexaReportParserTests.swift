import XCTest
@testable import BoneHealth

final class DexaReportParserTests: XCTestCase {
    private func site(_ r: DexaReportParser.Result, _ s: DexaSite) -> DexaSiteResult? { r.sites.first { $0.site == s } }

    func testHologicStyleReport() {
        let lines = [
            "Hologic Horizon A (S/N 12345)",
            "DXA Results Summary: AP Spine",
            "Region Area BMD T-score PR (%) Z-score AM (%)",
            "L1 13.10 0.712 -2.7 71 -1.3 84",
            "L2 14.02 0.761 -2.8 72 -1.4 83",
            "Total 56.40 0.761 −2.9 73 -1.4 84",
            "DXA Results Summary: Left Hip",
            "Neck 4.91 0.604 -2.2 74 -0.7 90",
            "Troch 11.2 0.571 -1.4 81 -0.6 92",
            "Total 33.1 0.731 -1.8 77 -0.5 93",
            "Trabecular Bone Score (TBS) 1.212",
            "10-year Fracture Risk",
            "Major Osteoporotic Fracture 22%",
            "Hip Fracture 3.4%",
        ]
        let r = DexaReportParser.parse(lines: lines)
        XCTAssertEqual(r.machine, "Hologic")
        XCTAssertEqual(site(r, .lumbarSpine)?.bmd, 0.761)
        XCTAssertEqual(site(r, .lumbarSpine)?.tScore, -2.9)
        XCTAssertEqual(site(r, .lumbarSpine)?.zScore, -1.4)
        XCTAssertEqual(site(r, .femoralNeck)?.tScore, -2.2)
        XCTAssertEqual(site(r, .totalHip)?.bmd, 0.731)
        XCTAssertEqual(site(r, .totalHip)?.tScore, -1.8)
        XCTAssertEqual(r.trabecularBoneScore, 1.212)
        XCTAssertEqual(r.fraxMajorPercent, 22)
        XCTAssertEqual(r.fraxHipPercent, 3.4)
        XCTAssertEqual(r.sites.count, 3)
    }

    func testLunarStyleReportWithSides() {
        let lines = [
            "GE Lunar Prodigy",
            "Region BMD (g/cm2) Young-Adult T-score Age-Matched Z-score",
            "L1-L4 1.012 -1.4 0.2",
            "Neck Left 0.812 -1.6 -0.3",
            "Neck Right 0.798 - 1.7 -0.4",
            "Neck Mean 0.805 -1.7 -0.4",
            "Neck Diff. 0.014 0.1 0.1",
            "Total Left 0.902 -0,8 0.1",
            "Total Right 0.889 -0.9 0.0",
        ]
        let r = DexaReportParser.parse(lines: lines)
        XCTAssertEqual(r.machine, "GE Lunar")
        XCTAssertEqual(site(r, .lumbarSpine)?.tScore, -1.4)
        let necks = r.sites.filter { $0.site == .femoralNeck }
        XCTAssertEqual(necks.map(\.side), ["Left", "Right"])
        XCTAssertEqual(necks.last?.tScore, -1.7)
        let hips = r.sites.filter { $0.site == .totalHip }
        XCTAssertEqual(hips.map(\.side), ["Left", "Right"])
        XCTAssertEqual(hips.first?.tScore, -0.8)
        XCTAssertEqual(r.sites.count, 5)
    }

    func testForearmAndNothingFound() {
        let r = DexaReportParser.parse(lines: ["Left Forearm", "1/3 Radius 0.655 -2.6 -1.0"])
        XCTAssertEqual(site(r, .forearm)?.tScore, -2.6)
        XCTAssertEqual(site(r, .forearm)?.side, "Left")

        XCTAssertTrue(DexaReportParser.parse(lines: ["Patient name", "Referring physician"]).isEmpty)
    }

    func testDecimalsSkipRegionLabels() {
        let numbers = DexaReportParser.decimals(in: "L1-L4 0.761 -2.9 78 -1.4")
        XCTAssertEqual(numbers.map(\.value), [0.761, -2.9, -1.4])
        XCTAssertEqual(numbers.map(\.places), [3, 1, 1])
    }
}
