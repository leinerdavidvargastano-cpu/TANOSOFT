// MOTOR DE RECOMENDACIONES: reglas escritas en datos/cotizador.js, sin inteligencia artificial.
// Solo propone. Quien llama debe esperar a que el cliente acepte (aplicar).
import { PROBLEMAS, REGLAS, SECCIONES, PREGUNTAS_MODALIDAD } from "../../datos/cotizador.js";
import { agregarFuncion, buscarFuncion, gruposVisibles, modalidadDe, pideModalidad, pideSecciones } from "./precios.js";

export const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Junta los problemas marcados y lo que el cliente escribió en una sola propuesta.
// Para conectar una IA más adelante, basta con que devuelva este mismo formato.
export function recomendar(descripcion, problemas = []) {
  const texto = normalizar(descripcion);
  const reglas = REGLAS.filter((r) => r.palabras.some((palabra) => texto.includes(palabra)))
    .sort((a, b) => b.prioridad - a.prioridad);
  const marcados = PROBLEMAS.filter((x) => problemas.includes(x.id));
  if (!reglas.length && !marcados.length) return null;

  // El tipo sale de lo escrito; si no hay texto útil, del tipo que más se repite en lo marcado
  const conteo = {};
  for (const m of marcados) conteo[m.tipo] = (conteo[m.tipo] ?? 0) + (m.id === "otro" ? 0.5 : 1);
  const masRepetido = Object.keys(conteo).sort((a, b) => conteo[b] - conteo[a])[0];
  const tipo = reglas[0]?.tipo ?? masRepetido;
  const primero = (campo) => reglas.find((r) => r[campo])?.[campo] ?? marcados.find((m) => m[campo] && m.tipo === tipo)?.[campo] ?? "";

  return {
    tipo,
    nivel: tipo === "web" ? primero("nivel") || "administrable" : "",
    modalidad: pideModalidad(tipo) ? primero("modalidad") : "",
    mantenimiento: primero("mantenimiento"),
    motivos: [...reglas.map((r) => r.motivo), ...marcados.map((m) => m.solucion)],
    funciones: [...new Set([...reglas, ...marcados].flatMap((r) => r.funciones))].filter((id) => buscarFuncion(id)?.activo),
  };
}

// El cliente aceptó: se agregan solo las funcionalidades (y el tipo, si aún no lo había elegido)
export function aplicar(p, r) {
  let proyecto = p.tipo ? p : { ...p, tipo: r.tipo };
  if (proyecto.tipo === "web" && !proyecto.nivel && r.nivel) proyecto = { ...proyecto, nivel: r.nivel };
  if (pideModalidad(proyecto.tipo) && !proyecto.modalidad && r.modalidad) proyecto = { ...proyecto, modalidad: r.modalidad };
  if (r.mantenimiento && proyecto.mantenimiento === "ninguno") proyecto = { ...proyecto, mantenimiento: r.mantenimiento };
  for (const id of r.funciones) proyecto = agregarFuncion(proyecto, id).proyecto;
  return proyecto;
}

// Sugerencias según las secciones y las respuestas de modalidad: [{ id, motivo }]
export function sugerencias(p, activas) {
  const visibles = new Set(gruposVisibles(p).flatMap((g) => g.ids));
  const lista = [];
  if (pideSecciones(p.tipo)) {
    for (const s of SECCIONES) if (s.sugiere && p.secciones.includes(s.id)) lista.push({ id: s.sugiere, motivo: `Por la sección “${s.nombre}”` });
  }
  if (pideModalidad(p.tipo)) {
    for (const q of PREGUNTAS_MODALIDAD[modalidadDe(p)] ?? []) {
      if (q.sugiere && p.respuestas[q.id] === "si") lista.push({ id: q.sugiere, motivo: `Respondiste “Sí” a: ${q.texto}` });
    }
  }
  const vistas = new Set();
  return lista.filter(({ id }) => visibles.has(id) && !activas.has(id) && !vistas.has(id) && vistas.add(id));
}

// Asistente "No estoy seguro": recomienda la modalidad y explica por qué
export const NECESIDADES = [
  { id: "cualquierLugar", texto: "Entrar desde cualquier lugar" },
  { id: "sinInternet", texto: "Trabajar aunque no haya internet" },
  { id: "variasSedes", texto: "Compartir información entre sucursales" },
  { id: "unSitio", texto: "Usarlo solo en los computadores del local" },
];
export function recomendarModalidad(n) {
  const enRed = n.includes("cualquierLugar") || n.includes("variasSedes");
  if (n.includes("sinInternet") && enRed) {
    return { id: "hibrido", motivo: "Quieres trabajar sin internet y también ver o compartir la información desde otros lugares. El programa guarda todo en el computador y lo envía a internet cuando vuelve la conexión." };
  }
  if (enRed) return { id: "online", motivo: "Quieres entrar o compartir información desde varios lugares. En línea todos ven los mismos datos, sin instalar nada." };
  if (n.length) return { id: "escritorio", motivo: "Lo vas a usar en tu local. Un programa instalado es rápido y no depende de internet." };
  return null;
}
