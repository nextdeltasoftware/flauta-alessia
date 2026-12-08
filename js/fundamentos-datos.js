/*
 * Los RETOS de Fundamentos de música y cómo se arma una partida. Sin pantalla: la pantalla
 * (js/pantalla-fundamentos.js) sólo pinta, y el banco (pruebas/fundamentos.test.js) lo comprueba en Node.
 *
 * Tipos de reto (campo «tipo»; sin él, «elegir»):
 *   elegir    opciones: la BUENA SIEMPRE LA PRIMERA (la partida baraja y apunta dónde quedó). Así no hay
 *             un índice que se pueda desajustar al editar.
 *   vf        verdadero o falso: «verdad» (true/false) y «explica», que se enseña al responder.
 *   unir      pares [izquierda, derecha] en su orden bueno; la partida baraja cada columna.
 *   completar texto con «___» por cada hueco, «palabras» las buenas en orden y «sobran» las de despiste.
 *   casillas  texto con «[]» por cada casilla de número y «numeros» las respuestas en orden.
 *   ordenar   «orden», la lista en su orden bueno; la partida la desordena.
 *   nota      leer una nota del pentagrama: no se escribe, la genera la partida.
 * Un texto «fig:negra» o «sil:negra» se pinta como el dibujo de esa figura o de su silencio, y «dibujo»
 * (opcional) pone un dibujo encima del enunciado.
 * Todo lo que afirman sale de las lecciones de la pestaña, contrastadas con fuentes (ver README).
 */
