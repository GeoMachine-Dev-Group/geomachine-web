/**
 * Texto de llms.txt y llms-full.txt, generado desde el catálogo real.
 *
 * Antes eran dos archivos escritos a mano en public/ y se desviaron: anunciaban
 * tecnologías que no están en el catálogo, precios distintos a los de la web y
 * cuatro anclas inexistentes (#landings, #fullstack, #mobile, #ai). Eso es lo
 * que leen ChatGPT, Claude o Perplexity cuando alguien pregunta por ti, así que
 * ahora sale de src/data/catalog.ts y no puede volver a contradecir a la web.
 */
import { intents } from '../data/intents';
import type { CollectionEntry } from 'astro:content';
import { lines, bundles, type Currency, type Item, type Unit } from '../data/catalog';
import { servicesPath, blogPath, kadriLabCasePath, taxiAppPath, directoryPath, multilingualPath, privateAiPath, messagingPath, tourismPath, type BlogLang } from '../i18n/ui';

const SITE = 'https://geomachine.es';
const CATALOG = `${SITE}${servicesPath.en}`;
const SYMBOL: Record<Currency, string> = { eur: '€', rub: '₽', gel: '₾' };

function money(range: readonly number[], c: Currency, unit: Unit) {
  const sep = c === 'eur' ? ',' : ' ';
  const nums = range.map((n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep)).join('–');
  const suffix = unit === 'month' ? '/month' : unit === 'hour' ? '/hour' : '';
  return `${nums} ${SYMBOL[c]}${suffix}`;
}

const anchor = (prefix: string) => `${CATALOG}#${prefix.toLowerCase()}`;

function itemLine(item: Item) {
  const parts = [
    `- ${item.code} · ${item.name.en} — ${item.spec.en}`,
    `  launch ${money(item.launch.eur, 'eur', item.unit)} · standard ${money(item.standard.eur, 'eur', item.unit)}`,
  ];
  if (item.time?.en) parts[1] += ` · delivery ${item.time.en}`;
  return parts.join('\n');
}

const HEAD = `# GeoMachine
> Custom software and artificial intelligence: websites, applications and AI that runs on your own server, plus maintenance and SEO. Fixed price agreed from the first message, delivery in days.

This file is generated from the live service catalog, so prices, service codes and
links always match https://geomachine.es — nothing here is hand-written marketing.

GeoMachine is an independent custom software and artificial intelligence studio founded
by Romeo Mikava and based in Collado Villalba, Madrid, Spain. Until January 2027 it was called
GeoMachine Developer Group. It is not related to Geomachine Oy, the Finnish manufacturer of
ground investigation drilling rigs, nor to geomachine.com, the geospatial data platform.

## Business
- Website: [${SITE}](${SITE}) — [Spanish](${SITE}${servicesPath.es}), [Russian](${SITE}${servicesPath.ru}), [English](${CATALOG}), [Georgian](${SITE}${servicesPath.ka})
- Email: [hola@geomachine.es](mailto:hola@geomachine.es)
- Telegram: [https://t.me/geomachine](https://t.me/geomachine)
- WhatsApp: [https://wa.me/34620811739](https://wa.me/34620811739)
- Pricing: closed fixed price agreed before starting, in euros, Russian roubles or Georgian lari.
- Launch pricing: reduced rate for the first five clients, in exchange for publishing the result as a case study. After that, standard pricing.
- Typical response time: under 24 hours.
- You always talk to the engineer who writes the code; there are no sales intermediaries.

## Service pages in Spanish
${intents
  .filter((i) => !i.paths.en)
  .map((i) => `- [${i.title.es}](${SITE}${i.paths.es}) — ${i.text.es}`)
  .join('\n')}
`;

const BLOG_LANG_NAME: Record<BlogLang, string> = {
  es: 'Spanish',
  ru: 'Russian',
  en: 'English',
};

function blogSection(posts: CollectionEntry<'blog'>[], full: boolean) {
  const byLang = (lang: BlogLang) =>
    posts
      .filter((p) => p.slug.startsWith(`${lang}/`))
      .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const list = (lang: BlogLang) =>
    byLang(lang)
      .map((p) => {
        const slug = p.slug.replace(`${lang}/`, '');
        const url = `${SITE}${blogPath[lang]}${slug}/`;
        const date = p.data.pubDate.toISOString().slice(0, 10);
        return full
          ? `- [${p.data.pillar}] [${p.data.title}](${url}) (${date})\n  ${p.data.description}`
          : `- [${p.data.title}](${url})`;
      })
      .join('\n');
  return `## Blog
${posts.length} articles on web development, applied AI, SEO, systems and maintenance, written by the same engineer who builds the projects. Prices quoted in the articles are the catalog prices.

${(Object.keys(blogPath) as BlogLang[])
  .map((lang) => `### [${BLOG_LANG_NAME[lang]}](${SITE}${blogPath[lang]})\n${list(lang)}`)
  .join('\n\n')}
