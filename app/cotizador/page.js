// COTIZA TU PROYECTO: /cotizador
// Los servicios y precios se cambian en datos/cotizador.js
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import Cotizador from "@/components/cotizador/Cotizador";
import { seo } from "@/lib/seo";
import "./cotizador.css";

export const metadata = seo("/cotizador");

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
