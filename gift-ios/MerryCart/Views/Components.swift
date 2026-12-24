import SwiftUI
import SafariServices

/// Loads a product list and shows loading / error / empty states.
struct ProductListView: View {
    var emptyText: String
    var load: () async throws -> [Product]
    var header: AnyView? = nil
    var reloadKey: String = ""

    @State private var products: [Product] = []
    @State private var loading = true
    @State private var error: String?
    @State private var selected: Product?

    var body: some View {
        List {
            if let header { Section { header }.listRowBackground(Color.clear).listRowInsets(EdgeInsets()) }
            if loading && products.isEmpty {
                HStack { Spacer(); ProgressView("Finding gifts…"); Spacer() }.padding(.vertical, 40)
            } else if let error {
                ContentUnavailableView {
                    Label("Couldn't load gifts", systemImage: "wifi.exclamationmark")
                } description: { Text(error) } actions: { Button("Try again") { Task { await refresh() } } }
            } else if products.isEmpty {
                ContentUnavailableView(emptyText, systemImage: "gift")
            } else {
                ForEach(products) { p in
                    Button { selected = p } label: { ProductRow(product: p) }
                        .buttonStyle(.plain)
                }
                Section { Disclosure() }
            }
        }
        .listStyle(.plain)
        .refreshable { await refresh() }
        .task(id: reloadKey) { await refresh() }
        .sheet(item: $selected) { ProductDetailView(product: $0) }
    }

    private func refresh() async {
        loading = true
        defer { loading = false }
        do { products = try await load(); error = nil }
        catch is CancellationError {}
        catch let e as URLError where e.code == .cancelled {}
        catch { self.error = error.localizedDescription }
    }
}

struct ProductRow: View {
    @Environment(GiftList.self) private var list
    let product: Product

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Text(product.symbol)
                .font(.system(size: 38))
                .frame(width: 60, height: 60)
                .background(Color.secondary.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
            VStack(alignment: .leading, spacing: 4) {
                Text(product.title).font(.subheadline.weight(.semibold)).lineLimit(2)
                HStack(spacing: 6) {
                    Text(product.price.dollars).font(.subheadline.bold())
                    if let lp = product.listPrice, lp > product.price {
                        Text(lp.dollars).font(.caption).strikethrough().foregroundStyle(.secondary)
                    }
                    if let badge = product.deal?.badges?.first, product.isOnSale {
                        Text(badge).font(.caption2.bold()).padding(.horizontal, 6).padding(.vertical, 2)
                            .background(.red.opacity(0.15), in: Capsule()).foregroundStyle(.red)
                    }
                }
                if let d = product.delivery { DeliveryLine(delivery: d) }
                HStack(spacing: 6) {
                    Text(product.displayRetailer)
                    if let r = product.rating { Text("·"); Text("★ \(r, specifier: "%.1f")") }
                }.font(.caption).foregroundStyle(.secondary)
                if let reason = product.reasons?.first { Text(reason).font(.caption).foregroundStyle(.secondary).lineLimit(1) }
            }
            Spacer(minLength: 0)
            Button {
                list.contains(product.id) ? list.remove(product.id) : list.add(product)
            } label: {
                Image(systemName: list.contains(product.id) ? "checkmark.circle.fill" : "plus.circle")
                    .font(.title2)
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(list.contains(product.id) ? "Remove from list" : "Add to list")
        }
        .padding(.vertical, 6)
        .contentShape(Rectangle())
    }
}

struct DeliveryLine: View {
    let delivery: DeliveryInfo
    var body: some View {
        Label {
            Text(delivery.isInstant ? "Instant · email delivery" : "Arrives \(DayFormat.relative(delivery.arrives)) · \(delivery.label)")
        } icon: {
            Image(systemName: delivery.isInstant ? "envelope" : "shippingbox")
        }
        .font(.caption.weight(.medium))
        .foregroundStyle(.green)
        .lineLimit(1)
    }
}

/// In-app browser for retailer checkout (Safari view keeps the shopper's retailer logins).
struct SafariView: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController { SFSafariViewController(url: url) }
    func updateUIViewController(_ vc: SFSafariViewController, context: Context) {}
}

struct IdentifiableURL: Identifiable { let url: URL; var id: String { url.absoluteString } }
