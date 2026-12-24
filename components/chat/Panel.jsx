"use client";
// PANEL: TANOSOFT ve a las personas registradas y contesta. Está en /panel
// Esconder esta página no es la seguridad: la base de datos solo entrega los chats
// a quien esté en la tabla "administradores" (supabase/chat.sql).
import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "@/lib/chat/supabase";
import { useMensajes, useSesion } from "@/lib/chat/useChat";
import Acceso from "./Acceso";
import Conversacion from "./Conversacion";
import Foto from "./Foto";
import Llevar from "./Llevar";

const salir = () => db.auth.signOut({ scope: "local" });
const dia = (f) => new Date(f).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
// "300 123 4567" -> "573001234567": los celulares de Colombia necesitan el 57 para wa.me
const enlaceWhatsApp = (n) => { const d = n.replace(/\D/g, ""); return `https://wa.me/${d.length === 10 ? "57" + d : d}`; };

export default function Panel() {
  const usuario = useSesion();
  if (!db) return <p className="chat-aviso">Falta conectar el chat: sigue los pasos de supabase/GUIA.md</p>;
  if (usuario === undefined) return <p className="chat-aviso" role="status">Cargando…</p>;
  return usuario ? <Revisar key={usuario.id} usuario={usuario} /> : <Acceso titulo="Inicia sesión" texto="Entra para ver tus conversaciones." soloGoogle />;
}

// Pregunta a la base si esta cuenta puede contestar
function Revisar({ usuario }) {
  const [permiso, setPermiso] = useState("revisando"); // revisando | si | no | error
  const revisar = useCallback(async () => {
    const { data, error } = await db.rpc("es_admin");
    setPermiso(error ? "error" : data ? "si" : "no");
  }, []);
  useEffect(() => { const t = setTimeout(revisar); return () => clearTimeout(t); }, [revisar]);

  if (permiso === "si") return <Bandeja miId={usuario.id} />;
  if (permiso === "no") return <Llevar a="/chat" />; // no es administrador: su lugar es el chat
  if (permiso === "revisando") return <p className="chat-aviso" role="status">Cargando…</p>;
  return (
    <div className="chat-aviso">
      <p>No se pudo conectar.</p>
      <button type="button" className="boton" onClick={revisar}>Reintentar</button>
      <button type="button" className="boton boton-secundario" onClick={salir}>Salir</button>
    </div>
  );
}

