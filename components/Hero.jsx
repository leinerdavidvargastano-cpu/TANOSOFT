// HERO: la primera pantalla.
// No lleva "use client": es un componente de servidor (HTML fijo, sin interacción).
// La parte animada vive en <VentanaCodigo />, que sí corre en el navegador.
import VentanaCodigo from "./VentanaCodigo";

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="contenedor hero-interior">

        <div className="hero-contenido">
          <p className="hero-lema">Desarrollamos soluciones, construimos futuro</p>

          {/* Solo debe haber UN h1 por página */}
          <h1>
            Tu negocio merece una presencia digital{" "}
            <span className="resaltado">extraordinaria</span>
          </h1>

          <p className="hero-descripcion">
            Creamos páginas web modernas, rápidas y funcionales para empresas y
            emprendedores que quieren crecer, destacar y aprovechar las
            oportunidades del mundo digital.
          </p>

          <div className="hero-botones">
            <a href="#contacto" className="boton">Quiero mi página web</a>
            <a href="#sobre-mi" className="boton boton-secundario">Conoce al desarrollador</a>
          </div>
        </div>

        <VentanaCodigo />
      </div>
    </section>
  );
}
