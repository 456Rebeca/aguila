// Prueba de la receta 7: el saludo cambia con la hora, justo en los bordes.
// Todo va dentro de cada prueba(...): nada suelto, para no chocar con otros archivos.

prueba("saludo: de 5 a 11 es «Buenos días»", () => {
  const { saludoSegunHora } = reglasDe("saludo");
  igual(saludoSegunHora(5), "Buenos días");
  igual(saludoSegunHora(11), "Buenos días");
});

prueba("saludo: de 12 a 18 es «Buenas tardes»", () => {
  const { saludoSegunHora } = reglasDe("saludo");
  igual(saludoSegunHora(12), "Buenas tardes");
  igual(saludoSegunHora(18), "Buenas tardes");
});

prueba("saludo: de 19 a 4 es «Buenas noches», pasando por la medianoche", () => {
  const { saludoSegunHora } = reglasDe("saludo");
  igual(saludoSegunHora(19), "Buenas noches");
  igual(saludoSegunHora(23), "Buenas noches");
  igual(saludoSegunHora(0), "Buenas noches");
  igual(saludoSegunHora(4), "Buenas noches");
});

prueba("saludo: una hora que no existe es sólo «Hola»", () => {
  const { saludoSegunHora } = reglasDe("saludo");
  igual(saludoSegunHora(24), "Hola");
  igual(saludoSegunHora(-1), "Hola");
});
