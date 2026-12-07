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

## Yamaha — no se pudo leer

`yamaha.com/en/musical_instrument_guide/common/images/flute/fingering.pdf`. El servidor rechaza la
descarga automática (403), y en el navegador de trabajo el visor de PDF cargó el documento (1 página) pero
no pintó su contenido. Si se quiere contrastar con ella, se abre en un navegador normal y se compara con
la tabla.
