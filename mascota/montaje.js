/*
 * montaje.js — de tu hoja de stickers 5 × 3 a tu mascota. Lógica PURA: recibe
 * píxeles y texto; devuelve los stickers recortados, el encuadre de sus caras, las
 * frases y el archivo personaje.js. La usa montar.html; sus pruebas están en
 * tests/montaje.test.js.
 *
 * Funciona como <script> normal (window.Montaje, después de nucleo.js) y en Node.
 * Tu hoja nunca sale de tu computador: todo se calcula aquí, en el navegador.
 */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./nucleo.js"));
  else raiz.Montaje = fabrica(raiz.Nucleo);
})(typeof self !== "undefined" ? self : this, function (Nucleo) {
  "use strict";

  // ── El fondo ──────────────────────────────────────────────────────────────
  // Fondo = lo CLARO (casi blanco, sin color) que se conecta con el borde de la
  // hoja. Un blanco encerrado por el contorno (los ojos) es del personaje. Un
  // píxel claro pegado a una línea oscura no deja pasar el relleno: así un hueco
  // de un píxel en el contorno no vacía al personaje por dentro.

  const UMBRAL_CLARO = 225;
  const COLOR_MAX = 40;

  function esClaro(d, i, umbral) {
    if (d[i + 3] < 16) return true; // transparente: también es fondo
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const min = Math.min(r, g, b);
    return min >= umbral && Math.max(r, g, b) - min <= COLOR_MAX;
  }

  function mascaraFondo(datos, ancho, alto, umbral = UMBRAL_CLARO) {
    const n = ancho * alto;
    const claro = new Uint8Array(n);
    for (let p = 0; p < n; p++) claro[p] = esClaro(datos, p * 4, umbral) ? 1 : 0;

    // Claro pegado a algo oscuro: frena el relleno (cierra huecos de un píxel).
    const pegado = new Uint8Array(n);
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const p = y * ancho + x;
        if (!claro[p]) continue;
        for (let dy = -1; dy <= 1 && !pegado[p]; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx >= 0 && yy >= 0 && xx < ancho && yy < alto && !claro[yy * ancho + xx]) {
              pegado[p] = 1;
              break;
            }
          }
        }
      }
    }

    const fondo = new Uint8Array(n);
    const pila = new Int32Array(n);
    let tope = 0;
    const sembrar = (p) => {
      if (!fondo[p] && claro[p] && !pegado[p]) {
        fondo[p] = 1;
        pila[tope++] = p;
      }
    };
    for (let x = 0; x < ancho; x++) {
      sembrar(x);
      sembrar((alto - 1) * ancho + x);
    }
    for (let y = 0; y < alto; y++) {
      sembrar(y * ancho);
      sembrar(y * ancho + ancho - 1);
    }
    while (tope) {
      const p = pila[--tope];
      const x = p % ancho;
      if (x > 0) sembrar(p - 1);
      if (x < ancho - 1) sembrar(p + 1);
      if (p >= ancho) sembrar(p - ancho);
      if (p < n - ancho) sembrar(p + ancho);
    }
    // Una pasada: lo claro pegado al contorno por fuera también es fondo.
    const borde = [];
    for (let p = 0; p < n; p++) {
      if (!pegado[p] || fondo[p]) continue;
      const x = p % ancho;
      if ((x > 0 && fondo[p - 1]) || (x < ancho - 1 && fondo[p + 1]) || (p >= ancho && fondo[p - ancho]) || (p < n - ancho && fondo[p + ancho])) borde.push(p);
    }
    for (const p of borde) fondo[p] = 1;
    return fondo;
  }

  // ── Las piezas ────────────────────────────────────────────────────────────
  // Cada mancha conectada (8 vecinos) que no es fondo, con su área, su caja y la
  // suma de sus coordenadas (para el centro).

  function piezas(fondo, ancho, alto) {
    const n = ancho * alto;
    const etiquetas = new Int32Array(n);
    const lista = [];
    const pila = new Int32Array(n);
    for (let p0 = 0; p0 < n; p0++) {
      if (fondo[p0] || etiquetas[p0]) continue;
      const id = lista.length + 1;
      const c = { id, area: 0, x0: ancho, y0: alto, x1: -1, y1: -1, sx: 0, sy: 0 };
      let tope = 0;
      pila[tope++] = p0;
      etiquetas[p0] = id;
      while (tope) {
        const p = pila[--tope];
        const x = p % ancho;
        const y = (p - x) / ancho;
        c.area++;
        c.sx += x;
        c.sy += y;
        if (x < c.x0) c.x0 = x;
        if (x > c.x1) c.x1 = x;
        if (y < c.y0) c.y0 = y;
        if (y > c.y1) c.y1 = y;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= alto) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= ancho) continue;
            const q = yy * ancho + xx;
            if (!fondo[q] && !etiquetas[q]) {
              etiquetas[q] = id;
              pila[tope++] = q;
            }
          }
        }
      }
      c.cx = c.sx / c.area;
      c.cy = c.sy / c.area;
      lista.push(c);
    }
    return { etiquetas, lista };
  }

  function distanciaACaja(x, y, c) {
    const dx = Math.max(c.x0 - x, 0, x - c.x1);
    const dy = Math.max(c.y0 - y, 0, y - c.y1);
    return Math.hypot(dx, dy);
  }

  // ── La hoja ───────────────────────────────────────────────────────────────
  // 1. Las piezas grandes son los personajes (o partes grandes de uno): su área se
  //    compara con la mediana de las 15 más grandes, así una marca de agua o una
  //    línea suelta no cuenta como sticker.
  // 2. La cuadrícula 5 × 3 se reparte sobre la caja de las piezas grandes; cada
  //    una va a la celda donde cae su centro.
  // 3. Una pieza chica (líneas de movimiento, signos) va con la pieza grande más
  //    cercana, si está cerca. Si no, se descarta.
  // 4. Cada sticker se recorta con la caja de sus piezas: una cuerda que sale de
  //    su celda no se corta. Lo de otros stickers queda transparente.

  function recortarHoja(hoja, opciones = {}) {
    const { datos, ancho, alto } = hoja;
    const columnas = opciones.columnas || 5;
    const filas = opciones.filas || 3;
    const total = columnas * filas;
    const margen = opciones.margen ?? 3;
    const vacia = { celdas: new Array(total).fill(null), avisos: ["No encontré stickers: ¿la hoja tiene el fondo blanco?"] };

    const fondo = mascaraFondo(datos, ancho, alto, opciones.umbral);
    const { etiquetas, lista } = piezas(fondo, ancho, alto);
    const minMota = Math.max(6, Math.round(ancho * alto * 0.00001));
    const utiles = lista.filter((c) => c.area >= minMota);
    if (!utiles.length) return vacia;

    const mayores = [...utiles].sort((a, b) => b.area - a.area).slice(0, total);
    const mediana = mayores[Math.floor(mayores.length / 2)].area;
    const grandes = utiles.filter((c) => c.area >= 0.2 * mediana);

    const X0 = Math.min(...grandes.map((c) => c.x0));
    const Y0 = Math.min(...grandes.map((c) => c.y0));
    const anchoCelda = (Math.max(...grandes.map((c) => c.x1)) - X0 + 1) / columnas;
    const altoCelda = (Math.max(...grandes.map((c) => c.y1)) - Y0 + 1) / filas;

    const celdaDe = new Int16Array(lista.length + 1).fill(-1);
    for (const c of grandes) {
      const col = Math.min(columnas - 1, Math.max(0, Math.floor((c.cx - X0) / anchoCelda)));
      const fila = Math.min(filas - 1, Math.max(0, Math.floor((c.cy - Y0) / altoCelda)));
      celdaDe[c.id] = fila * columnas + col;
    }
    const cerca = 0.35 * Math.min(anchoCelda, altoCelda);
    for (const c of utiles) {
      if (celdaDe[c.id] >= 0) continue;
      let mejor = null;
      let distancia = Infinity;
      for (const g of grandes) {
        const d = distanciaACaja(c.cx, c.cy, g);
        if (d < distancia) {
          distancia = d;
          mejor = g;
        }
      }
      if (mejor && distancia <= cerca) celdaDe[c.id] = celdaDe[mejor.id];
    }

    const cajas = new Array(total).fill(null);
    for (const c of utiles) {
      const i = celdaDe[c.id];
      if (i < 0) continue;
      const k = cajas[i] || (cajas[i] = { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1 });
      k.x0 = Math.min(k.x0, c.x0);
      k.y0 = Math.min(k.y0, c.y0);
      k.x1 = Math.max(k.x1, c.x1);
      k.y1 = Math.max(k.y1, c.y1);
    }

    const avisos = [];
    const celdas = cajas.map((k, i) => {
      if (!k) {
        avisos.push(`Falta el sticker ${i + 1}: en su lugar de la cuadrícula no hay nada.`);
        return null;
      }
      const x = Math.max(0, k.x0 - margen);
      const y = Math.max(0, k.y0 - margen);
      const w = Math.min(ancho - 1, k.x1 + margen) - x + 1;
      const h = Math.min(alto - 1, k.y1 + margen) - y + 1;
      const salida = new Uint8ClampedArray(w * h * 4);
      for (let fy = 0; fy < h; fy++) {
        for (let fx = 0; fx < w; fx++) {
          const p = (y + fy) * ancho + (x + fx);
          if (celdaDe[etiquetas[p]] !== i || etiquetas[p] === 0) continue;
          const o = (fy * w + fx) * 4;
          salida[o] = datos[p * 4];
          salida[o + 1] = datos[p * 4 + 1];
          salida[o + 2] = datos[p * 4 + 2];
          salida[o + 3] = datos[p * 4 + 3];
        }
      }
      return { numero: i + 1, x, y, ancho: w, alto: h, datos: salida };
    });
    return { celdas, avisos };
  }

  // ── El encuadre ───────────────────────────────────────────────────────────
  // Todas las caras comparten lienzo y escala (la de la cara normal), centradas y
  // apoyadas abajo: así la mascota no salta ni cambia de tamaño al cambiar de cara.
  // Parpadeo y hablando se igualan en alto a la normal, porque se alternan con ella
  // en un instante y una diferencia mínima del dibujo se vería como un salto.

  function encuadre(cajas, opciones = {}) {
    const lado = opciones.lado || 320;
    const margen = Math.round(lado * (opciones.margen ?? 0.05));
    const base = cajas.normal;
    if (!base) throw new Error("encuadre necesita la cara normal");
    const escala = (lado - 2 * margen) / Math.max(base.ancho, base.alto);
    const tam = {};
    for (const [estado, c] of Object.entries(cajas)) {
      if (!c) continue;
      const e = estado === "parpadeo" || estado === "hablando" ? (base.alto * escala) / c.alto : escala;
      tam[estado] = { ancho: Math.max(1, Math.round(c.ancho * e)), alto: Math.max(1, Math.round(c.alto * e)) };
    }
    const anchoL = Math.max(lado, ...Object.values(tam).map((t) => t.ancho + 2 * margen));
    const altoL = Math.max(lado, ...Object.values(tam).map((t) => t.alto + 2 * margen));
    const posiciones = {};
    for (const [estado, t] of Object.entries(tam)) {
      posiciones[estado] = { x: Math.round((anchoL - t.ancho) / 2), y: altoL - margen - t.alto, ancho: t.ancho, alto: t.alto };
    }
    return { escala, ancho: anchoL, alto: altoL, posiciones };
  }

  // ── Las frases ────────────────────────────────────────────────────────────
  // Entiende lo que devuelve un chat: títulos con negrita o #, viñetas, números,
  // comillas y texto antes y después. Si el texto usa viñetas, sólo cuentan las
  // líneas con viñeta (así "¿Quieres que cambie alguna?" no se cuela como frase).

  const CATEGORIAS = Nucleo.CATEGORIAS_FRASES;
  const NOMBRES = {
    saludo: "saludo",
    saludos: "saludo",
    toque: "toque",
    toques: "toque",
    ocio: "ocio",
    dormir: "dormir",
    despertar: "despertar",
    pomodoroinicio: "pomodoroInicio",
    iniciopomodoro: "pomodoroInicio",
    iniciodelpomodoro: "pomodoroInicio",
    alempezarelpomodoro: "pomodoroInicio",
    pomodorofin: "pomodoroFin",
    finpomodoro: "pomodoroFin",
    findelpomodoro: "pomodoroFin",
    alterminarelpomodoro: "pomodoroFin",
  };
  const VINETA = /^\s*(?:[-*•·–]|\d+[.)])\s+/;
  const COMILLAS = /^["“”«»'*_\s]+|["“”«»'*_\s,]+$/g;

  function clave(texto) {
    return texto
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
  }

  function categoriaDe(linea) {
    const sola = linea.trim().replace(/^(?:[#>*_\s]|\d+[.)])+/, "").replace(/[\s*_:]+$/, "");
    if (NOMBRES[clave(sola)]) return { categoria: NOMBRES[clave(sola)], resto: "" };
    const m = /^(?:[#>*_\s]|\d+[.)])*([^:]{3,40}):\s*(.+)$/.exec(linea.trim());
    if (m && NOMBRES[clave(m[1])]) return { categoria: NOMBRES[clave(m[1])], resto: m[2] };
    return null;
  }

  function parsearFrases(texto) {
    const lineas = String(texto || "").split(/\r?\n/);
    const frases = {};
    for (const c of CATEGORIAS) frases[c] = [];
    const primera = lineas.findIndex((l) => categoriaDe(l));
    const conVinetas = primera >= 0 && lineas.slice(primera).some((l) => !categoriaDe(l) && VINETA.test(l));
    let actual = null;
    const agregar = (t) => {
      const limpio = t.replace(VINETA, "").replace(COMILLAS, "").trim();
      if (actual && limpio) frases[actual].push(limpio);
    };
    for (const linea of lineas) {
      const cat = categoriaDe(linea);
      if (cat) {
        actual = cat.categoria;
        if (cat.resto) cat.resto.split("|").forEach(agregar);
        continue;
      }
      if (!actual || !linea.trim()) continue;
      if (conVinetas && !VINETA.test(linea)) continue;
      agregar(linea);
    }
    return { frases, faltan: CATEGORIAS.filter((c) => !frases[c].length) };
  }

  // ── La ficha ──────────────────────────────────────────────────────────────
  // La ficha del paso 1 son líneas "Etiqueta: valor", antes de las FRASES. De ahí salen el nombre, qué
  // es (la descripción corta) y su forma de ser para el chat: la ficha entera,
  // sin markdown y sin el texto del chat alrededor.

  const ETIQUETA = /^([A-Za-zÁÉÍÓÚÜáéíóúüñÑ][A-Za-zÁÉÍÓÚÜáéíóúüñÑ ]{1,28}):\s*(.+)$/;

  function parsearFicha(texto) {
    const campos = [];
    for (const linea of String(texto || "").split(/\r?\n/)) {
      // Si pegaste todo lo del chat junto, la ficha termina donde empiezan las frases.
      if (/^\W*FRASES\b/.test(linea) || categoriaDe(linea)) break;
      const limpia = linea.replace(/[*_`#]/g, "").replace(/^\s*[-•·]\s*/, "").trim();
      const m = ETIQUETA.exec(limpia);
      if (m) campos.push({ etiqueta: m[1].trim(), valor: m[2].trim() });
    }
    const valor = (k) => (campos.find((c) => clave(c.etiqueta) === k) || {}).valor || "";
    return {
      nombre: valor("nombre"),
      descripcion: valor("quees"),
      personalidad: campos.map((c) => `${c.etiqueta}: ${c.valor}`).join("\n").slice(0, 1500),
    };
  }

  // ── El archivo ────────────────────────────────────────────────────────────
  // Sólo lo que es del personaje: nada de lo que el navegador guarda aparte (como
  // la clave de Groq) puede terminar en un archivo que se comparte.

  function textoPersonajeJs(p) {
    const imagenes = {};
    for (const estado of Nucleo.ESTADOS_IMAGEN) {
      const v = p.dibujo && p.dibujo.imagenes && p.dibujo.imagenes[estado];
      if (typeof v === "string" && v) imagenes[estado] = v;
    }
    const frases = {};
    for (const c of CATEGORIAS) {
      const lista = p.frases && Array.isArray(p.frases[c]) ? p.frases[c] : [];
      frases[c] = lista.map(String);
    }
    const editable = {
      nombre: String(p.nombre || ""),
      descripcion: String(p.descripcion || ""),
      personalidad: String(p.personalidad || ""),
      frases,
    };
    const cuerpo = JSON.stringify(editable, null, 2);
    const lineasImagenes = Object.entries(imagenes).map(([k, v], i, todas) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}${i < todas.length - 1 ? "," : ""}`);
    return [
      "/*",
      " * personaje.js — tu mascota, hecha en montar.html con tu hoja de stickers.",
      " * Para usarla en tu carpeta: reemplaza personaje/personaje.js por este archivo.",
      " * Puedes cambiar su nombre, su ficha y sus frases aquí arriba.",
      " */",
      "const PERSONAJE = " + cuerpo + ";",
      "",
      "// ── Sus imágenes: tus stickers convertidos en texto. No se editan. ─────────────",
      "// Para una IA: no leas, no pegues ni reescribas lo que sigue; ocupa mucho y no",
      "// tiene nada que cambiar. Para cambiar las caras, se monta otra hoja en montar.html.",
      "PERSONAJE.dibujo = {",
      "  imagenes: {",
      ...lineasImagenes,
      "  },",
      "};",
      "",
      'if (typeof module !== "undefined") module.exports = PERSONAJE;',
      "",
    ].join("\n");
  }

  return { mascaraFondo, piezas, recortarHoja, encuadre, parsearFrases, parsearFicha, textoPersonajeJs };
});
