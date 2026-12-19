import SwiftUI
import SwiftData

/// Home: what needs attention, countdowns to every renewal, and CME progress.
struct DashboardView: View {
    @Bindable var profile: ProviderProfile
    @Binding var tab: AppTab

    @Query private var credentials: [Credential]
    @Query(sort: \CMERequirement.createdAt) private var requirements: [CMERequirement]
    @Query(sort: \CMEActivity.completedOn, order: .reverse) private var activities: [CMEActivity]

    @State private var showAddCME = false
    @State private var showAddCredential = false

    private var tracked: [Credential] {
        credentials.filter { $0.kind.expires }
            .sorted { a, b in
                switch (a.expiresOn, b.expiresOn) {
                case let (x?, y?): return x < y
                case (nil, _?): return false
                case (_?, nil): return true
                case (nil, nil): return a.title < b.title
                }
            }
    }

    private var expiredCount: Int { tracked.filter { $0.urgency == .expired }.count }
    private var dueSoonCount: Int { tracked.filter { $0.urgency == .critical || $0.urgency == .soon }.count }
    private var missingCount: Int { tracked.filter { $0.urgency == .missingDate }.count }

    private var creditsThisYear: Double {
        let year = Calendar.current.component(.year, from: Date())
        return activities.filter { Calendar.current.component(.year, from: $0.completedOn) == year }
            .reduce(0) { $0 + $1.credits }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    HStack(spacing: 12) {
                        SummaryTile(value: "\(expiredCount)", label: "Expired", color: expiredCount > 0 ? .red : .secondary)
                        SummaryTile(value: "\(dueSoonCount)", label: "Due soon", color: dueSoonCount > 0 ? .orange : .secondary)
                        SummaryTile(value: creditsThisYear.creditText, label: "CME this year", color: .accentColor)
                    }
                    .listRowInsets(EdgeInsets())
                    .listRowBackground(Color.clear)
                }

                Section {
                    if tracked.isEmpty {
                        Button("Add your first license or registration") { showAddCredential = true }
                    }
                    ForEach(tracked) { credential in
                        NavigationLink(value: credential) { CredentialRow(credential: credential) }
                    }
                } header: {
                    Text("Renewals")
                } footer: {
                    if missingCount > 0 {
                        Text("\(missingCount) item\(missingCount == 1 ? " needs" : "s need") an expiration date before reminders can start.")
                    }
                }

                Section {
                    if requirements.isEmpty {
                        Button("Set up a CME requirement") { tab = .cme }
                    }
                    ForEach(requirements) { requirement in
                        NavigationLink(value: requirement) {
                            RequirementProgressRow(requirement: requirement, activities: activities)
                        }
                    }
                } header: {
                    Text("CME requirements")
                }

                Section {
                    Button { showAddCME = true } label: { Label("Log CME", systemImage: "plus.circle") }
                    Button { showAddCredential = true } label: { Label("Add to vault", systemImage: "lock.doc") }
                    Button { tab = .packet } label: { Label("Export a credentialing packet", systemImage: "square.and.arrow.up") }
                }
            }
            .navigationTitle(greeting)
            .navigationDestination(for: Credential.self) { CredentialDetailView(credential: $0) }
            .navigationDestination(for: CMERequirement.self) { RequirementDetailView(requirement: $0) }
            .sheet(isPresented: $showAddCME) { CMEEditView(activity: nil) }
            .sheet(isPresented: $showAddCredential) { AddCredentialFlow() }
        }
    }

    private var greeting: String {
        let last = profile.fullName.split(separator: " ").last.map(String.init) ?? ""
        if ["MD", "DO", "MBBS"].contains(profile.degree), !last.isEmpty { return "Dr. \(last)" }
        return "Renewals"
    }
}

struct SummaryTile: View {
    var value: String
    var label: String
    var color: Color

    var body: some View {
        VStack(spacing: 4) {
            Text(value).font(.title.bold()).foregroundStyle(color)
            Text(label).font(.caption).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 14)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
    }
}

struct RequirementProgressRow: View {
    var requirement: CMERequirement
    var activities: [CMEActivity]

    var body: some View {
        let progress = requirement.progress(activities)
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(requirement.name.isEmpty ? "CME requirement" : requirement.name).font(.body.weight(.medium))
                Spacer()
                Text("\(progress.earned.creditText) / \(progress.required.creditText)")
                    .font(.subheadline.monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            CreditProgressBar(progress: progress)
            Text(detail(progress)).font(.caption).foregroundStyle(progress.status == .overdue || progress.status == .atRisk ? .orange : .secondary)
        }
        .padding(.vertical, 2)
    }

    private func detail(_ progress: CMEProgress) -> String {
        if progress.isMet { return "Complete" }
        var parts = ["\(progress.remaining.creditText) to go"]
        if let days = progress.daysLeft {
            parts.append(days < 0 ? "deadline passed" : "\(days) days left")
        } else {
            parts.append("one-time")
        }
        if let perMonth = progress.creditsPerMonthNeeded {
            parts.append("about \(perMonth.creditText)/month")
        }
        return parts.joined(separator: " · ")
    }
}
