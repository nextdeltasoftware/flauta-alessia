# Mi estudio de flauta (y violín)

Web para practicar la flauta travesera (sistema Boehm con pie de Do, de Do4 a Do7 — 37 notas) y el
violín (1.ª posición, cuerdas Sol · Re · La · Mi, de Sol3 a Si5 — 29 notas), nivel 0. Es estática y no
necesita servidor: funciona en el ordenador, en el iPad y en GitHub Pages.

## Qué hace

- **Selector de instrumento (`🪈 Flauta` · `🎻 Violín`)** en la cabecera: cambia de instrumento al instante
  y recuerda el último elegido. Cada instrumento conserva sus propias notas seleccionadas, alternativas,
  preferencias y marcas sin pisar las del otro.
- **Notas**: eliges hasta 6 notas (el bucle funciona desde una) en columnas por familia (Do 4·5·6·7, Do♯ 4·5·6…
  en flauta; Do 4·5… Sol 3·4·5… Si 3·4·5 en violín), o un grupo rápido para empezar (en flauta: Si·La·Sol,
  Do a Sol graves, Sol y su octava…; en violín: las 4 cuerdas al aire, tetracordos de cada cuerda,
  Estrellita…). Cada tarjeta tiene el pentagrama en clave de sol, el dibujo del instrumento (en flauta:
  mano izquierda en azul, derecha en coral; en violín: diapasón horizontal con las 4 cuerdas en colores
  Sol/Re/La/Mi, cejilla `0`, cintas guía `C1–C4` en escala física real con corte abierto y número de dedo `0–4`, más un esquema de proporción real del violín entero en la ayuda `?`, en Fundamentos y en Láminas), el nombre con su enarmónico y el
  sonido sintetizado del instrumento (botón o tocando el dibujo). En flauta, Si♭ tiene tres digitaciones
  (1 y 1, pulgar, palanca) y Fa♯ dos (MD 3, MD 2); en violín, Re4, La4 y Mi5 ofrecen cuerda al aire (`0`) o
  `4.º dedo`, y las notas del 6.º semitono (Do♯4, Sol♯4, Re♯5, La♯5), `3.er dedo alto` o `4.º dedo bajo`.
  - **Tapar los dedos**: esconde la flauta para adivinar cómo se toca; al tocarla se ve.
  - **Bucle**: un compás de cuenta y luego el metrónomo (clic activado por defecto, se puede quitar) recorre
    las notas elegidas. La tarjeta que suena se ilumina y marca en ámbar, con flecha ↓/↑, las llaves que
    cambian hacia la siguiente.
- **Pasajes**: trozos de una canción para repasar con su ritmo. Cada perfil (basta un nombre, sin
  contraseña) guarda sus canciones, y cada canción sus pasajes; se ven desde cualquier aparato. Se añaden
  notas y silencios eligiendo la figura (redonda a semifusa) y el puntillo; cada ficha dice en qué compás
  y pulso cae. Cada pasaje tiene su compás (2/4, 3/4, 4/4), su tempo, sus **compases de espera** antes de
  empezar y los de **entre vueltas** (por defecto, los mismos). El bucle repite el pasaje iluminando la ficha
  que suena; si el último compás queda corto, avisa y lo completa con silencio.
- **Fundamentos**: lo básico de la música para niñas de 7 a 10 años, presentado por las mascotas, en tres
  zonas, como en el conservatorio:
  - **Lenguaje musical**, lo común a cualquier instrumento: el sonido y sus cualidades, ritmo (pulso,
    acento, compás, figuras, puntillo y ligadura), notas y claves (pentagrama que suena, claves de sol, fa
    y do, octava, tono y semitono, alteraciones), signos (una partitura en la que se toca cada parte,
    repeticiones, da capo, calderón, ligaduras), expresión (matices, tempos y articulación, todo con
    sonido), historia de la música y la orquesta.
  - **Mi instrumento**: flauta, piano y violín, cada uno con su historia, sus partes, cómo suena, cómo se
    cuida y música e intérpretes.
  - **Retos**: partidas de 10 retos de siete tipos (elegir, verdadero o falso, unir con flechas, completar
    frases, rellenar casillas, ordenar y leer notas), sacados de más de 200 y siempre en otro orden, de
    todos los temas o de uno. Estrellas y mejor marca.
