// Pruebas de las reglas de funciones/conversar.js: hablar con tu mascota usando la
// API gratis de Groq. La red se reemplaza por un fetch falso que anota lo que se le
// pidió y devuelve lo que diría Groq (respuestas y errores reales de su API).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Carga la función como lo haría index.html y se queda con sus reglas.
function reglas() {
  let registrada = null;
  const ctx = { Mascota: { agregarFuncion: (f) => (registrada = f) }, console, setTimeout, clearTimeout, Promise, JSON };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../funciones/conversar.js"), "utf8"), ctx);
  assert.ok(registrada, "conversar.js no se registró con Mascota.agregarFuncion");
  assert.equal(registrada.nombre, "conversar");
  return registrada.reglas;
}
const R = reglas();
const copia = (v) => JSON.parse(JSON.stringify(v));

const GUISANTE = {
  nombre: "Guisante",
  descripcion: "un guisante verde con un brote en la cabeza.",
  personalidad: "Forma de ser: nerd, alegre, sensible y amable. Habla poco.\nMe acompaña: a estudiar por pomodoros.",
  frases: { saludo: ["¡Hola! Ya estoy verde y listo."], toque: ["¡Ji! Eso me hizo rebotar."] },
};
const CLAVE = "gsk_" + "a1B2c3D4e5".repeat(5) + "zz";

function fetchFalso(respuesta) {
  const pedidos = [];
  const f = async (url, opciones) => {
    pedidos.push({ url, opciones });
    if (respuesta instanceof Error) throw respuesta;
    return { ok: respuesta.estado < 400, status: respuesta.estado, json: async () => respuesta.cuerpo, text: async () => JSON.stringify(respuesta.cuerpo) };
  };
  f.pedidos = pedidos;
  return f;
}
const RESPUESTA_OK = { estado: 200, cuerpo: { choices: [{ message: { role: "assistant", content: "  ¡Vamos con ese repaso!  " } }] } };

test("claveValida: acepta una clave de Groq y rechaza lo demás", () => {
  assert.equal(R.claveValida(CLAVE), true);
  assert.equal(R.claveValida(`  ${CLAVE}\n`), true, "los espacios al copiar no la invalidan");
  assert.equal(R.claveValida("gsk_corta"), false);
  assert.equal(R.claveValida("sk-" + "a".repeat(48)), false, "una clave de otra empresa no sirve aquí");
  assert.equal(R.claveValida(""), false);
});

test("sistema: la mascota habla como el personaje, con su nombre, su forma de ser y sus frases", () => {
  const s = R.sistema(GUISANTE);
  assert.match(s, /Guisante/);
  assert.match(s, /nerd, alegre, sensible y amable/);
  assert.match(s, /Ya estoy verde y listo/);
  assert.match(s, /español/i);
});

test("sistema: sin ficha también funciona", () => {
  const s = R.sistema({ nombre: "Brote" });
  assert.match(s, /Brote/);
  assert.doesNotMatch(s, /undefined/);
});

test("normalizarHistorial: conserva sólo mensajes válidos y limita el tamaño", () => {
  const h = R.normalizarHistorial([
    { role: "user", content: "hola" },
    { role: "system", content: "no guardar" },
    { role: "assistant", content: "¡Buenas!" },
    null,
  ], 1);
  assert.deepEqual(copia(h), [{ role: "assistant", content: "¡Buenas!" }]);
});

test("normalizarRecuerdos: limpia, limita, evita duplicados y rechaza valores inválidos", () => {
  const r = R.normalizarRecuerdos(["  Proyecto A  ", "Proyecto A", "", 42, "Recordar pausas"]);
  assert.deepEqual(copia(r), ["Proyecto A", "Recordar pausas"]);
});

test("extraerNombre: reconoce una presentación explícita", () => {
  assert.equal(R.extraerNombre("Me llamo Fede", []), "Fede");
  assert.equal(R.extraerNombre("mi nombre es María", []), "María");
});

