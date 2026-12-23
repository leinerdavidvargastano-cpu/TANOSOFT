"use client";
// ASISTENTE VIRTUAL: el chat de Tanix. Vive en su propia página: /asistente
// - Tiene respuestas rápidas (servicios, precios, tiempos...).
// - El personaje grande de al lado cambia de pose según lo que responde.
// No usa inteligencia artificial ni servidor: las respuestas están escritas aquí.
// Las poses son imágenes en public/img/asistente/ (una por archivo).

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CONFIG } from "@/datos/config";

const NOMBRE = CONFIG.asistente?.nombre || "Tanix";
const pose = (nombre) => `/img/asistente/${nombre}.webp`;

// Botones de respuesta rápida que se muestran debajo del chat
const SUGERENCIAS = [
  { texto: "¿Qué servicios ofrecen?", tema: "servicios" },
  { texto: "¿Cuánto cuesta?", tema: "precios" },
  { texto: "¿Cuánto tarda mi página?", tema: "tiempos" },
  { texto: "Ver proyectos", tema: "proyectos" },
  { texto: "Quiero cotizar", tema: "cotizar" },
  { texto: "¿Quiénes son?", tema: "nosotros" },
];

// Quita tildes y pasa a minúsculas: "Páginas" -> "paginas"
const normalizar = (texto) => texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Palabras clave de cada tema. El primer tema que coincida gana (el orden importa).
const PALABRAS = [
  ["saludo", ["hola", "buenas", "buenos dias", "buenas tardes", "hey", "que tal"]],
  ["gracias", ["gracias", "genial", "perfecto", "excelente", "chevere", "bacano"]],
  ["tienda", ["tienda", "ecommerce", "e-commerce", "vender", "ventas", "producto"]],
  ["cotizar", ["cotiz", "contrat", "comenzar", "empezar", "quiero una", "quiero un", "necesito una", "necesito un"]],
  ["precios", ["plan", "precio", "cuesta", "cuanto vale", "valor", "costo", "tarifa", "pagar"]],
  ["tiempos", ["tiempo", "tarda", "demora", "dias", "entrega", "rapido", "cuando"]],
  ["proyectos", ["proyecto", "portafolio", "trabajos", "ejemplo", "clientes", "hecho"]],
  ["servicios", ["servicio", "hacen", "ofrecen", "pagina", "web", "sitio", "landing", "backend", "frontend", "base de datos", "automatiz"]],
  ["hosting", ["dominio", "hosting", "servidor", "alojamiento"]],
  ["mantenimiento", ["mantenimiento", "soporte", "actualiz", "arreglar", "error"]],
  ["contacto", ["contacto", "correo", "email", "whatsapp", "telefono", "llamar", "escribir"]],
  ["nosotros", ["quien", "quienes", "tanosoft", "empresa", "leiner", "ustedes"]],
  ["tecnologias", ["tecnolog", "react", "next", "node", "html", "css", "javascript", "lenguaje"]],
];

