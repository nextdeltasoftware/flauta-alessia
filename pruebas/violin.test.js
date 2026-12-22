/*
 * Banco de la tabla de violín (1.ª posición, Sol3–Si5) y de la detección de altura en graves.
 * Se ejecuta con:  node pruebas/violin.test.js
 *
 * Comprueba:
 *   1. Las 29 notas cromáticas Sol3 (55) a Si5 (83) sin huecos ni repetidas.
 *   2. Consistencia acústica: en TODA digitación, midi(nota) === midi(cuerda) + semitono,
 *      semitono en 0..7 y coherente con el dedo asignado (0 sólo en 0; 1 en 1–2; 2 en 3–4; 3 en 5–6; 4 en 6–7).
 *   3. Las familias cubren exactamente las 29 notas y los grupos de «Para empezar» existen y tienen <= 6 notas.
 *   4. Las alternativas esperadas (4.º dedo en Re4/La4/Mi5 y 3 alto/4 bajo en el semitono 6 de cada cuerda)
 *      y los avisos «a confirmar» calculados desde las fuentes.
 *   5. cambiosEntre distingue igual, mismo dedo, cambio de cuerda y cambio en la misma cuerda.
 *   6. El detector de altura (js/oido.js) reconoce ondas de violín con armónicos desde Sol3 (196 Hz) hasta Si5 (988 Hz)
 *      y flauta hasta Do7 (2093 Hz), sin saltar a la octava.
 */
'use strict';
const V = require('../js/datos-violin.js');

let fallos = 0, comprobaciones = 0;
function afirmar(cond, mensaje) {
  comprobaciones++;
  if (!cond) { fallos++; console.error('✗ ' + mensaje); }
}

// 1. Forma: 29 notas cromáticas de Sol3 (55) a Si5 (83), sin huecos ni repetidas.
afirmar(V.NOTAS.length === 29, 'hay ' + V.NOTAS.length + ' notas, se esperaban 29');
V.NOTAS.forEach((n, i) => afirmar(n.midi === 55 + i, n.id + ' tiene midi ' + n.midi + ', se esperaba ' + (55 + i)));

// 2. Consistencia física y musical de cada cuerda, semitono y dedo.
const RANGO_DEDO = { 0: [0], 1: [1, 2], 2: [3, 4], 3: [5, 6], 4: [6, 7] };
for (const n of V.NOTAS) {
  afirmar(n.digitaciones.length >= 1, n.id + ': sin digitaciones');
  for (const d of n.digitaciones) {
    const cuerda = V.CUERDAS[d.cuerda];
    afirmar(!!cuerda, n.id + ': cuerda desconocida ' + d.cuerda);
    afirmar(d.semitono >= 0 && d.semitono <= 7, n.id + '/' + d.id + ': semitono fuera de 1.ª posición (' + d.semitono + ')');
    afirmar(cuerda.midi + d.semitono === n.midi, n.id + '/' + d.id + ': cuerda+semitono no cuadra con midi');
    afirmar(RANGO_DEDO[d.dedo] && RANGO_DEDO[d.dedo].includes(d.semitono),
      n.id + '/' + d.id + ': dedo ' + d.dedo + ' incompatible con semitono ' + d.semitono);
    // Toda digitación principal debe estar confirmada por al menos dos fuentes.
    if (d.principal) {
      afirmar(d.estado.confirmada, n.id + ': digitación principal no confirmada');
    }
  }
}

// 3. Familias y grupos «Para empezar».
const idsFamilias = V.FAMILIAS.flatMap((f) => f.octavas.map((o) => f.id + o));
afirmar(idsFamilias.length === 29 && new Set(idsFamilias).size === 29, 'familias deben sumar 29 notas únicas');
idsFamilias.forEach((id) => afirmar(!!V.PORID[id], 'familia referencia nota inexistente: ' + id));
V.GRUPOS.forEach((g) => {
  const lista = g.notas.split(' ');
  afirmar(lista.length >= 1 && lista.length <= 6, 'grupo fuera de 1..6 notas: ' + g.etiqueta);
  lista.forEach((id) => afirmar(!!V.PORID[id], 'grupo «' + g.etiqueta + '» usa nota inexistente: ' + id));
});

