// Pruebas de CONTRATO: que las piezas encajen entre sí.
// Atrapan los errores que más comete una IA al agregar una función:
// crear el archivo y olvidar cargarlo, usar módulos o fetch (que fallan al
// abrir index.html con doble clic) o romper el personaje.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const N = require("../mascota/nucleo.js");
const Mo = require("../mascota/montaje.js");

const RAIZ = path.join(__dirname, "..");
const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), "utf8");
const listar = (dir, ext) =>
  fs.existsSync(path.join(RAIZ, dir))
    ? fs.readdirSync(path.join(RAIZ, dir)).filter((f) => f.endsWith(ext)).sort()
    : [];

// Cuántas recetas trae el taller. Si una desaparece, esta prueba lo nota
// (una lista vacía también "pasaría" todas las demás comprobaciones).
const RECETAS_MINIMAS = 7;

test("el personaje de personaje/personaje.js es válido", () => {
  const personaje = require("../personaje/personaje.js");
  const { errores } = N.validarPersonaje(personaje);
  assert.deepEqual(errores, [], "personaje.js tiene errores:\n" + errores.join("\n"));
});

const scriptsDe = (html) => [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);

test("index.html carga las piezas base en orden: personaje → núcleo → mascota", () => {
  const scripts = scriptsDe(leer("index.html"));
  const i = (s) => scripts.indexOf(s);
  for (const s of ["personaje/personaje.js", "mascota/nucleo.js", "mascota/mascota.js"]) {
    assert.ok(i(s) >= 0, `index.html no carga ${s}`);
  }
  assert.ok(i("personaje/personaje.js") < i("mascota/nucleo.js") && i("mascota/nucleo.js") < i("mascota/mascota.js"));
});

test("cada archivo de funciones/ está cargado en index.html, después de mascota.js", () => {
  const scripts = scriptsDe(leer("index.html"));
  const funciones = listar("funciones", ".js");
  assert.ok(funciones.length > 0, "no hay ninguna función en funciones/");
  for (const f of funciones) {
    const i = scripts.indexOf(`funciones/${f}`);
    assert.ok(i >= 0, `funciones/${f} existe pero index.html no lo carga: falta <script src="funciones/${f}"></script>`);
    assert.ok(i > scripts.indexOf("mascota/mascota.js"), `funciones/${f} se carga antes que mascota.js`);
  }
});

