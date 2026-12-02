# geomachine.es · Despliegue

Sacado de `AGENTS.md` el 2 dic 2026 sin cambiar el texto (era su §5, más el bloque «Cómo se despliega ahora» del §0).
`DEPLOY.md` en la raíz está obsoleto (habla de Netlify).

> **Desfasado en un punto:** abajo dice que el dominio «redirige a `www`». Desde el 13 sep 2026 es al revés:
> el canónico es `geomachine.es` sin `www`, y `www` redirige con 308 (ver `../DECISIONS.md`).

## Estado del despliegue (a 2026-08-29, revisado el 2 dic: producción sigue en Vercel)

**`DEPLOY.md` está obsoleto — no seguirlo sin verificar primero.** Dice
"el flujo activo es Netlify" (nota fechada 2026-08-12); ya no es así.

Estado real a 2026-08-29 23:40 (pipeline ya cerrado y funcionando):
- **`git push` a `main` → deploy automático a producción.** Verificado con
  varios commits (`72ee624`, `16c5614`). Proyecto Vercel `geomachine-web-lista`
  (team `geo-machine`, `prj_Zz8Tx7iJaW7F3K1ICnmFzpZFUedt`).
- Repo conectado: **`GeoMachine-Dev-Group/geomachine-web` (GitHub, PÚBLICO)**.
  Es público a propósito: Vercel Hobby no conecta repos privados de
  organización, sí públicos. Es un sitio de marketing sin secretos en el
  código (todo por env vars).
- Dominio: `geomachine.es` **y** `www.geomachine.es` ya conectados a este
  proyecto (redirige a `www`). Ya NO sirve el ZIP del 19-ago.
- Framework: **Astro 5**, adaptador **`@astrojs/vercel` v8** (import de
  `'@astrojs/vercel'`, no `/serverless`). Se subió desde Astro 4 + v7 porque
  Node 20.x deja de compilar en Vercel el 2026-10-01 y v7 no soportaba Node 22.
- Node: **fijado a 22.x** vía `engines.node` en `package.json` (Vercel lo
  respeta en el build; el desplegable del panel es irrelevante). Resuelto el
  problema del EOL de Node 20 del 2026-10-01.
- Formulario de contacto: función Vercel `src/pages/api/contact.ts`
  (`prerender: false`), envía a Telegram (bot `@GMDevPBot`, chat `6266899873`).
  `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` **ya puestas** en las env vars del
  proyecto Vercel (3 entornos). No están en ningún `.env` del repo.
- Si el auto-deploy dejara de disparar tras mover/transferir el repo: Vercel →
  Settings → Git → Disconnect + Connect re-arma el webhook (ya pasó una vez).
- El `deploy.sh` + `deploy/nginx/` para VPS propio siguen ahí, sin usarse,
  a la espera de que se resuelva un ticket de OVH.


## Cuando el modo automático bloquea el push a `main`

**Cómo se despliega ahora.** El modo automático de Claude Code puede bloquear
el push a `main`, porque es un despliegue a producción: lo bloqueó con un merge
de código y dejó pasar un push de solo documentación. Si lo bloquea, el flujo que funciona es: rama →
`npm run build` → commit → push de la rama (vista previa en Vercel) → el
usuario la revisa → el usuario ejecuta él mismo el merge `--ff-only` y el push
de `main` a `github` y `backup` → verificar producción con `curl`. Las vistas
previas piden SSO de Vercel (`curl` recibe un 302 al login): verificar sobre
`dist/` local y decirlo.

Historial reciente, todo por fast-forward y con la rama borrada después:
