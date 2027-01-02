# Decisiones — geomachine.es

Por qué el proyecto es como es. Lo que aquí se decidió no se vuelve a proponer sin una razón nueva.
Si algo de aquí choca con el código o con producción, mandan ellos y se corrige aquí.

Creado el 2 dic 2026 a partir de la ficha anterior (`AGENTS.md`), que tenía estas decisiones repartidas.
**Todas son «reconstruidas, confirmar»**: resumen propio; el texto original está en el documento citado.
Las decisiones nuevas van arriba, con este formato:

```markdown
## 2027-01-02 — La marca es «GeoMachine» a secas, con «Software a medida e inteligencia artificial» debajo
Por qué: lo decidió Romeo. «Developer Group» suena a comunidad de programadores y «Group», a empresa con equipo. No hay marca
«GeoMachine» registrada en España ni en la UE (TMview) y en Google España ya salimos segundos por «geomachine». Sustituye a la
decisión de octubre de usar siempre el nombre completo. El nombre anterior queda solo en `alternateName` y en `llms.txt`.
Se publica junto con Collado Villalba y las seis páginas de la tanda 2, para que Google vea un solo cambio.
Descartado: «GeoMachine Devs», «GeoMachine Estudio digital»; cambiar de dominio a la vez (`geomachine.dev` irá 3 o 4 semanas después).
Detalle: `agencia-geomachine/estrategia/nombre-geomachine.md`.
En español, «Soluciones» y las tarjetas empiezan por los servicios para negocios de la zona (`intentsFor`); taxi y Abjasia, al final. No se
hacen más páginas de servicio hasta mirar Search Console a los dos meses de publicar: las seis primeras sumaron 8 impresiones en tres meses.

## AAAA-MM-DD — [la decisión en una línea]
Por qué: [el motivo]
Descartado: [la alternativa y por qué perdió]
Condicionante: [lo que obligó, si lo hubo]
```

## 2026-12-06 — Tanda 2: seis páginas de servicio solo en español
Por qué: «diseño web Madrid» (2.400/mes), «desarrollo de aplicaciones web» (880), mantenimiento web, automatización con
IA, tienda online y software a medida: búsquedas que solo existen en español. Las páginas por intención admiten ahora idiomas que faltan:
sin ruta en un idioma, no salen en su menú, su catálogo ni en «otros servicios». Los planes mensuales y la bolsa de horas
muestran «/mes» y «/h». La Sierra va como sección de la página de Madrid (Collado Villalba es donde trabajo), no como página propia.
Descartado: traducirla a ru/en/ka (nadie busca «diseño web Madrid» en esos idiomas, y el ka quedaría sin revisar) y
una página por municipio de la Sierra (páginas puerta). La de SEO sigue aplazada hasta tener resultados propios.

## 2026-12-05 — Una página de servicio por búsqueda con demanda; «consultor», no «agencia»
Por qué: Search Console (sep–dic) da ~1.200 impresiones y 3 clics, casi todo del blog; las páginas de servicio no
salen por nada. Cada página apunta ahora a una búsqueda medida (registro de investigación de OpenSEO, 05-dic):
`web-multiidioma` → «traducir página web» (1.000/mes), `ia-privada` → «ia local» (480), `whatsapp-telegram` →
«chatbot whatsapp» (480). Siguen, por este orden: «Diseño web en Madrid» con sección de la Sierra (2.400), «Desarrollo
de aplicaciones web» (880, KD 4), mantenimiento, automatización con IA, tiendas online, software a medida y SEO.
Descartado: una página por municipio o por «Comunidad de Madrid»/«España» (sin búsquedas: serían páginas puerta), y
presentarse como agencia («agencia seo» KD 50 frente a «consultor seo» KD 0, y choca con el posicionamiento).
Condicionante: las URL no cambian (solo títulos, H1 y textos en español); la página de SEO, cuando el sitio tenga
resultados propios que enseñar.

