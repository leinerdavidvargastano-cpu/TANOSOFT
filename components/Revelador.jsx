"use client";
// "use client": este componente corre en el navegador (usa useEffect e IntersectionObserver).

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Hace aparecer al desplazarse cualquier elemento con la clase "revelar".
// No dibuja nada (devuelve null): solo agrega el comportamiento.
export default function Revelador() {
  // La dirección actual: al cambiar de página (por ejemplo, de un servicio a la portada)
  // el efecto vuelve a correr y vigila los elementos .revelar de la página nueva
  const ruta = usePathname();

  // useEffect corre DESPUÉS de que la página se muestra, y otra vez cada vez que cambia la ruta
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas, obs) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("visible");
          obs.unobserve(entrada.target); // ya apareció: deja de vigilarlo
        });
      },
      { threshold: 0.15 } // se activa cuando se ve al menos el 15%
    );

    document.querySelectorAll(".revelar").forEach((el) => observador.observe(el));

    // Limpieza: si el componente desaparece, apagamos el observador
    return () => observador.disconnect();
  }, [ruta]);

  return null;
}
