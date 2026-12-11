# Receta 4 · Voz

**Qué logras:** tu mascota dice en voz alta lo que escribe en su burbuja.
**Dificultad:** fácil · **Tiempo:** 15 minutos

## Funciona en

Todos los navegadores modernos tienen síntesis de voz (`speechSynthesis`), pero **las
voces las pone tu sistema operativo**: cambian entre Windows, macOS, Linux y teléfonos.
Si tu sistema no tiene voces en español, leerá con acento de otro idioma. En algunos
Linux no hay ninguna voz instalada y no sonará nada.

`diagnostico.html` te dice cuántas voces en español tiene tu equipo.

## La idea clave: escuchar en vez de tocar

No hace falta modificar la mascota: cada vez que dice algo, emite el evento `dice` con el
texto. Tu función sólo escucha ese evento (`Mascota.en("dice", ...)`) y lo lee en voz
alta. Así se conectan las piezas sin romper nada.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

```text
Lee AGENTS.md. Quiero que mi mascota hable en voz alta.
- Crea funciones/voz.js con Mascota.agregarFuncion (usa funciones/pomodoro.js de ejemplo).
- Si el navegador no tiene speechSynthesis, que la mascota lo diga con Mascota.decir y
  no haga nada más.
- Un botón "🗣️ Voz: no" / "🗣️ Voz: sí" la activa y desactiva. Empieza desactivada y
  la elección se guarda con Mascota.guardar.
- Escucha el evento "dice" con Mascota.en: si la voz está activa y Mascota.silenciada()
  es falso, lee el texto con speechSynthesis. Antes de hablar, cancela lo que estuviera
  diciendo.
- Elige una voz en español si hay (prefiere es-419, es-MX, es-CO o es-US; si no,
  cualquier es-). Quita los emojis del texto antes de leerlo.
- Agrega <script src="funciones/voz.js"></script> en index.html, después de las otras
  funciones. No cambies personaje/ ni mascota/.
Al terminar, dime qué archivos cambiaste y cómo pruebo que funciona.
```

## Cómo sabes que funciona

- [ ] Aparece **🗣️ Voz: no**. Al pulsarlo cambia a **sí** y la mascota habla.
- [ ] Tocas la mascota: lo que dice la burbuja se escucha.
- [ ] Con **🔕 Sin sonido** no se escucha nada, aunque la voz esté en **sí**.
- [ ] Tocas varias veces seguidas: no se amontonan las frases, se corta la anterior.
- [ ] No lee los emojis en voz alta ("cara sonriente...").

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos).
- Solución de referencia: `taller/soluciones/voz.js`.
- Si no suena nada pero no hay errores: prueba en otro navegador y mira el diagnóstico.
  Puede que tu sistema no tenga voces instaladas.

## Para ir más allá

- Un panel para elegir la voz y la velocidad, guardando la elección.
- Que tu mascota tenga un tono propio (`pitch`) según su personalidad.
