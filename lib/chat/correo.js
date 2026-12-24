// ENTRAR CON CORREO Y CONTRASEÑA. La contraseña la guarda y la revisa Supabase: aquí nunca queda.
// Los códigos llegan por correo (diseños en correo/supabase-*.html).
import { db } from "./supabase";

export const CLAVE_MIN = 8;
export const CLAVE_MAX = 72; // más allá de 72, Supabase no la acepta
export const esCorreo = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t);

const ERRORES = {
  invalid_credentials: "El correo o la contraseña no coinciden. Si no tienes cuenta, regístrate. Si siempre entras con Google, usa ese botón.",
  otp_expired: "El código no es correcto o ya venció. Revísalo o pide uno nuevo.",
  weak_password: "Esa contraseña es fácil de adivinar. Prueba con una más larga, con letras y números.",
  email_address_invalid: "Revisa el correo: parece que no existe.",
  over_email_send_rate_limit: "Ya te enviamos un código hace poco. Espera un minuto y vuelve a intentarlo.",
  over_request_rate_limit: "Hiciste muchos intentos. Espera unos minutos.",
  email_provider_disabled: "Por ahora solo se puede entrar con Google.",
  signup_disabled: "Por ahora no se pueden crear cuentas nuevas.",
  user_banned: "Esta cuenta está bloqueada. Escríbenos por WhatsApp.",
};
export const explicar = (error) => ERRORES[error?.code] ?? "No se pudo completar. Revisa tu internet e inténtalo de nuevo.";

export const iniciarSesion = (correo, clave) => db.auth.signInWithPassword({ email: correo, password: clave });

// Devuelve { error, existe }. existe: ese correo ya tiene cuenta (Supabase responde sin identidades)
export async function crearCuenta({ nombre, correo, clave }) {
  const { data, error } = await db.auth.signUp({ email: correo, password: clave, options: { data: { full_name: nombre } } });
  const existe = error ? ["user_already_exists", "email_exists"].includes(error.code) : data.user?.identities?.length === 0;
  return { error: existe ? null : error, existe };
}

export const reenviarCodigo = (correo) => db.auth.resend({ type: "signup", email: correo });
export const pedirCodigoClave = (correo) => db.auth.resetPasswordForEmail(correo);

// Al aceptar el código, Supabase ya abre la sesión. Mientras esto sea true, la página espera (useSesion)
// para que el formulario no desaparezca antes de guardar la contraseña nueva.
let cambiando = false;
export const cambiandoClave = () => cambiando;

// tipo: "signup" (confirmar la cuenta) o "recovery" (olvidé mi contraseña).
// Al confirmar también se guarda la contraseña: si otra persona había empezado un registro con este
// correo, la cuenta queda con la de quien sí recibió el código.
// Devuelve { error, verificado }. verificado: el código ya se usó; al reintentar solo falta la contraseña
export async function usarCodigo(tipo, { correo, codigo, clave }, verificado) {
  if (!verificado) {
    cambiando = true;
    const { error } = await db.auth.verifyOtp({ email: correo, token: codigo, type: tipo });
    cambiando = false;
    if (error) return { error, verificado: false };
  }
  const { error } = await db.auth.updateUser({ password: clave });
  if (error && error.code !== "same_password") return { error, verificado: true };
  await db.auth.signOut({ scope: "others" }); // saca a quien estuviera usando la contraseña vieja
  if (error) await db.auth.refreshSession();  // era la misma contraseña: solo falta abrir el chat
  return { error: null, verificado: true };
}
