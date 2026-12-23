// DOCUMENTO: el PDF que descarga el cliente y el resumen para WhatsApp.
import { CONFIG } from "../../datos/config.js";
import { CONDICIONES, ESTILOS, MODALIDADES, PRECIOS_DE_EJEMPLO, VALIDEZ_DIAS } from "../../datos/cotizador.js";
import { buscarTipo, modalidadDe, pideDiseno, precioLinea, rango, pesos, textoSemanas, textoTotal } from "./precios.js";

// Ej: TS-20261223-K7QF (sin letras que se confundan con números)
export function crearCodigo(fecha) {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const azar = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => letras[n % letras.length]).join("");
  const dia = [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()].map((n) => String(n).padStart(2, "0")).join("");
  return `TS-${dia}-${azar}`;
}
const fechaLarga = (f) => f.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

export function descripcionProyecto(p) {
  const modalidad = MODALIDADES.find((m) => m.id === modalidadDe(p))?.nombre ?? "Por definir";
  const estilo = pideDiseno(p.tipo) && ESTILOS.find((e) => e.id === p.estilo)?.nombre;
  return { tipo: buscarTipo(p.tipo)?.nombre ?? "", modalidad, estilo: estilo || "" };
}

export function textoWhatsApp(p, c, cliente, codigo) {
  const d = descripcionProyecto(p);
  const extras = c.lineas.filter((l) => !l.incluido && l.id !== "base").map((l) => `- ${l.nombre}${l.cantidad > 1 ? ` (x${l.cantidad})` : ""}`);
  return [
    `Hola TANOSOFT, soy ${cliente.nombre.trim()}. Quiero una cotización formal.`,
    `Código: ${codigo}`,
    "",
    `*Proyecto:* ${d.tipo} (${d.modalidad})`,
    c.lineas[0] && c.lineas[0].nombre !== d.tipo ? `*Nivel:* ${c.lineas[0].nombre}` : "",
    d.estilo ? `*Diseño:* ${d.estilo}` : "",
    extras.length ? `*Adicionales:*\n${extras.join("\n")}` : "",
    `*Desarrollo (pago único):* ${textoTotal(c.desarrollo, c)}`,
    c.instalacion.max ? `*Instalación (pago único):* ${rango(c.instalacion)}` : "",
    c.mantenimiento ? `*${c.mantenimiento.nombre}:* ${pesos(c.mantenimiento.precio)} ${c.mantenimiento.periodo}` : "",
    c.evaluacion.length ? `*Por evaluar:* ${c.evaluacion.join(", ")}` : "",
    cliente.empresa.trim() ? `*Empresa:* ${cliente.empresa.trim()}` : "",
    cliente.ciudad.trim() ? `*Ciudad:* ${cliente.ciudad.trim()}` : "",
    cliente.fecha ? `*Fecha deseada:* ${cliente.fecha}` : "",
    cliente.presupuesto.trim() ? `*Presupuesto:* ${cliente.presupuesto.trim()}` : "",
    p.descripcion.trim() ? `*Lo que necesito:* ${p.descripcion.trim()}` : "",
  ].filter((x, i) => x || i === 2).join("\n");
}

async function cargarImagen(url) {
  const blob = await (await fetch(url)).blob();
  return new Promise((bien, mal) => {
    const lector = new FileReader();
    lector.onload = () => bien(lector.result);
    lector.onerror = mal;
    lector.readAsDataURL(blob);
  });
}

// Las fuentes del PDF no tienen emojis ni símbolos raros: se quitan para que no salgan dañados
const limpio = (t) => String(t).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\n\x20-\x7E\u00A0-\u00FF]/g, "");

const VINO = [112, 31, 54], BEIGE = [246, 239, 227], TINTA = [43, 29, 33], GRIS = [110, 98, 100], LINEA = [222, 210, 196];

