/*
 * Solución de referencia · Receta 1: notas rápidas.
 * Para usarla: copia este archivo a funciones/notas.js y agrega en index.html
 *   <script src="funciones/notas.js"></script>
 */
Mascota.agregarFuncion({
  nombre: "notas",
  iniciar(M) {
    let notas = M.leer("notas", []);
    const panel = M.panel("📝 Notas");
    M.boton({ etiqueta: "📝 Notas", alPulsar: () => panel.alternar() });

    const formulario = document.createElement("form");
    formulario.className = "notas-formulario";
    const campo = document.createElement("input");
    campo.type = "text";
    campo.placeholder = "Escribe algo para no olvidarlo";
    campo.maxLength = 200;
    campo.setAttribute("aria-label", "Nueva nota");
    const guardarB = document.createElement("button");
    guardarB.type = "submit";
    guardarB.textContent = "Guardar";
    formulario.append(campo, guardarB);

    const lista = document.createElement("ul");
    lista.className = "notas-lista";
    panel.cuerpo.append(formulario, lista);

    formulario.addEventListener("submit", (e) => {
      e.preventDefault(); // sin esto, el formulario recarga la página
      const texto = campo.value.trim();
      if (!texto) return;
      notas.unshift({ texto, fecha: Date.now() });
      M.guardar("notas", notas);
      campo.value = "";
      dibujar();
      M.reaccionar("feliz");
      M.decir("¡Anotado!");
    });

    function dibujar() {
      lista.replaceChildren();
      for (const [i, nota] of notas.entries()) {
        const item = document.createElement("li");
        const texto = document.createElement("span");
        texto.textContent = nota.texto; // textContent, nunca innerHTML: lo que escribes no se ejecuta
        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.textContent = "✕";
        borrar.setAttribute("aria-label", `Borrar nota: ${nota.texto}`);
        borrar.addEventListener("click", () => {
          notas.splice(i, 1);
          M.guardar("notas", notas);
          dibujar();
        });
        item.append(texto, borrar);
        lista.append(item);
      }
      if (!notas.length) {
        const vacia = document.createElement("li");
        vacia.textContent = "Todavía no hay notas.";
        lista.append(vacia);
      }
    }
    dibujar();

    // Estilo propio de esta función (así no hay que tocar mascota.css).
    const estilo = document.createElement("style");
    estilo.textContent = `
      .notas-formulario { display: flex; gap: 6px; margin: 10px 0; }
      .notas-formulario input { flex: 1; min-width: 0; font: inherit; padding: .4em .6em; border-radius: 10px; border: 2px solid var(--borde); background: transparent; color: inherit; }
      .notas-lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
      .notas-lista li { display: flex; justify-content: space-between; align-items: center; gap: 8px; overflow-wrap: anywhere; }
      .notas-lista li button { padding: .05em .55em; }
    `;
    document.head.append(estilo);
  },
});