// Construye la respuesta de cada tema.
// Cada respuesta: pose (imagen), texto y, opcional, un botón que lleva a una sección de la portada.
function responder(tema) {
  const { correo, whatsapp } = CONFIG.contacto;

  switch (tema) {
    case "saludo":
      return { pose: "presentando", texto: `¡Hola! Soy ${NOMBRE}, el asistente de TANOSOFT. ¿En qué te ayudo hoy?` };
    case "gracias":
      return { pose: "celebrando", texto: "¡Con mucho gusto! Si quieres arrancar tu proyecto, estoy aquí. 🚀" };
    case "servicios":
      return {
        pose: "laptop",
        texto:
          "Hacemos páginas web, tiendas online, frontend, backend, bases de datos, automatización de procesos y mantenimiento de sitios.",
        accion: { texto: "Ver servicios", href: "/#servicios" },
      };
    case "tienda":
      return {
        pose: "idea",
        texto: "¡Sí hacemos tiendas online! Para mostrar tus productos y vender por internet. Cuéntanos qué vendes y te armamos una propuesta.",
        accion: { texto: "Cotizar mi tienda", href: "/#contacto", servicio: "Tiendas online" },
      };
    case "precios":
      return {
        pose: "cartel",
        texto: "El precio depende de lo que necesite tu proyecto. Cuéntanos tu idea y te enviamos una propuesta clara, sin compromiso.",
        accion: { texto: "Calcular el precio", href: "/cotizador" },
      };
    case "tiempos":
      return {
        pose: "cafe",
        texto: "Depende del tamaño del proyecto. Te confirmamos la fecha exacta de entrega en la propuesta.",
        accion: { texto: "Pedir propuesta", href: "/#contacto" },
      };
    case "hosting":
      return {
        pose: "pensando",
        texto: "Te ayudamos a elegir y contratar el dominio y el hosting que mejor le sirvan a tu proyecto.",
      };
    case "mantenimiento":
      return {
        pose: "pulgar-arriba",
        texto: "Hacemos mantenimiento, y también arreglamos y mejoramos sitios que ya existen.",
        accion: { texto: "Pedir mantenimiento", href: "/#contacto", servicio: "Mantenimiento y optimización" },
      };
    case "proyectos":
      return {
        pose: "senalando",
        texto: `Ya hemos hecho ${CONFIG.proyectos.length} proyectos, como ${CONFIG.proyectos.slice(0, 2).map((p) => p.nombre).join(" y ")}. ¡Échales un vistazo!`,
        accion: { texto: "Ver proyectos", href: "/#proyectos" },
      };
    case "cotizar":
      return {
        pose: "megafono",
        texto: "¡Vamos con toda! Llena el formulario con tu idea y te enviamos una propuesta clara: alcance, tiempos y precio. Sin compromiso.",
        accion: { texto: "Ir al formulario", href: "/#contacto" },
      };
    case "contacto":
      return {
        pose: "contigo",
        texto: [
          "Puedes escribirnos por el formulario de contacto",
          correo && `o al correo ${correo}`,
          whatsapp && "o por WhatsApp",
        ].filter(Boolean).join(" ") + ".",
        accion: { texto: "Ir a contacto", href: "/#contacto" },
      };
    case "nosotros":
      return {
        pose: "brazos-cruzados",
        texto: `TANOSOFT es un estudio de desarrollo creado por ${CONFIG.sobreMi.nombre}. Convertimos ideas en páginas y sistemas web modernos, rápidos y funcionales.`,
        accion: { texto: "Conocer más", href: "/#sobre-mi" },
      };
    case "tecnologias":
      return {
        pose: "jugando",
        texto: "Trabajamos con HTML, CSS, JavaScript, React, Next.js, Node.js, Express y PostgreSQL. Elegimos según lo que necesite tu proyecto.",
        accion: { texto: "Ver tecnologías", href: "/#tecnologias" },
      };
    default:
      return {
        pose: "duda",
        texto: "Mmm, esa no me la sé todavía. 🤔 Prueba con una de las opciones de abajo o escríbenos y te respondemos personalmente.",
        accion: { texto: "Escribirnos", href: "/#contacto" },
      };
  }
}

// Busca el tema según lo que escribió la persona.
// Si dice "hola, ¿cuánto cuesta?" preferimos responder la pregunta y no solo el saludo.
function adivinarTema(texto) {
  const t = normalizar(texto);
  const temas = PALABRAS.filter(([, palabras]) => palabras.some((p) => t.includes(p))).map(([tema]) => tema);
  const importantes = temas.filter((tema) => tema !== "saludo" && tema !== "gracias");
  return importantes[0] || temas[0] || "desconocido";
}

const BIENVENIDA = {
  de: "asistente",
  pose: "presentando",
  texto: `¡Hola! Soy ${NOMBRE}, el asistente virtual de TANOSOFT. 😎 Pregúntame por servicios, precios o tiempos de entrega.`,
};

