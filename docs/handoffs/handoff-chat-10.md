---
inicio: 2026-12-22 23:44
fin: 2026-12-23 00:15
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Gemini 4 Neon · High
agente: quasar
fichas: [backlog-violin-primera-posicion.md, backlog-seguimiento-scroll-bucle.md]
---

# Handoff 10 — Fusión de violín en `main`, diapasón a escala física real y guía de cintas

Hereda del [09](handoff-chat-09.md).

## Qué cambió

- **Fusión y publicación del modo violín**: fusionada `feat/violin` en `main` con `--no-ff` (`fbe300f`), publicada en GitHub Pages (`https://nextdeltasoftware.github.io/flauta-alessia/`) y borrada la rama `feat/violin` en local y en `origin`.
- **Diapasón de tarjetas con proporción física real y lectura inequívoca** (`js/dibujos.js`, `js/datos-violin.js`, `d403948`):
  - Espaciado de los 7 semitonos de 1.ª posición calculado con la escala física real de la cuerda vibrante (`1 - 2^(-k/12)`), en lugar del reparto lineal anterior.
  - Corte abierto en zigzag en el borde derecho del diapasón con cuerdas punteadas saliendo hacia el puente y arranque del mástil a la izquierda, para dejar claro a un niño que la tarjeta amplía sólo el primer tramo y no el diapasón entero.
  - Rótulos `Cintas` + `0` + `C1`, `C2`, `C3`, `C4` sobre las guías discontinuas (en lugar de `1ª–4ª`, que se confundía con el número del dedo en el círculo); textos de pie de tarjeta actualizados (`cinta C1`, `entre C1 y C2`, etc.).
- **Esquema de proporción real del violín entero y guía de cintas** (`F.violinProporcion()` en `js/dibujos.js`, integrado en `js/app.js`, `js/fundamentos-lecciones.js` y `css/estilos.css`):
  - Muestra el violín completo de la cejilla al puente resaltando la 1.ª posición (⅓ de la cuerda, antes de la caja) y las cuatro cintas en su posición matemática exacta, sin `<defs>` ni `id` duplicables.
  - Incorporado en la ayuda `?` de Notas (y nota en Afinador), en *Fundamentos → Mi instrumento → Violín* y en la hoja 4 de Láminas A4 (orden por octavas), junto con la guía práctica para pegar `C1–C4` usando el afinador en la cuerda La (`Si4`, `Do♯5`, `Re5`, `Mi5`) y el porqué pedagógico de `C2` en `Do♯`/`Fa♯`.
- **Caché offline y documentación**: `sw.js` sube a `flauta-v12`; retro-invalidadas las menciones a `1ª–4ª` y a la rama `feat/violin` en `README.md` y [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md) (primera casilla TPAH certificada).
- **Diagnóstico y ficha nueva del seguimiento de scroll del bucle**: verificado el reporte del Jefe de Proyecto y creada [backlog-seguimiento-scroll-bucle.md](../backlog/backlog-seguimiento-scroll-bucle.md) (en `Notas` nunca hubo pausa de seguimiento, y en `Pasajes` arrastrar la barra vertical nativa en PC no dispara `touchstart`/`wheel`/`mousedown`).

## Decisiones

- **Fusionar `feat/violin` en `main` y borrar la rama**: el Jefe de Proyecto («fusiónalo. Lo veo bien»).
- **Mantener el zoom de 1.ª posición en las tarjetas (con corte abierto y escala física real) en lugar de encoger el diapasón entero en cada tarjeta**: acordado con el Jefe de Proyecto (encoger todo el diapasón a 252 px solaparía los círculos de dedo y haría ilegibles las flechas del bucle).
- **Sustituir las etiquetas `1ª–4ª` por `Cintas` + `C1–C4` y no añadir puntitos multicolores por nota en las tarjetas**: acordado con el Jefe de Proyecto (evita confundir cinta con dedo y evita choque de 7 colores de notas con los 4 colores de cuerda).
- **Añadir un único `F.violinProporcion()` reutilizable para ayuda `?`, Fundamentos y hoja 4 de Láminas A4, más guía de colocación de cintas con el afinador**: acordado con el Jefe de Proyecto.
- **Registrar el fallo de seguimiento de scroll del bucle en ficha nueva sin tocar código antes de cerrar**: yo, respetando la orden explícita «Publica y cierra».

