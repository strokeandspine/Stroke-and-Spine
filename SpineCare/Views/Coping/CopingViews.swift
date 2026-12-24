import SwiftUI
import SwiftData

struct CopingHomeView: View {
    @Environment(Store.self) private var store

    private var unlocked: Bool { PremiumFeature.copingTools.isAvailable(isPremium: store.isPremium) }

    var body: some View {
        List {
            Section {
                Text("Skills from cognitive behavioural therapy (CBT), acceptance and commitment therapy (ACT) and pacing. They won't take pain away completely, but they can reduce how much it gets in the way of your life.")
                    .font(.subheadline)
            }
            Section("Calm your body") {
                ForEach(Relaxation.all) { exercise in
                    NavigationLink { RelaxationView(exercise: exercise) } label: {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(exercise.title)
                            Text(exercise.summary).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
            }
            Section("Be ready for bad days") {
                NavigationLink { FlarePlanView() } label: { Label("My flare-up plan", systemImage: "flame") }
            }
            Section {
                if unlocked {
                    NavigationLink { ThoughtRecordListView() } label: { Label("Thought records", systemImage: "text.bubble") }
                    NavigationLink { PacingListView() } label: { Label("Pacing planner", systemImage: "gauge.with.dots.needle.33percent") }
                    NavigationLink { ValuesView() } label: { Label("Values and goals", systemImage: "safari") }
                } else {
                    PremiumLockedRow(title: "Thought records")
                    PremiumLockedRow(title: "Pacing planner")
                    PremiumLockedRow(title: "Values and goals")
                }
            } header: {
                Text("Change unhelpful patterns")
            }
            Section {
                NavigationLink { CrisisResourcesView() } label: { Label("Struggling? Crisis support (988)", systemImage: "heart.circle") }
            } footer: {
                Text("Self-help skills, not a replacement for therapy. \(CopingContent.version)")
            }
        }
        .navigationTitle("Coping tools")
    }
}

// MARK: - Relaxation

struct RelaxationView: View {
    let exercise: RelaxationExercise

    @State private var running = false
    @State private var elapsed = 0
    @State private var stepIndex = 0
    @State private var minutes: Int
    private let tick = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    init(exercise: RelaxationExercise) {
        self.exercise = exercise
        _minutes = State(initialValue: exercise.defaultMinutes)
    }

    private var totalSeconds: Int { minutes * 60 }

    var body: some View {
        VStack(spacing: 24) {
            Text(exercise.summary)
                .multilineTextAlignment(.center)
                .foregroundStyle(.secondary)
            if exercise.isBreathing { breathing } else { guided }
        }
        .padding()
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .navigationTitle(exercise.title)
        .navigationBarTitleDisplayMode(.inline)
        .onReceive(tick) { _ in
            guard running, exercise.isBreathing else { return }
            if elapsed + 1 >= totalSeconds {
                elapsed = totalSeconds
                running = false
                UINotificationFeedbackGenerator().notificationOccurred(.success)
            } else {
                elapsed += 1
                if exercise.phase(at: elapsed)?.remaining == exercise.phase(at: elapsed)?.phase.seconds {
                    UIImpactFeedbackGenerator(style: .soft).impactOccurred()
                }
            }
        }
        .onDisappear { running = false }
    }

    @ViewBuilder private var breathing: some View {
        let current = exercise.phase(at: elapsed)
        let expanded = current?.phase.kind == .inhale || current?.phase.kind == .hold
        ZStack {
            Circle()
                .fill(Color.accentColor.opacity(0.15))
                .frame(width: 260, height: 260)
            Circle()
                .fill(Color.accentColor.opacity(0.45))
                .frame(width: 260, height: 260)
                .scaleEffect(running ? (expanded ? 1.0 : 0.45) : 0.6)
                .animation(.easeInOut(duration: Double(current?.phase.seconds ?? 4)), value: expanded)
            VStack(spacing: 4) {
                Text(running ? (current?.phase.kind.rawValue ?? "") : (elapsed >= totalSeconds ? "Well done" : "Ready"))
                    .font(.title2.bold())
                if running, let remaining = current?.remaining {
                    Text("\(remaining)").font(.title.monospacedDigit())
                }
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(running ? (current?.phase.kind.rawValue ?? "") : "Breathing exercise")

        Text(timeLeft).font(.headline.monospacedDigit()).foregroundStyle(.secondary)

        if !running && elapsed == 0 {
            Stepper("\(minutes) minutes", value: $minutes, in: 1...20)
                .frame(maxWidth: 240)
        }
        HStack {
            Button(running ? "Pause" : (elapsed == 0 || elapsed >= totalSeconds ? "Start" : "Resume")) {
                if elapsed >= totalSeconds { elapsed = 0 }
                running.toggle()
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            if elapsed > 0 {
                Button("Reset") { running = false; elapsed = 0 }
                    .buttonStyle(.bordered)
                    .controlSize(.large)
            }
        }
    }

    private var timeLeft: String {
        let left = max(totalSeconds - elapsed, 0)
        return String(format: "%d:%02d left", left / 60, left % 60)
    }

    @ViewBuilder private var guided: some View {
        Text("Step \(stepIndex + 1) of \(exercise.steps.count)")
            .font(.caption.bold())
            .foregroundStyle(.secondary)
        Text(exercise.steps[stepIndex])
            .font(.title3)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity, minHeight: 200)
            .padding()
            .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 16))
            .id(stepIndex)
            .transition(.opacity)
        Text("Take your time with each step.").font(.caption).foregroundStyle(.secondary)
        HStack {
            Button("Back") { withAnimation { stepIndex -= 1 } }
                .buttonStyle(.bordered)
                .disabled(stepIndex == 0)
            Spacer()
            if stepIndex < exercise.steps.count - 1 {
                Button("Next") { withAnimation { stepIndex += 1 } }
                    .buttonStyle(.borderedProminent)
            } else {
                Button("Start again") { withAnimation { stepIndex = 0 } }
                    .buttonStyle(.borderedProminent)
            }
        }
        .controlSize(.large)
    }
}

// MARK: - Flare-up plan

struct FlarePlanView: View {
    @Environment(\.modelContext) private var context
    @Query private var plans: [FlarePlan]

    var body: some View {
        Group {
            if let plan = plans.first {
                FlarePlanForm(plan: plan)
            } else {
                ProgressView()
                    .onAppear {
                        context.insert(FlarePlan())
                        try? context.save()
                    }
            }
        }
        .navigationTitle("My flare-up plan")
    }
}

private struct FlarePlanForm: View {
    @Bindable var plan: FlarePlan
    @State private var showingRedFlags = false

    var body: some View {
        Form {
            Section {
                Button { showingRedFlags = true } label: {
                    Label("First: check for warning signs", systemImage: "exclamationmark.shield")
                }
            } footer: {
                Text("Most flares are not dangerous. If anything is new or different, check first.")
            }
            field("Early signs a flare is starting", text: $plan.earlySigns, prompt: FlarePlanTemplate.earlySigns)
            field("What helps me", text: $plan.whatHelps, prompt: "")
            field("What to avoid for a few days", text: $plan.whatToAvoid, prompt: FlarePlanTemplate.avoid)
            field("My medicine plan", text: $plan.medicinePlan, prompt: FlarePlanTemplate.medicines)
            field("Who I can contact", text: $plan.contacts, prompt: FlarePlanTemplate.contacts)
            field("A message to myself", text: $plan.encouragement, prompt: "")
            Section {
                NavigationLink("Read: Handling a flare-up") {
                    if let article = EducationLibrary.article("flare-plan") { ArticleView(article: article) }
                }
                Text("Last updated \(plan.updatedAt.shortDate)").font(.caption).foregroundStyle(.secondary)
            }
        }
        .sheet(isPresented: $showingRedFlags) { RedFlagCheckView() }
    }

    private func field(_ title: String, text: Binding<String>, prompt: String) -> some View {
        Section(title) {
            TextField(prompt.isEmpty ? title : prompt, text: Binding(
                get: { text.wrappedValue },
                set: { text.wrappedValue = $0; plan.updatedAt = Date() }
            ), axis: .vertical)
            .lineLimit(2...8)
        }
    }
}

// MARK: - Thought records

struct ThoughtRecordListView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \ThoughtRecord.date, order: .reverse) private var records: [ThoughtRecord]
    @State private var showingNew = false

