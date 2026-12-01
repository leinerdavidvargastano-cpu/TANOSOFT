// SOBRE MÍ: presentación del desarrollador. Los datos personales vienen de datos/config.js
import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "@/datos/config";

export default function SobreMi() {
  const { nombre, foto, github, linkedin } = CONFIG.sobreMi;

  // Esto corre al construir la página (componente de servidor), por eso podemos
  // usar "fs" de Node.js para revisar si la foto existe dentro de /public.
  const hayFoto = foto && fs.existsSync(path.join(process.cwd(), "public", foto));

  // "Leiner Vargas" -> "LV"
  const iniciales = nombre.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  // Un dato real, calculado: cuántos proyectos hay en config.js
  const totalProyectos = CONFIG.proyectos.filter((p) => p.nombre).length;

  const datos = [
    { valor: totalProyectos, texto: "proyectos publicados" },
    { valor: "Ing.", texto: "de Sistemas en curso" },
    { valor: "100%", texto: "a la medida de cada cliente" },
  ];

  return (
    <section className="seccion" id="sobre-mi">
      <div className="contenedor sobre-mi">

        {/* Columna 1: foto o iniciales */}
        <div className="sobre-mi-foto revelar">
          {hayFoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={foto} alt={`Foto de ${nombre}`} />
          ) : (
            <span className="sobre-mi-iniciales" aria-hidden="true">{iniciales}</span>
          )}
        </div>

        {/* Columna 2: texto */}
        <div className="sobre-mi-texto revelar" style={{ "--i": 1 }}>
          <span className="etiqueta">Sobre mí</span>
          <h2>Hola, soy <span className="resaltado">{nombre}</span></h2>

          <p>
            Soy desarrollador web y estudiante de Ingeniería de Sistemas. Detrás de
            TANOSOFT estoy yo: ayudo a negocios y emprendedores a tener una presencia
            digital con páginas rápidas, modernas y hechas a la medida.
          </p>
          <p>
            Me gusta aprender todos los días. Construyo con HTML, CSS, JavaScript y
            Python, y hoy desarrollo con React, Next.js, Node.js, bases de datos SQL y
            automatizaciones con n8n.
          </p>

          <ul className="sobre-mi-datos">
            {datos.map((dato) => (
              <li key={dato.texto}>
                <strong>{dato.valor}</strong>
                <span>{dato.texto}</span>
              </li>
            ))}
          </ul>

          <div className="hero-botones">
            <a href="#contacto" className="boton">Hablemos de tu proyecto</a>
            {github && (
              <a href={github} className="boton boton-secundario" target="_blank" rel="noopener">GitHub</a>
            )}
            {linkedin && (
              <a href={linkedin} className="boton boton-secundario" target="_blank" rel="noopener">LinkedIn</a>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
