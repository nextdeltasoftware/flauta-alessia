/*
 * Cambio entre la vista de siempre y la «vista 2» (reordenada). Sólo cambia la apariencia: la vista 2 es
 * la clase «v2» en <html> (la pone el script de la cabecera de index.html, antes de pintar) más css/vista2.css.
 * Para volver: el botón de la cabecera, o abrir la web con ?vista=1. Para quitarla del todo, borrar
 * vista2.css, vista2.js, el botón #vista-cambio y el script de la cabecera: el resto no depende de ella.
 */
(function () {
  'use strict';
  const raiz = document.documentElement;
  const boton = document.getElementById('vista-cambio');
  const ver = document.querySelector('#grupo-ver .ver-derecha');
  const pie = document.querySelector('.selector-pie');
  const alteradas = document.getElementById('sin-alteradas').closest('label');
  const acciones = document.querySelector('.selector .selector-acciones');
  const mover = ['tapar', 'ocultar-todas'].map((id) => document.getElementById(id)).filter(Boolean)
    .map((el) => (el.id === 'tapar' ? el.closest('label') : el));

  // En la vista 2 las ayudas de estudio de las notas se van junto a «Cómo se ve»; en la de siempre, al pie del selector.
  function colocar() {
    const v2 = raiz.classList.contains('v2');
    const destino = v2 ? ver : pie;
    // «Ocultar las alteradas» es del teclado: en la vista 2 se va a su cabecera, y deja los grupos de ejemplo en paz.
    if (alteradas) { if (v2) acciones.insertBefore(alteradas, acciones.firstChild); else pie.appendChild(alteradas); }
    if (destino) mover.forEach((el) => destino.appendChild(el));
    boton.textContent = raiz.classList.contains('v2') ? 'Volver a la vista de antes' : 'Probar la vista nueva';
  }
  boton.addEventListener('click', () => {
    const nueva = !raiz.classList.contains('v2');
    raiz.classList.toggle('v2', nueva);
    try { localStorage.setItem('flauta-alessia-vista', nueva ? '2' : '1'); } catch (e) { /* modo privado */ }
    colocar();
  });
  colocar();
})();