// 4. Alternativas y avisos «a confirmar» exactos.
const conAlt = V.NOTAS.filter((n) => n.digitaciones.length > 1).map((n) => n.id + ':' + n.digitaciones.length);
afirmar(
  JSON.stringify(conAlt) === JSON.stringify(['C#4:2', 'D4:2', 'G#4:2', 'A4:2', 'D#5:2', 'E5:2', 'A#5:2']),
  'alternativas inesperadas: ' + conAlt.join(', ')
);
// Las tres equivalencias de 4.º dedo (Re4, La4, Mi5) están confirmadas por las tres fuentes.
['D4', 'A4', 'E5'].forEach((id) => {
  const d4 = V.PORID[id].digitaciones[1];
  afirmar(d4.dedo === 4 && d4.semitono === 7 && d4.estado.confirmada && d4.estado.lecturas.length === 3,
    id + ': 4.º dedo debe estar confirmado por 3 fuentes');
});
const esperados = ['C#4/4bajo', 'G#4/4bajo', 'D#5/3alto', 'A#5/3alto'];
const avisos = [];
for (const n of V.NOTAS) for (const d of n.digitaciones) if (!d.estado.confirmada) avisos.push(n.id + '/' + d.id);
afirmar(JSON.stringify(avisos) === JSON.stringify(esperados),
  'avisos a confirmar: ' + avisos.join(', ') + ' · se esperaban: ' + esperados.join(', '));

// 5. cambiosEntre.
const cIgual = V.cambiosEntre(V.PORID.A4.digitaciones[0], V.PORID.A4.digitaciones[0]);
afirmar(cIgual.igual && !cIgual.cambiaCuerda, 'cambiosEntre: misma nota');
const cMismaCuerda = V.cambiosEntre(V.PORID.A4.digitaciones[0], V.PORID.B4.digitaciones[0]);
afirmar(!cMismaCuerda.igual && !cMismaCuerda.cambiaCuerda && cMismaCuerda.hacia.dedo === 1, 'cambiosEntre: misma cuerda');
const cOtraCuerda = V.cambiosEntre(V.PORID.D5.digitaciones[0], V.PORID.E5.digitaciones[0]);
afirmar(!cOtraCuerda.igual && cOtraCuerda.cambiaCuerda && cOtraCuerda.desde.cuerda === 'A' && cOtraCuerda.hacia.cuerda === 'E',
  'cambiosEntre: cambio de cuerda');

// 6. Detección de altura (js/oido.js) sobre ondas sintéticas de violín (armónicos fuertes) y flauta.
//    Se ejecuta cuando oido.js exporte para Node; se verifica al cargarlo con un window mínimo.
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const ctx = { window: {}, Float32Array, Math, navigator: {}, setTimeout };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/oido.js'), 'utf8'), ctx);
const detectar = ctx.window.FlautaOido.detectarAltura;

function ondaViolin(freq, sr, len) {
  const buf = new Float32Array(len);
  // Fundamental + 2.º armónico fuerte + 3.º y 4.º (como cuerda frotada real).
  for (let i = 0; i < len; i++) {
    const ph = (2 * Math.PI * freq * i) / sr;
    buf[i] = 0.45 * Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph) + 0.08 * Math.sin(4 * ph);
  }
  return buf;
}

