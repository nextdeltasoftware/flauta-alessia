/*
 * Banco del ritmo de los pasajes. Se ejecuta con:  node pruebas/pasajes.test.js
 *
 * Comprueba lo que, si falla, hace sonar mal un pasaje sin que se vea: lo que dura cada figura con y
 * sin puntillo, en qué compás y pulso cae cada evento, cuántos compases ocupa, y la vuelta del bucle
 * (compases de espera de la primera y de las siguientes, dónde caen los acentos y que el pasaje se
 * complete hasta el final de su compás).
 */
'use strict';
const P = require('../js/pasajes.js');

let fallos = 0, comprobaciones = 0;
function afirmar(cond, mensaje) {
  comprobaciones++;
  if (!cond) { fallos++; console.error('✗ ' + mensaje); }
}
const igual = (a, b, m) => afirmar(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a) + ' · se esperaba ' + JSON.stringify(b));
const n = (figura, puntillo, nota = 'G4') => ({ tipo: 'nota', nota, figura, puntillo: !!puntillo });
const s = (figura, puntillo) => ({ tipo: 'silencio', figura, puntillo: !!puntillo });
const pasaje = (eventos, extra) => Object.assign(P.pasajeNuevo('prueba'), { eventos }, extra);

// 1. Duraciones en negras, con y sin puntillo, iguales para notas y silencios.
igual(P.FIGURAS.map((f) => P.pulsosDe(n(f.id))), [4, 2, 1, 0.5, 0.25, 0.125, 0.0625], 'figuras sin puntillo');
igual(P.FIGURAS.map((f) => P.pulsosDe(n(f.id, true))), [6, 3, 1.5, 0.75, 0.375, 0.1875, 0.09375], 'figuras con puntillo');
igual(P.FIGURAS.map((f) => P.pulsosDe(s(f.id, true))), [6, 3, 1.5, 0.75, 0.375, 0.1875, 0.09375], 'silencios con puntillo');

// 2. Dónde cae cada evento. Negra con puntillo + corchea + blanca en 4/4 llena un compás justo.
const tamborilero = pasaje([n('negra', true), n('corchea'), n('blanca'), s('negra'), n('negra')]);
const m = P.medir(tamborilero);
igual(m.posiciones.map((p) => p.inicio), [0, 1.5, 2, 4, 5], 'inicios en 4/4');
igual(m.posiciones.map((p) => [p.compas, p.pulso]), [[1, 1], [1, 2.5], [1, 3], [2, 1], [2, 2]], 'compás y pulso de cada evento');
igual([m.total, m.compases, m.falta], [6, 2, 2], 'total, compases y lo que le falta al último');
igual(P.medir(pasaje([n('blanca'), n('blanca')])).falta, 0, 'un compás justo no avisa');
igual(P.medir(pasaje([n('negra'), n('negra'), n('negra')], { compas: '3/4' })).compases, 1, '3/4: tres negras son un compás');
igual(P.medir(pasaje([])).compases, 0, 'un pasaje vacío no ocupa compases');

// 3. Compases de espera: la primera vuelta usa «entrada»; las siguientes, «entre vueltas» o, si no se
//    eligió, la entrada.
const conEspera = pasaje([n('blanca'), n('blanca')], { entrada: 3, entreVueltas: null });
igual([P.espera(conEspera, true), P.espera(conEspera, false)], [3, 3], 'entre vueltas igual que la entrada');
conEspera.entreVueltas = 1;
igual([P.espera(conEspera, true), P.espera(conEspera, false)], [3, 1], 'entre vueltas propio');
conEspera.entreVueltas = 0;
igual(P.espera(conEspera, false), 0, 'entre vueltas a cero no cae en la entrada');

// 4. Una vuelta: espera con acento en el primer pulso de cada compás, el pasaje desde el final de la
//    espera y el metrónomo hasta completar el último compás.
const v = P.vuelta(pasaje([n('blanca', true), s('negra'), n('negra')], { compas: '3/4', entrada: 2 }), true);
const de = (tipo) => v.golpes.filter((g) => g.tipo === tipo);
igual(de('espera').map((g) => [g.pulso, g.compas, g.tiempo, g.acento]),
  [[0, 1, 1, true], [1, 1, 2, false], [2, 1, 3, false], [3, 2, 1, true], [4, 2, 2, false], [5, 2, 3, false]], 'espera de dos compases de 3/4');
igual(v.golpes.filter((g) => g.tipo === 'nota' || g.tipo === 'silencio').map((g) => [g.pulso, g.tipo, g.indice]),
  [[6, 'nota', 0], [9, 'silencio', 1], [10, 'nota', 2]], 'eventos tras la espera');
igual(de('clic').map((g) => [g.pulso, g.acento]), [[6, true], [7, false], [8, false], [9, true], [10, false], [11, false]], 'metrónomo hasta cerrar el compás');
igual(v.duracion, 12, 'duración de la vuelta: 2 de espera + 2 del pasaje completado');
const siguiente = P.vuelta(pasaje([n('negra')], { entrada: 2, entreVueltas: 0 }), false);
igual([siguiente.golpes[0].tipo, siguiente.golpes[0].pulso, siguiente.duracion], ['nota', 0, 4], 'vuelta siguiente sin espera');
afirmar(v.golpes.every((g, i) => i === 0 || g.pulso >= v.golpes[i - 1].pulso), 'los golpes salen ordenados por pulso');

// 5. Lo que llega de fuera se limpia: figura desconocida o nota que no existe se descartan.
const limpio = P.limpiarPasaje({ nombre: 'x', compas: '6/8', tempo: 999, entrada: 9, eventos: [n('negra'), n('inventada'), n('negra', false, 'Z9'), s('blanca'), null] }, (id) => id === 'G4');
igual([limpio.compas, limpio.tempo, limpio.entrada, limpio.eventos.length], ['4/4', 240, 4, 2], 'limpieza de un pasaje roto');

// 6. Fusas y semifusas: dónde caen y cómo se escribe su pulso. Una semifusa con puntillo dura 3/32 de negra.
const rapido = pasaje([n('semifusa', true), n('semifusa', true), n('fusa'), n('fusa', true), n('semifusa')]);
igual(P.medir(rapido).posiciones.map((p) => P.fmtPulso(p.pulso)), ['1', '1³⁄₃₂', '1³⁄₁₆', '1⁵⁄₁₆', '1½'], 'pulsos en treintaidosavos');
igual(P.medir(rapido).total, 0.5625, 'cinco figuras rápidas suman 9/16 de negra');
igual(['1', '1½', '2¼', '3¾', '⅛', '4'].map((t, i) => P.fmtPulso([1, 1.5, 2.25, 3.75, 0.125, 3.9999999999][i])), ['1', '1½', '2¼', '3¾', '⅛', '4'], 'fracciones de siempre');
igual([P.BANDERAS.corchea, P.BANDERAS.semicorchea, P.BANDERAS.fusa, P.BANDERAS.semifusa], [1, 2, 3, 4], 'banderas de cada figura');
afirmar(P.FIGURAS.every((f, i) => i === 0 || f.pulsos === P.FIGURAS[i - 1].pulsos / 2), 'cada figura dura la mitad que la anterior');

console.log((fallos ? '✗ ' : '✓ ') + comprobaciones + ' comprobaciones, ' + fallos + ' fallo(s)');
process.exit(fallos ? 1 : 0);
