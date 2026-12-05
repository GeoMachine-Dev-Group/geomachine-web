// Lee dist/client/: hace falta `npm run build` antes (ai-entity-signals.test.mjs lo lanza).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = (path) => readFileSync(`dist/client${path}index.html`, 'utf8');
const header = (html) => html.slice(html.indexOf('<header class="plate"'), html.indexOf('</header>'));

test('el cambio de idioma lleva a la misma página en el otro idioma', () => {
  const h = header(page('/es/servicios/app-taxi/'));
  assert.match(h, /href="\/ru\/uslugi\/prilozhenie-taksi\/" hreflang="ru"/);
  assert.match(h, /href="\/en\/services\/taxi-app\/" hreflang="en"/);
});

test('sin versión en ese idioma, el cambio lleva a su portada', () => {
  // El blog no existe en georgiano.
  assert.match(header(page('/es/blog/')), /href="\/ka\/momsakhurebebi\/" hreflang="ka"/);
});

test('la cabecera lleva las secciones de la web en todas las páginas', () => {
  for (const path of ['/es/servicios/', '/es/blog/', '/ru/uslugi/optimus/', '/ka/momsakhurebebi/']) {
    const h = header(page(path));
    for (const href of ['#catalogo"', '/optimus/"', 'kadrilab/"', '#contacto"']) assert.ok(h.includes(href), `${path} sin ${href}`);
    const drops = [...h.matchAll(/<ul class="plate__drop">(.*?)<\/ul>/gs)].map((m) => m[1]);
    assert.equal(drops.length, 2, `${path}: desplegables de soluciones y productos`);
    for (const d of drops) assert.match(d, /<li><a /, `${path}: desplegable vacío`);
  }
});
