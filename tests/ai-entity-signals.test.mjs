import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

test('publishes an unambiguous identity for AI agents', () => {
  execFileSync('npm', ['run', 'build'], { stdio: 'pipe' });
  const text = readFileSync('dist/client/llms.txt', 'utf8');
  const services = readFileSync('dist/client/es/servicios/index.html', 'utf8');

  assert.match(text, /independent custom software and artificial intelligence studio/i);
  assert.match(text, /Romeo Mikava/i);
  assert.match(text, /Collado Villalba, Madrid, Spain/i);
  assert.match(text, /not related to Geomachine Oy/i);
  assert.match(services, /"disambiguatingDescription":"[^"]*Romeo Mikava/);
  assert.match(services, /"disambiguatingDescription":"[^"]*not related to Geomachine Oy/);
  assert.match(text, /^# GeoMachine$/m);
  assert.match(text, /geomachine\.com/);
  for (const file of ['llms.txt', 'llms-full.txt']) {
    const llms = readFileSync(`dist/client/${file}`, 'utf8');
    for (const slug of ['diseno-web-madrid', 'software-a-medida', 'desarrollo-aplicaciones-web', 'automatizacion-ia', 'mantenimiento-web', 'tienda-online'])
      assert.ok(llms.includes(`https://geomachine.es/es/servicios/${slug}/`), `${file} no lista ${slug}`);
  }
});

test('la marca es «GeoMachine» y el nombre anterior solo queda como alternativo', () => {
  const html = readdirSync('dist/client', { recursive: true }).filter((f) => f.endsWith('.html'));
  assert.ok(html.length > 100);
  for (const f of html) {
    // Único sitio permitido: el alternateName del JSON-LD.
    const page = readFileSync(`dist/client/${f}`, 'utf8').replaceAll('"alternateName":["GeoMachine Developer Group","geomachine.es"]', '');
    assert.ok(!page.includes('Developer Group'), `${f} conserva el nombre anterior`);
  }
  const es = readFileSync('dist/client/es/servicios/index.html', 'utf8');
  assert.match(es, /<title>GeoMachine \| Software a medida e inteligencia artificial<\/title>/);
  assert.match(es, /"@type":"WebSite"[^}]*"name":"GeoMachine"/);
  assert.match(es, /property="og:site_name" content="GeoMachine"/);
});
