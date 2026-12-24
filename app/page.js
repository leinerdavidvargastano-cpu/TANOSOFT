// La página de inicio: solo junta los componentes en orden.
// Cada componente vive en su propio archivo dentro de /components.
import IntroLogo from "@/components/IntroLogo";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Indicadores from "@/components/Indicadores";
import Bienvenida from "@/components/Bienvenida";
import Servicios from "@/components/Servicios";
import Proyectos from "@/components/Proyectos";
import SobreMi from "@/components/SobreMi";
import Contacto from "@/components/Contacto";
import Pie from "@/components/Pie";

export default function Inicio() {
  return (
    <>
      <IntroLogo />
      <Navbar />
      <main>
        <Hero />
        <Indicadores />
        <Bienvenida />
        <Servicios />
        <Proyectos />
        <SobreMi />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
