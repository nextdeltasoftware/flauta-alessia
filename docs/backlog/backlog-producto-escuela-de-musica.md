---
titulo: Producto — aplicación para la escuela de música (requisitos de la primera conversación)
estado: backlog
creada: 2026-12-07 15:30
creada_por: tommy
---

# Producto — aplicación para la escuela de música

**Origen**: sesión de producto del 07/12/2026 (handoff 01), con lo que el Jefe de Proyecto habló ese día
con el director de la escuela. **Es captura de requisitos, no diseño**: el diseño, sus ADR y el bootstrap
del producto se hacen en una sesión en Extra, en un repositorio nuevo y privado. Esta ficha se muda allí y
se parte en fichas y ADR.

⚠️ **Este repositorio es público.** Aquí no van nombres de alumnos, importes ni nada que no se pueda
publicar; lo que haga falta de eso se recoge en el repo privado del producto.

## Qué es

Una aplicación seria, hecha a medida para escuelas de música con enseñanza reglada, empezando por la de
un colegio concertado de Palma. Hoy el director lo lleva todo con hojas de cálculo y correo personal, y
hay poca comunicación con los profesores. **Llevable a otros colegios**: todo configurable por centro.
**Alcance** (07/12/2026 21:27, Jefe de Proyecto): Compás rige sólo la escuela de música. Sustituir a
Educamos (la plataforma del colegio) es mucho más complejo y no está en marcha; si llega, lo diseñado aquí
se integra en la app que lo contenga.
Proyecto altruista; si un colegio lo adopta, mejor. Objetivo orientativo: algo usable en abril de 2027,
porque el director quiere el horario del curso siguiente antes de cerrar este (mayo), para que las
familias planifiquen las extraescolares sin choques.

## Cómo es la escuela (dato del oficio, a confirmar con el director)

- **Etapas**: iniciación (infantil a 2º de primaria) · elemental reglado, 4 cursos (3º a 6º de primaria),
  equiparado al conservatorio, con prueba de acceso (Decreto 23/2011) · enseñanza no reglada (ESO y
  bachillerato) · en el futuro, grado medio en el colegio.
- Este curso entraron en elemental alumnos de 3º, 4º y 5º a la vez: **el curso de música no se deduce
  del curso escolar**.
- **Cuotas**: una mensual por etapa. **Las cobra el colegio** en su recibo; la escuela le pasa altas y
  bajas. Pueden cambiar (si llega el concierto, bajarían).
- El director **puede adoptar la herramienta él solo**.
- Franjas de este curso: 8–9, 13–14 y 14–15 (las dos del mediodía son comida y tiempo libre). El curso
  que viene puede integrarse en el horario lectivo, y quizá empezar a las 8.
- El horario es el mismo todo el curso.

## Módulos y subfuncionalidades

### 1. Materias del centro
- Alta, edición y baja de materias: instrumento individual por especialidad, lectura musical por nivel,
  instrumento colectivo, coro…
- Por materia: duración por defecto, alumnos por sesión por defecto y máximo (el máximo **avisa**, no
  prohíbe), horas semanales por curso (referencia: el decreto; las fija el centro), y si es
  **recuperable** por defecto.
- **Todo valor por defecto se puede cambiar caso a caso** (un alumno con 60 minutos y solo, otro con los
  30 de siempre). Hoy ocurre: flauta y violín tienen 60 minutos y van solos para reforzarlos.

### 2. Profesores
- Qué materias puede dar cada uno (aparte de su instrumento, lectura o colectivo para los pequeños).
- Disponibilidad por franjas y días. Mínimo y máximo de horas, días sueltos (profesores externos).

### 3. Alumnos y matrícula
- Etapa, curso de música, instrumento(s), clase del colegio (que dice cuándo puede venir), familia.
- Altas y bajas por mes con su cuota, para que el colegio pase el recibo.
- Matrícula del curso siguiente (continuidad, nuevos) antes del horario.
- Pruebas de acceso a elemental (el decreto las exige): a confirmar si la escuela las gestiona.
- Importar los datos de las hojas de cálculo del director al empezar.

### 4. Aulas
- Equipo de cada aula (piano o no) y capacidad.
- **Qué instrumentos pueden compartir aula a la vez** (biombos o mamparas): flauta con chelo, piano con
  guitarra sí; batería con ninguno. Configurable.

### 5. Cuadrante de horarios
- Grupos por **nivel, no por edad** (lectura con niños de 3º a 6º juntos).
- Condiciones que nunca se rompen: disponibilidad, competencia del profesor, nadie en dos sitios,
  aula compatible, horas de cada materia.
- Lo que se intenta mejorar: **sin huecos largos para el profesor** (no una clase a las 8 y otra a las
  14), hermanos en horas seguidas, grupos de nivel parecido.
- **El programa propone y el director decide**: puede mover cualquier bloque; si rompe una condición, se
  le dice por qué. Al darlo por bueno, cada profesor, grupo y familia ve su horario.

### 6. Faltas
- Las pasa el profesor de música (asistencia de cada clase).
- La **familia avisa** desde la app: enfermedad, que no llega o que llega tarde (un atasco).
- Motivo de la falta: familia, actividad del colegio, escuela de música (falta el profesor).
- **Si es recuperable lo decide una persona con permiso en cada falta**; la tabla materia × motivo, que
  configura el centro, sólo pone el valor por defecto. Queda quién lo decidió.

