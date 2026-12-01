"use client";
// Ventana de código que se escribe sola. Corre en el navegador (usa estado y temporizadores).

import { useEffect, useState, useSyncExternalStore } from "react";

// ----- 1. EL CÓDIGO QUE SE VA A ESCRIBIR -----
// Cada archivo es una lista de líneas, y cada línea una lista de "trozos" [tipo, texto].
// El tipo define el color (clases .t-p, .t-tag... en globals.css).
const p    = (t) => ["p", t];     // puntuación
const tx   = (t) => ["tx", t];    // texto normal
const tag  = (t) => ["tag", t];   // etiquetas, selectores y palabras clave
const attr = (t) => ["attr", t];  // atributos, propiedades y funciones
const str  = (t) => ["str", t];   // valores y textos entre comillas
const com  = (t) => ["com", t];   // comentarios

const ARCHIVOS = {
  "page.js": [
    [tag("export default function"), p(" "), attr("Inicio"), p("() {")],
    [p("  "), tag("return"), p(" (")],
    [p("    <"), tag("section"), p(" "), attr("className"), p("="), str('"hero"'), p(">")],
    [p("      <"), tag("h1"), p(">"), tx("TANOSOFT"), p("</"), tag("h1"), p(">")],
    [p("      <"), tag("p"), p(">"), tx("Desarrollamos soluciones,"), p("</"), tag("p"), p(">")],
    [p("      <"), tag("p"), p(">"), tx("construimos futuro."), p("</"), tag("p"), p(">")],
    [p("    </"), tag("section"), p(">")],
    [p("  );")],
    [p("}")],
  ],
  "globals.css": [
    [tag(":root"), p(" {")],
    [p("  "), attr("--vino"), p(": "), str("#5e0114"), p(";")],
    [p("  "), attr("--acento"), p(": "), str("#a11735"), p(";")],
    [p("}")],
    [],
    [tag(".hero"), p(" {")],
    [p("  "), attr("background"), p(": "), str("var(--vino)"), p(";")],
    [p("  "), attr("color"), p(": "), str("#f3eeef"), p(";")],
    [p("  "), attr("min-height"), p(": "), str("100vh"), p(";")],
    [p("}")],
  ],
  "app.js": [
    [com("// Desarrollamos soluciones")],
    [tag("const"), p(" "), attr("marca"), p(" = "), str('"TANOSOFT"'), p(";")],
    [],
    [tag("function"), p(" "), attr("crearFuturo"), p("(idea) {")],
    [p("  "), tag("const"), p(" web = "), attr("construir"), p("(idea);")],
    [p("  "), tag("return"), p(" web."), attr("publicar"), p("();")],
    [p("}")],
    [],
    [attr("crearFuturo"), p("("), str('"tu negocio"'), p(");")],
  ],
};

const NOMBRES = Object.keys(ARCHIVOS);

// ----- 2. "PASOS" DE ESCRITURA -----
// Cada letra es un paso, y el final de cada línea es un paso más (una pausa corta).
// Contar pasos nos deja guardar en el estado UN solo número: cuántos pasos van escritos.
function contarPasos(lineas) {
  return lineas.reduce(
    (total, trozos) => total + trozos.reduce((s, [, texto]) => s + texto.length, 0) + 1,
    0
  );
}

// ¿Cuánto esperar antes del siguiente paso?
function demora(lineas, paso) {
  let i = 0;
  for (const trozos of lineas) {
    for (const [, texto] of trozos) {
      for (const caracter of texto) {
        if (i === paso) return caracter === " " ? 15 : 30 + Math.random() * 35;
        i++;
      }
    }
    if (i === paso) return 200; // fin de línea
    i++;
  }
  return 0;
}

// Lee la preferencia "reducir movimiento" del dispositivo y se actualiza si cambia.
// useSyncExternalStore: la forma de React de leer algo que vive fuera de React
// (aquí, una configuración del navegador).
const CONSULTA = "(prefers-reduced-motion: reduce)";
function useReducirMovimiento() {
  return useSyncExternalStore(
    (avisar) => {
      const media = window.matchMedia(CONSULTA);
      media.addEventListener("change", avisar);
      return () => media.removeEventListener("change", avisar);
    },
    () => window.matchMedia(CONSULTA).matches, // en el navegador
    () => false                                // en el servidor (al generar el HTML)
  );
}

