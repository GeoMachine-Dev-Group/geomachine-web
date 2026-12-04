/**
 * Trabajos y proyectos: fuente única para el portafolio (PortfolioPage.astro)
 * y el bloque «Trabajos» de «Sobre mí» (AboutPage.astro).
 *
 * Solo lleva lo que ya consta publicado en el sitio (páginas de caso, blog,
 * catálogo y «Sobre mí»): nada de cifras, clientes ni estados inventados.
 * Un proyecto nuevo entra aquí cuando Romeo confirma qué es, de quién es y en
 * qué estado está; sin imagen real, la ficha sale sin imagen (no hay relleno).
 *
 * Idiomas: es, ru y en, como «Sobre mí». En ka se enlaza la versión inglesa.
 */
import { blogPath, kadriLabCasePath, taxiAppPath, privateAiPath, type AboutLang } from '../i18n/ui';

/** lab = experimentos y herramientas propias que no se venden como producto. */
export type ProjectRelation = 'client' | 'own' | 'lab';
/** delivered = entregado a un cliente; live = propio y publicado; inUse = propio,
    en uso diario pero sin nada público que abrir; pilot y dev, lo que dicen. */
export type ProjectStatus = 'delivered' | 'live' | 'inUse' | 'pilot' | 'dev';
export type ProjectTag = 'web' | 'app' | 'ai';

export interface Project {
  id: string;
  name: string;
  relation: ProjectRelation;
  status: ProjectStatus;
  tags: ProjectTag[];
  /** Qué es, en una frase. Sin la coletilla de relación ni estado: esas van aparte. */
  summary: Record<AboutLang, string>;
  /** Página propia en este sitio (caso, blog o servicio), si existe en ese idioma. */
  caseHref: Partial<Record<AboutLang, string>>;
  /** Web pública del proyecto, si se enlaza. */
  siteUrl?: string;
  image?: { src: string; width: number; height: number; alt: Record<AboutLang, string> };
  /** Frase de oferta solo para el portafolio: qué de esto se le puede hacer a un cliente.
      El enlace es caseHref. No sale en «Sobre mí». */
  offer?: Record<AboutLang, string>;
  /** false = solo en el portafolio, no en la lista «Trabajos» de «Sobre mí». */
  inAbout?: boolean;
}

export const relationLabel: Record<ProjectRelation, Record<AboutLang, string>> = {
  client: { es: 'Cliente', ru: 'Клиент', en: 'Client' },
  own: { es: 'Proyecto propio', ru: 'Собственный проект', en: 'Own project' },
  lab: { es: 'Laboratorio', ru: 'Лаборатория', en: 'Lab' },
};

export const statusLabel: Record<ProjectStatus, Record<AboutLang, string>> = {
  delivered: { es: 'Entregado', ru: 'Сдано', en: 'Delivered' },
  live: { es: 'Publicado', ru: 'Опубликован', en: 'Live' },
  inUse: { es: 'En uso propio', ru: 'Использую сам', en: 'In daily use' },
  pilot: { es: 'En piloto', ru: 'На пилоте', en: 'In pilot' },
  dev: { es: 'En desarrollo', ru: 'В разработке', en: 'In development' },
};

export const tagLabel: Record<ProjectTag, Record<AboutLang, string>> = {
  web: { es: 'Web', ru: 'Сайт', en: 'Web' },
  app: { es: 'App', ru: 'Приложение', en: 'App' },
  ai: { es: 'IA', ru: 'ИИ', en: 'AI' },
};

/** Casos de gagraservis y abhazservis: artículos del blog, solo en es y ru. */
const BLOG_CASES: Partial<Record<AboutLang, { gagra: string; abhaz: string }>> = {
  es: { gagra: 'gagraservis-caso-real', abhaz: 'abhazservis-caso-real' },
  ru: { gagra: 'gagraservis-realnyy-keys', abhaz: 'abhazservis-realnyy-keys' },
};
const blogCase = (lang: AboutLang, key: 'gagra' | 'abhaz') => {
  const slug = BLOG_CASES[lang]?.[key];
  return slug ? `${blogPath[lang]}${slug}/` : undefined;
};

