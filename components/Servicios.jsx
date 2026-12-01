// SERVICIOS: los datos van en una lista y el HTML se escribe UNA sola vez.
import IlustracionServicio from "./IlustracionesServicios";
// Antes había 7 bloques casi iguales en el HTML; ahora es un .map().

const SERVICIOS = [
  {
    titulo: "Desarrollo de páginas web",
    escena: "web",
    texto: "Sitios corporativos, páginas de presentación, landing pages y páginas para pequeños negocios.",
    icono: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></>,
  },
  {
    titulo: "Tiendas online",
    escena: "tienda",
    texto: "Experiencias de comercio electrónico para mostrar productos y facilitar las ventas por internet.",
    icono: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M3 4h2.5l2.2 11h10.3l2-7.5H6.2" /></>,
  },
  {
    titulo: "Desarrollo frontend",
    escena: "frontend",
    texto: "Interfaces visuales atractivas, interactivas, rápidas y adaptables a computadoras, tabletas y celulares.",
    icono: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></>,
  },
  {
    titulo: "Desarrollo backend",
    escena: "backend",
    texto: "Sistemas que procesan información, gestionan usuarios, conectan servicios y permiten que una aplicación funcione detrás de su interfaz.",
    icono: <><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6.5h.01M7 17.5h.01" /></>,
  },
  {
    titulo: "Bases de datos",
    escena: "datos",
    texto: "Organización, almacenamiento y consulta de información mediante bases de datos SQL.",
    icono: <><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  },
  {
    titulo: "Automatización de procesos",
    escena: "automatizacion",
    texto: "Flujos automatizados para reducir tareas repetitivas e integrar herramientas mediante n8n.",
    icono: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 6h7M6 8.5V12a3 3 0 0 0 3 3h6.5" /></>,
  },
  {
    titulo: "Mantenimiento y optimización",
    escena: "mantenimiento",
    texto: "Actualización, corrección de errores y mejora continua de sitios web existentes.",
    icono: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
  },
];

export default function Servicios() {
  return (
    <section className="seccion" id="servicios">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Servicios</span>
          <h2>Lo que podemos construir para tu negocio</h2>
          <p>Desde tu primera página web hasta sistemas a la medida. Cuéntanos tu idea y definimos juntos el alcance.</p>
        </div>

        <ul className="servicios-grid">
          {SERVICIOS.map((servicio, i) => (
            // style con --i: el CSS lo usa para que las tarjetas aparezcan una tras otra
            <li key={servicio.titulo} className="tarjeta revelar" style={{ "--i": i }}>
              {/* Ilustración según el tema del servicio */}
              <div className="tarjeta-imagen">
                <IlustracionServicio escena={servicio.escena} />
              </div>
              <span className="tarjeta-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24">{servicio.icono}</svg>
              </span>
              <h3>{servicio.titulo}</h3>
              <p>{servicio.texto}</p>
              <a
                href="#contacto"
                className="tarjeta-enlace"
                data-servicio={servicio.titulo}
                aria-label={`Solicitar información sobre ${servicio.titulo.toLowerCase()}`}
              >
                Solicitar información <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