- **Afinador**: con el micrófono, de Sol3 a Do7. Nombre de la nota, aguja en cents y la tarjeta de la nota
  que suena. En violín añade cuatro botones de referencia audible con las cuerdas al aire (Sol3, Re4, La4, Mi5).
- **Notas largas** (en violín, **arco largo**): tres pulsos para prepararse, campanita y a tocar, con
  objetivo en segundos y mejor marca por nota. Con la casilla del micrófono, el reloj arranca y para solo.
- **Láminas**: hojas A4 apaisadas para imprimir, con dos órdenes por instrumento que se recuerdan:
  - En **flauta**: **por octavas** (cuatro hojas: octavas 4, 5 y 6; Do7 con las alternativas y la leyenda) o
    **por notas** (cinco hojas, como las de Gemini: tres notas por hoja con sus octavas de grave a agudo y
    truquitos; la última, las alternativas y la leyenda).
  - En **violín**: **por cuerdas** (cuatro hojas: Sol, Re, La y Mi, cada una con sus 8 notas del 0 al 4.º
    dedo y truquitos de la cuerda) o **por octavas** (octavas 3, 4 y 5, más la hoja de alternativas y cómo se
    lee el diapasón).
- **Las láminas originales de Gemini** están en `fuentes/gemini/` (HTML y PDF) y se publican con la web,
  para volver a imprimirlas tal cual; la pantalla Láminas enlaza al PDF y a la página.
- **Sin internet**: es una PWA. En el iPad, desde Safari: Compartir → Añadir a pantalla de inicio.
- Mientras suena el bucle, el afinador o una nota larga, la pantalla no se apaga.
- Lo elegido (notas, tempo, digitaciones) se recuerda en el propio navegador, separado por instrumento. Las
  marcas de notas largas de flauta van al perfil si hay uno elegido en Pasajes; las de violín se quedan
  siempre en el navegador para no acercarse al tope de 40 marcas que fijan las reglas de Firestore.

## Cómo abrirla

- **Con doble clic** en `index.html`: va todo menos el micrófono (el navegador sólo lo da en https o
  localhost) y el modo sin internet.
- **En local con servidor**: `python3 -m http.server 8744` dentro de la carpeta y abrir
  `http://localhost:8744`.
- **GitHub Pages**: subir el repositorio y activar Pages sobre la rama `main`, carpeta raíz. Las rutas
  son relativas y hay `.nojekyll`, así que no hace falta configurar nada más.

## Las digitaciones

Todas viven en una sola tabla, [`js/datos.js`](js/datos.js). De ella salen las tarjetas, el bucle, el
afinador y las láminas: no hay otra copia.

Cada digitación guarda **lo que dice cada fuente, tal cual se leyó**, y las llaves que se pintan:

| Fuente | Qué es |
|---|---|
| Gemini | La lámina de `fuentes/gemini/`. Hace de libro de Trevor Wye: no hay foto del libro y se acordó usar las digitaciones de Gemini. |
| WFG | Woodwind Fingering Guide, tabla básica (wfg.woodwind.org/flute), en su notación de texto, que traduce `leerWfg()`. |
| MuseScore | musescore.com/articles/materials/flute/flute-fingering-chart, tabla en texto. |

Si una digitación está confirmada **no se escribe a mano: se calcula**. Está confirmada si la recogen al
menos dos fuentes y todas dicen lo mismo que lo que se pinta. Si no, la tarjeta y la lámina llevan
**⚠ A confirmar con la profe**, y la tarjeta enseña qué dice cada fuente.

Hoy quedan cuatro a confirmar:

- **Do4**: la WFG anota sólo la llave de Do del pie; Gemini y MuseScore, las dos (Do y Do♯). Se pintan las dos.
- **Si♭4 y Si♭5 con palanca**: sólo la WFG la escribe entera. Gemini marca la palanca como alternativa
  sin decir qué dedos quedan.
- **Si♭6**: la WFG y MuseScore coinciden en pulgar + MD 1 + trino 1; Gemini traía MI 1 + trino 1, sin
  pulgar. Se pinta la de las dos webs.

