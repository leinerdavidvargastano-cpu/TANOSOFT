"use client";
// COTIZADOR: muestra las etapas una por una y mantiene el resumen al día.
// No envía ni guarda cotizaciones: todo pasa en el navegador del cliente. El avance queda en
// su propio dispositivo (localStorage) para seguir después; sus datos personales, no.
import { useEffect, useMemo, useRef, useState } from "react";
import { CONFIG } from "@/datos/config";
import { ERROR_WHATSAPP, esWhatsApp, formatearTelefono } from "@/lib/telefono";
import { PRECIOS_DE_EJEMPLO } from "@/datos/cotizador";
import { INICIAL, agregarFuncion, calcular, etapasDe, faltaEn, quitarFuncion, textoTotal } from "@/lib/cotizador/precios";
import { crearCodigo, crearPDF, textoWhatsApp } from "@/lib/cotizador/documento";
import { EtapaDiseno, EtapaFunciones, EtapaInfra, EtapaMantenimiento, EtapaModalidad, EtapaNivel, EtapaProblema, EtapaSecciones, EtapaTipo } from "./Etapas";
import Resumen from "./Resumen";

const CLAVE = "tanosoft-cotizador-1"; // si cambia la forma de los datos, sube el número
const PANTALLAS = {
  tipo: [EtapaTipo, "¿Qué quieres desarrollar?"],
  modalidad: [EtapaModalidad, "¿Dónde quieres utilizar tu software?"],
  nivel: [EtapaNivel, "¿Cómo quieres que funcione tu página?"],
  secciones: [EtapaSecciones, "¿Qué secciones tendrá?"],
  funciones: [EtapaFunciones, "¿Qué debe poder hacer?"],
  problema: [EtapaProblema, "¿Qué problema quieres solucionar?"],
  diseno: [EtapaDiseno, "¿Qué estilo te gusta?"],
  mantenimiento: [EtapaMantenimiento, "¿Quieres que TanoSoft mantenga tu proyecto funcionando?"],
  infra: [EtapaInfra, "¿Qué servicios necesita para funcionar?"],
};
const CLIENTE = { nombre: "", empresa: "", correo: "", whatsapp: "", ciudad: "", presupuesto: "", fecha: "" };

export default function Cotizador() {
  const [p, setP] = useState(INICIAL);
  const [etapa, setEtapa] = useState("tipo");
  const [cargado, setCargado] = useState(false);
  const [aviso, setAviso] = useState("");
  const titulo = useRef(null);

  // ----- CONTINUAR DONDE IBA -----
  useEffect(() => {
    const espera = setTimeout(() => {
      try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE));
        if (guardado?.p) {
          const proyecto = { ...INICIAL, ...guardado.p };
          setP(proyecto);
          if (etapasDe(proyecto).some((e) => e.id === guardado.etapa)) setEtapa(guardado.etapa);
        }
      } catch {} // sin localStorage o dato dañado: empieza de cero
      setCargado(true);
    });
    return () => clearTimeout(espera);
  }, []);
  useEffect(() => {
    if (!cargado) return;
    try { localStorage.setItem(CLAVE, JSON.stringify({ p, etapa })); } catch {}
  }, [p, etapa, cargado]);

  const c = useMemo(() => calcular(p), [p]);
  const etapas = etapasDe(p);
  const indice = Math.max(0, etapas.findIndex((e) => e.id === etapa));
  const actual = etapas[indice].id;
  // Se puede saltar a cualquier etapa mientras las anteriores estén completas
  const hasta = etapas.findIndex((e) => faltaEn(e.id, p));
  const alcanzable = hasta === -1 ? etapas.length - 1 : hasta;

  const cambiar = (cambios) => { setAviso(""); setP((x) => ({ ...x, ...cambios })); };
  function aplicarCambio({ proyecto, aviso: texto }) { setP(proyecto); setAviso(texto); }
  const alternar = (id) => aplicarCambio(p.funciones.includes(id) ? quitarFuncion(p, id) : agregarFuncion(p, id));
  function alQuitar(linea) {
    if (linea.quitar === "funcion") aplicarCambio(quitarFuncion(p, linea.id));
    if (linea.quitar === "paginas") cambiar({ paginasExtra: 0 });
    if (linea.quitar === "estilo") cambiar({ estilo: "" });
    if (linea.quitar === "contenido") cambiar({ marca: { ...p.marca, contenido: "no" } });
  }
  function irA(id) {
    setAviso("");
    setEtapa(id);
    // Sube al comienzo de la etapa y le avisa al lector de pantalla
    requestAnimationFrame(() => { titulo.current?.focus({ preventScroll: true }); titulo.current?.scrollIntoView({ block: "start" }); });
  }
  function siguiente() {
    const falta = faltaEn(actual, p);
    if (falta) return setAviso(falta);
    irA(etapas[indice + 1].id);
  }
  function reiniciar() {
    if (!window.confirm("¿Borrar lo que elegiste y empezar de nuevo?")) return;
    setP(INICIAL);
    irA("tipo");
  }

  const [Pantalla, pregunta] = PANTALLAS[actual] ?? [null, "Tu cotización"];
  return (
    <div className="cot-columnas">
      <div className="cot-principal">
        <ol className="cot-progreso" aria-label="Etapas">
          {etapas.map((e, i) => (
            <li key={e.id} className={i < indice ? "hecha" : i === indice ? "actual" : ""}>
              <button type="button" disabled={i > alcanzable} aria-current={i === indice ? "step" : undefined} onClick={() => irA(e.id)}>{e.nombre}</button>
            </li>
          ))}
        </ol>
        <p className="cot-suave">Etapa {indice + 1} de {etapas.length}: {etapas[indice].nombre}</p>
        <h2 ref={titulo} tabIndex={-1}>{pregunta}</h2>

        {/* key: al cambiar de etapa se dibuja de nuevo y entra con su animación */}
        <div key={actual} className="cot-etapa">
          {Pantalla ? <Pantalla p={p} c={c} cambiar={cambiar} alternar={alternar} irA={irA} /> : <Final p={p} c={c} irA={irA} />}
        </div>

        <p className={`cot-aviso ${aviso ? "visible" : ""}`} role="status">{aviso}</p>
        <div className="cot-navegar">
          {indice > 0 && <button type="button" className="cot-boton2" onClick={() => irA(etapas[indice - 1].id)}>← Atrás</button>}
          {indice > 0 && <button type="button" className="cot-enlace" onClick={reiniciar}>Empezar de nuevo</button>}
          {indice < etapas.length - 1 && <button type="button" className="boton" onClick={siguiente}>Continuar →</button>}
        </div>
      </div>

      <aside className="cot-lateral" aria-label="Resumen del proyecto">
        <h2>Tu proyecto</h2>
        <Resumen p={p} c={c} alQuitar={alQuitar} />
      </aside>
      <details className="cot-movil">
        <summary><span>Tu proyecto</span><strong>{c.lineas.length ? textoTotal(c.desarrollo, c) : "Sin elegir"}</strong></summary>
        <div><Resumen p={p} c={c} alQuitar={alQuitar} /></div>
      </details>
    </div>
  );
}

