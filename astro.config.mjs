import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://geomachine.es';

/**
 * Doble destino de despliegue. Vercel define VERCEL=1 en sus builds: ahí se usa
 * @astrojs/vercel (producción hasta el corte de DNS). En cualquier otro sitio
 * (npm run deploy, wrangler) se usa el adaptador de Cloudflare. Tras el corte,
 * esto se simplifica quitando la rama de Vercel.
 */
const ON_VERCEL = Boolean(process.env.VERCEL);
const adapter = ON_VERCEL
  ? (await import('@astrojs/vercel')).default()
  : (await import('@astrojs/cloudflare')).default({
      // Sin el servicio de imágenes de Cloudflare: el sitio no usa <Image>.
      imageService: 'passthrough',
      platformProxy: { enabled: true },
    });

/**
 * Rutas de servicios por idioma. Los slugs son distintos en cada idioma, así
 * que el agrupado i18n automático de @astrojs/sitemap no los empareja: las
 * alternativas hreflang se inyectan a mano en serialize().
 * Debe mantenerse sincronizado con servicesPath en src/i18n/ui.ts.
 */
const SERVICES = {
  es: '/es/servicios/',
  ru: '/ru/uslugi/',
  en: '/en/services/',
  ka: '/ka/momsakhurebebi/',
};

const DEFAULT_LOCALE = 'es';
const HREFLANG = { es: 'es', ru: 'ru', en: 'en', ka: 'ka' };

const serviceUrls = Object.values(SERVICES).map((p) => SITE + p);

/**
 * Fecha de última modificación por URL del blog, leída del frontmatter de los
 * artículos. Sin lastmod, Google y Yandex no saben qué ha cambiado desde el
 * último rastreo y tratan todas las URLs por igual. Se lee del disco porque
 * astro.config no puede usar las colecciones de contenido.
 */
const BLOG_PATHS = { es: '/es/blog/', ru: '/ru/blog/', en: '/en/blog/' };

function blogLastmod() {
  const map = {};
  for (const [lang, base] of Object.entries(BLOG_PATHS)) {
    const dir = new URL(`./src/content/blog/${lang}/`, import.meta.url);
    let files = [];
    try {
      files = readdirSync(dir).filter((f) => f.endsWith('.md'));
    } catch {
      continue;
    }
    let newest = null;
    for (const file of files) {
      const raw = readFileSync(new URL(file, dir), 'utf8');
      if (/^draft:\s*true/m.test(raw)) continue;
      const date = (raw.match(/^updatedDate:\s*(\S+)/m) ?? raw.match(/^pubDate:\s*(\S+)/m))?.[1];
      if (!date) continue;
      const iso = new Date(date).toISOString();
      map[`${SITE}${base}${file.replace(/\.md$/, '')}/`] = iso;
      if (!newest || iso > newest) newest = iso;
    }
    if (newest) map[`${SITE}${base}`] = newest;
  }
  return map;
}

const lastmod = blogLastmod();

const alternates = [
  ...Object.entries(SERVICES).map(([lang, path]) => ({
    lang: HREFLANG[lang],
    url: SITE + path,
  })),
  { lang: 'x-default', url: SITE + SERVICES[DEFAULT_LOCALE] },
];

export default defineConfig({
  site: SITE,
  // El sitio se prerenderiza entero salvo la ruta on-demand /api/contact
  // (prerender = false en ese endpoint), que el adaptador de Cloudflare
  // despliega como Worker. En Astro 5 'static' + prerender=false por ruta
  // sustituye al antiguo 'hybrid'.
  output: 'static',
  adapter,
  // satori y sharp solo se usan al compilar (portadas del blog, prerenderizadas):
  // se dejan fuera del bundle del Worker, donde sharp (nativo) no funciona.
  vite: { ssr: { external: ['sharp', 'satori'] } },
  trailingSlash: 'always',
  redirects: {
    '/': '/es/servicios/',
    // /es/, /ru/, /en/ y /ka/ daban 404 (2026-11-03): la portada de cada idioma es su página de servicios.
    '/es/': { status: 301, destination: '/es/servicios/' },
    '/ru/': { status: 301, destination: '/ru/uslugi/' },
    '/en/': { status: 301, destination: '/en/services/' },
    '/ka/': { status: 301, destination: '/ka/momsakhurebebi/' },
    '/es/servicios/navcam-conductor/': '/es/servicios/optimus/',
    '/en/services/navcam-conductor/': '/en/services/optimus/',
    '/ru/uslugi/navcam-conductor/': '/ru/uslugi/optimus/',
    '/ka/momsakhurebebi/navcam-conductor/': '/ka/momsakhurebebi/optimus/',
    // B3 (2026-11-01): artículos retirados o fusionados. Se emiten también a dist/_redirects (adaptador de Cloudflare).
    '/es/blog/tienda-a-medida-vs-shopify-woocommerce/': { status: 301, destination: '/es/servicios/#web' },
    '/ru/blog/internet-magazin-pod-klyuch-vs-platformy/': { status: 301, destination: '/ru/uslugi/#web' },
    '/es/blog/como-saber-si-una-tienda-online-es-fiable/': { status: 301, destination: '/es/blog/' },
    '/ru/blog/kak-proverit-internet-magazin-pered-oplatoy/': { status: 301, destination: '/ru/blog/' },
    '/es/blog/chatbot-ia-vs-contestar-tu-mismo/': { status: 301, destination: '/es/blog/5-tareas-automatizar-ia/' },
    '/ru/blog/ii-assistent-whatsapp-cena/': { status: 301, destination: '/ru/blog/5-zadach-biznesa-avtomatizirovat-ii/' },
    '/es/blog/ia-empresas-datos-sensibles/': { status: 301, destination: '/es/blog/ia-privada-vs-chatgpt/' },
    '/ru/blog/chastnyy-server-dlya-biznesa/': { status: 301, destination: '/ru/blog/bezopasnost-dannyh-ii/' },
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'ru', 'en', 'ka'],
    routing: {
      prefixDefaultLocale: true,
    },
  },
  integrations: [
    sitemap({
      // La raíz solo es un redirect a /es/servicios/: no debe indexarse.
      // /optimus/ (enlace corto) y /optimus/qr/ son noindex.
      filter: (page) => page !== `${SITE}/` && !page.startsWith(`${SITE}/optimus/`),
      serialize(item) {
        if (lastmod[item.url]) item.lastmod = lastmod[item.url];
        if (serviceUrls.includes(item.url)) {
          item.links = alternates;
          item.changefreq = 'monthly';
          item.priority = 1.0;
        }
        return item;
      },
    }),
  ],
});
