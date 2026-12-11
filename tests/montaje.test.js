// Pruebas de mascota/montaje.js: de la hoja de stickers 5 × 3 a una mascota.
// Las hojas son sintéticas y reproducen lo que hacen las IA de verdad: fondo casi
// blanco con ruido, marcas sueltas junto al personaje, piezas que se salen de su celda.
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const Mo = require("../mascota/montaje.js");
const N = require("../mascota/nucleo.js");

// ── Una hoja sintética ──────────────────────────────────────────────────────
function lienzo(ancho, alto, fondo = [255, 255, 255]) {
  const datos = new Uint8ClampedArray(ancho * alto * 4);
  for (let i = 0; i < ancho * alto; i++) datos.set([...fondo, 255], i * 4);
  return { datos, ancho, alto };
}
function pintar(h, x, y, color) {
  if (x < 0 || y < 0 || x >= h.ancho || y >= h.alto) return;
  h.datos.set([...color, 255], (y * h.ancho + x) * 4);
}
function color(h, x, y) {
  const i = (y * h.ancho + x) * 4;
  return [h.datos[i], h.datos[i + 1], h.datos[i + 2]];
}
// Un personaje: disco de color con contorno oscuro y un ojo blanco adentro (el
// blanco encerrado por el contorno es parte del personaje, no fondo).
function personaje(h, cx, cy, r, relleno) {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) pintar(h, x, y, d > r - 3 ? [20, 20, 20] : relleno);
    }
  }
  for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) pintar(h, x, y, [255, 255, 255]);
}
function rectangulo(h, x0, y0, x1, y1, c) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pintar(h, x, y, c);
}
const COLORES = Array.from({ length: 15 }, (_, i) => [40 + i * 12, 200 - i * 9, 90 + (i % 3) * 40]);
// Hoja de 500 × 300 con 15 personajes en una cuadrícula de 100 × 100.
function hoja(opciones = {}) {
  const h = lienzo(500, 300, opciones.fondo);
  for (let i = 0; i < 15; i++) {
    if (opciones.falta === i + 1) continue;
    personaje(h, 50 + (i % 5) * 100, 50 + Math.floor(i / 5) * 100, 30, COLORES[i]);
  }
  return h;
}

// ── El fondo ────────────────────────────────────────────────────────────────

test("el fondo es lo claro que toca el borde; el blanco encerrado por el contorno es del personaje", () => {
  const h = hoja();
  const fondo = Mo.mascaraFondo(h.datos, h.ancho, h.alto);
  assert.equal(fondo[0], 1, "la esquina es fondo");
  assert.equal(fondo[50 * h.ancho + 50], 0, "el ojo blanco del personaje 1 no es fondo");
  assert.equal(fondo[50 * h.ancho + 30], 0, "el cuerpo del personaje 1 no es fondo");
});

test("un fondo casi blanco con ruido de JPEG también es fondo", () => {
  const h = hoja({ fondo: [246, 250, 243] });
  for (let i = 0; i < h.ancho * h.alto; i += 7) {
    if (h.datos[i * 4] > 240) h.datos.set([238 + (i % 17), 244, 239 + (i % 13)], i * 4);
  }
  const { celdas, avisos } = Mo.recortarHoja(h);
  assert.equal(celdas.filter(Boolean).length, 15, avisos.join(" · "));
  for (const c of celdas) assert.ok(c.ancho <= 80 && c.alto <= 80, `el sticker ${c.numero} se llevó fondo: ${c.ancho}×${c.alto}`);
});

// ── Los 15 stickers ─────────────────────────────────────────────────────────

test("recortarHoja devuelve los 15 stickers en orden de lectura, cada uno con su caja", () => {
  const h = hoja();
  const { celdas, avisos } = Mo.recortarHoja(h);
  assert.deepEqual(avisos, []);
  assert.equal(celdas.length, 15);
  celdas.forEach((c, i) => {
    assert.equal(c.numero, i + 1);
    const cx = 50 + (i % 5) * 100;
    const cy = 50 + Math.floor(i / 5) * 100;
    assert.ok(Math.abs(c.x + c.ancho / 2 - cx) <= 2 && Math.abs(c.y + c.alto / 2 - cy) <= 2, `el sticker ${i + 1} quedó corrido`);
    const centro = (Math.floor(c.alto / 2) * c.ancho + Math.floor(c.ancho / 2 - 15)) * 4;
    assert.deepEqual([...c.datos.slice(centro, centro + 3)], COLORES[i], `el sticker ${i + 1} no es el de su posición`);
  });
});

