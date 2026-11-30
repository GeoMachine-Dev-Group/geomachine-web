---
title: "IA privada o ChatGPT: cuándo tus datos no deben salir de la empresa"
seoTitle: "IA privada o ChatGPT: cuándo tus datos no deben salir"
description: "Las tres opciones reales para usar IA con datos sensibles, lo que tenemos montado en local y lo que hemos aprendido: dónde compensa una IA propia y dónde no."
pubDate: 2026-08-12
updatedDate: 2026-11-30
pillar: "IA"
relatedService: "IA-04"
translationSlug: "bezopasnost-dannyh-ii"
draft: false
---

Usar ChatGPT para el día a día está bien casi siempre. El problema aparece en un momento concreto: cuando lo que vas a pegar no es tuyo para pegarlo. La ficha de un paciente, el expediente de un cliente, las nóminas, un contrato con cláusula de confidencialidad. Ahí la pregunta no es si el modelo es bueno, sino si puedes mandar ese texto a un tercero.

**La respuesta corta:** a la mayoría de las empresas le basta un plan de empresa con contrato de tratamiento de datos. Una IA en tu propia máquina compensa en dos casos: cuando los datos no pueden salir, por ley o por contrato, o cuando se hacen las mismas preguntas a los mismos documentos todos los días. Con veinte preguntas a la semana no compensa: el plan de pago sale más barato que comprar y mantener un equipo.

## Las tres opciones reales

1. **Un asistente público**, gratis o con plan personal. Sirve para lo que ya es público o inventado: redactar un correo genérico, buscar ideas, reescribir un párrafo. No sirve para nada que identifique a una persona o a un cliente.
2. **Un plan de empresa o una API con contrato de tratamiento de datos.** El proveedor se compromete por contrato a no entrenar con tus datos. Es lo que usa la mayoría de las empresas, y está bien. Aun así, tus datos salen de la empresa en cada consulta.
3. **Un modelo en tu propia máquina.** Los datos no salen nunca. A cambio, compras el hardware y el mantenimiento es cosa tuya.

La mayoría de las empresas necesita la segunda. Este artículo va de cuándo hace falta la tercera, y de lo que hemos aprendido usándola.

## Lo que tenemos montado nosotros

En el mismo equipo del artículo sobre [qué hardware necesitas para IA](/es/blog/hardware-para-ia-local/), con una tarjeta AMD Radeon RX 7900 GRE de 16 GB, montamos IA local en agosto de 2026. El 30 de noviembre lo reinstalamos y lo medimos entero:

- **Preguntas a nuestras propias notas.** Las notas de trabajo de todos los proyectos, con datos de clientes y de proyectos, están indexadas en el propio equipo: 558 notas partidas en unos 7.700 fragmentos. Un buscador encuentra los seis más relevantes y un Qwen3 de 14B responde solo a partir de ellos, citando de qué nota sale cada dato. Ni las notas ni las preguntas salen de la máquina. Es el mismo caso que el de una empresa que quiere preguntarle a sus contratos o a su manual interno.
- **Una interfaz en el navegador.** Para el día a día usamos DSH, una interfaz de agente que corre en el propio equipo y se abre en el navegador, conectada a los modelos locales. Enseña también el razonamiento del modelo antes de la respuesta, así que se puede ver por qué contesta lo que contesta.
- **Quién entra lo decides tú.** En nuestro caso la usa una sola persona, así que el servidor de modelos y la interfaz solo responden a la propia máquina, y la interfaz pide además una clave de sesión. Tras cualquier cambio de configuración, un script vuelve a cerrar el servidor de modelos. Para un equipo de varias personas se abre a la red de la oficina, pero con control: cada persona con su usuario y contraseña, solo los equipos autorizados, la conexión cifrada y una VPN para quien trabaje desde fuera, en vez de dejarlo abierto a internet. También se decide qué documentos puede consultar cada uno. Lo que no se hace es dejarlo abierto a cualquiera que se conecte al wifi.
- **El modelo cabe entero en la tarjeta.** Qwen3 14B ocupa unos 11 GB con su memoria de trabajo, carga en 9 segundos y escribe a unos 45 tokens por segundo (un token es, más o menos, una sílaba o una palabra corta).
- **Y modelos más grandes que la tarjeta.** Qwen3 30B pesa 19 GB y no cabe en 16: va un 82 % en la tarjeta y el resto en la memoria del sistema, unos 6 GB de RAM. Funciona, y escribe incluso más rápido, a unos 64 tokens por segundo, porque es de tipo «mezcla de expertos» y en cada palabra solo trabaja una parte del modelo.
- **También vídeo.** En la misma tarjeta tenemos ComfyUI con LTX 2.3, un modelo de vídeo de 22B, para clips cortos sin subir nada a un servicio externo: una animación de producto o un fondo para un anuncio, por ejemplo.

