import Foundation
import SwiftData

/// Sample patient used for screenshots, UI tests and the "Explore with sample data" option.
///
/// Launch arguments:
/// - `-demo`: in-memory store filled with sample data, onboarding and app lock skipped.
/// - `-fresh`: in-memory empty store, so onboarding shows.
enum DemoData {
    static var launchMode: LaunchMode {
        let args = ProcessInfo.processInfo.arguments
        if args.contains("-demo") { return .demo }
        if args.contains("-fresh") { return .fresh }
        return .normal
    }

    enum LaunchMode { case normal, demo, fresh }

    static func makeContainer() -> ModelContainer {
        let schema = Schema(AppSchema.models)
        let inMemory = launchMode != .normal
        let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: inMemory)
        do {
            let container = try ModelContainer(for: schema, configurations: [config])
            if launchMode == .demo {
                // A separate context: `mainContext` is main-actor isolated and this function isn't.
                seed(ModelContext(container))
            }
            return container
        } catch {
            fatalError("Could not open the Bone Health database: \(error)")
        }
    }

    private static func daysAgo(_ days: Int, hour: Int = 9) -> Date {
        let cal = Calendar.current
        let start = cal.startOfDay(for: Date())
        let day = cal.date(byAdding: .day, value: -days, to: start) ?? start
        return cal.date(bySettingHour: hour, minute: 0, second: 0, of: day) ?? day
    }

    private static func monthsAgo(_ months: Int) -> Date {
        Calendar.current.date(byAdding: .month, value: -months, to: daysAgo(0)) ?? Date()
    }

    /// Adds a complete sample patient. Safe to call on an empty store only.
    static func seed(_ context: ModelContext) {
        let thisYear = Calendar.current.component(.year, from: Date())

        let profile = PatientProfile(preferredName: "Maria")
        profile.birthYear = thisYear - 68
        profile.sex = .female
        profile.isPostmenopausal = true
        profile.boneStatus = .osteoporosis
        profile.tallestAdultHeightCm = 165
        profile.riskFactors = [.parentHipFracture, .earlyMenopause, .protonPumpInhibitor]
        profile.fraxMajorPercent = 22
        profile.fraxHipPercent = 3.4
        profile.fraxDate = monthsAgo(2)
        profile.homeSafetyDoneIDs = ["floors-clear", "night-lights", "shoes"]
        profile.acceptedDisclaimerAt = Date()
        profile.confirmedAdultAt = Date()
        context.insert(profile)

        // Vitals: slow height loss and stable weight over 18 months.
        let vitalRows: [(Int, Int, Int, Int, Double, Double?)] = [
            (540, 132, 82, 72, 61.8, 163.2), (360, 128, 80, 70, 61.2, nil), (180, 136, 84, 74, 60.9, 162.6),
            (90, 126, 78, 68, 60.5, nil), (30, 131, 81, 71, 60.4, 162.1), (2, 124, 76, 66, 60.2, nil),
        ]
        for row in vitalRows {
            let v = VitalReading(date: daysAgo(row.0))
            v.systolic = row.1
            v.diastolic = row.2
            v.heartRate = row.3
            v.weightKg = row.4
            v.heightCm = row.5
            context.insert(v)
        }

        // Medical history.
        let history: [(HistoryKind, String, Bool, String)] = [
            (.condition, "Acid reflux (GERD)", true, "Takes omeprazole most days"),
            (.condition, "Early menopause at 44", false, ""),
            (.surgery, "Right wrist fracture repair", false, "Plate and screws, 2021"),
            (.allergy, "Penicillin", true, "Rash"),
            (.medication, "Omeprazole 20 mg daily", true, ""),
            (.familyHistory, "Mother broke her hip at 79", false, ""),
        ]
        for item in history {
            let entry = MedicalHistoryEntry(kind: item.0, title: item.1)
            entry.isOngoing = item.2
            entry.details = item.3
            context.insert(entry)
        }

        let fracture = FractureRecord(date: monthsAgo(40), site: .wrist, cause: .lowTrauma)
        fracture.treatment = "Surgery with plate"
        fracture.notes = "Slipped on ice in the driveway"
        context.insert(fracture)

        // DEXA scans two years apart, plus a spine X-ray.
        let older = RadiologyReport(kind: .dexa, date: monthsAgo(26))
        older.facility = "Riverside Imaging"
        older.orderedBy = "Dr. Patel"
        older.machine = "Hologic"
        older.impression = "Low bone mass (osteopenia) of the hip; osteoporosis of the lumbar spine."
        older.dexaResults = [
            DexaSiteResult(site: .lumbarSpine, bmd: 0.792, tScore: -2.6, zScore: -1.2),
            DexaSiteResult(site: .totalHip, side: "Left", bmd: 0.742, tScore: -1.7, zScore: -0.5),
            DexaSiteResult(site: .femoralNeck, side: "Left", bmd: 0.612, tScore: -2.1, zScore: -0.7),
        ]
        context.insert(older)

        let newer = RadiologyReport(kind: .dexa, date: monthsAgo(2))
        newer.facility = "Riverside Imaging"
        newer.orderedBy = "Dr. Patel"
        newer.machine = "Hologic"
        newer.impression = "Osteoporosis of the lumbar spine. Significant decrease in spine BMD since the prior study."
        newer.dexaResults = [
            DexaSiteResult(site: .lumbarSpine, bmd: 0.761, tScore: -2.9, zScore: -1.4),
            DexaSiteResult(site: .totalHip, side: "Left", bmd: 0.731, tScore: -1.8, zScore: -0.5),
            DexaSiteResult(site: .femoralNeck, side: "Left", bmd: 0.604, tScore: -2.2, zScore: -0.7),
        ]
        newer.trabecularBoneScore = 1.21
        newer.fraxMajorPercent = 22
        newer.fraxHipPercent = 3.4
        context.insert(newer)

        let xray = RadiologyReport(kind: .xray, date: monthsAgo(2))
        xray.bodyPart = "Thoracic and lumbar spine"
        xray.facility = "Riverside Imaging"
        xray.impression = "No vertebral compression fracture. Mild degenerative changes."
        context.insert(xray)

        // Labs.
        let labs: [(Int, LabTest, Double)] = [
            (70, .vitaminD, 24), (70, .calcium, 9.4), (70, .egfr, 78), (70, .pth, 58),
            (10, .vitaminD, 36), (10, .calcium, 9.6),
        ]
        for lab in labs { context.insert(LabResult(date: daysAgo(lab.0), test: lab.1, value: lab.2)) }

        // Medicines: weekly alendronate taken on time for 8 weeks.
        if let alendronate = OsteoDrugLibrary.drug("alendronate") {
            let plan = MedicationPlan(drug: alendronate, frequency: .weekly, startedOn: daysAgo(57))
            plan.prescriber = "Dr. Patel"
            context.insert(plan)
            for week in 1...8 {
                let dose = MedicationDoseLog(takenAt: daysAgo(week * 7 - 6, hour: 7))
                if week == 7 { dose.sideEffects = ["Heartburn"] }
                plan.doses.append(dose)
            }
        }

        // Supplements and food over the past week.
        let products = SupplementProduct.all
        func product(_ id: String) -> SupplementProduct? { products.first { $0.id == id } }
        for day in 0..<7 {
            if let p = product("ca-carb-600-d-800") {
                context.insert(SupplementIntake(takenAt: daysAgo(day, hour: 12), productName: p.name, source: p.source, servings: 1, perServing: p.perServing))
            }
            if let p = product("yogurt"), day % 2 == 0 {
                context.insert(SupplementIntake(takenAt: daysAgo(day, hour: 8), productName: p.name, source: p.source, servings: 1, perServing: p.perServing))
            }
            if let p = product("milk") {
                context.insert(SupplementIntake(takenAt: daysAgo(day, hour: 19), productName: p.name, source: p.source, servings: 1, perServing: p.perServing))
            }
            if let p = product("mg-glycinate-120"), day % 3 != 1 {
                context.insert(SupplementIntake(takenAt: daysAgo(day, hour: 21), productName: p.name, source: p.source, servings: 1, perServing: p.perServing))
            }
        }

        // Exercise this week and last.
        let exercise: [(Int, ExerciseCategory, String, Int, Int, [String])] = [
            (0, .weightBearing, "Brisk walk with a friend", 30, 5, ["brisk-walk"]),
            (1, .strength, "Strength routine", 25, 6, ["sit-to-stand", "wall-push-up", "heel-raise", "band-row"]),
            (1, .balance, "Balance practice", 15, 4, ["tandem-stand", "single-leg"]),
            (2, .weightBearing, "Brisk walk", 35, 5, ["brisk-walk"]),
            (2, .posture, "Posture exercises", 10, 3, ["chin-tuck", "shoulder-squeeze"]),
            (3, .balance, "Tai chi class", 45, 4, ["tai-chi"]),
            (4, .strength, "Strength routine", 25, 6, ["sit-to-stand", "step-up", "hip-bridge"]),
            (4, .posture, "Posture exercises", 10, 3, ["wall-stand"]),
            (8, .weightBearing, "Dancing", 40, 6, ["dance"]),
            (10, .strength, "Strength routine", 25, 6, ["sit-to-stand", "wall-push-up"]),
        ]
        for row in exercise {
            let log = ExerciseLog(date: daysAgo(row.0, hour: 10), category: row.1, activity: row.2, minutes: row.3, effort: row.4)
            log.exerciseIDs = row.5
            if row.1 == .strength { log.painBefore = 3; log.painAfter = 2 }
            context.insert(log)
        }

        // Falls: one fall last year, a near-miss last month.
        let fall = FallRecord(date: monthsAgo(9))
        fall.locationRaw = FallLocation.bathroom.rawValue
        fall.activity = "Getting out of the shower"
        fall.causesRaw = [FallCause.slip.rawValue]
        fall.injuriesRaw = [FallInjury.bruise.rawValue]
        fall.careRaw = CareSought.doctor.rawValue
        fall.notes = "Bruised left hip. X-ray normal. Added a non-slip mat."
        context.insert(fall)

        let nearMiss = FallRecord(date: daysAgo(24), isNearMiss: true)
        nearMiss.locationRaw = FallLocation.stairs.rawValue
        nearMiss.activity = "Carrying laundry downstairs"
        nearMiss.causesRaw = [FallCause.trip.rawValue]
        context.insert(nearMiss)

        context.insert(FallRiskScreen(date: daysAgo(24), yesItemIDs: [1, 4, 9]))

        // Pain: back pain easing over three weeks.
        let painRows: [(Int, Int, Int?, Int?, Int?)] = [
            (21, 6, 6, 5, 6), (17, 5, nil, nil, nil), (14, 5, 5, 4, 5), (10, 4, nil, nil, nil),
            (7, 4, 4, 3, 4), (3, 3, nil, nil, nil), (0, 2, 3, 2, 2),
        ]
        for row in painRows {
            let entry = PainEntry(date: daysAgo(row.0, hour: 18), score: row.1)
            entry.locations = [.lowerBack]
            entry.qualitiesRaw = [PainQuality.aching.rawValue, PainQuality.stiff.rawValue]
            entry.pegAverage = row.2
            entry.pegEnjoyment = row.3
            entry.pegActivity = row.4
            entry.helped = ["Heat", "Walking"]
            context.insert(entry)
        }

        try? context.save()
    }
}
