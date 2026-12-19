import SwiftUI
import SwiftData

struct OnboardingView: View {
    var existingProfile: ProviderProfile?
    @Environment(\.modelContext) private var context

    @State private var step = 0
    @State private var fullName = ""
    @State private var degree = "MD"
    @State private var specialty = ""
    @State private var npi = ""
    @State private var starters: Set<CredentialKind> = Set(CredentialKind.starterKinds)
    @State private var addMATE = true

    var body: some View {
        NavigationStack {
            Group {
                switch step {
                case 0: welcome
                case 1: profileForm
                default: startersForm
                }
            }
            .animation(.default, value: step)
        }
    }

    private var welcome: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Image(systemName: "checkmark.seal")
                    .font(.system(size: 64))
                    .foregroundStyle(.tint)
                    .padding(.top, 40)
                Text(AppText.appName).font(.largeTitle.bold())
                Text("Your CME, licenses and credentialing documents in one place, with countdowns to every renewal and a one-tap packet for any hospital or surgery center.")
                    .font(.title3)
                VStack(alignment: .leading, spacing: 12) {
                    feature("calendar.badge.clock", "Countdowns to state license, DEA, board and privilege renewals")
                    feature("graduationcap", "Log CME by scanning the certificate; track credits against each requirement")
                    feature("lock.doc", "A vault for license, DEA, malpractice, CV and immunization records")
                    feature("square.and.arrow.up.on.square", "Export a single PDF packet, ready to send")
                }
                Text(AppText.privacy).font(.footnote).foregroundStyle(.secondary)
                Text(AppText.disclaimer).font(.footnote).foregroundStyle(.secondary)
                Button { step = 1 } label: {
                    Text("Get started").frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
            }
            .padding(24)
        }
    }

    private func feature(_ icon: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: icon).foregroundStyle(.tint).frame(width: 28)
            Text(text)
        }
    }

    private var profileForm: some View {
        Form {
            Section {
                TextField("Full name", text: $fullName).textContentType(.name)
                Picker("Degree", selection: $degree) {
                    ForEach(["MD", "DO", "MBBS", "DPM", "DDS", "DMD", "PA-C", "NP", "CRNA", "Other"], id: \.self) { Text($0) }
                }
                TextField("Specialty", text: $specialty)
                TextField("NPI (optional)", text: $npi).keyboardType(.numberPad)
            } footer: {
                Text("This appears on the cover sheet of every packet. You can change it later in Settings.")
            }
        }
        .navigationTitle("About you")
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Next") { step = 2 }
                    .disabled(fullName.trimmingCharacters(in: .whitespaces).isEmpty)
            }
            ToolbarItem(placement: .cancellationAction) { Button("Back") { step = 0 } }
        }
    }

    private var startersForm: some View {
        Form {
            Section {
                ForEach(CredentialKind.starterKinds) { kind in
                    Toggle(isOn: Binding(get: { starters.contains(kind) },
                                         set: { if $0 { starters.insert(kind) } else { starters.remove(kind) } })) {
                        Label(kind.title, systemImage: kind.systemImage)
                    }
                }
            } header: {
                Text("What do you want to track?")
            } footer: {
                Text("We'll add an empty card for each so you can fill in numbers, dates and photos. Add more any time.")
            }
            Section {
                Toggle("DEA 8-hour training requirement", isOn: $addMATE)
            } footer: {
                Text("Tracks the one-time 8 hours of substance use disorder training DEA registrants attest to at registration or renewal.")
            }
        }
        .navigationTitle("Your essentials")
        .toolbar {
            ToolbarItem(placement: .confirmationAction) { Button("Done") { finish() } }
            ToolbarItem(placement: .cancellationAction) { Button("Back") { step = 1 } }
        }
    }

    private func finish() {
        let profile = existingProfile ?? ProviderProfile()
        if existingProfile == nil { context.insert(profile) }
        profile.fullName = fullName.trimmingCharacters(in: .whitespaces)
        profile.degree = degree == "Other" ? "" : degree
        profile.specialty = specialty
        profile.npi = npi

        for kind in CredentialKind.starterKinds where starters.contains(kind) {
            context.insert(Credential(kind: kind))
        }
        if !npi.trimmingCharacters(in: .whitespaces).isEmpty {
            let card = Credential(kind: .npi)
            card.number = npi
            context.insert(card)
        }
        if addMATE {
            let requirement = CMERequirement(template: .deaMATE)
            requirement.notes = RequirementTemplate.deaMATE.guidance
            context.insert(requirement)
        }
        profile.isOnboarded = true
        try? context.save()
        if !LaunchMode.isUITest { Task { _ = await RenewalReminders.requestPermission() } }
    }
}