export async function crearPDF({ p, c, cliente, codigo, fecha }) {
  // import() dentro de la función: la librería solo se descarga cuando alguien pide el PDF
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const ancho = doc.internal.pageSize.getWidth(), alto = doc.internal.pageSize.getHeight();
  const izq = 16, der = ancho - 16, limite = alto - 20;
  let y = 0;

  const letra = (tam, color = TINTA, estilo = "normal") => { doc.setFont("helvetica", estilo); doc.setFontSize(tam); doc.setTextColor(...color); };
  const espacio = (h) => { if (y + h > limite) { doc.addPage(); y = 18; } };
  const parrafo = (texto, x, w, tam, color, estilo) => {
    letra(tam, color, estilo);
    const alturaLinea = tam * 0.45;
    for (const l of doc.splitTextToSize(limpio(texto), w)) { espacio(alturaLinea); letra(tam, color, estilo); doc.text(l, x, y); y += alturaLinea; }
  };

  // ----- Encabezado -----
  doc.setFillColor(...VINO); doc.rect(0, 0, ancho, 36, "F");
  try { doc.addImage(await cargarImagen("/img/logo-icono.png"), "PNG", izq, 8, 20, 20); } catch { /* sin logo, el documento igual sirve */ }
  letra(17, [255, 255, 255], "bold"); doc.text("TANOSOFT", izq + 25, 17);
  letra(9, [240, 225, 215]); doc.text("Páginas web, software y automatización", izq + 25, 23);
  letra(17, [255, 255, 255], "bold"); doc.text("COTIZACIÓN", der, 16, { align: "right" });
  letra(10, [240, 225, 215]); doc.text(codigo, der, 22.5, { align: "right" });

  // ----- Quién vende y quién compra -----
  const vence = new Date(fecha); vence.setDate(vence.getDate() + VALIDEZ_DIAS);
  const d = descripcionProyecto(p);
  const mitad = ancho / 2 + 4;
  const bloque = (titulo, filas, x) => {
    let yy = 46;
    letra(9, VINO, "bold"); doc.text(titulo, x, yy); yy += 5;
    for (const fila of filas.filter(Boolean)) {
      letra(9.5); for (const l of doc.splitTextToSize(limpio(fila), mitad - izq - 10)) { doc.text(l, x, yy); yy += 4.6; }
    }
    return yy;
  };
  const a = bloque("CLIENTE", [cliente.nombre, cliente.empresa, cliente.correo, cliente.whatsapp && `WhatsApp: ${cliente.whatsapp}`, cliente.ciudad], izq);
  const b = bloque("EMITE", ["TANOSOFT", CONFIG.contacto.correo, CONFIG.contacto.whatsapp && `WhatsApp: +${CONFIG.contacto.whatsapp}`, `Fecha: ${fechaLarga(fecha)}`, `Válida hasta: ${fechaLarga(vence)}`], mitad);
  y = Math.max(a, b) + 4;

  // ----- Proyecto -----
  const datos = [["Proyecto", d.tipo], ["Modalidad", d.modalidad], ["Diseño", d.estilo || "Por definir"], ["Tiempo estimado", c.semanas ? textoSemanas(c.semanas) : "Por evaluar"]];
  doc.setFillColor(...BEIGE); doc.roundedRect(izq, y, der - izq, 16, 2, 2, "F");
  datos.forEach(([t, v], i) => {
    const x = izq + 4 + i * ((der - izq) / 4);
    letra(8, GRIS); doc.text(t, x, y + 6);
    letra(9.5, TINTA, "bold"); doc.text(doc.splitTextToSize(limpio(v), (der - izq) / 4 - 5)[0], x, y + 11.5);
  });
  y += 25;
  if (PRECIOS_DE_EJEMPLO) {
    doc.setFillColor(251, 233, 192); doc.roundedRect(izq, y - 5, der - izq, 9, 2, 2, "F");
    letra(9, TINTA, "bold"); doc.text("DEMOSTRACIÓN: tarifas de ejemplo. No constituyen una oferta comercial.", ancho / 2, y + 0.7, { align: "center" });
    y += 13;
  }

  // ----- Tablas -----
  const titulo = (t, nota) => { espacio(20); letra(11.5, VINO, "bold"); doc.text(t, izq, y); if (nota) { letra(8.5, GRIS); doc.text(nota, der, y, { align: "right" }); } y += 2.5; doc.setDrawColor(...VINO); doc.setLineWidth(0.4); doc.line(izq, y, der, y); y += 5; };
  const fila = (nombre, detalle, cantidad, valor) => {
    letra(9.5); const lineasNombre = doc.splitTextToSize(limpio(nombre), 98);
    letra(8); const lineasDetalle = detalle ? doc.splitTextToSize(limpio(detalle), 98) : [];
    const h = lineasNombre.length * 4.4 + lineasDetalle.length * 3.7 + 2.6;
    espacio(h);
    letra(9.5); doc.text(lineasNombre, izq, y);
    if (cantidad) doc.text(String(cantidad), izq + 108, y, { align: "center" });
    doc.text(limpio(valor), der, y, { align: "right" });
    if (lineasDetalle.length) { letra(8, GRIS); doc.text(lineasDetalle, izq, y + lineasNombre.length * 4.4 - 0.4); }
    y += h - 1.8; doc.setDrawColor(...LINEA); doc.setLineWidth(0.2); doc.line(izq, y - 1.6, der, y - 1.6); y += 3;
  };
  const total = (texto, valor) => { espacio(12); doc.setFillColor(...BEIGE); doc.rect(izq, y - 3, der - izq, 9, "F"); letra(10.5, VINO, "bold"); doc.text(texto, izq + 3, y + 3); doc.text(limpio(valor), der - 3, y + 3, { align: "right" }); y += 14; };

  titulo("Desarrollo", "Pago único");
  for (const l of c.lineas.filter((x) => x.cobro === "desarrollo" && !x.incluido)) fila(l.nombre, l.motivo, l.cantidad, precioLinea(l));
  const incluidos = c.lineas.filter((l) => l.incluido);
  if (incluidos.length) fila("Incluido en el precio base", incluidos.map((l) => l.nombre).join(" · "), "", "Incluido");
  total("Total desarrollo", textoTotal(c.desarrollo, c));

  if (c.instalacion.max) {
    titulo("Instalación y configuración", "Pago único");
    for (const l of c.lineas.filter((x) => x.cobro === "instalacion")) fila(l.nombre, "Por equipo", l.cantidad, precioLinea(l));
    total("Total instalación", rango(c.instalacion));
  }
  if (c.mantenimiento || c.recurrentes.length || c.externos.length) {
    titulo("Pagos periódicos", "No se suman al desarrollo");
    if (c.mantenimiento) fila(c.mantenimiento.nombre, "", "", `${pesos(c.mantenimiento.precio)} ${c.mantenimiento.periodo}`);
    for (const r of c.recurrentes) fila(r.nombre, "Lo cobra el proveedor. Valor aproximado.", "", `${rango(r)} ${r.periodo}`);
    for (const e of c.externos) fila(e, "Lo cobra el proveedor.", "", "Según consumo");
    y += 5;
  }
  if (c.evaluacion.length) {
    titulo("Requiere evaluación técnica", "Sin precio todavía");
    parrafo(c.evaluacion.join(" · "), izq, der - izq, 9.5); y += 6;
  }
  if (p.descripcion.trim()) { titulo("Lo que nos contaste"); parrafo(p.descripcion.trim(), izq, der - izq, 9.5); y += 6; }

  titulo("Condiciones");
  for (const t of CONDICIONES) { parrafo(`- ${t}`, izq, der - izq, 8.5, GRIS); y += 1; }
  y += 2;
  parrafo("Este documento es una cotización. No es una factura de venta ni una factura electrónica, y no tiene validez tributaria.", izq, der - izq, 9, TINTA, "bold");

  // ----- Pie en todas las páginas -----
  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i); letra(8, GRIS);
    doc.text(`${codigo} · tanosoft.onrender.com`, izq, alto - 9);
    doc.text(`Página ${i} de ${paginas}`, der, alto - 9, { align: "right" });
  }
  return doc;
}
