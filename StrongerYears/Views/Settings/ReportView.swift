import SwiftUI
import SwiftData

/// A one-page summary to show a doctor or physical therapist, viewable here and shareable as a PDF.
struct ReportView: View {
    let profile: TrainerProfile
    @Query(sort: \WorkoutLog.date) private var workouts: [WorkoutLog]
    @Query(sort: \RecoveryLog.date) private var recovery: [RecoveryLog]
    @State private var days = 30
    @State private var pdfURL: URL?

    private var report: TrainingReport {
        TrainingReport.make(days: days, workouts: workouts.map(\.reportWorkout), recovery: recovery.map(\.reportRecovery), unit: .current)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Picker("Period", selection: $days) {
                    Text("Last 30 days").tag(30)
                    Text("Last 90 days").tag(90)
                }
                .pickerStyle(.segmented)
                .controlSize(.large)

                ReportContent(profile: profile, report: report)
                    .padding()
                    .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18))

                if let pdfURL {
                    ShareLink(item: pdfURL) {
                        Label("Share or print the report", systemImage: "square.and.arrow.up")
                    }
                    .buttonStyle(BigButtonStyle())
                }
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
        .navigationTitle("Report for my doctor")
        .task(id: "\(days)-\(workouts.count)-\(recovery.count)") { pdfURL = makePDF() }
    }

    @MainActor private func makePDF() -> URL? {
        let width: CGFloat = 612 // US Letter, points
        let content = ReportContent(profile: profile, report: report)
            .padding(36)
            .frame(width: width)
            .background(Color.white)
            .environment(\.colorScheme, .light)
            .dynamicTypeSize(.large)
        let renderer = ImageRenderer(content: content)
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("Stronger Years training report.pdf")
        var rendered = false
        renderer.render { size, draw in
            var box = CGRect(x: 0, y: 0, width: width, height: max(size.height, 792))
            guard let context = CGContext(url as CFURL, mediaBox: &box, nil) else { return }
            context.beginPDFPage(nil)
            draw(context)
            context.endPDFPage()
            context.closePDF()
            rendered = true
        }
        return rendered ? url : nil
    }
}

struct ReportContent: View {
    let profile: TrainerProfile
    let report: TrainingReport

    private var period: String {
        "\(report.start.formatted(date: .abbreviated, time: .omitted)) – \(report.end.formatted(date: .abbreviated, time: .omitted))"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Strength training report").font(.title2.bold())
                if !profile.name.isEmpty { Text(profile.name).font(.headline) }
                Text(period).foregroundStyle(.secondary)
                Text("Experience: \(profile.experience.rawValue). Settings: \(profile.settings.duration.title.lowercased()) sessions, \(profile.settings.intensity.title.lowercased()) intensity, \(profile.settings.volume.title.lowercased()) volume.")
                    .font(.subheadline)
            }

            section("Summary") {
                row("Workouts", "\(report.workoutCount) (\(String(format: "%.1f", report.perWeek)) a week)")
                row("Total time", plural(report.totalMinutes, "minute"))
                if let effort = report.averageEffort {
                    row("Average effort", "\(String(format: "%.1f", effort)) out of 10")
                }
                row("Workouts with pain noted", "\(report.painSessions)")
            }

            if !report.bodyPartSessions.isEmpty {
                section("Body parts trained (sessions)") {
                    Text(report.bodyPartSessions.map { "\($0.part.rawValue) \($0.count)" }.joined(separator: " · "))
                }
            }

            if !report.exercises.isEmpty {
                section("Progress by exercise (first → latest)") {
                    ForEach(report.exercises) { e in
                        row("\(e.name) (\(e.sessions)×)", e.change + (e.improved ? "  ↑" : ""))
                    }
                }
            }

            if !report.recoveryCounts.isEmpty {
                section("Recovery") {
                    ForEach(report.recoveryCounts) { r in
                        row(r.kind.rawValue, "\(plural(r.count, "time")), \(plural(r.minutes, "minute")) in all")
                    }
                    if report.unwellRecoverySessions > 0 {
                        Text("Felt unwell during \(report.unwellRecoverySessions) recovery session(s).").foregroundStyle(.red)
                    }
                }
            }

            if !profile.healthFlags.isEmpty {
                section("Health check answers") {
                    ForEach(profile.healthFlags, id: \.self) { id in
                        if let q = HealthCheck.question(id) { Text("• \(q.text)").font(.subheadline) }
                    }
                    Text(profile.doctorCleared ? "Marked as cleared by their doctor." : "Not yet marked as cleared by their doctor.")
                        .font(.subheadline.bold())
                }
            }

            Text("Made with Stronger Years. Self-reported data; effort uses a 0–10 scale.")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func section<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).font(.headline)
            content()
        }
    }

    private func row(_ label: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(label)
            Spacer(minLength: 12)
            Text(value).bold().multilineTextAlignment(.trailing)
        }
    }
}
