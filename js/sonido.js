/*
 * Sonido con Web Audio, sin ficheros: nota sintetizada (flauta o violín) y el clic del metrónomo.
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
   * Nota sintetizada: flauta por defecto, o violín si timbre === 'violin'.
   *   flauta: fundamental casi pura, algo de 2º y 3er armónico, soplo al atacar y vibrato suave.
   *   violin: diente de sierra + triángulo ligeramente desafinado (cuerda frotada), filtro cálido
   *           con resonancias de caja (~460 Hz) y puente (~2200 Hz), ataque de arco y vibrato tardío.
   * volumen (opcional, 1 por defecto) escala la nota entera: lo usan los matices de Fundamentos (pp … ff).
   * Devuelve una función que corta la nota.
   */
  function tocarNota(frecuencia, duracion, cuando, volumen, timbre) {
    if (timbre === 'violin') return tocarViolin(frecuencia, duracion, cuando, volumen);
    const c = contexto();
    const v = volumen == null ? 1 : volumen;
    const t0 = cuando || c.currentTime + 0.01;
    const dur = Math.max(0.15, duracion || 1.2);
    const env = c.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(0.32 * v, t0 + 0.07);
    env.gain.setValueAtTime(0.32 * v, t0 + dur - 0.12);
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
    gs.gain.linearRampToValueAtTime(0.12 * v, t0 + 0.03);
    gs.gain.exponentialRampToValueAtTime(Math.max(0.0005, 0.008 * v), t0 + 0.25);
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

  function tocarViolin(frecuencia, duracion, cuando, volumen) {
    const c = contexto();
    const v = volumen == null ? 1 : volumen;
    const t0 = cuando || c.currentTime + 0.01;
    const dur = Math.max(0.15, duracion || 1.2);
    const ataque = Math.min(0.09, dur * 0.35);
    const caida = Math.min(0.14, dur * 0.35);

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.24 * v, t0 + ataque);
    env.gain.setValueAtTime(0.22 * v, t0 + Math.max(ataque, dur - caida));
    env.gain.linearRampToValueAtTime(0.0001, t0 + dur);

    // Caja de resonancia del violín: pasa-bajos suave + resonancia de madera (~460 Hz) + brillo de puente (~2200 Hz).
    const pasoBajo = c.createBiquadFilter();
    pasoBajo.type = 'lowpass';
    pasoBajo.frequency.value = Math.min(3400, Math.max(1200, frecuencia * 5.2));
    pasoBajo.Q.value = 0.7;

    const cuerpo = c.createBiquadFilter();
    cuerpo.type = 'peaking';
    cuerpo.frequency.value = 460;
    cuerpo.Q.value = 1.6;
    cuerpo.gain.value = 4.5;

    const puente = c.createBiquadFilter();
    puente.type = 'peaking';
    puente.frequency.value = 2200;
    puente.Q.value = 1.8;
    puente.gain.value = 2.5;

    pasoBajo.connect(cuerpo).connect(puente).connect(env).connect(salida);

    const vib = c.createOscillator();
    const vibProf = c.createGain();
    vib.frequency.value = 5.4;
    vibProf.gain.setValueAtTime(0, t0);
    vibProf.gain.setValueAtTime(0, t0 + Math.min(0.22, dur * 0.3));
    vibProf.gain.linearRampToValueAtTime(frecuencia * 0.005, t0 + Math.min(0.65, dur * 0.65));
    vib.connect(vibProf);

    const sierra = c.createOscillator();
    sierra.type = 'sawtooth';
    sierra.frequency.value = frecuencia;
    vibProf.connect(sierra.frequency);
    const gSierra = c.createGain();
    gSierra.gain.value = 0.72;
    sierra.connect(gSierra).connect(pasoBajo);

    const triangulo = c.createOscillator();
    triangulo.type = 'triangle';
    triangulo.frequency.value = frecuencia * 1.0009; // ligera calidez de cuerda
    vibProf.connect(triangulo.frequency);
    const gTri = c.createGain();
    gTri.gain.value = 0.38;
    triangulo.connect(gTri).connect(pasoBajo);

    // Rozamiento sutil del arco al atacar la cuerda.
    const roce = c.createBufferSource();
    roce.buffer = bufferRuido(c);
    const fRoce = c.createBiquadFilter();
    fRoce.type = 'bandpass';
    fRoce.frequency.value = Math.min(3600, Math.max(900, frecuencia * 3));
    fRoce.Q.value = 2.0;
    const gRoce = c.createGain();
    gRoce.gain.setValueAtTime(0.0001, t0);
    gRoce.gain.linearRampToValueAtTime(0.035 * v, t0 + 0.025);
    gRoce.gain.exponentialRampToValueAtTime(Math.max(0.0003, 0.004 * v), t0 + Math.min(0.18, dur));
    gRoce.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    roce.connect(fRoce).connect(gRoce).connect(salida);

    const fin = t0 + dur + 0.03;
    [vib, sierra, triangulo, roce].forEach((n) => { n.start(t0); n.stop(fin); });
    return function cortar() {
      const ahora = c.currentTime;
      env.gain.cancelScheduledValues(ahora);
      env.gain.setValueAtTime(env.gain.value, ahora);
      env.gain.linearRampToValueAtTime(0.0001, ahora + 0.05);
      gRoce.gain.cancelScheduledValues(ahora);
      gRoce.gain.setValueAtTime(0.0001, ahora + 0.05);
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
          tocarNota(op.frecuencias[nota], segPorPulso * op.pulsosPorNota * 0.92, this.siguiente, 1, op.timbre);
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

  /*
   * Reproductor de un pasaje en bucle, con el mismo planificador de anticipación que el Metronomo.
   * No sabe de música: recibe una función vuelta(primera) que devuelve { golpes, duracion } en pulsos
   * (la de FlautaPasajes) y las frecuencias de cada evento, y programa cada golpe en el reloj de audio.
   *   opciones: { tempo, conClic, conNota, frecuencias: [Hz | null], vuelta(primera), alGolpe(golpe) }
   * alGolpe se llama cuando el golpe SUENA. Los clics de espera suenan siempre, como la cuenta del bucle.
   */
  function Reproductor(opciones) {
    this.op = opciones;
    this.temporizador = null;
    this.avisos = [];
  }
  Reproductor.prototype.empezar = function () {
    const c = contexto();
    const ANTICIPACION = 0.15;
    let inicioVuelta = c.currentTime + 0.12;
    let actual = this.op.vuelta(true);
    let i = 0;
    // El tempo se fija al empezar cada vuelta: cambiarlo a mitad movería los golpes ya calculados de
    // esa vuelta (su hora es inicio + pulso × segundos por pulso). Lo nuevo entra en la vuelta siguiente.
    let seg = 60 / this.op.tempo;
    const programar = () => {
      const op = this.op;
      for (;;) {
        // Vuelta acabada (o vacía): la siguiente empieza donde acaba ésta, con su propia espera.
        if (i >= actual.golpes.length) {
          if (actual.duracion <= 0) return;
          inicioVuelta += actual.duracion * seg;
          seg = 60 / op.tempo;
          actual = op.vuelta(false);
          i = 0;
          continue;
        }
        const g = actual.golpes[i];
        const t = inicioVuelta + g.pulso * seg;
        if (t >= c.currentTime + ANTICIPACION) break;
        if (g.tipo === 'espera') clic(t, g.acento);
        else if (g.tipo === 'clic' && op.conClic) clic(t, g.acento);
        else if (g.tipo === 'nota' && op.conNota && op.frecuencias[g.indice]) {
          // Un poco más corta que la figura, para que dos notas iguales seguidas se oigan separadas.
          tocarNota(op.frecuencias[g.indice], Math.max(0.12, g.pulsos * seg - Math.min(0.08, g.pulsos * seg * 0.15)), t, 1, op.timbre);
        }
        const retraso = Math.max(0, (t - c.currentTime) * 1000);
        this.avisos.push(setTimeout(() => op.alGolpe(g), retraso));
        i++;
      }
      if (this.avisos.length > 128) this.avisos.splice(0, this.avisos.length - 128);
    };
    programar();
    this.temporizador = setInterval(programar, 25);
  };
  Reproductor.prototype.parar = Metronomo.prototype.parar;

  raiz.FlautaSonido = { contexto, tocarNota, clic, campana, Metronomo, Reproductor };
})(window);
