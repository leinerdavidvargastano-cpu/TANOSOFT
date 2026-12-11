// SPRITES DEL JUEGO DE LA BARRA (pixel art)
// Cada sprite es una lista de filas; cada letra es un píxel y "." es transparente.
// Los colores de cada letra están en COLORES. Para cambiar un dibujo, edita las letras.

export const COLORES = {
  // Tanix
  H: "#2a1712", // pelo
  h: "#5a3426", // brillo del pelo
  S: "#e8a878", // piel
  s: "#c27a4f", // sombra de la piel
  G: "#9aa3b5", // marco plateado de las gafas
  B: "#2f7bff", // lente azul
  b: "#a8d0ff", // reflejo del lente
  M: "#8a3a2a", // boca
  R: "#a11735", // camisa vinotinto
  r: "#6a0f24", // sombra de la camisa
  W: "#f3eeef", // logo blanco
  k: "#0a0a0a", // correa
  K: "#34343f", // pantalón (gris muy oscuro para que se vea sobre el fondo)
  N: "#8a1530", // tenis vinotinto
  n: "#f3eeef", // suela blanca
  // Virus
  V: "#5bc236", // cuerpo
  v: "#3a8a1c", // sombra
  p: "#b8ff6e", // puntas
  O: "#ffffff", // ojo
  o: "#101010", // pupila
  m: "#1d4d0e", // boca
  // Virus morado (segunda especie)
  U: "#9b4dff",
  u: "#5e23b3",
  q: "#e0b8ff",
  // Poderes
  C: "#e0233f", // capa
  c: "#8f0f26", // sombra de la capa
  A: "#7b808c", // metal del arma
  a: "#2b2d33", // metal oscuro
  Y: "#ffd23f", // punta dorada
  // Piso
  T: "#c2264a", // borde de arriba
  L: "#7a0a22", // ladrillo
  l: "#5e0114", // ladrillo oscuro
  X: "#2a0008", // mezcla entre ladrillos
};

// ---------- TANIX (14 x 18, mirando a la derecha) ----------
const CABEZA = [
  "....HHHHHH....",
  "..HHHHHhHHHH..",
  ".HHhHHHHHHhHH.",
  "HHHHHHhHHHHHHH",
  ".HHHHHHHSHSHH.",
  ".HHHHSSSSSSSS.",
  "..HHSGGGGGGGGG",
  "..HSSGBBbGBBb.",
  "..sSSSBBBSBBB.",
  "...SSSSSSSSSS.",
  "...sSSSSSSMM..",
  "....sSSSSSS...",
];

const CUERPO = {
  // brazos en distintas posiciones para que se vea el balanceo al correr
  adelante: [
    "....rRRRRRr...",
    "...rRRRRWRRRSS",
    "..SrRRRRRRRR..",
    "....kkkkkkk...",
  ],
  atras: [
    "....rRRRRRr...",
    "..SSRRRRWRRR..",
    "....RRRRRRRRS.",
    "....kkkkkkk...",
  ],
  arriba: [
    "..S.rRRRRRr.SS",
    "...rRRRRWRRR..",
    "...rRRRRRRRR..",
    "....kkkkkkk...",
  ],
  // parado sobre un menú: brazos abajo, y saludando con la mano
  abajo: [
    "....rRRRRRr...",
    "...SRRRRWRRS..",
    "...SRRRRRRRS..",
    "....kkkkkkk...",
  ],
  saludo: [
    "....rRRRRRr.SS",
    "...SRRRRWRRR..",
    "...SRRRRRRRR..",
    "....kkkkkkk...",
  ],
};

const PIERNAS = {
  zancada: ["...KKK..KKK...", "..NNn....NNNn."],
  abierta: ["..KKK....KKK..", ".NNn......NNNn"],
  cruce: ["....KKKKKK....", "....NNNNnn...."],
  salto: ["...KKK.KKK....", "..NNn..NNNn..."],
  parado: ["....KK..KK....", "...NNn..NNNn.."],
};

const tanix = (brazos, piernas) => [...CABEZA, ...CUERPO[brazos], ...PIERNAS[piernas]];

export const TANIX = {
  correr: [
    tanix("adelante", "zancada"),
    tanix("atras", "abierta"),
    tanix("adelante", "cruce"),
    tanix("atras", "abierta"),
  ],
  salto: tanix("arriba", "salto"),
  // posado sobre el menú elegido: alterna entre quieto y saludando
  posado: [tanix("abajo", "parado"), tanix("saludo", "parado")],
};

// ---------- VIRUS (11 x 11) ----------
// Dos cuadros: las puntas cambian de lugar para que "palpite"
const virus = (c, sombra, punta) => {
  const pintar = (filas) => filas.map((f) => f.replace(/V/g, c).replace(/v/g, sombra).replace(/p/g, punta));
  return {
    cuadros: [
      pintar([
        ".....p.....",
        "..p..V..p..",
        "...VVVVV...",
        "..VVVVVVV..",
        "pVVOOVOOVVp",
        ".VVOoVOoVV.",
        ".VVVVVVVVV.",
        "pVVvmmmvVVp",
        "..vVVVVVv..",
        "..p.vVv.p..",
        ".....p.....",
      ]),
      pintar([
        "..p.....p..",
        "...p.V.p...",
        "...VVVVV...",
        "..VVVVVVV..",
        ".VVOOVOOVV.",
        "pVVOoVOoVVp",
        ".VVVVVVVVV.",
        ".VVvmmmvVV.",
        "..vVVVVVv..",
        "...pvVvp...",
        "..p.....p..",
      ]),
    ],
    aplastado: pintar([
      "p..p...p..p",
      ".VVVVVVVVV.",
      "VVOoVVVoOVV",
      "vvvvvvvvvvv",
    ]),
  };
};

export const VIRUS = [virus("V", "v", "p"), virus("U", "u", "q")];

// ---------- PODERES (se dibujan pegados a Tanix) ----------
export const PODER = {
  // Jetpack en la espalda (4 x 7)
  jetpack: [
    ".TT.",
    "GGGG",
    "GkkG",
    "GGGG",
    "GkkG",
    "GGGG",
    ".kk.",
  ],
  // Capa ondeando hacia atrás (9 x 6), dos cuadros
  capa: [
    [
      "......cCC",
      "....cCCCC",
      "..cCCCCCC",
      "cCCCCCCC.",
      ".CCCCC...",
      "..CC.....",
    ],
    [
      "......cCC",
      "...cCCCCC",
      ".cCCCCCCC",
      "..CCCCCCC",
      "CCCCCC...",
      "...C.....",
    ],
  ],
  // Pistola apuntando hacia adelante (6 x 3)
  pistola: [
    "AAAAAY",
    "Aaa...",
    "Aa....",
  ],
};

// ---------- PISO (8 x 5, se repite a lo ancho) ----------
export const PISO = [
  "TTTTTTTT",
  "LLLXLLLL",
  "lllXllll",
  "XXXXXXXX",
  "LXLLLLXL",
];
