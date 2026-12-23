import Foundation
import HealthKit

/// Saves finished workouts to Apple Health as strength training. Reads nothing.
enum HealthService {
    private static let store = HKHealthStore()

    static var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }

    /// Asks once; returns whether the person allowed saving workouts.
    static func requestAccess() async -> Bool {
        guard isAvailable else { return false }
        do {
            try await store.requestAuthorization(toShare: [HKObjectType.workoutType()], read: [])
        } catch {
            return false
        }
        return store.authorizationStatus(for: HKObjectType.workoutType()) == .sharingAuthorized
    }

    static func saveStrengthWorkout(start: Date, end: Date) async {
        guard isAvailable, store.authorizationStatus(for: HKObjectType.workoutType()) == .sharingAuthorized else { return }
        let configuration = HKWorkoutConfiguration()
        configuration.activityType = .traditionalStrengthTraining
        configuration.locationType = .indoor
        let builder = HKWorkoutBuilder(healthStore: store, configuration: configuration, device: .local())
        do {
            try await builder.beginCollection(at: start)
            try await builder.endCollection(at: max(end, start.addingTimeInterval(60)))
            _ = try await builder.finishWorkout()
        } catch {
            // Saving to Health is optional; the workout is already in the app's log.
        }
    }
}
