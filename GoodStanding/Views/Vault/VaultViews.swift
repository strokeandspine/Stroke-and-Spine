import SwiftUI
import SwiftData

struct VaultView: View {
    @Query(sort: \Credential.createdAt) private var credentials: [Credential]
    @Environment(\.modelContext) private var context
    @State private var showAdd = false
    @State private var search = ""

    private var filtered: [Credential] {
        let term = search.trimmingCharacters(in: .whitespaces)
        guard !term.isEmpty else { return credentials }
        return credentials.filter {
            $0.displayTitle.localizedCaseInsensitiveContains(term) || $0.issuer.localizedCaseInsensitiveContains(term)
                || $0.number.localizedCaseInsensitiveContains(term)
        }
    }

    var body: some View {
        NavigationStack {
            List {
                if credentials.isEmpty {
                    EmptyStateView(systemImage: "lock.doc", title: "Your vault is empty",
                                   message: "Add your license, DEA, malpractice certificate, CV and immunization records.")
                }
                ForEach(VaultSection.allCases) { section in
                    let items = filtered.filter { $0.kind.section == section }
                        .sorted { $0.displayTitle.localizedCaseInsensitiveCompare($1.displayTitle) == .orderedAscending }
                    if !items.isEmpty {
                        Section(section.rawValue) {
                            ForEach(items) { credential in
                                NavigationLink(value: credential) { CredentialRow(credential: credential) }
                            }
                            .onDelete { offsets in
                                for index in offsets { context.delete(items[index]) }
                            }
                        }
                    }
                }
            }
            .navigationTitle("Vault")
            .searchable(text: $search, prompt: "Search vault")
            .navigationDestination(for: Credential.self) { CredentialDetailView(credential: $0) }
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button { showAdd = true } label: { Image(systemName: "plus") }.accessibilityLabel("Add to vault")
                }
            }
            .sheet(isPresented: $showAdd) { AddCredentialFlow() }
        }
    }
}

/// Pick a kind, then fill in the details.
struct AddCredentialFlow: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                ForEach(VaultSection.allCases) { section in
                    Section(section.rawValue) {
                        ForEach(CredentialKind.allCases.filter { $0.section == section }) { kind in
                            NavigationLink {
                                CredentialEditView(credential: nil, kind: kind) { dismiss() }
                            } label: {
                                Label(kind.title, systemImage: kind.systemImage)
                            }
                        }
                    }
                }
            }
            .navigationTitle("Add to vault")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } } }
        }
    }
}

struct CredentialDetailView: View {
    @Bindable var credential: Credential
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var showEdit = false
    @State private var showRenew = false
    @State private var confirmDelete = false

    var body: some View {
        List {
            Section {
                HStack(spacing: 14) {
                    Image(systemName: credential.kind.systemImage)
                        .font(.largeTitle)
                        .foregroundStyle(.tint)
                    VStack(alignment: .leading, spacing: 4) {
                        Text(credential.displayTitle).font(.title3.bold())
                        if credential.title != credential.kind.title {
                            Text(credential.kind.title).font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                }
                if credential.kind.expires {
                    HStack {
                        Text(credential.urgency.title)
                        Spacer()
                        CountdownBadge(expiresOn: credential.expiresOn, urgency: credential.urgency)
                    }
                }
            }

            Section("Details") {
                if !credential.number.isEmpty {
                    LabeledContent(credential.kind.numberLabel) {
                        Text(credential.number).textSelection(.enabled)
                    }
                    .contextMenu {
                        Button { UIPasteboard.general.string = credential.number } label: { Label("Copy", systemImage: "doc.on.doc") }
                    }
                }
                if !credential.issuer.isEmpty { LabeledContent(credential.kind.issuerLabel, value: credential.issuer) }
                if !credential.jurisdiction.isEmpty { LabeledContent("State", value: credential.jurisdiction) }
                if let issued = credential.issuedOn {
                    LabeledContent("Issued", value: issued.formatted(date: .abbreviated, time: .omitted))
                }
                if credential.kind.expires {
                    LabeledContent("Expires", value: credential.expiresOn?.formatted(date: .abbreviated, time: .omitted) ?? "Not entered")
                    LabeledContent("Reminders start", value: "\(credential.reminderLeadDays) days before")
                }
                if !credential.notes.isEmpty { Text(credential.notes).font(.callout) }
            }

            Section {
                if !credential.currentDocuments.isEmpty {
                    DocumentStrip(documents: credential.currentDocuments, allowArchive: true)
                }
                AddDocumentMenu(defaultName: credential.kind.title) { document, _ in
                    context.insert(document)
                    document.credential = credential
                } label: {
                    Label("Add photo, scan or PDF", systemImage: "plus.viewfinder")
                }
            } header: {
                Text("Documents")
            } footer: {
                Text("Current documents go into packets. Long-press a document to rename it or move it to previous versions.")
            }

            if !credential.archivedDocuments.isEmpty {
                Section("Previous versions") {
                    DocumentStrip(documents: credential.archivedDocuments, allowArchive: true)
                }
            }

            if credential.kind.expires {
                Section {
                    Button { showRenew = true } label: { Label("Mark as renewed", systemImage: "arrow.clockwise.circle") }
                }
            }

            Section {
                Button("Delete", role: .destructive) { confirmDelete = true }
            }
        }
        .navigationTitle(credential.kind.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { Button("Edit") { showEdit = true } }
        .sheet(isPresented: $showEdit) {
            NavigationStack { CredentialEditView(credential: credential, kind: credential.kind) { showEdit = false } }
        }
        .sheet(isPresented: $showRenew) { RenewSheet(credential: credential) }
        .confirmationDialog("Delete \(credential.displayTitle) and its documents?", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                context.delete(credential)
                dismiss()
            }
        }
    }
}

/// Enter the new expiration date, move old documents to previous versions, and add the new certificate.
struct RenewSheet: View {
    @Bindable var credential: Credential
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var newExpiry = Date()
    @State private var archiveOld = true
    @State private var newDocuments: [StoredDocument] = []

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    DatePicker("New expiration", selection: $newExpiry, in: Date()..., displayedComponents: .date)
                }
                Section {
                    AddDocumentMenu(defaultName: credential.kind.title) { document, _ in
                        newDocuments.append(document)
                    } label: {
                        Label("Add the new certificate", systemImage: "doc.viewfinder")
                    }
                    if !newDocuments.isEmpty { PendingDocumentsStrip(documents: $newDocuments) }
                    if !credential.currentDocuments.isEmpty {
                        Toggle("Move current documents to previous versions", isOn: $archiveOld)
                    }
                } footer: {
                    Text("Previous versions stay in the vault but are left out of packets.")
                }
            }
            .navigationTitle("Renewed")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Save") { save() } }
            }
            .onAppear {
                let base = max(credential.expiresOn ?? Date(), Date())
                newExpiry = Calendar.current.date(byAdding: .year, value: defaultYears, to: base) ?? base
            }
        }
    }

    private var defaultYears: Int {
        switch credential.kind {
        case .stateLicense, .dea, .hospitalPrivileges, .surgeryCenterPrivileges, .lifeSupport: 2
        case .boardCertification: 10
        default: 1
        }
    }

    private func save() {
        if archiveOld { credential.currentDocuments.forEach { $0.isArchived = true } }
        credential.issuedOn = Calendar.current.startOfDay(for: Date())
        credential.expiresOn = newExpiry
        for document in newDocuments {
            context.insert(document)
            document.credential = credential
        }
        try? context.save()
        dismiss()
    }
}

