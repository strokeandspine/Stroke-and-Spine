import SwiftUI

/// A simple guided session: a running clock, a set counter and a rest countdown between sets.
struct ExerciseTimerView: View {
    let exercise: BoneExercise

    @Environment(\.dismiss) private var dismiss
    @State private var accumulated: TimeInterval = 0
    @State private var startedAt: Date?
    @State private var setsDone = 0
    @State private var restSeconds = 60
    @State private var restEndsAt: Date?
    @State private var logging = false

    private var isRunning: Bool { startedAt != nil }

    private func elapsed(at now: Date) -> TimeInterval {
        accumulated + (startedAt.map { now.timeIntervalSince($0) } ?? 0)
    }

    private func clock(_ seconds: TimeInterval) -> String {
        let s = max(0, Int(seconds.rounded(.down)))
        return String(format: "%d:%02d", s / 60, s % 60)
    }

    var body: some View {
        NavigationStack {
            TimelineView(.periodic(from: .now, by: 0.5)) { context in
                let now = context.date
                VStack(spacing: 24) {
                    Text(exercise.dose).font(.headline).multilineTextAlignment(.center).foregroundStyle(.secondary)

                    Text(clock(elapsed(at: now)))
                        .font(.system(size: 72, weight: .semibold, design: .rounded))
                        .monospacedDigit()
                        .accessibilityLabel("Time \(clock(elapsed(at: now)))")

                    if let restEndsAt, restEndsAt > now {
                        VStack(spacing: 4) {
                            Text("Rest").font(.headline)
                            Text(clock(restEndsAt.timeIntervalSince(now) + 1))
                                .font(.system(size: 44, weight: .medium, design: .rounded)).monospacedDigit()
                                .foregroundStyle(.tint)
                            Button("Skip rest") { self.restEndsAt = nil }.font(.callout)
                        }
                    } else if restEndsAt != nil {
                        Label("Rest over — start your next set", systemImage: "bell.fill").font(.headline).foregroundStyle(.green)
                    }

                    Text("Sets done: \(setsDone)").font(.title3.bold())

                    HStack(spacing: 16) {
                        Button {
                            if let startedAt { accumulated += now.timeIntervalSince(startedAt); self.startedAt = nil }
                            else { startedAt = now }
                        } label: {
                            Label(isRunning ? "Pause" : (accumulated == 0 ? "Start" : "Resume"),
                                  systemImage: isRunning ? "pause.fill" : "play.fill")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)

                        Button {
                            setsDone += 1
                            restEndsAt = now.addingTimeInterval(TimeInterval(restSeconds))
                            if startedAt == nil { startedAt = now }
                        } label: {
                            Label("Set done", systemImage: "checkmark").frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                    }
                    .controlSize(.large)

                    Stepper("Rest between sets: \(restSeconds) s", value: $restSeconds, in: 15...180, step: 15)

                    Spacer()

                    Button {
                        if let startedAt { accumulated += now.timeIntervalSince(startedAt); self.startedAt = nil }
                        logging = true
                    } label: {
                        Text("Finish and log").frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .disabled(accumulated == 0 && startedAt == nil)
                }
                .padding()
            }
            .navigationTitle(exercise.name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Close") { dismiss() } }
            }
            .onAppear { UIApplication.shared.isIdleTimerDisabled = true }
            .onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
            .sheet(isPresented: $logging, onDismiss: { dismiss() }) {
                LogExerciseView(preset: exercise, presetMinutes: max(1, Int((accumulated / 60).rounded(.up))))
            }
        }
    }
}
