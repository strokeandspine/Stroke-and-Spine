// Turns rows from a retailer's affiliate product feed (Impact, Awin, Amazon
// exports...) into the app's product shape. Feeds don't say who a product
// suits, so age, gender, interests and category are inferred from the text.

import { pick, money } from './csv.js';

const RULES = {
  category: [
    [/gift ?card|e-?gift/i, 'giftcards'],
    [/necklace|earring|bracelet|ring\b|jewel/i, 'jewelry'],
    [/headphone|earbud|speaker|camera|tablet|laptop|watch|charger|tv\b|streaming|kindle|e-?reader|smart/i, 'electronics'],
    [/console|video game|board game|puzzle|card game/i, 'games'],
    [/lego|toy|plush|doll|kids|play ?set|building (set|bricks)/i, 'toys'],
    [/coffee|espresso|knife|cookware|kitchen|air fryer|mug|baking|cookbook|dutch oven/i, 'kitchen'],
    [/skin|serum|makeup|perfume|fragrance|grooming|beard|lotion/i, 'beauty'],
    [/scarf|sweater|slipper|wallet|jacket|socks|hat\b|gloves|handbag/i, 'fashion'],
    [/yoga|fitness|dumbbell|water bottle|camping|hiking|bike|massage/i, 'sports'],
    [/\bbook\b|novel|hardcover|paperback/i, 'books'],
  ],
  interests: {
    tech: /headphone|speaker|smart|tablet|charger|tracker|camera|robot|coding|electronic/i,
    gaming: /game|console|controller|gaming/i,
    cooking: /cook|kitchen|knife|chef|baking|air fryer|recipe|dutch oven|sauce/i,
    coffee: /coffee|espresso|mug|tea\b/i,
    fitness: /fitness|yoga|workout|dumbbell|smartwatch|running/i,
    outdoors: /camp|hik|outdoor|lantern|hammock|tent|fishing/i,
    sports: /sport|ball\b|golf|tennis|bike|scooter/i,
    reading: /book|kindle|e-?reader|novel|journal|notebook/i,
    music: /music|speaker|headphone|guitar|ukulele|vinyl|record player/i,
    art: /art\b|paint|draw|craft|sketch|print|photo/i,
    beauty: /beauty|skin|makeup|serum|fragrance|perfume/i,
    fashion: /fashion|scarf|wallet|watch|jewel|necklace|bag\b/i,
    home: /home|blanket|candle|throw|pillow|frame|decor|plant/i,
    wellness: /wellness|massage|spa|diffuser|weighted|sleep|bath/i,
    travel: /travel|luggage|passport|backpack|tracker|portable/i,
    pets: /\bpet|dog|cat\b|puppy|kitten/i,
  },
};

function ages(text) {
  if (/newborn|baby|infant|0-12 months/i.test(text)) return [0, 2];
  if (/toddler/i.test(text)) return [1, 4];
  if (/kids|children|ages? [3-9]\b|toy\b|plush/i.test(text)) return [3, 12];
  if (/teen/i.test(text)) return [13, 19];
  if (/wine|whisk(e)?y|beer|razor|knife|cocktail|bar set/i.test(text)) return [21, 120];
  return [8, 120];
}

function gender(text) {
  if (/\b(women'?s|for her|ladies)\b/i.test(text)) return ['female'];
  if (/\b(men'?s|for him)\b/i.test(text)) return ['male'];
  return ['any'];
}

const SHIPPING_BY_RETAILER = {
  amazon: ['overnight', 'two_day', 'standard'],
  walmart: ['overnight', 'two_day', 'standard'],
  target: ['same_day', 'two_day', 'standard'],
  bestbuy: ['overnight', 'standard'],
  etsy: ['express', 'standard'],
};

const EMOJI = { electronics: '🔌', kitchen: '🍳', home: '🏠', beauty: '🧴', fashion: '🧣', jewelry: '💎', sports: '🏃', toys: '🧸', games: '🎲', books: '📚', giftcards: '💳' };

export function mapFeedRow(row, retailer) {
  const sku = pick(row, ['sku', 'asin', 'id', 'product id', 'item id', 'aw_product_id', 'catalog item id', 'listing id']);
  const title = pick(row, ['title', 'name', 'product name', 'product_name']);
  const price = money(pick(row, ['sale price', 'price', 'current price', 'search_price', 'display_price', 'current_price']));
  if (!sku || !title || !Number.isFinite(price) || price <= 0) return null;
  const list = money(pick(row, ['list price', 'retail price', 'original price', 'rrp_price', 'msrp', 'regular price', 'base_price']));
  const low30 = money(pick(row, ['lowest price 30 days', 'low30', 'lowest_price_30d']));
  const catText = pick(row, ['category', 'product type', 'merchant_category', 'category_name', 'google product category']);
  const desc = pick(row, ['description', 'short description', 'product description']);
  const text = `${title} ${catText} ${desc}`;
  const category = RULES.category.find(([re]) => re.test(`${title} ${catText}`))?.[1] ?? 'home';
  const interests = Object.entries(RULES.interests).filter(([, re]) => re.test(text)).map(([k]) => k);
  const [ageMin, ageMax] = ages(text);
  const availability = pick(row, ['availability', 'stock availability', 'in stock', 'stock status', 'in_stock', 'stock']).toLowerCase();
  const prime = /^(1|true|yes|prime)$/i.test(pick(row, ['prime', 'is prime', 'prime eligible']));
  let shipping = category === 'giftcards' && /e-?gift|email|digital/i.test(title) ? ['email'] : SHIPPING_BY_RETAILER[retailer] ?? ['standard'];
  if (retailer === 'amazon' && category !== 'giftcards' && !prime) shipping = ['standard'];
  const rating = money(pick(row, ['rating', 'average rating', 'average_rating', 'stars']));
  const reviews = money(pick(row, ['reviews', 'review count', 'reviews_count', 'number of reviews']));
  return {
    id: `${retailer}-${String(sku).replace(/[^\w-]/g, '')}`,
    retailer, sku: String(sku), title, emoji: EMOJI[category] ?? '🎁', category,
    image: pick(row, ['image', 'image url', 'image link', 'merchant_image_url', 'aw_image_url', 'imageurl']) || undefined,
    url: pick(row, ['url', 'product url', 'link', 'merchant_deep_link', 'product_url']) || undefined,
    price,
    listPrice: Number.isFinite(list) && list >= price ? list : price,
    low30: Number.isFinite(low30) ? low30 : null,
    rating: Number.isFinite(rating) ? rating : null,
    reviews: Number.isFinite(reviews) ? reviews : 0,
    ageMin, ageMax, genders: gender(text),
    relationships: ['partner', 'parent', 'child', 'sibling', 'friend', 'coworker', 'grandparent'],
    interests, shipping,
    processingDays: retailer === 'etsy' ? 2 : 0,
    inStock: !/out of stock|^0$|^false$|^no$/.test(availability),
    sample: false,
  };
}
