"use client";
// ACCESO: se entra con Google o con correo y contraseña. Sirve para el chat y para el panel.
// soloGoogle: el panel no ofrece contraseña, porque la cuenta de Google ya tiene verificación en dos pasos.
import { useEffect, useRef, useState } from "react";
import { db, explicarError, volvioConError } from "@/lib/chat/supabase";
import { botonGoogle } from "@/lib/chat/google";
import ConCorreo from "./ConCorreo";

export default function Acceso({ titulo, texto, soloGoogle = false }) {
  const [estado, setEstado] = useState(volvioConError ? "No se completó la entrada con Google. Inténtalo de nuevo." : "");
  const [abriendo, setAbriendo] = useState(false);
  // Google no deja entrar desde el navegador interno de estas aplicaciones
  const enOtraApp = /FBAN|FBAV|Instagram|TikTok|musical_ly/i.test(navigator.userAgent);

  const caja = useRef(null);
  const [falloBoton, setFalloBoton] = useState(false);

  // Botón oficial de Google. Si no carga (un bloqueador, por ejemplo), queda la forma anterior.
  useEffect(() => {
    let abierto = true;
    botonGoogle(caja.current, async ({ token, nonce }) => {
      setEstado("Entrando…");
      const { error } = await db.auth.signInWithIdToken({ provider: "google", token, nonce });
      if (error && abierto) setEstado("No se completó la entrada con Google. Usa la otra forma de entrar, aquí abajo.");
    }, () => abierto).catch(() => { if (abierto) setFalloBoton(true); });
    return () => { abierto = false; };
  }, []);

  // Forma anterior: lleva a la página de Google pasando por Supabase
  async function entrar() {
    setAbriendo(true);
    setEstado("");
    const { error } = await db.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } },
    });
    if (error) { setEstado(explicarError(error)); setAbriendo(false); } // sin error, el navegador ya va hacia Google
  }

  return (
    <div className="formulario acceso acceso-entrar">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/logo-icono.png" alt="" className="acceso-logo" width="72" height="72" />
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {enOtraApp && <p className="acceso-otra-app">Abre esta página en Chrome o Safari: Google no permite entrar desde esta aplicación.{!soloGoogle && " También puedes usar tu correo y contraseña."}</p>}
      {!falloBoton && <div ref={caja} className="acceso-google"><span>Cargando Google…</span></div>}
      {falloBoton && <button type="button" className="boton boton-google" disabled={abriendo} onClick={entrar}>
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        {abriendo ? "Abriendo Google…" : "Continuar con Google"}
      </button>}
      <p className="formulario-estado acceso-estado" role="status">{estado}</p>
      {!falloBoton && <button type="button" className="acceso-otra-forma" disabled={abriendo} onClick={entrar}>¿No te abre Google? Entra de otra forma</button>}
      {!soloGoogle && <><p className="acceso-o"><span>o con tu correo</span></p><ConCorreo /></>}
    </div>
  );
}