test("extraerNombre: acepta un nombre corto sólo después de que la mascota lo pregunte", () => {
  const h = [{ role: "assistant", content: "¿Cómo te llamas?" }];
  assert.equal(R.extraerNombre("Fede", h), "Fede");
  assert.equal(R.extraerNombre("Fede", [{ role: "assistant", content: "Si me lo recuerdas, lo anotaré en mi memoria." }]), "Fede");
  assert.equal(R.extraerNombre("Fede", [{ role: "assistant", content: "¡Hola!" }]), null);
  assert.equal(R.extraerNombre("Me gusta la ciencia", h), null);
});

test("sistema: incorpora recuerdos elegidos por la persona", () => {
  const s = R.sistema(GUISANTE, ["Está trabajando en B34N", "Prefiere respuestas breves"]);
  assert.match(s, /Está trabajando en B34N/);
  assert.match(s, /Prefiere respuestas breves/);
  assert.match(s, /no inventes recuerdos nuevos/i);
});

test("recortarHistorial: se queda con los últimos mensajes y empieza por la persona", () => {
  const h = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  const r = R.recortarHistorial(h, 9);
  assert.ok(r.length <= 9);
  assert.equal(r[0].role, "user");
  assert.equal(r.at(-1).content, "m29");
});

test("armarPedido: modelo de producción gratis, razonamiento bajo y oculto, y el sistema primero", () => {
  const p = copia(R.armarPedido([{ role: "user", content: "hola" }], GUISANTE));
  assert.equal(p.model, "openai/gpt-oss-20b");
  assert.equal(p.reasoning_effort, "low");
  assert.equal(p.include_reasoning, false);
  assert.ok(p.max_completion_tokens >= 300, "con poco margen el razonamiento se come la respuesta");
  assert.equal(p.messages[0].role, "system");
  assert.deepEqual(p.messages.at(-1), { role: "user", content: "hola" });
});

test("conversar: pide a Groq por https con la clave en la cabecera, nunca en el cuerpo", async () => {
  const f = fetchFalso(RESPUESTA_OK);
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: ` ${CLAVE} `, fetch: f });
  assert.deepEqual(copia(r), { ok: true, texto: "¡Vamos con ese repaso!" });
  assert.equal(f.pedidos.length, 1);
  const { url, opciones } = f.pedidos[0];
  assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(opciones.method, "POST");
  assert.equal(opciones.headers.Authorization, `Bearer ${CLAVE}`);
  assert.ok(!opciones.body.includes("gsk_"), "la clave viajó en el cuerpo del pedido");
});

test("armarPedido: incluye recuerdos guardados en el contexto del personaje", () => {
  const p = copia(R.armarPedido([{ role: "user", content: "¿Qué recuerdas?" }], GUISANTE, ["Estoy estudiando IA"]));
  assert.match(p.messages[0].content, /Estoy estudiando IA/);
});

test("conversar: una respuesta vacía es un error, no un silencio", async () => {
  const r = await R.conversar({
    historial: [{ role: "user", content: "hola" }],
    personaje: GUISANTE,
    clave: CLAVE,
    fetch: fetchFalso({ estado: 200, cuerpo: { choices: [{ message: { content: "" } }] } }),
  });
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /en blanco/i);
});

test("conversar: sin clave válida no sale a internet", async () => {
  const f = fetchFalso(RESPUESTA_OK);
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: "hola", fetch: f });
  assert.equal(r.ok, false);
  assert.equal(f.pedidos.length, 0);
  assert.match(r.mensaje, /gsk_/);
});

