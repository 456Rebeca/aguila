/*
 * Solución de referencia · Receta 4: voz.
 * Para usarla: copia este archivo a funciones/voz.js y agrega en index.html
 *   <script src="funciones/voz.js"></script>
 *
 * Escucha el evento "dice" (todo lo que la mascota escribe en su burbuja) y lo
 * lee en voz alta. Respeta el botón de silencio.
 */
Mascota.agregarFuncion({
  nombre: "voz",
  iniciar(M) {
    if (!("speechSynthesis" in window)) {
      M.decir("Este navegador no tiene voz: no puedo hablar en voz alta.");
      return;
    }
    let activa = M.leer("voz:activa", false);
    const boton = M.boton({ etiqueta: etiqueta(), alPulsar: alternar });

    function etiqueta() {
      return activa ? "🗣️ Voz: sí" : "🗣️ Voz: no";
    }
    function alternar() {
      activa = !activa;
      M.guardar("voz:activa", activa);
      boton.textContent = etiqueta();
      if (!activa) speechSynthesis.cancel();
      else M.decir("¡Ahora me escuchas!");
    }

    function vozEnEspanol() {
      const voces = speechSynthesis.getVoices();
      return voces.find((v) => /^es-(419|MX|CO|US)/i.test(v.lang)) || voces.find((v) => /^es/i.test(v.lang)) || null;
    }

    M.en("dice", (texto) => {
      if (!activa || M.silenciada()) return;
      speechSynthesis.cancel(); // si estaba diciendo otra cosa, la corta
      const frase = new SpeechSynthesisUtterance(texto.replace(/\p{Extended_Pictographic}/gu, ""));
      frase.lang = "es";
      const voz = vozEnEspanol();
      if (voz) frase.voice = voz;
      frase.rate = 1.05;
      frase.pitch = 1.2;
      speechSynthesis.speak(frase);
    });
  },
});
