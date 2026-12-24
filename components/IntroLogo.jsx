"use client";
// INTRO DEL LOGO: al entrar a la portada, el logo de TANOSOFT se arma por piezas, se corre
// hasta su lugar en el menú y después aparece el resto de la página.
// - El dibujo es SVG (la T y la S en 5 piezas, más los circuitos) y el movimiento es CSS
//   (sección "INTRO DEL LOGO" de globals.css).
// - Sale una vez por visita, al entrar por la portada: el script de app/layout.js pone la clase "intro" en <html>.
//   Sin esa clase, este bloque está oculto.
// - Se ve completa: tocar la pantalla no la corta. Solo la saltan el botón "Saltar" y la tecla Escape.
import { useEffect, useRef } from "react";
import { PIEZAS, CIRCUITOS } from "./logoTS";

const cerrar = () => document.documentElement.classList.remove("intro");
const conEscape = (e) => { if (e.key === "Escape") cerrar(); };

export default function IntroLogo() {
  const centro = useRef(null);

  useEffect(() => {
    if (!document.documentElement.classList.contains("intro")) return;

    // Cuánto debe moverse y encogerse el logo grande para quedar justo encima del logo del menú
    const medir = () => {
      const menu = document.querySelector(".logo-marca")?.getBoundingClientRect();
      const caja = centro.current?.getBoundingClientRect();
      if (!menu || !caja) return;
      const ancho = caja.width * 0.88;             // .intro-ts mide el 88% de la caja
      const alto = (ancho * 960) / 1480;           // proporción del dibujo (viewBox)
      const estilo = centro.current.style;
      estilo.setProperty("--ir-x", `${menu.left + menu.width / 2 - (caja.left + caja.width / 2)}px`);
      estilo.setProperty("--ir-y", `${menu.top + menu.height / 2 - (caja.top + alto / 2)}px`);
      estilo.setProperty("--ir-escala", (menu.width * 0.72) / ancho);
    };
    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("keydown", conEscape);
    return () => {
      window.removeEventListener("keydown", conEscape);
      window.removeEventListener("resize", medir);
      // Si se cambió de página a mitad de la animación, se quita. Se comprueba un instante después
      // porque en desarrollo React desmonta y vuelve a montar cada componente al cargar.
      setTimeout(() => { if (!document.querySelector(".intro-logo")) cerrar(); });
    };
  }, []);

  return (
    <div
      className="intro-logo"
      // Las animaciones de las piezas también avisan aquí: solo importa la del fondo
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) cerrar(); }}
    >
      <div className="intro-centro" ref={centro} aria-hidden="true">
        <svg viewBox="0 0 1480 960" className="intro-ts">
          <defs>
            <linearGradient id="intro-color" gradientUnits="userSpaceOnUse" x1="0" y1="38" x2="0" y2="915">
              <stop offset="0" stopColor="#d3173f" />
              <stop offset="1" stopColor="#7c1631" />
            </linearGradient>
            <linearGradient id="intro-luz">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="intro-silueta">
              {PIEZAS.map((p) => <path key={p.d} d={p.d} />)}
            </clipPath>
          </defs>

          {CIRCUITOS.map((c, i) => (
            <g key={c.cable} className="intro-circuito" style={{ "--t": `${1.15 + i * 0.08}s` }}>
              <circle cx={c.cx} cy={c.cy} r="29" />
              {/* pathLength="1": el cable mide "1", así el CSS lo dibuja sin saber su largo */}
              <path d={c.cable} pathLength="1" />
            </g>
          ))}

          {PIEZAS.map((p) => (
            <path
              key={p.d}
              d={p.d}
              className="intro-pieza"
              fill="url(#intro-color)"
              style={{ "--x": `${p.x}px`, "--y": `${p.y}px`, "--giro": `${p.giro}deg`, "--t": `${p.t}s` }}
            />
          ))}

          {/* Brillo que cruza el logo ya armado */}
          <g clipPath="url(#intro-silueta)">
            <rect className="intro-brillo" x="-420" y="-40" width="360" height="1040" fill="url(#intro-luz)" />
          </g>
        </svg>

        <p className="intro-nombre">
          {[..."TANOSOFT"].map((letra, i) => (
            <span key={i} style={{ "--t": `${1.6 + i * 0.045}s` }}><b className={i < 4 ? "fuerte" : ""}>{letra}</b></span>
          ))}
        </p>
        <p className="intro-lema">Desarrollamos soluciones, impulsamos tu negocio</p>
      </div>
      <button type="button" className="intro-saltar" onClick={cerrar}>Saltar</button>
    </div>
  );
}
