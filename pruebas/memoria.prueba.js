// Pruebas de la memoria persistente y aprendizaje automático de funciones/conversar.js.

prueba("la memoria clasifica y evita duplicados ignorando tildes y puntuación", () => {
  const R = reglasDe("conversar");
  const lista = R.normalizarMemoria([
    "Estoy trabajando en el proyecto Águila",
    { texto: "estoy trabajando en el proyecto aguila!", categoria: "proyecto" },
    { texto: "Prefiero mensajes breves", categoria: "preferencia" },
  ]);
  igual(lista.length, 2);
  igual(lista[0].categoria, "proyecto");
  igual(lista[1].categoria, "preferencia");
});

prueba("el aprendizaje automático reconoce proyectos, preferencias y compromisos", () => {
  const R = reglasDe("conversar");
  const proyecto = R.extraerRecuerdosLocales("Estoy trabajando en el catálogo digital", []);
  const preferencia = R.extraerRecuerdosLocales("Prefiero respuestas con ejemplos simples", []);
  const compromiso = R.extraerRecuerdosLocales("Tengo que enviar el reporte mañana", []);
  igual(proyecto[0].categoria, "proyecto");
  igual(preferencia[0].categoria, "preferencia");
  igual(compromiso[0].categoria, "compromiso");
});

prueba("las etiquetas de aprendizaje de la IA se extraen sin ensuciar la respuesta", () => {
  const R = reglasDe("conversar");
  const r = R.separarRecuerdosDeRespuesta("¡Con gusto te ayudo!\n[[RECORDAR:compromiso|Reunión el martes a las 10]]");
  igual(r.texto, "¡Con gusto te ayudo!");
  igual(r.recuerdos.length, 1);
  igual(r.recuerdos[0].categoria, "compromiso");
});

prueba("se pueden consultar, editar sin duplicar y olvidar recuerdos", () => {
  const R = reglasDe("conversar");
  const base = R.normalizarMemoria([
    { id: "r1", texto: "Proyecto Águila", categoria: "proyecto" },
    { id: "r2", texto: "Prefiere calma y claridad", categoria: "preferencia" },
  ]);
  igual(R.filtrarRecuerdos(base, { texto: "aguila", categoria: "todas" }).length, 1);
  const editado = R.editarRecuerdo(base, "r1", { texto: "Proyecto Águila actualizado", categoria: "proyecto" });
  igual(editado.ok, true);
  igual(editado.recuerdos[0].texto, "Proyecto Águila actualizado");
  const duplicado = R.editarRecuerdo(base, "r1", { texto: "Prefiere calma y claridad", categoria: "preferencia" });
  igual(duplicado.ok, false);
  const trasOlvidar = R.olvidarRecuerdo(editado.recuerdos, "r1");
  igual(trasOlvidar.length, 1);
  igual(trasOlvidar[0].id, "r2");
});
