"use client";
// FOTO DE PERFIL redonda. Si la persona no tiene foto, o no carga, muestra su inicial.
import { useState } from "react";

export default function Foto({ src, nombre }) {
  const [fallo, setFallo] = useState(false);
  if (!src || fallo) return <span className="chat-foto" aria-hidden="true">{(nombre.trim()[0] ?? "?").toUpperCase()}</span>;
  // Decorativa: el nombre ya está escrito al lado. no-referrer: Google a veces niega la foto si sabe desde qué página se pide
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="chat-foto" src={src} alt="" width="44" height="44" referrerPolicy="no-referrer" onError={() => setFallo(true)} />;
}
