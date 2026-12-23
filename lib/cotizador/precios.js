// MOTOR DE PRECIOS: recibe lo que eligió el cliente y devuelve la cotización calculada.
// No dibuja nada ni guarda nada: por eso se puede probar solo (pruebas/cotizador.test.mjs).
import {
  TIPOS, MODALIDADES, NIVELES, SECCIONES, SECCION_EXTRA, PAGINA_EXTRA, FUNCIONES, GRUPOS,
  POR_CANTIDAD, ESTILOS, CONTENIDO, MANTENIMIENTO, PERIODOS, INFRAESTRUCTURA,
} from "../../datos/cotizador.js";

// Lo que se elige al empezar: nada. El configurador va llenando este objeto.
export const INICIAL = {
  tipo: "", guiado: false, modalidad: "", evaluarModalidad: false, respuestas: {}, nivel: "",
  secciones: ["inicio", "servicios", "contacto"], otraSeccion: "", paginasExtra: 0,
  funciones: [], cantidades: {}, problemas: [], descripcion: "",
  estilo: "", marca: {}, mantenimiento: "ninguno", periodo: "mensual", puntuales: [], infra: {},
};

const FUNCION = Object.fromEntries(FUNCIONES.map((f) => [f.id, f]));
export const buscarFuncion = (id) => FUNCION[id];
export const buscarTipo = (id) => TIPOS.find((t) => t.id === id);

