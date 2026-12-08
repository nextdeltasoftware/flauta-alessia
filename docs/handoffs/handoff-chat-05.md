---
inicio: 2026-12-08 13:52
fin: 2026-12-08 15:53
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Sonnet 5.5 · Alto
fichas: [backlog-fundamentos-de-musica.md, backlog-metodo-escuela-madre-alberta.md]
---

# Handoff 05 — Fundamentos de música, y fusas y semifusas en Pasajes

Hereda del [04](handoff-chat-04.md), que dejó como siguiente la ficha
[Fundamentos de música](../backlog/backlog-fundamentos-de-musica.md).

## Qué cambió

- **Pasajes**: fusa y semifusa (notas y silencios, con 3 y 4 banderas o ganchos); el pulso de cada ficha
  se escribe en fracción hasta treintaidosavos (`fmtPulso`, ahora en `js/pasajes.js` con su banco). El
  panel de escribir se titula **«Mi primer compositor»**, con «Añade notas y silencios» de subtítulo, y la
  ayuda dice que el orden se cambia con ◀ ▶.
- **Pestaña 📚 Fundamentos**, en tres zonas: **Lenguaje musical** (sonido, ritmo, notas y claves, signos,
  expresión, historia general, orquesta), **Mi instrumento** (flauta, piano, violín) y **Retos** (más de
  200, de siete tipos, 10 por partida y por tema). Detalle en el README.
- Reutilizado, no copiado: la clave de sol se exporta de `js/dibujos.js` (`claveSol`) y la nota sintetizada
  acepta volumen (para los matices).
- Con seis pestañas, en el iPad vertical no cabían en una fila: menos relleno por debajo de 820 px; cabe
  desde 744 px (medido en el navegador).
- **Publicado** en GitHub Pages (build del commit 7756409, leído de vuelta). Rama `fundamentos` fusionada y
  borrada en local y en `origin`.

## Decisiones

- **Hacer las dos partes de la ficha en una sesión, con la semanal al 90 %**: sí — Jefe de Proyecto.
- **Título del panel de Pasajes**: «Mi primer compositor» con subtítulo — Jefe de Proyecto.
- **Estructura de Fundamentos**: Lenguaje musical común aparte de Mi instrumento — Jefe de Proyecto (yo la detallé siguiendo el grado elemental).
- **Quiz → Retos de varios tipos, muchos y en orden distinto**: Jefe de Proyecto.
- **Unir con flechas tocando un lado y luego el otro, no arrastrando**: yo (va mejor en el iPad).
- **La respuesta buena siempre en su sitio en los datos (primera opción, palabras en orden, lista ordenada) y la partida baraja**: yo.
- **Partida repartida por tipo de juego, al menos 6 tipos en cada una**: yo.
- **Fusas en Pasajes con el pulso en fracción, nunca decimales**: yo.
- **Pestañas en una fila con menos relleno en lugar de menú lateral**: yo.
- **Ejemplo de la partitura de Signos con compases exactos (no un error a propósito)**: yo.
- **Botón «Salir» en mitad de una partida**: yo, al probar.
- **El método para la Escuela de Música Madre Alberta**: ficha, y él lo habla antes con Tony Salvá — Jefe de Proyecto.
- **Publicar**: sí — Jefe de Proyecto.

## Lo que no está comprobado

- Fundamentos en el **iPad**: el sonido de los matices, el teclado y los juegos con el dedo.
- **Revisión pedagógica** del contenido por un profesor. Lo de historia e instrumentos está contrastado con
  fuentes (README). Las dos cosas son la TPAH de la ficha, que queda `sin_certificar`.

## Lo siguiente

Certificar Fundamentos (la TPAH de su ficha). Después, cuando Tony Salvá conteste, diseñar el
[método](../backlog/backlog-metodo-escuela-madre-alberta.md): **Sonnet 5.5 · Alto**, en sesión nueva.

## Despacho

La web de práctica de flauta tiene una pantalla nueva para aprender lo básico de la música, pensada para
niñas de 7 a 10 años. La primera versión salió como se pidió: historia, notación, figuras, tres
instrumentos, matices y un cuestionario. Al verla, el Jefe de Proyecto pidió más ambición: no limitarse a
los ejemplos, añadir lo que traen los libros de iniciación, y separar lo que es común a todos de lo que es
de cada instrumento, porque la historia salía teñida de flauta y a quien toca el piano no le servía.

Se rehízo como se organiza en el conservatorio: una zona común de lenguaje musical (el sonido y sus
cualidades, el ritmo, las notas y las claves, los signos, la expresión, la historia y la orquesta, casi todo
con sonido para escuchar), una zona por instrumento con su historia, sus partes y sus cuidados, y una zona de
retos. El cuestionario pasó a ser siete tipos de juego —elegir, verdadero o falso, unir con flechas,
completar frases, rellenar casillas, ordenar y leer notas—, más de doscientos, que salen cada vez en otro
orden. Para unir se toca un lado y luego el otro en vez de arrastrar, porque con el dedo en una tableta
arrastrar falla.

Las fechas y los hechos se contrastaron con fuentes; donde las fuentes dudan, como el año del primer piano,
el texto dice «hacia». Al probarlo aparecieron tres fallos que se arreglaron antes de publicar: una clave
dibujada una línea más abajo, unos huecos mal respondidos que no se ponían en rojo y una partida de la que
no se podía salir. Falta lo que ninguna prueba en el ordenador puede dar: oírlo en la tableta y que un
profesor lo lea. De ahí puede salir algo mayor: un método para una escuela de música.

## Material para El Delta

Ninguno.
