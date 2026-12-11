"use client";
// ASISTENTE VIRTUAL: el personaje de TANOSOFT flotando en la esquina.
// - Cambia de pose según la sección que se está viendo.
// - Al tocarlo abre un chat con respuestas rápidas (servicios, planes, tiempos...).
// No usa inteligencia artificial ni servidor: las respuestas están escritas aquí
// y los precios y plazos se leen de datos/config.js, así siempre coinciden con la página.
// Las poses son imágenes en public/img/asistente/ (una por archivo).

import { useEffect, useRef, useState } from "react";
import { CONFIG } from "@/datos/config";

const NOMBRE = CONFIG.asistente?.nombre || "Tanix";
const pose = (nombre) => `/img/asistente/${nombre}.webp`;

// Pose del botón flotante según la sección visible (id de la sección -> pose)
const POSE_POR_SECCION = {
  inicio: "presentando",
  servicios: "laptop",
  planes: "cartel",
  proyectos: "senalando",
  "sobre-mi": "guino",
  tecnologias: "jugando",
  contacto: "contigo",
};

// Botones de respuesta rápida que se muestran debajo del chat
const SUGERENCIAS = [
  { texto: "¿Qué servicios ofrecen?", tema: "servicios" },
  { texto: "Planes y precios", tema: "planes" },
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
  ["planes", ["plan", "precio", "cuesta", "cuanto vale", "valor", "costo", "tarifa", "pagar"]],
  ["tiempos", ["tiempo", "tarda", "demora", "dias", "entrega", "rapido", "cuando"]],
  ["proyectos", ["proyecto", "portafolio", "trabajos", "ejemplo", "clientes", "hecho"]],
  ["servicios", ["servicio", "hacen", "ofrecen", "pagina", "web", "sitio", "landing", "backend", "frontend", "base de datos", "automatiz"]],
  ["hosting", ["dominio", "hosting", "servidor", "alojamiento"]],
  ["mantenimiento", ["mantenimiento", "soporte", "actualiz", "arreglar", "error"]],
  ["contacto", ["contacto", "correo", "email", "whatsapp", "telefono", "llamar", "escribir"]],
  ["nosotros", ["quien", "quienes", "tanosoft", "empresa", "leiner", "ustedes"]],
  ["tecnologias", ["tecnolog", "react", "next", "node", "html", "css", "javascript", "lenguaje"]],
];

