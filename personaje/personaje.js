/*
 * personaje.js — TU MASCOTA.
 *
 * Brote es el EJEMPLO. En el taller lo cambias por tu mascota: montar.html recorta tu
 * hoja de stickers y te deja descargar este archivo con tu nombre, tu ficha, tus frases
 * y tus caras. (data-ejemplo marca el dibujo de Brote; el diagnóstico la usa para saber
 * si todavía es el de ejemplo.)
 *
 * Reglas para que todo funcione (las revisa diagnostico.html y `node --test`):
 *   - nombre: cómo se llama.
 *   - frases: una lista por cada momento. Al menos una frase en cada uno.
 *   - dibujo: imágenes (las que escribe montar.html) o un SVG, como Brote.
 *     Con imágenes, una por cara: normal (obligatoria), parpadeo, hablando, feliz,
 *     dormida, concentrada y arrastrada (mirando a la derecha).
 *     En un SVG, las partes con clase se animan:
 *        class="ojo"     → cada ojo (parpadea, se cierra al dormir)      OBLIGATORIO
 *        class="boca"    → la boca (se mueve cuando habla)               OBLIGATORIO
 *        class="cuerpo"  → el cuerpo (respira)                           recomendado
 *        class="mueve"   → algo que se mece: hoja, antena, cola, oreja   opcional
 *   - Caras en un SVG: estados feliz, dormida, concentrada y arrastrada. Las partes de un
 *     estado usan si-<estado>; las de la cara normal que desaparecen, no-<estado>.
 */
