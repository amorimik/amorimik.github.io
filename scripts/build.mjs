import { readFile, mkdir, rm, cp, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const sourceHash = value => createHash('sha256').update(value).digest('hex');
const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function validateStrings(values, label) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error(`${label}: expected an object`);
  for (const [key, value] of Object.entries(values)) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`${label}: empty or invalid value for ${key}`);
  }
}

export async function loadContent(root = projectRoot) {
  const [pt, es, review, data] = await Promise.all([
    readJson(resolve(root, 'locales/pt-BR.json')),
    readJson(resolve(root, 'locales/es.json')),
    readJson(resolve(root, 'locales/es.review.json')),
    readJson(resolve(root, 'data/site.json')),
  ]);
  validateStrings(pt, 'pt-BR');
  validateStrings(es, 'es');
  validateStrings(data, 'site');
  return { pt, es, review, data };
}

export function validateTranslations({ pt, es, review }) {
  for (const key of Object.keys(pt)) {
    if (!Object.hasOwn(es, key)) throw new Error(`es: missing translation ${key}`);
    if (review[key] !== sourceHash(pt[key])) throw new Error(`es: review required for ${key}. Update the translation, then run npm run translations:review -- ${key}`);
  }
  for (const key of [...Object.keys(es), ...Object.keys(review)]) {
    if (!Object.hasOwn(pt, key)) throw new Error(`es: obsolete key ${key}`);
  }
}

export function render(template, values) {
  const output = template.replace(/{{\s*([\w.]+)\s*}}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Unknown placeholder: ${key}`);
    return escapeHtml(values[key]);
  });
  if (output.includes('{{') || output.includes('}}')) throw new Error('Unresolved template marker');
  return output;
}

export async function build(root = projectRoot) {
  const content = await loadContent(root);
  validateTranslations(content);
  const partial = await readFile(resolve(root, 'templates/partials/language-switch.html'), 'utf8');
  const pages = [
    { template: 'index.html', ptPath: 'index.html', esPath: 'es/index.html' },
    { template: 'creditos.html', ptPath: 'creditos.html', esPath: 'es/creditos.html' },
    { template: 'project.html', ptPath: 'projects/studio/index.html', esPath: 'es/projects/studio/index.html' },
    { template: 'hall.html', ptPath: 'projects/chegar-com-presenca/index.html', esPath: 'es/projects/chegar-com-presenca/index.html' },
    { template: 'lavabo.html', ptPath: 'projects/lavabo-acessivel/index.html', esPath: 'es/projects/lavabo-acessivel/index.html' },
    { template: 'crescer-juntos.html', ptPath: 'projects/crescer-juntos/index.html', esPath: 'es/projects/crescer-juntos/index.html' },
    { template: 'cozinha-a-vista.html', ptPath: 'projects/cozinha-a-vista/index.html', esPath: 'es/projects/cozinha-a-vista/index.html' },
    { template: 'romantismo-em-equilibrio.html', ptPath: 'projects/romantismo-em-equilibrio/index.html', esPath: 'es/projects/romantismo-em-equilibrio/index.html' },
    { template: 'ficar-fez-sentido.html', ptPath: 'projects/ficar-fez-sentido/index.html', esPath: 'es/projects/ficar-fez-sentido/index.html' },
  ];
  const templates = await Promise.all(pages.map(page => readFile(resolve(root, 'templates', page.template), 'utf8')));
  const usedKeys = new Set(Array.from(templates.join('\n').matchAll(/{{\s*t\.([\w.]+)\s*}}/g), match => match[1]));
  for (const key of Object.keys(content.pt)) {
    if (!usedKeys.has(key)) throw new Error(`Unused translation: ${key}`);
  }
  // Render everything before replacing the last successful build.
  const outputs = [];
  const styleVersion = createHash('sha256')
    .update(await readFile(resolve(root, 'public/styles.css')))
    .digest('hex').slice(0, 12);
  for (const lang of ['pt-BR', 'es']) {
    const spanish = lang === 'es';
    for (const [index, page] of pages.entries()) {
      const path = spanish ? page.esPath : page.ptPath;
      const otherPath = spanish ? page.ptPath : page.esPath;
      const from = dirname(path);
      const relativePath = target => {
        const value = relative(from, target);
        return value.startsWith('.') ? value : `./${value}`;
      };
      const values = {
        lang,
        styleVersion,
        assetPrefix: from === '.' ? './' : `${from.split('/').map(() => '..').join('/')}/`,
        homeHref: relativePath(spanish ? 'es/index.html' : 'index.html'),
        creditsHref: relativePath(spanish ? 'es/creditos.html' : 'creditos.html'),
        ptHref: relativePath(page.ptPath),
        esHref: relativePath(page.esPath),
        ptCurrent: spanish ? 'false' : 'page', esCurrent: spanish ? 'page' : 'false',
        ...Object.fromEntries(Object.entries(spanish ? content.es : content.pt).map(([k, v]) => [`t.${k}`, v])),
        ...Object.fromEntries(Object.entries(content.data).map(([k, v]) => [`data.${k}`, v])),
      };
      const html = render(templates[index].replaceAll('{{> language-switch }}', partial), values);
      outputs.push({ path, html });
    }
  }
  const dist = resolve(root, 'dist');
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(resolve(root, 'public'), dist, { recursive: true });
  for (const output of outputs) {
    const path = resolve(dist, output.path);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, output.html);
  }
  return outputs.map(output => output.path);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(`Generated: ${(await build()).join(', ')}`); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
