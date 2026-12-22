# Fuentes de las digitaciones

Leídas el 07/12/2026. Lo que dice cada una, nota por nota, está copiado en `js/datos.js` (campos
`gemini`, `wfg` y `musescore`), que es el único registro.

## gemini/ — la lámina de Gemini

- `atlas-flauta-travesera.html`: la lámina que hizo Gemini (5 láminas A4 con las 37 notas). De aquí salen
  el dibujo de la flauta, el pentagrama, la paleta y las mascotas, y la columna `gemini` de la tabla.
- `atlas-flauta-travesera.pdf`: la misma lámina impresa a PDF.

Hace de fuente «Trevor Wye»: no hay foto del libro (es de principiantes y trae pocas ilustraciones) y se
acordó usar las digitaciones que tomó Gemini. El banco `pruebas/datos.test.js` lee este HTML y comprueba
que la columna `gemini` coincide con él.

## Woodwind Fingering Guide

`wfg.woodwind.org/flute/` — tabla básica, `fl_bas_1.html`, `fl_bas_2.html` y `fl_bas_3.html`, con la
leyenda de su notación en `fl_fing.html`. Por https da un certificado caducado; se leyó por http.

## MuseScore

`musescore.com/articles/materials/flute/flute-fingering-chart` — la tabla «Every flute note in one table»,
en texto, de Do4 a Do7. Bloquea la lectura automática (403); se leyó en el navegador.

## Yamaha — no se pudo leer (flauta)

`yamaha.com/en/musical_instrument_guide/common/images/flute/fingering.pdf`. El servidor rechaza la
descarga automática (403), y en el navegador de trabajo el visor de PDF cargó el documento (1 página) pero
no pintó su contenido. Si se quiere contrastar con ella, se abre en un navegador normal y se compara con
la tabla.

---

# Fuentes de las digitaciones de violín (1.ª posición)

Leídas el 21/12/2026. Lo que dice cada una, nota por nota, está registrado en `js/datos-violin.js` (campos
`violinonline`, `violintuner` y `yamaha`).

## ViolinOnline (ColorAll 1st Position)

- `violinonline.com/fingeringchart.html` (lámina `images/violinbasics_fingeringchart/vlnfingering-1st.gif`),
  `violinonline.com/violinlesson_two.html`, `violinonline.com/violinlesson_three.html` (los cuatro patrones
  de dedos) y `violinonline.com/fingeringtape.html` (posición de las 4 cintas guía).
- Cubre las 29 notas cromáticas de Sol3 a Si5 más las alternativas de 4.º dedo en Re4, La4 y Mi5. De aquí
  sale también el código de color por cuerda (Sol azul, Re dorado/ámbar, La verde, Mi morado).

## Violin-Tuner.org

- `violin-tuner.org/finger-chart` (lámina `violin/en/First-Position-Staff-Chart.png` y guía de cintas).
- Cubre las 29 notas cromáticas Sol3–Si5 y el 4.º dedo en Re4, La4 y Mi5. Coincide en todas con ViolinOnline
  (incluyendo 3.er dedo en Do♯4 y Sol♯4, y 4.º dedo en Mi♭5 y Si♭5).

## Yamaha Musical Instrument Guide (violín)

- `yamaha.com/en/musical_instrument_guide/violin/play/play003.html` (lámina
  `common/images/violin/play_p03_01.jpg`).
- Cubre las 17 notas naturales de Sol3 a Si5 más el 4.º dedo en Re4, La4 y Mi5, y sirve de referencia para la
  orientación horizontal del diapasón (cejilla a la izquierda, cuerda Mi arriba y Sol abajo).

## Descartada como fuente primaria

- `fingeringchart.org/pages/violin-fingering-chart`: abierta el 21/12/2026; su tabla JS contenía un error
  objetivo (`G5` anotado como 3.er dedo en cuerda Mi en lugar de 2.º dedo bajo), así que se descartó.
