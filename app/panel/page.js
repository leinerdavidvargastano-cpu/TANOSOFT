// PANEL PRIVADO DEL CHAT: /panel (solo para TANOSOFT; no tiene enlaces en el sitio)
import Link from "next/link";
import Panel from "@/components/chat/Panel";
import "../chat/chat.css";

export const metadata = {
  title: "Panel del chat | TANOSOFT",
  robots: { index: false, follow: false }, // que Google no la muestre
};

export default function PaginaPanel() {
  return (
    <main className="contenedor panel-pagina">
      <Link href="/" className="detalle-volver"><span aria-hidden="true">←</span> Ir al sitio</Link>
      <h1>Panel del chat</h1>
      <Panel />
    </main>
  );
}
