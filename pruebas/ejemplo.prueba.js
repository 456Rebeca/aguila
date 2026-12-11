// Así se ve una prueba: un nombre que dice la regla y al menos una
// comprobación. Éstas prueban reglas del núcleo de la mascota (mascota/nucleo.js).
// Tus pruebas van en su propio archivo: pruebas/<nombre>.prueba.js.

prueba("el reloj del pomodoro muestra minutos y segundos", () => {
  igual(Nucleo.formatearTiempo(90 * 1000), "01:30");
});

prueba("el reloj nunca muestra 00:00 antes de terminar", () => {
  igual(Nucleo.formatearTiempo(400), "00:01");
});

prueba("de noche es desde las 22:00 hasta las 5:59", () => {
  igual(Nucleo.esDeNoche(21), false);
  igual(Nucleo.esDeNoche(22), true);
  igual(Nucleo.esDeNoche(5), true);
  igual(Nucleo.esDeNoche(6), false);
});

prueba("de noche se duerme tras 2 minutos quieta; de día aguanta más", () => {
  const minutos = (n) => n * 60 * 1000;
  igual(Nucleo.debeDormir({ dormida: false, concentrada: false, hora: 23, msSinActividad: minutos(2) }), true);
  igual(Nucleo.debeDormir({ dormida: false, concentrada: false, hora: 15, msSinActividad: minutos(2) }), false);
});
