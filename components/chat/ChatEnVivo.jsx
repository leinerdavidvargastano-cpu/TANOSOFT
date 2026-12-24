"use client";
// CHAT EN VIVO: la persona entra con Google o con su correo, completa su registro y habla con TANOSOFT. Está en /chat
import Link from "next/link";
import { CONFIG } from "@/datos/config";
import { db } from "@/lib/chat/supabase";
import { usePerfil, useSesion } from "@/lib/chat/useChat";
import { useMiChat } from "@/lib/chat/useMiChat";
import Acceso from "./Acceso";
import Foto from "./Foto";
import Completar from "./Completar";
import Conversacion from "./Conversacion";
import Llevar from "./Llevar";

const { whatsapp } = CONFIG.contacto;

export default function ChatEnVivo() {
  const usuario = useSesion();
  if (!db) {
    return (
      <div className="chat-aviso">
        <p>El chat no está disponible en este momento.</p>
        {whatsapp && <a className="boton boton-whatsapp" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">Escríbenos por WhatsApp</a>}
      </div>
    );
  }
  if (usuario === undefined) return <p className="chat-aviso" role="status">Cargando…</p>;
  return (
    <div className="asistente">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/asistente/${usuario ? "contigo" : "presentando"}.webp`} alt="" className="asistente-personaje" width="360" height="360" />
      {usuario ? <Entrada key={usuario.id} usuario={usuario} />
        : <Acceso titulo="Inicia sesión o regístrate" texto="Entra y empieza a chatear con nosotros." />}
    </div>
  );
}

// La primera vez pide completar el registro; después abre el chat
function Entrada({ usuario }) {
  const [perfil, cargar] = usePerfil(usuario.id);
  if (perfil?.admin) return <Llevar a="/panel" />; // el administrador contesta desde el panel
  if (perfil) return <MiChat perfil={perfil} />;
  if (perfil === null) return <Completar usuario={usuario} alTerminar={cargar} />;
  if (perfil === undefined) return <p className="chat-aviso" role="status">Cargando…</p>;
  return <div className="chat-aviso"><p>No se pudo abrir el chat.</p><button type="button" className="boton" onClick={cargar}>Reintentar</button></div>;
}

function MiChat({ perfil }) {
  const { mensajes, estado, cargar, alEnviar } = useMiChat(perfil);
  return (
    <section className="asistente-panel" aria-label="Chat con TANOSOFT">
      <div className="asistente-cabecera">
        <Foto src={CONFIG.chat.foto} nombre="TANOSOFT" />
        <div><strong>TANOSOFT</strong><span className="chat-sub">Te contesta una persona del equipo</span></div>
        <button type="button" className="chat-salir" onClick={() => db.auth.signOut({ scope: "local" })}>Salir</button>
      </div>
      {estado === "listo" ? (
        <Conversacion mensajes={mensajes} foto={CONFIG.chat.foto} nombre="TANOSOFT" alEnviar={alEnviar}
          vacio={`¡Hola, ${perfil.nombre.split(" ")[0]}! Cuéntanos qué necesitas. Si no estamos en este momento, tu mensaje queda guardado y la respuesta te aparece aquí.`} />
      ) : estado === "error" ? (
        <div className="chat-aviso"><p>No se pudo abrir el chat.</p><button type="button" className="boton" onClick={() => cargar()}>Reintentar</button></div>
      ) : <p className="chat-aviso" role="status">Cargando…</p>}
      <p className="chat-legal"><Link href="/terminos">Cómo cuidamos tus datos</Link></p>
    </section>
  );
}
