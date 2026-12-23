// COTIZA TU PROYECTO: /cotizador
// Los servicios y precios se cambian en datos/cotizador.js
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import Cotizador from "@/components/cotizador/Cotizador";
import "./cotizador.css";

export const metadata = {
  title: "Cotiza tu proyecto | TANOSOFT",
  description: "Arma tu página web, tienda o software paso a paso, conoce el precio estimado y descarga tu cotización en PDF.",
};

export default function PaginaCotizador() {
  return (
    <>
      <Navbar prefijo="/" />
      <main className="cot">
        <div className="contenedor">
          <h1>Cotiza tu proyecto</h1>
          <p className="cot-intro">Elige lo que necesitas y mira el precio al instante. No tienes que saber de tecnología.</p>
          <Cotizador />
        </div>
      </main>
      <Pie prefijo="/" />
    </>
  );
}
