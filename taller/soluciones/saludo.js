/*
 * Saludo según la hora — solución de referencia de la receta 7.
 * La regla vive en `reglas`: así pruebas.html la prueba sin la mascota.
 */
Mascota.agregarFuncion({
  nombre: "saludo",
  reglas: {
    saludoSegunHora(hora) {
      if (!Number.isInteger(hora) || hora < 0 || hora > 23) return "Hola";
      if (hora >= 5 && hora <= 11) return "Buenos días";
      if (hora >= 12 && hora <= 18) return "Buenas tardes";
      return "Buenas noches";
    },
  },
  iniciar(M, reglas) {
    const frase = M.frase("saludo");
    M.decir(`${reglas.saludoSegunHora(new Date().getHours())}.${frase ? " " + frase : ""}`);
  },
});