export default function Asistente() {
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false); // "Tanix está escribiendo…"

  const lista = useRef(null);
  const temporizador = useRef(null);

  // ----- BAJAR AL ÚLTIMO MENSAJE -----
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, escribiendo]);

  // Limpia el temporizador si el componente desaparece
  useEffect(() => () => clearTimeout(temporizador.current), []);

  // Agrega la pregunta de la persona y, tras una pausa corta, la respuesta
  function preguntar(pregunta, tema) {
    if (!pregunta.trim() || escribiendo) return;
    setMensajes((m) => [...m, { de: "persona", texto: pregunta.trim() }]);
    setTexto("");
    setEscribiendo(true);
    temporizador.current = setTimeout(() => {
      setMensajes((m) => [...m, { de: "asistente", ...responder(tema || adivinarTema(pregunta)) }]);
      setEscribiendo(false);
    }, 650);
  }

  // Botón de acción: el enlace lleva a la portada. Si aplica, deja guardado el servicio
  // para que Contacto.jsx lo elija en el formulario.
  function guardarServicio(accion) {
    if (!accion.servicio) return;
    try {
      sessionStorage.setItem("servicio-interes", accion.servicio);
    } catch {}
  }

  const ultimaPose = [...mensajes].reverse().find((m) => m.de === "asistente")?.pose || "presentando";

  return (
    <div className="asistente">
      {/* key: al cambiar de pose React crea una imagen nueva y se repite la animación de entrada */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={ultimaPose} src={pose(ultimaPose)} alt="" className="asistente-personaje" width="360" height="360" />

      <section className="asistente-panel" aria-label={`Chat con ${NOMBRE}, asistente virtual`}>
        <div className="asistente-cabecera">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pose(ultimaPose)} alt="" className="asistente-cara" width="56" height="56" />
          <div>
            <strong>{NOMBRE}</strong>
            <span className="asistente-estado">Asistente virtual · en línea</span>
          </div>
        </div>

        {/* aria-live: el lector de pantalla lee cada mensaje nuevo */}
        <ol className="asistente-mensajes" ref={lista} aria-live="polite">
          {mensajes.map((m, i) => (
            <li key={i} className={`mensaje mensaje-${m.de}`}>
              {m.de === "asistente" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pose(m.pose)} alt="" className="mensaje-pose" width="64" height="64" loading="lazy" />
              )}
              <div className="mensaje-burbuja">
                <p>{m.texto}</p>
                {m.accion && (
                  <Link href={m.accion.href} className="mensaje-accion" onClick={() => guardarServicio(m.accion)}>
                    {m.accion.texto} →
                  </Link>
                )}
              </div>
            </li>
          ))}
          {escribiendo && (
            <li className="mensaje mensaje-asistente">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pose("pensando")} alt="" className="mensaje-pose" width="64" height="64" />
              <div className="mensaje-burbuja escribiendo" aria-label={`${NOMBRE} está escribiendo`}>
                <span></span><span></span><span></span>
              </div>
            </li>
          )}
        </ol>

        <div className="asistente-sugerencias">
          {SUGERENCIAS.map((s) => (
            <button key={s.tema} type="button" onClick={() => preguntar(s.texto, s.tema)} disabled={escribiendo}>
              {s.texto}
            </button>
          ))}
        </div>

        <form
          className="asistente-formulario"
          onSubmit={(e) => { e.preventDefault(); preguntar(texto); }}
        >
          <label htmlFor="asistente-campo" className="solo-lector">Escribe tu pregunta</label>
          <input
            id="asistente-campo"
            type="text"
            autoComplete="off"
            placeholder="Escribe tu pregunta…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={200}
          />
          <button type="submit" aria-label="Enviar pregunta" disabled={!texto.trim() || escribiendo}>➤</button>
        </form>
      </section>
    </div>
  );
}
