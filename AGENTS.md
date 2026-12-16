# Reglas del proyecto para asistentes de IA

Este archivo lo leen los asistentes de programación (Claude Code, Codex, Copilot,
Cursor, Gemini CLI y otros). Si trabajas en un chat, la persona te lo pega al empezar.
Cada regla existe porque su ausencia produce un error conocido.

## Qué es este proyecto

Una mascota que vive en una página web: HTML, CSS y JavaScript sin frameworks, sin
instalar nada y sin paso de compilación. Se abre con doble clic en `index.html`.

```
index.html              la página: carga personaje → núcleo → mascota → funciones
personaje/personaje.js  el personaje de la persona (nombre, ficha, frases e imágenes)
mascota/nucleo.js       lógica pura con pruebas (tests/nucleo.test.js)
mascota/mascota.js      dibujo, arrastre, burbuja, sueño y la API window.Mascota
mascota/mascota.css     aspecto y animaciones
funciones/*.js          una función por archivo (pomodoro.js es el ejemplo)
funciones/conversar.js  el chat con la IA de Groq (la única que usa una clave)
colaboradoras/          «Mi servicio» para colaboradoras de Zaeric (prototipo); se abre en colaboradoras.html
montar.html             recorta la hoja de stickers y monta el personaje
mascota/montaje.js      lógica pura del recorte y del montaje (tests/montaje.test.js)
diagnostico.html        revisa el personaje y lo que puede el navegador
pruebas.html            corre las pruebas de pruebas/ en el navegador (doble clic)
pruebas/probador.js     el probador: prueba(), igual(), verdadero(), reglasDe()
pruebas/*.prueba.js     una prueba por función (ejemplo.prueba.js es el ejemplo)
MI-MASCOTA.md           quién es la mascota y qué sabe hacer; lo llena la persona
taller/recetas/         ideas de funciones para el taller
taller/soluciones/      respuestas de referencia del taller (mira la regla 11)
```

## Reglas que no se negocian

1. **Sin frameworks, sin npm, sin CDN.** Todo en archivos locales del proyecto.
2. **Tiene que funcionar con doble clic** (`file://`). Por eso:
   - nada de `<script type="module">`, `import` ni `export`;
   - nada de `fetch` a archivos locales: los datos van en archivos `.js`, no `.json`;
   - `fetch` sólo a APIs públicas por `https` que no pidan clave. La única excepción es
     `funciones/conversar.js` (Groq): la clave la pega la persona en la página y vive sólo
     en su navegador. No agregues otra API con clave sin que la persona lo pida.
3. **Una función nueva = un archivo nuevo** en `funciones/<nombre>.js`, registrado con
   `Mascota.agregarFuncion({ nombre, iniciar(M) { ... } })`, y su línea
   `<script src="funciones/<nombre>.js"></script>` en `index.html`, después de las demás
   funciones. Sigue el ejemplo de `funciones/pomodoro.js`.
4. **No toques `mascota/` ni `personaje/`** salvo que la persona lo pida. Si crees que
   hace falta, explica por qué antes de hacerlo.
5. **Usa la API de la mascota** en vez de manipular su DOM:

   | Para... | Usa |
   |---|---|
   | que diga algo | `M.decir(texto)` o `M.hablar("categoria")` (frases de personaje.js) |
   | una reacción breve | `M.reaccionar("feliz", ms)` |
   | un botón en la barra | `M.boton({ etiqueta, alPulsar })` |
   | un panel lateral | `const p = M.panel("Título")` → `p.cuerpo`, `p.alternar()` |
   | recordar datos al recargar | `M.guardar(clave, valor)` / `M.leer(clave, porDefecto)` |
   | un sonido corto | `M.sonar("toque" \| "aviso" \| "fin")` (ya respeta el silencio) |
   | saber si duerme o dormirla | `M.estaDormida()`, `M.dormir()`, `M.despertar()` |
   | escuchar o avisar eventos | `M.en("evento", fn)`, `M.emitir("evento", dato)` |

   Eventos que ya existen: `dice` (texto), `toque`, `duerme`, `despierta`,
   `pomodoro:inicio`, `pomodoro:fin` (`{ minutos }`).
6. **Lo que escribe la persona se muestra con `textContent`, nunca con `innerHTML`.**
7. **Sin claves ni secretos en el código.** Esta página se puede publicar. La clave de
   Groq no va en ningún archivo: la escribe la persona en el panel de conversar.
8. **Respeta a quien la usa:** nada de sonidos, ventanas ni pedidos de permiso sin un
   clic suyo; los avisos van en la burbuja; la charla y el silencio ya los controla la
   persona.
