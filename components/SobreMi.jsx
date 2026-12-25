// SOBRE MÍ: presentación del desarrollador. Los datos personales vienen de datos/config.js
import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "@/datos/config";
import Carrusel from "./Carrusel";
import Palabras from "./Palabras";

export default function SobreMi() {
  const { nombre, fotos = [], linkedin } = CONFIG.sobreMi;

  // Esto corre al construir la página (componente de servidor), por eso podemos
  // usar "fs" de Node.js para quedarnos solo con las fotos que existen en /public.
  const fotosQueExisten = fotos.filter((foto) =>
    fs.existsSync(path.join(process.cwd(), "public", foto.src))
  );

  // "Leiner Vargas" -> "LV"
  const iniciales = nombre.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  // Lo que gana el cliente al trabajar contigo
  const ventajas = [
    { titulo: "Trato directo", texto: "Hablas con quien desarrolla tu proyecto, sin intermediarios." },
    { titulo: "Hecho a la medida", texto: "Diseño y funciones según lo que tu negocio necesita." },
    { titulo: "Rápido y moderno", texto: "Páginas ágiles, que se ven bien en celular y computador." },
  ];

  return (
    <section className="seccion" id="sobre-mi">
      <div className="contenedor sobre-mi">

        {/* Columna 1: carrusel de fotos, o iniciales si no hay fotos */}
        <div className="sobre-mi-foto revelar">
          {fotosQueExisten.length > 0 ? (
            <Carrusel fotos={fotosQueExisten} nombre={nombre} />
          ) : (
            <span className="sobre-mi-iniciales" aria-hidden="true">{iniciales}</span>
          )}
        </div>

        {/* Columna 2: texto */}
        <div className="sobre-mi-texto revelar" style={{ "--i": 1 }}>
          <span className="etiqueta">Sobre mí</span>
          <h2><span className="resaltado signo-corchetes"><Palabras texto={nombre} /></span></h2>
          <p className="sobre-mi-cargo">Ingeniero de sistemas y desarrollador web</p>

          <p>
            Soy quien está detrás de TANOSOFT. Ayudo a negocios y emprendedores a
            crecer en internet con páginas web, tiendas online y automatizaciones.
          </p>

          <ul className="sobre-mi-ventajas">
            {ventajas.map((v) => (
              <li key={v.titulo}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                <div>
                  <strong>{v.titulo}</strong>
                  <span>{v.texto}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="hero-botones sobre-mi-botones">
            <a href="#contacto" className="boton">Hablemos de tu proyecto</a>
            <a href="#proyectos" className="boton boton-secundario">Ver trabajos</a>
            {linkedin && (
              <a href={linkedin} className="boton boton-secundario" target="_blank" rel="noopener">LinkedIn</a>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
