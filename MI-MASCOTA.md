# Vicente

> Quién es Vicente, qué sabe hacer y cómo se comprueba.

## Quién es

Un elefantico ilustrado que lleva con orgullo la camándula y los colores institucionales de la Funeraria San Vicente. Inteligente, astuto, sereno y profundamente amoroso; acompaña paso a paso con cercanía, respeto y calidez familiar.

## Sus caras

Trae sus 7 expresiones ilustradas en `personaje/personaje.js`: `normal`, `parpadeo`, `hablando`, `feliz`, `dormida`, `concentrada` y `arrastrada`.

## Lo que sabe hacer

| Función | Qué hace | Cómo compruebo que funciona |
|---|---|---|
| Pomodoro | 25 minutos de concentración, con la cuenta en el título de la pestaña | `index.html?minutos=0.2`, pulso 🍅 y a los 12 segundos me avisa |
| Flotar | Abre a Vicente en una ventanita encima de otras ventanas | Pulso el botón de flotar en la barra |
| Conversar | Chat con la personalidad de Vicente usando Groq y tu clave local | Abro 🗣️ Conversar, pego mi clave de Groq y le escribo |
| Memoria persistente y aprendizaje automático | Recuerda localmente (`localStorage`) datos sobre ti, proyectos, preferencias y compromisos; evita duplicados, recupera los relevantes en charlas futuras y permite consultar, editar y olvidar cada recuerdo | En 🗣️ Conversar: escribe un proyecto, preferencia o compromiso, recarga `index.html` y comprueba que aparece en **🧠 Memoria de Vicente** con opciones de buscar, filtrar, **Editar** y **Olvidar** |
| Mi servicio (prototipo, datos simulados) | Acompaña a la colaboradora de Zaeric: servicios del día, «Cómo llegar», inicio y fin del traslado, consejos por etapa (borrador), indicaciones en voz alta, nota de voz con consentimiento y valoración de 1 a 5 | `colaboradoras.html?hora=08:10` (página aparte; `index.html` no cambia) → 🚗 Mi servicio → «Inicié el traslado» cambia la etapa a *traslado*; «Terminé el traslado» muestra las estrellas |

## Sus pruebas

- `pruebas/ejemplo.prueba.js`: reglas del núcleo (pomodoro y sueño).
- `pruebas/memoria.prueba.js`: clasificación, deduplicación, aprendizaje local/IA, consulta, edición y olvido de recuerdos.
- `tests/servicio.test.js` y `pruebas/servicio.prueba.js`: etapas, servicio actual, ruta, valoración y texto para escuchar.
- Suite completa con Node.js: `node --test`.

## Cómo abrirla

Doble clic en `index.html`. Para ver el estado de Vicente, doble clic en `diagnostico.html`. Para ver las pruebas, doble clic en `pruebas.html`.