// ----- ÚLTIMA ETAPA: datos del cliente, PDF y WhatsApp -----
function Final({ p, c, irA }) {
  const [cliente, setCliente] = useState(CLIENTE);
  const [errores, setErrores] = useState({});
  const [estado, setEstado] = useState("");
  const emision = useRef(null); // código y fecha: iguales en el PDF y en WhatsApp

  function preparar() {
    const e = {};
    if (cliente.nombre.trim().length < 2) e.nombre = "Escribe tu nombre.";
    if (cliente.whatsapp && !esWhatsApp(cliente.whatsapp)) e.whatsapp = ERROR_WHATSAPP;
    if (cliente.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo.trim())) e.correo = "Revisa el correo.";
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) { document.getElementById(`cot-${primero}`)?.focus(); return null; }
    if (!emision.current) { const fecha = new Date(); emision.current = { fecha, codigo: crearCodigo(fecha) }; }
    return emision.current;
  }
  async function descargar() {
    const datos = preparar();
    if (!datos) return;
    setEstado("creando");
    try {
      const doc = await crearPDF({ p, c, cliente, ...datos });
      doc.save(`Cotizacion-TANOSOFT-${datos.codigo}.pdf`);
      setEstado("listo");
    } catch (error) {
      console.error("PDF:", error);
      setEstado("error");
    }
  }
  function whatsapp() {
    const datos = preparar();
    if (!datos) return;
    window.open(`https://wa.me/${CONFIG.contacto.whatsapp}?text=${encodeURIComponent(textoWhatsApp(p, c, cliente, datos.codigo))}`, "_blank", "noopener");
  }

  const campo = (id, texto, resto = {}) => (
    <label className="cot-campo">{texto}
      <input id={`cot-${id}`} type="text" maxLength={100} value={cliente[id]} aria-invalid={Boolean(errores[id])}
        onChange={(e) => { setCliente({ ...cliente, [id]: id === "whatsapp" ? formatearTelefono(e.target.value) : e.target.value }); setErrores({ ...errores, [id]: undefined }); }} {...resto} />
      {errores[id] && <span className="cot-error">{errores[id]}</span>}
    </label>
  );
  return (
    <>
      <p className="cot-suave">Escribe tu nombre para ponerlo en el documento. Lo demás es opcional. No guardamos tus datos: solo nos llegan si tú los envías por WhatsApp.</p>
      <div className="cot-panel cot-formulario">
        {campo("nombre", "Nombre *", { autoComplete: "name" })}
        {campo("empresa", "Empresa", { autoComplete: "organization" })}
        {campo("correo", "Correo", { type: "email", autoComplete: "email" })}
        {campo("whatsapp", "WhatsApp", { type: "tel", autoComplete: "tel" })}
        {campo("ciudad", "Ciudad", { autoComplete: "address-level2" })}
        {campo("presupuesto", "Presupuesto aproximado", { placeholder: "Ej: 2 millones" })}
        {campo("fecha", "¿Para cuándo lo quieres?", { type: "date" })}
      </div>
      <p>¿Quieres contarnos algo más? <button type="button" className="cot-enlace" onClick={() => irA("problema")}>Editar la descripción del proyecto</button></p>
      {PRECIOS_DE_EJEMPLO && <p className="cot-nota"><strong>Versión de demostración:</strong> las tarifas son de ejemplo y no son una oferta comercial.</p>}
      <div className="cot-acciones">
        <button type="button" className="boton" onClick={descargar} disabled={estado === "creando"}>{estado === "creando" ? "Creando PDF…" : "Descargar cotización en PDF"}</button>
        {CONFIG.contacto.whatsapp && <button type="button" className="boton boton-whatsapp" onClick={whatsapp}>Pedir cotización formal por WhatsApp</button>}
      </div>
      <p role="status">
        {estado === "listo" && "Tu PDF se descargó. Búscalo en la carpeta de descargas."}
        {estado === "error" && "No se pudo crear el PDF. Revisa tu conexión e inténtalo de nuevo."}
      </p>
    </>
  );
}
