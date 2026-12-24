import Foundation

// Coping tools based on CBT, ACT and pacing approaches for chronic pain.
// Draft content for clinical review. These are self-help skills, not therapy.
//
// Free: relaxation and breathing, flare-up plan.
// Premium: thought records, pacing planner, values and goals.

enum CopingContent {
    static let version = "Draft 0.1 — not yet clinically reviewed"
}

// MARK: - Relaxation

struct BreathingPhase: Hashable {
    enum Kind: String { case inhale = "Breathe in", hold = "Hold", exhale = "Breathe out", rest = "Rest" }
    let kind: Kind
    let seconds: Int
}

struct RelaxationExercise: Identifiable, Hashable {
    let id: String
    let title: String
    let summary: String
    /// For paced breathing: the repeating cycle. Empty for guided scripts.
    let cycle: [BreathingPhase]
    /// For guided scripts: steps read one at a time.
    let steps: [String]
    let defaultMinutes: Int

    var isBreathing: Bool { !cycle.isEmpty }
    var cycleSeconds: Int { cycle.reduce(0) { $0 + $1.seconds } }

    /// Which phase is active `elapsed` seconds into the exercise, and seconds left in it.
    func phase(at elapsed: Int) -> (phase: BreathingPhase, remaining: Int)? {
        guard cycleSeconds > 0 else { return nil }
        var t = elapsed % cycleSeconds
        for phase in cycle {
            if t < phase.seconds { return (phase, phase.seconds - t) }
            t -= phase.seconds
        }
        return nil
    }
}

enum Relaxation {
    static let all: [RelaxationExercise] = [
        RelaxationExercise(
            id: "slow-breathing",
            title: "Slow breathing",
            summary: "Breathe in for 4, out for 6. A longer out-breath helps the body relax.",
            cycle: [BreathingPhase(kind: .inhale, seconds: 4), BreathingPhase(kind: .exhale, seconds: 6)],
            steps: [],
            defaultMinutes: 3
        ),
        RelaxationExercise(
            id: "box-breathing",
            title: "Box breathing",
            summary: "In for 4, hold for 4, out for 4, hold for 4. Steady and calming.",
            cycle: [BreathingPhase(kind: .inhale, seconds: 4), BreathingPhase(kind: .hold, seconds: 4),
                    BreathingPhase(kind: .exhale, seconds: 4), BreathingPhase(kind: .rest, seconds: 4)],
            steps: [],
            defaultMinutes: 3
        ),
        RelaxationExercise(
            id: "body-scan",
            title: "Body scan",
            summary: "Notice each part of your body in turn, without trying to change anything.",
            cycle: [],
            steps: [
                "Get comfortable, sitting or lying down. Let your eyes close or rest your gaze on the floor.",
                "Take three slow breaths. Feel your body being supported by the chair, bed or floor.",
                "Bring your attention to your feet. Notice any sensations: warmth, coolness, tingling, or nothing at all.",
                "Move your attention up through your legs, knees and thighs. Just notice.",
                "Notice your hips and lower back. If there is pain, see if you can observe it with curiosity, like a scientist. Notice its edges, and the areas around it that feel OK.",
                "Breathe gently into the area. You don't need to push the pain away.",
                "Move up through your belly, chest, shoulders and arms. Let your shoulders drop.",
                "Notice your neck, jaw and face. Unclench your jaw and soften the muscles around your eyes.",
                "Now notice your whole body at once, breathing.",
                "When you are ready, wiggle your fingers and toes, and slowly open your eyes.",
            ],
            defaultMinutes: 8
        ),
        RelaxationExercise(
            id: "pmr",
            title: "Muscle relaxation",
            summary: "Gently tense and release muscle groups to let go of tension.",
            cycle: [],
            steps: [
                "Sit or lie comfortably. Tense each area gently, about half your effort, never enough to cause pain. Skip any area that hurts.",
                "Hands: make fists for 5 seconds… and release. Notice the difference.",
                "Arms: bend your elbows and tighten your upper arms for 5 seconds… and release.",
                "Shoulders: lift them toward your ears for 5 seconds… and let them drop.",
                "Face: scrunch your face for 5 seconds… and soften.",
                "Stomach: gently tighten your stomach muscles for 5 seconds… and release.",
                "Legs: press your knees together gently for 5 seconds… and release.",
                "Feet: pull your toes toward you for 5 seconds… and let go.",
                "Take a few slow breaths and enjoy the feeling of relaxed muscles.",
            ],
            defaultMinutes: 8
        ),
    ]

