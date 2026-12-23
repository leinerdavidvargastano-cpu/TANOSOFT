// Íconos de línea del cotizador. Uso: <Icono nombre="chat" />
const TRAZOS = {
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  imagen: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m3 16 5-5 5 5 3-3 5 5" /><circle cx="16" cy="9" r="1.5" /></>,
  carrito: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M3 4h2.5l2.2 11h10.3l2-7.5H6.2" /></>,
  calendario: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  datos: <><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  rayo: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  lupa: <><circle cx="11" cy="11" r="7" /><path d="m21 21-5-5" /></>,
  online: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  escritorio: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  hibrido: <><rect x="2" y="9" width="11" height="8" rx="1.5" /><path d="M5 20h5M15 11a4 4 0 1 1 5 4h-4" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};
export default function Icono({ nombre }) {
  return <svg viewBox="0 0 24 24" className="cot-icono" aria-hidden="true">{TRAZOS[nombre]}</svg>;
}
