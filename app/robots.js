// /robots.txt: les dice a los buscadores que pueden entrar y dónde está el mapa del sitio.
// El panel no se bloquea aquí: ya lleva "noindex", y Google tiene que poder leerlo.
import { direccion } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: direccion("/sitemap.xml") };
}
