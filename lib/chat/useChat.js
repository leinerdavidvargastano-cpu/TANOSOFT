"use client";
// HOOKS DEL CHAT: la sesión y los mensajes en vivo. Los usan la página del chat y el panel.
import { useCallback, useEffect, useRef, useState } from "react";
import { db } from "./supabase";

// undefined: todavía no se sabe · null: no ha entrado · objeto: la persona que entró
export function useSesion() {
  const [usuario, setUsuario] = useState(db ? undefined : null);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_evento, sesion) => {
      // Si es la misma persona se deja el objeto anterior, para no volver a cargar el chat
      window.dispatchEvent(new Event("sesion-chat")); // el menú cambia "Iniciar sesión" por "Mi chat"
      setUsuario((u) => (u && u.id === sesion?.user.id ? u : sesion?.user ?? null));
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return usuario;
}

// El registro de quien entró. undefined: cargando · null: falta completarlo
// false: no se pudo cargar · { admin: true }: es quien contesta, su lugar es el panel
export function usePerfil(id) {
  const [perfil, setPerfil] = useState(undefined);
  const cargar = useCallback(async () => {
    const [admin, { data, error }] = await Promise.all([
      db.rpc("es_admin"),
      db.from("perfiles").select("id, nombre").eq("id", id).limit(1),
    ]);
    if (admin.error || error) setPerfil(false);
    else setPerfil(admin.data ? { admin: true } : data[0] ?? null);
  }, [id]);
  useEffect(() => { const t = setTimeout(cargar); return () => clearTimeout(t); }, [cargar]);
  return [perfil, cargar];
}

// persona: el id de quien chatea, o null para traer los de todos (panel)
export function useMensajes(persona) {
  const [mensajes, setMensajes] = useState([]);
  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [mirando, setMirando] = useState(!document.hidden); // ¿la pestaña está a la vista?
  const conectado = useRef(false);

  // Junta sin repetir: el mismo mensaje puede llegar por la carga y por el aviso en vivo
  const unir = useCallback((nuevos) => {
    setMensajes((actuales) => {
      const porId = new Map(actuales.map((m) => [m.id, m]));
      for (const m of nuevos) porId.set(m.id, { ...porId.get(m.id), ...m });
      return [...porId.values()].sort((a, b) => a.id - b.id);
    });
  }, []);

  const cargar = useCallback(async (de = persona) => {
    let consulta = db.from("mensajes").select("id, persona, de_admin, texto, leido, creado").order("id", { ascending: false }).limit(de ? 300 : 1000);
    if (de) consulta = consulta.eq("persona", de);
    const { data, error } = await consulta;
    if (error) return setEstado((e) => (e === "listo" ? e : "error")); // si ya había mensajes, se dejan
    unir(data);
    setEstado("listo");
  }, [persona, unir]);

  useEffect(() => {
    const canal = db
      .channel(`mensajes-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "mensajes", ...(persona && { filter: `persona=eq.${persona}` }) },
        ({ new: m }) => m?.id && unir([m]));
    try {
      canal.subscribe((aviso) => {
        conectado.current = aviso === "SUBSCRIBED";
        if (conectado.current) cargar(); // trae lo que llegó mientras no había conexión
      });
    } catch {} // el navegador bloquea la conexión en vivo: queda el respaldo de abajo
    const primera = setTimeout(cargar);
    // Respaldo: si la conexión en vivo falla, pregunta cada 10 segundos
    const respaldo = setInterval(() => { if (!conectado.current && !document.hidden) cargar(); }, 10000);
    const alVolver = () => { setMirando(!document.hidden); if (!document.hidden) cargar(); };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      clearTimeout(primera);
      clearInterval(respaldo);
      document.removeEventListener("visibilitychange", alVolver);
      db.removeChannel(canal);
    };
  }, [persona, cargar, unir]);

  // Devuelve "" si se envió, o el motivo si no
  async function enviar(para, texto, de_admin) {
    const { data, error } = await db.from("mensajes").insert({ persona: para, de_admin, texto: texto.trim() }).select().single();
    if (error) {
      return error.message?.includes("demasiados_mensajes")
        ? "Vas muy rápido. Espera un minuto y vuelve a enviarlo."
        : "No se envió. Revisa tu internet e inténtalo de nuevo.";
    }
    unir([data]);
    return "";
  }

  // Marca como leído lo que recibió quien está mirando la conversación
  const marcarLeidos = useCallback(async (de, soyAdmin) => {
    const { data } = await db.from("mensajes").update({ leido: true })
      .eq("persona", de).eq("de_admin", !soyAdmin).eq("leido", false).select();
    if (data) unir(data);
  }, [unir]);

  return { mensajes, estado, mirando, cargar, enviar, marcarLeidos };
}
