// HERO: la primera pantalla. Texto a la izquierda y el PC 3D animado a la derecha.
// No lleva "use client": es un componente de servidor (HTML fijo, sin interacción).
// La parte animada vive en <PC3D />, que sí corre en el navegador.
import Link from "next/link";
import PC3D from "./PC3D";

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="contenedor hero-interior">

        <div className="hero-texto">
          {/* Solo debe haber UN h1 por página */}
          <h1>
            Transformamos tus ideas en{" "}
            <span className="hero-brillo">sitios web que venden</span>
          </h1>

          <p className="hero-descripcion">
            Desarrollo web profesional, optimizado para conversión, velocidad y
            SEO. Creamos la presencia digital que tu negocio necesita.
          </p>

          <div className="hero-botones">
            <Link href="/cotizador" className="boton">
              Cotizar <span aria-hidden="true">→</span>
            </Link>
            <a href="#proyectos" className="boton boton-secundario">Ver portafolio</a>
          </div>

          <ul className="hero-datos">
            <li>
              <span className="hero-estrellas" aria-label="5 estrellas">★★★★★</span>
              +100 proyectos entregados
            </li>
            <li>100% velocidad optimizada</li>
            <li>Soporte 24/7</li>
          </ul>
        </div>

        <PC3D />
      </div>
    </section>
  );
}
