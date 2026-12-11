# Receta 6 · ¿Cómo quedaste?

**Qué logras:** al terminar cada pomodoro, tu mascota te pregunta cuánta energía te queda
y lleva la cuenta del día: cuántos hiciste, cuántos minutos y cómo te sentiste.
**Dificultad:** media · **Tiempo:** 20 minutos

## Funciona en

Todos los navegadores. Los registros se guardan por día en la memoria del navegador.

## La idea clave: conectar funciones por eventos

Esta receta no toca el pomodoro. El pomodoro avisa `pomodoro:fin` cuando termina, y tu
función escucha ese aviso. Si mañana alguien cambia el pomodoro, tu función sigue
funcionando mientras el aviso exista. Así crecen los programas sin enredarse.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

```text
Lee AGENTS.md. Quiero que mi mascota me pregunte cómo quedé después de cada pomodoro.
- Crea funciones/energia.js con Mascota.agregarFuncion (usa funciones/pomodoro.js de ejemplo).
- Escucha "pomodoro:fin" con Mascota.en (trae { minutos }). Cuando llega, abre un panel
  (Mascota.panel) que pregunta "¿Cuánta energía te queda?" con cinco botones de cara
  (😫 😕 😐 🙂 🤩), cada uno con un aria-label "Energía N de 5".
- Al elegir, guarda { hora, minutos, energia } en una lista del día con Mascota.guardar,
  usando una clave con la fecha local (por ejemplo "energia:2026-12-03").
- Si la energía es 1 o 2, la mascota sugiere un descanso largo; si no, te anima. Desde
  el cuarto pomodoro del día, celebra la racha.
- Un botón "📊 Hoy" abre el mismo panel con el resumen: cuántos pomodoros, cuántos
  minutos y la energía promedio.
- Agrega <script src="funciones/energia.js"></script> en index.html, después de las otras
  funciones. No cambies personaje/ ni mascota/ ni funciones/pomodoro.js.
Al terminar, dime qué archivos cambiaste y cómo lo pruebo sin esperar 25 minutos.
```

## Cómo sabes que funciona

- [ ] Abre `index.html?minutos=0.2` (12 segundos), pulsa **🍅** y espera: al terminar se
      abre la pregunta con las cinco caras.
- [ ] Eliges una cara; el resumen dice "Hoy: 1 pomodoro".
- [ ] Recargas, pulsas **📊 Hoy**: el resumen sigue ahí.
- [ ] Eliges 😫 en otro pomodoro: la mascota te sugiere descansar.
- [ ] `funciones/pomodoro.js` no cambió: compáralo con el de tu copia, o pregúntale a tu IA
      qué archivos tocó.

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos).
- Solución de referencia: `taller/soluciones/energia.js`.

## Para ir más allá

- Una gráfica de barras de la semana con CSS (sin librerías).
- Que la mascota note el patrón: "después del tercer pomodoro siempre quedas en 😕".