    static func exercise(_ id: String) -> RelaxationExercise? { all.first { $0.id == id } }
}

// MARK: - Thought records (CBT)

enum ThinkingTrap: String, CaseIterable, Identifiable, Codable {
    case catastrophizing, allOrNothing, fortuneTelling, mindReading, shoulds, labeling, overgeneralizing, discountingPositives

    var id: String { rawValue }

    var title: String {
        switch self {
        case .catastrophizing: return "Catastrophizing"
        case .allOrNothing: return "All-or-nothing"
        case .fortuneTelling: return "Fortune-telling"
        case .mindReading: return "Mind-reading"
        case .shoulds: return "Should statements"
        case .labeling: return "Labeling"
        case .overgeneralizing: return "Overgeneralizing"
        case .discountingPositives: return "Discounting the positives"
        }
    }

    var explanation: String {
        switch self {
        case .catastrophizing: return "Jumping to the worst possible outcome. \"This pain means my spine is crumbling.\""
        case .allOrNothing: return "Seeing things in black and white. \"If I can't do the whole walk, there's no point.\""
        case .fortuneTelling: return "Predicting the future as if it's certain. \"I'll never get better.\""
        case .mindReading: return "Assuming you know what others think. \"My boss thinks I'm faking it.\""
        case .shoulds: return "Rigid rules about how things must be. \"I should be able to do everything I used to.\""
        case .labeling: return "Calling yourself a name. \"I'm useless.\""
        case .overgeneralizing: return "One bad event becomes a pattern. \"Every time I try exercise, it goes wrong.\""
        case .discountingPositives: return "Ignoring what went well. \"I walked further, but that doesn't count.\""
        }
    }

    var question: String {
        switch self {
        case .catastrophizing: return "What is most likely to happen, rather than the worst?"
        case .allOrNothing: return "Is there a middle ground? Would doing some still count?"
        case .fortuneTelling: return "What has actually happened in the past when I felt this way?"
        case .mindReading: return "What evidence do I have? Could there be another explanation?"
        case .shoulds: return "Would I say this to a friend in my situation?"
        case .labeling: return "Am I judging my whole self on one moment?"
        case .overgeneralizing: return "Is it really every time? Can I think of an exception?"
        case .discountingPositives: return "What would I notice if a friend had done this?"
        }
    }
}

enum ThoughtRecordGuide {
    static let steps: [(title: String, prompt: String)] = [
        ("Situation", "What was happening? Where were you, and what were you doing?"),
        ("Thought", "What went through your mind? Write the thought exactly as it came."),
        ("Feeling", "What did you feel, and how strong was it from 0 to 100?"),
        ("Thinking traps", "Does the thought fit any of these common patterns?"),
        ("Balanced thought", "What is a more balanced or helpful way to see it?"),
        ("Re-rate", "How strong is the feeling now, from 0 to 100?"),
    ]

    static let feelings = ["Worried", "Frustrated", "Sad", "Angry", "Hopeless", "Guilty", "Embarrassed", "Scared", "Overwhelmed"]

    /// Describes the change in feeling intensity after a thought record.
    static func describeChange(before: Int, after: Int) -> String {
        let drop = before - after
        switch drop {
        case 30...: return "That's a big shift. Well done."
        case 10..<30: return "The feeling eased a bit. Small shifts add up."
        case ..<0: return "The feeling got stronger. That happens. It might help to talk it through with someone you trust or a clinician."
        default: return "No big change this time, and that's OK. The skill gets easier with practice."
        }
    }
}

// MARK: - Pacing

