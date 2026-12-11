# Receta 7 · Buenos días, con la prueba primero

**Qué logras:** tu mascota saluda según la hora, y una prueba que demuestra que la regla
está bien, escrita **antes** que el código.
**Dificultad:** media · **Tiempo:** 25 minutos

## Funciona en

Todos los navegadores. La prueba corre en `pruebas.html` con doble clic; si tienes Node,
también con `node --test`.

## La idea clave: primero la prueba, después el código

Una prueba escrita después del código tiende a copiar lo que el código ya hace, errores
incluidos. Escrita antes, dice lo que **tú** quieres, y tu IA tiene que alcanzarla. Por eso
son dos pedidos y van en este orden. Además, la regla vive aparte, en `reglas`, para que
`pruebas.html` la pueda probar sin la mascota.

## Antes de empezar

1. Abre `pruebas.html` con doble clic: las pruebas del ejemplo salen en verde.
2. Rómpela a propósito: en `pruebas/ejemplo.prueba.js` cambia `"01:30"` por `"01:31"` y
   recarga. Sale roja y dice qué esperaba y qué obtuvo. Devuélvela como estaba.
3. Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
   (`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

Si tu IA trabaja en un chat, pégale también `AGENTS.md`, `pruebas.html` y
`pruebas/ejemplo.prueba.js`.

**Pedido 1 · Sólo la prueba**

```text
Lee AGENTS.md. Quiero que mi mascota salude según la hora, pero primero quiero la prueba.
- Crea pruebas/saludo.prueba.js con el formato de pruebas/ejemplo.prueba.js.
- La regla se llamará saludoSegunHora(hora) y vivirá en las reglas de la función "saludo":
  úsala con reglasDe("saludo").
- De 5 a 11: "Buenos días". De 12 a 18: "Buenas tardes". De 19 a 4: "Buenas noches".
  Una hora que no existe (24 o -1): "Hola".
- Prueba justo los bordes: 4, 5, 11, 12, 18, 19, 0 y 23, y las dos horas que no existen.
- Agrega <script src="pruebas/saludo.prueba.js"></script> en pruebas.html, al final de
  las pruebas.
- Todavía no escribas funciones/saludo.js.
```

Recarga `pruebas.html`: las pruebas nuevas tienen que salir **rojas** ("No encontré la
función «saludo»"). Si salen verdes sin que exista el código, la prueba no prueba nada:
díselo a tu IA. Guarda un punto de rescate (otra copia de la carpeta).

**Pedido 2 · El código**

```text
Ahora escribe funciones/saludo.js para que pasen las pruebas de pruebas/saludo.prueba.js.
No cambies la prueba.
- Usa Mascota.agregarFuncion({ nombre: "saludo", reglas: { saludoSegunHora(hora) { ... } },
  iniciar(M, reglas) { ... } }).
- Al abrir la página, la mascota dice en una sola burbuja el saludo de la hora, un punto
  y una frase suya de M.frase("saludo"). Por ejemplo: "Buenas tardes. ¡Hola! Aquí estoy".
- Agrega <script src="funciones/saludo.js"></script> en index.html, después de las otras
  funciones, y también en pruebas.html, en la parte de "lo que se prueba" (antes de las
  pruebas).
Al terminar, dime qué archivos cambiaste.
```

## Cómo sabes que funciona

- [ ] Después del pedido 1, las pruebas del saludo salían rojas.
- [ ] Ahora `pruebas.html` sale toda verde, y en "Archivos de pruebas cargados" aparece
      `saludo.prueba.js`.
- [ ] La prueba no cambió con el pedido 2: `pruebas/saludo.prueba.js` es igual al de tu copia.
- [ ] Recargas `index.html` y te saluda según la hora de tu computador.
- [ ] **Rómpela a propósito:** en `funciones/saludo.js` cambia el `12` por `13` y recarga
      `pruebas.html`. Al menos una prueba se pone roja. Si ninguna cambia, a la prueba le
      falta ese borde. Devuelve el `12`.

## Si se rompe

- Tu IA "arregló" la prueba para que pasara: trae la prueba de tu copia y pídele de
  nuevo, recordándole "no cambies la prueba".
- Después del pedido 2 sigue diciendo "No encontré la función «saludo»": falta el
  `<script src="funciones/saludo.js">` en `pruebas.html`, o quedó después de las pruebas.
- "Identifier ... has already been declared": dos archivos de pruebas declaran la misma
  variable suelta. Todo va dentro de cada `prueba(...)`.
- Solución de referencia: `taller/soluciones/saludo.js` y
  `taller/soluciones/saludo.prueba.js`.

## Para ir más allá

- Que de noche, además, te recuerde ir a dormir.
- Usa el mismo método con una regla de otra función tuya: primero la prueba roja, después
  el código.
