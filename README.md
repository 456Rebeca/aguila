# Tu mascota con IA

Una mascota que vive en tu navegador y te acompaña mientras trabajas: te saluda, se
duerme cuando no estás, te cuida 25 minutos de concentración, puede flotar encima de tus
otras ventanas y conversar contigo. Tú la inventas y le das sus caras con una hoja de
stickers hecha con IA; tu asistente de IA te ayuda a darle funciones.

Es HTML, CSS y JavaScript: no hay que instalar nada.

## Empezar

| | |
|---|---|
| **Pruébala** | <https://fedgutcor.github.io/tu-mascota-con-ia/>: aparece Brote, la mascota de ejemplo |
| **Monta la tuya** | <https://fedgutcor.github.io/tu-mascota-con-ia/montar.html>: sube tu hoja de stickers |
| **La guía del taller** | [`taller/GUIA.md`](taller/GUIA.md), paso a paso |
| **Los prompts, listos para copiar** | [`taller/PROMPTS.md`](taller/PROMPTS.md) |
| **Antes del taller** | [`taller/INSTALACION.md`](taller/INSTALACION.md) |

## Tu propia copia

Este repositorio es una **plantilla**. Con tu cuenta de GitHub (gratis) pulsa **Use this
template → Create a new repository**: tendrás tu propia copia, que después puedes
publicar como página web. Para tenerla en tu computador: **Code → Download ZIP** y
descomprímela; `index.html` se abre con doble clic.

<details>
<summary>¿Usas Git?</summary>

Clona tu copia con `git clone <la dirección de tu repositorio>`. Git no hace falta para el
taller: los puntos de rescate se pueden hacer copiando la carpeta.

</details>

## Qué trae

| | |
|---|---|
| **Montar** | recorta tu hoja de 15 stickers en el navegador (no la sube a ningún lado) y la vuelve tu mascota |
| **Caras** | parpadea, mueve la boca al hablar, se pone feliz al tocarla, duerme, se concentra y mira hacia donde la arrastras |
| **Sueño** | se duerme tras 10 minutos sin actividad (2 de noche); la despiertas tocándola |
| **Pomodoro** | 25 minutos con cuenta en el título de la pestaña; sobrevive a recargar |
| **Flotar** | ventanita encima de todo (Chrome, Edge y Firefox recientes) |
| **Conversar** | habla contigo con su personalidad, usando la IA gratis de Groq y tu propia clave (Groq pide 18 años o más) |
| **Memoria** | conserva hasta 100 mensajes recientes y hasta 30 recuerdos que tú guardes, en este navegador |
| **Control** | silencio, cuánto habla sola, posición recordada, teclado, menos movimiento si tu sistema lo pide |

Las funciones nuevas se agregan como archivos en `funciones/`. Ideas con su receta en
[`taller/recetas/`](taller/recetas/). Quién es tu mascota y qué sabe hacer se cuenta en
[`MI-MASCOTA.md`](MI-MASCOTA.md).

## Para tu asistente de IA

Las reglas del proyecto están en [`AGENTS.md`](AGENTS.md). Las apps de IA que abren tu
carpeta lo leen solas; si usas un chat, pégaselo al empezar.

## Pruebas

**Sin instalar nada:** abre `pruebas.html` con doble clic. Corre las pruebas de
`pruebas/` y dice en verde lo que se cumple y en rojo qué esperaba y qué obtuvo. Nunca da
verde sin haber probado algo.

Si tienes Node.js:

```bash
node --test
```

Corre las mismas pruebas de `pruebas.html` y además revisa la lógica (tiempo del
pomodoro, cuándo dormir, el recorte de la hoja de stickers), que tu personaje esté
completo y que cada archivo esté cargado donde debe.

## Licencia

MIT. Brote, el personaje de ejemplo, está para que lo reemplaces por uno tuyo.
