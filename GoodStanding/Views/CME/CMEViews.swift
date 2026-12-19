import SwiftUI
import SwiftData

struct CMEHomeView: View {
    enum Mode: String, CaseIterable { case activities = "Activities", requirements = "Requirements" }

    @Query(sort: \CMEActivity.completedOn, order: .reverse) private var activities: [CMEActivity]
    @Query(sort: \CMERequirement.createdAt) private var requirements: [CMERequirement]
    @Environment(\.modelContext) private var context

    @State private var mode: Mode = .activities
    @State private var showAdd = false
    @State private var editing: CMEActivity?
    @State private var showAddRequirement = false
    @State private var search = ""

    private var filtered: [CMEActivity] {
        let term = search.trimmingCharacters(in: .whitespaces)
        guard !term.isEmpty else { return activities }
        return activities.filter { $0.title.localizedCaseInsensitiveContains(term) || $0.provider.localizedCaseInsensitiveContains(term) }
    }

    private var byYear: [(year: Int, items: [CMEActivity])] {
        Dictionary(grouping: filtered) { Calendar.current.component(.year, from: $0.completedOn) }
            .map { ($0.key, $0.value) }
            .sorted { $0.year > $1.year }
    }

    var body: some View {
        NavigationStack {
            List {
                Picker("Show", selection: $mode) {
                    ForEach(Mode.allCases, id: \.self) { Text($0.rawValue) }
                }
                .pickerStyle(.segmented)
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                switch mode {
                case .activities: activityList
                case .requirements: requirementList
                }
            }
            .navigationTitle("CME")
            .searchable(text: $search, prompt: "Search activities")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        if mode == .activities { showAdd = true } else { showAddRequirement = true }
                    } label: { Image(systemName: "plus") }
                    .accessibilityLabel(mode == .activities ? "Log CME" : "Add requirement")
                }
            }
            .navigationDestination(for: CMERequirement.self) { RequirementDetailView(requirement: $0) }
            .sheet(isPresented: $showAdd) { CMEEditView(activity: nil) }
            .sheet(item: $editing) { CMEEditView(activity: $0) }
            .sheet(isPresented: $showAddRequirement) { RequirementEditView(requirement: nil) }
        }
    }

    @ViewBuilder private var activityList: some View {
        if activities.isEmpty {
            Section {
                EmptyStateView(systemImage: "graduationcap", title: "No CME yet",
                               message: "Tap + and scan a certificate. Credits, date and title are read from the photo for you to check.")
            }
        }
        ForEach(byYear, id: \.year) { group in
            Section {
                ForEach(group.items) { activity in
                    Button { editing = activity } label: { CMERow(activity: activity) }
                        .buttonStyle(.plain)
                }
                .onDelete { offsets in
                    for index in offsets { context.delete(group.items[index]) }
                }
            } header: {
                HStack {
                    Text(String(group.year))
                    Spacer()
                    Text("\(group.items.reduce(0) { $0 + $1.credits }.creditText) credits")
                }
            }
        }
    }

    @ViewBuilder private var requirementList: some View {
        if requirements.isEmpty {
            Section {
                EmptyStateView(systemImage: "checklist", title: "No requirements",
                               message: "Add your state license, board and DEA training requirements to see how many credits you still need.")
            }
        }
        Section {
            ForEach(requirements) { requirement in
                NavigationLink(value: requirement) {
                    RequirementProgressRow(requirement: requirement, activities: activities)
                }
            }
            .onDelete { offsets in
                for index in offsets { context.delete(requirements[index]) }
            }
        }
    }
}

struct CMERow: View {
    var activity: CMEActivity

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(activity.title.isEmpty ? "Untitled activity" : activity.title).font(.body.weight(.medium)).lineLimit(2)
                HStack(spacing: 6) {
                    Text(activity.completedOn, format: .dateTime.month(.abbreviated).day())
                    if !activity.provider.isEmpty { Text("· \(activity.provider)").lineLimit(1) }
                    if !activity.documents.isEmpty { Image(systemName: "paperclip") }
                }
                .font(.caption)
                .foregroundStyle(.secondary)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 2) {
                Text(activity.credits.creditText).font(.headline.monospacedDigit())
                Text(activity.creditType.shortTitle).font(.caption2).foregroundStyle(.secondary)
            }
        }
        .contentShape(Rectangle())
    }
}

