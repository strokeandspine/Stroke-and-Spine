import SwiftUI
import SwiftData

/// Choose a recipe, adjust the items, export one PDF. Each recipe remembers its last selection,
/// so the next export is one tap.
struct PacketView: View {
    @Bindable var profile: ProviderProfile
    @Query(sort: \Credential.createdAt) private var credentials: [Credential]
    @Query(sort: \CMEActivity.completedOn, order: .reverse) private var activities: [CMEActivity]

    @AppStorage("packet.lastPreset") private var lastPresetRaw = PacketPreset.hospitalReappointment.rawValue
    @AppStorage("packet.selections") private var selectionsJSON = "{}"
    @AppStorage("packet.recipient") private var recipient = ""

    @State private var preset: PacketPreset = .hospitalReappointment
    @State private var selected: Set<UUID> = []
    @State private var includeCover = true
    @State private var includeTranscript = false
    @State private var includeCertificates = false
    @State private var cmeYears = 2
    @State private var exported: ExportedPacket?
    @State private var errorText: String?
    @State private var isBuilding = false
    @State private var didLoad = false

    struct ExportedPacket: Identifiable {
        var url: URL
        var id: URL { url }
    }

    private var candidates: [PacketCandidate] { credentials.map(\.packetCandidate) }

    private var selectedCredentials: [Credential] {
        let order = PacketPlanner.ordered(candidates.filter { selected.contains($0.id) }).map(\.id)
        let byID = Dictionary(uniqueKeysWithValues: credentials.map { ($0.id, $0) })
        return order.compactMap { byID[$0] }
    }

    private var warnings: [PacketWarning] {
        PacketPlanner.warnings(preset: preset, selected: selectedCredentials.map(\.packetCandidate))
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(PacketPreset.allCases) { item in
                                Button { choose(item) } label: {
                                    VStack(spacing: 6) {
                                        Image(systemName: item.systemImage).font(.title2)
                                        Text(item.title).font(.caption).multilineTextAlignment(.center)
                                    }
                                    .frame(width: 96, height: 76)
                                    .background(item == preset ? Color.accentColor.opacity(0.18) : Color(.tertiarySystemFill),
                                                in: RoundedRectangle(cornerRadius: 12))
                                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(item == preset ? Color.accentColor : .clear, lineWidth: 1.5))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                    .listRowInsets(EdgeInsets(top: 8, leading: 12, bottom: 8, trailing: 12))
                    TextField("Send to (e.g. Mercy Hospital Medical Staff Office)", text: $recipient)
                } header: {
                    Text("Packet for")
                }

                Section {
                    Button(action: export) {
                        HStack {
                            Spacer()
                            if isBuilding { ProgressView().tint(.white) } else { Image(systemName: "square.and.arrow.up") }
                            Text("Export packet (\(selected.count) item\(selected.count == 1 ? "" : "s"))").bold()
                            Spacer()
                        }
                        .padding(.vertical, 6)
                    }
                    .buttonStyle(.borderedProminent)
                    .listRowInsets(EdgeInsets())
                    .disabled(isBuilding || (selected.isEmpty && !includeTranscript && !includeCertificates))
                } footer: {
                    Text("Creates one PDF with a cover sheet listing every item, followed by copies of each document. Share it by email, AirDrop, Files or a credentialing portal.")
                }

                if !warnings.isEmpty {
                    Section("Check before sending") {
                        ForEach(warnings) { warning in
                            Label(warning.message, systemImage: warning.level == .problem ? "exclamationmark.octagon.fill" : "exclamationmark.triangle")
                                .foregroundStyle(warning.level == .problem ? .red : .orange)
                                .font(.callout)
                        }
                    }
                }

                ForEach(VaultSection.allCases) { section in
                    let items = credentials.filter { $0.kind.section == section }
                    if !items.isEmpty {
                        Section(section.rawValue) {
                            ForEach(items) { credential in
                                Toggle(isOn: binding(for: credential.id)) {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(credential.displayTitle)
                                        Text(subtitle(for: credential)).font(.caption).foregroundStyle(.secondary)
                                    }
                                }
                            }
                        }
                    }
                }

