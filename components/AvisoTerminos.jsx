"use client";
// AVISO DE TÉRMINOS: franja fija en la parte de abajo de la pantalla.
// Aparece la primera vez que alguien visita el sitio; al pulsar "Aceptar" se guarda
// en el navegador (localStorage) y no vuelve a salir.
import { useSyncExternalStore } from "react";
import Link from "next/link";

const CLAVE = "tanosoft-terminos";
// Si algún día cambias los términos y quieres que todos vuelvan a aceptarlos,
// sube este número (por ejemplo a "2").
const VERSION = "1";
const EVENTO = "tanosoft-terminos-cambio";

// useSyncExternalStore lee un dato que vive fuera de React (aquí, localStorage)
function suscribir(avisar) {
  window.addEventListener("storage", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}
function yaAcepto() {
  try {
    return localStorage.getItem(CLAVE) === VERSION;
  } catch {
    return false; // navegador sin localStorage (modo muy privado): se muestra el aviso
  }
}
// En el servidor no hay localStorage: se asume "aceptado" para no pintar el aviso
// y que no aparezca y desaparezca de golpe al cargar.
const enServidor = () => true;

export default function AvisoTerminos() {
  const aceptado = useSyncExternalStore(suscribir, yaAcepto, enServidor);
  if (aceptado) return null;

  function aceptar() {
    try {
      localStorage.setItem(CLAVE, VERSION);
    } catch {}
    window.dispatchEvent(new Event(EVENTO)); // avisa al componente que ya se aceptó
  }

  return (
    <div className="aviso-terminos" role="region" aria-label="Aviso de términos y condiciones">
      <p>
        Al usar este sitio aceptas nuestros{" "}
        <Link href="/terminos">términos y condiciones</Link> y el tratamiento de tus datos para
        responder tus mensajes.
      </p>
      <div className="aviso-terminos-botones">
        <Link href="/terminos" className="boton boton-secundario">Leer términos</Link>
        <button type="button" className="boton" onClick={aceptar}>Aceptar</button>
      </div>
    </div>
  );
}
