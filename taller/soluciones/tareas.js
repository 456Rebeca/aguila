/*
 * Solución de referencia · Receta 2: tareas que celebran.
 * Para usarla: copia este archivo a funciones/tareas.js y agrega en index.html
 *   <script src="funciones/tareas.js"></script>
 */
Mascota.agregarFuncion({
  nombre: "tareas",
  iniciar(M) {
    const CELEBRACIONES = ["¡Una menos!", "¡Hecho! Así se avanza.", "¡Bien! ¿Cuál sigue?", "Tachada. Me encanta ese sonido."];
    let tareas = M.leer("tareas", []);
    const panel = M.panel("✅ Tareas");
    M.boton({ etiqueta: "✅ Tareas", alPulsar: () => panel.alternar() });

    const formulario = document.createElement("form");
    formulario.className = "tareas-formulario";
    const campo = document.createElement("input");
    campo.type = "text";
    campo.placeholder = "¿Qué tienes que hacer?";
    campo.maxLength = 120;
    campo.setAttribute("aria-label", "Nueva tarea");
    const agregar = document.createElement("button");
    agregar.type = "submit";
    agregar.textContent = "Agregar";
    formulario.append(campo, agregar);

    const lista = document.createElement("ul");
    lista.className = "tareas-lista";
    const limpiar = document.createElement("button");
    limpiar.type = "button";
    limpiar.textContent = "Quitar las hechas";
    panel.cuerpo.append(formulario, lista, limpiar);

    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const texto = campo.value.trim();
      if (!texto) return;
      tareas.push({ texto, hecha: false });
      guardarYDibujar();
      campo.value = "";
    });

    limpiar.addEventListener("click", () => {
      tareas = tareas.filter((t) => !t.hecha);
      guardarYDibujar();
    });

    function guardarYDibujar() {
      M.guardar("tareas", tareas);
      dibujar();
    }

    function dibujar() {
      lista.replaceChildren();
      for (const tarea of tareas) {
        const item = document.createElement("li");
        const etiqueta = document.createElement("label");
        const marca = document.createElement("input");
        marca.type = "checkbox";
        marca.checked = tarea.hecha;
        const texto = document.createElement("span");
        texto.textContent = tarea.texto;
        etiqueta.append(marca, texto);
        item.append(etiqueta);
        if (tarea.hecha) item.classList.add("hecha");
        marca.addEventListener("change", () => {
          tarea.hecha = marca.checked;
          guardarYDibujar();
          if (tarea.hecha) {
            M.reaccionar("feliz", 1500);
            M.sonar("fin");
            M.decir(CELEBRACIONES[Math.floor(Math.random() * CELEBRACIONES.length)]);
          }
        });
        lista.append(item);
      }
      const pendientes = tareas.filter((t) => !t.hecha).length;
      limpiar.hidden = tareas.length === pendientes;
      if (!tareas.length) {
        const vacia = document.createElement("li");
        vacia.textContent = "Nada pendiente. ¿Agregamos algo?";
        lista.append(vacia);
      }
    }
    dibujar();

    const estilo = document.createElement("style");
    estilo.textContent = `
      .tareas-formulario { display: flex; gap: 6px; margin: 10px 0; }
      .tareas-formulario input { flex: 1; min-width: 0; font: inherit; padding: .4em .6em; border-radius: 10px; border: 2px solid var(--borde); background: transparent; color: inherit; }
      .tareas-lista { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 6px; }
      .tareas-lista label { display: flex; gap: 8px; align-items: center; overflow-wrap: anywhere; cursor: pointer; }
      .tareas-lista li.hecha span { text-decoration: line-through; opacity: .6; }
    `;
    document.head.append(estilo);
  },
});