function Bandeja({ miId }) {
  const { mensajes, estado, mirando, cargar, enviar, marcarLeidos, eliminarChat } = useMensajes(null);
  const [personas, setPersonas] = useState([]);
  const [elegida, setElegida] = useState("");
  const [buscar, setBuscar] = useState("");
  const [aviso, setAviso] = useState(""); // resultado de eliminar
  const [eliminando, setEliminando] = useState(false);

  // ----- PERSONAS REGISTRADAS -----
  const cargarPersonas = useCallback(async () => {
    const { data } = await db.from("perfiles").select("*").neq("id", miId).order("creado", { ascending: false }).limit(1000);
    if (data) setPersonas(data);
  }, [miId]);
  const ultimoId = mensajes.at(-1)?.id;
  // Al entrar y con cada mensaje nuevo (puede ser de alguien recién registrado), y cada minuto
  useEffect(() => {
    const t = setTimeout(cargarPersonas);
    const cada = setInterval(() => { if (!document.hidden) cargarPersonas(); }, 60000);
    return () => { clearTimeout(t); clearInterval(cada); };
  }, [cargarPersonas, ultimoId]);

  // Cada persona con su último mensaje y cuántos faltan por leer. Primero el chat más reciente
  const lista = useMemo(() => {
    const resumen = {};
    for (const m of mensajes) {
      const r = (resumen[m.persona] ??= { sinLeer: 0 });
      r.ultimo = m;
      if (!m.de_admin && !m.leido) r.sinLeer++;
    }
    return personas.map((p) => ({ ...p, sinLeer: 0, ...resumen[p.id] })).sort((a, b) => (b.ultimo?.id ?? 0) - (a.ultimo?.id ?? 0));
  }, [personas, mensajes]);
  const filtro = buscar.trim().toLowerCase();
  const visibles = lista.filter((p) => `${p.nombre} ${p.correo} ${p.whatsapp}`.toLowerCase().includes(filtro));
  const persona = lista.find((p) => p.id === elegida);
  const total = lista.reduce((t, p) => t + p.sinLeer, 0);

  // Los pendientes también se ven en la pestaña del navegador
  useEffect(() => { document.title = `${total ? `(${total}) ` : ""}Panel del chat | TANOSOFT`; }, [total]);
  // La conversación abierta se marca como leída
  const pendientes = persona?.sinLeer ?? 0;
  useEffect(() => { if (pendientes && mirando) marcarLeidos(elegida, true); }, [pendientes, mirando, elegida, marcarLeidos]);

  async function eliminar() {
    if (!window.confirm(`¿Eliminar todo el chat con ${persona.nombre}?\n\nSe borra para los dos y no se puede recuperar. La persona sigue registrada y puede volver a escribirte.`)) return;
    setEliminando(true);
    setAviso(await eliminarChat(persona.id) || "Chat eliminado.");
    setEliminando(false);
  }

  function abrir(id) { setElegida(id); setAviso(""); cargar(id); } // trae también los mensajes más viejos de esa persona

  return (
    <div className={`panel ${persona ? "con-chat" : ""}`}>
      <section className="asistente-panel" aria-label="Personas registradas">
        <div className="asistente-cabecera">
          <div><strong>Personas registradas: {personas.length}</strong><span className="chat-sub">{total ? `${total} sin leer` : "Todo al día"}</span></div>
          <button type="button" className="chat-salir" onClick={salir}>Salir</button>
        </div>
        <div className="panel-buscar">
          <label htmlFor="panel-buscar" className="solo-lector">Buscar persona</label>
          <input id="panel-buscar" type="search" placeholder="Buscar por nombre, correo o número" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        {estado === "error" && <p className="chat-error">No se pudieron cargar los mensajes. <button type="button" className="panel-enlace" onClick={() => cargar()}>Reintentar</button></p>}
        <ul className="panel-personas">
          {visibles.map((p) => (
            <li key={p.id}>
              <button type="button" aria-current={p.id === elegida} onClick={() => abrir(p.id)}>
                <Foto key={p.foto} src={p.foto} nombre={p.nombre} />
                <strong>{p.nombre}</strong>
                {p.sinLeer > 0 && <b aria-label={`${p.sinLeer} sin leer`}>{p.sinLeer}</b>}
                <span>{p.ultimo ? `${p.ultimo.de_admin ? "Tú: " : ""}${p.ultimo.texto}` : "Sin mensajes"}</span>
              </button>
            </li>
          ))}
          {visibles.length === 0 && <li className="chat-vacio">{personas.length ? "Nadie coincide con la búsqueda." : "Aquí aparecerán las personas que se registren."}</li>}
        </ul>
      </section>

      <section className="asistente-panel panel-chat" aria-label="Conversación">
        {persona ? (
          <>
            <div className="asistente-cabecera">
              <button type="button" className="chat-salir panel-volver" onClick={() => setElegida("")}>← Volver</button>
              <Foto key={persona.foto ?? persona.id} src={persona.foto} nombre={persona.nombre} />
              <div>
                <strong>{persona.nombre}</strong>
                <span className="chat-sub">
                  <a href={`mailto:${persona.correo}`}>{persona.correo}</a>
                  {persona.whatsapp && <> · <a href={enlaceWhatsApp(persona.whatsapp)} target="_blank" rel="noopener">WhatsApp {persona.whatsapp}</a></>}
                  {" "}· Desde el {dia(persona.creado)}
                </span>
              </div>
              {persona.ultimo && (
                <button type="button" className="chat-salir panel-eliminar" onClick={eliminar} disabled={eliminando} aria-label={`Eliminar el chat con ${persona.nombre}`}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg>
                  <span>{eliminando ? "Eliminando…" : "Eliminar chat"}</span>
                </button>
              )}
            </div>
            <p className="panel-aviso" role="status">{aviso}</p>
            <Conversacion key={persona.id} soyAdmin foto={persona.foto} nombre={persona.nombre} mensajes={mensajes.filter((m) => m.persona === persona.id)} vacio="Todavía no hay mensajes. Puedes escribir primero."
              alEnviar={(texto) => enviar(persona.id, texto, true)} />
          </>
        ) : <p className="chat-aviso">Elige una persona para ver su chat.</p>}
      </section>
    </div>
  );
}
