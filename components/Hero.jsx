// HERO: la primera pantalla. Texto a la izquierda y el PC 3D animado a la derecha.
// No lleva "use client": es un componente de servidor (HTML fijo, sin interacción).
// La parte animada vive en <PC3D />, que sí corre en el navegador.
import Link from "next/link";
import PC3D from "./PC3D";
import Palabras from "./Palabras";

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="contenedor hero-interior">

        <div className="hero-texto">
          {/* Solo debe haber UN h1 por página */}
          <h1>
            <Palabras texto="Transformamos tus ideas en" />{" "}
            <span className="hero-brillo"><Palabras texto="sitios web que venden" desde={4} /></span>
          </h1>

          <p className="hero-descripcion">
            Creamos páginas y tiendas online para que más personas encuentren tu
            negocio, confíen en ti y te compren.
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
            <li>Páginas rápidas</li>
            <li>Soporte 24/7</li>
          </ul>
        </div>

        <PC3D />
      </div>
    </section>
  );
}
