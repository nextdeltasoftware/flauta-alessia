/*
 * Dibujos vectoriales: pentagrama, flauta y mascotas.
 *
 * El pentagrama y la flauta son los de la lámina de Gemini (fuentes/gemini/), con su paleta:
 * mano izquierda en azul, mano derecha en coral. Lo que cambia frente a Gemini:
 *   - la flauta se dibuja desde una tabla de geometría (GEOMETRIA) en vez de a mano, para poder
 *     marcar cualquier llave (las que cambian hacia la nota siguiente, en el modo bucle);
 *   - el color nunca va solo: las llaves que cambian llevan además una flecha (↓ baja, ↑ levanta)
 *     y el dibujo lleva un texto alternativo con las llaves en palabras.
 * Las mascotas (jirafa, caballito de mar, arcoíris) son las de Gemini y se pintan siempre fuera
 * del dibujo de la flauta.
 */
(function (raiz) {
  'use strict';

  // Banderas y ganchos de cada figura: la tabla es la de pasajes.js. Se lee al dibujar, no al cargar,
  // porque pasajes.js se carga después que este fichero.
  const banderasDe = (id) => ((raiz.FlautaPasajes && raiz.FlautaPasajes.BANDERAS) || {})[id] || 0;

  const COLOR = {
    MI: { lleno: '#2F4F8F', borde: '#92ABD8', texto: '#6F89BA' },
    MD: { lleno: '#D65A3E', borde: '#E2A292', texto: '#C27A69' },
    // Pulsar y soltar con colores distintos (además de la flecha), para verlo de un vistazo al tocar.
    baja: '#2E9E5B',
    levanta: '#8E5BC9'
  };

  // ---------------------------------------------------------------------------
  // Geometría de la flauta (coordenadas de la lámina de Gemini, viewBox 0 0 246 84).
  // caja: rectángulo que la envuelve (para el anillo de «cambia» y la flecha).
  // ---------------------------------------------------------------------------
  const GEOMETRIA = {
    LGs: { forma: 'rect', x: 85, y: 7, w: 21, h: 11.5, rx: 4, txt: 'Sol♯', tx: 95.5, ty: 15.2, ts: 6.8 },
    L1:  { forma: 'circ', cx: 26, cy: 39, r: 9.1, txt: '1', ts: 9.1 },
    L2:  { forma: 'circ', cx: 59, cy: 39, r: 9.1, txt: '2', ts: 9.1 },
    L3:  { forma: 'circ', cx: 83, cy: 33.5, r: 9.1, txt: '3', ts: 9.1 },
    BbT: { forma: 'rect', x: 22, y: 59, w: 19, h: 13, rx: 4, txt: 'Si♭', tx: 31.5, ty: 68, ts: 6.9 },
    T:   { forma: 'rect', x: 45, y: 58, w: 25, h: 15, rx: 6, txt: 'P', tx: 57.5, ty: 68.5, ts: 8.8 },
    R1:  { forma: 'circ', cx: 141, cy: 39, r: 9.1, txt: '1', ts: 9.1 },
    R2:  { forma: 'circ', cx: 164, cy: 39, r: 9.1, txt: '2', ts: 9.1 },
    R3:  { forma: 'circ', cx: 187, cy: 39, r: 9.1, txt: '3', ts: 9.1 },
    RBb: { forma: 'rect', x: 121, y: 59.5, w: 17, h: 12, rx: 3.5, txt: 'Si♭', tx: 129.5, ty: 67.8, ts: 6.3 },
    Tr1: { forma: 'rect', x: 144, y: 59.5, w: 17, h: 12, rx: 3.5, txt: 'Tr1', tx: 152.5, ty: 67.8, ts: 6.3 },
    Tr2: { forma: 'rect', x: 167, y: 59.5, w: 17, h: 12, rx: 3.5, txt: 'Tr2', tx: 175.5, ty: 67.8, ts: 6.3 },
    Eb:  { forma: 'path', d: 'M201,29 L210,29 C213,29 215,35 214,43 C213,49.5 210,54 206,54 C201,54 199,49.5 199,42 C199,35 200,29 201,29 Z',
           caja: { x: 199, y: 29, w: 16, h: 25 }, txt: 'Mi♭', tx: 206.5, ty: 44, ts: 6.5 },
    Do:  { forma: 'rect', x: 218, y: 30, w: 22, h: 11, rx: 5, txt: 'Do', tx: 229, ty: 38, ts: 6.8 },
    DoS: { forma: 'path', d: 'M218,44 L240,44 L240,51.5 C240,56 235,58.5 229,58.5 C223,58.5 218,56 218,51.5 Z',
           caja: { x: 218, y: 44, w: 22, h: 14.5 }, txt: 'Do♯', tx: 229, ty: 53.8, ts: 6.3 }
  };

  function cajaDe(g) {
    if (g.forma === 'circ') return { x: g.cx - g.r, y: g.cy - g.r, w: 2 * g.r, h: 2 * g.r };
    if (g.forma === 'rect') return { x: g.x, y: g.y, w: g.w, h: g.h };
    return g.caja;
  }

  /*
   * Dibujo de la flauta.
   *   pulsadas: lista de llaves bajadas.
   *   opciones.cambios: { baja: [...], levanta: [...] } → anillo y flecha en esas llaves: verde pulsar, morado soltar.
   *   opciones.etiqueta: texto alternativo (si no, se compone con las llaves pulsadas).
   */
  function flauta(pulsadas, opciones) {
    const op = opciones || {};
    const cambios = op.cambios || { baja: [], levanta: [] };
    const D = raiz.FlautaDatos;
    let cuerpo = '';

    for (const id of D.ORDEN_LLAVES) {
      const g = GEOMETRIA[id];
      const mano = D.LLAVES[id].mano;
      const on = pulsadas.includes(id);
      const c = COLOR[mano];
      const relleno = on ? c.lleno : '#FFFFFF';
      const borde = on ? c.lleno : c.borde;
      const colorTxt = on ? '#FFFFFF' : c.texto;
      const peso = on ? 800 : 700;
      const comun = `fill="${relleno}" stroke="${borde}" stroke-width="1.5" class="llave" data-llave="${id}"`;
      if (g.forma === 'circ') cuerpo += `<circle cx="${g.cx}" cy="${g.cy}" r="${g.r}" ${comun}/>`;
      else if (g.forma === 'rect') cuerpo += `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="${g.rx}" ${comun}/>`;
      else cuerpo += `<path d="${g.d}" ${comun}/>`;
      const tx = g.forma === 'circ' ? g.cx : g.tx;
      const ty = g.forma === 'circ' ? g.cy + 3.4 : g.ty;
      cuerpo += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="${g.ts}" font-weight="${peso}" fill="${colorTxt}">${g.txt}</text>`;
    }

    // Marcas de cambio hacia la nota siguiente: anillo + flecha (el color no va solo).
    let marcas = '';
    const marcar = (id, flecha, color) => {
      const b = cajaDe(GEOMETRIA[id]);
      marcas += `<rect class="anillo-cambio" x="${(b.x - 2.6).toFixed(1)}" y="${(b.y - 2.6).toFixed(1)}" width="${(b.w + 5.2).toFixed(1)}" height="${(b.h + 5.2).toFixed(1)}" rx="6" fill="none" stroke="${color}" stroke-width="2.4"/>`;
      const fx = b.x + b.w + 1, fy = b.y - 1;
      marcas += `<circle cx="${fx}" cy="${fy}" r="6" fill="${color}"/><text x="${fx}" y="${fy + 3.3}" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">${flecha}</text>`;
    };
    cambios.baja.forEach((id) => marcar(id, '↓', COLOR.baja));
    cambios.levanta.forEach((id) => marcar(id, '↑', COLOR.levanta));

    const etiqueta = op.etiqueta || ('Llaves pulsadas: ' + (pulsadas.length
      ? pulsadas.map((k) => D.LLAVES[k].nombre).join(', ')
      : 'ninguna'));

    return `<svg class="flauta" viewBox="0 0 252 86" role="img" aria-label="${etiqueta}" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(3,1)">
      <rect x="2" y="3" width="110" height="78" rx="9" fill="#EAF0FA" opacity="0.7"/>
      <rect x="118" y="3" width="126" height="78" rx="9" fill="#FDEEE9" opacity="0.7"/>
      <text x="18" y="13.5" text-anchor="middle" font-size="7.8" font-weight="800" fill="#2F4F8F">MI</text>
      <text x="181" y="13.5" text-anchor="middle" font-size="7.8" font-weight="800" fill="#D65A3E">MD</text>
      <line x1="115" y1="8" x2="115" y2="76" stroke="#C5BDD6" stroke-width="1.4" stroke-dasharray="3,2"/>
      <circle cx="10" cy="39" r="2.7" fill="#ECEFF5" stroke="#9EA8BA" stroke-width="1" stroke-dasharray="1.6,1.2"/>
      <circle cx="43" cy="39" r="2.7" fill="#ECEFF5" stroke="#9EA8BA" stroke-width="1" stroke-dasharray="1.6,1.2"/>
      <circle cx="102" cy="33.5" r="2.7" fill="#ECEFF5" stroke="#9EA8BA" stroke-width="1" stroke-dasharray="1.6,1.2"/>
      <circle cx="125" cy="39" r="2.7" fill="#ECEFF5" stroke="#9EA8BA" stroke-width="1" stroke-dasharray="1.6,1.2"/>
      ${cuerpo}${marcas}
      </g></svg>`;
  }

  // ---------------------------------------------------------------------------
  // Geometría del diapasón de violín en 1.ª posición (viewBox 0 0 252 86, misma proporción que la flauta).
  // Orientación horizontal (como Yamaha y el pentagrama): aguda arriba (Mi), grave abajo (Sol);
  // cejilla (al aire = 0) a la izquierda, dedos 1 → 4 hacia la derecha, con las 4 cintas guía (+2, +4, +5, +7).
  // Las posiciones x siguen la escala física real de la cuerda vibrante: f(k) = 1 - 2^(-k/12),
  // así la relación de distancias entre cejilla y cintas C1–C4 es fiel a un violín real.
  // ---------------------------------------------------------------------------
  const FRAC_SEMITONO = Array.from({ length: 8 }, (_, k) => 1 - Math.pow(2, -k / 12));
  const VIOLIN_X0 = 51.5;
  const VIOLIN_SPAN_1POS = 172; // De cejilla (0) a 4.ª cinta (+7): deja tramo abierto a la derecha.
  const GEOMETRIA_VIOLIN = {
    yCuerda: { E: 22, A: 39, D: 56, G: 73 },
    fraccionSemitono: FRAC_SEMITONO,
    xSemitono: FRAC_SEMITONO.map((f) => Number((VIOLIN_X0 + (VIOLIN_SPAN_1POS * f) / FRAC_SEMITONO[7]).toFixed(1))),
    cintas: [
      { semitono: 2, etiqueta: 'C1' },
      { semitono: 4, etiqueta: 'C2' },
      { semitono: 5, etiqueta: 'C3' },
      { semitono: 7, etiqueta: 'C4' }
    ]
  };

  /*
   * Dibujo del diapasón del violín (zoom de 1.ª posición: primer tercio de la cuerda).
   *   dig: { cuerda: 'G'|'D'|'A'|'E', dedo: 0..4, semitono: 0..7, posicion }
   *   opciones.cambios: resultado de ViolinDatos.cambiosEntre(a, b)
   *   opciones.modoFlechas: 'siguiente' | 'anterior'
   *   opciones.etiqueta: texto alternativo accesible.
   */
  function violin(dig, opciones) {
    const op = opciones || {};
    const V = raiz.ViolinDatos;
    const G = GEOMETRIA_VIOLIN;
    const activa = V.CUERDAS[dig.cuerda];

    // Cintas guía de iniciación (discontinuas sobre el diapasón + rótulo Cintas / 0 / C1–C4 arriba).
    let cintas = `<text x="21" y="10.2" text-anchor="middle" font-size="6.4" font-weight="800" fill="#8C7440">Cintas</text>`;
    cintas += `<text x="${G.xSemitono[0]}" y="10.5" text-anchor="middle" font-size="7.2" font-weight="800" fill="#6F6782">0</text>`;
    for (const c of G.cintas) {
      const x = G.xSemitono[c.semitono];
      cintas += `<line x1="${x}" y1="15" x2="${x}" y2="81" stroke="#FFF4D6" stroke-opacity="0.42" stroke-width="1.5" stroke-dasharray="2.6,2.4"/>`;
      cintas += `<text x="${x}" y="10.5" text-anchor="middle" font-size="7.0" font-weight="800" fill="#8C7440">${c.etiqueta}</text>`;
    }

    // Las 4 cuerdas + pastillas con nombre a la izquierda (el color nunca va solo).
    // Las cuerdas continúan punteadas tras el corte del diapasón para mostrar que siguen hacia el puente.
    let cuerdas = '';
    for (const cid of V.ORDEN_CUERDAS) {
      const c = V.CUERDAS[cid];
      const y = G.yCuerda[cid];
      const esActiva = cid === dig.cuerda;
      cuerdas += `<rect x="4" y="${y - 7.2}" width="34" height="14.4" rx="5.5" fill="${esActiva ? c.color : c.claro}" stroke="${esActiva ? c.color : c.borde}" stroke-width="1.3"/>`;
      cuerdas += `<text x="21" y="${y + 3.1}" text-anchor="middle" font-size="8.6" font-weight="800" fill="${esActiva ? '#FFFFFF' : c.color}">${c.nombre}</text>`;
      if (esActiva) {
        cuerdas += `<line x1="52" y1="${y}" x2="239" y2="${y}" stroke="${c.color}" stroke-opacity="0.48" stroke-width="${c.grosor + 4.2}" stroke-linecap="round"/>`;
      }
      cuerdas += `<line x1="52" y1="${y}" x2="239" y2="${y}" stroke="${esActiva ? '#FFFFFF' : c.borde}" stroke-opacity="${esActiva ? '0.96' : '0.68'}" stroke-width="${esActiva ? c.grosor + 0.5 : c.grosor}" stroke-linecap="round"/>`;
      cuerdas += `<line x1="242" y1="${y}" x2="251" y2="${y}" stroke="${esActiva ? c.color : c.borde}" stroke-opacity="${esActiva ? '0.78' : '0.5'}" stroke-width="${c.grosor}" stroke-dasharray="2.2,2.2" stroke-linecap="round"/>`;
    }

    // Punto principal de la nota actual.
    const cx = G.xSemitono[dig.semitono];
    const cy = G.yCuerda[dig.cuerda];
    let dedoSvg = '';
    if (dig.dedo === 0) {
      dedoSvg = `<circle cx="${cx}" cy="${cy}" r="8.2" fill="#FFFFFF" stroke="${activa.color}" stroke-width="2.4"/>
        <text x="${cx}" y="${cy + 3.4}" text-anchor="middle" font-size="10" font-weight="800" fill="${activa.color}">0</text>`;
    } else {
      dedoSvg = `<circle cx="${cx}" cy="${cy}" r="8.4" fill="${activa.color}" stroke="#FFFFFF" stroke-width="1.8"/>
        <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10.2" font-weight="800" fill="#FFFFFF">${dig.dedo}</text>`;
    }

    // Marcas de cambio en modo bucle: anillo + flecha (↓ verde pulsar/entrar, ↑ morado soltar/dejar).
    let marcas = '';
    const ch = op.cambios;
    if (ch && !ch.igual) {
      const marcaAnillo = (pt, flecha, color, fantasma) => {
        const px = G.xSemitono[pt.semitono];
        const py = G.yCuerda[pt.cuerda];
        if (fantasma) {
          marcas += `<circle cx="${px}" cy="${py}" r="8.0" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="2" stroke-dasharray="2.8,2"/>
            <text x="${px}" y="${py + 3.4}" text-anchor="middle" font-size="9.2" font-weight="800" fill="#FFFFFF">${pt.dedo}</text>`;
        } else {
          marcas += `<circle class="anillo-cambio" cx="${px}" cy="${py}" r="10.6" fill="none" stroke="${color}" stroke-width="2.3"/>`;
        }
        const fx = px + 8.8, fy = py - 7.2;
        marcas += `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="5.6" fill="${color}"/>
          <text x="${fx.toFixed(1)}" y="${(fy + 3.1).toFixed(1)}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#FFFFFF">${flecha}</text>`;
      };
      if (op.modoFlechas === 'anterior') {
        // Desde la anterior: morado fantasma donde estabas, verde en el dedo actual que acabas de poner.
        if (ch.desde.dedo > 0 || ch.cambiaCuerda) marcaAnillo(ch.desde, '↑', COLOR.levanta, true);
        marcaAnillo(ch.hacia, '↓', COLOR.baja, false);
      } else {
        // Hacia la siguiente: morado en el dedo actual si se suelta, verde fantasma donde va el siguiente.
        if (ch.desde.dedo > 0) marcaAnillo(ch.desde, '↑', COLOR.levanta, false);
        marcaAnillo(ch.hacia, '↓', COLOR.baja, true);
      }
    }

    // Diapasón abierto a la derecha con borde rasgado en zigzag: deja claro que es un zoom de 1.ª posición.
    const diapasonPath = 'M55,14 L241,14 L237,25 L242,36 L237,48 L242,60 L237,71 L241,82 L55,82 Q48,82 48,75 L48,21 Q48,14 55,14 Z';
    const cortePath = 'M241,14 L237,25 L242,36 L237,48 L242,60 L237,71 L241,82';
    const etiqueta = op.etiqueta || ('Cuerda ' + activa.nombre + ', ' + (dig.posicion || V.posicionTexto(dig.dedo, dig.semitono)));
    return `<svg class="flauta violin-diapason" viewBox="0 0 252 86" role="img" aria-label="${etiqueta}" xmlns="http://www.w3.org/2000/svg">
      <path d="M41,30 L49,25 L49,71 L41,66 Z" fill="#D9A46B" stroke="#9E6B3B" stroke-width="1"/>
      <path d="${diapasonPath}" fill="#3B3447" stroke="#2C2636" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="${cortePath}" fill="none" stroke="#FFF4D6" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="49" y="14.6" width="5" height="66.8" rx="1.8" fill="#F5EFE4" stroke="#B8AD9E" stroke-width="0.9"/>
      ${cintas}${cuerdas}${dedoSvg}${marcas}
    </svg>`;
  }

  /*
   * Esquema de proporción real del violín entero (de la cejilla al puente): muestra qué fracción del
   * diapasón ocupa la 1.ª posición (hasta C4 = 1/3 de la cuerda, antes de entrar en el cuerpo) y dónde
   * caen exactamente las 4 cintas guía (+2, +4, +5, +7 semitonos). Sin <defs> con id para poder
   * insertarlo varias veces en pantalla o al imprimir.
   */
  function violinProporcion(etiqueta) {
    const V = raiz.ViolinDatos;
    const xCejilla = 54;
    const largoCuerda = 288; // De cejilla (54) a puente (342).
    const xPuente = xCejilla + largoCuerda; // 342
    const xFinDiapason = Number((xCejilla + largoCuerda * 0.823).toFixed(1)); // 291.0 (270/328)
    const xCuerpo = Number((xCejilla + largoCuerda * 0.396).toFixed(1)); // 168.0 (130/328)
    const xC = (st) => Number((xCejilla + largoCuerda * FRAC_SEMITONO[st]).toFixed(1));
    const x1Pos = xC(7); // 149.8 (33,3 % de la cuerda)

    // Cintas guía en su posición física real sobre el diapasón completo.
    let cintasSvg = '';
    for (const c of GEOMETRIA_VIOLIN.cintas) {
      const x = xC(c.semitono);
      // En C2 y C3 (sólo 1 semitono de distancia) separamos 1.4 px la etiqueta de texto para que respire; la línea va en x exacta.
      const xTxt = c.semitono === 4 ? x - 1.4 : (c.semitono === 5 ? x + 1.4 : x);
      cintasSvg += `<line x1="${x}" y1="43" x2="${x}" y2="75" stroke="#FFF4D6" stroke-width="1.6" stroke-dasharray="2.4,1.8"/>`;
      cintasSvg += `<text x="${xTxt.toFixed(1)}" y="38" text-anchor="middle" font-size="7.4" font-weight="800" fill="#8C7440">${c.etiqueta}</text>`;
    }

    // Las 4 cuerdas (Mi arriba → Sol abajo) desde cejilla hasta cordal pasando por el puente.
    const ys = { E: 48, A: 55.3, D: 62.7, G: 70 };
    let cuerdasSvg = '';
    for (const cid of V.ORDEN_CUERDAS) {
      const c = V.CUERDAS[cid];
      const y = ys[cid];
      cuerdasSvg += `<line x1="${xCejilla}" y1="${y}" x2="386" y2="${y}" stroke="${c.color}" stroke-width="${Math.max(1.1, c.grosor * 0.68).toFixed(1)}" stroke-opacity="0.9"/>`;
    }

    const alt = etiqueta || 'Proporción real del violín: la primera posición y las cuatro cintas C1 a C4 ocupan el primer tercio de la cuerda, antes de llegar al cuerpo';
    return `<svg class="violin-proporcion" viewBox="0 0 420 116" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">
      <!-- Cuerpo del violín (silueta estilizada desde el talón del mástil x=168) -->
      <path d="M${xCuerpo},44 C180,14 238,14 252,32 C258,40 274,40 280,30 C298,8 378,8 398,38 C406,50 406,68 398,80 C378,110 298,110 280,88 C274,78 258,78 252,86 C238,104 180,104 ${xCuerpo},74 Z" fill="#F2CFA0" stroke="#B77B42" stroke-width="1.6"/>
      <!-- Efes decorativas -->
      <path d="M312,33 C316,28 326,29 332,33 M312,85 C316,90 326,89 332,85" fill="none" stroke="#8C5828" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Clavijero y voluta -->
      <path d="M12,59 C12,50 22,47 26,52 L54,46 L54,72 L26,66 C22,71 12,68 12,59 Z" fill="#D9A46B" stroke="#9E6B3B" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="19" cy="59" r="3.4" fill="#B77B42"/>
      <line x1="33" y1="42" x2="33" y2="49" stroke="#5A3B22" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="42" y1="41" x2="42" y2="48" stroke="#5A3B22" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="33" y1="69" x2="33" y2="76" stroke="#5A3B22" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="42" y1="70" x2="42" y2="77" stroke="#5A3B22" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Diapasón entero (ébano, ligeramente ensanchado hacia el puente) -->
      <path d="M${xCejilla},44 L${xFinDiapason},40.5 L${xFinDiapason},77.5 L${xCejilla},74 Z" fill="#3B3447" stroke="#2C2636" stroke-width="1.2"/>
      <!-- Zona destacada de 1.ª posición (lo que amplían las tarjetas) -->
      <rect x="${xCejilla}" y="42.5" width="${(x1Pos - xCejilla).toFixed(1)}" height="33" rx="2" fill="#FFF4D6" fill-opacity="0.16" stroke="#E5B96B" stroke-width="1.2" stroke-dasharray="3,2"/>
      <!-- Cejilla -->
      <rect x="${xCejilla - 2}" y="43.5" width="4" height="31" rx="1.2" fill="#F5EFE4" stroke="#B8AD9E" stroke-width="0.9"/>
      <!-- Puente y cordal -->
      <rect x="${xPuente - 2}" y="43" width="4" height="32" rx="1.2" fill="#FFF2DC" stroke="#9E6B3B" stroke-width="1"/>
      <path d="M366,47 L394,45 L394,73 L366,71 Z" fill="#2C2636"/>
      ${cintasSvg}${cuerdasSvg}
      <!-- Cotas claras -->
      <path d="M${xCejilla},23 L${xCejilla},18 L${x1Pos},18 L${x1Pos},23" fill="none" stroke="#8C7440" stroke-width="1.3"/>
      <text x="${((xCejilla + x1Pos) / 2).toFixed(1)}" y="13" text-anchor="middle" font-size="8.6" font-weight="800" fill="#6F5320">1.ª posición (⅓ de la cuerda)</text>
      <path d="M${x1Pos + 2},92 L${x1Pos + 2},97 L${xFinDiapason},97 L${xFinDiapason},92" fill="none" stroke="#5E5870" stroke-width="1.1"/>
      <text x="${((x1Pos + xFinDiapason) / 2).toFixed(1)}" y="109" text-anchor="middle" font-size="8" font-weight="700" fill="#5E5870">Resto del diapasón (posiciones altas)</text>
      <text x="${xCejilla}" y="92" text-anchor="middle" font-size="8" font-weight="800" fill="#5E5870">Cejilla (0)</text>
      <line x1="${xPuente}" y1="77" x2="${xPuente}" y2="98" stroke="#8C5828" stroke-width="1" stroke-dasharray="2,2"/>
      <text x="${xPuente}" y="109" text-anchor="middle" font-size="8" font-weight="800" fill="#8C5828">Puente</text>
    </svg>`;
  }

  /*
   * Pentagrama en clave de sol (el de Gemini). notas: [{ paso, alt }], paso Sol3 = -5 … Do7 = 19.
   * Con dos notas (enarmónicos) las pinta lado a lado con un «=».
   */
  /*
   * Clave de sol para un pentagrama cuya primera línea está en y0 y cuyas líneas distan gap. El rizo
   * se enrosca en la segunda línea (la del Sol). La usan el pentagrama de las tarjetas y Fundamentos.
   */
  function claveSol(y0, gap, x) {
    const s = gap / 8;
    return `
      <g class="clave-sol" transform="translate(${x || 0}, ${(y0 - 18 * s).toFixed(2)}) scale(${s.toFixed(4)})" fill="none" stroke="#2C303A" stroke-linecap="round" stroke-linejoin="round">
        <path d="M23,59 C18,63 12,60 13,55 C14,51 19,51 20,55 C20.5,57 19,59 17.5,58" stroke-width="1.95" fill="#2C303A" fill-opacity="0.12"/>
        <path d="M22.5,58.5 L20,11 C20,5.5 25.5,4.5 27.5,9 C29.5,14 23,21 16.5,27.5 C10,34 9,43.5 14.5,48.5 C20,53 29.5,50 30,43 C30.5,36.5 24.5,33.5 19.5,35.5 C15.5,37 15,42 18,44.5 C20.5,46.5 24,45 23.5,41.5" stroke-width="2.15"/>
        <circle cx="20" cy="42" r="1.4" fill="#6B53A0" stroke="none"/>
      </g>`;
  }

  // figura (opcional, sólo con una nota): { id: 'redonda'…'semifusa', puntillo } para Pasajes. Sin ella
  // se pinta como hasta ahora (cabeza rellena y plica), que es lo que usan Notas y las láminas.
  function pentagrama(notas, etiqueta, figura) {
    const W = 116, H = 86;
    const maxPaso = Math.max(...notas.map((n) => n.paso));
    const minPaso = Math.min(...notas.map((n) => n.paso));
    let y0 = 23, gap = 7.4;
    if (maxPaso >= 19) { y0 = 49.5; gap = 5.4; }
    else if (maxPaso >= 17) { y0 = 48.5; gap = 5.6; }
    else if (maxPaso >= 15) { y0 = 44.5; gap = 6.0; }
    else if (maxPaso >= 12) { y0 = 37.5; gap = 6.6; }
    else if (maxPaso >= 10) { y0 = 29; gap = 7.0; }
    else if (minPaso <= -4) { y0 = 17.5; gap = 7.0; }
    const half = gap / 2;

    let lineas = '';
    for (let i = 0; i < 5; i++) {
      const y = (y0 + i * gap).toFixed(2);
      lineas += `<line x1="4" y1="${y}" x2="${W - 4}" y2="${y}" stroke="#545B6E" stroke-width="1.05"/>`;
    }
    const clave = claveSol(y0, gap);

    const xs = notas.length === 1 ? [66] : [55, 94];
    let cabezas = '';
    if (notas.length === 2) {
      cabezas += `<text x="72.5" y="${(y0 + 2 * gap + 3.2).toFixed(2)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9AA2B5">=</text>`;
    }
    notas.forEach((n, i) => {
      const cx = xs[i];
      const cy = y0 + 4 * gap - n.paso * half;
      if (n.paso <= -2) {
        for (let st = -2; st >= n.paso; st -= 2) {
          const ly = y0 + 4 * gap - st * half;
          cabezas += `<line x1="${cx - 8.2}" y1="${ly.toFixed(2)}" x2="${cx + 8.2}" y2="${ly.toFixed(2)}" stroke="#424858" stroke-width="1.15"/>`;
        }
      }
      if (n.paso >= 10) {
        for (let st = 10; st <= n.paso; st += 2) {
          const ly = y0 + 4 * gap - st * half;
          cabezas += `<line x1="${cx - 8.2}" y1="${ly.toFixed(2)}" x2="${cx + 8.2}" y2="${ly.toFixed(2)}" stroke="#424858" stroke-width="1.15"/>`;
        }
      }
      if (n.alt === '#') {
        const ax = cx - 10.6;
        cabezas += `<g stroke="#2F4F8F" stroke-linecap="round">
          <line x1="${ax - 1.6}" y1="${(cy - 6).toFixed(2)}" x2="${ax - 1.6}" y2="${(cy + 6).toFixed(2)}" stroke-width="1.1"/>
          <line x1="${ax + 1.7}" y1="${(cy - 6.6).toFixed(2)}" x2="${ax + 1.7}" y2="${(cy + 5.4).toFixed(2)}" stroke-width="1.1"/>
          <line x1="${ax - 3.8}" y1="${(cy - 1.5).toFixed(2)}" x2="${ax + 3.9}" y2="${(cy - 3.2).toFixed(2)}" stroke-width="1.65"/>
          <line x1="${ax - 3.8}" y1="${(cy + 2.7).toFixed(2)}" x2="${ax + 3.9}" y2="${(cy + 1).toFixed(2)}" stroke-width="1.65"/></g>`;
      } else if (n.alt === 'b') {
        const ax = cx - 9.6;
        cabezas += `<g fill="none" stroke="#D65A3E" stroke-linecap="round" stroke-linejoin="round">
          <line x1="${ax - 1.9}" y1="${(cy - 9.8).toFixed(2)}" x2="${ax - 1.9}" y2="${(cy + 3).toFixed(2)}" stroke-width="1.25"/>
          <path d="M${ax - 1.9},${(cy - 0.9).toFixed(2)} C${ax + 3},${(cy - 3.8).toFixed(2)} ${ax + 3.8},${(cy + 1).toFixed(2)} ${ax - 1.9},${(cy + 3.3).toFixed(2)}" stroke-width="1.45"/></g>`;
      }
      const rx = Math.max(3.8, gap * 0.67), ry = Math.max(2.65, gap * 0.47);
      const fid = figura ? figura.id : 'negra';
      const hueca = fid === 'redonda' || fid === 'blanca';
      cabezas += hueca
        ? `<ellipse cx="${cx}" cy="${cy.toFixed(2)}" rx="${(rx - 0.6).toFixed(2)}" ry="${(ry - 0.6).toFixed(2)}" transform="rotate(-18 ${cx} ${cy.toFixed(2)})" fill="none" stroke="#2C303A" stroke-width="1.5"/>`
        : `<ellipse cx="${cx}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" transform="rotate(-18 ${cx} ${cy.toFixed(2)})" fill="#2C303A"/>`;
      // Corchea: una bandera; semicorchea: dos; fusa: tres; semifusa: cuatro. Salen del extremo de la
      // plica hacia la derecha, y a partir de la tercera la plica se alarga para que no tapen la cabeza.
      const banderas = banderasDe(fid);
      const plica = Math.min(20.5, Math.max(15.5, gap * 2.95)) + Math.max(0, banderas - 2) * gap * 0.75;
      if (fid !== 'redonda' && n.paso < 4) {
        const sx = cx + rx - 0.55, fin = cy - plica;
        cabezas += `<line x1="${sx.toFixed(2)}" y1="${(cy - 0.7).toFixed(2)}" x2="${sx.toFixed(2)}" y2="${fin.toFixed(2)}" stroke="#2C303A" stroke-width="1.4" stroke-linecap="round"/>`;
        for (let b = 0; b < banderas; b++) {
          const y = fin + b * gap * 0.75;
          cabezas += `<path d="M${sx.toFixed(2)},${y.toFixed(2)} C${(sx + 1).toFixed(2)},${(y + gap * 0.9).toFixed(2)} ${(sx + 6.5).toFixed(2)},${(y + gap * 1.1).toFixed(2)} ${(sx + 5).toFixed(2)},${(y + gap * 2.3).toFixed(2)}" fill="none" stroke="#2C303A" stroke-width="1.5" stroke-linecap="round"/>`;
        }
      } else if (fid !== 'redonda') {
        const sx = cx - rx + 0.55, fin = cy + plica;
        cabezas += `<line x1="${sx.toFixed(2)}" y1="${(cy + 0.7).toFixed(2)}" x2="${sx.toFixed(2)}" y2="${fin.toFixed(2)}" stroke="#2C303A" stroke-width="1.4" stroke-linecap="round"/>`;
        for (let b = 0; b < banderas; b++) {
          const y = fin - b * gap * 0.75;
          cabezas += `<path d="M${sx.toFixed(2)},${y.toFixed(2)} C${(sx + 1).toFixed(2)},${(y - gap * 0.9).toFixed(2)} ${(sx + 6.5).toFixed(2)},${(y - gap * 1.1).toFixed(2)} ${(sx + 5).toFixed(2)},${(y - gap * 2.3).toFixed(2)}" fill="none" stroke="#2C303A" stroke-width="1.5" stroke-linecap="round"/>`;
        }
      }
      // Puntillo a la derecha de la cabeza; si la nota está en una línea, sube al espacio de encima.
      if (figura && figura.puntillo) {
        const enLinea = n.paso % 2 === 0;
        cabezas += `<circle cx="${(cx + rx + 3.6).toFixed(2)}" cy="${(cy - (enLinea ? half : 0)).toFixed(2)}" r="${Math.max(1.4, gap * 0.22).toFixed(2)}" fill="#2C303A"/>`;
      }
    });
    return `<svg class="pentagrama" viewBox="0 0 ${W} ${H}" role="img" aria-label="${etiqueta || 'Pentagrama'}" xmlns="http://www.w3.org/2000/svg">${lineas}${clave}${cabezas}</svg>`;
  }

  // ---------------------------------------------------------------------------
  // Mascotas de la lámina de Gemini (decorativas: aria-hidden).
  // ---------------------------------------------------------------------------
  const JIRAFA = `<svg class="mascota jirafa" viewBox="0 0 90 118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="44" cy="98" rx="34" ry="14" fill="#FFFFFF" opacity="0.78"/>
    <path d="M35,58 C34,74 30,96 27,114 L63,114 C60,95 54,74 51,58 Z" fill="#F8D994" stroke="#C89B54" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="41" cy="78" rx="5.5" ry="4" fill="#E3A55B" opacity="0.85"/>
    <ellipse cx="50" cy="92" rx="6" ry="4.5" fill="#E3A55B" opacity="0.85"/>
    <ellipse cx="36" cy="101" rx="4.5" ry="3.5" fill="#E3A55B" opacity="0.85"/>
    <path d="M52,62 C57,63 58,68 53,70 C58,72 59,77 54,79 C59,81 60,86 55,88" fill="none" stroke="#D18E47" stroke-width="3" stroke-linecap="round"/>
    <line x1="34" y1="29" x2="29" y2="15" stroke="#C89B54" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="28.5" cy="13.5" r="4.5" fill="#D99850" stroke="#C89B54" stroke-width="1.5"/>
    <line x1="50" y1="29" x2="55" y2="15" stroke="#C89B54" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="55.5" cy="13.5" r="4.5" fill="#D99850" stroke="#C89B54" stroke-width="1.5"/>
    <ellipse cx="22" cy="36" rx="10" ry="5.5" transform="rotate(-20 22 36)" fill="#F8D994" stroke="#C89B54" stroke-width="1.8"/>
    <ellipse cx="22.5" cy="36" rx="5.5" ry="2.6" transform="rotate(-20 22.5 36)" fill="#F5B8B0"/>
    <ellipse cx="62" cy="36" rx="10" ry="5.5" transform="rotate(20 62 36)" fill="#F8D994" stroke="#C89B54" stroke-width="1.8"/>
    <ellipse cx="61.5" cy="36" rx="5.5" ry="2.6" transform="rotate(20 61.5 36)" fill="#F5B8B0"/>
    <ellipse cx="42" cy="43" rx="19" ry="17" fill="#F8D994" stroke="#C89B54" stroke-width="2"/>
    <ellipse cx="42" cy="52" rx="14.5" ry="10.5" fill="#FFF3D9" stroke="#D9B375" stroke-width="1.5"/>
    <circle cx="34.5" cy="40" r="3" fill="#2C303A"/><circle cx="35.5" cy="39" r="1.1" fill="#FFFFFF"/>
    <circle cx="49.5" cy="40" r="3" fill="#2C303A"/><circle cx="50.5" cy="39" r="1.1" fill="#FFFFFF"/>
    <ellipse cx="28" cy="47.5" rx="3.5" ry="2" fill="#F4A8A8" opacity="0.65"/>
    <ellipse cx="56" cy="47.5" rx="3.5" ry="2" fill="#F4A8A8" opacity="0.65"/>
    <circle cx="38" cy="49.5" r="1.3" fill="#B58146"/><circle cx="46" cy="49.5" r="1.3" fill="#B58146"/>
    <path d="M37,54.5 Q42,58.5 47,54.5" fill="none" stroke="#B58146" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;

  const CABALLITO = `<svg class="mascota caballito" viewBox="0 0 82 118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <circle cx="18" cy="24" r="4.5" fill="#FFFFFF" stroke="#85C7D9" stroke-width="1.4" opacity="0.9"/>
    <circle cx="12" cy="39" r="3" fill="#FFFFFF" stroke="#85C7D9" stroke-width="1.3" opacity="0.85"/>
    <circle cx="24" cy="14" r="2.3" fill="#FFFFFF" stroke="#85C7D9" stroke-width="1.2" opacity="0.85"/>
    <path d="M59,54 C71,48 75,58 72,66 C69,73 61,72 57,68 Z" fill="#D4C2F0" stroke="#9A80C9" stroke-width="1.6"/>
    <path d="M46,16 C51,12 56,16 54,22 C60,21 63,27 58,32 C64,33 65,40 59,44" fill="none" stroke="#8AC6D6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22,36 C16,36 14,41 18,43 L29,44 C31,49 36,52 37,57 C30,65 30,78 40,86 C48,92 50,101 44,106 C38,110 31,106 32,100 C33,96 38,96 38,99 C38,101 36,102 35,101 C33,104 37,108 42,107 C51,105 56,94 52,83 C58,76 62,64 56,52 C54,47 52,43 54,37 C56,28 50,20 41,20 C33,20 28,26 28,33 L22,36 Z" fill="#A5DFD6" stroke="#539E94" stroke-width="2" stroke-linejoin="round"/>
    <path d="M35,58 C40,59 44,61 46,63" fill="none" stroke="#FFF4E3" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M33,66 C39,67 44,69 47,71" fill="none" stroke="#FFF4E3" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M35,74 C40,75 45,77 48,79" fill="none" stroke="#FFF4E3" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M40,82 C44,83 47,85 49,87" fill="none" stroke="#FFF4E3" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="38" cy="32" r="3.4" fill="#2C303A"/><circle cx="39" cy="30.8" r="1.2" fill="#FFFFFF"/>
    <ellipse cx="42" cy="39" rx="3.5" ry="2.1" fill="#F5A8B0" opacity="0.7"/>
  </svg>`;

  const ARCOIRIS = `<svg class="arcoiris" viewBox="0 0 180 80" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M26,72 A58,58 0 0,1 142,72" fill="none" stroke="#F8BBD0" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M33,72 A51,51 0 0,1 135,72" fill="none" stroke="#FFE0B2" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M40,72 A44,44 0 0,1 128,72" fill="none" stroke="#C8E6C9" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M47,72 A37,37 0 0,1 121,72" fill="none" stroke="#BBDEFB" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M54,72 A30,30 0 0,1 114,72" fill="none" stroke="#E1BEE7" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M10,74 C4,74 1,68 4,62 C6,58 12,56 17,58 C21,50 32,48 39,53 C44,56 46,61 45,66 C50,67 51,74 45,74 Z" fill="#FFFFFF"/>
    <path d="M124,74 C118,74 116,68 120,63 C123,59 128,58 133,60 C138,52 149,50 157,55 C163,59 166,65 163,70 C166,72 164,74 159,74 Z" fill="#FFFFFF"/>
  </svg>`;


  // Unicornio, león marino y panda rojo (07/12/2026): los animales preferidos de Alessia, con el mismo
  // trazo que la jirafa y el caballito (relleno suave, borde del mismo tono, mejillas y ojos con brillo).
  const UNICORNIO = `<svg class="mascota unicornio" viewBox="0 0 90 118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="45" cy="100" rx="34" ry="13" fill="#FFFFFF" opacity="0.78"/>
    <path d="M30,66 C28,82 26,98 25,113 L65,113 C64,98 62,82 60,66 Z" fill="#FFFFFF" stroke="#C9B6E4" stroke-width="2" stroke-linejoin="round"/>
    <path d="M42,10 L48,34 L36,34 Z" fill="#FBE3A1" stroke="#D9B05A" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M39,22 L46,20 M38,28 L47,26" stroke="#D9B05A" stroke-width="1.2"/>
    <path d="M24,36 C14,44 14,62 22,72 C20,60 24,50 30,44 Z" fill="#F7B8D2" stroke="#D88BB0" stroke-width="1.5"/>
    <path d="M28,32 C18,36 16,50 20,58 C22,48 28,42 34,38 Z" fill="#B8D8F7" stroke="#86B3DE" stroke-width="1.5"/>
    <ellipse cx="45" cy="48" rx="20" ry="18" fill="#FFFFFF" stroke="#C9B6E4" stroke-width="2"/>
    <ellipse cx="25" cy="34" rx="5" ry="9" transform="rotate(-25 25 34)" fill="#FFFFFF" stroke="#C9B6E4" stroke-width="1.8"/>
    <ellipse cx="65" cy="34" rx="5" ry="9" transform="rotate(25 65 34)" fill="#FFFFFF" stroke="#C9B6E4" stroke-width="1.8"/>
    <ellipse cx="45" cy="58" rx="12" ry="8" fill="#FCE8F1" stroke="#E7B9CF" stroke-width="1.4"/>
    <circle cx="37" cy="46" r="3" fill="#2C303A"/><circle cx="38" cy="45" r="1.1" fill="#FFFFFF"/>
    <circle cx="53" cy="46" r="3" fill="#2C303A"/><circle cx="54" cy="45" r="1.1" fill="#FFFFFF"/>
    <ellipse cx="31" cy="53" rx="3.5" ry="2" fill="#F4A8C8" opacity="0.7"/>
    <ellipse cx="59" cy="53" rx="3.5" ry="2" fill="#F4A8C8" opacity="0.7"/>
    <path d="M41,60 Q45,63.5 49,60" fill="none" stroke="#B88AA6" stroke-width="1.7" stroke-linecap="round"/>
  </svg>`;

  const LEON_MARINO = `<svg class="mascota leon-marino" viewBox="0 0 90 118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <circle cx="70" cy="18" r="4" fill="#FFFFFF" stroke="#85C7D9" stroke-width="1.3" opacity="0.9"/>
    <circle cx="77" cy="30" r="2.6" fill="#FFFFFF" stroke="#85C7D9" stroke-width="1.2" opacity="0.85"/>
    <ellipse cx="45" cy="104" rx="36" ry="11" fill="#FFFFFF" opacity="0.78"/>
    <path d="M28,60 C22,80 24,98 30,108 C40,114 56,114 64,106 C70,94 68,76 60,60 Z" fill="#C9D3DE" stroke="#8C9DB0" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="45" cy="88" rx="12" ry="16" fill="#E6ECF2"/>
    <path d="M27,86 C16,92 12,100 16,104 C22,104 28,96 31,90 Z" fill="#B7C3D0" stroke="#8C9DB0" stroke-width="1.6"/>
    <path d="M63,86 C74,92 78,100 74,104 C68,104 62,96 59,90 Z" fill="#B7C3D0" stroke="#8C9DB0" stroke-width="1.6"/>
    <ellipse cx="45" cy="46" rx="21" ry="19" fill="#C9D3DE" stroke="#8C9DB0" stroke-width="2"/>
    <ellipse cx="45" cy="56" rx="11" ry="7.5" fill="#E6ECF2" stroke="#A9B6C4" stroke-width="1.3"/>
    <circle cx="36" cy="44" r="3" fill="#2C303A"/><circle cx="37" cy="43" r="1.1" fill="#FFFFFF"/>
    <circle cx="54" cy="44" r="3" fill="#2C303A"/><circle cx="55" cy="43" r="1.1" fill="#FFFFFF"/>
    <ellipse cx="29" cy="52" rx="3.5" ry="2" fill="#F4A8A8" opacity="0.65"/>
    <ellipse cx="61" cy="52" rx="3.5" ry="2" fill="#F4A8A8" opacity="0.65"/>
    <ellipse cx="45" cy="52.5" rx="3" ry="2.2" fill="#4A5566"/>
    <path d="M38,56 L31,55 M38,58 L31,59 M52,56 L59,55 M52,58 L59,59" stroke="#8C9DB0" stroke-width="1" stroke-linecap="round"/>
    <path d="M41,59 Q45,62 49,59" fill="none" stroke="#6F7E90" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;

  const PANDA_ROJO = `<svg class="mascota panda-rojo" viewBox="0 0 90 118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="45" cy="102" rx="34" ry="12" fill="#FFFFFF" opacity="0.78"/>
    <path d="M64,90 C78,88 84,76 80,66 C76,72 70,74 66,74" fill="#E8875A" stroke="#B95E38" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M73,70 L77,77 M68,74 L71,82" stroke="#F6D2B8" stroke-width="3" stroke-linecap="round"/>
    <path d="M30,64 C26,80 26,98 28,112 L62,112 C64,98 64,80 60,64 Z" fill="#E8875A" stroke="#B95E38" stroke-width="2" stroke-linejoin="round"/>
    <path d="M34,96 C34,104 34,108 36,112 L54,112 C56,108 56,104 56,96 Z" fill="#7A3E2A"/>
    <path d="M22,32 L26,18 L36,28 Z" fill="#E8875A" stroke="#B95E38" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M68,32 L64,18 L54,28 Z" fill="#E8875A" stroke="#B95E38" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M25,28 L27,22 L31,27 Z M65,28 L63,22 L59,27 Z" fill="#FFF3E8"/>
    <ellipse cx="45" cy="46" rx="22" ry="18" fill="#E8875A" stroke="#B95E38" stroke-width="2"/>
    <path d="M30,40 C28,46 30,52 36,52 C40,50 40,44 36,40 Z M60,40 C62,46 60,52 54,52 C50,50 50,44 54,40 Z" fill="#7A3E2A" opacity="0.55"/>
    <ellipse cx="45" cy="55" rx="12" ry="8" fill="#FFF3E8" stroke="#E5C3A8" stroke-width="1.3"/>
    <path d="M33,36 Q36,33 39,35 M51,35 Q54,33 57,36" stroke="#FFF3E8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="45" r="3" fill="#2C303A"/><circle cx="37" cy="44" r="1.1" fill="#FFFFFF"/>
    <circle cx="54" cy="45" r="3" fill="#2C303A"/><circle cx="55" cy="44" r="1.1" fill="#FFFFFF"/>
    <ellipse cx="45" cy="52" rx="2.6" ry="1.9" fill="#4A2A1E"/>
    <path d="M41,56 Q45,59.5 49,56" fill="none" stroke="#8C5A44" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;

  /*
   * Figura rítmica suelta (redonda … semifusa), de nota o de silencio, con su puntillo. Los
   * silencios llevan un pentagrama tenue detrás porque la redonda y la blanca sólo se distinguen
   * por la línea de la que cuelgan o sobre la que se apoyan.
   */
  function figura(id, puntillo, silencio, etiqueta) {
    const tinta = '#2C303A';
    let cuerpo = '';
    if (silencio) {
      for (let i = 0; i < 5; i++) cuerpo += `<line x1="4" y1="${12 + i * 8}" x2="36" y2="${12 + i * 8}" stroke="#C9C3D8" stroke-width="1"/>`;
      if (id === 'redonda') cuerpo += `<rect x="12" y="20" width="15" height="5" fill="${tinta}"/>`;
      else if (id === 'blanca') cuerpo += `<rect x="12" y="23" width="15" height="5" fill="${tinta}"/>`;
      else if (id === 'negra') cuerpo += `<path d="M16,12 L23,20 L17.5,27 L24.5,35 C18,32 14.5,36 20,42" fill="none" stroke="${tinta}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      else {
        // Corchea a semifusa: un gancho por bandera, colgados de un trazo inclinado que se alarga.
        const ganchos = banderasDe(id) || 1;
        const arriba = ganchos > 2 ? 12 : 19, paso = ganchos > 2 ? 7.2 : 8.5, inclina = 7 / 19;
        const largo = 19 + (ganchos - 1) * paso + (ganchos > 2 ? 2 : 0);
        cuerpo += `<path d="M26,${arriba} L${(26 - largo * inclina).toFixed(1)},${(arriba + largo).toFixed(1)}" fill="none" stroke="${tinta}" stroke-width="2.2" stroke-linecap="round"/>`;
        for (let k = 0; k < ganchos; k++) {
          const y = arriba + k * paso, x = 26 - k * paso * inclina;
          cuerpo += `<path d="M${(x - 12).toFixed(1)},${(y + 3).toFixed(1)} Q${(x - 6).toFixed(1)},${(y + 6).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}" fill="none" stroke="${tinta}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="${(x - 11).toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="2.9" fill="${tinta}"/>`;
        }
      }
      if (puntillo) cuerpo += `<circle cx="32" cy="${id === 'redonda' ? 26 : 22}" r="2.3" fill="${tinta}"/>`;
    } else {
      const hueca = id === 'redonda' || id === 'blanca';
      cuerpo += `<ellipse cx="16" cy="44" rx="6.6" ry="4.6" transform="rotate(-20 16 44)" fill="${hueca ? 'none' : tinta}" stroke="${tinta}" stroke-width="${hueca ? 2.2 : 1}"/>`;
      const banderas = banderasDe(id);
      const tope = banderas > 2 ? 4 : 9, paso = banderas > 2 ? 5.5 : 7;
      if (id !== 'redonda') cuerpo += `<line x1="21.8" y1="42.5" x2="21.8" y2="${tope}" stroke="${tinta}" stroke-width="1.8"/>`;
      for (let b = 0; b < banderas; b++) {
        const y = tope + b * paso;
        cuerpo += `<path d="M21.8,${y} C23,${y + 7} 31,${y + 9} 29,${y + 19}" fill="none" stroke="${tinta}" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      if (puntillo) cuerpo += `<circle cx="30" cy="43" r="2.4" fill="${tinta}"/>`;
    }
    return `<svg class="figura" viewBox="0 0 40 56" role="img" aria-label="${etiqueta || ''}">${cuerpo}</svg>`;
  }

  raiz.FlautaDibujos = { flauta, violin, violinProporcion, pentagrama, figura, claveSol, JIRAFA, CABALLITO, UNICORNIO, LEON_MARINO, PANDA_ROJO, ARCOIRIS, GEOMETRIA, GEOMETRIA_VIOLIN };
})(typeof window !== 'undefined' ? window : globalThis);
