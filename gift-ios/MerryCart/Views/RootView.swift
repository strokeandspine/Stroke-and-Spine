import SwiftUI

struct RootView: View {
    @Environment(GiftList.self) private var list

    var body: some View {
        TabView {
            FinderView().tabItem { Label("Find", systemImage: "gift") }
            DealsView().tabItem { Label("Deals", systemImage: "tag") }
            FastView().tabItem { Label("Fast", systemImage: "shippingbox") }
            SearchView().tabItem { Label("Search", systemImage: "magnifyingglass") }
            ListView()
                .tabItem { Label("My List", systemImage: "checklist") }
                .badge(list.toBuy.count)
        }
    }
}

/// Countdown + phase message shown at the top of the main screens.
struct SeasonBanner: View {
    @Environment(MetaModel.self) private var meta

    var body: some View {
        if let m = meta.meta {
            VStack(alignment: .leading, spacing: 4) {
                Text(m.daysToChristmas == 0 ? "Merry Christmas! 🎄" : "\(m.daysToChristmas) day\(m.daysToChristmas == 1 ? "" : "s") to Christmas 🎄")
                    .font(.headline)
                if let msg = m.phaseMessage { Text(msg).font(.subheadline).foregroundStyle(.secondary) }
                if m.sampleData == true {
                    Text("Preview: products and prices are examples.").font(.caption).foregroundStyle(.orange)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
            .background(Color.accentColor.opacity(0.12), in: RoundedRectangle(cornerRadius: 14))
        }
    }
}

struct Disclosure: View {
    @Environment(MetaModel.self) private var meta
    var body: some View {
        Text(meta.meta?.disclosure ?? "We earn a commission from qualifying purchases made through links in this app, at no extra cost to you.")
            .font(.footnote).foregroundStyle(.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}
