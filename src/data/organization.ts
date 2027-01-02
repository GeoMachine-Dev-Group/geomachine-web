/**
 * Nodo JSON-LD de la organización — fuente única. Antes existían tres
 * versiones distintas del mismo @id ("https://geomachine.es/#organization"):
 * un bloque estático sin @id repetido en cada página (Base.astro), un
 * ProfessionalService rico solo en las páginas de servicio (Schema.astro),
 * y un Organization mínimo de 4 propiedades solo en el blog
 * (ArticleSchema.astro). Para Google eran tres descripciones distintas de
 * la misma entidad real. Este módulo es el único sitio donde se construye,
 * y Base.astro lo emite una vez por página; el resto de plantillas solo
 * referencian `{ '@id': orgId(site) }`.
 */
import { lines, bundles, DEFAULT_TIER, DEFAULT_CURRENCY } from './catalog';
import { ui, servicesPath, languages, aboutPath, aboutLangFor, type Lang } from '../i18n/ui';

/** Email de contacto: el mismo en el JSON-LD y en la página visible. */
export const CONTACT_EMAIL = 'hola@geomachine.es';

export function orgId(site: string): string {
  return `${site}/#organization`;
}

/** @id estable de Romeo Mikava: fundador de la organización y autor de los
    artículos. Un solo nodo Person para los dos papeles, para que Google y las
    IA entiendan que quien firma el blog es quien está detrás de la marca. */
export function founderId(site: string): string {
  return `${site}/#romeo-mikava`;
}

export function buildFounder(site: string, lang: Lang = 'es') {
  return {
    '@type': 'Person',
    '@id': founderId(site),
    name: 'Romeo Mikava',
    url: `${site}${aboutPath[aboutLangFor(lang)]}`,
    image: `${site}/romeo-mikava.webp`,
    jobTitle: 'Founder & developer',
    worksFor: { '@id': orgId(site) },
    knowsLanguage: ['ka', 'es', 'ru', 'en'],
    sameAs: ['https://www.linkedin.com/in/romeo-mikava/', 'https://github.com/geomachine1'],
  };
}

/** Solo lo que respalda el catálogo (src/data/catalog.ts). Antes incluía React
    y Flutter, que no aparecen en ningún servicio: para Google y para las IA eso
    es una afirmación sin respaldo en la propia web. */
const KNOWS_ABOUT = [
  'Custom Software Development',
  'Web Development',
  'Progressive Web Apps',
  'Backend Architecture',
  'Local Private AI',
  'Retrieval-Augmented Generation',
  'Search Engine Optimization',
  'VPS Infrastructure',
  'Website Maintenance',
  'Astro',
  'TypeScript',
  'Node.js',
  'PostgreSQL',
];

/**
 * Referencias (@id) a las Offer/AggregateOffer que ya define Schema.astro
 * en la página de servicios de cada idioma — no reconstruye precios aquí,
 * solo enlaza por @id para que `makesOffer` no quede vacío fuera de esa
 * página. Debe coincidir con el `@id` que genera `offerForItem`/
 * `offerForBundle` en Schema.astro (`${pageUrl}#${code.toLowerCase()}`).
 */
function makesOfferRefs(site: string, lang: Lang) {
  const base = `${site}${servicesPath[lang]}`;
  const codes = [...lines.flatMap((l) => l.items.map((i) => i.code)), ...bundles.map((b) => b.code)];
  return codes.map((code) => ({ '@id': `${base}#${code.toLowerCase()}` }));
}

export function buildOrganization(site: string, lang: Lang) {
  const t = ui[lang];
  const allEur = lines.flatMap((l) => l.items.flatMap((i) => i[DEFAULT_TIER][DEFAULT_CURRENCY]));
  const priceRange = `${Math.min(...allEur)}–${Math.max(...allEur)} €`;

  return {
    '@type': 'ProfessionalService',
    '@id': orgId(site),
    name: t.company,
    /** Nombre hasta enero de 2027: así buscadores e IA saben que es la misma entidad. */
    alternateName: ['GeoMachine Developer Group', 'geomachine.es'],
    url: site,
    /** Evita que buscadores y asistentes confundan el estudio con la marca
        finlandesa de maquinaria de perforación que usa el mismo nombre. */
    disambiguatingDescription:
      'Independent custom software and artificial intelligence studio founded by Romeo Mikava and based in Collado Villalba, Madrid, Spain; not related to Geomachine Oy, the Finnish drilling-rig manufacturer, nor to geomachine.com, the geospatial data platform.',
    /** Google pide un logo de al menos 112×112; favicon.png es de 32×32. */
    logo: `${site}/icon-512.png`,
    description: t.metaDescription,
    priceRange,
    /** Misma zona que la ficha de Google (Comunidad de Madrid y España, con
        la dirección oculta) más los mercados donde hay trabajo entregado:
        Abjasia (abhazservis, ГаграЛЁТ, el taxi) y Georgia (KADRI LAB). */
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Comunidad de Madrid' },
      { '@type': 'Country', name: 'Spain' },
      { '@type': 'Place', name: 'Abkhazia' },
      { '@type': 'Country', name: 'Georgia' },
      { '@type': 'Country', name: 'Russia' },
    ],
    availableLanguage: Object.entries(languages).map(([code, name]) => ({
      '@type': 'Language',
      alternateName: code,
      name,
    })),
    email: CONTACT_EMAIL,
    telephone: '+34620811739',
    /** La persona detrás de la marca. Es lo que separa a esta empresa de las
        otras dos que se llaman GeoMachine (la finlandesa de perforación y la
        plataforma británica de mapas), y lo que respalda la promesa del hero:
        quien atiende es quien escribe el código. */
    founder: buildFounder(site, lang),
    image: `${site}/og/og-${lang}.png`,
    sameAs: [
      /** Ficha de Google (Perfil de Empresa). Une la web y la ficha como la
          misma entidad ante Google y ante las IA. */
      'https://maps.google.com/?cid=16680236263507742665',
      'https://t.me/geomachine',
      'https://wa.me/34620811739',
      'https://github.com/GeoMachine-Dev-Group',
    ],
    knowsAbout: KNOWS_ABOUT,
    makesOffer: makesOfferRefs(site, lang),
  };
}

export function websiteId(site: string): string {
  return `${site}/#website`;
}

/**
 * Nodo WebSite: es lo que Google usa para el nombre del sitio que enseña en
 * los resultados. Sin él, Google lo deduce del título y la búsqueda de
 * «geomachine» mezcla esta web con las otras dos GeoMachine. Desde enero de
 * 2027 la marca es «GeoMachine» a secas (DECISIONS.md); el nombre anterior
 * queda como alternativo.
 */
export function buildWebSite(site: string) {
  return {
    '@type': 'WebSite',
    '@id': websiteId(site),
    url: `${site}/`,
    name: 'GeoMachine',
    alternateName: ['GeoMachine Developer Group', 'geomachine.es'],
    inLanguage: Object.keys(languages),
    publisher: { '@id': orgId(site) },
  };
}