test("cada sticker sale con el fondo transparente y el personaje opaco", () => {
  const c = Mo.recortarHoja(hoja()).celdas[0];
  assert.equal(c.datos[3], 0, "la esquina del recorte es transparente");
  const centro = (Math.floor(c.alto / 2) * c.ancho + Math.floor(c.ancho / 2)) * 4;
  assert.equal(c.datos[centro + 3], 255, "el ojo blanco sigue opaco");
});

test("una marca suelta junto a un personaje (líneas de movimiento) va con ese personaje", () => {
  const h = hoja();
  rectangulo(h, 8, 40, 14, 44, [30, 30, 30]); // a la izquierda del sticker 1, sin tocarlo
  const c = Mo.recortarHoja(h).celdas[0];
  assert.ok(c.x <= 8, `la marca quedó fuera: el recorte empieza en x=${c.x}`);
});

test("una pieza que sale de su celda (la cuerda hasta el borde) no se corta", () => {
  const h = hoja();
  rectangulo(h, 75, 148, 115, 152, [150, 110, 60]); // sale del sticker 6 y entra en la celda del 7, sin tocarlo
  const { celdas } = Mo.recortarHoja(h);
  assert.ok(celdas[5].x + celdas[5].ancho >= 115, `la cuerda quedó cortada en x=${celdas[5].x + celdas[5].ancho}`);
  assert.ok(celdas[6].x > 115, `la cuerda quedó dentro del sticker 7 (empieza en x=${celdas[6].x})`);
});

test("si falta un sticker, lo dice con su número y los demás siguen en su lugar", () => {
  const { celdas, avisos } = Mo.recortarHoja(hoja({ falta: 7 }));
  assert.equal(celdas[6], null);
  assert.equal(celdas[7].numero, 8);
  assert.ok(avisos.some((a) => a.includes("7")), avisos.join(" · "));
});

test("las motas de ruido no cuentan como stickers ni agrandan el recorte", () => {
  const h = hoja();
  pintar(h, 250, 5, [90, 90, 90]);
  pintar(h, 3, 297, [90, 90, 90]);
  const { celdas, avisos } = Mo.recortarHoja(h);
  assert.deepEqual(avisos, []);
  assert.ok(celdas[2].y >= 15, `una mota agrandó el sticker 3: y=${celdas[2].y}`);
});

// ── El encuadre común ───────────────────────────────────────────────────────

test("encuadre: todas las caras comparten lienzo y escala, apoyadas abajo y centradas", () => {
  const cajas = {
    normal: { ancho: 100, alto: 120 },
    feliz: { ancho: 110, alto: 118 },
    arrastrada: { ancho: 160, alto: 110 },
  };
  const e = Mo.encuadre(cajas, { lado: 300 });
  const { normal, feliz, arrastrada } = e.posiciones;
  assert.equal(feliz.alto, Math.round(118 * e.escala), "feliz usa la misma escala que normal");
  for (const p of [normal, feliz, arrastrada]) {
    assert.ok(p.x >= 0 && p.x + p.ancho <= e.ancho, "nada se sale del lienzo");
    assert.equal(e.alto - (p.y + p.alto), e.alto - (normal.y + normal.alto), "todas apoyadas a la misma altura");
    assert.ok(Math.abs(p.x + p.ancho / 2 - e.ancho / 2) <= 1, "centradas");
  }
});

test("encuadre: parpadeo y hablando miden lo mismo que la normal, aunque la IA los dibujó un poco distintos", () => {
  const e = Mo.encuadre({ normal: { ancho: 100, alto: 120 }, parpadeo: { ancho: 104, alto: 126 }, hablando: { ancho: 98, alto: 117 } }, { lado: 300 });
  assert.equal(e.posiciones.parpadeo.alto, e.posiciones.normal.alto);
  assert.equal(e.posiciones.hablando.alto, e.posiciones.normal.alto);
});

