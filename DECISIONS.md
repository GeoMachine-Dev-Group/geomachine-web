# Decisiones — geomachine.es

Por qué el proyecto es como es. Lo que aquí se decidió no se vuelve a proponer sin una razón nueva.
Si algo de aquí choca con el código o con producción, mandan ellos y se corrige aquí.

Creado el 2 dic 2026 a partir de la ficha anterior (`AGENTS.md`), que tenía estas decisiones repartidas.
**Todas son «reconstruidas, confirmar»**: resumen propio; el texto original está en el documento citado.
Las decisiones nuevas van arriba, con este formato:

```markdown
## AAAA-MM-DD — [la decisión en una línea]
Por qué: [el motivo]
Descartado: [la alternativa y por qué perdió]
Condicionante: [lo que obligó, si lo hubo]
```

## 2026-12-04 — Portafolio dentro de geomachine.es, con el estado real de cada proyecto
Por qué: Romeo quería un portafolio. Se hace como sección de este sitio (`/es/portafolio/`, `/ru/portfolio/`,
`/en/portfolio/`; ka enlaza la inglesa) con tres grupos (clientes, propios, laboratorio). Cada ficha dice si está
entregado, publicado, en uso propio, en piloto o en desarrollo: mismo criterio que «nada de etiquetas sin datos».
Los proyectos viven en `src/data/projects.ts`, que también alimenta «Trabajos» de «Sobre mí» (sin cambiar su texto).
Descartado: rehacer la web con el plan de ChatGPT (Next.js/NestJS/Cloudflare y un ERP de 76 módulos), por tamaño,
coste y porque la web actual ya funciona. Ver la revisión en `~/Documentos/WorkSpace/Exprortado del ChatGPT/`.
Condicionante: solo entra lo que ya consta publicado o en la ficha de cada proyecto. Clientes sin permiso para citarlos
(Paradise Land Hotel, auditorías) o sin terminar (Sul Shaurma) quedan fuera hasta que Romeo lo confirme.

## 2026-10-31 — El precio estándar se muestra como precio futuro, sin tachar
Por qué: nunca se ha cobrado; tacharlo lo presentaba como una rebaja. Fuente: `docs/NOTAS-ESTADO.md` («Tarifa»).

## 2026-09-29 — Sin banner de cookies
Por qué: el sitio no pone cookies (solo `gm-currency` en localStorage; Vercel Analytics y Speed Insights no usan
cookies). Condicionante: si se añade algo que ponga cookies no técnicas, hace falta banner y consentimiento previo.
Fuente: `docs/NOTAS-ESTADO.md` («Textos legales»).

## 2026-09-29 — FAQ con acordeón de la APG, no con `<details>/<summary>`
Por qué: un `<h3>` dentro de `<summary>` pierde la semántica de encabezado en algunos lectores de pantalla.
Fuente: `docs/NOTAS-ESTADO.md` («FAQ»).

## 2026-09-15 — Nada de etiquetas de popularidad o ventas sin datos
Por qué: «Más popular» y «Más vendido» eran afirmaciones falsas con un solo cliente entregado. Se quitaron.
Fuente: `docs/NOTAS-ESTADO.md` («Trampas conocidas»).

## 2026-09-15 — PACK-07 primero en el catálogo y los paquetes no se renumeran
Por qué: el catálogo enseña tres paquetes antes de «Ver más», y un artículo del blog cita PACK-04 por su número.
Fuente: `docs/NOTAS-ESTADO.md` («Trampas conocidas»).

## 2026-09-13 — Dominio canónico `geomachine.es`, sin `www`
Por qué: lo contrario contradecía canonical, hreflang, sitemap, robots, JSON-LD y Yandex. Se hace en Vercel
(Settings → Domains), no en el código: un `vercel.json` para esto haría bucle.
Descartado: `www` como canónico (lo que había antes).

## 2026-09-13 — El DNS se queda en Strato; Cloudflare no lleva este dominio
Por qué: la zona de Cloudflare nunca llegó a activarse y se borró. El DNS de Strato apunta directo a Vercel.
Fuente: `docs/NOTAS-ESTADO.md`.

## 2026-09-11 — Vercel Web Analytics en lugar de Plausible
Fuente: `docs/NOTAS-ESTADO.md` (historial, commit `276d540`).

## 2026-09-11 — El hook de auto-push no se reinstala por iniciativa propia
Por qué: se desenlazó el 10 sep sin saber quién ni por qué. Mientras tanto, el push es a mano a `github` y `backup`.
Pendiente de que Romeo decida si se reinstala. Fuente: `docs/NOTAS-ESTADO.md` («El auto-push ya NO está activo»).

## 2026-08-29 — Repo `GeoMachine-Dev-Group/geomachine-web` público a propósito
Por qué: Vercel Hobby no conecta repos privados de organización. Es un sitio de marketing sin secretos en el código.
Condicionante: los cambios de visibilidad o dueño, por API/CLI y nunca sin motivo (el 29 ago rebotó entre estados por
ediciones cruzadas). Fuente: ficha anterior §5 y §7.

## 2026-08-29 — Vercel con auto-deploy de `main`; Netlify y el VPS de OVH, aparcados
Por qué: el pipeline de Vercel quedó cerrado y verificado. `DEPLOY.md` (Netlify) está obsoleto; `deploy.sh` y
`deploy/nginx/` siguen ahí, sin usarse, por si se resuelve el ticket de OVH. Fuente: `docs/DESPLIEGUE.md`.

## 2026-08-29 — Astro 5 + `@astrojs/vercel` v8 y Node 22 fijado
Por qué: Node 20 dejaba de compilar en Vercel el 1 oct 2026 y el adaptador v7 no soportaba Node 22.
Fuente: `docs/DESPLIEGUE.md`.

## 2026-08-29 — Los binarios descargables van como assets de GitHub Release
Por qué: ya se commitearon 90 MB en `public/downloads/` una vez y hubo que purgarlos del historial.
Fuente: ficha anterior §7.

## 2026-08-29 — i18n en/ka con lari: archivado, no descartado
Por qué: nunca se integró. Se retoma solo si Romeo lo pide (`sincro/pendientes/geomachine-i18n-en-ka-lari/`).
Fuente: ficha anterior §8.
