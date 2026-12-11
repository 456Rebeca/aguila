/*
 * Solución de referencia · Receta 5: clima.
 * Para usarla: copia este archivo a funciones/clima.js y agrega en index.html
 *   <script src="funciones/clima.js"></script>
 *
 * Datos de Open-Meteo (open-meteo.com): gratis, sin clave, para uso no
 * comercial, con licencia CC BY 4.0 (hay que dar el crédito, abajo del panel).
 */
Mascota.agregarFuncion({
  nombre: "clima",
  iniciar(M) {
    const panel = M.panel("🌦️ Clima");
    M.boton({ etiqueta: "🌦️ Clima", alPulsar: () => { panel.alternar(); if (!panel.elemento.hidden && ciudad) consultar(ciudad); } });

    const formulario = document.createElement("form");
    formulario.className = "clima-formulario";
    const campo = document.createElement("input");
    campo.type = "text";
    campo.placeholder = "Tu ciudad";
    campo.setAttribute("aria-label", "Ciudad");
    const buscar = document.createElement("button");
    buscar.type = "submit";
    buscar.textContent = "Ver";
    formulario.append(campo, buscar);
    const resultado = document.createElement("p");
    resultado.className = "clima-resultado";
    resultado.setAttribute("aria-live", "polite");
    const credito = document.createElement("p");
    credito.className = "clima-credito";
    const enlace = document.createElement("a");
    enlace.href = "https://open-meteo.com/";
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.textContent = "Open-Meteo.com";
    credito.append("Datos: ", enlace, " (CC BY 4.0)");
    panel.cuerpo.append(formulario, resultado, credito);

    let ciudad = M.leer("clima:ciudad", "");
    campo.value = ciudad;

    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = campo.value.trim();
      if (nombre) consultar(nombre);
    });

    async function pedir(url) {
      const corte = new AbortController();
      const reloj = setTimeout(() => corte.abort(), 8000);
      try {
        const r = await fetch(url, { signal: corte.signal });
        if (!r.ok) throw new Error(`respuesta ${r.status}`);
        return await r.json();
      } finally {
        clearTimeout(reloj);
      }
    }

    async function consultar(nombre) {
      resultado.textContent = "Buscando…";
      try {
        const lugar = await pedir(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nombre)}&count=1&language=es`);
        if (!lugar.results || !lugar.results.length) {
          resultado.textContent = `No encontré "${nombre}". ¿Está bien escrita?`;
          return;
        }
        const l = lugar.results[0];
        const datos = await pedir(
          `https://api.open-meteo.com/v1/forecast?latitude=${l.latitude}&longitude=${l.longitude}` +
            "&current=temperature_2m,weather_code&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1"
        );
        ciudad = nombre;
        M.guardar("clima:ciudad", ciudad);
        const temp = Math.round(datos.current.temperature_2m);
        const lluvia = datos.daily.precipitation_probability_max[0];
        const max = Math.round(datos.daily.temperature_2m_max[0]);
        const min = Math.round(datos.daily.temperature_2m_min[0]);
        resultado.textContent = `${l.name}${l.country ? ", " + l.country : ""}: ${temp} °C ahora · hoy entre ${min} y ${max} °C · lluvia ${lluvia ?? "?"} %`;
        M.decir(consejo({ temp, lluvia, max, min }), { ms: 8000 });
      } catch (e) {
        resultado.textContent = "No pude ver el clima (¿hay internet?).";
        M.decir("Hoy no veo el cielo... ¿hay internet?");
      }
    }

    function consejo({ lluvia, max, min }) {
      if (lluvia >= 50) return `☔ ${lluvia} % de lluvia: llévate paraguas.`;
      if (max >= 28) return "🥵 Va a hacer calor: lleva agua.";
      if (min <= 10) return "🧣 Hace frío: abrígate.";
      return "🌤️ Buen día. Nada especial que llevar.";
    }

    const estilo = document.createElement("style");
    estilo.textContent = `
      .clima-formulario { display: flex; gap: 6px; margin: 10px 0; }
      .clima-formulario input { flex: 1; min-width: 0; font: inherit; padding: .4em .6em; border-radius: 10px; border: 2px solid var(--borde); background: transparent; color: inherit; }
      .clima-resultado { margin: 6px 0; }
      .clima-credito { margin: 6px 0 0; font-size: .8rem; opacity: .75; }
      .clima-credito a { color: inherit; }
    `;
    document.head.append(estilo);
  },
});
