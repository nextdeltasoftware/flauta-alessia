/*
 * Tabla única de digitaciones de la flauta de Alessia (Boehm, pie de Do, Do4–Do7).
 *
 * De aquí salen las tarjetas, el bucle, el afinador y la impresión: no hay otra copia.
 *
 * Cada digitación guarda lo que dice CADA FUENTE, tal como se leyó, y las llaves que se pintan.
 * Si está confirmada o no NO se escribe: se calcula (estadoDe) comparando las fuentes, para que
 * corregir una fuente cambie el aviso solo. Las fuentes:
 *   - gemini    · la lámina de Gemini (fuentes/gemini/). Hace de libro de Trevor Wye: el Jefe de
 *                 Proyecto dijo el 07/12/2026 que no hay foto del libro y que valen las de Gemini.
 *   - wfg       · Woodwind Fingering Guide, tabla básica (wfg.woodwind.org/flute/fl_bas_1..3.html),
 *                 en su propia notación de texto; la traduce leerWfg() más abajo.
 *   - musescore · musescore.com/articles/materials/flute/flute-fingering-chart, tabla en texto.
 * La de Yamaha no se pudo leer (ver fuentes/README.md). Todas se leyeron el 07/12/2026.
 *
 * Regla: una digitación está confirmada si la recogen al menos dos fuentes y todas las que la
 * recogen dicen exactamente lo mismo que lo que se pinta. Si no, «a confirmar con la profe».
 *
 * Se carga como script clásico (no módulo) para que la web funcione abriendo index.html con
 * doble clic, sin servidor; y como módulo de Node para el banco de pruebas.
 */
