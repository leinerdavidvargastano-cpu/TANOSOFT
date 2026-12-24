// CONEXIÓN CON SUPABASE: cuentas de las personas y mensajes del chat.
// La dirección y la llave pública se ponen en datos/config.js -> chat.
import { createClient } from "@supabase/supabase-js";
import { CONFIG } from "@/datos/config";

const { url, llave } = CONFIG.chat;
// La llave secreta daría acceso a todo: si la pegan por error, el chat no arranca
const esSecreta = llave.startsWith("sb_secret_");
if (esSecreta) console.error("datos/config.js: esa es la llave SECRETA. Usa la que empieza por sb_publishable_");

// null mientras falten los datos: las páginas muestran WhatsApp en su lugar
export const db = url && llave && !esSecreta ? createClient(url, llave, { auth: { flowType: "pkce" } }) : null;

// Google devuelve a la persona con "error" en la dirección si canceló o algo falló
export const volvioConError = typeof window !== "undefined" && /[?&#]error=/.test(location.search + location.hash);

// Errores en palabras sencillas
const ERRORES = {
  whatsapp_invalido: "Revisa el número de WhatsApp: son 10 números y empieza por 3.",
  entra_con_google: "Sal y vuelve a entrar con tu cuenta.",
  confirma_tu_correo: "Falta confirmar tu correo. Sal y vuelve a entrar.",
  over_request_rate_limit: "Hiciste muchos intentos. Espera unos minutos.",
};
export const explicarError = (error) => ERRORES[error?.code] ?? ERRORES[error?.message] ?? "No se pudo conectar. Revisa tu internet e inténtalo de nuevo.";