// Nombres de los planes que tienen un campo en "si" en config.js.
// Ej: planesCon("mantenimiento") -> "Estándar y Avanzado"
const NOMBRES_PLANES = { basico: "Básico", estandar: "Estándar", avanzado: "Avanzado" };
function planesCon(campo) {
  const nombres = Object.entries(CONFIG.planes)
    .filter(([, plan]) => plan[campo] === "si")
    .map(([id]) => NOMBRES_PLANES[id] || id);
  if (nombres.length === 0) return "";
  return nombres.length === 1 ? `el plan ${nombres[0]}` : `los planes ${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

// Construye la respuesta de cada tema.
// Cada respuesta: pose (imagen), texto y, opcional, un botón que lleva a una sección.
function responder(tema) {
  const { basico, estandar, avanzado } = CONFIG.planes;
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
        accion: { texto: "Ver servicios", href: "#servicios" },
      };
    case "tienda":
      return {
        pose: "idea",
        texto: "¡Sí hacemos tiendas online! Para mostrar tus productos y vender por internet. Cuéntanos qué vendes y te armamos una propuesta.",
        accion: { texto: "Cotizar mi tienda", href: "#contacto", servicio: "Tiendas online" },
      };
    case "planes":
      return {
        pose: "cartel",
        texto: `Tenemos 3 planes: Básico ${basico.precio || "(precio a convenir)"}, Estándar ${estandar.precio || "(precio a convenir)"} y Avanzado ${avanzado.precio || "(precio a convenir)"}. El Estándar es el más elegido.`,
        accion: { texto: "Comparar planes", href: "#planes" },
      };
    case "tiempos":
      return {
        pose: "cafe",
        texto: `Depende del plan: Básico ${basico.plazo || "a convenir"}, Estándar ${estandar.plazo || "a convenir"} y Avanzado ${avanzado.plazo || "a convenir"}. Te confirmamos la fecha exacta en la propuesta.`,
      };
    case "hosting":
      return {
        pose: "pensando",
        texto: planesCon("dominioHosting")
          ? `El dominio y el hosting vienen incluidos en ${planesCon("dominioHosting")}. En los demás te ayudamos a contratarlos aparte.`
          : "Te ayudamos a elegir y contratar el dominio y el hosting que mejor le sirvan a tu proyecto.",
        accion: { texto: "Ver planes", href: "#planes" },
      };
    case "mantenimiento":
      return {
        pose: "pulgar-arriba",
        texto: `${planesCon("mantenimiento") ? `El mantenimiento viene incluido en ${planesCon("mantenimiento")}. ` : ""}También arreglamos y mejoramos sitios que ya existen.`,
        accion: { texto: "Pedir mantenimiento", href: "#contacto", servicio: "Mantenimiento y optimización" },
      };
    case "proyectos":
      return {
        pose: "senalando",
        texto: `Ya hemos hecho ${CONFIG.proyectos.length} proyectos, como ${CONFIG.proyectos.slice(0, 2).map((p) => p.nombre).join(" y ")}. ¡Échales un vistazo!`,
        accion: { texto: "Ver proyectos", href: "#proyectos" },
      };
    case "cotizar":
      return {
        pose: "megafono",
        texto: "¡Vamos con toda! Llena el formulario con tu idea y te enviamos una propuesta clara: alcance, tiempos y precio. Sin compromiso.",
        accion: { texto: "Ir al formulario", href: "#contacto" },
      };
    case "contacto":
      return {
        pose: "contigo",
        texto: [
          "Puedes escribirnos por el formulario de contacto",
          correo && `o al correo ${correo}`,
          whatsapp && "o por WhatsApp",
        ].filter(Boolean).join(" ") + ".",
        accion: { texto: "Ir a contacto", href: "#contacto" },
      };
    case "nosotros":
      return {
        pose: "brazos-cruzados",
        texto: `TANOSOFT es un estudio de desarrollo creado por ${CONFIG.sobreMi.nombre}. Convertimos ideas en páginas y sistemas web modernos, rápidos y funcionales.`,
        accion: { texto: "Conocer más", href: "#sobre-mi" },
      };
    case "tecnologias":
      return {
        pose: "jugando",
        texto: "Trabajamos con HTML, CSS, JavaScript, React, Next.js, Node.js, Express y PostgreSQL. Elegimos según lo que necesite tu proyecto.",
        accion: { texto: "Ver tecnologías", href: "#tecnologias" },
      };
    default:
      return {
        pose: "duda",
        texto: "Mmm, esa no me la sé todavía. 🤔 Prueba con una de las opciones de abajo o escríbenos y te respondemos personalmente.",
        accion: { texto: "Escribirnos", href: "#contacto" },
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
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false); // "Tanix está escribiendo…"
  const [poseFlotante, setPoseFlotante] = useState("de-pie");
  const [globo, setGlobo] = useState(false); // globito de saludo sobre el botón

  const lista = useRef(null);
  const campo = useRef(null);
  const boton = useRef(null);
  const temporizador = useRef(null);

  // ----- POSE SEGÚN LA SECCIÓN VISIBLE -----
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting && POSE_POR_SECCION[e.target.id]) setPoseFlotante(POSE_POR_SECCION[e.target.id]);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, []);

  // ----- GLOBITO DE SALUDO -----
  // Aparece a los 4 s (una sola vez por visita) y se esconde a los 8 s
  useEffect(() => {
    if (sessionStorage.getItem("asistente-saludo")) return;
    const mostrar = setTimeout(() => setGlobo(true), 4000);
    const ocultar = setTimeout(() => {
      setGlobo(false);
      sessionStorage.setItem("asistente-saludo", "1");
    }, 12000);
    return () => { clearTimeout(mostrar); clearTimeout(ocultar); };
  }, []);

  // ----- AL ABRIR: foco en el campo; ESCAPE cierra -----
  useEffect(() => {
    if (!abierto) return;
    sessionStorage.setItem("asistente-saludo", "1");
    campo.current?.focus();
    const alPresionar = (e) => {
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [abierto]);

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

  // Botón de acción: va a la sección y, si aplica, elige el servicio en el formulario
  function irA(accion) {
    setAbierto(false);
    if (accion.servicio) {
      // Contacto.jsx escucha clics en elementos con data-servicio y llena el campo
      const marcador = document.createElement("button");
      marcador.dataset.servicio = accion.servicio;
      marcador.hidden = true;
      document.body.appendChild(marcador);
      marcador.click();
      marcador.remove();
    }
    document.querySelector(accion.href)?.scrollIntoView({ behavior: "smooth" });
  }

  // Abrir o cerrar el chat (y esconder el globito para que no vuelva a salir)
  function alternar(valor) {
    setAbierto(valor);
    setGlobo(false);
  }

  const ultimaPose = [...mensajes].reverse().find((m) => m.de === "asistente")?.pose || "presentando";

  return (
    <div className={`asistente ${abierto ? "abierto" : ""}`}>
      {/* ---------- VENTANA DEL CHAT ---------- */}
      {abierto && (
        <div className="asistente-panel" role="dialog" aria-label={`Chat con ${NOMBRE}, asistente virtual`}>
          <div className="asistente-cabecera">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pose(ultimaPose)} alt="" className="asistente-cara" width="56" height="56" />
            <div>
              <strong>{NOMBRE}</strong>
              <span className="asistente-estado">Asistente virtual · en línea</span>
            </div>
            <button
              type="button"
              className="asistente-cerrar"
              aria-label="Cerrar chat"
              onClick={() => { setAbierto(false); boton.current?.focus(); }}
            >
              ×
            </button>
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
                    <button type="button" className="mensaje-accion" onClick={() => irA(m.accion)}>
                      {m.accion.texto} →
                    </button>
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
              ref={campo}
              type="text"
              autoComplete="off"
              placeholder="Escribe tu pregunta…"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={200}
            />
            <button type="submit" aria-label="Enviar pregunta" disabled={!texto.trim() || escribiendo}>➤</button>
          </form>
        </div>
      )}

      {/* ---------- GLOBITO DE SALUDO ---------- */}
      {globo && !abierto && (
        <button type="button" className="asistente-globo" onClick={() => alternar(true)}>
          ¡Hola! Soy {NOMBRE} 👋 ¿Te ayudo con tu página web?
        </button>
      )}

      {/* ---------- BOTÓN FLOTANTE (el personaje) ---------- */}
      <button
        ref={boton}
        type="button"
        className="asistente-boton"
        aria-label={abierto ? `Cerrar chat con ${NOMBRE}` : `Abrir chat con ${NOMBRE}, asistente virtual`}
        aria-expanded={abierto}
        onClick={() => alternar(!abierto)}
      >
        {/* key: al cambiar de pose React crea una imagen nueva y se repite la animación de entrada */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={poseFlotante} src={pose(abierto ? "guino" : poseFlotante)} alt="" width="120" height="120" />
      </button>
    </div>
  );
}
