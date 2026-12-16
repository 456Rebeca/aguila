// Pruebas de las reglas de colaboradoras/servicio.js: «Mi servicio», el modo de Vicente
// que acompaña a la colaboradora de Zaeric antes, durante y después de un servicio.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function reglas() {
  let registrada = null;
  const ctx = { Mascota: { agregarFuncion: (f) => (registrada = f) }, console, Date, JSON, Math, encodeURIComponent };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../colaboradoras/servicio.js"), "utf8"), ctx);
  assert.ok(registrada, "servicio.js no se registró con Mascota.agregarFuncion");
  assert.equal(registrada.nombre, "servicio");
  return registrada.reglas;
}
const R = reglas();
// Hora local de Medellín para un día fijo (los servicios usan fecha y hora locales).
const a = (hhmm) => new Date(`2026-12-16T${hhmm}:00`).getTime();
const SERV = [
  { factura: "990002", fecha: "2026-12-16", inicio: "15:00", fin: "17:00", destinos: [] },
  { factura: "990001", fecha: "2026-12-16", inicio: "09:00", fin: "11:00", destinos: [] },
];

test("el servicio actual es el que aún no termina, el más temprano primero", () => {
  assert.equal(R.servicioActual(SERV, a("08:00")).factura, "990001");
  assert.equal(R.servicioActual(SERV, a("10:30")).factura, "990001");
  assert.equal(R.servicioActual(SERV, a("11:01")).factura, "990002");
  assert.equal(R.servicioActual(SERV, a("17:30")), null);
});

test("etapa: antes, hora de salir (60 min), traslado, servicio y terminado", () => {
  const s = SERV[1];
  assert.equal(R.etapa(s, a("07:30"), null), "antes");
  assert.equal(R.etapa(s, a("08:10"), null), "salir");
  assert.equal(R.etapa(s, a("08:20"), { inicio: a("08:15") }), "traslado");
  assert.equal(R.etapa(s, a("09:30"), { inicio: a("08:15"), fin: a("08:55") }), "servicio");
  assert.equal(R.etapa(s, a("11:05"), { inicio: a("08:15"), fin: a("08:55") }), "terminado");
  assert.equal(R.etapa(s, a("09:10"), null), "servicio");
});

test("cada etapa trae al menos un consejo, y una etapa desconocida ninguno", () => {
  ["antes", "salir", "traslado", "servicio", "terminado"].forEach((e) => assert.ok(R.consejos(e).length > 0, e));
  assert.deepEqual([...R.consejos("otra")], []);
});

test("ruta: con coordenadas usa lat,lon; sin ellas, la dirección codificada", () => {
  assert.equal(R.enlaceRuta({ lat: 6.25, lon: -75.56 }), "https://www.google.com/maps/dir/?api=1&destination=6.25,-75.56");
  assert.equal(R.enlaceRuta({ nombre: "Parroquia X", direccion: "Calle 50 # 45", municipio: "Medellín" }),
    "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Parroquia X, Calle 50 # 45, Medellín"));
  assert.equal(R.enlaceRuta(null), "");
});

test("minutos del traslado se redondean; sin fin no hay duración", () => {
  assert.equal(R.minutosTraslado({ inicio: a("08:15"), fin: a("08:55") }), 40);
  assert.equal(R.minutosTraslado({ inicio: a("08:15") }), null);
  assert.equal(R.minutosTraslado(null), null);
});

test("valoración: solo de 1 a 5, con factura y fecha; lo demás se rechaza", () => {
  const v = R.valoracion("990001", 4, "Familia tranquila", a("11:10"));
  assert.equal(v.factura, "990001");
  assert.equal(v.nota, 4);
  assert.equal(v.comentario, "Familia tranquila");
  assert.equal(R.valoracion("990001", 0, "", a("11:10")), null);
  assert.equal(R.valoracion("990001", 6, "", a("11:10")), null);
  assert.equal(R.valoracion("", 3, "", a("11:10")), null);
});

test("el texto para escuchar en el carro nombra factura, hora y cada destino en orden", () => {
  const s = { factura: "990001", inicio: "09:00", destinos: [{ nombre: "Parroquia A", hora: "09:30" }, { nombre: "Cementerio B" }] };
  const t = R.textoParaEscuchar(s);
  assert.match(t, /990001/);
  assert.match(t, /9:00|09:00/);
  assert.ok(t.indexOf("Parroquia A") < t.indexOf("Cementerio B"));
});
