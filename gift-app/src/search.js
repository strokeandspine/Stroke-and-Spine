// Keyword search over the catalog. Every word must match the title,
// category, interests or retailer; title matches rank highest.

const SYNONYMS = {
  headphone: 'headphones', earbuds: 'headphones', coffee: 'coffee', espresso: 'coffee',
  kid: 'toys', kids: 'toys', toy: 'toys', game: 'games', gaming: 'gaming', book: 'books',
  cook: 'cooking', kitchen: 'kitchen', baking: 'cooking', camping: 'outdoors', hike: 'outdoors',
  hiking: 'outdoors', gym: 'fitness', workout: 'fitness', makeup: 'beauty', skincare: 'beauty',
  card: 'giftcards', 'gift card': 'giftcards', giftcard: 'giftcards', dog: 'pets', cat: 'pets',
};

const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 1);

export function search(products, q, { maxPrice = Infinity, limit = 40 } = {}) {
  const terms = words(q);
  if (!terms.length) return [];
  return products
    .filter((p) => p.inStock && p.price <= maxPrice)
    .map((p) => {
      const title = p.title.toLowerCase();
      const meta = [p.category, p.retailer, ...(p.interests ?? [])].join(' ');
      let score = 0;
      for (const t of terms) {
        const syn = SYNONYMS[t];
        if (title.includes(t)) score += 10;
        else if (meta.includes(t) || (syn && (title.includes(syn) || meta.includes(syn)))) score += 5;
        else if (t.endsWith('s') && title.includes(t.slice(0, -1))) score += 8;
        else return null;
      }
      return { product: p, score: score + (p.rating ?? 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.product);
}
