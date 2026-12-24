import SwiftUI

struct FinderView: View {
    @Environment(MetaModel.self) private var meta
    @State private var query = FinderQuery()
    @State private var submitted: FinderQuery?
    @State private var showForm = true

    var body: some View {
        NavigationStack {
            Group {
                if let q = submitted, !showForm {
                    ProductListView(
                        emptyText: "No matches. Try a bigger budget or fewer interests.",
                        load: { try await API.shared.recommendations(q) },
                        header: AnyView(summary(q).padding(.horizontal)),
                        reloadKey: String(describing: q.items)
                    )
                } else {
                    form
                }
            }
            .navigationTitle("Gift Finder")
            .toolbar {
                if !showForm { Button("Edit") { showForm = true } }
            }
        }
    }

    private var form: some View {
        Form {
            Section { SeasonBanner() }.listRowBackground(Color.clear).listRowInsets(EdgeInsets())
            Section("Who's it for?") {
                Picker("Relationship", selection: $query.relationship) {
                    ForEach(meta.relationships, id: \.self) { Text($0.capitalized).tag($0) }
                }
                Stepper("Age: \(query.age)", value: $query.age, in: 0...100)
                Picker("Gender", selection: $query.gender) {
                    Text("Any").tag("any"); Text("Female").tag("female"); Text("Male").tag("male")
                }.pickerStyle(.segmented)
            }
            Section("Budget: \(query.minPrice.dollars) – \(query.maxPrice.dollars)") {
                Slider(value: $query.minPrice, in: 0...500, step: 5) { Text("Minimum") }
                    .onChange(of: query.minPrice) { _, v in if v > query.maxPrice { query.maxPrice = v } }
                Slider(value: $query.maxPrice, in: 5...1000, step: 5) { Text("Maximum") }
                    .onChange(of: query.maxPrice) { _, v in if v < query.minPrice { query.minPrice = v } }
            }
            Section("Interests (optional)") {
                InterestGrid(all: meta.interests, selected: $query.interests)
            }
            Section {
                Toggle("Must arrive by a date", isOn: Binding(
                    get: { query.needBy != nil },
                    set: { query.needBy = $0 ? defaultNeedBy : nil }))
                if let needBy = query.needBy {
                    DatePicker("Arrive by", selection: Binding(get: { needBy }, set: { query.needBy = $0 }), displayedComponents: .date)
                }
            }
            Section {
                Button {
                    submitted = query; showForm = false
                } label: { Text("Find gifts").bold().frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).controlSize(.large)
            }.listRowBackground(Color.clear).listRowInsets(EdgeInsets())
        }
        .onAppear { if meta.isLastMinute && query.needBy == nil && submitted == nil { query.needBy = defaultNeedBy } }
    }

    /// Christmas Eve from the server, else Dec 24 of this year.
    private var defaultNeedBy: Date {
        if let s = meta.meta?.christmasEve, let d = DayFormat.parse(s) { return localDay(d) }
        let y = Calendar.current.component(.year, from: .now)
        return Calendar.current.date(from: DateComponents(year: y, month: 12, day: 24)) ?? .now
    }
    private func localDay(_ utcMidnight: Date) -> Date {
        var utc = Calendar(identifier: .gregorian); utc.timeZone = TimeZone(identifier: "UTC")!
        return Calendar.current.date(from: utc.dateComponents([.year, .month, .day], from: utcMidnight)) ?? utcMidnight
    }

    private func summary(_ q: FinderQuery) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("For your \(q.relationship), age \(q.age)").font(.headline)
            Text("\(q.minPrice.dollars) – \(q.maxPrice.dollars)\(q.interests.isEmpty ? "" : " · " + q.interests.sorted().joined(separator: ", "))")
                .font(.subheadline).foregroundStyle(.secondary)
        }
        .padding(.vertical, 8)
    }
}

struct InterestGrid: View {
    let all: [String]
    @Binding var selected: Set<String>
    var body: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 92), spacing: 8)], spacing: 8) {
            ForEach(all, id: \.self) { i in
                let on = selected.contains(i)
                Button {
                    if on { selected.remove(i) } else { selected.insert(i) }
                } label: {
                    Text(i.capitalized).font(.subheadline).frame(maxWidth: .infinity).padding(.vertical, 8)
                        .background(on ? Color.accentColor : Color.secondary.opacity(0.12), in: Capsule())
                        .foregroundStyle(on ? Color.white : Color.primary)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .padding(.vertical, 4)
    }
}