struct CredentialEditView: View {
    var credential: Credential?
    var kind: CredentialKind
    var onDone: () -> Void

    @Environment(\.modelContext) private var context
    @State private var title = ""
    @State private var issuer = ""
    @State private var number = ""
    @State private var jurisdiction = ""
    @State private var issuedOn: Date?
    @State private var expiresOn: Date?
    @State private var leadDays = 60
    @State private var notes = ""
    @State private var newDocuments: [StoredDocument] = []
    @State private var loaded = false

    static let states = ["AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS",
                         "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC",
                         "ND", "OH", "OK", "OR", "PA", "PR", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"]

    var body: some View {
        Form {
            Section {
                TextField("Name", text: $title)
                if kind.showsJurisdiction {
                    Picker("State", selection: $jurisdiction) {
                        Text("None").tag("")
                        ForEach(Self.states, id: \.self) { Text($0).tag($0) }
                    }
                }
                TextField(kind.issuerLabel, text: $issuer)
                TextField(kind.numberLabel, text: $number)
                    .textInputAutocapitalization(.characters)
                    .autocorrectionDisabled()
            }

            Section {
                OptionalDatePicker(title: "Issued", date: $issuedOn)
                if kind.expires {
                    OptionalDatePicker(title: "Expires", date: $expiresOn,
                                       defaultDate: Calendar.current.date(byAdding: .year, value: 1, to: Date()) ?? Date())
                    Picker("Start reminders", selection: $leadDays) {
                        ForEach(Array(Set([7, 14, 30, 60, 90, 120, 180, 270, 365, leadDays])).sorted(), id: \.self) { days in
                            Text("\(days) days before").tag(days)
                        }
                    }
                }
            } footer: {
                if kind == .hospitalPrivileges || kind == .surgeryCenterPrivileges {
                    Text("Use the reappointment date. Medical staff offices often need the application 2–4 months before it.")
                } else if kind == .malpractice {
                    Text("Use the policy period end date. Note coverage limits (e.g. $1M/$3M) and tail coverage below.")
                }
            }

            if credential == nil {
                Section("Documents") {
                    AddDocumentMenu(defaultName: kind.title) { document, _ in newDocuments.append(document) } label: {
                        Label("Add photo, scan or PDF", systemImage: "plus.viewfinder")
                    }
                    if !newDocuments.isEmpty { PendingDocumentsStrip(documents: $newDocuments) }
                }
            }

            Section("Notes") {
                TextField(kind == .malpractice ? "Limits, tail coverage, agent contact" : "Notes", text: $notes, axis: .vertical)
                    .lineLimit(2...6)
            }
        }
        .navigationTitle(credential == nil ? kind.title : "Edit")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if credential != nil {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { onDone() } }
            }
            ToolbarItem(placement: .confirmationAction) {
                Button("Save") { save() }.disabled(title.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
        .onAppear(perform: load)
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        if let credential {
            title = credential.title
            issuer = credential.issuer
            number = credential.number
            jurisdiction = credential.jurisdiction
            issuedOn = credential.issuedOn
            expiresOn = credential.expiresOn
            leadDays = credential.reminderLeadDays
            notes = credential.notes
        } else {
            title = kind.title
            leadDays = kind.defaultReminderLeadDays
        }
    }

    private func save() {
        let target = credential ?? Credential(kind: kind)
        if credential == nil { context.insert(target) }
        target.title = title.trimmingCharacters(in: .whitespaces)
        target.issuer = issuer.trimmingCharacters(in: .whitespaces)
        target.number = number.trimmingCharacters(in: .whitespaces)
        target.jurisdiction = jurisdiction
        target.issuedOn = issuedOn
        target.expiresOn = kind.expires ? expiresOn : nil
        target.reminderLeadDays = leadDays
        target.notes = notes
        for document in newDocuments {
            context.insert(document)
            document.credential = target
        }
        try? context.save()
        onDone()
    }
}
