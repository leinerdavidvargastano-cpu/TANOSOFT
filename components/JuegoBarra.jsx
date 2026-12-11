"use client";
// JUEGO DE LA BARRA: Tanix en pixel art corre por la parte de abajo del menú
// persiguiendo virus. Cuando alcanza uno, salta y lo aplasta.
// De vez en cuando le sale un poder al azar (jetpack, pistola, sable de luz,
// súper capa con láser u ojos láser) y acaba con los virus a su manera.
// Es solo decoración: no recibe clics (pointer-events: none en el CSS)
// y los lectores de pantalla lo ignoran (aria-hidden).
// Se dibuja en un <canvas> con requestAnimationFrame (unos 60 cuadros por segundo).

import { useEffect, useRef } from "react";
import { TANIX, VIRUS, PISO, PODER, COLORES } from "./sprites";

// Todas las medidas están en "píxeles del dibujo" y se multiplican por P
// (el tamaño de cada píxel en pantalla). P = 0.875 para que la franja sea discreta.
const P_PANTALLA = 0.875;
const GRAVEDAD = 700;        // qué tan rápido cae al saltar
const ALTURA_SALTO = 15;     // cuánto sube Tanix al saltar (lo justo para pasar sobre un virus)
const VEL_TANIX = 48;        // velocidad de Tanix
const VEL_VIRUS = 20;        // velocidad de los virus al huir
const MAX_VIRUS = 3;
const VEL_CAMINAR = 200;     // velocidad de Tanix cuando va hacia el menú elegido
const TIEMPO_POSADO = 5;    // segundos que Tanix se queda sobre el menú elegido

// Poderes: cada cuánto aparece uno (segundos, al azar entre los dos) y cuánto dura
const ESPERA_PODER = [6, 12];
const DURACION_PODER = 7;
const PODERES = {
  //          nombre que aparece      velocidad  ¿vuela?
  jetpack: { texto: "¡JETPACK!",      vel: 1.8, vuela: true },
  pistola: { texto: "¡PISTOLA!",      vel: 1,   vuela: false },
  sable:   { texto: "¡SABLE DE LUZ!", vel: 1.4, vuela: false },
  capa:    { texto: "¡SÚPER CAPA!",   vel: 1.3, vuela: true },
  laser:   { texto: "¡OJOS LÁSER!",   vel: 1,   vuela: false },
};
const DURACION_TAJO = 0.25; // lo que tarda un golpe del sable

