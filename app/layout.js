import "./globals.css";
import Revelador from "@/components/Revelador";
import FondoSimbolos from "@/components/FondoSimbolos";
import AvisoTerminos from "@/components/AvisoTerminos";
import BotonWhatsApp from "@/components/BotonWhatsApp";

// metadata: Next la convierte en <title> y <meta name="description"> automáticamente
export const metadata = {
  title: "TANOSOFT | Desarrollamos soluciones, construimos futuro",
  description:
    "TANOSOFT crea páginas web modernas, rápidas y funcionales para empresas y emprendedores.",
};

// El layout envuelve TODAS las páginas. "children" es la página que se está mostrando.
export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: el script de abajo agrega la clase "js" antes de que
    // React cargue; esto le dice a React que esa diferencia es intencional.
    <html lang="es" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Marca que hay JavaScript, antes de pintar la página.
            El CSS solo oculta los elementos .revelar si existe esta clase. */}
        <script
          dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }}
        />
      </head>
      <body>
        <FondoSimbolos />
        {children}
        <Revelador />
        <BotonWhatsApp />
        {/* Franja de abajo para aceptar términos (solo la primera visita) */}
        <AvisoTerminos />
      </body>
    </html>
  );
}
