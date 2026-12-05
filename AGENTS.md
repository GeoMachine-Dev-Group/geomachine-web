# geomachine.es — ficha del proyecto

Ficha para cualquier agente (Claude, Codex, OpenCode). Es un índice: el detalle vive en los documentos enlazados.
Escribe en español correcto, con tildes.

## 1. Qué es

Sitio web y blog de GeoMachine Developer Group (desarrollo web, apps, IA, mantenimiento y SEO): catálogo de servicios
con precios, casos, blog y formulario de contacto, en es/ru/en/ka (ka parcial; el blog sin ka). Incluye la página de
la app de escritorio «GeoMachine Accounts». Del dueño, Romeo (el usuario de estas sesiones).

Stack: Astro 5 estático (`output: 'static'`), adaptador `@astrojs/vercel` v8, Node 22 (`engines.node`). Solo
`/api/contact` es dinámico (`prerender = false`).

## 2. Estado y copia canónica

- **Esta carpeta es la canónica**, rama `main`. Remotos: `github` = `GeoMachine-Dev-Group/geomachine-web`
  (**público a propósito**, ver `DECISIONS.md`) y `backup` = repo *bare* en este equipo. El 4 dic 2026 `main` =
  `github/main` = `backup/main` (`git status -sb` lo confirma).
- En producción: **geomachine.es** en Vercel, desplegado solo al hacer push a `main`.
- **Punto actual (2026-12-04):** sitio en producción y sin fase abierta; lo último de contenido es del 30 nov (blog de
  hardware para IA, georgiano revisado) y el 2 dic se hizo esta ficha. Pendientes en §9. (Actualizar al cerrar cada fase.)
- Copias de trabajo: `git worktree list` (22 además de esta): `../geomachine-astro-wt-dominio`, `-wt-optimus`,
  `-wt-portafolio` y las de agentes en `.claude/worktrees/`. No son canónicas; hay ramas sin fusionar
  (p. ej. `feat/cloudflare`): no las borres sin preguntar. Copias antiguas archivadas: no existen divergencias.
- Sin seguimiento en git (no los metas en un commit ajeno): `.claude/` (worktrees y `launch.json`; no está en
  `.gitignore`) y `HANDOFF-SESION-COMPLETA.md`, traspaso desfasado del 30 nov.

## 3. Mapa

| Ruta | Qué hace |
|---|---|
| `src/pages/` | Rutas por idioma (`es/`, `ru/`, `en/`, `ka/`), blog, `og/` (portadas generadas), `api/contact.ts` |
| `src/data/catalog.ts` | Catálogo de servicios y paquetes, precios, `LAUNCH_SLOTS` |
| `src/data/legal.ts` | Aviso legal, privacidad y cookies; `HOLDER` y `LEGAL_VERSION` |
| `src/i18n/ui.ts` | Textos de interfaz y `servicesPath` por idioma |
| `src/styles/global.css` | Escalas del sistema visual (`--space-*`, `--radius-*`, `--fs-*`) |
| `astro.config.mjs` | `SERVICES` (rutas por idioma) y sitemap con hreflang |
| `tests/` | Test de señales para IA (`llms.txt`, JSON-LD) sobre `dist/client/` |
| `src/pages/optimus*` | Página de producto Optimus/NavCam (`feat/optimus-marca` es rama aparte) |
| `docs/` | `NOTAS-ESTADO.md` (antiguo §0: trampas, pendientes, sistema visual), `DESPLIEGUE.md` |

## 4. Arrancar

```bash
npm install
npm run dev        # astro dev, http://localhost:4321
```

`npm run build` genera `dist/`; `npm run preview` lo sirve.

## 5. Verificar

```bash
npm run build && node --test tests/*.test.mjs
```

Build sin errores y test en verde (el 4 dic 2026: build en ~6 s, test 1 de 1). El test lee `dist/client/`: sin build,
falla. No hay script `test` ni `check` en `package.json` (solo `dev`, `build`, `preview`).
Además, repasa a ojo las rutas tocadas en `npm run preview`; para `/api/contact`, comprueba en dev que responde
`200`/`400`/`405` según el caso. Las vistas previas de Vercel piden SSO: verifica sobre `dist/` local y dilo.

