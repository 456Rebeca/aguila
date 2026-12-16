/*
 * Mi servicio (PROTOTIPO con datos SIMULADOS): Vicente acompaña a la colaboradora de
 * Zaeric antes, durante y después de cada servicio.
 *
 * - Muestra sus servicios del día (código C01, facturas 99xxxx inventadas) con los
 *   destinos en orden y un botón «Cómo llegar» por destino.
 * - «Inicié el traslado» / «Terminé el traslado» guardan la hora en este navegador.
 * - Vicente da consejos según la etapa (antes, hora de salir, traslado, servicio,
 *   terminado). Son un BORRADOR: gerencia debe revisarlos.
 * - 🔊 Lee en voz alta las indicaciones, para escucharlas en el carro.
 * - 🎙 Nota de voz: solo con un clic y después de confirmar que los presentes saben
 *   que se graba. Queda en esta pestaña para escucharla; no se sube a ningún lado.
 * - Al terminar, la colaboradora califica cómo le fue (1 a 5) y deja un comentario.
 *
 * Lo que un celular NO deja hacer a una página: grabar ni seguir la ubicación con la
 * pantalla apagada o la app cerrada. Por eso, durante el traslado, pide mantener la
 * pantalla encendida (Wake Lock) si el navegador lo permite.
 *
 * Prueba con otra hora: index.html?hora=08:10 (simula esa hora del día de hoy).
 */