    var body: some View {
        List {
            Section {
                Button { showingNew = true } label: { Label("New thought record", systemImage: "plus.circle.fill") }.bold()
            } footer: {
                Text("When pain comes with a strong feeling like worry or frustration, write down the thought behind it and look at it from another angle.")
            }
            Section("Thinking traps") {
                NavigationLink("Learn the common traps") { ThinkingTrapsView() }
            }
            if !records.isEmpty {
                Section("Your records") {
                    ForEach(records) { record in
                        NavigationLink { ThoughtRecordDetailView(record: record) } label: {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(record.thought).lineLimit(2)
                                Text("\(record.date.shortDate) · \(record.feeling) \(record.intensityBefore) → \(record.intensityAfter)")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets { context.delete(records[index]) }
                        try? context.save()
                    }
                }
            }
        }
        .navigationTitle("Thought records")
        .sheet(isPresented: $showingNew) { NewThoughtRecordView() }
    }
}

struct ThinkingTrapsView: View {
    var body: some View {
        List(ThinkingTrap.allCases) { trap in
            VStack(alignment: .leading, spacing: 4) {
                Text(trap.title).font(.headline)
                Text(trap.explanation).font(.subheadline)
                Text("Ask: \(trap.question)").font(.subheadline).foregroundStyle(.secondary)
            }
            .padding(.vertical, 4)
        }
        .navigationTitle("Thinking traps")
    }
}

private struct ThoughtRecordDetailView: View {
    let record: ThoughtRecord

