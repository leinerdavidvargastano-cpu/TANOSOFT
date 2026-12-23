"use client";
// CHAT EN VIVO: la persona entra con Google, completa su registro y habla con TANOSOFT. Está en /chat
import { useEffect } from "react";
import Link from "next/link";
import { CONFIG } from "@/datos/config";
import { db } from "@/lib/chat/supabase";
import { useMensajes, usePerfil, useSesion } from "@/lib/chat/useChat";
import Acceso from "./Acceso";
import Completar from "./Completar";
import Conversacion from "./Conversacion";

const { whatsapp, web3formsKey } = CONFIG.contacto;

// Avisa al correo de TANOSOFT que alguien escribió. No lleva el mensaje: ese se lee en el panel
function avisarPorCorreo(nombre) {
  if (!web3formsKey) return;
  fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: web3formsKey, from_name: "Chat de TANOSOFT", subject: `Chat: ${nombre} te escribió`,
      message: `${nombre} te escribió en el chat. Contesta en ${location.origin}/panel`,
    }),
  }).catch(() => {}); // si el aviso falla, el mensaje igual quedó en el panel
}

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
        : <Acceso titulo="Entra para chatear" texto="Usa tu cuenta de Google. Solo nos comparte tu nombre, tu correo y tu foto; nunca tu clave." />}
    </div>
  );
}

// La primera vez pide completar el registro; después abre el chat
function Entrada({ usuario }) {
  const [perfil, cargar] = usePerfil(usuario.id);
  if (perfil?.admin) {
    return (
      <div className="formulario acceso">
        <h2>Entraste como administrador</h2>
        <p className="acceso-cuenta">Con <strong>{usuario.email}</strong> contestas desde el panel. Para probar el chat como cliente, entra con otra cuenta de Google en una ventana de incógnito.</p>
        <Link className="boton" href="/panel">Ir al panel</Link>
        <button type="button" className="boton boton-secundario" onClick={() => db.auth.signOut({ scope: "local" })}>Usar otra cuenta</button>
      </div>
    );
  }
  if (perfil) return <MiChat perfil={perfil} />;
  if (perfil === null) return <Completar usuario={usuario} alTerminar={cargar} />;
  if (perfil === undefined) return <p className="chat-aviso" role="status">Cargando…</p>;
  return <div className="chat-aviso"><p>No se pudo abrir el chat.</p><button type="button" className="boton" onClick={cargar}>Reintentar</button></div>;
}

function MiChat({ perfil: { id, nombre } }) {
  const { mensajes, estado, mirando, cargar, enviar, marcarLeidos } = useMensajes(id);
  const sinLeer = mensajes.filter((m) => m.de_admin && !m.leido).length;

  useEffect(() => { if (sinLeer && mirando) marcarLeidos(id, false); }, [sinLeer, mirando, id, marcarLeidos]);

  async function alEnviar(texto) {
    // Un solo correo por tanda: si ya hay algo sin leer, el aviso ya se envió
    const yaAvisado = mensajes.some((m) => !m.de_admin && !m.leido);
    const problema = await enviar(id, texto, false);
    if (!problema && !yaAvisado) avisarPorCorreo(nombre);
    return problema;
  }

  return (
    <section className="asistente-panel" aria-label="Chat con TANOSOFT">
      <div className="asistente-cabecera">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo-icono.png" alt="" className="asistente-cara" width="48" height="48" />
        <div><strong>TANOSOFT</strong><span className="chat-sub">Te contesta una persona del equipo</span></div>
        <button type="button" className="chat-salir" onClick={() => db.auth.signOut({ scope: "local" })}>Salir</button>
      </div>
      {estado === "listo" ? (
        <Conversacion mensajes={mensajes} alEnviar={alEnviar}
          vacio={`¡Hola, ${nombre.split(" ")[0]}! Cuéntanos qué necesitas. Si no estamos en este momento, tu mensaje queda guardado y la respuesta te aparece aquí.`} />
      ) : estado === "error" ? (
        <div className="chat-aviso"><p>No se pudo abrir el chat.</p><button type="button" className="boton" onClick={() => cargar()}>Reintentar</button></div>
      ) : <p className="chat-aviso" role="status">Cargando…</p>}
      <p className="chat-legal"><Link href="/terminos">Cómo cuidamos tus datos</Link></p>
    </section>
  );
}
