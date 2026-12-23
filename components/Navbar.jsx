"use client";
// Corre en el navegador: usa estado (menú abierto, scroll, enlace activo).

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import JuegoBarra from "./JuegoBarra";

// Los enlaces del menú. Cada href="#algo" apunta a una sección con ese id.
const ENLACES = [
  { href: "#inicio", texto: "Inicio" },
  { href: "#servicios", texto: "Servicios" },
  { href: "#proyectos", texto: "Proyectos" },
  { href: "#sobre-mi", texto: "Sobre mí" },
  { href: "#tecnologias", texto: "Tecnologías" },
  { href: "#contacto", texto: "Contacto" },
];

// ¿Esta persona ya entró al chat? Mira la sesión que Supabase deja guardada en el navegador,
// sin cargar Supabase en todas las páginas. Solo cambia el texto del botón.
const haySesion = () => {
  try { return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k)); } catch { return false; }
};
function alCambiarSesion(avisar) {
  window.addEventListener("storage", avisar);        // entró o salió en otra pestaña
  window.addEventListener("sesion-chat", avisar);    // entró o salió aquí (lib/chat/useChat.js)
  return () => { window.removeEventListener("storage", avisar); window.removeEventListener("sesion-chat", avisar); };
}

// prefijo: en la portada los enlaces son "#servicios"; en otras páginas (como el detalle
// de un servicio) se les antepone "/" para que lleven a la portada: "/#servicios".
// activoInicial: qué enlace se marca al cargar en otras páginas ("" = ninguno)
export default function Navbar({ prefijo = "", activoInicial = "" }) {
  // useState: una variable que, al cambiar, hace que React vuelva a dibujar el componente
  const [abierto, setAbierto] = useState(false);   // ¿menú del celular abierto?
  const [conFondo, setConFondo] = useState(false); // ¿ya bajó la página?
  const [activo, setActivo] = useState(prefijo ? activoInicial : "#inicio"); // sección visible ahora

  // ---------- BARRA: FONDO MÁS FIRME AL DESPLAZARSE ----------
  useEffect(() => {
    const actualizar = () => setConFondo(window.scrollY > 20);
    actualizar(); // por si la página abre ya desplazada
    window.addEventListener("scroll", actualizar, { passive: true });
    return () => window.removeEventListener("scroll", actualizar);
  }, []);

  // ---------- CERRAR CON ESCAPE ----------
  // Depende de "abierto": se vuelve a conectar cada vez que cambia
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (evento) => {
      if (evento.key === "Escape") {
        setAbierto(false);
        document.getElementById("boton-menu")?.focus();
      }
    };
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [abierto]);

  // ---------- ENLACE ACTIVO SEGÚN LA SECCIÓN VISIBLE ----------
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) setActivo("#" + entrada.target.id);
        });
      },
      // Franja delgada en el centro de la pantalla: la sección que la cruza es la activa
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, []);

  const cerrar = () => setAbierto(false);
  const conSesion = useSyncExternalStore(alCambiarSesion, haySesion, () => false);

  return (
    // className con plantilla `${}`: agrega "con-fondo" solo si conFondo es true
    <header className={`barra ${conFondo ? "con-fondo" : ""}`}>
      {/* Fondo animado: Tanix persiguiendo virus en la franja de abajo */}
      <JuegoBarra />
      <nav className="contenedor barra-interior" aria-label="Navegación principal">

        <a href={`${prefijo}#inicio`} className="logo" aria-label="TANOSOFT, ir al inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-icono.png" alt="Logo de TANOSOFT" className="logo-marca" width="40" height="40" />
          <span className="logo-texto">TANO<span>SOFT</span></span>
        </a>

        {/* Botón hamburguesa: solo se ve en pantallas pequeñas (lo controla el CSS) */}
        <button
          className={`hamburguesa ${abierto ? "abierto" : ""}`}
          id="boton-menu"
          type="button"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={abierto}
          aria-controls="menu"
          onClick={() => setAbierto(!abierto)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`menu ${abierto ? "abierto" : ""}`} id="menu">
          {ENLACES.map((enlace) => (
            <li key={enlace.href}>
              <a
                href={prefijo + enlace.href}
                className={activo === enlace.href ? "activo" : undefined}
                // aria-current: le dice al lector de pantalla "estás en esta sección"
                aria-current={activo === enlace.href ? "location" : undefined}
                onClick={cerrar}
              >
                {enlace.texto}
              </a>
            </li>
          ))}
          <li>
            <Link href="/chat" className="boton boton-secundario" onClick={cerrar}>{conSesion ? "Mi chat" : "Iniciar sesión"}</Link>
          </li>
          <li>
            {/* El botón amarillo abre el cotizador */}
            <Link href="/cotizador" className="boton" onClick={cerrar}>Cotizar</Link>
          </li>
        </ul>

      </nav>
    </header>
  );
}