    var body: some View {
        List {
            Section("Situation") { Text(record.situation.isEmpty ? "—" : record.situation) }
            Section("Thought") { Text(record.thought) }
            Section("Feeling") { Text("\(record.feeling), \(record.intensityBefore) out of 100") }
            if !record.traps.isEmpty {
                Section("Thinking traps") {
                    ForEach(record.traps) { Text($0.title) }
                }
            }
            Section("Balanced thought") { Text(record.balancedThought.isEmpty ? "—" : record.balancedThought) }
            Section("Afterwards") {
                Text("\(record.intensityAfter) out of 100")
                Text(ThoughtRecordGuide.describeChange(before: record.intensityBefore, after: record.intensityAfter))
                    .foregroundStyle(.secondary)
            }
        }
        .navigationTitle(record.date.shortDate)
    }
}

struct NewThoughtRecordView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss

    @State private var situation = ""
    @State private var thought = ""
    @State private var feeling = "Worried"
    @State private var before = 70.0
    @State private var traps: Set<ThinkingTrap> = []
    @State private var balanced = ""
    @State private var after = 50.0

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("e.g. Couldn't finish the grocery shopping", text: $situation, axis: .vertical)
                } header: { Text("1. Situation") } footer: { Text(ThoughtRecordGuide.steps[0].prompt) }

                Section {
                    TextField("e.g. I'm going to end up in a wheelchair", text: $thought, axis: .vertical)
                } header: { Text("2. Thought") } footer: { Text(ThoughtRecordGuide.steps[1].prompt) }

                Section("3. Feeling") {
                    Picker("Feeling", selection: $feeling) {
                        ForEach(ThoughtRecordGuide.feelings, id: \.self) { Text($0) }
                    }
                    intensity("How strong", value: $before)
                }

                Section {
                    ForEach(ThinkingTrap.allCases) { trap in
                        Button {
                            if traps.contains(trap) { traps.remove(trap) } else { traps.insert(trap) }
                        } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(trap.title).foregroundStyle(.primary)
                                    if traps.contains(trap) {
                                        Text("Ask: \(trap.question)").font(.caption).foregroundStyle(.secondary)
                                    }
                                }
                                Spacer()
                                if traps.contains(trap) { Image(systemName: "checkmark").foregroundStyle(Color.accentColor) }
                            }
                        }
                    }
                } header: { Text("4. Thinking traps") } footer: { Text(ThoughtRecordGuide.steps[3].prompt) }

                Section {
                    TextField("e.g. Flares have settled before. I did half the shopping, and I can ask for help with the rest.", text: $balanced, axis: .vertical)
                } header: { Text("5. Balanced thought") } footer: { Text(ThoughtRecordGuide.steps[4].prompt) }

                Section("6. Re-rate the feeling") {
                    intensity("How strong now", value: $after)
                }
            }
            .navigationTitle("Thought record")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .disabled(thought.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
        }
    }

    private func intensity(_ title: String, value: Binding<Double>) -> some View {
        VStack(alignment: .leading) {
            HStack {
                Text(title)
                Spacer()
                Text("\(Int(value.wrappedValue))").monospacedDigit().bold()
            }
            Slider(value: value, in: 0...100, step: 5)
                .accessibilityLabel(title)
                .accessibilityValue("\(Int(value.wrappedValue)) out of 100")
        }
    }

    private func save() {
        let ordered = ThinkingTrap.allCases.filter { traps.contains($0) }
        context.insert(ThoughtRecord(situation: situation, thought: thought, feeling: feeling, intensityBefore: Int(before),
                                     traps: ordered, balancedThought: balanced, intensityAfter: Int(after)))
        try? context.save()
        dismiss()
    }
}