const ERRORES = [
  ["clave equivocada (401)", { estado: 401, cuerpo: { error: { message: "Invalid API Key", type: "invalid_request_error", code: "invalid_api_key" } } }, /no reconoce tu clave/i],
  ["límite gratis (429) con espera", { estado: 429, cuerpo: { error: { message: "Rate limit reached for model `openai/gpt-oss-20b` on requests per minute (RPM): Limit 30, Used 30, Requested 1. Please try again in 7.5s.", code: "rate_limit_exceeded" } } }, /límite gratis.*8 segundos/is],
  ["límite gratis (429) sin espera", { estado: 429, cuerpo: { error: { message: "Rate limit reached", code: "rate_limit_exceeded" } } }, /límite gratis/i],
  ["modelo retirado", { estado: 400, cuerpo: { error: { message: "The model `openai/gpt-oss-20b` has been decommissioned", code: "model_decommissioned" } } }, /modelo.*profe/is],
  ["modelo inexistente (404)", { estado: 404, cuerpo: { error: { message: "The model does not exist", code: "model_not_found" } } }, /modelo.*profe/is],
  ["conversación muy larga (413)", { estado: 413, cuerpo: { error: { message: "Request too large" } } }, /muy larga/i],
  ["Groq caído (503)", { estado: 503, cuerpo: { error: { message: "Service Unavailable" } } }, /problemas/i],
];
for (const [nombre, respuesta, esperado] of ERRORES) {
  test(`conversar explica el error: ${nombre}`, async () => {
    const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: CLAVE, fetch: fetchFalso(respuesta) });
    assert.equal(r.ok, false);
    assert.match(r.mensaje, esperado);
    assert.ok(!r.mensaje.includes(CLAVE), "el mensaje de error muestra la clave");
  });
}

test("conversar: sin internet lo dice claro", async () => {
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: CLAVE, fetch: fetchFalso(new TypeError("Failed to fetch")) });
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /internet/i);
});

// ── Memoria persistente y aprendizaje automático ────────────────────────────

test("normalizarMemoria: migra recuerdos viejos de texto, clasifica y evita duplicados por tildes o signos", () => {
  const m = copia(R.normalizarMemoria([
    "  Estoy trabajando en el proyecto Águila  ",
    { id: "r2", texto: "Estoy trabajando en el proyecto Aguila!", categoria: "proyecto" },
    { texto: "Prefiero respuestas cortas", categoria: "preferencia" },
    { texto: "Dato con categoría rara", categoria: "inventada" },
    "",
    null,
  ]));
  assert.equal(m.length, 3);
  assert.equal(m[0].categoria, "proyecto");
  assert.equal(m[1].categoria, "preferencia");
  assert.equal(m[2].categoria, "personal");
  assert.ok(m.every((r) => typeof r.id === "string" && r.id.length > 0));
});

test("fusionarRecuerdos: evita casi-duplicados y actualiza datos exclusivos como el nombre", () => {
  const base = R.normalizarMemoria([
    { id: "n1", texto: "El nombre de mi humano es Ana", categoria: "personal", actualizado: 100 },
    { id: "p1", texto: "Trabaja en campaña digital de San Vicente", categoria: "proyecto", actualizado: 100 },
  ]);
  const res = copia(R.fusionarRecuerdos(base, [
    { texto: "Trabaja en la campaña digital de San Vicente.", categoria: "proyecto" },
    { texto: "El nombre de mi humano es Rebeca", categoria: "personal" },
    { texto: "Tiene reunión de diseño el viernes", categoria: "compromiso" },
  ], { ahora: 500 }));
  assert.equal(res.recuerdos.length, 3);
  assert.equal(res.agregados.length, 1);
  assert.equal(res.agregados[0].categoria, "compromiso");
  assert.equal(res.actualizados.length, 1);
  assert.ok(res.recuerdos.some((r) => r.texto === "El nombre de mi humano es Rebeca"));
  assert.ok(!res.recuerdos.some((r) => r.texto === "El nombre de mi humano es Ana"));
});

test("extraerRecuerdosLocales: reconoce datos personales, proyectos, preferencias y compromisos", () => {
  const r1 = copia(R.extraerRecuerdosLocales("Me llamo Rebeca", []));
  assert.equal(r1[0].categoria, "personal");
  assert.match(r1[0].texto, /Rebeca/);

  const r2 = copia(R.extraerRecuerdosLocales("Estoy trabajando en el catálogo digital de la funeraria", []));
  assert.equal(r2[0].categoria, "proyecto");
  assert.match(r2[0].texto, /catálogo digital/i);

  const r3 = copia(R.extraerRecuerdosLocales("Prefiero explicaciones paso a paso y sin tecnicismos", []));
  assert.equal(r3[0].categoria, "preferencia");
  assert.match(r3[0].texto, /paso a paso/i);

  const r4 = copia(R.extraerRecuerdosLocales("Tengo que entregar el informe el lunes a las 9", []));
  assert.equal(r4[0].categoria, "compromiso");
  assert.match(r4[0].texto, /informe el lunes/i);

  const r5 = copia(R.extraerRecuerdosLocales("¿En qué proyecto estoy trabajando?", []));
  assert.deepEqual(r5, []);
});

