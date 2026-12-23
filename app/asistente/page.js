// CHAT CON TANIX: /asistente
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import Asistente from "@/components/Asistente";
import { CONFIG } from "@/datos/config";

const NOMBRE = CONFIG.asistente.nombre;

export const metadata = {
  title: `Chat con ${NOMBRE} | TANOSOFT`,
  description: `Pregúntale a ${NOMBRE}, el asistente virtual de TANOSOFT, por servicios, precios y tiempos de entrega.`,
};

export default function PaginaAsistente() {
  return (
    <>
      <Navbar prefijo="/" />

      <main className="detalle asistente-pagina">
        <section className="detalle-cabecera">
          <div className="contenedor">
            <Link href="/" className="detalle-volver">
              <span aria-hidden="true">←</span> Volver al inicio
            </Link>
            <h1>Habla con {NOMBRE}</h1>
          </div>
        </section>

        <div className="contenedor">
          <Asistente />
        </div>
      </main>

      <Pie prefijo="/" />
    </>
  );
}
