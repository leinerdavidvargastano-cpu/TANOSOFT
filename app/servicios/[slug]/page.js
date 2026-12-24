// DETALLE DE UN SERVICIO: /servicios/bases-de-datos, /servicios/tiendas-online, etc.
// [slug] en el nombre de la carpeta = "esta parte de la dirección cambia".
// Los textos salen de datos/servicios.jsx (la misma lista de la portada).
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import Ficha from "@/components/Ficha";
import { SERVICIOS, buscarServicio } from "@/datos/servicios";
import { seo, fichaServicio } from "@/lib/seo";

// Crea una página por servicio al construir el sitio (quedan listas, cargan al instante)
export function generateStaticParams() {
  return SERVICIOS.map((s) => ({ slug: s.slug }));
}
// Cualquier otra dirección dentro de /servicios/ muestra "página no encontrada"
export const dynamicParams = false;

// Título y descripción de la pestaña del navegador (y de Google) para cada servicio
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const servicio = buscarServicio(slug);
  if (!servicio) return {};
  return seo(`/servicios/${slug}`);
}

// Ícono de "visto bueno" para las listas
function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="detalle-check">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export default async function PaginaServicio({ params }) {
  const { slug } = await params;
  const servicio = buscarServicio(slug);
  if (!servicio) notFound();

  const otros = SERVICIOS.filter((s) => s.slug !== slug);

  return (
    <>
      <Ficha datos={fichaServicio(slug, servicio.titulo)} />
      {/* prefijo "/": los enlaces del menú y del pie llevan a las secciones de la portada */}
      <Navbar prefijo="/" activoInicial="#servicios" />

      <main className="detalle">
        {/* ---------- CABECERA ---------- */}
        <section className="detalle-cabecera">
          <div className="contenedor">
            <Link href="/#servicios" className="detalle-volver">
              <span aria-hidden="true">←</span> Volver a servicios
            </Link>
            <div className="detalle-titulo">
              <span className="tarjeta-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24">{servicio.icono}</svg>
              </span>
              <h1>{servicio.titulo}</h1>
            </div>
            <p className="detalle-resumen">{servicio.texto}</p>
            {["paginas-web", "tiendas-online"].includes(slug) && (
              <p className="detalle-resumen detalle-precio"><Link href="/cuanto-cuesta-una-pagina-web">Mira cuánto cuesta y qué incluye</Link></p>
            )}
          </div>
        </section>

        {/* ---------- VIDEO + ¿QUÉ ES? ---------- */}
        <section className="contenedor detalle-intro">
          {servicio.video ? (
            // Cuando el video exista: guárdalo en public/videos/ y pon su dirección en
            // datos/servicios.jsx, por ejemplo  video: "/videos/bases-de-datos.mp4"
            <video className="detalle-video" src={servicio.video} controls preload="metadata">
              Tu navegador no puede reproducir este video.
            </video>
          ) : (
            // Espacio reservado para el video de Tanix (todavía no existe)
            <div
              className="detalle-video detalle-video-vacio"
              role="img"
              aria-label={`Espacio para el video de Tanix sobre ${servicio.titulo.toLowerCase()}. Próximamente.`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/asistente/presentando.webp" alt="" className="detalle-video-tanix" />
              <div className="detalle-video-texto">
                <span className="detalle-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>
                </span>
                <strong>Tanix te lo explica en video</strong>
                <span>Muy pronto</span>
              </div>
            </div>
          )}

          <div className="detalle-que-es">
            <span className="etiqueta">¿Qué es?</span>
            <h2>{servicio.titulo}, explicado fácil</h2>
            <p>{servicio.queEs}</p>
          </div>
        </section>

        {/* ---------- PARA QUÉ SIRVE / POR QUÉ USARLO ---------- */}
        <section className="contenedor detalle-listas">
          <div className="detalle-caja">
            <h2>¿Para qué sirve?</h2>
            <ul>
              {servicio.paraQue.map((t) => <li key={t}><Check />{t}</li>)}
            </ul>
          </div>
          <div className="detalle-caja">
            <h2>¿Por qué usarlo en tu negocio?</h2>
            <ul>
              {servicio.porQue.map((t) => <li key={t}><Check />{t}</li>)}
            </ul>
          </div>
        </section>

        {/* ---------- LLAMADO A LA ACCIÓN ---------- */}
        <section className="contenedor">
          <div className="detalle-cta">
            <div>
              <h2>¿Lo quieres para tu negocio?</h2>
              <p>Cuéntanos tu idea y te ayudamos a definir qué necesitas, sin compromiso.</p>
            </div>
            <Link href="/#contacto" className="boton">
              Solicitar información <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        {/* ---------- OTROS SERVICIOS ---------- */}
        <section className="contenedor detalle-otros">
          <h2>Otros servicios</h2>
          <ul>
            {otros.map((s) => (
              <li key={s.slug}>
                <Link href={`/servicios/${s.slug}`}>
                  <span className="tarjeta-icono" aria-hidden="true">
                    <svg viewBox="0 0 24 24">{s.icono}</svg>
                  </span>
                  {s.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Pie prefijo="/" />
    </>
  );
}
