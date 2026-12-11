// ---------- CONFIGURACIÓN DE TANOSOFT ----------
// Este es el único lugar donde cambias precios, plazos, condiciones y proyectos.
// Si un campo queda vacío ("") la página muestra un texto por defecto,
// así no se promete nada que todavía no esté definido.
// "export": permite que los componentes lo importen con  import { CONFIG } from "@/datos/config";

export const CONFIG = {
  // ---------- ASISTENTE VIRTUAL ----------
  // El personaje que aparece en la esquina. Sus poses están en public/img/asistente/
  asistente: {
    nombre: "Tanix",
  },

  planes: {
    basico: {
      precio: "$459.000 COP",           // Ejemplo: "Desde $XXX.XXX COP"
      plazo: "15 dias",            // Tiempo de entrega
      dominioHosting: "no",   // Si incluye dominio y hosting
      mantenimiento: "no",    // Si incluye mantenimiento y por cuánto tiempo
      revisiones: "si"        // Cuántas rondas de cambios incluye
    },
    estandar: {
      precio: "$1.290.000 COP",
      plazo: "1 mes",
      dominioHosting: "no",
      mantenimiento: "si",
      revisiones: "si"
    },
    avanzado: {
      precio: "$2.490.000 COP",
      plazo: "3 meces",
      dominioHosting: "si",
      mantenimiento: "si",
      revisiones: "si"
    }
  },

  // ---------- CONTACTO ----------
  contacto: {
    correo: "tanosoft2002@gmail.com",   // ej: "tucorreo@gmail.com" -> el formulario abre el correo con el mensaje escrito
    whatsapp: "",    // con indicativo y sin "+", ej: "573001234567" -> aparece el botón de WhatsApp
    // Llave de Web3Forms (gratis): entra a https://web3forms.com, escribe tu correo
    // y te llega la llave. Pégala aquí. Es segura de poner en la página (es pública).
    web3formsKey: "",
  },

  // ---------- SOBRE MÍ ----------
  sobreMi: {
    nombre: "Leiner Vargas",
    // Fotos del carrusel: guárdalas en public/img/ con estos nombres.
    // Puedes agregar o quitar las que quieras. Las que no existan se saltan;
    // si no hay ninguna, se ven tus iniciales.
    // "alt": describe la foto para quien no puede verla (lectores de pantalla y Google)
    fotos: [
      { src: "/img/yo-1.jpg", alt: "Leiner Vargas de pie, con camisa vinotinto de TANOSOFT, frente a una cortina azul" },
      { src: "/img/yo-2.jpg", alt: "Leiner Vargas sentado, con camisa vinotinto de TANOSOFT y las manos entrelazadas" },
    ],
    github: "https://github.com/leinerdavidvargastano-cpu",
    linkedin: "",          // ej: "https://www.linkedin.com/in/tu-usuario"
  },

  // ---------- PROYECTOS ----------
  // Agrega un objeto { } por proyecto, separados por coma.
  // Solo "nombre" es obligatorio; si un campo queda vacío, no se muestra.
  // Si la lista está vacía [], la página muestra tarjetas de "Próximamente".
  proyectos: [
    {
      nombre: "Edaycopy Digital",
      descripcion: "Página web para una empresa de alquiler, venta y servicio técnico de fotocopiadoras, con cotización por WhatsApp.",
      imagen: "/img/edaycopy.jpg",
      tecnologias: ["HTML", "CSS", "JavaScript"],
      demo: "https://edaycopydigital.com.co",
      codigo: ""
    },
    {
      nombre: "Zen Travel Medellín",
      descripcion: "Página web para una agencia de viajes en Medellín: destinos, paquetes turísticos, mapa y cotización.",
      imagen: "/img/zentravelmed.jpg",
      tecnologias: ["HTML", "CSS", "JavaScript"],
      demo: "https://zentravelmed.com",
      codigo: "https://github.com/leinerdavidvargastano-cpu/zentravelmed"
    },
    {
      nombre: "IPUC Villanueva",
      descripcion: "Sistema web para la iglesia: registro de asistencia y ofrendas de los cultos, estadísticas, noticias y mapa.",
      imagen: "/img/ipuc.jpg",
      tecnologias: ["Next.js", "React", "Node.js", "Express", "PostgreSQL"],
      demo: "https://villanueva.onrender.com",
      codigo: ""
    },
    {
      nombre: "App de notas",
      descripcion: "Aplicación web con API para guardar notas, con registro, inicio de sesión y reacciones.",
      imagen: "/img/notas.jpg",
      tecnologias: ["Node.js", "Express", "PostgreSQL", "JavaScript"],
      demo: "https://maylen.onrender.com",
      codigo: "https://github.com/leinerdavidvargastano-cpu/notas-app"
    },
    // {
    //   nombre: "Tienda de ropa",
    //   descripcion: "Catálogo en línea con pedidos por WhatsApp.",
    //   imagen: "/img/tienda.jpg",               // ruta dentro de /public, ej: "/img/tienda.jpg"
    //   tecnologias: ["HTML", "CSS", "JavaScript"],
    //   demo: "https://...",                    // enlace al sitio en vivo
    //   codigo: "https://github.com/..."        // enlace al repositorio
    // },
  ]
};