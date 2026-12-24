"use client";
// MINI CHAT: la burbuja, el aviso de respuesta nueva y la ventana pequeña. Lo carga components/ChatFlotante.jsx
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/chat/supabase";
import { usePerfil, useSesion } from "@/lib/chat/useChat";
import { useMiChat } from "@/lib/chat/useMiChat";
import { CONFIG } from "@/datos/config";
import Conversacion from "./Conversacion";
import Foto from "./Foto";
import "@/app/chat/chat.css";

export default function MiniChat() {
  const usuario = useSesion();
  return db && usuario ? <Entrada key={usuario.id} id={usuario.id} /> : null;
}

// Solo para clientes con el registro completo: el administrador contesta desde el panel
function Entrada({ id }) {
  const [perfil] = usePerfil(id);
  return perfil && !perfil.admin ? <Flotante perfil={perfil} /> : null;
}

function Flotante({ perfil }) {
  const [abierto, setAbierto] = useState(false);
  const [cerrado, setCerrado] = useState(0); // último mensaje cuyo aviso cerró la persona
  const { mensajes, estado, mirando, cargar, alEnviar, porLeer } = useMiChat(perfil, abierto);
  const burbuja = useRef(null);
  const ventana = useRef(null);
  const cuantos = porLeer.length;
  const nuevo = porLeer.at(-1);
  const avisar = !abierto && nuevo && nuevo.id > cerrado;

  // Si está en otra pestaña, el aviso sale en el nombre de esta
  useEffect(() => {
    if (!cuantos || mirando) return;
    const titulo = document.title;
    document.title = `(${cuantos}) TANOSOFT te respondió`;
    return () => { document.title = titulo; };
  }, [cuantos, mirando]);

  useEffect(() => { if (abierto) ventana.current?.focus(); }, [abierto]);

  function cerrar() {
    setAbierto(false);
    requestAnimationFrame(() => burbuja.current?.focus()); // la burbuja vuelve a aparecer
  }

  return (
    <>
      <div className="mini-aviso-zona" role="status">
        {avisar && (
          <div className="mini-aviso" key={nuevo.id}>
            <button type="button" className="mini-aviso-abrir" onClick={() => setAbierto(true)}>
              <Foto src={CONFIG.chat.foto} nombre="TANOSOFT" />
              <span><strong>TANOSOFT te respondió</strong><span className="mini-aviso-texto">{nuevo.texto}</span></span>
            </button>
            <button type="button" className="mini-x" aria-label="Cerrar aviso" onClick={() => setCerrado(nuevo.id)}>✕</button>
          </div>
        )}
      </div>

      {abierto ? (
        <section className="asistente-panel mini-chat" aria-label="Chat con TANOSOFT" ref={ventana} tabIndex={-1}
          onKeyDown={(e) => { if (e.key === "Escape") cerrar(); }}>
          <div className="asistente-cabecera">
            <Foto src={CONFIG.chat.foto} nombre="TANOSOFT" />
            <div><strong>TANOSOFT</strong><Link href="/chat" className="chat-sub">Ver en grande</Link></div>
            <button type="button" className="mini-x" aria-label="Cerrar chat" onClick={cerrar}>✕</button>
          </div>
          {estado === "listo" ? (
            <Conversacion mensajes={mensajes} foto={CONFIG.chat.foto} nombre="TANOSOFT" alEnviar={alEnviar}
              vacio={`¡Hola, ${perfil.nombre.split(" ")[0]}! Escríbenos y sigue mirando la página: aquí te avisamos cuando respondamos.`} />
          ) : estado === "error" ? (
            <div className="chat-aviso"><p>No se pudo abrir el chat.</p><button type="button" className="boton" onClick={() => cargar()}>Reintentar</button></div>
          ) : <p className="chat-aviso" role="status">Cargando…</p>}
        </section>
      ) : (
        <button type="button" className="mini-burbuja" ref={burbuja} onClick={() => setAbierto(true)}
          aria-label={cuantos ? `Abrir el chat: ${cuantos} ${cuantos === 1 ? "mensaje nuevo" : "mensajes nuevos"}` : "Abrir el chat"}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d="M4 5h16v11H10l-5 4v-4H4zM8 10.5h.01M12 10.5h.01M16 10.5h.01" />
          </svg>
          {cuantos > 0 && <b aria-hidden="true">{cuantos > 9 ? "9+" : cuantos}</b>}
        </button>
      )}
    </>
  );
}
