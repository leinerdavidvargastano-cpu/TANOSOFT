"use client";
// CHAT FLOTANTE: acompaña por toda la página a quien ya entró al chat y le avisa cuando TANOSOFT contesta.
// Aquí solo se decide si hace falta; el chat (y Supabase) se descargan únicamente para esas personas.
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useHaySesion } from "@/lib/chat/haySesion";

const MiniChat = dynamic(() => import("./chat/MiniChat"), { ssr: false });

export default function ChatFlotante() {
  const haySesion = useHaySesion();
  const ruta = usePathname();
  if (!haySesion || /^\/(chat|panel|escuela)(\/|$)/.test(ruta)) return null; // ahí ya está el chat completo; la escuela es solo para aprender
  return <MiniChat />;
}
