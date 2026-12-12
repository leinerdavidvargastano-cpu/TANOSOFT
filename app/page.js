// La página de inicio: solo junta los componentes en orden.
// Cada componente vive en su propio archivo dentro de /components.
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Indicadores from "@/components/Indicadores";
import Bienvenida from "@/components/Bienvenida";
import Servicios from "@/components/Servicios";
import Planes from "@/components/Planes";
import Proyectos from "@/components/Proyectos";
import SobreMi from "@/components/SobreMi";
import Tecnologias from "@/components/Tecnologias";
import Contacto from "@/components/Contacto";
import Pie from "@/components/Pie";
import Asistente from "@/components/Asistente";

export default function Inicio() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Indicadores />
        <Bienvenida />
        <Servicios />
        <Planes />
        <Proyectos />
        <SobreMi />
        <Tecnologias />
        <Contacto />
      </main>
      <Pie />
      <Asistente />
    </>
  );
}