## 6. Publicar

`git push` a `main` en `github` despliega a producción en Vercel. **El auto-push no está activo:** `git commit` deja
el commit en local; hay que empujar a mano a `github` y a `backup`, y comprobarlo con
`git ls-remote github refs/heads/main`. Si el modo automático bloquea el push a `main`: rama → build → push de la rama
→ Romeo revisa y hace él el merge `--ff-only` y el push. Detalle: [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).
`DEPLOY.md` (Netlify) está obsoleto: no lo sigas.

## 7. Convenciones

Reglas duras, con su porqué. Detalle en [`docs/NOTAS-ESTADO.md`](docs/NOTAS-ESTADO.md).

1. `SERVICES` en `astro.config.mjs` y `servicesPath` en `src/i18n/ui.ts` van sincronizados: si no, se rompen las rutas.
2. El hreflang del sitemap se inyecta a mano en `serialize()`: los slugs de servicios difieren por idioma.
3. Nada de etiquetas de popularidad o ventas sin datos («Más popular», «Más vendido»): serían afirmaciones falsas.
4. Los precios cambian solos al llenarse `LAUNCH_SLOTS`; para fijar un precio, cambia su `standard`, no las plazas.
5. PACK-07 va el primero y los paquetes no se renumeran: el blog cita PACK-04 por su número.
6. Estilos nuevos desde las escalas de `global.css`; puntos de corte solo 480, 720 y 860 px.
7. `.hero`, `.hero__title`, `.hero__body` y `.hero__eyebrow` también los usa `AppAccountsPage.astro`: el catálogo
   va bajo `.hero--atelier`.
8. Si cambian los textos legales, sube `LEGAL_VERSION`: queda registrada en cada mensaje de contacto.
9. Nada que ponga cookies no técnicas sin banner y consentimiento previo: hoy el sitio no pone ninguna.
10. Texto nuevo en georgiano se marca «ka sin revisar» hasta que Romeo lo repase.
11. Binarios descargables como assets de GitHub Release, nunca en `public/downloads/`: ya hubo que purgar 90 MB.
12. El canónico es `geomachine.es` sin `www`, y se gestiona en Vercel, no con `vercel.json` (haría bucle).

## 8. No tocar

- Visibilidad o dueño del repo `geomachine-web`: solo por API/CLI y con motivo; Vercel Hobby necesita que sea público.
- `.env*` reales: no los leas ni los imprimas. Los secretos (Telegram) viven en las variables de Vercel.
- `dist/`, `.astro/`, `node_modules/`: generados.
- El tag `pre-formulario-2026-08-12`: marcador histórico, no rama de trabajo.

## 9. Contexto vivo

- [`DECISIONS.md`](DECISIONS.md): por qué el sitio es como es. No vuelvas a proponer lo descartado ahí.
- Pendientes (de `docs/NOTAS-ESTADO.md`): decidir si se reinstala el hook de auto-push, la foto del fundador en
  `.close` y el blog en georgiano.
- Históricos de agosto–octubre, no los sigas: `PENDIENTE.md`, `plan_refactor_geomachine.md`, `DEPLOY.md` (Netlify) y
  `README.md` (dice bilingüe y Cloudflare Pages/Netlify).
- Fila `geomachine.es` en `~/Documentos/WorkSpace/sincro/REGISTRO.md`. Obsidian: `Proyectos/geomachine.es/`.
- i18n en/ka con lari: archivado en `sincro/pendientes/geomachine-i18n-en-ka-lari/`; solo si Romeo lo pide.

## 10. Rutina de sesión

Al empezar:
1. Lee `DECISIONS.md` y mira `git log --oneline -5`, `git status` y si `main` coincide con `github/main`.
2. Ejecuta la verificación (§5). Si ya falla, arréglalo o avisa antes de añadir nada.

Durante: una tarea a la vez, en una rama; no toques archivos ajenos a ella.

Al terminar:
1. Verifica (§5) y di el resultado real, no el esperado.
2. Si se eligió entre alternativas, añade la decisión arriba de `DECISIONS.md`.
3. Commit solo si el usuario lo pide; después, push a `github` y `backup` y compruébalo con `git ls-remote`.
