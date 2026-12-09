---
inicio: 2026-12-09 14:44
fin: 2026-12-09 14:59
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Sonnet 5.5 · Medio
fichas: [backlog-validacion-de-la-profesora.md]
---

# Handoff 06 — Ajustes de Pasajes y Notas

Hereda del [05](handoff-chat-05.md). Cambios de uso tras probarlo Alessia; commits 44dc750 y el del tamaño de Notas.

## Qué cambió

- **Pasajes, scroll**: repintar las fichas guarda dónde estaba la pantalla y qué control tenía el foco, y los
  devuelve (`pintarFichas` envuelve a `construirFichas`). Cambiar una duración ya no manda arriba.
- **Bucle**: tocar o desplazar la pantalla pausa el seguimiento (no el bucle); «⤓ Seguir la nota que suena»
  lo reanuda. Se eligió esto antes que parar el bucle porque deja subir y pararlo, y el bucle sigue.
- **Tempo** (Notas y Pasajes): barra de 1 en 1 más número editable (`enlazarTempo`, en `js/app.js`).
- **Ocultar alteradas**: casilla en el selector de Notas y en el teclado de Pasajes; se recuerda.
- **Pasajes**: ▲ ▼ reordenan (se reescribe `creado` de toda la canción), ⧉ Duplicar copia debajo del
  original; nombre único por canción también al crear y renombrar.
- **Puntillo** en las fichas: botón redondo • junto al desplegable. **Fichas** Medianas/Grandes/Enormes
  (por defecto Grandes, 340 px de ancho mínimo, antes 230). En **Notas**, el mismo tamaño en el desplegable
  «Tarjetas» (330/460/640 px; por defecto Medianas, como antes), añadido a petición tras el primer cierre.
- **Para empezar**: cuatro grupos nuevos (Si·Do·Re; Sol·La·Si·Do·Re; Re·Mi·Fa·Sol agudas; Do·Mi·Sol).

## Decisiones

- **Seguimiento: pausarlo al tocar, no parar el bucle**: yo, a partir de la idea del Jefe de Proyecto.
- **Reordenar con `creado` reescrito para toda la canción**: yo (evita empates).
- **Puntillo como botón redondo, no desplegable**: yo.
- **Tamaño de fichas por defecto Grandes en Pasajes, y Medianas en Notas (sin cambiar lo de antes)**: yo.
- **Grupos de «Para empezar»**: yo, por criterio general; falta que la profesora diga si convienen.
- **Validación de la profesora: código primero y comprobado en el servidor**: propuesta mía, sin decidir.

## Probado y no probado

Probado en local con una nube falsa (no se tocó Firestore): scroll, foco, puntillo, reordenar, duplicar con
nombre repetido, tamaño, alteradas, tempo escrito y barra, y pausa del seguimiento. **No probado**: en el
iPad real, con la nube real, ni el scroll con una canción larga en Safari.

## Siguiente

[Validación de la profesora con código](../backlog/backlog-validacion-de-la-profesora.md): Alto, en sesión
nueva; primero las preguntas abiertas de la ficha.

## Despacho

La profesora y Alessia pueden practicar pasajes largos sin que la pantalla salte arriba al cambiar una nota,
y el seguimiento deja de pelearse con el dedo: al tocar la pantalla se detiene el desplazamiento automático,
el bucle sigue sonando y se puede subir a pararlo. Los pasajes de una canción se pueden ordenar y copiar para
variar sólo un poco. El tempo se escribe además de arrastrarlo, las notas con sostenido o bemol se pueden
ocultar y las fichas son más grandes para verlas mientras se toca. Queda por decidir cómo confirmará la
profesora una digitación: con un código, y entonces tiene que comprobarse en el servidor, o cualquiera podría
saltárselo.

## Material para El Delta

Ninguno.
