"use client";
// ESCUELA DE PROGRAMACIÓN: se elige una tecnología y se ve su video.
// Las lecciones están en datos/escuela.js y la página en app/escuela/page.js. Estilos: "ESCUELA" en globals.css.
import { useState } from "react";
import { LECCIONES, rutaPortada, rutaVideo } from "@/datos/escuela";
import Palabras from "./Palabras";
import Video from "./Video";

export default function Escuela() {
  const [elegida, setElegida] = useState(LECCIONES[0]);

  return (
    <section className="seccion">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Escuela de programación</span>
          <h1>Aprende a programar <span className="resaltado signo-suma"><Palabras texto="paso a paso" /></span></h1>
          <p>Elige una tecnología y mira su video: explicaciones cortas, con ejemplos de la vida diaria.</p>
        </div>

        <div className="escuela">
          <ul className="escuela-lista" aria-label="Tecnologías">
            {LECCIONES.map((leccion) => (
              <li key={leccion.id}>
                <button
                  type="button"
                  className="escuela-boton"
                  aria-pressed={leccion.id === elegida.id}
                  onClick={() => setElegida(leccion)}
                >
                  <span className="escuela-logos">
                    {leccion.logos.map((logo) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={logo} src={`/img/tecnologias/${logo}.svg`} alt="" width="40" height="40" loading="lazy" />
                    ))}
                  </span>
                  {leccion.nombre}
                </button>
              </li>
            ))}
          </ul>

          {/* aria-live: el lector de pantalla avisa que cambió la lección */}
          <div className="escuela-texto" aria-live="polite">
            <h2>{elegida.titulo}</h2>
            <p>{elegida.texto}</p>
          </div>

          {/* key: al cambiar de lección el reproductor empieza de cero y el video anterior se detiene */}
          <Video key={elegida.id} className="escuela-video" src={rutaVideo(elegida.id)} poster={rutaPortada(elegida.id)} titulo={elegida.titulo} />
        </div>
      </div>
    </section>
  );
}
