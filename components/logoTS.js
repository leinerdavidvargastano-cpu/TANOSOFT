// EL LOGO "TS" EN PIEZAS: lo usan la presentación (IntroLogo.jsx) y la pantalla de carga (Cargador.jsx).
// Las medidas son las del dibujo SVG: viewBox="0 0 1480 960".

// x, y: desde dónde llega cada pieza; giro: cuánto viene girada; t: en qué momento sale
export const PIEZAS = [
  { d: "M250 38H1155L1037 207H154Z", x: -900, y: -700, giro: -70, t: 0 },
  { d: "M517 205H708L574 752L394 915H344Z", x: -700, y: 900, giro: 95, t: 0.12 },
  { d: "M1418 262H888C770 262 692 360 692 467H850C850 443 868 424 895 424H1300Z", x: 1000, y: -650, giro: 80, t: 0.2 },
  { d: "M692 465C692 575 775 660 880 660H1160C1183 660 1195 680 1195 706H1352C1352 595 1285 514 1190 514H892C866 514 850 493 850 465Z", x: 1100, y: 250, giro: -110, t: 0.3 },
  { d: "M1352 704C1352 815 1270 915 1150 915H455L622 757H1140C1172 757 1195 735 1195 704Z", x: 500, y: 950, giro: 60, t: 0.38 },
];

// Cada circuito: su punto (círculo) y el cable que va hasta la T
export const CIRCUITOS = [
  { cx: 202, cy: 386, cable: "M240 386H448" },
  { cx: 78, cy: 504, cable: "M117 504H305L370 434H462" },
  { cx: 282, cy: 600, cable: "M320 600H426" },
  { cx: 155, cy: 703, cable: "M192 703H316L362 648H412" },
];
