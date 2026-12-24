import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../src/csv.js';
import { mapFeedRow } from '../src/feed.js';
import { recommend } from '../src/recommend.js';
import { affiliateUrl } from '../src/retailers.js';

const CSV = `Catalog Item Id,Name,Description,Current Price,Original Price,Category,Url,Image Url,Rating,Reviews,Stock Availability
"W1","Kids' Light-Up Scooter, Ages 5-12","Fun ride for kids",44.00,59.00,Toys,https://www.walmart.com/ip/W1,https://i.example/w1.jpg,4.6,6300,In Stock
"W2","Women's Cashmere Scarf","Soft winter scarf",29.00,45.00,Clothing,https://www.walmart.com/ip/W2,,4.4,1300,In Stock
"W3","Chef Knife Set with Block","Kitchen knives",89.99,119.99,Kitchen,https://www.walmart.com/ip/W3,,4.6,7800,Out of Stock
"W4","Broken row",,abc,,,,,,,
`;

test('CSV parser handles quotes and commas', () => {
  const rows = parseCsv('a,b\n"x, y","he said ""hi"""\n');
  assert.deepEqual(rows, [{ a: 'x, y', b: 'he said "hi"' }]);
});

test('feed rows map to products with inferred audience', () => {
  const products = parseCsv(CSV).map((r) => mapFeedRow(r, 'walmart')).filter(Boolean);
  assert.equal(products.length, 3);
  const [scooter, scarf, knives] = products;
  assert.equal(scooter.category, 'toys');
  assert.deepEqual([scooter.ageMin, scooter.ageMax], [3, 12]);
  assert.equal(scooter.listPrice, 59);
  assert.equal(scooter.image, 'https://i.example/w1.jpg');
  assert.deepEqual(scarf.genders, ['female']);
  assert.equal(scarf.category, 'fashion');
  assert.equal(knives.category, 'kitchen');
  assert.ok(knives.interests.includes('cooking'));
  assert.equal(knives.inStock, false);
  // Feed URLs are used for affiliate links.
  assert.match(affiliateUrl(scooter, { WALMART_PUBLISHER_ID: '1', WALMART_AD_ID: '2', WALMART_PROGRAM_ID: '3' }, 's'), /u=https%3A%2F%2Fwww\.walmart\.com%2Fip%2FW1/);
  // And they work with the recommender.
  const { results } = recommend(products, { age: 8, relationship: 'child' }, new Date('2026-12-02T15:00:00Z'));
  assert.equal(results[0].product.id, 'walmart-W1');
});
