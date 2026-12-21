---
inicio: 2026-12-21 18:31
fin: 2026-12-21 18:48
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Gemini 4 Neon · Extra
agente: quasar
fichas: [backlog-violin-primera-posicion.md]
---

# Handoff 09 — Modo violín completo (1.ª posición) en rama `feat/violin`

Hereda del [08](handoff-chat-08.md). Sesión experimental autónoma en `/yolo` con `Gemini 4 Neon · Extra`
trabajando sobre una rama separada (`feat/violin`) sin tocar `main` ni desplegar en GitHub Pages, tal como
pidió el Jefe de Proyecto.

## Qué cambió

- **Selector de instrumento (`🪈 Flauta` · `🎻 Violín`)** en la cabecera (`index.html`, `css/estilos.css`,
  `js/app.js`), bajo el subtítulo para conservar las 6 pestañas en una sola fila en iPad vertical (744 px).
  Cada instrumento conserva su propio estado en `localStorage` (`flauta-alessia` intacto para flauta;
  `flauta-alessia-violin` para violín; `flauta-alessia-instrumento` para recordar el elegido).
- **Tabla única de digitaciones de violín** (`js/datos-violin.js`): 29 notas cromáticas en 1.ª posición
  (`Sol3` a `Si5`) contrastadas contra tres fuentes primarias abiertas el 21/12/2026 (`ViolinOnline`,
  `Violin-Tuner.org` y `Yamaha`; descartada `fingeringchart.org` por un error verificado en `G5`). Incluye
  alternativas de 4.º dedo en `Re4`, `La4` y `Mi5` (confirmadas por las 3 fuentes) y alternativas enarmónicas
  en el 6.º semitono (`Do♯4`, `Sol♯4`, `Re♯5`, `La♯5`, marcadas `⚠ A confirmar con la profe` por cálculo
  automático de `estadoDe`).
- **Dibujo vectorial del diapasón y graves en el pentagrama** (`js/dibujos.js`): `violin()` horizontal con la
  misma relación `252 × 86` que la flauta, cuerdas `Mi / La / Re / Sol` de aguda a grave (como Yamaha y el
  pentagrama), paleta ColorAll (Sol azul, Re ámbar, La verde, Mi morado, siempre con etiqueta y grosor),
  cejilla `0`, cintas guía `1ª–4ª` y flechas de cambio (`↓` verde / `↑` morado) en bucle hacia la siguiente o
  desde la anterior. Ajuste de `pentagrama()` para notas con dos líneas adicionales inferiores (`Sol3`, `La3`).
- **Sonido y oído** (`js/sonido.js`, `js/oido.js`): síntesis Web Audio de violín (diente de sierra +
  triángulo desafinado, pasa-bajos y resonancias de caja/puente, ataque de arco y vibrato tardío) usada en
  Notas, Pasajes, Afinador, Notas largas y Fundamentos (`El sonido → Timbre` y `Mi instrumento → Violín`).
  Detector de altura ampliado a `fftSize = 4096` y suelo `160 Hz` para cubrir desde `Sol3` (196 Hz) hasta
  `Do7` (2093 Hz), verificado en Node incluso con 2.º armónico dominante.
- **Integración en todas las pantallas**:
  - **Notas**: 7 grupos «Para empezar» de iniciación (4 cuerdas al aire, tetracordos por cuerda, Estrellita,
    naturales), tarjetas coloreadas por cuerda, tapar/retapar dedos, bucle y ayuda (`?`) adaptada.
  - **Pasajes** (`js/pantalla-pasajes.js`): teclado, timbre y flechas del instrumento activo; `limpiarPasaje`
    valida contra la unión de flauta y violín para no borrar jamás notas del otro instrumento en Firestore; las
    notas fuera de rango muestran su pentagrama con aviso claro.
  - **Afinador**: 4 botones de referencia audible de cuerdas al aire (`Sol3`, `Re4`, `La4`, `Mi5`) coloreados
    por cuerda.
  - **Notas largas (arco largo)**: textos de arco y marcas de violín guardadas en `localStorage` aparte para
    no rozar el tope de 40 marcas de `firestore.rules`.
  - **Láminas A4**: dos órdenes en violín — **por cuerdas** (4 hojas × 8 notas del `0` al `4.º` dedo con
    trucos de cada cuerda) y **por octavas** (4 hojas: octavas 3, 4 y 5 + alternativas y guía), con ajuste
    CSS en `.tarjeta.pendiente` para cero recortes.
  - **Fundamentos** (`js/fundamentos-lecciones.js`, `js/pantalla-fundamentos.js`): botón `🎻 Violín` en
    *Timbre*, voz de violín en las 4 cuerdas y sincronía con `Mi instrumento`.
- **Caché offline y documentación**: `sw.js` sube a `flauta-v11` incluyendo `js/datos-violin.js`; actualizados
  `README.md`, `fuentes/README.md` y creada la ficha
  [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md) (`sin_certificar`).

## Decisiones

