import XCTest
@testable import GoodStanding

private let utc: Calendar = {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = TimeZone(identifier: "UTC")!
    return c
}()

private func day(_ y: Int, _ m: Int, _ d: Int, hour: Int = 12) -> Date {
    utc.date(from: DateComponents(year: y, month: m, day: d, hour: hour))!
}

final class CountdownTests: XCTestCase {
    let now = day(2026, 12, 19, hour: 22)

    func testDaysUntilIgnoresTimeOfDay() {
        XCTAssertEqual(Countdown.daysUntil(day(2026, 12, 20, hour: 1), from: now, calendar: utc), 1)
        XCTAssertEqual(Countdown.daysUntil(day(2026, 12, 19, hour: 1), from: now, calendar: utc), 0)
        XCTAssertEqual(Countdown.daysUntil(day(2026, 12, 15), from: now, calendar: utc), -4)
    }

    func testUrgencyBands() {
        func urgency(_ date: Date?, lead: Int = 60, expires: Bool = true) -> RenewalUrgency {
            Countdown.urgency(expiresOn: date, expires: expires, leadDays: lead, now: now, calendar: utc)
        }
        XCTAssertEqual(urgency(day(2026, 12, 18)), .expired)
        XCTAssertEqual(urgency(day(2026, 12, 19)), .critical)
        XCTAssertEqual(urgency(day(2027, 1, 18)), .critical)       // 30 days
        XCTAssertEqual(urgency(day(2027, 1, 19)), .soon)           // 31 days
        XCTAssertEqual(urgency(day(2027, 3, 19)), .soon)           // 90 days, inside the 90-day floor
        XCTAssertEqual(urgency(day(2027, 3, 21)), .ok)
        XCTAssertEqual(urgency(day(2027, 4, 1), lead: 120), .soon) // privileges use a longer lead
        XCTAssertEqual(urgency(nil), .missingDate)
        XCTAssertEqual(urgency(nil, expires: false), .noExpiration)
        XCTAssertTrue(RenewalUrgency.expired < .critical)
    }

    func testLabels() {
        XCTAssertEqual(Countdown.label(expiresOn: day(2026, 12, 19), now: now, calendar: utc), "Expires today")
        XCTAssertEqual(Countdown.label(expiresOn: day(2026, 12, 20), now: now, calendar: utc), "Expires tomorrow")
        XCTAssertEqual(Countdown.label(expiresOn: day(2027, 1, 11), now: now, calendar: utc), "23 days left")
        XCTAssertEqual(Countdown.label(expiresOn: day(2026, 12, 18), now: now, calendar: utc), "Expired yesterday")
        XCTAssertEqual(Countdown.label(expiresOn: day(2026, 12, 15), now: now, calendar: utc), "Expired 4 days ago")
        XCTAssertEqual(Countdown.label(expiresOn: day(2028, 2, 19), now: now, calendar: utc), "1 yr 2 mo left")
        XCTAssertEqual(Countdown.label(expiresOn: day(2027, 6, 19), now: now, calendar: utc), "6 mo left")
        XCTAssertEqual(Countdown.label(expiresOn: day(2028, 12, 19), now: now, calendar: utc), "2 yr left")
    }
}

final class ReminderPlanTests: XCTestCase {
    func testOffsetsIncludeLeadAndCheckpointsInside() {
        XCTAssertEqual(ReminderPlan.offsets(leadDays: 120), [120, 90, 60, 30, 14, 7, 1, 0])
        XCTAssertEqual(ReminderPlan.offsets(leadDays: 45), [45, 30, 14, 7, 1, 0])
        XCTAssertEqual(ReminderPlan.offsets(leadDays: 0), [0])
    }

    func testOnlyFutureRemindersAtChosenHour() {
        let now = day(2026, 12, 19, hour: 10)
        let reminders = ReminderPlan.reminders(expiresOn: day(2027, 1, 18), leadDays: 60, hour: 9, now: now, calendar: utc)
        // 60 days before has passed; 30 days before is Dec 19 at 09:00, also passed.
        XCTAssertEqual(reminders.map(\.daysBefore), [14, 7, 1, 0])
        XCTAssertEqual(reminders.first?.date, utc.date(from: DateComponents(year: 2027, month: 1, day: 4, hour: 9)))
    }

    func testMessages() {
        XCTAssertEqual(ReminderPlan.message(title: "DEA registration", daysBefore: 0), "DEA registration expires today.")
        XCTAssertEqual(ReminderPlan.message(title: "DEA registration", daysBefore: 30),
                       "DEA registration expires in 30 days. Start the renewal now.")
    }
}

final class CMEProgressTests: XCTestCase {
    let now = day(2026, 12, 19)

    let entries: [CMEEntry] = [
        CMEEntry(date: day(2025, 6, 1), credits: 10, type: .amaPRA1, topics: []),
        CMEEntry(date: day(2026, 3, 1), credits: 4, type: .amaPRA1, topics: [.substanceUseDisorder, .opioidPrescribing]),
        CMEEntry(date: day(2026, 5, 1), credits: 5, type: .amaPRA2, topics: []),
        CMEEntry(date: day(2024, 1, 1), credits: 4.5, type: .aoa1A, topics: [.substanceUseDisorder]),
    ]

