// Pruebas de «Mi servicio» en el navegador (las mismas reglas que tests/servicio.test.js).

prueba("servicio: el actual es el que aún no termina, el más temprano primero", () => {
  const R = reglasDe("servicio");
  const a = (h) => new Date(`2026-12-16T${h}:00`).getTime();
  const lista = [
    { factura: "2", fecha: "2026-12-16", inicio: "15:00", fin: "17:00", destinos: [] },
    { factura: "1", fecha: "2026-12-16", inicio: "09:00", fin: "11:00", destinos: [] },
  ];
  igual(R.servicioActual(lista, a("08:00")).factura, "1");
  igual(R.servicioActual(lista, a("11:01")).factura, "2");
  igual(R.servicioActual(lista, a("18:00")), null);
});

prueba("servicio: a 50 minutos del inicio es hora de salir", () => {
  const R = reglasDe("servicio");
  const s = { fecha: "2026-12-16", inicio: "09:00", fin: "11:00" };
  igual(R.etapa(s, new Date("2026-12-16T08:10:00").getTime(), null), "salir");
});

prueba("servicio: la valoración solo acepta de 1 a 5", () => {
  const R = reglasDe("servicio");
  verdadero(R.valoracion("1", 5, "", 0) !== null);
  igual(R.valoracion("1", 9, "", 0), null);
});