// MARK: - Pacing

struct PacingListView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \PacingGoal.startedOn, order: .reverse) private var goals: [PacingGoal]
    @State private var showingNew = false

    var body: some View {
        List {
            Section {
                Button { showingNew = true } label: { Label("Pace a new activity", systemImage: "plus.circle.fill") }.bold()
            } footer: {
                Text("Do about the same amount on good days and bad days, then build up by about 10% a week. This helps break the boom-and-bust cycle.")
            }
            ForEach(goals.filter(\.isActive)) { goal in
                NavigationLink { PacingGoalView(goal: goal) } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(goal.activity)
                        Text("Week \(goal.currentWeek + 1) · target \(goal.todaysTarget) min a day")
                            .font(.caption).foregroundStyle(.secondary)
                    }
                }
            }
            .onDelete { offsets in
                let active = goals.filter(\.isActive)
                for index in offsets { context.delete(active[index]) }
                try? context.save()
            }
            Section {
                NavigationLink("Read: Pacing") {
                    if let article = EducationLibrary.article("pacing") { ArticleView(article: article) }
                }
            }
        }
        .navigationTitle("Pacing planner")
        .sheet(isPresented: $showingNew) { NewPacingGoalView() }
    }
}

struct NewPacingGoalView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss

    @State private var activity = ""
    @State private var tolerances: [Int] = [10, 10, 10]
    @State private var hasGoal = false
    @State private var goalMinutes = 30

    private var baseline: Int? { PacingCalculator.baseline(fromTolerances: tolerances) }

    var body: some View {
        NavigationStack {
            Form {
                Section("Activity") {
                    TextField("e.g. Walking, standing to cook, gardening", text: $activity)
                }
                Section {
                    ForEach(tolerances.indices, id: \.self) { index in
                        Stepper("Day \(index + 1): \(tolerances[index]) min", value: $tolerances[index], in: 1...240)
                    }
                } header: {
                    Text("How long can you do it before pain makes you stop?")
                } footer: {
                    Text("Think of three recent days, including a bad one. Your starting point is a bit less than the average, so you can manage it even on a bad day.")
                }
                Section("Long-term goal (optional)") {
                    Toggle("Set a goal", isOn: $hasGoal)
                    if hasGoal {
                        Stepper("\(goalMinutes) min a day", value: $goalMinutes, in: 1...480, step: 5)
                    }
                }
                if let baseline {
                    Section("Your plan") {
                        let plan = PacingCalculator.plan(baseline: baseline, weeks: 8, goal: hasGoal ? goalMinutes : nil)
                        ForEach(plan.indices, id: \.self) { week in
                            HStack {
                                Text("Week \(week + 1)")
                                Spacer()
                                Text("\(plan[week]) min a day").monospacedDigit()
                            }
                        }
                    }
                }
            }
            .navigationTitle("Pace an activity")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Start") {
                        guard let baseline else { return }
                        context.insert(PacingGoal(activity: activity.trimmingCharacters(in: .whitespaces),
                                                  baselineMinutes: baseline, goalMinutes: hasGoal ? goalMinutes : nil))
                        try? context.save()
                        dismiss()
                    }
                    .disabled(activity.trimmingCharacters(in: .whitespaces).isEmpty || baseline == nil)
                }
            }
        }
    }
}

struct PacingGoalView: View {
    @Environment(\.modelContext) private var context
    @Bindable var goal: PacingGoal

    @State private var minutes = 10
    @State private var flared = false

    private var thisWeeksLogs: [PacingLog] {
        let start = Calendar.current.date(byAdding: .day, value: goal.currentWeek * 7, to: Calendar.current.startOfDay(for: goal.startedOn)) ?? goal.startedOn
        return goal.logs.filter { $0.date >= start }
    }