// MARK: - Log / edit CME

struct CMEEditView: View {
    var activity: CMEActivity?
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss

    @State private var title = ""
    @State private var provider = ""
    @State private var completedOn = Date()
    @State private var creditsText = "1"
    @State private var creditType: CreditType = .amaPRA1
    @State private var topics: Set<CMETopic> = []
    @State private var notes = ""
    @State private var newDocuments: [StoredDocument] = []
    @State private var isReading = false
    @State private var readNote: String?
    @State private var loaded = false

    private var credits: Double? {
        Double(creditsText.replacingOccurrences(of: ",", with: "."))
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    AddDocumentMenu(defaultName: "CME certificate") { document, images in
                        newDocuments.append(document)
                        readCertificate(document: document, images: images)
                    } label: {
                        Label("Scan or attach certificate", systemImage: "doc.viewfinder")
                    }
                    if isReading {
                        HStack { ProgressView(); Text("Reading certificate…").foregroundStyle(.secondary) }
                    }
                    if let readNote {
                        Text(readNote).font(.footnote).foregroundStyle(.secondary)
                    }
                    if let existing = activity?.documents, !existing.isEmpty {
                        DocumentStrip(documents: existing)
                    }
                    if !newDocuments.isEmpty {
                        PendingDocumentsStrip(documents: $newDocuments)
                    }
                } header: {
                    Text("Certificate")
                }

                Section("Activity") {
                    TextField("Title", text: $title, axis: .vertical)
                    TextField("Provider (e.g. AANS, NANS, hospital)", text: $provider)
                    DatePicker("Completed", selection: $completedOn, in: ...Date().addingTimeInterval(86_400), displayedComponents: .date)
                }

                Section("Credits") {
                    HStack {
                        Text("Credits")
                        Spacer()
                        TextField("0", text: $creditsText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .frame(maxWidth: 100)
                    }
                    Picker("Type", selection: $creditType) {
                        ForEach(CreditType.allCases) { Text($0.title).tag($0) }
                    }
                }

                Section {
                    NavigationLink {
                        TopicPicker(selection: $topics)
                    } label: {
                        HStack {
                            Text("Topics")
                            Spacer()
                            Text(topics.isEmpty ? "None" : topics.map(\.title).sorted().joined(separator: ", "))
                                .foregroundStyle(.secondary)
                                .lineLimit(1)
                        }
                    }
                } footer: {
                    Text("Tag mandated topics such as opioid prescribing or implicit bias so they count toward topic requirements.")
                }

                Section("Notes") {
                    TextField("Notes", text: $notes, axis: .vertical).lineLimit(2...5)
                }
            }
            .navigationTitle(activity == nil ? "Log CME" : "Edit CME")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .disabled(credits == nil || title.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear(perform: load)
        }
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        guard let activity else { return }
        title = activity.title
        provider = activity.provider
        completedOn = activity.completedOn
        creditsText = activity.credits.creditText
        creditType = activity.creditType
        topics = activity.topics
        notes = activity.notes
    }

    private func readCertificate(document: StoredDocument, images: [UIImage]) {
        isReading = true
        readNote = nil
        Task { @MainActor in
            let text = images.isEmpty ? await TextRecognizer.text(in: document) : await TextRecognizer.text(in: images)
            let suggestion = CertificateParser.parse(text)
            var filled: [String] = []
            if title.trimmingCharacters(in: .whitespaces).isEmpty, let value = suggestion.title { title = value; filled.append("title") }
            if provider.trimmingCharacters(in: .whitespaces).isEmpty, let value = suggestion.provider { provider = value; filled.append("provider") }
            if let value = suggestion.credits, activity == nil || creditsText == "1" { creditsText = value.creditText; filled.append("credits") }
            if let value = suggestion.creditType { creditType = value; filled.append("credit type") }
            if let value = suggestion.date, value <= Date().addingTimeInterval(86_400) { completedOn = value; filled.append("date") }
            if !suggestion.topics.isEmpty { topics.formUnion(suggestion.topics); filled.append("topics") }
            if !title.isEmpty, document.name == "CME certificate" { document.name = String(title.prefix(60)) }
            isReading = false
            readNote = filled.isEmpty
                ? "Couldn't read details from this certificate. Fill them in below."
                : "Filled in \(filled.joined(separator: ", ")) from the certificate. Please check them."
        }
    }

    private func save() {
        let target = activity ?? CMEActivity()
        if activity == nil { context.insert(target) }
        target.title = title.trimmingCharacters(in: .whitespacesAndNewlines)
        target.provider = provider.trimmingCharacters(in: .whitespaces)
        target.completedOn = completedOn
        target.credits = max(0, credits ?? 0)
        target.creditType = creditType
        target.topics = topics
        target.notes = notes
        for document in newDocuments {
            context.insert(document)
            document.cmeActivity = target
        }
        try? context.save()
        dismiss()
    }
}

