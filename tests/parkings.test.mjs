import assert from 'node:assert/strict';
import test from 'node:test';
import { distanceKm, fromOsm, matches, mergeCertified, nearest, tags, within } from '../src/lib/parkings.ts';

const madrid = { lat: 40.4168, lon: -3.7038 };
const barcelona = { lat: 41.3874, lon: 2.1686 };

test('distanceKm: Madrid–Barcelona en línea recta ≈ 505 km', () => {
  assert.ok(Math.abs(distanceKm(madrid, barcelona) - 505) < 5);
  assert.equal(distanceKm(madrid, madrid), 0);
});

test('fromOsm: pasa los atributos de OSM a datos legibles', () => {
  const p = fromOsm({
    id: 'OSM:n1', source: 'OSM', type: 'truck_parking', point: { lat: 42, lon: -2 }, name: 'Campa',
    attrs: { fee: 'no', supervised: 'yes', 'capacity:hgv': '40', toilets: 'yes' },
  });
  assert.deepEqual(p, {
    id: 'OSM:n1', kind: 'truck_parking', name: 'Campa', lat: 42, lon: -2, source: 'osm',
    paid: false, supervised: true, spaces: 40, toilets: true,
  });
});

test('fromOsm: sin nombre ni atributos, y descarta lo que no es para aparcar', () => {
  assert.deepEqual(fromOsm({ id: 'OSM:n2', source: 'OSM', type: 'services', point: { lat: 1, lon: 2 } }), {
    id: 'OSM:n2', kind: 'services', name: null, lat: 1, lon: 2, source: 'osm',
  });
  assert.equal(fromOsm({ id: 'OSM:n3', source: 'OSM', type: 'fuel_hgv', point: { lat: 1, lon: 2 } }), null);
  // Plazas que no son un número entero positivo: se ignoran, no se inventan.
  const raro = fromOsm({ id: 'OSM:n4', source: 'OSM', type: 'truck_parking', point: { lat: 1, lon: 2 }, attrs: { capacity: 'approx 20' } });
  assert.equal(raro.spaces, undefined);
  // Nombres de una o dos letras («D», «P2») no dicen nada: se tratan como sin nombre.
  assert.equal(fromOsm({ id: 'OSM:n5', source: 'OSM', type: 'truck_parking', point: { lat: 1, lon: 2 }, name: 'D' }).name, null);
});

test('mergeCertified: quita el duplicado de OSM a menos de 300 m de un certificado', () => {
  const cert = { id: 'EU:1', kind: 'certified', name: 'Seguro', lat: 43.32, lon: -1.85, source: 'eu', level: 'Gold' };
  const dup = { id: 'OSM:a', kind: 'truck_parking', name: null, lat: 43.3205, lon: -1.8505, source: 'osm' };
  const far = { id: 'OSM:b', kind: 'truck_parking', name: null, lat: 43.34, lon: -1.85, source: 'osm' };
  assert.deepEqual(mergeCertified([dup, far], [cert]).map((p) => p.id), ['EU:1', 'OSM:b']);
});

test('mergeCertified: los añadidos a mano quitan su duplicado de OSM y ceden ante un certificado', () => {
  const cert = { id: 'EU:1', kind: 'certified', name: 'Seguro', lat: 43.32, lon: -1.85, source: 'eu', level: 'Gold' };
  const sameAsCert = { id: 'WEB:a', kind: 'truck_parking', name: 'Seguro', lat: 43.3201, lon: -1.8501, source: 'web' };
  const manual = { id: 'WEB:b', kind: 'truck_parking', name: 'Campa', lat: 43.36, lon: -1.85, source: 'web' };
  const osmDup = { id: 'OSM:a', kind: 'truck_parking', name: null, lat: 43.3605, lon: -1.8505, source: 'osm' };
  const osmFar = { id: 'OSM:b', kind: 'truck_parking', name: null, lat: 43.4, lon: -1.85, source: 'osm' };
  // Las dos áreas de cada lado de la autovía están a menos de 300 m pero son sitios distintos.
  const osmOtherSide = { id: 'OSM:c', kind: 'services', name: null, lat: 43.4005, lon: -1.85, source: 'osm' };
  assert.deepEqual(
    mergeCertified([osmDup, osmFar, osmOtherSide], [cert], [sameAsCert, manual]).map((p) => p.id),
    ['EU:1', 'WEB:b', 'OSM:b', 'OSM:c'],
  );
});

test('tags: las etiquetas de una ficha, iguales en la página y en «cerca de mí»', () => {
  assert.deepEqual(tags({ kind: 'certified', level: 'Gold', paid: true }), [
    { text: 'Certificado UE · Oro', secure: true },
    { text: 'De pago' },
  ]);
  assert.deepEqual(tags({ kind: 'truck_parking', supervised: true, paid: false, spaces: 80, toilets: true, shower: true }), [
    { text: 'Parking de camiones' },
    { text: 'Vigilado', secure: true },
    { text: 'Gratis' },
    { text: '80 plazas' },
    { text: 'Aseos' },
    { text: 'Duchas' },
  ]);
});

test('matches: filtros de seguro, gratis y áreas de descanso', () => {
  const cert = { kind: 'certified' };
  const vigilado = { kind: 'truck_parking', supervised: true, paid: true };
  const gratis = { kind: 'truck_parking', paid: false };
  const sinDato = { kind: 'services' };
  const descanso = { kind: 'rest_area', paid: false };
  const all = [cert, vigilado, gratis, sinDato, descanso];
  const none = { secure: false, free: false, restAreas: false };
  assert.deepEqual(all.filter((p) => matches(p, none)), [cert, vigilado, gratis, sinDato]);
  assert.deepEqual(all.filter((p) => matches(p, { ...none, secure: true })), [cert, vigilado]);
  // «Gratis» solo cuando se sabe: sin dato no entra.
  assert.deepEqual(all.filter((p) => matches(p, { ...none, free: true, restAreas: true })), [gratis, descanso]);
});

test('within: los del radio, primero los certificados y luego por distancia', () => {
  const list = [
    { id: 'lejos', kind: 'truck_parking', lat: 41.6488, lon: -0.8891 }, // Zaragoza, ~270 km
    { id: 'cerca', kind: 'services', lat: 40.43, lon: -3.70 },
    { id: 'cert', kind: 'certified', lat: 40.6, lon: -3.5 },
  ];
  assert.deepEqual(within(list, madrid, 40).map((x) => x.id), ['cert', 'cerca']);
  assert.ok(within(list, madrid, 40)[1].km < 2);
});

test('within: tras los certificados, los parkings de camiones antes que las áreas, aunque estén más lejos', () => {
  const list = [
    { id: 'area', kind: 'services', lat: 40.43, lon: -3.70 },
    { id: 'parking-lejos', kind: 'truck_parking', lat: 40.6, lon: -3.5 },
    { id: 'parking-cerca', kind: 'truck_parking', lat: 40.45, lon: -3.70 },
    { id: 'cert', kind: 'certified', lat: 40.65, lon: -3.5 },
  ];
  assert.deepEqual(within(list, madrid, 40).map((x) => x.id), ['cert', 'parking-cerca', 'parking-lejos', 'area']);
});

test('nearest: ordena por distancia y corta en n', () => {
  const list = [
    { id: 'bcn', ...barcelona },
    { id: 'mad', ...madrid },
    { id: 'zgz', lat: 41.6488, lon: -0.8891 },
  ];
  const r = nearest(list, madrid, 2);
  assert.deepEqual(r.map((x) => x.id), ['mad', 'zgz']);
  assert.equal(r[0].km, 0);
});
