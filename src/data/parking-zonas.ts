/**
 * Zonas de /es/parking-camiones/<slug>/: solo donde hay búsquedas medidas (registro de
 * OpenSEO, 05-dic-2026) y datos suficientes para que la página no salga vacía.
 * Un sitio pertenece a la zona si está a menos de `km` del centro.
 * Fuera por ahora (pocos datos): Alcázar de San Juan, Almería, Huesca, Sevilla.
 */
import type { Point } from '../lib/parkings';

export interface ParkingZone {
  slug: string;
  /** Para el título: «Parking de camiones en <name>». */
  name: string;
  /** Desde dónde se miden las distancias: «a 12 km de <from>». */
  from: string;
  center: Point;
  km: number;
  /** Solo geografía: los certificados y los parkings que hay los cuenta la página con los datos. */
  intro: string;
}

export const zones: ParkingZone[] = [
  {
    slug: 'gipuzkoa-irun',
    name: 'Gipuzkoa: Irún, Oiartzun y Astigarraga',
    from: 'Oiartzun',
    center: { lat: 43.32, lon: -1.85 },
    km: 25,
    intro:
      'Por Irún y la AP-8/AP-1 pasan los camiones entre España y Francia.',
  },
  {
    slug: 'alava-vitoria',
    name: 'Álava: Vitoria, Júndiz y la A-1',
    from: 'Vitoria-Gasteiz',
    center: { lat: 42.85, lon: -2.67 },
    km: 40,
    intro:
      'Álava está en el eje de la A-1 y la AP-1 entre la frontera francesa y Burgos, con el polígono de Júndiz (Vitoria) y la plataforma logística de Arasur, junto a Miranda de Ebro.',
  },
  {
    slug: 'barcelona',
    name: 'Barcelona y la AP-7',
    from: 'Barcelona',
    center: { lat: 41.45, lon: 2.05 },
    km: 40,
    intro:
      'Alrededor de Barcelona se juntan la AP-7, la A-2 y el tráfico del puerto, con los polígonos del Vallès y del Llobregat.',
  },
  {
    slug: 'la-jonquera',
    name: 'La Jonquera, frontera de la AP-7',
    from: 'La Jonquera',
    center: { lat: 42.4, lon: 2.88 },
    km: 25,
    intro:
      'La Jonquera es el paso de la AP-7 hacia Francia y uno de los sitios de España con más aparcamientos seguros juntos.',
  },
  {
    slug: 'valencia',
    name: 'Valencia',
    from: 'Valencia',
    center: { lat: 39.47, lon: -0.38 },
    km: 40,
    intro:
      'En Valencia se cruzan el puerto, la A-3 hacia Madrid y la A-7 y la AP-7 del corredor mediterráneo.',
  },
  {
    slug: 'madrid',
    name: 'Madrid',
    from: 'Madrid',
    center: { lat: 40.42, lon: -3.6 },
    km: 45,
    intro:
      'Madrid es el cruce de las radiales A-1 a A-6 con la M-40 y la M-50, con zonas logísticas como Coslada, Mercamadrid, Getafe y el corredor de la A-2.',
  },
];
