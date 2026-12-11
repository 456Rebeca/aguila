/*
 * montar.js — la pantalla de montar.html: subes tu hoja, ves los 15 stickers,
 * eliges qué sticker es cada cara, pegas lo que te dejó el chat del paso 1 y tu mascota queda
 * guardada en este navegador (index.html la muestra). Los cálculos viven en
 * montaje.js, con pruebas; aquí sólo hay pantalla.
 */
(function () {
  "use strict";

  const N = window.Nucleo;
  const Mo = window.Montaje;
  const CLAVE = "mascota:personaje-montado";
  const CARAS = [
    ["normal", "Normal", "tranquila, ojos abiertos"],
    ["parpadeo", "Parpadeo", "ojos cerrados: así parpadea"],
    ["hablando", "Hablando", "boca abierta: así habla"],
    ["feliz", "Feliz", "cuando la tocas"],
    ["dormida", "Dormida", "cuando duerme"],
    ["concentrada", "Concentrada", "durante el pomodoro"],
    ["arrastrada", "Arrastrada", "cuando la mueves (mirando a la derecha)"],
  ];
  const NOMBRE_FRASES = {
    saludo: "Saludo",
    toque: "Cuando la tocas",
    ocio: "Mientras no haces nada",
    dormir: "Al dormirse",
    despertar: "Al despertar",
    pomodoroInicio: "Inicio del pomodoro",
    pomodoroFin: "Fin del pomodoro",
  };
  const $ = (id) => document.getElementById(id);

  let stickers = []; // un <canvas> por sticker, o null si falta
  const vistas = new Map(); // número → dataURL de la miniatura
  let nombreTocado = false;
  let ultimo = null; // el último personaje montado

  // ── ¿Ya hay una mascota montada aquí? ─────────────────────────────────────
  function montada() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE));
    } catch (e) {
      return null;
    }
  }
  function mostrarMontada() {
    const m = montada();
    $("ya-montada").hidden = !m;
    $("quitar").hidden = !m;
    if (m) $("ya-montada").textContent = `En este navegador ya está ${m.nombre}. Si montas otra hoja, la reemplazas.`;
  }
  mostrarMontada();

  // ── 1. La hoja ────────────────────────────────────────────────────────────
  $("archivo").addEventListener("change", (e) => e.target.files[0] && cargar(e.target.files[0]));
  const zona = $("soltar");
  zona.addEventListener("dragover", (e) => {
    e.preventDefault();
    zona.classList.add("encima");
  });
  zona.addEventListener("dragleave", () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    zona.classList.remove("encima");
    const f = e.dataTransfer.files[0];
    if (f) cargar(f);
  });

  function estadoHoja(texto, malo) {
    $("estado-hoja").textContent = texto;
    $("estado-hoja").className = malo ? "nota mal" : "nota";
  }

  function cargar(archivo) {
    if (!/^image\//.test(archivo.type)) {
      estadoHoja("Eso no es una imagen. Elige la imagen de tu hoja (PNG, JPG o WEBP).", true);
      return;
    }
    estadoHoja("Recortando tu hoja…");
    const url = URL.createObjectURL(archivo);
    const imagen = new Image();
    imagen.onload = () => {
      URL.revokeObjectURL(url);
      setTimeout(() => recortar(imagen), 30); // deja ver el mensaje antes de calcular
    };
    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      estadoHoja("No pude abrir esa imagen. Guárdala otra vez como PNG o JPG y súbela de nuevo.", true);
    };
    imagen.src = url;
  }

  function recortar(imagen) {
    const k = Math.min(1, 2400 / Math.max(imagen.naturalWidth, imagen.naturalHeight));
    const ancho = Math.round(imagen.naturalWidth * k);
    const alto = Math.round(imagen.naturalHeight * k);
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;
    const ctx = lienzo.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0, ancho, alto);
    const { celdas, avisos } = Mo.recortarHoja({ datos: ctx.getImageData(0, 0, ancho, alto).data, ancho, alto });
    stickers = celdas.map((c) => c && aLienzo(c));
    vistas.clear();
    mostrarStickers();
    const encontrados = stickers.filter(Boolean).length;
    if (!encontrados) {
      estadoHoja(avisos[0] || "No encontré stickers en esa imagen.", true);
      return;
    }
    estadoHoja(`Encontré ${encontrados} de 15 stickers.` + (avisos.length ? " " + avisos.join(" ") : ""), avisos.length > 0);
    armarCaras();
    for (const id of ["paso-caras", "paso-datos", "paso-listo"]) $(id).hidden = false;
    revisar();
  }

  function aLienzo(c) {
    const l = document.createElement("canvas");
    l.width = c.ancho;
    l.height = c.alto;
    l.getContext("2d").putImageData(new ImageData(c.datos, c.ancho, c.alto), 0, 0);
    return l;
  }

  function vista(numero) {
    if (!vistas.has(numero)) vistas.set(numero, stickers[numero - 1].toDataURL("image/png"));
    return vistas.get(numero);
  }

  function mostrarStickers() {
    const caja = $("stickers");
    caja.replaceChildren();
    stickers.forEach((s, i) => {
      const d = document.createElement("div");
      d.className = "sticker";
      const n = document.createElement("span");
      n.className = "numero";
      n.textContent = String(i + 1);
      d.append(n);
      if (s) {
        const img = document.createElement("img");
        img.src = vista(i + 1);
        img.alt = `Sticker ${i + 1}`;
        img.style.cssText = "display:block;width:100%;height:110px;object-fit:contain";
        d.append(img);
      } else {
        const f = document.createElement("div");
        f.className = "falta";
        f.textContent = "falta";
        d.append(f);
      }
      caja.append(d);
    });
  }

  // ── 2. Sus caras ──────────────────────────────────────────────────────────
  function armarCaras() {
    const caja = $("caras");
    caja.replaceChildren();
    CARAS.forEach(([estado, titulo, ayuda], i) => {
      const d = document.createElement("div");
      d.className = "cara";
      const l = document.createElement("label");
      l.htmlFor = "cara-" + estado;
      l.textContent = titulo;
      const s = document.createElement("small");
      s.textContent = ayuda;
      const img = document.createElement("img");
      img.alt = "";
      const sel = document.createElement("select");
      sel.id = "cara-" + estado;
      if (estado !== "normal") sel.append(new Option("— ninguna —", ""));
      stickers.forEach((st, j) => {
        const o = new Option(st ? `Sticker ${j + 1}` : `Sticker ${j + 1} (falta)`, String(j + 1));
        o.disabled = !st;
        sel.append(o);
      });
      sel.value = stickers[i] ? String(i + 1) : "";
      const actualizar = () => {
        img.src = sel.value ? vista(Number(sel.value)) : "data:,";
        revisar();
      };
      sel.addEventListener("change", actualizar);
      d.append(l, s, img, sel);
      caja.append(d);
      img.src = sel.value ? vista(Number(sel.value)) : "data:,";
    });
  }

  function elegidas() {
    const salida = {};
    for (const [estado] of CARAS) {
      const sel = $("cara-" + estado);
      if (sel && sel.value) salida[estado] = stickers[Number(sel.value) - 1];
    }
    return salida;
  }

  // ── 3. Ficha y frases ─────────────────────────────────────────────────────
  $("paso1").addEventListener("input", () => {
    const f = Mo.parsearFicha($("paso1").value);
    if (!nombreTocado && f.nombre) $("nombre").value = f.nombre;
    revisar();
  });
  $("nombre").addEventListener("input", () => {
    nombreTocado = true;
    revisar();
  });

  function revisar() {
    const lista = $("revision");
    lista.replaceChildren();
    const punto = (ok, texto) => {
      const li = document.createElement("li");
      li.className = ok ? "bien" : "mal";
      li.textContent = (ok ? "✅ " : "❌ ") + texto;
      lista.append(li);
      return ok;
    };
    let listo = punto(Boolean(elegidas().normal), "Tiene su cara normal");
    listo = punto(Boolean($("nombre").value.trim()), $("nombre").value.trim() ? `Se llama ${$("nombre").value.trim()}` : "Falta su nombre") && listo;
    const ficha = Mo.parsearFicha($("paso1").value);
    punto(Boolean(ficha.personalidad), ficha.personalidad ? "Su ficha está (con ella conversa en el bloque 8)" : "Sin ficha: funciona, pero al conversar no sabrá cómo es");
    const { frases, faltan } = Mo.parsearFrases($("paso1").value);
    for (const c of N.CATEGORIAS_FRASES) {
      const n = frases[c].length;
      listo = punto(n > 0, `${NOMBRE_FRASES[c] || c}: ` + (n ? `${n} ${n === 1 ? "frase" : "frases"}` : "no encontré frases")) && listo;
    }
    $("montar").disabled = !listo || faltan.length > 0;
  }

  // ── 4. Montar ─────────────────────────────────────────────────────────────
  function resultado(texto, malo) {
    $("resultado").textContent = texto;
    $("resultado").className = malo ? "mal" : "bien";
  }

  $("montar").addEventListener("click", () => {
    const caras = elegidas();
    const cajas = {};
    for (const [estado, c] of Object.entries(caras)) cajas[estado] = { ancho: c.width, alto: c.height };
    const enc = Mo.encuadre(cajas, { lado: 320 });
    const imagenes = {};
    for (const [estado, c] of Object.entries(caras)) {
      const p = enc.posiciones[estado];
      const l = document.createElement("canvas");
      l.width = enc.ancho;
      l.height = enc.alto;
      const ctx = l.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(c, p.x, p.y, p.ancho, p.alto);
      // WebP pesa unas 7 veces menos que PNG; si el navegador no sabe escribirlo,
      // devuelve PNG sin avisar: por eso se mira el comienzo.
      const webp = l.toDataURL("image/webp", 0.85);
      imagenes[estado] = webp.startsWith("data:image/webp") ? webp : l.toDataURL("image/png");
    }
    const ficha = Mo.parsearFicha($("paso1").value);
    const personaje = {
      nombre: $("nombre").value.trim(),
      descripcion: ficha.descripcion,
      personalidad: ficha.personalidad,
      frases: Mo.parsearFrases($("paso1").value).frases,
      dibujo: { imagenes },
    };
    const { errores, avisos } = N.validarPersonaje(personaje);
    if (errores.length) {
      resultado("No se pudo montar: " + errores.join(" "), true);
      return;
    }
    ultimo = personaje;
    let guardada = true;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(personaje));
    } catch (e) {
      guardada = false;
    }
    resultado(
      guardada
        ? `¡Listo! ${personaje.nombre} ya vive en este navegador.` + (avisos.length ? " Ojo: " + avisos.join(" ") : "")
        : "Tu navegador no me dejó guardarla (¿ventana privada o memoria llena?). Igual puedes descargar personaje.js.",
      !guardada
    );
    const v = $("vista");
    v.replaceChildren();
    for (const [estado, titulo] of CARAS) {
      if (!imagenes[estado]) continue;
      const f = document.createElement("figure");
      const img = document.createElement("img");
      img.src = imagenes[estado];
      img.alt = titulo;
      const t = document.createElement("figcaption");
      t.textContent = titulo;
      f.append(img, t);
      v.append(f);
    }
    $("despues").hidden = false;
    $("nota-descarga").hidden = false;
    mostrarMontada();
  });

  $("descargar").addEventListener("click", () => {
    const p = ultimo || montada();
    if (!p) return;
    const url = URL.createObjectURL(new Blob([Mo.textoPersonajeJs(p)], { type: "text/javascript" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "personaje.js";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  $("quitar").addEventListener("click", () => {
    localStorage.removeItem(CLAVE);
    mostrarMontada();
    resultado("Listo: en este navegador vuelve a estar el ejemplo.");
  });
})();
