/*
 * Pantalla «Fundamentos de música», para niñas de 7 a 10 años. Tres zonas, como en el conservatorio:
 *   - Lenguaje musical: lo común a cualquier instrumento (sonido, ritmo, notas, signos, expresión,
 *     historia y orquesta).
 *   - Mi instrumento: flauta, piano y violín, cada uno con su historia, sus partes y sus cuidados.
 *   - Retos: partidas de 10 juegos de siete tipos (elegir, verdadero o falso, unir con flechas,
 *     completar frases, casillas, ordenar y leer notas), de todos los temas o de uno.
 *
 * El texto y los sonidos de las lecciones están en js/fundamentos-lecciones.js; los retos, la partida y
 * la corrección, en js/fundamentos-datos.js con su banco. Aquí, la navegación y los juegos.
 */
(function () {
  'use strict';
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const P = window.FlautaPasajes;
  const Q = window.FlautaFundamentos;
  const L = window.FlautaLecciones;
  const $ = (sel, r) => (r || document).querySelector(sel);
  const raiz = $('#fu');
  if (!raiz || !Q || !L) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ============================== NAVEGACIÓN ==============================
  const ZONAS = [
    { id: 'lenguaje', nombre: '🎼 Lenguaje musical', paginas: L.LENGUAJE },
    { id: 'instrumento', nombre: '🎺 Mi instrumento', paginas: L.INSTRUMENTOS },
    { id: 'retos', nombre: '🏆 Retos', paginas: null }
  ];
  const guardado = (() => { try { return JSON.parse(localStorage.getItem('flauta-fundamentos') || '{}'); } catch (e) { return {}; } })();
  const estado = {
    zona: ZONAS.some((z) => z.id === guardado.zona) ? guardado.zona : 'lenguaje',
    pagina: Object.assign({ lenguaje: 'sonido', instrumento: (window.FlautaApp && window.FlautaApp.instrumento && window.FlautaApp.instrumento().id) || 'flauta' }, guardado.pagina || {}),
    tema: Q.TEMAS[guardado.tema] ? guardado.tema : ''
  };
  const guardar = () => localStorage.setItem('flauta-fundamentos', JSON.stringify({ zona: estado.zona, pagina: estado.pagina, tema: estado.tema }));

  function pintar() {
    const zona = ZONAS.find((z) => z.id === estado.zona);
    let sub = '', cuerpo;
    if (zona.paginas) {
      const pag = zona.paginas.find((p) => p.id === estado.pagina[zona.id]) || zona.paginas[0];
      sub = `<nav class="fu-menu fu-submenu" aria-label="Apartados de ${esc(zona.nombre.replace(/^\S+\s/, ''))}">${zona.paginas.map((p) => `<button type="button" class="fu-apartado" data-pagina="${p.id}" ${p.id === pag.id ? 'aria-current="true"' : ''}>${p.nombre}</button>`).join('')}</nav>`;
      cuerpo = pag.pintar();
    } else cuerpo = pintarRetos();
    raiz.innerHTML = `<nav class="fu-menu fu-zonas" aria-label="Zonas de Fundamentos">${ZONAS.map((z) => `<button type="button" class="fu-zona-boton" data-zona="${z.id}" ${z.id === zona.id ? 'aria-current="true"' : ''}>${z.nombre}</button>`).join('')}</nav>
      ${sub}<div class="fu-contenido">${cuerpo}</div>`;
    if (juego && estado.zona === 'retos') dibujarFlechas();
  }

  function elegirParte(id) {
    const p = L.PARTES[id];
    if (!p) return;
    raiz.querySelectorAll('[data-parte]').forEach((el) => el.classList.toggle('elegida', el.dataset.parte === id));
    $('#fu-parte').innerHTML = `<h3>${p.nombre}</h3><p>${p.que}</p><p class="fu-origen"><strong>De dónde viene:</strong> ${p.origen}</p>`;
  }

  // ============================== RETOS ==============================
  let juego = null;
  const MEJOR = 'flauta-fundamentos-mejor';
  const TIPOS = { elegir: '🎯 Elige', vf: '✅ Verdadero o falso', unir: '🔗 Une con flechas', completar: '🧩 Completa', casillas: '🔢 Rellena las casillas', ordenar: '🪜 Ordena', nota: '🎵 ¿Qué nota es?' };

  // Un texto de reto: «fig:negra» y «sil:negra» se pintan como el dibujo; lo demás, como texto.
  function cosa(t) {
    const m = /^(fig|sil):(.+)$/.exec(t);
    if (!m) return esc(t);
    return F.figura(m[2], false, m[1] === 'sil', (m[1] === 'sil' ? 'Silencio de ' : '') + P.PORFIGURA[m[2]].nombre.toLowerCase());
  }
  const nombreDe = (t) => { const m = /^(fig|sil):(.+)$/.exec(t); return m ? (m[1] === 'sil' ? 'silencio de ' : '') + P.PORFIGURA[m[2]].nombre.toLowerCase() : t; };
  const conDibujo = (t) => (/^(fig|sil):/.test(t) ? ' con-dibujo' : '');

  function pintarRetos() {
    if (!juego) {
      const mejor = Number(localStorage.getItem(MEJOR) || 0);
      return L.bocadillo(F.JIRAFA, '<strong>¡Hora de los retos!</strong> Diez juegos distintos cada vez: elegir, verdadero o falso, unir con flechas, completar frases, rellenar casillas, ordenar y leer notas. Elige un tema o juega con todos mezclados.')
        + `<section class="panel fu-panel fu-retos-inicio">
          <h3>¿De qué tema?</h3>
          <div class="fu-temas" role="group" aria-label="Tema de los retos">
            <button type="button" class="fu-chip${estado.tema ? '' : ' elegida'}" data-tema="">🌈 Todo mezclado</button>
            ${Object.entries(Q.TEMAS).map(([id, n]) => `<button type="button" class="fu-chip${estado.tema === id ? ' elegida' : ''}" data-tema="${id}">${n}</button>`).join('')}
          </div>
          <p>${mejor ? `Tu mejor marca: <strong>${mejor} de ${Q.POR_PARTIDA}</strong> ${'⭐'.repeat(Q.estrellas(mejor, Q.POR_PARTIDA))}` : 'Todavía no has jugado. ¿Te atreves?'}</p>
          <button type="button" class="boton principal" id="fu-retos-empezar">🚀 Empezar ${Q.POR_PARTIDA} retos</button></section>`;
    }
    if (juego.i >= juego.retos.length) {
      const n = juego.aciertos, total = juego.retos.length, e = Q.estrellas(n, total);
      const frase = ['¡Sigue practicando, que se aprende jugando!', '¡Bien! Vas por buen camino.', '¡Muy bien! Sabes un montón.', '¡Increíble! ¡Eres una experta!'][e];
      return `<section class="panel fu-panel fu-retos-final">
        <div class="fu-final-mascota">${[F.LEON_MARINO, F.CABALLITO, F.PANDA_ROJO, F.UNICORNIO][e]}</div>
        <p class="fu-estrellas" aria-label="${e} de 3 estrellas">${'⭐'.repeat(e)}${'☆'.repeat(3 - e)}</p>
        <h3>${n} de ${total}</h3><p>${frase}</p>
        ${juego.record ? '<p class="fu-record">🎉 ¡Nueva mejor marca!</p>' : ''}
        <div class="fu-botones fu-centro"><button type="button" class="boton principal" id="fu-retos-empezar">🔁 Otra partida</button><button type="button" class="boton suave" id="fu-retos-salir">Cambiar de tema</button></div></section>`;
    }
    const r = juego.retos[juego.i];
    const dibujo = r.tipo === 'nota' ? `<div class="fu-reto-dibujo fu-reto-pentagrama">${F.pentagrama([{ paso: r.paso }], 'Nota en el pentagrama')}</div>`
      : r.dibujo ? `<div class="fu-reto-dibujo">${cosa(r.dibujo)}</div>` : '';
    const titulo = r.tipo === 'completar' ? 'Completa la frase con las palabras de abajo' : r.tipo === 'casillas' ? 'Escribe los números que faltan' : r.texto;
    return `<section class="panel fu-panel fu-reto">
      <div class="fu-reto-cabecera"><span class="fu-reto-tipo">${TIPOS[r.tipo]}</span><span>${Q.TEMAS[r.tema]} · ${juego.i + 1} de ${juego.retos.length}</span><span aria-label="${juego.aciertos} aciertos">✓ ${juego.aciertos}</span><button type="button" class="boton suave fu-salir" id="fu-retos-salir">✕ Salir</button></div>
      <div class="fu-progreso"><span style="width:${(juego.i / juego.retos.length) * 100}%"></span></div>
      <h3 class="fu-reto-texto">${esc(titulo)}</h3>
      ${dibujo}${JUEGOS[r.tipo](r)}
      <div class="fu-reto-respuesta" aria-live="polite">${respuesta(r)}</div></section>`;
  }

  // ---------- Cada tipo de juego: cómo se pinta ----------
  const resuelto = (r) => !!r.res;
  const marca = (r, cond, otra) => (!resuelto(r) ? '' : cond ? ' buena' : otra ? ' mala' : '');
  const JUEGOS = {
    elegir: (r) => `<div class="fu-opciones">${r.opciones.map((o, k) => {
      const st = marca(r, k === r.buena, k === r.elegida);
      return `<button type="button" class="fu-opcion${conDibujo(o)}${st}" data-opcion="${k}" ${resuelto(r) ? 'disabled' : ''} aria-label="${esc(nombreDe(o))}${st === ' buena' ? ' (correcta)' : st === ' mala' ? ' (tu respuesta)' : ''}">${cosa(o)}</button>`;
    }).join('')}</div>`,
    vf: (r) => `<p class="fu-afirmacion">«${esc(r.texto)}»</p><div class="fu-opciones fu-vf">${[true, false].map((v) => {
      const st = marca(r, v === r.verdad, v === r.elegida);
      return `<button type="button" class="fu-opcion${st}" data-vf="${v}" ${resuelto(r) ? 'disabled' : ''}>${v ? '👍 Verdadero' : '👎 Falso'}</button>`;
    }).join('')}</div>`,
    // Unir: se toca uno de la izquierda y luego su pareja de la derecha. Las uniones buenas quedan con su
    // flecha y su color; una equivocada tiembla y cuenta como fallo.
    unir: (r) => {
      const izqs = Object.keys(r.hechos).map(Number);
      const colorIzq = (k) => izqs.indexOf(k) % 5;
      const izqDe = (k) => izqs.find((i) => r.hechos[i] === k);
      return `<p class="explicacion">Toca uno de la izquierda y luego su pareja de la derecha.</p>
        <div class="fu-unir" id="fu-unir"><svg class="fu-flechas" id="fu-flechas" aria-hidden="true"></svg>
          <div class="fu-unir-col">${r.izquierda.map((t, k) => `<button type="button" class="fu-unir-item${conDibujo(t)}${r.hechos[k] != null ? ' unido c' + colorIzq(k) : ''}${r.sel === k ? ' elegido' : ''}" data-izq="${k}" ${r.hechos[k] != null || resuelto(r) ? 'disabled' : ''} aria-label="${esc(nombreDe(t))}${r.sel === k ? ' (elegido)' : ''}">${cosa(t)}</button>`).join('')}</div>
          <div class="fu-unir-col">${r.derecha.map((t, k) => {
            const i = izqDe(k);
            return `<button type="button" class="fu-unir-item${conDibujo(t)}${i != null ? ' unido c' + colorIzq(i) : ''}${r.malo === k ? ' tiembla' : ''}" data-der="${k}" ${i != null || resuelto(r) ? 'disabled' : ''} aria-label="${esc(nombreDe(t))}">${cosa(t)}</button>`;
          }).join('')}</div></div>`;
    },
    // Completar: cada hueco se rellena tocando una palabra del banco; tocar un hueco lleno la devuelve.
    completar: (r) => {
      const trozos = r.texto.split('___');
      const frase = trozos.map((t, i) => {
        if (i === trozos.length - 1) return esc(t);
        const k = r.puestas[i];
        return `${esc(t)}<button type="button" class="fu-hueco${k == null ? ' vacio' : ''}${marca(r, r.res && r.res.detalle[i], true)}" data-hueco="${i}" ${k == null || resuelto(r) ? 'disabled' : ''} aria-label="Hueco ${i + 1}: ${k == null ? 'vacío' : esc(r.banco[k]) + '. Toca para quitarla'}">${k == null ? '&nbsp;' : esc(r.banco[k])}</button>`;
      }).join('');
      const usadas = new Set(r.puestas.filter((k) => k != null));
      return `<p class="fu-frase">${frase}</p>
        <div class="fu-banco" role="group" aria-label="Palabras para los huecos">${r.banco.map((p, k) => `<button type="button" class="fu-palabra" data-palabra="${k}" ${usadas.has(k) || resuelto(r) ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div>
        ${resuelto(r) ? '' : `<div class="fu-botones fu-centro"><button type="button" class="boton principal" id="fu-comprobar" ${r.puestas.some((k) => k == null) ? 'disabled' : ''}>Comprobar</button></div>`}`;
    },
    casillas: (r) => {
      const trozos = r.texto.split('[]');
      const frase = trozos.map((t, i) => {
        if (i === trozos.length - 1) return esc(t);
        return `${esc(t)}<input class="fu-casilla${marca(r, r.res && r.res.detalle[i], true)}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" data-casilla="${i}" value="${esc(r.valores[i] || '')}" ${resuelto(r) ? 'disabled' : ''} aria-label="Casilla ${i + 1}">`;
      }).join('');
      return `<p class="fu-frase">${frase}</p>
        ${resuelto(r) ? '' : '<div class="fu-botones fu-centro"><button type="button" class="boton principal" id="fu-comprobar">Comprobar</button></div>'}`;
    },
    // Ordenar: se tocan en orden; cada uno va al primer puesto libre, y tocar uno puesto lo devuelve.
    ordenar: (r) => {
      const puestos = new Set(r.puestos);
      return `<p class="explicacion">Toca las tarjetas en orden. Si te equivocas, toca la que has puesto y vuelve abajo.</p>
        <ol class="fu-orden">${r.mezcla.map((_, i) => {
          const k = r.puestos[i];
          return `<li><button type="button" class="fu-hueco-orden${k == null ? ' vacio' : ''}${marca(r, r.res && r.res.detalle[i], true)}${k != null ? conDibujo(r.mezcla[k]) : ''}" data-puesto="${i}" ${k == null || resuelto(r) ? 'disabled' : ''} aria-label="Puesto ${i + 1}: ${k == null ? 'vacío' : esc(nombreDe(r.mezcla[k]))}">${k == null ? (i + 1) : cosa(r.mezcla[k])}</button></li>`;
        }).join('')}</ol>
        <div class="fu-banco">${r.mezcla.map((t, k) => `<button type="button" class="fu-palabra${conDibujo(t)}" data-mezcla="${k}" ${puestos.has(k) || resuelto(r) ? 'disabled' : ''} aria-label="${esc(nombreDe(t))}">${cosa(t)}</button>`).join('')}</div>
        ${resuelto(r) ? '' : `<div class="fu-botones fu-centro"><button type="button" class="boton principal" id="fu-comprobar" ${r.puestos.length < r.mezcla.length ? 'disabled' : ''}>Comprobar</button></div>`}`;
    }
  };
  JUEGOS.nota = JUEGOS.elegir;

  // Lo que se dice al responder, y la solución cuando no se acertó.
  function respuesta(r) {
    if (!resuelto(r)) return '';
    let txt;
    if (r.res.bien) txt = '<p class="fu-bien">✓ ¡Correcto!</p>';
    else {
      let sol = '';
      if (r.tipo === 'elegir' || r.tipo === 'nota') sol = `La buena era: <strong>${esc(nombreDe(r.opciones[r.buena]))}</strong>.`;
      else if (r.tipo === 'vf') sol = `Era <strong>${r.verdad ? 'verdadero' : 'falso'}</strong>.`;
      else if (r.tipo === 'unir') sol = `Las has unido todas, pero con ${r.fallos} fallo${r.fallos === 1 ? '' : 's'} por el camino.`;
      else if (r.tipo === 'completar') sol = `Era: <strong>${r.palabras.map(esc).join(' · ')}</strong>.`;
      else if (r.tipo === 'casillas') sol = `Eran: <strong>${r.numeros.join(' · ')}</strong>.`;
      else if (r.tipo === 'ordenar') sol = `El orden era: <strong>${r.orden.map((t) => esc(nombreDe(t))).join(' → ')}</strong>.`;
      txt = `<p class="fu-mal">✗ Casi. ${sol}</p>`;
    }
    if (r.explica) txt += `<p class="fu-explica">${esc(r.explica)}</p>`;
    return txt + `<button type="button" class="boton principal" id="fu-siguiente">${juego.i + 1 < juego.retos.length ? 'Siguiente ➜' : 'Ver el resultado 🏁'}</button>`;
  }

  // Flechas de «unir»: del borde derecho de cada elemento de la izquierda al izquierdo de su pareja.
  function dibujarFlechas() {
    const caja = $('#fu-unir'), svg = $('#fu-flechas');
    const r = juego && juego.retos[juego.i];
    if (!caja || !svg || !r || r.tipo !== 'unir') return;
    const b = caja.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    svg.innerHTML = Object.keys(r.hechos).map((i, n) => {
      const a = caja.querySelector(`[data-izq="${i}"]`).getBoundingClientRect();
      const d = caja.querySelector(`[data-der="${r.hechos[i]}"]`).getBoundingClientRect();
      const x1 = a.right - b.left, y1 = a.top + a.height / 2 - b.top, x2 = d.left - b.left - 2, y2 = d.top + d.height / 2 - b.top;
      const ang = Math.atan2(y2 - y1, x2 - x1), pt = (dx, dy) => `${x2 + dx * Math.cos(ang) - dy * Math.sin(ang)},${y2 + dx * Math.sin(ang) + dy * Math.cos(ang)}`;
      return `<g class="c${n % 5}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="3" stroke-linecap="round"/><path d="M${x2},${y2} L${pt(-11, -6)} L${pt(-11, 6)} Z"/></g>`;
    }).join('');
  }

  function empezar() {
    juego = { retos: Q.partida(Q.POR_PARTIDA, Math.random, estado.tema ? [estado.tema] : null), i: 0, aciertos: 0, record: false };
    juego.retos.forEach((r) => {
      if (r.tipo === 'unir') { r.hechos = {}; r.fallos = 0; r.sel = null; }
      if (r.tipo === 'completar') r.puestas = r.palabras.map(() => null);
      if (r.tipo === 'casillas') r.valores = r.numeros.map(() => '');
      if (r.tipo === 'ordenar') r.puestos = [];
    });
    pintar();
    enfocar('.fu-opcion, .fu-unir-item, .fu-palabra, .fu-casilla');
  }
  function enfocar(sel) { const el = $(sel, raiz); if (el) el.focus(); }
  function resolver(r, resp) {
    r.res = Q.corregir(r, resp);
    if (r.res.bien) juego.aciertos++;
    try { S.tocarNota(440 * Math.pow(2, ((r.res.bien ? 76 : 64) - 69) / 12), r.res.bien ? 0.35 : 0.5, null, 0.7); } catch (e) { /* sin sonido, no pasa nada */ }
    pintar();
    enfocar('#fu-siguiente');
  }
  function siguiente() {
    juego.i++;
    if (juego.i >= juego.retos.length) {
      const mejor = Number(localStorage.getItem(MEJOR) || 0);
      if (juego.aciertos > mejor) { localStorage.setItem(MEJOR, String(juego.aciertos)); juego.record = true; }
    }
    pintar();
    enfocar('.fu-opcion, .fu-unir-item, .fu-palabra, .fu-casilla, #fu-retos-empezar');
  }

  // ============================== EVENTOS ==============================
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button, .fu-parte, .fu-nota-tocable');
    if (!b || b.disabled) return;
    const d = b.dataset, r = juego && juego.retos[juego.i];
    if (d.zona) { estado.zona = d.zona; guardar(); pintar(); return; }
    if (d.pagina) { estado.pagina[estado.zona] = d.pagina; guardar(); pintar(); return; }
    if (d.parte) return elegirParte(d.parte);
    if (d.accion) return L.ACCIONES[d.accion](d.valor);
    if (d.tema != null && !juego) { estado.tema = d.tema; guardar(); pintar(); return; }
    if (b.id === 'fu-retos-empezar') return empezar();
    if (b.id === 'fu-retos-salir') { juego = null; pintar(); return; }
    if (b.id === 'fu-siguiente') return siguiente();
    if (!r || r.res) return;
    if (d.opcion) { r.elegida = Number(d.opcion); return resolver(r, r.elegida); }
    if (d.vf) { r.elegida = d.vf === 'true'; return resolver(r, r.elegida); }
    if (d.izq) { r.sel = Number(d.izq); r.malo = null; pintar(); enfocar('[data-der]:not([disabled])'); return; }
    if (d.der) {
      if (r.sel == null) return;
      const k = Number(d.der);
      if (r.pares.find((p) => p[0] === r.izquierda[r.sel])[1] === r.derecha[k]) { r.hechos[r.sel] = k; r.sel = null; r.malo = null; }
      else { r.fallos++; r.malo = k; }
      if (Object.keys(r.hechos).length === r.pares.length) return resolver(r, r.fallos);
      pintar();
      enfocar('[data-izq]:not([disabled])');
      return;
    }
    if (d.palabra) { const i = r.puestas.indexOf(null); if (i >= 0) r.puestas[i] = Number(d.palabra); pintar(); return; }
    if (d.hueco) { r.puestas[Number(d.hueco)] = null; pintar(); return; }
    if (d.mezcla) { r.puestos.push(Number(d.mezcla)); pintar(); return; }
    if (d.puesto) { r.puestos.splice(Number(d.puesto), 1); pintar(); return; }
    if (b.id === 'fu-comprobar') {
      if (r.tipo === 'completar') return resolver(r, r.puestas.map((k) => r.banco[k]));
      if (r.tipo === 'casillas') return resolver(r, r.valores);
      if (r.tipo === 'ordenar') return resolver(r, r.puestos.map((k) => r.mezcla[k]));
    }
  });
  raiz.addEventListener('input', (e) => {
    const r = juego && juego.retos[juego.i];
    if (r && e.target.dataset.casilla != null) r.valores[Number(e.target.dataset.casilla)] = e.target.value.trim();
  });
  // Las partes de la partitura y las notas del pentagrama son grupos SVG: Intro y Espacio los pulsan.
  raiz.addEventListener('keydown', (e) => {
    const g = e.target.closest && e.target.closest('.fu-parte, .fu-nota-tocable');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  window.addEventListener('resize', () => { if (estado.zona === 'retos') dibujarFlechas(); });

  pintar();
  if (window.FlautaApp && window.FlautaApp.alCambiarInstrumento) {
    window.FlautaApp.alCambiarInstrumento((inst) => {
      if (estado.pagina.instrumento === 'flauta' || estado.pagina.instrumento === 'violin') {
        estado.pagina.instrumento = inst.id;
        guardar();
        if (estado.zona === 'instrumento') pintar();
      }
    });
  }
  window.FlautaApp.registrarVista('fundamentos', {
    entrar: () => { if (estado.zona === 'retos') dibujarFlechas(); },
    ayuda: `<p><strong>Para qué sirve:</strong> aprender lo básico de la música jugando.</p>
      <ul><li><strong>Lenguaje musical</strong>: lo que necesita cualquier músico, toque lo que toque: el sonido, el ritmo, las notas y las claves, los signos, la expresión, la historia y la orquesta. Casi todo suena: pulsa los botones.</li>
      <li>En <strong>Signos</strong>, toca cada parte de la partitura (o su botón) y te dice qué es y de dónde viene. En <strong>Notas y claves</strong>, toca las notas del pentagrama y las teclas para oírlas.</li>
      <li><strong>Mi instrumento</strong>: flauta, piano y violín, cada uno con su historia, sus partes, cómo se cuida y música para escuchar.</li>
      <li><strong>Retos</strong>: elige un tema o «Todo mezclado» y juega 10 retos distintos cada vez. Para <strong>unir con flechas</strong>, toca uno de la izquierda y luego su pareja. Para <strong>completar</strong> u <strong>ordenar</strong>, toca las palabras en orden; si te equivocas, toca la que has puesto y vuelve a su sitio. Después pulsa <strong>Comprobar</strong>.</li>
      <li>Se recuerda dónde estabas y tu mejor marca, en este aparato.</li></ul>`
  });
})();
