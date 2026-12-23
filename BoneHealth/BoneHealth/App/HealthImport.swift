import Foundation
import HealthKit
import SwiftData

/// Reads (never writes) weight, height, blood pressure and resting heart rate from Apple Health.
enum HealthImport {
    struct Reading {
        var id: String
        var date: Date
        var systolic: Int?
        var diastolic: Int?
        var heartRate: Int?
        var weightKg: Double?
        var heightCm: Double?
    }

    enum ImportError: LocalizedError {
        case unavailable
        var errorDescription: String? { "Apple Health isn't available on this device." }
    }

    private static let store = HKHealthStore()

    static var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }

    private static var readTypes: Set<HKObjectType> {
        let ids: [HKQuantityTypeIdentifier] = [.bodyMass, .height, .bloodPressureSystolic, .bloodPressureDiastolic, .restingHeartRate]
        return Set(ids.compactMap { HKObjectType.quantityType(forIdentifier: $0) })
    }

    /// Imports readings from the last two years that aren't already in the app. Returns how many were added.
    @MainActor
    static func importReadings(into context: ModelContext) async throws -> Int {
        guard isAvailable else { throw ImportError.unavailable }
        try await store.requestAuthorization(toShare: [], read: readTypes)

        let since = Calendar.current.date(byAdding: .year, value: -2, to: Date()) ?? Date.distantPast
        var readings: [Reading] = []
        readings += try await quantities(.bodyMass, unit: .gramUnit(with: .kilo), since: since) { id, date, value in
            Reading(id: id, date: date, weightKg: (value * 10).rounded() / 10)
        }
        readings += try await quantities(.height, unit: .meterUnit(with: .centi), since: since) { id, date, value in
            Reading(id: id, date: date, heightCm: (value * 10).rounded() / 10)
        }
        readings += try await quantities(.restingHeartRate, unit: HKUnit.count().unitDivided(by: .minute()), since: since) { id, date, value in
            Reading(id: id, date: date, heartRate: Int(value.rounded()))
        }
        readings += try await bloodPressure(since: since)

        let existing = Set(((try? context.fetch(FetchDescriptor<VitalReading>())) ?? []).compactMap(\.healthKitID))
        var added = 0
        for r in readings where !existing.contains(r.id) {
            let v = VitalReading(date: r.date)
            v.systolic = r.systolic
            v.diastolic = r.diastolic
            v.heartRate = r.heartRate
            v.weightKg = r.weightKg
            v.heightCm = r.heightCm
            v.note = "From Apple Health"
            v.healthKitID = r.id
            context.insert(v)
            added += 1
        }
        try? context.save()
        return added
    }

    private static func samples(of type: HKSampleType, since: Date, limit: Int) async throws -> [HKSample] {
        try await withCheckedThrowingContinuation { continuation in
            let predicate = HKQuery.predicateForSamples(withStart: since, end: nil)
            let sort = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: false)
            let query = HKSampleQuery(sampleType: type, predicate: predicate, limit: limit, sortDescriptors: [sort]) { _, results, error in
                if let error {
                    // No data or no permission: treat as empty rather than failing the whole import.
                    if (error as? HKError)?.code == .errorNoData || (error as? HKError)?.code == .errorAuthorizationDenied {
                        continuation.resume(returning: [])
                    } else {
                        continuation.resume(throwing: error)
                    }
                } else {
                    continuation.resume(returning: results ?? [])
                }
            }
            store.execute(query)
        }
    }

    private static func quantities(_ id: HKQuantityTypeIdentifier, unit: HKUnit, since: Date,
                                   make: (String, Date, Double) -> Reading) async throws -> [Reading] {
        guard let type = HKQuantityType.quantityType(forIdentifier: id) else { return [] }
        // Resting heart rate is daily; weight and height are occasional. 400 covers two years comfortably.
        let results = try await samples(of: type, since: since, limit: 400)
        return results.compactMap { sample in
            guard let q = sample as? HKQuantitySample else { return nil }
            return make(q.uuid.uuidString, q.startDate, q.quantity.doubleValue(for: unit))
        }
    }

    private static func bloodPressure(since: Date) async throws -> [Reading] {
        guard let type = HKCorrelationType.correlationType(forIdentifier: .bloodPressure),
              let sysType = HKQuantityType.quantityType(forIdentifier: .bloodPressureSystolic),
              let diaType = HKQuantityType.quantityType(forIdentifier: .bloodPressureDiastolic) else { return [] }
        let results = try await samples(of: type, since: since, limit: 400)
        let mmHg = HKUnit.millimeterOfMercury()
        return results.compactMap { sample in
            guard let c = sample as? HKCorrelation,
                  let sys = c.objects(for: sysType).first as? HKQuantitySample,
                  let dia = c.objects(for: diaType).first as? HKQuantitySample else { return nil }
            return Reading(id: c.uuid.uuidString, date: c.startDate,
                           systolic: Int(sys.quantity.doubleValue(for: mmHg).rounded()),
                           diastolic: Int(dia.quantity.doubleValue(for: mmHg).rounded()))
        }
    }
}
