"use client";
// CONVERSACIÓN: la lista de mensajes y el campo para escribir. La usan el cliente y el panel.
import { useEffect, useRef, useState } from "react";
import Foto from "./Foto";

const hora = (fecha) => new Date(fecha).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// foto y nombre: los de la otra persona; salen junto a lo que ella escribe.
// soyAdmin: de qué lado de la conversación está quien mira. alEnviar devuelve "" o un error
export default function Conversacion({ mensajes, foto, nombre, soyAdmin = false, vacio, alEnviar }) {
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const lista = useRef(null);
  const campo = useRef(null);

  const ultimo = mensajes.at(-1)?.id;
  useEffect(() => { lista.current?.scrollTo({ top: lista.current.scrollHeight }); }, [ultimo]);

  async function enviar(evento) {
    evento.preventDefault();
    if (!texto.trim() || enviando) return;
    setEnviando(true);
    const problema = await alEnviar(texto);
    setError(problema);
    if (!problema) setTexto(""); // si falló, el texto se queda para reintentar
    setEnviando(false);
    campo.current?.focus();
  }

  return (
    <>
      <ol className="asistente-mensajes" ref={lista} aria-live="polite">
        {mensajes.length === 0 && <li className="chat-vacio">{vacio}</li>}
        {mensajes.map((m) => (
          <li key={m.id} className={`mensaje ${m.de_admin === soyAdmin ? "mensaje-persona" : ""}`}>
            {m.de_admin !== soyAdmin && <Foto key={foto} src={foto} nombre={nombre} />}
            <div className="mensaje-burbuja">
              <p className="chat-texto">{m.texto}</p>
              <time dateTime={m.creado}>{hora(m.creado)}{m.de_admin === soyAdmin && m.leido && " · Visto"}</time>
            </div>
          </li>
        ))}
      </ol>
      <p className="chat-error" role="status">{error}</p>
      <form className="asistente-formulario" onSubmit={enviar}>
        <label htmlFor="chat-campo" className="solo-lector">Escribe tu mensaje</label>
        <input id="chat-campo" ref={campo} type="text" autoComplete="off" placeholder="Escribe tu mensaje…" value={texto} maxLength={1000}
          onChange={(e) => setTexto(e.target.value)} />
        <button type="submit" aria-label="Enviar mensaje" disabled={!texto.trim() || enviando}>➤</button>
      </form>
    </>
  );
}
