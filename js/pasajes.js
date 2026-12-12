/*
 * El ritmo de los pasajes, sin pantalla ni sonido: cuánto dura cada figura, cuántos compases ocupa
 * un pasaje y en qué pulso suena cada cosa de una vuelta. La pantalla y el reproductor sólo leen de
 * aquí, y el banco (pruebas/pasajes.test.js) lo comprueba en Node.
 *
 * La unidad es el PULSO DE NEGRA: los tres compases que se ofrecen (2/4, 3/4 y 4/4) cuentan en
 * negras, así que un pulso del metrónomo es una negra. El 6/8 se dejó fuera (08/12/2026) porque su
 * pulso es la negra con puntillo y cambiaría el metrónomo.
 */
(function (raiz) {
  'use strict';

  // Duración de cada figura en negras. El orden es el de los botones.
  const FIGURAS = [
    { id: 'redonda', nombre: 'Redonda', pulsos: 4 },
    { id: 'blanca', nombre: 'Blanca', pulsos: 2 },
    { id: 'negra', nombre: 'Negra', pulsos: 1 },
    { id: 'corchea', nombre: 'Corchea', pulsos: 0.5 },
    { id: 'semicorchea', nombre: 'Semicorchea', pulsos: 0.25 },
    // Fusa y semifusa (08/12/2026): no se esperan en los pasajes de nivel 0, están para que se vean.
    { id: 'fusa', nombre: 'Fusa', pulsos: 0.125 },
    { id: 'semifusa', nombre: 'Semifusa', pulsos: 0.0625 }
  ];
  // Banderas de la nota y ganchos del silencio: los mismos para cada figura.
  const BANDERAS = { corchea: 1, semicorchea: 2, fusa: 3, semifusa: 4 };
  const PORFIGURA = Object.fromEntries(FIGURAS.map((f) => [f.id, f]));

  const COMPASES = { '2/4': 2, '3/4': 3, '4/4': 4 };
  const MAX_ESPERA = 4;

  // Lo que dura un evento (nota o silencio). El puntillo suma la mitad de la figura.
  function pulsosDe(evento) {
    const f = PORFIGURA[evento.figura] || PORFIGURA.negra;
    return f.pulsos * (evento.puntillo ? 1.5 : 1);
  }

  function pulsosPorCompas(pasaje) {
    return COMPASES[pasaje.compas] || 4;
  }

  // Compases de espera antes de la vuelta: la primera usa «entrada»; las siguientes, «entre vueltas»,
  // que si no se ha elegido (null) es igual que la entrada.
  function espera(pasaje, primeraVuelta) {
    const n = primeraVuelta || pasaje.entreVueltas == null ? pasaje.entrada : pasaje.entreVueltas;
    return Math.max(0, Math.min(MAX_ESPERA, Math.round(Number(n) || 0)));
  }

  /*
   * Dónde cae cada evento: pulso de inicio, compás (desde 1) y pulso dentro del compás (desde 1).
   * Y cómo acaba el pasaje: cuántos compases ocupa y cuántos pulsos le faltan al último para estar
   * completo (0 si cierra justo).
   */
  function medir(pasaje) {
    const ppc = pulsosPorCompas(pasaje);
    let t = 0;
    const posiciones = pasaje.eventos.map((ev) => {
      const p = { inicio: t, pulsos: pulsosDe(ev), compas: Math.floor(t / ppc + 1e-9) + 1, pulso: t - Math.floor(t / ppc + 1e-9) * ppc + 1 };
      t += p.pulsos;
      return p;
    });
    const compases = t === 0 ? 0 : Math.ceil(t / ppc - 1e-9);
    const falta = compases * ppc - t;
    return { posiciones, total: t, compases, falta: Math.abs(falta) < 1e-9 ? 0 : falta };
  }

  /*
   * Una vuelta del bucle, como lista de golpes ordenados por pulso desde el inicio de la vuelta:
   *   { pulso, tipo: 'espera', compas, de, tiempo, acento }  — un clic de los compases de espera
   *   { pulso, tipo: 'nota' | 'silencio', indice, pulsos }    — cada evento del pasaje
   *   { pulso, tipo: 'clic', acento }                          — el metrónomo mientras suena el pasaje
   * y la duración de la vuelta. El pasaje se completa hasta el final de su último compás, para que
   * la espera siguiente empiece en la parte fuerte.
   */
  function vuelta(pasaje, primeraVuelta) {
    const ppc = pulsosPorCompas(pasaje);
    const nEspera = espera(pasaje, primeraVuelta);
    const golpes = [];
    for (let c = 0; c < nEspera; c++) {
      for (let p = 0; p < ppc; p++) {
        golpes.push({ pulso: c * ppc + p, tipo: 'espera', compas: c + 1, de: nEspera, tiempo: p + 1, acento: p === 0 });
      }
    }
    const inicio = nEspera * ppc;
    const m = medir(pasaje);
    pasaje.eventos.forEach((ev, i) => {
      golpes.push({ pulso: inicio + m.posiciones[i].inicio, tipo: ev.tipo === 'silencio' ? 'silencio' : 'nota', indice: i, pulsos: m.posiciones[i].pulsos });
    });
    const cuerpo = m.compases * ppc;
    for (let p = 0; p < cuerpo; p++) golpes.push({ pulso: inicio + p, tipo: 'clic', acento: p % ppc === 0 });
    // A igual pulso, primero el evento (pinta la tarjeta) y luego el clic: el orden no cambia el sonido.
    const orden = { espera: 0, nota: 1, silencio: 1, clic: 2 };
    golpes.sort((a, b) => a.pulso - b.pulso || orden[a.tipo] - orden[b.tipo]);
    return { golpes, duracion: inicio + cuerpo };
  }

  /*
   * Un pulso para leer: entero y fracción. Con la semifusa con puntillo las posiciones caen en
   * treintaidosavos de negra, así que la fracción se reduce y se escribe con el carácter Unicode si
   * existe (½, ¼, ⅛…) o con números pequeños si no (³⁄₁₆). Nunca decimales: «2,0625» no lo lee nadie.
   */
  const UNICODE = { '1/2': '½', '1/4': '¼', '3/4': '¾', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };
  const ARRIBA = '⁰¹²³⁴⁵⁶⁷⁸⁹', ABAJO = '₀₁₂₃₄₅₆₇₈₉';
  function fmtPulso(x) {
    const entero = Math.floor(x + 1e-9);
    let num = Math.round((x - entero) * 32), den = 32;
    if (num === 32) return String(entero + 1);
    if (!num) return String(entero);
    while (num % 2 === 0) { num /= 2; den /= 2; }
    const clave = num + '/' + den;
    const frac = UNICODE[clave] || [...String(num)].map((c) => ARRIBA[c]).join('') + '⁄' + [...String(den)].map((c) => ABAJO[c]).join('');
    return (entero ? String(entero) : '') + frac;
  }

  // Identificador corto y sólo con letras y cifras: va dentro de rutas de campo de Firestore.
  function nuevoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function pasajeNuevo(nombre) {
    return { nombre, compas: '4/4', tempo: 60, entrada: 1, entreVueltas: null, eventos: [], creado: Date.now() };
  }

  // Lo que llega de la nube o del navegador se valida: un evento roto se descarta en vez de romper la pantalla.
  function limpiarPasaje(p, existeNota) {
    const q = Object.assign(pasajeNuevo(String(p && p.nombre || 'Pasaje')), p || {});
    if (!COMPASES[q.compas]) q.compas = '4/4';
    q.tempo = Math.max(30, Math.min(240, Math.round(Number(q.tempo) || 60)));
    q.entrada = espera(q, true);
    q.entreVueltas = q.entreVueltas == null ? null : Math.max(0, Math.min(MAX_ESPERA, Math.round(Number(q.entreVueltas) || 0)));
    q.eventos = (Array.isArray(q.eventos) ? q.eventos : [])
      .filter((e) => e && PORFIGURA[e.figura] && (e.tipo === 'silencio' || (e.tipo === 'nota' && existeNota(e.nota))))
      .map((e) => (e.tipo === 'silencio'
        ? { tipo: 'silencio', figura: e.figura, puntillo: !!e.puntillo }
        : { tipo: 'nota', nota: e.nota, figura: e.figura, puntillo: !!e.puntillo }));
    return q;
  }

  const API = { FIGURAS, PORFIGURA, BANDERAS, fmtPulso, COMPASES, MAX_ESPERA, pulsosDe, pulsosPorCompas, espera, medir, vuelta, nuevoId, pasajeNuevo, limpiarPasaje };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.FlautaPasajes = API;
})(typeof window !== 'undefined' ? window : globalThis);
