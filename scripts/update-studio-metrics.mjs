import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = resolve(root, 'data/site.json');

function readMetrics(html) {
  // Match the overall listing score, whose sentence ends after "5 stars".
  // Category scores continue with text such as "for cleanliness" and are ignored.
  const rating = html.match(/Pontua(?:ç|c)(?:ão|ao):\s*([0-5](?:[,.][0-9]+)?)\s+de 5 estrelas\./i)?.[1];
  const reviews = html.match(/([0-9]+)\s*avalia(?:ç|c)(?:ões|oes)/i)?.[1];
  if (!rating && !reviews) return null;

  return { rating: rating?.replace('.', ','), reviews };
}

const data = JSON.parse(await readFile(dataPath, 'utf8'));

try {
  const response = await fetch(data.studioAirbnbUrl, {
    headers: { 'user-agent': 'Ingrid-Amorim-Portfolio-Metrics/1.0' },
  });
  if (!response.ok) throw new Error(`Airbnb returned ${response.status}`);

  const metrics = readMetrics(await response.text());
  if (!metrics) throw new Error('Airbnb rating was not found');

  if ((metrics.rating && data.studioRating !== metrics.rating) || (metrics.reviews && data.studioReviewCount !== metrics.reviews)) {
    if (metrics.rating) data.studioRating = metrics.rating;
    if (metrics.reviews) data.studioReviewCount = metrics.reviews;
    await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
  }
  console.log(`Studio Airbnb metrics: ${metrics.rating ?? data.studioRating} / ${metrics.reviews ?? data.studioReviewCount} reviews`);
} catch (error) {
  console.warn(`Studio Airbnb metrics unavailable; using saved values ${data.studioRating} / ${data.studioReviewCount}. (${error.message})`);
}