test("index.html, diagnostico.html y pruebas.html no usan módulos (fallan al abrir con doble clic)", () => {
  for (const html of ["index.html", "diagnostico.html", "pruebas.html"]) {
    assert.doesNotMatch(leer(html), /type\s*=\s*["']module["']/i, `${html} usa type="module"`);
  }
});

const archivosDeCodigo = () => [
  ...listar("mascota", ".js").map((f) => `mascota/${f}`),
  ...listar("funciones", ".js").map((f) => `funciones/${f}`),
  ...listar("taller/soluciones", ".js").map((f) => `taller/soluciones/${f}`),
  ...listar("pruebas", ".js").map((f) => `pruebas/${f}`),
  "personaje/personaje.js",
];

test("nadie lee archivos locales con fetch (falla al abrir con doble clic)", () => {
  for (const rel of archivosDeCodigo()) {
    const local = leer(rel).match(/fetch\(\s*["'`](?!https:\/\/)[^"'`]*/);
    assert.equal(local, null, `${rel} hace fetch de algo local: ${local && local[0]}`);
  }
});

test("nadie usa import/export de módulos", () => {
  for (const rel of archivosDeCodigo()) {
    assert.doesNotMatch(leer(rel), /^\s*(import\s.+from\s|export\s)/m, `${rel} usa import/export`);
  }
});

const esPrueba = (f) => f.endsWith(".prueba.js");

test("cada función y cada solución se registran con Mascota.agregarFuncion", () => {
  const todas = [
    ...listar("funciones", ".js").map((f) => `funciones/${f}`),
    ...listar("taller/soluciones", ".js").filter((f) => !esPrueba(f)).map((f) => `taller/soluciones/${f}`),
  ];
  assert.ok(todas.length > 0, "no hay funciones ni soluciones que revisar");
  for (const rel of todas) {
    assert.match(leer(rel), /Mascota\.agregarFuncion\(/, `${rel} no llama a Mascota.agregarFuncion`);
  }
});

test(`el taller trae al menos ${RECETAS_MINIMAS} recetas, cada una con su solución y sus secciones`, () => {
  const recetas = listar("taller/recetas", ".md").filter((f) => /^\d\d-/.test(f));
  assert.ok(recetas.length >= RECETAS_MINIMAS, `hay ${recetas.length} recetas, se esperaban ${RECETAS_MINIMAS}`);
  for (const r of recetas) {
    const nombre = r.replace(/^\d\d-/, "").replace(/\.md$/, "");
    const texto = leer(`taller/recetas/${r}`);
    assert.ok(fs.existsSync(path.join(RAIZ, `taller/soluciones/${nombre}.js`)), `la receta ${r} no tiene taller/soluciones/${nombre}.js`);
    for (const seccion of ["## Funciona en", "## Pídeselo a tu IA", "## Cómo sabes que funciona"]) {
      assert.ok(texto.includes(seccion), `la receta ${r} no tiene la sección "${seccion}"`);
    }
  }
});

test("diagnostico.html valida el personaje con la misma regla que estas pruebas", () => {
  const scripts = scriptsDe(leer("diagnostico.html"));
  assert.ok(scripts.includes("personaje/personaje.js") && scripts.includes("mascota/nucleo.js"));
  assert.match(leer("diagnostico.html"), /validarPersonaje/);
});

// ── pruebas.html: el probador que corre con doble clic ─────────────────────

test("pruebas.html carga el probador primero, después el núcleo, y las pruebas al final", () => {
  const scripts = scriptsDe(leer("pruebas.html"));
  assert.equal(scripts[0], "pruebas/probador.js", "el probador tiene que ser el primer <script>");
  assert.ok(scripts.includes("mascota/nucleo.js"), "pruebas.html no carga mascota/nucleo.js");
  const primeraPrueba = scripts.findIndex((s) => esPrueba(s));
  assert.ok(primeraPrueba > 0, "pruebas.html no carga ningún archivo .prueba.js");
  assert.ok(scripts.slice(primeraPrueba).every(esPrueba), "después de la primera prueba sólo pueden ir pruebas");
});

test("cada archivo de pruebas/ está cargado en pruebas.html", () => {
  const scripts = scriptsDe(leer("pruebas.html"));
  for (const f of listar("pruebas", ".prueba.js")) {
    assert.ok(scripts.includes(`pruebas/${f}`), `pruebas/${f} existe pero pruebas.html no lo carga: falta <script src="pruebas/${f}"></script>`);
  }
});

test("cada función con reglas está cargada en pruebas.html, antes de las pruebas", () => {
  const scripts = scriptsDe(leer("pruebas.html"));
  const primeraPrueba = scripts.findIndex((s) => esPrueba(s));
  for (const f of listar("funciones", ".js")) {
    if (!/\breglas\s*:/.test(leer(`funciones/${f}`))) continue;
    const i = scripts.indexOf(`funciones/${f}`);
    assert.ok(i >= 0, `funciones/${f} tiene reglas pero pruebas.html no lo carga`);
    assert.ok(i < primeraPrueba, `funciones/${f} se carga después de las pruebas`);
  }
});

test("cada solución con reglas trae su prueba, y cada prueba de solución usa prueba(...)", () => {
  for (const f of listar("taller/soluciones", ".js").filter((f) => !esPrueba(f))) {
    if (!/\breglas\s*:/.test(leer(`taller/soluciones/${f}`))) continue;
    const prueba = f.replace(/\.js$/, ".prueba.js");
    assert.ok(fs.existsSync(path.join(RAIZ, "taller/soluciones", prueba)), `taller/soluciones/${f} tiene reglas y no trae ${prueba}`);
  }
  for (const f of [...listar("taller/soluciones", ".prueba.js").map((f) => `taller/soluciones/${f}`), ...listar("pruebas", ".prueba.js").map((f) => `pruebas/${f}`)]) {
    assert.match(leer(f), /\bprueba\(/, `${f} no tiene ninguna prueba(...)`);
  }
});

// ── La guía cabe en el tiempo que promete ─────────────────────────────────

test("los bloques de la guía suman como mucho 3 horas, y la guía dice 3 horas", () => {
  const guia = leer("taller/GUIA.md");
  assert.match(guia, /\*\*Duración:\*\* 3 horas/);
  const minutos = [...guia.matchAll(/^## .*\((\d+) min\)\s*$/gm)].map((m) => Number(m[1]));
  const total = minutos.reduce((a, b) => a + b, 0);
  assert.ok(minutos.length >= 6, `sólo encontré ${minutos.length} bloques con "(N min)"`);
  assert.ok(total <= 180 && total >= 160, `los bloques suman ${total} minutos; deben quedar entre 160 y 180`);
});

// ── La hoja de prompts no se aparta de la guía ni de las recetas ──────────

const bloquesTexto = (md) => [...md.matchAll(/```text\n([\s\S]*?)```/g)].map((m) => m[1]);

test("taller/PROMPTS.md trae, tal cual, cada prompt de la guía y de las recetas", () => {
  assert.ok(fs.existsSync(path.join(RAIZ, "taller/PROMPTS.md")), "falta taller/PROMPTS.md");
  const hoja = leer("taller/PROMPTS.md");
  const fuentes = ["taller/GUIA.md", ...listar("taller/recetas", ".md").filter((f) => /^\d\d-/.test(f)).map((f) => `taller/recetas/${f}`)];
  let total = 0;
  for (const rel of fuentes) {
    for (const prompt of bloquesTexto(leer(rel))) {
      total++;
      assert.ok(hoja.includes(prompt), `taller/PROMPTS.md no trae tal cual un prompt de ${rel}, que empieza:\n${prompt.slice(0, 90)}`);
    }
  }
  // La guía trae 4 prompts y cada receta al menos uno: si no aparecen, no se comprobó nada.
  assert.ok(total >= 4 + RECETAS_MINIMAS, `sólo encontré ${total} prompts en la guía y las recetas`);
});

const seccionDe = (hoja, id, siguiente) => hoja.split(`<a id="${id}"></a>`)[1]?.split(`<a id="${siguiente}"></a>`)[0] ?? "";
const promptDe = (rel, marca) => bloquesTexto(leer(rel)).find((b) => b.includes(marca));

// Lo que el paso 1 deja y montar.html lee. Si el prompt pide otros títulos, el lector no
// los encuentra y la persona se queda con la mascota a medio montar.
const CAMPOS_FICHA = ["Nombre:", "Qué es:", "Descripción visual:", "Estilo:", "Forma de ser:", "Me acompaña:"];
const TITULOS_FRASES = ["Saludo:", "Toque:", "Ocio:", "Dormir:", "Despertar:", "Inicio del pomodoro:", "Fin del pomodoro:"];

test("el prompt del paso 1 pide la FICHA y las FRASES con los títulos que lee montar.html", () => {
  const prompt = promptDe("taller/GUIA.md", "FRASES");
  assert.ok(prompt && prompt.includes("FICHA"), "la guía no trae el prompt del paso 1 (con FICHA y FRASES)");
  for (const campo of CAMPOS_FICHA) assert.ok(prompt.includes(campo), `el prompt del paso 1 no pide «${campo}» en la FICHA`);
  for (const t of TITULOS_FRASES) assert.ok(prompt.includes(t), `el prompt del paso 1 no pide el título «${t}» en las FRASES`);
  const cubiertas = new Set();
  for (const t of TITULOS_FRASES) {
    const { frases } = Mo.parsearFrases(`${t}\n- Hola`);
    const categoria = N.CATEGORIAS_FRASES.find((c) => frases[c].length);
    assert.ok(categoria, `montar.html no entiende el título «${t}»`);
    cubiertas.add(categoria);
  }
  assert.equal(cubiertas.size, N.CATEGORIAS_FRASES.length, "los títulos de las FRASES no cubren todas las categorías");
  // Si la FICHA pide un dato que nadie preguntó, la IA lo inventa: y la mascota es de la persona.
  const antes = prompt.slice(0, prompt.indexOf("FICHA"));
  for (const dato of ["su nombre", "para qué me acompaña"]) {
    assert.ok(antes.includes(dato), `la FICHA pide «${dato}», pero el prompt no lo pregunta antes`);
  }
});

test("el ejemplo del paso 1 se monta tal cual: su FICHA y sus FRASES pasan por el lector de montar.html", () => {
  // Los ejemplos son los bloques sin [corchetes]: el prompt también trae «Nombre:» y «Saludo:».
  const ejemplos = bloquesTexto(seccionDe(leer("taller/PROMPTS.md"), "idea", "referencia")).filter((b) => !b.includes("["));
  const ficha = ejemplos.find((b) => /^Nombre: /m.test(b));
  const frases = ejemplos.find((b) => /^Saludo:/m.test(b));
  assert.ok(ficha && frases, "el paso 1 no trae un ejemplo de FICHA y otro de FRASES");
  const f = Mo.parsearFicha(ficha);
  assert.ok(f.nombre, "montar.html no encuentra el nombre en la FICHA de ejemplo");
  assert.ok(f.descripcion, "montar.html no encuentra «Qué es» en la FICHA de ejemplo");
  assert.deepEqual(Mo.parsearFrases(frases).faltan, [], "a las FRASES de ejemplo les faltan categorías");
});

test("el paso 2 pide la imagen de referencia con la FICHA: de frente, cuerpo entero, contorno y fondo blanco", () => {
  const prompt = bloquesTexto(seccionDe(leer("taller/PROMPTS.md"), "referencia", "hoja"))[0] || "";
  assert.ok(prompt.includes("[pega tu FICHA"), "el prompt de la imagen de referencia no reutiliza la FICHA del paso 1");
  for (const regla of ["de frente", "cuerpo entero", "contorno oscuro", "fondo blanco"]) {
    assert.ok(prompt.toLowerCase().includes(regla), `al prompt de la imagen de referencia le falta «${regla}»`);
  }
});

// Lo que vuelve recortable la hoja de stickers: sin una de estas reglas el modelo dibuja
// tarjetas, texto o piezas sueltas, el personaje cambia entre stickers o el recorte falla.
const REGLAS_HOJA = ["imagen de referencia", "IDÉNTICO", "5 columnas × 3 filas", "Fondo BLANCO",
  "UNA SOLA PIEZA", "blanco hueso", "SIN TEXTO", "SIN LÍNEAS DE CUADRÍCULA", "SIN MARCOS", "contorno oscuro"];
// Las 7 primeras posiciones son las caras que montar.html asigna sin preguntar.
const CLAVE_DE_CARA = { normal: "Normal", parpadeo: "ojos cerrados", hablando: "boca abierta", feliz: "Feliz",
  dormida: "Dormida", concentrada: "Concentrada", arrastrada: "Arrastrada" };

test("el paso 3 trae la hoja de stickers con sus reglas, la FICHA y las 7 caras en el orden de la mascota", () => {
  const prompt = bloquesTexto(seccionDe(leer("taller/PROMPTS.md"), "hoja", "montar")).find((b) => b.includes("Usa EXACTAMENTE"));
  assert.ok(prompt, "la sección «Su hoja de stickers» no trae su prompt");
  for (const regla of REGLAS_HOJA) assert.ok(prompt.includes(regla), `al prompt de la hoja de stickers le falta «${regla}»`);
  assert.ok(prompt.includes("[pega tu FICHA"), "el prompt de la hoja no reutiliza la FICHA del paso 1");
  const lineas = prompt.split("\n");
  N.ESTADOS_IMAGEN.forEach((estado, i) => {
    const linea = lineas.find((l) => l.startsWith(`${i + 1}. `)) || "";
    assert.ok(linea.includes(CLAVE_DE_CARA[estado]), `el sticker ${i + 1} tiene que ser la cara «${estado}», y dice: ${linea}`);
  });
  assert.match(lineas.find((l) => l.startsWith("7. ")), /DERECHA/, "arrastrada mira a la derecha: el espejo la voltea al otro lado");
});

test("montar.html propone las caras en el mismo orden que el prompt de la hoja", () => {
  const orden = [...leer("mascota/montar.js").matchAll(/^\s+\["(\w+)", "/gm)].map((m) => m[1]);
  assert.deepEqual(orden, N.ESTADOS_IMAGEN);
});

test("el paso 3 muestra hojas de stickers de ejemplo, y cada imagen de la hoja de prompts existe", () => {
  const hoja = leer("taller/PROMPTS.md");
  const imagenesDe = (md) => [...md.matchAll(/!\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  for (const rel of imagenesDe(hoja)) {
    assert.ok(fs.existsSync(path.join(RAIZ, "taller", rel)), `taller/PROMPTS.md muestra ${rel}, que no existe`);
  }
  // Un ejemplo real enseña qué revisar en la hoja; con dos se ve que el prompt funciona en más de una IA.
  assert.ok(imagenesDe(seccionDe(hoja, "hoja", "montar")).length >= 2, "el paso 3 no muestra al menos dos hojas de stickers de ejemplo");
});

const PAGINA = "https://fedgutcor.github.io/tu-mascota-con-ia/";

test("la guía abre montar.html e index.html por su dirección publicada", () => {
  const guia = leer("taller/GUIA.md");
  // Desde github.com, un enlace relativo a un .html abre su código, no la página.
  assert.ok(guia.includes(`${PAGINA}montar.html`), "la guía no enlaza montar.html por su dirección publicada");
  assert.doesNotMatch(guia, /\]\((\.\.\/)?(montar|index)\.html\)/, "la guía enlaza un .html con un enlace relativo");
  assert.ok(fs.existsSync(path.join(RAIZ, ".nojekyll")), "sin .nojekyll, GitHub Pages pasa los .md por Jekyll");
});

test("el camino del estudiante no pide comandos de git (Git es opcional y va en su recuadro)", () => {
  const fuentes = ["taller/GUIA.md", "taller/PROMPTS.md", "taller/INSTALACION.md", "README.md", ...listar("taller/recetas", ".md").filter((f) => /^\d\d-/.test(f)).map((f) => `taller/recetas/${f}`)];
  for (const rel of fuentes) {
    const texto = leer(rel).replace(/<details>[\s\S]*?<\/details>/g, "");
    assert.doesNotMatch(texto, /\bgit (add|commit|restore|diff|clone|init|push)\b/, `${rel} pide un comando de git fuera del recuadro opcional`);
  }
});

test("el chat con Groq dice lo mismo en la guía y en los prompts: 18 años, y a un menor, una demostración", () => {
  // Groq exige 18 años para usar su servicio: un menor con la clave del profe también lo
  // usa, y esa clave quedaría guardada en su navegador. Por eso, a un menor, sólo una demostración.
  const guia = leer("taller/GUIA.md");
  const textos = {
    "taller/GUIA.md": guia.slice(guia.indexOf("Que converse"), guia.indexOf("## 9 ·")),
    "taller/PROMPTS.md": seccionDe(leer("taller/PROMPTS.md"), "conversar", "rescate"),
  };
  for (const [rel, bloque] of Object.entries(textos)) {
    assert.match(bloque, /18 años/, `${rel} no dice que Groq pide 18 años`);
    assert.match(bloque, /menor de 18[^.]*demostraci/, `${rel} no dice que a un menor le toca una demostración`);
    assert.doesNotMatch(bloque, /te da una|te presta|su clave para/, `${rel} le ofrece a un menor la clave de otra persona`);
  }
});

test("el plan del facilitador va de 0 a 180 sin huecos ni cruces (sólo en la fuente)", (t) => {
  const ruta = path.join(RAIZ, "privado/guia-facilitador.md");
  if (!fs.existsSync(ruta)) return t.skip("privado/ no se publica");
  const filas = [...fs.readFileSync(ruta, "utf8").matchAll(/^\| (\d+)–(\d+) \|/gm)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.ok(filas.length >= 6, "no encontré el plan minuto a minuto");
  assert.equal(filas[0][0], 0);
  for (let i = 1; i < filas.length; i++) assert.equal(filas[i][0], filas[i - 1][1], `hueco o cruce en la fila ${i + 1}`);
  assert.equal(filas[filas.length - 1][1], 180);
});

test("Brote, el ejemplo, pone cara propia en los cuatro estados (la demo del bloque 0 los muestra)", (t) => {
  const P = require("../personaje/personaje.js");
  if (!N.esEjemplo(P)) return t.skip("ya no es Brote: tu mascota trae sus caras en imágenes");
  for (const estado of ["feliz", "dormida", "concentrada", "arrastrada"]) {
    assert.match(P.dibujo.svg, new RegExp(`class="[^"]*\\bsi-${estado}\\b`), `Brote no tiene cara para «${estado}»`);
    assert.match(P.dibujo.svg, new RegExp(`class="[^"]*\\bno-${estado}\\b`), `la cara normal de Brote no se esconde en «${estado}»: quedarían dos caras encimadas`);
  }
});
