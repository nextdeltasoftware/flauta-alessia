/*
 * Banco del quiz de Fundamentos. Se ejecuta con:  node pruebas/fundamentos.test.js
 *
 * Comprueba lo que, si falla, enseña mal a la niña sin que se vea: que cada pregunta tiene una sola
 * respuesta buena y ninguna repetida, que los dibujos que pide existen, que la partida no repite
 * preguntas, mezcla temas y apunta bien cuál es la buena después de barajar, y las estrellas.
 */
'use strict';
const Q = require('../js/fundamentos-datos.js');
const P = require('../js/pasajes.js');

let fallos = 0, comprobaciones = 0;
function afirmar(cond, mensaje) {
  comprobaciones++;
  if (!cond) { fallos++; console.error('✗ ' + mensaje); }
}

// Azar fijo y reproducible (generador congruencial), para que el banco dé siempre lo mismo.
function azarFijo(semilla) {
  let s = semilla;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// 1. Las preguntas, una a una.
const ids = new Set();
const figuraExiste = (t) => !/^(fig|sil):/.test(t) || !!P.PORFIGURA[t.slice(4)];
Q.PREGUNTAS.forEach((p) => {
  afirmar(!ids.has(p.id), 'id repetido: ' + p.id);
  ids.add(p.id);
  afirmar(Q.TEMAS[p.tema], p.id + ': tema desconocido ' + p.tema);
  afirmar(p.texto && p.texto.trim().length > 5, p.id + ': sin enunciado');
  afirmar(Array.isArray(p.opciones) && p.opciones.length >= 3, p.id + ': menos de tres opciones');
  afirmar(new Set(p.opciones).size === p.opciones.length, p.id + ': opciones repetidas');
  afirmar(p.opciones.every(figuraExiste), p.id + ': opción con una figura que no existe');
  afirmar(!p.dibujo || figuraExiste(p.dibujo), p.id + ': dibujo con una figura que no existe');
});
afirmar(Q.PREGUNTAS.length >= 40, 'al menos 40 preguntas, para que las partidas varíen: hay ' + Q.PREGUNTAS.length);
Object.keys(Q.TEMAS).forEach((t) => afirmar(Q.PREGUNTAS.filter((p) => p.tema === t).length >= 5, 'al menos 5 preguntas de ' + t));

// 2. Las partidas: muchas, con azares distintos.
for (let semilla = 1; semilla <= 200; semilla++) {
  const partida = Q.partida(Q.POR_PARTIDA, azarFijo(semilla));
  afirmar(partida.length === Q.POR_PARTIDA, 'partida ' + semilla + ': ' + partida.length + ' preguntas');
  afirmar(new Set(partida.map((p) => p.id)).size === partida.length, 'partida ' + semilla + ': pregunta repetida');
  const temas = new Set(partida.map((p) => p.tema));
  afirmar(temas.size === Object.keys(Q.TEMAS).length, 'partida ' + semilla + ': no salen todos los temas');
  partida.forEach((p) => {
    const original = Q.PREGUNTAS.find((o) => o.id === p.id);
    afirmar(p.opciones[p.buena] === original.opciones[0], 'partida ' + semilla + ', ' + p.id + ': la buena apunta a otra opción');
    afirmar(p.opciones.slice().sort().join('|') === original.opciones.slice().sort().join('|'), p.id + ': barajar perdió o cambió opciones');
  });
}
// La buena no cae siempre en el mismo sitio (si el barajado no barajara, caería siempre en la 0).
const sitios = new Set();
for (let semilla = 1; semilla <= 50; semilla++) Q.partida(10, azarFijo(semilla)).forEach((p) => sitios.add(p.buena));
afirmar(sitios.size === 3, 'la buena cae en las tres posiciones: ' + [...sitios]);

// 3. Estrellas.
const e = [10, 9, 8, 7, 6, 5, 4, 0].map((a) => Q.estrellas(a, 10));
afirmar(JSON.stringify(e) === JSON.stringify([3, 3, 2, 2, 1, 1, 0, 0]), 'estrellas: ' + e);

console.log((fallos ? '✗ ' : '✓ ') + comprobaciones + ' comprobaciones, ' + fallos + ' fallo(s)');
process.exit(fallos ? 1 : 0);
