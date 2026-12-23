// Pruebas del cotizador. Se corren con:  npm test
import test from "node:test";
import assert from "node:assert/strict";
import * as datos from "../datos/cotizador.js";
import { INICIAL, agregarFuncion, calcular, elegirModalidad, entero, etapasDe, faltaEn, incluidasDe, pesos, quitarFuncion, buscarFuncion } from "../lib/cotizador/precios.js";
import { aplicar, recomendar, recomendarModalidad, sugerencias } from "../lib/cotizador/recomendaciones.js";

const proyecto = (cambios) => ({ ...INICIAL, ...cambios });
const linea = (c, id) => c.lineas.find((l) => l.id === id);
const ids = (c) => c.lineas.map((l) => l.id);

test("catálogo: ids únicos, referencias que existen y precios válidos", () => {
  const f = datos.FUNCIONES.map((x) => x.id);
  assert.equal(new Set(f).size, f.length);
  const refs = [
    ...datos.FUNCIONES.flatMap((x) => [...x.requiere, ...x.incompatible]), ...datos.GRUPOS.flatMap((g) => g.ids),
    ...datos.TIPOS.flatMap((t) => t.base?.incluye ?? []), ...datos.NIVELES.flatMap((n) => n.base.incluye),
    ...datos.MODALIDADES.flatMap((m) => m.requiere), ...datos.PROBLEMAS.flatMap((x) => x.funciones), ...datos.REGLAS.flatMap((x) => x.funciones),
    ...datos.SECCIONES.map((s) => s.sugiere).filter(Boolean),
    ...Object.values(datos.PREGUNTAS_MODALIDAD).flat().map((q) => q.sugiere).filter(Boolean),
  ];
  for (const r of refs) assert.ok(f.includes(r), `no existe: ${r}`);
  const enGrupos = new Set(datos.GRUPOS.flatMap((g) => g.ids));
  for (const x of datos.FUNCIONES) {
    assert.ok(enGrupos.has(x.id), `sin grupo: ${x.id}`);
    assert.ok(x.min >= 0 && x.max >= x.min, `precio: ${x.id}`);
    assert.ok(x.evaluar || x.min > 0, `sin precio ni evaluación: ${x.id}`);
  }
});

test("página informativa: solo cuesta la base y no cobra lo incluido", () => {
  const c = calcular(proyecto({ tipo: "web", nivel: "informativa", funciones: ["whatsapp", "galeria"] }));
  const base = datos.NIVELES[0].base;
  assert.deepEqual(c.desarrollo, { min: base.min, max: base.max });
  assert.equal(c.lineas.filter((l) => l.id === "whatsapp").length, 1);
  assert.equal(linea(c, "whatsapp").incluido, true);
});

test("dependencias: se agregan todas y una sola vez", () => {
  const c = calcular(proyecto({ tipo: "web", nivel: "informativa", funciones: ["registro-usuarios", "clientes", "pagos"] }));
  for (const id of ["base-datos", "login", "pedidos"]) assert.equal(ids(c).filter((x) => x === id).length, 1, id);
  assert.match(linea(c, "pedidos").motivo, /Pagos en línea/);
  const esperado = 459000 + ["registro-usuarios", "clientes", "pagos", "base-datos", "login", "pedidos"].reduce((t, id) => t + buscarFuncion(id).min, 0);
  assert.equal(c.desarrollo.min, esperado);
});

test("agregar explica la dependencia; quitarla quita lo que la necesita", () => {
  const a = agregarFuncion(proyecto({ tipo: "web", nivel: "informativa" }), "disponibilidad");
  assert.match(a.aviso, /Control de inventario/);
  const q = quitarFuncion({ ...a.proyecto, funciones: ["inventario", "disponibilidad", "pos", "seo"] }, "inventario");
  assert.deepEqual(q.proyecto.funciones, ["seo"]);
  assert.match(q.aviso, /También quitamos/);
});

test("incompatibles: una reemplaza a la otra, también si venía en la base", () => {
  const a = agregarFuncion(proyecto({ tipo: "web", nivel: "informativa", funciones: ["bot-reglas"] }), "bot-ia");
  assert.deepEqual(a.proyecto.funciones, ["bot-ia"]);
  const c = calcular(proyecto({ tipo: "bot", funciones: ["bot-ia"] }));
  assert.ok(ids(c).includes("bot-ia") && !ids(c).includes("bot-reglas"));
});

test("modalidad online: sin programa instalado; cobra usuarios y sucursales extra", () => {
  const c = calcular(proyecto({ tipo: "empresarial", modalidad: "online", respuestas: { usuarios: 11, sucursales: 3 }, funciones: ["tickets"] }));
  assert.ok(!ids(c).includes("instalador") && !ids(c).includes("tickets"));
  assert.equal(linea(c, "extra-usuarios").cantidad, 2);
  assert.equal(linea(c, "extra-sucursales").cantidad, 2);
});

test("modalidad escritorio: instalador, datos locales y cobro de instalación por equipo", () => {
  const c = calcular(proyecto({ tipo: "empresarial", modalidad: "escritorio", respuestas: { equipos: 3, sucursales: 9 }, funciones: ["instalacion", "red-local"] }));
  for (const id of ["instalador", "bd-local", "red-local"]) assert.ok(ids(c).includes(id), id);
  assert.equal(c.instalacion.min, 3 * buscarFuncion("instalacion").min);
  assert.ok(!ids(c).includes("extra-sucursales") && !ids(c).includes("sincronizacion"));
  const incluidas = incluidasDe(proyecto({ tipo: "escritorio" }));
  assert.ok(incluidas.has("instalador") && incluidas.has("bd-local"));
});

