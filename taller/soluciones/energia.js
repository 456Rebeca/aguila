/*
 * Solución de referencia · Receta 6: ¿cómo quedaste?
 * Para usarla: copia este archivo a funciones/energia.js y agrega en index.html
 *   <script src="funciones/energia.js"></script>
 *
 * Al terminar cada pomodoro pregunta tu energía (1 a 5) y lleva la cuenta del día.
 */
Mascota.agregarFuncion({
  nombre: "energia",
  iniciar(M) {
    const CARAS = ["😫", "😕", "😐", "🙂", "🤩"];
    const panel = M.panel("⚡ ¿Cómo quedaste?");
    M.boton({ etiqueta: "📊 Hoy", alPulsar: () => { dibujarResumen(); panel.alternar(); } });

    const pregunta = document.createElement("div");
    pregunta.className = "energia-pregunta";
    const texto = document.createElement("p");
    texto.textContent = "Terminaste un pomodoro. ¿Cuánta energía te queda?";
    const caras = document.createElement("div");
    caras.className = "energia-caras";
    CARAS.forEach((cara, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = cara;
      b.setAttribute("aria-label", `Energía ${i + 1} de 5`);
      b.addEventListener("click", () => responder(i + 1));
      caras.append(b);
    });
    pregunta.append(texto, caras);
    pregunta.hidden = true;
    const resumen = document.createElement("p");
    resumen.className = "energia-resumen";
    panel.cuerpo.append(pregunta, resumen);

    let pendiente = null; // minutos del pomodoro que falta calificar

    function hoy() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    function registros() {
      return M.leer(`energia:${hoy()}`, []);
    }

    M.en("pomodoro:fin", ({ minutos }) => {
      pendiente = minutos;
      pregunta.hidden = false;
      dibujarResumen();
      panel.abrir();
    });

    function responder(energia) {
      const lista = registros();
      lista.push({ hora: Date.now(), minutos: pendiente || 25, energia });
      M.guardar(`energia:${hoy()}`, lista);
      pendiente = null;
      pregunta.hidden = true;
      dibujarResumen();
      if (energia <= 2) M.decir("Te queda poca energía: tómate un descanso largo, de verdad.", { ms: 7000 });
      else {
        M.reaccionar("feliz");
        M.decir(lista.length >= 4 ? `¡${lista.length} pomodoros hoy! Gran racha.` : "¡Bien! Seguimos cuando quieras.");
      }
    }

    function dibujarResumen() {
      const lista = registros();
      if (!lista.length) {
        resumen.textContent = "Hoy todavía no terminas ningún pomodoro.";
        return;
      }
      const minutos = lista.reduce((s, r) => s + r.minutos, 0);
      const promedio = lista.reduce((s, r) => s + r.energia, 0) / lista.length;
      resumen.textContent = `Hoy: ${lista.length} pomodoro${lista.length === 1 ? "" : "s"} · ${Math.round(minutos)} min · energía promedio ${promedio.toFixed(1).replace(".", ",")} de 5`;
    }
    dibujarResumen();

    const estilo = document.createElement("style");
    estilo.textContent = `
      .energia-pregunta p { margin: 8px 0; }
      .energia-caras { display: flex; gap: 6px; flex-wrap: wrap; }
      .energia-caras button { font-size: 1.4rem; padding: .1em .45em; }
      .energia-resumen { margin: 10px 0 0; }
    `;
    document.head.append(estilo);
  },
});