(function (raiz) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Llaves: identificador corto, mano (colorea el dibujo) y nombre para leer.
  // ---------------------------------------------------------------------------
  const LLAVES = {
    T:   { mano: 'MI', corto: 'pulgar', nombre: 'pulgar (llave de Si)' },
    BbT: { mano: 'MI', corto: 'pulgar Si♭', nombre: 'pulgar en Si♭ (Briccialdi)' },
    L1:  { mano: 'MI', corto: 'MI 1', nombre: 'índice izquierdo (MI 1)' },
    L2:  { mano: 'MI', corto: 'MI 2', nombre: 'corazón izquierdo (MI 2)' },
    L3:  { mano: 'MI', corto: 'MI 3', nombre: 'anular izquierdo (MI 3)' },
    LGs: { mano: 'MI', corto: 'Sol♯', nombre: 'Sol♯, meñique izquierdo' },
    R1:  { mano: 'MD', corto: 'MD 1', nombre: 'índice derecho (MD 1)' },
    R2:  { mano: 'MD', corto: 'MD 2', nombre: 'corazón derecho (MD 2)' },
    R3:  { mano: 'MD', corto: 'MD 3', nombre: 'anular derecho (MD 3)' },
    RBb: { mano: 'MD', corto: 'palanca Si♭', nombre: 'palanca de Si♭ (índice derecho)' },
    Tr1: { mano: 'MD', corto: 'trino 1', nombre: 'trino 1 (de Re)' },
    Tr2: { mano: 'MD', corto: 'trino 2', nombre: 'trino 2 (de Re♯)' },
    Eb:  { mano: 'MD', corto: 'Mi♭', nombre: 'Mi♭, meñique derecho' },
    DoS: { mano: 'MD', corto: 'Do♯ grave', nombre: 'Do♯ grave, meñique derecho' },
    Do:  { mano: 'MD', corto: 'Do grave', nombre: 'Do grave, meñique derecho' }
  };
  const ORDEN_LLAVES = Object.keys(LLAVES);

  // ---------------------------------------------------------------------------
  // Familias (columnas del selector). El nombre lleva el enarmónico en las alteradas.
  // ---------------------------------------------------------------------------
  const FAMILIAS = [
    { id: 'C',  nombre: 'Do',  enarmonico: null,  octavas: [4, 5, 6, 7] },
    { id: 'C#', nombre: 'Do♯', enarmonico: 'Re♭', octavas: [4, 5, 6] },
    { id: 'D',  nombre: 'Re',  enarmonico: null,  octavas: [4, 5, 6] },
    { id: 'D#', nombre: 'Re♯', enarmonico: 'Mi♭', octavas: [4, 5, 6] },
    { id: 'E',  nombre: 'Mi',  enarmonico: null,  octavas: [4, 5, 6] },
    { id: 'F',  nombre: 'Fa',  enarmonico: null,  octavas: [4, 5, 6] },
    { id: 'F#', nombre: 'Fa♯', enarmonico: 'Sol♭', octavas: [4, 5, 6] },
    { id: 'G',  nombre: 'Sol', enarmonico: null,  octavas: [4, 5, 6] },
    { id: 'G#', nombre: 'Sol♯', enarmonico: 'La♭', octavas: [4, 5, 6] },
    { id: 'A',  nombre: 'La',  enarmonico: null,  octavas: [4, 5, 6] },
    { id: 'A#', nombre: 'La♯', enarmonico: 'Si♭', octavas: [4, 5, 6] },
    { id: 'B',  nombre: 'Si',  enarmonico: null,  octavas: [4, 5, 6] }
  ];

  // ---------------------------------------------------------------------------
  // LA TABLA. Una entrada por nota; `digitaciones[0]` es la principal.
  //   llaves  · lo que se pinta (cadena de identificadores de LLAVES separados por espacio)
  //   gemini  · llaves de la lámina de Gemini (null si la lámina no la trae explícita)
  //   wfg     · cadena de la WFG tal cual (null si no la trae)
  //   musescore · { texto: tal cual, llaves: mi lectura del texto } (null si no la trae)
  // ---------------------------------------------------------------------------
  const TABLA = [
    // ---------------- Octava 4 ----------------
    { id: 'C4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 R3 DoS Do',
      gemini: 'T L1 L2 L3 R1 R2 R3 Do DoS',
      wfg: 'T 123|123C',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 3 + low C♯ and C keys (right little finger)', llaves: 'T L1 L2 L3 R1 R2 R3 DoS Do' },
      nota: 'La WFG anota sólo la llave de Do; Gemini y MuseScore, las dos del pie (Do y Do♯).'
    }] },
    { id: 'C#4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 R3 DoS',
      gemini: 'T L1 L2 L3 R1 R2 R3 DoS',
      wfg: 'T 123|123C#',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 3 + low C♯ key (right little finger)', llaves: 'T L1 L2 L3 R1 R2 R3 DoS' }
    }] },
    { id: 'D4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 R3',
      gemini: 'T L1 L2 L3 R1 R2 R3',
      wfg: 'T 123|123',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 3, E♭ key up', llaves: 'T L1 L2 L3 R1 R2 R3' }
    }] },
    { id: 'D#4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 R3 Eb',
      gemini: 'T L1 L2 L3 R1 R2 R3 Eb',
      wfg: 'T 123|123Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 3 + E♭ key', llaves: 'T L1 L2 L3 R1 R2 R3 Eb' }
    }] },
    { id: 'E4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 Eb',
      gemini: 'T L1 L2 L3 R1 R2 Eb',
      wfg: 'T 123|12-Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 + E♭ key', llaves: 'T L1 L2 L3 R1 R2 Eb' }
    }] },
    { id: 'F4', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 Eb',
      gemini: 'T L1 L2 L3 R1 Eb',
      wfg: 'T 123|1--Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 + E♭ key', llaves: 'T L1 L2 L3 R1 Eb' }
    }] },
    { id: 'F#4', digitaciones: [{
      id: 'md3', etiqueta: 'Con MD 3',
      llaves: 'T L1 L2 L3 R3 Eb',
      gemini: 'T L1 L2 L3 R3 Eb',
      wfg: 'T 123|--3Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 3 + E♭ key', llaves: 'T L1 L2 L3 R3 Eb' }
    }, {
      id: 'md2', etiqueta: 'Con MD 2',
      llaves: 'T L1 L2 L3 R2 Eb',
      gemini: 'T L1 L2 L3 R2 Eb',
      wfg: 'T 123|-2-Eb',
      musescore: null,
      nota: 'Gemini la da como alternativa «corazón (2) en pasajes rápidos»; la WFG, como digitación de trino con Mi.'
    }] },
    { id: 'G4', digitaciones: [{
      llaves: 'T L1 L2 L3 Eb',
      gemini: 'T L1 L2 L3 Eb',
      wfg: 'T 123|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 + E♭ key', llaves: 'T L1 L2 L3 Eb' }
    }] },
    { id: 'G#4', digitaciones: [{
      llaves: 'T L1 L2 L3 LGs Eb',
      gemini: 'T L1 L2 L3 LGs Eb',
      wfg: 'T 123G#|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 + G♯ key (left little finger) + E♭ key', llaves: 'T L1 L2 L3 LGs Eb' }
    }] },
    { id: 'A4', digitaciones: [{
      llaves: 'T L1 L2 Eb',
      gemini: 'T L1 L2 Eb',
      wfg: 'T 12-|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 + E♭ key', llaves: 'T L1 L2 Eb' }
    }] },
    { id: 'A#4', digitaciones: [{
      id: '1y1', etiqueta: '1 y 1',
      llaves: 'T L1 R1 Eb',
      gemini: 'T L1 R1 Eb',
      wfg: 'T 1--|1--Eb',
      musescore: { texto: 'Thumb + LH 1 | RH 1 + E♭ key', llaves: 'T L1 R1 Eb' }
    }, {
      id: 'pulgar', etiqueta: 'Pulgar Si♭',
      llaves: 'BbT L1 Eb',
      gemini: 'BbT L1 Eb',
      wfg: 'Bb 1--|---Eb',
      musescore: { texto: 'Or: thumb on the B♭ lever + LH 1 + E♭ key', llaves: 'BbT L1 Eb' },
      nota: 'Para pasajes sin Si natural.'
    }, {
      id: 'palanca', etiqueta: 'Palanca',
      llaves: 'T L1 RBb Eb',
      gemini: null,
      wfg: 'T 1--|Bb---Eb',
      musescore: null,
      nota: 'Sólo la WFG la escribe entera. La lámina de Gemini marca la palanca como alternativa pero no dice qué dedos quedan.'
    }] },
    { id: 'B4', digitaciones: [{
      llaves: 'T L1 Eb',
      gemini: 'T L1 Eb',
      wfg: 'B 1--|---Eb',
      musescore: { texto: 'Thumb + LH 1 + E♭ key', llaves: 'T L1 Eb' }
    }] },

    // ---------------- Octava 5 ----------------
    { id: 'C5', digitaciones: [{
      llaves: 'L1 Eb',
      gemini: 'L1 Eb',
      wfg: '1--|---Eb',
      musescore: { texto: 'LH 1 + E♭ key, thumb off', llaves: 'L1 Eb' }
    }] },
    { id: 'C#5', digitaciones: [{
      llaves: 'Eb',
      gemini: 'Eb',
      wfg: '---|---Eb',
      musescore: { texto: 'E♭ key only, thumb and fingers off', llaves: 'Eb' }
    }] },
    { id: 'D5', digitaciones: [{
      llaves: 'T L2 L3 R1 R2 R3',
      gemini: 'T L2 L3 R1 R2 R3',
      wfg: 'T -23|123',
      musescore: { texto: 'Thumb + LH 2 3 | RH 1 2 3, E♭ key up', llaves: 'T L2 L3 R1 R2 R3' }
    }] },
    { id: 'D#5', digitaciones: [{
      llaves: 'T L2 L3 R1 R2 R3 Eb',
      gemini: 'T L2 L3 R1 R2 R3 Eb',
      wfg: 'T -23|123Eb',
      musescore: { texto: 'Thumb + LH 2 3 | RH 1 2 3 + E♭ key', llaves: 'T L2 L3 R1 R2 R3 Eb' }
    }] },
    { id: 'E5', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 R2 Eb',
      gemini: 'T L1 L2 L3 R1 R2 Eb',
      wfg: 'T 123|12-Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 2 + E♭ key', llaves: 'T L1 L2 L3 R1 R2 Eb' }
    }] },
    { id: 'F5', digitaciones: [{
      llaves: 'T L1 L2 L3 R1 Eb',
      gemini: 'T L1 L2 L3 R1 Eb',
      wfg: 'T 123|1--Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 1 + E♭ key', llaves: 'T L1 L2 L3 R1 Eb' }
    }] },
    { id: 'F#5', digitaciones: [{
      id: 'md3', etiqueta: 'Con MD 3',
      llaves: 'T L1 L2 L3 R3 Eb',
      gemini: 'T L1 L2 L3 R3 Eb',
      wfg: 'T 123|--3Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 | RH 3 + E♭ key', llaves: 'T L1 L2 L3 R3 Eb' }
    }, {
      id: 'md2', etiqueta: 'Con MD 2',
      llaves: 'T L1 L2 L3 R2 Eb',
      gemini: 'T L1 L2 L3 R2 Eb',
      wfg: 'T 123|-2-Eb',
      musescore: null,
      nota: 'Gemini la da como alternativa «corazón (2) en pasajes rápidos»; la WFG, como digitación de trino con Mi.'
    }] },
    { id: 'G5', digitaciones: [{
      llaves: 'T L1 L2 L3 Eb',
      gemini: 'T L1 L2 L3 Eb',
      wfg: 'T 123|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 + E♭ key', llaves: 'T L1 L2 L3 Eb' }
    }] },
    { id: 'G#5', digitaciones: [{
      llaves: 'T L1 L2 L3 LGs Eb',
      gemini: 'T L1 L2 L3 LGs Eb',
      wfg: 'T 123G#|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 + G♯ key (left little finger) + E♭ key', llaves: 'T L1 L2 L3 LGs Eb' }
    }] },
    { id: 'A5', digitaciones: [{
      llaves: 'T L1 L2 Eb',
      gemini: 'T L1 L2 Eb',
      wfg: 'T 12-|---Eb',
      musescore: { texto: 'Thumb + LH 1 2 + E♭ key', llaves: 'T L1 L2 Eb' }
    }] },
    { id: 'A#5', digitaciones: [{
      id: '1y1', etiqueta: '1 y 1',
      llaves: 'T L1 R1 Eb',
      gemini: 'T L1 R1 Eb',
      wfg: 'T 1--|1--Eb',
      musescore: { texto: 'Thumb + LH 1 | RH 1 + E♭ key', llaves: 'T L1 R1 Eb' }
    }, {
      id: 'pulgar', etiqueta: 'Pulgar Si♭',
      llaves: 'BbT L1 Eb',
      gemini: 'BbT L1 Eb',
      wfg: 'Bb 1--|---Eb',
      musescore: { texto: 'Or: thumb on the B♭ lever + LH 1 + E♭ key', llaves: 'BbT L1 Eb' },
      nota: 'Para pasajes sin Si natural.'
    }, {
      id: 'palanca', etiqueta: 'Palanca',
      llaves: 'T L1 RBb Eb',
      gemini: null,
      wfg: 'T 1--|Bb---Eb',
      musescore: null,
      nota: 'Sólo la WFG la escribe entera. La lámina de Gemini marca la palanca como alternativa pero no dice qué dedos quedan.'
    }] },
    { id: 'B5', digitaciones: [{
      llaves: 'T L1 Eb',
      gemini: 'T L1 Eb',
      wfg: 'B 1--|---Eb',
      musescore: { texto: 'Thumb + LH 1 + E♭ key', llaves: 'T L1 Eb' }
    }] },

    // ---------------- Octava 6 ----------------
    { id: 'C6', digitaciones: [{
      llaves: 'L1 Eb',
      gemini: 'L1 Eb',
      wfg: '1--|---Eb',
      musescore: { texto: 'LH 1 + E♭ key, thumb off', llaves: 'L1 Eb' }
    }] },
    { id: 'C#6', digitaciones: [{
      llaves: 'Eb',
      gemini: 'Eb',
      wfg: '---|---Eb',
      musescore: { texto: 'E♭ key only, thumb and fingers off', llaves: 'Eb' }
    }] },
    { id: 'D6', digitaciones: [{
      llaves: 'T L2 L3 Eb',
      gemini: 'T L2 L3 Eb',
      wfg: 'T -23|---Eb',
      musescore: { texto: 'Thumb + LH 2 3 + E♭ key', llaves: 'T L2 L3 Eb' }
    }] },
    { id: 'D#6', digitaciones: [{
      llaves: 'T L1 L2 L3 LGs R1 R2 R3 Eb',
      gemini: 'T L1 L2 L3 LGs R1 R2 R3 Eb',
      wfg: 'T 123G#|123Eb',
      musescore: { texto: 'Thumb + LH 1 2 3 + G♯ key | RH 1 2 3 + E♭ key', llaves: 'T L1 L2 L3 LGs R1 R2 R3 Eb' }
    }] },
    { id: 'E6', digitaciones: [{
      llaves: 'T L1 L2 R1 R2 Eb',
      gemini: 'T L1 L2 R1 R2 Eb',
      wfg: 'T 12-|12-Eb',
      musescore: { texto: 'Thumb + LH 1 2 | RH 1 2 + E♭ key', llaves: 'T L1 L2 R1 R2 Eb' }
    }] },
    { id: 'F6', digitaciones: [{
      llaves: 'T L1 L3 R1 Eb',
      gemini: 'T L1 L3 R1 Eb',
      wfg: 'T 1-3|1--Eb',
      musescore: { texto: 'Thumb + LH 1 3 | RH 1 + E♭ key', llaves: 'T L1 L3 R1 Eb' }
    }] },
    { id: 'F#6', digitaciones: [{
      llaves: 'T L1 L3 R3 Eb',
      gemini: 'T L1 L3 R3 Eb',
      wfg: 'B 1-3|--3Eb',
      musescore: { texto: 'Thumb + LH 1 3 | RH 3 + E♭ key', llaves: 'T L1 L3 R3 Eb' }
    }] },
    { id: 'G6', digitaciones: [{
      llaves: 'L1 L2 L3 Eb',
      gemini: 'L1 L2 L3 Eb',
      wfg: '123|---Eb',
      musescore: { texto: 'LH 1 2 3 + E♭ key, thumb off', llaves: 'L1 L2 L3 Eb' }
    }] },
    { id: 'G#6', digitaciones: [{
      llaves: 'L2 L3 LGs Eb',
      gemini: 'L2 L3 LGs Eb',
      wfg: '-23G#|---Eb',
      musescore: { texto: 'LH 2 3 + G♯ key + E♭ key, thumb off', llaves: 'L2 L3 LGs Eb' }
    }] },
    { id: 'A6', digitaciones: [{
      llaves: 'T L2 R1 Eb',
      gemini: 'T L2 R1 Eb',
      wfg: 'T -2-|1--Eb',
      musescore: { texto: 'Thumb + LH 2 | RH 1 + E♭ key', llaves: 'T L2 R1 Eb' }
    }] },
    { id: 'A#6', digitaciones: [{
      llaves: 'T R1 Tr1',
      gemini: 'L1 Tr1',
      wfg: 'T ---|1D--',
      musescore: { texto: 'Thumb + RH 1 + trill key between RH 1 and RH 2, E♭ key up', llaves: 'T R1 Tr1' },
      nota: 'La WFG y MuseScore coinciden (pulgar + MD 1 + trino 1); la lámina de Gemini traía MI 1 + trino 1, sin pulgar. Se pinta la de las dos webs.'
    }] },
    { id: 'B6', digitaciones: [{
      llaves: 'T L1 L3 Tr2',
      gemini: 'T L1 L3 Tr2',
      wfg: 'B 1-3|--D#-',
      musescore: { texto: 'Thumb + LH 1 3 + trill key between RH 2 and RH 3, E♭ key up', llaves: 'T L1 L3 Tr2' }
    }] },

    // ---------------- Octava 7 ----------------
    { id: 'C7', digitaciones: [{
      llaves: 'L1 L2 L3 LGs R1',
      gemini: 'L1 L2 L3 LGs R1',
      wfg: '123G#|1--',
      musescore: { texto: 'LH 1 2 3 + G♯ key | RH 1, thumb off, E♭ key up', llaves: 'L1 L2 L3 LGs R1' },
      nota: 'La WFG da esta para pie de Do (con pie de Si añade otra llave).'
    }] }
  ];

  // ---------------------------------------------------------------------------
  // Lector de la notación de la WFG: «[pulgar] MI|MD[pie]».
  //   pulgar: T o B = llave de Si; Bb = Si♭ de pulgar.
  //   MI: 1 2 3 (o -) y G# (meñique).
  //   MD: Bb antes del 1 = palanca; D tras el 1 = trino 1; D# tras el 2 = trino 2;
  //       1 2 3 (o -); y al final Eb, C# (Do♯ grave), C (Do grave).
  // Es la traducción documentada en wfg.woodwind.org/flute/fl_fing.html.
  // ---------------------------------------------------------------------------
  function leerWfg(cadena) {
    const llaves = [];
    let resto = cadena.trim();
    const espacio = resto.indexOf(' ');
    if (espacio !== -1) {
      const pulgar = resto.slice(0, espacio);
      resto = resto.slice(espacio + 1);
      if (pulgar === 'T' || pulgar === 'B') llaves.push('T');
      else if (pulgar === 'Bb') llaves.push('BbT');
      else throw new Error('WFG: pulgar desconocido «' + pulgar + '» en ' + cadena);
    }
    const [izq, der] = resto.split('|');
    if (der === undefined) throw new Error('WFG: falta «|» en ' + cadena);

    let dedo = 0;
    for (const t of izq.match(/G#|[123-]/g) || []) {
      if (t === 'G#') llaves.push('LGs');
      else { dedo++; if (t !== '-') llaves.push('L' + t); }
    }
    if (dedo !== 3) throw new Error('WFG: mano izquierda sin tres posiciones en ' + cadena);

    dedo = 0;
    for (const t of der.match(/Bb|D#|Eb|C#|D|C|[123-]/g) || []) {
      if (t === 'Bb') llaves.push('RBb');
      else if (t === 'D') llaves.push('Tr1');
      else if (t === 'D#') llaves.push('Tr2');
      else if (t === 'Eb') llaves.push('Eb');
      else if (t === 'C#') llaves.push('DoS');
      else if (t === 'C') llaves.push('Do');
      else { dedo++; if (t !== '-') llaves.push('R' + t); }
    }
    if (dedo !== 3) throw new Error('WFG: mano derecha sin tres posiciones en ' + cadena);
    return llaves;
  }

  // ---------------------------------------------------------------------------
  // Utilidades de conjuntos de llaves.
  // ---------------------------------------------------------------------------
  const aLista = (s) => (s ? s.split(/\s+/).filter(Boolean) : []);
  const ordenar = (lista) => ORDEN_LLAVES.filter((k) => lista.includes(k));
  const iguales = (a, b) => a.length === b.length && a.every((k) => b.includes(k));

  // Estado calculado de una digitación: qué dice cada fuente y si coinciden.
  function estadoDe(dig) {
    const pintadas = aLista(dig.llaves);
    const lecturas = [];
    if (dig.gemini) lecturas.push({ fuente: 'Gemini (Wye)', llaves: aLista(dig.gemini) });
    if (dig.wfg) lecturas.push({ fuente: 'WFG', llaves: leerWfg(dig.wfg) });
    if (dig.musescore) lecturas.push({ fuente: 'MuseScore', llaves: aLista(dig.musescore.llaves) });
    const discrepan = lecturas.filter((l) => !iguales(l.llaves, pintadas));
    const confirmada = lecturas.length >= 2 && discrepan.length === 0;
    return { confirmada, lecturas, discrepan };
  }

  // ---------------------------------------------------------------------------
  // Datos musicales derivados del identificador (C4, C#4…): nombre, altura, pentagrama.
  // ---------------------------------------------------------------------------
  const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NOMBRES = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const SEMITONOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function construirNota(entrada) {
    const m = /^([A-G])(#?)(\d)$/.exec(entrada.id);
    const letra = m[1], sost = m[2] === '#', octava = Number(m[3]);
    const familia = FAMILIAS.find((f) => f.id === letra + m[2]);
    const midi = 12 * (octava + 1) + SEMITONOS[letra] + (sost ? 1 : 0);
    // Paso en el pentagrama de clave de sol: Do4 = -2, Mi4 = 0 (1ª línea), …, Do7 = 19.
    const paso = (octava - 4) * 7 + LETRAS.indexOf(letra) - 2;
    const pentagrama = sost
      ? [{ paso, alt: '#' }, { paso: paso + 1, alt: 'b' }]
      : [{ paso, alt: null }];
    const nombre = familia.nombre + octava;
    const enarmonico = familia.enarmonico ? familia.enarmonico + octava : null;
    return {
      id: entrada.id,
      familia: familia.id,
      octava,
      midi,
      frecuencia: 440 * Math.pow(2, (midi - 69) / 12),
      nombre,
      enarmonico,
      nombreCompleto: enarmonico ? nombre + ' · ' + enarmonico : nombre,
      pentagrama,
      digitaciones: entrada.digitaciones.map((d, i) => Object.assign(
        { id: d.id || 'base', etiqueta: d.etiqueta || null, principal: i === 0 },
        d,
        { lista: ordenar(aLista(d.llaves)), estado: estadoDe(d) }
      ))
    };
  }

  const NOTAS = TABLA.map(construirNota);
  const PORID = Object.fromEntries(NOTAS.map((n) => [n.id, n]));

  // Nombre de nota para una altura MIDI cualquiera (lo usa el afinador).
  function nombreDeMidi(midi) {
    const nombres = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
    return nombres[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
  }

  const api = {
    LLAVES, ORDEN_LLAVES, FAMILIAS, TABLA, NOTAS, PORID, NOMBRES,
    leerWfg, estadoDe, nombreDeMidi, aLista, ordenar, iguales
  };
  raiz.FlautaDatos = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
