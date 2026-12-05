import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadContent, projectRoot, sourceHash } from './build.mjs';

try {
  const keys = process.argv.slice(2);
  if (!keys.length) throw new Error('Specify reviewed keys: npm run translations:review -- hero.description');
  const { pt, es, review } = await loadContent();
  for (const key of keys) {
    if (!Object.hasOwn(pt, key) || !Object.hasOwn(es, key)) throw new Error(`Translation missing: ${key}`);
  }
  for (const key of Object.keys(review)) {
    if (!Object.hasOwn(pt, key)) delete review[key];
  }
  for (const key of keys) review[key] = sourceHash(pt[key]);
  await writeFile(resolve(projectRoot, 'locales/es.review.json'), JSON.stringify(review, null, 2) + '\n');
  console.log(`Spanish translations marked as reviewed: ${keys.join(', ')}`);
} catch (error) { console.error(error.message); process.exitCode = 1; }
