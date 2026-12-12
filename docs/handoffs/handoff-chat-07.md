---
inicio: 2026-12-12 15:21
fin: 2026-12-12 16:39
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Sonnet 5.5 · Medio
fichas: [backlog-vista-2-en-el-ipad.md]
---

# Handoff 07 — Vista 2 reordenada de Notas y Pasajes

Hereda del [06](handoff-chat-06.md). Commits `0e28f8b` a `7ab094d`.

## Qué cambió

- **Vista 2, opcional y reversible**: botón bajo el título («Probar la vista nueva» / «Volver a la vista de
  antes»), también `?vista=2` y `?vista=1`. Es una clase `v2` en `<html>` más `css/vista2.css` y `js/vista2.js`;
  quitarla del todo es borrar esos dos ficheros, el botón y el script de la cabecera de `index.html`.
- **Controles en cajas pastel por tema**: Notas, tres (Tocar, Ritmo y sonido, Cómo se ve); Pasajes, cuatro
  (Tocar, Ritmo, Esperas, Sonido y fichas). Perfil, canción y pasaje, en tres columnas, con ▲ ▼ pegados al
  desplegable del pasaje. Los botones que borran, en rojo. Títulos de las cajas centrados.
- **Cómo se ve (Notas)**: flechas con radios uno bajo otro, raya vertical, y a la derecha Tarjetas y, tras otra raya,
  «Tapar los dedos / (¿te la sabes?)» con Ocultar todas.
- **Para empezar**: bloque a la izquierda, título centrado sobre sus botones, etiquetas largas en dos mitades parejas.
- **Teclado (Notas y Pasajes)**: la equivalencia (Re♭…) junto al nombre y contorno completo de cada columna.
- **Cambios que valen también en la vista de antes**: de «Elige de 3 a 5» a **hasta 6 notas**; el bucle **funciona
  desde una sola nota** (antes pedía 2); **tempo hasta 240** (antes 120 en Notas y 180 en Pasajes); **Flechas con
  radios** en vez de desplegable; con **alteradas ocultas**, las 7 columnas se reparten todo el ancho.

## Decisiones

- **La vista nueva convive con la de antes, activada por clase, no una subcarpeta**: yo, a partir de lo que pidió el
  Jefe de Proyecto (que revertir sea fácil).
- **Colores y alegría se conservan; sólo se ordena**: el Jefe de Proyecto, tras ver una primera versión sobria.
- **Cajas por tema con el nombre centrado**: el Jefe de Proyecto.
- **Flechas como radios**: el Jefe de Proyecto lo sugirió; lo apliqué en las dos vistas.
- **Hasta 6 notas y bucle desde 1**: el Jefe de Proyecto.
- **Tempo máximo 240**: yo (el 240 es mío; dijo que 120 no tenía sentido).
- **Sin alteradas, estirar las 7 columnas**: yo; descarté mascotas y fichas opacas (adornos que dejarían de hacer falta).
- **Mover «Ocultar alteradas» y «Tapar los dedos» de sitio con JS en la vista 2**: yo.

## Probado y no probado

Probado en el navegador de la app a 1100 px y con la nube ausente (Pasajes con los paneles forzados a mostrarse):
la disposición de Notas y de Pasajes, el cambio de vista, un bucle de una nota y las pruebas de datos y de Pasajes
(en verde). **No probado**: en el iPad real (vertical y horizontal), por debajo de 900 y de 520 px, Pasajes con un
perfil y canciones reales, el bucle sonando a 240, ni la vista 2 con el teclado en 4 columnas. Va a la
[ficha de la vista 2 en el iPad](../backlog/backlog-vista-2-en-el-ipad.md).

## Siguiente

Que Alessia o la profesora la prueben en el iPad ([ficha](../backlog/backlog-vista-2-en-el-ipad.md)): Bajo, en
sesión nueva. Después, si gusta, quitar la vista de antes o dejarla como opción. La
[validación de la profesora](../backlog/backlog-validacion-de-la-profesora.md) sigue pendiente (Alto).

## Despacho

La web de la flauta tiene ahora una segunda forma de ver Notas y Pasajes, más ordenada: los controles están
agrupados por lo que hacen, en cajas de colores con su título, en vez de una tira de botones sueltos. Se puede
cambiar de una forma a otra con un botón bajo el título, así que si no gusta se vuelve a la de siempre sin perder
nada. Además, tres cosas valen ya para todos: se pueden marcar hasta seis notas, el bucle sirve incluso con una
sola nota (para practicar el sonido) y el metrónomo llega hasta 240 pulsos por minuto, porque 120 se quedaba corto.
Al ocultar las notas con sostenido o bemol, las que quedan se reparten todo el ancho y no queda un hueco vacío.

## Material para El Delta

Ninguno.