test("separarRecuerdosDeRespuesta y conversar: extraen etiquetas [[RECORDAR:...]] sin mostrarlas al usuario", async () => {
  const bruto = "¡Qué buen plan! Te acompaño con eso.\n[[RECORDAR:proyecto|Prepara lanzamiento de campaña Águila]]\n[[RECORDAR:preferencia|Le gusta trabajar en bloques de 25 minutos]]";
  const sep = copia(R.separarRecuerdosDeRespuesta(bruto));
  assert.equal(sep.texto, "¡Qué buen plan! Te acompaño con eso.");
  assert.deepEqual(sep.recuerdos, [
    { categoria: "proyecto", texto: "Prepara lanzamiento de campaña Águila" },
    { categoria: "preferencia", texto: "Le gusta trabajar en bloques de 25 minutos" },
  ]);

  const r = copia(await R.conversar({
    historial: [{ role: "user", content: "Estoy preparando el lanzamiento" }],
    personaje: GUISANTE,
    clave: CLAVE,
    fetch: fetchFalso({ estado: 200, cuerpo: { choices: [{ message: { content: bruto } }] } }),
  }));
  assert.equal(r.ok, true);
  assert.equal(r.texto, "¡Qué buen plan! Te acompaño con eso.");
  assert.equal(r.recuerdosAprendidos.length, 2);
});

test("seleccionarRecuerdosRelevantes y sistema: recuperan recuerdos estructurados priorizando lo relevante a la charla", () => {
  const recuerdos = R.normalizarMemoria([
    { id: "1", texto: "El nombre de mi humano es Rebeca", categoria: "personal", actualizado: 10 },
    { id: "2", texto: "Le gusta el café sin azúcar", categoria: "preferencia", actualizado: 20 },
    { id: "3", texto: "Proyecto web de Funeraria San Vicente", categoria: "proyecto", actualizado: 30 },
    { id: "4", texto: "Entregar propuesta del sitio web el jueves", categoria: "compromiso", actualizado: 40 },
  ]);
  const top = copia(R.seleccionarRecuerdosRelevantes(recuerdos, "¿Cómo vamos con la propuesta del sitio web?", 2));
  assert.equal(top.length, 2);
  assert.ok(top.some((r) => /propuesta del sitio web/i.test(r.texto)));

  const s = R.sistema(GUISANTE, recuerdos, "sitio web");
  assert.match(s, /\[Proyecto\].*San Vicente/);
  assert.match(s, /\[Compromiso\].*jueves/);
  assert.match(s, /\[\[RECORDAR:/);
});

test("filtrarRecuerdos, editarRecuerdo y olvidarRecuerdo: permiten consultar, editar sin duplicar y olvidar", () => {
  const base = R.normalizarMemoria([
    { id: "a", texto: "Proyecto Águila en GitHub", categoria: "proyecto" },
    { id: "b", texto: "Prefiere tono cercano", categoria: "preferencia" },
  ]);
  const filtrados = copia(R.filtrarRecuerdos(base, { texto: "aguila", categoria: "proyecto" }));
  assert.equal(filtrados.length, 1);
  assert.equal(filtrados[0].id, "a");

  const editOk = copia(R.editarRecuerdo(base, "a", { texto: "Proyecto Águila v2", categoria: "proyecto" }, 900));
  assert.equal(editOk.ok, true);
  assert.equal(editOk.recuerdos[0].texto, "Proyecto Águila v2");

  const editDup = copia(R.editarRecuerdo(base, "a", { texto: "prefiere tono cercano!", categoria: "preferencia" }, 900));
  assert.equal(editDup.ok, false);
  assert.match(editDup.error, /ya existe/i);

  const sinA = copia(R.olvidarRecuerdo(base, "a"));
  assert.equal(sinA.length, 1);
  assert.equal(sinA[0].id, "b");
});
