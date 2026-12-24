import Foundation
import SwiftData

// All data is stored on the device with SwiftData. There are no accounts and no server in v1.

@Model
final class PatientProfile {
    var createdAt: Date
    var preferredName: String
    var painStartedOn: Date?
    var goals: String
    /// Raw values of `HealthCondition`.
    var conditionsRaw: [String]
    /// Ingredient raw value → daily limit in mg chosen by the patient (from their label / doctor).
    var dailyLimitsMg: [String: Double]
    var acceptedDisclaimerAt: Date?
    var confirmedAdultAt: Date?
    var appLockEnabled: Bool
    var reminderHour: Int
    var remindersEnabled: Bool

    init(preferredName: String = "") {
        createdAt = Date()
        self.preferredName = preferredName
        goals = ""
        conditionsRaw = []
        dailyLimitsMg = [:]
        appLockEnabled = false
        reminderHour = 20
        remindersEnabled = false
    }

    var conditions: Set<HealthCondition> {
        get { Set(conditionsRaw.compactMap(HealthCondition.init(rawValue:))) }
        set { conditionsRaw = newValue.map(\.rawValue).sorted() }
    }

    var isOnboarded: Bool { acceptedDisclaimerAt != nil && confirmedAdultAt != nil }

    var safetyChecker: MedicationSafetyChecker {
        var limits: [Ingredient: Double] = [:]
        for ingredient in Ingredient.allCases {
            limits[ingredient] = dailyLimitsMg[ingredient.rawValue] ?? ingredient.defaultDailyLimitMg
        }
        return MedicationSafetyChecker(limits: limits, conditions: conditions)
    }
}

/// The quick daily check-in (target: under 30 seconds).
@Model
final class DailyCheckIn {
    var date: Date
    /// 0–10 Numeric Rating Scale, average over the last 24 hours.
    var backPain: Int
    var legPain: Int
    var worstPain: Int
    /// 0–10, how well the person slept last night.
    var sleepQuality: Int
    var painWokeMe: Bool
    /// 0–10, 10 = very good mood.
    var mood: Int
    var tags: [String]
    var isFlare: Bool
    var note: String

    init(date: Date = Date(), backPain: Int = 0, legPain: Int = 0, worstPain: Int = 0, sleepQuality: Int = 5,
         painWokeMe: Bool = false, mood: Int = 5, tags: [String] = [], isFlare: Bool = false, note: String = "") {
        self.date = date
        self.backPain = backPain
        self.legPain = legPain
        self.worstPain = worstPain
        self.sleepQuality = sleepQuality
        self.painWokeMe = painWokeMe
        self.mood = mood
        self.tags = tags
        self.isFlare = isFlare
        self.note = note
    }

    static let suggestedTags = ["Long sitting", "Long standing", "Lifting", "Driving", "Exercise", "Walked a lot",
                                "Poor sleep", "Stress", "Weather", "Work", "Housework", "Travel"]
}

@Model
final class QuestionnaireResponse {
    var date: Date
    var instrumentRaw: String
    /// -1 means "skipped" (optional items only).
    var answers: [Int]
    var score: Double
    var maximum: Double
    var isPercentage: Bool
    var severity: String

    init(date: Date = Date(), instrument: Questionnaire.ID, answers: [Int?], score: QuestionnaireScore) {
        self.date = date
        instrumentRaw = instrument.rawValue
        self.answers = answers.map { $0 ?? -1 }
        self.score = score.value
        maximum = score.maximum
        isPercentage = score.isPercentage
        severity = score.severity
    }

    var instrument: Questionnaire.ID? { Questionnaire.ID(rawValue: instrumentRaw) }

    var display: String {
        isPercentage ? "\(Int(score.rounded()))%" : "\(Int(score)) of \(Int(maximum))"
    }
}

@Model
final class MedicationDose {
    var takenAt: Date
    var productName: String
    var units: Double
    /// JSON-encoded `[IngredientAmount]` per unit.
    var perUnitData: Data
    /// 0–10 pain before taking it, and 2 hours later (optional).
    var painBefore: Int?
    var painAfter: Int?
    var note: String

    init(takenAt: Date = Date(), product: OTCProduct, units: Double, painBefore: Int? = nil, note: String = "") {
        self.takenAt = takenAt
        productName = product.name
        self.units = units
        perUnitData = (try? JSONEncoder().encode(product.perUnit)) ?? Data()
        self.painBefore = painBefore
        self.note = note
    }

    var perUnit: [IngredientAmount] {
        (try? JSONDecoder().decode([IngredientAmount].self, from: perUnitData)) ?? []
    }

