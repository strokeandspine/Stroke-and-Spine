import SwiftUI

struct LearnHomeView: View {
    @State private var query = ""

    private var results: [Article] { EducationLibrary.search(query) }

    var body: some View {
        List {
            if query.trimmingCharacters(in: .whitespaces).isEmpty {
                Section {
                    let tip = EducationLibrary.tip(for: Date())
                    NavigationLink { ArticleView(article: tip) } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Label("Tip of the day", systemImage: "lightbulb").font(.caption.bold()).foregroundStyle(.secondary)
                            Text(tip.keyPoint)
                        }
                        .padding(.vertical, 4)
                    }
                }
                ForEach(ArticleCategory.allCases) { category in
                    Section {
                        ForEach(EducationLibrary.articles(in: category)) { article in
                            NavigationLink { ArticleView(article: article) } label: { ArticleRow(article: article) }
                        }
                    } header: {
                        Label(category.title, systemImage: category.systemImage)
                    }
                }
            } else {
                Section {
                    if results.isEmpty {
                        Text("No articles match \"\(query)\".").foregroundStyle(.secondary)
                    }
                    ForEach(results) { article in
                        NavigationLink { ArticleView(article: article) } label: { ArticleRow(article: article) }
                    }
                }
            }
            Section {
                Text(EducationLibrary.version).font(.caption).foregroundStyle(.secondary)
            }
        }
        .searchable(text: $query, prompt: "Search articles")
        .navigationTitle("Learn")
    }
}

private struct ArticleRow: View {
    let article: Article

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(article.title)
            Text("\(article.minutes) min read · \(article.summary)")
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(2)
        }
    }
}

struct ArticleView: View {
    let article: Article

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Label(article.category.title, systemImage: article.category.systemImage)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Text(article.summary).font(.title3)
                Card {
                    Label("Key point", systemImage: "lightbulb").font(.headline)
                    Text(article.keyPoint)
                }
                ForEach(article.sections, id: \.self) { section in
                    VStack(alignment: .leading, spacing: 6) {
                        Text(section.heading).font(.headline)
                        Text(section.body)
                    }
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text("Sources").font(.caption.bold())
                    ForEach(article.sources, id: \.self) { source in
                        Text(source).font(.caption)
                    }
                    Text("General information only, not medical advice. Talk to your clinician about your own situation.")
                        .font(.caption)
                        .padding(.top, 4)
                }
                .foregroundStyle(.secondary)
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
        .navigationTitle(article.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}
