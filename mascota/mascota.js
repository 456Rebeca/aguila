/*
 * mascota.js — dibuja tu personaje, lo deja arrastrar, hablar y dormir, y le
 * ofrece a las funciones (carpeta funciones/) una API pequeña: window.Mascota.
 *
 * Las funciones NO deberían necesitar tocar este archivo. Lo que ofrece:
 *
 *   Mascota.agregarFuncion({ nombre, reglas, iniciar(M, reglas) })  registra una función;
 *       reglas (opcional): su lógica pura, la que se prueba en pruebas.html
 *   Mascota.decir(texto, { ms })                    muestra una burbuja
 *   Mascota.hablar("categoria")                     dice una frase de personaje.js
 *   Mascota.reaccionar("feliz", ms)                 animación breve
 *   Mascota.dormir() / Mascota.despertar()          sueño a mano
 *   Mascota.estaDormida()                           ¿duerme?
 *   Mascota.concentrada(true|false)                 modo concentración (no se duerme)
 *   Mascota.boton({ etiqueta, alPulsar })           botón en la barra de abajo
 *   Mascota.panel("Título")                         panel lateral: { cuerpo, abrir, cerrar, alternar }
 *   Mascota.guardar(clave, valor) / leer(clave, d)  memoria que sobrevive al recargar
 *   Mascota.sonar("toque" | "aviso" | "fin")        sonido corto (respeta el silencio)
 *   Mascota.en("evento", fn) / emitir("evento", d)  eventos entre funciones
 *       eventos de la mascota: "dice", "toque", "duerme", "despierta"
 *   Mascota.elemento                                el <div> de la mascota
 *   Mascota.personaje / Mascota.origen              el personaje dibujado y de dónde vino ("archivo" o "navegador")
 */