// Convierte un sprite de letras en un mini canvas (se hace una sola vez)
function hornear(filas) {
  const c = document.createElement("canvas");
  c.width = filas[0].length;
  c.height = filas.length;
  const ctx = c.getContext("2d");
  filas.forEach((fila, y) => {
    [...fila].forEach((letra, x) => {
      if (letra === ".") return;
      ctx.fillStyle = COLORES[letra];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

const azar = (min, max) => min + Math.random() * (max - min);

export default function JuegoBarra() {
  const lienzo = useRef(null);

  useEffect(() => {
    const canvas = lienzo.current;
    const ctx = canvas.getContext("2d");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ----- Sprites listos para dibujar -----
    const img = {
      correr: TANIX.correr.map(hornear),
      salto: hornear(TANIX.salto),
      posado: TANIX.posado.map(hornear),
      virus: VIRUS.map((v) => ({ cuadros: v.cuadros.map(hornear), aplastado: hornear(v.aplastado) })),
      piso: hornear(PISO),
      jetpack: hornear(PODER.jetpack),
      capa: PODER.capa.map(hornear),
      pistola: hornear(PODER.pistola),
    };
    // Medidas en pantalla: se recalculan en medir() porque dependen de P
    let P = 2, anchoT, altoT, anchoV, altoV, altoPiso, gravedad, impulso, velT, velV, distanciaSalto;

    // ----- Tamaño: el canvas ocupa todo el header -----
    let ancho = 0;
    let alto = 0;
    function medir() {
      const caja = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      ancho = caja.width;
      alto = caja.height;
      P = P_PANTALLA;
      anchoT = img.salto.width * P;
      altoT = img.salto.height * P;
      anchoV = img.virus[0].cuadros[0].width * P;
      altoV = img.virus[0].cuadros[0].height * P;
      altoPiso = PISO.length * P;
      gravedad = GRAVEDAD * P;
      impulso = Math.sqrt(2 * gravedad * ALTURA_SALTO * P); // física: altura = v² / 2g
      velT = VEL_TANIX * P;
      velV = VEL_VIRUS * P;
      // Salta a la distancia justa para caer encima del virus:
      // mitad del tiempo en el aire × lo que se acerca por segundo
      distanciaSalto = ((velT - velV) * (2 * impulso / gravedad)) / 2;
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Bordes de píxel nítidos cuando cada píxel del dibujo ocupa píxeles enteros de la pantalla;
      // si no (p. ej. P = 0.5 con zoom 125%), se suaviza para que no se pierdan filas del dibujo
      ctx.imageSmoothingEnabled = (P * dpr) % 1 !== 0;
    }
    medir();
    // Si cambia el tamaño de la ventana, se vuelve a medir (y a dibujar si está quieto)
    const observador = new ResizeObserver(() => { medir(); if (quieto) dibujar(); });
    observador.observe(canvas);

    const suelo = () => alto - altoPiso; // línea donde se paran los personajes

    // ----- Estado del juego -----
    // modo: "correr" (persigue virus), "caminar" (va por el piso hasta quedar debajo del menú),
    //       "volando" (salta al menú), "posado" (parado sobre el menú) o "bajando" (vuelve al piso)
    const tanix = { x: 40, y: 0, vy: 0, enAire: false, cuadro: 0, reloj: 0, modo: "correr", dir: 1 };
    let vuelo = null;     // { x0, y0, t, dur } del salto en arco hacia el menú o hacia el piso
    let menuElegido = null;
    let irAlMenu = false; // al terminar de bajar, ¿camina hacia otro menú o vuelve a cazar virus?
    let tiempoPosado = 0;

    // Dónde tiene que pararse Tanix para quedar encima de un enlace del menú.
    // y es relativa al piso (negativa = más arriba), igual que tanix.y.
    function puntoSobre(enlace) {
      const caja = canvas.getBoundingClientRect();
      const r = enlace.getBoundingClientRect();
      return {
        x: r.left - caja.left + r.width / 2 - anchoT / 2,
        y: r.top - caja.top + 4 - suelo(), // +4: los pies tocan el borde de arriba del texto
      };
    }

    // Arranca un salto en arco desde donde esté Tanix
    function saltarA(destinoX) {
      const dx = destinoX - tanix.x;
      if (Math.abs(dx) > 1) tanix.dir = dx < 0 ? -1 : 1; // salto vertical: sigue mirando igual
      vuelo = { x0: tanix.x, y0: tanix.y, t: 0, dur: Math.min(0.9, Math.max(0.4, Math.abs(dx) / 260)) };
    }

    // Al elegir un menú, Tanix camina por el piso hasta quedar debajo y salta encima de él.
    // Solo si el enlace se ve dentro de la barra (en celular el menú es un panel aparte).
    function alElegir(evento) {
      const enlace = evento.target.closest(".menu a");
      if (!enlace) return;
      const caja = canvas.getBoundingClientRect();
      const r = enlace.getBoundingClientRect();
      if (r.width === 0 || r.bottom > caja.bottom || r.top < caja.top) return;
      menuElegido = enlace;
      tiempoPosado = 0;
      if (poder) {
        // Guarda el poder; si iba volando, cae al piso antes de caminar
        poder = null;
        proximoPoder = azar(...ESPERA_PODER);
        tanix.enAire = tanix.y < 0;
        tanix.vy = 0;
      }
      if (quieto) {
        const p = puntoSobre(enlace);
        Object.assign(tanix, { x: p.x, y: p.y, modo: "posado", dir: 1 });
        dibujar();
        return;
      }
      irAlMenu = true;
      if (tanix.modo === "posado" || tanix.modo === "volando") {
        // Si está arriba en otro menú, primero se baja hacia el lado del nuevo
        const lado = puntoSobre(enlace).x < tanix.x ? -1 : 1;
        tanix.modo = "bajando";
        saltarA(tanix.x + 24 * P * lado);
      } else if (tanix.modo === "correr") {
        tanix.modo = "caminar"; // si iba en el aire cazando un virus, primero cae
      }
    }
    const barra = canvas.parentElement;
    barra.addEventListener("click", alElegir);
    let virus = [];
    let particulas = [];
    let textos = [];
    let nubes = Array.from({ length: 6 }, () => ({ x: azar(0, 2000), y: azar(8, 40), w: azar(3, 6), vel: azar(6, 14) }));

    function nuevoVirus(desde) {
      const x = Math.min(desde + azar(70, 210) * P, ancho + 40);
      // No aparecer encima de otro virus
      if (virus.some((v) => Math.abs(v.x - x) < anchoV * 2)) return;
      virus.push({
        x,
        y: 0,
        vy: 0,
        tipo: Math.random() < 0.65 ? 0 : 1,
        reloj: Math.random(),
        aplastado: 0,          // segundos que lleva aplastado (0 = vivo)
        proximoSalto: azar(0.8, 2.5),
      });
    }

    function explotar(x, y, color) {
      for (let i = 0; i < 10; i++) {
        particulas.push({ x, y, vx: azar(-45, 45) * P, vy: azar(-110, -30) * P, vida: azar(0.35, 0.7), color });
      }
    }

    // Un virus derrotado: se aplasta, explota y sale el "+1"
    function matar(v) {
      const piso = suelo();
      const centroV = v.x + anchoV / 2;
      v.aplastado = 0.0001;
      v.y = 0; v.vy = 0;
      explotar(centroV, piso - 6, COLORES[v.tipo === 0 ? "p" : "q"]);
      textos.push({ x: centroV, y: piso - altoV - 6, vida: 0.8, texto: "+1 VIRUS" });
    }

    // Caja de un virus en pantalla (para saber si algo lo tocó)
    function cajaVirus(v) {
      const abajo = suelo() + v.y;
      return { izq: v.x, der: v.x + anchoV, arriba: abajo - altoV, abajo };
    }

    // ----- PODERES -----
    let poder = null;                        // { tipo, tiempo, recarga, tajo }
    let proximoPoder = azar(4, 8);           // el primero sale pronto
    let balas = [];                          // { x, y, vx }
    let rayos = [];                          // { x1, y1, x2, y2, vida, color }

    function activarPoder() {
      const tipos = Object.keys(PODERES);
      const tipo = tipos[Math.floor(Math.random() * tipos.length)];
      poder = { tipo, tiempo: DURACION_PODER, recarga: 0.4, tajo: 0 };
      tanix.enAire = false;
      tanix.vy = 0;
      textos.push({ x: tanix.x + anchoT / 2, y: suelo() - altoT - 8, vida: 1.4, texto: PODERES[tipo].texto, color: "#ffd23f" });
    }

    // El virus vivo más cercano por delante de Tanix
    function virusAdelante() {
      const centroT = tanix.x + anchoT / 2;
      let mejor = null;
      virus.forEach((v) => {
        if (v.aplastado) return;
        const d = v.x + anchoV / 2 - centroT;
        if (d > -2 * P && v.x < ancho && (!mejor || d < mejor.d)) mejor = { v, d };
      });
      return mejor;
    }

    // Dispara un rayo láser instantáneo desde (x, y) hasta el centro del virus
    function rayoA(x, y, v, color) {
      const c = cajaVirus(v);
      rayos.push({ x1: x, y1: y, x2: (c.izq + c.der) / 2, y2: (c.arriba + c.abajo) / 2, vida: 0.18, color });
      matar(v);
    }

    function actualizarPoder(dt) {
      const piso = suelo();
      const datos = PODERES[poder.tipo];
      const arribaT = piso + tanix.y - altoT; // borde de arriba de Tanix
      poder.tiempo -= dt;

      // Altura: los que vuelan suben; al acabarse el poder, todos vuelven al piso
      let objetivoY = 0;
      const blanco = virusAdelante();
      if (poder.tiempo > 0 && datos.vuela) {
        objetivoY = -16 * P + Math.sin(performance.now() / 300) * 2 * P;
        // El jetpack baja en picada sobre el virus que tiene cerca para embestirlo
        if (poder.tipo === "jetpack" && blanco && blanco.d < 45 * P) objetivoY = -altoV * 0.3;
      }
      tanix.y += (objetivoY - tanix.y) * Math.min(1, dt * 6);
      if (poder.tiempo <= 0) {
        if (Math.abs(tanix.y) < 0.5) { tanix.y = 0; poder = null; proximoPoder = azar(...ESPERA_PODER); }
        return;
      }

      // Ataques
      poder.recarga -= dt;
      poder.tajo = Math.max(0, poder.tajo - dt);
      if (blanco && poder.recarga <= 0) {
        if (poder.tipo === "pistola" && blanco.d < 170 * P) {
          balas.push({ x: tanix.x + 17 * P, y: arribaT + 12.5 * P, vx: 260 * P });
          poder.recarga = 0.35;
        } else if (poder.tipo === "laser" && blanco.d < 150 * P) {
          rayoA(tanix.x + 12 * P, arribaT + 7.5 * P, blanco.v, "#ff2d55"); // sale de las gafas
          poder.recarga = 0.6;
        } else if (poder.tipo === "capa" && blanco.d < 170 * P) {
          rayoA(tanix.x + 13 * P, arribaT + 13 * P, blanco.v, "#ff8a1f"); // sale de la mano
          poder.recarga = 0.5;
        } else if (poder.tipo === "sable" && blanco.d < 18 * P && poder.tajo === 0) {
          poder.tajo = DURACION_TAJO;
          matar(blanco.v);
          poder.recarga = 0.15;
        }
      }

      // Con cualquier poder, el virus que lo toque queda derrotado
      const abajoT = piso + tanix.y;
      virus.forEach((v) => {
        if (v.aplastado) return;
        const c = cajaVirus(v);
        if (c.der > tanix.x + 2 * P && c.izq < tanix.x + anchoT - 2 * P && c.abajo > abajoT - altoT && c.arriba < abajoT) matar(v);
      });
    }

    // ----- Lógica de cada cuadro (dt = segundos desde el cuadro anterior) -----
    function actualizar(dt) {
      const piso = suelo();
      const corriendo = tanix.modo === "correr";

      if (tanix.modo === "volando" || tanix.modo === "bajando") {
        // Arco: avanza en línea recta del punto de salida al destino y le suma una "loma"
        const destino = tanix.modo === "volando" ? puntoSobre(menuElegido) : { x: vuelo.x0 + 24 * P * tanix.dir, y: 0 };
        vuelo.t = Math.min(1, vuelo.t + dt / vuelo.dur);
        const t = vuelo.t;
        tanix.x = vuelo.x0 + (destino.x - vuelo.x0) * t;
        tanix.y = vuelo.y0 + (destino.y - vuelo.y0) * t - 10 * P * 4 * t * (1 - t);
        if (t >= 1) {
          if (tanix.modo === "volando") { tanix.modo = "posado"; tiempoPosado = 0; }
          else if (irAlMenu) { tanix.modo = "caminar"; tanix.y = 0; }
          else { tanix.modo = "correr"; tanix.y = 0; tanix.dir = 1; }
        }
      } else if (tanix.modo === "caminar" && !tanix.enAire) {
        // Camina por el piso hasta quedar justo debajo del menú, y ahí salta
        const destinoX = puntoSobre(menuElegido).x;
        const dx = destinoX - tanix.x;
        const paso = VEL_CAMINAR * P * dt;
        if (Math.abs(dx) <= paso) {
          tanix.x = destinoX;
          tanix.modo = "volando";
          irAlMenu = false;
          saltarA(destinoX);
        } else {
          tanix.dir = dx < 0 ? -1 : 1;
          tanix.x += paso * tanix.dir;
        }
      } else if (tanix.modo === "posado") {
        // Se queda encima del menú (sigue la posición del enlace si cambia el tamaño)
        const p = puntoSobre(menuElegido);
        tanix.x = p.x; tanix.y = p.y;
        tiempoPosado += dt;
        if (tiempoPosado > TIEMPO_POSADO) { tanix.modo = "bajando"; tanix.dir = 1; saltarA(tanix.x + 24 * P); }
      }

      // Tanix corre hacia la derecha; al salir de la pantalla vuelve a entrar por la izquierda
      if (corriendo) tanix.x += velT * dt * (poder ? PODERES[poder.tipo].vel : 1);
      if (corriendo && tanix.x > ancho + 30) {
        tanix.x = -anchoT - 10;
        virus = virus.filter((v) => v.x < ancho); // los que se escaparon ya no cuentan
      }

      // Poderes: solo mientras caza virus
      if (corriendo && poder) actualizarPoder(dt);
      else if (corriendo && (proximoPoder -= dt) <= 0) activarPoder();

      // Física del salto (con un poder activo, la altura la maneja el poder)
      if ((corriendo || tanix.modo === "caminar") && tanix.enAire && !poder) {
        tanix.vy += gravedad * dt;
        tanix.y += tanix.vy * dt;
        if (tanix.y >= 0) { tanix.y = 0; tanix.vy = 0; tanix.enAire = false; }
      }

      // Animación de las piernas
      tanix.reloj += dt;
      if (tanix.reloj > (tanix.modo === "posado" ? 0.4 : 0.09)) { tanix.reloj = 0; tanix.cuadro = (tanix.cuadro + 1) % img.correr.length; }

      // Mantener virus en pantalla
      const vivos = virus.filter((v) => !v.aplastado);
      // Con un poder activo salen más virus, para que tenga a quién derrotar
      const maximo = poder ? MAX_VIRUS + 2 : MAX_VIRUS;
      if (vivos.length < maximo && Math.random() < dt * (poder ? 2.5 : 0.9)) nuevoVirus(tanix.x);

      const pies = piso + tanix.y; // altura de los pies de Tanix
      const centroT = tanix.x + anchoT / 2;

      virus.forEach((v) => {
        v.reloj += dt;
        if (v.aplastado) { v.aplastado += dt; return; }

        // Huyen hacia la derecha, con saltitos de vez en cuando
        v.x += velV * dt;
        v.proximoSalto -= dt;
        if (v.proximoSalto <= 0 && v.y === 0) { v.vy = -impulso * 0.5; v.proximoSalto = azar(1, 3); }
        if (v.vy || v.y) {
          v.vy += gravedad * dt;
          v.y += v.vy * dt;
          if (v.y >= 0) { v.y = 0; v.vy = 0; }
        }

        const centroV = v.x + anchoV / 2;
        const distancia = centroV - centroT;

        // Mientras Tanix está en el menú, los virus siguen huyendo pero nadie los caza.
        // Con un poder activo, los ataques del poder se encargan.
        if (!corriendo || poder) return;

        // Tanix salta cuando el virus está justo adelante
        if (!tanix.enAire && distancia > 0 && distancia < distanciaSalto) {
          tanix.vy = -impulso;
          tanix.enAire = true;
        }

        // ¿Cayó encima? (bajando y tocando la cabeza del virus)
        const cabezaV = piso + v.y - altoV;
        if (tanix.vy > 0 && Math.abs(distancia) < (anchoT + anchoV) / 2 - 2 * P && pies >= cabezaV && pies <= cabezaV + 7 * P) {
          v.aplastado = 0.0001;
          tanix.vy = -impulso * 0.5; // rebotito (sube mucho menos que un salto)
          explotar(centroV, piso - 6, COLORES[v.tipo === 0 ? "p" : "q"]);
          textos.push({ x: centroV, y: piso - altoV - 6, vida: 0.8, texto: "+1 VIRUS" });
        }
      });
      // Balas de la pistola: avanzan y derrotan al primer virus que tocan
      balas.forEach((b) => {
        b.x += b.vx * dt;
        const tocado = virus.find((v) => {
          if (v.aplastado) return false;
          const c = cajaVirus(v);
          return b.x >= c.izq && b.x <= c.der && b.y >= c.arriba - P && b.y <= c.abajo;
        });
        if (tocado) { matar(tocado); b.x = Infinity; }
      });
      balas = balas.filter((b) => b.x < ancho + 10);
      rayos.forEach((ry) => { ry.vida -= dt; });
      rayos = rayos.filter((ry) => ry.vida > 0);

      virus = virus.filter((v) => v.aplastado < 0.45 && v.x < ancho + 60);

      particulas.forEach((p) => { p.vy += gravedad * 0.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt; });
      particulas = particulas.filter((p) => p.vida > 0);
      textos.forEach((t) => { t.y -= 15 * P * dt; t.vida -= dt; });
      textos = textos.filter((t) => t.vida > 0);
      nubes.forEach((n) => { n.x -= n.vel * dt; if (n.x < -60) { n.x = ancho + azar(10, 200); n.y = azar(8, 40); } });
    }

    // ----- Dibujar -----
    function dibujar() {
      ctx.clearRect(0, 0, ancho, alto);
      const piso = suelo();
      const r = (n) => Math.round(n / P) * P; // alinear a la cuadrícula de píxeles

      // Nubes de píxeles muy suaves (detrás del menú)
      ctx.fillStyle = "rgba(243, 238, 239, 0.05)";
      nubes.forEach((n) => {
        const x = r(n.x), y = r(n.y), w = n.w * P * 4;
        ctx.fillRect(x, y + P * 2, w, P * 3);
        ctx.fillRect(x + P * 3, y, w - P * 6, P * 2);
      });

      // Piso de ladrillos que se repite a lo ancho
      const anchoBaldosa = img.piso.width * P;
      for (let x = 0; x < ancho; x += anchoBaldosa) ctx.drawImage(img.piso, x, piso, anchoBaldosa, altoPiso);

      // Virus
      virus.forEach((v) => {
        const sprites = img.virus[v.tipo];
        if (v.aplastado) {
          const s = sprites.aplastado;
          ctx.globalAlpha = Math.max(0, 1 - v.aplastado / 0.45);
          ctx.drawImage(s, r(v.x), piso - s.height * P, s.width * P, s.height * P);
          ctx.globalAlpha = 1;
        } else {
          const s = sprites.cuadros[Math.floor(v.reloj * 4) % 2];
          ctx.drawImage(s, r(v.x), r(piso + v.y - altoV), anchoV, altoV);
        }
      });

      // Tanix
      const sprite =
        tanix.modo === "posado" ? img.posado[tanix.cuadro % 2]
        : tanix.modo === "volando" || tanix.modo === "bajando" || tanix.enAire || tanix.y < -1 ? img.salto
        : img.correr[tanix.cuadro];
      const tx = r(tanix.x), ty = r(piso + tanix.y - altoT);
      const tipo = poder && poder.tiempo > 0 ? poder.tipo : null;

      // Poderes que van DETRÁS de Tanix
      if (tipo === "jetpack") {
        // Fuego que sale del jetpack, parpadeando
        const largo = (2 + Math.random() * 4) * P;
        ctx.fillStyle = "#ff8a1f";
        ctx.fillRect(tx, ty + 17 * P, 2 * P, largo);
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(tx + 0.5 * P, ty + 17 * P, P, largo * 0.6);
        ctx.drawImage(img.jetpack, tx - P, ty + 10 * P, img.jetpack.width * P, img.jetpack.height * P);
      }
      if (tipo === "capa") {
        const s = img.capa[Math.floor(performance.now() / 120) % 2];
        ctx.drawImage(s, tx - 4 * P, ty + 11 * P, s.width * P, s.height * P);
      }
      if (tanix.dir < 0) {
        // Mirando a la izquierda: se dibuja volteado
        ctx.save();
        ctx.translate(tx + anchoT, ty);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, 0, 0, anchoT, altoT);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, tx, ty, anchoT, altoT);
      }

      // Poderes que van DELANTE de Tanix (en su mano)
      if (tipo === "pistola") {
        ctx.drawImage(img.pistola, tx + 11 * P, ty + 12 * P, img.pistola.width * P, img.pistola.height * P);
      }
      if (tipo === "sable") {
        // Mango gris y hoja de luz que gira al dar el tajo
        const mx = tx + 12.5 * P, my = ty + 13 * P;
        const avance = poder.tajo > 0 ? 1 - poder.tajo / DURACION_TAJO : 0;
        const angulo = poder.tajo > 0 ? -1.7 + avance * 2.4 : -0.9; // en reposo apunta arriba y adelante
        const largo = 11 * P;
        const fx = mx + Math.cos(angulo) * largo, fy = my + Math.sin(angulo) * largo;
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(94, 242, 255, 0.35)";
        ctx.lineWidth = 3 * P;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.strokeStyle = "#e9fdff";
        ctx.lineWidth = Math.max(1, P);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(fx, fy); ctx.stroke();
        if (poder.tajo > 0) {
          // Estela del tajo
          ctx.strokeStyle = `rgba(94, 242, 255, ${0.5 * (1 - avance)})`;
          ctx.lineWidth = 2 * P;
          ctx.beginPath(); ctx.arc(mx, my, largo, -1.7, angulo); ctx.stroke();
        }
        ctx.fillStyle = COLORES.A;
        ctx.fillRect(mx - P, my - P, 2 * P, 2 * P);
        ctx.lineCap = "butt";
      }

      // Balas y rayos láser
      ctx.fillStyle = "#ffd23f";
      balas.forEach((b) => ctx.fillRect(r(b.x), r(b.y), 3 * P, P));
      rayos.forEach((ry) => {
        ctx.globalAlpha = Math.min(1, ry.vida / 0.1);
        ctx.strokeStyle = ry.color;
        ctx.lineWidth = 3 * P;
        ctx.globalAlpha *= 0.4;
        ctx.beginPath(); ctx.moveTo(ry.x1, ry.y1); ctx.lineTo(ry.x2, ry.y2); ctx.stroke();
        ctx.globalAlpha = Math.min(1, ry.vida / 0.1);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = Math.max(1, P * 0.8);
        ctx.beginPath(); ctx.moveTo(ry.x1, ry.y1); ctx.lineTo(ry.x2, ry.y2); ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // Partículas y textos
      particulas.forEach((p) => { ctx.fillStyle = p.color; ctx.fillRect(r(p.x), r(p.y), P * 2, P * 2); });
      ctx.font = `bold ${Math.max(8, 4 + P * 3)}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = "center";
      textos.forEach((t) => {
        ctx.globalAlpha = Math.min(1, t.vida * 2);
        ctx.fillStyle = "#000";
        ctx.fillText(t.texto, t.x + 1, t.y + 1);
        ctx.fillStyle = t.color || "#b8ff6e";
        ctx.fillText(t.texto, t.x, t.y);
        ctx.globalAlpha = 1;
      });
    }

    // ----- Movimiento reducido: una escena quieta y listo -----
    if (quieto) {
      tanix.x = 60;
      virus = [{ x: 170, y: 0, vy: 0, tipo: 0, reloj: 0, aplastado: 0 }];
      dibujar();
      return () => { observador.disconnect(); barra.removeEventListener("click", alElegir); };
    }

    // ----- Bucle principal -----
    let anterior = performance.now();
    let id = requestAnimationFrame(function cuadro(ahora) {
      // Si la pestaña estuvo oculta, dt sería enorme: lo limitamos
      const dt = Math.min((ahora - anterior) / 1000, 0.05);
      anterior = ahora;
      actualizar(dt);
      dibujar();
      id = requestAnimationFrame(cuadro);
    });

    return () => {
      cancelAnimationFrame(id);
      observador.disconnect();
      barra.removeEventListener("click", alElegir);
    };
  }, []);

  return <canvas ref={lienzo} className="juego-barra" aria-hidden="true" />;
}