// ── Las frases que deja el chat ─────────────────────────────────────────────

const FRASES_DEL_CHAT = `¡Claro! Aquí están las frases de Guisante:

**Saludo:**
- "¡Hola! Ya estoy verde y listo."
- Llegaste. Mi brote se alegró primero.

**Toque:**
1. ¡Ji! Eso me hizo rebotar.

### Ocio
• Un sorbo de agua.
- «Espalda recta.»

Dormir:
- Brote abajo. Buenas noches.
Despertar:
- ¡Brote arriba!
Inicio del pomodoro:
- 25 minutos. Yo cuido el reloj.
Fin del pomodoro:
- ¡Me puse blanco! Terminaste.

¿Quieres que cambie alguna?`;

test("parsearFrases entiende lo que devuelve un chat: negritas, numeración, comillas y texto alrededor", () => {
  const { frases, faltan } = Mo.parsearFrases(FRASES_DEL_CHAT);
  assert.deepEqual(faltan, []);
  assert.deepEqual(frases.saludo, ["¡Hola! Ya estoy verde y listo.", "Llegaste. Mi brote se alegró primero."]);
  assert.deepEqual(frases.toque, ["¡Ji! Eso me hizo rebotar."]);
  assert.deepEqual(frases.ocio, ["Un sorbo de agua.", "Espalda recta."]);
  assert.deepEqual(frases.pomodoroInicio, ["25 minutos. Yo cuido el reloj."]);
  assert.deepEqual(frases.pomodoroFin, ["¡Me puse blanco! Terminaste."], "la pregunta final del chat no es una frase");
});

test("parsearFrases dice qué momentos faltan", () => {
  const { faltan } = Mo.parsearFrases("saludo:\n- Hola\ntoque:\n- Ji");
  assert.deepEqual(faltan, ["ocio", "dormir", "despertar", "pomodoroInicio", "pomodoroFin"]);
});

test("parsearFrases acepta frases sin viñetas, una por línea", () => {
  const { frases } = Mo.parsearFrases("saludo:\nHola\n¿Estudiamos?\n\ntoque:\nJi");
  assert.deepEqual(frases.saludo, ["Hola", "¿Estudiamos?"]);
  assert.deepEqual(frases.toque, ["Ji"]);
});

// ── El archivo que se descarga ──────────────────────────────────────────────

test("textoPersonajeJs escribe un personaje.js que carga solo y pasa la validación", () => {
  const { frases } = Mo.parsearFrases(FRASES_DEL_CHAT);
  const p = {
    nombre: "Guisante",
    descripcion: "Un guisante nerd y alegre.",
    personalidad: "Nerd, alegre y amable. Habla poco.",
    frases,
    dibujo: { imagenes: { normal: "data:image/png;base64,AAAA", feliz: "data:image/png;base64,BBBB" } },
  };
  const texto = Mo.textoPersonajeJs(p);
  assert.ok(texto.trimEnd().endsWith('if (typeof module !== "undefined") module.exports = PERSONAJE;'));
  const contexto = { module: { exports: null } };
  vm.runInNewContext(texto, contexto);
  const cargado = contexto.module.exports;
  assert.equal(cargado.nombre, "Guisante");
  assert.equal(cargado.dibujo.imagenes.feliz, "data:image/png;base64,BBBB");
  assert.deepEqual(N.validarPersonaje(cargado).errores, []);
});

test("textoPersonajeJs nunca escribe lo que no es del personaje (por ejemplo, una clave)", () => {
  const texto = Mo.textoPersonajeJs({
    nombre: "X",
    frases: {},
    dibujo: { imagenes: { normal: "data:image/png;base64,AAAA" } },
    clave: "gsk_secreta",
    groq: { clave: "gsk_secreta" },
  });
  assert.ok(!texto.includes("gsk_"), "la clave quedó en el archivo");
});

// ── La ficha que deja el chat del paso 1 ────────────────────────────────────