(function () {
  "use strict";

  const N = window.Nucleo;
  const PREFIJO = "mascota:";

  const escenario = document.getElementById("escenario");
  const barra = document.getElementById("barra");
  const paneles = document.getElementById("paneles");
  const aviso = document.getElementById("aviso");

  // ── Memoria (localStorage) ────────────────────────────────────────────────
  function leer(clave, porDefecto) {
    try {
      const v = localStorage.getItem(PREFIJO + clave);
      return v === null ? porDefecto : JSON.parse(v);
    } catch (e) {
      return porDefecto;
    }
  }
  function guardar(clave, valor) {
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false; // modo privado o memoria llena: la mascota sigue, sin recordar
    }
  }

  // ── ¿Qué personaje? ───────────────────────────────────────────────────────
  // El de personaje/personaje.js; si todavía es el ejemplo y en este navegador
  // montaste tu mascota con montar.html, la tuya.
  const eleccion = N.elegirPersonaje(typeof PERSONAJE !== "undefined" ? PERSONAJE : null, leer("personaje-montado", null));
  const P = eleccion.personaje;

  // ── Avisos para ti (errores visibles sin abrir la consola) ────────────────
  const mensajesAviso = [];
  function avisar(texto) {
    mensajesAviso.push(texto);
    aviso.textContent = mensajesAviso.join("\n");
    aviso.hidden = false;
  }
  // Con doble clic (file://) Chrome esconde el detalle: el mensaje llega como
  // "Script error." y sin archivo. Mientras un archivo se ejecuta,
  // document.currentScript lo señala: así el aviso dice al menos cuál fue.
  window.addEventListener("error", (e) => {
    const s = document.currentScript;
    const archivo = e.filename ? e.filename.split("/").slice(-2).join("/") + (e.lineno ? ":" + e.lineno : "") : s && s.getAttribute("src");
    const donde = archivo ? ` (${archivo})` : "";
    if (/^Script error\.?$/.test(e.message || "")) {
      avisar(`Algo falló${donde}. Con doble clic el navegador no muestra el detalle aquí: míralo en la consola (F12) o pídele a tu IA que revise ese archivo.`);
    } else avisar(`Algo falló${donde}: ${e.message}`);
  });

  // ── Validar el personaje antes de dibujarlo ───────────────────────────────
  const revision = N.validarPersonaje(P);
  if (revision.errores.length) {
    avisar("Tu personaje tiene errores (abre diagnostico.html para verlos con calma):\n• " + revision.errores.join("\n• "));
  }
  const nombre = (P && typeof P.nombre === "string" && P.nombre.trim()) || "Mascota";
  const frases = (P && P.frases) || {};
  document.title = nombre;

  // ── Construir la mascota ──────────────────────────────────────────────────
  const elemento = document.createElement("div");
  elemento.className = "mascota";
  elemento.tabIndex = 0;
  elemento.setAttribute("role", "button");
  elemento.setAttribute("aria-label", `${nombre}. Tócala para saludar. Con las flechas la mueves.`);

  const burbuja = document.createElement("div");
  burbuja.className = "burbuja";
  burbuja.setAttribute("role", "status");
  burbuja.setAttribute("aria-live", "polite");

  const dibujo = document.createElement("div");
  dibujo.className = "dibujo";

  const zzz = document.createElement("div");
  zzz.className = "zzz";
  zzz.setAttribute("aria-hidden", "true");
  zzz.innerHTML = "<span>z</span><span>z</span><span>z</span>";

  const imagenes = P && P.dibujo && P.dibujo.imagenes;
  let img = null;
  if (P && P.dibujo && P.dibujo.svg) {
    const svg = N.prepararSvg(P.dibujo.svg, document);
    if (svg) dibujo.append(svg);
    else avisar("No pude leer dibujo.svg: revisa que empiece con <svg y termine con </svg>.");
  } else if (imagenes && imagenes.normal) {
    img = document.createElement("img");
    img.src = imagenes.normal;
    img.alt = "";
    img.draggable = false; // sin esto el navegador inicia su propio arrastre de imagen y cancela el nuestro
    dibujo.append(img);
    for (const ruta of Object.values(imagenes)) new Image().src = ruta; // precarga: cambiar de estado sin parpadeos
  }

  elemento.append(burbuja, dibujo, zzz);
  escenario.append(elemento);

  // La cara de tu mascota como ícono de la pestaña.
  const icono = document.querySelector('link[rel="icon"]');
  const svgDibujado = dibujo.querySelector("svg");
  if (icono && svgDibujado) {
    const copia = N.mostrarEstado(svgDibujado.cloneNode(true), null); // sin el CSS, se verían todas las caras encimadas
    copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    icono.href = "data:image/svg+xml," + encodeURIComponent(copia.outerHTML);
  } else if (icono && img) {
    icono.href = imagenes.normal;
  }

  // Con imágenes, cada estado es un sticker (nucleo.js decide cuál cuando dos se
  // cruzan). La clase del elemento cambia → cambia la imagen. Parpadea y mueve la
  // boca cambiando un instante a "parpadeo" y "hablando", salvo que tu sistema
  // pida menos movimiento.
  const vivo = { ojosCerrados: false, bocaAbierta: false };
  const menosMovimiento = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function cambiarImagen() {
    if (!img) return;
    const c = elemento.classList;
    const clave = N.imagenDelEstado(
      {
        arrastrada: c.contains("esta-arrastrada"),
        dormida: c.contains("esta-dormida"),
        feliz: c.contains("esta-feliz"),
        concentrada: c.contains("esta-concentrada"),
        bocaAbierta: vivo.bocaAbierta,
        ojosCerrados: vivo.ojosCerrados,
      },
      imagenes
    );
    const ruta = imagenes[clave] || imagenes.normal;
    if (img.getAttribute("src") !== ruta) img.src = ruta;
  }
  if (img) {
    let boca = null;
    new MutationObserver(() => {
      const hablando = elemento.classList.contains("esta-hablando");
      if (hablando && !boca && imagenes.hablando && !menosMovimiento) {
        boca = setInterval(() => {
          vivo.bocaAbierta = !vivo.bocaAbierta;
          cambiarImagen();
        }, 170);
      } else if (!hablando && boca) {
        clearInterval(boca);
        boca = null;
        vivo.bocaAbierta = false;
      }
      cambiarImagen();
    }).observe(elemento, { attributes: true, attributeFilter: ["class"] });
    if (imagenes.parpadeo && !menosMovimiento) {
      const parpadear = () => {
        vivo.ojosCerrados = true;
        cambiarImagen();
        setTimeout(() => {
          vivo.ojosCerrados = false;
          cambiarImagen();
          setTimeout(parpadear, 2500 + Math.random() * 3500);
        }, 140);
      };
      setTimeout(parpadear, 2000 + Math.random() * 2000);
    }
  }

  // ── Estado ────────────────────────────────────────────────────────────────
  const estado = {
    dormida: false,
    concentrada: false,
    flotando: false,
    silencio: leer("silencio", false),
    charla: leer("charla", "poca"),
    ultimaActividad: Date.now(),
    ultimaFrase: null,
  };

  // ── Eventos entre funciones ───────────────────────────────────────────────
  const oyentes = {};
  function en(evento, fn) {
    (oyentes[evento] = oyentes[evento] || []).push(fn);
  }
  function emitir(evento, dato) {
    for (const fn of oyentes[evento] || []) {
      try {
        fn(dato);
      } catch (e) {
        console.error(`[mascota] falló un oyente de "${evento}"`, e);
        avisar(`Falló una función al escuchar "${evento}": ${e.message}`);
      }
    }
  }

  // ── Posición y arrastre ───────────────────────────────────────────────────
  let pos = leer("posicion", null);
  function vista() {
    return { ancho: window.innerWidth, alto: window.innerHeight };
  }
  function tamano() {
    return { ancho: elemento.offsetWidth, alto: elemento.offsetHeight };
  }
  function colocar(x, y) {
    pos = N.limitarPosicion({ x, y }, tamano(), vista());
    elemento.style.left = pos.x + "px";
    elemento.style.top = pos.y + "px";
    burbuja.classList.toggle("abajo", pos.y < 110);
  }
  function posicionInicial() {
    const v = vista();
    const t = tamano();
    if (pos) colocar(pos.x, pos.y);
    else colocar((v.ancho - t.ancho) / 2, v.alto * 0.78 - t.alto);
  }
  posicionInicial();
  window.addEventListener("resize", () => !estado.flotando && pos && colocar(pos.x, pos.y));

  let arrastre = null;
  elemento.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    registrarActividad();
    const r = elemento.getBoundingClientRect();
    arrastre = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, movio: false, ancla: e.clientX };
    elemento.setPointerCapture(e.pointerId);
  });
  elemento.addEventListener("pointermove", (e) => {
    if (!arrastre || e.pointerId !== arrastre.id || estado.flotando) return;
    if (!arrastre.movio && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) < 5) return;
    arrastre.movio = true;
    // Mira hacia donde la llevas: el dibujo de arrastrada mira a la derecha.
    const lado = N.direccionArrastre(e.clientX - arrastre.ancla, elemento.classList.contains("mira-izquierda") ? "izquierda" : "derecha");
    if (Math.abs(e.clientX - arrastre.ancla) >= 4) arrastre.ancla = e.clientX;
    elemento.classList.toggle("mira-izquierda", lado === "izquierda");
    elemento.classList.add("esta-arrastrada");
    colocar(e.clientX - arrastre.dx, e.clientY - arrastre.dy);
  });
  elemento.addEventListener("pointerup", (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const seMovio = arrastre.movio;
    terminarArrastre();
    if (seMovio) guardar("posicion", pos);
    else tocar();
  });
  elemento.addEventListener("pointercancel", terminarArrastre);
  elemento.addEventListener("lostpointercapture", () => arrastre && terminarArrastre());
  function terminarArrastre() {
    arrastre = null;
    elemento.classList.remove("esta-arrastrada");
  }

  // Teclado: flechas la mueven, Enter o Espacio la tocan.
  elemento.addEventListener("keydown", (e) => {
    const pasos = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] };
    if (pasos[e.key] && !estado.flotando) {
      e.preventDefault();
      colocar(pos.x + pasos[e.key][0], pos.y + pasos[e.key][1]);
      guardar("posicion", pos);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tocar();
    }
  });

  // ── Hablar ────────────────────────────────────────────────────────────────
  let temporizadorBurbuja = null;
  let temporizadorCharla = null;
  function decir(texto, opciones) {
    if (!texto) return;
    const ms = (opciones && opciones.ms) || Math.min(9000, 2500 + String(texto).length * 45);
    burbuja.textContent = texto;
    burbuja.classList.add("visible");
    elemento.classList.add("esta-hablando");
    clearTimeout(temporizadorBurbuja);
    setTimeout(() => elemento.classList.remove("esta-hablando"), Math.min(ms, 300 + String(texto).length * 55));
    temporizadorBurbuja = setTimeout(() => burbuja.classList.remove("visible"), ms);
    emitir("dice", texto);
    // La charla espontánea cuenta desde lo último que dijo: así no tapa una respuesta,
    // un aviso ni el festejo del pomodoro un segundo después de decirlos.
    programarCharla();
  }
  function frase(categoria) {
    const f = N.elegirFrase(frases[categoria], estado.ultimaFrase, Math.random);
    if (f) estado.ultimaFrase = f;
    return f;
  }
  function hablar(categoria, opciones) {
    decir(frase(categoria), opciones);
  }

  // ── Reacciones ────────────────────────────────────────────────────────────
  function reaccionar(clase, ms) {
    elemento.classList.add(`esta-${clase}`);
    cambiarImagen();
    setTimeout(() => {
      elemento.classList.remove(`esta-${clase}`);
      cambiarImagen();
    }, ms || 1100);
  }

  function tocar() {
    registrarActividad();
    if (estado.dormida) {
      despertar();
      return;
    }
    reaccionar("feliz");
    sonar("toque");
    hablar("toque");
    emitir("toque");
  }

  // ── Sueño ─────────────────────────────────────────────────────────────────
  // Se duerme sola tras un rato sin actividad (antes de noche). Despertar es
  // siempre un gesto tuyo: tocarla o el botón. Moverse cerca no la despierta.
  function registrarActividad() {
    estado.ultimaActividad = Date.now();
  }
  function vigilarActividad(doc) {
    for (const ev of ["pointerdown", "keydown", "wheel", "pointermove"]) {
      doc.addEventListener(ev, registrarActividad, { passive: true });
    }
  }
  vigilarActividad(document);

  function dormir() {
    if (estado.dormida) return;
    estado.dormida = true;
    elemento.classList.add("esta-dormida");
    cambiarImagen();
    hablar("dormir", { ms: 4000 });
    botonDormir.textContent = "☀️ Despertar";
    emitir("duerme");
  }
  function despertar(opciones) {
    if (!estado.dormida) return;
    estado.dormida = false;
    registrarActividad();
    elemento.classList.remove("esta-dormida");
    cambiarImagen();
    botonDormir.textContent = "🌙 Dormir";
    if (!(opciones && opciones.silencioso)) {
      reaccionar("feliz");
      hablar("despertar");
    }
    emitir("despierta");
  }
  function revisarSueno() {
    const quiere = N.debeDormir({
      dormida: estado.dormida,
      concentrada: estado.concentrada,
      hora: new Date().getHours(),
      msSinActividad: Date.now() - estado.ultimaActividad,
    });
    if (quiere) dormir();
  }
  setInterval(revisarSueno, 15000);
  document.addEventListener("visibilitychange", () => !document.hidden && revisarSueno());

  // ── Charla espontánea ─────────────────────────────────────────────────────
  function programarCharla() {
    clearTimeout(temporizadorCharla);
    const ms = N.esperaCharlaMs(estado.charla, Math.random);
    if (ms === null) return;
    temporizadorCharla = setTimeout(() => {
      if (!document.hidden && !estado.dormida && !estado.concentrada) hablar("ocio");
      programarCharla();
    }, ms);
  }

  // ── Sonido (sintetizado: no hay archivos de audio) ────────────────────────
  // El navegador solo deja sonar después de un gesto tuyo (clic o tecla).
  let audio = null;
  function prepararAudio() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!audio && Contexto) audio = new Contexto();
    // Si la página se va mientras esto espera, Firefox rechaza la promesa: no es un error.
    if (audio && audio.state === "suspended") audio.resume().catch(() => {});
  }
  document.addEventListener("pointerdown", prepararAudio);
  document.addEventListener("keydown", prepararAudio);
  const MELODIAS = {
    toque: [[660, 0.08]],
    aviso: [[880, 0.14], [660, 0.14], [880, 0.28]],
    fin: [[523, 0.16], [659, 0.16], [784, 0.34]],
  };
  function sonar(tipo) {
    if (estado.silencio || !audio || audio.state !== "running") return false;
    let t = audio.currentTime + 0.01;
    for (const [frecuencia, duracion] of MELODIAS[tipo] || MELODIAS.toque) {
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
      osc.connect(vol).connect(audio.destination);
      osc.start(t);
      osc.stop(t + duracion + 0.02);
      t += duracion;
    }
    return true;
  }

  // ── Barra y paneles ───────────────────────────────────────────────────────
  function boton({ etiqueta, alPulsar, titulo }) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = etiqueta;
    if (titulo) b.title = titulo;
    b.addEventListener("click", (e) => {
      registrarActividad();
      alPulsar(e);
    });
    barra.append(b);
    return b;
  }

  function panel(titulo) {
    const seccion = document.createElement("section");
    seccion.className = "panel";
    seccion.hidden = true;
    seccion.setAttribute("aria-label", titulo);
    const cabeza = document.createElement("header");
    const h2 = document.createElement("h2");
    h2.textContent = titulo;
    const cerrarB = document.createElement("button");
    cerrarB.type = "button";
    cerrarB.className = "cerrar";
    cerrarB.textContent = "✕";
    cerrarB.setAttribute("aria-label", `Cerrar ${titulo}`);
    cabeza.append(h2, cerrarB);
    const cuerpo = document.createElement("div");
    seccion.append(cabeza, cuerpo);
    paneles.append(seccion);
    const api = {
      elemento: seccion,
      cuerpo,
      abrir() { seccion.hidden = false; },
      cerrar() { seccion.hidden = true; },
      alternar() { seccion.hidden = !seccion.hidden; },
    };
    cerrarB.addEventListener("click", api.cerrar);
    return api;
  }

  const botonDormir = boton({ etiqueta: "🌙 Dormir", alPulsar: () => (estado.dormida ? despertar() : dormir()) });
  const botonSilencio = boton({
    etiqueta: estado.silencio ? "🔕 Sin sonido" : "🔔 Con sonido",
    alPulsar: () => {
      estado.silencio = !estado.silencio;
      guardar("silencio", estado.silencio);
      botonSilencio.textContent = estado.silencio ? "🔕 Sin sonido" : "🔔 Con sonido";
    },
  });
  const NIVELES = ["poca", "normal", "nunca"];
  const botonCharla = boton({
    etiqueta: `💬 Charla: ${estado.charla}`,
    titulo: "Cada cuánto habla sola",
    alPulsar: () => {
      estado.charla = NIVELES[(NIVELES.indexOf(estado.charla) + 1) % NIVELES.length];
      guardar("charla", estado.charla);
      botonCharla.textContent = `💬 Charla: ${estado.charla}`;
      programarCharla();
    },
  });

  // ── Funciones ─────────────────────────────────────────────────────────────
  const funciones = [];
  function agregarFuncion(definicion) {
    const nombreFuncion = (definicion && definicion.nombre) || "sin nombre";
    try {
      definicion.iniciar(Mascota, definicion.reglas || {});
      funciones.push(nombreFuncion);
    } catch (e) {
      console.error(`[mascota] la función "${nombreFuncion}" falló al iniciar`, e);
      avisar(`La función "${nombreFuncion}" falló al iniciar: ${e.message}`);
    }
  }

  const Mascota = {
    nombre,
    // El personaje que se dibujó (puede ser el montado en este navegador, no el de
    // personaje.js) y de dónde vino: "archivo" o "navegador".
    personaje: P,
    origen: eleccion.origen,
    elemento,
    agregarFuncion,
    decir,
    hablar,
    frase,
    reaccionar,
    dormir,
    despertar,
    estaDormida: () => estado.dormida,
    concentrada(valor) {
      estado.concentrada = !!valor;
      elemento.classList.toggle("esta-concentrada", estado.concentrada);
      if (estado.concentrada) despertar({ silencioso: true });
      // Mientras te concentras sueles trabajar en otra ventana y la página no ve
      // actividad: al terminar, la cuenta para dormir empieza de cero.
      registrarActividad();
    },
    flotando(valor) {
      estado.flotando = !!valor;
      document.body.classList.toggle("mascota-flotando", estado.flotando);
      if (!estado.flotando && pos) colocar(pos.x, pos.y);
    },
    vigilarActividad,
    boton,
    panel,
    guardar,
    leer,
    sonar,
    silenciada: () => estado.silencio,
    en,
    emitir,
    funciones: () => funciones.slice(),
  };
  window.Mascota = Mascota;

  programarCharla();
  // Saluda al llegar, salvo que ya haya dicho algo (si la tocaste muy rápido,
  // el saludo no debe pisar su respuesta).
  setTimeout(() => !burbuja.classList.contains("visible") && hablar("saludo"), 700);
})();