export const projects: Project[] = [
  {
    id: 'gagra',
    name: 'ГаграЛЁТ · gagraservis',
    relation: 'client',
    status: 'delivered',
    tags: ['web'],
    summary: {
      es: 'Taxi y excursiones en Gagra (Abjasia).',
      ru: 'Такси и экскурсии в Гагре (Абхазия).',
      en: 'Taxi and tours in Gagra (Abkhazia).',
    },
    caseHref: { es: blogCase('es', 'gagra'), ru: blogCase('ru', 'gagra') },
    image: {
      src: '/images/casos/gagralet-desktop.webp',
      width: 1440,
      height: 900,
      alt: {
        es: 'Portada de gagraservis.ru en escritorio',
        ru: 'Главная страница gagraservis.ru на компьютере',
        en: 'gagraservis.ru home page on desktop',
      },
    },
  },
  {
    id: 'kadrilab',
    name: 'KADRI LAB · kadrilab.com',
    relation: 'client',
    status: 'delivered',
    tags: ['web'],
    summary: {
      es: 'Estudio de foto y vídeo de Tbilisi.',
      ru: 'Фото- и видеостудия из Тбилиси.',
      en: 'Photo and video studio in Tbilisi.',
    },
    caseHref: { es: kadriLabCasePath.es, ru: kadriLabCasePath.ru, en: kadriLabCasePath.en },
    image: {
      src: '/images/casos/kadrilab-en-desktop.webp',
      width: 1440,
      height: 900,
      alt: {
        es: 'Portada de kadrilab.com en escritorio',
        ru: 'Главная страница kadrilab.com на компьютере',
        en: 'kadrilab.com home page on desktop',
      },
    },
  },
  {
    id: 'abhaz',
    name: 'abhazservis.com',
    relation: 'own',
    status: 'live',
    tags: ['web'],
    summary: {
      es: 'Directorio de negocios de Abjasia.',
      ru: 'Каталог бизнесов Абхазии.',
      en: 'Business directory for Abkhazia.',
    },
    caseHref: { es: blogCase('es', 'abhaz'), ru: blogCase('ru', 'abhaz') },
    siteUrl: 'https://abhazservis.com/',
  },
  {
    id: 'taxi',
    name: 'Abhazservis Taxi',
    relation: 'own',
    status: 'dev',
    tags: ['app'],
    summary: {
      es: 'Plataforma de taxi para Abjasia: app del conductor, app del pasajero y despacho en tiempo real.',
      ru: 'Платформа такси для Абхазии: приложение водителя, приложение пассажира и диспетчерская в реальном времени.',
      en: 'Taxi platform for Abkhazia: driver app, passenger app and real-time dispatch.',
    },
    caseHref: { es: taxiAppPath.es, ru: taxiAppPath.ru, en: taxiAppPath.en },
    // La oferta ya existe en TaxiAppPage («lo mismo, para tu ciudad»): servidor,
    // app del conductor, app del pasajero y panel (uber-mvp), funcionando en producción.
    offer: {
      es: 'El servidor y las dos apps ya funcionan: te los adapto a tu ciudad y a tu forma de cobrar.',
      ru: 'Сервер и оба приложения уже работают: адаптирую их под ваш город и вашу схему оплаты.',
      en: 'The server and both apps already work: I adapt them to your city and the way you charge.',
    },
  },
  {
    id: 'accounts',
    name: 'GeoMachine Accounts',
    relation: 'own',
    status: 'live',
    tags: ['app'],
    summary: {
      es: 'App de escritorio de contabilidad.',
      ru: 'Десктопное приложение для учёта.',
      en: 'Desktop bookkeeping app.',
    },
    caseHref: {
      es: '/es/servicios/app-cuentas/',
      ru: '/ru/uslugi/app-accounts/',
      en: '/en/services/app-accounts/',
    },
  },
  {
    id: 'optimus',
    name: 'Optimus',
    relation: 'own',
    status: 'pilot',
    tags: ['app', 'ai'],
    summary: {
      es: 'Navegador Android para camioneros: ruta según alto, peso, ejes y ADR en toda la UE, con copiloto de IA por voz.',
      ru: 'Android-навигатор для дальнобойщиков: маршрут с учётом высоты, веса, осей и ADR по всему ЕС, с голосовым ИИ-помощником.',
      en: 'Android navigator for truck drivers: routes by height, weight, axles and ADR across the EU, with a voice AI co-pilot.',
    },
    caseHref: {
      es: '/es/servicios/optimus/',
      ru: '/ru/uslugi/optimus/',
      en: '/en/services/optimus/',
    },
    image: {
      src: '/optimus/og-optimus.png',
      width: 1200,
      height: 630,
      alt: {
        es: 'Portada de Optimus, navegador para camioneros',
        ru: 'Обложка Optimus, навигатора для дальнобойщиков',
        en: 'Optimus cover, navigator for truck drivers',
      },
    },
  },
  {
    // Datos de PrivateAiPage.astro y del blog (medido el 2026-11-30). No hay
    // cliente entregado de IA privada: por eso va como propio y «en uso propio».
    id: 'private-ai',
    name: 'IA privada en mi equipo',
    relation: 'own',
    status: 'inUse',
    tags: ['ai'],
    summary: {
      es: 'Un Qwen3 de 14B en una tarjeta AMD de 16 GB responde sobre las 558 notas de todos mis proyectos, sin que nada salga de la máquina.',
      ru: 'Qwen3 на 14B на видеокарте AMD 16 ГБ отвечает по 558 заметкам всех моих проектов, и ничего не уходит за пределы компьютера.',
      en: 'A 14B Qwen3 on a 16 GB AMD card answers questions about the 558 notes from all my projects, with nothing leaving the machine.',
    },
    caseHref: { es: privateAiPath.es, ru: privateAiPath.ru, en: privateAiPath.en },
    inAbout: false,
  },
  {
    // Datos de su AGENTS.md (2 dic 2026): cinco juegos; verificados regalos reales
    // y la emisión en OBS (2,5 h); sin verificar la emisión real a TikTok. Repo privado: sin enlace.
    id: 'live-arena',
    name: 'Tiktok Live Arena',
    relation: 'own',
    status: 'dev',
    tags: ['app'],
    summary: {
      es: 'Juegos 3D para directos de TikTok en los que el público juega desde el chat con comentarios, likes y regalos. Cinco juegos, probados en OBS y con regalos reales; aún sin emitir en TikTok.',
      ru: '3D-игры для прямых эфиров TikTok: зрители играют прямо из чата комментариями, лайками и подарками. Пять игр, проверены в OBS и с реальными подарками; в TikTok ещё не выходили.',
      en: '3D games for TikTok LIVE where viewers play from the chat with comments, likes and gifts. Five games, tested in OBS and with real gifts; not yet streamed on TikTok.',
    },
    caseHref: {},
    inAbout: false,
  },
  {
    // Datos de su README (versión 0.46, se instala con instalar.sh).
    id: 'mezclas',
    name: 'Mezclas',
    relation: 'own',
    status: 'inUse',
    tags: ['app', 'ai'],
    summary: {
      es: 'Consola de DJ en el navegador: dos platos, mezcla automática por género y BPM, y «Mezcla IA», que separa voces, batería y bajo para montar la mezcla.',
      ru: 'DJ-пульт в браузере: две деки, автоматическое сведение по жанру и BPM и «ИИ-микс», который разделяет вокал, ударные и бас и собирает микс.',
      en: 'A DJ console in the browser: two decks, automatic mixing by genre and BPM, and "AI Mix", which splits vocals, drums and bass to build the mix.',
    },
    caseHref: {},
    inAbout: false,
  },
  {
    // Datos de su AGENTS.md: Core en Node + HUD Electron; Whisper (STT) y Piper (TTS). Uso personal.
    id: 'jarvis',
    name: 'Jarvis',
    relation: 'lab',
    status: 'dev',
    tags: ['ai'],
    summary: {
      es: 'Asistente de voz que corre en mi equipo: entiende con Whisper, responde con voz Piper y se puede interrumpir mientras habla.',
      ru: 'Голосовой ассистент на моём компьютере: распознаёт речь через Whisper, отвечает голосом Piper, и его можно перебить на полуслове.',
      en: 'A voice assistant running on my own machine: it listens with Whisper, answers with a Piper voice and can be interrupted mid-sentence.',
    },
    caseHref: {},
    inAbout: false,
  },
  {
    // Datos de video-studio/ESTADO.md: vídeos en HyperFrames, renderizados en es, ru y ka.
    id: 'video-studio',
    name: 'video-studio',
    relation: 'lab',
    status: 'inUse',
    tags: ['ai'],
    summary: {
      es: 'Vídeos promocionales hechos con código para GeoMachine y Abhazservis, en español, ruso y georgiano, con voz sintética.',
      ru: 'Рекламные ролики, собранные кодом, для GeoMachine и Abhazservis — на испанском, русском и грузинском, с синтезированным голосом.',
      en: 'Promo videos built with code for GeoMachine and Abhazservis, in Spanish, Russian and Georgian, with a synthetic voice.',
    },
    caseHref: {},
    inAbout: false,
  },
];

/**
 * La línea de cada proyecto en «Sobre mí», tal como estaba escrita allí:
 * frase + «En piloto.» si lo está + relación. Ejemplo: «… por voz. En piloto. Proyecto propio.»
 */
export function aboutLine(p: Project, lang: AboutLang): string {
  const pilot = p.status === 'pilot' ? ` ${statusLabel.pilot[lang]}.` : '';
  return `${p.summary[lang]}${pilot} ${relationLabel[p.relation][lang]}.`;
}

/** Enlace principal de la ficha: su página aquí y, si no la hay en ese idioma, su web. */
export function projectHref(p: Project, lang: AboutLang): string | undefined {
  return p.caseHref[lang] ?? p.siteUrl;
}