`;
}

/** Índice corto: para que una IA sepa qué ofreces y dónde mirar. */
export function llmsTxt(posts: CollectionEntry<'blog'>[]): string {
  /* Cada servicio con su precio, en lugar de un «desde X €» por categoría:
     el mínimo de Aplicaciones era el bono de horas (22 €/hora), y una IA lo
     repetía como si fuera el precio de una app. */
  const services = lines
    .map((line) => {
      const codes = line.items.map((i) => i.code).join(', ');
      return `### [${line.title.en}](${anchor(line.prefix)})
${line.note.en}
- ${line.items.length} services (${codes}). Launch prices:
${line.items.map((i) => `  - ${i.name.en}: ${money(i.launch.eur, 'eur', i.unit)}`).join('\n')}`;
    })
    .join('\n\n');

  const packs = bundles
    .map((b) => `- ${b.code} · ${b.name.en} — ${money(b.launch.eur, 'eur', 'once')} (launch): ${b.includes.en.join(', ')}`)
    .join('\n');

  return `${HEAD}
## Services
${services}

## [Packages](${CATALOG}#paquetes)
${packs}

${blogSection(posts, false)}
## Selected work
- [abhazservis.com](https://abhazservis.com) — business directory for Abkhazia (hotels, restaurants, pharmacies, markets and services), in Russian. Built and delivered by GeoMachine.
- [kadrilab.com](https://kadrilab.com) — bilingual (English/Georgian) website for a photo and video studio in Tbilisi, with an /admin panel where the client uploads photos and GeoMachine reviews each upload before it is published. Built and delivered by GeoMachine. Case study: [${SITE}${kadriLabCasePath.en}](${SITE}${kadriLabCasePath.en})
- [taxi.abhazservis.com](https://taxi.abhazservis.com/) — GeoMachine's own taxi app for Abkhazia (proximity dispatch, Android driver app with background GPS, installable passenger web app, commission with debt limit, admin panel). In production since 2026; as of 1 Nov 2026 no trip completed by a real passenger yet. Taxi app service page: [${SITE}${taxiAppPath.en}](${SITE}${taxiAppPath.en})
- Local business directory service page (based on abhazservis.com): [${SITE}${directoryPath.en}](${SITE}${directoryPath.en})
- Multilingual website service page (this site is in four languages; kadrilab.com in English and Georgian): [${SITE}${multilingualPath.en}](${SITE}${multilingualPath.en})
- Private AI service page (local models on your own machine; based on GeoMachine's own setup, no client delivery yet): [${SITE}${privateAiPath.en}](${SITE}${privateAiPath.en})
- WhatsApp and Telegram service page (forms delivered to Telegram, failure alerts, chat buttons; no customer-answering assistant delivered yet): [${SITE}${messagingPath.en}](${SITE}${messagingPath.en})
- Tourism website service page for Abkhazia (based on gagraservis.ru and abhazservis.com): [${SITE}${tourismPath.en}](${SITE}${tourismPath.en})
- [GeoMachine Accounts](${SITE}/en/services/app-accounts/) — free local inventory and net-profit desktop app.

## Quotes
- [Request a quote](${CATALOG}#contacto)
- [Downloadable desktop app (free)](${SITE}/en/services/app-accounts/)
`;
}

/** Versión detallada: cada servicio con su precio en las tres monedas. */
export function llmsFullTxt(posts: CollectionEntry<'blog'>[]): string {
  const services = lines
    .map((line) => {
      const items = line.items.map(itemLine).join('\n');
      const currencies = line.items
        .map((i) => `  ${i.code}: ${(['eur', 'rub', 'gel'] as Currency[]).map((c) => money(i.launch[c], c, i.unit)).join(' · ')} (launch)`)
        .join('\n');
      return `### [${line.title.en}](${anchor(line.prefix)})
${line.note.en}
${items}

Launch pricing in all currencies:
${currencies}`;
    })
    .join('\n\n');

  const packs = bundles
    .map(
      (b) =>
        `- ${b.code} · ${b.name.en} — ${(['eur', 'rub', 'gel'] as Currency[]).map((c) => money(b.launch[c], c, 'once')).join(' · ')} (launch), standard ${money(b.standard.eur, 'eur', 'once')}
  Includes: ${b.includes.en.join(', ')}
  ${b.human.en}`
    )
    .join('\n\n');

  return `${HEAD}
## How the pricing works
Every service below has two prices. Launch pricing applies while there are free
slots among the first five clients, in exchange for publishing the result as a
case study; standard pricing applies afterwards. Maintenance clients keep the
price they signed up at. Ranges mean the final price depends on scope, agreed
before any work starts.

## Services in detail
${services}

## [Packages](${CATALOG}#paquetes)
${packs}

${blogSection(posts, true)}
## Selected work
- [abhazservis.com](https://abhazservis.com) — business directory for Abkhazia (hotels, restaurants, pharmacies, markets and services, by city and category), in Russian. Built and delivered by GeoMachine: Astro SSR front end, Express and PostgreSQL back end, business self-registration and per-business panel.
  Case study with the architecture decisions, the real numbers (291 published listings today, 19 categories, 8 towns) and the mistakes: [Spanish](${SITE}${blogPath.es}abhazservis-caso-real/) · [Russian](${SITE}${blogPath.ru}abhazservis-realnyy-keys/)
- [kadrilab.com](https://kadrilab.com) — bilingual (English/Georgian) website for a photo and video studio in Tbilisi (team of three; weddings and all kinds of events). Astro 7, Tailwind v4 and TypeScript on Vercel, DNS on Cloudflare; "Noir" design with a "Linen" light mode. Its /admin panel (Sveltia CMS) lets the client upload photos: each upload opens a pull request that GeoMachine reviews before publishing. Built and delivered by GeoMachine. Case study: [English](${SITE}${kadriLabCasePath.en}) · [Spanish](${SITE}${kadriLabCasePath.es}) · [Russian](${SITE}${kadriLabCasePath.ru}) · [Georgian](${SITE}${kadriLabCasePath.ka})
- [taxi.abhazservis.com](https://taxi.abhazservis.com/) — GeoMachine's own taxi app for Abkhazia, built since August 2026: orders move from driver to driver by proximity and then to an open board; fares from the real street route; Android driver app with background GPS tested on Xiaomi phones; passenger app is an installable website; each trip adds to the driver's commission debt and over a limit the driver stops receiving orders; admin panel with live map and Telegram alerts; nightly encrypted backups, restored for real on 27 Oct 2026. Technical base in three weeks; as of 1 Nov 2026 no trip completed by a real passenger yet. Service page: [English](${SITE}${taxiAppPath.en}) · [Spanish](${SITE}${taxiAppPath.es}) · [Russian](${SITE}${taxiAppPath.ru})
- Local business directory service page, based on abhazservis.com (284 published listings, 19 categories, 8 towns as of 1 Nov 2026; no revenue and no owner-claimed listings yet): [English](${SITE}${directoryPath.en}) · [Spanish](${SITE}${directoryPath.es}) · [Russian](${SITE}${directoryPath.ru})
- Multilingual website service page: per-language routes, hreflang both ways with x-default (also in the sitemap), prices in the reader's currency, translations reviewed by a native speaker before they are expanded. Based on geomachine.es (Spanish, Russian, English, Georgian) and kadrilab.com (English, Georgian): [English](${SITE}${multilingualPath.en}) · [Spanish](${SITE}${multilingualPath.es}) · [Russian](${SITE}${multilingualPath.ru})
- Private AI service page: questions answered from your own documents on your own machine, nothing sent to third parties. Based on GeoMachine's own setup since August 2026, re-measured on 30 Nov 2026 (16 GB AMD card, about 7,700 indexed chunks from 558 notes, Qwen3 14B, hybrid meaning-plus-keyword search, DSH interface bound to localhost; 17–18 of 20 control questions answered correctly with Qwen3 14B and 19 of 20 with Qwen3 30B split with system RAM, none invented); not yet delivered to a client. Says when it does not pay off: [English](${SITE}${privateAiPath.en}) · [Spanish](${SITE}${privateAiPath.es}) · [Russian](${SITE}${privateAiPath.ru})
- WhatsApp and Telegram service page: this site's contact form delivered to Telegram (plain text, honeypot and a 3-second time trap), Telegram alerts from the taxi app when route calculation fails or a scheduled job gets stuck and when it recovers, and call/WhatsApp/Telegram/MAX buttons on gagraservis.ru (one opens WhatsApp with the message pre-written). No assistant that answers customers by itself has been delivered yet; abhazservis has counted contact clicks since 9 Oct 2026 and none on WhatsApp or Telegram so far: [English](${SITE}${messagingPath.en}) · [Spanish](${SITE}${messagingPath.es}) · [Russian](${SITE}${messagingPath.ru})
- [gagraservis.ru](https://gagraservis.ru/) — website of ГаграЛЁТ, a taxi and tour service in Gagra (Abkhazia), in Russian: fare shown on the first screen (Psou border to Gagra 1500 ₽), 17 destinations, call/WhatsApp/Telegram/MAX buttons, a single 52 KB page. Delivered 2026-07-28, lost with its server in August and recovered, redesigned and live again since 2026-10-24. Case study: [Spanish](${SITE}${blogPath.es}gagraservis-caso-real/) · [Russian](${SITE}${blogPath.ru}gagraservis-realnyy-keys/)
- Tourism website service page for Abkhazia (hotels, tours, transfers), based on gagraservis.ru and abhazservis.com (121 of its 284 listings are hotels; only 20 of those have a website of their own on record, 62 have WhatsApp; as of 1 Nov 2026): [English](${SITE}${tourismPath.en}) · [Spanish](${SITE}${tourismPath.es}) · [Russian](${SITE}${tourismPath.ru})

## Desktop software
- [GeoMachine Accounts](${SITE}/en/services/app-accounts/) — free local inventory and net-profit tracking app (Windows and Linux), SQLite database, no cloud and no subscription.

## Contact
- [Quote form](${CATALOG}#contacto)
- [Telegram](https://t.me/geomachine) · [WhatsApp](https://wa.me/34620811739) · [Email](mailto:hola@geomachine.es)
`;
}