## 2026-12-05 — Menú fijo con las secciones de la web y pestañas del catálogo fijas dentro del catálogo
Por qué: la cabecera solo tenía «Sobre mí», «Blog» e idiomas; en una portada de ~7.400 px no había forma de ir a
servicios, soluciones, productos, casos o contacto. Ahora la cabecera es fija y lleva todo eso (en el móvil, tras un
botón «Menú»); el cambio de idioma lleva a la misma página en el otro idioma (sus hreflang) y, si no existe, a su
portada. Las pestañas WEB…PACK vuelven a ser fijas, pero solo mientras se recorre el catálogo (`#catalogo`) y en una
fila que se desliza: la barra fija que se quitó en `1228c21` seguía al visitante por toda la página.
Descartado: `popover` para el menú del móvil (en escritorio el menú tiene que verse siempre) y una página aparte de
productos (dos productos; van en un desplegable).

## 2026-12-05 — Parking de camiones como mini app web en `/es/parking-camiones/`
Por qué: ~31.000 búsquedas al mes de aparcar camiones en España, casi todas KD 0 y en aumento («parking camiones»
9.900 → 14.800/mes en un año); en Google salen directorios flojos. Lo que buscan es «cerca de mí» y «vigilado»: la
página lo resuelve sin instalar nada y lleva a la app de navegación. Datos: el extractor de OSM de la app
(`Navegacion/scripts/osm_pois.py`, mismo criterio) y la lista UE de aparcamientos seguros, revisada a mano: dos
coordenadas oficiales no cuadraban con su dirección y se corrigieron con ella (marcadas `approx`).
Descartado: una página por parking o por zona en la fase 1 (sin datos suficientes serían páginas vacías; van en las
fases 2 y 3) y datos de terceros (DKV, directorios) que no son abiertos.
Fase 2 (mismo día): una página por zona (`src/data/parking-zonas.ts`) solo donde hay búsquedas y datos: Gipuzkoa,
Álava, Barcelona, La Jonquera, Valencia y Madrid. Zona = radio desde un centro, sin geocodificar. Fuera por pocos
datos: Alcázar de San Juan (2.400 búsquedas de un parking concreto que no está en el mapa), Almería, Huesca, Sevilla.
Condicionante: los datos de OSM se generan en local y se suben (`scripts/parkings-datos.mjs`): Vercel no los tiene.
La ubicación del usuario solo se usa en su navegador. OSM exige citarlo (ODbL).
Añadidos a mano (mismo día, `src/data/parkings-manuales.json`, 117 sitios, generado con
`scripts/parkings-manuales.py`): Madrid y Valencia, las zonas más buscadas, no tenían casi parkings de camiones en OSM.
Solo entra lo que publica el propio parking, su red o un organismo, con esa página como enlace («Más información»): las
redes mowiz TRUCK y Moeve Truck Village (coordenadas de sus fichas) y, confirmados uno a uno, Alcázar (Torrejón, 80
plazas), Logival (Silla), Parcava (Paterna), el municipal de Sagunto (SAG), Mercamadrid (web de Mercamadrid), el
municipal de Valdemoro (web de turismo del ayuntamiento), el del Centro de Transportes de Coslada (prensa de 2016: sin
«Vigilado» hasta tener una fuente actual) y Campa Nules. Cuando la fuente no da coordenadas se toman de la ficha de
Google Maps del negocio, comprobando que cae en la calle que da su web. Las 117 direcciones se cotejaron con sus
coordenadas (Nominatim): las que no cuadraban estaban en el límite entre dos municipios; las de mowiz salen de su
ficha, y donde esta solo daba un código Plus, de la ficha Moeve del mismo sitio. Lo que está a menos de 500 m de un certificado o
de otro ya añadido es el mismo sitio y se descarta. Manda la lista UE, luego lo añadido a mano y luego OSM; OSM no se
fusiona consigo mismo (las áreas de cada lado de la autovía son sitios distintos). En las zonas van primero los
parkings y luego las áreas; Madrid pasa a 45 km. El texto de cada zona solo lleva geografía: cuántos parkings y
certificados hay lo escribe la página con los datos, para que no se desfase.
Descartado: copiar fichas de directorios (truckfly, parkingtruck.es: bases de datos protegidas).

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
