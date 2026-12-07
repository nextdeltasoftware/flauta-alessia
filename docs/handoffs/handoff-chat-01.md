---
inicio: 2026-12-07 11:34
fin: 2026-12-07 15:50
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Opus 5.5 · Alto
fichas: [backlog-producto-escuela-de-musica.md]
---

# Handoff 01 — de la web de flauta a un proyecto de NextDelta

Primer handoff del repo. Hereda de la sesión que construyó la web (commit `df794ff`, sin handoff).

## Qué cambió

- **La web es de NextDelta y está publicada.** Repo `nextdeltasoftware/flauta-alessia`, **público** (el plan
  gratuito de la organización sólo da GitHub Pages a repos públicos; el Jefe de Proyecto lo aceptó: el
  código no tiene nada que proteger). Dirección: https://nextdeltasoftware.github.io/flauta-alessia/.
  Verificada en el navegador: carga entera y sin errores en consola.
- **Láminas: orden por octavas o por notas** (`4a613ef`). Por notas, cada fila es una nota y cada columna
  una octava (4 a 7), cinco hojas; se elige con un grupo de opciones (no un botón que alterna) y se
  recuerda. Ayuda (?) y README al día. Comprobado en el navegador: los dos órdenes, 43 tarjetas por
  octavas, filas alineadas por notas, sin errores; el banco de datos, 374 comprobaciones en verde. **No
  comprobado**: la impresión en papel de la vista por notas (destino: lo prueba el Jefe de Proyecto al
  imprimir; si una tarjeta se sale, ficha).
- **Actualización del cierre (15:38)**: la vista por notas se giró a la forma de Gemini (columnas por
  nota, octavas de grave a agudo, tarjetas en horizontal), con truquitos calculados de la tabla en el
  hueco; y la pantalla Láminas enlaza a las originales de Gemini. Motivo: la primera versión puso las
  notas en filas sólo porque la rejilla ya era de 4 columnas, sin mirar el precedente que había en el
  repo; el de Gemini ganaba (coincide con la pantalla Notas, con las láminas plastificadas y con altura =
  agudo). Comprobado en el navegador: 37 tarjetas y 4 cuadros de trucos sin recortes, sin errores.
- **Segunda actualización del cierre (15:42)**: truquitos con el diseño de Gemini (panel en degradado,
  tarjetas por truco, mascota); el elenco de mascotas preferido de Alessia (jirafa, caballito de mar,
  unicornio, león marino y panda rojo, los tres últimos dibujados nuevos) se reparte por la cabecera, el
  pie, cada lámina y cada cuadro de trucos; y los enlaces a las láminas de Gemini pasan a botones.
  Comprobado en el navegador, sin errores y sin recortes.
- **Tercera actualización del cierre (15:47)**: la leyenda «Cómo se lee» y los truquitos, con el diseño de
  ficha y letra más grande; los accesos a Gemini, como fichas con mascota. **Y refrescar ya trae lo
  último**: el service worker pasa de «primero lo guardado» a «primero la red» (sin internet, lo
  guardado). Comprobado en la web publicada: el primer refresco tras este cambio aún sirve la versión
  anterior, porque lo sirve el service worker viejo; desde el segundo, y en adelante en el primero, sale
  lo nuevo. Sin recortes en los dos órdenes de láminas.
- **Cuarta actualización del cierre (15:50)**: en la última lámina, el dibujo de ejemplo pasa a los huecos
  de la segunda fila, al lado de la última alternativa, y la leyenda gana la fila entera; los textos de
  las manos van enteros en su color. Sin recortes en los dos órdenes.
- **Las láminas originales de Gemini** ya estaban en `fuentes/gemini/` y se publican con la web (HTML y
  PDF, comprobados con 200). No se añadieron a la pantalla: el Jefe de Proyecto prefirió probar antes las
  nuestras, y las de Gemini ya las tiene impresas. Discrepancias de Gemini, tal cual.
- **Documentación mínima**: este handoff, el índice, la ficha del producto y las fuentes del BOIB. No es
  el bootstrap: ver *Decisiones*.

## Decisiones tomadas en vivo

- **Proyecto nuevo, no una rama de DojoCAM.** De los proyectos de la casa se reaprovecha diseño y
  criterio, adaptado; no se copia código.
