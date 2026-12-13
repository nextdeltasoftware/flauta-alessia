---
inicio: 2026-12-13 20:41
fin: 2026-12-13 20:47
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Gemini 4 Neon · Medium
agente: quasar
fichas: [backlog-vista-2-en-el-ipad.md]
---

# Handoff 08 — Vista 2 promovida a vista única y principal

Hereda del [07](handoff-chat-07.md).

## Qué cambió

- **Vista única sin conmutador**: retirados el botón `#vista-cambio` bajo el título, el script de arranque de `?vista=`/`localStorage` en `index.html`, `css/vista2.css` y `js/vista2.js`.
- **Estilos integrados en `css/estilos.css`**: todas las reglas de la vista reordenada (cajas pastel con títulos centrados en Notas y Pasajes, `#grupo-ver` con flechas a la izquierda y tarjetas/tapar a la derecha, «Para empezar» a la izquierda, encabezados de familia con contorno completo, botones destructivos en rojo, columnas de perfil/canción/pasaje y `#vista-pasajes .bucle-controles` con su media query `<= 900 px` detrás de la regla base) pasan a ser los estilos base, retirando las reglas obsoletas de la vista anterior.
- **Controles colocados en su sitio definitivo en `index.html`**: `#sin-alteradas` en `.selector-acciones`, `#tapar` y `#ocultar-todas` en `#grupo-ver .ver-derecha`, `▲ ▼` justo tras el desplegable de pasaje y `.pj-explica` bajo `.familias` (el orden del DOM coincide con el visual y no hace falta mover nodos con JS).
- **Caché offline actualizada**: `sw.js` sube a `flauta-v10` y retira `css/vista2.css` y `js/vista2.js` de `FICHEROS` para que los iPad purguen la caché anterior.
- **Documentación y backlog al día**: retirada la mención al botón de cambio de vista en `README.md` y cerrada la ficha [backlog-vista-2-en-el-ipad.md](../backlog/backlog-vista-2-en-el-ipad.md) como `finalizada`.

## Decisiones

- **Promover la vista 2 a vista única y retirar la anterior**: el Jefe de Proyecto, tras probarla en el iPad y darla por buena.
- **Mover los controles directamente al HTML definitivo en vez de conservar reordenamiento por JS o `order` de CSS en el compositor**: yo (elimina `js/vista2.js` y alinea el orden de tabulación con el orden visual).
- **Subir `VERSION` en `sw.js` de `flauta-v9` a `flauta-v10`**: yo (al borrar dos ficheros cacheados, la regla del propio `sw.js` pide renovar versión para limpiar la caché instalada).

## Probado y no probado

Probado: suite completa `node --test pruebas/*.test.js` en verde (`datos` 374, `fundamentos` 3229, `pasajes` 24), comprobación de existencia de los 17 ficheros de `sw.js` y las 17 referencias locales de `index.html`, comprobación de los 11 IDs de controles movidos y `node --check` sobre `sw.js`, `js/app.js` y `js/pantalla-pasajes.js`, además de búsqueda sin restos de `vista2` / `vista-cambio`. **No probado**: apertura en navegador o iPad real tras fundir `css/vista2.css` en `css/estilos.css` (se comprobará visualmente al cargar la publicación en el iPad).

## Siguiente

Según `~/.gemini/GUIA-MODELOS-Y-ESFUERZO.md` (*«Antigravity: con qué trabaja Quasar»*, verificada el **13/12/2026 00:45**):

- Si se aborda [backlog-validacion-de-la-profesora.md](../backlog/backlog-validacion-de-la-profesora.md): abrir **sesión nueva en `Gemini 4 Neon · High`** (decisiones de producto y seguridad en `firestore.rules`).
- Quedan pendientes de acción humana (TPAH): probar Fundamentos en el iPad y revisión por profesor ([backlog-fundamentos-de-musica.md](../backlog/backlog-fundamentos-de-musica.md)) y la conversación con Tony Salvá sobre el método ([backlog-metodo-escuela-madre-alberta.md](../backlog/backlog-metodo-escuela-madre-alberta.md)).

## Despacho

Tras probar la nueva disposición en el iPad y darla por buena, la web de la flauta pasa a tener una sola interfaz principal: la ordenada por cajas de color. Se ha retirado el botón provisional que permitía volver al diseño anterior y toda la lógica que movía controles sobre la marcha para sostener dos aspectos a la vez. Los controles de alterar notas, tapar dedos y ordenar pasajes quedan colocados directamente en su sitio definitivo, lo que simplifica la página y evita que el orden al navegar con teclado discrepe de lo que se ve en pantalla. También se ha renovado la versión de la caché sin conexión para que los iPad que ya tenían la aplicación instalada limpien los dos ficheros retirados.

## Material para El Delta

Ninguno.
