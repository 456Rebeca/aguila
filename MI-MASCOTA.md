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

## Sus pruebas

- `pruebas/ejemplo.prueba.js`: reglas del núcleo (pomodoro y sueño).
- `pruebas/memoria.prueba.js`: clasificación, deduplicación, aprendizaje local/IA, consulta, edición y olvido de recuerdos.
- Suite completa con Node.js: `node --test`.

## Cómo abrirla

Doble clic en `index.html`. Para ver el estado de Vicente, doble clic en `diagnostico.html`. Para ver las pruebas, doble clic en `pruebas.html`.