    private var advice: PacingCalculator.Advice {
        PacingCalculator.advice(
            baseline: goal.baselineMinutes,
            week: goal.currentWeek,
            flaredThisWeek: thisWeeksLogs.contains(where: \.flared),
            wentOverTarget: thisWeeksLogs.contains { $0.minutes > goal.todaysTarget + max(2, goal.todaysTarget / 5) },
            goal: goal.goalMinutes
        )
    }

    var body: some View {
        Form {
            Section {
                HStack(alignment: .firstTextBaseline) {
                    Text("\(goal.todaysTarget)").font(.largeTitle.bold()).monospacedDigit()
                    Text("minutes a day").foregroundStyle(.secondary)
                }
                Text("Week \(goal.currentWeek + 1). Started \(goal.startedOn.shortDate) at \(goal.baselineMinutes) min.")
                    .font(.subheadline).foregroundStyle(.secondary)
                adviceView
            } header: {
                Text("This week's target")
            }

            Section("Log today") {
                Stepper("\(minutes) minutes", value: $minutes, in: 0...480)
                Toggle("I had a flare afterwards", isOn: $flared)
                Button("Save") {
                    let log = PacingLog(minutes: minutes, flared: flared)
                    goal.logs.append(log)
                    try? context.save()
                    flared = false
                }
            }

            if !goal.logs.isEmpty {
                Section("History") {
                    ForEach(goal.logs.sorted { $0.date > $1.date }) { log in
                        HStack {
                            Text(log.date.shortDate)
                            Spacer()
                            if log.flared { Image(systemName: "flame").foregroundStyle(.orange).accessibilityLabel("Flare") }
                            Text("\(log.minutes) min").monospacedDigit()
                        }
                    }
                }
            }

            Section {
                Button("Stop pacing this activity", role: .destructive) {
                    goal.isActive = false
                    try? context.save()
                }
            }
        }
        .navigationTitle(goal.activity)
        .onAppear { minutes = goal.todaysTarget }
    }

    @ViewBuilder private var adviceView: some View {
        switch advice {
        case .keepGoing:
            Label("On track. Stick to the target, even on good days. It goes up next week.", systemImage: "checkmark.circle")
                .foregroundStyle(.green)
        case .holdSteady:
            Label("You went well over the target this week. Try to stick to it, even on good days, to avoid boom and bust.", systemImage: "equal.circle")
                .foregroundStyle(.orange)
        case .dropBack(let to):
            Label("You had a flare. Drop back to about \(to) minutes for a few days, then build up again.", systemImage: "arrow.down.circle")
                .foregroundStyle(.orange)
        }
    }
}

// MARK: - Values

struct ValuesView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \ValueGoal.createdAt, order: .reverse) private var goals: [ValueGoal]
    @State private var areaID = ValuesGuide.areas[0].id
    @State private var value = ""
    @State private var step = ""

    private var area: ValueArea { ValuesGuide.area(areaID) ?? ValuesGuide.areas[0] }

    var body: some View {
        Form {
            Section { Text(ValuesGuide.intro).font(.subheadline) }
            Section {
                Picker("Area of life", selection: $areaID) {
                    ForEach(ValuesGuide.areas) { Text($0.title).tag($0.id) }
                }
                TextField("What matters to me", text: $value, axis: .vertical)
                TextField("One small step this week", text: $step, axis: .vertical)
                Button("Add") {
                    context.insert(ValueGoal(areaID: areaID, value: value, step: step))
                    try? context.save()
                    value = ""
                    step = ""
                }
                .disabled(step.trimmingCharacters(in: .whitespaces).isEmpty)
            } header: {
                Text("New step")
            } footer: {
                Text(area.prompt)
            }
            if !goals.isEmpty {
                Section("My steps") {
                    ForEach(goals) { goal in
                        Button {
                            goal.completedAt = goal.completedAt == nil ? Date() : nil
                            try? context.save()
                        } label: {
                            HStack(alignment: .top) {
                                Image(systemName: goal.completedAt == nil ? "circle" : "checkmark.circle.fill")
                                    .foregroundStyle(goal.completedAt == nil ? Color.secondary : Color.green)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(goal.step).foregroundStyle(.primary)
                                    let title = ValuesGuide.area(goal.areaID)?.title ?? ""
                                    Text(goal.value.isEmpty ? title : "\(title): \(goal.value)")
                                        .font(.caption).foregroundStyle(.secondary)
                                }
                            }
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets { context.delete(goals[index]) }
                        try? context.save()
                    }
                }
            }
        }
        .navigationTitle("Values and goals")
    }
}