La tabla de Yamaha (la segunda fuente pedida) no se pudo leer: el servidor rechaza la descarga
automática y el visor de PDF del navegador de trabajo no pintaba la página. Por eso la segunda web es
MuseScore, que llega a Do7. Detalle en [`fuentes/README.md`](fuentes/README.md).

**Para corregir una digitación** (por ejemplo, cuando la profe confirme una): se cambia en `js/datos.js`
y se pasa el banco, que dice si la lista de avisos cambia:

```bash
node pruebas/datos.test.js
```

El banco comprueba que hay 37 notas cromáticas, que la columna de Gemini es copia fiel de la lámina
original (la lee del HTML, no de una transcripción), que el lector de la WFG traduce bien y que los avisos
son exactamente los esperados. Si se confirma una digitación, se actualiza también la lista `esperados`.

### Violín (1.ª posición, Sol3–Si5)

Todas viven en [`js/datos-violin.js`](js/datos-violin.js), con la misma regla calculada de confirmación
(confirmada si la recogen al menos dos fuentes y coinciden en cuerda y dedo) y el semitono derivado de la
cuerda y la nota. Las fuentes, leídas el 21/12/2026 (detalle en [`fuentes/README.md`](fuentes/README.md)):

| Fuente | Qué es |
|---|---|
| ViolinOnline | ColorAll 1st Position (`violinonline.com/fingeringchart.html`, lámina `vlnfingering-1st.gif` y Lesson 3 Finger Patterns). Cubre las 29 notas y el 4.º dedo en Re4, La4 y Mi5. |
| Violin-Tuner | First Position Staff Chart (`violin-tuner.org/finger-chart`, lámina `First-Position-Staff-Chart.png`). Cubre las 29 notas y el 4.º dedo. |
| Yamaha | Musical Instrument Guide — Violin Fingering (`yamaha.com/en/musical_instrument_guide/violin/play/play003.html`, `play_p03_01.jpg`). Cubre las 17 notas naturales y el 4.º dedo. |

Todas las digitaciones principales (29 notas) y las tres equivalencias de 4.º dedo (Re4, La4, Mi5) están
confirmadas. Quedan cuatro alternativas enarmónicas del 6.º semitono **⚠ A confirmar con la profe**:
Do♯4/Re♭4 (4.º dedo bajo), Sol♯4/La♭4 (4.º dedo bajo), Re♯5/Mi♭5 (3.er dedo alto) y La♯5/Si♭5 (3.er dedo
alto), porque las láminas consultadas anotan sólo una de las dos grafías (sostenido con 3 en Sol y Re; bemol
con 4 en La y Mi). Se comprueba con `node pruebas/violin.test.js`.

## Por qué está hecha así

- **Scripts clásicos, no módulos de JavaScript**: los módulos no cargan abriendo el fichero con doble
  clic (`file://`), y debía funcionar así. La excepción es `js/nube.js`, que carga Firestore: con doble
  clic, Pasajes dice que no hay nube y el resto funciona igual.
- **Sin dependencias, salvo la nube de Pasajes**: todo el sonido se sintetiza con Web Audio (nota de flauta
  y clic) y la letra es la redondeada del sistema (SF Rounded en el iPad). La única librería de fuera es
  Firestore (Firebase, de Google), con la versión fijada en `js/nube.js`; el service worker la guarda para
  usarla sin internet.
- **Perfiles en Firestore, sin contraseña** (08/12/2026): un perfil es un nombre, y lo que guarda son pasajes
  y marcas, no datos personales. Se eligió Firestore porque trae hecha la copia sin conexión y la subida al
  volver la red; Supabase duerme los proyectos gratuitos tras una semana sin uso, y un servidor propio no
  existía. **Lo que cuesta**: cualquiera con la URL puede cambiar o vaciar un perfil. Las reglas
  ([`firestore.rules`](firestore.rules), que se publican a mano en la consola de Firebase) sólo limitan la
  forma de lo que se guarda y no dejan borrar perfiles. Cada perfil es un documento con las canciones y los
  pasajes en mapas por identificador, para que cada cambio se escriba en su campo: dos aparatos que tocan
  pasajes distintos no se pisan; si tocan el mismo, gana el último en subir.
