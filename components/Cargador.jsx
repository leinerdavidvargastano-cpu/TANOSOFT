"use client";
// PANTALLA DE CARGA: el logo TS se llena de color mientras la página carga.
// - Se ve cuando <html> tiene la clase "cargando" (sección "PANTALLA DE CARGA" de globals.css).
// - Al abrir una página la pone el script de app/layout.js; al tocar un enlace a otra página, este archivo.
// - Al entrar al sitio por la portada no sale: ahí va la presentación (IntroLogo.jsx).
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { PIEZAS, CIRCUITOS } from "./logoTS";

const MINIMO = 700;    // ms que se ve como mínimo, para que no sea un parpadeo
const MAXIMO = 8000;   // si algo falla, se quita sola y nadie se queda atrapado

let desde = 0;         // cuándo empezó (0 = al abrir la página)
let reloj;

const quitar = () => document.documentElement.classList.remove("cargando");

function empezar() {
  desde = performance.now();
  document.documentElement.classList.add("cargando");
  clearTimeout(reloj);
  reloj = setTimeout(quitar, MAXIMO);
}

function terminar() {
  clearTimeout(reloj);
  reloj = setTimeout(quitar, Math.max(0, MINIMO - (performance.now() - desde)));
}

export default function Cargador() {
  const ruta = usePathname();

  // Corre al abrir el sitio y cada vez que ya se llegó a otra página
  useEffect(() => {
    if (document.readyState === "complete") { terminar(); return; }
    window.addEventListener("load", terminar);
    return () => window.removeEventListener("load", terminar);
  }, [ruta]);

  useEffect(() => {
    const alTocar = (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // abrir en otra pestaña
      const enlace = e.target.closest?.("a[href]");
      if (!enlace || enlace.target === "_blank" || enlace.hasAttribute("download")) return;
      const destino = new URL(enlace.href, location.href);
      if (destino.origin !== location.origin || destino.pathname === location.pathname) return;
      empezar();
    };
    // Al volver con la flecha "atrás", el navegador puede mostrar la página tal como quedó
    const alVolver = (e) => { if (e.persisted) quitar(); };
    document.addEventListener("click", alTocar);
    window.addEventListener("pageshow", alVolver);
    return () => {
      document.removeEventListener("click", alTocar);
      window.removeEventListener("pageshow", alVolver);
    };
  }, []);

  return (
    <div className="cargador" role="status">
      <svg viewBox="0 0 1480 960" className="cargador-ts" aria-hidden="true">
        <defs>
          <clipPath id="cargador-silueta">
            {PIEZAS.map((p) => <path key={p.d} d={p.d} />)}
          </clipPath>
        </defs>
        {CIRCUITOS.map((c, i) => (
          <g key={c.cable} className="cargador-circuito" style={{ "--i": i }}>
            <circle cx={c.cx} cy={c.cy} r="29" />
            <path d={c.cable} />
          </g>
        ))}
        <g clipPath="url(#cargador-silueta)">
          <rect className="cargador-vacio" width="1480" height="960" />
          <rect className="cargador-color" width="1480" height="960" />
        </g>
      </svg>
      <p>Cargando…</p>
    </div>
  );
}
