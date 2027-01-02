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

test('una página solo en español sale en el menú en español y no en los demás idiomas', () => {
  assert.ok(header(page('/es/servicios/')).includes('/es/servicios/diseno-web-madrid/"'));
  for (const path of ['/ru/uslugi/', '/en/services/', '/ka/momsakhurebebi/']) {
    assert.ok(!page(path).includes('diseno-web-madrid'), `${path} enlaza a una página que no existe en su idioma`);
  }
});

test('las páginas de servicio dicen si el precio es por mes o por hora', () => {
  assert.match(page('/es/servicios/mantenimiento-web/'), /Basic: 25 €\/mes/);
  assert.match(page('/es/servicios/software-a-medida/'), /Bolsa de horas: 22–30 €\/h/);
  assert.match(page('/es/servicios/tienda-online/'), /Tienda online: 1\.200–2\.200 €</);
});

test('el precio que se declara a Google no confunde tarifa por hora o mes con precio total', () => {
  const offer = (slug) => readFileSync(`dist/client/es/servicios/${slug}/index.html`, 'utf8').match(/"offers":(\{"@type":"Offer".*?\}+)/)[1];
  assert.match(offer('software-a-medida'), /"price":2500\b/);
  assert.match(offer('mantenimiento-web'), /"unitCode":"MON"/);
  assert.match(offer('diseno-web-madrid'), /"price":250,"priceCurrency":"EUR"/);
});

test('en español «Soluciones» empieza por los servicios de la zona; en los demás idiomas no cambia', () => {
  const menu = (path) => [...readFileSync(`dist/client/${path}/index.html`, 'utf8').split('<details class="plate__menu"')[1].split('</details>')[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const es = menu('es/servicios');
  assert.equal(es.length, 12);
  assert.equal(es[0], '/es/servicios/diseno-web-madrid/');
  assert.equal(es.at(-1), '/es/servicios/web-turismo-abjasia/');
  assert.match(menu('ru/uslugi')[0], /taksi/);
});
