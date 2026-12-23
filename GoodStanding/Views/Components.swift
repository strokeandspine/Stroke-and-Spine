import SwiftUI
import SwiftData
import PhotosUI
import VisionKit
import QuickLook
import UniformTypeIdentifiers

// MARK: - Status badge

extension RenewalUrgency {
    var color: Color {
        switch self {
        case .expired: .red
        case .critical: .orange
        case .soon: .yellow
        case .ok: .green
        case .missingDate: .gray
        case .noExpiration: .secondary
        }
    }
}

struct CountdownBadge: View {
    var expiresOn: Date?
    var urgency: RenewalUrgency

    var body: some View {
        Text(text)
            .font(.caption.weight(.semibold))
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(urgency.color.opacity(0.18), in: Capsule())
            .foregroundStyle(urgency == .soon ? Color.primary : urgency.color)
    }

    private var text: String {
        switch urgency {
        case .noExpiration: "No expiry"
        case .missingDate: "Add date"
        default: expiresOn.map { Countdown.label(expiresOn: $0) } ?? ""
        }
    }
}

struct CredentialRow: View {
    var credential: Credential

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: credential.kind.systemImage)
                .font(.title3)
                .foregroundStyle(.tint)
                .frame(width: 32)
            VStack(alignment: .leading, spacing: 2) {
                Text(credential.displayTitle).font(.body.weight(.medium))
                HStack(spacing: 6) {
                    if let expires = credential.expiresOn, credential.kind.expires {
                        Text(expires, format: .dateTime.month(.abbreviated).day().year())
                    } else if !credential.number.isEmpty {
                        Text(credential.number)
                    }
                    if !credential.currentDocuments.isEmpty {
                        Label("\(credential.currentDocuments.count)", systemImage: "paperclip")
                            .labelStyle(.titleAndIcon)
                    }
                }
                .font(.caption)
                .foregroundStyle(.secondary)
            }
            Spacer()
            CountdownBadge(expiresOn: credential.expiresOn, urgency: credential.urgency)
        }
        .padding(.vertical, 2)
    }
}

struct CreditProgressBar: View {
    var progress: CMEProgress

    var body: some View {
        ProgressView(value: progress.fraction)
            .tint(progress.isMet ? Color.green : (progress.status == .atRisk || progress.status == .overdue ? Color.orange : Color.accentColor))
    }
}

// MARK: - Adding documents

/// Scan, photo library or Files. Calls back with a new, unsaved document (and its images
/// when there are any, for text recognition).
struct AddDocumentMenu<Label: View>: View {
    var defaultName: String
    var onAdd: (StoredDocument, [UIImage]) -> Void
    @ViewBuilder var label: () -> Label

    @State private var showScanner = false
    @State private var showFiles = false
    @State private var photoItems: [PhotosPickerItem] = []
    @State private var showPhotos = false
    @State private var errorText: String?

    var body: some View {
        Menu {
            if VNDocumentCameraViewController.isSupported {
                Button { showScanner = true } label: { SwiftUI.Label("Scan with camera", systemImage: "doc.viewfinder") }
            }
            Button { showPhotos = true } label: { SwiftUI.Label("Choose photo", systemImage: "photo") }
            Button { showFiles = true } label: { SwiftUI.Label("Import PDF or file", systemImage: "folder") }
        } label: {
            label()
        }
        .sheet(isPresented: $showScanner) {
            DocumentScanner { images in
                showScanner = false
                if let doc = DocumentFactory.make(from: images, name: defaultName) { onAdd(doc, images) }
            } onCancel: {
                showScanner = false
            }
            .ignoresSafeArea()
        }
        .photosPicker(isPresented: $showPhotos, selection: $photoItems, maxSelectionCount: 10, matching: .images)
        .onChange(of: photoItems) { _, items in
            guard !items.isEmpty else { return }
            Task { @MainActor in
                var images: [UIImage] = []
                for item in items {
                    if let data = try? await item.loadTransferable(type: Data.self), let image = UIImage(data: data) {
                        images.append(image)
                    }
                }
                photoItems = []
                if let doc = DocumentFactory.make(from: images, name: defaultName) { onAdd(doc, images) }
            }
        }
        .fileImporter(isPresented: $showFiles, allowedContentTypes: [.pdf, .image]) { result in
            switch result {
            case .success(let url):
                let access = url.startAccessingSecurityScopedResource()
                defer { if access { url.stopAccessingSecurityScopedResource() } }
                guard let data = try? Data(contentsOf: url) else { errorText = "Couldn't read that file."; return }
                let name = url.deletingPathExtension().lastPathComponent
                if UTType(filenameExtension: url.pathExtension)?.conforms(to: .pdf) == true {
                    guard DocumentFactory.isUnlockedPDF(data) else {
                        errorText = "That PDF is password-protected or empty. Save an unlocked copy and import that."
                        return
                    }
                    onAdd(StoredDocument(name: name, data: data, isPDF: true), [])
                } else if let image = UIImage(data: data), let doc = DocumentFactory.make(from: [image], name: name) {
                    onAdd(doc, [image])
                } else {
                    errorText = "That file type isn't supported. Use a PDF or an image."
                }
            case .failure:
                errorText = "Couldn't open that file."
            }
        }
        .alert("Couldn't add document", isPresented: Binding(get: { errorText != nil }, set: { if !$0 { errorText = nil } })) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(errorText ?? "")
        }
    }
}

