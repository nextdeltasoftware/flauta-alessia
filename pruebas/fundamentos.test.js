/*
 * Banco de los retos de Fundamentos. Se ejecuta con:  node pruebas/fundamentos.test.js
 *
 * Comprueba lo que, si falla, enseña mal a la niña sin que se vea: que cada reto está bien formado
 * para su tipo (una sola buena, huecos y palabras que cuadran, columnas sin repetidos), que los dibujos
 * que pide existen, que la partida no repite retos, mezcla tipos, respeta el tema elegido y apunta bien
 * la buena después de barajar, que la corrección acierta y falla cuando toca, y las estrellas.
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
const sinRepetidos = (l) => new Set(l).size === l.length;
const figuraExiste = (t) => !/^(fig|sil):/.test(t) || !!P.PORFIGURA[t.slice(4)];

// 1. Cada reto, según su tipo.
const ids = new Set();
Q.RETOS.forEach((r) => {
  const t = Q.tipoDe(r), q = r.id + ' (' + t + ')';
  afirmar(!ids.has(r.id), 'id repetido: ' + r.id);
  ids.add(r.id);
  afirmar(Q.TEMAS[r.tema], q + ': tema desconocido ' + r.tema);
  afirmar(r.texto && r.texto.trim().length > 5, q + ': sin enunciado');
  afirmar(!r.dibujo || figuraExiste(r.dibujo), q + ': dibujo con una figura que no existe');
  if (t === 'elegir') {
    afirmar(Array.isArray(r.opciones) && r.opciones.length >= 3 && sinRepetidos(r.opciones), q + ': opciones');
    afirmar(r.opciones.every(figuraExiste), q + ': opción con una figura que no existe');
  } else if (t === 'vf') {
    afirmar(typeof r.verdad === 'boolean' && r.explica && r.explica.length > 5, q + ': falta verdad o explica');
  } else if (t === 'unir') {
    afirmar(r.pares.length >= 3 && r.pares.length <= 5, q + ': de 3 a 5 pares');
    afirmar(sinRepetidos(r.pares.map((p) => p[0])) && sinRepetidos(r.pares.map((p) => p[1])), q + ': lado repetido');
    afirmar(r.pares.every((p) => figuraExiste(p[0]) && figuraExiste(p[1])), q + ': figura que no existe');
  } else if (t === 'completar') {
    afirmar(r.texto.split('___').length - 1 === r.palabras.length, q + ': huecos y palabras no cuadran');
    afirmar(sinRepetidos(r.palabras.concat(r.sobran || [])) && (r.sobran || []).length >= 1, q + ': banco con repetidas o sin despiste');
  } else if (t === 'casillas') {
    afirmar(r.texto.split('[]').length - 1 === r.numeros.length, q + ': casillas y números no cuadran');
    afirmar(r.numeros.every(Number.isInteger), q + ': un número no es entero');
  } else if (t === 'ordenar') {
    afirmar(r.orden.length >= 3 && sinRepetidos(r.orden) && r.orden.every(figuraExiste), q + ': orden');
  } else afirmar(false, q + ': tipo desconocido');
});
const cuenta = (t) => Q.RETOS.filter((r) => Q.tipoDe(r) === t).length;
['elegir', 'vf', 'unir', 'completar', 'casillas', 'ordenar'].forEach((t) => afirmar(cuenta(t) >= 8, 'al menos 8 retos de tipo ' + t + ': hay ' + cuenta(t)));
Object.keys(Q.TEMAS).forEach((t) => afirmar(Q.RETOS.filter((r) => r.tema === t).length >= 10, 'al menos 10 retos de ' + t));
afirmar(Q.RETOS.length >= 200, 'al menos 200 retos: hay ' + Q.RETOS.length);

// 2. Partidas mezcladas.
for (let semilla = 1; semilla <= 200; semilla++) {
  const partida = Q.partida(Q.POR_PARTIDA, azarFijo(semilla));
  afirmar(partida.length === Q.POR_PARTIDA, 'partida ' + semilla + ': ' + partida.length + ' retos');
  afirmar(sinRepetidos(partida.map((r) => r.id)), 'partida ' + semilla + ': reto repetido');
  afirmar(new Set(partida.map((r) => r.tipo || 'elegir')).size >= 6, 'partida ' + semilla + ': menos de 6 tipos de juego');
  partida.forEach((r) => {
    const t = Q.tipoDe(r);
    if (t === 'elegir') {
      const o = Q.RETOS.find((x) => x.id === r.id);
      afirmar(r.opciones[r.buena] === o.opciones[0], r.id + ': la buena apunta a otra opción');
    }
    if (t === 'nota') afirmar(r.opciones[r.buena] === Q.nombreDePaso(r.paso) && sinRepetidos(r.opciones), r.id + ': nota mal armada');
    if (t === 'unir') afirmar(r.derecha.some((d, i) => d !== r.pares[i][1]), r.id + ': la columna derecha viene resuelta');
    if (t === 'ordenar') afirmar(r.mezcla.some((x, i) => x !== r.orden[i]), r.id + ': viene ya ordenado');
    if (t === 'completar') afirmar(r.palabras.every((p) => r.banco.includes(p)), r.id + ': falta una palabra buena en el banco');
  });
}
// La buena de «elegir» no cae siempre en el mismo sitio.
const sitios = new Set();
for (let semilla = 1; semilla <= 50; semilla++) Q.partida(10, azarFijo(semilla)).filter((r) => r.tipo === 'elegir').forEach((r) => sitios.add(r.buena));
afirmar(sitios.size === 3, 'la buena cae en las tres posiciones: ' + [...sitios]);
// Por tema: sólo de ese tema.
for (const tema of Object.keys(Q.TEMAS)) {
  const p = Q.partida(10, azarFijo(7), [tema]);
  afirmar(p.length === 10 && p.every((r) => r.tema === tema), 'partida de ' + tema + ': ' + p.map((r) => r.tema));
}

// 3. Corrección: acierta con la buena y falla con otra.
const c = (id) => Q.preparar(Q.RETOS.find((r) => r.id === id), azarFijo(3));
const el = c('lineas');
afirmar(Q.corregir(el, el.buena).bien && !Q.corregir(el, (el.buena + 1) % 3).bien, 'corregir elegir');
afirmar(Q.corregir(c('vf-redonda-plica'), false).bien && !Q.corregir(c('vf-redonda-plica'), true).bien, 'corregir verdadero/falso');
const co = c('completar-pentagrama');
afirmar(Q.corregir(co, ['líneas', 'espacios']).bien, 'corregir completar: bien');
const coMal = Q.corregir(co, ['espacios', 'líneas']);
afirmar(!coMal.bien && JSON.stringify(coMal.detalle) === '[false,false]', 'corregir completar: cambiadas');
afirmar(Q.corregir(c('casillas-negras'), ['4', '2']).bien && !Q.corregir(c('casillas-negras'), ['4', '3']).bien, 'corregir casillas (texto escrito)');
const or = c('ordenar-tempos');
afirmar(Q.corregir(or, or.orden).bien && !Q.corregir(or, or.mezcla).bien, 'corregir ordenar');
afirmar(Q.corregir(c('unir-matices'), 0).bien && !Q.corregir(c('unir-matices'), 1).bien, 'corregir unir');

// 4. Nombres de las notas por paso: Mi en la primera línea, Sol en la segunda, Do4 abajo, La5 arriba.
afirmar([0, 2, -2, 10, 5].map(Q.nombreDePaso).join() === 'Mi,Sol,Do,La,Do', 'nombres por paso');

// 5. Estrellas.
const e = [10, 9, 8, 7, 6, 5, 4, 0].map((a) => Q.estrellas(a, 10));
afirmar(JSON.stringify(e) === JSON.stringify([3, 3, 2, 2, 1, 1, 0, 0]), 'estrellas: ' + e);

console.log((fallos ? '✗ ' : '✓ ') + comprobaciones + ' comprobaciones, ' + fallos + ' fallo(s)');
process.exit(fallos ? 1 : 0);