// Convierte lo que venga en un número entero entre min y max (evita cantidades raras)
export function entero(valor, min = 0, max = 999) {
  const n = Math.floor(Number(valor));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

// ----- QUÉ APLICA A CADA PROYECTO -----
export const pideModalidad = (tipo) => ["empresarial", "medida", "escritorio"].includes(tipo);
export const pideSecciones = (tipo) => ["web", "tienda"].includes(tipo);

// Las páginas, tiendas, bots y automatizaciones siempre son en línea
export function modalidadDe(p) {
  if (!p.tipo) return "";
  return pideModalidad(p.tipo) ? p.modalidad : "online";
}

export function gruposVisibles(p) {
  const modalidad = modalidadDe(p);
  return GRUPOS.filter((g) =>
    (!g.tipos || g.tipos.includes(p.tipo)) && (!g.modalidades || g.modalidades.includes(modalidad))
  ).map((g) => ({ ...g, funciones: g.ids.map((id) => FUNCION[id]).filter((f) => f?.activo) }));
}

export function baseDe(p) {
  const tipo = buscarTipo(p.tipo);
  if (!tipo) return null;
  if (tipo.id === "web") {
    const nivel = NIVELES.find((n) => n.id === p.nivel);
    return nivel ? { nombre: nivel.nombre, ...nivel.base } : null;
  }
  return { nombre: tipo.nombre, ...tipo.base };
}

// Suma a "conjunto" todo lo que necesitan esas funcionalidades, y lo que necesitan esas, etc.
// alAgregar(id, quienLaPide) se llama por cada dependencia nueva
function expandir(ids, conjunto, alAgregar = () => {}) {
  const pendientes = [...ids];
  while (pendientes.length) {
    const actual = pendientes.shift();
    for (const id of FUNCION[actual]?.requiere ?? []) {
      if (conjunto.has(id)) continue;
      conjunto.add(id);
      alAgregar(id, actual);
      pendientes.push(id);
    }
  }
}

// Lo que ya viene en el precio base, con sus dependencias
export function incluidasDe(p) {
  const base = baseDe(p);
  const incluidas = new Set(base?.incluye ?? []);
  expandir([...incluidas], incluidas);
  return incluidas;
}

// Todas las que necesitan a "id", directa o indirectamente
export function dependientesDe(id, ids) {
  return ids.filter((otra) => {
    const necesita = new Set();
    expandir([otra], necesita);
    return otra !== id && necesita.has(id);
  });
}

// ----- ELEGIR Y QUITAR -----
// Devuelven el proyecto nuevo y un aviso para explicarle al cliente lo que pasó.
export function agregarFuncion(p, id) {
  const f = FUNCION[id];
  if (!f?.activo || p.funciones.includes(id)) return { proyecto: p, aviso: "" };
  const choca = p.funciones.filter((x) => f.incompatible.includes(x));
  const antes = new Set([...incluidasDe(p), ...p.funciones]);
  expandir([...antes], antes);
  const nuevas = [];
  const despues = new Set([...antes, id]);
  expandir([id], despues, (dep) => nuevas.push(FUNCION[dep].nombre));
  const avisos = [];
  if (nuevas.length) avisos.push(`“${f.nombre}” necesita: ${nuevas.join(", ")}. Lo agregamos para que funcione.`);
  if (choca.length) avisos.push(`Reemplaza a “${choca.map((x) => FUNCION[x].nombre).join(", ")}”, porque hacen lo mismo.`);
  return {
    proyecto: { ...p, funciones: [...p.funciones.filter((x) => !choca.includes(x)), id] },
    aviso: avisos.join(" "),
  };
}

export function quitarFuncion(p, id) {
  const dependientes = dependientesDe(id, p.funciones);
  return {
    proyecto: { ...p, funciones: p.funciones.filter((x) => x !== id && !dependientes.includes(x)) },
    aviso: dependientes.length
      ? `También quitamos ${dependientes.map((x) => `“${FUNCION[x].nombre}”`).join(", ")}, porque necesita “${FUNCION[id].nombre}”.`
      : "",
  };
}

// Cambia dónde se usa. Quita lo que solo hacía falta en la modalidad anterior
// (ej: la sincronización del híbrido), para no cobrar algo que ya no se necesita.
export function elegirModalidad(p, id) {
  const requiere = (m) => MODALIDADES.find((x) => x.id === m)?.requiere ?? [];
  const sobran = requiere(p.modalidad).filter((f) => !requiere(id).includes(f));
  return { ...p, modalidad: id, evaluarModalidad: !id, funciones: p.funciones.filter((f) => !sobran.includes(f)) };
}

// ----- CALCULAR -----
// Cada línea: { id, nombre, cobro, cantidad, min, max, incluido, evaluar, motivo, quitar }
export function calcular(p) {
  const vacio = {
    lineas: [], desarrollo: { min: 0, max: 0 }, instalacion: { min: 0, max: 0 }, mantenimiento: null,
    recurrentes: [], externos: [], evaluacion: [], semanas: null, activas: new Set(),
  };
  const base = baseDe(p);
  if (!base) return vacio;

  const modalidad = modalidadDe(p);
  const lineas = [];
  const evaluacion = [];
  let dias = base.dias;
  const agregar = (linea) => lineas.push({ cobro: "desarrollo", cantidad: 1, motivo: "", incluido: false, evaluar: false, quitar: null, ...linea });

  agregar({ id: "base", nombre: base.nombre, min: base.min, max: base.max, evaluar: Boolean(base.evaluar), motivo: "Precio base" });
  if (base.evaluar) evaluacion.push(base.nombre);
  if (p.evaluarModalidad && pideModalidad(p.tipo)) evaluacion.push("Modalidad del software");

  // 1. Lo elegido que aplica a este proyecto
  const visibles = new Set(gruposVisibles(p).flatMap((g) => g.ids));
  const elegidas = p.funciones.filter((id) => FUNCION[id]?.activo && visibles.has(id));

  // 2. Lo incluido en la base (menos lo que el cliente reemplazó por algo incompatible)
  const reemplazadas = new Set(elegidas.flatMap((id) => FUNCION[id].incompatible));
  const incluidas = new Set([...incluidasDe(p)].filter((id) => !reemplazadas.has(id)));
  for (const id of incluidas) agregar({ id, nombre: FUNCION[id].nombre, min: 0, max: 0, incluido: true, motivo: "Incluido" });

  // 3. Lo que se cobra: elegido + exigido por la modalidad + dependencias. Un Set: nada se cobra dos veces
  const motivos = new Map();
  const cobradas = new Set();
  for (const id of elegidas) if (!incluidas.has(id)) cobradas.add(id);
  for (const id of MODALIDADES.find((m) => m.id === modalidad)?.requiere ?? []) {
    if (incluidas.has(id) || cobradas.has(id)) continue;
    cobradas.add(id);
    motivos.set(id, "Necesario para esta modalidad");
  }
  const activas = new Set([...incluidas, ...cobradas]);
  expandir([...activas], activas, (id, quien) => {
    cobradas.add(id);
    motivos.set(id, `Necesario para “${FUNCION[quien].nombre}”`);
  });

  const equipos = entero(p.respuestas.equipos, 1);
  for (const id of cobradas) {
    const f = FUNCION[id];
    const cantidad = f.porEquipo ? equipos : f.unidad ? entero(p.cantidades[id], 1, 50) : 1;
    if (f.evaluar) evaluacion.push(f.nombre);
    agregar({
      id, nombre: f.nombre, cobro: f.cobro, cantidad, evaluar: Boolean(f.evaluar),
      min: f.min * cantidad, max: f.max * cantidad, motivo: motivos.get(id) ?? "",
      quitar: p.funciones.includes(id) ? "funcion" : null,
    });
    dias += f.dias * cantidad;
  }

  // 4. Secciones y páginas
  if (pideSecciones(p.tipo)) {
    const total = p.secciones.length;
    const extra = Math.max(0, total - base.secciones);
    if (total) {
      const nombres = SECCIONES.filter((s) => p.secciones.includes(s.id))
        .map((s) => (s.id === "otra" && p.otraSeccion.trim()) || s.nombre);
      agregar({ id: "secciones", nombre: `Secciones: ${nombres.join(", ")}`, min: 0, max: 0, incluido: true, motivo: `Hasta ${base.secciones} incluidas` });
    }
    if (extra) {
      agregar({ id: "secciones-extra", nombre: "Secciones adicionales", cantidad: extra, min: SECCION_EXTRA.min * extra, max: SECCION_EXTRA.max * extra });
      dias += SECCION_EXTRA.dias * extra;
    }
    const paginas = entero(p.paginasExtra, 0, 100);
    if (paginas) {
      agregar({ id: "paginas-extra", nombre: "Páginas independientes", cantidad: paginas, min: PAGINA_EXTRA.min * paginas, max: PAGINA_EXTRA.max * paginas, quitar: "paginas" });
      dias += PAGINA_EXTRA.dias * paginas;
    }
  }

  // 5. Usuarios y sucursales que pasan de lo incluido. Solo cuentan las preguntas de esta modalidad
  if (pideModalidad(p.tipo)) {
    for (const [clave, c] of Object.entries(POR_CANTIDAD)) {
      if (clave === "sucursales" && modalidad === "escritorio") continue;
      const bloques = Math.ceil(Math.max(0, entero(p.respuestas[clave], 0, 9999) - c.incluidos) / c.bloque);
      if (bloques) agregar({ id: `extra-${clave}`, nombre: c.nombre, cantidad: bloques, min: c.min * bloques, max: c.max * bloques });
    }
  }

  // 6. Diseño (no aplica a bots ni automatizaciones)
  if (pideDiseno(p.tipo)) {
    const funcion = FUNCION[ESTILOS.find((e) => e.id === p.estilo)?.funcion];
    if (funcion && !activas.has(funcion.id)) {
      agregar({ id: funcion.id, nombre: funcion.nombre, min: funcion.min, max: funcion.max, motivo: "Por el estilo elegido", quitar: "estilo" });
      dias += funcion.dias;
    }
    if (p.marca.contenido === "si") {
      agregar({ id: "contenido", nombre: CONTENIDO.nombre, min: CONTENIDO.min, max: CONTENIDO.max, quitar: "contenido" });
      dias += CONTENIDO.dias;
    }
  }

  const sumar = (cobro) => lineas.filter((l) => l.cobro === cobro)
    .reduce((t, l) => ({ min: t.min + l.min, max: t.max + l.max }), { min: 0, max: 0 });

  // 7. Mantenimiento: va aparte, nunca se suma al desarrollo
  const plan = MANTENIMIENTO.find((m) => m.id === p.mantenimiento);
  let mantenimiento = null;
  if (plan?.precios) {
    const periodo = plan.precios[p.periodo] ? p.periodo : "mensual";
    mantenimiento = { id: plan.id, nombre: `Mantenimiento ${plan.nombre}`, precio: plan.precios[periodo], periodo: PERIODOS[periodo] };
  } else if (plan?.puntual) {
    evaluacion.push(...(p.puntuales.length ? p.puntuales : ["Servicio puntual por definir"]));
  }

  // 8. Infraestructura (pagos periódicos) y servicios de terceros (según consumo)
  const recurrentes = [];
  for (const i of preguntasInfra(p, activas)) {
    if (p.infra[i.id] !== i.cuando) continue;
    if (i.costo) recurrentes.push({ id: i.id, ...i.costo });
    if (i.evaluar) evaluacion.push(i.evaluar);
  }
  const externos = [...new Set([...activas].map((id) => FUNCION[id].externo).filter(Boolean))];

  return {
    lineas, desarrollo: sumar("desarrollo"), instalacion: sumar("instalacion"), mantenimiento, recurrentes, externos,
    evaluacion: [...new Set(evaluacion)], activas,
    // 5 días hábiles por semana, y hasta 40 % más por revisiones e imprevistos
    semanas: dias ? { min: Math.ceil(dias / 5), max: Math.ceil((dias * 1.4) / 5) } : null,
  };
}

export const pideDiseno = (tipo) => !["", "bot", "automatizacion"].includes(tipo);

// Preguntas de infraestructura que corresponden a este proyecto
export function preguntasInfra(p, activas) {
  const modalidad = modalidadDe(p);
  const enRed = modalidad !== "escritorio";
  const local = modalidad === "escritorio" || modalidad === "hibrido";
  return INFRAESTRUCTURA.filter((i) =>
    (i.en === "todos" || (i.en === "red" && enRed) || (i.en === "local" && local)) &&
    (!i.tipos || i.tipos.includes(p.tipo)) &&
    (!i.necesita || activas.has(i.necesita))
  );
}

// ----- ETAPAS -----
// Solo las que corresponden al proyecto
export function etapasDe(p) {
  const problema = { id: "problema", nombre: "Tu problema" };
  return [
    { id: "tipo", nombre: "Proyecto" },
    p.guiado && problema,
    pideModalidad(p.tipo) && { id: "modalidad", nombre: "Dónde se usa" },
    p.tipo === "web" && { id: "nivel", nombre: "Cómo funciona" },
    pideSecciones(p.tipo) && { id: "secciones", nombre: "Secciones" },
    { id: "funciones", nombre: "Funciones" },
    !p.guiado && problema,
    pideDiseno(p.tipo) && { id: "diseno", nombre: "Diseño" },
    { id: "mantenimiento", nombre: "Mantenimiento" },
    { id: "infra", nombre: "Servicios" },
    { id: "final", nombre: "Cotización" },
  ].filter(Boolean);
}

// Qué falta para poder avanzar ("" = nada)
export function faltaEn(etapa, p) {
  if (etapa === "tipo" && !p.tipo && !p.guiado) return "Elige qué quieres desarrollar.";
  if (etapa === "problema" && !p.tipo) return "Acepta una recomendación o vuelve atrás y elige el tipo de proyecto.";
  if (etapa === "modalidad" && !p.modalidad && !p.evaluarModalidad) return "Elige dónde se va a usar, o pide que lo evaluemos.";
  if (etapa === "nivel" && !p.nivel) return "Elige cómo quieres que funcione tu página.";
  return "";
}

// ----- TEXTO DE LOS PRECIOS -----
export const pesos = (n) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const rango = ({ min, max }) => (min === max ? pesos(min) : `${pesos(min)} a ${pesos(max)}`);
export function precioLinea(l) {
  if (l.evaluar) return "Por evaluar";
  return l.incluido ? "Incluido" : rango(l);
}
export const textoSemanas = (s) => (s.min === s.max ? `${s.min} semana${s.min === 1 ? "" : "s"}` : `${s.min} a ${s.max} semanas`);
// Total único; si hay algo por evaluar, se dice: nunca se muestra $0 como si fuera el precio
export function textoTotal(total, c) {
  if (total.max === 0) return c.evaluacion.length ? "Requiere evaluación técnica" : pesos(0);
  return rango(total);
}