struct TopicPicker: View {
    @Binding var selection: Set<CMETopic>

    var body: some View {
        List(CMETopic.allCases) { topic in
            Button {
                if selection.contains(topic) { selection.remove(topic) } else { selection.insert(topic) }
            } label: {
                HStack {
                    Text(topic.title).foregroundStyle(.primary)
                    Spacer()
                    if selection.contains(topic) { Image(systemName: "checkmark").foregroundStyle(.tint) }
                }
            }
        }
        .navigationTitle("Topics")
    }
}

// MARK: - Requirements

struct RequirementDetailView: View {
    @Bindable var requirement: CMERequirement
    @Query(sort: \CMEActivity.completedOn, order: .reverse) private var activities: [CMEActivity]
    @State private var showEdit = false
    @State private var editingActivity: CMEActivity?

    private var counted: [CMEActivity] {
        activities.filter { CMECalculator.matches($0.entry, requirement.spec) }
    }

    var body: some View {
        let progress = requirement.progress(activities)
        List {
            Section {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(progress.earned.creditText).font(.system(size: 44, weight: .bold).monospacedDigit())
                        Text("of \(progress.required.creditText) credits").foregroundStyle(.secondary)
                        Spacer()
                        Text(progress.status.title)
                            .font(.caption.weight(.semibold))
                            .padding(.horizontal, 8).padding(.vertical, 3)
                            .background((progress.isMet ? Color.green : Color.orange).opacity(0.18), in: Capsule())
                    }
                    CreditProgressBar(progress: progress)
                    if let perMonth = progress.creditsPerMonthNeeded {
                        Text("About \(perMonth.creditText) credits a month to finish on time.").font(.footnote).foregroundStyle(.secondary)
                    }
                }
                .padding(.vertical, 6)
            }

            Section("Rules") {
                LabeledContent("Cycle") {
                    Text(cycleText)
                }
                LabeledContent("Counts") {
                    Text(requirement.acceptedTypes.isEmpty ? "Any credit type" : requirement.acceptedTypes.map(\.shortTitle).sorted().joined(separator: ", "))
                }
                if let topic = requirement.topic {
                    LabeledContent("Topic", value: topic.title)
                }
                if !requirement.notes.isEmpty {
                    Text(requirement.notes).font(.footnote).foregroundStyle(.secondary)
                }
            }

            Section("Counted activities (\(counted.count))") {
                if counted.isEmpty { Text("Nothing counts toward this yet.").foregroundStyle(.secondary) }
                ForEach(counted) { activity in
                    Button { editingActivity = activity } label: { CMERow(activity: activity) }.buttonStyle(.plain)
                }
            }
        }
        .navigationTitle(requirement.name.isEmpty ? "Requirement" : requirement.name)
        .toolbar { Button("Edit") { showEdit = true } }
        .sheet(isPresented: $showEdit) { RequirementEditView(requirement: requirement) }
        .sheet(item: $editingActivity) { CMEEditView(activity: $0) }
    }

    private var cycleText: String {
        let f = Date.FormatStyle.dateTime.month(.abbreviated).day().year()
        switch (requirement.cycleStart, requirement.cycleEnd) {
        case let (s?, e?): return "\(s.formatted(f)) – \(e.formatted(f))"
        case let (nil, e?): return "Any time before \(e.formatted(f))"
        case let (s?, nil): return "Since \(s.formatted(f))"
        case (nil, nil): return "One-time, any date"
        }
    }
}

