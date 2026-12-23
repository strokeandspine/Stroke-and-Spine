import Foundation

/// Plain inputs so the report can be tested without a database.
struct ReportWorkout: Hashable {
    struct Lift: Hashable {
        var exerciseID: String
        var name: String
        var weight: Double?
        var reps: Int?
        var seconds: Int?
    }
    var date: Date
    var minutes: Int
    var effort: Int
    var hadPain: Bool
    var bodyParts: [BodyPart]
    var lifts: [Lift]
}

struct ReportRecovery: Hashable {
    var date: Date
    var kind: RecoveryKind
    var minutes: Int
    var feltUnwell: Bool
}

/// A summary for the person's doctor or physical therapist.
struct TrainingReport {
    struct ExerciseChange: Hashable, Identifiable {
        let name: String
        let sessions: Int
        /// "8 lb → 12 lb", "20 sec → 35 sec" or "10 reps → 15 reps".
        let change: String
        let improved: Bool
        var id: String { name }
    }

    let start: Date
    let end: Date
    let workoutCount: Int
    let perWeek: Double
    let totalMinutes: Int
    let averageEffort: Double?
    let painSessions: Int
    struct PartCount: Hashable {
        let part: BodyPart
        let count: Int
    }

    let bodyPartSessions: [PartCount]
    let exercises: [ExerciseChange]
    struct RecoveryCount: Hashable, Identifiable {
        let kind: RecoveryKind
        let count: Int
        let minutes: Int
        var id: RecoveryKind { kind }
    }

    let recoveryCounts: [RecoveryCount]
    let unwellRecoverySessions: Int

    static func make(days: Int, endingAt end: Date = Date(), workouts: [ReportWorkout], recovery: [ReportRecovery],
                     unit: WeightUnit = .pounds, calendar: Calendar = .current) -> TrainingReport {
        let start = calendar.date(byAdding: .day, value: -days, to: end) ?? end
        let inRange = workouts.filter { $0.date >= start && $0.date <= end }.sorted { $0.date < $1.date }
        let recoveryInRange = recovery.filter { $0.date >= start && $0.date <= end }
        let weeks = max(Double(days) / 7, 1)

        var partCounts: [BodyPart: Int] = [:]
        for w in inRange { for p in Set(w.bodyParts) { partCounts[p, default: 0] += 1 } }

        // Per exercise: first session's best vs latest session's best.
        var order: [String] = []
        var byExercise: [String: (name: String, sessions: [[ReportWorkout.Lift]])] = [:]
        for w in inRange {
            let grouped = Dictionary(grouping: w.lifts, by: \.exerciseID)
            for (id, lifts) in grouped.sorted(by: { $0.key < $1.key }) {
                if byExercise[id] == nil { order.append(id); byExercise[id] = (lifts[0].name, []) }
                byExercise[id]?.sessions.append(lifts)
            }
        }
        let changes: [ExerciseChange] = order.compactMap { id in
            guard let entry = byExercise[id], let first = entry.sessions.first, let last = entry.sessions.last else { return nil }
            return change(name: entry.name, sessions: entry.sessions.count, first: first, last: last, unit: unit)
        }

        let efforts = inRange.map(\.effort)
        let recoveryCounts = RecoveryKind.allCases.compactMap { kind -> RecoveryCount? in
            let items = recoveryInRange.filter { $0.kind == kind }
            return items.isEmpty ? nil : RecoveryCount(kind: kind, count: items.count, minutes: items.reduce(0) { $0 + $1.minutes })
        }

        return TrainingReport(
            start: start,
            end: end,
            workoutCount: inRange.count,
            perWeek: Double(inRange.count) / weeks,
            totalMinutes: inRange.reduce(0) { $0 + $1.minutes },
            averageEffort: efforts.isEmpty ? nil : Double(efforts.reduce(0, +)) / Double(efforts.count),
            painSessions: inRange.filter(\.hadPain).count,
            bodyPartSessions: BodyPart.allCases.compactMap { p in partCounts[p].map { PartCount(part: p, count: $0) } },
            exercises: changes,
            recoveryCounts: recoveryCounts,
            unwellRecoverySessions: recoveryInRange.filter(\.feltUnwell).count
        )
    }

    private static func change(name: String, sessions: Int, first: [ReportWorkout.Lift], last: [ReportWorkout.Lift], unit: WeightUnit) -> ExerciseChange {
        func best(_ lifts: [ReportWorkout.Lift], _ value: (ReportWorkout.Lift) -> Double?) -> Double? { lifts.compactMap(value).max() }
        if let a = best(first, { ($0.weight ?? 0) > 0 ? $0.weight : nil }), let b = best(last, { ($0.weight ?? 0) > 0 ? $0.weight : nil }) {
            return ExerciseChange(name: name, sessions: sessions, change: "\(unit.format(pounds: a)) → \(unit.format(pounds: b))", improved: b > a)
        }
        if let a = best(first, { $0.seconds.map(Double.init) }), let b = best(last, { $0.seconds.map(Double.init) }) {
            return ExerciseChange(name: name, sessions: sessions, change: "\(Int(a)) sec → \(Int(b)) sec", improved: b > a)
        }
        let a = best(first, { $0.reps.map(Double.init) }) ?? 0
        let b = best(last, { $0.reps.map(Double.init) }) ?? 0
        return ExerciseChange(name: name, sessions: sessions, change: "\(Int(a)) reps → \(Int(b)) reps", improved: b > a)
    }
}

extension WorkoutLog {
    var reportWorkout: ReportWorkout {
        ReportWorkout(date: date, minutes: durationMinutes, effort: overallEffort, hadPain: hadPain, bodyParts: bodyParts,
                      lifts: sortedSets.map { .init(exerciseID: $0.exerciseID, name: $0.exerciseName, weight: $0.weight, reps: $0.reps, seconds: $0.seconds) })
    }
}

extension RecoveryLog {
    var reportRecovery: ReportRecovery { ReportRecovery(date: date, kind: kind, minutes: minutes, feltUnwell: feltUnwell) }
}
