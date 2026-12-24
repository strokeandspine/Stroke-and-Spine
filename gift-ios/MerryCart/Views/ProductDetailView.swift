import SwiftUI

struct ProductDetailView: View {
    @Environment(GiftList.self) private var list
    @Environment(\.dismiss) private var dismiss
    let product: Product

    @State private var full: Product?
    @State private var browser: IdentifiableURL?

    private var p: Product {
        guard var f = full else { return product }
        if f.reasons == nil { f.reasons = product.reasons }   // reasons come from the finder, not the product endpoint
        return f
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text(p.symbol).font(.system(size: 96)).frame(maxWidth: .infinity)
                        .padding(.vertical, 24)
                        .background(Color.secondary.opacity(0.08), in: RoundedRectangle(cornerRadius: 20))
                    Text(p.title).font(.title2.bold())
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Text(p.price.dollars).font(.title.bold())
                        if let lp = p.listPrice, lp > p.price { Text(lp.dollars).strikethrough().foregroundStyle(.secondary) }
                        if let s = p.deal?.savings, p.isOnSale, s > 0 { Text("Save \(s.dollars)").foregroundStyle(.red).bold() }
                    }
                    HStack {
                        Text("Sold by \(p.displayRetailer)")
                        if let r = p.rating, let n = p.reviews { Text("· ★ \(r, specifier: "%.1f") (\(n.formatted()))") }
                    }.font(.subheadline).foregroundStyle(.secondary)

                    if let reasons = p.reasons, !reasons.isEmpty {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Why it's a good pick").font(.headline)
                            ForEach(reasons, id: \.self) { Label($0, systemImage: "checkmark").font(.subheadline) }
                        }
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("Delivery").font(.headline)
                        let opts = p.deliveryOptions ?? (p.delivery.map { [$0] } ?? [])
                        if opts.isEmpty { Text("Delivery dates are shown at checkout.").foregroundStyle(.secondary) }
                        ForEach(opts, id: \.method) { o in
                            HStack {
                                Text(o.label)
                                Spacer()
                                Text(o.isInstant ? "Instant" : DayFormat.relative(o.arrives)).bold()
                                if let price = o.price { Text(price == 0 ? "Free" : price.dollars).foregroundStyle(.secondary) }
                            }.font(.subheadline)
                        }
                        Text("Estimates. The retailer confirms the date at checkout.").font(.caption).foregroundStyle(.secondary)
                    }

                    Button {
                        browser = IdentifiableURL(url: API.shared.buyURL(for: p.id))
                    } label: {
                        Label("Buy at \(p.displayRetailer)", systemImage: "cart").frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent).controlSize(.large)

                    Button {
                        list.contains(p.id) ? list.remove(p.id) : list.add(p)
                    } label: {
                        Label(list.contains(p.id) ? "On your list" : "Add to my list",
                              systemImage: list.contains(p.id) ? "checkmark" : "plus").frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered).controlSize(.large)

                    Disclosure()
                }
                .padding()
            }
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
            .task { full = try? await API.shared.product(product.id) }
            .fullScreenCover(item: $browser) { SafariView(url: $0.url).ignoresSafeArea() }
        }
    }
}
