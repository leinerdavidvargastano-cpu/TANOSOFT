// Arma los datos que leen Google, WhatsApp y Facebook de cada página.
import { CONFIG } from "../datos/config.js";
import { PAGINAS } from "../datos/seo.js";

const IMAGEN = { url: "/img/compartir.jpg", width: 1200, height: 630, alt: "TANOSOFT: páginas web y tiendas online" };

// ruta: "/", "/cotizador"... Devuelve el objeto "metadata" de Next.
export function seo(ruta, { titulo, descripcion, imagen = IMAGEN } = PAGINAS[ruta]) {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta }, // la dirección oficial de la página
    openGraph: { type: "website", locale: "es_CO", siteName: "TANOSOFT", url: ruta, title: titulo, description: descripcion, images: [imagen] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [imagen.url] },
  };
}

// Dirección completa: "/cotizador" -> "https://.../cotizador"
export const direccion = (ruta) => new URL(ruta, CONFIG.sitio).href;

// Ficha del negocio para Google (schema.org). Solo datos reales: sin calificaciones ni direcciones inventadas.
export const FICHA_NEGOCIO = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": direccion("/#negocio"),
  name: "TANOSOFT",
  url: direccion("/"),
  logo: direccion("/img/logo-tanosoft.png"),
  description: PAGINAS["/"].descripcion,
  email: CONFIG.contacto.correo,
  telephone: "+" + CONFIG.contacto.whatsapp,
  address: { "@type": "PostalAddress", addressLocality: CONFIG.contacto.ciudad, addressCountry: "CO" },
  areaServed: { "@type": "Country", name: "Colombia" },
  founder: { "@type": "Person", name: CONFIG.sobreMi.nombre },
  sameAs: [CONFIG.sobreMi.github, CONFIG.sobreMi.linkedin].filter(Boolean),
};

export function fichaServicio(slug, nombre) {
  const ruta = `/servicios/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: nombre, description: PAGINAS[ruta].descripcion, url: direccion(ruta), provider: { "@type": "Organization", "@id": direccion("/#negocio"), name: "TANOSOFT" }, areaServed: { "@type": "Country", name: "Colombia" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: direccion("/") },
        { "@type": "ListItem", position: 2, name: nombre, item: direccion(ruta) },
      ] },
    ],
  };
}
