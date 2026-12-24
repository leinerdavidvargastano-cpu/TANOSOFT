"use client";
// COMPLETAR REGISTRO: se muestra una sola vez, después de entrar con Google.
// Pide lo que Google no entrega: el WhatsApp y la autorización para guardar los datos.
import { useState } from "react";
import Link from "next/link";
import { db, explicarError } from "@/lib/chat/supabase";
import { ERROR_WHATSAPP, esWhatsApp, formatearTelefono } from "@/lib/telefono";

export default function Completar({ usuario, alTerminar }) {
  const [whatsapp, setWhatsapp] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [errores, setErrores] = useState({});
  const [estado, setEstado] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const e = {};
    if (!esWhatsApp(whatsapp)) e.whatsapp = ERROR_WHATSAPP;
    if (!acepta) e.acepta = "Necesitamos tu autorización para guardar tus datos.";
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) return document.getElementById(`registro-${primero}`)?.focus();

    setEnviando(true);
    setEstado("");
    const { error } = await db.rpc("registrarme", { numero: whatsapp });
    if (error) { setEstado(explicarError(error)); setEnviando(false); }
    else alTerminar(); // la página abre el chat
  }

  return (
    <form className="formulario acceso" onSubmit={alEnviar} noValidate>
      <h2>Ya casi terminas</h2>
      <p className="acceso-cuenta">Entraste como <strong>{usuario.email}</strong>. <button type="button" className="panel-enlace" onClick={() => db.auth.signOut({ scope: "local" })}>Usar otra cuenta</button></p>
      <div className="campo">
        <label htmlFor="registro-whatsapp">Tu WhatsApp</label>
        <input id="registro-whatsapp" type="tel" autoComplete="tel" placeholder="Ej: 300 123 4567" value={whatsapp}
          onChange={(e) => { setWhatsapp(formatearTelefono(e.target.value)); setErrores({ ...errores, whatsapp: undefined }); }}
          aria-invalid={Boolean(errores.whatsapp)} aria-describedby={errores.whatsapp ? "error-whatsapp" : undefined} />
        {errores.whatsapp && <span className="campo-error" id="error-whatsapp">{errores.whatsapp}</span>}
      </div>
      <div className="campo">
        <label className="acceso-acepta">
          <input id="registro-acepta" type="checkbox" checked={acepta}
            onChange={(e) => { setAcepta(e.target.checked); setErrores({ ...errores, acepta: undefined }); }}
            aria-invalid={Boolean(errores.acepta)} aria-describedby={errores.acepta ? "error-acepta" : undefined} />
          <span>Autorizo que TANOSOFT guarde mi nombre, foto, correo, WhatsApp y mensajes para atenderme, según los <Link href="/terminos" target="_blank">términos</Link>.</span>
        </label>
        {errores.acepta && <span className="campo-error" id="error-acepta">{errores.acepta}</span>}
      </div>
      <button type="submit" className="boton" disabled={enviando}>{enviando ? "Un momento…" : "Registrarme y chatear"}</button>
      <p className="formulario-estado" role="status">{estado}</p>
    </form>
  );
}
