// BOTÓN OFICIAL DE GOOGLE: la persona elige su cuenta en una ventana y vuelve aquí mismo,
// sin pasar por la dirección de Supabase. Guía: https://supabase.com/docs/guides/auth/social-login/auth-google
import { CONFIG } from "@/datos/config";

const DIRECCION = "https://accounts.google.com/gsi/client";
let carga; // el programa de Google se pide una sola vez

function cargarGoogle() {
  carga ??= new Promise((listo, fallo) => {
    const script = document.createElement("script");
    const espera = setTimeout(() => fallo(new Error("Google no respondió")), 8000);
    script.src = DIRECCION;
    script.async = true;
    script.onload = () => { clearTimeout(espera); listo(window.google.accounts.id); };
    script.onerror = () => { clearTimeout(espera); fallo(new Error("No cargó Google")); };
    document.head.append(script);
  }).catch((e) => { carga = undefined; throw e; });
  return carga;
}

// Código de un solo uso: evita que alguien reutilice una respuesta vieja de Google.
// A Google le llega el resumen (SHA-256) y Supabase compara con el original.
async function crearCodigo() {
  const original = crypto.randomUUID() + crypto.randomUUID();
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(original)));
  return { original, resumen: Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("") };
}

// Dibuja el botón dentro de "caja". alEntrar recibe { token, nonce } cuando la persona elige su cuenta.
export async function botonGoogle(caja, alEntrar, sigueAbierto) {
  const [google, codigo] = await Promise.all([cargarGoogle(), crearCodigo()]);
  if (!sigueAbierto()) return;
  google.initialize({
    client_id: CONFIG.chat.google,
    nonce: codigo.resumen,
    callback: ({ credential }) => alEntrar({ token: credential, nonce: codigo.original }),
  });
  caja.replaceChildren();
  google.renderButton(caja, {
    theme: "outline", size: "large", shape: "pill", text: "continue_with", logo_alignment: "center", locale: "es",
    width: Math.min(400, Math.floor(caja.clientWidth)), // Google acepta máximo 400
  });
}
