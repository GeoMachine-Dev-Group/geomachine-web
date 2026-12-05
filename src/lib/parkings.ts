/**
 * Parkings para camiones en España: datos de OpenStreetMap (extraídos con el
 * mismo script que usa la app de navegación de camiones, Navegacion/scripts/osm_pois.py)
 * y la lista oficial de la UE de aparcamientos seguros certificados.
 * Lo usan el generador de datos (scripts/parkings-datos.mjs) y la página
 * /es/parking-camiones/. Solo sintaxis de tipos borrable: Node lo importa tal cual.
 */

export type Kind = 'certified' | 'truck_parking' | 'services' | 'rest_area';

export interface Parking {
  id: string;
  kind: Kind;
  name: string | null;
  lat: number;
  lon: number;
  /** web: añadido a mano desde la web del propio parking o de su red (url = esa página). */
  source: 'osm' | 'eu' | 'web';
  paid?: boolean;
  supervised?: boolean;
  spaces?: number;
  toilets?: boolean;
  shower?: boolean;
  /** Solo certificados: nivel UE (Bronze, Silver, Gold, Platinum), dirección y ficha oficial. */
  level?: string;
  address?: string;
  url?: string;
  /** La ubicación de la lista UE no cuadraba con su dirección y se corrigió a partir de ella. */
  approx?: boolean;
}

export interface Point {
  lat: number;
  lon: number;
}

export interface Filters {
  secure: boolean;
  free: boolean;
  restAreas: boolean;
}

interface OsmPoi {
  id: string;
  type: string;
  point: Point;
  name?: string;
  attrs?: Record<string, string>;
}

export const KIND_LABEL: Record<Kind, string> = {
  certified: 'Aparcamiento seguro certificado (UE)',
  truck_parking: 'Parking de camiones',
  services: 'Área de servicio',
  rest_area: 'Área de descanso',
};

export const APPROX_NOTE = 'Ubicación corregida a partir de la dirección: la de la lista oficial no cuadraba.';

/** Un sitio como ParkingFacility de schema.org, para los datos estructurados de las páginas. */
export const parkingFacility = (p: Parking) => ({
  '@type': 'ParkingFacility',
  name: p.name,
  ...(p.address && { address: p.address }),
  geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lon },
  ...(p.url && { sameAs: p.url }),
});

/** Texto del enlace a la fuente de cada sitio (OSM no tiene). */
export const LINK_LABEL: Record<Parking['source'], string> = { eu: 'Ficha oficial', web: 'Más información', osm: '' };

const LEVEL: Record<string, string> = { Bronze: 'Bronce', Silver: 'Plata', Gold: 'Oro', Platinum: 'Platino' };

export interface Tag {
  text: string;
  secure?: boolean;
}

/** Las etiquetas de una ficha: las pintan igual la página (ParkingItem) y el script de «cerca de mí». */
export function tags(p: Pick<Parking, 'kind' | 'level' | 'supervised' | 'paid' | 'spaces' | 'toilets' | 'shower'>): Tag[] {
  const t: Tag[] = [
    p.kind === 'certified'
      ? { text: p.level ? `Certificado UE · ${LEVEL[p.level] ?? p.level}` : 'Certificado UE', secure: true }
      : { text: KIND_LABEL[p.kind] },
  ];
  if (p.supervised) t.push({ text: 'Vigilado', secure: true });
  if (p.paid === false) t.push({ text: 'Gratis' });
  if (p.paid === true) t.push({ text: 'De pago' });
  if (p.spaces) t.push({ text: `${p.spaces} plazas` });
  if (p.toilets) t.push({ text: 'Aseos' });
  if (p.shower) t.push({ text: 'Duchas' });
  return t;
}

export const directionsUrl = (p: Point) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;

const OSM_KINDS = new Set<string>(['truck_parking', 'services', 'rest_area']);
const YES_NO: Record<string, boolean> = { yes: true, no: false };
/** Un parking de OSM a menos de esto de uno certificado es el mismo sitio. */
const SAME_PLACE_KM = 0.3;

export function distanceKm(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function fromOsm(poi: OsmPoi): Parking | null {
  if (!OSM_KINDS.has(poi.type)) return null;
  const a = poi.attrs ?? {};
  const p: Parking = {
    id: poi.id,
    kind: poi.type as Kind,
    // Nombres de una o dos letras («D», «P2») no identifican nada.
    name: poi.name && poi.name.trim().length > 2 ? poi.name : null,
    lat: poi.point.lat,
    lon: poi.point.lon,
    source: 'osm',
  };
  if (a.fee in YES_NO) p.paid = YES_NO[a.fee];
  if (a.supervised in YES_NO) p.supervised = YES_NO[a.supervised];
  const spaces = a['capacity:hgv'] ?? a.capacity;
  if (spaces !== undefined && /^[1-9]\d*$/.test(spaces)) p.spaces = Number(spaces);
  if (a.toilets === 'yes') p.toilets = true;
  if (a.shower === 'yes') p.shower = true;
  return p;
}

/**
 * Une las fuentes sin repetir sitios: manda el certificado, luego lo añadido a mano y por último OSM.
 * OSM no se compara consigo mismo: dos áreas a cada lado de la autovía son sitios distintos.
 */
export function mergeCertified(osm: Parking[], certified: Parking[], manual: Parking[] = []): Parking[] {
  const near = (p: Parking, list: Parking[]) => list.some((k) => distanceKm(p, k) < SAME_PLACE_KM);
  const top = [...certified, ...manual.filter((p) => !near(p, certified))];
  return [...top, ...osm.filter((p) => !near(p, top))];
}

export function matches(p: Pick<Parking, 'kind' | 'paid' | 'supervised'>, f: Filters): boolean {
  if (p.kind === 'rest_area' && !f.restAreas) return false;
  if (f.secure && p.kind !== 'certified' && p.supervised !== true) return false;
  if (f.free && p.paid !== false) return false;
  return true;
}

/** Qué va antes en una zona: lo que busca el camionero es el parking, no el área. */
const ZONE_ORDER: Record<Kind, number> = { certified: 0, truck_parking: 1, services: 2, rest_area: 3 };

/** Los sitios a menos de `km` del centro de una zona: certificados, parkings y áreas; dentro de cada grupo, por distancia. */
export function within<T extends Point & { kind: Kind }>(list: T[], center: Point, km: number): (T & { km: number })[] {
  return nearest(list, center, Infinity)
    .filter((p) => p.km <= km)
    .sort((a, b) => ZONE_ORDER[a.kind] - ZONE_ORDER[b.kind]);
}

export function nearest<T extends Point>(list: T[], origin: Point, n: number): (T & { km: number })[] {
  return list
    .map((p) => ({ ...p, km: distanceKm(origin, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}
