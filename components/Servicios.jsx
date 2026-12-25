// SERVICIOS: los datos van en una lista y el HTML se escribe UNA sola vez (con .map()).
// La lista vive en datos/servicios.jsx porque también la usa la página de detalle
// de cada servicio (app/servicios/[slug]/page.js).
import { SERVICIOS } from "@/datos/servicios";
import Palabras from "./Palabras";


export default function Servicios() {
  return (
    <section className="seccion" id="servicios">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Servicios</span>
          <h2><Palabras texto="Lo que podemos construir para" /> <span className="resaltado signo-llaves"><Palabras texto="tu negocio" desde={5} /></span></h2>
          <p>Desde tu primera página web hasta sistemas a la medida. Cuéntanos tu idea y definimos juntos el alcance.</p>
        </div>

        <ul className="servicios-grid">
          {SERVICIOS.map((servicio, i) => (
            // style con --i: el CSS lo usa para que las tarjetas aparezcan una tras otra
            <li key={servicio.titulo} className="tarjeta revelar" style={{ "--i": i }}>
              {/* Foto del servicio (decorativa: el título ya dice de qué trata) */}
              <div className="tarjeta-imagen">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={servicio.imagen} alt="" width="800" height="400" loading="lazy" />
              </div>
              <span className="tarjeta-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24">{servicio.icono}</svg>
              </span>
              <h3>{servicio.titulo}</h3>
              <p>{servicio.texto}</p>
              {/* Página con el detalle del servicio y el video de Tanix */}
              <a
                href={`/servicios/${servicio.slug}`}
                className="tarjeta-enlace"
                aria-label={`Ver más sobre ${servicio.titulo.toLowerCase()}`}
              >
                Ver más <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
