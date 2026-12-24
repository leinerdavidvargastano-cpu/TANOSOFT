// /sitemap.xml: la lista de páginas para Google. Sale de datos/seo.js
import { PAGINAS } from "@/datos/seo";
import { direccion } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap() {
  return Object.keys(PAGINAS).map((ruta) => ({ url: direccion(ruta) }));
}
