/*
 * Pantalla Pasajes: perfil → canción → pasaje, y el pasaje como fila de notas y silencios con su figura
 * y su puntillo, que suena en bucle con compases de espera.
 *
 * - Todo lo del perfil (canciones, pasajes, marcas de notas largas) vive en la nube (js/nube.js), y la
 *   pantalla se pinta SIEMPRE desde lo que la nube devuelve al escuchar el perfil: escribir no pinta
 *   nada por su cuenta. Firestore avisa al momento con lo escrito en este aparato, así que no hay
 *   espera, y hay una sola verdad que pintar.
 * - Lo que es de este aparato (perfil, canción y pasaje elegidos, figura del teclado) se guarda en el
 *   navegador, como el resto de la web.
 * - El ritmo (duraciones, compases, la vuelta del bucle) lo calcula js/pasajes.js; aquí no se suma nada.
 */
(function () {
  'use strict';
  const F = window.FlautaDibujos;
  const S = window.FlautaSonido;
  const P = window.FlautaPasajes;
  const A = window.FlautaApp;
  const $ = (sel) => document.querySelector(sel);
  const esc = A.escapar;
  const inst = () => A.instrumento();

  // --------------------------- Lo que es de este aparato ---------------------------
  const CLAVE = 'flauta-alessia-pasajes';
  const local = Object.assign({ perfil: null, nombrePerfil: '', cancion: null, pasaje: null, figura: 'negra', puntillo: false, sinAlteradas: false, tamano: 'grande' }, leer());
  if (!['mediano', 'grande', 'enorme'].includes(local.tamano)) local.tamano = 'grande';
  if (!P.PORFIGURA[local.figura]) local.figura = 'negra';
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function guardarLocal() { try { localStorage.setItem(CLAVE, JSON.stringify(local)); } catch (e) { /* modo privado */ } }

  // --------------------------- Lo que llega de la nube ---------------------------
  // nube: null mientras carga la librería; estadoNube: 'cargando' | 'lista' | 'fallo'.
  let nube = null, estadoNube = 'cargando';
  // perfiles: null = todavía no se sabe (o no se pudo leer); [] = se leyó y no hay ninguno.
  let perfiles = null, perfilesDesdeCopia = false, errorPerfiles = null;
  // datos: el documento del perfil elegido; null hasta que llega. meta: si hay cambios sin subir.
  let datos = null, meta = { pendiente: false, desdeCopia: false }, errorPerfil = null, dejarDeEscuchar = null;
  let ultimoJson = '';

  const ID_MARCA = (id) => id.replace('#', 's'); // «#» no va bien en una ruta de campo

  function cancionesOrdenadas() {
    return Object.entries((datos && datos.canciones) || {})
      .filter(([, c]) => c && typeof c.nombre === 'string')
      .map(([id, c]) => ({ id, nombre: c.nombre, creado: c.creado || 0, pasajes: c.pasajes || {} }))
      .sort((a, b) => a.creado - b.creado || a.nombre.localeCompare(b.nombre, 'es'));
  }
  function pasajesOrdenados(cancion) {
    return Object.entries(cancion ? cancion.pasajes : {})
      .filter(([, p]) => p && typeof p.nombre === 'string')
      .map(([id, p]) => ({ id, nombre: p.nombre, creado: p.creado || 0 }))
      .sort((a, b) => a.creado - b.creado || a.nombre.localeCompare(b.nombre, 'es'));
  }
  const cancionActual = () => cancionesOrdenadas().find((c) => c.id === local.cancion) || null;
  function pasajeActual() {
    const c = cancionActual();
    const crudo = c && c.pasajes[local.pasaje];
    // Valida contra la unión de instrumentos para no perder jamás notas del otro instrumento al cambiar.
    return crudo ? P.limpiarPasaje(crudo, (id) => !!A.buscarNotaEnTodos(id)) : null;
  }
  const rutaPasaje = () => 'canciones.' + local.cancion + '.pasajes.' + local.pasaje;

  // Escribir: la pantalla no se pinta aquí, se pinta cuando la nube devuelve el cambio (arriba).
  function escribir(campos) {
    if (!nube || !local.perfil) return;
    nube.escribir(local.perfil, campos).catch((e) => {
      ponerNube('⚠ No se pudo guardar (' + (e.code || e.message) + '). Lo último no se ha quedado.', 'mal');
    });
  }

  // ============================== PERFILES ==============================
  const selPerfil = $('#pj-perfil');

  function ponerNube(texto, clase) {
    const n = $('#pj-nube');
    n.textContent = texto;
    n.className = 'pj-nube' + (clase ? ' ' + clase : '');
  }

  // Estado de la nube en una línea. Distingue «sin perfiles» de «no se pudo saber» (regla de interfaz).
  function pintarEstadoNube() {
    if (estadoNube === 'cargando') return ponerNube('Conectando con la nube…', 'espera');
    if (estadoNube === 'fallo') return ponerNube('⚠ No se pudo cargar la nube. Hace falta abrir la web con internet al menos una vez.', 'mal');
    if (errorPerfil) return ponerNube('⚠ No se pudo leer este perfil (' + errorPerfil + ').', 'mal');
    if (errorPerfiles && !local.perfil) return ponerNube('⚠ No se pudo leer la lista de perfiles (' + errorPerfiles + ').', 'mal');
    if (!local.perfil) return ponerNube(perfilesDesdeCopia ? 'Sin internet: la lista es la guardada en este aparato y puede faltar alguno.' : '', '');
    if (!datos) return ponerNube('Leyendo el perfil…', 'espera');
    if (meta.pendiente) return ponerNube('⏳ Guardado en este aparato; se sube a la nube al volver internet.', 'espera');
    if (meta.desdeCopia) return ponerNube('Sin internet: lo que ves es lo último guardado en este aparato.', 'espera');
    return ponerNube('☁️ Guardado en la nube.', 'bien');
  }

  function pintarPerfiles() {
    const opciones = ['<option value="">— Elige tu perfil —</option>'];
    const lista = (perfiles || []).slice();
    // El perfil elegido sale aunque la lista no se haya podido leer: su nombre se recuerda aquí.
    if (local.perfil && !lista.some((p) => p.id === local.perfil)) lista.push({ id: local.perfil, nombre: local.nombrePerfil || 'Mi perfil' });
    lista.forEach((p) => opciones.push(`<option value="${esc(p.id)}">${esc(p.nombre)}</option>`));
    selPerfil.innerHTML = opciones.join('');
    selPerfil.value = local.perfil || '';
    selPerfil.disabled = !nube;
    $('#pj-perfil-nuevo').disabled = !nube;
  }

  async function cargarPerfiles() {
    if (!nube) return;
    try {
      const r = await nube.listarPerfiles();
      perfiles = r.lista; perfilesDesdeCopia = r.desdeCopia; errorPerfiles = null;
    } catch (e) {
      perfiles = null; errorPerfiles = e.code || e.message;
    }
    pintarPerfiles();
    pintarEstadoNube();
    pintarElegir();
  }

  function elegirPerfil(id, nombre) {
    pararBucle();
    if (dejarDeEscuchar) { dejarDeEscuchar(); dejarDeEscuchar = null; }
    if (id !== local.perfil) { local.cancion = null; local.pasaje = null; }
    local.perfil = id || null;
    local.nombrePerfil = id ? nombre : '';
    guardarLocal();
    datos = null; errorPerfil = null; ultimoJson = '';
    A.usarMarcas(null);
    if (id && nube) {
      dejarDeEscuchar = nube.escuchar(id, alLlegarPerfil, (e) => { errorPerfil = e.code || e.message; pintarTodo(); });
      // Las marcas de Notas largas pasan a ser las del perfil.
      A.usarMarcas({
        nombre,
        leer: (nota) => datos && datos.marcas && datos.marcas[ID_MARCA(nota)],
        poner: (nota, seg) => escribir({ ['marcas.' + ID_MARCA(nota)]: seg })
      });
    }
    pintarTodo();
  }

  function alLlegarPerfil(d, m) {
    meta = m;
    errorPerfil = null;
    if (d === null) {
      // El perfil no existe en la nube (borrado a mano en la consola, por ejemplo): se suelta.
      if (!m.desdeCopia) { elegirPerfil(null, ''); cargarPerfiles(); }
      return;
    }
    const json = JSON.stringify(d);
    if (json === ultimoJson) { pintarEstadoNube(); return; } // sólo cambió si está subido o no
    ultimoJson = json;
    datos = d;
    if (typeof d.nombre === 'string' && d.nombre !== local.nombrePerfil) { local.nombrePerfil = d.nombre; guardarLocal(); }
    pintarTodo();
  }

  selPerfil.addEventListener('change', () => {
    const op = selPerfil.selectedOptions[0];
    elegirPerfil(selPerfil.value, op ? op.textContent : '');
  });

  $('#pj-perfil-nuevo').addEventListener('click', () => {
    const nombre = pedirNombre('Nombre del perfil nuevo (por ejemplo, Bambi):', '', 30);
    if (!nombre) return;
    const ya = (perfiles || []).find((p) => p.nombre.toLowerCase() === nombre.toLowerCase());
    if (ya) { alert('Ya hay un perfil que se llama «' + ya.nombre + '». Lo dejo elegido.'); elegirPerfil(ya.id, ya.nombre); return; }
    const id = P.nuevoId();
    perfiles = (perfiles || []).concat({ id, nombre }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    nube.crearPerfil(id, nombre).catch((e) => { errorPerfil = e.code || e.message; pintarEstadoNube(); });
    elegirPerfil(id, nombre);
  });

  function pedirNombre(pregunta, actual, max) {
    const r = prompt(pregunta, actual || '');
    if (r === null) return null;
    const limpio = r.trim().replace(/\s+/g, ' ').slice(0, max);
    return limpio || null;
  }

  // ============================== CANCIONES Y PASAJES ==============================
  const selCancion = $('#pj-cancion'), selPasaje = $('#pj-pasaje');

  function pintarElegir() {
    const hayPerfil = !!(local.perfil && datos);
    $('#pj-fila-cancion').hidden = !hayPerfil;
    const canciones = hayPerfil ? cancionesOrdenadas() : [];
    // Si lo elegido ya no existe (se borró en otro aparato), se elige lo primero que haya.
    if (hayPerfil && !canciones.some((c) => c.id === local.cancion)) { local.cancion = canciones.length ? canciones[0].id : null; local.pasaje = null; guardarLocal(); }
    selCancion.innerHTML = canciones.length
      ? canciones.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')
      : '<option value="">— todavía no hay canciones —</option>';
    selCancion.value = local.cancion || '';
    selCancion.disabled = !canciones.length;
    $('#pj-cancion-renombrar').disabled = $('#pj-cancion-borrar').disabled = !local.cancion;

    const cancion = cancionActual();
    $('#pj-fila-pasaje').hidden = !cancion;
    const pasajes = pasajesOrdenados(cancion);
    if (cancion && !pasajes.some((p) => p.id === local.pasaje)) { local.pasaje = pasajes.length ? pasajes[0].id : null; guardarLocal(); }
    selPasaje.innerHTML = pasajes.length
      ? pasajes.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')
      : '<option value="">— todavía no hay pasajes —</option>';
    selPasaje.value = local.pasaje || '';
    selPasaje.disabled = !pasajes.length;
    $('#pj-pasaje-renombrar').disabled = $('#pj-pasaje-borrar').disabled = $('#pj-pasaje-duplicar').disabled = !local.pasaje;
    const pos = pasajes.findIndex((p) => p.id === local.pasaje);
    $('#pj-pasaje-subir').disabled = pos <= 0;
    $('#pj-pasaje-bajar').disabled = pos < 0 || pos >= pasajes.length - 1;

    let aviso = '';
    if (!local.perfil) aviso = estadoNube === 'lista' && !errorPerfiles ? 'Elige tu perfil o crea uno nuevo: lo que guardes en él se ve desde cualquier aparato.' : '';
    else if (hayPerfil && !canciones.length) aviso = 'Crea una canción (por ejemplo, «El tamborilero») para guardar en ella sus pasajes.';
    else if (cancion && !pasajes.length) aviso = 'Crea un pasaje de esta canción para empezar a escribirlo.';
    $('#pj-aviso').textContent = aviso;
  }

  selCancion.addEventListener('change', () => { pararBucle(); local.cancion = selCancion.value; local.pasaje = null; guardarLocal(); pintarTodo(); });
  selPasaje.addEventListener('change', () => { pararBucle(); local.pasaje = selPasaje.value; guardarLocal(); pintarTodo(); });

  $('#pj-cancion-nueva').addEventListener('click', () => {
    const nombre = pedirNombre('Nombre de la canción:', '', 40);
    if (!nombre) return;
    pararBucle();
    const c = P.nuevoId(), p = P.nuevoId();
    local.cancion = c; local.pasaje = p; guardarLocal();
    // Nace con un primer pasaje, para poder escribir sin otro paso.
    escribir({ ['canciones.' + c]: { nombre, creado: Date.now(), pasajes: { [p]: P.pasajeNuevo('Pasaje 1') } } });
  });
  $('#pj-cancion-renombrar').addEventListener('click', () => {
    const c = cancionActual();
    const nombre = c && pedirNombre('Nuevo nombre de la canción:', c.nombre, 40);
    if (nombre) escribir({ ['canciones.' + c.id + '.nombre']: nombre });
  });
  $('#pj-cancion-borrar').addEventListener('click', () => {
    const c = cancionActual();
    if (!c) return;
    const n = pasajesOrdenados(c).length;
    if (!confirm('¿Borrar la canción «' + c.nombre + '»' + (n ? ' y sus ' + n + ' pasaje' + (n === 1 ? '' : 's') : '') + '? No se puede deshacer.')) return;
    pararBucle();
    escribir({ ['canciones.' + c.id]: null });
  });
  $('#pj-pasaje-nuevo').addEventListener('click', () => {
    const c = cancionActual();
    if (!c) return;
    const nombre = pedirNombrePasaje(c, 'Nombre del pasaje:', 'Pasaje ' + (pasajesOrdenados(c).length + 1), null);
    if (!nombre) return;
    pararBucle();
    // Hereda compás, tempo y esperas del pasaje que estaba abierto: suelen ser los de la canción.
    const antes = pasajeActual();
    const nuevo = Object.assign(P.pasajeNuevo(nombre), antes ? { compas: antes.compas, tempo: antes.tempo, entrada: antes.entrada, entreVueltas: antes.entreVueltas } : {});
    const id = P.nuevoId();
    local.pasaje = id; guardarLocal();
    escribir({ ['canciones.' + c.id + '.pasajes.' + id]: nuevo });
  });
  $('#pj-pasaje-renombrar').addEventListener('click', () => {
    const p = pasajeActual();
    const nombre = p && pedirNombrePasaje(cancionActual(), 'Nuevo nombre del pasaje:', p.nombre, local.pasaje);
    if (nombre) escribir({ [rutaPasaje() + '.nombre']: nombre });
  });

  // Dentro de una canción dos pasajes no pueden llamarse igual (se confundirían en el desplegable).
  function pedirNombrePasaje(c, pregunta, sugerido, exceptoId) {
    for (;;) {
      const n = pedirNombre(pregunta, sugerido, 40);
      if (!n) return null;
      if (!pasajesOrdenados(c).some((p) => p.id !== exceptoId && p.nombre.toLowerCase() === n.toLowerCase())) return n;
      alert('Ya hay un pasaje que se llama «' + n + '» en esta canción. Elige otro nombre.');
      sugerido = n;
    }
  }
  // El orden de la lista es el campo «creado»: se reescribe para toda la canción, así nunca hay empates.
  function camposOrden(c, ids, salvo) {
    const campos = {};
    ids.forEach((id, i) => { if (id !== salvo) campos['canciones.' + c.id + '.pasajes.' + id + '.creado'] = i + 1; });
    return campos;
  }
  function moverPasaje(delta) {
    const c = cancionActual();
    if (!c) return;
    const ids = pasajesOrdenados(c).map((p) => p.id);
    const i = ids.indexOf(local.pasaje), j = i + delta;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    escribir(camposOrden(c, ids));
  }
  $('#pj-pasaje-subir').addEventListener('click', () => moverPasaje(-1));
  $('#pj-pasaje-bajar').addEventListener('click', () => moverPasaje(1));
  // Duplicar: para pasajes casi iguales. La copia queda justo debajo del original.
  $('#pj-pasaje-duplicar').addEventListener('click', () => {
    const c = cancionActual(), p = pasajeActual();
    if (!c || !p) return;
    const nombre = pedirNombrePasaje(c, 'Nombre de la copia de «' + p.nombre + '»:', p.nombre + ' (copia)', null);
    if (!nombre) return;
    pararBucle();
    const id = P.nuevoId();
    const ids = pasajesOrdenados(c).map((x) => x.id);
    ids.splice(ids.indexOf(local.pasaje) + 1, 0, id);
    const copia = Object.assign({}, p, { nombre, creado: ids.indexOf(id) + 1, eventos: p.eventos.map((e) => Object.assign({}, e)) });
    local.pasaje = id; guardarLocal();
    escribir(Object.assign(camposOrden(c, ids, id), { ['canciones.' + c.id + '.pasajes.' + id]: copia }));
  });
  $('#pj-pasaje-borrar').addEventListener('click', () => {
    const p = pasajeActual();
    if (!p || !confirm('¿Borrar el pasaje «' + p.nombre + '»? No se puede deshacer.')) return;
    pararBucle();
    escribir({ [rutaPasaje()]: null });
  });

  // ============================== ESCRIBIR EL PASAJE ==============================
  // Teclado: figura y puntillo se eligen una vez; cada nota tocada se añade al final con ellos.
  $('#pj-figuras').insertAdjacentHTML('beforeend', P.FIGURAS.map((f) => `
    <label class="pj-figura" title="${f.nombre}">
      <input type="radio" name="pj-figura" value="${f.id}" ${f.id === local.figura ? 'checked' : ''}>
      <span>${F.figura(f.id, false, false, f.nombre)}<small>${f.nombre}</small></span>
    </label>`).join(''));
  $('#pj-figuras').addEventListener('change', (e) => { local.figura = e.target.value; guardarLocal(); });
  const puntillo = $('#pj-puntillo');
  puntillo.checked = local.puntillo;
  puntillo.addEventListener('change', () => { local.puntillo = puntillo.checked; guardarLocal(); });

  function pintarFamilias() {
    const D = inst().datos;
    $('#pj-familias').classList.toggle('solo-naturales', local.sinAlteradas);
    $('#pj-familias').innerHTML = D.FAMILIAS.filter((f) => !(local.sinAlteradas && f.id.includes('#'))).map((f) => `
      <fieldset class="familia">
        <legend>${f.nombre}${f.enarmonico ? `<span class="enarmonico"> ${f.enarmonico}</span>` : ''}</legend>
        ${f.octavas.map((o) => `<button type="button" class="ficha-nota pj-anadir" data-anadir="${f.id + o}" aria-label="Añadir ${esc(D.PORID[f.id + o].nombreCompleto)}"><span>${o}</span></button>`).join('')}
      </fieldset>`).join('');
  }
  pintarFamilias();
  const sinAlt = $('#pj-sin-alteradas');
  sinAlt.checked = local.sinAlteradas;
  sinAlt.addEventListener('change', () => { local.sinAlteradas = sinAlt.checked; guardarLocal(); pintarFamilias(); });

  function cambiarEventos(fn) {
    const p = pasajeActual();
    if (!p) return;
    const eventos = p.eventos.slice();
    fn(eventos);
    escribir({ [rutaPasaje() + '.eventos']: eventos });
  }
  const eventoNuevo = (extra) => Object.assign({ figura: local.figura, puntillo: local.puntillo }, extra);

  $('#pj-familias').addEventListener('click', (e) => {
    const b = e.target.closest('[data-anadir]');
    if (!b) return;
    const I = inst();
    const nota = I.datos.PORID[b.dataset.anadir];
    if (!nota) return;
    if (!reproductor) S.tocarNota(nota.frecuencia, 0.6, null, 1, I.timbre);
    cambiarEventos((ev) => ev.push(eventoNuevo({ tipo: 'nota', nota: nota.id })));
  });
  $('#pj-silencio').addEventListener('click', () => cambiarEventos((ev) => ev.push(eventoNuevo({ tipo: 'silencio' }))));
  $('#pj-deshacer').addEventListener('click', () => cambiarEventos((ev) => ev.pop()));
  $('#pj-vaciar').addEventListener('click', () => {
    const p = pasajeActual();
    if (p && p.eventos.length && confirm('¿Quitar todas las notas y silencios de «' + p.nombre + '»?')) cambiarEventos((ev) => ev.splice(0));
  });

  // ============================== FICHAS ==============================
  let activa = null;
  const fmtPulso = P.fmtPulso;
  const nombreFigura = (ev) => P.PORFIGURA[ev.figura].nombre.toLowerCase() + (ev.puntillo ? ' con puntillo' : '');

  // La nota que suena después de la i (saltando silencios), para las flechas de los dedos.
  function siguienteNota(eventos, i) {
    for (let k = 1; k <= eventos.length; k++) {
      const ev = eventos[(i + k) % eventos.length];
      if (ev.tipo === 'nota') return ev;
    }
    return null;
  }

  // Repintar las fichas destruye las que había: se guarda dónde estaba la pantalla y qué control tenía
  // el foco, y se devuelven después (si no, cambiar una duración te devuelve arriba del todo).
  function pintarFichas() {
    const y = window.scrollY, f = document.activeElement;
    let sel = null;
    if (f && f.closest && f.closest('#pj-fichas')) {
      const d = f.dataset;
      if (d.mover) sel = `[data-mover="${d.mover}"][data-i="${d.i}"]`;
      else for (const k of ['figura', 'puntillo', 'escuchar', 'quitar']) if (d[k] != null) { sel = `[data-${k}="${d[k]}"]`; break; }
    }
    construirFichas();
    if (sel) { const nuevo = $('#pj-fichas').querySelector(sel); if (nuevo) nuevo.focus({ preventScroll: true }); }
    if (window.scrollY !== y) window.scrollTo(0, y);
  }
  const TAMANOS = { mediano: '230px', grande: '340px', enorme: '480px' };
  function construirFichas() {
    $('#pj-fichas').style.setProperty('--pj-min', TAMANOS[local.tamano]);
    const p = pasajeActual();
    $('#pj-cuerpo').hidden = !p;
    if (!p) { $('#pj-fichas').innerHTML = ''; return; }
    const m = P.medir(p);
    $('#pj-fichas').innerHTML = p.eventos.map((ev, i) => {
      const pos = m.posiciones[i];
      const esActiva = activa === i;
      const inicioCompas = pos.pulso === 1;
      const cabecera = `<header class="ficha-pj-cabecera">
          <span class="ficha-pj-num">${i + 1}</span>
          <span class="ficha-pj-donde${inicioCompas ? ' inicio' : ''}">Compás ${pos.compas} · pulso ${fmtPulso(pos.pulso)}</span>
          <span class="ficha-pj-acciones">
            ${ev.tipo === 'nota' ? `<button type="button" class="mini" data-escuchar="${i}" aria-label="Escuchar la ${i + 1}">🔊</button>` : ''}
            <button type="button" class="mini" data-mover="-1" data-i="${i}" aria-label="Mover la ${i + 1} antes" ${i === 0 ? 'disabled' : ''}>◀</button>
            <button type="button" class="mini" data-mover="1" data-i="${i}" aria-label="Mover la ${i + 1} después" ${i === p.eventos.length - 1 ? 'disabled' : ''}>▶</button>
            <button type="button" class="mini quitar" data-quitar="${i}" aria-label="Quitar la ${i + 1}">✕</button>
          </span>
        </header>`;
      let cuerpo;
      if (ev.tipo === 'nota') {
        const I = inst();
        const nota = I.datos.PORID[ev.nota];
        const fig = { id: ev.figura, puntillo: ev.puntillo, nombre: nombreFigura(ev) };
        if (nota) {
          const sig = siguienteNota(p.eventos, i);
          const notaSig = sig && I.datos.PORID[sig.nota];
          const cambios = esActiva && notaSig && sig !== ev ? A.cambiosEntre(A.digitacion(nota), A.digitacion(notaSig)) : null;
          cuerpo = A.tarjeta(nota, { modo: 'simple', activa: esActiva, cambios, modoFlechas: 'siguiente', figura: fig });
        } else {
          const notaOtra = A.buscarNotaEnTodos(ev.nota);
          const otroNombre = I.id === 'flauta' ? '🎻 Violín' : '🪈 Flauta';
          cuerpo = `<article class="tarjeta tarjeta-fuera-rango${esActiva ? ' activa' : ''}">
              <header class="tarjeta-cabecera">
                <h3 class="tarjeta-nombre">${esc(notaOtra ? notaOtra.nombre : ev.nota)}</h3>
                <span class="octava">Fuera de ${I.rango}</span>
              </header>
              <div class="tarjeta-cuerpo">
                <div class="tarjeta-pentagrama">${notaOtra ? F.pentagrama(notaOtra.pentagrama, 'Pentagrama: ' + notaOtra.nombreCompleto + ', ' + fig.nombre, fig) : ''}</div>
                <p class="aviso-fuera-rango">Esta nota no entra en ${I.nombre.toLowerCase()} (${I.rango}). Cambia a <strong>${otroNombre}</strong> en la cabecera para ver cómo se toca.</p>
              </div>
            </article>`;
        }
      } else {
        cuerpo = `<article class="tarjeta silencio-pj${esActiva ? ' activa' : ''}">
            <h3 class="tarjeta-nombre">Silencio</h3>
            ${F.figura(ev.figura, ev.puntillo, true, 'Silencio de ' + nombreFigura(ev))}
          </article>`;
      }
      const ritmo = `<div class="ficha-pj-ritmo">
          ${F.figura(ev.figura, ev.puntillo, ev.tipo === 'silencio', nombreFigura(ev))}
          <select data-figura="${i}" aria-label="Figura de la ${i + 1}">
            ${P.FIGURAS.map((f) => `<option value="${f.id}" ${f.id === ev.figura ? 'selected' : ''}>${f.nombre}</option>`).join('')}
          </select>
          <label class="pj-punto" title="Puntillo"><input type="checkbox" data-puntillo="${i}" ${ev.puntillo ? 'checked' : ''} aria-label="Puntillo"><span aria-hidden="true">•</span></label>
        </div>`;
      return `<div class="ficha-pj${esActiva ? ' activa' : ''}${inicioCompas && i > 0 ? ' nuevo-compas' : ''}" data-i="${i}">${cabecera}${cuerpo}${ritmo}</div>`;
    }).join('');
    pintarMedida(p, m);
  }

  function pintarMedida(p, m) {
    m = m || P.medir(p);
    let t = !p.eventos.length
      ? 'Todavía está vacío: añade notas y silencios arriba.'
      : `Ocupa ${m.compases} ${m.compases === 1 ? 'compás' : 'compases'} de ${p.compas} (${fmtPulso(m.total)} pulso${m.total === 1 ? '' : 's'}).`;
    // Avisa y deja pasar: puede ser a propósito (un final que se queda corto).
    if (m.falta) t += ` ⚠ Al último compás le falta${m.falta > 1 ? 'n' : ''} ${fmtPulso(m.falta)} pulso${m.falta > 1 ? 's' : ''}: en el bucle se completa con silencio.`;
    $('#pj-medida').textContent = t;
    $('#pj-bucle').disabled = !p.eventos.length;
  }

  $('#pj-fichas').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.escuchar != null) {
      const ev = pasajeActual().eventos[Number(b.dataset.escuchar)];
      const nota = A.buscarNotaEnTodos(ev.nota);
      if (nota) S.tocarNota(nota.frecuencia, Math.max(0.3, P.pulsosDe(ev) * 60 / pasajeActual().tempo), null, 1, inst().timbre);
    } else if (b.dataset.mover) {
      const i = Number(b.dataset.i), j = i + Number(b.dataset.mover);
      cambiarEventos((ev) => { if (j >= 0 && j < ev.length) [ev[i], ev[j]] = [ev[j], ev[i]]; });
    } else if (b.dataset.quitar != null) {
      cambiarEventos((ev) => ev.splice(Number(b.dataset.quitar), 1));
    }
  });
  $('#pj-fichas').addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.figura != null) cambiarEventos((ev) => { ev[Number(t.dataset.figura)].figura = t.value; });
    if (t.dataset.puntillo != null) cambiarEventos((ev) => { ev[Number(t.dataset.puntillo)].puntillo = t.checked; });
  });

  // ============================== AJUSTES DEL BUCLE ==============================
  // Son del pasaje (se guardan con él): cada pasaje tiene su compás, su tempo y sus esperas.
  const compas = $('#pj-compas'), tempo = $('#pj-tempo'), entrada = $('#pj-entrada'), entre = $('#pj-entre');
  const conClic = $('#pj-clic'), conNota = $('#pj-nota'), tempoNum = $('#pj-tempo-valor');
  A.enlazarTempo(tempo, tempoNum);
  const tamano = $('#pj-tamano');
  tamano.value = local.tamano;
  tamano.addEventListener('change', () => { local.tamano = tamano.value; guardarLocal(); pintarFichas(); });

  function pintarAjustes() {
    const p = pasajeActual();
    if (!p) return;
    compas.value = p.compas;
    if (document.activeElement !== tempo) tempo.value = p.tempo;
    if (document.activeElement !== tempoNum) tempoNum.value = tempo.value;
    entrada.value = String(p.entrada);
    entre.value = p.entreVueltas == null ? '' : String(p.entreVueltas);
  }
  compas.addEventListener('change', () => escribir({ [rutaPasaje() + '.compas']: compas.value }));
  entrada.addEventListener('change', () => escribir({ [rutaPasaje() + '.entrada']: Number(entrada.value) }));
  entre.addEventListener('change', () => escribir({ [rutaPasaje() + '.entreVueltas']: entre.value === '' ? null : Number(entre.value) }));
  // El tempo se oye al moverlo (entra en la vuelta siguiente) y se guarda al soltarlo, no en cada paso.
  tempo.addEventListener('input', () => {
    if (reproductor) reproductor.op.tempo = Number(tempo.value);
  });
  tempo.addEventListener('change', () => escribir({ [rutaPasaje() + '.tempo']: Number(tempo.value) }));
  [conClic, conNota].forEach((c) => c.addEventListener('change', () => {
    if (reproductor) Object.assign(reproductor.op, { conClic: conClic.checked, conNota: conNota.checked });
  }));

  // ============================== BUCLE ==============================
  let reproductor = null;
  // El seguimiento (desplazar la pantalla a la ficha que suena) se pausa en cuanto se toca o se desplaza
  // la pantalla, para poder subir a los controles. El bucle sigue sonando; «Seguir» lo reanuda.
  let seguir = true;
  const botonSeguir = $('#pj-seguir');
  ['touchstart', 'wheel', 'mousedown'].forEach((ev) => window.addEventListener(ev, (e) => {
    if (!reproductor || !seguir || (e.target.closest && e.target.closest('#pj-seguir'))) return;
    seguir = false; botonSeguir.hidden = false;
  }, { passive: true, capture: true }));
  botonSeguir.addEventListener('click', () => {
    seguir = true; botonSeguir.hidden = true;
    const ficha = document.querySelector('#pj-fichas .ficha-pj.activa');
    if (ficha) ficha.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  function empezarBucle() {
    seguir = true; botonSeguir.hidden = true;
    const p = pasajeActual();
    if (!p || !p.eventos.length) return;
    reproductor = new S.Reproductor({
      tempo: Number(tempo.value), conClic: conClic.checked, conNota: conNota.checked, timbre: inst().timbre, frecuencias: [],
      // Cada vuelta se calcula con el pasaje de ese momento: lo que se cambie mientras suena entra en la siguiente.
      vuelta(primera) {
        const actual = pasajeActual();
        if (!actual || !actual.eventos.length) return { golpes: [], duracion: 0 };
        reproductor.op.timbre = inst().timbre;
        reproductor.op.frecuencias = actual.eventos.map((ev) => {
          const n = ev.tipo === 'nota' ? A.buscarNotaEnTodos(ev.nota) : null;
          return n ? n.frecuencia : null;
        });
        reproductor.eventos = actual.eventos;
        return P.vuelta(actual, primera);
      },
      alGolpe
    });
    reproductor.empezar();
    A.pantallaEncendida('pasajes', true);
    $('#pj-bucle').textContent = '■ Parar el bucle';
  }
  function pararBucle() {
    if (!reproductor) return;
    reproductor.parar();
    reproductor = null;
    activa = null;
    A.pantallaEncendida('pasajes', false);
    $('#pj-bucle').textContent = '▶ Empezar el bucle';
    botonSeguir.hidden = true;
    $('#pj-estado').textContent = '';
    pintarFichas();
  }
  $('#pj-bucle').addEventListener('click', () => { S.contexto(); if (reproductor) pararBucle(); else empezarBucle(); });

  function alGolpe(g) {
    if (!reproductor) return;
    if (g.tipo === 'espera') {
      if (activa !== null) { activa = null; pintarFichas(); }
      const numeros = Array.from({ length: P.pulsosPorCompas(pasajeActual() || { compas: '4/4' }) }, (_, k) =>
        `<span class="cuenta${k + 1 === g.tiempo ? ' ahora' : ''}">${k + 1}</span>`).join('');
      $('#pj-estado').innerHTML = `<span class="cuenta-fila" aria-hidden="true">${numeros}</span><span>Prepárate: compás de espera <strong>${g.compas}</strong> de ${g.de}</span>`;
      return;
    }
    if (g.tipo !== 'nota' && g.tipo !== 'silencio') return;
    const ev = reproductor.eventos[g.indice];
    if (!ev) return;
    activa = g.indice;
    pintarFichas();
    const ficha = document.querySelector(`#pj-fichas .ficha-pj[data-i="${g.indice}"]`);
    if (ficha && seguir) ficha.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    const notaEv = ev.tipo === 'nota' ? A.buscarNotaEnTodos(ev.nota) : null;
    $('#pj-estado').innerHTML = notaEv
      ? `<span>Ahora <strong>${esc(notaEv.nombre)}</strong>, ${nombreFigura(ev)}</span>`
      : `<span>Silencio de ${nombreFigura(ev)}</span>`;
  }

  // ============================== TODO ==============================
  function pintarTodo() {
    pintarPerfiles();
    pintarEstadoNube();
    pintarElegir();
    pintarAjustes();
    pintarFichas();
  }

  A.alCambiarInstrumento(() => {
    pararBucle();
    pintarFamilias();
    pintarFichas();
  });

  A.registrarVista('pasajes', {
    entrar: () => { if (nube && perfiles === null) cargarPerfiles(); },
    salir: pararBucle,
    ayuda: `<p><strong>Para qué sirve:</strong> practicar trozos de una canción que necesitan más repaso, con su ritmo, para que suenen como tienen que sonar (tanto en flauta como en violín).</p>
      <ul><li><strong>Perfil</strong>: elige el tuyo o crea uno con <strong>Nuevo perfil</strong> (basta un nombre). Lo que guardas en él se ve desde cualquier aparato y navegador. Sin internet también funciona: se sube al volver.</li>
      <li><strong>Canción</strong> y <strong>Pasaje</strong>: cada canción guarda sus pasajes. Puedes crear, renombrar y borrar los dos. Con ▲ ▼ cambias el orden de los pasajes, y <strong>Duplicar</strong> hace una copia (con otro nombre) para pasajes casi iguales.</li>
      <li><strong>Añadir</strong>: elige la figura (redonda, blanca, negra, corchea, semicorchea, fusa o semifusa) y si lleva <strong>puntillo</strong>, y toca las notas: se añaden al final. <strong>Silencio</strong> añade un silencio con la misma figura.</li>
      <li>Cada ficha dice en qué <strong>compás y pulso</strong> cae. Puedes cambiarle la figura y el puntillo (el botón •), moverla con ◀ ▶, escucharla 🔊 o quitarla ✕. <strong>Fichas</strong> las hace más grandes para verlas de lejos, y <strong>Ocultar las alteradas</strong> quita del teclado las notas con ♯ y ♭.</li>
      <li><strong>Compás</strong> (2/4, 3/4 o 4/4) y <strong>tempo</strong> son de cada pasaje (el tempo se ajusta con la barra o escribiendo el número). Si el último compás no está completo, te avisa.</li>
      <li><strong>Compases de espera</strong>: los que cuenta el metrónomo antes de empezar, para preparar el instrumento. <strong>Entre vueltas</strong>: los de descanso antes de repetir; «igual» usa los mismos que al empezar.</li>
      <li><strong>Empezar el bucle</strong>: suena el pasaje una y otra vez con el instrumento elegido arriba. La ficha que toca se ilumina y marca qué dedos cambian hacia la nota siguiente. Si un pasaje tiene alguna nota fuera del rango del instrumento elegido, se conserva y te avisa sin borrarla.</li>
      <li>Con un perfil elegido, en Flauta las marcas de <strong>Notas largas</strong> también son las del perfil; en Violín se guardan en este aparato.</li></ul>`
  });

  // La nube llega después (es un módulo): hasta entonces la pantalla dice que está conectando.
  function alLlegarNube() {
    nube = window.FlautaNube;
    estadoNube = 'lista';
    if (local.perfil) elegirPerfil(local.perfil, local.nombrePerfil);
    cargarPerfiles();
    pintarTodo();
  }
  if (window.FlautaNube) alLlegarNube();
  else if (window.FlautaNubeFallo) { estadoNube = 'fallo'; pintarTodo(); }
  else {
    window.addEventListener('nube-lista', alLlegarNube, { once: true });
    window.addEventListener('nube-fallo', () => { estadoNube = 'fallo'; pintarTodo(); }, { once: true });
    pintarTodo();
  }
})();