9. **Comprueba antes de usar lo que depende del navegador** (voz, ventana flotante,
   avisos del sistema, micrófono). Si no existe, dilo con `M.decir(...)` en vez de fallar.
10. **Los estilos de una función** van en un `<style>` que crea la misma función con
    `document.createElement("style")`, salvo que la persona pida tocar `mascota.css`.
11. **No leas ni copies `taller/soluciones/`** salvo que la persona te lo pida. Son las
    respuestas del taller: el ejercicio es que lo construyas tú y que ella compruebe tu
    trabajo. Si te lo pide, dile qué archivo copiaste.
12. **Las reglas van aparte y con prueba.** La lógica pura de una función (cuentas, horas,
    límites: nada de pantalla) va en `reglas`, y la función la recibe al iniciar:
    `Mascota.agregarFuncion({ nombre, reglas: { ... }, iniciar(M, reglas) { ... } })`.
    Su prueba va en `pruebas/<nombre>.prueba.js` y se carga en `pruebas.html`: la función,
    en la parte de "lo que se prueba"; la prueba, al final.
13. **Si la persona pide la prueba primero, entrega sólo la prueba**, y que salga roja.
    Después, **nunca cambies una prueba para que pase**: cambia el código. Si crees que la
    prueba está mal, dilo y pregunta.
14. **En los archivos de pruebas, todo va dentro de cada `prueba(...)`.** Los `<script>`
    comparten las variables sueltas: dos archivos con el mismo `const` chocan
    ("has already been declared") y el segundo no carga.

## El personaje (`personaje/personaje.js`)

- **El personaje lo inventa la persona.** No dibujes ni copies personajes con dueño (de
  series, juegos, películas, marcas o mascotas de instituciones), aunque te los pidan con
  otro nombre: explica por qué y propón uno original inspirado en lo que le gusta.
- **Lo escribe `montar.html`**, a partir de la hoja de stickers de la persona. Para cambiar
  sus caras, la persona monta otra hoja: no las dibujes tú.
- Un objeto `PERSONAJE` con `nombre`, `descripcion`, `personalidad` (su ficha, la usa
  conversar), `frases` y `dibujo`.
- `frases` tiene estas categorías, cada una con al menos una frase corta:
  `saludo`, `toque`, `ocio`, `dormir`, `despertar`, `pomodoroInicio`, `pomodoroFin`.
- `dibujo.imagenes` trae una imagen por cara, con estos nombres exactos: `normal`
  (obligatoria), `parpadeo`, `hablando`, `feliz`, `dormida`, `concentrada` y `arrastrada`
  (mirando a la derecha: al arrastrarla hacia la izquierda, la página la voltea).
- **No leas, no pegues ni reescribas el bloque de imágenes** (`PERSONAJE.dibujo`, al final
  del archivo): son los stickers convertidos en texto, ocupan mucho y no hay nada que
  cambiar ahí. Si hace falta cambiar el nombre, la ficha o las frases, edita sólo el JSON
  de arriba.
- Brote, el ejemplo, usa un dibujo SVG (`dibujo.svg`, con `data-ejemplo`) en vez de
  imágenes. Si la persona quiere un personaje en SVG: `viewBox="0 0 200 200"`, sin
  `width`/`height`, sin `<script>` ni texto; `class="ojo"` en cada ojo y `class="boca"`
  (obligatorios), `class="cuerpo"` (respira), `class="mueve"` (algo que se mece), y caras
  con `class="si-feliz"` / `class="no-feliz"` (estados `feliz`, `dormida`, `concentrada`,
  `arrastrada`).
- La última línea se queda: `if (typeof module !== "undefined") module.exports = PERSONAJE;`

## Antes de decir "listo"

- Si hay Node instalado: `node --test` y que pasen todas.
- Pide abrir `diagnostico.html`: el personaje debe salir ✅. Si cambiaste reglas o
  pruebas, también `pruebas.html`: todo verde, y tu archivo en "Archivos de pruebas
  cargados".
- Di qué archivos cambiaste y **exactamente qué probar** (qué botón, qué debe pasar).
- Si algo no lo pudiste probar, dilo. "Debería funcionar" no es una prueba.

## Cómo trabajar

- Una función a la vez, con cambios chicos.
- Recuerda a la persona guardar un punto de rescate antes y después: copiar la carpeta
  entera (`mascota-copia-1`, `-2`...) o, si usa Git, un commit. Si se lo pides en la
  terminal de Windows (PowerShell 5), un comando por línea: `&&` no funciona.
- La persona dirige: si una decisión cambia el rumbo, pregunta.
