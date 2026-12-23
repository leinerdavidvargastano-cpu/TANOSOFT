// CHAT EN VIVO: /chat
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import ChatEnVivo from "@/components/chat/ChatEnVivo";
import "./chat.css";

export const metadata = {
  title: "Chat en vivo | TANOSOFT",
  description: "Entra con Google y habla directamente con el equipo de TANOSOFT sobre tu proyecto.",
};

export default function PaginaChat() {
  return (
    <>
      <Navbar prefijo="/" />
      <main className="detalle asistente-pagina">
        <section className="detalle-cabecera">
          <div className="contenedor">
            <Link href="/" className="detalle-volver"><span aria-hidden="true">←</span> Volver al inicio</Link>
            <h1>Habla con nosotros</h1>
            <p className="detalle-resumen">Entra con tu cuenta de Google y tu conversación queda guardada.</p>
          </div>
        </section>
        <div className="contenedor"><ChatEnVivo /></div>
      </main>
      <Pie prefijo="/" />
    </>
  );
}
