/*
 * probador.js — un probador mínimo que corre en el navegador, sin instalar
 * nada. Lo usa pruebas.html. Una prueba se escribe así (mira ejemplo.prueba.js):
 *
 *   prueba("lo que tiene que cumplirse", () => {
 *     igual(loQueObtuve, loQueEspero);
 *   });
 *
 *   igual(obtenido, esperado)     compara textos, números, listas y objetos
 *   verdadero(valor, "por qué")   falla si valor no es verdadero
 *   reglasDe("nombre")            las reglas de una función (funciones/<nombre>.js)
 *
 * Nunca da verde sin haber probado nada: sin pruebas, o con una prueba que no
 * comprueba nada, o con un archivo que no cargó, sale rojo.
 */
(function (raiz) {
  "use strict";

  const lista = [];
  const funciones = {};
  const erroresDeCarga = [];
  let comprobaciones = 0;
  let resultado = null;

  // pruebas.html carga las funciones para usar sus reglas, pero no las inicia:
  // aquí no hay mascota, sólo lógica.
  if (!raiz.Mascota) {
    raiz.Mascota = {
      agregarFuncion(definicion) {
        if (definicion && definicion.nombre) funciones[definicion.nombre] = definicion;
      },
    };
  }

  const nombreDeArchivo = (ruta) => String(ruta || "").split("/").slice(-2).join("/");

  // Un archivo que no existe o que trae un error: se ve en la página, no sólo
  // en la consola.
  if (typeof raiz.addEventListener === "function") {
    raiz.addEventListener(
      "error",
      (e) => {
        const t = e.target;
        if (t && t.tagName === "SCRIPT") {
          erroresDeCarga.push(`No encontré ${t.getAttribute("src")}: revisa el nombre del archivo y su <script> en pruebas.html.`);
        } else {
          // Con doble clic (file://) Chrome esconde el detalle ("Script error.",
          // sin archivo); document.currentScript dice al menos cuál fue.
          const s = typeof document !== "undefined" && document.currentScript;
          const archivo = e.filename ? `${nombreDeArchivo(e.filename)}${e.lineno ? ":" + e.lineno : ""}` : (s && s.getAttribute("src")) || "Un archivo";
          if (/^Script error\.?$/.test(e.message || "")) {
            erroresDeCarga.push(`${archivo} tiene un error y no cargó entero. Con doble clic el navegador no muestra el detalle aquí: míralo en la consola (F12) o pídele a tu IA que revise ese archivo.`);
          } else erroresDeCarga.push(`${archivo} tiene un error y no cargó entero: ${e.message}`);
        }
      },
      true
    );
  }

  function archivoActual() {
    const s = typeof document !== "undefined" && document.currentScript;
    return (s && s.getAttribute("src")) || "";
  }

  function mostrar(v) {
    if (typeof v === "string") return `"${v}"`;
    if (v === undefined) return "undefined";
    try {
      return JSON.stringify(v);
    } catch (e) {
      return String(v);
    }
  }

  function prueba(nombre, fn) {
    lista.push({ nombre: String(nombre), fn, archivo: archivoActual() });
  }

  function igual(obtenido, esperado, mensaje) {
    comprobaciones++;
    if (typeof obtenido === typeof esperado && mostrar(obtenido) === mostrar(esperado)) return;
    throw new Error(`${mensaje ? mensaje + ". " : ""}Esperaba ${mostrar(esperado)} y obtuve ${mostrar(obtenido)}.`);
  }

  function verdadero(valor, mensaje) {
    comprobaciones++;
    if (!valor) throw new Error(mensaje || `Esperaba algo verdadero y obtuve ${mostrar(valor)}.`);
  }

  function reglasDe(nombre) {
    const f = funciones[nombre];
    if (!f) {
      throw new Error(
        `No encontré la función «${nombre}». ¿Está su <script src="funciones/${nombre}.js"></script> en pruebas.html, ` +
          `antes de las pruebas? ¿Se registra con nombre: "${nombre}"?`
      );
    }
    if (!f.reglas) throw new Error(`La función «${nombre}» no tiene reglas: agrégale reglas: { ... } en Mascota.agregarFuncion.`);
    return f.reglas;
  }

  async function correr() {
    const detalles = [];
    for (const p of lista) {
      comprobaciones = 0;
      let ok = true;
      let mensaje = "";
      try {
        await p.fn();
        if (comprobaciones === 0) {
          ok = false;
          mensaje = "Esta prueba no comprueba nada: le falta un igual(...) o un verdadero(...).";
        }
      } catch (e) {
        ok = false;
        mensaje = (e && e.message) || String(e);
      }
      detalles.push({ nombre: p.nombre, archivo: p.archivo, ok, mensaje });
    }
    const total = detalles.length;
    const fallaron = detalles.filter((d) => !d.ok).length;
    const ok = total > 0 && fallaron === 0 && erroresDeCarga.length === 0;
    let resumen;
    if (total === 0) resumen = "❌ No se cargó ninguna prueba: revisa los <script> de pruebas.html.";
    else if (fallaron) resumen = `❌ ${fallaron} de ${total} pruebas fallan.`;
    else resumen = `${ok ? "✅" : "❌"} ${total} ${total === 1 ? "prueba pasa" : "pruebas pasan"}.`;
    if (erroresDeCarga.length) resumen += ` Y ${erroresDeCarga.length === 1 ? "un archivo no cargó" : erroresDeCarga.length + " archivos no cargaron"}.`;
    resultado = { ok, total, pasaron: total - fallaron, fallaron, erroresDeCarga: erroresDeCarga.slice(), detalles, resumen };
    pintar(resultado);
    return resultado;
  }

  function pintar(r) {
    const salida = typeof document !== "undefined" && document.getElementById ? document.getElementById("resultados") : null;
    if (!salida) return;
    salida.replaceChildren();
    const titulo = document.createElement("h2");
    titulo.id = "resumen";
    titulo.className = r.ok ? "bien" : "mal";
    titulo.textContent = r.resumen;
    const ul = document.createElement("ul");
    for (const error of r.erroresDeCarga) {
      const li = document.createElement("li");
      li.className = "mal";
      li.textContent = `❌ ${error}`;
      ul.append(li);
    }
    const archivos = [];
    for (const d of r.detalles) {
      if (d.archivo && !archivos.includes(d.archivo)) archivos.push(d.archivo);
      const li = document.createElement("li");
      li.className = d.ok ? "bien" : "mal";
      const nombre = document.createElement("strong");
      nombre.textContent = `${d.ok ? "✅" : "❌"} ${d.nombre}`;
      li.append(nombre);
      if (d.archivo) {
        const de = document.createElement("small");
        de.textContent = ` · ${nombreDeArchivo(d.archivo)}`;
        li.append(de);
      }
      if (d.mensaje) {
        const p = document.createElement("p");
        p.textContent = d.mensaje;
        li.append(p);
      }
      ul.append(li);
    }
    const cargados = document.createElement("p");
    cargados.id = "archivos";
    cargados.textContent = archivos.length ? `Archivos de pruebas cargados: ${archivos.map(nombreDeArchivo).join(", ")}.` : "";
    salida.append(titulo, ul, cargados);
    document.title = `${r.ok ? "✅" : "❌"} Pruebas`;
  }

  raiz.prueba = prueba;
  raiz.igual = igual;
  raiz.verdadero = verdadero;
  raiz.reglasDe = reglasDe;
  raiz.Pruebas = {
    correr,
    get resultado() {
      return resultado;
    },
  };
})(typeof self !== "undefined" ? self : this);