/// Works out a starting baseline and a gradual weekly build-up for one activity.
enum PacingCalculator {
    /// Baseline is 80% of the average of recent tolerance tests, rounded down to whole
    /// minutes, at least 1 minute.
    static func baseline(fromTolerances minutes: [Int]) -> Int? {
        let valid = minutes.filter { $0 > 0 }
        guard !valid.isEmpty else { return nil }
        let average = Double(valid.reduce(0, +)) / Double(valid.count)
        return max(1, Int((average * 0.8).rounded(.down)))
    }

    /// Target for week `week` (0 = first week), increasing about 10% each week and by at
    /// least 1 minute, capped at `goal`.
    static func target(baseline: Int, week: Int, increasePercent: Double = 10, goal: Int? = nil) -> Int {
        var value = baseline
        if week > 0 {
            for _ in 1...week {
                value += max(1, Int((Double(value) * increasePercent / 100).rounded()))
            }
        }
        if let goal { value = min(value, goal) }
        return value
    }

    static func plan(baseline: Int, weeks: Int, increasePercent: Double = 10, goal: Int? = nil) -> [Int] {
        (0..<max(weeks, 0)).map { target(baseline: baseline, week: $0, increasePercent: increasePercent, goal: goal) }
    }

    /// Week index since the plan started.
    static func currentWeek(startedOn: Date, now: Date = Date(), calendar: Calendar = .current) -> Int {
        let days = calendar.dateComponents([.day], from: calendar.startOfDay(for: startedOn), to: calendar.startOfDay(for: now)).day ?? 0
        return max(0, days / 7)
    }

    enum Advice: Equatable {
        case keepGoing, holdSteady, dropBack(to: Int)
    }

    /// After a flare, drop back to the previous week's level; if the last few days went
    /// over target, hold steady rather than increase.
    static func advice(baseline: Int, week: Int, flaredThisWeek: Bool, wentOverTarget: Bool, increasePercent: Double = 10, goal: Int? = nil) -> Advice {
        if flaredThisWeek {
            let back = target(baseline: baseline, week: max(week - 1, 0), increasePercent: increasePercent, goal: goal)
            return .dropBack(to: week == 0 ? max(1, Int(Double(baseline) * 0.8)) : back)
        }
        if wentOverTarget { return .holdSteady }
        return .keepGoing
    }
}

// MARK: - Values (ACT)

struct ValueArea: Identifiable, Hashable {
    let id: String
    let title: String
    let prompt: String
}

enum ValuesGuide {
    static let areas: [ValueArea] = [
        ValueArea(id: "family", title: "Family and relationships", prompt: "What kind of partner, parent, child or friend do you want to be?"),
        ValueArea(id: "work", title: "Work and learning", prompt: "What matters to you about your work, studies or volunteering?"),
        ValueArea(id: "health", title: "Health and body", prompt: "How do you want to look after yourself?"),
        ValueArea(id: "fun", title: "Fun and leisure", prompt: "What hobbies or activities bring you joy?"),
        ValueArea(id: "community", title: "Community", prompt: "How do you want to contribute to the people around you?"),
    ]

    static func area(_ id: String) -> ValueArea? { areas.first { $0.id == id } }

    static let intro = "Pain can take over life. Values are what matter most to you, the direction you want to move in even when pain comes along. Choose a small step you can take this week, with pain if need be."
}

// MARK: - Flare-up plan

enum FlarePlanTemplate {
    static let earlySigns = "For example: stiffness in the morning, pain spreading into the buttock, sleeping badly."
    static let helps = """
    Short walks every hour, even around the house
    Heat pack for 20 minutes
    Change position every 20–30 minutes
    Slow breathing
    Drop exercises back to an easier level
    """
    static let avoid = "For example: long car journeys, staying in bed all day, heavy lifting in the first few days."
    static let medicines = "Write what you and your doctor or pharmacist have agreed, within the label limits."
    static let contacts = "For example: your doctor's office number, your physical therapist."
    static let encouragement = "This will settle. I have got through flares before."
}
