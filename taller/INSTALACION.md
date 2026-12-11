# Antes de llegar al taller

Son unos 10 minutos y se hacen **en casa**: el taller dura 3 horas y no queremos gastarlas
creando cuentas. Al final de esta página hay una comprobación: si sale bien, estás listo.

## Lo que necesitas

### 1. Un navegador actualizado

| Navegador | ¿Sirve? |
|---|---|
| **Chrome o Edge** (versión 116 o más) | Todo, incluida la ventana flotante. **Recomendado.** |
| **Firefox** (versión 151 o más) | Todo, incluida la ventana flotante. |
| **Safari** | Todo, menos la ventana flotante (Safari no la tiene). |

Para ver tu versión: menú del navegador → Ayuda → Acerca de. Si te ofrece actualizar,
hazlo.

### 2. Una cuenta de GitHub

Es gratis: [github.com/signup](https://github.com/signup). GitHub guarda proyectos en
internet y los puede publicar como página web. Con tu cuenta haces tu propia copia de la
mascota y, al final del taller, la publicas para compartirla.

### 3. Una IA que haga imágenes

ChatGPT o Gemini, con tu cuenta abierta. Con ella inventas tu mascota, haces su imagen de
referencia y su hoja de stickers. Pruébala en casa: pídele cualquier imagen y comprueba
que te la entrega.

### 4. Para darle funciones (bloques 5 a 7)

Es más práctico con una **app de IA de escritorio que abre tu carpeta** y cambia los
archivos ella misma, por ejemplo la app de escritorio de Claude en su pestaña **Code**
(Claude Code, que pide un plan pago), u otra que use tu curso. Si no tienes ninguna, sirve
un chat del navegador (ChatGPT, Gemini, Claude o Copilot): copias y pegas, y para eso
conviene un editor de código como [Visual Studio Code](https://code.visualstudio.com/)
(gratis, en Windows, macOS y Linux).

<details>
<summary>Git: qué es y si lo necesitas</summary>

**Qué es:** Git guarda la historia de tu proyecto. Cada vez que algo funciona guardas un
punto, y si tu IA rompe algo vuelves a ese punto en un segundo. Muchas apps de IA lo usan
para mostrarte qué cambiaron.

**¿Lo necesitas?** No para el taller: tu punto de rescate puede ser copiar la carpeta
entera (`mascota-copia-1`, `mascota-copia-2`...). Instálalo si tu app de IA te lo pide.

**Instalarlo (5 minutos):**

- **Windows**: instala [Git for Windows](https://git-scm.com/downloads/win) con las
  opciones que trae por defecto.
- **macOS**: abre Terminal y escribe `git --version`. Si no lo tienes, macOS te ofrece
  instalar las "herramientas de línea de comandos": acepta.
- **Linux**: `sudo apt install git` (Debian, Ubuntu, Mint) o el gestor de tu distribución.

Una sola vez, dile a Git quién eres:

```bash
git config --global user.name "Tu nombre"
git config --global user.email "tu@correo.com"
```

</details>

## Tu copia del proyecto

El proyecto es una plantilla de GitHub: <https://github.com/Fedgutcor/tu-mascota-con-ia>

1. En esa página pulsa **Use this template → Create a new repository**.
2. Ponle un nombre (por ejemplo `mi-mascota`) y déjalo **público**: con una cuenta
   gratuita, GitHub Pages sólo publica repositorios públicos.
3. Para tenerla en tu computador: en tu copia, **Code → Download ZIP**, y descomprímelo.

## Comprobación final (2 minutos)

1. Abre <https://fedgutcor.github.io/tu-mascota-con-ia/>. Debe aparecer Brote, una
   plantita verde que te saluda (es el ejemplo: en el taller la cambias por tu mascota).
   Tócala; arrástrala.
2. Abre <https://fedgutcor.github.io/tu-mascota-con-ia/diagnostico.html>. Mira que
   **"Tu personaje"** salga ✅. La fila **"¿Es tu personaje?"** sale ⚠️ porque todavía es
   Brote: es normal, eso lo haces en el taller. Si algo sale ❌, copia el **resumen** del
   final de esa página y tráelo al taller.
3. En la carpeta que descomprimiste, abre **`index.html` con doble clic** (desde el
   explorador de archivos): aparece Brote igual. Abre también **`pruebas.html`**: arriba
   debe decir ✅ y cuántas pruebas pasan.

Listo. Nos vemos en el taller.

---

## ¿Hace falta un servidor? Casi nunca

En Chrome, Edge y Firefox **todo funciona con doble clic**, incluida la ventana flotante
(lo medimos en Chrome 158, Chromium 159 y Firefox 159). Sólo si `diagnostico.html` dice
**"contexto seguro: no"**, abre la página con un servidor local, desde la carpeta del
proyecto:

| Si tienes... | Escribe | Y abre |
|---|---|---|
| Python (macOS y Linux suelen traerlo) | `python3 -m http.server 8000` | `http://localhost:8000` |
| Python en Windows | `py -m http.server 8000` | `http://localhost:8000` |
| Node.js | `npx serve` | la dirección que te muestre |

Si el puerto 8000 está ocupado, usa otro número (8001, 8080...).

## Publicar tu mascota

Con [GitHub Pages](https://docs.github.com/es/pages) tu mascota queda en internet con una
dirección para compartir. Todo se hace en la página de tu copia, sin instalar nada:

1. Entra a la carpeta `personaje`, pulsa **Add file → Upload files**, sube el
   `personaje.js` que descargaste de `montar.html` y pulsa **Commit changes**. Si le
   hiciste funciones, súbelas igual a `funciones/`, junto con tu `index.html`.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`,
   carpeta `/ (root)`. Guarda.
3. La dirección aparece en esa misma página. Según GitHub, cada cambio puede tardar
   **hasta 10 minutos** en publicarse.

Lo que subes queda público: nunca subas tu clave de Groq ni datos personales (la regla 7
de `AGENTS.md` ya prohíbe claves en el código).
