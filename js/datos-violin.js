/*
 * Tabla única de digitaciones de violín en 1.ª posición (cuerdas Sol · Re · La · Mi, de Sol3 a Si5).
 *
 * Misma arquitectura que js/datos.js (flauta): de aquí salen las tarjetas, el bucle, Pasajes, el
 * afinador, las notas largas y las láminas. No hay otra copia.
 *
 * Cada digitación guarda lo que dice CADA FUENTE, tal como se leyó el 21/12/2026, y la cuerda y
 * el dedo que se pintan (el semitono y la posición en el diapasón se calculan desde la nota y la
 * cuerda, nunca se escriben a mano). Si está confirmada o no se calcula con estadoDe():
 *   - violinonline · ViolinOnline ColorAll 1st Position (violinonline.com/fingeringchart.html,
 *                    lámina vlnfingering-1st.gif + Lesson 3 Finger Patterns). Cubre las 29 notas
 *                    cromáticas Sol3–Si5 y el 4.º dedo en Re4, La4 y Mi5.
 *   - violintuner  · Violin-Tuner.org First Position Staff Chart (violin-tuner.org/finger-chart,
 *                    lámina First-Position-Staff-Chart.png). Cubre las 29 notas y el 4.º dedo.
 *   - yamaha       · Yamaha Musical Instrument Guide — Violin Fingering
 *                    (yamaha.com/en/musical_instrument_guide/violin/play/play003.html, play_p03_01.jpg).
 *                    Cubre las 17 notas naturales Sol3–Si5 y el 4.º dedo en Re4, La4 y Mi5.
 *
 * Regla: una digitación está confirmada si la recogen al menos dos fuentes y todas dicen lo mismo
 * que lo que se pinta (misma cuerda y mismo dedo). Si no, «a confirmar con la profe».
 *
 * Se carga como script clásico (para funcionar con doble clic en index.html) y como módulo de Node
 * para el banco pruebas/violin.test.js.
 */
