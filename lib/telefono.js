// TELÉFONOS: una sola regla para todos los formularios (chat, contacto y cotizador).
// - Colombia: 10 números. Se escribe con o sin +57.
// - Otro país: empieza por "+" y el código del país; máximo 15 números (norma internacional E.164).

const cifras = (texto) => String(texto ?? "").replace(/\D/g, "");

// Mientras la persona escribe: quita letras, no deja pasar del límite y separa así: 300 123 4567
export function formatearTelefono(texto) {
  let n = cifras(texto);
  const conMas = String(texto ?? "").trim().startsWith("+");
  if (conMas && !n.startsWith("57")) return "+" + n.slice(0, 15);
  if (conMas) n = n.slice(2);
  else if (n.length > 10 && n.startsWith("57")) n = n.slice(2); // pegó 573001234567 sin el "+"
  n = n.slice(0, 10);
  return [conMas && "+57", n.slice(0, 3), n.slice(3, 6), n.slice(6)].filter(Boolean).join(" ");
}

const repetido = (n) => /^(\d)\1+$/.test(n); // 3333333333

// ¿Es un número al que se le puede escribir por WhatsApp? En Colombia, un celular: empieza por 3
export function esWhatsApp(texto) {
  let n = cifras(texto);
  const conMas = String(texto ?? "").trim().startsWith("+");
  if (conMas && !n.startsWith("57")) return /^[1-9]\d{7,14}$/.test(n) && !repetido(n);
  if (conMas) n = n.slice(2);
  return /^3\d{9}$/.test(n) && !repetido(n);
}

// Para llamadas también sirve un fijo de Colombia: 60 + ciudad + número (10 en total)
export function esTelefono(texto) {
  return esWhatsApp(texto) || /^(57)?60\d{8}$/.test(cifras(texto));
}

export const ERROR_WHATSAPP = "Escribe un celular de 10 números, por ejemplo 300 123 4567. Si es de otro país, empieza con + y el código.";
