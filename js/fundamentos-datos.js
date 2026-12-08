/*
 * Preguntas del quiz de Fundamentos de música, y cómo se arma una partida. Sin pantalla: la pantalla
 * (js/pantalla-fundamentos.js) sólo pinta, y el banco (pruebas/fundamentos.test.js) lo comprueba en Node.
 *
 * Cada pregunta lleva sus opciones con la BUENA EN PRIMER LUGAR: así no hay un índice que se pueda
 * desajustar al editar. La partida las baraja y apunta dónde quedó la buena.
 * Una opción «fig:negra» o «sil:negra» se pinta como el dibujo de esa figura o de su silencio, y
 * «dibujo» (opcional) pone un dibujo encima del enunciado con el mismo formato.
 * Todo lo que dicen sale del texto de la pestaña, que está contrastado con fuentes (ver README).
 */
(function (raiz) {
  'use strict';

  const PREGUNTAS = [
    // ---- Notación
    { id: 'lineas', tema: 'notacion', texto: '¿Cuántas líneas tiene el pentagrama?', opciones: ['5', '4', '6'] },
    { id: 'espacios', tema: 'notacion', texto: '¿Cuántos espacios hay entre las líneas del pentagrama?', opciones: ['4', '5', '3'] },
    { id: 'clave', tema: 'notacion', texto: 'La clave de sol empezó siendo una letra. ¿Cuál?', opciones: ['La G', 'La S', 'La C'] },
    { id: 'clave-linea', tema: 'notacion', texto: 'La clave de sol se enrosca en una línea, y la nota de esa línea se llama Sol. ¿En cuál?', opciones: ['En la segunda', 'En la primera', 'En la quinta'] },
    { id: 'plica', tema: 'notacion', texto: '¿Qué es la plica?', opciones: ['El palito de la nota', 'La bolita de la nota', 'La línea que separa compases'] },
    { id: 'barra', tema: 'notacion', texto: '¿Para qué sirve la barra de compás, la raya de arriba abajo?', opciones: ['Para separar los compases', 'Para que la música acabe', 'Para respirar'] },
    { id: 'compas-arriba', tema: 'notacion', texto: 'En un compás de 3/4, ¿qué dice el 3?', opciones: ['Que cada compás tiene 3 pulsos', 'Que hay 3 notas en total', 'Que se toca 3 veces'] },
    { id: 'neumas', tema: 'notacion', texto: 'Antes del pentagrama, la música se escribía con puntitos y rayitas encima de la letra. ¿Cómo se llamaban?', opciones: ['Neumas', 'Plumas', 'Notitas'] },

    // ---- Figuras y silencios
    { id: 'mas-larga', tema: 'figuras', texto: '¿Qué figura dura más?', opciones: ['fig:redonda', 'fig:blanca', 'fig:negra'] },
    { id: 'mas-corta', tema: 'figuras', texto: '¿Qué figura dura menos?', opciones: ['fig:semicorchea', 'fig:corchea', 'fig:negra'] },
    { id: 'negras-blanca', tema: 'figuras', texto: '¿Cuántas negras caben en una blanca?', opciones: ['2', '4', '3'] },
    { id: 'corcheas-negra', tema: 'figuras', texto: '¿Cuántas corcheas caben en una negra?', opciones: ['2', '1', '4'] },
    { id: 'semicorcheas-negra', tema: 'figuras', texto: '¿Cuántas semicorcheas caben en una negra?', opciones: ['4', '2', '8'] },
    { id: 'negras-redonda', tema: 'figuras', texto: '¿Cuántas negras caben en una redonda?', opciones: ['4', '2', '8'] },
    { id: 'banderas-fusa', tema: 'figuras', texto: '¿Cuántas banderas tiene la fusa?', opciones: ['3', '2', '4'] },
    { id: 'que-es-corchea', tema: 'figuras', texto: '¿Cómo se llama esta figura?', dibujo: 'fig:corchea', opciones: ['Corchea', 'Negra', 'Semicorchea'] },
    { id: 'que-es-blanca', tema: 'figuras', texto: '¿Cómo se llama esta figura?', dibujo: 'fig:blanca', opciones: ['Blanca', 'Redonda', 'Negra'] },
    { id: 'que-es-semifusa', tema: 'figuras', texto: '¿Cómo se llama esta figura de cuatro banderas?', dibujo: 'fig:semifusa', opciones: ['Semifusa', 'Fusa', 'Semicorchea'] },
    { id: 'silencio-negra', tema: 'figuras', texto: '¿Qué silencio es este?', dibujo: 'sil:negra', opciones: ['Silencio de negra', 'Silencio de corchea', 'Silencio de redonda'] },
    { id: 'silencio-redonda', tema: 'figuras', texto: 'El silencio de redonda cuelga de una línea. ¿Cuál es?', opciones: ['sil:redonda', 'sil:blanca', 'sil:negra'] },
    { id: 'silencio-dura', tema: 'figuras', texto: 'Un silencio de blanca, ¿cuánto dura?', opciones: ['Lo mismo que una blanca', 'Nada, es un silencio', 'La mitad que una blanca'] },
    { id: 'puntillo', tema: 'figuras', texto: '¿Qué hace el puntillo?', opciones: ['Le suma la mitad de lo que dura', 'La hace el doble de larga', 'La hace más fuerte'] },

    // ---- Matices y expresión
    { id: 'piano', tema: 'matices', texto: 'Si en la partitura pone p (piano), ¿cómo tocas?', opciones: ['Suave', 'Fuerte', 'Rápido'] },
    { id: 'forte', tema: 'matices', texto: 'Y si pone f (forte)…', opciones: ['Fuerte', 'Suave', 'Lento'] },
    { id: 'ff', tema: 'matices', texto: '¿Cuál suena más fuerte?', opciones: ['ff', 'mf', 'p'] },
    { id: 'pp', tema: 'matices', texto: '¿Cuál suena más suave?', opciones: ['pp', 'mp', 'f'] },
    { id: 'crescendo', tema: 'matices', texto: '¿Qué quiere decir crescendo?', opciones: ['Ir subiendo el volumen poco a poco', 'Ir más deprisa', 'Parar de golpe'] },
    { id: 'allegro', tema: 'matices', texto: 'Una canción «allegro» va…', opciones: ['Rápida y alegre', 'Muy lenta', 'Muy suave'] },
    { id: 'staccato', tema: 'matices', texto: 'Un puntito encima o debajo de la nota (staccato) dice que la toques…', opciones: ['Cortita y separada', 'Muy larga', 'Más aguda'] },
    { id: 'calderon', tema: 'matices', texto: 'El calderón, un arquito con un punto, sirve para…', opciones: ['Alargar la nota lo que quieras', 'Repetir desde el principio', 'Tocar más bajo'] },
    { id: 'italiano', tema: 'matices', texto: 'Piano, forte, allegro… ¿en qué idioma están casi todas estas palabras?', opciones: ['En italiano', 'En inglés', 'En chino'] },

    // ---- Historia
    { id: 'hueso', tema: 'historia', texto: 'Una de las flautas más antiguas que se conocen tiene unos 35.000 años. ¿De qué está hecha?', opciones: ['De hueso de buitre', 'De plástico', 'De oro'] },
    { id: 'nombres', tema: 'historia', texto: '¿De dónde salen los nombres Re, Mi, Fa, Sol, La?', opciones: ['De un himno a San Juan', 'De los planetas', 'De los días de la semana'] },
    { id: 'guido', tema: 'historia', texto: '¿Cómo se llamaba el monje que puso nombre a las notas?', opciones: ['Guido d\'Arezzo', 'Mozart', 'Boehm'] },
    { id: 'ut', tema: 'historia', texto: 'Al principio, el Do no se llamaba Do. ¿Cómo se llamaba?', opciones: ['Ut', 'Re', 'Si'] },
    { id: 'mozart', tema: 'historia', texto: 'Mozart escribió una ópera con una flauta en el título. ¿Cuál?', opciones: ['La flauta mágica', 'La flauta dormida', 'La flauta de oro'] },
    { id: 'beethoven', tema: 'historia', texto: '¿Qué compositor se quedó sordo y siguió componiendo?', opciones: ['Beethoven', 'Vivaldi', 'Bach'] },
    { id: 'vivaldi', tema: 'historia', texto: '¿Quién compuso Las cuatro estaciones?', opciones: ['Vivaldi', 'Beethoven', 'Mozart'] },

    // ---- Instrumentos
    { id: 'pianoforte', tema: 'instrumentos', texto: '¿Por qué el piano se llama así?', opciones: ['Porque puede sonar piano (suave) y forte (fuerte)', 'Porque es plano', 'Por el nombre de su inventor'] },
    { id: 'teclas', tema: 'instrumentos', texto: '¿Cuántas teclas tiene un piano normal?', opciones: ['88', '52', '100'] },
    { id: 'piano-martillo', tema: 'instrumentos', texto: 'Cuando pulsas una tecla del piano, ¿qué pasa dentro?', opciones: ['Un martillito golpea unas cuerdas', 'Sopla un fuelle', 'Se pellizca una cuerda'] },
    { id: 'cuerdas-violin', tema: 'instrumentos', texto: '¿Cuántas cuerdas tiene el violín?', opciones: ['4', '6', '3'] },
    { id: 'arco', tema: 'instrumentos', texto: 'Los pelos del arco del violín son…', opciones: ['Crines de caballo', 'Pelos de gato', 'Hilos de seda'] },
    { id: 'como-suena-flauta', tema: 'instrumentos', texto: '¿Cómo suena la flauta travesera?', opciones: ['Soplando contra el borde de un agujero, como en una botella', 'Haciendo vibrar una lengüeta de caña', 'Haciendo vibrar los labios'] },
    { id: 'familia-flauta', tema: 'instrumentos', texto: 'La flauta travesera es de metal, pero su familia es…', opciones: ['Viento madera', 'Viento metal', 'Percusión'] },
    { id: 'boehm', tema: 'instrumentos', texto: '¿Quién inventó el sistema de llaves de nuestra flauta?', opciones: ['Theobald Boehm', 'Guido d\'Arezzo', 'Cristofori'] }
  ];

  const TEMAS = { notacion: 'Notación', figuras: 'Figuras', matices: 'Matices', historia: 'Historia', instrumentos: 'Instrumentos' };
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

  /*
   * Una partida: n preguntas distintas, repartidas entre temas (se toma una de cada tema por turnos
   * antes de repetir tema, para que no salgan diez de figuras), con las opciones barajadas y el
   * índice de la buena.
   */
  function partida(n, azar) {
    const porTema = {};
    barajar(PREGUNTAS, azar).forEach((p) => { (porTema[p.tema] = porTema[p.tema] || []).push(p); });
    const temas = barajar(Object.keys(porTema), azar);
    const elegidas = [];
    while (elegidas.length < Math.min(n, PREGUNTAS.length)) {
      for (const t of temas) {
        if (porTema[t].length && elegidas.length < n) elegidas.push(porTema[t].shift());
      }
    }
    return barajar(elegidas, azar).map((p) => {
      const opciones = barajar(p.opciones, azar);
      return Object.assign({}, p, { opciones, buena: opciones.indexOf(p.opciones[0]) });
    });
  }

  // Estrellas de una partida de 10: tres con 9 o más, dos con 7, una con 5.
  function estrellas(aciertos, total) {
    const r = aciertos / total;
    return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
  }

  const API = { PREGUNTAS, TEMAS, POR_PARTIDA, barajar, partida, estrellas };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.FlautaFundamentos = API;
})(typeof window !== 'undefined' ? window : globalThis);