- **El contenido de Fundamentos se contrastó con fuentes** (08/12/2026), no se escribió de memoria: la flauta
  de Hohle Fels (unos 35.000 años, hueso de buitre), Guido d'Arezzo y el himno *Ut queant laxis* (el Ut
  pasó a Do en el siglo XVII), Cristofori y el piano (hacia 1700; las fuentes dudan entre 1700 y 1709), la
  flauta de Boehm (1847), los violines de Andrea Amati (hacia 1560; el más antiguo fechado, 1564, con la
  etiqueta en duda) y los tres pedales del piano de cola. Donde las fuentes no dan una fecha exacta, el texto dice «hacia» o «unos». Las
  lecciones viven en `js/fundamentos-lecciones.js` y los retos en `js/fundamentos-datos.js`, con la respuesta
  buena siempre en su sitio (la primera opción, las palabras en orden, la lista ordenada) y la partida
  barajando; su banco comprueba cada reto según su tipo, la partida y la corrección.
- **Lenguaje musical y Mi instrumento van aparte** (08/12/2026, a petición del Jefe de Proyecto): lo común a
  todas las alumnas no debe ir teñido de un instrumento, y lo de cada instrumento lo mira quien lo toca.
- **Pasajes cuenta en negras**: los compases que se ofrecen (2/4, 3/4, 4/4) tienen la negra como pulso. El
  6/8 se dejó fuera porque su pulso es la negra con puntillo y cambiaría el metrónomo. Con fusa y semifusa
  los pulsos caen en treintaidosavos de negra, y cada ficha los escribe en fracción (1³⁄₁₆), nunca en decimales. El ritmo se calcula
  en `js/pasajes.js`, sin pantalla ni sonido, y lo comprueba su banco.
- **El metrónomo programa los clics en el reloj de audio** con antelación, no con `setInterval`, que se
  desfasa cuando el iPad va justo.
- **El afinador detecta la altura por autocorrelación normalizada** (McLeod NSDF) sobre 4096 muestras del
  micrófono, con suelo en 160 Hz (cubre desde Sol3 = 196 Hz del violín hasta Do7 = 2093 Hz de la flauta,
  probado con ondas sintéticas con 2.º armónico dominante).
- **Modo violín sin romper nada de flauta** (21/12/2026):
  - **Selector en la cabecera, no en las pestañas**: las seis pestañas ya van justas en una fila en iPad
    vertical (744 px); poner el selector bajo el subtítulo mantiene la barra de pestañas intacta.
  - **Diapasón horizontal con paleta ColorAll**: misma relación de aspecto (`252 × 86`) que la flauta,
    cuerda aguda (Mi) arriba y grave (Sol) abajo como el pentagrama y la lámina de Yamaha, cejilla `0` a la
    izquierda, cintas guía `C1–C4` en escala física real (`1 - 2^(-k/12)`), borde abierto a la derecha para
    mostrar que es un zoom de la 1.ª posición (⅓ de la cuerda) y colores Sol=azul, Re=ámbar, La=verde,
    Mi=morado (siempre con nombre). Se añade además un esquema de proporción real del violín entero y guía
    para pegar las cintas con el afinador en la ayuda `?`, en Fundamentos y en la hoja 4 de Láminas A4.
  - **Estado separado y Pasajes sin pérdida**: el estado de flauta sigue intacto en `localStorage['flauta-alessia']`
    y el de violín vive en `localStorage['flauta-alessia-violin']`. En Pasajes, `limpiarPasaje` valida contra
    la unión de ambos instrumentos para no borrar nunca notas ajenas al cambiar; una nota fuera del rango del
    instrumento activo pinta su pentagrama y avisa qué instrumento abrir. Las marcas de arco largo de violín
    se guardan solo en local para no tocar ni rozar el límite de 40 marcas de `firestore.rules`.
  - **Síntesis Web Audio de violín**: diente de sierra + triángulo ligeramente desafinado, filtro pasa-bajos
    y resonancias de caja (~460 Hz) y puente (~2200 Hz), con ataque suave de arco y vibrato tardío. También la
    usan `Fundamentos → El sonido (Timbre)` y `Mi instrumento → Violín`.
