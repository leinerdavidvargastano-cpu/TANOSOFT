"use client";
// PC 3D DE LA PORTADA: un portátil hecho solo con HTML y CSS (sin imágenes ni librerías).
// - Las piezas se colocan en el espacio con transform 3D (ver la sección "PC 3D" de globals.css).
// - Las pantallas se desplazan solas, las tarjetas flotan y los números van cambiando.
// - Todo el conjunto se inclina un poco hacia donde está el mouse.
// Es decoración: los lectores de pantalla lo ignoran (aria-hidden).

import { useEffect, useRef, useState } from "react";

// Tarjetas de métricas: el número sube desde 0 al cargar y luego varía un poco
const METRICAS = [
  { etiqueta: "Conversión", antes: "+", valor: 184, despues: "%", decimales: 0, variacion: 4 },
  { etiqueta: "Carga", antes: "", valor: 0.8, despues: "s", decimales: 1, variacion: 0.1 },
  { etiqueta: "Ventas hoy", antes: "+$", valor: 3.5, despues: "k", decimales: 1, variacion: 0.2 },
];

// Líneas del panel de código (cada parte con su color)
const CODIGO = [
  [["t-tag", "const"], ["t-tx", " tienda "], ["t-p", "= "], ["t-tag", "crear"], ["t-p", "({"]],
  [["t-tx", "  nombre"], ["t-p", ": "], ["t-str", "'Mi negocio'"], ["t-p", ","]],
  [["t-tx", "  rapida"], ["t-p", ": "], ["t-tag", "true"], ["t-p", ","]],
  [["t-tx", "  seo"], ["t-p", ": "], ["t-str", "'optimizado'"], ["t-p", ","]],
  [["t-p", "});"]],
  [["t-tag", "tienda"], ["t-p", "."], ["t-tx", "publicar"], ["t-p", "();"]],
];

// Productos de la mini tienda (el dibujo de cada uno es CSS: .mini-img-1, -2, -3...)
const PRODUCTOS = [
  { precio: "$49" }, { precio: "$65" }, { precio: "$39" },
  { precio: "$29" }, { precio: "$80" }, { precio: "$55" },
];

// Grosor de una pieza: dos caras que salen hacia atrás (el canto derecho y el de arriba),
// que son los que se alcanzan a ver desde el ángulo del portátil
function Grosor() {
  return (
    <>
      <i className="grosor grosor-der" />
      <i className="grosor grosor-arriba" />
    </>
  );
}

function MiniTienda({ productos = 6 }) {
  return (
    <div className="mini-sitio">
      <div className="mini-hero">
        <div>
          <strong>Tu tienda online lista para vender</strong>
          <p>Diseño moderno, rápido y seguro.</p>
          <span className="mini-boton">Ver tienda</span>
        </div>
        <span className="mini-foto" />
      </div>
      <p className="mini-titulo">Productos destacados</p>
      <div className="mini-productos">
        {PRODUCTOS.slice(0, productos).map((p, i) => (
          <div key={i} className="mini-producto">
            <span className={`mini-img mini-img-${(i % 3) + 1}`} />
            <em />
            <b>{p.precio}</b>
          </div>
        ))}
      </div>
      <div className="mini-banda">Envío gratis · Pago seguro · Soporte 24/7</div>
    </div>
  );
}

