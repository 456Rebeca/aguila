// Las pruebas de pruebas.html (las que corre el estudiante con doble clic)
// también corren aquí, con Node: si el ejemplo se rompe, `node --test` lo ve.
// Y se prueba el probador mismo: que nunca dé verde sin haber probado nada.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const RAIZ = path.join(__dirname, "..");
const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), "utf8");
const scriptsDe = (html) => [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);

// Lo que sale del vm vive en otro "reino" (otros Array y Object): se copia
// antes de compararlo con deepEqual.
const copia = (v) => JSON.parse(JSON.stringify(v));

// Un navegador mínimo: cada archivo corre como un <script> clásico, en orden,
// compartiendo el mismo global. `codigo` agrega scripts en línea al final.
function cargar(archivos, ...codigo) {
  const ctx = { console, setTimeout, clearTimeout, Promise, Date, Math, JSON };
  ctx.window = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const rel of archivos) {
    ctx.document = { currentScript: { getAttribute: () => rel } };
    vm.runInContext(leer(rel), ctx, { filename: rel });
  }
  ctx.document = { currentScript: null };
  for (const c of codigo) vm.runInContext(c, ctx);
  return ctx;
}

test("pruebas.html: todas sus pruebas pasan, y hay al menos una", async () => {
  const ctx = cargar(scriptsDe(leer("pruebas.html")));
  const r = copia(await ctx.Pruebas.correr());
  const fallas = r.detalles.filter((d) => !d.ok).map((d) => `${d.nombre}: ${d.mensaje}`);
  assert.deepEqual(fallas, []);
  assert.deepEqual(r.erroresDeCarga, []);
  assert.ok(r.total > 0, "pruebas.html no cargó ninguna prueba");
  assert.equal(r.ok, true);
});

test("el probador sin pruebas NO da verde", async () => {
  const r = await cargar(["pruebas/probador.js"]).Pruebas.correr();
  assert.equal(r.total, 0);
  assert.equal(r.ok, false);
  assert.match(r.resumen, /ninguna prueba/i);
});

test("una prueba que falla dice qué esperaba y qué obtuvo", async () => {
  const ctx = cargar(["pruebas/probador.js"], 'prueba("suma", () => igual(1 + 1, 3));');
  const r = await ctx.Pruebas.correr();
  assert.equal(r.ok, false);
  assert.equal(r.fallaron, 1);
  assert.match(r.detalles[0].mensaje, /Esperaba 3.*obtuve 2/s);
});

test("igual compara textos, listas y objetos por su contenido", async () => {
  const ctx = cargar(
    ["pruebas/probador.js"],
    'prueba("a", () => igual("hola", "hola"));',
    'prueba("b", () => igual([1, { x: 2 }], [1, { x: 2 }]));',
    'prueba("c", () => igual("1", 1));'
  );
  const r = copia(await ctx.Pruebas.correr());
  assert.deepEqual(r.detalles.map((d) => d.ok), [true, true, false]);
});

test("una prueba sin ninguna comprobación no cuenta como pasada", async () => {
  const ctx = cargar(["pruebas/probador.js"], 'prueba("vacía", () => {});');
  const r = await ctx.Pruebas.correr();
  assert.equal(r.ok, false);
  assert.match(r.detalles[0].mensaje, /no comprueba nada/i);
});

test("reglasDe explica qué falta si la función no está cargada", async () => {
  const ctx = cargar(["pruebas/probador.js"], 'prueba("saludo", () => igual(reglasDe("saludo").saludoSegunHora(8), "Buenos días"));');
  const r = await ctx.Pruebas.correr();
  assert.equal(r.ok, false);
  assert.match(r.detalles[0].mensaje, /No encontré la función «saludo»/);
  assert.match(r.detalles[0].mensaje, /pruebas\.html/);
});

test("una función se registra sin iniciarse: sus reglas quedan a mano", async () => {
  const ctx = cargar(
    ["pruebas/probador.js"],
    'Mascota.agregarFuncion({ nombre: "doble", reglas: { doble: (n) => n * 2 }, iniciar() { throw new Error("no debía iniciarse") } });',
    'prueba("doble", () => igual(reglasDe("doble").doble(21), 42));'
  );
  const r = await ctx.Pruebas.correr();
  assert.equal(r.ok, true, JSON.stringify(r.detalles));
});

// ── La receta 7: su solución pasa su prueba, y la prueba muerde ─────────────

test("la solución de la receta 7 pasa su propia prueba", async () => {
  const ctx = cargar(["pruebas/probador.js", "taller/soluciones/saludo.js", "taller/soluciones/saludo.prueba.js"]);
  const r = copia(await ctx.Pruebas.correr());
  assert.equal(r.ok, true, r.detalles.filter((d) => !d.ok).map((d) => d.mensaje).join("\n"));
  assert.equal(r.total, 4);
});

test("la prueba de la receta 7 se pone roja si el borde de las 12 se corre a las 13", async () => {
  const solucion = leer("taller/soluciones/saludo.js");
  const rota = solucion.replace("hora >= 12", "hora >= 13");
  assert.notEqual(rota, solucion, "la mutación no encontró el borde en la solución");
  const ctx = cargar(["pruebas/probador.js"], rota, leer("taller/soluciones/saludo.prueba.js"));
  const r = copia(await ctx.Pruebas.correr());
  assert.equal(r.ok, false);
  assert.match(r.detalles.filter((d) => !d.ok).map((d) => d.mensaje).join("\n"), /Buenas tardes/);
});

test("dos archivos que declaran la misma variable suelta chocan (por eso todo va dentro de prueba)", () => {
  assert.throws(() => cargar(["pruebas/probador.js"], "const saludo = 1;", "const saludo = 2;"), /already been declared/);
});