- **Qué construir en esta sesión experimental**: modo violín completo (1.ª posición) frente a las fichas abiertas que esperan decisiones humanas o respuesta externa — yo (encajaba con la sugerencia explícita del Jefe de Proyecto y sin bloqueos de negocio).
- **Dejar todo en la rama `feat/violin` sin fusionar a `main` ni desplegar en Pages**: el Jefe de Proyecto («e impleméntalo en una rama por si no me gusta»).
- **Selector de instrumento en la cabecera, bajo el subtítulo**: yo (no rompe la fila única de 6 pestañas en iPad vertical 744 px).
- **Orientación horizontal del diapasón (`Mi` arriba, `Sol` abajo, `0` a la izquierda) y paleta ColorAll**: yo (coincide con Yamaha, el pentagrama y los cuatro pasteles de la web, y comparte `252 × 86` con la flauta).
- **Descartar `fingeringchart.org` y contrastar contra `ViolinOnline`, `Violin-Tuner.org` y `Yamaha`**: yo (`fingeringchart.org` traía `G5` erróneo como 3.er dedo).
- **Conservar `localStorage['flauta-alessia']` intacto y guardar violín en `flauta-alessia-violin`**: yo (cero migración ni pérdida de datos existentes).
- **Validar eventos de Pasajes contra la unión de ambos instrumentos y pintar aviso en notas fuera de rango**: yo (evita borrar silenciosamente notas del otro instrumento al editar en Firestore).
- **Guardar marcas de arco largo de violín sólo en local, sin escribir en `d.marcas` de Firestore**: yo (evita superar el límite `marcas.size() <= 40` de `firestore.rules` desplegado en producción).
- **Ampliar `js/oido.js` a `fftSize = 4096` y suelo `160 Hz`**: yo (el suelo anterior de `220 Hz` impedía detectar `Sol3` y `Sol♯3`).

## Probado y no probado

Probado: sintaxis con `node --check` en todos los `js/*.js` y `sw.js`; suite completa en Node con **3.978 comprobaciones y 0 fallos** (`datos` 374, `pasajes` 24, `fundamentos` 3.229, `violin` 351 — incluyendo falsación previa de `oido.js` en `Sol3`/`Sol♯3` y ondas con 2.º armónico dominante); verificación funcional y visual en **Chrome headless real** (`18/18` en verde, 0 errores de consola): Flauta intacta, Violín Notas con 4 cuerdas/alternativas/tapar/bucle activo con flechas `↓`/`↑`, Afinador con 4 botones coloreados, Notas largas, Pasajes con nube falsa en memoria preservando notas mixtas `G3/A4/C6`, Láminas A4 de violín (por cuerdas y por octavas) y flauta medidas sin recortes, Fundamentos e iPad vertical 744 px (capturas inspeccionadas). No se tocó Firestore real ni `main`.

**No probado**: sonido sintetizado de violín en el altavoz del iPad, micrófono oyendo un violín real, impresión real en papel de las láminas de violín, modo sin internet (`sw.js`) en iPad y revisión pedagógica de un profesor de violín (todo en la TPAH de [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md)).

## Siguiente

Según `~/.gemini/GUIA-MODELOS-Y-ESFUERZO.md` (*«Antigravity: con qué trabaja Quasar»*, verificada el **13/12/2026 00:45**):

- Revisar la rama `feat/violin` en local o iPad (TPAH de [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md)): si convence, fusionar `--no-ff` en `main`, borrar la rama y publicar en GitHub Pages en una **sesión nueva en `Gemini 4 Neon · Medium`** (gesto mecánico y acotado, o pequeños ajustes visuales que surjan al probarla).
- Si además se quiere guardar marcas de violín en la nube, implicará ampliar `firestore.rules` y desplegar reglas: **sesión nueva en `Gemini 4 Neon · High`** (igual que [backlog-validacion-de-la-profesora.md](../backlog/backlog-validacion-de-la-profesora.md)).

## Despacho

La web de práctica de flauta ya sabe enseñar también violín en primera posición, de Sol3 a Si5, montado entero en una rama aparte para probarlo sin alterar la versión publicada. En la cabecera aparece un selector entre Flauta y Violín que mantiene intactas las seis pestañas en una fila en el iPad y guarda aparte las preferencias de cada instrumento para no tocar nada de lo que ya estaba guardado.

Cada nota de violín se dibuja sobre un diapasón horizontal con las cuatro cuerdas ordenadas de aguda arriba a grave abajo —igual que en el pentagrama—, con la cejilla a la izquierda, las cuatro cintas guía de iniciación y un código de color distinto por cuerda acompañado siempre de su nombre. Las digitaciones se contrastaron contra tres fuentes primarias distintas (descartando una cuarta tras detectar un error en una nota) y siguen la misma regla que la flauta: las veintinueve notas principales y las alternativas de cuarto dedo coinciden y salen confirmadas, mientras que cuatro alternativas enarmónicas poco unánimes llevan el aviso para preguntar a la profesora.

El cambio obligó a resolver tres problemas reales que habrían fallado en silencio: el detector de afinación no escuchaba por debajo de 220 hercios y dejaba muda la cuerda Sol del violín, así que se bajó el suelo hasta 160 hercios y se comprobó con ondas ricas en armónicos; la pantalla de Pasajes descartaba al leer cualquier nota fuera del instrumento activo y habría borrado notas al cambiar entre flauta y violín, así que ahora valida contra ambos y muestra un aviso sin tocar los datos; y las marcas de arco largo del violín se guardan sólo en el aparato para no chocar con el límite de cuarenta marcas que vigilan las reglas de la base de datos en producción. Todo ello incluye voz sintetizada de violín —que ahora también suena en Fundamentos— y cuatro láminas A4 imprimibles ordenadas por cuerdas o por octavas, revisadas sin recortes en un navegador real.

## Material para El Delta

Ninguno.
