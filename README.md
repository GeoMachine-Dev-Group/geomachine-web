# GeoMachine Developer Group — geomachine.es

Web oficial de **GeoMachine Developer Group**: https://geomachine.es

Desarrollo de webs, apps e IA con precio cerrado y trato directo. Responsable: Romeo Mikava.

- **Idiomas:** español, ruso, inglés y georgiano. Cada idioma tiene sus propias URLs y `hreflang`.
- **Servicios:** web multiidioma, directorio local, web de turismo para Abjasia, app de taxi,
  app de cuentas, IA privada, bots de WhatsApp y Telegram, y Optimus (parking de camiones).
- **Proyectos publicados:**
  - [abhazservis.com](https://abhazservis.com): directorio de negocios de Abjasia.
  - [gagraservis.ru](https://gagraservis.ru): taxi ГаграЛЁТ en Gagra.
  - [kadrilab.com](https://kadrilab.com): estudio de foto y vídeo KADRI LAB en Tiflis.
- **Portfolio y casos:** https://geomachine.es/es/servicios/
- **Contacto:** https://geomachine.es/es/sobre-mi/

## Desarrollo

Astro estático, publicado en Vercel.

    npm install
    npm run dev      # http://localhost:4321/es/servicios/
    npm run build

| Quiero cambiar… | Archivo |
|---|---|
| Precios, servicios y textos | `src/data/catalog.ts` |
| Títulos, meta y botones | `src/i18n/ui.ts` |
| Textos legales | `src/data/legal.ts` |
| Banner de cookies y Google Analytics | `src/components/CookieConsent.astro` |
| Colores y tipografía | `src/styles/global.css` |
| Dominio para canonical y hreflang | `site` en `astro.config.mjs` |