![DSH en local con Qwen3 14B redactando el aviso de cierre de un taller: 27 segundos, 37 tokens por segundo](/images/blog/dsh-qwen3-local.webp)

## Lo que medimos

Le hicimos 23 preguntas a nuestras notas: 20 con una respuesta exacta que sabíamos dónde estaba (una comisión, un límite, un plazo, una variable de configuración) y 3 trampa, cuya respuesta no está en ninguna nota. Lo que importa en las trampas es que el modelo diga «no lo sé» en vez de inventar.

| Montaje | Correctas | Inventadas | Trampas bien rechazadas |
|---|---|---|---|
| Qwen3 14B con el buscador que teníamos (solo por significado) | 12 de 20 | 0 | 3 de 3 |
| Qwen3 14B con búsqueda por significado y por palabras a la vez | 17 o 18 de 20 | 0 | 3 de 3 |
| Qwen3 30B, repartido con la RAM, con el mismo buscador | 19 de 20 | 0 | 3 de 3 |

Con el 14B cada respuesta tarda unos 3 segundos. Con el 30B, unos 13: acierta más, pero razona antes de contestar y la parte que va en la RAM lo frena.

La primera ronda nos enseñó dónde estaba el fallo. En las 8 preguntas que no acertó, el modelo no se inventó nada: siete veces dijo que la respuesta no estaba en las notas y la otra dio el dato con dudas. En esas siete tenía razón, porque el buscador no le había pasado el fragmento con la respuesta: estaba en el índice, pero más abajo de los seis primeros, entre los puestos 7 y 33. No había que cambiar de modelo, sino de buscador. Cambiamos a otro modelo de búsqueda (bge-m3, que va mejor con español y ruso) y lo combinamos con una búsqueda por palabras exactas, que encuentra lo que el significado se salta: un nombre de variable, una cifra, un código. Con eso pasó de 12 a 17 o 18 aciertos (lo pasamos dos veces: el modelo no responde exactamente igual cada vez), sin ninguna respuesta inventada, y eso que entretanto las notas habían crecido de unos 1.640 fragmentos a unos 7.700, lo que hace la búsqueda más difícil. Las que aún falla las responde con un «no está en las notas».

## Lo que hemos aprendido

**1. El modelo local no es tan bueno como los grandes de pago.** Los modelos abiertos que caben en una tarjeta de 16 GB van por detrás de los mejores comerciales, y quien diga lo contrario te está vendiendo algo. Lo comprobamos al [entrenar un modelo pequeño](/es/blog/hardware-para-ia-local/) para escribir fichas de negocios: era rápido, pero se inventaba datos, y nos quedamos con uno más grande. Lo que ganas con una IA propia no es calidad. Ganas que los datos se quedan en casa, que el coste es fijo y que nada deja de funcionar porque un proveedor cambie sus precios o sus condiciones.

**2. Instalar el modelo es lo fácil.** Poner a funcionar un modelo es cosa de una tarde. El trabajo de verdad está alrededor: indexar tus documentos para que responda sobre tu empresa y no sobre el mundo en general, comprobar con preguntas de control que encuentra lo que tiene que encontrar, darle al equipo una interfaz que vaya a abrir, decidir quién puede ver qué y no dejarlo abierto a la red. La mejora más grande que conseguimos no vino del modelo, sino del buscador.

**3. Que quepa en la memoria no basta.** Probamos también gpt-oss, un modelo de 20B que en teoría cabía en la tarjeta: ocupaba 12,5 de los 16 GB. No llegó a arrancar en ninguno de los dos intentos. Antes de comprar hardware para un modelo concreto, hay que probar ese modelo en esa tarjeta. Y la memoria se reparte: al principio cada respuesta tardaba 9 segundos porque el servidor solo admitía un modelo cargado y el buscador y el que responde se turnaban en la tarjeta; al permitir dos a la vez, bajó a 3. Con el 30B, que ocupa la tarjeta y parte de la RAM, nos quedamos sin memoria con el navegador abierto y el sistema cerró programas dos veces el mismo día. Por eso configuramos el contexto a lo que hace falta y comprobamos la RAM libre antes de cargar un modelo grande.

