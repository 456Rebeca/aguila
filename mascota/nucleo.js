/*
 * nucleo.js — la lógica PURA de la mascota: sin DOM, sin navegador.
 *
 * Todo lo que aquí vive se puede probar con `node --test` y lo usa mascota.js.
 * Si tu IA necesita una regla nueva (cuándo dormir, cómo contar el tiempo...),
 * este es el lugar, con su prueba en tests/nucleo.test.js.
 *
 * Funciona como <script> normal (window.Nucleo) y como módulo de Node.
 */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.Nucleo = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MIN = 60 * 1000;

  // ── Pomodoro ──────────────────────────────────────────────────────────────
  // Se guarda la hora de FIN. Contar segundos con setInterval se atrasa cuando
  // la pestaña está oculta (el navegador frena los temporizadores); la hora de
  // fin no.

  function crearPomodoro(minutos, ahora) {
    if (typeof minutos !== "number" || !Number.isFinite(minutos) || minutos <= 0 || minutos > 180) return null;
    return { minutos, inicio: ahora, fin: ahora + minutos * MIN };
  }

  function restanteMs(pomodoro, ahora) {
    return Math.max(0, pomodoro.fin - ahora);
  }

  function pomodoroTerminado(pomodoro, ahora) {
    return ahora >= pomodoro.fin;
  }

  function formatearTiempo(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // ── Sueño ─────────────────────────────────────────────────────────────────

  const UMBRAL_SUENO_MS = 10 * MIN;
  const UMBRAL_SUENO_NOCHE_MS = 2 * MIN;

  function esDeNoche(hora) {
    return hora >= 22 || hora < 6;
  }

  function debeDormir({ dormida, concentrada, hora, msSinActividad }) {
    if (dormida || concentrada) return false;
    if (typeof msSinActividad !== "number" || !Number.isFinite(msSinActividad) || msSinActividad < 0) return false;
    const umbral = esDeNoche(hora) ? UMBRAL_SUENO_NOCHE_MS : UMBRAL_SUENO_MS;
    return msSinActividad >= umbral;
  }

  // ── Frases ────────────────────────────────────────────────────────────────

  function elegirFrase(lista, ultima, azar) {
    if (!Array.isArray(lista) || lista.length === 0) return null;
    if (lista.length === 1) return lista[0];
    const opciones = lista.filter((f) => f !== ultima);
    const de = opciones.length ? opciones : lista;
    return de[Math.floor(azar() * de.length) % de.length];
  }

  // ── Charla espontánea ─────────────────────────────────────────────────────

  const NIVELES_CHARLA = {
    poca: [8 * MIN, 15 * MIN],
    normal: [3 * MIN, 6 * MIN],
  };

  function esperaCharlaMs(nivel, azar) {
    if (nivel === "nunca") return null;
    const [min, max] = NIVELES_CHARLA[nivel] || NIVELES_CHARLA.poca;
    return Math.round(min + azar() * (max - min));
  }

  // ── Posición ──────────────────────────────────────────────────────────────

  function limitarPosicion(pos, tam, vista) {
    const maxX = Math.max(0, vista.ancho - tam.ancho);
    const maxY = Math.max(0, vista.alto - tam.alto);
    return {
      x: Math.round(Math.min(Math.max(0, pos.x), maxX)),
      y: Math.round(Math.min(Math.max(0, pos.y), maxY)),
    };
  }

  // ── Validación del personaje ──────────────────────────────────────────────
  // La usan las pruebas (Node) y diagnostico.html (navegador): una sola regla.

  const CATEGORIAS_FRASES = ["saludo", "toque", "ocio", "dormir", "despertar", "pomodoroInicio", "pomodoroFin"];

  // ── Expresiones ───────────────────────────────────────────────────────────
  // Una parte del dibujo con class="si-feliz" se ve sólo cuando la mascota está
  // feliz; con class="no-feliz" se esconde en ese momento. mascota.css hace el
  // cambio en vivo; mostrarEstado() lo hace en las copias quietas (el ícono de
  // la pestaña y las vistas de diagnostico.html), que no tienen ese CSS.

  const ESTADOS_DIBUJO = ["feliz", "dormida", "concentrada", "arrastrada"];

  // Con imágenes (la hoja de stickers), cada estado es un sticker. Los 7 primeros
  // de la hoja 5 × 3 van en este orden: normal, ojos cerrados, boca abierta y las
  // cuatro caras de los estados.
  const ESTADOS_IMAGEN = ["normal", "parpadeo", "hablando", "feliz", "dormida", "concentrada", "arrastrada"];

  // Las imágenes no se superponen como las partes de un SVG: si dos estados se
  // cruzan, se ve UN sticker. Arrastrada gana a todo; dormida, a hablar; feliz y
  // concentrada se quedan quietas. La boca y el parpadeo animan sólo la normal
  // (cambiar a un sticker sin gafas en medio del pomodoro se vería como un salto).
  function imagenDelEstado(e, hay) {
    const tiene = (k) => Boolean(hay && hay[k]);
    if (e.arrastrada && tiene("arrastrada")) return "arrastrada";
    if (e.dormida) return tiene("dormida") ? "dormida" : "normal";
    if (e.feliz && tiene("feliz")) return "feliz";
    if (e.concentrada && tiene("concentrada")) return "concentrada";
    if (e.bocaAbierta && tiene("hablando")) return "hablando";
    if (e.ojosCerrados && tiene("parpadeo")) return "parpadeo";
    return "normal";
  }

  // Mientras la arrastras, mira hacia donde la llevas. El dibujo de "arrastrada"
  // mira a la derecha; hacia la izquierda se voltea. Un temblor de menos de
  // `umbral` píxeles (mouse o dedo) no la hace cambiar de lado.
  function direccionArrastre(dx, actual, umbral = 4) {
    if (dx <= -umbral) return "izquierda";
    if (dx >= umbral) return "derecha";
    return actual;
  }

  function estadosDelDibujo(svg) {
    const usados = new Set();
    const desconocidos = [];
    if (typeof svg !== "string") return { usados: [], desconocidos };
    for (const m of svg.matchAll(/class\s*=\s*["']([^"']*)["']/gi)) {
      for (const clase of m[1].split(/\s+/)) {
        const r = /^(si|no)-(.+)$/.exec(clase);
        if (!r) continue;
        if (ESTADOS_DIBUJO.includes(r[2])) usados.add(r[2]);
        else if (!desconocidos.includes(clase)) desconocidos.push(clase);
      }
    }
    return { usados: ESTADOS_DIBUJO.filter((e) => usados.has(e)), desconocidos };
  }

  // Deja en el SVG sólo lo que se ve en ese estado (null = normal). Necesita un
  // elemento de navegador: en Node no se usa.
  function mostrarEstado(svg, estado) {
    for (const e of ESTADOS_DIBUJO) {
      svg.querySelectorAll(e === estado ? `.no-${e}` : `.si-${e}`).forEach((n) => n.remove());
    }
    return svg;
  }

  function tieneClase(svg, clase) {
    return new RegExp(`class\\s*=\\s*["'][^"']*\\b${clase}\\b(?!-)`, "i").test(svg);
  }

  // ── ¿Qué personaje se dibuja? ─────────────────────────────────────────────
  // El de personaje/personaje.js, salvo que siga siendo el ejemplo (Brote) y en
  // este navegador haya una mascota montada con montar.html: entonces esa.
  function esEjemplo(p) {
    return Boolean(p && p.dibujo && typeof p.dibujo.svg === "string" && /data-ejemplo/.test(p.dibujo.svg));
  }
  function elegirPersonaje(delArchivo, montado) {
    const montadoSirve = montado && validarPersonaje(montado).errores.length === 0;
    if (montadoSirve && (!delArchivo || esEjemplo(delArchivo))) return { personaje: montado, origen: "navegador" };
    return { personaje: delArchivo, origen: "archivo" };
  }

  function validarPersonaje(p) {
    const errores = [];
    const avisos = [];
    if (!p || typeof p !== "object" || Array.isArray(p)) {
      errores.push("PERSONAJE no es un objeto: revisa personaje/personaje.js");
      return { errores, avisos };
    }
    if (typeof p.nombre !== "string" || !p.nombre.trim()) errores.push("Falta el nombre (nombre: \"...\").");

    const frases = p.frases && typeof p.frases === "object" ? p.frases : {};
    for (const c of CATEGORIAS_FRASES) {
      const lista = frases[c];
      if (!Array.isArray(lista) || lista.filter((f) => typeof f === "string" && f.trim()).length === 0) {
        errores.push(`Faltan frases en "${c}" (una lista con al menos una frase).`);
      } else if (lista.some((f) => typeof f === "string" && f.length > 140)) {
        avisos.push(`Hay una frase de "${c}" con más de 140 letras: no cabe bien en la burbuja.`);
      }
    }

    const dibujo = p.dibujo && typeof p.dibujo === "object" ? p.dibujo : null;
    if (!dibujo || (!dibujo.svg && !dibujo.imagenes)) {
      errores.push("Falta el dibujo: dibujo.svg (recomendado) o dibujo.imagenes.");
    } else if (dibujo.svg) {
      const svg = String(dibujo.svg);
      if (!/<svg[\s>]/i.test(svg)) errores.push("dibujo.svg no parece un SVG (debe empezar con <svg ...>).");
      if (!tieneClase(svg, "ojo")) errores.push('El SVG no tiene ninguna parte con class="ojo": sin eso no parpadea ni duerme.');
      if (!tieneClase(svg, "boca")) errores.push('El SVG no tiene ninguna parte con class="boca": sin eso no habla.');
      if (!tieneClase(svg, "cuerpo")) avisos.push('El SVG no tiene class="cuerpo": funciona, pero no respira.');
      if (/<script/i.test(svg) || /\son[a-z]+\s*=/i.test(svg)) {
        avisos.push("El SVG trae código (<script> o atributos on...): se quita al dibujarlo.");
      }
      for (const clase of estadosDelDibujo(svg).desconocidos) {
        avisos.push(`class="${clase}" no es un estado: esa parte nunca se va a ver. Los estados son ${ESTADOS_DIBUJO.join(", ")}.`);
      }
    } else if (!dibujo.imagenes || typeof dibujo.imagenes.normal !== "string" || !dibujo.imagenes.normal) {
      errores.push("dibujo.imagenes necesita al menos la imagen \"normal\".");
    } else {
      const imagenes = dibujo.imagenes;
      if (!imagenes.parpadeo) avisos.push('Falta la imagen "parpadeo" (ojos cerrados): funciona, pero no parpadea.');
      if (!imagenes.hablando) avisos.push('Falta la imagen "hablando" (boca abierta): funciona, pero no mueve la boca.');
      for (const k of Object.keys(imagenes)) {
        if (!ESTADOS_IMAGEN.includes(k)) {
          avisos.push(`La imagen "${k}" no es un estado: nunca se va a ver. Los estados son ${ESTADOS_IMAGEN.join(", ")}.`);
        }
      }
    }
    return { errores, avisos };
  }

  // ── Dibujo ────────────────────────────────────────────────────────────────
  // Convierte el texto del SVG en un elemento listo para insertar y le QUITA el
  // código (<script>, atributos on..., enlaces javascript:). Un dibujo no
  // necesita ejecutar nada, y esta página puede terminar publicada en internet.
  // Necesita un documento de navegador: en Node no se usa.
  function prepararSvg(texto, doc) {
    const plantilla = doc.createElement("template");
    plantilla.innerHTML = String(texto).trim();
    const svg = plantilla.content.querySelector("svg");
    if (!svg) return null;
    svg.querySelectorAll("script, foreignObject, iframe").forEach((n) => n.remove());
    for (const el of [svg, ...svg.querySelectorAll("*")]) {
      for (const a of [...el.attributes]) {
        const n = a.name.toLowerCase();
        if (n.startsWith("on") || (/(^|:)href$/.test(n) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
      }
    }
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    return doc.importNode(svg, true);
  }

  return {
    prepararSvg,
    ESTADOS_DIBUJO,
    ESTADOS_IMAGEN,
    imagenDelEstado,
    direccionArrastre,
    esEjemplo,
    elegirPersonaje,
    estadosDelDibujo,
    mostrarEstado,
    crearPomodoro,
    restanteMs,
    pomodoroTerminado,
    formatearTiempo,
    UMBRAL_SUENO_MS,
    UMBRAL_SUENO_NOCHE_MS,
    esDeNoche,
    debeDormir,
    elegirFrase,
    esperaCharlaMs,
    limitarPosicion,
    CATEGORIAS_FRASES,
    validarPersonaje,
  };
});
