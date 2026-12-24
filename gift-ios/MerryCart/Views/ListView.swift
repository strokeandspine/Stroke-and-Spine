import SwiftUI

struct ListView: View {
    @Environment(GiftList.self) private var list
    @State private var addingPerson = false
    @State private var checkout: CheckoutResponse?
    @State private var checkoutError: String?
    @State private var loadingCheckout = false

    var body: some View {
        NavigationStack {
            List {
                peopleSection
                if list.items.isEmpty {
                    ContentUnavailableView("Your list is empty", systemImage: "checklist",
                                           description: Text("Tap + on any gift to save it here."))
                } else {
                    ForEach(groups, id: \.title) { g in
                        Section(g.title) {
                            ForEach(g.items) { ItemRow(item: $0) }
                                .onDelete { idx in idx.map { g.items[$0].id }.forEach(list.remove) }
                        }
                    }
                    Section {
                        HStack { Text("Total"); Spacer(); Text(list.total.dollars).bold() }
                        Button {
                            Task { await startCheckout() }
                        } label: {
                            HStack { Spacer(); if loadingCheckout { ProgressView() } else { Text("Check out \(list.toBuy.count) item\(list.toBuy.count == 1 ? "" : "s")").bold() }; Spacer() }
                        }
                        .disabled(list.toBuy.isEmpty || loadingCheckout)
                        if let checkoutError { Text(checkoutError).font(.caption).foregroundStyle(.red) }
                    } footer: {
                        Text("You pay on each retailer's own secure checkout.")
                    }
                }
            }
            .navigationTitle("My List")
            .toolbar {
                if !list.items.isEmpty {
                    ShareLink(item: shareText) { Image(systemName: "square.and.arrow.up") }
                }
            }
            .sheet(isPresented: $addingPerson) { AddPersonView() }
            .sheet(item: Binding(get: { checkout.map { CheckoutBox(value: $0) } }, set: { checkout = $0?.value })) {
                CheckoutView(checkout: $0.value)
            }
        }
    }

    private var peopleSection: some View {
        Section {
            ForEach(list.people) { p in
                let spent = list.spent(on: p.id)
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text(p.name).bold()
                        Spacer()
                        Text("\(spent.dollars) of \(p.budget.dollars)").font(.subheadline)
                            .foregroundStyle(spent > p.budget ? .red : .secondary)
                    }
                    ProgressView(value: min(spent, max(p.budget, 0.01)), total: max(p.budget, 0.01))
                        .tint(spent > p.budget ? .red : .accentColor)
                    Button(list.shoppingFor == p.id ? "Shopping for \(p.name) ✓" : "Shop for \(p.name)") {
                        list.shoppingFor = list.shoppingFor == p.id ? nil : p.id
                    }
                    .font(.caption).buttonStyle(.borderless)
                }
                .swipeActions { Button("Delete", role: .destructive) { list.removePerson(p.id) } }
            }
            Button { addingPerson = true } label: { Label("Add a person", systemImage: "person.badge.plus") }
        } header: {
            Text("People")
        } footer: {
            if list.shoppingFor != nil { Text("New gifts you add are assigned to this person.") }
        }
    }

    private struct GiftGroup { let title: String; let items: [ListItem] }
    private var groups: [GiftGroup] {
        var out: [GiftGroup] = list.people.compactMap { p in
            let items = list.items.filter { $0.personID == p.id }
            return items.isEmpty ? nil : GiftGroup(title: p.name, items: items)
        }
        let unassigned = list.items.filter { list.person($0.personID) == nil }
        if !unassigned.isEmpty { out.append(GiftGroup(title: list.people.isEmpty ? "Gifts" : "Not assigned", items: unassigned)) }
        return out
    }

    private var shareText: String {
        let lines = groups.flatMap { g in ["\(g.title):"] + g.items.map { "  \($0.bought ? "✓" : "•") \($0.title) (\($0.price.dollars), \($0.retailerName))" } }
        return (["My Christmas list from MerryCart 🎄"] + lines).joined(separator: "\n")
    }

    private func startCheckout() async {
        loadingCheckout = true; defer { loadingCheckout = false }
        do {
            checkout = try await API.shared.checkout(list.toBuy.map { ($0.id, $0.qty) })
            checkoutError = nil
        } catch { checkoutError = error.localizedDescription }
    }
}

private struct CheckoutBox: Identifiable { let value: CheckoutResponse; var id: Double { value.total } }

struct ItemRow: View {
    @Environment(GiftList.self) private var list
    let item: ListItem

    var body: some View {
        HStack(spacing: 12) {
            Button { list.toggleBought(item.id) } label: {
                Image(systemName: item.bought ? "checkmark.circle.fill" : "circle").font(.title3)
                    .foregroundStyle(item.bought ? .green : .secondary)
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(item.bought ? "Mark not bought" : "Mark bought")
            Text(item.emoji).font(.title2)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.title).strikethrough(item.bought).lineLimit(2)
                Text("\(item.price.dollars) · \(item.retailerName)").font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Menu {
                Stepper("Quantity: \(item.qty)", value: Binding(get: { item.qty }, set: { list.setQty(item.id, $0) }), in: 1...10)
                if !list.people.isEmpty {
                    Picker("For", selection: Binding(get: { item.personID }, set: { list.assign(item.id, to: $0) })) {
                        Text("Nobody yet").tag(UUID?.none)
                        ForEach(list.people) { Text($0.name).tag(UUID?.some($0.id)) }
                    }
                }
                Button("Remove", role: .destructive) { list.remove(item.id) }
            } label: {
                Text(item.qty > 1 ? "×\(item.qty)" : "").font(.caption)
                Image(systemName: "ellipsis.circle")
            }
        }
    }
}

struct AddPersonView: View {
    @Environment(GiftList.self) private var list
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var budget = 50.0

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name).textContentType(.name)
                Stepper("Budget: \(budget.dollars)", value: $budget, in: 0...2000, step: 10)
            }
            .navigationTitle("Add a person")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") { list.addPerson(name: name, budget: budget); dismiss() }
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct CheckoutView: View {
    @Environment(\.dismiss) private var dismiss
    let checkout: CheckoutResponse
    @State private var browser: IdentifiableURL?

    var body: some View {
        NavigationStack {
            List {
                ForEach(checkout.retailers) { r in
                    Section {
                        if let cart = r.checkoutUrl, let url = URL(string: cart) {
                            Button { browser = IdentifiableURL(url: url) } label: {
                                Label("Add all \(r.items.count) to my \(r.name) cart", systemImage: "cart.badge.plus").bold()
                            }
                        }
                        ForEach(r.items, id: \.id) { i in
                            Button { browser = IdentifiableURL(url: API.shared.buyURL(for: i.id)) } label: {
                                HStack {
                                    Text(i.qty > 1 ? "\(i.qty)× \(i.title)" : i.title).foregroundStyle(.primary)
                                    Spacer()
                                    Text("Buy").bold()
                                }
                            }
                        }
                    } header: {
                        HStack { Text(r.name); Spacer(); Text(r.subtotal.dollars) }
                    }
                }
                Section {
                    HStack { Text("Total"); Spacer(); Text(checkout.total.dollars).bold() }
                } footer: { Text(checkout.note) }
                Section { Disclosure() }
            }
            .navigationTitle("Check out")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
            .fullScreenCover(item: $browser) { SafariView(url: $0.url).ignoresSafeArea() }
        }
    }
}
