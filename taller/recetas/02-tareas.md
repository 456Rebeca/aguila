# Receta 2 · Tareas que celebran

**Qué logras:** una lista de pendientes; cada vez que tachas una, tu mascota lo celebra.
**Dificultad:** fácil · **Tiempo:** 15 minutos

## Funciona en

Todos los navegadores. Las tareas se guardan en la memoria del navegador (`localStorage`).
En una ventana privada se borran al cerrarla.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

Si tu IA trabaja en un chat, pégale también `AGENTS.md`, `index.html` y
`funciones/pomodoro.js`.

```text
Lee AGENTS.md. Quiero agregarle a mi mascota una lista de tareas que celebra.
- Crea funciones/tareas.js con Mascota.agregarFuncion (usa funciones/pomodoro.js de ejemplo).
- Un botón "✅ Tareas" en la barra abre y cierra un panel (Mascota.panel).
- En el panel: un campo para escribir una tarea (se agrega con Enter o con un botón) y la
  lista, cada tarea con una casilla para marcarla como hecha.
- Al marcar una tarea como hecha: se ve tachada, la mascota reacciona feliz, suena
  Mascota.sonar("fin") y dice una frase corta de celebración (varias, al azar).
- Un botón "Quitar las hechas" que sólo aparece si hay alguna hecha.
- Las tareas, con su estado, se guardan con Mascota.guardar y siguen al recargar.
- Agrega <script src="funciones/tareas.js"></script> en index.html, después de las
  otras funciones. No cambies personaje/ ni mascota/.
Al terminar, dime qué archivos cambiaste y cómo pruebo que funciona.
```

## Cómo sabes que funciona

- [ ] Aparece **✅ Tareas** y abre un panel.
- [ ] Agregas dos tareas; las dos aparecen.
- [ ] Marcas una: se tacha, la mascota salta y dice algo. Si tienes el sonido activado,
      suena.
- [ ] Recargas: siguen las dos, y la marcada sigue marcada.
- [ ] **Quitar las hechas** borra sólo la marcada.
- [ ] Escribe como tarea `<i>hola</i>`: debe verse con los símbolos, no en cursiva.

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos y su línea en `index.html`).
- Solución de referencia: `taller/soluciones/tareas.js`.

## Para ir más allá

- Que al terminar un pomodoro te pregunte si terminaste alguna tarea.
- Que celebre más fuerte cuando terminas la última del día.
