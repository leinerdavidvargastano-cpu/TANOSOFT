// PIE DE PÁGINA: logo completo, enlaces rápidos y datos de contacto.
import Link from "next/link";
import { CONFIG } from "@/datos/config";

const ENLACES = [
  { href: "#servicios", texto: "Servicios" },
  { href: "#proyectos", texto: "Proyectos" },
  { href: "#sobre-mi", texto: "Sobre mí" },
  { href: "#contacto", texto: "Contacto" },
];

// prefijo: "/" en páginas que no son la portada, para que los enlaces lleven a ella
export default function Pie({ prefijo = "" }) {
  const { correo, ciudad } = CONFIG.contacto;
  const { github } = CONFIG.sobreMi;
  // Se calcula al construir la página: siempre muestra el año actual
  const anio = new Date().getFullYear();

  return (
    <footer className="pie">
      <div className="contenedor">
        <div className="pie-interior">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/logo-tanosoft.png"
            alt="Logo de TANOSOFT: Desarrollamos soluciones, impulsamos tu negocio"
            className="pie-logo"
            width="140"
            height="140"
            loading="lazy"
          />

          <div className="pie-marca">
            <strong>TANOSOFT</strong>
            <p>Desarrollamos soluciones, impulsamos tu negocio. Páginas web modernas, rápidas y hechas a la medida en {ciudad} y toda Colombia.</p>
          </div>

          <nav aria-label="Enlaces del pie de página">
            <ul className="pie-enlaces">
              {ENLACES.map((e) => (
                <li key={e.href}><a href={prefijo + e.href}>{e.texto}</a></li>
              ))}
              <li><Link href="/cuanto-cuesta-una-pagina-web">Precios</Link></li>
              <li><Link href="/cotizador">Cotiza tu proyecto</Link></li>
              <li><Link href="/chat">Chat en vivo</Link></li>
              <li><Link href="/escuela">Escuela de programación</Link></li>
            </ul>
          </nav>
        </div>

        <div className="pie-final">
          <span>
            © {anio} TANOSOFT. Todos los derechos reservados. ·{" "}
            <Link href="/terminos">Términos y condiciones</Link>
          </span>
          <span>
            {correo && <a href={`mailto:${correo}`}>{correo}</a>}
            {correo && github && " · "}
            {github && <a href={github} target="_blank" rel="noopener">GitHub</a>}
          </span>
        </div>
      </div>
    </footer>
  );
}
