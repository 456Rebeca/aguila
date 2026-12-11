/*
 * Solución de referencia · Receta 3: pausas (agua y estirarse).
 * Para usarla: copia este archivo a funciones/pausas.js y agrega en index.html
 *   <script src="funciones/pausas.js"></script>
 *
 * Reglas para no molestar: nunca interrumpe un pomodoro (avisa al terminar),
 * no avisa si la mascota duerme (no estás) y se puede apagar.
 *
 * Prueba rápida: index.html?pausas=1 recuerda cada minuto (no se guarda).
 */
Mascota.agregarFuncion({
  nombre: "pausas",
  iniciar(M) {
    const OPCIONES = [45, 30, 60, 0]; // minutos; 0 = apagadas
    const RECORDATORIOS = ["💧 ¿Tomamos agua?", "🧘 Estira la espalda y los hombros.", "👀 Mira algo lejos unos segundos: descansa la vista.", "🚶 Párate un minuto, yo te espero."];
    const prueba = Number(new URLSearchParams(location.search).get("pausas"));
    if (prueba > 0) OPCIONES.unshift(prueba);
    let cada = prueba > 0 ? prueba : M.leer("pausas:cada", 45);
    let proxima = Date.now() + cada * 60000;
    let concentrada = false;

    const boton = M.boton({ etiqueta: etiqueta(), titulo: "Recordatorios de pausa", alPulsar: cambiar });

    function etiqueta() {
      return cada ? `💧 Pausas: cada ${cada} min` : "💧 Pausas: apagadas";
    }
    function cambiar() {
      cada = OPCIONES[(OPCIONES.indexOf(cada) + 1) % OPCIONES.length];
      M.guardar("pausas:cada", cada);
      boton.textContent = etiqueta();
      reiniciar();
      M.decir(cada ? `Te recuerdo una pausa cada ${cada} minutos.` : "Listo, no te recuerdo pausas.");
    }
    function reiniciar() {
      proxima = Date.now() + cada * 60000;
    }
    function recordar() {
      M.sonar("aviso");
      M.reaccionar("feliz");
      M.decir(RECORDATORIOS[Math.floor(Math.random() * RECORDATORIOS.length)], { ms: 8000 });
      reiniciar();
    }

    M.en("pomodoro:inicio", () => (concentrada = true));
    M.en("pomodoro:fin", () => {
      concentrada = false;
      if (cada && Date.now() >= proxima) setTimeout(recordar, 10000); // después del festejo
    });
    M.en("despierta", reiniciar); // si dormía, no estabas: empieza la cuenta de nuevo

    setInterval(() => {
      if (!cada || concentrada || M.estaDormida()) return;
      if (Date.now() >= proxima) recordar();
    }, 30000);
  },
});
