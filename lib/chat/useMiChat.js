"use client";
// EL CHAT DEL LADO DEL CLIENTE. Lo comparten la página /chat y el chat flotante.
import { useEffect } from "react";
import { CONFIG } from "@/datos/config";
import { useMensajes } from "./useChat";

const { web3formsKey } = CONFIG.contacto;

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

// abierto: ¿la conversación está a la vista? Solo entonces las respuestas cuentan como vistas
export function useMiChat({ id, nombre }, abierto = true) {
  const { mensajes, estado, mirando, cargar, enviar, marcarLeidos } = useMensajes(id);
  const porLeer = mensajes.filter((m) => m.de_admin && !m.leido);
  const sinLeer = porLeer.length;

  useEffect(() => { if (sinLeer && mirando && abierto) marcarLeidos(id, false); }, [sinLeer, mirando, abierto, id, marcarLeidos]);

  async function alEnviar(texto) {
    // Un solo correo por tanda: si ya hay algo sin leer, el aviso ya se envió
    const yaAvisado = mensajes.some((m) => !m.de_admin && !m.leido);
    const problema = await enviar(id, texto, false);
    if (!problema && !yaAvisado) avisarPorCorreo(nombre);
    return problema;
  }

  return { mensajes, estado, mirando, cargar, alEnviar, porLeer };
}
