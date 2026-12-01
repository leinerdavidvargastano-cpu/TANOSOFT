// ILUSTRACIONES DE LOS SERVICIOS: dibujos propios en SVG, uno por tema.
// Los colores vienen de clases CSS (.il-1, .il-2...) definidas en globals.css,
// así siempre usan la paleta de TANOSOFT.
// Todas miden lo mismo: viewBox="0 0 320 160".

// Ventana de navegador: se reutiliza en varias escenas
function Navegador({ x, y, w, h, children }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" className="il-panel" />
      <rect x={x} y={y} width={w} height="16" rx="8" className="il-barra" />
      <rect x={x} y={y + 8} width={w} height="8" className="il-barra" />
      <circle cx={x + 10} cy={y + 8} r="3" className="il-1" />
      <circle cx={x + 20} cy={y + 8} r="3" className="il-3" />
      <circle cx={x + 30} cy={y + 8} r="3" className="il-4" />
      {children}
    </g>
  );
}

// Engranaje: un círculo con 8 dientes girados alrededor del centro
function Engranaje({ cx, cy, r, clase }) {
  return (
    <g className={clase}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angulo) => (
        <rect
          key={angulo}
          x={cx - r * 0.22}
          y={cy - r * 1.25}
          width={r * 0.44}
          height={r * 2.5}
          rx="2"
          transform={`rotate(${angulo} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r} />
      <circle cx={cx} cy={cy} r={r * 0.4} className="il-panel" />
    </g>
  );
}

// 1. PÁGINAS WEB: un sitio con título, botón e imagen
function Web() {
  return (
    <Navegador x={60} y={18} w={200} h={128}>
      <rect x="75" y="46" width="88" height="10" rx="3" className="il-5" />
      <rect x="75" y="62" width="72" height="5" rx="2" className="il-7" />
      <rect x="75" y="72" width="60" height="5" rx="2" className="il-7" />
      <rect x="75" y="86" width="42" height="13" rx="6.5" className="il-1" />
      <rect x="178" y="44" width="68" height="58" rx="5" className="il-2" />
      <circle cx="226" cy="60" r="7" className="il-3" />
      <path d="M178 102 L202 72 L218 90 L230 80 L246 102 Z" className="il-1" />
      <rect x="75" y="112" width="52" height="24" rx="4" className="il-barra" />
      <rect x="134" y="112" width="52" height="24" rx="4" className="il-barra" />
      <rect x="193" y="112" width="53" height="24" rx="4" className="il-barra" />
    </Navegador>
  );
}

// 2. TIENDAS ONLINE: productos con precio y un carrito con 3 artículos
function Tienda() {
  return (
    <g>
      <Navegador x={40} y={22} w={210} h={124}>
        {[0, 1, 2].map((n) => (
          <g key={n}>
            <rect x={54 + n * 64} y="48" width="54" height="84" rx="5" className="il-barra" />
            <rect x={58 + n * 64} y="52" width="46" height="38" rx="3" className={["il-2", "il-1", "il-3"][n]} />
            <rect x={58 + n * 64} y="96" width="34" height="4" rx="2" className="il-7" />
            <rect x={58 + n * 64} y="104" width="20" height="5" rx="2" className="il-5" />
            <rect x={58 + n * 64} y="115" width="46" height="11" rx="5.5" className="il-1" />
          </g>
        ))}
      </Navegador>
      <circle cx="272" cy="44" r="22" className="il-1" />
      <path d="M260 36 h4 l4 14 h12 l3 -10 h-17" className="il-trazo-claro" />
      <circle cx="270" cy="55" r="2" className="il-5" />
      <circle cx="279" cy="55" r="2" className="il-5" />
      <circle cx="288" cy="28" r="9" className="il-3" />
      <text x="288" y="32" className="il-texto il-texto-oscuro" textAnchor="middle">3</text>
    </g>
  );
}

// 3. FRONTEND: la misma interfaz en computador y en celular
function Frontend() {
  return (
    <g>
      <rect x="40" y="24" width="170" height="104" rx="7" className="il-panel" />
      <rect x="50" y="34" width="150" height="10" rx="3" className="il-barra" />
      <rect x="50" y="52" width="70" height="8" rx="3" className="il-5" />
      <rect x="50" y="66" width="56" height="5" rx="2" className="il-7" />
      <rect x="50" y="76" width="40" height="11" rx="5.5" className="il-1" />
      <rect x="135" y="52" width="65" height="64" rx="5" className="il-2" />
      <path d="M150 96 l14 -18 l12 12 l10 -8 v30 h-36 Z" className="il-1" />
      <path d="M28 128 h194 l-10 12 h-174 Z" className="il-barra" />
      <rect x="232" y="44" width="58" height="102" rx="10" className="il-panel" />
      <rect x="252" y="49" width="18" height="4" rx="2" className="il-barra" />
      <rect x="240" y="60" width="42" height="7" rx="3" className="il-5" />
      <rect x="240" y="72" width="30" height="4" rx="2" className="il-7" />
      <rect x="240" y="84" width="42" height="34" rx="4" className="il-2" />
      <rect x="240" y="124" width="26" height="10" rx="5" className="il-1" />
      <text x="128" y="155" className="il-texto il-texto-acento" textAnchor="middle">&lt;/&gt;</text>
    </g>
  );
}

// 4. BACKEND: servidores conectados a una API
function Backend() {
  return (
    <g>
      {[0, 1, 2].map((n) => (
        <g key={n}>
          <rect x="50" y={28 + n * 36} width="96" height="30" rx="5" className="il-panel" />
          <circle cx="64" cy={43 + n * 36} r="4" className={n === 1 ? "il-3" : "il-1"} />
          <circle cx="76" cy={43 + n * 36} r="4" className="il-barra" />
          <rect x="90" y={40 + n * 36} width="44" height="6" rx="3" className="il-barra" />
        </g>
      ))}
      <path d="M146 43 C180 43 180 80 214 80" className="il-linea" />
      <path d="M146 79 H214" className="il-linea" />
      <path d="M146 115 C180 115 180 80 214 80" className="il-linea" />
      <rect x="214" y="56" width="74" height="48" rx="8" className="il-1" />
      <text x="251" y="86" className="il-texto il-texto-claro" textAnchor="middle">API</text>
      <text x="251" y="134" className="il-texto il-texto-acento" textAnchor="middle">{"{ json }"}</text>
    </g>
  );
}

// 5. BASES DE DATOS: un cilindro y una tabla con filas
function BaseDatos() {
  return (
    <g>
      {[2, 1, 0].map((n) => (
        <g key={n}>
          <rect x="50" y={44 + n * 28} width="90" height="28" className={n === 1 ? "il-2" : "il-1"} />
          <ellipse cx="95" cy={72 + n * 28} rx="45" ry="12" className={n === 1 ? "il-2" : "il-1"} />
        </g>
      ))}
      <ellipse cx="95" cy="44" rx="45" ry="12" className="il-3" />
      <rect x="172" y="30" width="118" height="100" rx="7" className="il-panel" />
      <rect x="172" y="30" width="118" height="20" rx="7" className="il-1" />
      <rect x="172" y="42" width="118" height="8" className="il-1" />
      {[0, 1, 2, 3].map((n) => (
        <g key={n}>
          <rect x="182" y={60 + n * 17} width="22" height="6" rx="3" className="il-3" />
          <rect x="212" y={60 + n * 17} width="66" height="6" rx="3" className="il-7" />
        </g>
      ))}
      <text x="231" y="150" className="il-texto il-texto-acento" textAnchor="middle">SELECT *</text>
    </g>
  );
}

// 6. AUTOMATIZACIÓN: nodos conectados, como un flujo de n8n
function Automatizacion() {
  const nodos = [
    { x: 28, y: 62, clase: "il-1", texto: "Inicio" },
    { x: 128, y: 24, clase: "il-panel il-borde", texto: "Filtro" },
    { x: 128, y: 100, clase: "il-panel il-borde", texto: "Datos" },
    { x: 228, y: 62, clase: "il-1", texto: "Enviar" },
  ];
  return (
    <g>
      <path d="M92 80 C110 80 110 42 128 42" className="il-linea" />
      <path d="M92 80 C110 80 110 118 128 118" className="il-linea" />
      <path d="M192 42 C210 42 210 80 228 80" className="il-linea" />
      <path d="M192 118 C210 118 210 80 228 80" className="il-linea" />
      {nodos.map((nodo) => (
        <g key={nodo.texto}>
          <rect x={nodo.x} y={nodo.y} width="64" height="36" rx="9" className={nodo.clase} />
          <text x={nodo.x + 32} y={nodo.y + 22} className="il-texto il-texto-claro" textAnchor="middle">
            {nodo.texto}
          </text>
        </g>
      ))}
      <circle cx="92" cy="80" r="4" className="il-3" />
      <circle cx="228" cy="80" r="4" className="il-3" />
    </g>
  );
}

// 7. MANTENIMIENTO: un medidor de rendimiento y engranajes
function Mantenimiento() {
  return (
    <g>
      <path d="M55 112 A55 55 0 0 1 165 112" className="il-arco-fondo" />
      <path d="M55 112 A55 55 0 0 1 148.9 73.1" className="il-arco" />
      <line x1="110" y1="112" x2="138.3" y2="83.7" className="il-aguja" />
      <circle cx="110" cy="112" r="7" className="il-5" />
      <Engranaje cx={222} cy={70} r={26} clase="il-1" />
      <Engranaje cx={262} cy={116} r={16} clase="il-3" />
    </g>
  );
}

// Busca la ilustración por nombre. Ejemplo: <IlustracionServicio escena="web" />
const ESCENAS = {
  web: Web,
  tienda: Tienda,
  frontend: Frontend,
  backend: Backend,
  datos: BaseDatos,
  automatizacion: Automatizacion,
  mantenimiento: Mantenimiento,
};

export default function IlustracionServicio({ escena }) {
  const Escena = ESCENAS[escena];
  if (!Escena) return null;
  return (
    <svg viewBox="0 0 320 160" className="ilustracion" aria-hidden="true">
      <Escena />
    </svg>
  );
}