struct RequirementEditView: View {
    var requirement: CMERequirement?
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss

    @State private var template: RequirementTemplate = .stateLicense
    @State private var name = ""
    @State private var creditsText = ""
    @State private var cycleStart: Date?
    @State private var cycleEnd: Date?
    @State private var acceptedTypes: Set<CreditType> = []
    @State private var topic: CMETopic?
    @State private var notes = ""
    @State private var loaded = false

    var body: some View {
        NavigationStack {
            Form {
                if requirement == nil {
                    Section {
                        Picker("Start from", selection: $template) {
                            ForEach(RequirementTemplate.allCases) { Text($0.title).tag($0) }
                        }
                        .onChange(of: template) { _, value in apply(value) }
                    } footer: {
                        Text(template.guidance)
                    }
                }

                Section("Requirement") {
                    TextField("Name (e.g. California license)", text: $name)
                    HStack {
                        Text("Credits required")
                        Spacer()
                        TextField("0", text: $creditsText).keyboardType(.decimalPad).multilineTextAlignment(.trailing).frame(maxWidth: 100)
                    }
                }

                Section {
                    OptionalDatePicker(title: "Cycle starts", date: $cycleStart)
                    OptionalDatePicker(title: "Deadline", date: $cycleEnd,
                                       defaultDate: Calendar.current.date(byAdding: .year, value: 2, to: Date()) ?? Date())
                } header: {
                    Text("Cycle")
                } footer: {
                    Text("Credits completed between these dates count. Leave the start empty for one-time requirements.")
                }

                Section {
                    ForEach(CreditType.allCases) { type in
                        Toggle(type.title, isOn: Binding(get: { acceptedTypes.contains(type) },
                                                         set: { if $0 { acceptedTypes.insert(type) } else { acceptedTypes.remove(type) } }))
                    }
                } header: {
                    Text("Credit types that count")
                } footer: {
                    Text("Leave all off to count any type.")
                }

                Section("Topic") {
                    Picker("Only count topic", selection: $topic) {
                        Text("Any topic").tag(CMETopic?.none)
                        ForEach(CMETopic.allCases) { Text($0.title).tag(CMETopic?.some($0)) }
                    }
                }

                Section("Notes") {
                    TextField("Notes", text: $notes, axis: .vertical).lineLimit(2...6)
                }
            }
            .navigationTitle(requirement == nil ? "New requirement" : "Edit requirement")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }.disabled(Double(creditsText) == nil || name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear(perform: load)
        }
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        if let requirement {
            name = requirement.name
            creditsText = requirement.requiredCredits.creditText
            cycleStart = requirement.cycleStart
            cycleEnd = requirement.cycleEnd
            acceptedTypes = requirement.acceptedTypes
            topic = requirement.topic
            notes = requirement.notes
        } else {
            apply(template)
        }
    }

    private func apply(_ template: RequirementTemplate) {
        let draft = CMERequirement(template: template)
        name = draft.name
        creditsText = draft.requiredCredits.creditText
        cycleStart = draft.cycleStart
        cycleEnd = draft.cycleEnd
        topic = draft.topic
        acceptedTypes = template == .stateLicense || template == .deaMATE ? [] : acceptedTypes
        notes = template == .deaMATE ? template.guidance : ""
    }

    private func save() {
        let target = requirement ?? CMERequirement()
        if requirement == nil { context.insert(target) }
        target.name = name.trimmingCharacters(in: .whitespaces)
        target.requiredCredits = Double(creditsText) ?? 0
        target.cycleStart = cycleStart
        target.cycleEnd = cycleEnd
        target.acceptedTypes = acceptedTypes
        target.topic = topic
        target.notes = notes
        try? context.save()
        dismiss()
    }
}