export default function PC3D() {
  const escena = useRef(null);
  const [numeros, setNumeros] = useState(METRICAS.map(() => 0));

  // Números: suben de 0 a su valor y después varían un poco cada 2.5 s
  useEffect(() => {
    // Con movimiento reducido, los números aparecen de una vez y no varían
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duracion = quieto ? 0 : 1600;

    let id;
    const inicio = performance.now();
    const subir = (ahora) => {
      const t = duracion ? Math.min(1, (ahora - inicio) / duracion) : 1;
      const suave = 1 - Math.pow(1 - t, 3); // arranca rápido y frena al final
      setNumeros(METRICAS.map((m) => m.valor * suave));
      if (t < 1) id = requestAnimationFrame(subir);
    };
    id = requestAnimationFrame(subir);
    if (quieto) return () => cancelAnimationFrame(id);

    const intervalo = setInterval(() => {
      setNumeros(METRICAS.map((m) => m.valor + (Math.random() * 2 - 1) * m.variacion));
    }, 2500);
    return () => { cancelAnimationFrame(id); clearInterval(intervalo); };
  }, []);

  // Inclinación con el mouse: cambia las variables --mx y --my del CSS
  useEffect(() => {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (quieto) return;
    const mover = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;  // -0.5 (izquierda) a 0.5 (derecha)
      const y = e.clientY / window.innerHeight - 0.5;
      escena.current?.style.setProperty("--mx", `${(x * 14).toFixed(2)}deg`);
      escena.current?.style.setProperty("--my", `${(-y * 10).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  return (
    <div className="pc3d-escena" ref={escena} aria-hidden="true">
      <div className="pc3d-escala">
        <div className="pc3d">

          {/* Resplandor rojo debajo del portátil */}
          <div className="pc3d-brillo" />

          {/* Base del portátil (acostada) con teclado y touchpad */}
          <div className="pc3d-base">
            <div className="pc3d-teclado" />
            <div className="pc3d-touchpad" />
          </div>
          <div className="pc3d-borde-frente" />
          <div className="pc3d-borde-lado" />

          {/* Tapa con la pantalla: una mini tienda que se desplaza sola */}
          <div className="pc3d-tapa">
            <Grosor />
            <div className="pc3d-pantalla">
              <div className="mini-nav">
                <span className="mini-logo">TANOSOFT</span>
                <i /><i /><i />
                <b>Comprar</b>
              </div>
              <div className="pc3d-desliza">
                <MiniTienda />
              </div>
            </div>
          </div>

          {/* Tarjetas de métricas a la izquierda */}
          <div className="pc3d-metricas">
            {METRICAS.map((m, i) => (
              <div key={m.etiqueta} className="pc3d-tarjeta flota" style={{ "--retraso": `${i * -1.3}s` }}>
                <Grosor />
                <span>{m.etiqueta}</span>
                <strong>{m.antes}{numeros[i].toFixed(m.decimales)}{m.despues}</strong>
              </div>
            ))}
          </div>

          {/* Panel de código atrás a la derecha: las líneas se van escribiendo */}
          <div className="pc3d-panel pc3d-codigo flota" style={{ "--retraso": "-2s" }}>
            <Grosor />
            <div className="pc3d-panel-barra"><i /><i /><i /></div>
            {CODIGO.map((linea, i) => (
              <div key={i} className="pc3d-linea" style={{ "--n": i }}>
                {linea.map(([clase, texto], j) => <span key={j} className={clase}>{texto}</span>)}
              </div>
            ))}
          </div>

          {/* Segunda ventana adelante a la derecha */}
          <div className="pc3d-panel pc3d-ventana flota" style={{ "--retraso": "-3.5s" }}>
            <Grosor />
            <div className="pc3d-panel-barra"><i /><i /><i /></div>
            <div className="pc3d-ventana-vista">
              <div className="pc3d-desliza pc3d-desliza-lento">
                <MiniTienda productos={3} />
              </div>
            </div>
          </div>

          {/* Tarjeta de código pequeña abajo a la izquierda */}
          <div className="pc3d-panel pc3d-snippet flota" style={{ "--retraso": "-4.5s" }}>
            <Grosor />
            <div className="pc3d-panel-barra"><i /><i /><i /></div>
            <div className="pc3d-barras"><i /><i /><i /><i /></div>
          </div>

          {/* Celular adelante a la derecha */}
          <div className="pc3d-celular flota" style={{ "--retraso": "-1s" }}>
            <Grosor />
            <div className="pc3d-celular-pantalla">
              <div className="pc3d-desliza pc3d-desliza-celular">
                <MiniTienda productos={4} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