                Section {
                    Toggle("Cover sheet", isOn: $includeCover)
                    Toggle("CME transcript", isOn: $includeTranscript)
                    Toggle("CME certificates", isOn: $includeCertificates)
                    if includeTranscript || includeCertificates {
                        Stepper("CME from the last \(cmeYears) year\(cmeYears == 1 ? "" : "s")", value: $cmeYears, in: 1...10)
                    }
                } header: {
                    Text("Also include")
                }
            }
            .navigationTitle("Packet")
            .sheet(item: $exported) { packet in
                ShareSheet(items: [packet.url])
            }
            .alert("Couldn't create packet", isPresented: Binding(get: { errorText != nil }, set: { if !$0 { errorText = nil } })) {
                Button("OK", role: .cancel) {}
            } message: { Text(errorText ?? "") }
            .onAppear(perform: loadOnce)
            .onChange(of: selected) { _, _ in saveSelection() }
        }
    }

    private func subtitle(for credential: Credential) -> String {
        var parts: [String] = []
        let docs = credential.currentDocuments.count
        parts.append(docs == 0 ? "No document" : "\(docs) document\(docs == 1 ? "" : "s")")
        if credential.kind.expires, let expires = credential.expiresOn {
            parts.append(Countdown.label(expiresOn: expires))
        }
        return parts.joined(separator: " · ")
    }

    private func binding(for id: UUID) -> Binding<Bool> {
        Binding(get: { selected.contains(id) },
                set: { if $0 { selected.insert(id) } else { selected.remove(id) } })
    }

    // MARK: Remembered selections

    private var savedSelections: [String: [String]] {
        (try? JSONDecoder().decode([String: [String]].self, from: Data(selectionsJSON.utf8))) ?? [:]
    }

    private func loadOnce() {
        guard !didLoad else { return }
        didLoad = true
        choose(PacketPreset(rawValue: lastPresetRaw) ?? .hospitalReappointment)
    }

    private func choose(_ newPreset: PacketPreset) {
        preset = newPreset
        lastPresetRaw = newPreset.rawValue
        let existing = Set(credentials.map(\.id))
        if let saved = savedSelections[newPreset.rawValue] {
            selected = Set(saved.compactMap(UUID.init(uuidString:))).intersection(existing)
            // Items added to the vault since the last export join if the recipe would include them.
            let newer = credentials.filter { cred in !saved.contains(cred.id.uuidString) && newPreset.kinds.contains(cred.kind) }
            let known = Set(savedSelections["\(newPreset.rawValue).seen"] ?? [])
            selected.formUnion(newer.filter { !known.contains($0.id.uuidString) }.map(\.id))
        } else {
            selected = Set(PacketPlanner.defaultSelection(for: newPreset, from: candidates))
        }
        includeTranscript = newPreset.includesCMEByDefault
        includeCertificates = false
        saveSelection()
    }

    private func saveSelection() {
        var all = savedSelections
        all[preset.rawValue] = selected.map(\.uuidString).sorted()
        all["\(preset.rawValue).seen"] = credentials.map(\.id.uuidString).sorted()
        if let data = try? JSONEncoder().encode(all), let text = String(data: data, encoding: .utf8) {
            selectionsJSON = text
        }
    }

    // MARK: Export

    private func export() {
        isBuilding = true
        var options = PacketBuilder.Options()
        options.recipient = recipient
        options.includeCoverSheet = includeCover
        options.includeCMETranscript = includeTranscript
        options.includeCMECertificates = includeCertificates
        options.cmeSince = Calendar.current.date(byAdding: .year, value: -cmeYears, to: Date()) ?? Date()
        let builder = PacketBuilder(profile: profile, credentials: selectedCredentials, activities: activities,
                                    preset: preset, options: options)
        Task { @MainActor in
            defer { isBuilding = false }
            do {
                exported = ExportedPacket(url: try builder.build())
            } catch {
                errorText = error.localizedDescription
            }
        }
    }
}

/// UIActivityViewController so the PDF can go to Mail, AirDrop, Files or any portal app.
struct ShareSheet: UIViewControllerRepresentable {
    var items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}