const SR = 48000;
for (const id of ['G3', 'G#3', 'A3', 'D4', 'A4', 'E5', 'B5']) {
  const nota = V.PORID[id];
  const r = detectar(ondaViolin(nota.frecuencia, SR, 4096), SR);
  const cents = r.frecuencia ? Math.abs(1200 * Math.log2(r.frecuencia / nota.frecuencia)) : 999;
  afirmar(r.frecuencia !== null && cents < 8, 'oido violín ' + id + ' (' + nota.frecuencia.toFixed(1) + ' Hz): detectado ' + (r.frecuencia ? r.frecuencia.toFixed(1) + ' Hz (' + cents.toFixed(1) + ' cents)' : 'null'));
}
// Y con 2.º armónico más fuerte que la fundamental (típico en la cuerda Sol del violín).
function ondaViolinArmonicoFuerte(freq, sr, len) {
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const ph = (2 * Math.PI * freq * i) / sr;
    buf[i] = 0.22 * Math.sin(ph) + 0.55 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph) + 0.14 * Math.sin(4 * ph);
  }
  return buf;
}
for (const id of ['G3', 'D4', 'A4', 'E5']) {
  const nota = V.PORID[id];
  const r = detectar(ondaViolinArmonicoFuerte(nota.frecuencia, SR, 4096), SR);
  const cents = r.frecuencia ? Math.abs(1200 * Math.log2(r.frecuencia / nota.frecuencia)) : 999;
  afirmar(r.frecuencia !== null && cents < 8, 'oido violín 2º armónico fuerte ' + id + ': ' + (r.frecuencia ? r.frecuencia.toFixed(1) + ' Hz' : 'null'));
}
// Y que siga detectando Do7 (2093 Hz) de la flauta sin regresión.
const c7Freq = 440 * Math.pow(2, (96 - 69) / 12);
const bufC7 = new Float32Array(4096);
for (let i = 0; i < bufC7.length; i++) bufC7[i] = 0.6 * Math.sin((2 * Math.PI * c7Freq * i) / SR);
const rC7 = detectar(bufC7, SR);
const centsC7 = rC7.frecuencia ? Math.abs(1200 * Math.log2(rC7.frecuencia / c7Freq)) : 999;
afirmar(rC7.frecuencia !== null && centsC7 < 8, 'oido flauta C7 (2093 Hz): detectado ' + (rC7.frecuencia ? rC7.frecuencia.toFixed(1) + ' Hz' : 'null'));

// 7. Dibujos SVG de violín y pentagrama en graves (Sol3 con 2 líneas adicionales abajo).
const ctxDib = { window: { ViolinDatos: V, FlautaDatos: require('../js/datos.js'), FlautaPasajes: require('../js/pasajes.js') }, Math };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dibujos.js'), 'utf8'), ctxDib);
const F = ctxDib.window.FlautaDibujos;

const svgG3 = F.violin(V.PORID.G3.digitaciones[0]);
afirmar(svgG3.includes('viewBox="0 0 252 86"') && svgG3.includes('aria-label='), 'F.violin: viewBox y aria-label');
['Mi', 'La', 'Re', 'Sol'].forEach((s) => afirmar(svgG3.includes('>' + s + '<'), 'F.violin: etiqueta de cuerda ' + s));
['Cintas', 'C1', 'C2', 'C3', 'C4'].forEach((s) => afirmar(svgG3.includes('>' + s + '<'), 'F.violin: etiqueta de cinta ' + s));
['1ª', '2ª', '3ª', '4ª'].forEach((s) => afirmar(!svgG3.includes('>' + s + '<'), 'F.violin no debe usar etiqueta ambigua ' + s));
afirmar(!svgG3.includes('<rect x="48"'), 'F.violin: el diapasón debe tener corte abierto a la derecha, no rectángulo cerrado');
afirmar(svgG3.includes('x2="251"') && !svgG3.includes('id="'), 'F.violin: cuerdas punteadas de continuación y sin ids duplicables');

