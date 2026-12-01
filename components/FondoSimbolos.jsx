// FONDO: collage de signos de programación, quieto detrás de toda la página.
// Es un componente de servidor: se calcula una vez al construir la página
// y llega como HTML puro (no carga JavaScript en el navegador).

const SIMBOLOS = [
  "{ }", "</>", "=>", "( )", "[ ]", ";", "#", "$", "&&", "||", "!==", "===",
  "//", "/* */", "<div>", "++", "::", "%", "@", "{...}", "<>", "?:", "*", "λ",
];

// Colores de la paleta TANOSOFT (variables de globals.css)
const COLORES = [
  "var(--rojo-vino)",
  "var(--acento-claro)",
  "var(--rosa-suave)",
  "var(--blanco-rosado)",
  "var(--gris-claro)",
];

// ----- AZAR CON "SEMILLA" -----
// Math.random() daría un resultado distinto en el servidor y en el navegador,
// y React se quejaría de que el HTML no coincide. Con una semilla fija, los
// números "al azar" salen siempre iguales. Cambia SEMILLA para otro collage.
const SEMILLA = 2026;
function crearAzar(semilla) {
  // Algoritmo "mulberry32": devuelve números entre 0 y 1, como Math.random()
  return function () {
    semilla |= 0;
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ----- REPARTIR LOS SÍMBOLOS -----
// Dividimos la pantalla en una cuadrícula y ponemos un símbolo en cada celda,
// movido al azar dentro de ella. Así quedan aleatorios pero sin amontonarse.
const COLUMNAS = 8;
const FILAS = 6;

function crearSimbolos() {
  const azar = crearAzar(SEMILLA);
  const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
  const lista = [];

  for (let fila = 0; fila < FILAS; fila++) {
    for (let col = 0; col < COLUMNAS; col++) {
      lista.push({
        texto: elegir(SIMBOLOS),
        color: elegir(COLORES),
        // Posición en %: celda + un desplazamiento al azar dentro de la celda
        x: ((col + 0.15 + azar() * 0.7) / COLUMNAS) * 100,
        y: ((fila + 0.15 + azar() * 0.7) / FILAS) * 100,
        tamano: 1 + azar() * 2.6,         // entre 1rem y 3.6rem
        giro: -30 + azar() * 60,          // entre -30° y 30°
        opacidad: 0.05 + azar() * 0.09,   // baja: entre 0.05 y 0.14
      });
    }
  }
  return lista;
}

const LISTA = crearSimbolos();

export default function FondoSimbolos() {
  return (
    // aria-hidden: es decoración, los lectores de pantalla lo ignoran
    <div className="fondo-simbolos" aria-hidden="true">
      {LISTA.map((s, i) => (
        <span
          key={i}
          style={{
            left: `${s.x.toFixed(2)}%`,
            top: `${s.y.toFixed(2)}%`,
            color: s.color,
            opacity: s.opacidad.toFixed(3),
            fontSize: `calc(${s.tamano.toFixed(2)}rem * var(--escala-simbolos))`,
            transform: `translate(-50%, -50%) rotate(${s.giro.toFixed(1)}deg)`,
          }}
        >
          {s.texto}
        </span>
      ))}
    </div>
  );
}