(function (raiz) {
  'use strict';

  const TEMAS = {
    sonido: 'El sonido', ritmo: 'Ritmo', notas: 'Notas y claves', signos: 'Signos', expresion: 'Expresión',
    historia: 'Historia', orquesta: 'La orquesta', flauta: 'Flauta', piano: 'Piano', violin: 'Violín'
  };

  const RETOS = [
    // ================================ EL SONIDO ================================
    { id: 'cualidades', tema: 'sonido', texto: '¿Cuántas cualidades tiene el sonido?', opciones: ['4', '2', '7'] },
    { id: 'altura', tema: 'sonido', texto: 'La cualidad que dice si un sonido es grave o agudo es…', opciones: ['La altura', 'La intensidad', 'El timbre'] },
    { id: 'intensidad', tema: 'sonido', texto: 'La cualidad que dice si un sonido es fuerte o suave es…', opciones: ['La intensidad', 'La altura', 'La duración'] },
    { id: 'timbre', tema: 'sonido', texto: '¿Qué cualidad nos deja saber si suena un piano o una flauta, aunque toquen la misma nota?', opciones: ['El timbre', 'La duración', 'La altura'] },
    { id: 'vibra', tema: 'sonido', texto: 'Para que haya sonido, algo tiene que…', opciones: ['Vibrar', 'Brillar', 'Enfriarse'] },
    { id: 'vf-silencio-musica', tema: 'sonido', tipo: 'vf', texto: 'El silencio también forma parte de la música.', verdad: true, explica: 'Sí: los silencios se escriben y se cuentan, igual que las notas.' },
    { id: 'vf-grave-fuerte', tema: 'sonido', tipo: 'vf', texto: 'Un sonido grave es lo mismo que un sonido fuerte.', verdad: false, explica: 'No: grave o agudo es la altura; fuerte o suave es la intensidad. Puede haber un sonido grave y suave.' },
    { id: 'vf-timbre-voz', tema: 'sonido', tipo: 'vf', texto: 'Reconocemos la voz de un amigo por teléfono gracias al timbre.', verdad: true, explica: 'Sí: cada voz y cada instrumento tiene su «color», su timbre.' },
    { id: 'vf-vacio', tema: 'sonido', tipo: 'vf', texto: 'En el espacio, donde no hay aire, se oyen muy bien los sonidos.', verdad: false, explica: 'No: el sonido necesita algo que vibre para viajar, como el aire. En el vacío no hay sonido.' },
    { id: 'unir-cualidades', tema: 'sonido', tipo: 'unir', texto: 'Une cada cualidad con lo que nos dice', pares: [['Altura', 'grave o agudo'], ['Intensidad', 'fuerte o suave'], ['Duración', 'largo o corto'], ['Timbre', 'qué instrumento es']] },
    { id: 'completar-cualidades', tema: 'sonido', tipo: 'completar', texto: 'Las cuatro cualidades del sonido son la ___, la ___, la intensidad y el ___.', palabras: ['altura', 'duración', 'timbre'], sobran: ['velocidad', 'color'] },
    { id: 'ordenar-agudo', tema: 'sonido', tipo: 'ordenar', texto: 'Ordena de más grave a más agudo', orden: ['Contrabajo', 'Violonchelo', 'Violín', 'Flautín'] },

    // ================================ RITMO ================================
    { id: 'mas-larga', tema: 'ritmo', texto: '¿Qué figura dura más?', opciones: ['fig:redonda', 'fig:blanca', 'fig:negra'] },
    { id: 'mas-corta', tema: 'ritmo', texto: '¿Qué figura dura menos?', opciones: ['fig:semicorchea', 'fig:corchea', 'fig:negra'] },
    { id: 'banderas-fusa', tema: 'ritmo', texto: '¿Cuántas banderas tiene la fusa?', opciones: ['3', '2', '4'] },
    { id: 'que-es-corchea', tema: 'ritmo', texto: '¿Cómo se llama esta figura?', dibujo: 'fig:corchea', opciones: ['Corchea', 'Negra', 'Semicorchea'] },
    { id: 'que-es-blanca', tema: 'ritmo', texto: '¿Cómo se llama esta figura?', dibujo: 'fig:blanca', opciones: ['Blanca', 'Redonda', 'Negra'] },
    { id: 'que-es-semifusa', tema: 'ritmo', texto: '¿Cómo se llama esta figura de cuatro banderas?', dibujo: 'fig:semifusa', opciones: ['Semifusa', 'Fusa', 'Semicorchea'] },
    { id: 'silencio-negra', tema: 'ritmo', texto: '¿Qué silencio es este?', dibujo: 'sil:negra', opciones: ['Silencio de negra', 'Silencio de corchea', 'Silencio de redonda'] },
    { id: 'silencio-redonda', tema: 'ritmo', texto: 'El silencio de redonda cuelga de una línea. ¿Cuál es?', opciones: ['sil:redonda', 'sil:blanca', 'sil:negra'] },
    { id: 'silencio-dura', tema: 'ritmo', texto: 'Un silencio de blanca, ¿cuánto dura?', opciones: ['Lo mismo que una blanca', 'Nada, es un silencio', 'La mitad que una blanca'] },
    { id: 'puntillo', tema: 'ritmo', texto: '¿Qué hace el puntillo?', opciones: ['Le suma la mitad de lo que dura', 'La hace el doble de larga', 'La hace más fuerte'] },
    { id: 'pulso', tema: 'ritmo', texto: 'El latido regular que sentimos en la música, como el tic-tac de un reloj, se llama…', opciones: ['Pulso', 'Timbre', 'Melodía'] },
    { id: 'acento', tema: 'ritmo', texto: 'En cada compás, el primer pulso suena más fuerte. Ese pulso fuerte se llama…', opciones: ['Acento', 'Silencio', 'Calderón'] },
    { id: 'compas-arriba', tema: 'ritmo', texto: 'En un compás de 3/4, ¿qué dice el 3?', opciones: ['Que cada compás tiene 3 pulsos', 'Que hay 3 notas en total', 'Que se toca 3 veces'] },
    { id: 'compas-vals', tema: 'ritmo', texto: 'El vals se baila contando «un, dos, tres». ¿En qué compás está?', opciones: ['3/4', '2/4', '4/4'] },
    { id: 'ligadura-prolongacion', tema: 'ritmo', texto: 'Una ligadura que une dos notas IGUALES…', opciones: ['Suma sus duraciones: se toca una sola nota larga', 'Hace que suenen las dos muy cortas', 'Las cambia de nombre'] },
    { id: 'vf-negra-pulso', tema: 'ritmo', tipo: 'vf', texto: 'En un compás de 4/4, la negra dura un pulso.', verdad: true, explica: 'Sí: el 4 de abajo dice que la negra vale un pulso.' },
    { id: 'vf-redonda-plica', tema: 'ritmo', tipo: 'vf', texto: 'La redonda tiene plica.', verdad: false, explica: 'No: la redonda es la única figura sin plica.' },
    { id: 'vf-corcheas-negra', tema: 'ritmo', tipo: 'vf', texto: 'Dos corcheas duran lo mismo que una negra.', verdad: true, explica: 'Sí: cada corchea es medio pulso.' },
    { id: 'vf-silencio-corto', tema: 'ritmo', tipo: 'vf', texto: 'Todos los silencios duran lo mismo.', verdad: false, explica: 'No: cada figura tiene su silencio, y dura lo mismo que ella.' },
    { id: 'vf-puntillo-blanca', tema: 'ritmo', tipo: 'vf', texto: 'Una blanca con puntillo dura 3 pulsos.', verdad: true, explica: 'Sí: 2 de la blanca y 1 más, la mitad, del puntillo.' },
    { id: 'vf-compas-igual', tema: 'ritmo', tipo: 'vf', texto: 'En una canción en 3/4, cada compás tiene 3 pulsos.', verdad: true, explica: 'Sí: entre dos barras de compás siempre caben los mismos pulsos.' },
    { id: 'unir-figuras', tema: 'ritmo', tipo: 'unir', texto: 'Une cada figura con su nombre', pares: [['fig:redonda', 'Redonda'], ['fig:blanca', 'Blanca'], ['fig:negra', 'Negra'], ['fig:corchea', 'Corchea']] },
    { id: 'unir-silencios', tema: 'ritmo', tipo: 'unir', texto: 'Une cada silencio con su nombre', pares: [['sil:redonda', 'Silencio de redonda'], ['sil:blanca', 'Silencio de blanca'], ['sil:negra', 'Silencio de negra'], ['sil:corchea', 'Silencio de corchea']] },
    { id: 'unir-duraciones', tema: 'ritmo', tipo: 'unir', texto: 'Une cada figura con lo que dura en 4/4', pares: [['Redonda', '4 pulsos'], ['Blanca', '2 pulsos'], ['Negra', '1 pulso'], ['Corchea', 'medio pulso']] },
    { id: 'unir-compases', tema: 'ritmo', tipo: 'unir', texto: 'Une cada compás con cómo se cuenta', pares: [['2/4', 'un, dos'], ['3/4', 'un, dos, tres'], ['4/4', 'un, dos, tres, cuatro']] },
    { id: 'completar-figuras', tema: 'ritmo', tipo: 'completar', texto: 'Una redonda dura lo mismo que dos ___, y una blanca lo mismo que dos ___.', palabras: ['blancas', 'negras'], sobran: ['corcheas', 'redondas'] },
    { id: 'completar-puntillo', tema: 'ritmo', tipo: 'completar', texto: 'El ___ le suma a una figura la ___ de lo que dura.', palabras: ['puntillo', 'mitad'], sobran: ['calderón', 'doble'] },
    { id: 'completar-compas', tema: 'ritmo', tipo: 'completar', texto: 'En 4/4, el número de arriba dice cuántos ___ tiene el compás, y el de abajo que la ___ vale un pulso.', palabras: ['pulsos', 'negra'], sobran: ['notas', 'blanca'] },
    { id: 'casillas-negras', tema: 'ritmo', tipo: 'casillas', texto: 'Una redonda = [] negras. Una blanca = [] negras.', numeros: [4, 2] },
    { id: 'casillas-corcheas', tema: 'ritmo', tipo: 'casillas', texto: 'Una negra = [] corcheas = [] semicorcheas.', numeros: [2, 4] },
    { id: 'casillas-compas-4', tema: 'ritmo', tipo: 'casillas', texto: 'Para llenar un compás de 4/4 hacen falta [] negras, o [] blancas, o [] corcheas.', numeros: [4, 2, 8] },
    { id: 'casillas-compas-3', tema: 'ritmo', tipo: 'casillas', texto: 'En 3/4: una blanca + [] negra llenan el compás. Y una blanca con puntillo sola llena [] compás.', numeros: [1, 1] },
    { id: 'casillas-puntillo', tema: 'ritmo', tipo: 'casillas', texto: 'Una negra con puntillo = 1 negra + [] corchea. Una blanca con puntillo dura [] pulsos.', numeros: [1, 3] },
    { id: 'casillas-redonda', tema: 'ritmo', tipo: 'casillas', texto: 'En una redonda caben [] corcheas y [] semicorcheas.', numeros: [8, 16] },
    { id: 'ordenar-figuras', tema: 'ritmo', tipo: 'ordenar', texto: 'Ordena de la que más dura a la que menos', orden: ['fig:redonda', 'fig:blanca', 'fig:negra', 'fig:corchea', 'fig:semicorchea'] },
    { id: 'ordenar-silencios', tema: 'ritmo', tipo: 'ordenar', texto: 'Ordena los silencios del más largo al más corto', orden: ['sil:redonda', 'sil:blanca', 'sil:negra', 'sil:corchea'] },
    { id: 'ordenar-rapidas', tema: 'ritmo', tipo: 'ordenar', texto: 'Ordena de la más lenta a la más rápida', orden: ['Corchea', 'Semicorchea', 'Fusa', 'Semifusa'] },

    // ================================ NOTAS Y CLAVES ================================
    { id: 'lineas', tema: 'notas', texto: '¿Cuántas líneas tiene el pentagrama?', opciones: ['5', '4', '6'] },
    { id: 'espacios', tema: 'notas', texto: '¿Cuántos espacios hay entre las líneas del pentagrama?', opciones: ['4', '5', '3'] },
    { id: 'clave', tema: 'notas', texto: 'La clave de sol empezó siendo una letra. ¿Cuál?', opciones: ['La G', 'La S', 'La C'] },
    { id: 'clave-linea', tema: 'notas', texto: 'La clave de sol se enrosca en una línea, y la nota de esa línea se llama Sol. ¿En cuál?', opciones: ['En la segunda', 'En la primera', 'En la quinta'] },
    { id: 'clave-fa', tema: 'notas', texto: 'Los instrumentos muy graves, como el violonchelo o la mano izquierda del piano, suelen leer en clave de…', opciones: ['Fa', 'Sol', 'Mi'] },
    { id: 'siete-notas', tema: 'notas', texto: '¿Cuántas notas distintas tiene la escala (sin contar las alteraciones)?', opciones: ['7', '5', '12'] },
    { id: 'adicionales', tema: 'notas', texto: 'Las rayitas cortas que se añaden encima o debajo del pentagrama se llaman…', opciones: ['Líneas adicionales', 'Plicas', 'Barras de compás'] },
    { id: 'sostenido', tema: 'notas', texto: 'El sostenido (♯)…', opciones: ['Sube la nota medio tono', 'Baja la nota medio tono', 'Alarga la nota'] },
    { id: 'bemol', tema: 'notas', texto: 'El bemol (♭)…', opciones: ['Baja la nota medio tono', 'Sube la nota medio tono', 'La hace más fuerte'] },
    { id: 'becuadro', tema: 'notas', texto: 'El becuadro (♮)…', opciones: ['Quita el sostenido o el bemol', 'Repite la nota', 'Hace la nota más corta'] },
    { id: 'semitono-mifa', tema: 'notas', texto: 'Entre Mi y Fa, ¿qué distancia hay?', opciones: ['Un semitono', 'Un tono', 'Una octava'] },
    { id: 'octava', tema: 'notas', texto: 'Del Do grave al siguiente Do agudo hay una…', opciones: ['Octava', 'Corchea', 'Clave'] },
    { id: 'neumas', tema: 'notas', texto: 'Antes del pentagrama, la música se escribía con puntitos y rayitas encima de la letra. ¿Cómo se llamaban?', opciones: ['Neumas', 'Plumas', 'Notitas'] },
    { id: 'vf-lineas-abajo', tema: 'notas', tipo: 'vf', texto: 'Las líneas del pentagrama se cuentan de abajo arriba.', verdad: true, explica: 'Sí: la primera línea es la de abajo.' },
    { id: 'vf-arriba-agudo', tema: 'notas', tipo: 'vf', texto: 'Cuanto más arriba está una nota en el pentagrama, más aguda suena.', verdad: true, explica: 'Sí: arriba agudo, abajo grave.' },
    { id: 'vf-sido-semitono', tema: 'notas', tipo: 'vf', texto: 'Entre Si y Do hay un tono entero.', verdad: false, explica: 'No: entre Si y Do, igual que entre Mi y Fa, hay un semitono. En el piano no hay tecla negra entre ellas.' },
    { id: 'vf-sostenido-baja', tema: 'notas', tipo: 'vf', texto: 'El sostenido baja la nota.', verdad: false, explica: 'No: el sostenido la sube medio tono. El que la baja es el bemol.' },
    { id: 'vf-enarmonico', tema: 'notas', tipo: 'vf', texto: 'Do sostenido y Re bemol suenan igual en el piano.', verdad: true, explica: 'Sí: es la misma tecla negra. Se llaman notas enarmónicas.' },
    { id: 'vf-clave-sol-g', tema: 'notas', tipo: 'vf', texto: 'La clave de fa viene de la letra F.', verdad: true, explica: 'Sí: igual que la de sol viene de la G y la de do de la C.' },
    { id: 'unir-letras', tema: 'notas', tipo: 'unir', texto: 'Une cada nota con su letra (como se nombran en inglés y en alemán)', pares: [['Do', 'C'], ['Re', 'D'], ['Mi', 'E'], ['Fa', 'F'], ['Sol', 'G']] },
    { id: 'unir-alteraciones', tema: 'notas', tipo: 'unir', texto: 'Une cada alteración con lo que hace', pares: [['♯ sostenido', 'sube medio tono'], ['♭ bemol', 'baja medio tono'], ['♮ becuadro', 'lo deja natural']] },
    { id: 'unir-claves', tema: 'notas', tipo: 'unir', texto: 'Une cada clave con su letra', pares: [['Clave de sol', 'G'], ['Clave de fa', 'F'], ['Clave de do', 'C']] },
    { id: 'completar-escala', tema: 'notas', tipo: 'completar', texto: 'Do, Re, ___, Fa, ___, La, ___, Do.', palabras: ['Mi', 'Sol', 'Si'], sobran: ['Ut', 'Fa♯'] },
    { id: 'completar-semitonos', tema: 'notas', tipo: 'completar', texto: 'En la escala de Do hay dos semitonos: entre Mi y ___, y entre ___ y Do.', palabras: ['Fa', 'Si'], sobran: ['Sol', 'Re'] },
    { id: 'completar-pentagrama', tema: 'notas', tipo: 'completar', texto: 'El pentagrama tiene cinco ___ y cuatro ___.', palabras: ['líneas', 'espacios'], sobran: ['claves', 'notas'] },
    { id: 'casillas-pentagrama', tema: 'notas', tipo: 'casillas', texto: 'El pentagrama tiene [] líneas y [] espacios.', numeros: [5, 4] },
    { id: 'casillas-escala', tema: 'notas', tipo: 'casillas', texto: 'La escala tiene [] notas distintas, y en la octava del piano hay [] teclas negras.', numeros: [7, 5] },
    { id: 'ordenar-escala', tema: 'notas', tipo: 'ordenar', texto: 'Ordena la escala, de grave a agudo', orden: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'] },
    { id: 'ordenar-escala-baja', tema: 'notas', tipo: 'ordenar', texto: 'Ahora al revés: de agudo a grave, desde el Sol', orden: ['Sol', 'Fa', 'Mi', 'Re', 'Do'] },

    // ================================ SIGNOS ================================
    { id: 'plica', tema: 'signos', texto: '¿Qué es la plica?', opciones: ['El palito de la nota', 'La bolita de la nota', 'La línea que separa compases'] },
    { id: 'barra', tema: 'signos', texto: '¿Para qué sirve la barra de compás, la raya de arriba abajo?', opciones: ['Para separar los compases', 'Para que la música acabe', 'Para respirar'] },
    { id: 'doble-barra', tema: 'signos', texto: 'Una raya fina y otra gorda al final de la partitura quieren decir…', opciones: ['Fin', 'Repetir', 'Más rápido'] },
    { id: 'repeticion', tema: 'signos', texto: 'Una doble barra con dos puntitos delante quiere decir…', opciones: ['Repetir', 'Parar', 'Tocar más fuerte'] },
    { id: 'dacapo', tema: 'signos', texto: '«D.C.» (da capo) significa…', opciones: ['Volver al principio', 'Tocar más despacio', 'Saltar al final'] },
    { id: 'fine', tema: 'signos', texto: 'En «D.C. al Fine», ¿dónde se termina?', opciones: ['Donde pone Fine', 'Al final de la página', 'Donde haya un silencio'] },
    { id: 'calderon', tema: 'signos', texto: 'El calderón, un arquito con un punto, sirve para…', opciones: ['Alargar la nota lo que quieras', 'Repetir desde el principio', 'Tocar más bajo'] },
    { id: 'ligadura-expresion', tema: 'signos', texto: 'Una ligadura que abraza notas DISTINTAS dice que se toquen…', opciones: ['Unidas, sin cortar', 'Muy separadas', 'Todas a la vez'] },
    { id: 'vf-repeticion', tema: 'signos', tipo: 'vf', texto: 'Los dos puntitos de la barra de repetición miran hacia lo que hay que repetir.', verdad: true, explica: 'Sí: el trozo que se repite está entre las dos barras, y los puntos miran hacia dentro.' },
    { id: 'vf-calderon-director', tema: 'signos', tipo: 'vf', texto: 'Con un calderón, en la orquesta decide el director cuánto dura la nota.', verdad: true, explica: 'Sí: todos le miran para saber cuándo seguir.' },
    { id: 'unir-signos', tema: 'signos', tipo: 'unir', texto: 'Une cada signo con lo que significa', pares: [['D.C.', 'volver al principio'], ['Fine', 'aquí se acaba'], ['Calderón', 'alargar la nota'], ['Doble barra final', 'fin de la obra']] },
    { id: 'unir-partes-nota', tema: 'signos', tipo: 'unir', texto: 'Une cada parte de la nota con lo que es', pares: [['Cabeza', 'la bolita'], ['Plica', 'el palito'], ['Bandera', 'la colita del final'], ['Puntillo', 'el puntito de al lado']] },
    { id: 'completar-dacapo', tema: 'signos', tipo: 'completar', texto: '«Da capo» es italiano y quiere decir «desde la ___». Por eso, al verlo, se vuelve al ___.', palabras: ['cabeza', 'principio'], sobran: ['cola', 'final'] },

    // ================================ EXPRESIÓN ================================
    { id: 'piano', tema: 'expresion', texto: 'Si en la partitura pone p (piano), ¿cómo tocas?', opciones: ['Suave', 'Fuerte', 'Rápido'] },
    { id: 'forte', tema: 'expresion', texto: 'Y si pone f (forte)…', opciones: ['Fuerte', 'Suave', 'Lento'] },
    { id: 'ff', tema: 'expresion', texto: '¿Cuál suena más fuerte?', opciones: ['ff', 'mf', 'p'] },
    { id: 'pp', tema: 'expresion', texto: '¿Cuál suena más suave?', opciones: ['pp', 'mp', 'f'] },
    { id: 'crescendo', tema: 'expresion', texto: '¿Qué quiere decir crescendo?', opciones: ['Ir subiendo el volumen poco a poco', 'Ir más deprisa', 'Parar de golpe'] },
    { id: 'diminuendo', tema: 'expresion', texto: 'Un regulador que se va cerrando (>) quiere decir…', opciones: ['Cada vez más suave', 'Cada vez más fuerte', 'Cada vez más rápido'] },
    { id: 'allegro', tema: 'expresion', texto: 'Una canción «allegro» va…', opciones: ['Rápida y alegre', 'Muy lenta', 'Muy suave'] },
    { id: 'andante', tema: 'expresion', texto: '«Andante» es un tempo…', opciones: ['Tranquilo, al paso, como andando', 'Rapidísimo', 'Que va parando'] },
    { id: 'ritardando', tema: 'expresion', texto: '«Ritardando» (rit.) quiere decir…', opciones: ['Ir frenando poco a poco', 'Ir acelerando', 'Tocar más fuerte'] },
    { id: 'staccato', tema: 'expresion', texto: 'Un puntito encima o debajo de la nota (staccato) dice que la toques…', opciones: ['Cortita y separada', 'Muy larga', 'Más aguda'] },
    { id: 'italiano', tema: 'expresion', texto: 'Piano, forte, allegro… ¿en qué idioma están casi todas estas palabras?', opciones: ['En italiano', 'En inglés', 'En chino'] },
    { id: 'matices-nombre', tema: 'expresion', texto: 'Los signos que dicen cuánto volumen hay que dar se llaman…', opciones: ['Matices', 'Claves', 'Compases'] },
    { id: 'vf-mf', tema: 'expresion', tipo: 'vf', texto: '«mf» quiere decir medio fuerte.', verdad: true, explica: 'Sí: mezzo forte, medio fuerte.' },
    { id: 'vf-presto', tema: 'expresion', tipo: 'vf', texto: '«Presto» es más lento que «Lento».', verdad: false, explica: 'No: presto es muy rápido.' },
    { id: 'vf-legato', tema: 'expresion', tipo: 'vf', texto: 'Tocar legato es tocar las notas unidas, sin cortar el sonido.', verdad: true, explica: 'Sí: legato es ligado; staccato, picado.' },
    { id: 'vf-accelerando', tema: 'expresion', tipo: 'vf', texto: '«Accelerando» quiere decir ir cada vez más deprisa.', verdad: true, explica: 'Sí, como un coche que acelera.' },
    { id: 'unir-matices', tema: 'expresion', tipo: 'unir', texto: 'Une cada matiz con lo que significa', pares: [['pp', 'muy suave'], ['p', 'suave'], ['f', 'fuerte'], ['ff', 'muy fuerte']] },
    { id: 'unir-tempos', tema: 'expresion', tipo: 'unir', texto: 'Une cada tempo con su animal', pares: [['Lento', '🐢 tortuga'], ['Andante', '🚶 paseando'], ['Allegro', '🐇 conejo'], ['Presto', '🚀 cohete']] },
    { id: 'unir-articulacion', tema: 'expresion', tipo: 'unir', texto: 'Une cada palabra con cómo se toca', pares: [['Legato', 'unido'], ['Staccato', 'picado y corto'], ['Crescendo', 'cada vez más fuerte'], ['Ritardando', 'cada vez más lento']] },
    { id: 'completar-matices', tema: 'expresion', tipo: 'completar', texto: '«Piano» quiere decir ___ y «forte» quiere decir ___.', palabras: ['suave', 'fuerte'], sobran: ['rápido', 'lento'] },
    { id: 'completar-tempo', tema: 'expresion', tipo: 'completar', texto: 'La velocidad de una obra se llama ___. «Lento» es despacio y «___» es muy rápido.', palabras: ['tempo', 'presto'], sobran: ['timbre', 'andante'] },
    { id: 'ordenar-matices', tema: 'expresion', tipo: 'ordenar', texto: 'Ordena del más suave al más fuerte', orden: ['pp', 'p', 'mp', 'mf', 'f', 'ff'] },
    { id: 'ordenar-tempos', tema: 'expresion', tipo: 'ordenar', texto: 'Ordena del más lento al más rápido', orden: ['Lento', 'Andante', 'Allegro', 'Presto'] },

    // ================================ HISTORIA ================================
    { id: 'nombres', tema: 'historia', texto: '¿De dónde salen los nombres Re, Mi, Fa, Sol, La?', opciones: ['De un himno a San Juan', 'De los planetas', 'De los días de la semana'] },
    { id: 'guido', tema: 'historia', texto: '¿Cómo se llamaba el monje que puso nombre a las notas?', opciones: ['Guido d\'Arezzo', 'Mozart', 'Bach'] },
    { id: 'ut', tema: 'historia', texto: 'Al principio, el Do no se llamaba Do. ¿Cómo se llamaba?', opciones: ['Ut', 'Re', 'Si'] },
    { id: 'musas', tema: 'historia', texto: 'La palabra «música» viene de…', opciones: ['Las musas, diosas griegas de las artes', 'Un instrumento antiguo', 'Un compositor alemán'] },
    { id: 'gregoriano', tema: 'historia', texto: 'El canto de los monjes en la Edad Media, a una sola voz y sin instrumentos, se llama…', opciones: ['Canto gregoriano', 'Ópera', 'Jazz'] },
    { id: 'imprenta', tema: 'historia', texto: '¿Qué invento hizo que las partituras llegaran a mucha más gente en el Renacimiento?', opciones: ['La imprenta', 'La radio', 'El ordenador'] },
    { id: 'mozart', tema: 'historia', texto: 'Mozart escribió una ópera con una flauta en el título. ¿Cuál?', opciones: ['La flauta mágica', 'La flauta dormida', 'La flauta de oro'] },
    { id: 'beethoven', tema: 'historia', texto: '¿Qué compositor se quedó sordo y siguió componiendo?', opciones: ['Beethoven', 'Vivaldi', 'Bach'] },
    { id: 'vivaldi', tema: 'historia', texto: '¿Quién compuso Las cuatro estaciones?', opciones: ['Vivaldi', 'Beethoven', 'Mozart'] },
    { id: 'cascanueces', tema: 'historia', texto: '¿Quién compuso el ballet El cascanueces?', opciones: ['Chaikovski', 'Bach', 'Vivaldi'] },
    { id: 'aranjuez', tema: 'historia', texto: 'El Concierto de Aranjuez, para guitarra y orquesta, es de…', opciones: ['Joaquín Rodrigo', 'Mozart', 'Chopin'] },
    { id: 'vf-mozart-nino', tema: 'historia', tipo: 'vf', texto: 'Mozart empezó a componer cuando era un niño pequeño.', verdad: true, explica: 'Sí: de muy niño ya componía y tocaba por toda Europa.' },
    { id: 'vf-bach-jazz', tema: 'historia', tipo: 'vf', texto: 'Bach fue un músico de jazz.', verdad: false, explica: 'No: Bach es del Barroco, hace unos 300 años. El jazz nació en el siglo XX.' },
    { id: 'vf-beethoven-himno', tema: 'historia', tipo: 'vf', texto: 'El Himno de la alegría es de la Novena sinfonía de Beethoven.', verdad: true, explica: 'Sí, y la compuso cuando ya estaba sordo.' },
    { id: 'vf-rodrigo-ciego', tema: 'historia', tipo: 'vf', texto: 'Joaquín Rodrigo, que compuso el Concierto de Aranjuez, se quedó ciego de niño.', verdad: true, explica: 'Sí, y aun así fue uno de los grandes compositores españoles.' },
    { id: 'unir-compositores', tema: 'historia', tipo: 'unir', texto: 'Une cada compositor con una obra suya', pares: [['Vivaldi', 'Las cuatro estaciones'], ['Mozart', 'La flauta mágica'], ['Beethoven', 'Himno de la alegría'], ['Chaikovski', 'El cascanueces'], ['Rodrigo', 'Concierto de Aranjuez']] },
    { id: 'unir-epocas', tema: 'historia', tipo: 'unir', texto: 'Une cada época con un compositor', pares: [['Edad Media', 'Guido d\'Arezzo'], ['Barroco', 'Bach'], ['Clasicismo', 'Mozart'], ['Romanticismo', 'Chopin']] },
    { id: 'completar-guido', tema: 'historia', tipo: 'completar', texto: 'Los nombres de las notas los puso un ___ llamado Guido d\'Arezzo, con un himno a San ___.', palabras: ['monje', 'Juan'], sobran: ['rey', 'Pedro'] },
    { id: 'ordenar-epocas', tema: 'historia', tipo: 'ordenar', texto: 'Ordena las épocas de la más antigua a la más moderna', orden: ['Edad Media', 'Renacimiento', 'Barroco', 'Clasicismo', 'Romanticismo'] },
    { id: 'ordenar-compositores', tema: 'historia', tipo: 'ordenar', texto: 'Ordena a estos compositores del más antiguo al más moderno', orden: ['Bach', 'Mozart', 'Beethoven', 'Rodrigo'] },

    // ================================ LA ORQUESTA ================================
    { id: 'familias', tema: 'orquesta', texto: '¿En qué familia está la trompeta?', opciones: ['Viento metal', 'Viento madera', 'Cuerda'] },
    { id: 'familia-clarinete', tema: 'orquesta', texto: '¿Y el clarinete?', opciones: ['Viento madera', 'Viento metal', 'Percusión'] },
    { id: 'familia-timbal', tema: 'orquesta', texto: 'Los timbales son de la familia de…', opciones: ['Percusión', 'Cuerda', 'Viento metal'] },
    { id: 'director', tema: 'orquesta', texto: '¿Qué usa el director de orquesta para marcar el pulso?', opciones: ['Una batuta', 'Un arco', 'Una baqueta de tambor'] },
    { id: 'mas-grave-cuerda', tema: 'orquesta', texto: '¿Cuál es el más grave de la familia del violín?', opciones: ['El contrabajo', 'La viola', 'El violín'] },
    { id: 'vf-saxo-madera', tema: 'orquesta', tipo: 'vf', texto: 'El saxofón es de metal, pero es de la familia del viento madera.', verdad: true, explica: 'Sí: suena con una lengüeta de caña, como el clarinete.' },
    { id: 'vf-arpa-viento', tema: 'orquesta', tipo: 'vf', texto: 'El arpa es un instrumento de viento.', verdad: false, explica: 'No: es de cuerda, y sus cuerdas se pellizcan con los dedos.' },
    { id: 'vf-cuerda-delante', tema: 'orquesta', tipo: 'vf', texto: 'En la orquesta, los instrumentos de cuerda se sientan delante, cerca del director.', verdad: true, explica: 'Sí: la cuerda delante, el viento en medio y la percusión al fondo.' },
    { id: 'unir-familias', tema: 'orquesta', tipo: 'unir', texto: 'Une cada instrumento con su familia', pares: [['Violonchelo', 'Cuerda'], ['Oboe', 'Viento madera'], ['Tuba', 'Viento metal'], ['Xilófono', 'Percusión']] },
    { id: 'unir-como-suena', tema: 'orquesta', tipo: 'unir', texto: 'Une cada familia con lo que vibra', pares: [['Cuerda', 'una cuerda'], ['Viento', 'el aire de dentro'], ['Percusión', 'un parche o una pieza golpeada']] },
    { id: 'completar-orquesta', tema: 'orquesta', tipo: 'completar', texto: 'Las cuatro familias de la orquesta son cuerda, viento ___, viento ___ y ___.', palabras: ['madera', 'metal', 'percusión'], sobran: ['plástico', 'teclado'] },
    { id: 'ordenar-cuerda', tema: 'orquesta', tipo: 'ordenar', texto: 'Ordena la familia del violín del más agudo al más grave', orden: ['Violín', 'Viola', 'Violonchelo', 'Contrabajo'] },

    // ================================ FLAUTA ================================
    { id: 'hueso', tema: 'flauta', texto: 'Una de las flautas más antiguas que se conocen tiene unos 35.000 años. ¿De qué está hecha?', opciones: ['De hueso de buitre', 'De plástico', 'De oro'] },
    { id: 'como-suena-flauta', tema: 'flauta', texto: '¿Cómo suena la flauta travesera?', opciones: ['Soplando contra el borde de un agujero, como en una botella', 'Haciendo vibrar una lengüeta de caña', 'Haciendo vibrar los labios'] },
    { id: 'familia-flauta', tema: 'flauta', texto: 'La flauta travesera es de metal, pero su familia es…', opciones: ['Viento madera', 'Viento metal', 'Percusión'] },
    { id: 'boehm', tema: 'flauta', texto: '¿Quién inventó el sistema de llaves de nuestra flauta?', opciones: ['Theobald Boehm', 'Guido d\'Arezzo', 'Cristofori'] },
    { id: 'flautin', tema: 'flauta', texto: 'La hermana pequeña de la flauta, que suena una octava más aguda, es…', opciones: ['El flautín (piccolo)', 'El fagot', 'La tuba'] },
    { id: 'partes-flauta', tema: 'flauta', texto: 'La flauta se monta en tres partes: cabeza, cuerpo y…', opciones: ['Pie', 'Cola', 'Mano'] },
    { id: 'vf-travesera', tema: 'flauta', tipo: 'vf', texto: 'Se llama travesera porque se toca de lado, «a través».', verdad: true, explica: 'Sí, a diferencia de la flauta dulce, que se toca de frente.' },
    { id: 'vf-boehm-1847', tema: 'flauta', tipo: 'vf', texto: 'Boehm terminó la flauta de metal con su sistema de llaves en 1847.', verdad: true, explica: 'Sí: por eso se habla de flauta «sistema Boehm».' },
    { id: 'vf-flauta-lengueta', tema: 'flauta', tipo: 'vf', texto: 'La flauta travesera tiene una lengüeta de caña.', verdad: false, explica: 'No: no tiene lengüeta. Suena al soplar contra el borde de la embocadura.' },
    { id: 'vf-limpiar-flauta', tema: 'flauta', tipo: 'vf', texto: 'Después de tocar, hay que secar la flauta por dentro con la varilla y un paño.', verdad: true, explica: 'Sí: así no se estropean las zapatillas de las llaves.' },
    { id: 'unir-partes-flauta', tema: 'flauta', tipo: 'unir', texto: 'Une cada parte de la flauta con lo que tiene', pares: [['Cabeza', 'la embocadura, donde soplas'], ['Cuerpo', 'casi todas las llaves'], ['Pie', 'las llaves de las notas más graves']] },
    { id: 'completar-flauta', tema: 'flauta', tipo: 'completar', texto: 'La flauta suena al soplar contra el ___ de la embocadura, y sus ___ abren y cierran agujeros.', palabras: ['borde', 'llaves'], sobran: ['centro', 'cuerdas'] },
    { id: 'ordenar-flauta', tema: 'flauta', tipo: 'ordenar', texto: 'Ordena las partes de la flauta, desde donde soplas', orden: ['Cabeza', 'Cuerpo', 'Pie'] },

    // ================================ PIANO ================================
    { id: 'pianoforte', tema: 'piano', texto: '¿Por qué el piano se llama así?', opciones: ['Porque puede sonar piano (suave) y forte (fuerte)', 'Porque es plano', 'Por el nombre de su inventor'] },
    { id: 'teclas', tema: 'piano', texto: '¿Cuántas teclas tiene un piano normal?', opciones: ['88', '52', '100'] },
    { id: 'piano-martillo', tema: 'piano', texto: 'Cuando pulsas una tecla del piano, ¿qué pasa dentro?', opciones: ['Un martillito golpea unas cuerdas', 'Sopla un fuelle', 'Se pellizca una cuerda'] },
    { id: 'cristofori', tema: 'piano', texto: '¿Quién inventó el piano, hacia el año 1700?', opciones: ['Bartolomeo Cristofori', 'Theobald Boehm', 'Antonio Stradivari'] },
    { id: 'pedal-derecho', tema: 'piano', texto: 'El pedal derecho del piano…', opciones: ['Deja sonar las notas aunque sueltes las teclas', 'Apaga el piano', 'Cambia de octava'] },
    { id: 'clave-izquierda', tema: 'piano', texto: 'La mano izquierda del piano suele leer en clave de…', opciones: ['Fa', 'Sol', 'Do'] },
    { id: 'chopin', tema: 'piano', texto: 'Al compositor que escribió casi toda su música para piano lo llamaban «el poeta del piano». ¿Quién era?', opciones: ['Chopin', 'Vivaldi', 'Guido d\'Arezzo'] },
    { id: 'vf-negras-semitono', tema: 'piano', tipo: 'vf', texto: 'Entre Mi y Fa, en el piano, no hay tecla negra.', verdad: true, explica: 'Sí: entre Mi y Fa, y entre Si y Do, hay sólo un semitono.' },
    { id: 'vf-piano-cuerda', tema: 'piano', tipo: 'vf', texto: 'El piano tiene cuerdas por dentro.', verdad: true, explica: 'Sí: los martillos golpean cuerdas de acero.' },
    { id: 'vf-tres-pedales', tema: 'piano', tipo: 'vf', texto: 'Un piano de cola suele tener tres pedales.', verdad: true, explica: 'Sí: el izquierdo suaviza, el central sostiene algunas notas y el derecho las deja sonar todas.' },
    { id: 'unir-pedales', tema: 'piano', tipo: 'unir', texto: 'Une cada pedal del piano de cola con lo que hace', pares: [['Derecho', 'deja sonar todas las notas'], ['Izquierdo', 'suaviza el sonido'], ['Central', 'sostiene sólo algunas notas']] },
    { id: 'casillas-teclas', tema: 'piano', tipo: 'casillas', texto: 'El piano tiene [] teclas: [] blancas y 36 negras.', numeros: [88, 52] },
    { id: 'completar-piano', tema: 'piano', tipo: 'completar', texto: 'Al pulsar una ___, un martillito forrado de fieltro golpea las ___.', palabras: ['tecla', 'cuerdas'], sobran: ['llave', 'campanas'] },

    // ================================ VIOLÍN ================================
    { id: 'cuerdas-violin', tema: 'violin', texto: '¿Cuántas cuerdas tiene el violín?', opciones: ['4', '6', '3'] },
    { id: 'arco', tema: 'violin', texto: 'Los pelos del arco del violín son…', opciones: ['Crines de caballo', 'Pelos de gato', 'Hilos de seda'] },
    { id: 'resina', tema: 'violin', texto: '¿Qué se frota en el arco para que agarre las cuerdas?', opciones: ['Resina (colofonia)', 'Aceite', 'Agua'] },
    { id: 'stradivari', tema: 'violin', texto: '¿Qué constructor de violines, de Cremona, es el más famoso?', opciones: ['Antonio Stradivari', 'Bartolomeo Cristofori', 'Theobald Boehm'] },
    { id: 'pizzicato', tema: 'violin', texto: 'Tocar el violín pellizcando las cuerdas con el dedo, sin arco, se llama…', opciones: ['Pizzicato', 'Legato', 'Allegro'] },
    { id: 'efes', tema: 'violin', texto: 'Los agujeros del violín tienen forma de una letra. ¿Cuál?', opciones: ['f', 'o', 'x'] },
    { id: 'vf-violin-hombro', tema: 'violin', tipo: 'vf', texto: 'El violín se apoya entre el hombro y la barbilla.', verdad: true, explica: 'Sí: la barbilla descansa en la barbada.' },
    { id: 'vf-sarasate', tema: 'violin', tipo: 'vf', texto: 'Pablo Sarasate, de Pamplona, fue un violinista famosísimo.', verdad: true, explica: 'Sí: tocó por todo el mundo y escribió obras como Aires gitanos.' },
    { id: 'vf-violin-arco-cuerdas', tema: 'violin', tipo: 'vf', texto: 'El arco del violín tiene cuerdas de metal.', verdad: false, explica: 'No: el arco lleva crines de caballo. Las cuerdas de metal están en el violín.' },
    { id: 'unir-partes-violin', tema: 'violin', tipo: 'unir', texto: 'Une cada parte del violín con lo que es', pares: [['Voluta', 'el rizo de arriba'], ['Clavijas', 'para afinar las cuerdas'], ['Puente', 'sujeta las cuerdas en alto'], ['Efes', 'los agujeros de la tapa']] },
    { id: 'completar-violin', tema: 'violin', tipo: 'completar', texto: 'Las cuatro cuerdas del violín son Sol, ___, La y ___.', palabras: ['Re', 'Mi'], sobran: ['Fa', 'Do'] },
    { id: 'ordenar-cuerdas-violin', tema: 'violin', tipo: 'ordenar', texto: 'Ordena las cuerdas del violín de la más grave a la más aguda', orden: ['Sol', 'Re', 'La', 'Mi'] },
    { id: 'familia-violin', tema: 'violin', texto: '¿Cuál de estos NO es de la familia del violín?', opciones: ['La guitarra', 'La viola', 'El violonchelo'] },
    { id: 'casillas-violin', tema: 'violin', tipo: 'casillas', texto: 'El violín tiene [] cuerdas, y su familia tiene [] instrumentos: violín, viola, violonchelo y contrabajo.', numeros: [4, 4] },
    { id: 'casillas-piano-pedales', tema: 'piano', tipo: 'casillas', texto: 'Un piano de cola suele tener [] pedales, y la mano izquierda lee en clave de fa. Con dos manos se leen [] pentagramas a la vez.', numeros: [3, 2] },
    { id: 'piano-vertical', tema: 'piano', texto: 'El piano que tiene las cuerdas de pie, y cabe pegado a la pared, se llama…', opciones: ['Piano vertical', 'Piano de cola', 'Piano de bolsillo'] },
    { id: 'casillas-flauta', tema: 'flauta', tipo: 'casillas', texto: 'La flauta se monta en [] partes, y la tuya llega desde el Do4 hasta el Do[].', numeros: [3, 7] },
    { id: 'flauta-mozart', tema: 'flauta', tipo: 'vf', texto: 'Mozart escribió conciertos para flauta y orquesta.', verdad: true, explica: 'Sí, y además la ópera La flauta mágica.' },
    { id: 'sonido-eco', tema: 'sonido', texto: 'Cuando gritas en una montaña y el sonido vuelve, eso es…', opciones: ['El eco', 'El timbre', 'El pulso'] },
    { id: 'sonido-ruido', tema: 'sonido', tipo: 'vf', texto: 'Un ruido es un sonido sin una altura clara, como un portazo.', verdad: true, explica: 'Sí: una nota tiene altura definida; un ruido, no.' },
    { id: 'sonido-casillas', tema: 'sonido', tipo: 'casillas', texto: 'El sonido tiene [] cualidades. Una nota larga y otra corta se diferencian en [] de ellas: la duración.', numeros: [4, 1] },
    { id: 'sonido-unir-ejemplos', tema: 'sonido', tipo: 'unir', texto: 'Une cada ejemplo con la cualidad que cambia', pares: [['Un pajarito y un oso', 'altura'], ['Un susurro y un grito', 'intensidad'], ['Un violín y una trompeta', 'timbre'], ['Un pitido corto y uno largo', 'duración']] },
    { id: 'signos-vf-dacapo', tema: 'signos', tipo: 'vf', texto: 'Al ver «D.C.» se vuelve al principio de la obra.', verdad: true, explica: 'Sí: da capo es «desde la cabeza».' },
    { id: 'signos-ordenar', tema: 'signos', tipo: 'ordenar', texto: 'Ordena lo que encuentras al empezar un pentagrama', orden: ['Clave', 'Compás', 'Primera nota'] },
    { id: 'signos-casillas', tema: 'signos', tipo: 'casillas', texto: 'La doble barra final tiene [] rayas: una fina y una gorda. La barra de repetición lleva [] puntitos.', numeros: [2, 2] },
    { id: 'orquesta-director-vf', tema: 'orquesta', tipo: 'vf', texto: 'El director de orquesta no toca ningún instrumento durante el concierto.', verdad: true, explica: 'Sí: su instrumento es la orquesta entera, y la dirige con la batuta y las manos.' },
    { id: 'orquesta-casillas', tema: 'orquesta', tipo: 'casillas', texto: 'Las familias de la orquesta son [], y la de la cuerda frotada tiene [] instrumentos.', numeros: [4, 4] },
    { id: 'orquesta-percusion', tema: 'orquesta', texto: '¿Cuál de estos es de percusión?', opciones: ['El triángulo', 'El oboe', 'La viola'] },
    { id: 'orquesta-ordenar-sitio', tema: 'orquesta', tipo: 'ordenar', texto: 'Ordena desde el director hasta el fondo del escenario', orden: ['Cuerda', 'Viento madera', 'Viento metal', 'Percusión'] }
  ];

  // Nombres de las notas por su paso en el pentagrama en clave de sol: 0 es la primera línea (Mi4).
  const NOMBRE_PASO = ['Mi', 'Fa', 'Sol', 'La', 'Si', 'Do', 'Re'];
  const nombreDePaso = (paso) => NOMBRE_PASO[((paso % 7) + 7) % 7];
  // Pasos que se preguntan en «¿Qué nota es?»: de Do4 (una línea adicional abajo) a La5 (una arriba).
  const PASOS_NOTA = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const POR_PARTIDA = 10;

  // Barajado de Fisher-Yates con el azar que se le pase (Math.random en la pantalla, uno fijo en el banco).
  function barajar(lista, azar) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Barajado que nunca devuelve la lista tal cual (para ordenar y unir: si no, el reto viene resuelto).
  function desordenar(lista, azar) {
    if (lista.length < 2) return lista.slice();
    let a;
    do { a = barajar(lista, azar); } while (a.every((x, i) => x === lista[i]));
    return a;
  }

  const tipoDe = (r) => r.tipo || 'elegir';

  // Un «¿Qué nota es?» nuevo: un paso al azar y tres nombres, el bueno entre ellos.
  function retoNota(azar, n) {
    const paso = PASOS_NOTA[Math.floor(azar() * PASOS_NOTA.length)];
    const bueno = nombreDePaso(paso);
    const otros = barajar(NOMBRE_PASO.filter((x) => x !== bueno), azar).slice(0, 2);
    return { id: 'nota-' + n, tema: 'notas', tipo: 'nota', texto: '¿Qué nota es?', paso, opciones: [bueno, ...otros] };
  }

  // Lo que hace falta para jugar un reto: opciones barajadas y dónde quedó la buena, columnas desordenadas…
  function preparar(r, azar) {
    const t = tipoDe(r);
    if (t === 'elegir' || t === 'nota') {
      const opciones = barajar(r.opciones, azar);
      return Object.assign({}, r, { tipo: t, opciones, buena: opciones.indexOf(r.opciones[0]) });
    }
    if (t === 'unir') {
      return Object.assign({}, r, { izquierda: barajar(r.pares.map((p) => p[0]), azar), derecha: desordenar(r.pares.map((p) => p[1]), azar) });
    }
    if (t === 'completar') return Object.assign({}, r, { banco: barajar(r.palabras.concat(r.sobran || []), azar) });
    if (t === 'ordenar') return Object.assign({}, r, { mezcla: desordenar(r.orden, azar) });
    return Object.assign({}, r);
  }

  /*
   * Una partida: n retos distintos. Si hay temas, sólo de esos. Se reparten por TIPO de juego por turnos
   * (uno de cada tipo antes de repetir), para que no salgan diez del mismo, y dentro de cada tipo al
   * azar. Con todos los temas, una o dos notas para leer entran como un tipo más.
   */
  function partida(n, azar, temas) {
    const filtro = temas && temas.length ? new Set(temas) : null;
    const porTipo = {};
    barajar(RETOS, azar).filter((r) => !filtro || filtro.has(r.tema)).forEach((r) => {
      (porTipo[tipoDe(r)] = porTipo[tipoDe(r)] || []).push(r);
    });
    if (!filtro || filtro.has('notas')) porTipo.nota = Array.from({ length: 3 }, (_, k) => retoNota(azar, k));
    const tipos = barajar(Object.keys(porTipo), azar);
    const total = Object.values(porTipo).reduce((a, l) => a + l.length, 0);
    const elegidos = [];
    while (elegidos.length < Math.min(n, total)) {
      for (const t of tipos) if (porTipo[t].length && elegidos.length < n) elegidos.push(porTipo[t].shift());
    }
    return barajar(elegidos, azar).map((r) => preparar(r, azar));
  }

  /*
   * Corregir lo que respondió: devuelve { bien, detalle } donde detalle marca cada hueco, casilla o
   * posición (true/false) para pintarlo. «respuesta» depende del tipo:
   *   elegir/nota: índice elegido · vf: true/false · unir: número de fallos al unir
   *   completar: palabras puestas en orden · casillas: números escritos · ordenar: lista en el orden puesto
   */
  function corregir(r, respuesta) {
    const t = tipoDe(r);
    if (t === 'elegir' || t === 'nota') return { bien: respuesta === r.buena };
    if (t === 'vf') return { bien: respuesta === r.verdad };
    if (t === 'unir') return { bien: respuesta === 0 };
    const buenas = t === 'completar' ? r.palabras : t === 'casillas' ? r.numeros : r.orden;
    const detalle = buenas.map((b, i) => (t === 'casillas' ? Number(respuesta[i]) === b : respuesta[i] === b));
    return { bien: detalle.every(Boolean), detalle };
  }

  // Estrellas de una partida: tres con el 90 %, dos con el 70 %, una con la mitad.
  function estrellas(aciertos, total) {
    const r = aciertos / total;
    return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
  }

  const API = { TEMAS, RETOS, POR_PARTIDA, NOMBRE_PASO, PASOS_NOTA, nombreDePaso, tipoDe, barajar, desordenar, preparar, partida, corregir, estrellas };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.FlautaFundamentos = API;
})(typeof window !== 'undefined' ? window : globalThis);
