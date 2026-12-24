import SwiftUI

/// What you've had from smoothies today against your targets, plus the last 7 days.
struct TodayView: View {
    @Environment(DailyLog.self) private var log
    @State private var showTargets = false

    var body: some View {
        let now = Date.now
        let today: [LogEntry] = Array(log.entries(on: now).reversed())
        let totals = log.totals(on: now)
        let targets = log.targets
        let week = log.dailyTotals(days: 7, endingOn: now)
        let streak = log.streak(asOf: now)

        NavigationStack {
            List {
                Section {
                    TargetRow(label: "Calories", value: totals.kcal, target: targets.kcal, unit: "kcal", color: .accentColor)
                    TargetRow(label: "Protein", value: totals.protein, target: targets.protein, unit: "g", color: .protein)
                    TargetRow(label: "Carbs", value: totals.carbs, target: targets.carbs, unit: "g", color: .carbs)
                    TargetRow(label: "Fat", value: totals.fat, target: targets.fat, unit: "g", color: .fat)
                } header: {
                    Text("Today from smoothies")
                } footer: {
                    if streak > 1 {
                        Label("\(streak)-day streak", systemImage: "flame.fill")
                    }
                }

                Section("Logged today") {
                    if today.isEmpty {
                        Text("Nothing yet. Open any recipe and tap Log a glass.")
                            .foregroundStyle(.secondary)
                    }
                    ForEach(today) { entry in
                        LogEntryRow(entry: entry)
                    }
                    .onDelete { offsets in
                        offsets.map { today[$0] }.forEach(log.remove)
                    }
                }

                Section("Last 7 days") {
                    WeekChart(days: week, target: targets.kcal)
                        .padding(.vertical, 6)
                    ForEach(week.reversed()) { day in
                        HStack {
                            Text(day.day, format: .dateTime.weekday(.abbreviated).day().month(.abbreviated))
                            Spacer()
                            if day.count == 0 {
                                Text("—").foregroundStyle(.secondary)
                            } else {
                                Text("\(whole(day.values.kcal)) kcal · \(whole(day.values.protein)) g protein")
                                    .font(.subheadline).foregroundStyle(.secondary).monospacedDigit()
                            }
                        }
                    }
                }
            }
            .navigationTitle("Today")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showTargets = true
                    } label: {
                        Label("Targets", systemImage: "slider.horizontal.3")
                    }
                }
            }
            .sheet(isPresented: $showTargets) {
                TargetsView()
            }
        }
    }
}

private struct TargetRow: View {
    let label: String
    let value: Double
    let target: Double
    let unit: String
    let color: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(label).font(.subheadline.weight(.semibold))
                Spacer()
                Text("\(whole(value)) / \(whole(target)) \(unit)")
                    .font(.subheadline).foregroundStyle(.secondary).monospacedDigit()
            }
            ProgressView(value: target > 0 ? min(value / target, 1) : 0)
                .tint(color)
        }
        .padding(.vertical, 2)
        .accessibilityElement(children: .combine)
    }
}

private struct LogEntryRow: View {
    let entry: LogEntry

    var body: some View {
        let v = entry.values
        VStack(alignment: .leading, spacing: 2) {
            HStack {
                Text(entry.recipeName).font(.headline)
                Spacer()
                Text(entry.date, format: .dateTime.hour().minute())
                    .font(.caption).foregroundStyle(.secondary)
            }
            Text("\(whole(v.kcal)) kcal · P \(whole(v.protein)) g · C \(whole(v.carbs)) g · F \(whole(v.fat)) g")
                .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
        }
        .padding(.vertical, 2)
    }
}

/// Simple bar per day for calories, with the target as a dashed line.
private struct WeekChart: View {
    let days: [DayTotal]
    let target: Double

    var body: some View {
        let top = max(days.map(\.values.kcal).max() ?? 0, target, 1)
        HStack(alignment: .bottom, spacing: 8) {
            ForEach(days) { day in
                VStack(spacing: 4) {
                    GeometryReader { geo in
                        VStack {
                            Spacer(minLength: 0)
                            RoundedRectangle(cornerRadius: 4)
                                .fill(day.values.kcal >= target ? Color.accentColor : Color.accentColor.opacity(0.45))
                                .frame(height: max(2, geo.size.height * day.values.kcal / top))
                        }
                    }
                    Text(day.day, format: .dateTime.weekday(.narrow))
                        .font(.caption2).foregroundStyle(.secondary)
                }
            }
        }
        .frame(height: 110)
        .overlay(alignment: .top) {
            GeometryReader { geo in
                Path { path in
                    // Bars end 18 points above the bottom, where the weekday labels start.
                    let barHeight = geo.size.height - 18
                    let y = barHeight - barHeight * target / top
                    path.move(to: CGPoint(x: 0, y: y))
                    path.addLine(to: CGPoint(x: geo.size.width, y: y))
                }
                .stroke(Color.secondary, style: StrokeStyle(lineWidth: 1, dash: [4, 3]))
            }
        }
        .accessibilityElement()
        .accessibilityLabel("Calories from smoothies over the last 7 days")
        .accessibilityValue(days.map { "\(whole($0.values.kcal))" }.joined(separator: ", "))
    }
}

struct TargetsView: View {
    @Environment(DailyLog.self) private var log
    @Environment(\.dismiss) private var dismiss
    @State private var draft = DailyTargets()

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Stepper("Calories: \(whole(draft.kcal)) kcal", value: $draft.kcal, in: 100...5000, step: 50)
                    Stepper("Protein: \(whole(draft.protein)) g", value: $draft.protein, in: 0...400, step: 5)
                    Stepper("Carbs: \(whole(draft.carbs)) g", value: $draft.carbs, in: 0...800, step: 5)
                    Stepper("Fat: \(whole(draft.fat)) g", value: $draft.fat, in: 0...300, step: 5)
                } footer: {
                    Text("These are targets for what you get from smoothies, not your whole day. A dietitian can help you set daily totals that suit you.")
                }
                Section {
                    Button("Reset to defaults") { draft = DailyTargets() }
                }
            }
            .navigationTitle("Smoothie targets")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        log.setTargets(draft)
                        dismiss()
                    }
                }
            }
            .onAppear { draft = log.targets }
        }
    }
}
