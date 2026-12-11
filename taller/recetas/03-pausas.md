# Receta 3 · Pausas: agua y estirarse

**Qué logras:** tu mascota te recuerda tomar agua, estirarte o descansar la vista, sin
volverse una alarma molesta.
**Dificultad:** fácil · **Tiempo:** 15 minutos

## Funciona en

Todos los navegadores. Un detalle que vale la pena entender: si la pestaña está oculta,
el navegador puede frenar los temporizadores, así que el recordatorio llega cuando vuelves
a mirar. Para algo que no es urgente, como tomar agua, está bien.

## La parte importante: no molestar

Las mascotas que más se desinstalan son las que interrumpen. Esta receta tiene tres reglas:

1. Nunca interrumpe un pomodoro: si toca recordar durante la concentración, espera a que
   termine.
2. Si la mascota está dormida (no estás), no recuerda nada.
3. La persona elige cada cuánto, o la apaga.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

```text
Lee AGENTS.md. Quiero que mi mascota me recuerde hacer pausas sin molestar.
- Crea funciones/pausas.js con Mascota.agregarFuncion (usa funciones/pomodoro.js de ejemplo).
- Cada 45 minutos me recuerda algo saludable, al azar: tomar agua, estirar la espalda,
  mirar lejos para descansar la vista, pararme un minuto. Lo dice con Mascota.decir y
  suena Mascota.sonar("aviso").
- Un botón en la barra cambia el intervalo: 45, 30, 60 minutos o apagadas. La etiqueta
  muestra el valor actual y la elección se guarda con Mascota.guardar.
- Reglas para no molestar:
  - Nunca recuerda durante un pomodoro (escucha "pomodoro:inicio" y "pomodoro:fin" con
    Mascota.en). Si le tocaba durante el pomodoro, recuerda poco después de que termine.
  - Si Mascota.estaDormida() es verdadero, no recuerda.
  - Cuando la mascota despierta (evento "despierta"), la cuenta empieza de nuevo.
- Revisa la hora con un setInterval cada 30 segundos, comparando con Date.now(); no uses
  un setTimeout de 45 minutos.
- Modo de prueba: si la dirección trae ?pausas=1, el intervalo es de 1 minuto (sin
  guardarlo), para probar sin esperar.
- Agrega <script src="funciones/pausas.js"></script> en index.html, después de las
  otras funciones. No cambies personaje/ ni mascota/.
Al terminar, dime qué archivos cambiaste y cómo pruebo que funciona sin esperar 45 minutos.
```

## Cómo sabes que funciona

- [ ] Aparece **💧 Pausas: cada 45 min**. Al pulsarlo cambia a 30, 60, apagadas y otra
      vez 45.
- [ ] Recargas y recuerda tu elección.
- [ ] Abre `index.html?pausas=1`, mueve el mouse de vez en cuando y espera: en un minuto
      llega el recordatorio.
- [ ] Con un pomodoro corriendo (`?minutos=2`), no te recuerda nada hasta que termina.
- [ ] Revisa en el código que no hay un `setTimeout` de 45 minutos. ¿Por qué crees que la
      receta lo pide así? (Pista: ¿qué pasa si cambias el intervalo a la mitad?)

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos).
- Solución de referencia: `taller/soluciones/pausas.js`.

## Para ir más allá

- Que los recordatorios cambien según la hora: de noche, "ya es tarde, ¿cerramos?".
- Que lleve la cuenta de cuántas veces le hiciste caso (un botón "¡hecho!").
