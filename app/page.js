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
import Ficha from "@/components/Ficha";
import { seo, FICHA_NEGOCIO } from "@/lib/seo";

export const metadata = seo("/");

export default function Inicio() {
  return (
    <>
      <Ficha datos={FICHA_NEGOCIO} />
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
