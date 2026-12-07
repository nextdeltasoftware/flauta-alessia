/*
 * Banco de la tabla de digitaciones. Se ejecuta con:  node pruebas/datos.test.js
 *
 * Comprueba la forma de la tabla y, sobre todo, que la columna «gemini» es copia fiel de la
 * lámina original (lo lee del HTML de fuentes/gemini/, no de una transcripción mía) y que las
 * digitaciones marcadas «a confirmar» son exactamente las que se esperan. Si alguien cambia
 * una llave sin cambiar sus fuentes, la lista de avisos cambia y esto se pone rojo.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const D = require('../js/datos.js');

let fallos = 0, comprobaciones = 0;
function afirmar(cond, mensaje) {
  comprobaciones++;
  if (!cond) { fallos++; console.error('✗ ' + mensaje); }
}

// 1. Forma: 37 notas cromáticas de Do4 (60) a Do7 (96), sin huecos ni repetidas.
afirmar(D.NOTAS.length === 37, 'hay ' + D.NOTAS.length + ' notas, se esperaban 37');
D.NOTAS.forEach((n, i) => afirmar(n.midi === 60 + i, n.id + ' tiene midi ' + n.midi + ', se esperaba ' + (60 + i)));

// 2. Toda llave existe, y toda digitación tiene alguna fuente.
for (const n of D.NOTAS) {
  for (const d of n.digitaciones) {
    for (const k of D.aLista(d.llaves)) afirmar(D.LLAVES[k], n.id + ': llave desconocida ' + k);
    afirmar(d.estado.lecturas.length > 0, n.id + '/' + d.id + ' no tiene ninguna fuente');
  }
}

// 3. Las alternativas pedidas: tres Si♭ y dos Fa♯ en las octavas 4 y 5, y ninguna más.
const conAlternativas = D.NOTAS.filter((n) => n.digitaciones.length > 1).map((n) => n.id + ':' + n.digitaciones.length);
afirmar(JSON.stringify(conAlternativas) === JSON.stringify(['F#4:2', 'A#4:3', 'F#5:2', 'A#5:3']),
  'alternativas inesperadas: ' + conAlternativas.join(', '));

// 4. La columna gemini es copia de la lámina original. Se lee del HTML: name + keys de cada tarjeta.
const html = fs.readFileSync(path.join(__dirname, '../fuentes/gemini/atlas-flauta-travesera.html'), 'utf8');
const tarjetas = [...html.matchAll(/name: '([^']+)'[\s\S]*?keys: \[([^\]]*)\]/g)]
  .map((m) => ({ nombre: m[1].split(' / ')[0], llaves: m[2].match(/'([^']+)'/g).map((s) => s.slice(1, -1)) }));
afirmar(tarjetas.length === 37, 'la lámina de Gemini tiene ' + tarjetas.length + ' tarjetas leídas, se esperaban 37');
for (const t of tarjetas) {
  const nota = D.NOTAS.find((n) => n.nombre === t.nombre);
  afirmar(nota, 'la lámina trae ' + t.nombre + ' y la tabla no');
  if (!nota) continue;
  const principal = nota.digitaciones[0];
  afirmar(D.iguales(D.aLista(principal.gemini), t.llaves),
    nota.id + ': la columna gemini (' + principal.gemini + ') no es la de la lámina (' + t.llaves.join(' ') + ')');
}

// 5. El lector de la WFG, calibrado contra casos que se conocen por la propia leyenda de la WFG.
afirmar(D.iguales(D.leerWfg('T 123|123C#'), ['T', 'L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'DoS']), 'leerWfg: Do♯ grave');
afirmar(D.iguales(D.leerWfg('T 1--|Bb---Eb'), ['T', 'L1', 'RBb', 'Eb']), 'leerWfg: palanca de Si♭');
afirmar(D.iguales(D.leerWfg('B 1-3|--D#-'), ['T', 'L1', 'L3', 'Tr2']), 'leerWfg: trino 2');
afirmar(D.iguales(D.leerWfg('123G#|1--'), ['L1', 'L2', 'L3', 'LGs', 'R1']), 'leerWfg: sin pulgar con Sol♯');

// 6. Los avisos «a confirmar» son exactamente estos. Uno más o uno menos es un cambio de datos
//    que alguien tiene que mirar.
const esperados = ['C4/base', 'A#4/palanca', 'A#5/palanca', 'A#6/base'];
const avisos = [];
for (const n of D.NOTAS) for (const d of n.digitaciones) if (!d.estado.confirmada) avisos.push(n.id + '/' + d.id);
afirmar(JSON.stringify(avisos) === JSON.stringify(esperados),
  'avisos a confirmar: ' + avisos.join(', ') + ' · se esperaban: ' + esperados.join(', '));

console.log((fallos ? '✗ ' : '✓ ') + comprobaciones + ' comprobaciones, ' + fallos + ' fallo(s)');
console.log('A confirmar con la profe: ' + avisos.join(', '));
process.exit(fallos ? 1 : 0);