    func testCycleWindowAndTypes() {
        let spec = CMERequirementSpec(requiredCredits: 50, cycleStart: day(2025, 1, 1), cycleEnd: day(2026, 12, 31),
                                      acceptedTypes: [.amaPRA1], topic: nil)
        let progress = CMECalculator.progress(for: spec, entries: entries, now: now, calendar: utc)
        XCTAssertEqual(progress.earned, 14)
        XCTAssertEqual(progress.remaining, 36)
        XCTAssertEqual(progress.daysLeft, 12)
        XCTAssertEqual(progress.matchingCount, 2)
        XCTAssertEqual(progress.status, .atRisk)
        XCTAssertFalse(progress.isMet)
        XCTAssertNil(progress.creditsPerMonthNeeded) // 12 days left: no monthly pace
    }

    func testAnyTypeCountsWhenNoneSelected() {
        let spec = CMERequirementSpec(requiredCredits: 19, cycleStart: day(2025, 1, 1), cycleEnd: day(2027, 12, 31),
                                      acceptedTypes: [], topic: nil)
        let progress = CMECalculator.progress(for: spec, entries: entries, now: now, calendar: utc)
        XCTAssertEqual(progress.earned, 19)
        XCTAssertTrue(progress.isMet)
        XCTAssertEqual(progress.status, .met)
        XCTAssertNil(progress.creditsPerMonthNeeded)
    }

    func testOneTimeTopicRequirementLikeDEATraining() {
        let spec = CMERequirementSpec(requiredCredits: 8, cycleStart: nil, cycleEnd: nil, acceptedTypes: [],
                                      topic: .substanceUseDisorder)
        let progress = CMECalculator.progress(for: spec, entries: entries, now: now, calendar: utc)
        XCTAssertEqual(progress.earned, 8.5)
        XCTAssertTrue(progress.isMet)
        XCTAssertNil(progress.daysLeft)
    }

    func testOverdueAndPace() {
        let overdue = CMERequirementSpec(requiredCredits: 100, cycleStart: nil, cycleEnd: day(2026, 12, 1),
                                         acceptedTypes: [], topic: nil)
        XCTAssertEqual(CMECalculator.progress(for: overdue, entries: entries, now: now, calendar: utc).status, .overdue)

        let future = CMERequirementSpec(requiredCredits: 40, cycleStart: day(2026, 1, 1), cycleEnd: day(2027, 12, 19),
                                        acceptedTypes: [], topic: nil)
        let progress = CMECalculator.progress(for: future, entries: entries, now: now, calendar: utc)
        XCTAssertEqual(progress.earned, 9)
        XCTAssertEqual(progress.status, .inProgress)
        XCTAssertEqual(progress.creditsPerMonthNeeded ?? 0, 31 / (365 / 30.44), accuracy: 0.01)
    }

    func testTotalsByYearAndFormat() {
        let totals = CMECalculator.totalsByYear(entries, calendar: utc)
        XCTAssertEqual(totals.map(\.year), [2026, 2025, 2024])
        XCTAssertEqual(totals.map(\.credits), [9, 10, 4.5])
        XCTAssertEqual(CMECalculator.format(12), "12")
        XCTAssertEqual(CMECalculator.format(12.5), "12.5")
        XCTAssertEqual(CMECalculator.format(0.25), "0.25")
        XCTAssertEqual(CMECalculator.format(1.0 / 3.0), "0.33")
    }
}

final class CertificateParserTests: XCTestCase {
    func testTypicalAMACertificate() {
        let text = """
        American Association of Neurological Surgeons
        Certificate of Attendance
        This certifies that
        Jane Smith, MD
        has participated in
        "2026 AANS Annual Scientific Meeting"
        April 24-27, 2026
        The AANS designates this live activity for a maximum of 32.25 AMA PRA Category 1 Credits™.
        Credits awarded: 18.5 AMA PRA Category 1 Credits™
        Issued April 28, 2026
        """
        let s = CertificateParser.parse(text, calendar: utc)
        XCTAssertEqual(s.credits, 18.5)
        XCTAssertEqual(s.creditType, .amaPRA1)
        XCTAssertEqual(s.title, "2026 AANS Annual Scientific Meeting")
        XCTAssertEqual(s.date.map { utc.dateComponents([.year, .month, .day], from: $0) },
                       DateComponents(year: 2026, month: 4, day: 28))
    }