struct DocumentScanner: UIViewControllerRepresentable {
    var onFinish: ([UIImage]) -> Void
    var onCancel: () -> Void

    func makeUIViewController(context: Context) -> VNDocumentCameraViewController {
        let controller = VNDocumentCameraViewController()
        controller.delegate = context.coordinator
        return controller
    }

    func updateUIViewController(_ controller: VNDocumentCameraViewController, context: Context) {}

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    final class Coordinator: NSObject, VNDocumentCameraViewControllerDelegate {
        let parent: DocumentScanner
        init(_ parent: DocumentScanner) { self.parent = parent }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
            parent.onFinish((0..<scan.pageCount).map { scan.imageOfPage(at: $0) })
        }

        func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
            parent.onCancel()
        }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
            parent.onCancel()
        }
    }
}

// MARK: - Showing documents

struct DocumentThumbnail: View {
    var document: StoredDocument
    @State private var image: UIImage?

    var body: some View {
        VStack(spacing: 4) {
            ZStack {
                RoundedRectangle(cornerRadius: 8).fill(Color(.secondarySystemBackground))
                if let image {
                    Image(uiImage: image).resizable().scaledToFit().clipShape(RoundedRectangle(cornerRadius: 6)).padding(4)
                } else {
                    Image(systemName: document.isPDF ? "doc.richtext" : "photo").font(.title).foregroundStyle(.secondary)
                }
            }
            .frame(width: 88, height: 110)
            Text(document.name).font(.caption2).lineLimit(1).frame(width: 88)
        }
        .task(id: document.id) { image = DocumentFactory.thumbnail(for: document) }
    }
}

/// Horizontal strip of documents; tap to open in Quick Look, long-press to rename, archive or delete.
struct DocumentStrip: View {
    var documents: [StoredDocument]
    var allowArchive = false
    @Environment(\.modelContext) private var context
    @State private var previewURL: URL?
    @State private var renaming: StoredDocument?
    @State private var newName = ""

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 12) {
                ForEach(documents) { document in
                    Button { previewURL = DocumentFactory.temporaryURL(for: document) } label: {
                        DocumentThumbnail(document: document)
                    }
                    .buttonStyle(.plain)
                    .contextMenu {
                        Button { renaming = document; newName = document.name } label: { Label("Rename", systemImage: "pencil") }
                        if allowArchive {
                            Button { document.isArchived.toggle() } label: {
                                Label(document.isArchived ? "Make current" : "Move to previous versions", systemImage: "archivebox")
                            }
                        }
                        Button(role: .destructive) { context.delete(document) } label: { Label("Delete", systemImage: "trash") }
                    }
                }
            }
            .padding(.vertical, 4)
        }
        .quickLookPreview($previewURL)
        .alert("Rename document", isPresented: Binding(get: { renaming != nil }, set: { if !$0 { renaming = nil } })) {
            TextField("Name", text: $newName)
            Button("Save") { renaming?.name = newName.trimmingCharacters(in: .whitespaces); renaming = nil }
            Button("Cancel", role: .cancel) { renaming = nil }
        }
    }
}

/// Documents added in an edit sheet but not saved yet. Tap the x to drop one.
struct PendingDocumentsStrip: View {
    @Binding var documents: [StoredDocument]

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 12) {
                ForEach(documents) { document in
                    DocumentThumbnail(document: document)
                        .overlay(alignment: .topTrailing) {
                            Button { documents.removeAll { $0.id == document.id } } label: {
                                Image(systemName: "xmark.circle.fill")
                                    .symbolRenderingMode(.palette)
                                    .foregroundStyle(.white, .black.opacity(0.6))
                            }
                            .buttonStyle(.borderless)
                            .accessibilityLabel("Remove \(document.name)")
                            .offset(x: 6, y: -6)
                        }
                }
            }
            .padding(.vertical, 6)
        }
    }
}

// MARK: - Misc

struct EmptyStateView: View {
    var systemImage: String
    var title: String
    var message: String

    var body: some View {
        ContentUnavailableView(title, systemImage: systemImage, description: Text(message))
    }
}

/// A date picker for optional dates with an add/remove toggle.
struct OptionalDatePicker: View {
    var title: String
    @Binding var date: Date?
    var defaultDate: Date = Date()

    var body: some View {
        if let value = date {
            HStack {
                DatePicker(title, selection: Binding(get: { value }, set: { date = $0 }), displayedComponents: .date)
                Button { date = nil } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(.secondary) }
                    .buttonStyle(.borderless)
                    .accessibilityLabel("Clear \(title)")
            }
        } else {
            Button { date = defaultDate } label: {
                HStack {
                    Text(title).foregroundStyle(.primary)
                    Spacer()
                    Text("Add").foregroundStyle(.tint)
                }
            }
        }
    }
}

extension Double {
    var creditText: String { CMECalculator.format(self) }
}
