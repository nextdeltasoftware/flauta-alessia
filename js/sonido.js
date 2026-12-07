/*
 * Sonido con Web Audio, sin ficheros: una nota de flauta sintetizada y el clic del metrónomo.
 *
 * El metrónomo no usa setInterval para sonar (se desfasa en cuanto el iPad va justo): programa
 * los clics en el reloj de audio con un poco de antelación (el «planificador de anticipación»)
 * y avisa a la pantalla en el momento en que cada pulso suena de verdad.
 *
 * iOS sólo deja arrancar el audio dentro de un gesto: por eso contexto() se llama desde los
 * botones y nunca al cargar.
 */
(function (raiz) {
  'use strict';

  let ctx = null;
  let salida = null;

  function contexto() {
    if (!ctx) {
      const C = raiz.AudioContext || raiz.webkitAudioContext;
      ctx = new C();
      salida = ctx.createDynamicsCompressor();
      salida.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Ruido blanco reutilizable para el soplo del ataque.
  let ruido = null;
  function bufferRuido(c) {
    if (ruido) return ruido;
    ruido = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ruido;
  }

  /*
   * Nota de flauta: fundamental casi pura, algo de 2º y 3er armónico, soplo al atacar y un
   * vibrato suave que entra tarde. Devuelve una función que la corta.
   */
  function tocarNota(frecuencia, duracion, cuando) {
    const c = contexto();
    const t0 = cuando || c.currentTime + 0.01;
    const dur = Math.max(0.15, duracion || 1.2);
    const env = c.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(0.32, t0 + 0.07);
    env.gain.setValueAtTime(0.32, t0 + dur - 0.12);
    env.gain.linearRampToValueAtTime(0, t0 + dur);
    env.connect(salida);

    const vib = c.createOscillator();
    const vibProf = c.createGain();
    vib.frequency.value = 5;
    vibProf.gain.setValueAtTime(0, t0);
    vibProf.gain.linearRampToValueAtTime(frecuencia * 0.004, t0 + Math.min(0.6, dur * 0.5));
    vib.connect(vibProf);

    const armonicos = [[1, 1], [2, 0.18], [3, 0.06]];
    const oscs = armonicos.map(([n, g]) => {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = 'sine';
      o.frequency.value = frecuencia * n;
      vibProf.connect(o.frequency);
      og.gain.value = g;
      o.connect(og).connect(env);
      return o;
    });

    const soplo = c.createBufferSource();
    soplo.buffer = bufferRuido(c);
    const filtro = c.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = frecuencia * 2;
    filtro.Q.value = 1.2;
    const gs = c.createGain();
    gs.gain.setValueAtTime(0.0, t0);
    gs.gain.linearRampToValueAtTime(0.12, t0 + 0.03);
    gs.gain.exponentialRampToValueAtTime(0.008, t0 + 0.25);
    gs.gain.linearRampToValueAtTime(0, t0 + dur);
    soplo.connect(filtro).connect(gs).connect(salida);

    const fin = t0 + dur + 0.02;
    [vib, soplo, ...oscs].forEach((n) => { n.start(t0); n.stop(fin); });
    return function cortar() {
      const ahora = c.currentTime;
      env.gain.cancelScheduledValues(ahora);
      env.gain.setValueAtTime(env.gain.value, ahora);
      env.gain.linearRampToValueAtTime(0, ahora + 0.05);
      gs.gain.cancelScheduledValues(ahora);
      gs.gain.setValueAtTime(0, ahora + 0.05);
    };
  }

  // Clic del metrónomo: más agudo y fuerte en el primer pulso de cada nota.
  function clic(cuando, acento) {
    const c = contexto();
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = acento ? 1568 : 1046;
    g.gain.setValueAtTime(0, cuando);
    g.gain.linearRampToValueAtTime(acento ? 0.5 : 0.3, cuando + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, cuando + 0.06);
    o.connect(g).connect(salida);
    o.start(cuando);
    o.stop(cuando + 0.07);
  }

  // Campanita (fin de una nota larga, inicio de soplo).
  function campana(cuando) {
    const c = contexto();
    const t = cuando || c.currentTime + 0.01;
    [1318.5, 1975.5].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.12);
      g.gain.linearRampToValueAtTime(0.25, t + i * 0.12 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.6);
      o.connect(g).connect(salida);
      o.start(t + i * 0.12);
      o.stop(t + i * 0.12 + 0.65);
    });
  }

  /*
   * Metrónomo que recorre notas.
   *   opciones: { tempo (negras/min), pulsosPorNota, numNotas, conNota, frecuencias: [Hz],
   *               conClic (false = sin clic tras la cuenta), cuenta (pulsos de cuenta antes de la primera nota),
   *               alPulso(indiceNota, pulso) }  — alPulso se llama cuando el pulso SUENA
   *               (indiceNota = -1 durante la cuenta).
   */
  function Metronomo(opciones) {
    this.op = opciones;
    this.temporizador = null;
    this.avisos = [];
  }
  Metronomo.prototype.empezar = function () {
    const c = contexto();
    this.siguiente = c.currentTime + 0.12;
    this.pulsoGlobal = 0;
    this.cuenta = this.op.cuenta || 0;
    const ANTICIPACION = 0.15;
    const programar = () => {
      const op = this.op;
      const segPorPulso = 60 / op.tempo;
      while (this.siguiente < c.currentTime + ANTICIPACION) {
        // Antes de la primera nota, un compás de cuenta (sólo clics): alPulso(-1, pulso).
        if (this.pulsoGlobal < this.cuenta) {
          const pulsoCuenta = this.pulsoGlobal;
          clic(this.siguiente, pulsoCuenta === 0); // la cuenta suena siempre: es para prepararse
          const espera = Math.max(0, (this.siguiente - c.currentTime) * 1000);
          this.avisos.push(setTimeout(() => op.alPulso(-1, pulsoCuenta), espera));
          this.siguiente += segPorPulso;
          this.pulsoGlobal++;
          continue;
        }
        const n = this.pulsoGlobal - this.cuenta;
        const pulso = n % op.pulsosPorNota;
        const nota = Math.floor(n / op.pulsosPorNota) % op.numNotas;
        if (op.conClic !== false) clic(this.siguiente, pulso === 0);
        if (pulso === 0 && op.conNota) {
          tocarNota(op.frecuencias[nota], segPorPulso * op.pulsosPorNota * 0.92, this.siguiente);
        }
        const retraso = Math.max(0, (this.siguiente - c.currentTime) * 1000);
        this.avisos.push(setTimeout(() => op.alPulso(nota, pulso), retraso));
        this.siguiente += segPorPulso;
        this.pulsoGlobal++;
      }
      if (this.avisos.length > 64) this.avisos.splice(0, this.avisos.length - 64);
    };
    programar();
    this.temporizador = setInterval(programar, 25);
  };
  Metronomo.prototype.parar = function () {
    clearInterval(this.temporizador);
    this.avisos.forEach(clearTimeout);
    this.avisos = [];
  };

  raiz.FlautaSonido = { contexto, tocarNota, clic, campana, Metronomo };
})(window);
