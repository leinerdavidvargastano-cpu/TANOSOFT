// ESCUELA DE PROGRAMACIÓN: /escuela
// Página solo para aprender, separada de la venta: tiene su propia barra y no lleva
// cotizador, WhatsApp, chat ni el pie de página comercial.
import Link from "next/link";
import Escuela from "@/components/Escuela";
import { seo } from "@/lib/seo";

export const metadata = seo("/escuela");

export default function PaginaEscuela() {
  return (
    <>
      <header className="barra con-fondo">
        <div className="contenedor barra-interior">
          <Link href="/escuela" className="logo" aria-label="Escuela de TANOSOFT">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo-icono.png" alt="" className="logo-marca" width="40" height="40" />
            <span className="logo-texto">ESCUELA</span>
          </Link>
          <Link href="/" className="escuela-salir">Ir a TANOSOFT</Link>
        </div>
      </header>

      <main className="escuela-pagina"><Escuela /></main>

      <footer className="escuela-pie">
        <div className="contenedor">© {new Date().getFullYear()} TANOSOFT · <Link href="/terminos">Términos y condiciones</Link></div>
      </footer>
    </>
  );
}
