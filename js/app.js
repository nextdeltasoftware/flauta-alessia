/*
 * La aplicación: cuatro pantallas (Notas, Afinador, Notas largas, Láminas) sobre una sola tabla
 * de datos (js/datos.js) y un solo pintor de tarjetas (tarjeta()), que usan todas, también la
 * impresión. Lo que se elige se guarda en el navegador (localStorage) para la próxima vez.
 */
(function () {
  'use strict';
  const D = window.FlautaDatos;
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const O = window.FlautaOido;
  const $ = (sel) => document.querySelector(sel);

  const MAX_NOTAS = 6; // el bucle funciona desde una sola nota (práctica de sonido)
  const CLAVE = 'flauta-alessia';

  // ---------------------------------------------------------------------------
  // Estado guardado. Lo que viene del navegador se valida contra la tabla: un id que ya no
  // existe se descarta en vez de romper la pantalla.
  // ---------------------------------------------------------------------------
  const estado = Object.assign(
    { seleccion: ['B4', 'A4', 'G4'], alternativa: {}, tempo: 60, pulsos: 4, conClic: true, conNota: true, tapar: false, sinAlteradas: false, tamano: 'mediano', marcas: {}, notaLarga: null, ordenLaminas: 'octavas', flechas: 'siguiente' },
    leerGuardado()
  );
  if (estado.ordenLaminas !== 'notas') estado.ordenLaminas = 'octavas';
  if (estado.flechas !== 'anterior') estado.flechas = 'siguiente';
  if (!['mediano', 'grande', 'enorme'].includes(estado.tamano)) estado.tamano = 'mediano';
  estado.seleccion = estado.seleccion.filter((id) => D.PORID[id]).slice(0, MAX_NOTAS);

  function leerGuardado() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; }
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* modo privado: sin memoria */ }
  }

  const fmtSeg = (s) => s.toFixed(1).replace('.', ',') + ' s';
  const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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

  // Digitación activa de una nota (la principal salvo que se haya elegido una alternativa).
  function digitacion(nota) {
    const id = estado.alternativa[nota.id];
    return nota.digitaciones.find((d) => d.id === id) || nota.digitaciones[0];
  }

  // Qué cambia de una digitación a la siguiente.
  // Nombre del registro de cada octava (Do4-Si4 grave … Do7 sobreaguda).
  const REGISTRO = { 4: 'grave', 5: 'media', 6: 'aguda', 7: 'sobreaguda' };

  function cambiosEntre(a, b) {
    return {
      baja: b.lista.filter((k) => !a.lista.includes(k)),
      levanta: a.lista.filter((k) => !b.lista.includes(k))
    };
  }

  // Pistas que se deducen de los datos (no se escriben a mano).
  function pistas(nota, dig) {
    const p = [];
    const gemela = D.NOTAS.find((n) => n !== nota && n.digitaciones[0].principal &&
      D.iguales(n.digitaciones[0].lista, dig.lista));
    if (gemela) p.push('Mismos dedos que ' + gemela.nombre + (gemela.octava < nota.octava ? ': sopla más rápido.' : ': sopla más suave.'));
    if (!dig.lista.includes('T') && !dig.lista.includes('BbT')) p.push('Sin pulgar.');
    if (dig.lista.length === 0) p.push('Todo al aire.');
    return p;
  }

  // ---------------------------------------------------------------------------
  // Tarjeta de una nota. modo: 'pantalla' (con sonido y alternativas), 'lamina' (impresión),
  // 'simple' (afinador y notas largas).
  // ---------------------------------------------------------------------------
  function tarjeta(nota, opciones) {
    // figura: { id, puntillo, nombre } en Pasajes, para que el pentagrama pinte la duración de la nota.
    const op = Object.assign({ modo: 'pantalla', dig: null, cambios: null, activa: false, indice: null, tapada: false, retapable: false, figura: null }, opciones);
    const dig = op.dig || digitacion(nota);
    const tema = ['cielo', 'lavanda', 'menta', 'melocoton'][nota.midi % 4];
    const aConfirmar = !dig.estado.confirmada;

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
        `<li><strong>${l.fuente}:</strong> ${l.llaves.length ? l.llaves.map((k) => D.LLAVES[k].corto).join(', ') : 'nada pulsado'}</li>`).join('');
      confirmar = op.modo === 'lamina'
        ? `<p class="sello-confirmar">⚠ A confirmar con la profe</p>`
        : `<details class="confirmar"><summary><span class="sello-confirmar">⚠ A confirmar con la profe</span></summary>
            <p>${escapar(dig.nota || 'Las fuentes no coinciden.')}</p><ul>${detalle}</ul></details>`;
    }

    const lista = pistas(nota, dig);
    const etiquetaFlauta = nota.nombreCompleto + ': ' + (dig.lista.length
      ? 'pulsa ' + dig.lista.map((k) => D.LLAVES[k].nombre).join(', ')
      : 'ninguna llave pulsada') + (op.cambios ? (estado.flechas === 'anterior' ? '. Desde la anterior, ' : '. Para la siguiente, ') + textoCambios(op.cambios) : '');

    const botones = op.modo === 'pantalla' ? `
      <div class="tarjeta-botones">
        <button type="button" class="boton escuchar" data-escuchar="${nota.id}" aria-label="Escuchar ${nota.nombreCompleto}">🔊 Escuchar</button>
        <button type="button" class="boton quitar" data-quitar="${nota.id}" aria-label="Quitar ${nota.nombreCompleto}">✕</button>
      </div>` : '';

    return `<article class="tarjeta tema-${tema}${op.activa ? ' activa' : ''}${aConfirmar ? ' pendiente' : ''}" data-nota="${nota.id}">
      <header class="tarjeta-cabecera">
        <h3 class="tarjeta-nombre">${nota.nombre}${nota.enarmonico ? ` <span class="enarmonico">· ${nota.enarmonico}</span>` : ''}</h3>
        <span class="octava octava-${nota.octava}">Octava ${nota.octava} · ${REGISTRO[nota.octava]}</span>
      </header>
      <div class="tarjeta-cuerpo"${op.modo === 'pantalla' ? ` data-escuchar="${nota.id}" title="Toca para escuchar"` : ''}>
        <div class="tarjeta-pentagrama">${F.pentagrama(nota.pentagrama, 'Pentagrama: ' + nota.nombreCompleto + (op.figura ? ', ' + op.figura.nombre : ''), op.figura)}</div>
        <div class="tarjeta-flauta">${op.tapada
          ? `<button type="button" class="tapa" data-destapar="${nota.id}">🙈 ¿Te la sabes?<br><small>Toca para ver los dedos</small></button>`
          : op.retapable
            ? `<button type="button" class="retapar" data-retapar="${nota.id}" aria-label="${etiquetaFlauta}. Toca para volver a ocultar" title="Toca para volver a ocultar">${F.flauta(dig.lista, { cambios: op.cambios, etiqueta: etiquetaFlauta })}</button>`
            : F.flauta(dig.lista, { cambios: op.cambios, etiqueta: etiquetaFlauta })}</div>
      </div>
      ${alternativas}
      ${lista.length ? `<p class="pistas">${lista.join(' ')}</p>` : ''}
      ${confirmar}
      ${botones}
    </article>`;
  }

  // En modo «anterior» se cuenta lo ya hecho, en pasado.
  function textoCambios(c) {
    const pasado = estado.flechas === 'anterior';
    const partes = [];
    if (c.levanta.length) partes.push((pasado ? 'levantaste ' : 'levanta ') + c.levanta.map((k) => D.LLAVES[k].corto).join(', ') + ' ↑');
    if (c.baja.length) partes.push((pasado ? 'bajaste ' : 'baja ') + c.baja.map((k) => D.LLAVES[k].corto).join(', ') + ' ↓');
    return partes.length ? partes.join(' · ') : (pasado ? 'no moviste ningún dedo' : 'no cambia ningún dedo');
  }

  // ---------------------------------------------------------------------------
  // Cabecera y pie: mascotas siempre fuera de la zona de las llaves.
  // ---------------------------------------------------------------------------
  $('#mascota-jirafa').innerHTML = F.JIRAFA;
  $('#mascota-caballito').innerHTML = F.UNICORNIO;
  $('#arcoiris').innerHTML = F.ARCOIRIS;
  $('#pie-caballito').innerHTML = F.PANDA_ROJO;
  $('#pie-jirafa').innerHTML = F.LEON_MARINO;
  $('#acceso-gemini-pdf').innerHTML = F.JIRAFA;
  $('#acceso-gemini-web').innerHTML = F.CABALLITO;

  // ---------------------------------------------------------------------------
  // Pestañas. Salir de una pantalla apaga lo que tenga en marcha (bucle, micrófono). Pasajes vive en
  // su propio fichero y se apunta con FlautaApp.registrarVista (abajo).
  // ---------------------------------------------------------------------------
  let vistaActual = 'notas';
  const alSalir = { notas: () => { pararBucle(); pararSolo(); }, afinador: () => apagarAfinador(), largas: () => pararLarga(), laminas: () => {} };
  const alEntrar = { laminas: () => pintarLaminas(), largas: () => pintarLarga() };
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
  // Cada pantalla pide y suelta lo suyo; la pantalla se suelta cuando nadie la pide.
  // Si el navegador no lo admite, no pasa nada: sólo se apagará como siempre.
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
  // Al volver a la app el navegador suelta el cerrojo: se pide otra vez si sigue haciendo falta.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && quienPide.size && !cerrojo) pantallaEncendida([...quienPide][0], true);
  });

  // ============================================================================
  // PANTALLA NOTAS
  // ============================================================================
  function pintarSelector() {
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
    pararBucle();
    if (c.checked && !estado.seleccion.includes(c.value)) estado.seleccion.push(c.value);
    if (!c.checked) estado.seleccion = estado.seleccion.filter((id) => id !== c.value);
    guardar();
    actualizarSelector();
    pintarTarjetas();
  });
  // Tamaño de las tarjetas: más grandes para verlas de lejos mientras se toca.
  const TAMANOS = { mediano: '330px', grande: '460px', enorme: '640px' };
  const tamanoNotas = $('#tamano-notas');
  tamanoNotas.value = estado.tamano;
  $('#tarjetas').style.setProperty('--t-min', TAMANOS[estado.tamano]);
  tamanoNotas.addEventListener('change', () => {
    estado.tamano = tamanoNotas.value; guardar();
    $('#tarjetas').style.setProperty('--t-min', TAMANOS[estado.tamano]);
  });
  const sinAlteradas = $('#sin-alteradas');
  sinAlteradas.checked = !!estado.sinAlteradas;
  sinAlteradas.addEventListener('change', () => { estado.sinAlteradas = sinAlteradas.checked; guardar(); pintarSelector(); });
  $('#ordenar').addEventListener('click', () => {
    pararBucle();
    estado.seleccion.sort((a, b) => D.PORID[a].midi - D.PORID[b].midi);
    guardar();
    pintarTarjetas();
  });
  // Flechas: hacia la siguiente o desde la anterior. La explicación cambia con la opción.
  const EXPLICA_FLECHAS = {
    siguiente: '<strong>Para prepararte.</strong> Mientras suena una nota, las flechas te dicen qué dedos mover para la que viene: <strong class="pulsar">↓ verde</strong> baja el dedo, <strong class="soltar">↑ morado</strong> levántalo. Así te anticipas y llegas a tiempo.',
    anterior: '<strong>Para entender el paso.</strong> Las flechas enseñan qué dedos acabas de mover para llegar a esta nota desde la anterior: <strong class="pulsar">↓ verde</strong> bajaste el dedo, <strong class="soltar">↑ morado</strong> lo levantaste. Así compruebas que lo hiciste bien.'
  };
  const flechas = $('#flechas');
  const explicarFlechas = () => { $('#flechas-explica').innerHTML = EXPLICA_FLECHAS[estado.flechas]; };
  flechas.querySelector('input[value="' + estado.flechas + '"]').checked = true;
  explicarFlechas();
  flechas.addEventListener('change', (e) => {
    estado.flechas = e.target.value;
    guardar();
    explicarFlechas();
    pintarTarjetas();
  });

  const tapar = $('#tapar');
  tapar.checked = estado.tapar;
  const ocultarTodas = $('#ocultar-todas');
  ocultarTodas.hidden = !estado.tapar;
  tapar.addEventListener('change', () => {
    estado.tapar = tapar.checked;
    ocultarTodas.hidden = !estado.tapar;
    destapadas.clear();
    guardar();
    pintarTarjetas();
  });
  ocultarTodas.addEventListener('click', () => {
    destapadas.clear();
    pintarTarjetas();
  });
  document.querySelectorAll('[data-grupo]').forEach((b) => b.addEventListener('click', () => {
    pararBucle();
    estado.seleccion = b.dataset.grupo.split(' ');
    destapadas.clear();
    guardar();
    actualizarSelector();
    pintarTarjetas();
  }));

  $('#limpiar').addEventListener('click', () => {
    pararBucle();
    estado.seleccion = [];
    guardar();
    actualizarSelector();
    pintarTarjetas();
  });

  // Tarjetas. En el bucle, la activa enseña qué llaves cambian hacia la siguiente.
  let activa = null;
  const destapadas = new Set();
  function pintarTarjetas() {
    const notas = estado.seleccion.map((id) => D.PORID[id]);
    $('#tarjetas').innerHTML = notas.map((nota, i) => {
      let cambios = null;
      // Las flechas miran a la nota siguiente (qué hacer ahora) o a la anterior (qué acabas de hacer).
      if (activa === i && notas.length > 1) {
        cambios = estado.flechas === 'anterior'
          ? cambiosEntre(digitacion(notas[(i - 1 + notas.length) % notas.length]), digitacion(nota))
          : cambiosEntre(digitacion(nota), digitacion(notas[(i + 1) % notas.length]));
      }
      const tapada = estado.tapar && !metronomo && !destapadas.has(nota.id);
      // Destapada con «¿te la sabes?» puesto: tocar los dedos los vuelve a tapar.
      const retapable = estado.tapar && !metronomo && destapadas.has(nota.id);
      return tarjeta(nota, { activa: activa === i, cambios, indice: i, tapada, retapable });
    }).join('');
  }

  $('#tarjetas').addEventListener('click', (e) => {
    const destapar = e.target.closest('[data-destapar]');
    if (destapar) {
      destapadas.add(destapar.dataset.destapar);
      pintarTarjetas();
      const flauta = document.querySelector(`.tarjeta[data-nota="${destapar.dataset.destapar}"] .flauta`);
      if (flauta) { flauta.setAttribute('tabindex', '-1'); flauta.focus(); }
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
      const nota = D.PORID[escuchar.dataset.escuchar];
      S.tocarNota(nota.frecuencia, 1.6);
      return;
    }
    const quitar = e.target.closest('[data-quitar]');
    if (quitar) {
      pararBucle();
      estado.seleccion = estado.seleccion.filter((id) => id !== quitar.dataset.quitar);
      guardar();
      actualizarSelector();
      pintarTarjetas();
    }
  });
  $('#tarjetas').addEventListener('change', (e) => {
    const r = e.target;
    if (r.type !== 'radio') return;
    estado.alternativa[r.dataset.nota] = r.value;
    guardar();
    pintarTarjetas();
    const vuelta = document.querySelector(`input[name="alt-${r.dataset.nota}"][value="${r.value}"]`);
    if (vuelta) vuelta.focus();
  });

  // --------------------------- Bucle con metrónomo ---------------------------
  let metronomo = null;
  const tempo = $('#tempo'), pulsos = $('#pulsos'), conNota = $('#con-nota'), conClic = $('#con-clic');
  tempo.value = estado.tempo; $('#tempo-valor').value = estado.tempo;
  pulsos.value = String(estado.pulsos);
  conNota.checked = estado.conNota;
  conClic.checked = estado.conClic !== false;

  function ajustesBucle() {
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
    const notas = estado.seleccion.map((id) => D.PORID[id]);
    if (notas.length < 1) return;
    metronomo = new S.Metronomo({
      tempo: estado.tempo, pulsosPorNota: estado.pulsos, numNotas: notas.length, conNota: estado.conNota, conClic: estado.conClic,
      frecuencias: notas.map((n) => n.frecuencia),
      cuenta: estado.pulsos,
      alPulso(indice, pulso) {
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
            ? `<span>De <strong>${ant.nombre}</strong> a <strong>${nota.nombre}</strong>: ${textoCambios(cambiosEntre(digitacion(ant), digitacion(nota)))}</span>`
            : `<span>Ahora <strong>${nota.nombre}</strong> → siguiente <strong>${sig.nombre}</strong>: ${textoCambios(cambiosEntre(digitacion(nota), digitacion(sig)))}</span>`}`;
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

  // Solo el metrónomo: clics al tempo, sin recorrer notas (acento al empezar cada grupo de pulsos).
  // Reutiliza el mismo Metronomo con una sola nota muda; bucle y metrónomo solo se excluyen.
  let soloMetro = null;
  function empezarSolo() {
    pararBucle();
    soloMetro = new S.Metronomo({
      tempo: estado.tempo, pulsosPorNota: estado.pulsos, numNotas: 1, conNota: false, conClic: true,
      frecuencias: [0], cuenta: 0,
      alPulso(_, pulso) {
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

  async function encenderAfinador() {
    botonAfinador.disabled = true;
    botonAfinador.textContent = 'Abriendo el micrófono…';
    $('#afinador-error').textContent = '';
    try {
      let ultimaNota = null;
      escuchaAfinador = await O.escuchar((l) => {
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
          $('#afinador-tarjeta').innerHTML = '<p class="explicacion">Esa nota está fuera de Do4–Do7.</p>';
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
  // NOTAS LARGAS
  // ============================================================================
  const selNota = $('#largas-nota'), objetivo = $('#largas-objetivo'), usarMicro = $('#largas-micro');
  selNota.innerHTML = D.NOTAS.map((n) => `<option value="${n.id}">${n.nombreCompleto}</option>`).join('');
  objetivo.value = estado.objetivoLarga || 8;
  usarMicro.checked = Boolean(estado.microLarga);

  function notaLarga() {
    return D.PORID[estado.notaLarga] || D.PORID[estado.seleccion[0]] || D.PORID.G4;
  }
  // Marcas: las del perfil elegido en Pasajes si hay uno (se ven desde cualquier aparato); si no, las
  // de este navegador. La pantalla Pasajes enchufa el perfil con FlautaApp.usarMarcas().
  let marcasPerfil = null;
  const leerMarca = (id) => (marcasPerfil ? marcasPerfil.leer(id) : estado.marcas[id]);
  const deQuien = () => (marcasPerfil ? ' (' + marcasPerfil.nombre + ')' : '');
  function ponerMarca(id, seg) {
    if (marcasPerfil) marcasPerfil.poner(id, seg);
    else { estado.marcas[id] = seg; guardar(); }
  }
  function pintarLarga() {
    const nota = notaLarga();
    selNota.value = nota.id;
    $('#largas-objetivo-valor').textContent = objetivo.value + ' s';
    $('#largas-tarjeta').innerHTML = tarjeta(nota, { modo: 'simple' });
    const marca = leerMarca(nota.id);
    $('#largas-marca').textContent = marca ? 'Tu mejor marca en ' + nota.nombre + deQuien() + ': ' + fmtSeg(marca) : 'Todavía no hay marca en ' + nota.nombre + deQuien() + '.';
  }
  selNota.addEventListener('change', () => { pararLarga(); estado.notaLarga = selNota.value; guardar(); pintarLarga(); });
  objetivo.addEventListener('input', () => { estado.objetivoLarga = Number(objetivo.value); guardar(); $('#largas-objetivo-valor').textContent = objetivo.value + ' s'; });
  usarMicro.addEventListener('change', () => { pararLarga(); estado.microLarga = usarMicro.checked; guardar(); });
  $('#largas-escuchar').addEventListener('click', () => S.tocarNota(notaLarga().frecuencia, 2.5));

  const CIRCUNFERENCIA = 2 * Math.PI * 52;
  const anillo = $('#largas-anillo');
  anillo.style.strokeDasharray = CIRCUNFERENCIA;

  let larga = null; // { fase, inicio, reloj, escucha, ultimoSonido, conseguido }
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
    $('#largas-error').textContent = '';
    larga = { fase: 'respira', conseguido: false };
    pantallaEncendida('largas', true);
    $('#largas-boton').textContent = '■ Parar';
    dibujarTiempo(0);
    // Tres pulsos para respirar, luego campana y a soplar.
    const c = S.contexto();
    for (let i = 0; i < 3; i++) S.clic(c.currentTime + 0.05 + i * 1, i === 0);
    let cuenta = 3;
    ponerFase('Respira hondo… 3', 'respira');
    larga.reloj = setInterval(() => {
      cuenta--;
      if (cuenta > 0) { ponerFase('Respira hondo… ' + cuenta, 'respira'); return; }
      clearInterval(larga.reloj);
      if (usarMicro.checked) esperarSonido(); else soplar();
    }, 1000);
  }

  function soplar() {
    S.campana();
    larga.fase = 'sopla';
    larga.inicio = performance.now();
    ponerFase('¡Sopla!', 'sopla');
    larga.reloj = setInterval(() => dibujarTiempo((performance.now() - larga.inicio) / 1000), 100);
  }

  // Con micrófono: el reloj corre mientras suena y para solo tras medio segundo de silencio.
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
      if (larga && larga.fase === 'espera') ponerFase('¡Sopla cuando quieras!', 'respira');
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
  // LÁMINAS (impresión): misma tarjeta, cuatro hojas A4 apaisadas.
  // ============================================================================
  // El elenco de Alessia se reparte: cada lámina lleva su pareja en la cabecera, y los truquitos otro.
  const ELENCO = [F.JIRAFA, F.CABALLITO, F.UNICORNIO, F.LEON_MARINO, F.PANDA_ROJO];
  const mascota = (i) => ELENCO[((i % ELENCO.length) + ELENCO.length) % ELENCO.length];

  function hoja(numero, titulo, subtitulo, contenido, claseRejilla = '') {
    return `<div class="lamina-marco"><section class="lamina" aria-label="Lámina ${numero}">
      <header class="lamina-cabecera">
        <div class="lamina-mascota">${mascota(numero * 2 - 2)}</div>
        <div class="lamina-titulos">
          <span class="lamina-numero">Lámina ${numero}</span>
          <h3>${titulo}</h3>
          <p>${subtitulo}</p>
        </div>
        <div class="lamina-leyenda-mini">
          <span class="punto-mano mi"></span> Mano izquierda <span class="punto-mano md"></span> Mano derecha
        </div>
        <div class="lamina-mascota">${mascota(numero * 2 - 1)}</div>
      </header>
      <div class="lamina-rejilla ${claseRejilla}">${contenido}</div>
    </section></div>`;
  }

  function pintarLaminas() {
    const porOctava = (o) => D.NOTAS.filter((n) => n.octava === o).map((n) => tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] })).join('');
    const alternativas = D.NOTAS.flatMap((n) => n.digitaciones.slice(1).map((d) => tarjeta(n, { modo: 'lamina', dig: d })));
    const pendientes = [];
    D.NOTAS.forEach((n) => n.digitaciones.forEach((d) => { if (!d.estado.confirmada) pendientes.push(n.nombre + (d.etiqueta ? ' (' + d.etiqueta + ')' : '')); }));
    // El dibujo de ejemplo ocupa los huecos que dejan las tarjetas en la segunda fila (la rejilla es de
    // 4 × 3 y la tercera es la leyenda), y así la leyenda tiene la fila entera para las explicaciones.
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
      ? hojasPorNota(alternativas, ejemplo(alternativas.length) + leyenda)
      : hoja(1, 'Octava 4 · grave', 'De Do4 a Si4', porOctava(4)) +
        hoja(2, 'Octava 5 · media', 'De Do5 a Si5', porOctava(5)) +
        hoja(3, 'Octava 6 · aguda', 'De Do6 a Si6', porOctava(6)) +
        hoja(4, 'Do7 y alternativas', 'La nota más aguda, los tres Si♭ y los dos Fa♯', porOctava(7) + alternativas.join('') + ejemplo(alternativas.length + 1) + leyenda);
    escalarLaminas();
  }

  // Por notas, como las láminas de Gemini: tres notas por hoja, cada una en su columna, con sus octavas
  // de arriba (grave) abajo (aguda). La cuarta fila lleva Do7 en la hoja del Do y, en el hueco que queda,
  // truquitos sacados de la propia tabla (dedos gemelos entre octavas, notas sin pulgar), no escritos a mano.
  function hojasPorNota(alternativas, leyenda) {
    let html = '';
    for (let i = 0; i < D.FAMILIAS.length; i += 3) {
      const grupo = D.FAMILIAS.slice(i, i + 3);
      const nota = (f, o) => D.NOTAS.find((x) => x.familia === f.id && x.octava === o);
      let celdas = '';
      [4, 5, 6].forEach((o) => grupo.forEach((f) => { const n = nota(f, o); celdas += tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] }); }));
      const do7 = grupo.map((f) => nota(f, 7)).filter(Boolean);
      do7.forEach((n) => { celdas += tarjeta(n, { modo: 'lamina', dig: n.digitaciones[0] }); });
      celdas += trucos(grupo, 3 - do7.length, mascota((i / 3) * 2 + 2));
      html += hoja(i / 3 + 1, grupo.map((f) => f.nombre + (f.enarmonico ? ' / ' + f.enarmonico : '')).join(' · '),
        'Cada columna, una nota · de arriba abajo, de grave a agudo', celdas, 'por-nota');
    }
    return html + hoja(D.FAMILIAS.length / 3 + 1, 'Alternativas', 'Los tres Si♭ y los dos Fa♯, y cómo leer los dibujos', alternativas.join('') + leyenda);
  }

  function trucos(grupo, columnas, animal) {
    const notas = D.NOTAS.filter((n) => grupo.some((f) => f.id === n.familia));
    const items = [];
    const gemelas = [];
    grupo.forEach((f) => {
      const suyas = notas.filter((n) => n.familia === f.id);
      for (let a = 0; a < suyas.length; a++) for (let b = a + 1; b < suyas.length; b++) {
        if (D.iguales(suyas[a].digitaciones[0].lista, suyas[b].digitaciones[0].lista)) gemelas.push(`<strong>${suyas[a].nombre} = ${suyas[b].nombre}</strong>`);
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


  document.querySelectorAll('input[name="orden-laminas"]').forEach((r) => {
    r.checked = r.value === estado.ordenLaminas;
    r.addEventListener('change', () => { estado.ordenLaminas = r.value; guardar(); pintarLaminas(); });
  });

  // En pantalla las hojas (297 × 210 mm) se encogen para caber; al imprimir van a tamaño real.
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
  // AYUDA (?) de cada pantalla
  // ============================================================================
  const AYUDA = {
    notas: `<p><strong>Para qué sirve:</strong> ver cómo se toca cada nota y practicar el paso de una a otra.</p>
      <ul><li>Marca hasta 6 notas en las columnas (con una sola ya puedes practicar el bucle). Cada columna es una nota y los números, su octava.</li>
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
    afinador: `<p><strong>Para qué sirve:</strong> saber si la nota está afinada.</p>
      <ul><li>Pulsa <strong>Encender el micrófono</strong> y dale permiso.</li>
      <li>Toca una nota: sale su nombre, y la aguja dice si está baja (izquierda) o alta (derecha). En el centro y verde, afinada.</li>
      <li>Debajo aparece la tarjeta de la nota que suena.</li></ul>`,
    largas: `<p><strong>Para qué sirve:</strong> practicar notas largas y ver cuánto aguantas.</p>
      <ul><li>Elige la nota y el objetivo en segundos.</li>
      <li><strong>Empezar</strong>: tres clics para respirar, una campanita y a soplar. Pulsa <strong>Parar</strong> al acabar el aire.</li>
      <li>Con <strong>Que lo mida el micrófono</strong>, el reloj empieza solo al sonar y para solo al callar.</li>
      <li>Se guarda tu mejor marca en cada nota.</li></ul>`,
    laminas: `<p><strong>Para qué sirve:</strong> imprimir las 37 notas en hojas A4 apaisadas.</p>
      <ul><li>Elige el <strong>orden</strong>: <strong>por octavas</strong> (cuatro hojas, una por octava) o <strong>por notas</strong> (cinco hojas, como las de Gemini: cada columna es una nota con sus octavas de grave a agudo, para comparar Do4, Do5, Do6 y Do7 juntas, y truquitos en el hueco). Se recuerda para la próxima vez.</li>
      <li>Pulsa <strong>Imprimir las láminas</strong>. En el cuadro de impresión, elige orientación horizontal y sin márgenes si lo pregunta.</li>
      <li>La última lámina trae las alternativas de Si♭ y Fa♯ y cómo leer los dibujos (por octavas, también Do7).</li></ul>`
  };
  document.querySelectorAll('.abrir-ayuda').forEach((b) => b.addEventListener('click', () => {
    $('#ayuda-texto').innerHTML = AYUDA[vistaActual] || '';
    $('#ayuda').showModal();
  }));

  // Lo que necesita la pantalla Pasajes (js/pantalla-pasajes.js), que vive en su propio fichero pero
  // pinta las mismas tarjetas y comparte el menú, la ayuda y el cerrojo de la pantalla.
  window.FlautaApp = {
    tarjeta, digitacion, cambiosEntre, escapar, pantallaEncendida, enlazarTempo,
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
  pintarSelector();
  pintarTarjetas();
  const inicial = location.hash.replace('#', '');
  if (NOMBRES_VISTA[inicial] && inicial !== 'notas') mostrarVista(inicial);

  // Sin internet (PWA): sólo cuando se sirve por http(s); con doble clic no hay service worker.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Sin modo sin conexión:', e));
  }
})();
