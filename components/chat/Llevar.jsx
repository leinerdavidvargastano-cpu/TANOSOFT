"use client";
// Lleva a cada cuenta a su lugar: el administrador a /panel y los clientes a /chat
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Llevar({ a }) {
  const router = useRouter();
  useEffect(() => { router.replace(a); }, [router, a]); // replace: "Atrás" no devuelve a esta página
  return <p className="chat-aviso" role="status">Cargando…</p>;
}