- **El producto se arranca con el bootstrap completo y los pilares de seguridad**: tendrá tutores,
  familias y datos de menores. Lo de «sin pilares» valía sólo para la web de la flauta.
- **El producto va en un repo nuevo y privado**, con su nombre (pendiente), creado en la sesión de diseño.
  Esta web entrará después como módulo de estudio en casa. Motivo: este repo es público y lleva el nombre
  de una alumna; el del producto tendrá servidor y datos.
- **Esta documentación es pública** (el repo lo es, y Pages sirve también `docs/`). Por eso aquí no hay
  nombres de alumnos ni importes. En el repo del producto, `docs/` será privado y fuera del despliegue.
- **Regla nueva en el global** (`72be6e2`, `ed2f899`), a petición del Jefe de Proyecto: ante una decisión
  de diseño, boceto a ciegas retado tres o cuatro veces, después censo de cómo lo resuelven los proyectos
  de la casa, y contraste con tres salidas (igual / lo nuevo mejor → ficha de migración en el otro / lo
  nuevo peor → se adopta el otro). Cada ADR lleva la sección «Contraste con nuestros proyectos». La
  comprobación por máquina es una ficha del global (`backlog-contraste-en-cada-adr.md`), con disparo
  antes del primer ADR del producto.
- **Sin auditoría de módulo**: el repo no tenía estructura de documentación y el cambio fue una opción de
  pantalla; lo verificado está arriba.

## Entorno

- **El preview del navegador no puede servir ficheros de `~/Documents`** (`getcwd: Operation not
  permitted`: el proceso del preview no tiene permiso sobre esa carpeta). Se probó con una copia en el
  scratchpad de la sesión y `.claude/launch.json` apuntando allí (fuera de git). Hipótesis descartada:
  que fuera el puerto (8743 ocupado); el 404 venía de no poder leer la carpeta.

## Lo siguiente

**Diseño y bootstrap del producto**, en **sesión nueva, Opus 5.5 · Extra (`xhigh`)**, cuando estén las
hojas de cálculo del director (o sin ellas, para el diseño). Lee la
[ficha del producto](../backlog/backlog-producto-escuela-de-musica.md), crea el repo privado con el nombre
que dé el Jefe de Proyecto, ejecuta el bootstrap, muda allí la ficha y la parte en fichas, lee el Decreto
23/2011 y empieza por los ADR de la base (stack, varios centros, roles y pilares) y del cuadrante, con su
contraste. Antes de ese primer ADR, la ficha del global que hace el contraste obligatorio por máquina
(Medio).

## Despacho

Una web de práctica de flauta hecha para una niña se ha convertido en el arranque de un proyecto de
NextDelta: una aplicación para la escuela de música de su colegio, cuyo director lo lleva todo con hojas
de cálculo y correo personal. La web ya está publicada en internet para enseñársela al director y para
usarla en la tablet, y sus láminas se pueden imprimir ahora también agrupando cada nota con sus octavas,
para ver de un vistazo que un Do grave y uno agudo se tocan casi igual.

La sesión fue de producto, no de código. El dolor que hay que curar son los horarios: profesores externos
que dan su disponibilidad, que pueden dar varias materias, aulas que sólo admiten ciertos instrumentos
juntos, y grupos que se hacen por nivel y no por edad. La idea es que el programa proponga el cuadrante y
el director decida. Alrededor: faltas que se pueden recuperar (el profesor ofrece huecos y la familia
elige), y excursiones del colegio que hoy nadie avisa a la escuela de música, de modo que los profesores
esperan a niños que están en un autobús: con la aplicación, el tutor marca la excursión y cada profesor
recibe sólo la lista de los suyos que no vendrán.

Se descartó empezar por la gestión del colegio entero, que choca con la plataforma que el colegio ya
tiene y con las notas oficiales de la Conselleria, y se descartó colgar el proyecto de otro de la casa:
es uno nuevo. Y salió una regla para todos los proyectos: primero se piensa la mejor solución sin mirar
cómo lo hicieron los demás, se reta varias veces, y sólo después se compara, en los dos sentidos.

## Material para El Delta

Tres entradas en `DeltaGest/modulos/diario/material-reservado.md`, sección *Otros especiales* (`812ba8a`):
el nacimiento del proyecto, la trayectoria pública del director con preguntas para una entrevista
(marcada «consultar»), y la regla nueva del global.
