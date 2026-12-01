"use client";
// CARRUSEL DE FOTOS: cambia solo cada 4 segundos, con flechas y puntos.
// Corre en el navegador porque usa estado (qué foto se ve) y un temporizador.

import { useEffect, useState } from "react";

const INTERVALO = 4000; // milisegundos entre fotos

export default function Carrusel({ fotos, nombre }) {
  const [actual, setActual] = useState(0);       // índice de la foto visible
  const [pausado, setPausado] = useState(false); // se pausa con el mouse encima

  const total = fotos.length;

  // El operador % hace que la cuenta dé la vuelta: después de la última, vuelve a la 0
  const siguiente = () => setActual((i) => (i + 1) % total);
  const anterior = () => setActual((i) => (i - 1 + total) % total);

  // Avance automático. Se reinicia cada vez que cambia la foto o la pausa,
  // así si haces clic en una flecha, el temporizador vuelve a contar desde cero.
  useEffect(() => {
    if (pausado || total < 2) return;
    // Si la persona pidió menos movimiento, no cambiamos solos
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const temporizador = setTimeout(() => setActual((i) => (i + 1) % total), INTERVALO);
    return () => clearTimeout(temporizador);
  }, [actual, pausado, total]);

  return (
    <div
      className="carrusel"
      role="region"
      aria-roledescription="carrusel"
      aria-label={`Fotos de ${nombre}`}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      {/* Todas las fotos están apiladas; solo la "activa" se ve (el CSS hace el fundido) */}
      {fotos.map((foto, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={foto.src}
          src={foto.src}
          alt={foto.alt || `Foto ${i + 1} de ${nombre}`}
          className={i === actual ? "activa" : ""}
          aria-hidden={i !== actual}
          loading={i === 0 ? "eager" : "lazy"}
        />
      ))}

      {/* Flechas y puntos: solo si hay más de una foto */}
      {total > 1 && (
        <>
          <button type="button" className="carrusel-flecha izquierda" onClick={anterior} aria-label="Foto anterior">
            ‹
          </button>
          <button type="button" className="carrusel-flecha derecha" onClick={siguiente} aria-label="Foto siguiente">
            ›
          </button>

          <div className="carrusel-puntos">
            {fotos.map((foto, i) => (
              <button
                key={foto.src}
                type="button"
                className={i === actual ? "activo" : ""}
                onClick={() => setActual(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === actual}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