// Escala física real de semitonos: f(k) = 1 - 2^(-k/12), pasos estrictamente decrecientes.
const xs = F.GEOMETRIA_VIOLIN.xSemitono;
afirmar(xs.length === 8, 'GEOMETRIA_VIOLIN.xSemitono debe tener 8 posiciones (0..7)');
const span = xs[7] - xs[0];
const f7 = 1 - Math.pow(2, -7 / 12);
for (let k = 1; k <= 7; k++) {
  const esperado = (1 - Math.pow(2, -k / 12)) / f7;
  const real = (xs[k] - xs[0]) / span;
  afirmar(Math.abs(real - esperado) < 0.005, 'xSemitono[' + k + '] desviado de la escala física: ' + real.toFixed(4) + ' vs ' + esperado.toFixed(4));
  if (k >= 2) {
    afirmar((xs[k] - xs[k - 1]) < (xs[k - 1] - xs[k - 2]), 'paso físico ' + k + ' debe ser menor que paso ' + (k - 1));
  }
}

// Esquema de proporción real del violín entero.
const svgProp = F.violinProporcion();
afirmar(svgProp.includes('viewBox="0 0 420 116"') && svgProp.includes('aria-label='), 'F.violinProporcion: viewBox y aria-label');
['C1', 'C2', 'C3', 'C4', 'Cejilla (0)', 'Puente', '1.ª posición (⅓ de la cuerda)', 'Resto del diapasón'].forEach((t) => {
  afirmar(svgProp.includes(t), 'F.violinProporcion: falta texto ' + t);
});
afirmar(!svgProp.includes('<defs') && !svgProp.includes('id="'), 'F.violinProporcion: sin defs/id duplicables');

const ch = V.cambiosEntre(V.PORID.D5.digitaciones[0], V.PORID.E5.digitaciones[0]);
const svgSig = F.violin(V.PORID.D5.digitaciones[0], { cambios: ch, modoFlechas: 'siguiente' });
const svgAnt = F.violin(V.PORID.E5.digitaciones[0], { cambios: ch, modoFlechas: 'anterior' });
afirmar(svgSig.includes('↓') && svgSig.includes('↑'), 'F.violin modo siguiente: flechas ↓ y ↑');
afirmar(svgAnt.includes('↓') && svgAnt.includes('↑'), 'F.violin modo anterior: flechas ↓ y ↑');

const penG3 = F.pentagrama(V.PORID.G3.pentagrama, 'Pentagrama: Sol3');
// Sol3 (paso -5) debe dibujar 5 líneas del pentagrama + 2 líneas adicionales (pasos -2 y -4) + 1 plica = 8 <line>.
const numLineasG3 = (penG3.match(/<line /g) || []).length;
afirmar(numLineasG3 === 8, 'pentagrama Sol3 debe tener 8 <line> (5 pentagrama + 2 adicionales + 1 plica), tiene ' + numLineasG3);

// 8. Integridad de despliegue offline: todos los ficheros de sw.js existen e index.html carga datos-violin.js.
const swSrc = fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8');
const idxSrc = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const bloqueFicheros = /const FICHEROS = \[([\s\S]*?)\];/.exec(swSrc);
afirmar(!!bloqueFicheros, 'sw.js debe declarar FICHEROS');
const ficherosSw = bloqueFicheros ? [...bloqueFicheros[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './') : [];
afirmar(ficherosSw.length >= 16, 'sw.js debe listar todos los ficheros locales');
ficherosSw.forEach((f) => afirmar(fs.existsSync(path.join(__dirname, '..', f)), 'sw.js referencia fichero inexistente: ' + f));
afirmar(ficherosSw.includes('js/datos-violin.js'), 'sw.js debe cachear js/datos-violin.js');
afirmar(idxSrc.includes('src="js/datos-violin.js"'), 'index.html debe cargar js/datos-violin.js');

console.log((fallos ? '✗ ' : '✓ ') + comprobaciones + ' comprobaciones, ' + fallos + ' fallo(s)');
console.log('A confirmar con la profe (violín): ' + avisos.join(', '));
process.exit(fallos ? 1 : 0);
