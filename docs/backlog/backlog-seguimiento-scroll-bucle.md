---
titulo: Pausar el seguimiento de scroll del bucle también en Notas y al arrastrar la barra vertical en PC
estado: backlog
creada: 2026-12-23 00:15
creada_por: tommy
---

# Pausar el seguimiento de scroll del bucle también en Notas y al arrastrar la barra vertical en PC

Al reproducir un bucle desde un navegador de PC, si se sube la barra de desplazamiento vertical para volver
a los controles, la pantalla vuelve abajo bruscamente en cuanto cambia la nota.

## Causa raíz verificada (23/12/2026 00:14)

Hay dos huecos distintos en el código real:

1. **En Notas (`js/app.js`, línea 589)**: el seguimiento automático (`t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })`) **no tiene pausa de seguimiento** ni botón para reanudar; la pausa introducida en el handoff 06 se implementó sólo en Pasajes.
2. **En Pasajes (`js/pantalla-pasajes.js`, línea 516)**: la pausa sólo escucha `['touchstart', 'wheel', 'mousedown']` sobre `window`. En navegadores de escritorio (Chrome/Safari), **arrastrar la barra de desplazamiento vertical nativa** del viewport (fuera del documento) ni moverse con teclado (`PageUp`/`Home`/flechas) dispara esos eventos, así que `seguir` permanece `true` y al cambiar de ficha `scrollIntoView` tira hacia abajo.

## Qué hay que construir

- Extraer una única utilidad compartida de seguimiento de bucle (o el mismo patrón en Notas y Pasajes) con botón `⤓ Seguir la nota que suena` en ambas pantallas.
- Detectar **cualquier** desplazamiento iniciado por el usuario —incluido el arrastre de la barra vertical en PC y el teclado— vigilando además `scroll` (distinguiendo el desplazamiento programático del propio `scrollIntoView` de un `scroll` del usuario) y `keydown` de navegación.
- Probar con falsación en Chrome headless: arrastrar/cambiar `window.scrollY` hacia arriba con el bucle en marcha y comprobar que al avanzar de nota el viewport NO vuelve abajo hasta pulsar `Seguir`.