Mascota.agregarFuncion({
  nombre: "servicio",
  reglas: {
    // Minutos antes del inicio en que Vicente avisa que es hora de salir.
    MINUTOS_SALIR: 60,

    aMs(fecha, hhmm) {
      return new Date(`${fecha}T${hhmm}:00`).getTime();
    },

    // El servicio que aún no termina, el más temprano primero; null si ya no quedan.
    servicioActual(servicios, ahora) {
      const pendientes = (servicios || [])
        .filter((s) => this.aMs(s.fecha, s.fin) >= ahora)
        .sort((x, y) => this.aMs(x.fecha, x.inicio) - this.aMs(y.fecha, y.inicio));
      return pendientes[0] || null;
    },

    // antes · salir · traslado · servicio · terminado
    etapa(s, ahora, traslado) {
      const inicio = this.aMs(s.fecha, s.inicio);
      const fin = this.aMs(s.fecha, s.fin);
      if (ahora > fin) return "terminado";
      if (traslado && traslado.inicio && !traslado.fin) return "traslado";
      if (ahora >= inicio || (traslado && traslado.fin)) return "servicio";
      if (inicio - ahora <= this.MINUTOS_SALIR * 60000) return "salir";
      return "antes";
    },

    // BORRADOR para revisar con gerencia: no son reglas confirmadas de Zaeric.
    CONSEJOS: {
      antes: ["Revisa la ruta y el tiempo de viaje antes de salir.", "Confirma que llevas lo del protocolo y el carro con gasolina."],
      salir: ["Ya es hora de salir: mejor llegar con tiempo que con prisa.", "Si vas a llegar tarde, avisa a la gerente antes, no después."],
      traslado: ["Maneja con calma: la familia va contigo.", "Habla poco y con voz suave; deja que la familia marque el tono."],
      servicio: ["Preséntate por tu nombre y ofrece ayuda concreta.", "Escucha más de lo que hablas; no prometas lo que no depende de ti."],
      terminado: ["Marca el fin del traslado si no lo hiciste.", "Cuéntame cómo te fue: así mejoramos el próximo servicio."],
    },
    consejos(etapa) {
      return this.CONSEJOS[etapa] || [];
    },

    enlaceRuta(d) {
      if (!d) return "";
      const base = "https://www.google.com/maps/dir/?api=1&destination=";
      if (typeof d.lat === "number" && typeof d.lon === "number") return base + d.lat + "," + d.lon;
      const texto = [d.nombre, d.direccion, d.municipio].filter(Boolean).join(", ");
      return texto ? base + encodeURIComponent(texto) : "";
    },

    minutosTraslado(t) {
      if (!t || !t.inicio || !t.fin) return null;
      return Math.round((t.fin - t.inicio) / 60000);
    },

    valoracion(factura, nota, comentario, ahora) {
      if (!factura || !(nota >= 1 && nota <= 5) || Math.round(nota) !== nota) return null;
      return { factura, nota, comentario: String(comentario || "").slice(0, 500), fecha: ahora };
    },

    textoParaEscuchar(s) {
      const destinos = (s.destinos || []).map((d, i) => `${i + 1}: ${d.nombre}${d.hora ? ", a las " + d.hora : ""}`).join(". ");
      return `Servicio de la factura ${s.factura}. Empieza a las ${s.inicio}. Destinos. ${destinos}.`;
    },

    // Servicios inventados para el prototipo, en la fecha de hoy. Los destinos son lugares
    // reales de la base de Zaeric (OpenStreetMap), con sus coordenadas.
    simulados(fecha) {
      return [
        {
          factura: "990101", fecha, inicio: "09:00", fin: "11:30", modalidad: "Carro",
          destinos: [
            { nombre: "Iglesia de Nuestra Señora de Belén", direccion: "Carrera 77", municipio: "Medellín", hora: "09:30", lat: 6.232464, lon: -75.597452 },
            { nombre: "Cementerio Campos de Paz", direccion: "Avenida 80", municipio: "Medellín", hora: "11:00", lat: 6.205027, lon: -75.590454 },
          ],
        },
        {
          factura: "990102", fecha, inicio: "15:00", fin: "17:30", modalidad: "Cortejo",
          destinos: [
            { nombre: "Parroquia Santa Gertrudis", direccion: "Carrera 42 # 37 Sur-20", municipio: "Envigado", hora: "15:30", lat: 6.169807, lon: -75.586961 },
            { nombre: "Jardines Montesacro", direccion: "Autopista Sur", municipio: "Itagüí", hora: "17:00", lat: 6.160216, lon: -75.620493 },
          ],
        },
      ];
    },
  },

  iniciar(M, R) {
    const ESTILO = `
      .srv-tarjeta { border:1px solid #f0c7d8; border-radius:12px; padding:10px; margin:8px 0; background:#fff; color:#2b2140; }
      .srv-tarjeta.actual { border:2px solid #d6336c; box-shadow:0 2px 10px #d6336c22; }
      .srv-tarjeta h4 { margin:0 0 4px; font-size:.95rem; }
      .srv-etapa { display:inline-block; background:linear-gradient(90deg,#6f42c1,#d6336c); color:#fff; border-radius:999px; padding:2px 10px; font-size:.75rem; transition:all .3s; }
      .srv-destino { display:flex; justify-content:space-between; gap:6px; align-items:center; font-size:.85rem; padding:3px 0; }
      .srv-destino a, .srv-btn { border:1px solid #d6336c; color:#d6336c; background:#fff; border-radius:999px; padding:4px 10px; font-size:.8rem; text-decoration:none; cursor:pointer; }
      .srv-btn.lleno, .srv-tarjeta .srv-btn.lleno { background:#d6336c; color:#fff; }
      .srv-tarjeta .srv-btn:not(.lleno) { background:#fff; color:#d6336c; }
      .srv-fila { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; }
      .srv-consejo { font-size:.85rem; margin:3px 0; }
      .srv-nota { font-size:.8rem; color:#6b5a7a; }
      .srv-estrella, .srv-tarjeta .srv-estrella { font-size:1.4rem; background:none; border:none; box-shadow:none; color:#d6336c; cursor:pointer; padding:0 2px; transition:transform .15s; }
      .srv-estrella:hover { transform:scale(1.2); }
      .srv-tarjeta input { border:1px solid #e3c2d3; border-radius:8px; padding:5px 8px; color:#2b2140; background:#fff; flex:1; min-width:140px; }
    `;
    const estilo = document.createElement("style");
    estilo.textContent = ESTILO;
    document.head.append(estilo);

    // Hora simulada opcional (?hora=HH:MM) para probar cada etapa sin esperar.
    const hoy = new Date();
    const fecha = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    const horaPedida = new URLSearchParams(location.search).get("hora");
    const desfase = /^\d{2}:\d{2}$/.test(horaPedida || "") ? R.aMs(fecha, horaPedida) - Date.now() : 0;
    const ahora = () => Date.now() + desfase;

    const servicios = R.simulados(fecha);
    const traslados = M.leer("servicio:traslados", {});
    const valoraciones = M.leer("servicio:valoraciones", []);
    let candado = null; // Wake Lock de la pantalla durante el traslado
    let grabador = null;
    let ultimaEtapa = null;

    const panel = M.panel("🚗 Mi servicio");
    M.boton({ etiqueta: "🚗 Mi servicio", alPulsar: () => { panel.alternar(); pintar(); } });

    function el(tag, props, ...hijos) {
      const n = document.createElement(tag);
      Object.assign(n, props || {});
      hijos.forEach((h) => n.append(h));
      return n;
    }

    function pintar() {
      const cuerpo = panel.cuerpo;
      cuerpo.replaceChildren();
      cuerpo.append(el("p", { className: "srv-nota", textContent: "Prototipo con datos simulados · colaboradora C01" }));
      const actual = R.servicioActual(servicios, ahora());
      servicios.forEach((s) => cuerpo.append(tarjeta(s, actual && actual.factura === s.factura)));
      if (!actual) cuerpo.append(el("p", { textContent: "No te quedan servicios hoy. ¡Gracias por tu trabajo!" }));
    }

    function tarjeta(s, esActual) {
      const t = traslados[s.factura] || null;
      const etapa = R.etapa(s, ahora(), t);
      const c = el("div", { className: "srv-tarjeta" + (esActual ? " actual" : "") });
      c.append(el("h4", { textContent: `Factura ${s.factura} · ${s.inicio}–${s.fin} · ${s.modalidad}` }));
      c.append(el("span", { className: "srv-etapa", textContent: etapa }));

      s.destinos.forEach((d, i) => {
        const fila = el("div", { className: "srv-destino" });
        fila.append(el("span", { textContent: `${i + 1}. ${d.nombre}${d.hora ? " · " + d.hora : ""}` }));
        fila.append(el("a", { href: R.enlaceRuta(d), target: "_blank", rel: "noopener", textContent: "Cómo llegar" }));
        c.append(fila);
      });

      if (esActual) {
        R.consejos(etapa).forEach((x) => c.append(el("p", { className: "srv-consejo", textContent: "💡 " + x })));
        const botones = el("div", { className: "srv-fila" });
        if (!t || !t.inicio) botones.append(boton("Inicié el traslado", () => iniciarTraslado(s), true));
        else if (!t.fin) botones.append(boton("Terminé el traslado", () => terminarTraslado(s), true));
        else c.append(el("p", { className: "srv-nota", textContent: `Traslado: ${R.minutosTraslado(t)} min` }));
        botones.append(boton("🔊 Escuchar indicaciones", () => escuchar(s)));
        botones.append(boton(grabador ? "⏹ Detener nota" : "🎙 Nota de voz", () => notaDeVoz(c)));
        c.append(botones);
        if (etapa !== ultimaEtapa) { ultimaEtapa = etapa; M.decir(R.consejos(etapa)[0]); }
      }
      if (etapa === "terminado" || (t && t.fin)) c.append(valorar(s));
      return c;
    }

    function boton(texto, fn, lleno) {
      return el("button", { className: "srv-btn" + (lleno ? " lleno" : ""), textContent: texto, onclick: fn });
    }

    async function iniciarTraslado(s) {
      traslados[s.factura] = { inicio: ahora() };
      M.guardar("servicio:traslados", traslados);
      M.reaccionar("feliz", 1500);
      if ("wakeLock" in navigator) {
        try { candado = await navigator.wakeLock.request("screen"); } catch (e) { candado = null; }
      }
      M.decir(candado ? "Listo. Dejo la pantalla encendida mientras manejas." : "Listo. Tu celular no deja mantener la pantalla encendida; déjala abierta si puedes.");
      pintar();
    }

    function terminarTraslado(s) {
      traslados[s.factura].fin = ahora();
      M.guardar("servicio:traslados", traslados);
      if (candado) { candado.release(); candado = null; }
      M.decir(`Traslado terminado en ${R.minutosTraslado(traslados[s.factura])} minutos.`);
      pintar();
    }

    function escuchar(s) {
      if (!("speechSynthesis" in window)) { M.decir("Este navegador no puede leer en voz alta."); return; }
      const u = new SpeechSynthesisUtterance(R.textoParaEscuchar(s));
      u.lang = "es-CO";
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }

    async function notaDeVoz(contenedor) {
      if (grabador) { grabador.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { M.decir("Este navegador no puede grabar audio."); return; }
      if (!confirm("¿Las personas presentes saben que vas a grabar esta nota?")) return;
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        const trozos = [];
        grabador = new MediaRecorder(flujo);
        grabador.ondataavailable = (e) => trozos.push(e.data);
        grabador.onstop = () => {
          flujo.getTracks().forEach((p) => p.stop());
          grabador = null;
          pintar();
          const audio = el("audio", { controls: true, src: URL.createObjectURL(new Blob(trozos, { type: trozos[0] ? trozos[0].type : "audio/webm" })) });
          panel.cuerpo.append(el("p", { className: "srv-nota", textContent: "Nota guardada solo en esta pestaña:" }), audio);
        };
        grabador.start();
        M.decir("Grabando. Pulsa «Detener nota» cuando termines.");
        pintar();
      } catch (e) {
        grabador = null;
        M.decir("No pude usar el micrófono: revisa el permiso del navegador.");
      }
    }

    function valorar(s) {
      const caja = el("div", { className: "srv-fila" });
      const previa = valoraciones.find((v) => v.factura === s.factura);
      if (previa) { caja.append(el("span", { className: "srv-nota", textContent: `Tu valoración: ${"★".repeat(previa.nota)}` })); return caja; }
      caja.append(el("span", { className: "srv-nota", textContent: "¿Cómo te fue con la familia?" }));
      const comentario = el("input", { placeholder: "Comentario (opcional)" });
      [1, 2, 3, 4, 5].forEach((n) => caja.append(el("button", {
        className: "srv-estrella", textContent: "★", title: n + " de 5",
        onclick: () => {
          const v = R.valoracion(s.factura, n, comentario.value, ahora());
          if (!v) return;
          valoraciones.push(v);
          M.guardar("servicio:valoraciones", valoraciones);
          M.reaccionar("feliz", 1500);
          M.decir(n >= 4 ? "¡Qué bien! Gracias por cuidar a esa familia." : "Gracias por contarme. Lo revisamos con la gerente.");
          pintar();
        },
      })));
      caja.append(comentario);
      return caja;
    }

    // Repinta cada minuto para que la etapa cambie sola.
    setInterval(() => { if (panel.cuerpo.isConnected) pintar(); }, 60000);
    pintar();
  },
});