test("modalidad híbrida: agrega sin conexión y sincronización, y explica por qué", () => {
  const c = calcular(proyecto({ tipo: "empresarial", modalidad: "hibrido" }));
  assert.equal(linea(c, "sincronizacion").motivo, "Necesario para esta modalidad");
  assert.ok(ids(c).includes("sin-conexion"));
  assert.equal(linea(c, "base-datos").incluido, true);
});

test("pagos únicos y recurrentes no se mezclan", () => {
  const sin = proyecto({ tipo: "tienda", funciones: ["pagos"] });
  const con = { ...sin, mantenimiento: "profesional", periodo: "anual", infra: { dominio: "no", hosting: "no", correos: "no" } };
  const a = calcular(sin), b = calcular(con);
  assert.deepEqual(a.desarrollo, b.desarrollo);
  assert.equal(b.mantenimiento.precio, 2160000);
  assert.equal(b.mantenimiento.periodo, "al año");
  assert.deepEqual(b.recurrentes.map((r) => r.id), ["dominio", "hosting"]);
  assert.ok(b.externos.some((e) => e.includes("Pasarela")));
  assert.ok(!b.lineas.some((l) => /mantenimiento|hosting|dominio/i.test(l.id)));
});

test("lo personalizado pide evaluación y no inventa precio", () => {
  const c = calcular(proyecto({ tipo: "medida", modalidad: "online", funciones: ["integraciones"] }));
  assert.equal(c.desarrollo.max, 0);
  assert.deepEqual(c.evaluacion, ["Software a medida", "Conectar con otros sistemas"]);
});

test("secciones y cantidades", () => {
  const c = calcular(proyecto({ tipo: "web", nivel: "informativa", secciones: ["inicio", "nosotros", "servicios", "blog", "contacto", "portafolio", "testimonios"], paginasExtra: 2, funciones: ["video"], cantidades: { video: 3 } }));
  assert.equal(linea(c, "secciones-extra").cantidad, 2);
  assert.equal(linea(c, "paginas-extra").min, 2 * datos.PAGINA_EXTRA.min);
  assert.equal(linea(c, "video").min, 3 * buscarFuncion("video").min);
  assert.equal(entero("abc", 1), 1);
  assert.equal(entero(-5), 0);
  assert.equal(pesos(1290000), "$1.290.000");
});

test("etapas condicionales", () => {
  const e = (c) => etapasDe(proyecto(c)).map((x) => x.id);
  assert.ok(e({ tipo: "web" }).includes("nivel") && !e({ tipo: "web" }).includes("modalidad"));
  assert.ok(e({ tipo: "escritorio" }).includes("modalidad") && !e({ tipo: "escritorio" }).includes("secciones"));
  assert.ok(!e({ tipo: "bot" }).includes("diseno"));
  assert.equal(e({ guiado: true })[1], "problema");
  assert.ok(faltaEn("tipo", INICIAL));
  assert.equal(faltaEn("modalidad", proyecto({ tipo: "medida", evaluarModalidad: true })), "");
});

test("recomendaciones: los tres ejemplos", () => {
  const foto = recomendar("Tengo una empresa de fotocopiadoras y quiero vender repuestos.");
  assert.equal(foto.tipo, "tienda");
  for (const id of ["catalogo", "filtros", "inventario", "whatsapp", "carrito", "pedidos"]) assert.ok(foto.funciones.includes(id), id);
  const pelo = recomendar("Tengo una peluquería y pierdo mucho tiempo agendando citas.");
  assert.equal(pelo.tipo, "web");
  for (const id of ["citas", "calendario", "clientes", "recordatorios", "panel"]) assert.ok(pelo.funciones.includes(id), id);
  const tres = recomendar("Tengo tres tiendas y quiero controlar las ventas aunque se caiga internet.");
  assert.equal(tres.modalidad, "hibrido");
  assert.equal(tres.mantenimiento, "empresarial");
  for (const id of ["pos", "inventario", "sincronizacion", "sucursales"]) assert.ok(tres.funciones.includes(id), id);
});

test("recomendar no cambia el proyecto; solo aplicar lo hace", () => {
  const p = proyecto({ guiado: true });
  const r = recomendar("", ["excel"]);
  assert.deepEqual(p.funciones, []);
  const q = aplicar(p, r);
  assert.equal(q.tipo, "empresarial");
  assert.ok(q.funciones.includes("inventario"));
  assert.equal(recomendar("xyz", []), null);
  const s = proyecto({ tipo: "escritorio", modalidad: "escritorio", respuestas: { compartir: "si" } });
  const c = calcular(s);
  assert.deepEqual(sugerencias(s, c.activas).map((x) => x.id), ["red-local"]);
  assert.ok(!c.activas.has("red-local"));
});

test("asistente de modalidad", () => {
  assert.equal(recomendarModalidad(["cualquierLugar"]).id, "online");
  assert.equal(recomendarModalidad(["sinInternet"]).id, "escritorio");
  assert.equal(recomendarModalidad(["sinInternet", "variasSedes"]).id, "hibrido");
  assert.equal(recomendarModalidad([]), null);
});

test("cambiar de modalidad quita lo que solo necesitaba la anterior", () => {
  const p = proyecto({ tipo: "empresarial", modalidad: "hibrido", funciones: ["sincronizacion", "sin-conexion", "pos"] });
  assert.deepEqual(elegirModalidad(p, "escritorio").funciones, ["pos"]);
  assert.deepEqual(elegirModalidad(p, "hibrido").funciones, p.funciones);
  assert.equal(elegirModalidad(p, "").evaluarModalidad, true);
  assert.ok(!ids(calcular(elegirModalidad(p, "online"))).includes("instalador"));
});
