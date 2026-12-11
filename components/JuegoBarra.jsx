"use client";
// JUEGO DE LA BARRA: Tanix en pixel art corre por la parte de abajo del menú
// persiguiendo virus. Cuando alcanza uno, salta y lo aplasta.
// Es solo decoración: no recibe clics (pointer-events: none en el CSS)
// y los lectores de pantalla lo ignoran (aria-hidden).
// Se dibuja en un <canvas> con requestAnimationFrame (unos 60 cuadros por segundo).

import { useEffect, useRef } from "react";
import { TANIX, VIRUS, PISO, COLORES } from "./sprites";

// Todas las medidas están en "píxeles del dibujo" y se multiplican por P
// (el tamaño de cada píxel en pantalla): 3 en computador, 2 en celular.
// Así el juego se ve igual en ambos, solo más grande o más pequeño.
const GRAVEDAD = 700;        // qué tan rápido cae al saltar
const ALTURA_SALTO = 15;     // cuánto sube Tanix al saltar (lo justo para pasar sobre un virus)
const VEL_TANIX = 48;        // velocidad de Tanix
const VEL_VIRUS = 20;        // velocidad de los virus al huir
const MAX_VIRUS = 3;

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
      virus: VIRUS.map((v) => ({ cuadros: v.cuadros.map(hornear), aplastado: hornear(v.aplastado) })),
      piso: hornear(PISO),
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
      P = ancho > 900 ? 3 : 2;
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
      ctx.imageSmoothingEnabled = false; // bordes de píxel nítidos
    }
    medir();
    // Si cambia el tamaño de la ventana, se vuelve a medir (y a dibujar si está quieto)
    const observador = new ResizeObserver(() => { medir(); if (quieto) dibujar(); });
    observador.observe(canvas);

    const suelo = () => alto - altoPiso; // línea donde se paran los personajes

    // ----- Estado del juego -----
    const tanix = { x: 40, y: 0, vy: 0, enAire: false, cuadro: 0, reloj: 0 };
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

    // ----- Lógica de cada cuadro (dt = segundos desde el cuadro anterior) -----
    function actualizar(dt) {
      const piso = suelo();

      // Tanix corre hacia la derecha; al salir de la pantalla vuelve a entrar por la izquierda
      tanix.x += velT * dt;
      if (tanix.x > ancho + 30) {
        tanix.x = -anchoT - 10;
        virus = virus.filter((v) => v.x < ancho); // los que se escaparon ya no cuentan
      }

      // Física del salto
      if (tanix.enAire) {
        tanix.vy += gravedad * dt;
        tanix.y += tanix.vy * dt;
        if (tanix.y >= 0) { tanix.y = 0; tanix.vy = 0; tanix.enAire = false; }
      }

      // Animación de las piernas
      tanix.reloj += dt;
      if (tanix.reloj > 0.09) { tanix.reloj = 0; tanix.cuadro = (tanix.cuadro + 1) % img.correr.length; }

      // Mantener virus en pantalla
      const vivos = virus.filter((v) => !v.aplastado);
      if (vivos.length < MAX_VIRUS && Math.random() < dt * 0.9) nuevoVirus(tanix.x);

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
      const sprite = tanix.enAire ? img.salto : img.correr[tanix.cuadro];
      ctx.drawImage(sprite, r(tanix.x), r(piso + tanix.y - altoT), anchoT, altoT);

      // Partículas y textos
      particulas.forEach((p) => { ctx.fillStyle = p.color; ctx.fillRect(r(p.x), r(p.y), P * 2, P * 2); });
      ctx.font = `bold ${4 + P * 3}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = "center";
      textos.forEach((t) => {
        ctx.globalAlpha = Math.min(1, t.vida * 2);
        ctx.fillStyle = "#000";
        ctx.fillText(t.texto, t.x + 1, t.y + 1);
        ctx.fillStyle = "#b8ff6e";
        ctx.fillText(t.texto, t.x, t.y);
        ctx.globalAlpha = 1;
      });
    }

    // ----- Movimiento reducido: una escena quieta y listo -----
    if (quieto) {
      tanix.x = 60;
      virus = [{ x: 170, y: 0, vy: 0, tipo: 0, reloj: 0, aplastado: 0 }];
      dibujar();
      return () => observador.disconnect();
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
    };
  }, []);

  return <canvas ref={lienzo} className="juego-barra" aria-hidden="true" />;
}
