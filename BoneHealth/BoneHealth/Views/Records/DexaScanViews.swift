import SwiftUI
import PhotosUI
import Vision
import VisionKit

/// Reads text from report photos on the device (Apple's Vision framework; nothing is uploaded).
enum ReportTextReader {
    /// Returns one string per printed row, top to bottom, so table rows stay together.
    static func rows(in imageData: Data) async -> [String] {
        guard let image = UIImage(data: imageData), let cgImage = image.cgImage else { return [] }
        let orientation = Self.orientation(image)
        return await withCheckedContinuation { continuation in
            DispatchQueue.global(qos: .userInitiated).async {
                let request = VNRecognizeTextRequest()
                request.recognitionLevel = .accurate
                request.usesLanguageCorrection = false
                let handler = VNImageRequestHandler(cgImage: cgImage, orientation: orientation, options: [:])
                try? handler.perform([request])
                continuation.resume(returning: groupIntoRows(request.results ?? []))
            }
        }
    }

    private static func groupIntoRows(_ observations: [VNRecognizedTextObservation]) -> [String] {
        struct Piece { let text: String; let box: CGRect }
        let pieces = observations.compactMap { o in o.topCandidates(1).first.map { Piece(text: $0.string, box: o.boundingBox) } }
        // Vision's origin is bottom-left, so higher midY is nearer the top of the page.
        let sorted = pieces.sorted { $0.box.midY > $1.box.midY }
        var rows: [[Piece]] = []
        for piece in sorted {
            if let last = rows.last?.first, abs(last.box.midY - piece.box.midY) < max(last.box.height, piece.box.height) * 0.6 {
                rows[rows.count - 1].append(piece)
            } else {
                rows.append([piece])
            }
        }
        return rows.map { $0.sorted { $0.box.minX < $1.box.minX }.map(\.text).joined(separator: " ") }
    }

    private static func orientation(_ image: UIImage) -> CGImagePropertyOrientation {
        switch image.imageOrientation {
        case .up: return .up
        case .down: return .down
        case .left: return .left
        case .right: return .right
        case .upMirrored: return .upMirrored
        case .downMirrored: return .downMirrored
        case .leftMirrored: return .leftMirrored
        case .rightMirrored: return .rightMirrored
        @unknown default: return .up
        }
    }
}

/// "Fill in from a photo" controls for the DEXA form.
struct DexaScanSection: View {
    /// Called with the parsed result and the photos used, so they can also be attached to the report.
    let onResult: (DexaReportParser.Result, [Data]) -> Void

    @State private var pickerItem: PhotosPickerItem?
    @State private var showingCamera = false
    @State private var reading = false
    @State private var message: String?

    var body: some View {
        Section {
            if VNDocumentCameraViewController.isSupported {
                Button { showingCamera = true } label: { Label("Scan the report with the camera", systemImage: "doc.viewfinder") }
            }
            PhotosPicker(selection: $pickerItem, matching: .images) {
                Label("Read numbers from a photo", systemImage: "text.viewfinder")
            }
            if reading {
                HStack { ProgressView(); Text("Reading the report…").foregroundStyle(.secondary) }
            }
            if let message {
                Text(message).font(.callout)
            }
        } header: {
            Text("Fill in from your report")
        } footer: {
            Text("The app reads the results table on your iPhone; nothing is uploaded. Always check every number against your report before saving.")
        }
        .onChange(of: pickerItem) { _, item in
            guard let item else { return }
            Task {
                if let data = try? await item.loadTransferable(type: Data.self) { await read([data]) }
                pickerItem = nil
            }
        }
        .sheet(isPresented: $showingCamera) {
            DocumentCamera { images in
                showingCamera = false
                Task { await read(images) }
            }
            .ignoresSafeArea()
        }
    }

    @MainActor
    private func read(_ images: [Data]) async {
        guard !images.isEmpty else { return }
        reading = true
        message = nil
        var rows: [String] = []
        for data in images { rows += await ReportTextReader.rows(in: data) }
        let result = DexaReportParser.parse(lines: rows)
        reading = false
        if result.isEmpty {
            message = "Couldn't find DEXA results in that picture. Try a straight, well-lit photo of the results table, or type the numbers in."
        } else {
            let count = result.sites.count
            message = "Found \(count) site\(count == 1 ? "" : "s"). Check each number below against your report."
        }
        onResult(result, images)
    }
}

/// VisionKit document scanner (crops and straightens pages automatically).
struct DocumentCamera: UIViewControllerRepresentable {
    let onFinish: ([Data]) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(onFinish: onFinish) }

    func makeUIViewController(context: Context) -> VNDocumentCameraViewController {
        let controller = VNDocumentCameraViewController()
        controller.delegate = context.coordinator
        return controller
    }

    func updateUIViewController(_ controller: VNDocumentCameraViewController, context: Context) {}

    final class Coordinator: NSObject, VNDocumentCameraViewControllerDelegate {
        let onFinish: ([Data]) -> Void
        init(onFinish: @escaping ([Data]) -> Void) { self.onFinish = onFinish }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
            let pages = (0..<scan.pageCount).compactMap { scan.imageOfPage(at: $0).jpegData(compressionQuality: 0.8) }
            onFinish(pages)
        }

        func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) { onFinish([]) }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) { onFinish([]) }
    }
}
