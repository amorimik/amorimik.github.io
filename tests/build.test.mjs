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

test('generates both languages, project pages, and credits with valid local links and a shared design', async t => {
  const root = await fixture(t);
  const pages = await build(root);
  assert.deepEqual(pages, ['index.html', 'creditos.html', 'projects/studio/index.html', 'projects/chegar-com-presenca/index.html', 'projects/lavabo-acessivel/index.html', 'projects/crescer-juntos/index.html', 'projects/cozinha-a-vista/index.html', 'projects/romantismo-em-equilibrio/index.html', 'projects/ficar-fez-sentido/index.html', 'es/index.html', 'es/creditos.html', 'es/projects/studio/index.html', 'es/projects/chegar-com-presenca/index.html', 'es/projects/lavabo-acessivel/index.html', 'es/projects/crescer-juntos/index.html', 'es/projects/cozinha-a-vista/index.html', 'es/projects/romantismo-em-equilibrio/index.html', 'es/projects/ficar-fez-sentido/index.html']);
  for (const page of pages) {
    const html = await readFile(resolve(root, 'dist', page), 'utf8');
    assert.ok(html.includes(`<html lang="${page.startsWith('es/') ? 'es' : 'pt-BR'}">`));
    assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
    assert.ok(!html.includes('{{'));
    for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (link.startsWith('.')) await access(resolve(root, 'dist', page, '..', link.split(/[?#]/)[0]));
    }
  }
  await assert.rejects(access(resolve(root, 'dist/locales')));
  const spanish = await readFile(resolve(root, 'dist/es/index.html'), 'utf8');
  assert.ok(spanish.includes('Tu forma'));
  assert.ok(spanish.includes('../index.html'));
  const studio = await readFile(resolve(root, 'dist/projects/studio/index.html'), 'utf8');
  const spanishStudio = await readFile(resolve(root, 'dist/es/projects/studio/index.html'), 'utf8');
  assert.ok(studio.includes('25 M² · LOCAÇÃO POR TEMPORADA'));
  assert.ok(studio.includes('../../assets/favicon.svg'));
  assert.ok(spanishStudio.includes('25 M² · ALQUILER DE TEMPORADA'));
  assert.ok(spanishStudio.includes('../../../assets/favicon.svg'));
  assert.ok(spanishStudio.includes('../../creditos.html'));
  const hall = await readFile(resolve(root, 'dist/projects/chegar-com-presenca/index.html'), 'utf8');
  const spanishHall = await readFile(resolve(root, 'dist/es/projects/chegar-com-presenca/index.html'), 'utf8');
  assert.ok(hall.includes('80 M² · HALL RESIDENCIAL'));
  assert.ok(hall.includes('../../assets/favicon.svg'));
  assert.ok(spanishHall.includes('80 M² · VESTÍBULO RESIDENCIAL'));
  assert.ok(spanishHall.includes('../../../assets/favicon.svg'));
  const lavabo = await readFile(resolve(root, 'dist/projects/lavabo-acessivel/index.html'), 'utf8');
  const spanishLavabo = await readFile(resolve(root, 'dist/es/projects/lavabo-acessivel/index.html'), 'utf8');
  assert.ok(lavabo.includes('6 M² · ÁREA COMUM RESIDENCIAL'));
  assert.ok(lavabo.includes('../../assets/favicon.svg'));
  assert.ok(spanishLavabo.includes('6 M² · ZONA COMÚN RESIDENCIAL'));
  assert.ok(spanishLavabo.includes('../../../assets/favicon.svg'));
  const crescerJuntos = await readFile(resolve(root, 'dist/projects/crescer-juntos/index.html'), 'utf8');
  const spanishCrescerJuntos = await readFile(resolve(root, 'dist/es/projects/crescer-juntos/index.html'), 'utf8');
  assert.ok(crescerJuntos.includes('8,43 M² · QUARTO COMPARTILHADO'));
  assert.ok(crescerJuntos.includes('../../assets/crescer-juntos-before.mp4'));
  assert.ok(spanishCrescerJuntos.includes('8,43 M² · HABITACIÓN COMPARTIDA'));
  assert.ok(spanishCrescerJuntos.includes('../../../assets/crescer-juntos-before.mp4'));
  const cozinhaVista = await readFile(resolve(root, 'dist/projects/cozinha-a-vista/index.html'), 'utf8');
  const spanishCozinhaVista = await readFile(resolve(root, 'dist/es/projects/cozinha-a-vista/index.html'), 'utf8');
  assert.ok(cozinhaVista.includes('COZINHA, ESTAR E SACADA'));
  assert.ok(cozinhaVista.includes('../../assets/cozinha-a-vista-04-alinhada.png'));
  assert.ok(spanishCozinhaVista.includes('COCINA, SALÓN Y BALCÓN'));
  assert.ok(spanishCozinhaVista.includes('../../../assets/cozinha-a-vista-04-alinhada.png'));
  const romantismoEquilibrio = await readFile(resolve(root, 'dist/projects/romantismo-em-equilibrio/index.html'), 'utf8');
  const spanishRomantismoEquilibrio = await readFile(resolve(root, 'dist/es/projects/romantismo-em-equilibrio/index.html'), 'utf8');
  assert.ok(romantismoEquilibrio.includes('QUARTO DE CASAL COMPACTO'));
  assert.ok(romantismoEquilibrio.includes('../../assets/romantismo-em-equilibrio-after-01-alinhada.png'));
  assert.ok(spanishRomantismoEquilibrio.includes('DORMITORIO DE PAREJA COMPACTO'));
  assert.ok(spanishRomantismoEquilibrio.includes('../../../assets/romantismo-em-equilibrio-after-01-alinhada.png'));
  const ficarFezSentido = await readFile(resolve(root, 'dist/projects/ficar-fez-sentido/index.html'), 'utf8');
  const spanishFicarFezSentido = await readFile(resolve(root, 'dist/es/projects/ficar-fez-sentido/index.html'), 'utf8');
  assert.ok(ficarFezSentido.includes('SALA E QUARTO DE CASAL'));
  assert.ok(ficarFezSentido.includes('../../assets/ficar-fez-sentido-after-bedroom-01.jpg'));
  assert.ok(spanishFicarFezSentido.includes('SALÓN Y DORMITORIO DE PAREJA'));
  assert.ok(spanishFicarFezSentido.includes('../../../assets/ficar-fez-sentido-after-bedroom-01.jpg'));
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