const FICHA_DEL_CHAT = `Listo, esta es la ficha de tu mascota:

**FICHA**
- **Nombre:** Guisante
- **Qué es:** un guisante verde con un brote en la cabeza.
- **Descripción visual:** redondo, verde claro, brote de dos hojas.
- **Forma de ser:** nerd, alegre, sensible y amable. Habla poco, pero lo suficiente.
- **Me acompaña:** a estudiar por pomodoros.

¿Seguimos con las frases?`;

test("parsearFicha saca el nombre, qué es y toda la ficha (sin markdown) para su forma de ser", () => {
  const f = Mo.parsearFicha(FICHA_DEL_CHAT);
  assert.equal(f.nombre, "Guisante");
  assert.equal(f.descripcion, "un guisante verde con un brote en la cabeza.");
  assert.ok(f.personalidad.includes("Forma de ser: nerd, alegre, sensible y amable."), f.personalidad);
  assert.ok(f.personalidad.includes("Me acompaña: a estudiar por pomodoros."), f.personalidad);
  assert.ok(!f.personalidad.includes("*"), "quedó markdown en la ficha");
  assert.ok(!f.personalidad.includes("¿Seguimos"), "se coló el texto del chat");
});

test("parsearFicha sin nombre devuelve el nombre vacío (montar.html lo pide)", () => {
  assert.equal(Mo.parsearFicha("Forma de ser: tranquila").nombre, "");
});

test("textoPersonajeJs deja lo editable arriba y las imágenes al final, una por línea, bajo un aviso", () => {
  const p = {
    nombre: "Guisante",
    descripcion: "un guisante",
    personalidad: "Forma de ser: nerd",
    frases: Object.fromEntries(N.CATEGORIAS_FRASES.map((c) => [c, ["Hola"]])),
    dibujo: { imagenes: { normal: "data:image/webp;base64,AAAA", feliz: "data:image/webp;base64,BBBB" } },
  };
  const texto = Mo.textoPersonajeJs(p);
  const lineas = texto.split("\n");
  const aviso = lineas.findIndex((l) => /no se edit/i.test(l));
  const frases = lineas.findIndex((l) => l.includes('"pomodoroFin"'));
  const primeraImagen = lineas.findIndex((l) => l.includes("data:image"));
  assert.ok(frases >= 0 && aviso > frases, "el aviso de las imágenes tiene que ir después de las frases");
  assert.ok(primeraImagen > aviso, "las imágenes tienen que ir debajo del aviso");
  assert.equal(lineas.filter((l) => l.includes("data:image")).length, 2, "una imagen por línea");
  assert.equal(lineas.filter((l) => l.trim()).at(-1), 'if (typeof module !== "undefined") module.exports = PERSONAJE;');
});

test("todo lo que deja el chat del paso 1, pegado junto, sirve para la ficha y para las frases", () => {
  const todo = `¡Listo! Aquí tienes:

FICHA
Nombre: Guisante
Qué es: un guisante verde con un brote en la cabeza.
Descripción visual: redondo, verde claro, brote de dos hojas.
Estilo: sticker kawaii
Forma de ser: nerd, alegre y amable.
Su manía: ordena los lápices por color.
Me acompaña: a estudiar por pomodoros.

FRASES
Saludo:
- ¡Hola! Ojo: hoy toca repasar.
Toque:
- ¡Ji!
Ocio:
- Ojo: toma agua.
Dormir:
- Zzz…
Despertar:
- ¡Ya!
Inicio del pomodoro:
- 25 minutos.
Fin del pomodoro:
- ¡Terminaste!`;
  const f = Mo.parsearFicha(todo);
  assert.equal(f.nombre, "Guisante");
  assert.equal(f.descripcion, "un guisante verde con un brote en la cabeza.");
  assert.ok(f.personalidad.includes("Su manía: ordena los lápices por color."));
  assert.ok(!f.personalidad.includes("Ojo"), "una frase con dos puntos se coló en la ficha");
  assert.deepEqual(Mo.parsearFrases(todo).faltan, []);
  assert.deepEqual(Mo.parsearFrases(todo).frases.saludo, ["¡Hola! Ojo: hoy toca repasar."]);
});
