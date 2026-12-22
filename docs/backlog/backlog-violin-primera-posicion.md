---
titulo: Modo violín completo (1.ª posición, Sol3–Si5)
estado: sin_certificar
creada: 2026-12-21 18:48
creada_por: tommy
---

# Modo violín completo (1.ª posición, Sol3–Si5)

Implementado de forma autónoma en sesión `/yolo` (`Gemini 4 Neon · Extra`) sobre la rama `feat/violin`
y **fusionado en `main` el 22/12/2026 23:55** tras revisión del Jefe de Proyecto (rama `feat/violin`
borrada en local y en `origin`). En la misma sesión (`23/12/2026 00:10`) se mejoró el dibujo del diapasón
con escala física real (`1 - 2^(-k/12)`), corte abierto a la derecha, rótulos inequívocos `C1–C4` y
esquema de proporción real del violín entero con guía para pegar las cintas con el afinador.

## Qué incluye

- **Selector de instrumento (`🪈 Flauta` · `🎻 Violín`)** en la cabecera, conservando en una sola fila las
  6 pestañas en iPad vertical (744 px) y el estado de flauta intacto en `localStorage['flauta-alessia']`.
- **Tabla única de digitaciones de violín** (`js/datos-violin.js`, 29 notas cromáticas Sol3–Si5) contrastada
  contra tres fuentes primarias abiertas el 21/12/2026 (`ViolinOnline`, `Violin-Tuner.org` y `Yamaha`), con
  alternativas de 4.º dedo en Re4/La4/Mi5 (confirmadas) y de semitono 6 en Do♯4/Sol♯4/Re♯5/La♯5 (las cuatro
  enarmónicas no cubiertas por las láminas llevan `⚠ A confirmar con la profe`).
- **Dibujo vectorial del diapasón** (`js/dibujos.js`): orientación horizontal (`252 × 86`) como Yamaha y el
  pentagrama, cuerdas Sol/Re/La/Mi con color + nombre + grosor, cintas guía `1ª–4ª`, cejilla `0` y flechas de
  cambio (`↓` verde / `↑` morado) en el bucle. Ajuste del pentagrama para graves con dos líneas adicionales
  inferiores (`Sol3`, `La3`).
- **Sonido y oído**: síntesis Web Audio de violín (`js/sonido.js`, usada también en `Fundamentos → El sonido`
  y `Mi instrumento → Violín`) y ampliación de `js/oido.js` a 4096 muestras / suelo 160 Hz para cubrir Sol3
  (196 Hz) incluso con 2.º armónico dominante.
- **Pantallas adaptadas**: Notas (7 grupos de iniciación, tapar dedos, bucle), Pasajes (preserva notas de
  ambos instrumentos sin borrarlas al cambiar ni al editar; muestra aviso si una nota queda fuera del rango),
  Afinador (botones de referencia audible de las 4 cuerdas al aire), Notas largas / Arco largo (marcas de
  violín en `localStorage` aparte para respetar el tope de 40 marcas de `firestore.rules`), Fundamentos y
  Láminas A4 (por cuerdas — 4 hojas × 8 notas + trucos — y por octavas — 4 hojas).
- **Verificación ejecutada**: 3.978 comprobaciones en Node (`datos` 374, `pasajes` 24, `fundamentos` 3.229,
  `violin` 351) y 18/18 en Chrome headless (0 errores de consola, 0 recortes A4 en violín y flauta, Pasajes
  con nube falsa en memoria, iPad 744 px).

## TPAH

- [x] Abrir la rama `feat/violin` en local (`python3 -m http.server 8744`) o en el iPad y valorar si el enfoque, el diapasón y los colores convencen para fusionar en `main` (o descartar la rama) @tommy
  - Certificada (22/12/2026 23:55, tommy): aprobada y fusionada en `main` (`fbe300f`), con mejora posterior del diapasón físico, cintas `C1–C4` y esquema de proporción real (`d403948`).
- [ ] Escuchar el timbre sintetizado de violín en el altavoz del iPad (Notas, Pasajes, Afinador y Fundamentos) @tommy
- [ ] Probar el afinador y arco largo con un violín real (en especial la cuerda Sol3 grave) @tommy
- [ ] Comprobar la impresión real en A4 apaisado de las láminas de violín (por cuerdas y por octavas) y que un profesor de violín revise las digitaciones y los 4 avisos `⚠` @tommy
