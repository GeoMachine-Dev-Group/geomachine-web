/**
 * Genera src/data/parkings.json: parkings de camiones, áreas de servicio y de
 * descanso de España (OSM) unidos a los certificados de la UE.
 *
 * Uso:
 *   1. En ~/Documentos/WorkSpace/Navegacion:
 *      research/.venv/bin/python scripts/osm_pois.py data/osm/spain-latest.osm.pbf /tmp/osm-es.ndjson
 *   2. Aquí: node scripts/parkings-datos.mjs /tmp/osm-es.ndjson
 *
 * El JSON resultante se sube al repo: Vercel no tiene acceso a los datos de OSM.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fromOsm, mergeCertified } from '../src/lib/parkings.ts';

const [ndjson] = process.argv.slice(2);
if (!ndjson) {
  console.error('Falta la ruta del NDJSON de osm_pois.py');
  process.exit(1);
}

const osm = readFileSync(ndjson, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => fromOsm(JSON.parse(line)))
  .filter(Boolean);
const certified = JSON.parse(readFileSync('src/data/parkings-certificados.json', 'utf8'));
// Añadidos a mano, cada uno con la web del parking o de su red como fuente (url).
const manual = JSON.parse(readFileSync('src/data/parkings-manuales.json', 'utf8'));
const all = mergeCertified(osm, certified, manual);

const out = { generated: new Date().toISOString().slice(0, 10), parkings: all };
writeFileSync('src/data/parkings.json', JSON.stringify(out) + '\n');

const count = {};
for (const p of all) count[p.kind] = (count[p.kind] ?? 0) + 1;
console.log(`src/data/parkings.json: ${all.length} sitios`, count, `(${osm.length + certified.length + manual.length - all.length} repetidos quitados)`);