    var totalAmounts: [IngredientAmount] {
        perUnit.map { IngredientAmount(ingredient: $0.ingredient, milligrams: $0.milligrams * units) }
    }

    var record: DoseRecord { DoseRecord(takenAt: takenAt, amounts: totalAmounts) }
}

/// One entry in the person's spine history: a surgery, injection/procedure, imaging study or therapy course.
@Model
final class SpineHistoryEntry {
    var kindRaw: String
    var typeName: String
    var date: Date
    var spinalLevels: [String]
    var side: String
    var provider: String
    var facility: String
    var implants: String
    var complications: String
    /// Rough % pain relief afterwards (0–100) and how many weeks it lasted.
    var reliefPercent: Int?
    var reliefWeeks: Int?
    var notes: String
    @Relationship(deleteRule: .cascade, inverse: \HistoryAttachment.entry)
    var attachments: [HistoryAttachment]

    init(kind: HistoryKind, typeName: String, date: Date = Date()) {
        kindRaw = kind.rawValue
        self.typeName = typeName
        self.date = date
        spinalLevels = []
        side = ""
        provider = ""
        facility = ""
        implants = ""
        complications = ""
        notes = ""
        attachments = []
    }

    var kind: HistoryKind {
        get { HistoryKind(rawValue: kindRaw) ?? .other }
        set { kindRaw = newValue.rawValue }
    }
}

@Model
final class HistoryAttachment {
    var createdAt: Date
    var caption: String
    @Attribute(.externalStorage) var imageData: Data
    var entry: SpineHistoryEntry?

    init(caption: String = "", imageData: Data) {
        createdAt = Date()
        self.caption = caption
        self.imageData = imageData
    }
}

@Model
final class RedFlagCheck {
    var date: Date
    var positiveIDs: [String]
    var urgencyRaw: Int

    init(date: Date = Date(), positiveIDs: Set<String>) {
        self.date = date
        self.positiveIDs = positiveIDs.sorted()
        urgencyRaw = RedFlagScreen.evaluate(positiveIDs).rawValue
    }

    var urgency: Urgency { Urgency(rawValue: urgencyRaw) ?? .none }
}

/// The program the person is following and where they are in it.
@Model
final class RehabEnrollment {
    var programID: String
    var stageIndex: Int
    var startedAt: Date
    var isActive: Bool
    var surgeonClearanceConfirmedAt: Date?

    init(programID: String) {
        self.programID = programID
        stageIndex = 0
        startedAt = Date()
        isActive = true
    }

    var program: RehabProgram? { RehabPrograms.program(programID) }
}

@Model
final class ExerciseSession {
    var date: Date
    var programID: String
    var stageIndex: Int
    var completedIDs: [String]
    var skippedIDs: [String]
    var hurtIDs: [String]
    var painBefore: Int
    var painAfter: Int
    var difficultyRaw: Int
    var durationSeconds: Int

    init(date: Date = Date(), programID: String, stageIndex: Int, completedIDs: [String], skippedIDs: [String],
         hurtIDs: [String], painBefore: Int, painAfter: Int, difficulty: Difficulty, durationSeconds: Int) {
        self.date = date
        self.programID = programID
        self.stageIndex = stageIndex
        self.completedIDs = completedIDs
        self.skippedIDs = skippedIDs
        self.hurtIDs = hurtIDs
        self.painBefore = painBefore
        self.painAfter = painAfter
        difficultyRaw = difficulty.rawValue
        self.durationSeconds = durationSeconds
    }

    var difficulty: Difficulty { Difficulty(rawValue: difficultyRaw) ?? .aboutRight }

    var summary: SessionSummary {
        SessionSummary(date: date, stageIndex: stageIndex, painBefore: painBefore, painAfter: painAfter,
                       difficulty: difficulty, hurtExerciseIDs: hurtIDs)
    }
}

/// One day's eating habits (see `NutritionScore`).
@Model
final class NutritionLog {
    var date: Date
    var fruitVegServings: Int
    var waterGlasses: Int
    var proteinAtMeals: Bool
    var wholeGrains: Bool
    var sugaryDrinks: Int
    var ultraProcessedSnacks: Int
    var alcoholDrinks: Int
    var caffeineAfter2pm: Bool

    init(date: Date = Date(), day: NutritionDay = NutritionDay()) {
        self.date = date
        fruitVegServings = day.fruitVegServings
        waterGlasses = day.waterGlasses
        proteinAtMeals = day.proteinAtMeals
        wholeGrains = day.wholeGrains
        sugaryDrinks = day.sugaryDrinks
        ultraProcessedSnacks = day.ultraProcessedSnacks
        alcoholDrinks = day.alcoholDrinks
        caffeineAfter2pm = day.caffeineAfter2pm
    }

