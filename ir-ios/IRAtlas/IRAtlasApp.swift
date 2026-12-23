import SwiftUI

/// IR Atlas for iPhone and iPad: a native shell around the offline web app in ../ir-app,
/// which is bundled into the app as the folder "ir-app" and served from a private URL scheme.
@main
struct IRAtlasApp: App {
    var body: some Scene {
        WindowGroup {
            AtlasWebView()
                .ignoresSafeArea()
                .background(Color("LaunchBackground").ignoresSafeArea())
        }
    }
}
