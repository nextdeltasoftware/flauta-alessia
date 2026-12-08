/*
 * Pantalla «Fundamentos de música»: para niñas de 7 a 10 años. Seis apartados (Historia, Notación,
 * Figuras, Instrumentos, Matices y ¡Quiz!), cada uno presentado por una mascota de la web.
 *
 * Lo que es dato y se puede comprobar (las preguntas del quiz y la partida) vive en
 * js/fundamentos-datos.js con su banco. Aquí está el texto, los dibujos y el sonido.
 * Los hechos de historia e instrumentos se contrastaron con fuentes al escribirlos (08/12/2026; ver
 * README): las fechas que las fuentes no dan exactas van con «hacia» o «unos».
 */
(function () {
  'use strict';
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const P = window.FlautaPasajes;
  const Q = window.FlautaFundamentos;
  const $ = (sel, raiz) => (raiz || document).querySelector(sel);
  const raiz = $('#fu');
  if (!raiz || !Q) return;

  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const LA4 = 69;

  // ============================== APARTADOS ==============================
  const APARTADOS = [
    { id: 'historia', nombre: '📜 Historia', mascota: F.JIRAFA },
    { id: 'notacion', nombre: '🎼 Notación', mascota: F.UNICORNIO },
    { id: 'figuras', nombre: '🍕 Figuras', mascota: F.PANDA_ROJO },
    { id: 'instrumentos', nombre: '🎻 Instrumentos', mascota: F.CABALLITO },
    { id: 'matices', nombre: '🔊 Matices', mascota: F.LEON_MARINO },
    { id: 'quiz', nombre: '🏆 ¡Quiz!', mascota: F.JIRAFA }
  ];
  let actual = localStorage.getItem('flauta-fundamentos-apartado') || 'historia';
  if (!APARTADOS.some((a) => a.id === actual)) actual = 'historia';

  // Bocadillo de una mascota: la presentación de cada apartado.
  const bocadillo = (mascota, html) => `<div class="fu-bocadillo"><div class="fu-bocadillo-mascota">${mascota}</div><div class="fu-bocadillo-texto">${html}</div></div>`;
  const sabias = (html) => `<aside class="fu-sabias"><strong>¿Sabías que…?</strong> ${html}</aside>`;

  // ============================== HISTORIA ==============================
  const HISTORIA = [
    { cuando: 'Hace unos 35.000 años', color: 'melocoton', titulo: 'La flauta de hueso',
      texto: 'En una cueva de Alemania llamada Hohle Fels apareció una flauta hecha con un hueso del ala de un buitre, con cinco agujeros para los dedos. ¡Es uno de los instrumentos más antiguos que se conocen! Mucho antes de saber escribir, la gente ya tocaba música.' },
    { cuando: 'Antigua Grecia', color: 'cielo', titulo: 'Las musas y Pitágoras',
      texto: 'La palabra «música» viene de las musas, unas diosas griegas de las artes. Cuentan que el sabio Pitágoras descubrió que si partes una cuerda por la mitad, suena la misma nota pero más aguda: una octava. ¡Las matemáticas y la música son amigas!' },
    { cuando: 'Siglo IX', color: 'lavanda', titulo: 'Los neumas',
      texto: 'Los monjes cantaban en las iglesias y, para no olvidar las melodías, empezaron a dibujar puntitos y rayitas encima de la letra: los neumas. Decían si la voz subía o bajaba, pero no cuánto.' },
    { cuando: 'Hacia el año 1000', color: 'menta', titulo: 'Guido d\'Arezzo pone nombre a las notas',
      texto: 'Un monje italiano, Guido d\'Arezzo, colocó las notas sobre líneas para saber exactamente cuál era cada una. Y les puso nombre con un himno a San Juan: cada verso empezaba una nota más arriba, y tomó su primera sílaba: <em>Ut</em>, <em>Re</em>, <em>Mi</em>, <em>Fa</em>, <em>Sol</em>, <em>La</em>. Más tarde llegó el Si, y en el siglo XVII el Ut pasó a llamarse Do, porque se canta mucho mejor.' },
    { cuando: 'Barroco · 1600 a 1750', color: 'melocoton', titulo: 'Bach, Vivaldi… ¡y nace el piano!',
      texto: 'Johann Sebastian Bach escribió muchísima música para órgano, coros y orquesta. Antonio Vivaldi compuso Las cuatro estaciones, donde los violines imitan pájaros, tormentas y el frío del invierno. Y hacia el año 1700, en Florencia, Bartolomeo Cristofori inventó el piano.' },
    { cuando: 'Clasicismo · siglo XVIII', color: 'cielo', titulo: 'Mozart y La flauta mágica',
      texto: 'Wolfgang Amadeus Mozart empezó a componer siendo un niño pequeño y viajó por Europa tocando el piano. En 1791 estrenó una ópera con nuestro instrumento en el título: <em>La flauta mágica</em>. También escribió conciertos para flauta.' },
    { cuando: 'Romanticismo · siglo XIX', color: 'lavanda', titulo: 'Beethoven y la flauta moderna',
      texto: 'Ludwig van Beethoven se fue quedando sordo y, aun así, siguió componiendo: su Novena sinfonía termina con el Himno de la alegría. Y en 1847 el flautista alemán Theobald Boehm terminó la flauta que tocas hoy: de metal y con su sistema de llaves. ¡Por eso tu flauta es «sistema Boehm»!' },
    { cuando: 'Siglo XX y hoy', color: 'menta', titulo: 'Jazz, cine… y música española',
      texto: 'Llegaron el jazz, las bandas sonoras de las películas y la música electrónica. En España, Manuel de Falla escribió <em>El amor brujo</em>, y Joaquín Rodrigo, que se quedó ciego de muy niño, compuso el famosísimo <em>Concierto de Aranjuez</em> para guitarra y orquesta.' },
    { cuando: '¡Ahora!', color: 'melocoton', titulo: 'Y ahora… ¡tú!',
      texto: 'Cada vez que soplas tu flauta formas parte de esta historia, que empezó hace miles de años con un hueso de buitre. ¿Qué música escribirás tú?' }
  ];
  function pintarHistoria() {
    return bocadillo(F.JIRAFA, '<strong>¡Hola! Soy la jirafa.</strong> Vamos a dar un paseo por la historia de la música, desde las cuevas hasta hoy. Baja poco a poco: cada parada es una época.')
      + `<ol class="fu-linea">${HISTORIA.map((h) => `
        <li class="fu-hito ${h.color}">
          <span class="fu-hito-cuando">${h.cuando}</span>
          <h3>${h.titulo}</h3>
          <p>${h.texto}</p>
        </li>`).join('')}</ol>`
      + sabias('Casi todas las palabras de la música (piano, forte, allegro…) son italianas, porque en Italia se escribieron muchas de las primeras partituras impresas.');
  }

  // ============================== NOTACIÓN ==============================
  // Un pentagrama de dos compases con cada parte tocable. Geometría: primera línea en Y0, líneas cada G.
  const Y0 = 50, G = 14;
  const yPaso = (paso) => Y0 + 4 * G - paso * G / 2;
  const PARTES = {
    pentagrama: { nombre: 'Pentagrama', que: 'Las cinco líneas donde se escriben las notas. Tiene 5 líneas y 4 espacios, y se cuentan de abajo arriba. Cuanto más arriba está una nota, más aguda suena.',
      origen: '«Penta» es «cinco» en griego, y «grama», «lo escrito». Guido d\'Arezzo, hacia el año 1000, usaba líneas para colocar las notas; con el tiempo se quedaron en cinco.' },
    clave: { nombre: 'Clave de sol', que: 'Dice cómo se llaman las notas. Su rizo se enrosca en la segunda línea, y la nota que va en esa línea se llama Sol.',
      origen: 'Antes las notas se nombraban con letras: A La, B Si, C Do, D Re, E Mi, F Fa y G Sol. La clave de sol era una letra G, y de tanto dibujarla a mano se fue enroscando hasta quedar así.' },
    compas: { nombre: 'Compás (4/4)', que: 'Los dos números del principio. El de arriba dice cuántos pulsos tiene cada compás (aquí, 4); el de abajo, qué figura vale un pulso (el 4 es la negra).',
      origen: 'Los compases sirven para contar todos juntos: si una orquesta entera cuenta «un, dos, tres, cuatro», todos llegan a la vez.' },
    cabeza: { nombre: 'Cabeza', que: 'La bolita de la nota. Dónde está en el pentagrama dice qué nota es; si está hueca o rellena, ayuda a saber cuánto dura.',
      origen: 'Las primeras notas eran cuadradas o con forma de rombo, porque se escribían con plumas de punta ancha. Con el tiempo se fueron redondeando.' },
    plica: { nombre: 'Plica', que: 'El palito de la nota. Si la nota está abajo, la plica sube por la derecha; si está de la tercera línea hacia arriba, baja por la izquierda. Así no se sale del pentagrama.',
      origen: 'La redonda es la única que no tiene plica. En las demás, la plica sujeta las banderas, y con ellas sabemos cuánto dura la nota.' },
    bandera: { nombre: 'Bandera (corchete)', que: 'La colita del final de la plica. Cada bandera parte la duración por la mitad: la corchea tiene una, la semicorchea dos, la fusa tres y la semifusa cuatro.',
      origen: 'Cuando hay varias corcheas seguidas, sus banderas se juntan en una barra, para leerlas de un vistazo.' },
    puntillo: { nombre: 'Puntillo', que: 'El puntito a la derecha de la nota. Le suma la mitad de lo que dura: una negra con puntillo dura una negra y una corchea.',
      origen: 'Es una forma corta de escribir una duración que no tiene figura propia.' },
    silencio: { nombre: 'Silencio', que: 'Un rato en el que no se toca. ¡Pero se cuenta! Cada figura tiene su silencio, que dura lo mismo que ella. Este es el silencio de negra.',
      origen: 'Los silencios también son música: sirven para respirar y hacen que lo que viene después sorprenda más.' },
    barra: { nombre: 'Barra de compás', que: 'La raya de arriba abajo que separa un compás del siguiente. Entre dos barras siempre caben los mismos pulsos.',
      origen: 'Las barras de compás se generalizaron en el siglo XVII. Antes, ¡había que contar sin perderse!' },
    final: { nombre: 'Doble barra final', que: 'Una raya fina y otra gorda: la canción se ha terminado.',
      origen: 'Si la doble barra lleva dos puntitos delante, no se acaba: ¡hay que repetir!' }
  };
  function notacionSvg() {
    const ySol = yPaso(2), yLa = yPaso(3), ySi = yPaso(4), yDo = yPaso(5);
    const cabeza = (x, y, hueca) => `<ellipse cx="${x}" cy="${y}" rx="8.6" ry="6.1" transform="rotate(-18 ${x} ${y})" fill="${hueca ? 'none' : '#2C303A'}" stroke="#2C303A" stroke-width="${hueca ? 2.4 : 1}"/>`;
    const plicaSube = (x, y) => `<line x1="${x + 7.8}" y1="${y - 1}" x2="${x + 7.8}" y2="${y - 46}" stroke="#2C303A" stroke-width="2"/>`;
    const plicaBaja = (x, y) => `<line x1="${x - 7.8}" y1="${y + 1}" x2="${x - 7.8}" y2="${y + 46}" stroke="#2C303A" stroke-width="2"/>`;
        const banderaBaja = (x, y) => { const sx = x - 7.8, t = y + 46; return `<path d="M${sx},${t} C${sx + 1.5},${t - 12} ${sx + 13},${t - 15} ${sx + 9},${t - 32}" fill="none" stroke="#2C303A" stroke-width="2.6" stroke-linecap="round"/>`; };
    // Un silencio de la figura suelta, encajado en este pentagrama y sin sus líneas tenues (aquí ya están las de verdad).
    const silencio = (x, id) => `<svg x="${x - 35}" y="${Y0 - 21}" width="70" height="98" viewBox="0 0 40 56">${F.figura(id, false, true).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<line[^>]*#C9C3D8[^>]*\/>/g, '')}</svg>`;
    // Cada parte tocable: un grupo con nombre, foco de teclado y una zona invisible más grande que el trazo.
    const parte = (id, dibujo, caja) => `<g class="fu-parte" data-parte="${id}" tabindex="0" role="button" aria-label="${PARTES[id].nombre}">
      <rect class="fu-zona" x="${caja[0]}" y="${caja[1]}" width="${caja[2]}" height="${caja[3]}" rx="8"/>${dibujo}</g>`;
    let lineas = '';
    for (let i = 0; i < 5; i++) lineas += `<line x1="8" y1="${Y0 + i * G}" x2="612" y2="${Y0 + i * G}" stroke="#545B6E" stroke-width="1.4"/>`;
    return `<svg class="fu-partitura" viewBox="0 0 620 170" role="group" aria-label="Partitura de dos compases: toca cada parte para saber cómo se llama">
      ${parte('pentagrama', lineas, [8, Y0 - 6, 604, 4 * G + 12])}
      ${parte('clave', F.claveSol(Y0, G, 8), [10, 18, 50, 120])}
      ${parte('compas', `<text x="88" y="${Y0 + 2 * G - 2}" class="fu-cifra">4</text><text x="88" y="${Y0 + 4 * G - 2}" class="fu-cifra">4</text>`, [74, Y0 - 4, 30, 4 * G + 8])}
      ${parte('cabeza', cabeza(150, ySol, true), [134, ySol - 12, 28, 24])}
      ${parte('plica', plicaSube(150, ySol), [152, ySol - 50, 14, 38])}
      ${parte('silencio', silencio(205, 'negra'), [188, Y0 + 2, 34, 50])}
      ${cabeza(280, yLa, false)}${plicaSube(280, yLa)}
      ${parte('barra', `<line x1="335" y1="${Y0}" x2="335" y2="${Y0 + 4 * G}" stroke="#2C303A" stroke-width="2"/>`, [325, Y0 - 6, 20, 4 * G + 12])}
      ${cabeza(375, ySi, false)}${plicaBaja(375, ySi)}
      ${parte('puntillo', `<circle cx="${392}" cy="${ySi - G / 2}" r="3.2" fill="#2C303A"/>`, [384, ySi - G / 2 - 10, 18, 20])}
      ${cabeza(430, yDo, false)}${plicaBaja(430, yDo)}
      ${parte('bandera', banderaBaja(430, yDo), [420, yDo + 12, 26, 40])}
      ${cabeza(500, ySol, true)}${plicaSube(500, ySol)}
      ${parte('final', `<line x1="590" y1="${Y0}" x2="590" y2="${Y0 + 4 * G}" stroke="#2C303A" stroke-width="2"/><rect x="597" y="${Y0}" width="6" height="${4 * G}" fill="#2C303A"/>`, [582, Y0 - 6, 30, 4 * G + 12])}
    </svg>`;
  }
  function pintarNotacion() {
    return bocadillo(F.UNICORNIO, '<strong>¡Soy el unicornio!</strong> Una partitura parece un jeroglífico, pero cada dibujito tiene su nombre y su porqué. <strong>Toca cada parte</strong> de la partitura y te cuento qué es y de dónde viene.')
      + `<div class="panel fu-panel">${notacionSvg()}
        <div class="fu-partes-lista" role="group" aria-label="Partes de la partitura">${Object.keys(PARTES).map((id) => `<button type="button" class="fu-chip" data-parte="${id}">${PARTES[id].nombre}</button>`).join('')}</div>
        <div class="fu-explica-parte" id="fu-parte" aria-live="polite"><p class="explicacion">Elige una parte arriba, en la partitura o en los botones.</p></div></div>`
      + sabias('Cuenta los pulsos de cada compás. Primero: blanca (2) + silencio de negra (1) + negra (1) = 4. Segundo: negra con puntillo (1½) + corchea (½) + blanca (2) = 4. ¡Los dos llenan su compás de 4/4!');
  }
  function elegirParte(id) {
    const p = PARTES[id];
    if (!p) return;
    raiz.querySelectorAll('[data-parte]').forEach((el) => el.classList.toggle('elegida', el.dataset.parte === id));
    $('#fu-parte').innerHTML = `<h3>${p.nombre}</h3><p>${p.que}</p><p class="fu-origen"><strong>De dónde viene:</strong> ${p.origen}</p>`;
  }

  // ============================== FIGURAS ==============================
  const DURA = { redonda: '4 pulsos', blanca: '2 pulsos', negra: '1 pulso', corchea: 'medio pulso', semicorchea: 'un cuarto de pulso', fusa: 'un octavo de pulso', semifusa: 'un dieciseisavo de pulso' };
  function pintarFiguras() {
    const filas = P.FIGURAS.map((f) => `
      <tr>
        <td class="fu-fig">${F.figura(f.id, false, false, f.nombre)}</td>
        <td class="fu-fig">${F.figura(f.id, false, true, 'Silencio de ' + f.nombre.toLowerCase())}</td>
        <th scope="row">${f.nombre}</th>
        <td>${DURA[f.id]}</td>
        <td>${4 / f.pulsos}</td>
        <td><button type="button" class="boton suave fu-oir-figura" data-figura="${f.id}" aria-label="Escuchar un compás de ${f.nombre.toLowerCase()}s">▶ Oír</button></td>
      </tr>`).join('');
    // La pizza: cada fila es un compás de 4/4 partido en figuras iguales, de la redonda a la semicorchea.
    const pizza = P.FIGURAS.slice(0, 5).map((f) => {
      const n = 4 / f.pulsos;
      return `<div class="fu-pizza-fila" style="--n:${n}" aria-label="${n} ${n === 1 ? f.nombre.toLowerCase() : f.nombre.toLowerCase() + 's'} llenan un compás">
        ${Array.from({ length: n }, () => `<span>${F.figura(f.id, false, false)}</span>`).join('')}</div>`;
    }).join('');
    return bocadillo(F.PANDA_ROJO, '<strong>¡Hola, soy el panda rojo!</strong> Las figuras dicen <em>cuánto dura</em> cada nota. Piensa en una pizza: la redonda es la pizza entera, y cada figura siguiente es la mitad de la anterior. Cada figura tiene un silencio que dura lo mismo.')
      + `<div class="panel fu-panel"><h3>La pizza de las figuras</h3>
        <p class="explicacion">Cada fila llena un compás de 4 pulsos. ¡Mira cómo se van partiendo!</p>
        <div class="fu-pizza">${pizza}</div>
        <p class="explicacion">Y si seguimos partiendo: 32 fusas o 64 semifusas también llenan un compás. ¡Son tan rápidas que casi no se ven!</p></div>
        <div class="panel fu-panel"><h3>La familia completa</h3>
        <p class="explicacion">Pulsa ▶ para oír un compás entero de cada figura, con el metrónomo marcando los 4 pulsos. Cuenta en voz alta: «un, dos, tres, cuatro».</p>
        <div class="fu-tabla-envoltura"><table class="fu-tabla">
          <thead><tr><th scope="col">Nota</th><th scope="col">Silencio</th><th scope="col">Nombre</th><th scope="col">Dura</th><th scope="col">Caben en una redonda</th><th scope="col"><span class="solo-lector">Escuchar</span></th></tr></thead>
          <tbody>${filas}</tbody></table></div></div>
        <div class="panel fu-panel"><h3>El puntillo</h3>
        <p class="fu-suma">${F.figura('negra', true, false, 'Negra con puntillo')} <span>=</span> ${F.figura('negra', false, false, 'Negra')} <span>+</span> ${F.figura('corchea', false, false, 'Corchea')}</p>
        <p class="explicacion">El puntillo le suma a la figura la mitad de lo que dura. Una negra con puntillo dura 1 pulso y medio; una blanca con puntillo, 3 pulsos. Pruébalo en Pasajes: allí puedes escribir tu propia música con todas las figuras.</p></div>`
      + sabias('La redonda se llamaba antes «semibreve»: ¡había figuras todavía más largas, la breve y la longa, que hoy casi no se usan!');
  }
  // Un compás de 4/4 a 60 con la figura repetida, y el metrónomo en los cuatro pulsos.
  function oirFigura(id) {
    const c = S.contexto();
    const t0 = c.currentTime + 0.15, dur = P.PORFIGURA[id].pulsos;
    for (let p = 0; p < 4; p++) S.clic(t0 + p, p === 0);
    for (let k = 0; k * dur < 4 - 1e-9; k++) S.tocarNota(hz(LA4 + 3), dur * 0.92, t0 + k * dur, 0.8);
  }

  // ============================== INSTRUMENTOS ==============================
  const PIANO_SVG = `<svg class="fu-instrumento-dibujo" viewBox="0 0 220 120" aria-hidden="true">
    <rect x="6" y="10" width="208" height="102" rx="14" fill="#3B2F4A"/>
    <rect x="16" y="20" width="188" height="20" rx="5" fill="#5A4A6E"/>
    <text x="110" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#F2ECFA">♪ pianoforte ♪</text>
    ${Array.from({ length: 14 }, (_, i) => `<rect x="${16 + i * 13.43}" y="46" width="12.4" height="58" rx="2" fill="#FFFDF9"/>`).join('')}
    ${[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => `<rect x="${16 + i * 13.43 + 8.6}" y="46" width="8" height="34" rx="1.5" fill="#2C303A"/>`).join('')}
  </svg>`;
  const VIOLIN_SVG = `<svg class="fu-instrumento-dibujo" viewBox="0 0 220 120" aria-hidden="true">
    <g transform="rotate(-62 90 64)">
      <path d="M90,22 C70,22 66,40 74,50 C64,56 64,70 72,76 C62,86 66,108 90,108 C114,108 118,86 108,76 C116,70 116,56 106,50 C114,40 110,22 90,22 Z" fill="#C46A2E" stroke="#7A3B14" stroke-width="2"/>
      <path d="M80,58 c-3,6 3,12 0,18 M100,58 c3,6 -3,12 0,18" fill="none" stroke="#4A2410" stroke-width="2" stroke-linecap="round"/>
      <rect x="86" y="-14" width="8" height="40" rx="3" fill="#3B2A20"/>
      <circle cx="90" cy="-18" r="6" fill="#7A3B14"/>
      <rect x="82" y="86" width="16" height="5" rx="1.5" fill="#E8D3B0"/>
      ${[86.5, 89, 91, 93.5].map((x) => `<line x1="${x}" y1="-12" x2="${x}" y2="100" stroke="#EFE6D6" stroke-width=".8"/>`).join('')}
    </g>
    <g transform="rotate(18 150 60)"><line x1="96" y1="60" x2="214" y2="60" stroke="#6B4423" stroke-width="3" stroke-linecap="round"/><line x1="100" y1="64" x2="206" y2="64" stroke="#F4EBDD" stroke-width="2"/></g>
  </svg>`;
  const FLAUTA_SVG = `<svg class="fu-instrumento-dibujo" viewBox="0 0 220 120" aria-hidden="true">
    <rect x="8" y="52" width="204" height="14" rx="7" fill="#C9D3E3" stroke="#7D8AA3" stroke-width="1.5"/>
    <rect x="60" y="50" width="3" height="18" fill="#7D8AA3"/><rect x="150" y="50" width="3" height="18" fill="#7D8AA3"/>
    <ellipse cx="32" cy="55" rx="5" ry="3" fill="#2C303A"/><rect x="24" y="47" width="16" height="6" rx="2" fill="#AEB9CC"/>
    ${[78, 90, 102, 122, 134, 146, 172, 184].map((x, i) => `<circle cx="${x}" cy="59" r="4.6" fill="${i < 3 ? '#2F4F8F' : '#D65A3E'}" stroke="#fff" stroke-width="1.2"/>`).join('')}
    <text x="32" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#564182">aquí soplas</text>
  </svg>`;
  const INSTRUMENTOS = [
    { id: 'piano', nombre: 'El piano', dibujo: PIANO_SVG, familia: 'Cuerda percutida (o teclado)',
      como: 'Cuando pulsas una tecla, dentro se mueve un martillito forrado de fieltro que golpea unas cuerdas. Al soltarla, un apagador las calla.',
      datos: ['Tiene <strong>88 teclas</strong>: 52 blancas y 36 negras.', 'Lo inventó <strong>Bartolomeo Cristofori</strong> en Florencia, hacia el año 1700.', 'Su nombre completo es <strong>pianoforte</strong>, porque, a diferencia del clave de antes, podía sonar <em>piano</em> (suave) y <em>forte</em> (fuerte) según la fuerza con que pulses.'] },
    { id: 'violin', nombre: 'El violín', dibujo: VIOLIN_SVG, familia: 'Cuerda frotada',
      como: 'Se apoya en el hombro y se frota el arco sobre las cuerdas. Los dedos de la mano izquierda pisan las cuerdas para cambiar de nota.',
      datos: ['Tiene <strong>4 cuerdas</strong>: Sol, Re, La y Mi.', 'Los pelos del arco son <strong>crines de caballo</strong>, y se frotan con resina para que agarren.', 'Los violines más famosos los hizo <strong>Antonio Stradivari</strong> en Cremona (Italia), hace unos 300 años. ¡Todavía se tocan!'] },
    { id: 'flauta', nombre: 'La flauta travesera', dibujo: FLAUTA_SVG, familia: 'Viento madera',
      como: 'Se sopla contra el borde de un agujero, como cuando haces sonar una botella. Las llaves abren y cierran agujeros, y así el aire hace notas distintas.',
      datos: ['Aunque es de metal, es de la familia del <strong>viento madera</strong>: las flautas antiguas eran de madera, y su sonido no sale de vibrar los labios como en una trompeta.', 'Se toca de lado, «a través»: por eso se llama <strong>travesera</strong>.', 'Su sistema de llaves lo inventó <strong>Theobald Boehm</strong>, que terminó su flauta de metal en 1847.'] }
  ];
  const FAMILIAS = [
    ['🎻 Cuerda', 'violín, viola, violonchelo, contrabajo, arpa, guitarra'],
    ['🪈 Viento madera', 'flauta, clarinete, oboe, fagot, saxofón'],
    ['🎺 Viento metal', 'trompeta, trompa, trombón, tuba'],
    ['🥁 Percusión', 'tambor, timbales, platillos, xilófono, triángulo'],
    ['🎹 Teclado', 'piano, órgano, clave']
  ];
  // Un teclado de una octava (Do4 a Do5) que suena con la voz de la flauta de la web.
  const TECLAS = [['Do', 60], ['Re', 62], ['Mi', 64], ['Fa', 65], ['Sol', 67], ['La', 69], ['Si', 71], ['Do', 72]];
  const NEGRAS = [['Do♯', 61, 0], ['Re♯', 63, 1], ['Fa♯', 66, 3], ['Sol♯', 68, 4], ['La♯', 70, 5]];
  function pintarInstrumentos() {
    return bocadillo(F.CABALLITO, '<strong>¡Soy el caballito de mar!</strong> Te presento a tres instrumentos: el piano, el violín y tu flauta. Cada uno hace sonar el aire de una manera distinta.')
      + `<div class="fu-instrumentos">${INSTRUMENTOS.map((i) => `
        <article class="panel fu-instrumento">
          ${i.dibujo}
          <h3>${i.nombre}</h3>
          <p class="fu-familia">${i.familia}</p>
          <p><strong>¿Cómo suena?</strong> ${i.como}</p>
          <ul>${i.datos.map((d) => `<li>${d}</li>`).join('')}</ul>
        </article>`).join('')}</div>
        <div class="panel fu-panel"><h3>Toca un teclado</h3>
        <p class="explicacion">Una octava, de Do a Do. Las teclas negras son los sostenidos. (Suena con la voz de la flauta de esta web.)</p>
        <div class="fu-teclado" role="group" aria-label="Teclado de una octava">
          ${TECLAS.map(([n, m]) => `<button type="button" class="fu-tecla blanca" data-midi="${m}" aria-label="${n}"><span>${n}</span></button>`).join('')}
          ${NEGRAS.map(([n, m, i]) => `<button type="button" class="fu-tecla negra" data-midi="${m}" style="--i:${i}" aria-label="${n}"></button>`).join('')}
        </div></div>
        <div class="panel fu-panel"><h3>Las familias de la orquesta</h3>
        <ul class="fu-familias">${FAMILIAS.map(([f, e]) => `<li><strong>${f}</strong><span>${e}</span></li>`).join('')}</ul></div>`
      + sabias('El instrumento más grande de todos es el órgano de tubos: algunos tienen miles de tubos, ¡y los más largos son más altos que una casa!');
  }

  // ============================== MATICES ==============================
  const DINAMICAS = [
    ['pp', 'pianissimo', 'muy suave', 0.12], ['p', 'piano', 'suave', 0.25], ['mp', 'mezzo piano', 'medio suave', 0.42],
    ['mf', 'mezzo forte', 'medio fuerte', 0.6], ['f', 'forte', 'fuerte', 0.82], ['ff', 'fortissimo', 'muy fuerte', 1.05]
  ];
  const TEMPOS = [['Lento', 'despacito', 52, '🐢'], ['Andante', 'al paso, como andando', 80, '🚶'], ['Allegro', 'rápido y alegre', 132, '🐇'], ['Presto', '¡muy rápido!', 180, '🚀']];
  const regulador = (abre) => `<svg class="fu-regulador" viewBox="0 0 120 30" aria-hidden="true"><path d="${abre ? 'M8,15 L112,4 M8,15 L112,26' : 'M8,4 L112,15 M8,26 L112,15'}" stroke="#2C303A" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
  function pintarMatices() {
    return bocadillo(F.LEON_MARINO, '<strong>¡Soy el león marino!</strong> La misma nota puede sonar como un susurro o como un rugido. Los <strong>matices</strong> dicen cuánto volumen, y otras palabras dicen a qué velocidad y cómo tocar. ¡Pulsa y escucha!')
      + `<div class="panel fu-panel"><h3>Fuerte y suave</h3>
        <div class="fu-dinamicas">${DINAMICAS.map(([s, n, q, v]) => `
          <button type="button" class="fu-dinamica" data-volumen="${v}" aria-label="${n}: ${q}. Escuchar">
            <span class="fu-signo">${s}</span><strong>${n}</strong><small>${q}</small></button>`).join('')}</div>
        <div class="fu-reguladores">
          <button type="button" class="boton suave" id="fu-cresc">${regulador(true)}<span><strong>crescendo</strong> · cada vez más fuerte</span></button>
          <button type="button" class="boton suave" id="fu-dim">${regulador(false)}<span><strong>diminuendo</strong> · cada vez más suave</span></button>
        </div></div>
        <div class="panel fu-panel"><h3>Deprisa y despacio</h3>
        <p class="explicacion">El tempo se escribe al principio de la partitura. Escucha cada uno con el metrónomo:</p>
        <div class="fu-tempos">${TEMPOS.map(([n, q, bpm, e]) => `<button type="button" class="fu-tempo" data-bpm="${bpm}" aria-label="${n}: ${q}, ${bpm} pulsos por minuto. Escuchar"><span class="fu-emoji">${e}</span><strong>${n}</strong><small>${q} · ${bpm}</small></button>`).join('')}</div></div>
        <div class="panel fu-panel"><h3>Cómo tocar cada nota</h3>
        <div class="fu-articulaciones">
          <button type="button" class="fu-articulacion" id="fu-legato"><span class="fu-signo-ligado">⁀</span><strong>Legato</strong><small>notas unidas, sin cortar el aire</small></button>
          <button type="button" class="fu-articulacion" id="fu-staccato"><span class="fu-signo">•</span><strong>Staccato</strong><small>notas cortitas y separadas</small></button>
          <button type="button" class="fu-articulacion" id="fu-calderon"><span class="fu-signo">𝄐</span><strong>Calderón</strong><small>alarga la nota lo que quieras</small></button>
        </div></div>`
      + sabias('El símbolo del calderón parece un ojo con su ceja. Cuando lo ves, el director decide cuánto dura: ¡toda la orquesta le mira para saber cuándo seguir!');
  }
  function oirDinamica(v) { S.tocarNota(hz(LA4), 1.3, null, v); }
  function oirEscala(volumenes, corta, ligada) {
    const c = S.contexto(), t0 = c.currentTime + 0.1;
    const notas = [60, 62, 64, 65, 67, 69];
    notas.forEach((m, i) => S.tocarNota(hz(m + 12), corta ? 0.18 : (ligada ? 0.62 : 0.45), t0 + i * 0.55, volumenes[i]));
  }
  function oirTempo(bpm) {
    const c = S.contexto(), t0 = c.currentTime + 0.1, paso = 60 / bpm;
    for (let i = 0; i < 8; i++) S.clic(t0 + i * paso, i % 4 === 0);
  }
  function oirCalderon() {
    const c = S.contexto(), t0 = c.currentTime + 0.1;
    [64, 65, 67].forEach((m, i) => S.tocarNota(hz(m + 12), 0.45, t0 + i * 0.5));
    S.tocarNota(hz(72), 3, t0 + 1.5);
  }

  // ============================== QUIZ ==============================
  let quiz = null;
  const MEJOR = 'flauta-fundamentos-mejor';
  function dibujoOpcion(t) {
    const m = /^(fig|sil):(.+)$/.exec(t);
    if (!m) return null;
    const f = P.PORFIGURA[m[2]];
    return F.figura(m[2], false, m[1] === 'sil', (m[1] === 'sil' ? 'Silencio de ' : '') + f.nombre.toLowerCase());
  }
  const nombreOpcion = (t) => {
    const m = /^(fig|sil):(.+)$/.exec(t);
    return m ? (m[1] === 'sil' ? 'Silencio de ' : '') + P.PORFIGURA[m[2]].nombre.toLowerCase() : t;
  };
  function pintarQuiz() {
    const mejor = Number(localStorage.getItem(MEJOR) || 0);
    if (!quiz) {
      return bocadillo(F.JIRAFA, `<strong>¡Hora del quiz!</strong> ${Q.POR_PARTIDA} preguntas sobre todo lo que has visto: historia, notación, figuras, instrumentos y matices. Cada vez salen preguntas distintas.`)
        + `<div class="panel fu-panel fu-quiz-inicio">
          <p>${mejor ? `Tu mejor marca: <strong>${mejor} de ${Q.POR_PARTIDA}</strong> ${'⭐'.repeat(Q.estrellas(mejor, Q.POR_PARTIDA))}` : 'Todavía no has jugado. ¿Te atreves?'}</p>
          <button type="button" class="boton principal" id="fu-quiz-empezar">🚀 Empezar el quiz</button></div>`;
    }
    if (quiz.i >= quiz.preguntas.length) {
      const n = quiz.aciertos, total = quiz.preguntas.length, e = Q.estrellas(n, total);
      const frase = ['¡Sigue practicando, que se aprende jugando!', '¡Bien! Vas por buen camino.', '¡Muy bien! Sabes un montón.', '¡Increíble! ¡Eres una experta!'][e];
      const mascota = [F.LEON_MARINO, F.CABALLITO, F.PANDA_ROJO, F.UNICORNIO][e];
      return `<div class="panel fu-panel fu-quiz-final">
        <div class="fu-quiz-final-mascota">${mascota}</div>
        <p class="fu-estrellas" aria-label="${e} de 3 estrellas">${'⭐'.repeat(e)}${'☆'.repeat(3 - e)}</p>
        <h3>${n} de ${total}</h3><p>${frase}</p>
        ${quiz.record ? '<p class="fu-record">🎉 ¡Nueva mejor marca!</p>' : ''}
        <button type="button" class="boton principal" id="fu-quiz-empezar">🔁 Otra partida</button></div>`;
    }
    const p = quiz.preguntas[quiz.i];
    const respondida = quiz.elegida != null;
    const dibujo = p.dibujo ? `<div class="fu-quiz-dibujo">${dibujoOpcion(p.dibujo)}</div>` : '';
    return `<div class="panel fu-panel fu-quiz">
      <div class="fu-quiz-cabecera"><span class="fu-quiz-tema">${Q.TEMAS[p.tema]}</span><span>Pregunta ${quiz.i + 1} de ${quiz.preguntas.length}</span><span>✓ ${quiz.aciertos}</span></div>
      <div class="fu-quiz-progreso"><span style="width:${(quiz.i / quiz.preguntas.length) * 100}%"></span></div>
      <h3 class="fu-quiz-pregunta">${p.texto}</h3>${dibujo}
      <div class="fu-quiz-opciones">${p.opciones.map((o, k) => {
        const d = dibujoOpcion(o);
        let estado = '';
        if (respondida && k === p.buena) estado = ' buena';
        else if (respondida && k === quiz.elegida) estado = ' mala';
        return `<button type="button" class="fu-opcion${d ? ' con-dibujo' : ''}${estado}" data-opcion="${k}" ${respondida ? 'disabled' : ''} aria-label="${nombreOpcion(o)}${estado === ' buena' ? ' (correcta)' : estado === ' mala' ? ' (tu respuesta)' : ''}">${d || o}</button>`;
      }).join('')}</div>
      <div class="fu-quiz-respuesta" aria-live="polite">${respondida
        ? (quiz.elegida === p.buena ? '<p class="fu-bien">✓ ¡Correcto!</p>' : `<p class="fu-mal">✗ Casi. La buena era: <strong>${nombreOpcion(p.opciones[p.buena])}</strong>.</p>`)
          + `<button type="button" class="boton principal" id="fu-quiz-siguiente">${quiz.i + 1 < quiz.preguntas.length ? 'Siguiente ➜' : 'Ver el resultado 🏁'}</button>`
        : ''}</div></div>`;
  }
  function empezarQuiz() {
    quiz = { preguntas: Q.partida(Q.POR_PARTIDA, Math.random), i: 0, aciertos: 0, elegida: null, record: false };
    pintar();
  }
  function responder(k) {
    if (!quiz || quiz.elegida != null) return;
    quiz.elegida = k;
    const bien = k === quiz.preguntas[quiz.i].buena;
    if (bien) quiz.aciertos++;
    try { S.tocarNota(hz(bien ? 76 : 64), bien ? 0.35 : 0.5, null, 0.7); } catch (e) { /* sin sonido no pasa nada */ }
    pintar();
    const sig = $('#fu-quiz-siguiente');
    if (sig) sig.focus();
  }
  function siguiente() {
    quiz.i++;
    quiz.elegida = null;
    if (quiz.i >= quiz.preguntas.length) {
      const mejor = Number(localStorage.getItem(MEJOR) || 0);
      if (quiz.aciertos > mejor) { localStorage.setItem(MEJOR, String(quiz.aciertos)); quiz.record = true; }
    }
    pintar();
    const foco = $('.fu-opcion', raiz) || $('#fu-quiz-empezar');
    if (foco) foco.focus();
  }

  // ============================== PINTAR Y EVENTOS ==============================
  const PINTORES = { historia: pintarHistoria, notacion: pintarNotacion, figuras: pintarFiguras, instrumentos: pintarInstrumentos, matices: pintarMatices, quiz: pintarQuiz };
  function pintar() {
    raiz.innerHTML = `<nav class="fu-menu" aria-label="Apartados de Fundamentos">${APARTADOS.map((a) => `<button type="button" class="fu-apartado" data-apartado="${a.id}" ${a.id === actual ? 'aria-current="true"' : ''}>${a.nombre}</button>`).join('')}</nav>
      <div class="fu-contenido">${PINTORES[actual]()}</div>`;
  }
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button, .fu-parte');
    if (!b) return;
    if (b.dataset.apartado) {
      actual = b.dataset.apartado;
      localStorage.setItem('flauta-fundamentos-apartado', actual);
      pintar();
      return;
    }
    if (b.dataset.parte) return elegirParte(b.dataset.parte);
    if (b.dataset.figura) return oirFigura(b.dataset.figura);
    if (b.dataset.midi) return S.tocarNota(hz(Number(b.dataset.midi)), 0.8);
    if (b.dataset.volumen) return oirDinamica(Number(b.dataset.volumen));
    if (b.dataset.bpm) return oirTempo(Number(b.dataset.bpm));
    if (b.dataset.opcion) return responder(Number(b.dataset.opcion));
    switch (b.id) {
      case 'fu-cresc': return oirEscala([0.12, 0.25, 0.42, 0.6, 0.82, 1.05]);
      case 'fu-dim': return oirEscala([1.05, 0.82, 0.6, 0.42, 0.25, 0.12]);
      case 'fu-legato': return oirEscala([0.6, 0.6, 0.6, 0.6, 0.6, 0.6], false, true);
      case 'fu-staccato': return oirEscala([0.6, 0.6, 0.6, 0.6, 0.6, 0.6], true);
      case 'fu-calderon': return oirCalderon();
      case 'fu-quiz-empezar': return empezarQuiz();
      case 'fu-quiz-siguiente': return siguiente();
    }
  });
  // Las partes de la partitura son grupos SVG: Intro y Espacio las eligen, como a un botón.
  raiz.addEventListener('keydown', (e) => {
    const g = e.target.closest && e.target.closest('.fu-parte');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegirParte(g.dataset.parte); }
  });

  pintar();
  window.FlautaApp.registrarVista('fundamentos', {
    ayuda: `<p><strong>Para qué sirve:</strong> aprender lo básico de la música jugando.</p>
      <ul><li>Arriba eliges el apartado: <strong>Historia</strong>, <strong>Notación</strong>, <strong>Figuras</strong>, <strong>Instrumentos</strong>, <strong>Matices</strong> y el <strong>¡Quiz!</strong>. Se recuerda el último que abriste.</li>
      <li><strong>Notación</strong>: toca cada parte de la partitura (o su botón) y te dice qué es y de dónde viene.</li>
      <li><strong>Figuras</strong>: ▶ Oír toca un compás entero de cada figura con el metrónomo.</li>
      <li><strong>Instrumentos</strong>: el teclado suena al tocar sus teclas.</li>
      <li><strong>Matices</strong>: cada botón suena: fuerte y suave, deprisa y despacio, ligado y picado.</li>
      <li><strong>¡Quiz!</strong>: 10 preguntas distintas cada vez. Se guarda tu mejor marca en este aparato.</li></ul>`
  });
})();