    var day: NutritionDay {
        get {
            NutritionDay(fruitVegServings: fruitVegServings, waterGlasses: waterGlasses, proteinAtMeals: proteinAtMeals,
                         wholeGrains: wholeGrains, sugaryDrinks: sugaryDrinks, ultraProcessedSnacks: ultraProcessedSnacks,
                         alcoholDrinks: alcoholDrinks, caffeineAfter2pm: caffeineAfter2pm)
        }
        set {
            fruitVegServings = newValue.fruitVegServings
            waterGlasses = newValue.waterGlasses
            proteinAtMeals = newValue.proteinAtMeals
            wholeGrains = newValue.wholeGrains
            sugaryDrinks = newValue.sugaryDrinks
            ultraProcessedSnacks = newValue.ultraProcessedSnacks
            alcoholDrinks = newValue.alcoholDrinks
            caffeineAfter2pm = newValue.caffeineAfter2pm
        }
    }

    var score: Double { NutritionScore.score(day) }
}

/// A CBT-style thought record.
@Model
final class ThoughtRecord {
    var date: Date
    var situation: String
    var thought: String
    var feeling: String
    var intensityBefore: Int
    /// Raw values of `ThinkingTrap`.
    var trapsRaw: [String]
    var balancedThought: String
    var intensityAfter: Int

    init(date: Date = Date(), situation: String, thought: String, feeling: String, intensityBefore: Int,
         traps: [ThinkingTrap], balancedThought: String, intensityAfter: Int) {
        self.date = date
        self.situation = situation
        self.thought = thought
        self.feeling = feeling
        self.intensityBefore = intensityBefore
        trapsRaw = traps.map(\.rawValue)
        self.balancedThought = balancedThought
        self.intensityAfter = intensityAfter
    }

    var traps: [ThinkingTrap] { trapsRaw.compactMap(ThinkingTrap.init(rawValue:)) }
}

/// One activity the person is pacing, with daily logs.
@Model
final class PacingGoal {
    var activity: String
    var baselineMinutes: Int
    var goalMinutes: Int?
    var startedOn: Date
    var isActive: Bool
    @Relationship(deleteRule: .cascade, inverse: \PacingLog.goal) var logs: [PacingLog]

    init(activity: String, baselineMinutes: Int, goalMinutes: Int? = nil, startedOn: Date = Date()) {
        self.activity = activity
        self.baselineMinutes = baselineMinutes
        self.goalMinutes = goalMinutes
        self.startedOn = startedOn
        isActive = true
        logs = []
    }

    var currentWeek: Int { PacingCalculator.currentWeek(startedOn: startedOn) }
    var todaysTarget: Int { PacingCalculator.target(baseline: baselineMinutes, week: currentWeek, goal: goalMinutes) }
}

@Model
final class PacingLog {
    var date: Date
    var minutes: Int
    var flared: Bool
    var goal: PacingGoal?

    init(date: Date = Date(), minutes: Int, flared: Bool) {
        self.date = date
        self.minutes = minutes
        self.flared = flared
    }
}

/// The person's own flare-up plan, written on a good day. There is only ever one.
@Model
final class FlarePlan {
    var updatedAt: Date
    var earlySigns: String
    var whatHelps: String
    var whatToAvoid: String
    var medicinePlan: String
    var contacts: String
    var encouragement: String

    init() {
        updatedAt = Date()
        earlySigns = ""
        whatHelps = FlarePlanTemplate.helps
        whatToAvoid = ""
        medicinePlan = ""
        contacts = ""
        encouragement = FlarePlanTemplate.encouragement
    }
}

/// An ACT values-based goal: a small step toward something that matters.
@Model
final class ValueGoal {
    var createdAt: Date
    var areaID: String
    var value: String
    var step: String
    var completedAt: Date?

    init(areaID: String, value: String, step: String) {
        createdAt = Date()
        self.areaID = areaID
        self.value = value
        self.step = step
    }
}

enum AppSchema {
    static let models: [any PersistentModel.Type] = [
        PatientProfile.self, DailyCheckIn.self, QuestionnaireResponse.self, MedicationDose.self,
        SpineHistoryEntry.self, HistoryAttachment.self, RedFlagCheck.self, RehabEnrollment.self, ExerciseSession.self,
        NutritionLog.self, ThoughtRecord.self, PacingGoal.self, PacingLog.self, FlarePlan.self, ValueGoal.self,
    ]
}
