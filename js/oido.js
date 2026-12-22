/*
 * Oído: escucha el micrófono y dice qué nota suena. Lo usan el afinador y las notas largas.
 *
 * Detección de altura por autocorrelación normalizada (método de McLeod, simplificado) sobre
 * 4096 muestras, con interpolación parabólica del pico. Cubre desde por debajo de Sol3 (196 Hz,
 * cuerda grave del violín) hasta por encima de Do7 (2093 Hz, sobreaguda de la flauta). Se suaviza
 * con la mediana de las últimas lecturas para que la aguja no baile.
 *
 * El navegador sólo da el micrófono en https o en localhost: abriendo index.html con doble
 * clic (file://) puede negarlo. Lo dice en pantalla en vez de quedarse callado.
 */
(function (raiz) {
  'use strict';

  function detectarAltura(buf, frecuenciaMuestreo) {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return { frecuencia: null, volumen: rms };

    // Función de diferencia cuadrática normalizada (NSDF).
    // Suelo en 160 Hz (más de un tono bajo Sol3 = 196 Hz) para cubrir violín y flauta.
    const minLag = Math.floor(frecuenciaMuestreo / 2400);
    const maxLag = Math.min(Math.floor(n / 2) - 1, Math.floor(frecuenciaMuestreo / 160));
    const nsdf = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) {
      let ac = 0, m = 0;
      const limite = Math.min(n - lag, 2048);
      for (let i = 0; i < limite; i++) {
        ac += buf[i] * buf[i + lag];
        m += buf[i] * buf[i] + buf[i + lag] * buf[i + lag];
      }
      nsdf[lag] = m > 0 ? (2 * ac) / m : 0;
    }
    // Primer máximo que supere el 90 % del mayor: evita saltar a la octava de abajo.
    let mayor = 0;
    for (let lag = minLag; lag <= maxLag; lag++) if (nsdf[lag] > mayor) mayor = nsdf[lag];
    if (mayor < 0.5) return { frecuencia: null, volumen: rms };
    let elegido = -1;
    for (let lag = minLag + 1; lag <= maxLag; lag++) {
      if (nsdf[lag] >= 0.9 * mayor && nsdf[lag] >= nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1]) { elegido = lag; break; }
    }
    if (elegido < 0) return { frecuencia: null, volumen: rms };
    const a = nsdf[elegido - 1], b = nsdf[elegido], c = nsdf[elegido + 1];
    const desplazamiento = (a - c) / (2 * (a - 2 * b + c) || 1);
    return { frecuencia: frecuenciaMuestreo / (elegido + desplazamiento), volumen: rms, claridad: b };
  }

  /*
   * Abre el micrófono y llama a alLeer({ frecuencia, midi, cents, volumen }) unas 20 veces por
   * segundo. Devuelve una promesa con { parar }.
   */
  async function escuchar(alLeer) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Este navegador no deja usar el micrófono aquí. Abre la web desde https (GitHub Pages) o desde un servidor local.');
    }
    const c = raiz.FlautaSonido.contexto();
    const flujo = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    const fuente = c.createMediaStreamSource(flujo);
    const analizador = c.createAnalyser();
    analizador.fftSize = 4096;
    fuente.connect(analizador);
    const buf = new Float32Array(analizador.fftSize);
    const ultimas = [];
    let vivo = true;

    function vuelta() {
      if (!vivo) return;
      analizador.getFloatTimeDomainData(buf);
      const r = detectarAltura(buf, c.sampleRate);
      if (r.frecuencia) {
        ultimas.push(r.frecuencia);
        if (ultimas.length > 5) ultimas.shift();
      } else {
        ultimas.length = 0;
      }
      let lectura = { frecuencia: null, volumen: r.volumen };
      if (ultimas.length >= 3) {
        const f = [...ultimas].sort((x, y) => x - y)[Math.floor(ultimas.length / 2)];
        const midiExacto = 69 + 12 * Math.log2(f / 440);
        const midi = Math.round(midiExacto);
        lectura = { frecuencia: f, midi, cents: Math.round((midiExacto - midi) * 100), volumen: r.volumen };
      }
      alLeer(lectura);
      setTimeout(vuelta, 50);
    }
    vuelta();
    return {
      parar() {
        vivo = false;
        fuente.disconnect();
        flujo.getTracks().forEach((t) => t.stop());
      }
    };
  }

  raiz.FlautaOido = { escuchar, detectarAltura };
})(window);
