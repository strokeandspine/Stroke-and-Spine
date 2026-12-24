import SwiftUI

@main
struct MerryCartApp: App {
    @State private var list = GiftList()
    @State private var meta = MetaModel()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(list)
                .environment(meta)
                .task { await meta.load() }
        }
    }
}
