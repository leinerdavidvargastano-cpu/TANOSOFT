"use client";
// CONTACTO: formulario que envía el mensaje directo a tu correo usando FormSubmit
// (un servicio gratuito que recibe los datos y te los reenvía por email).
// También puede abrir WhatsApp con el mensaje escrito.
// Corre en el navegador porque guarda lo que la persona escribe.

import { useEffect, useState } from "react";
import { CONFIG } from "@/datos/config";

const SERVICIOS = [
  "Desarrollo de páginas web",
  "Tiendas online",
  "Desarrollo frontend",
  "Desarrollo backend",
  "Bases de datos",
  "Automatización de procesos",
  "Mantenimiento y optimización",
  "Otro",
];
const PLANES = ["Básico", "Estándar", "Avanzado", "Aún no lo sé"];

// Estado inicial del formulario: un objeto con un campo por cada input
const VACIO = { nombre: "", correo: "", telefono: "", servicio: "", plan: "", mensaje: "" };

// Revisa los datos y devuelve un objeto con los errores encontrados
function validar(datos) {
  const errores = {};
  if (datos.nombre.trim().length < 2) errores.nombre = "Escribe tu nombre.";
  // Expresión regular: algo@algo.algo, sin espacios
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) errores.correo = "Escribe un correo válido.";
  if (datos.mensaje.trim().length < 10) errores.mensaje = "Cuéntanos un poco más (mínimo 10 caracteres).";
  return errores;
}

// Arma el texto que llega al correo o a WhatsApp
function armarMensaje(d) {
  const lineas = [
    `Hola TANOSOFT, soy ${d.nombre.trim()}.`,
    "",
    `Tipo de proyecto: ${d.servicio || "Sin especificar"}`,
    `Plan de interés: ${d.plan || "Sin especificar"}`,
    `Correo: ${d.correo.trim()}`,
  ];
  if (d.telefono.trim()) lineas.push(`Teléfono: ${d.telefono.trim()}`); // solo si lo escribió
  lineas.push("", d.mensaje.trim());
  return lineas.join("\n"); // "\n" = salto de línea
}