## Probado y no probado

Probado: sintaxis con `node --check` en todos los `js/*.js` y `sw.js`; falsación del nuevo detector de escala física (volver al array lineal dispara 11 fallos); suite completa en Node con **4.013 comprobaciones y 0 fallos** (`datos` 374, `fundamentos` 3.229, `pasajes` 24, `violin` 386); verificación funcional y visual con capturas inspeccionadas en **Chrome headless** (tarjetas de Notas, ayuda `?`, Fundamentos → Violín y las 8 hojas A4 —4 por octavas y 4 por cuerdas— con **0 errores de consola y 0 recortes**, incluyendo ajuste fino de `C2`/`C3`, `Puente` y el chip `⅓ cuerda` detectados al ver las capturas); `verificar-fichas.sh` en verde.

**No probado**: impresión real en papel A4, visualización y sonido en el iPad físico y prueba con un violín real (siguen en la TPAH de [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md)).

## Siguiente

Según `~/.gemini/GUIA-MODELOS-Y-ESFUERZO.md` (*«Antigravity: con qué trabaja Quasar»*, verificada el **13/12/2026 00:45**):

- Resolver [backlog-seguimiento-scroll-bucle.md](../backlog/backlog-seguimiento-scroll-bucle.md) (pausa de seguimiento del bucle compartida entre Notas y Pasajes, detectando arrastre de barra vertical y teclado, con falsación en Chrome headless): **sesión nueva en `Gemini 4 Neon · Medium`** (arreglo acotado con causa raíz ya verificada).
- Si se aborda [backlog-validacion-de-la-profesora.md](../backlog/backlog-validacion-de-la-profesora.md) (o guardar marcas de violín en Firestore ampliando `firestore.rules`): **sesión nueva en `Gemini 4 Neon · High`**.
- Quedan pendientes las TPAH humanas de [backlog-violin-primera-posicion.md](../backlog/backlog-violin-primera-posicion.md) (iPad, violín real, impresión A4 y revisión de profesora).

## Despacho

El modo violín ha pasado de la rama de pruebas a la web publicada y se ha corregido una limitación didáctica que apareció nada más revisarlo: el diapasón de las tarjetas parecía terminar en el cuarto dedo —cuando en un violín de verdad toda la primera posición ocupa apenas el primer tercio de la cuerda, antes de llegar a la caja— y sus marcas numeradas podían confundirse con el número del dedo que pisa.

Se valoró dibujar el diapasón entero en cada tarjeta, pero eso habría comprimido los siete primeros semitonos hasta solapar los dedos y volver ilegibles las flechas del bucle. En su lugar, las tarjetas mantienen el acercamiento legible, pero ahora calculan cada distancia con la escala física real de la cuerda vibrante, abren el borde derecho con un corte y cuerdas punteadas que dejan ver que el instrumento continúa, y distinguen explícitamente las cintas guía del número de dedo. También se descartó llenar las tarjetas de puntos de colores por nota natural porque chocaría con el código de colores de las cuatro cuerdas.

Para dar la referencia completa a escala real, la ayuda de Notas, la ficha del violín en Fundamentos y la cuarta lámina imprimible incorporan un esquema del violín entero que ubica ese primer tercio y explica cómo pegar las cuatro cintas con el propio afinador de la web en cualquier tamaño de violín, además del motivo por el que la segunda cinta cae en Do sostenido y Fa sostenido y cómo echar el segundo dedo atrás para las naturales. Por último, al probar el bucle en ordenador afloró que subir la barra lateral devuelve la pantalla abajo de golpe: en Notas la pausa del seguimiento nunca se había montado, y en Pasajes el detector no recoge el arrastre de la barra nativa del navegador; queda diagnosticado y abierto en el backlog para resolverlo en la siguiente sesión.

## Material para El Delta

Ninguno.
