import SwiftUI

struct DealsView: View {
    var body: some View {
        NavigationStack {
            ProductListView(emptyText: "No deals right now. Check back soon.",
                            load: { try await API.shared.deals() },
                            header: AnyView(SeasonBanner().padding()))
                .navigationTitle("Deals")
        }
    }
}

struct FastView: View {
    @Environment(MetaModel.self) private var meta
    @State private var overnightOnly = false
    @State private var remindersSet: Int?

    var body: some View {
        NavigationStack {
            ProductListView(
                emptyText: "Nothing arrives in time with these options.",
                load: { [overnightOnly] in try await API.shared.fast(overnightOnly: overnightOnly, by: nil) },
                header: AnyView(header),
                reloadKey: "\(overnightOnly)"
            )
            .navigationTitle("Arrives in Time")
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 12) {
            SeasonBanner()
            Toggle("Overnight & instant only", isOn: $overnightOnly)
            if let deadlines = meta.meta?.deadlines, !deadlines.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Order-by dates for Christmas").font(.headline)
                    ForEach(deadlines) { d in
                        HStack {
                            Text(d.label)
                            Spacer()
                            Text(d.lastOrderDay.map(DayFormat.pretty) ?? d.lastOrderDayLabel)
                                .foregroundStyle(d.lastOrderDay == nil ? .secondary : .primary).bold()
                        }.font(.subheadline)
                    }
                    if deadlines.contains(where: { $0.lastOrderDay != nil }) {
                        Button {
                            Task { remindersSet = await Reminders.schedule(deadlines) }
                        } label: { Label("Remind me before each deadline", systemImage: "bell") }
                            .font(.subheadline)
                        if let n = remindersSet {
                            Text(n > 0 ? "Done. You'll get \(n) reminder\(n == 1 ? "" : "s")." : "Turn on notifications for MerryCart in Settings to get reminders.")
                                .font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
            }
            Text("Sorted by soonest delivery.").font(.caption).foregroundStyle(.secondary)
        }
        .padding()
    }
}

struct SearchView: View {
    @State private var text = ""
    @State private var submitted = ""

    var body: some View {
        NavigationStack {
            Group {
                if submitted.isEmpty {
                    ContentUnavailableView("Search gifts", systemImage: "magnifyingglass",
                                           description: Text("Try \"coffee\", \"headphones\" or \"for dad\"."))
                } else {
                    ProductListView(emptyText: "No gifts match \"\(submitted)\".",
                                    load: { [submitted] in try await API.shared.search(submitted) },
                                    reloadKey: submitted)
                }
            }
            .navigationTitle("Search")
            .searchable(text: $text, placement: .navigationBarDrawer(displayMode: .always), prompt: "Gifts, brands, interests")
            .onSubmit(of: .search) { submitted = text.trimmingCharacters(in: .whitespaces) }
        }
    }
}
