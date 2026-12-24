// ---------- CONFIGURACIÓN DE TANOSOFT ----------
// Este es el único lugar donde cambias los datos de contacto, el asistente y los proyectos.
// Si un campo queda vacío ("") la página muestra un texto por defecto,
// así no se promete nada que todavía no esté definido.
// "export": permite que los componentes lo importen con  import { CONFIG } from "@/datos/config";

export const CONFIG = {
  // ---------- DIRECCIÓN Y GOOGLE ----------
  // Si compras un dominio, cambia solo esta línea (sin "/" al final).
  sitio: "https://tanosoft.onrender.com",
  // Código de Google Search Console (opción "Etiqueta HTML"): solo lo que va dentro de content="..."
  verificacionGoogle: "RvSSWNKGNQmQ272dWogBXarH8q4ZVWfLWltJ9UV44aQ",

  // ---------- CHAT EN VIVO ----------
  // Páginas /chat (clientes) y /panel (tú). Los pasos están en supabase/GUIA.md
  // Los dos datos son públicos. NUNCA pegues aquí la llave que empieza por "sb_secret_".
  chat: {
    url: "https://mnchxotjjgjldqzpclbq.supabase.co",    // ej: "https://abcdefgh.supabase.co"
    llave: "sb_publishable_UMElyItaJk0lok5HTZnlKQ_12PS8nht",  // ej: "sb_publishable_..."
    // Client ID de Google (es público). El "Client secret" NUNCA va aquí: solo en Supabase.
    google: "935467890524-mhhqiqo3s18n9ol1e2hip0if2lkonmap.apps.googleusercontent.com",
    foto: "/img/foto-chat.webp",   // tu foto junto a tus mensajes (cuadrada, está en public/img)
  },

  // ---------- CONTACTO ----------
  contacto: {
    ciudad: "Medellín",         // sale en el pie de página y en la ficha para Google
    correo: "tanosoft2002@gmail.com",   // ej: "tucorreo@gmail.com" -> el formulario abre el correo con el mensaje escrito
    whatsapp: "573243246500",    // con indicativo (57) y sin "+". Si lo dejas vacío "", se ocultan los botones de WhatsApp
    // Llave de Web3Forms (gratis): entra a https://web3forms.com, escribe tu correo
    // y te llega la llave. Pégala aquí. Es segura de poner en la página (es pública).
    web3formsKey: "26c67977-2473-46d9-90eb-b40ea7c8d5a8",
    // Correo con el diseño de TANOSOFT (EmailJS, gratis: https://www.emailjs.com).
    // El diseño está en correo/plantilla-correo.html. Los tres datos son públicos.
    // Mientras falte alguno, el correo sale por Web3Forms, sin diseño.
    emailjs: {
      servicio: "",      // Email Services  -> Service ID   (ej: "service_abc123")
      plantilla: "",     // Email Templates -> Template ID  (ej: "template_abc123")
      llavePublica: "",  // Account -> General -> Public Key
    },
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
      descripcion: "Aplicación para guardar tus notas en internet, con cuenta propia para cada persona.",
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