/*
 * Lecciones de Fundamentos de música: el texto, los dibujos y los sonidos de cada página.
 *
 * Dos zonas, como en el conservatorio: LENGUAJE MUSICAL (lo común, para cualquier instrumento) y MI
 * INSTRUMENTO (flauta, piano y violín, cada uno con lo suyo). Los retos viven en fundamentos-datos.js y
 * la navegación en pantalla-fundamentos.js, que reparte los clics con data-accion a ACCIONES.
 *
 * Los hechos de historia e instrumentos se contrastaron con fuentes al escribirlos (08/12/2026; ver el
 * README): donde las fuentes no dan una fecha exacta, el texto dice «hacia» o «unos».
 */
(function () {
  'use strict';
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const P = window.FlautaPasajes;
  const Q = window.FlautaFundamentos;

  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const ahora = () => S.contexto().currentTime + 0.1;
  const bocadillo = (mascota, html) => `<div class="fu-bocadillo"><div class="fu-bocadillo-mascota">${mascota}</div><div class="fu-bocadillo-texto">${html}</div></div>`;
  const sabias = (html) => `<aside class="fu-sabias"><strong>¿Sabías que…?</strong> ${html}</aside>`;
  const panel = (titulo, html) => `<section class="panel fu-panel"><h3>${titulo}</h3>${html}</section>`;
  const boton = (accion, valor, html, clase, etiqueta) => `<button type="button" class="${clase || 'boton suave'}" data-accion="${accion}" data-valor="${valor}"${etiqueta ? ` aria-label="${etiqueta}"` : ''}>${html}</button>`;
  const lista = (items) => `<ul class="fu-lista">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const linea = (hitos) => `<ol class="fu-linea">${hitos.map(([cuando, color, titulo, texto]) => `
    <li class="fu-hito ${color}"><span class="fu-hito-cuando">${cuando}</span><h3>${titulo}</h3><p>${texto}</p></li>`).join('')}</ol>`;

  // ============================== SONIDOS ==============================
  // Cada acción recibe el data-valor del botón. Todas usan la nota sintetizada de la web, el clic del
  // metrónomo o la campana: no hay grabaciones, así la web sigue sin descargar nada.
  const ESCALA = [60, 62, 64, 65, 67, 69, 71, 72];
  const ACCIONES = {
    nota: (v) => { const [m, d, vol] = String(v).split(':').map(Number); S.tocarNota(hz(m), d || 0.9, null, vol == null || isNaN(vol) ? 1 : vol); },
    notas: (v) => { const t0 = ahora(); String(v).split(',').forEach((m, i) => S.tocarNota(hz(Number(m)), 0.5, t0 + i * 0.55)); },
    notaViolin: (v) => { const [m, d, vol] = String(v).split(':').map(Number); S.tocarNota(hz(m), d || 1.1, null, vol == null || isNaN(vol) ? 1 : vol, 'violin'); },
    notasViolin: (v) => { const t0 = ahora(); String(v).split(',').forEach((m, i) => S.tocarNota(hz(Number(m)), 0.6, t0 + i * 0.62, 1, 'violin')); },
    escala: (v) => { const t0 = ahora(); (v === 'baja' ? ESCALA.slice().reverse() : ESCALA).forEach((m, i) => S.tocarNota(hz(m + 12), 0.42, t0 + i * 0.45)); },
    campana: () => S.campana(ahora()),
    clics: () => { const t0 = ahora(); for (let i = 0; i < 4; i++) S.clic(t0 + i * 0.5, false); },
    pulso: () => { const t0 = ahora(); for (let i = 0; i < 8; i++) S.clic(t0 + i * 0.75, false); },
    compas: (n) => { const t0 = ahora(), k = Number(n); for (let i = 0; i < k * 3; i++) S.clic(t0 + i * 0.6, i % k === 0); },
    tempo: (bpm) => { const t0 = ahora(), p = 60 / Number(bpm); for (let i = 0; i < 8; i++) S.clic(t0 + i * p, i % 4 === 0); },
    agogica: (v) => { let t = ahora(); for (let i = 0; i < 10; i++) { S.clic(t, i % 4 === 0); t += v === 'rit' ? 0.3 + i * 0.07 : 0.95 - i * 0.07; } },
    figura: (id) => { const t0 = ahora(), d = P.PORFIGURA[id].pulsos; for (let p = 0; p < 4; p++) S.clic(t0 + p, p === 0); for (let k = 0; k * d < 4 - 1e-9; k++) S.tocarNota(hz(72), d * 0.92, t0 + k * d, 0.8); },
    dinamica: (v) => S.tocarNota(hz(69), 1.3, null, Number(v)),
    regulador: (v) => { const t0 = ahora(), vol = [0.12, 0.25, 0.42, 0.6, 0.82, 1.05]; (v === 'dim' ? vol.reverse() : vol).forEach((x, i) => S.tocarNota(hz(ESCALA[i] + 12), 0.45, t0 + i * 0.55, x)); },
    articulacion: (v) => {
      const t0 = ahora();
      if (v === 'calderon') { [64, 65, 67].forEach((m, i) => S.tocarNota(hz(m + 12), 0.45, t0 + i * 0.5)); S.tocarNota(hz(84), 3, t0 + 1.5); return; }
      ESCALA.slice(0, 6).forEach((m, i) => S.tocarNota(hz(m + 12), v === 'staccato' ? 0.16 : 0.62, t0 + i * 0.55, 0.7));
    }
  };

  // ============================== DIBUJOS ==============================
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
    <rect x="60" y="50" width="3" height="18" fill="#7D8AA3"/><rect x="170" y="50" width="3" height="18" fill="#7D8AA3"/>
    <ellipse cx="32" cy="55" rx="5" ry="3" fill="#2C303A"/><rect x="24" y="47" width="16" height="6" rx="2" fill="#AEB9CC"/>
    ${[78, 90, 102, 122, 134, 146, 184, 196].map((x, i) => `<circle cx="${x}" cy="59" r="4.6" fill="${i < 3 ? '#2F4F8F' : '#D65A3E'}" stroke="#fff" stroke-width="1.2"/>`).join('')}
    <text x="32" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#564182">cabeza</text>
    <text x="115" y="88" text-anchor="middle" font-size="9" font-weight="700" fill="#564182">cuerpo</text>
    <text x="192" y="88" text-anchor="middle" font-size="9" font-weight="700" fill="#564182">pie</text>
  </svg>`;
  // Las tres claves, para la lección de Notas y claves. La de sol es la de las tarjetas.
  // Sube una línea (translate -14) para que la cabeza y los dos puntos rodeen la 4.ª línea, la del Fa.
  const CLAVE_FA = `<g transform="translate(0,-14)" fill="#2C303A" stroke="#2C303A" stroke-linecap="round"><path d="M14,42 C14,30 30,28 34,38 C38,50 26,64 10,70" fill="none" stroke-width="3.4"/><circle cx="15" cy="42" r="4.2"/><circle cx="42" cy="36" r="2.4"/><circle cx="42" cy="48" r="2.4"/></g>`;
  const CLAVE_DO = `<g fill="#2C303A"><rect x="8" y="14" width="5" height="56"/><rect x="16" y="14" width="2.4" height="56"/><path d="M19,42 L26,30 C30,20 42,16 42,26 C42,34 32,36 30,30 M19,42 L26,54 C30,64 42,68 42,58 C42,50 32,48 30,54" fill="none" stroke="#2C303A" stroke-width="3.4" stroke-linecap="round"/></g>`;
  function pentagramaCon(dibujo, ancho) {
    let l = '';
    for (let i = 0; i < 5; i++) l += `<line x1="2" y1="${14 + i * 14}" x2="${ancho - 2}" y2="${14 + i * 14}" stroke="#545B6E" stroke-width="1.3"/>`;
    return `<svg class="fu-clave" viewBox="0 0 ${ancho} 84" aria-hidden="true">${l}${dibujo}</svg>`;
  }
  // Teclado de una octava (Do4 a Do5) que suena. Con «marcar», resalta los semitonos sin tecla negra.
  function teclado(marcar) {
    const blancas = [['Do', 60], ['Re', 62], ['Mi', 64], ['Fa', 65], ['Sol', 67], ['La', 69], ['Si', 71], ['Do', 72]];
    const negras = [['Do♯ · Re♭', 61, 0], ['Re♯ · Mi♭', 63, 1], ['Fa♯ · Sol♭', 66, 3], ['Sol♯ · La♭', 68, 4], ['La♯ · Si♭', 70, 5]];
    const semi = marcar ? [2, 3, 6, 7] : [];
    return `<div class="fu-teclado" role="group" aria-label="Teclado de una octava">
      ${blancas.map(([n, m], i) => `<button type="button" class="fu-tecla blanca${semi.includes(i) ? ' semitono' : ''}" data-accion="nota" data-valor="${m}:0.8" aria-label="${n}"><span>${n}</span></button>`).join('')}
      ${negras.map(([n, m, i]) => `<button type="button" class="fu-tecla negra" data-accion="nota" data-valor="${m}:0.8" style="--i:${i}" aria-label="${n}"></button>`).join('')}
    </div>`;
  }
  // Pentagrama con notas que suenan al tocarlas, de Do4 a La5, con su nombre debajo.
  function pentagramaQueSuena() {
    const Y0 = 34, G = 12, pasos = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const midiDe = (p) => [64, 65, 67, 69, 71, 72, 74][((p % 7) + 7) % 7] + 12 * Math.floor(p / 7);
    let l = '';
    for (let i = 0; i < 5; i++) l += `<line x1="4" y1="${Y0 + i * G}" x2="676" y2="${Y0 + i * G}" stroke="#545B6E" stroke-width="1.3"/>`;
    const notas = pasos.map((p, k) => {
      const x = 80 + k * 46, y = Y0 + 4 * G - p * G / 2;
      let extra = '';
      if (p <= -2) extra += `<line x1="${x - 13}" y1="${Y0 + 5 * G}" x2="${x + 13}" y2="${Y0 + 5 * G}" stroke="#424858" stroke-width="1.3"/>`;
      if (p >= 10) extra += `<line x1="${x - 13}" y1="${Y0 - G}" x2="${x + 13}" y2="${Y0 - G}" stroke="#424858" stroke-width="1.3"/>`;
      const nombre = Q.nombreDePaso(p);
      return `<g class="fu-nota-tocable" data-accion="nota" data-valor="${midiDe(p)}:0.8" tabindex="0" role="button" aria-label="${nombre}">
        <rect x="${x - 20}" y="4" width="40" height="${Y0 + 6 * G + 14}" rx="8" fill="transparent"/>${extra}
        <ellipse cx="${x}" cy="${y}" rx="8" ry="5.8" transform="rotate(-18 ${x} ${y})" fill="#2C303A"/>
        <text x="${x}" y="${Y0 + 6 * G + 12}" text-anchor="middle" font-size="13" font-weight="700" fill="#564182">${nombre}</text></g>`;
    }).join('');
    return `<svg class="fu-partitura" viewBox="0 0 680 120" role="group" aria-label="Pentagrama: toca cada nota para oírla">${l}${F.claveSol(Y0, G, 6)}${notas}</svg>`;
  }

  // ---------- La partitura tocable de Signos ----------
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
  function partituraSvg() {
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
      ${parte('puntillo', `<circle cx="392" cy="${ySi - G / 2}" r="3.2" fill="#2C303A"/>`, [384, ySi - G / 2 - 10, 18, 20])}
      ${cabeza(430, yDo, false)}${plicaBaja(430, yDo)}
      ${parte('bandera', banderaBaja(430, yDo), [420, yDo + 12, 26, 40])}
      ${cabeza(500, ySol, true)}${plicaSube(500, ySol)}
      ${parte('final', `<line x1="590" y1="${Y0}" x2="590" y2="${Y0 + 4 * G}" stroke="#2C303A" stroke-width="2"/><rect x="597" y="${Y0}" width="6" height="${4 * G}" fill="#2C303A"/>`, [582, Y0 - 6, 30, 4 * G + 12])}
    </svg>`;
  }
  // Signos sueltos de la lección de Signos.
  const signo = (dibujo) => `<svg class="fu-signo-dibujo" viewBox="0 0 80 60" aria-hidden="true">${dibujo}</svg>`;
  const LINEAS_MINI = Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${10 + i * 10}" x2="80" y2="${10 + i * 10}" stroke="#B9B3C8" stroke-width="1"/>`).join('');
  const SIGNOS = [
    ['Barras de repetición', signo(`${LINEAS_MINI}<rect x="8" y="10" width="4" height="40" fill="#2C303A"/><line x1="16" y1="10" x2="16" y2="50" stroke="#2C303A" stroke-width="1.6"/><circle cx="22" cy="25" r="2.6" fill="#2C303A"/><circle cx="22" cy="35" r="2.6" fill="#2C303A"/><circle cx="58" cy="25" r="2.6" fill="#2C303A"/><circle cx="58" cy="35" r="2.6" fill="#2C303A"/><line x1="64" y1="10" x2="64" y2="50" stroke="#2C303A" stroke-width="1.6"/><rect x="68" y="10" width="4" height="40" fill="#2C303A"/>`),
      'Lo que queda entre ellas se toca dos veces. Los puntitos miran hacia dentro, hacia lo que se repite.'],
    ['D.C. al Fine', signo('<text x="40" y="26" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="17" fill="#2C303A">D.C.</text><text x="40" y="48" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#2C303A">al Fine</text>'),
      '«Da capo» es «desde la cabeza»: se vuelve al principio y se termina donde ponga <em>Fine</em>, «fin» en italiano.'],
    ['Calderón', signo('<path d="M18,40 C18,14 62,14 62,40" fill="none" stroke="#2C303A" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="36" r="4.5" fill="#2C303A"/>'),
      'La nota o el silencio que lo lleva se alarga lo que quieras. En la orquesta lo decide el director.'],
    ['Ligadura de prolongación', signo('<ellipse cx="20" cy="40" rx="7" ry="5" transform="rotate(-18 20 40)" fill="#2C303A"/><ellipse cx="60" cy="40" rx="7" ry="5" transform="rotate(-18 60 40)" fill="#2C303A"/><path d="M22,48 C32,58 48,58 58,48" fill="none" stroke="#2C303A" stroke-width="2.4" stroke-linecap="round"/>'),
      'Une dos notas IGUALES: se toca una sola, que dura lo que las dos juntas.'],
    ['Ligadura de expresión', signo('<ellipse cx="14" cy="44" rx="6" ry="4.4" transform="rotate(-18 14 44)" fill="#2C303A"/><ellipse cx="40" cy="34" rx="6" ry="4.4" transform="rotate(-18 40 34)" fill="#2C303A"/><ellipse cx="66" cy="26" rx="6" ry="4.4" transform="rotate(-18 66 26)" fill="#2C303A"/><path d="M12,36 C26,10 54,6 68,18" fill="none" stroke="#2C303A" stroke-width="2.4" stroke-linecap="round"/>'),
      'Abraza notas DISTINTAS: se tocan unidas, sin cortar el sonido. En la flauta, de un solo soplo.'],
    ['Staccato', signo('<ellipse cx="40" cy="40" rx="8" ry="5.8" transform="rotate(-18 40 40)" fill="#2C303A"/><line x1="47.5" y1="39" x2="47.5" y2="8" stroke="#2C303A" stroke-width="2"/><circle cx="40" cy="54" r="2.6" fill="#2C303A"/>'),
      'Un puntito encima o debajo de la cabeza: la nota se toca cortita y separada.']
  ];

  // ============================== LENGUAJE MUSICAL ==============================
  const LENGUAJE = [
    { id: 'sonido', nombre: '🔔 El sonido', pintar: () =>
      bocadillo(F.CABALLITO, '<strong>¡Hola, soy el caballito de mar!</strong> Todo lo que oyes nace de algo que <strong>vibra</strong>: una cuerda, el aire dentro de una flauta, la piel de un tambor. Pon la mano en tu garganta y canta: ¿notas cómo vibra?')
      + panel('Las cuatro cualidades del sonido', `<p class="explicacion">Cada sonido tiene cuatro cualidades. Pulsa los botones y compara.</p>
        <div class="fu-cualidades">
          <article class="fu-cualidad"><h4>📏 Altura</h4><p>Si es <strong>grave</strong> (como un oso) o <strong>agudo</strong> (como un pajarito).</p>
            <div class="fu-botones">${boton('nota', '60:0.9', '🐻 Grave')}${boton('nota', '84:0.9', '🐦 Agudo')}</div></article>
          <article class="fu-cualidad"><h4>⏱️ Duración</h4><p>Si es <strong>largo</strong> o <strong>corto</strong>. Las figuras la escriben.</p>
            <div class="fu-botones">${boton('nota', '72:0.2', '· Corto')}${boton('nota', '72:2.2', '— Largo')}</div></article>
          <article class="fu-cualidad"><h4>🔊 Intensidad</h4><p>Si es <strong>suave</strong> o <strong>fuerte</strong>. Los matices la escriben.</p>
            <div class="fu-botones">${boton('nota', '72:1.1:0.15', '🤫 Suave')}${boton('nota', '72:1.1:1.1', '📣 Fuerte')}</div></article>
          <article class="fu-cualidad"><h4>🎨 Timbre</h4><p>El «color» del sonido: por él sabemos qué instrumento suena, o de quién es una voz.</p>
            <div class="fu-botones">${boton('nota', '79:1', '🪈 Flauta')}${boton('notaViolin', '79:1', '🎻 Violín')}${boton('campana', '', '🔔 Campana')}${boton('clics', '', '🥢 Clic')}</div></article>
        </div>`)
      + panel('Sonido, ruido y silencio', lista([
        '<strong>Sonido musical</strong>: tiene una altura clara, se puede cantar. Como una nota de tu flauta.',
        '<strong>Ruido</strong>: no tiene una altura clara, como un portazo o la lluvia. ¡Pero también se usa en la música, por ejemplo en la percusión!',
        '<strong>Silencio</strong>: cuando no suena nada. En la música se escribe y se cuenta.']))
      + sabias('El sonido viaja por el aire a unos 340 metros cada segundo, mucho más despacio que la luz. Por eso en una tormenta ves el rayo antes de oír el trueno. ¡Y en el espacio, donde no hay aire, no se oye nada!') },

    { id: 'ritmo', nombre: '🥁 Ritmo', pintar: () => {
      const pizza = P.FIGURAS.slice(0, 5).map((f) => {
        const n = 4 / f.pulsos;
        return `<div class="fu-pizza-fila" style="--n:${n}" aria-label="${n} ${f.nombre.toLowerCase()}${n === 1 ? '' : 's'} llenan un compás">${Array.from({ length: n }, () => `<span>${F.figura(f.id, false, false)}</span>`).join('')}</div>`;
      }).join('');
      const DURA = { redonda: '4 pulsos', blanca: '2 pulsos', negra: '1 pulso', corchea: 'medio pulso', semicorchea: 'un cuarto de pulso', fusa: 'un octavo de pulso', semifusa: 'un dieciseisavo de pulso' };
      const filas = P.FIGURAS.map((f) => `<tr><td class="fu-fig">${F.figura(f.id, false, false, f.nombre)}</td><td class="fu-fig">${F.figura(f.id, false, true, 'Silencio de ' + f.nombre.toLowerCase())}</td>
        <th scope="row">${f.nombre}</th><td>${DURA[f.id]}</td><td>${4 / f.pulsos}</td><td>${boton('figura', f.id, '▶ Oír', 'boton suave', 'Escuchar un compás de ' + f.nombre.toLowerCase() + 's')}</td></tr>`).join('');
      return bocadillo(F.PANDA_ROJO, '<strong>¡Hola, soy el panda rojo!</strong> El ritmo es cómo se reparten los sonidos en el tiempo. Debajo de toda canción hay un latido que no para: el <strong>pulso</strong>.')
        + panel('El pulso', `<p>Es como el tic-tac de un reloj o el latido de tu corazón: siempre igual. Da palmadas con él.</p><div class="fu-botones">${boton('pulso', '', '❤️ Sentir el pulso')}</div>`)
        + panel('El acento y el compás', `<p>Algunos pulsos suenan más fuertes que otros: son los <strong>acentos</strong>. El compás agrupa los pulsos empezando por uno fuerte. Escucha (el clic agudo es el acento):</p>
          <div class="fu-compases">
            ${boton('compas', '2', '<strong>2/4</strong><small>UN-dos · como una marcha</small>', 'fu-tarjeta-boton')}
            ${boton('compas', '3', '<strong>3/4</strong><small>UN-dos-tres · como un vals</small>', 'fu-tarjeta-boton')}
            ${boton('compas', '4', '<strong>4/4</strong><small>UN-dos-tres-cuatro · casi todas las canciones</small>', 'fu-tarjeta-boton')}
          </div>`)
        + panel('La pizza de las figuras', `<p class="explicacion">La redonda es la pizza entera, y cada figura siguiente es la mitad de la anterior. Cada fila llena un compás de 4/4.</p><div class="fu-pizza">${pizza}</div>
          <p class="explicacion">Y si seguimos partiendo: 32 fusas o 64 semifusas también llenan un compás.</p>`)
        + panel('La familia completa', `<p class="explicacion">Cada figura tiene un silencio que dura lo mismo. Pulsa ▶ para oír un compás entero de cada una con el metrónomo, y cuenta en voz alta.</p>
          <div class="fu-tabla-envoltura"><table class="fu-tabla"><thead><tr><th scope="col">Nota</th><th scope="col">Silencio</th><th scope="col">Nombre</th><th scope="col">Dura</th><th scope="col">Caben en una redonda</th><th scope="col"><span class="solo-lector">Escuchar</span></th></tr></thead><tbody>${filas}</tbody></table></div>`)
        + panel('El puntillo y la ligadura', `<p class="fu-suma">${F.figura('negra', true, false, 'Negra con puntillo')} <span>=</span> ${F.figura('negra', false, false, 'Negra')} <span>+</span> ${F.figura('corchea', false, false, 'Corchea')}</p>
          <p>El <strong>puntillo</strong> le suma a la figura la mitad de lo que dura: una negra con puntillo dura 1 pulso y medio; una blanca con puntillo, 3.</p>
          <p>La <strong>ligadura de prolongación</strong> une dos notas iguales: se toca una sola, que dura lo que las dos juntas. Sirve, por ejemplo, para que una nota cruce la barra de compás.</p>
          <p class="explicacion">Pruébalo en <strong>Pasajes</strong>: allí escribes tu propia música con todas las figuras y el puntillo.</p>`)
        + sabias('La redonda se llamaba antes «semibreve»: ¡había figuras todavía más largas, la breve y la longa, que hoy casi no se usan!');
    } },

    { id: 'notas', nombre: '🎹 Notas y claves', pintar: () =>
      bocadillo(F.UNICORNIO, '<strong>¡Soy el unicornio!</strong> Solo hay <strong>siete notas</strong>: Do, Re, Mi, Fa, Sol, La y Si. Después vuelven a empezar, más agudas. Con ellas se escribe toda la música del mundo.')
      + panel('Las siete notas', `<p>Toca cada nota del pentagrama para oírla. Fíjate: cuanto más arriba, más aguda.</p>${pentagramaQueSuena()}
        <div class="fu-botones">${boton('escala', 'sube', '⬆️ Escala que sube')}${boton('escala', 'baja', '⬇️ Escala que baja')}</div>
        <p class="explicacion">Las notas se escriben en las líneas y en los espacios. Cuando una nota se sale del pentagrama, se le pone una rayita propia: una <strong>línea adicional</strong>, como la del Do de abajo o la del La de arriba.</p>`)
      + panel('Las claves', `<p>La clave, al principio del pentagrama, dice cómo se llaman las notas. Hay tres, y cada una nació de una letra:</p>
        <div class="fu-claves">
          <article>${pentagramaCon(F.claveSol(14, 14, 4), 70)}<h4>Clave de sol</h4><p>Era una <strong>G</strong>. Se enrosca en la 2.ª línea, la del Sol. La leen la flauta, el violín y la mano derecha del piano.</p></article>
          <article>${pentagramaCon(CLAVE_FA, 70)}<h4>Clave de fa</h4><p>Era una <strong>F</strong>. Sus dos puntos rodean la 4.ª línea, la del Fa. La leen los graves: violonchelo, contrabajo, la mano izquierda del piano.</p></article>
          <article>${pentagramaCon(CLAVE_DO, 70)}<h4>Clave de do</h4><p>Era una <strong>C</strong>. Su centro marca el Do. La lee, por ejemplo, la viola.</p></article>
        </div>`)
      + panel('La octava, el tono y el semitono', `<p>De un Do al siguiente Do hay una <strong>octava</strong> (ocho notas contando las dos). Suenan «igual», pero una más aguda: ${boton('notas', '60,72,84', 'Do, Do, Do', 'boton suave fu-en-linea')}</p>
        <p>La distancia más pequeña entre dos notas es el <strong>semitono</strong>, y dos semitonos hacen un <strong>tono</strong>. En el piano, entre dos teclas blancas casi siempre hay una negra: están a un tono. Pero entre <strong>Mi y Fa</strong> y entre <strong>Si y Do</strong> no hay tecla negra: ahí hay sólo un semitono (marcados en el teclado).</p>
        ${teclado(true)}`)
      + panel('Las alteraciones', `<div class="fu-alteraciones">
          <article><span class="fu-signo-grande">♯</span><h4>Sostenido</h4><p>Sube la nota medio tono.</p>${boton('notas', '60,61', 'Do → Do♯')}</article>
          <article><span class="fu-signo-grande">♭</span><h4>Bemol</h4><p>Baja la nota medio tono.</p>${boton('notas', '64,63', 'Mi → Mi♭')}</article>
          <article><span class="fu-signo-grande">♮</span><h4>Becuadro</h4><p>Quita el sostenido o el bemol: la nota vuelve a ser natural.</p>${boton('notas', '66,65', 'Fa♯ → Fa')}</article>
        </div><p class="explicacion">Do♯ y Re♭ son la misma tecla negra del piano: se llaman notas <strong>enarmónicas</strong>. En Notas, cada tarjeta enseña las dos.</p>`)
      + sabias('En inglés las notas se llaman con letras: C, D, E, F, G, A, B. ¡Y en Alemania la B es el Si bemol, y el Si natural se llama H!') },

    { id: 'signos', nombre: '📝 Signos', pintar: () =>
      bocadillo(F.UNICORNIO, 'Una partitura parece un jeroglífico, pero cada dibujito tiene su nombre y su porqué. <strong>Toca cada parte</strong> de la partitura y te cuento qué es y de dónde viene.')
      + `<section class="panel fu-panel">${partituraSvg()}
        <div class="fu-partes-lista" role="group" aria-label="Partes de la partitura">${Object.keys(PARTES).map((id) => `<button type="button" class="fu-chip" data-parte="${id}">${PARTES[id].nombre}</button>`).join('')}</div>
        <div class="fu-explica-parte" id="fu-parte" aria-live="polite"><p class="explicacion">Elige una parte arriba, en la partitura o en los botones.</p></div></section>`
      + panel('Más signos que te vas a encontrar', `<div class="fu-signos">${SIGNOS.map(([n, d, t]) => `<article class="fu-signo-tarjeta">${d}<h4>${n}</h4><p>${t}</p></article>`).join('')}</div>`)
      + sabias('Cuenta los pulsos de cada compás de la partitura de arriba. Primero: blanca (2) + silencio de negra (1) + negra (1) = 4. Segundo: negra con puntillo (1½) + corchea (½) + blanca (2) = 4. ¡Los dos llenan su compás de 4/4!') },

    { id: 'expresion', nombre: '🎭 Expresión', pintar: () => {
      const DIN = [['pp', 'pianissimo', 'muy suave', 0.12], ['p', 'piano', 'suave', 0.25], ['mp', 'mezzo piano', 'medio suave', 0.42], ['mf', 'mezzo forte', 'medio fuerte', 0.6], ['f', 'forte', 'fuerte', 0.82], ['ff', 'fortissimo', 'muy fuerte', 1.05]];
      const TEMPOS = [['Lento', 'despacito', 52, '🐢'], ['Andante', 'al paso, como andando', 80, '🚶'], ['Allegro', 'rápido y alegre', 132, '🐇'], ['Presto', '¡muy rápido!', 180, '🚀']];
      const reg = (abre) => `<svg class="fu-regulador" viewBox="0 0 120 30" aria-hidden="true"><path d="${abre ? 'M8,15 L112,4 M8,15 L112,26' : 'M8,4 L112,15 M8,26 L112,15'}" stroke="#2C303A" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
      return bocadillo(F.LEON_MARINO, '<strong>¡Soy el león marino!</strong> La misma música puede sonar como un susurro o como un rugido, despacito o a toda prisa. Estas palabras, casi todas en italiano, dicen <strong>cómo</strong> tocar. ¡Pulsa y escucha!')
        + panel('Matices: fuerte y suave', `<div class="fu-rejilla">${DIN.map(([s, n, q, v]) => boton('dinamica', v, `<span class="fu-signo">${s}</span><strong>${n}</strong><small>${q}</small>`, 'fu-tarjeta-boton', `${n}: ${q}. Escuchar`)).join('')}</div>
          <div class="fu-botones">${boton('regulador', 'cresc', `${reg(true)}<span><strong>crescendo</strong> · cada vez más fuerte</span>`, 'boton suave fu-con-dibujo')}${boton('regulador', 'dim', `${reg(false)}<span><strong>diminuendo</strong> · cada vez más suave</span>`, 'boton suave fu-con-dibujo')}</div>`)
        + panel('Tempo: deprisa y despacio', `<p class="explicacion">El tempo se escribe al principio de la partitura. Escucha cada uno con el metrónomo (el número son pulsos por minuto):</p>
          <div class="fu-rejilla">${TEMPOS.map(([n, q, bpm, e]) => boton('tempo', bpm, `<span class="fu-emoji">${e}</span><strong>${n}</strong><small>${q} · ${bpm}</small>`, 'fu-tarjeta-boton', `${n}: ${q}. Escuchar`)).join('')}</div>
          <div class="fu-botones">${boton('agogica', 'rit', '🐌 <strong>ritardando</strong> · frenando')}${boton('agogica', 'acc', '🏎️ <strong>accelerando</strong> · acelerando')}</div>`)
        + panel('Articulación: cómo se toca cada nota', `<div class="fu-rejilla">
            ${boton('articulacion', 'legato', '<span class="fu-signo">⁀</span><strong>Legato</strong><small>notas unidas, sin cortar el aire</small>', 'fu-tarjeta-boton')}
            ${boton('articulacion', 'staccato', '<span class="fu-signo">•</span><strong>Staccato</strong><small>notas cortitas y separadas</small>', 'fu-tarjeta-boton')}
            ${boton('articulacion', 'calderon', '<span class="fu-signo">𝄐</span><strong>Calderón</strong><small>alarga la nota lo que quieras</small>', 'fu-tarjeta-boton')}
          </div>`)
        + sabias('Casi todas las palabras de la música son italianas porque en Italia se escribieron e imprimieron muchas de las primeras partituras. ¡Un músico japonés y uno español leen «allegro» y los dos saben qué hacer!');
    } },

    { id: 'historia', nombre: '📜 Historia', pintar: () =>
      bocadillo(F.JIRAFA, '<strong>¡Hola! Soy la jirafa.</strong> Vamos a dar un paseo por la historia de la música, desde las cuevas hasta hoy. Baja poco a poco: cada parada es una época. (La historia de cada instrumento está en <strong>Mi instrumento</strong>).')
      + linea([
        ['Prehistoria', 'melocoton', 'Los primeros músicos', 'Mucho antes de saber escribir, la gente ya hacía música: golpeaba piedras y troncos, sacudía semillas y fabricaba flautas con huesos. La música servía para celebrar, para bailar y para comunicarse.'],
        ['Antigua Grecia', 'cielo', 'Las musas y Pitágoras', 'La palabra «música» viene de las musas, unas diosas griegas de las artes. Cuentan que el sabio Pitágoras descubrió que, si partes una cuerda por la mitad, suena la misma nota pero más aguda: una octava. ¡Las matemáticas y la música son amigas!'],
        ['Edad Media', 'lavanda', 'Monjes, neumas y trovadores', 'Los monjes cantaban a una sola voz y sin instrumentos: el <strong>canto gregoriano</strong>. Para recordarlo dibujaban <strong>neumas</strong>, puntitos y rayitas sobre la letra. Hacia el año 1000, el monje <strong>Guido d\'Arezzo</strong> puso las notas sobre líneas y les dio nombre con un himno a San Juan: <em>Ut, Re, Mi, Fa, Sol, La</em>. Mientras, los trovadores iban de castillo en castillo cantando historias.'],
        ['Renacimiento · siglos XV y XVI', 'menta', 'Muchas voces a la vez y la imprenta', 'Los compositores escriben para varias voces que se entrelazan: la <strong>polifonía</strong>. En 1501 se imprime en Venecia uno de los primeros libros de música, y las partituras empiezan a viajar. En España destaca <strong>Tomás Luis de Victoria</strong>.'],
        ['Barroco · 1600 a 1750', 'melocoton', 'Nace la ópera', 'Hacia 1600 nace en Italia la <strong>ópera</strong>, teatro cantado. <strong>Vivaldi</strong> compone Las cuatro estaciones; <strong>Bach</strong>, muchísima música para órgano y orquesta; <strong>Händel</strong>, El Mesías. En el siglo XVII el Ut pasa a llamarse Do, que se canta mejor.'],
        ['Clasicismo · siglo XVIII', 'cielo', 'La orquesta crece', '<strong>Haydn</strong> escribe más de cien sinfonías, y <strong>Mozart</strong>, que compone desde muy niño, escribe óperas como La flauta mágica. La música busca el equilibrio y la claridad, y la orquesta se parece ya a la de hoy.'],
        ['Romanticismo · siglo XIX', 'lavanda', 'Música para emocionarse', '<strong>Beethoven</strong> se queda sordo y aun así compone su Novena sinfonía, con el Himno de la alegría. <strong>Chopin</strong> es «el poeta del piano», y <strong>Chaikovski</strong> escribe ballets como El cascanueces.'],
        ['Siglo XX', 'menta', 'Jazz, cine y música española', 'Llegan el <strong>jazz</strong>, la radio, las bandas sonoras del cine y la música electrónica. En España, <strong>Manuel de Falla</strong> escribe El amor brujo, y <strong>Joaquín Rodrigo</strong>, ciego desde muy niño, el Concierto de Aranjuez.'],
        ['¡Ahora!', 'melocoton', 'Y ahora… ¡tú!', 'Cada vez que tocas formas parte de esta historia, que empezó hace miles de años. ¿Qué música escribirás tú?']
      ])
      + sabias('Las épocas no empiezan un día concreto: los cambios llegan poco a poco, y las fechas son aproximadas para ayudarnos a ordenarlas.') },

    { id: 'orquesta', nombre: '🎻 La orquesta', pintar: () =>
      bocadillo(F.CABALLITO, 'Una <strong>orquesta sinfónica</strong> es un equipo enorme de músicos, a veces más de ochenta, tocando juntos. Se organizan en <strong>familias</strong> según lo que vibra en cada instrumento.')
      + `<div class="fu-familias-grande">${[
        ['🎻', 'Cuerda', 'cielo', 'Vibra una cuerda. La <strong>frotan</strong> con un arco el violín, la viola, el violonchelo y el contrabajo; la <strong>pellizcan</strong> el arpa y la guitarra.'],
        ['🪈', 'Viento madera', 'menta', 'Vibra el aire de dentro. Algunos se soplan contra un borde (la flauta) y otros con una lengüeta de caña (clarinete, oboe, fagot, saxofón).'],
        ['🎺', 'Viento metal', 'melocoton', 'Vibran los labios del músico dentro de una boquilla: trompeta, trompa, trombón y tuba.'],
        ['🥁', 'Percusión', 'lavanda', 'Se golpean, se sacuden o se frotan: timbales, bombo, platillos, triángulo, xilófono…']
      ].map(([e, n, c, t]) => `<article class="fu-familia-tarjeta ${c}"><span class="fu-emoji">${e}</span><h4>${n}</h4><p>${t}</p></article>`).join('')}</div>`
      + panel('Dónde se sienta cada uno', `<svg class="fu-orquesta" viewBox="0 0 400 210" role="img" aria-label="Plano de la orquesta: delante la cuerda, detrás el viento madera, luego el metal y al fondo la percusión">
          <path d="M20,200 A180,180 0 0 1 380,200 Z" fill="#EEE6F8"/>
          <path d="M60,200 A140,140 0 0 1 340,200 Z" fill="#FDF0E6"/>
          <path d="M100,200 A100,100 0 0 1 300,200 Z" fill="#E7F6F0"/>
          <path d="M140,200 A60,60 0 0 1 260,200 Z" fill="#E9F3FC"/>
          <text x="200" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#564182">🥁 Percusión</text>
          <text x="200" y="82" text-anchor="middle" font-size="13" font-weight="700" fill="#9E522A">🎺 Viento metal</text>
          <text x="200" y="124" text-anchor="middle" font-size="13" font-weight="700" fill="#246854">🪈 Viento madera</text>
          <text x="200" y="170" text-anchor="middle" font-size="13" font-weight="700" fill="#2C5E8A">🎻 Cuerda</text>
          <circle cx="200" cy="200" r="9" fill="#2C303A"/><text x="200" y="196" text-anchor="middle" font-size="10" fill="#fff">🎼</text>
        </svg><p class="explicacion">La cuerda delante, cerca del director; luego el viento madera, el metal, y al fondo la percusión, que suena muy fuerte.</p>`)
      + panel('El director', '<p>No toca ningún instrumento: su instrumento es la orquesta entera. Con la <strong>batuta</strong> y las manos marca el pulso, dice cuándo entra cada uno, pide más fuerte o más suave, y decide cuánto dura un calderón.</p>')
      + sabias('En la familia del violín, cuanto más grande es el instrumento, más grave suena: violín, viola, violonchelo y contrabajo, que es más alto que una persona.') }
  ];

  // ============================== MI INSTRUMENTO ==============================
  const seccion = (titulo, html) => `<section class="panel fu-panel fu-instrumento-seccion"><h3>${titulo}</h3>${html}</section>`;
  const INSTRUMENTOS = [
    { id: 'flauta', nombre: '🪈 Flauta', pintar: () =>
      bocadillo(F.JIRAFA, '<strong>¡La flauta travesera!</strong> Es de metal, se toca de lado («a través», por eso travesera) y es uno de los instrumentos más antiguos del mundo.')
      + `<div class="fu-ficha-instrumento">${FLAUTA_SVG}<div><p class="fu-familia">Viento madera</p><p><strong>¿Cómo suena?</strong> Soplas contra el borde del agujero de la embocadura, como cuando haces sonar una botella. El aire de dentro vibra, y las llaves abren y cierran agujeros para hacerlo más largo o más corto: más largo, más grave.</p></div></div>`
      + seccion('Su historia', linea([
        ['Hace unos 35.000 años', 'melocoton', 'Una flauta de hueso', 'En la cueva de Hohle Fels, en Alemania, apareció una flauta hecha con un hueso del ala de un buitre, con cinco agujeros. Es uno de los instrumentos más antiguos que se conocen.'],
        ['Barroco', 'cielo', 'La flauta de madera', 'La flauta travesera era de madera, con pocas llaves. Bach le escribió música preciosa, como la Badinerie.'],
        ['1847', 'lavanda', 'La flauta de Boehm', 'El flautista alemán Theobald Boehm terminó una flauta de metal con un sistema de llaves nuevo, para que todas las notas sonaran bien afinadas. Es la que tocas tú: «sistema Boehm».']
      ]))
      + seccion('Sus partes', lista([
        '<strong>Cabeza</strong>: tiene la embocadura, donde apoyas el labio y soplas.',
        '<strong>Cuerpo</strong>: la parte más larga, con casi todas las llaves.',
        '<strong>Pie</strong>: las llaves de las notas más graves, como el Do4.',
        'Las <strong>zapatillas</strong> son las almohadillas de debajo de las llaves: tapan los agujeros sin dejar escapar el aire.']))
      + seccion('Escúchala', `<p>Tu flauta va del Do4 al Do7: ¡tres octavas!</p><div class="fu-botones">${boton('notas', '60,72,84,96', 'Do4 · Do5 · Do6 · Do7')}</div>
        <p class="explicacion">Su hermana pequeña, el <strong>flautín</strong> (piccolo), suena una octava más aguda. Y la flauta dulce, que se toca de frente, es otra prima.</p>`)
      + seccion('Cómo se cuida', lista(['Al montarla, gira las piezas con suavidad, sin apretar las llaves.', 'Al acabar, sécala por dentro con la varilla y un paño, para que no se estropeen las zapatillas.', 'Guárdala siempre en su estuche, y no la dejes al sol ni junto a la calefacción.']))
      + seccion('Música e intérpretes', lista(['<strong>La flauta mágica</strong>, la ópera de Mozart, que también escribió conciertos para flauta.', '<strong>Badinerie</strong>, de Bach: rápida y juguetona.', '<strong>Syrinx</strong>, de Debussy: para flauta sola.', 'Flautistas famosos: <strong>James Galway</strong> y <strong>Emmanuel Pahud</strong>.']))
      + sabias('El dibujo de tu flauta en la pestaña Notas tiene la mano izquierda en azul y la derecha en coral, igual que estas llaves.') },

    { id: 'piano', nombre: '🎹 Piano', pintar: () =>
      bocadillo(F.UNICORNIO, '<strong>¡El piano!</strong> Puede tocar muchas notas a la vez, la melodía con una mano y el acompañamiento con la otra. Por eso se lee en dos pentagramas: clave de sol arriba y clave de fa abajo.')
      + `<div class="fu-ficha-instrumento">${PIANO_SVG}<div><p class="fu-familia">Cuerda percutida · teclado</p><p><strong>¿Cómo suena?</strong> Al pulsar una tecla, dentro se mueve un martillito forrado de fieltro que golpea unas cuerdas de acero. Al soltarla, un apagador las calla.</p></div></div>`
      + seccion('Su historia', linea([
        ['Antes del piano', 'melocoton', 'El clave', 'El clave pellizcaba las cuerdas con unas púas: sonaba siempre igual de fuerte, pulsaras como pulsaras.'],
        ['Hacia 1700', 'cielo', 'Cristofori inventa el piano', 'En Florencia, Bartolomeo Cristofori construyó un instrumento con martillos que podía sonar suave o fuerte según la fuerza de los dedos. Lo llamaron «pianoforte»: <em>piano</em> es suave y <em>forte</em>, fuerte.'],
        ['Siglo XIX', 'lavanda', 'El rey de las casas', 'El piano se hizo más grande y más fuerte, y llegó a muchísimas casas. Chopin escribió casi toda su música para él.']
      ]))
      + seccion('Sus partes', lista([
        '<strong>88 teclas</strong>: 52 blancas y 36 negras, más de siete octavas.',
        '<strong>Martillos</strong> que golpean las <strong>cuerdas</strong>, y <strong>apagadores</strong> que las callan.',
        'La <strong>tabla armónica</strong>, una gran tabla de madera que hace que el sonido se oiga fuerte.',
        'Los <strong>pedales</strong>. En el piano de cola suelen ser tres: el <strong>derecho</strong> deja sonar todas las notas aunque sueltes las teclas, el <strong>izquierdo</strong> suaviza el sonido, y el <strong>central</strong> sostiene sólo algunas notas.',
        'Hay pianos <strong>de cola</strong>, con las cuerdas tumbadas, y <strong>verticales</strong>, con las cuerdas de pie, que caben pegados a la pared.']))
      + seccion('Tócalo', `<p>Una octava, de Do a Do (suena con la voz de la flauta de esta web).</p>${teclado(false)}`)
      + seccion('Cómo se cuida', lista(['Lejos del sol, de la calefacción y de la humedad.', 'Hay que afinarlo, al menos una vez al año.', 'Tócalo con las manos limpias, y cierra la tapa al acabar.']))
      + seccion('Música e intérpretes', lista(['<strong>Para Elisa</strong>, de Beethoven.', '<strong>Los nocturnos</strong>, de Chopin.', '<strong>Iberia</strong>, de Isaac Albéniz, compositor español.', 'Pianistas famosos: <strong>Alicia de Larrocha</strong>, de Barcelona, y <strong>Lang Lang</strong>.']))
      + sabias('Mozart tocaba el piano para reyes y reinas cuando tenía sólo seis años.') },

    { id: 'violin', nombre: '🎻 Violín', pintar: () =>
      bocadillo(F.CABALLITO, '<strong>¡El violín!</strong> Es el más pequeño y agudo de su familia, y en la orquesta hay muchísimos: suelen llevar la melodía.')
      + `<div class="fu-ficha-instrumento">${VIOLIN_SVG}<div><p class="fu-familia">Cuerda frotada</p><p><strong>¿Cómo suena?</strong> Se apoya entre el hombro y la barbilla, y se frota el arco sobre las cuerdas. Los dedos de la mano izquierda pisan las cuerdas para cambiar de nota. Si se pellizcan con el dedo, sin arco, se llama <strong>pizzicato</strong>.</p></div></div>`
      + seccion('Su historia', linea([
        ['Hacia 1560', 'melocoton', 'Los primeros violines', 'En Cremona, Italia, Andrea Amati construyó algunos de los violines más antiguos que se conservan.'],
        ['Hacia 1700', 'cielo', 'Stradivari', 'También en Cremona, Antonio Stradivari hizo los violines más famosos de la historia. ¡Todavía se tocan, y valen una fortuna!'],
        ['Siglo XIX', 'lavanda', 'Paganini y Sarasate', 'Niccolò Paganini asombraba con su velocidad, y el navarro Pablo Sarasate tocó por todo el mundo.']
      ]))
      + seccion('Sus partes', lista([
        '<strong>Voluta</strong>: el rizo de arriba. Debajo, las <strong>clavijas</strong>, para afinar.',
        '<strong>Mástil</strong> y <strong>diapasón</strong>: donde los dedos pisan las cuerdas.',
        '<strong>Tapa</strong> con dos agujeros en forma de f: las <strong>efes</strong>.',
        '<strong>Puente</strong>: sujeta las cuerdas en alto. Dentro hay un palito escondido, el <strong>alma</strong>.',
        '<strong>Barbada</strong>, donde se apoya la barbilla, y <strong>cordal</strong>, donde se atan las cuerdas.',
        'El <strong>arco</strong>: una vara de madera con crines de caballo, que se frotan con resina para que agarren.']))
      + seccion('Sus cuatro cuerdas', `<p>Al aire (sin pisarlas) suenan Sol, Re, La y Mi (suenan con voz sintetizada de violín):</p>
        <div class="fu-botones">${[['Sol', 55], ['Re', 62], ['La', 69], ['Mi', 76]].map(([n, m]) => boton('notaViolin', `${m}:1.2`, n)).join('')}${boton('notasViolin', '55,62,69,76', 'Las cuatro')}</div>`)
      + seccion('La 1.ª posición y las 4 cintas', `<p>Al empezar se toca en el primer tercio de la cuerda, pegado a la cejilla y antes de llegar a la caja del violín. Como el diapasón es liso (no tiene trastes como la guitarra), se ponen cuatro <strong>cintas guía (C1 a C4)</strong> usando el afinador:</p>
        <div class="fu-esquema-violin">${F.violinProporcion()}</div>
        ${lista([
          '<strong>Cómo pegarlas en cualquier tamaño (1/4, 1/2, 3/4, 4/4):</strong> abre el <strong>Afinador</strong>, pisa la cuerda <strong>La</strong> hasta clavar en verde <strong>Si4</strong> (C1), <strong>Do♯5</strong> (C2), <strong>Re5</strong> (C3, pegada a C2) y <strong>Mi5</strong> (C4, a ⅓ exacto de la cuerda).',
          '<strong>¿Por qué C2 cae en Do♯ (y Fa♯) y no en Do natural?</strong> Porque en el violín el molde más cómodo de la mano lleva los dedos 2 y 3 pegados (así se tocan <em>Estrellita</em> y las escalas de La y Re mayor). Cuando sale un <strong>Do</strong> o un <strong>Fa</strong> natural, simplemente se echa el 2.º dedo un poquito atrás, entre C1 y C2.'
        ])}`)
      + seccion('Cómo se cuida', lista(['Al guardar el arco, afloja las crines.', 'Limpia el polvo de resina con un paño suave después de tocar.', 'Guárdalo en su estuche, lejos del sol y de la calefacción.']))
      + seccion('Música e intérpretes', lista(['<strong>Las cuatro estaciones</strong>, de Vivaldi.', '<strong>Aires gitanos</strong>, de Sarasate.', '<strong>Los caprichos</strong>, de Paganini: dificilísimos.', 'Violinistas famosos: <strong>Itzhak Perlman</strong> y <strong>Anne-Sophie Mutter</strong>.']))
      + sabias('Su familia tiene cuatro hermanos: violín, viola, violonchelo y contrabajo. Cuanto más grande, más grave.') }
  ];

  window.FlautaLecciones = { LENGUAJE, INSTRUMENTOS, PARTES, ACCIONES, bocadillo };
})();