export default function VentanaCodigo() {
  const [archivo, setArchivo] = useState(NOMBRES[0]); // pestaña activa
  const [escritos, setEscritos] = useState(0);        // pasos ya escritos
  const [giro, setGiro] = useState({ x: 0, y: 0 });   // inclinación 3D
  const reducir = useReducirMovimiento();             // ¿pidió menos movimiento?

  const lineas = ARCHIVOS[archivo];
  const total = contarPasos(lineas);

  // ----- 3. EL MOTOR: cada vez que "escritos" cambia, programa el siguiente paso -----
  useEffect(() => {
    if (reducir) return; // sin animación: se muestra completo (ver "visibles" abajo)

    let temporizador;
    if (escritos < total) {
      temporizador = setTimeout(() => setEscritos(escritos + 1), demora(lineas, escritos));
    } else {
      // Terminó: espera 3,5 s y pasa al siguiente archivo (en círculo)
      temporizador = setTimeout(() => {
        setArchivo(NOMBRES[(NOMBRES.indexOf(archivo) + 1) % NOMBRES.length]);
        setEscritos(0);
      }, 3500);
    }
    // Limpieza: si cambia algo antes de tiempo (ej. clic en otra pestaña), cancela el temporizador
    return () => clearTimeout(temporizador);
  }, [escritos, total, archivo, lineas, reducir]);

  const visibles = reducir ? total : escritos;

  // Clic en una pestaña: escribe ese archivo desde el principio
  function elegir(nombre) {
    setArchivo(nombre);
    setEscritos(0);
  }

  // ----- 4. INCLINACIÓN 3D SEGUIDA DEL MOUSE -----
  function alMover(evento) {
    if (reducir || evento.pointerType !== "mouse") return;
    const caja = evento.currentTarget.getBoundingClientRect();
    const x = (evento.clientX - caja.left) / caja.width - 0.5;  // entre -0.5 y 0.5
    const y = (evento.clientY - caja.top) / caja.height - 0.5;
    setGiro({ x, y });
  }

  // ----- 5. DIBUJAR LAS LÍNEAS -----
  // Recorremos los pasos: lo que ya se "escribió" se muestra, lo demás no.
  let paso = 0;
  const lineasDibujadas = [];
  for (let n = 0; n < lineas.length; n++) {
    if (paso > visibles) break;          // esta línea todavía no empieza
    const trozosDibujados = lineas[n].map(([tipo, texto], t) => {
      const letras = [];
      for (let c = 0; c < texto.length; c++) {
        if (paso < visibles) {
          // Cada letra en su <span className="letra"> para que se anime sola
          letras.push(texto[c] === " " ? " " : <span key={c} className="letra">{texto[c]}</span>);
        }
        paso++;
      }
      return <span key={t} className={`t-${tipo}`}>{letras}</span>;
    });
    paso++; // fin de línea
    const esUltima = paso > visibles || n === lineas.length - 1;
    lineasDibujadas.push(
      <span key={`${archivo}-${n}`} className="linea">
        {trozosDibujados}
        {/* El cursor va al final de la línea en la que se está escribiendo */}
        {esUltima && <span className="cursor" />}
      </span>
    );
  }

  return (
    <div
      className="hero-visual"
      onPointerMove={alMover}
      onPointerLeave={() => setGiro({ x: 0, y: 0 })}
    >
      <div
        className="ventana-codigo"
        role="group"
        aria-label="Animación decorativa de código. Elige un archivo para verlo escribirse"
        // Las variables --rx y --ry las usa el CSS para girar la ventana
        style={{ "--ry": `${giro.x * 12}deg`, "--rx": `${-giro.y * 10}deg` }}
      >
        <div className="ventana-barra">
          <span className="puntos" aria-hidden="true"><i></i><i></i><i></i></span>
          <div className="pestanas">
            {NOMBRES.map((nombre) => (
              <button
                key={nombre}
                type="button"
                className={`pestana ${nombre === archivo ? "activa" : ""}`}
                aria-pressed={nombre === archivo}
                onClick={() => elegir(nombre)}
              >
                {nombre}
              </button>
            ))}
          </div>
        </div>

        {/* aria-hidden: un lector de pantalla no debe leer letra por letra la animación */}
        <pre className="codigo" aria-hidden="true"><code>{lineasDibujadas}</code></pre>
      </div>
    </div>
  );
}
