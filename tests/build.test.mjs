import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, readFile, writeFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { build, projectRoot, sourceHash, render } from '../scripts/build.mjs';

async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'ingrid-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const path of ['templates', 'locales', 'data', 'public']) await cp(resolve(projectRoot, path), resolve(root, path), { recursive: true });
  return root;
}
async function edit(root, path, mutate) {
  const file = resolve(root, path);
  const value = JSON.parse(await readFile(file, 'utf8'));
  mutate(value);
  await writeFile(file, JSON.stringify(value));
}

test('generates both languages and credits with valid local links and a shared design', async t => {
  const root = await fixture(t);
  const pages = await build(root);
  assert.deepEqual(pages, ['index.html', 'creditos.html', 'es/index.html', 'es/creditos.html']);
  for (const page of pages) {
    const html = await readFile(resolve(root, 'dist', page), 'utf8');
    assert.ok(html.includes(`<html lang="${page.startsWith('es/') ? 'es' : 'pt-BR'}">`));
    assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
    assert.ok(!html.includes('{{'));
    for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (link.startsWith('.')) await access(resolve(root, 'dist', page, '..', link));
    }
  }
  await assert.rejects(access(resolve(root, 'dist/locales')));
  const spanish = await readFile(resolve(root, 'dist/es/index.html'), 'utf8');
  assert.ok(spanish.includes('Tu forma'));
  assert.ok(spanish.includes('../index.html'));
});

for (const [name, path, mutate, expected] of [
  ['missing translation', 'locales/es.json', v => delete v['hero.description'], /missing translation/],
  ['extra translation', 'locales/es.json', v => v.obsolete = 'Old', /obsolete key/],
  ['empty translation', 'locales/es.json', v => v['hero.description'] = ' ', /empty or invalid/],
  ['stale Spanish', 'locales/pt-BR.json', v => v['hero.description'] += ' Mudou.', /review required/],
]) {
  test(`blocks ${name}`, async t => {
    const root = await fixture(t);
    await edit(root, path, mutate);
    await assert.rejects(build(root), expected);
  });
}

test('accepts a reviewed source change and preserves output on a subsequent failure', async t => {
  const root = await fixture(t);
  await edit(root, 'locales/pt-BR.json', v => v['hero.description'] = 'Novo texto');
  await edit(root, 'locales/es.json', v => v['hero.description'] = 'Nuevo texto');
  await edit(root, 'locales/es.review.json', v => v['hero.description'] = sourceHash('Novo texto'));
  await build(root);
  const path = resolve(root, 'dist/es/index.html');
  const before = await readFile(path, 'utf8');
  assert.ok(before.includes('Nuevo texto'));
  await edit(root, 'locales/es.json', v => delete v['hero.description']);
  await assert.rejects(build(root));
  assert.equal(await readFile(path, 'utf8'), before);
});

test('rejects unknown markers and escapes translation content in text and attributes', () => {
  assert.throws(() => render('{{ t.missing }}', {}), /Unknown placeholder/);
  assert.throws(() => render('{{> missing }}', {}), /Unresolved/);
  assert.equal(render('<p title="{{ t.value }}">{{ t.value }}</p>', { 't.value': '<script>"&' }), '<p title="&lt;script&gt;&quot;&amp;">&lt;script&gt;&quot;&amp;</p>');
});
