# Receta 5 · Clima

**Qué logras:** le dices tu ciudad y tu mascota te cuenta el clima del día y qué llevar.
**Dificultad:** media · **Tiempo:** 20 minutos

## Funciona en

Todos los navegadores, **con internet**. Usa [Open-Meteo](https://open-meteo.com/), que
no pide registro ni clave. Sus condiciones: gratis para uso no comercial (hasta 10.000
consultas al día) y hay que dar el crédito, con su licencia CC BY 4.0. Por eso la receta
pide mostrarlo.

Es la primera receta que habla con un servicio de internet. Lo nuevo:

- **Dos pasos**: primero se busca la ciudad (te da latitud y longitud) y después se pide
  el pronóstico de ese punto.
- **Las cosas fallan**: sin internet, una ciudad que no existe, un servicio lento. Tu
  mascota tiene que decir qué pasó en vez de quedarse muda.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

```text
Lee AGENTS.md. Quiero que mi mascota me cuente el clima de mi ciudad con Open-Meteo
(sin clave).
- Crea funciones/clima.js con Mascota.agregarFuncion (usa funciones/pomodoro.js de ejemplo).
- Un botón "🌦️ Clima" abre un panel (Mascota.panel) con un campo "Tu ciudad" y un
  botón Ver.
- Paso 1, buscar la ciudad:
  https://geocoding-api.open-meteo.com/v1/search?name=CIUDAD&count=1&language=es
  (results[0] trae latitude, longitude, name y country).
- Paso 2, el pronóstico:
  https://api.open-meteo.com/v1/forecast?latitude=LAT&longitude=LON&current=temperature_2m&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1
- Muestra en el panel la temperatura actual, la mínima y la máxima de hoy y la
  probabilidad de lluvia. La mascota da un consejo con Mascota.decir: paraguas si la
  lluvia es 50 % o más, agua si la máxima pasa de 28 °C, abrigo si la mínima es 10 °C o
  menos.
- Errores: si la ciudad no aparece, dilo; si falla la conexión o tarda más de 8
  segundos (AbortController), la mascota dice que no pudo ver el clima.
- Guarda la última ciudad con Mascota.guardar; al abrir el panel, consulta esa ciudad.
- Muestra abajo del panel "Datos: Open-Meteo.com (CC BY 4.0)" con un enlace a
  https://open-meteo.com/.
- Agrega <script src="funciones/clima.js"></script> en index.html, después de las otras
  funciones. No cambies personaje/ ni mascota/.
Al terminar, dime qué archivos cambiaste y cómo pruebo los casos de error.
```

## Cómo sabes que funciona

- [ ] Escribes tu ciudad, pulsas **Ver** y aparecen la temperatura y la lluvia.
- [ ] La mascota da un consejo que tiene sentido con esos números.
- [ ] Escribes `Xyzqwe`: te dice que no encontró la ciudad.
- [ ] Apaga el wifi y vuelve a consultar: la mascota dice que no pudo ver el clima (y no
      se queda en "Buscando…" para siempre).
- [ ] Recargas, abres el panel: ya tiene tu ciudad.
- [ ] Está el crédito a Open-Meteo con su enlace.

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos).
- Solución de referencia: `taller/soluciones/clima.js`.
- Abre la consola del navegador (F12 → Consola). Un error en rojo que dice "CORS" o
  "Failed to fetch" significa que la petición no salió: revisa la dirección y tu internet.

## Para ir más allá

- Que al abrir la página por la mañana te cuente el clima sin que lo pidas (una vez al día).
- Que use `weather_code` para decir si está nublado, soleado o con tormenta.