    func testOnlineModuleWithTopicAndNumericDate() {
        let text = """
        Certificate of Completion
        for completing: Safe Opioid Prescribing and Treating Opioid Use Disorder
        Provided by: Example CME Institute
        Date completed: 03/14/2026
        8 AMA PRA Category 1 Credit(s)
        """
        let s = CertificateParser.parse(text, calendar: utc)
        XCTAssertEqual(s.credits, 8)
        XCTAssertEqual(s.title, "Safe Opioid Prescribing and Treating Opioid Use Disorder")
        XCTAssertEqual(s.provider, "Example CME Institute")
        XCTAssertTrue(s.topics.contains(.opioidPrescribing))
        XCTAssertTrue(s.topics.contains(.substanceUseDisorder))
        XCTAssertEqual(s.date.map { utc.dateComponents([.year, .month, .day], from: $0) },
                       DateComponents(year: 2026, month: 3, day: 14))
    }

    func testAOAAndMaximumIgnoredWhenAwardedPresent() {
        XCTAssertEqual(CertificateParser.creditType(in: "4.0 AOA Category 1-A credits"), .aoa1A)
        XCTAssertEqual(CertificateParser.credits(in: "for a maximum of 20 AMA PRA Category 1 Credits. You earned 6 credits."), 6)
        XCTAssertEqual(CertificateParser.credits(in: "for a maximum of 20 AMA PRA Category 1 Credits."), 20)
        XCTAssertNil(CertificateParser.credits(in: "Thank you for attending"))
    }

    func testMOCMatchesWholeWordOnly() {
        XCTAssertEqual(CertificateParser.creditType(in: "10 MOC points, ABIM"), .moc)
        XCTAssertNil(CertificateParser.creditType(in: "Democratizing ultrasound: 2 contact hours"))
    }

    func testDateFormatsAndInvalidDates() {
        let dates = CertificateParser.dates(in: "5 January 2026, 2026-02-03, Sept. 9, 2025, 02/30/2026", calendar: utc)
            .map { utc.dateComponents([.year, .month, .day], from: $0) }
        XCTAssertTrue(dates.contains(DateComponents(year: 2026, month: 1, day: 5)))
        XCTAssertTrue(dates.contains(DateComponents(year: 2026, month: 2, day: 3)))
        XCTAssertTrue(dates.contains(DateComponents(year: 2025, month: 9, day: 9)))
        XCTAssertEqual(dates.count, 3) // Feb 30 rejected
    }
}

final class PacketPlannerTests: XCTestCase {
    let now = day(2026, 12, 19)

    func candidate(_ kind: CredentialKind, _ title: String, expires: Date? = nil, docs: Int = 1) -> PacketCandidate {
        PacketCandidate(id: UUID(), kind: kind, title: title, expiresOn: expires, documentCount: docs)
    }

    func testDefaultSelectionFiltersAndOrders() {
        let cv = candidate(.cv, "CV")
        let dea = candidate(.dea, "DEA")
        let license = candidate(.stateLicense, "License · CA")
        let privileges = candidate(.hospitalPrivileges, "Mercy privileges")
        let selection = PacketPlanner.defaultSelection(for: .hospitalReappointment, from: [cv, dea, privileges, license])
        XCTAssertEqual(selection, [license.id, dea.id, cv.id])
        XCTAssertEqual(PacketPlanner.defaultSelection(for: .everything, from: [cv, privileges]).count, 2)
    }

    func testMergedSelectionKeepsChoicesAndAddsNewItems() {
        let license = candidate(.stateLicense, "License")
        let cv = candidate(.cv, "CV")                       // seen earlier and left unticked
        let newDEA = candidate(.dea, "DEA")                 // added to the vault since
        let newPrivileges = candidate(.hospitalPrivileges, "Privileges") // new, but not in this recipe
        let deleted = UUID()
        let merged = PacketPlanner.mergedSelection(saved: [license.id, deleted], seen: [license.id, cv.id, deleted],
                                                   preset: .hospitalReappointment,
                                                   candidates: [license, cv, newDEA, newPrivileges])
        XCTAssertEqual(merged, [license.id, newDEA.id])
    }

    func testWarnings() {
        let selected = [
            candidate(.stateLicense, "License · TX", expires: day(2026, 12, 1)),
            candidate(.dea, "DEA", expires: day(2027, 1, 2)),
            candidate(.cv, "CV", docs: 0),
        ]
        let warnings = PacketPlanner.warnings(preset: .surgeryCenter, selected: selected, now: now, calendar: utc)
        let messages = warnings.map(\.message)
        XCTAssertTrue(messages.contains("License · TX has expired."))
        XCTAssertTrue(messages.contains("DEA expires in 14 days."))
        XCTAssertTrue(messages.contains { $0.hasPrefix("CV has no document") })
        XCTAssertTrue(messages.contains("No board certification included."))
        XCTAssertTrue(messages.contains("No malpractice certificate of insurance included."))
        XCTAssertEqual(warnings.filter { $0.level == .problem }.count, 1)
    }

    func testFileName() {
        XCTAssertEqual(PacketPlanner.fileName(preset: .surgeryCenter, recipient: "", date: now),
                       "Credentials - Surgery center - 2026-12-19.pdf")
        XCTAssertEqual(PacketPlanner.fileName(preset: .surgeryCenter, recipient: "Mercy / St. Luke's", date: now),
                       "Credentials - Mercy - St. Luke's - 2026-12-19.pdf")
    }
}
