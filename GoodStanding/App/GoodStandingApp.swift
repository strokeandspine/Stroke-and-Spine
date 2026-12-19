import SwiftUI
import SwiftData

@main
struct GoodStandingApp: App {
    init() { TempFiles.purge() }

    var body: some Scene {
        WindowGroup {
            RootView()
        }
        .modelContainer(for: AppSchema.models)
    }
}

struct RootView: View {
    @Query(sort: \ProviderProfile.createdAt) private var profiles: [ProviderProfile]
    @Environment(\.scenePhase) private var scenePhase
    @State private var isUnlocked = false

    var body: some View {
        Group {
            if let profile = profiles.first, profile.isOnboarded {
                MainTabView(profile: profile)
                    .overlay {
                        if profile.appLockEnabled && !isUnlocked {
                            LockView { isUnlocked = true }
                        }
                    }
            } else {
                OnboardingView(existingProfile: profiles.first)
            }
        }
        .overlay {
            // Hide documents from the app switcher snapshot whenever the app isn't frontmost.
            if scenePhase != .active, profiles.first?.appLockEnabled == true, isUnlocked {
                PrivacyCover()
            }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background { isUnlocked = false }
            if phase == .active { TempFiles.purge(olderThan: 3600) }
        }
    }
}

enum AppTab: Hashable { case renewals, cme, vault, packet, settings }

struct MainTabView: View {
    @Bindable var profile: ProviderProfile
    @State private var tab: AppTab = .renewals

    @Query private var credentials: [Credential]
    @Query private var requirements: [CMERequirement]
    @Query private var activities: [CMEActivity]
    @Environment(\.scenePhase) private var scenePhase

    var body: some View {
        TabView(selection: $tab) {
            DashboardView(profile: profile, tab: $tab)
                .tabItem { Label("Renewals", systemImage: "calendar.badge.clock") }
                .tag(AppTab.renewals)
            CMEHomeView()
                .tabItem { Label("CME", systemImage: "graduationcap") }
                .tag(AppTab.cme)
            VaultView()
                .tabItem { Label("Vault", systemImage: "lock.doc") }
                .tag(AppTab.vault)
            PacketView(profile: profile)
                .tabItem { Label("Packet", systemImage: "square.and.arrow.up.on.square") }
                .tag(AppTab.packet)
            SettingsView(profile: profile)
                .tabItem { Label("Settings", systemImage: "gearshape") }
                .tag(AppTab.settings)
        }
        .task(id: reminderSignature) {
            await RenewalReminders.reschedule(credentials: credentials, requirements: requirements,
                                              activities: activities, hour: profile.reminderHour,
                                              enabled: profile.remindersEnabled)
        }
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            Task {
                await RenewalReminders.reschedule(credentials: credentials, requirements: requirements,
                                                  activities: activities, hour: profile.reminderHour,
                                                  enabled: profile.remindersEnabled)
            }
        }
    }

    /// Changes whenever something that affects reminders changes.
    private var reminderSignature: String {
        let creds = credentials.map { "\($0.id)\($0.expiresOn?.timeIntervalSince1970 ?? 0)\($0.reminderLeadDays)\($0.title)" }.sorted()
        let reqs = requirements.map { "\($0.id)\($0.cycleEnd?.timeIntervalSince1970 ?? 0)\($0.requiredCredits)" }.sorted()
        let cme = activities.reduce(0) { $0 + $1.credits }
        return (creds + reqs).joined() + "\(cme)\(profile.reminderHour)\(profile.remindersEnabled)"
    }
}

struct PrivacyCover: View {
    var body: some View {
        ZStack {
            Color(.systemBackground).ignoresSafeArea()
            Image(systemName: "lock.shield").font(.system(size: 56)).foregroundStyle(.tint)
        }
    }
}

struct LockView: View {
    var onUnlock: () -> Void
    @State private var failed = false

    var body: some View {
        ZStack {
            Color(.systemBackground).ignoresSafeArea()
            VStack(spacing: 16) {
                Image(systemName: "lock.shield")
                    .font(.system(size: 56))
                    .foregroundStyle(.tint)
                Text(AppText.appName).font(.title2.bold())
                Text("Your credentials are locked.").foregroundStyle(.secondary)
                Button("Unlock") { unlock() }
                    .buttonStyle(.borderedProminent)
                if failed { Text("Couldn't unlock. Try again.").font(.footnote).foregroundStyle(.red) }
            }
        }
        .task { unlock() }
    }

    private func unlock() {
        Task {
            if await AppLock.authenticate() { onUnlock() } else { failed = true }
        }
    }
}
