---
inicio: 2026-12-08 09:49
fin: 2026-12-08 12:50
usuario: tommy
maquina: iMac-de-Familia-TP
modelo: Sonnet 5.5 · Alto
---

# Handoff 04 — Pasajes: canciones y pasajes con ritmo, por perfil en la nube

Hereda del [03](handoff-chat-03.md), que cerró la parte de producto (Compás sigue en su repo). Esta
sesión vuelve a la web de la flauta.

## Qué cambió

- **Pestaña nueva «🎼 Pasajes»**, al lado de Notas. Perfil → canción → pasaje. Un pasaje es una fila de
  notas y silencios, cada uno con su figura (redonda a semicorchea) y su puntillo; cada ficha dice en qué
  compás y pulso cae, y su pentagrama pinta la figura de verdad (cabeza hueca, banderas, puntillo).
- **Cada pasaje guarda su compás (2/4, 3/4, 4/4), su tempo, sus compases de espera y los de entre
  vueltas** («igual» por defecto). El bucle repite el pasaje, ilumina la ficha que suena y marca los dedos
  que cambian hacia la nota siguiente. Si el último compás queda corto, avisa y lo completa con silencio.
- **Perfiles en Firestore** (proyecto de Firebase `flauta-484db`, región de Madrid, plan gratuito Spark),
  sin contraseña, con copia sin conexión. Las marcas de Notas largas pasan al perfil elegido.
- **Reglas de Firestore** en [`firestore.rules`](../../firestore.rules), publicadas a mano por el Jefe de
  Proyecto en la consola: una sola colección, con forma limitada y sin borrar perfiles.
- **Sección en la barra lateral de la app de Claude**, con esta sesión y las tres anteriores de la web.
  Nació como «Flauta de Alessia» y pasó a «Mi estudio de flauta» con el nombre nuevo (abajo).
- **La web se llama «Mi estudio de flauta»** (08/12/2026 12:50, después del primer cierre): título,
  cabecera, nombre de la app instalada («Mi estudio» bajo el icono) y README. Publicado (51bb395). El
  repositorio sigue llamándose `flauta-alessia`: renombrarlo cambia la dirección de la web y queda a su
  decisión.
- Fusionado en `main` (0066b71) y **publicado**: GitHub Pages sirve ya la pestaña Pasajes (leído de vuelta
  desde la web publicada). La rama `pasajes` se borró en local y en `origin`.

El porqué de cada elección está en el [README](../../README.md#por-qué-está-hecha-así), que en este
proyecto hace de ADR.

## Decisiones

- **«Sidebar»**: era una sección en la barra lateral de la app de Claude, no un menú en la web — Jefe de Proyecto.
- **Menú de la web**: pestañas, con Pasajes al lado; un menú lateral sólo cuando dejen de caber en una fila del iPad — yo (él dijo «lo que sea mejor»).
- **Persistencia entre aparatos**: perfiles sin contraseña en la nube, porque un nombre y unos pasajes no son datos personales — Jefe de Proyecto.
- **Almacén**: Firestore, frente a Supabase, un servidor propio o Cloudflare — yo.
- **Forma de los datos**: un documento por perfil, con canciones y pasajes en mapas por identificador, y cada cambio escrito en su campo — yo.
- **Compases**: 2/4, 3/4 y 4/4; el 6/8 fuera de momento — yo.
- **Compases de espera**: dos ajustes, «al empezar» y «entre vueltas», con el segundo igual al primero por defecto — yo, con su visto bueno («si sale barato, las dos»).
- **Último compás incompleto**: avisa y deja pasar, y el bucle lo completa con silencio — yo.
- **Marcas de Notas largas**: van al perfil si hay uno elegido; si no, se quedan en el navegador — yo.
- **Analytics de Firebase**: fuera — yo.
- **Fusionar y publicar**: sí, sin probarlo antes él — Jefe de Proyecto.
- **Nombre de la web y del proyecto**: «Mi estudio de flauta» — Jefe de Proyecto.
- **Nombre corto bajo el icono del iPad**: «Mi estudio» — yo.

## Lo que no está comprobado

- **El iPad**, ni su sonido. **Sin internet**, ni la copia local de Firestore ni el service worker: el
  navegador de trabajo no admite service workers. Se prueba en la web publicada, en modo avión. Queda en
  la sección «Lo que no está comprobado» del README, que es donde este proyecto lo lleva.
- **Dos aparatos editando el mismo pasaje a la vez**: por diseño gana el último en subir. Aceptado: una
  sola alumna, y casi siempre en un solo aparato.

## Pendiente del Jefe de Proyecto

- **Borrar el perfil «Prueba Claude»** desde la consola de Firebase (Datos → perfiles → el documento →
  ⋮ → Eliminar documento): lo creé para la prueba, y las reglas no dejan borrar perfiles desde la web.
- GitHub puede avisar de una «Google API Key» en el repositorio: es la clave web de Firebase, pública por
  diseño. Se cierra el aviso.

## Lo siguiente

Que Alessia lo use. Si pide cambios, la sesión que los haga parte de aquí con **Sonnet 5.5 · Alto**. Si
llega a pedir 6/8 o ligaduras, el 6/8 cambia el pulso del metrónomo (negra con puntillo) y pide **Alto**
igualmente, empezando por `js/pasajes.js` y su banco.

## Despacho

La web de práctica de flauta tiene una pantalla nueva, Pasajes, para repasar los trozos de una canción que
cuestan. Hasta ahora la web enseñaba notas sueltas y cómo se tocan; ahora se puede escribir un trozo con su
ritmo (blancas, negras, corcheas con puntillo, silencios) y oírlo en bucle, con unos compases de espera
para coger la flauta antes de cada vuelta. Cada ficha dice en qué compás y en qué parte del compás cae la
nota, y el dibujo de la nota cambia con su duración.

Lo que más se discutió fue dónde guardarlo. Guardado en el navegador, lo escrito en el iPad no aparecía en
el ordenador. Se planteó primero un fichero para pasar de un aparato a otro, y el Jefe de Proyecto pidió
perfiles de verdad, sin contraseña: un perfil es un nombre y unos pasajes, nada personal. Para la nube se
eligió el servicio de base de datos de Google porque ya trae hecha la parte difícil: sin internet guarda en
el aparato y sube al volver la conexión. La alternativa más cercana duerme los proyectos gratuitos tras una
semana sin uso, y una flauta se practica a ratos.

El precio está dicho: quien tenga la dirección de la web puede cambiar un perfil. Se aceptó porque no hay
nada que proteger, y las reglas de la base sólo dejan guardar pasajes con su forma, no borrar perfiles. Y
para que el iPad y el ordenador no se pisen, cada pasaje se guarda en su propio hueco: si uno cambia el
tamborilero y el otro el villancico, no se pierde nada.

Hubo un malentendido que vale contar: el «sidebar» que pedía el Jefe de Proyecto era una sección en la barra
lateral de la propia herramienta de trabajo, para tener juntas las sesiones de este proyecto, y no un menú
en la web. Se construyó el menú, se deshizo y se hizo la sección.

Y la web estrena nombre: deja de ser «La flauta de Alessia» para llamarse «Mi estudio de flauta», que vale
para quien la use y es también el nombre que toma el proyecto.

## Material para El Delta

Ninguno.