### 7. Recuperaciones
- El profesor ofrece sus huecos, **la familia elige**, el profesor valida.
- Se cuenta en minutos y se puede repartir: una hora se recupera en dos medias, pegadas a otra clase.
- Bolsa de minutos pendientes por alumno, **calculada** (faltas recuperables menos recuperaciones hechas).
- Tiempo para comer al mediodía: el centro fija los minutos libres; si una recuperación los recorta,
  **avisa** y se puede confirmar.

### 8. Calendario y excursiones
- Calendario del curso por grupos: festivos, audiciones y conciertos, excursiones.
- **El tutor del colegio** (profesor ordinario, con un solo permiso) marca la **franja en que su clase no
  está en el colegio**, contando el desplazamiento.
- Al marcarla: cada profesor de música recibe **sólo sus alumnos afectados** («no vendrán por excursión
  del colegio»), y la falta queda apuntada con ese motivo.
- Aviso a la familia, configurable: «mañana no tiene instrumento: excursión», para no cargar con él.
- Las excursiones previsibles se cargan al empezar el curso; las demás (cambian por el tiempo), cuando
  se sepan. Educamos no tiene API: no se puede automatizar desde allí.

### 9. Mensajería
- Dentro de la app, sin correo de por medio: profesor ↔ profesor, familia ↔ profesor, director ↔ todos.
- Circulares a un grupo, con quién la ha leído.
- Notificaciones push (sin ellas nadie abre la app) y correo sólo para invitaciones, recuperar la
  contraseña y quien no tenga la app (servicio de envío, no servidor propio).
- Avisos automáticos: cambio de horario, excursión, propuesta de recuperación.

### 10. Más adelante
- **Ejercicios** que cada profesor pone a sus alumnos; la web de la flauta entra como módulo de estudio
  en casa (y para otros instrumentos: afinador, notas largas, metrónomo sirven a cualquiera).
- **Calificaciones y expediente**: si la elemental es reglada, hay evaluaciones y actas oficiales. A
  confirmar qué lleva la escuela y qué va a la Conselleria.
- Inventario y préstamo de instrumentos: el director lleva instrumentos en sus hojas; a confirmar.
- Y la utopía del colegio entero (notas, comedor, autobús, cumpleaños…), que no es el primer paso.

### Transversal
- **Roles con permisos detallados**: director, profesor de música (de plantilla y externo), tutor del
  colegio, familia. Los cinco pilares de seguridad del global desde el primer módulo con datos, y el
  RGPD de menores.
- **Configuración por centro** desde el primer día (varios centros).
- **Contraste con nuestros proyectos** en cada ADR (global, *el precedente se mira después de bocetar*):
  personas y tutelas, roles, grupos, horarios y calendario los resuelven otros proyectos de la casa.

## Preguntas para el director

1. ¿Iniciación es lo mismo que el preliminar del conservatorio?
2. ¿La escuela ya está autorizada como centro de grado elemental, o está en trámite? (no aparece en el
   BOIB; ver `docs/fuentes/boib/`).
3. ¿Qué horas tiene cada materia en cada curso? (en la práctica y según el decreto).
4. ¿Cuántos alumnos como máximo en lectura y en colectivo?
5. ¿Qué aulas hay, con qué equipo, y qué instrumentos pueden compartir?
6. ¿Gestiona la escuela las pruebas de acceso? ¿Y las calificaciones?
7. ¿La escuela presta o alquila instrumentos?
8. ¿Cómo se pasan hoy las altas y bajas al colegio para el recibo?

## Lo que hace falta para empezar

- Las hojas de cálculo del director (al buzón de entrada del repo del producto).
- ~~El nombre del producto.~~ **Compás** (07/12/2026 21:22, Jefe de Proyecto). Como marca, la «a» lleva
  las dos tildes a la vez, la abierta del catalán y la cerrada del castellano. Repo: `compas`. Comprobado (07/12/2026 21:26): no hay ningún software de
  escuelas de música ni app escolar española con ese nombre (Capterra, GetApp, App Store). Sin mirar el
  registro de marcas (OEPM/EUIPO): se mira si el producto sale a otros centros.

## Añadido después: previsión de asistencia para un día concreto

Petición del 07/12/2026 21:22, común con DojoCAM (allí, `backlog-prevision-de-asistencia.md`). Captura,
no diseño.

- Quien tenga el permiso pide una previsión de asistencia para un día y unos grupos. Caso: un puente
  escolar que no es festivo, para saber cuántos profesores tienen que venir.
- Las familias contestan con un clic. **Basta con que conteste un progenitor**: el otro ve la respuesta
  ya dada.
- **Decidido** (07/12/2026 21:33, Jefe de Proyecto): la pide quien tenga la capacidad, que se da desde los roles; y
  si el otro progenitor puede cambiar la respuesta lo elige cada centro en su configuración.
- Es distinto del aviso de falta del módulo 6 (allí avisa la familia por su cuenta; aquí pregunta el
  centro), pero deberían compartir la forma de responder.
