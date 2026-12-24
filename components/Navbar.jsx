"use client";
// Corre en el navegador: usa estado (menú abierto, scroll, enlace activo).

import { useEffect, useState } from "react";
import Link from "next/link";
import JuegoBarra from "./JuegoBarra";
import { useHaySesion } from "@/lib/chat/haySesion";

// Iconos del menú: dibujos de línea en una caja de 24 x 24
const ICONOS = {
  inicio: <><path d="M3 11l9-8 9 8" /><path d="M5 9.5V21h14V9.5M10 21v-6h4v6" /></>,
  servicios: <><rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" /></>,
  proyectos: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V4h6v3M3 12.5h18" /></>,
  escuela: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.2V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.8M22 9v6" /></>,
  sobreMi: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>,
  contacto: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></>,
  entrar: <><path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5" /><path d="M4 12h11M11 8l4 4-4 4" /></>,
  chat: <path d="M4 5h16v11H10l-5 4v-4H4z" />,
  cotizar: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" /></>,
};
// Decorativo: el texto de al lado ya dice a dónde lleva
const Icono = ({ nombre }) => <svg viewBox="0 0 24 24" className="menu-icono" aria-hidden="true">{ICONOS[nombre]}</svg>;

// Los enlaces del menú. Cada href="#algo" apunta a una sección con ese id; "/algo" es otra página.
const ENLACES = [
  { href: "#inicio", texto: "Inicio", icono: "inicio" },
  { href: "#servicios", texto: "Servicios", icono: "servicios" },
  { href: "#proyectos", texto: "Proyectos", icono: "proyectos" },
  { href: "/escuela", texto: "Escuela", icono: "escuela" },
  { href: "#sobre-mi", texto: "Sobre mí", icono: "sobreMi" },
  { href: "#contacto", texto: "Contacto", icono: "contacto" },
];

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
  const conSesion = useHaySesion();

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
                href={enlace.href.startsWith("#") ? prefijo + enlace.href : enlace.href}
                className={activo === enlace.href ? "activo" : undefined}
                // aria-current: le dice al lector de pantalla "estás en esta sección"
                aria-current={activo === enlace.href ? "location" : undefined}
                onClick={cerrar}
              >
                <Icono nombre={enlace.icono} />{enlace.texto}
              </a>
            </li>
          ))}
          <li>
            <Link href="/chat" className="boton boton-secundario" onClick={cerrar}>
              <Icono nombre={conSesion ? "chat" : "entrar"} />{conSesion ? "Mi chat" : "Iniciar sesión"}
            </Link>
          </li>
          <li>
            {/* El botón amarillo abre el cotizador */}
            <Link href="/cotizador" className="boton" onClick={cerrar}><Icono nombre="cotizar" />Cotizar</Link>
          </li>
        </ul>

      </nav>
    </header>
  );
}