const PERSONAJE = {
  nombre: "Brote",
  descripcion: "Un brote tranquilo y curioso que crece cuando terminas lo que empiezas.",

  frases: {
    saludo: ["¡Hola! Aquí estoy.", "Buen día para crecer un poco.", "¿Empezamos?"],
    toque: ["¡Je! Eso hace cosquillas.", "Hola, hola.", "Sigo aquí.", "¿Me regaste? Ah, no. Igual gracias."],
    ocio: ["¿Y si tomas un poco de agua?", "Estira la espalda, yo te espero.", "Una cosa a la vez.", "Me gusta este sol."],
    dormir: ["Voy a cerrar los ojitos un rato...", "Zzz... avísame si me necesitas."],
    despertar: ["¡Ya desperté!", "Mmm... ¿qué me perdí?"],
    pomodoroInicio: ["25 minutos. Yo cuido que nadie te moleste.", "A concentrarse. Nos vemos al final."],
    pomodoroFin: ["¡Terminaste! Levántate y estira cinco minutos.", "¡Bien hecho! Crecí un poquito gracias a ti."],
  },

  dibujo: {
    svg: `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-ejemplo="brote">
  <ellipse cx="100" cy="186" rx="58" ry="8" fill="#000" opacity="0.12"/>

  <!-- Brote: tallo y hojas. -->
  <g class="mueve">
    <path d="M100 52 C100 40 99 30 97 22" stroke="#3f7d32" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M97 26 C84 8 62 10 62 26 C76 33 90 32 97 26 Z" fill="#5aa84a"/>
    <path d="M98 22 C110 4 134 6 134 22 C121 31 106 30 98 22 Z" fill="#6dbd5a"/>
  </g>

  <!-- Cuerpo común a todos los estados. -->
  <g class="cuerpo">
    <path d="M100 48 C150 48 174 88 174 128 C174 164 142 184 100 184 C58 184 26 164 26 128 C26 88 50 48 100 48 Z" fill="#79c46c"/>
    <ellipse cx="100" cy="146" rx="46" ry="30" fill="#a6dc94"/>
  </g>

  <!-- Cara normal: desaparece al cambiar de estado. -->
  <g class="ojo no-feliz no-concentrada no-dormida no-arrastrada">
    <ellipse cx="78" cy="112" rx="9" ry="12" fill="#26322b"/>
    <circle cx="81" cy="107" r="3" fill="#fff"/>
  </g>
  <g class="ojo no-feliz no-concentrada no-dormida no-arrastrada">
    <ellipse cx="122" cy="112" rx="9" ry="12" fill="#26322b"/>
    <circle cx="125" cy="107" r="3" fill="#fff"/>
  </g>
  <path class="boca no-feliz no-concentrada no-dormida no-arrastrada" d="M89 132 Q100 146 111 132 Q100 137 89 132 Z" fill="#3b2a2a"/>

  <!-- Feliz: ojos arqueados y sonrisa amplia, al tocarla. -->
  <g class="si-feliz" fill="none" stroke="#26322b" stroke-width="5" stroke-linecap="round">
    <path d="M68 116 Q78 102 88 116"/>
    <path d="M112 116 Q122 102 132 116"/>
  </g>
  <path class="boca si-feliz" d="M87 128 Q100 155 113 128 Q100 135 87 128 Z" fill="#3b2a2a"/>
  <g class="si-feliz" fill="#f28b82">
    <ellipse cx="62" cy="132" rx="9" ry="5"/>
    <ellipse cx="138" cy="132" rx="9" ry="5"/>
  </g>

  <!-- Concentrada: ojos atentos detrás de gafas redondas y ceño ligeramente fruncido. -->
  <g class="ojo si-concentrada" fill="#26322b">
    <ellipse cx="78" cy="112" rx="5" ry="7"/>
    <ellipse cx="122" cy="112" rx="5" ry="7"/>
  </g>
  <g class="si-concentrada" fill="none" stroke="#26322b" stroke-width="3.5" stroke-linecap="round">
    <path d="M66 99 L87 105"/>
    <path d="M113 105 L134 99"/>
  </g>
  <g class="si-concentrada" fill="none" stroke="#26322b" stroke-width="3">
    <circle cx="78" cy="112" r="16"/>
    <circle cx="122" cy="112" r="16"/>
    <path d="M94 110 Q100 106 106 110"/>
  </g>
  <path class="boca si-concentrada" d="M92 135 Q100 139 108 135" fill="none" stroke="#26322b" stroke-width="3.5" stroke-linecap="round"/>

  <!-- Dormida: párpados cerrados, sonrisa pequeña y zetas adheridas a la hoja. -->
  <g class="si-dormida" fill="none" stroke="#26322b" stroke-width="4" stroke-linecap="round">
    <path d="M68 114 Q78 123 88 114"/>
    <path d="M112 114 Q122 123 132 114"/>
  </g>
  <path class="boca si-dormida" d="M92 136 Q100 142 108 136" fill="none" stroke="#26322b" stroke-width="3" stroke-linecap="round"/>
  <g class="si-dormida" fill="#3f7d32" stroke="#26322b" stroke-width="2" stroke-linejoin="round">
    <path d="M131 29 L139 29 L134 37 L140 37"/>
    <path d="M142 17 L149 17 L145 24 L151 24"/>
  </g>

  <!-- Arrastrada: ojos grandes de sorpresa, boca en O y brote inclinado hacia atrás. -->
  <g class="ojo si-arrastrada" fill="#26322b">
    <ellipse cx="78" cy="111" rx="9" ry="13"/>
    <circle cx="81" cy="106" r="3" fill="#fff"/>
    <ellipse cx="122" cy="111" rx="9" ry="13"/>
    <circle cx="125" cy="106" r="3" fill="#fff"/>
  </g>
  <ellipse class="boca si-arrastrada" cx="100" cy="137" rx="8" ry="11" fill="#3b2a2a"/>
  <g class="si-arrastrada" fill="none" stroke="#26322b" stroke-width="3" stroke-linecap="round">
    <path d="M43 74 Q34 65 27 70"/>
    <path d="M157 74 Q166 65 173 70"/>
  </g>
</svg>`,
  },
};

// No borres esta línea: la usan las pruebas (node --test).
if (typeof module !== "undefined") module.exports = PERSONAJE;
