// ---------- CONFIGURACIÓN DE TANOSOFT ----------
// Este es el único lugar donde cambias precios, plazos, condiciones y proyectos.
// Si un campo queda vacío ("") la página muestra un texto por defecto,
// así no se promete nada que todavía no esté definido.
// "export": permite que los componentes lo importen con  import { CONFIG } from "@/datos/config";

export const CONFIG = {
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

  // ---------- PROYECTOS ----------
  // Agrega un objeto { } por proyecto, separados por coma.
  // Solo "nombre" es obligatorio; si un campo queda vacío, no se muestra.
  // Si la lista está vacía [], la página muestra tarjetas de "Próximamente".
  proyectos: [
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