export default function Contacto() {
  const { correo, whatsapp } = CONFIG.contacto;
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  // "", "enviando", "exito", "error", "whatsapp" o "sin-config"
  const [estado, setEstado] = useState("");

  // Un solo manejador para todos los campos: usa el atributo "name" del input
  function alEscribir(evento) {
    const { name, value } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    // Si el campo tenía error y ya lo están corrigiendo, quitamos el error
    if (errores[name]) setErrores((anterior) => ({ ...anterior, [name]: undefined }));
  }

  // ----- PRESELECCIÓN -----
  // Los botones de Servicios y Planes tienen data-servicio y data-plan-interes.
  // Al hacer clic en uno, llenamos ese campo del formulario automáticamente.
  useEffect(() => {
    function alHacerClic(evento) {
      const boton = evento.target.closest("[data-servicio], [data-plan-interes]");
      if (!boton) return;
      const { servicio, planInteres } = boton.dataset;
      setDatos((anterior) => ({
        ...anterior,
        ...(servicio && { servicio }),
        ...(planInteres && { plan: planInteres }),
      }));
    }
    document.addEventListener("click", alHacerClic);
    return () => document.removeEventListener("click", alHacerClic);
  }, []);

  // ----- ENVIAR -----
  // "async": la función puede esperar (await) la respuesta del servidor sin congelar la página
  async function enviar(por, evento) {
    const encontrados = validar(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      // Lleva el foco al primer campo con error
      document.getElementById(`campo-${Object.keys(encontrados)[0]}`)?.focus();
      return;
    }

    // WhatsApp: abre el chat con el mensaje ya escrito
    if (por === "whatsapp") {
      // encodeURIComponent: convierte espacios, tildes y saltos de línea a formato de enlace
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(armarMensaje(datos))}`, "_blank", "noopener");
      setEstado("whatsapp");
      return;
    }

    if (!correo) {
      setEstado("sin-config");
      return;
    }

    // Trampa para robots (honeypot): una persona nunca ve ni llena este campo.
    // Si viene lleno, es spam: fingimos éxito y no enviamos nada.
    if (evento?.target.elements._honey?.value) {
      setEstado("exito");
      return;
    }

    setEstado("enviando");
    try {
      // fetch: envía los datos a FormSubmit, que los reenvía a tu correo
      const respuesta = await fetch(`https://formsubmit.co/ajax/${correo}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Nombre: datos.nombre.trim(),
          Correo: datos.correo.trim(),
          Teléfono: datos.telefono.trim() || "No lo escribió",
          "Tipo de proyecto": datos.servicio || "Sin especificar",
          "Plan de interés": datos.plan || "Sin especificar",
          Mensaje: datos.mensaje.trim(),
          // Opciones de FormSubmit (empiezan con _ y no salen en el correo)
          _subject: `Nuevo proyecto: ${datos.servicio || "consulta"} - ${datos.nombre.trim()}`,
          _replyto: datos.correo.trim(), // al darle "Responder", le respondes al cliente
          _template: "table",           // el correo llega como una tabla ordenada
          _captcha: "false",
        }),
      });
      const resultado = await respuesta.json();

      // FormSubmit responde success: "true" cuando el correo salió bien
      if (respuesta.ok && String(resultado.success) === "true") {
        setEstado("exito");
        setDatos(VACIO); // limpia el formulario
      } else {
        setEstado("error");
      }
    } catch {
      // Sin internet o el servicio no respondió
      setEstado("error");
    }
  }

  // Ayuda para no repetir: props comunes de cada campo
  const campo = (name) => ({
    id: `campo-${name}`,
    name,
    value: datos[name],
    onChange: alEscribir,
    "aria-invalid": Boolean(errores[name]),
    "aria-describedby": errores[name] ? `error-${name}` : undefined,
  });
  const error = (name) =>
    errores[name] && <span className="campo-error" id={`error-${name}`}>{errores[name]}</span>;

  return (
    <section className="seccion" id="contacto">
      <div className="contenedor contacto">

        {/* Columna 1: invitación y datos */}
        <div className="contacto-info revelar">
          <span className="etiqueta">Contacto</span>
          <h2>Hablemos de tu <span className="resaltado">proyecto</span></h2>
          <p>
            Cuéntanos qué necesitas y te respondemos con una propuesta clara:
            alcance, tiempos y precio. Sin compromiso.
          </p>
          <ul className="contacto-pasos">
            <li><strong>1.</strong> Nos cuentas tu idea</li>
            <li><strong>2.</strong> Te enviamos una propuesta</li>
            <li><strong>3.</strong> Construimos tu página</li>
          </ul>
          {correo && <p className="contacto-dato">✉ <a href={`mailto:${correo}`}>{correo}</a></p>}
        </div>

        {/* Columna 2: formulario.
            noValidate: desactiva los mensajes del navegador para usar los nuestros */}
        <form
          className="formulario revelar"
          style={{ "--i": 1 }}
          noValidate
          onSubmit={(evento) => {
            evento.preventDefault(); // evita que la página se recargue
            enviar("correo", evento);
          }}
        >
          <div className="campo">
            <label htmlFor="campo-nombre">Nombre *</label>
            <input type="text" autoComplete="name" placeholder="Tu nombre" {...campo("nombre")} />
            {error("nombre")}
          </div>

          <div className="campos-fila">
            <div className="campo">
              <label htmlFor="campo-correo">Correo *</label>
              <input type="email" autoComplete="email" placeholder="tu@correo.com" {...campo("correo")} />
              {error("correo")}
            </div>
            <div className="campo">
              <label htmlFor="campo-telefono">Teléfono <span>(opcional)</span></label>
              <input type="tel" autoComplete="tel" placeholder="300 000 0000" {...campo("telefono")} />
            </div>
          </div>

          <div className="campos-fila">
            <div className="campo">
              <label htmlFor="campo-servicio">Tipo de proyecto</label>
              <select {...campo("servicio")}>
                <option value="">Elige una opción</option>
                {SERVICIOS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="campo-plan">Plan de interés</label>
              <select {...campo("plan")}>
                <option value="">Elige un plan</option>
                {PLANES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="campo-mensaje">Mensaje *</label>
            <textarea rows="5" placeholder="Cuéntanos sobre tu negocio y lo que necesitas" {...campo("mensaje")} />
            {error("mensaje")}
          </div>

          {/* Honeypot: invisible para personas (lo oculta el CSS), los robots sí lo llenan */}
          <input type="text" name="_honey" className="trampa" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="formulario-botones">
            <button type="submit" className="boton" disabled={estado === "enviando"}>
              {estado === "enviando" ? "Enviando…" : "Enviar mensaje"}
            </button>
            {whatsapp && (
              <button type="button" className="boton boton-whatsapp" onClick={() => enviar("whatsapp")}>
                Enviar por WhatsApp
              </button>
            )}
          </div>

          {/* aria-live: el lector de pantalla anuncia este mensaje cuando aparece */}
          <p className="formulario-estado" aria-live="polite">
            {estado === "exito" && "✅ ¡Mensaje enviado! Te responderemos pronto a tu correo."}
            {estado === "whatsapp" && "¡Listo! Se abrió WhatsApp con tu mensaje. Solo dale “Enviar”."}
            {estado === "sin-config" && "El formulario todavía no tiene un correo configurado."}
            {estado === "error" && (
              <>
                No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos a{" "}
                <a href={`mailto:${correo}`}>{correo}</a>.
              </>
            )}
          </p>
        </form>

      </div>
    </section>
  );
}