**4. Entrenar el modelo sirve para unas cosas y no para otras.** Un modelo abierto se puede afinar con ejemplos propios para que escriba con tu estilo, siga siempre el mismo formato o haga una tarea repetida más rápido. Lo probamos: entrenamos un modelo de 14B con 272 descripciones de negocios, en una tarjeta gratuita de Kaggle. Salió tres veces más rápido que el modelo grande (1 segundo por ficha frente a 3), pero en 5 de 9 fichas reales tuvo fallos, entre ellos inventarse servicios que el negocio no ofrecía; el grande falló en 1 de 9. Era un primer intento: con más ejemplos, corrigiendo los que estaban mal y repitiendo el entrenamiento mientras se mide cada ronda, un modelo así se puede llevar hasta que acierte en su tarea. Nosotros lo dejamos ahí porque el modelo grande ya hacía bien ese trabajo. Lo que aprendimos: para que la IA sepa cosas de tu empresa, lo que funciona es el buscador sobre tus documentos, no el entrenamiento. Entrenar compensa cuando la tarea es siempre la misma y tienes cientos de ejemplos buenos, y solo después de compararlo con preguntas de control. [En eso también ayudamos](/es/servicios/#ia): preparar los ejemplos, entrenar y medir si de verdad mejora antes de ponerlo a trabajar.

## Cuándo compensa y cuándo no

**Compensa** en dos casos:
- Cuando **los datos no pueden salir**, por ley o por contrato: clínicas, despachos de abogados, asesorías, cualquier empresa con datos de clientes que no quiere depender de la política de privacidad de otro.
- Cuando **se hacen las mismas preguntas a los mismos documentos todos los días**: un equipo que busca en contratos, un soporte que responde con un manual, alguien que saca datos de facturas o formularios. El volumen es lo que justifica tener la máquina.

**No compensa** con un uso ocasional. Si son veinte preguntas a la semana, un plan de empresa con contrato de datos sale más barato que comprar y mantener un equipo para eso. Ten tu propia IA cuando la alternativa te costaría más o cuando los datos no pueden salir, no porque un servidor propio dé más sensación de seguridad.

## Cuánto cuesta

Para comparar, los planes de empresa de los dos asistentes más usados, con los precios que publicaban el 30 de noviembre de 2026:

| Opción | Precio | Para 5 personas, un año |
|---|---|---|
| ChatGPT Business | 21 € por usuario y mes con pago anual (26 € al mes sin él), mínimo 2 usuarios | 1.260 € |
| Claude Team | 18 € por usuario y mes con pago anual (21,04 € al mes sin él), de 2 a 150 personas | 1.080 € |
| IA en tu equipo | La tarjeta gráfica, una vez, más el montaje y el mantenimiento | Depende del equipo que ya tengas |

- **El hardware.** Lo que manda es la memoria de la tarjeta gráfica. La nuestra, de 16 GB, costó entre 650 y 680 € hace unos dos años. Con 16 GB caben enteros los modelos de 8B a 14B, que bastan para clasificar, resumir, extraer datos y buscar en documentos. Los más grandes también funcionan repartidos entre la tarjeta y la RAM del sistema: nuestro 30B acierta más, pero tarda unas cuatro veces más y necesita RAM libre de sobra; con 32 GB y el resto de programas abiertos vamos justos. Una tarjeta de 24 GB lo metería entero.
- **El montaje.** Es el servicio de [IA privada en tu servidor](/es/servicios/ia-privada/); el precio actual está en la página de servicios. Si todavía no sabes qué comprar, la [auditoría de hardware](/es/servicios/#sys) te dice qué tarjeta y qué modelo encajan antes de gastar nada.

Un plan de pago responde mejor y no hay que mantener nada. La máquina propia se justifica cuando los datos no pueden salir o cuando el volumen hace que el plan salga más caro, no por el precio de la tarjeta.

## Lo que no cambia

Sigue siendo IA: se equivoca, necesita a una persona revisando las decisiones importantes y su calidad depende del modelo que pongas. Una IA privada cambia dónde están los datos, no lo que la IA sabe hacer.

---

**¿Manejas datos que no deberían salir de tu empresa?** Cuéntame tu caso y te digo cuál de las tres opciones te encaja, aunque la respuesta sea que no necesitas una IA propia. [Mira qué incluye y cuánto cuesta](/es/servicios/ia-privada/).
