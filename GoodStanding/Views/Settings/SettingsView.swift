import SwiftUI
import SwiftData

struct SettingsView: View {
    @Bindable var profile: ProviderProfile
    @Environment(\.modelContext) private var context
    @State private var confirmDelete = false
    @State private var notificationsDenied = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Full name", text: $profile.fullName).textContentType(.name)
                    TextField("Degree (MD, DO…)", text: $profile.degree)
                    TextField("Specialty", text: $profile.specialty)
                    TextField("NPI", text: $profile.npi).keyboardType(.numberPad)
                    TextField("Email", text: $profile.email).textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never)
                    TextField("Phone", text: $profile.phone).textContentType(.telephoneNumber).keyboardType(.phonePad)
                    TextField("Mailing address", text: $profile.address, axis: .vertical).textContentType(.fullStreetAddress)
                } header: {
                    Text("Packet cover sheet")
                } footer: {
                    Text("Shown at the top of every packet you export.")
                }

                Section {
                    Toggle("Renewal reminders", isOn: $profile.remindersEnabled)
                        .onChange(of: profile.remindersEnabled) { _, on in
                            guard on else { return }
                            Task { notificationsDenied = !(await RenewalReminders.requestPermission()) }
                        }
                    if profile.remindersEnabled {
                        Picker("Time of day", selection: $profile.reminderHour) {
                            ForEach(6..<22) { hour in
                                Text(Calendar.current.date(bySettingHour: hour, minute: 0, second: 0, of: Date())?
                                    .formatted(date: .omitted, time: .shortened) ?? "\(hour):00").tag(hour)
                            }
                        }
                    }
                    if notificationsDenied {
                        Text("Notifications are off for \(AppText.appName). Turn them on in the Settings app.")
                            .font(.footnote).foregroundStyle(.orange)
                    }
                } header: {
                    Text("Reminders")
                } footer: {
                    Text("Each item reminds you from its own lead time (for example 120 days for hospital reappointment), then at 90, 60, 30, 14, 7 and 1 days, and on the day.")
                }

                Section {
                    Toggle("Require Face ID", isOn: $profile.appLockEnabled)
                } header: {
                    Text("Privacy")
                } footer: {
                    Text(AppText.privacy)
                }

                Section("About") {
                    Text(AppText.disclaimer).font(.footnote).foregroundStyle(.secondary)
                }

                Section {
                    Button("Delete all data", role: .destructive) { confirmDelete = true }
                }
            }
            .navigationTitle("Settings")
            .confirmationDialog("Delete every credential, CME record and document from this iPhone? This can't be undone.",
                                isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("Delete everything", role: .destructive, action: deleteAll)
            }
        }
    }

    /// Deletes records one by one (so documents cascade) and resets the profile in place.
    /// The profile row is kept and sent back through setup, because this screen is still
    /// showing it while the delete runs.
    private func deleteAll() {
        for item in (try? context.fetch(FetchDescriptor<Credential>())) ?? [] { context.delete(item) }
        for item in (try? context.fetch(FetchDescriptor<CMEActivity>())) ?? [] { context.delete(item) }
        for item in (try? context.fetch(FetchDescriptor<CMERequirement>())) ?? [] { context.delete(item) }
        for item in (try? context.fetch(FetchDescriptor<StoredDocument>())) ?? [] { context.delete(item) }
        profile.fullName = ""
        profile.specialty = ""
        profile.npi = ""
        profile.email = ""
        profile.phone = ""
        profile.address = ""
        profile.appLockEnabled = false
        profile.isOnboarded = false
        try? context.save()
        for key in ["packet.selections", "packet.recipient", "packet.lastPreset"] {
            UserDefaults.standard.removeObject(forKey: key)
        }
        TempFiles.purge()
        Task { await RenewalReminders.cancelAll() }
    }
}
