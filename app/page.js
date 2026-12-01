// La página de inicio: solo junta los componentes en orden.
// Cada componente vive en su propio archivo dentro de /components.
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Indicadores from "@/components/Indicadores";
import Servicios from "@/components/Servicios";
import Planes from "@/components/Planes";
import Proyectos from "@/components/Proyectos";
import Marcador from "@/components/Marcador";

export default function Inicio() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Indicadores />
        <Servicios />
        <Planes />
        <Proyectos />
        {/* Secciones provisionales: se reemplazan en los próximos pasos */}
        <Marcador id="sobre-mi" titulo="Sobre mí" texto="Aquí irá mi presentación." />
        <Marcador id="tecnologias" titulo="Tecnologías" texto="Aquí irán mis tecnologías." />
        <Marcador id="contacto" titulo="Contacto" texto="Aquí irá el formulario." />
      </main>
    </>
  );
}