- **El dibujo de la flauta sale de una tabla de geometría** con las coordenadas del de Gemini, para poder
  marcar cualquier llave. El color nunca va solo: las llaves que cambian llevan flecha, y cada dibujo tiene
  su texto alternativo con las llaves en palabras.
- **El elenco de mascotas**: jirafa y caballito de mar (los de Gemini), unicornio, león marino y panda rojo,
  repartidos por la cabecera, el pie, las láminas y los truquitos; nunca dentro del dibujo de las llaves.
- **Pantalla siempre clara**: no hay modo oscuro; la web lo declara (`color-scheme: light`) para que el iPad
  no oscurezca los controles.

## Lo que no está comprobado

- **El modo sin internet** (service worker) no se pudo probar: el navegador de trabajo no admite service
  workers. Se comprueba en GitHub Pages: abrir la web, ponerla en modo avión y recargar.
- **El micrófono** (afinador y notas largas con micrófono) no se probó con sonido real; el código de
  detección no ha oído una flauta todavía.
- **La impresión real**: las cuatro láminas se midieron en pantalla y ninguna tarjeta se sale de su
  hueco, pero no se ha impreso ninguna. En el cuadro de impresión: horizontal y sin márgenes.
- **El sonido** se probó sólo en el navegador de trabajo, no en el iPad.
- **Fundamentos en el iPad**: el sonido de los matices (el volumen de pp a ff) y el teclado sólo se han oído en el
  navegador de trabajo, y los juegos se han probado con ratón, no con el dedo. **El contenido** está contrastado
  con fuentes, pero no lo ha revisado ningún profesor. Se ha medido que las seis pestañas caben en una fila desde 744 px de ancho (iPad mini en
  vertical), no en un iPad de verdad.
- **Pasajes sin internet**: la copia local de Firestore no se ha probado en modo avión; se comprueba igual
  que el resto, en GitHub Pages.
- **Violín en hardware real**: el timbre sintetizado de violín en el altavoz del iPad, el afinador oyendo un
  violín real (en especial la cuerda Sol3), la impresión en papel de las láminas de violín y la revisión de
  las digitaciones y grupos por un profesor de violín. Todo ello queda en la TPAH de
  [`docs/backlog/backlog-violin-primera-posicion.md`](docs/backlog/backlog-violin-primera-posicion.md).

## Estructura

```
index.html            la página
css/estilos.css       estilos de pantalla e impresión
js/datos.js           LA tabla de digitaciones de flauta y sus fuentes
js/datos-violin.js    LA tabla de digitaciones de violín (1.ª posición) y sus fuentes
js/dibujos.js         pentagrama, flauta, diapasón de violín y mascotas
js/sonido.js          notas sintetizadas (flauta y violín), clic, metrónomo
js/oido.js            micrófono y detección de altura (Sol3–Do7)
js/pasajes.js         el ritmo de los pasajes: figuras, compases, la vuelta del bucle
js/app.js             adaptador de instrumento, Notas, Afinador, Notas largas y Láminas
js/pantalla-pasajes.js  la pantalla Pasajes
js/fundamentos-datos.js los retos de Fundamentos, la partida y la corrección
js/fundamentos-lecciones.js  las lecciones de Fundamentos: texto, dibujos y sonidos
js/pantalla-fundamentos.js  la pantalla Fundamentos de música
js/nube.js            Firestore: perfiles, canciones y pasajes (módulo)
firestore.rules       reglas de la base, que se publican a mano en la consola de Firebase
sw.js, manifest.webmanifest, img/   PWA e iconos
pruebas/datos.test.js banco de la tabla de flauta
pruebas/violin.test.js banco de la tabla de violín, dibujos, SW y detección en graves
pruebas/pasajes.test.js  banco del ritmo de los pasajes
pruebas/fundamentos.test.js  banco de los retos
fuentes/              la lámina de Gemini (HTML y PDF) y la nota de fuentes
```

Las versiones nuevas llegan solas: con internet, la web pide siempre lo último y refrescar lo enseña; sin
internet, enseña lo guardado. No hay que tocar nada en `sw.js` al cambiar un fichero.
