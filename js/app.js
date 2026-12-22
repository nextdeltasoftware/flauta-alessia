/*
 * La aplicación: Notas, Afinador, Notas largas y Láminas (más Pasajes y Fundamentos, que se
 * registran desde sus propios ficheros), compartiendo un mismo adaptador de instrumento
 * (Flauta travesera Boehm y Violín 1.ª posición) y un solo pintor de tarjetas (tarjeta()), que
 * usan todas las pantallas y también la impresión.
 *
 * El estado de flauta sigue viviendo en localStorage['flauta-alessia'] sin cambiar su forma,
 * para conservar intactas las preferencias y marcas que ya existían; el de violín vive aparte
 * en localStorage['flauta-alessia-violin'].
 */
(function () {
  'use strict';
  const DF = window.FlautaDatos;
  const DV = window.ViolinDatos;
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const O = window.FlautaOido;
  const $ = (sel) => document.querySelector(sel);

  const MAX_NOTAS = 6; // el bucle funciona desde una sola nota (práctica de sonido)
  const CLAVE_INST = 'flauta-alessia-instrumento';

  // ---------------------------------------------------------------------------
  // Utilidades comunes
  // ---------------------------------------------------------------------------
  const fmtSeg = (s) => s.toFixed(1).replace('.', ',') + ' s';
  const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function leerClave(clave) {
    try { return JSON.parse(localStorage.getItem(clave)) || {}; } catch (e) { return {}; }
  }
  function escribirClave(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* modo privado: sin memoria */ }
  }

  // Tempo con dos formas de ajustarlo: arrastrar la barra (rápido) o escribir el número (exacto).
  // Mientras se teclea no se corrige nada; al salir del campo se ajusta a los límites.
  function enlazarTempo(rango, numero) {
    const min = Number(rango.min), max = Number(rango.max);
    rango.addEventListener('input', () => { if (document.activeElement !== numero) numero.value = rango.value; });
    numero.addEventListener('input', () => {
      const v = Math.round(Number(numero.value));
      if (numero.value !== '' && v >= min && v <= max) { rango.value = v; rango.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    numero.addEventListener('change', () => {
      const v = Math.max(min, Math.min(max, Math.round(Number(numero.value)) || Number(rango.value)));
      numero.value = v; rango.value = v;
      rango.dispatchEvent(new Event('input', { bubbles: true }));
      rango.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  // ---------------------------------------------------------------------------
  // Adaptadores por instrumento (Flauta y Violín)
  // ---------------------------------------------------------------------------
  const REGISTRO_FLAUTA = { 4: 'grave', 5: 'media', 6: 'aguda', 7: 'sobreaguda' };
  const TEMA_CUERDA = { G: 'cielo', D: 'melocoton', A: 'menta', E: 'lavanda' };

  function cambiosFlauta(a, b) {
    return {
      baja: b.lista.filter((k) => !a.lista.includes(k)),
      levanta: a.lista.filter((k) => !b.lista.includes(k))
    };
  }
  function textoCambiosFlauta(c, pasado) {
    const partes = [];
    if (c.levanta.length) partes.push((pasado ? 'levantaste ' : 'levanta ') + c.levanta.map((k) => DF.LLAVES[k].corto).join(', ') + ' ↑');
    if (c.baja.length) partes.push((pasado ? 'bajaste ' : 'baja ') + c.baja.map((k) => DF.LLAVES[k].corto).join(', ') + ' ↓');
    return partes.length ? partes.join(' · ') : (pasado ? 'no moviste ningún dedo' : 'no cambia ningún dedo');
  }
  function pistasFlauta(nota, dig) {
    const p = [];
    const gemela = DF.NOTAS.find((n) => n !== nota && n.digitaciones[0].principal &&
      DF.iguales(n.digitaciones[0].lista, dig.lista));
    if (gemela) p.push('Mismos dedos que ' + gemela.nombre + (gemela.octava < nota.octava ? ': sopla más rápido.' : ': sopla más suave.'));
    if (!dig.lista.includes('T') && !dig.lista.includes('BbT')) p.push('Sin pulgar.');
    if (dig.lista.length === 0) p.push('Todo al aire.');
    return p;
  }

  function textoCambiosViolin(c, pasado) {
    if (c.igual) return pasado ? 'seguiste en el mismo sitio' : 'mismo dedo y misma cuerda';
    const cHacia = DV.CUERDAS[c.hacia.cuerda];
    const posHacia = DV.posicionTexto(c.hacia.dedo, c.hacia.semitono);
    if (pasado) {
      return c.cambiaCuerda
        ? 'cambiaste a cuerda ' + cHacia.nombre + ': ' + posHacia + ' ↓'
        : 'pasaste a ' + posHacia + ' en cuerda ' + cHacia.nombre;
    }
    if (c.cambiaCuerda) {
      return 'cambia a cuerda ' + cHacia.nombre + ' · ' + posHacia + ' ↓';
    }
    if (c.hacia.dedo === 0) return 'levanta ' + DV.DEDOS[c.desde.dedo].corto + ' ↑ (al aire)';
    if (c.desde.dedo === 0) return 'pon ' + posHacia + ' ↓';
    return 'deja ' + DV.DEDOS[c.desde.dedo].corto + ' ↑ · pon ' + posHacia + ' ↓';
  }
  function pistasViolin(nota, dig) {
    const pos = dig.posicion.charAt(0).toUpperCase() + dig.posicion.slice(1) + '.';
    const p = [pos];
    if (dig.dedo === 0 && nota.digitaciones.length > 1) {
      p.push('También 4.º dedo en ' + DV.CUERDAS[nota.digitaciones[1].cuerda].nombre + '.');
    } else if (dig.dedo === 4 && dig.semitono === 7 && nota.digitaciones.length > 1) {
      p.push('Igual que cuerda ' + DV.CUERDAS[nota.digitaciones[0].cuerda].nombre + ' al aire.');
    }
    return p;
  }

  const INSTRUMENTOS = {
    flauta: {
      id: 'flauta',
      nombre: 'Flauta',
      timbre: 'flauta',
      claveEstado: 'flauta-alessia',
      datos: DF,
      titulo: 'Mi estudio de flauta',
      subtitulo: 'Sistema Boehm · pie de Do · de Do4 a Do7',
      rango: 'Do4–Do7',
      seleccionInicial: ['B4', 'A4', 'G4'],
      notaLargaInicial: 'G4',
      ordenesValidos: ['octavas', 'notas'],
      ordenDefecto: 'octavas',
      grupos: [
        { notas: 'B4 A4 G4',          etiqueta: 'Si\u00a0· La\u00a0· Sol' },
        { notas: 'C4 D4 E4 F4 G4',    etiqueta: 'Do\u00a0· Re\u00a0· Mi\u00a0· Fa\u00a0· Sol' },
        { notas: 'G4 G5',             etiqueta: 'Sol y su octava' },
        { notas: 'B4 C5 D5',          etiqueta: 'Si\u00a0· Do\u00a0· Re' },
        { notas: 'G4 A4 B4 C5 D5',    etiqueta: 'Sol\u00a0· La\u00a0· Si\u00a0· Do\u00a0· Re' },
        { notas: 'D5 E5 F5 G5',       etiqueta: 'Re\u00a0· Mi\u00a0· Fa\u00a0· Sol (agudas)' },
        { notas: 'C5 E5 G5',          etiqueta: 'Do\u00a0· Mi\u00a0· Sol' }
      ],
      temaDe: (nota) => ['cielo', 'lavanda', 'menta', 'melocoton'][nota.midi % 4],
      etiquetaOctava: (nota) => 'Octava ' + nota.octava + ' · ' + REGISTRO_FLAUTA[nota.octava],
      dibujar: (dig, op) => F.flauta(dig.lista, { cambios: op.cambios, etiqueta: op.etiqueta }),
      cambiosEntre: cambiosFlauta,
      textoCambios: textoCambiosFlauta,
      etiquetaDibujo: (nota, dig, cambios, pasado) => nota.nombreCompleto + ': ' + (dig.lista.length
        ? 'pulsa ' + dig.lista.map((k) => DF.LLAVES[k].nombre).join(', ')
        : 'ninguna llave pulsada') + (cambios ? (pasado ? '. Desde la anterior, ' : '. Para la siguiente, ') + textoCambiosFlauta(cambios, pasado) : ''),
      pistas: pistasFlauta,
      detalleFuente: (l) => (l.llaves.length ? l.llaves.map((k) => DF.LLAVES[k].corto).join(', ') : 'nada pulsado'),
      explicaFlechas: {
        siguiente: '<strong>Para prepararte.</strong> Mientras suena una nota, las flechas te dicen qué dedos mover para la que viene: <strong class="pulsar">↓ verde</strong> baja el dedo, <strong class="soltar">↑ morado</strong> levántalo. Así te anticipas y llegas a tiempo.',
        anterior: '<strong>Para entender el paso.</strong> Las flechas enseñan qué dedos acabas de mover para llegar a esta nota desde la anterior: <strong class="pulsar">↓ verde</strong> bajaste el dedo, <strong class="soltar">↑ morado</strong> lo levantaste. Así compruebas que lo hiciste bien.'
      },
      textosLargas: {
        titulo: 'Notas largas',
        explica: 'Respira hondo y aguanta la nota todo lo que puedas, con el sonido bonito y quieto.',
        respira: 'Respira hondo… ',
        suena: '¡Sopla!',
        esperaMicro: '¡Sopla cuando quieras!',
        usaNube: true
      },
      afinadorReferencias: [],
      laminasExplica: 'Hojas A4 apaisadas con las 37 notas y las alternativas. Salen de la misma tabla que las tarjetas.',
      ordenesLaminas: [
        ['octavas', 'Por octavas (una hoja por octava)'],
        ['notas', 'Por notas (como las de Gemini: Do4, Do5, Do6 y Do7 en la misma columna)']
      ],
      mostrarGemini: true,
      pieHtml: 'Digitaciones contrastadas entre la lámina de Gemini, la Woodwind Fingering Guide y MuseScore. Las marcadas <span class="sello-confirmar">a confirmar</span> esperan el visto bueno de la profe.'
    },
    violin: {
      id: 'violin',
      nombre: 'Violín',
      timbre: 'violin',
      claveEstado: 'flauta-alessia-violin',
      datos: DV,
      titulo: 'Mi estudio de violín',
      subtitulo: '1.ª posición · cuerdas Sol · Re · La · Mi · de Sol3 a Si5',
      rango: 'Sol3–Si5',
      seleccionInicial: ['A4', 'B4', 'C#5', 'D5'],
      notaLargaInicial: 'A4',
      ordenesValidos: ['cuerdas', 'octavas'],
      ordenDefecto: 'cuerdas',
      grupos: DV.GRUPOS,
      temaDe: (_, dig) => TEMA_CUERDA[dig.cuerda] || 'cielo',
      etiquetaOctava: (nota, dig) => 'Cuerda ' + DV.CUERDAS[dig.cuerda].nombre + ' (' + DV.CUERDAS[dig.cuerda].numero + ') · oct. ' + nota.octava,
      dibujar: (dig, op) => F.violin(dig, { cambios: op.cambios, modoFlechas: op.modoFlechas, etiqueta: op.etiqueta }),
      cambiosEntre: DV.cambiosEntre,
      textoCambios: textoCambiosViolin,
      etiquetaDibujo: (nota, dig, cambios, pasado) => nota.nombreCompleto + ': cuerda ' + DV.CUERDAS[dig.cuerda].nombre + ', ' + dig.posicion
        + (cambios ? (pasado ? '. Desde la anterior, ' : '. Para la siguiente, ') + textoCambiosViolin(cambios, pasado) : ''),
      pistas: pistasViolin,
      detalleFuente: (l) => l.texto,
      explicaFlechas: {
        siguiente: '<strong>Para prepararte.</strong> Mientras suena una nota, las flechas te dicen qué viene después: <strong class="pulsar">↓ verde</strong> dónde poner el siguiente dedo (o qué cuerda entra), <strong class="soltar">↑ morado</strong> el dedo que levantas.',
        anterior: '<strong>Para entender el paso.</strong> Las flechas muestran el cambio que acabas de hacer desde la nota anterior: <strong class="soltar">↑ morado</strong> de dónde vienes, <strong class="pulsar">↓ verde</strong> el dedo o cuerda que acabas de tocar.'
      },
      textosLargas: {
        titulo: 'Notas largas (arco largo)',
        explica: 'Prepara el arco y aguanta la nota todo lo que puedas, con el sonido bonito y parejo.',
        respira: 'Prepara el arco… ',
        suena: '¡Tira el arco!',
        esperaMicro: '¡Toca cuando quieras!',
        // No escribe en d.marcas de Firestore para no rozar el límite de 40 marcas de firestore.rules.
        usaNube: false
      },
      afinadorReferencias: ['G3', 'D4', 'A4', 'E5'],
      laminasExplica: 'Hojas A4 apaisadas con las 29 notas de 1.ª posición y las alternativas de 4.º dedo y semitono 6. Salen de la misma tabla que las tarjetas.',
      ordenesLaminas: [
        ['cuerdas', 'Por cuerdas (una hoja por cuerda: Sol, Re, La y Mi, con sus 8 notas y trucos)'],
        ['octavas', 'Por octavas (octavas 3, 4 y 5, más la hoja de alternativas y cómo se lee)']
      ],
      mostrarGemini: false,
      pieHtml: 'Digitaciones de 1.ª posición contrastadas entre ViolinOnline, Violin-Tuner y Yamaha. Las marcadas <span class="sello-confirmar">a confirmar</span> esperan el visto bueno de la profe.'
    }
  };

  // ---------------------------------------------------------------------------
  // Estado por instrumento. Lo que viene del navegador se valida contra su tabla.
  // ---------------------------------------------------------------------------
  function cargarEstadoInstrumento(desc) {
    const e = Object.assign(
      {
        seleccion: desc.seleccionInicial.slice(),
        alternativa: {},
        tempo: 60,
        pulsos: 4,
        conClic: true,
        conNota: true,
        tapar: false,
        sinAlteradas: false,
        tamano: 'mediano',
        marcas: {},
        notaLarga: null,
        ordenLaminas: desc.ordenDefecto,
        flechas: 'siguiente'
      },
      leerClave(desc.claveEstado)
    );
    if (!desc.ordenesValidos.includes(e.ordenLaminas)) e.ordenLaminas = desc.ordenDefecto;
    if (e.flechas !== 'anterior') e.flechas = 'siguiente';
    if (!['mediano', 'grande', 'enorme'].includes(e.tamano)) e.tamano = 'mediano';
    e.seleccion = (Array.isArray(e.seleccion) ? e.seleccion : desc.seleccionInicial)
      .filter((id) => desc.datos.PORID[id]).slice(0, MAX_NOTAS);
    return e;
  }

  const estados = {
    flauta: cargarEstadoInstrumento(INSTRUMENTOS.flauta),
    violin: cargarEstadoInstrumento(INSTRUMENTOS.violin)
  };
  let instrumentoActual = (() => {
    try { const g = localStorage.getItem(CLAVE_INST); return INSTRUMENTOS[g] ? g : 'flauta'; } catch (e) { return 'flauta'; }
  })();

  const inst = () => INSTRUMENTOS[instrumentoActual];
  const est = () => estados[instrumentoActual];
  const guardar = () => escribirClave(inst().claveEstado, est());

  // Digitación activa de una nota (la principal salvo que se haya elegido una alternativa).
  function digitacion(nota) {
    const id = est().alternativa[nota.id];
    return nota.digitaciones.find((d) => d.id === id) || nota.digitaciones[0];
  }

  // ---------------------------------------------------------------------------
  // Tarjeta de una nota. modo: 'pantalla' (con sonido y alternativas), 'lamina' (impresión),
  // 'simple' (afinador, notas largas y pasajes).
  // ---------------------------------------------------------------------------
  function tarjeta(nota, opciones) {
    // figura: { id, puntillo, nombre } en Pasajes, para que el pentagrama pinte la duración de la nota.
    const I = inst();
    const op = Object.assign({ modo: 'pantalla', dig: null, cambios: null, modoFlechas: null, activa: false, indice: null, tapada: false, retapable: false, figura: null }, opciones);
    const dig = op.dig || digitacion(nota);
    const tema = I.temaDe(nota, dig);
    const aConfirmar = !dig.estado.confirmada;
    const modoFlechas = op.modoFlechas || est().flechas;

    let alternativas = '';
    if (op.modo === 'pantalla' && nota.digitaciones.length > 1) {
      alternativas = `<fieldset class="alternativas"><legend>Digitación</legend>` +
        nota.digitaciones.map((d) => `<label class="alt-opcion">
          <input type="radio" name="alt-${nota.id}" value="${d.id}" data-nota="${nota.id}" ${d === dig ? 'checked' : ''}>
          <span>${d.etiqueta}${d.estado.confirmada ? '' : ' ⚠'}</span></label>`).join('') +
        `</fieldset>`;
    } else if (dig.etiqueta) {
      alternativas = `<p class="alt-etiqueta">${dig.etiqueta}${dig.principal ? '' : ' · alternativa'}</p>`;
    }

    let confirmar = '';
    if (aConfirmar) {
      const detalle = dig.estado.lecturas.map((l) =>
        `<li><strong>${l.fuente}:</strong> ${escapar(I.detalleFuente(l))}</li>`).join('');
      confirmar = op.modo === 'lamina'
        ? `<p class="sello-confirmar">⚠ A confirmar con la profe</p>`
        : `<details class="confirmar"><summary><span class="sello-confirmar">⚠ A confirmar con la profe</span></summary>
            <p>${escapar(dig.nota || 'Las fuentes no coinciden.')}</p>${detalle ? `<ul>${detalle}</ul>` : ''}</details>`;
    }

    const lista = I.pistas(nota, dig);
    const etiquetaDibujo = I.etiquetaDibujo(nota, dig, op.cambios, modoFlechas === 'anterior');
    const dibujoSvg = I.dibujar(dig, { cambios: op.cambios, modoFlechas, etiqueta: etiquetaDibujo });

    const botones = op.modo === 'pantalla' ? `
      <div class="tarjeta-botones">
        <button type="button" class="boton escuchar" data-escuchar="${nota.id}" aria-label="Escuchar ${nota.nombreCompleto}">🔊 Escuchar</button>
        <button type="button" class="boton quitar" data-quitar="${nota.id}" aria-label="Quitar ${nota.nombreCompleto}">✕</button>
      </div>` : '';

    return `<article class="tarjeta tema-${tema}${op.activa ? ' activa' : ''}${aConfirmar ? ' pendiente' : ''}" data-nota="${nota.id}">
      <header class="tarjeta-cabecera">
        <h3 class="tarjeta-nombre">${nota.nombre}${nota.enarmonico ? ` <span class="enarmonico">· ${nota.enarmonico}</span>` : ''}</h3>
        <span class="octava octava-${nota.octava}">${I.etiquetaOctava(nota, dig)}</span>
      </header>
      <div class="tarjeta-cuerpo"${op.modo === 'pantalla' ? ` data-escuchar="${nota.id}" title="Toca para escuchar"` : ''}>
        <div class="tarjeta-pentagrama">${F.pentagrama(nota.pentagrama, 'Pentagrama: ' + nota.nombreCompleto + (op.figura ? ', ' + op.figura.nombre : ''), op.figura)}</div>
        <div class="tarjeta-flauta">${op.tapada
          ? `<button type="button" class="tapa" data-destapar="${nota.id}">🙈 ¿Te la sabes?<br><small>Toca para ver los dedos</small></button>`
          : op.retapable
            ? `<button type="button" class="retapar" data-retapar="${nota.id}" aria-label="${escapar(etiquetaDibujo)}. Toca para volver a ocultar" title="Toca para volver a ocultar">${dibujoSvg}</button>`
            : dibujoSvg}</div>
      </div>
      ${alternativas}
      ${lista.length ? `<p class="pistas">${lista.join(' ')}</p>` : ''}
      ${confirmar}
      ${botones}
    </article>`;
  }

  // ---------------------------------------------------------------------------
  // Cabecera y pie: mascotas siempre fuera de la zona de los dedos.
  // ---------------------------------------------------------------------------
  $('#mascota-jirafa').innerHTML = F.JIRAFA;
  $('#mascota-caballito').innerHTML = F.UNICORNIO;
  $('#arcoiris').innerHTML = F.ARCOIRIS;
  $('#pie-caballito').innerHTML = F.PANDA_ROJO;
  $('#pie-jirafa').innerHTML = F.LEON_MARINO;
  $('#acceso-gemini-pdf').innerHTML = F.JIRAFA;
  $('#acceso-gemini-web').innerHTML = F.CABALLITO;

  // ---------------------------------------------------------------------------
  // Pestañas. Salir de una pantalla apaga lo que tenga en marcha (bucle, micrófono).
  // ---------------------------------------------------------------------------
  let vistaActual = 'notas';
  const alSalir = { notas: () => { pararBucle(); pararSolo(); }, afinador: () => apagarAfinador(), largas: () => pararLarga(), laminas: () => {} };
  const alEntrar = { laminas: () => pintarLaminas(), largas: () => pintarLarga(), afinador: () => pintarAfinadorReferencias() };
  const NOMBRES_VISTA = {};
  document.querySelectorAll('.pestana[data-vista]').forEach((b) => { NOMBRES_VISTA[b.dataset.vista] = b.textContent.trim(); });

  function mostrarVista(nombre) {
    if (nombre === vistaActual || !NOMBRES_VISTA[nombre]) return;
    (alSalir[vistaActual] || (() => {}))();
    vistaActual = nombre;
    document.querySelectorAll('.vista').forEach((v) => { v.hidden = v.id !== 'vista-' + nombre; });
    document.querySelectorAll('.pestana[data-vista]').forEach((b) => {
      if (b.dataset.vista === nombre) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    (alEntrar[nombre] || (() => {}))();
    history.replaceState(null, '', '#' + nombre);
  }
  document.querySelectorAll('.pestana[data-vista]').forEach((b) => b.addEventListener('click', () => mostrarVista(b.dataset.vista)));

  // ---------------------------------------------------------------------------
  // Que el iPad no apague la pantalla mientras se practica (bucle, afinador, nota larga).
  // ---------------------------------------------------------------------------
  const quienPide = new Set();
  let cerrojo = null;
  async function pantallaEncendida(quien, encender) {
    if (encender) quienPide.add(quien); else quienPide.delete(quien);
    if (!('wakeLock' in navigator)) return;
    try {
      if (quienPide.size && !cerrojo) {
        cerrojo = await navigator.wakeLock.request('screen');
        cerrojo.addEventListener('release', () => { cerrojo = null; });
      } else if (!quienPide.size && cerrojo) {
        await cerrojo.release();
        cerrojo = null;
      }
    } catch (e) { console.warn('La pantalla puede apagarse sola:', e); }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && quienPide.size && !cerrojo) pantallaEncendida([...quienPide][0], true);
  });

  // ============================================================================
  // PANTALLA NOTAS
  // ============================================================================
  const TAMANOS = { mediano: '330px', grande: '460px', enorme: '640px' };
  const tamanoNotas = $('#tamano-notas');
  const sinAlteradas = $('#sin-alteradas');
  const flechas = $('#flechas');
  const tapar = $('#tapar');
  const ocultarTodas = $('#ocultar-todas');

  function pintarGrupos() {
    const I = inst();
    $('#selector-pie').innerHTML = '<span class="grupos-titulo">Para empezar:</span>' +
      I.grupos.map((g) => `<button type="button" class="boton suave" data-grupo="${g.notas}">${escapar(g.etiqueta)}</button>`).join('');
  }

  function pintarSelector() {
    const D = inst().datos;
    const estado = est();
    $('#familias').classList.toggle('solo-naturales', !!estado.sinAlteradas);
    $('#familias').innerHTML = D.FAMILIAS.filter((f) => !(estado.sinAlteradas && f.id.includes('#'))).map((f) => `
      <fieldset class="familia">
        <legend>${f.nombre}${f.enarmonico ? `<span class="enarmonico"> ${f.enarmonico}</span>` : ''}</legend>
        ${f.octavas.map((o) => {
          const id = f.id + o;
          const nota = D.PORID[id];
          const pendiente = nota.digitaciones.some((d) => !d.estado.confirmada);
          return `<label class="ficha-nota">
            <input type="checkbox" value="${id}" ${estado.seleccion.includes(id) ? 'checked' : ''}
              aria-label="${nota.nombreCompleto}${pendiente ? ', con digitación a confirmar' : ''}">
            <span>${o}${pendiente ? '<sup aria-hidden="true">⚠</sup>' : ''}</span></label>`;
        }).join('')}
      </fieldset>`).join('');
    actualizarSelector();
  }

  function actualizarSelector() {
    const estado = est();
    const lleno = estado.seleccion.length >= MAX_NOTAS;
    document.querySelectorAll('#familias input').forEach((c) => {
      c.checked = estado.seleccion.includes(c.value);
      c.disabled = lleno && !c.checked;
    });
    const n = estado.seleccion.length;
    $('#contador').textContent = n + ' de ' + MAX_NOTAS + (lleno ? ' · quita una para cambiarla' : '');
    $('#aviso-vacio').textContent = n === 0 ? 'Elige notas arriba para ver sus tarjetas.' : '';
    $('#bucle-boton').disabled = n < 1;
  }

  $('#familias').addEventListener('change', (e) => {
    const c = e.target;
    if (c.type !== 'checkbox') return;
    const estado = est();
    pararBucle();
    if (c.checked && !estado.seleccion.includes(c.value)) estado.seleccion.push(c.value);
    if (!c.checked) estado.seleccion = estado.seleccion.filter((id) => id !== c.value);
    guardar();
    actualizarSelector();
    pintarTarjetas();
  });

  tamanoNotas.addEventListener('change', () => {
    est().tamano = tamanoNotas.value; guardar();
    $('#tarjetas').style.setProperty('--t-min', TAMANOS[est().tamano]);
  });
  sinAlteradas.addEventListener('change', () => { est().sinAlteradas = sinAlteradas.checked; guardar(); pintarSelector(); });
  $('#ordenar').addEventListener('click', () => {
    const D = inst().datos;
    pararBucle();
    est().seleccion.sort((a, b) => D.PORID[a].midi - D.PORID[b].midi);
    guardar();
    pintarTarjetas();
  });

  const explicarFlechas = () => { $('#flechas-explica').innerHTML = inst().explicaFlechas[est().flechas]; };
  flechas.addEventListener('change', (e) => {
    est().flechas = e.target.value;
    guardar();
    explicarFlechas();
    pintarTarjetas();
  });

  tapar.addEventListener('change', () => {
    est().tapar = tapar.checked;
    ocultarTodas.hidden = !est().tapar;
    destapadas.clear();
    guardar();
    pintarTarjetas();
  });
  ocultarTodas.addEventListener('click', () => {
    destapadas.clear();
    pintarTarjetas();
  });

  $('#selector-pie').addEventListener('click', (e) => {
    const b = e.target.closest('[data-grupo]');
    if (!b) return;
    pararBucle();
    est().seleccion = b.dataset.grupo.split(' ').filter((id) => inst().datos.PORID[id]).slice(0, MAX_NOTAS);
    destapadas.clear();
    guardar();
    actualizarSelector();
    pintarTarjetas();
  });

  $('#limpiar').addEventListener('click', () => {
    pararBucle();
    est().seleccion = [];
    guardar();
    actualizarSelector();
    pintarTarjetas();
  });

  // Tarjetas. En el bucle, la activa enseña qué cambia hacia la siguiente o desde la anterior.
  let activa = null;
  const destapadas = new Set();
  function pintarTarjetas() {
    const I = inst(), D = I.datos, estado = est();
    const notas = estado.seleccion.map((id) => D.PORID[id]).filter(Boolean);
    $('#tarjetas').innerHTML = notas.map((nota, i) => {
      let cambios = null;
      if (activa === i && notas.length > 1) {
        cambios = estado.flechas === 'anterior'
          ? I.cambiosEntre(digitacion(notas[(i - 1 + notas.length) % notas.length]), digitacion(nota))
          : I.cambiosEntre(digitacion(nota), digitacion(notas[(i + 1) % notas.length]));
      }
      const tapada = estado.tapar && !metronomo && !destapadas.has(nota.id);
      const retapable = estado.tapar && !metronomo && destapadas.has(nota.id);
      return tarjeta(nota, { activa: activa === i, cambios, modoFlechas: estado.flechas, indice: i, tapada, retapable });
    }).join('');
  }

  $('#tarjetas').addEventListener('click', (e) => {
    const destapar = e.target.closest('[data-destapar]');
    if (destapar) {
      destapadas.add(destapar.dataset.destapar);
      pintarTarjetas();
      const dibujo = document.querySelector(`.tarjeta[data-nota="${destapar.dataset.destapar}"] .flauta`);
      if (dibujo) { dibujo.setAttribute('tabindex', '-1'); dibujo.focus(); }
      return;
    }
    const retapar = e.target.closest('[data-retapar]');
    if (retapar) {
      destapadas.delete(retapar.dataset.retapar);
      pintarTarjetas();
      const tapa = document.querySelector(`.tarjeta[data-nota="${retapar.dataset.retapar}"] .tapa`);
      if (tapa) tapa.focus();
      return;
    }
    const escuchar = e.target.closest('[data-escuchar]');
    if (escuchar) {
      const nota = inst().datos.PORID[escuchar.dataset.escuchar];
      if (nota) S.tocarNota(nota.frecuencia, 1.6, null, 1, inst().timbre);
      return;
    }
    const quitar = e.target.closest('[data-quitar]');
    if (quitar) {
      pararBucle();
      est().seleccion = est().seleccion.filter((id) => id !== quitar.dataset.quitar);
      guardar();
      actualizarSelector();
      pintarTarjetas();
    }
  });
  $('#tarjetas').addEventListener('change', (e) => {
    const r = e.target;
    if (r.type !== 'radio') return;
    est().alternativa[r.dataset.nota] = r.value;
    guardar();
    pintarTarjetas();
    const vuelta = document.querySelector(`input[name="alt-${r.dataset.nota}"][value="${r.value}"]`);
    if (vuelta) vuelta.focus();
  });

  // --------------------------- Bucle con metrónomo ---------------------------
  let metronomo = null;
  const tempo = $('#tempo'), pulsos = $('#pulsos'), conNota = $('#con-nota'), conClic = $('#con-clic');

  function ajustesBucle() {
    const estado = est();
    estado.tempo = Number(tempo.value);
    estado.pulsos = Number(pulsos.value);
    estado.conNota = conNota.checked;
    estado.conClic = conClic.checked;
    if (document.activeElement !== $('#tempo-valor')) $('#tempo-valor').value = estado.tempo;
    guardar();
    if (metronomo) Object.assign(metronomo.op, { tempo: estado.tempo, pulsosPorNota: estado.pulsos, conNota: estado.conNota, conClic: estado.conClic });
    if (soloMetro) Object.assign(soloMetro.op, { tempo: estado.tempo, pulsosPorNota: estado.pulsos });
  }
  [tempo, pulsos, conNota, conClic].forEach((c) => c.addEventListener('input', ajustesBucle));
  enlazarTempo(tempo, $('#tempo-valor'));

  function empezarBucle() {
    pararSolo();
    const I = inst(), D = I.datos, estado = est();
    const notas = estado.seleccion.map((id) => D.PORID[id]).filter(Boolean);
    if (notas.length < 1) return;
    metronomo = new S.Metronomo({
      tempo: estado.tempo, pulsosPorNota: estado.pulsos, numNotas: notas.length, conNota: estado.conNota, conClic: estado.conClic,
      timbre: I.timbre,
      frecuencias: notas.map((n) => n.frecuencia),
      cuenta: estado.pulsos,
      alPulso(indice, pulso) {
        if (!metronomo) return;
        if (indice === -1) {
          const numeros = Array.from({ length: metronomo.cuenta }, (_, i) => `<span class="cuenta${i === pulso ? ' ahora' : ''}">${i + 1}</span>`).join('');
          $('#bucle-estado').innerHTML = `<span class="cuenta-fila" aria-hidden="true">${numeros}</span><span>Prepárate: empieza <strong>${notas[0].nombre}</strong></span>`;
          return;
        }
        if (indice !== activa) {
          activa = indice;
          pintarTarjetas();
          const t = document.querySelectorAll('#tarjetas .tarjeta')[indice];
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
        const nota = notas[indice], sig = notas[(indice + 1) % notas.length];
        const ant = notas[(indice - 1 + notas.length) % notas.length];
        const puntos = Array.from({ length: metronomo.op.pulsosPorNota }, (_, i) =>
          `<span class="punto${i === pulso ? ' ahora' : ''}${i < pulso ? ' hecho' : ''}"></span>`).join('');
        $('#bucle-estado').innerHTML = `<span class="pulsos-puntos" aria-hidden="true">${puntos}</span>
          ${estado.flechas === 'anterior'
            ? `<span>De <strong>${ant.nombre}</strong> a <strong>${nota.nombre}</strong>: ${I.textoCambios(I.cambiosEntre(digitacion(ant), digitacion(nota)), true)}</span>`
            : `<span>Ahora <strong>${nota.nombre}</strong> → siguiente <strong>${sig.nombre}</strong>: ${I.textoCambios(I.cambiosEntre(digitacion(nota), digitacion(sig)), false)}</span>`}`;
      }
    });
    metronomo.empezar();
    pintarTarjetas();
    pantallaEncendida('bucle', true);
    $('#bucle-boton').textContent = '■ Parar el bucle';
  }
  function pararBucle() {
    if (!metronomo) return;
    metronomo.parar();
    metronomo = null;
    activa = null;
    pantallaEncendida('bucle', false);
    $('#bucle-boton').textContent = '▶ Empezar el bucle';
    $('#bucle-estado').textContent = '';
    pintarTarjetas();
  }
  $('#bucle-boton').addEventListener('click', () => {
    S.contexto();
    if (metronomo) pararBucle(); else empezarBucle();
  });

  // Solo el metrónomo: clics al tempo, sin recorrer notas.
  let soloMetro = null;
  function empezarSolo() {
    pararBucle();
    const estado = est();
    soloMetro = new S.Metronomo({
      tempo: estado.tempo, pulsosPorNota: estado.pulsos, numNotas: 1, conNota: false, conClic: true,
      frecuencias: [0], cuenta: 0,
      alPulso(_, pulso) {
        if (!soloMetro) return;
        const puntos = Array.from({ length: soloMetro.op.pulsosPorNota }, (_, i) =>
          `<span class="punto${i === pulso ? ' ahora' : ''}${i < pulso ? ' hecho' : ''}"></span>`).join('');
        $('#bucle-estado').innerHTML = `<span class="pulsos-puntos" aria-hidden="true">${puntos}</span><span>Metrónomo a <strong>${soloMetro.op.tempo}</strong></span>`;
      }
    });
    soloMetro.empezar();
    pantallaEncendida('solo', true);
    $('#solo-metronomo').textContent = '■ Parar el metrónomo';
  }
  function pararSolo() {
    if (!soloMetro) return;
    soloMetro.parar();
    soloMetro = null;
    pantallaEncendida('solo', false);
    $('#solo-metronomo').textContent = '♩ Solo el metrónomo';
    $('#bucle-estado').textContent = '';
  }
  $('#solo-metronomo').addEventListener('click', () => {
    S.contexto();
    if (soloMetro) pararSolo(); else empezarSolo();
  });

  // ============================================================================
  // AFINADOR
  // ============================================================================
  let escuchaAfinador = null;
  const botonAfinador = $('#afinador-boton');

  function pintarAfinadorReferencias() {
    const I = inst();
    const cont = $('#afinador-referencias');
    if (!I.afinadorReferencias.length) {
      cont.hidden = true;
      cont.innerHTML = '';
      return;
    }
    cont.hidden = false;
    cont.innerHTML = `<span class="ref-titulo">Cuerdas al aire para afinar:</span>` +
      I.afinadorReferencias.map((id) => {
        const nota = DV.PORID[id];
        const c = DV.CUERDAS[nota.digitaciones[0].cuerda];
        return `<button type="button" class="boton suave ref-cuerda" data-ref="${id}" style="--rc:${c.color};--rf:${c.claro};--rb:${c.borde}" aria-label="Escuchar cuerda ${c.nombre} (${nota.nombre})">🔊 ${nota.nombre} <small>(${c.numero})</small></button>`;
      }).join('');
  }
  $('#afinador-referencias').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ref]');
    if (!b) return;
    const nota = inst().datos.PORID[b.dataset.ref];
    if (nota) S.tocarNota(nota.frecuencia, 2.6, null, 1, inst().timbre);
  });

  async function encenderAfinador() {
    botonAfinador.disabled = true;
    botonAfinador.textContent = 'Abriendo el micrófono…';
    $('#afinador-error').textContent = '';
    try {
      let ultimaNota = null;
      escuchaAfinador = await O.escuchar((l) => {
        const I = inst(), D = I.datos;
        const aguja = $('#medidor-aguja');
        if (!l.frecuencia) {
          aguja.className = 'medidor-aguja apagada';
          $('#afinador-consejo').textContent = 'Esperando un sonido…';
          return;
        }
        const nombre = D.nombreDeMidi(l.midi);
        $('#afinador-nota').textContent = nombre;
        $('#afinador-hz').textContent = l.frecuencia.toFixed(1).replace('.', ',') + ' Hz · ' + (l.cents > 0 ? '+' : '') + l.cents + ' cents';
        const c = Math.max(-50, Math.min(50, l.cents));
        aguja.style.left = (50 + c) + '%';
        const zona = Math.abs(l.cents) <= 5 ? 'bien' : Math.abs(l.cents) <= 15 ? 'cerca' : 'lejos';
        aguja.className = 'medidor-aguja ' + zona;
        $('#afinador-consejo').textContent = zona === 'bien' ? '¡Afinada! 🦒'
          : l.cents < 0 ? 'Un poco baja (' + l.cents + ')' : 'Un poco alta (+' + l.cents + ')';
        const nota = D.NOTAS.find((n) => n.midi === l.midi);
        if (nota && nota.id !== ultimaNota) {
          ultimaNota = nota.id;
          $('#afinador-tarjeta').innerHTML = tarjeta(nota, { modo: 'simple' });
        } else if (!nota && ultimaNota !== null) {
          ultimaNota = null;
          $('#afinador-tarjeta').innerHTML = `<p class="explicacion">Esa nota está fuera de ${I.rango}.</p>`;
        }
      });
      botonAfinador.textContent = '■ Apagar el micrófono';
      pantallaEncendida('afinador', true);
    } catch (err) {
      escuchaAfinador = null;
      botonAfinador.textContent = '🎤 Encender el micrófono';
      $('#afinador-error').textContent = mensajeMicro(err);
    } finally {
      botonAfinador.disabled = false;
    }
  }
  function apagarAfinador() {
    if (!escuchaAfinador) return;
    escuchaAfinador.parar();
    escuchaAfinador = null;
    pantallaEncendida('afinador', false);
    botonAfinador.textContent = '🎤 Encender el micrófono';
    $('#medidor-aguja').className = 'medidor-aguja apagada';
    $('#afinador-consejo').textContent = '';
  }
  botonAfinador.addEventListener('click', () => (escuchaAfinador ? apagarAfinador() : encenderAfinador()));

  function mensajeMicro(err) {
    if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
      return 'El micrófono no tiene permiso. Dale permiso en el navegador; si abriste el archivo con doble clic, ábrelo desde la web (https).';
    }
    if (err && err.name === 'NotFoundError') return 'No se encuentra ningún micrófono.';
    return 'No se pudo abrir el micrófono: ' + (err && err.message ? err.message : err);
  }

  // ============================================================================
  // NOTAS LARGAS (y ARCO LARGO en violín)
  // ============================================================================
  const selNota = $('#largas-nota'), objetivo = $('#largas-objetivo'), usarMicro = $('#largas-micro');

  function notaLarga() {
    const I = inst(), D = I.datos, estado = est();
    return D.PORID[estado.notaLarga] || D.PORID[estado.seleccion[0]] || D.PORID[I.notaLargaInicial];
  }
  // Marcas: en flauta, las del perfil elegido en Pasajes si hay uno; en violín, siempre en este aparato
  // (las reglas de Firestore limitan el mapa de marcas de un perfil a 40 entradas).
  let marcasPerfil = null;
  const usaNubeMarcas = () => !!(inst().textosLargas.usaNube && marcasPerfil);
  const leerMarca = (id) => (usaNubeMarcas() ? marcasPerfil.leer(id) : est().marcas[id]);
  const deQuien = () => (usaNubeMarcas() ? ' (' + marcasPerfil.nombre + ')' : marcasPerfil ? ' (en este aparato)' : '');
  function ponerMarca(id, seg) {
    if (usaNubeMarcas()) marcasPerfil.poner(id, seg);
    else { est().marcas[id] = seg; guardar(); }
  }
  function poblarSelectorLargas() {
    const I = inst(), D = I.datos, estado = est();
    $('#titulo-largas').textContent = I.textosLargas.titulo;
    $('#largas-explicacion').textContent = I.textosLargas.explica;
    selNota.innerHTML = D.NOTAS.map((n) => `<option value="${n.id}">${n.nombreCompleto}</option>`).join('');
    objetivo.value = estado.objetivoLarga || 8;
    usarMicro.checked = Boolean(estado.microLarga);
  }
  function pintarLarga() {
    const nota = notaLarga();
    selNota.value = nota.id;
    $('#largas-objetivo-valor').textContent = objetivo.value + ' s';
    $('#largas-tarjeta').innerHTML = tarjeta(nota, { modo: 'simple' });
    const marca = leerMarca(nota.id);
    $('#largas-marca').textContent = marca ? 'Tu mejor marca en ' + nota.nombre + deQuien() + ': ' + fmtSeg(marca) : 'Todavía no hay marca en ' + nota.nombre + deQuien() + '.';
  }
  selNota.addEventListener('change', () => { pararLarga(); est().notaLarga = selNota.value; guardar(); pintarLarga(); });
  objetivo.addEventListener('input', () => { est().objetivoLarga = Number(objetivo.value); guardar(); $('#largas-objetivo-valor').textContent = objetivo.value + ' s'; });
  usarMicro.addEventListener('change', () => { pararLarga(); est().microLarga = usarMicro.checked; guardar(); });
  $('#largas-escuchar').addEventListener('click', () => S.tocarNota(notaLarga().frecuencia, 2.5, null, 1, inst().timbre));

  const CIRCUNFERENCIA = 2 * Math.PI * 52;
  const anillo = $('#largas-anillo');
  anillo.style.strokeDasharray = CIRCUNFERENCIA;

  let larga = null;
  function ponerFase(texto, clase) {
    $('#largas-fase').textContent = texto;
    $('#largas-fase').className = 'largas-fase ' + (clase || '');
  }
  function dibujarTiempo(seg) {
    $('#largas-numero').textContent = fmtSeg(seg);
    const meta = Number(objetivo.value);
    anillo.style.strokeDashoffset = CIRCUNFERENCIA * (1 - Math.min(1, seg / meta));
    if (larga && !larga.conseguido && seg >= meta) {
      larga.conseguido = true;
      S.campana();
      ponerFase('¡Objetivo conseguido! Sigue si puedes 🌟', 'conseguido');
    }
  }

  async function empezarLarga() {
    S.contexto();
    const T = inst().textosLargas;
    $('#largas-error').textContent = '';
    larga = { fase: 'respira', conseguido: false };
    pantallaEncendida('largas', true);
    $('#largas-boton').textContent = '■ Parar';
    dibujarTiempo(0);
    const c = S.contexto();
    for (let i = 0; i < 3; i++) S.clic(c.currentTime + 0.05 + i * 1, i === 0);
    let cuenta = 3;
    ponerFase(T.respira + '3', 'respira');
    larga.reloj = setInterval(() => {
      cuenta--;
      if (cuenta > 0) { ponerFase(T.respira + cuenta, 'respira'); return; }
      clearInterval(larga.reloj);
      if (usarMicro.checked) esperarSonido(); else soplar();
    }, 1000);
  }

  function soplar() {
    S.campana();
    larga.fase = 'sopla';
    larga.inicio = performance.now();
    ponerFase(inst().textosLargas.suena, 'sopla');
    larga.reloj = setInterval(() => dibujarTiempo((performance.now() - larga.inicio) / 1000), 100);
  }

  async function esperarSonido() {
    larga.fase = 'espera';
    ponerFase('Abriendo el micrófono…', 'respira');
    try {
      larga.escucha = await O.escuchar((l) => {
        if (!larga) return;
        const suena = Boolean(l.frecuencia);
        const ahora = performance.now();
        if (larga.fase === 'espera' && suena) {
          larga.fase = 'sopla';
          larga.inicio = ahora;
          larga.ultimoSonido = ahora;
          ponerFase('¡Así! Aguanta…', 'sopla');
          larga.reloj = setInterval(() => dibujarTiempo(((larga.ultimoSonido || performance.now()) - larga.inicio) / 1000), 100);
        } else if (larga.fase === 'sopla') {
          if (suena) larga.ultimoSonido = ahora;
          else if (ahora - larga.ultimoSonido > 500) terminarLarga();
        }
      });
      if (larga && larga.fase === 'espera') ponerFase(inst().textosLargas.esperaMicro, 'respira');
    } catch (err) {
      $('#largas-error').textContent = mensajeMicro(err) + ' Sigo sin micrófono.';
      if (larga) soplar();
    }
  }

  function terminarLarga() {
    if (!larga) return;
    const nota = notaLarga();
    let seg = 0;
    if (larga.fase === 'sopla') seg = (((larga.escucha && larga.ultimoSonido) || performance.now()) - larga.inicio) / 1000;
    pararLarga();
    if (seg > 0) {
      dibujarTiempo(seg);
      const antes = leerMarca(nota.id) || 0;
      if (seg > antes) {
        ponerMarca(nota.id, Math.round(seg * 10) / 10);
        ponerFase('¡Nueva marca! ' + fmtSeg(seg) + ' 🎉', 'conseguido');
      } else {
        ponerFase('Bien: ' + fmtSeg(seg), '');
      }
      $('#largas-marca').textContent = 'Tu mejor marca en ' + nota.nombre + deQuien() + ': ' + fmtSeg(leerMarca(nota.id));
    }
  }
  function pararLarga() {
    if (!larga) return;
    clearInterval(larga.reloj);
    if (larga.escucha) larga.escucha.parar();
    larga = null;
    pantallaEncendida('largas', false);
    $('#largas-boton').textContent = '▶ Empezar';
    ponerFase('Preparada', '');
  }
  $('#largas-boton').addEventListener('click', () => (larga ? terminarLarga() : empezarLarga()));

  // ============================================================================
  // LÁMINAS (impresión): misma tarjeta, hojas A4 apaisadas para Flauta o Violín.
  // ============================================================================
  const ELENCO = [F.JIRAFA, F.CABALLITO, F.UNICORNIO, F.LEON_MARINO, F.PANDA_ROJO];
  const mascota = (i) => ELENCO[((i % ELENCO.length) + ELENCO.length) % ELENCO.length];

  function hoja(numero, titulo, subtitulo, contenido, claseRejilla, leyendaCabecera) {
    const mini = leyendaCabecera || '<span class="punto-mano mi"></span> Mano izquierda <span class="punto-mano md"></span> Mano derecha';
    return `<div class="lamina-marco"><section class="lamina" aria-label="Lámina ${numero}">
      <header class="lamina-cabecera">
        <div class="lamina-mascota">${mascota(numero * 2 - 2)}</div>
        <div class="lamina-titulos">
          <span class="lamina-numero">Lámina ${numero}</span>
          <h3>${titulo}</h3>
          <p>${subtitulo}</p>
        </div>
        <div class="lamina-leyenda-mini">${mini}</div>
        <div class="lamina-mascota">${mascota(numero * 2 - 1)}</div>
      </header>
      <div class="lamina-rejilla ${claseRejilla || ''}">${contenido}</div>
    </section></div>`;
  }

  function pintarControlesLaminas() {
    const I = inst(), estado = est();
    $('#laminas-explicacion').textContent = I.laminasExplica;
    $('#laminas-gemini').hidden = !I.mostrarGemini;
    $('#orden-laminas').innerHTML = '<legend>Orden de las láminas</legend>' +
      I.ordenesLaminas.map(([val, txt]) =>
        `<label><input type="radio" name="orden-laminas" value="${val}" ${estado.ordenLaminas === val ? 'checked' : ''}> ${txt}</label>`
      ).join('');
  }
  $('#orden-laminas').addEventListener('change', (e) => {
    if (e.target.name !== 'orden-laminas') return;
    est().ordenLaminas = e.target.value;
    guardar();
    pintarLaminas();
  });

  function pintarLaminas() {
    if (instrumentoActual === 'violin') pintarLaminasViolin();
    else pintarLaminasFlauta();
    escalarLaminas();
  }

  function pintarLaminasFlauta() {
    const D = DF, estado = est();
    const porOctava = (o) => D.NOTAS.filter((n) => n.octava === o).map((n) => tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] })).join('');
    const alternativas = D.NOTAS.flatMap((n) => n.digitaciones.slice(1).map((d) => tarjeta(n, { modo: 'lamina', dig: d })));
    const pendientes = [];
    D.NOTAS.forEach((n) => n.digitaciones.forEach((d) => { if (!d.estado.confirmada) pendientes.push(n.nombre + (d.etiqueta ? ' (' + d.etiqueta + ')' : '')); }));
    const ejemplo = (tarjetas) => `<aside class="leyenda-ejemplo trucos-lamina" style="grid-column: ${tarjetas - 3} / -1">
      <div class="trucos-cabecera"><h4>Así se lee: Sol4</h4></div>
      <div class="leyenda-dibujo">${F.flauta(['T', 'L1', 'L2', 'L3', 'Eb'], { etiqueta: 'Ejemplo: Sol4' })}</div>
    </aside>`;
    const leyenda = `<aside class="leyenda trucos-lamina">
      <div class="trucos-cabecera"><h4>Cómo se lee</h4><span class="trucos-chip">Guía de los dibujos</span></div>
      <div class="leyenda-cuerpo">
        <div class="trucos-rejilla">
          <div class="truco"><div class="truco-titulo">⚫ Pulsada o levantada</div><div class="truco-cuerpo"><strong>Relleno</strong>: llave pulsada. <strong>Blanco</strong>: llave levantada.</div></div>
          <div class="truco"><div class="truco-titulo">🎨 Las dos manos</div><div class="truco-cuerpo"><strong style="color:#2F4F8F">Azul: mano izquierda (MI).</strong> <strong style="color:#D65A3E">Coral: mano derecha (MD).</strong></div></div>
          <div class="truco"><div class="truco-titulo">🔤 Las letras</div><div class="truco-cuerpo"><strong>P</strong>: pulgar · <strong>Si♭</strong> junto a P: pulgar de Si♭ · <strong>Tr1, Tr2</strong>: trinos · pie: Mi♭, Do♯ y Do.</div></div>
          <div class="truco"><div class="truco-titulo">👯 Octavas gemelas</div><div class="truco-cuerpo">Mismos dedos en dos octavas: la de arriba se sopla más rápido.</div></div>
          <div class="truco"><div class="truco-titulo">⚠ A confirmar con la profe</div><div class="truco-cuerpo">${pendientes.join(', ')}.</div></div>
        </div>
      </div>
    </aside>`;
    $('#laminas').innerHTML = estado.ordenLaminas === 'notas'
      ? hojasPorNotaFlauta(alternativas, ejemplo(alternativas.length) + leyenda)
      : hoja(1, 'Octava 4 · grave', 'De Do4 a Si4', porOctava(4)) +
        hoja(2, 'Octava 5 · media', 'De Do5 a Si5', porOctava(5)) +
        hoja(3, 'Octava 6 · aguda', 'De Do6 a Si6', porOctava(6)) +
        hoja(4, 'Do7 y alternativas', 'La nota más aguda, los tres Si♭ y los dos Fa♯', porOctava(7) + alternativas.join('') + ejemplo(alternativas.length + 1) + leyenda);
  }

  function hojasPorNotaFlauta(alternativas, leyenda) {
    let html = '';
    for (let i = 0; i < DF.FAMILIAS.length; i += 3) {
      const grupo = DF.FAMILIAS.slice(i, i + 3);
      const nota = (f, o) => DF.NOTAS.find((x) => x.familia === f.id && x.octava === o);
      let celdas = '';
      [4, 5, 6].forEach((o) => grupo.forEach((f) => { const n = nota(f, o); celdas += tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] }); }));
      const do7 = grupo.map((f) => nota(f, 7)).filter(Boolean);
      do7.forEach((n) => { celdas += tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] }); });
      celdas += trucosFlauta(grupo, 3 - do7.length, mascota((i / 3) * 2 + 2));
      html += hoja(i / 3 + 1, grupo.map((f) => f.nombre + (f.enarmonico ? ' / ' + f.enarmonico : '')).join(' · '),
        'Cada columna, una nota · de arriba abajo, de grave a agudo', celdas, 'por-nota');
    }
    return html + hoja(DF.FAMILIAS.length / 3 + 1, 'Alternativas', 'Los tres Si♭ y los dos Fa♯, y cómo leer los dibujos', alternativas.join('') + leyenda);
  }

  function trucosFlauta(grupo, columnas, animal) {
    const notas = DF.NOTAS.filter((n) => grupo.some((f) => f.id === n.familia));
    const items = [];
    const gemelas = [];
    grupo.forEach((f) => {
      const suyas = notas.filter((n) => n.familia === f.id);
      for (let a = 0; a < suyas.length; a++) for (let b = a + 1; b < suyas.length; b++) {
        if (DF.iguales(suyas[a].digitaciones[0].lista, suyas[b].digitaciones[0].lista)) gemelas.push(`<strong>${suyas[a].nombre} = ${suyas[b].nombre}</strong>`);
      }
    });
    if (gemelas.length) items.push(['👯 Parejas gemelas', `${gemelas.join(', ')}: mismos dedos. ¡Sólo cambia la velocidad del aire!`]);
    const sinPulgar = notas.filter((n) => !n.digitaciones[0].lista.includes('T') && !n.digitaciones[0].lista.includes('BbT'));
    if (sinPulgar.length) items.push(['👍 Pulgar fuera', `Se tocan sin pulgar: <strong>${sinPulgar.map((n) => n.nombre).join(', ')}</strong>.`]);
    items.push(['🌬️ Subir de octava', 'No soples más fuerte: aire <strong>más rápido</strong> y labios <strong>más juntos</strong>.']);
    return `<aside class="trucos-lamina${columnas < 3 ? ' estrecho' : ''}" style="grid-column: span ${columnas}">
      <div class="trucos-cabecera"><h4>Truquitos mágicos</h4><span class="trucos-chip">Memoria rápida</span></div>
      <div class="trucos-rejilla">${items.map(([ti, cu]) => `<div class="truco"><div class="truco-titulo">${ti}</div><div class="truco-cuerpo">${cu}</div></div>`).join('')}</div>
      <div class="trucos-mascota" aria-hidden="true">${animal}</div>
    </aside>`;
  }

  function pintarLaminasViolin() {
    const estado = est();
    const miniViolin = DV.CUERDAS_GRAVE_A_AGUDO.map((id) => {
      const c = DV.CUERDAS[id];
      return `<span class="punto-mano" style="background:${c.color}"></span> ${c.nombre}`;
    }).join(' ');
    const pendientes = [];
    DV.NOTAS.forEach((n) => n.digitaciones.forEach((d) => { if (!d.estado.confirmada) pendientes.push(n.nombre + (d.etiqueta ? ' (' + d.etiqueta + ')' : '')); }));
    const leyendaViolin = `<aside class="leyenda trucos-lamina">
      <div class="trucos-cabecera"><h4>Cómo se lee el diapasón</h4><span class="trucos-chip">Zoom 1.ª posición</span></div>
      <div class="leyenda-cuerpo">
        <div class="trucos-rejilla">
          <div class="truco"><div class="truco-titulo">🎻 Las 4 cuerdas</div><div class="truco-cuerpo">Arriba la aguda (<strong style="color:#6B48A8">Mi</strong>) y abajo la grave (<strong style="color:#2F4F8F">Sol</strong>). El dibujo amplía la 1.ª posición (tercio superior del mástil).</div></div>
          <div class="truco"><div class="truco-titulo">⭕ Dedo y cejilla</div><div class="truco-cuerpo">El círculo de color dice el <strong>dedo (1–4)</strong>. Círculo blanco con <strong>0</strong> en la cejilla: cuerda al aire.</div></div>
          <div class="truco"><div class="truco-titulo">📏 Cintas C1–C4</div><div class="truco-cuerpo">Guías en el 1.er tercio (en La: <strong>Si4, Do♯5, Re5, Mi5</strong>). Para Do o Fa natural: 2.º dedo atrás entre C1 y C2.</div></div>
          <div class="truco"><div class="truco-titulo">🖐️ 4.º dedo = al aire</div><div class="truco-cuerpo">El 4.º dedo (<strong>C4</strong>, a ⅓ de la cuerda) en Sol, Re y La suena igual que la cuerda siguiente al aire.</div></div>
          <div class="truco"><div class="truco-titulo">⚠ A confirmar con la profe</div><div class="truco-cuerpo">${pendientes.join(', ')}.</div></div>
        </div>
      </div>
    </aside>`;

    if (estado.ordenLaminas === 'octavas') {
      const porOctava = (o) => DV.NOTAS.filter((n) => n.octava === o).map((n) => tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] })).join('');
      const alternativas = DV.NOTAS.flatMap((n) => n.digitaciones.slice(1).map((d) => tarjeta(n, { modo: 'lamina', dig: d })));
      const ejemplo = `<aside class="leyenda-ejemplo trucos-lamina" style="grid-column: 4 / -1">
        <div class="trucos-cabecera"><h4>1.ª posición</h4><span class="trucos-chip">⅓ cuerda</span></div>
        <div class="leyenda-dibujo leyenda-proporcion">
          ${F.violinProporcion()}
          <p class="leyenda-nota-cintas"><strong>Pegar cintas con el Afinador (cuerda La):</strong> C1 Si4 · C2 Do♯5 · C3 Re5 · C4 Mi5</p>
        </div>
      </aside>`;
      const trucosGraves = `<aside class="leyenda trucos-lamina">
        <div class="trucos-cabecera"><h4>Truquitos de la octava grave</h4><span class="trucos-chip">Cuerda Sol</span></div>
        <div class="leyenda-cuerpo">
          <div class="trucos-rejilla">
            <div class="truco"><div class="truco-titulo">🎻 La cuerda más gruesa</div><div class="truco-cuerpo">Toda la octava 3 (<strong>Sol3 a Si3</strong>) vive en la <strong>cuerda Sol (IV)</strong>.</div></div>
            <div class="truco"><div class="truco-titulo">🎼 Líneas abajo</div><div class="truco-cuerpo"><strong>Sol3</strong> cuelga debajo de dos líneas adicionales: ¡es la nota más grave del violín!</div></div>
            <div class="truco"><div class="truco-titulo">📏 Cintas C1 y C2</div><div class="truco-cuerpo">En esta octava caen <strong>La3</strong> (cinta C1) y <strong>Si3</strong> (cinta C2).</div></div>
            <div class="truco"><div class="truco-titulo">🎵 Arco firme</div><div class="truco-cuerpo">La cuerda Sol es más gruesa: lleva el codo derecho un poco más alto y pasa el arco con peso suave.</div></div>
            <div class="truco"><div class="truco-titulo">🔗 Hacia la octava 4</div><div class="truco-cuerpo">Con el 3.er dedo llegas a <strong>Do4</strong>, y el 4.º dedo ya iguala la cuerda <strong>Re4</strong> al aire.</div></div>
          </div>
        </div>
      </aside>`;
      $('#laminas').innerHTML =
        hoja(1, 'Octava 3 · grave', 'De Sol3 a Si3 (cuerda Sol)', porOctava(3) + trucosGraves, '', miniViolin) +
        hoja(2, 'Octava 4 · media', 'De Do4 a Si4 (cuerdas Sol, Re y La)', porOctava(4), '', miniViolin) +
        hoja(3, 'Octava 5 · aguda', 'De Do5 a Si5 (cuerdas La y Mi)', porOctava(5), '', miniViolin) +
        hoja(4, 'Alternativas y guía', 'Los tres 4.º dedo (Re4, La4, Mi5) y los enarmónicos de semitono 6', alternativas.join('') + ejemplo + leyendaViolin, '', miniViolin);
      return;
    }

    // Por cuerdas (4 hojas): cada cuerda muestra sus 8 notas (del 0 al aire hasta el 4.º dedo, +7 semitonos).
    const sheets = DV.CUERDAS_GRAVE_A_AGUDO.map((cid, idx) => {
      const c = DV.CUERDAS[cid];
      const notasDeCuerda = [];
      for (let st = 0; st <= 7; st++) {
        const midi = c.midi + st;
        const nota = DV.NOTAS.find((n) => n.midi === midi);
        const dig = nota && nota.digitaciones.find((d) => d.cuerda === cid && d.semitono === st);
        if (nota && dig) notasDeCuerda.push({ nota, dig });
      }
      const tarjetasHtml = notasDeCuerda.map(({ nota, dig }) => tarjeta(nota, { modo: 'lamina', dig })).join('');
      const enCinta = DV.CINTAS.map((st, k) => {
        const par = notasDeCuerda[st];
        return `<strong>C${k + 1}:</strong> ${par.nota.nombre}`;
      }).join(' · ');
      const sigCuerda = DV.CUERDAS[DV.CUERDAS_GRAVE_A_AGUDO[idx + 1]];
      const pie = idx === 3 ? leyendaViolin : `<aside class="leyenda trucos-lamina">
        <div class="trucos-cabecera"><h4>Truquitos de la cuerda ${c.nombre} (${c.numero})</h4><span class="trucos-chip">1.ª posición</span></div>
        <div class="leyenda-cuerpo">
          <div class="trucos-rejilla">
            <div class="truco"><div class="truco-titulo">⭕ Cuerda al aire</div><div class="truco-cuerpo">Sin pisar suena <strong>${notasDeCuerda[0].nota.nombre}</strong>. Úsala para comprobar tu afinación.</div></div>
            <div class="truco"><div class="truco-titulo">📏 Las 4 cintas</div><div class="truco-cuerpo">${enCinta}.</div></div>
            <div class="truco"><div class="truco-titulo">🤏 Dedos pegados</div><div class="truco-cuerpo">Entre <strong>${notasDeCuerda[4].nota.nombre}</strong> (2.º alto) y <strong>${notasDeCuerda[5].nota.nombre}</strong> (3.º) hay medio tono: ¡van juntos!</div></div>
            <div class="truco"><div class="truco-titulo">🖐️ El 4.º dedo</div><div class="truco-cuerpo"><strong>${notasDeCuerda[7].nota.nombre}</strong> con el 4.º dedo suena igual que la cuerda <strong>${sigCuerda.nombre}</strong> al aire.</div></div>
            <div class="truco"><div class="truco-titulo">🎯 Oído atento</div><div class="truco-cuerpo">Si no suena igual que la cuerda ${sigCuerda.nombre} al aire, ajusta un poquito el 4.º dedo.</div></div>
          </div>
        </div>
      </aside>`;
      return hoja(
        idx + 1,
        `Cuerda ${c.nombre} (${c.numero})`,
        `De ${notasDeCuerda[0].nota.nombre} al aire hasta ${notasDeCuerda[7].nota.nombre} (4.º dedo)`,
        tarjetasHtml + pie,
        '',
        miniViolin
      );
    }).join('');
    $('#laminas').innerHTML = sheets;
  }

  function escalarLaminas() {
    document.querySelectorAll('.lamina-marco').forEach((m) => {
      const hojaEl = m.firstElementChild;
      const escala = Math.min(1, m.clientWidth / hojaEl.offsetWidth);
      hojaEl.style.transform = 'scale(' + escala + ')';
      m.style.height = (hojaEl.offsetHeight * escala) + 'px';
    });
  }
  window.addEventListener('resize', () => { if (vistaActual === 'laminas') escalarLaminas(); });
  window.addEventListener('beforeprint', () => { if (!$('#laminas').innerHTML) pintarLaminas(); });
  $('#imprimir').addEventListener('click', () => window.print());

  // ============================================================================
  // AYUDA (?) de cada pantalla (adaptada al instrumento activo)
  // ============================================================================
  const AYUDA = {
    notas: () => instrumentoActual === 'violin'
      ? `<p><strong>Para qué sirve:</strong> ver en qué cuerda y con qué dedo se toca cada nota del violín en 1.ª posición (Sol3–Si5) y practicar el paso de una a otra.</p>
        <div class="ayuda-esquema">
          <p class="ayuda-esquema-titulo"><strong>Dónde va la 1.ª posición (proporción real del violín)</strong></p>
          ${F.violinProporcion()}
          <p class="ayuda-esquema-pie">Cada tarjeta amplía sólo este primer tercio de la cuerda (por eso el diapasón acaba abierto a la derecha). Para <strong>pegar las 4 cintas</strong> en cualquier tamaño de violín (1/4, 1/2, 3/4, 4/4), usa el <strong>Afinador</strong> en la cuerda <strong>La</strong>: <strong>C1</strong> = Si4 · <strong>C2</strong> = Do♯5 · <strong>C3</strong> = Re5 (pegada a C2) · <strong>C4</strong> = Mi5 (a ⅓ exacto de la cuerda). <em>¿Por qué C2 va en Do♯ y no en Do?</em> Porque la mano empieza con los dedos 2 y 3 pegados (La mayor / Re mayor); para <strong>Do</strong> o <strong>Fa</strong> natural, echa el 2.º dedo atrás entre C1 y C2.</p>
        </div>
        <ul><li>Arriba en la cabecera puedes cambiar cuando quieras entre <strong>Flauta</strong> y <strong>Violín</strong>.</li>
        <li>Marca hasta 6 notas en las columnas (con una sola ya puedes practicar el bucle). <strong>Para empezar</strong> carga grupos de iniciación (las 4 cuerdas al aire, cuerda La, Estrellita…).</li>
        <li>En cada tarjeta, las líneas discontinuas <strong>C1–C4</strong> son las <strong>cintas guía</strong> y el <strong>círculo de color con número (1–4)</strong> es el <strong>dedo</strong> que pisa; <strong>0</strong> en la cejilla es cuerda al aire.</li>
        <li>En <strong>Re4, La4 y Mi5</strong> puedes elegir entre cuerda al aire (0) y 4.º dedo. En las notas del 6.º semitono (Do♯4, Sol♯4, Re♯5, La♯5), entre 3.er dedo alto y 4.º dedo bajo.</li>
        <li>🔊 <strong>Escuchar</strong> (o tocar el dibujo) hace sonar la nota con timbre de violín. <strong>Tapar los dedos</strong> esconde el diapasón para adivinarlo.</li>
        <li><strong>Empezar el bucle</strong>: cuenta un compás y recorre las notas indicando con <span class="pulsar">↓ verde</span> dónde va el dedo y con <span class="soltar">↑ morado</span> cuál se levanta.</li>
        <li>⚠ quiere decir que la alternativa espera el visto bueno de la profe.</li></ul>`
      : `<p><strong>Para qué sirve:</strong> ver cómo se toca cada nota y practicar el paso de una a otra.</p>
        <ul><li>Arriba en la cabecera puedes cambiar cuando quieras entre <strong>Flauta</strong> y <strong>Violín</strong>.</li>
        <li>Marca hasta 6 notas en las columnas (con una sola ya puedes practicar el bucle). Cada columna es una nota y los números, su octava.</li>
        <li>Cada tarjeta enseña la nota en el pentagrama y la flauta: <strong>azul</strong> mano izquierda, <strong>coral</strong> mano derecha; relleno = pulsada.</li>
        <li><strong>Para empezar</strong> elige de golpe un grupo de notas fácil.</li>
        <li>🔊 <strong>Escuchar</strong> (o tocar el dibujo) hace sonar la nota. ✕ la quita.</li>
        <li><strong>Tapar los dedos</strong>: la flauta se esconde para que pienses cómo se toca; tócala para comprobarlo y vuelve a tocar los dedos para taparla otra vez. <strong>Ocultar todas</strong> las tapa de golpe.</li>
        <li>En Si♭ y Fa♯ puedes elegir la digitación.</li>
        <li><strong>Empezar el bucle</strong>: primero cuenta un compás para prepararte; luego el metrónomo pasa por las notas en orden. La pantalla no se apaga mientras suena. La tarjeta que toca se ilumina y marca las llaves que cambian: <span class="pulsar">↓ verde, pulsar</span> y <span class="soltar">↑ morado, soltar</span>.</li>
        <li><strong>Tempo</strong>: arrastra la barra, o toca el número y escribe el que quieras.</li>
        <li><strong>Tarjetas</strong>: Medianas, Grandes o Enormes, para ver los dedos de lejos.</li>
        <li><strong>Ocultar las alteradas</strong>: quita del selector las notas con ♯ y ♭ cuando no las necesitas.</li>
        <li><strong>Solo el metrónomo</strong>: suenan los clics al tempo elegido, sin pasar por las notas. Úsalo para tocar a tu ritmo lo que quieras.</li>
        <li><strong>Flechas</strong>: elige qué cuentan. <strong>Hacia la siguiente</strong>: qué dedos mover para la nota que viene, para anticiparte. <strong>Desde la anterior</strong>: qué dedos acabas de mover para llegar a esta, para comprobarlo. Solo salen en la tarjeta que está sonando.</li>
        <li>⚠ quiere decir que las fuentes no coinciden: pregúntale a la profe.</li></ul>`,
    afinador: () => instrumentoActual === 'violin'
      ? `<p><strong>Para qué sirve:</strong> afinar las cuatro cuerdas del violín, comprobar cualquier nota de 1.ª posición (Sol3–Si5) y colocar las cintas guía.</p>
        <ul><li>Usa los botones <strong>Sol3, Re4, La4 y Mi5</strong> para oír cada cuerda al aire como referencia.</li>
        <li>Pulsa <strong>Encender el micrófono</strong> y dale permiso.</li>
        <li>Toca una nota: sale su nombre, la aguja dice si está baja (izquierda) o alta (derecha) y debajo aparece su tarjeta de violín. En el centro y verde, afinada.</li>
        <li><strong>Para pegar las 4 cintas</strong> en cualquier tamaño de violín: pisa la cuerda <strong>La</strong> hasta ver verde <strong>Si4</strong> (C1), <strong>Do♯5</strong> (C2), <strong>Re5</strong> (C3, pegada a C2) y <strong>Mi5</strong> (C4, a ⅓ de la cuerda).</li></ul>`
      : `<p><strong>Para qué sirve:</strong> saber si la nota está afinada.</p>
        <ul><li>Pulsa <strong>Encender el micrófono</strong> y dale permiso.</li>
        <li>Toca una nota: sale su nombre, y la aguja dice si está baja (izquierda) o alta (derecha). En el centro y verde, afinada.</li>
        <li>Debajo aparece la tarjeta de la nota que suena.</li></ul>`,
    largas: () => instrumentoActual === 'violin'
      ? `<p><strong>Para qué sirve:</strong> practicar arcos largos con sonido parejo y ver cuánto aguantas cada nota.</p>
        <ul><li>Elige la nota y el objetivo en segundos.</li>
        <li><strong>Empezar</strong>: tres clics para preparar el arco, una campanita y a tocar. Pulsa <strong>Parar</strong> al terminar el arco.</li>
        <li>Con <strong>Que lo mida el micrófono</strong>, el reloj empieza solo al sonar y para solo al callar.</li>
        <li>Las marcas de violín se guardan en este aparato.</li></ul>`
      : `<p><strong>Para qué sirve:</strong> practicar notas largas y ver cuánto aguantas.</p>
        <ul><li>Elige la nota y el objetivo en segundos.</li>
        <li><strong>Empezar</strong>: tres clics para respirar, una campanita y a soplar. Pulsa <strong>Parar</strong> al acabar el aire.</li>
        <li>Con <strong>Que lo mida el micrófono</strong>, el reloj empieza solo al sonar y para solo al callar.</li>
        <li>Se guarda tu mejor marca en cada nota.</li></ul>`,
    laminas: () => instrumentoActual === 'violin'
      ? `<p><strong>Para qué sirve:</strong> imprimir las 29 notas del violín en 1.ª posición en hojas A4 apaisadas.</p>
        <ul><li>Elige el <strong>orden</strong>: <strong>por cuerdas</strong> (cuatro hojas, una por cuerda de Sol a Mi con sus 8 notas y trucos) o <strong>por octavas</strong> (octavas 3, 4 y 5 más la hoja de alternativas y guía). Se recuerda para la próxima vez.</li>
        <li>Pulsa <strong>Imprimir las láminas</strong>. En el cuadro de impresión, elige orientación horizontal y sin márgenes si lo pregunta.</li></ul>`
      : `<p><strong>Para qué sirve:</strong> imprimir las 37 notas en hojas A4 apaisadas.</p>
        <ul><li>Elige el <strong>orden</strong>: <strong>por octavas</strong> (cuatro hojas, una por octava) o <strong>por notas</strong> (cinco hojas, como las de Gemini: cada columna es una nota con sus octavas de grave a agudo, para comparar Do4, Do5, Do6 y Do7 juntas, y truquitos en el hueco). Se recuerda para la próxima vez.</li>
        <li>Pulsa <strong>Imprimir las láminas</strong>. En el cuadro de impresión, elige orientación horizontal y sin márgenes si lo pregunta.</li>
        <li>La última lámina trae las alternativas de Si♭ y Fa♯ y cómo leer los dibujos (por octavas, también Do7).</li></ul>`
  };
  document.querySelectorAll('.abrir-ayuda').forEach((b) => b.addEventListener('click', () => {
    const entrada = AYUDA[vistaActual];
    $('#ayuda-texto').innerHTML = typeof entrada === 'function' ? entrada() : (entrada || '');
    $('#ayuda').showModal();
  }));

  // ============================================================================
  // Cambio de instrumento (Flauta ↔ Violín)
  // ============================================================================
  const escuchadoresInstrumento = [];

  function aplicarInstrumento() {
    const I = inst(), estado = est();
    document.title = I.titulo;
    $('#titulo-app').textContent = I.titulo;
    $('#subtitulo-app').textContent = I.subtitulo;
    $('#pie-fuentes').innerHTML = I.pieHtml;
    document.querySelectorAll('#selector-instrumento [data-instrumento]').forEach((b) => {
      if (b.dataset.instrumento === I.id) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });

    // Controles de Notas sincronizados al estado del instrumento activo.
    destapadas.clear();
    tamanoNotas.value = estado.tamano;
    $('#tarjetas').style.setProperty('--t-min', TAMANOS[estado.tamano]);
    sinAlteradas.checked = !!estado.sinAlteradas;
    tapar.checked = !!estado.tapar;
    ocultarTodas.hidden = !estado.tapar;
    flechas.querySelector('input[value="' + estado.flechas + '"]').checked = true;
    tempo.value = estado.tempo; $('#tempo-valor').value = estado.tempo;
    pulsos.value = String(estado.pulsos);
    conNota.checked = estado.conNota;
    conClic.checked = estado.conClic !== false;

    explicarFlechas();
    pintarGrupos();
    pintarSelector();
    pintarTarjetas();

    // Afinador, Notas largas y Láminas.
    $('#afinador-tarjeta').innerHTML = '';
    pintarAfinadorReferencias();
    poblarSelectorLargas();
    if (vistaActual === 'largas') pintarLarga();
    pintarControlesLaminas();
    if (vistaActual === 'laminas') pintarLaminas(); else $('#laminas').innerHTML = '';
  }

  function elegirInstrumento(nuevoId) {
    if (!INSTRUMENTOS[nuevoId] || nuevoId === instrumentoActual) return;
    pararBucle();
    pararSolo();
    apagarAfinador();
    pararLarga();
    instrumentoActual = nuevoId;
    try { localStorage.setItem(CLAVE_INST, nuevoId); } catch (e) { /* modo privado */ }
    aplicarInstrumento();
    escuchadoresInstrumento.forEach((fn) => fn(inst()));
  }
  $('#selector-instrumento').addEventListener('click', (e) => {
    const b = e.target.closest('[data-instrumento]');
    if (b) elegirInstrumento(b.dataset.instrumento);
  });

  // Lo que comparten Pasajes y Fundamentos.
  window.FlautaApp = {
    tarjeta,
    digitacion,
    cambiosEntre: (a, b) => inst().cambiosEntre(a, b),
    escapar,
    pantallaEncendida,
    enlazarTempo,
    instrumento: inst,
    alCambiarInstrumento(fn) { escuchadoresInstrumento.push(fn); },
    buscarNotaEnTodos(id) { return inst().datos.PORID[id] || DF.PORID[id] || DV.PORID[id] || null; },
    registrarVista(nombre, { entrar, salir, ayuda }) {
      if (entrar) alEntrar[nombre] = entrar;
      if (salir) alSalir[nombre] = salir;
      if (ayuda) AYUDA[nombre] = ayuda;
      if (location.hash === '#' + nombre && vistaActual !== nombre) mostrarVista(nombre);
    },
    usarMarcas(fuente) {
      marcasPerfil = fuente;
      if (vistaActual === 'largas' && !larga) pintarLarga();
    }
  };

  // ============================================================================
  // Arranque
  // ============================================================================
  aplicarInstrumento();
  const inicial = location.hash.replace('#', '');
  if (NOMBRES_VISTA[inicial] && inicial !== 'notas') mostrarVista(inicial);

  // Sin internet (PWA): sólo cuando se sirve por http(s); con doble clic no hay service worker.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Sin modo sin conexión:', e));
  }
})();