(function (raiz) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Las cuatro cuerdas (paleta ColorAll de ViolinOnline adaptada a los pasteles de la web):
  //   Sol = azul · Re = ámbar/dorado · La = verde · Mi = morado.
  // El color nunca va solo: cada cuerda lleva su nombre (Sol, Re, La, Mi), su número (IV–I) y grosor.
  // ---------------------------------------------------------------------------
  const CUERDAS = {
    G: { id: 'G', numero: 'IV',  nombre: 'Sol', nota: 'G3', midi: 55, color: '#2F4F8F', claro: '#EAF0FA', borde: '#92ABD8', grosor: 3.0 },
    D: { id: 'D', numero: 'III', nombre: 'Re',  nota: 'D4', midi: 62, color: '#C2741E', claro: '#FDF0E6', borde: '#E6B985', grosor: 2.3 },
    A: { id: 'A', numero: 'II',  nombre: 'La',  nota: 'A4', midi: 69, color: '#246854', claro: '#E7F6F0', borde: '#8AC5B0', grosor: 1.7 },
    E: { id: 'E', numero: 'I',   nombre: 'Mi',  nota: 'E5', midi: 76, color: '#6B48A8', claro: '#F2ECFA', borde: '#BFA7E2', grosor: 1.2 }
  };
  // De arriba abajo en el dibujo horizontal (aguda arriba, grave abajo, como el pentagrama y Yamaha).
  const ORDEN_CUERDAS = ['E', 'A', 'D', 'G'];
  const CUERDAS_GRAVE_A_AGUDO = ['G', 'D', 'A', 'E'];

  const DEDOS = {
    0: { corto: 'al aire (0)', nombre: 'cuerda al aire (sin dedos)' },
    1: { corto: '1.er dedo',   nombre: '1.er dedo (índice)' },
    2: { corto: '2.º dedo',    nombre: '2.º dedo (corazón)' },
    3: { corto: '3.er dedo',   nombre: '3.er dedo (anular)' },
    4: { corto: '4.º dedo',    nombre: '4.º dedo (meñique)' }
  };

  // Semitonos donde se suelen poner las 4 cintas guía de iniciación en 1.ª posición
  // (verificado en ViolinOnline Fingering Tape y Violin-Tuner Tape Placement Guide):
  //   cinta 1 (+2): La3, Mi4, Si4, Fa♯5 · cinta 2 (+4): Si3, Fa♯4, Do♯5, Sol♯5
  //   cinta 3 (+5): Do4, Sol4, Re5, La5 · cinta 4 (+7): Re4, La4, Mi5, Si5.
  const CINTAS = [2, 4, 5, 7];

  // Familias del selector (de Do a Si, con las octavas que entran en la 1.ª posición: Sol3–Si5).
  const FAMILIAS = [
    { id: 'C',  nombre: 'Do',  enarmonico: null,  octavas: [4, 5] },
    { id: 'C#', nombre: 'Do♯', enarmonico: 'Re♭', octavas: [4, 5] },
    { id: 'D',  nombre: 'Re',  enarmonico: null,  octavas: [4, 5] },
    { id: 'D#', nombre: 'Re♯', enarmonico: 'Mi♭', octavas: [4, 5] },
    { id: 'E',  nombre: 'Mi',  enarmonico: null,  octavas: [4, 5] },
    { id: 'F',  nombre: 'Fa',  enarmonico: null,  octavas: [4, 5] },
    { id: 'F#', nombre: 'Fa♯', enarmonico: 'Sol♭', octavas: [4, 5] },
    { id: 'G',  nombre: 'Sol', enarmonico: null,  octavas: [3, 4, 5] },
    { id: 'G#', nombre: 'Sol♯', enarmonico: 'La♭', octavas: [3, 4, 5] },
    { id: 'A',  nombre: 'La',  enarmonico: null,  octavas: [3, 4, 5] },
    { id: 'A#', nombre: 'La♯', enarmonico: 'Si♭', octavas: [3, 4, 5] },
    { id: 'B',  nombre: 'Si',  enarmonico: null,  octavas: [3, 4, 5] }
  ];

  // Grupos rápidos «Para empezar» para nivel 0 (iniciación / patrón Suzuki).
  const GRUPOS = [
    { notas: 'G3 D4 A4 E5',          etiqueta: 'Las 4 cuerdas al aire' },
    { notas: 'A4 B4 C#5 D5',         etiqueta: 'La\u00a0· Si\u00a0· Do♯\u00a0· Re (La)' },
    { notas: 'E5 F#5 G#5 A5',        etiqueta: 'Mi\u00a0· Fa♯\u00a0· Sol♯\u00a0· La (Mi)' },
    { notas: 'D4 E4 F#4 G4',         etiqueta: 'Re\u00a0· Mi\u00a0· Fa♯\u00a0· Sol (Re)' },
    { notas: 'G3 A3 B3 C4',          etiqueta: 'Sol\u00a0· La\u00a0· Si\u00a0· Do (Sol)' },
    { notas: 'A4 B4 C#5 D5 E5 F#5',  etiqueta: 'Estrellita (La a Fa♯)' },
    { notas: 'D4 E4 F4 G4 A4 B4',    etiqueta: 'Naturales en Re y La' }
  ];

  // ---------------------------------------------------------------------------
  // LA TABLA. 29 notas cromáticas de Sol3 (MIDI 55) a Si5 (MIDI 83).
  // Cada fuente anota «CUERDA:DEDO» (ej. «A:2» = cuerda La, 2.º dedo) o null si no la recoge.
  // ---------------------------------------------------------------------------
  const TABLA = [
    // ---------------- Cuerda Sol (Sol3–Do♯4) ----------------
    { id: 'G3', digitaciones: [{
      cuerda: 'G', dedo: 0,
      violinonline: 'G:0', violintuner: 'G:0', yamaha: 'G:0'
    }] },
    { id: 'G#3', digitaciones: [{
      cuerda: 'G', dedo: 1,
      violinonline: 'G:1', violintuner: 'G:1', yamaha: null
    }] },
    { id: 'A3', digitaciones: [{
      cuerda: 'G', dedo: 1,
      violinonline: 'G:1', violintuner: 'G:1', yamaha: 'G:1'
    }] },
    { id: 'A#3', digitaciones: [{
      cuerda: 'G', dedo: 2,
      violinonline: 'G:2', violintuner: 'G:2', yamaha: null
    }] },
    { id: 'B3', digitaciones: [{
      cuerda: 'G', dedo: 2,
      violinonline: 'G:2', violintuner: 'G:2', yamaha: 'G:2'
    }] },
    { id: 'C4', digitaciones: [{
      cuerda: 'G', dedo: 3,
      violinonline: 'G:3', violintuner: 'G:3', yamaha: 'G:3'
    }] },
    { id: 'C#4', digitaciones: [{
      id: '3alto', etiqueta: '3.er dedo alto',
      cuerda: 'G', dedo: 3,
      violinonline: 'G:3', violintuner: 'G:3', yamaha: null
    }, {
      id: '4bajo', etiqueta: '4.º dedo bajo',
      cuerda: 'G', dedo: 4,
      violinonline: null, violintuner: null, yamaha: null,
      nota: 'Alternativa cuando en la partitura aparece escrito como Re♭4 (4.º dedo atrás, pegado al 3.º). Las láminas consultadas anotan sólo Do♯4 con 3.er dedo.'
    }] },

    // ---------------- Cuerda Re (Re4–Sol♯4) ----------------
    { id: 'D4', digitaciones: [{
      id: 'aire', etiqueta: 'Al aire (Re)',
      cuerda: 'D', dedo: 0,
      violinonline: 'D:0', violintuner: 'D:0', yamaha: 'D:0'
    }, {
      id: '4dedo', etiqueta: '4.º dedo (Sol)',
      cuerda: 'G', dedo: 4,
      violinonline: 'G:4', violintuner: 'G:4', yamaha: 'G:4',
      nota: 'Misma altura que la cuerda Re al aire: sirve para seguir en la cuerda Sol sin cruzar el arco.'
    }] },
    { id: 'D#4', digitaciones: [{
      cuerda: 'D', dedo: 1,
      violinonline: 'D:1', violintuner: 'D:1', yamaha: null
    }] },
    { id: 'E4', digitaciones: [{
      cuerda: 'D', dedo: 1,
      violinonline: 'D:1', violintuner: 'D:1', yamaha: 'D:1'
    }] },
    { id: 'F4', digitaciones: [{
      cuerda: 'D', dedo: 2,
      violinonline: 'D:2', violintuner: 'D:2', yamaha: 'D:2'
    }] },
    { id: 'F#4', digitaciones: [{
      cuerda: 'D', dedo: 2,
      violinonline: 'D:2', violintuner: 'D:2', yamaha: null
    }] },
    { id: 'G4', digitaciones: [{
      cuerda: 'D', dedo: 3,
      violinonline: 'D:3', violintuner: 'D:3', yamaha: 'D:3'
    }] },
    { id: 'G#4', digitaciones: [{
      id: '3alto', etiqueta: '3.er dedo alto',
      cuerda: 'D', dedo: 3,
      violinonline: 'D:3', violintuner: 'D:3', yamaha: null
    }, {
      id: '4bajo', etiqueta: '4.º dedo bajo',
      cuerda: 'D', dedo: 4,
      violinonline: null, violintuner: null, yamaha: null,
      nota: 'Alternativa cuando en la partitura aparece escrito como La♭4 (4.º dedo atrás, pegado al 3.º). Las láminas consultadas anotan sólo Sol♯4 con 3.er dedo.'
    }] },

    // ---------------- Cuerda La (La4–Re♯5) ----------------
    { id: 'A4', digitaciones: [{
      id: 'aire', etiqueta: 'Al aire (La)',
      cuerda: 'A', dedo: 0,
      violinonline: 'A:0', violintuner: 'A:0', yamaha: 'A:0'
    }, {
      id: '4dedo', etiqueta: '4.º dedo (Re)',
      cuerda: 'D', dedo: 4,
      violinonline: 'D:4', violintuner: 'D:4', yamaha: 'D:4',
      nota: 'Misma altura que la cuerda La al aire: evita el salto de timbre o cruzar a la cuerda La.'
    }] },
    { id: 'A#4', digitaciones: [{
      cuerda: 'A', dedo: 1,
      violinonline: 'A:1', violintuner: 'A:1', yamaha: null
    }] },
    { id: 'B4', digitaciones: [{
      cuerda: 'A', dedo: 1,
      violinonline: 'A:1', violintuner: 'A:1', yamaha: 'A:1'
    }] },
    { id: 'C5', digitaciones: [{
      cuerda: 'A', dedo: 2,
      violinonline: 'A:2', violintuner: 'A:2', yamaha: 'A:2'
    }] },
    { id: 'C#5', digitaciones: [{
      cuerda: 'A', dedo: 2,
      violinonline: 'A:2', violintuner: 'A:2', yamaha: null
    }] },
    { id: 'D5', digitaciones: [{
      cuerda: 'A', dedo: 3,
      violinonline: 'A:3', violintuner: 'A:3', yamaha: 'A:3'
    }] },
    { id: 'D#5', digitaciones: [{
      id: '4bajo', etiqueta: '4.º dedo bajo',
      cuerda: 'A', dedo: 4,
      violinonline: 'A:4', violintuner: 'A:4', yamaha: null,
      nota: 'ViolinOnline y Violin-Tuner la anotan como Mi♭5 con 4.º dedo atrás.'
    }, {
      id: '3alto', etiqueta: '3.er dedo alto',
      cuerda: 'A', dedo: 3,
      violinonline: null, violintuner: null, yamaha: null,
      nota: 'Alternativa cuando en la partitura aparece escrito como Re♯5 (3.er dedo adelantado). Las láminas consultadas escriben Mi♭5 con 4.º dedo.'
    }] },

    // ---------------- Cuerda Mi (Mi5–Si5) ----------------
    { id: 'E5', digitaciones: [{
      id: 'aire', etiqueta: 'Al aire (Mi)',
      cuerda: 'E', dedo: 0,
      violinonline: 'E:0', violintuner: 'E:0', yamaha: 'E:0'
    }, {
      id: '4dedo', etiqueta: '4.º dedo (La)',
      cuerda: 'A', dedo: 4,
      violinonline: 'A:4', violintuner: 'A:4', yamaha: 'A:4',
      nota: 'Misma altura que la cuerda Mi al aire: suena más dulce y evita cruzar de cuerda.'
    }] },
    { id: 'F5', digitaciones: [{
      cuerda: 'E', dedo: 1,
      violinonline: 'E:1', violintuner: 'E:1', yamaha: 'E:1'
    }] },
    { id: 'F#5', digitaciones: [{
      cuerda: 'E', dedo: 1,
      violinonline: 'E:1', violintuner: 'E:1', yamaha: null
    }] },
    { id: 'G5', digitaciones: [{
      cuerda: 'E', dedo: 2,
      violinonline: 'E:2', violintuner: 'E:2', yamaha: 'E:2'
    }] },
    { id: 'G#5', digitaciones: [{
      cuerda: 'E', dedo: 2,
      violinonline: 'E:2', violintuner: 'E:2', yamaha: null
    }] },
    { id: 'A5', digitaciones: [{
      cuerda: 'E', dedo: 3,
      violinonline: 'E:3', violintuner: 'E:3', yamaha: 'E:3'
    }] },
    { id: 'A#5', digitaciones: [{
      id: '4bajo', etiqueta: '4.º dedo bajo',
      cuerda: 'E', dedo: 4,
      violinonline: 'E:4', violintuner: 'E:4', yamaha: null,
      nota: 'ViolinOnline y Violin-Tuner la anotan como Si♭5 con 4.º dedo atrás.'
    }, {
      id: '3alto', etiqueta: '3.er dedo alto',
      cuerda: 'E', dedo: 3,
      violinonline: null, violintuner: null, yamaha: null,
      nota: 'Alternativa cuando en la partitura aparece escrito como La♯5 (3.er dedo adelantado). Las láminas consultadas escriben Si♭5 con 4.º dedo.'
    }] },
    { id: 'B5', digitaciones: [{
      cuerda: 'E', dedo: 4,
      violinonline: 'E:4', violintuner: 'E:4', yamaha: 'E:4'
    }] }
  ];

  // ---------------------------------------------------------------------------
  // Texto humano y confirmación calculada.
  // ---------------------------------------------------------------------------
  function claveDe(cuerda, dedo) { return cuerda + ':' + dedo; }

  function posicionTexto(dedo, semitono) {
    if (semitono === 0 && dedo === 0) return 'al aire (sin pisar)';
    if (semitono === 1 && dedo === 1) return '1.er dedo atrás (pegado a la cejilla)';
    if (semitono === 2 && dedo === 1) return '1.er dedo (cinta C1)';
    if (semitono === 3 && dedo === 2) return '2.º dedo atrás (pegado al 1.º, entre C1 y C2)';
    if (semitono === 4 && dedo === 2) return '2.º dedo adelante (cinta C2)';
    if (semitono === 5 && dedo === 3) return '3.er dedo (cinta C3)';
    if (semitono === 6 && dedo === 3) return '3.er dedo adelantado (entre C3 y C4)';
    if (semitono === 6 && dedo === 4) return '4.º dedo atrás (pegado al 3.º)';
    if (semitono === 7 && dedo === 4) return '4.º dedo (cinta C4)';
    return DEDOS[dedo] ? DEDOS[dedo].corto : String(dedo);
  }

  function describirFuente(codigo) {
    const [c, d] = codigo.split(':');
    const cuerda = CUERDAS[c];
    const dedo = DEDOS[Number(d)];
    return 'cuerda ' + (cuerda ? cuerda.nombre : c) + ', ' + (dedo ? dedo.corto : d);
  }

  function estadoDe(dig) {
    const pintada = claveDe(dig.cuerda, dig.dedo);
    const lecturas = [];
    if (dig.violinonline) lecturas.push({ fuente: 'ViolinOnline', valor: dig.violinonline, texto: describirFuente(dig.violinonline) });
    if (dig.violintuner)  lecturas.push({ fuente: 'Violin-Tuner', valor: dig.violintuner,  texto: describirFuente(dig.violintuner) });
    if (dig.yamaha)       lecturas.push({ fuente: 'Yamaha',       valor: dig.yamaha,       texto: describirFuente(dig.yamaha) });
    const discrepan = lecturas.filter((l) => l.valor !== pintada);
    const confirmada = lecturas.length >= 2 && discrepan.length === 0;
    return { confirmada, lecturas, discrepan };
  }

  // ---------------------------------------------------------------------------
  // Datos musicales derivados del identificador (G3…B5).
  // ---------------------------------------------------------------------------
  const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NOMBRES = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const SEMITONOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function construirNota(entrada) {
    const m = /^([A-G])(#?)(\d)$/.exec(entrada.id);
    const letra = m[1], sost = m[2] === '#', octava = Number(m[3]);
    const familia = FAMILIAS.find((f) => f.id === letra + m[2]);
    const midi = 12 * (octava + 1) + SEMITONOS[letra] + (sost ? 1 : 0);
    // Paso en el pentagrama de clave de sol: Sol3 = -5, Do4 = -2, Mi4 = 0, …, Si5 = 11.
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
      digitaciones: entrada.digitaciones.map((d, i) => {
        const semitono = midi - CUERDAS[d.cuerda].midi;
        return Object.assign(
          { id: d.id || 'base', etiqueta: d.etiqueta || null, principal: i === 0 },
          d,
          { semitono, posicion: posicionTexto(d.dedo, semitono), estado: estadoDe(d) }
        );
      })
    };
  }

  const NOTAS = TABLA.map(construirNota);
  const PORID = Object.fromEntries(NOTAS.map((n) => [n.id, n]));

  function nombreDeMidi(midi) {
    const nombres = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
    return nombres[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
  }

  // Cambio entre dos digitaciones de violín (para las flechas del bucle).
  function cambiosEntre(a, b) {
    const igual = a.cuerda === b.cuerda && a.semitono === b.semitono && a.dedo === b.dedo;
    const cambiaCuerda = a.cuerda !== b.cuerda;
    return {
      igual,
      cambiaCuerda,
      desde: { cuerda: a.cuerda, semitono: a.semitono, dedo: a.dedo },
      hacia: { cuerda: b.cuerda, semitono: b.semitono, dedo: b.dedo }
    };
  }

  const api = {
    CUERDAS, ORDEN_CUERDAS, CUERDAS_GRAVE_A_AGUDO, DEDOS, CINTAS, FAMILIAS, GRUPOS,
    TABLA, NOTAS, PORID, NOMBRES,
    estadoDe, posicionTexto, describirFuente, nombreDeMidi, cambiosEntre
  };
  raiz.ViolinDatos = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
