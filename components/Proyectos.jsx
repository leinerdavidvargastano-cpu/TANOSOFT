// PROYECTOS: tarjetas creadas desde la lista "proyectos" de datos/config.js
import { CONFIG } from "@/datos/config";
import Palabras from "./Palabras";

// Tarjeta de un proyecto. Es un componente pequeño dentro del mismo archivo.
function TarjetaProyecto({ proyecto, i }) {
  // Iniciales del nombre (máximo 2 palabras, sin "de", "la"...): "App de notas" -> "AN"
  const iniciales = proyecto.nombre
    .split(" ")
    .filter((palabra) => palabra.length > 2)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join("")
    .toUpperCase();

  return (
    <li className="proyecto revelar" style={{ "--i": i }}>
      <div className="proyecto-portada">
        {/* Operador ternario: condición ? si es verdad : si es falso */}
        {proyecto.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={proyecto.imagen} alt={`Captura de la página de inicio de ${proyecto.nombre}`} loading="lazy" />
        ) : (
          <span className="proyecto-iniciales">{iniciales}</span>
        )}
      </div>

      <div className="proyecto-cuerpo">
        <h3>{proyecto.nombre}</h3>
        {proyecto.descripcion && <p>{proyecto.descripcion}</p>}

        {/* "tecnologias" y "codigo" siguen en config.js, pero no se muestran: al cliente no le dicen nada */}
        {proyecto.demo && (
          <div className="proyecto-enlaces">
            <a href={proyecto.demo} className="boton" target="_blank" rel="noopener">Ver sitio</a>
          </div>
        )}
      </div>
    </li>
  );
}

// Tarjeta de "Próximamente" para cuando no hay proyectos
function TarjetaVacia({ i }) {
  return (
    <li className="proyecto proyecto-vacio revelar" style={{ "--i": i }}>
      <div className="proyecto-portada"><span className="proyecto-iniciales">?</span></div>
      <div className="proyecto-cuerpo">
        <h3>Próximamente</h3>
        <p>Estamos preparando este proyecto para mostrártelo.</p>
      </div>
    </li>
  );
}

export default function Proyectos() {
  // Solo los que tienen nombre
  const proyectos = (CONFIG.proyectos || []).filter((p) => p.nombre);

  return (
    <section className="seccion" id="proyectos">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Proyectos</span>
          <h2><Palabras texto="Trabajos que" /> <span className="resaltado signo-comillas"><Palabras texto="hablan por nosotros" desde={2} /></span></h2>
          <p>Algunos de los proyectos que hemos construido. Cada uno resolvió una necesidad real.</p>
        </div>

        <ul className="proyectos-grid">
          {proyectos.length === 0
            ? [0, 1, 2].map((i) => <TarjetaVacia key={i} i={i} />)
            : proyectos.map((proyecto, i) => (
                <TarjetaProyecto key={proyecto.nombre} proyecto={proyecto} i={i} />
              ))}
        </ul>
      </div>
    </section>
  );
}
