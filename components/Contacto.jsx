"use client";
// CONTACTO: formulario que envía el mensaje directo a tu correo usando Web3Forms
// (un servicio gratuito que recibe los datos y te los reenvía por email).
// También puede abrir WhatsApp con el mensaje escrito.
// Corre en el navegador porque guarda lo que la persona escribe.

import { useEffect, useState } from "react";
import { CONFIG } from "@/datos/config";
import { esTelefono, formatearTelefono } from "@/lib/telefono";
import Palabras from "./Palabras";

const SERVICIOS = [
  "Desarrollo de páginas web",
  "Tiendas online",
  "Diseño que atrae clientes",
  "Sistemas para tu negocio",
  "Control de clientes e inventario",
  "Tareas que se hacen solas",
  "Mantenimiento de tu página",
  "Otro",
];

// Estado inicial del formulario: un objeto con un campo por cada input
const VACIO = { nombre: "", correo: "", telefono: "", servicio: "", mensaje: "" };

// Revisa los datos y devuelve un objeto con los errores encontrados
function validar(datos) {
  const errores = {};
  if (datos.nombre.trim().length < 2) errores.nombre = "Escribe tu nombre.";
  // Expresión regular: algo@algo.algo, sin espacios
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) errores.correo = "Escribe un correo válido.";
  // Es opcional, pero si lo escriben debe servir para llamar
  if (datos.telefono && !esTelefono(datos.telefono)) errores.telefono = "Revisa el teléfono: son 10 números. Si es de otro país, empieza con +.";
  if (datos.mensaje.trim().length < 10) errores.mensaje = "Cuéntanos un poco más (mínimo 10 caracteres).";
  return errores;
}

// Si el servicio no responde en este tiempo, mostramos error (nunca se queda colgado)
const TIEMPO_LIMITE = 15000; // 15 segundos

// Arma el texto que llega al correo o a WhatsApp
function armarMensaje(d) {
  const lineas = [
    `Hola TANOSOFT, soy ${d.nombre.trim()}.`,
    "",
    `Tipo de proyecto: ${d.servicio || "Sin especificar"}`,
    `Correo: ${d.correo.trim()}`,
  ];
  if (d.telefono.trim()) lineas.push(`Teléfono: ${d.telefono.trim()}`); // solo si lo escribió
  lineas.push("", d.mensaje.trim());
  return lineas.join("\n"); // "\n" = salto de línea
}

// ----- LOS DOS CAMINOS DEL CORREO -----
// Cada función devuelve true si el correo salió bien. "signal" permite cancelar el envío.

// EmailJS: manda el correo con el diseño de correo/plantilla-correo.html
async function enviarConDiseno(d, emailjs, signal) {
  const respuesta = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      service_id: emailjs.servicio,
      template_id: emailjs.plantilla,
      user_id: emailjs.llavePublica,
      // Los nombres deben ser iguales a los que van entre llaves en la plantilla
      template_params: {
        nombre: d.nombre.trim(),
        correo: d.correo.trim(),
        telefono: d.telefono.trim() || "No lo escribió",
        servicio: d.servicio || "Sin especificar",
        mensaje: d.mensaje.trim(),
      },
    }),
  });
  if (!respuesta.ok) console.error("EmailJS:", await respuesta.text());
  return respuesta.ok;
}

// Web3Forms: correo sencillo, sin diseño
async function enviarSencillo(d, llave, signal) {
  const respuesta = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    signal,
    body: JSON.stringify({
      access_key: llave,         // tu llave: le dice a Web3Forms a qué correo enviar
      subject: `Nuevo proyecto: ${d.servicio || "consulta"} - ${d.nombre.trim()}`,
      from_name: "Página web TANOSOFT",
      replyto: d.correo.trim(),  // al darle "Responder", le respondes al cliente
      // Estos campos salen en el correo tal cual:
      Nombre: d.nombre.trim(),
      Correo: d.correo.trim(),
      Teléfono: d.telefono.trim() || "No lo escribió",
      "Tipo de proyecto": d.servicio || "Sin especificar",
      Mensaje: d.mensaje.trim(),
    }),
  });
  const resultado = await respuesta.json();
  if (!resultado.success) console.error("Web3Forms:", resultado.message);
  return Boolean(resultado.success);
}

export default function Contacto() {
  const { correo, whatsapp, web3formsKey, emailjs } = CONFIG.contacto;
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  // "", "enviando", "exito", "error", "whatsapp" o "sin-config"
  const [estado, setEstado] = useState("");

  // Un solo manejador para todos los campos: usa el atributo "name" del input
  function alEscribir(evento) {
    const { name, value } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: name === "telefono" ? formatearTelefono(value) : value }));
    // Si el campo tenía error y ya lo están corrigiendo, quitamos el error
    if (errores[name]) setErrores((anterior) => ({ ...anterior, [name]: undefined }));
  }

  // ----- PRESELECCIÓN -----
  // Los botones de Servicios tienen data-servicio.
  // Al hacer clic en uno, llenamos ese campo del formulario automáticamente.
  useEffect(() => {
    function alHacerClic(evento) {
      const boton = evento.target.closest("[data-servicio]");
      if (!boton) return;
      const { servicio } = boton.dataset;
      setDatos((anterior) => ({ ...anterior, servicio }));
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

    const conDiseno = emailjs.servicio && emailjs.plantilla && emailjs.llavePublica;
    if (!conDiseno && !web3formsKey) {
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

    // AbortController: permite cancelar el fetch si tarda más de TIEMPO_LIMITE
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), TIEMPO_LIMITE);

    try {
      // Primero el correo con diseño; si EmailJS lo rechaza (por ejemplo, se acabó
      // el cupo del mes), sale el sencillo para no perder el mensaje.
      let enviado = false;
      if (conDiseno) enviado = await enviarConDiseno(datos, emailjs, control.signal);
      if (!enviado && web3formsKey) enviado = await enviarSencillo(datos, web3formsKey, control.signal);

      setEstado(enviado ? "exito" : "error");
      if (enviado) setDatos(VACIO); // limpia el formulario
    } catch {
      // Sin internet, el servicio no respondió o se pasó del tiempo límite
      setEstado("error");
    } finally {
      // finally: se ejecuta siempre, haya salido bien o mal
      clearTimeout(temporizador);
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
          <h2><Palabras texto="Hablemos de tu" /> <span className="resaltado signo-funcion"><Palabras texto="proyecto" desde={3} /></span></h2>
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
              {error("telefono")}
            </div>
          </div>

          <div className="campo">
            <label htmlFor="campo-servicio">Tipo de proyecto</label>
            <select {...campo("servicio")}>
              <option value="">Elige una opción</option>
              {SERVICIOS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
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
            {estado === "sin-config" && (
              <>
                El formulario aún no está activado. Mientras tanto, escríbenos a{" "}
                <a href={`mailto:${correo}`}>{correo}</a>.
              </>
            )}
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
