// BIENVENIDA: video de Tanix presentando TANOSOFT (qué construimos y cómo trabajamos).
// El video vive en public/videos/. preload="none": no se descarga hasta que la persona
// le da play (pesa unos 24 MB), mientras tanto se ve la imagen de portada (poster).

import Link from "next/link";
import Palabras from "./Palabras";

export default function Bienvenida() {
  return (
    <section className="seccion" id="bienvenida">
      <div className="contenedor">
        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Bienvenido</span>
          <h2><Palabras texto="Conoce" /> <span className="resaltado"><Palabras texto="TANOSOFT" desde={1} /></span> <Palabras texto="en un minuto" desde={2} /></h2>
          <p>Tanix te cuenta qué construimos, cómo trabajamos y por qué cada proyecto es hecho a la medida.</p>
        </div>

        <div className="bienvenida-video revelar">
          <video
            src="/videos/tanosoft-bienvenida.mp4"
            poster="/videos/tanosoft-bienvenida-portada.jpg"
            controls
            preload="none"
            playsInline
            width="1920"
            height="1080"
          >
            Tu navegador no puede reproducir este video.
          </video>
        </div>

        <p className="bienvenida-chat">
          <Link href="/chat" className="boton boton-secundario">Habla con nosotros en el chat</Link>
        </p>
      </div>
    </section>
  );
}
