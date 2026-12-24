// ¿Esta persona ya entró al chat? Mira la sesión que Supabase deja guardada en el navegador,
// sin cargar Supabase en todas las páginas. La usan el menú y el chat flotante.
import { useSyncExternalStore } from "react";

const haySesion = () => {
  try { return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k)); } catch { return false; }
};
function alCambiarSesion(avisar) {
  window.addEventListener("storage", avisar);        // entró o salió en otra pestaña
  window.addEventListener("sesion-chat", avisar);    // entró o salió aquí (lib/chat/useChat.js)
  return () => { window.removeEventListener("storage", avisar); window.removeEventListener("sesion-chat", avisar); };
}
export const useHaySesion = () => useSyncExternalStore(alCambiarSesion, haySesion, () => false);
