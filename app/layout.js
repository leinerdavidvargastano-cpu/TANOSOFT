import "./globals.css";
import { Poppins } from "next/font/google";
import { CONFIG } from "@/datos/config";
import Cargador from "@/components/Cargador";
import Revelador from "@/components/Revelador";
import FondoSimbolos from "@/components/FondoSimbolos";
import AvisoTerminos from "@/components/AvisoTerminos";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import ChatFlotante from "@/components/ChatFlotante";

// La letra de títulos, menú y botones (geométrica). Next la guarda en la página: no se le pide nada a Google al visitarla
const letra = Poppins({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--letra" });

// Lo común a todas las páginas. El título y la descripción de cada una están en datos/seo.js
export const metadata = {
  metadataBase: new URL(CONFIG.sitio),
  title: "TANOSOFT",
  verification: CONFIG.verificacionGoogle ? { google: CONFIG.verificacionGoogle } : undefined,
};

// El layout envuelve TODAS las páginas. "children" es la página que se está mostrando.
export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: el script de abajo agrega la clase "js" antes de que
    // React cargue; esto le dice a React que esa diferencia es intencional.
    <html lang="es" className={letra.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Marca que hay JavaScript, antes de pintar la página.
            El CSS solo oculta los elementos .revelar si existe esta clase. */}
        <script
          dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }}
        />
        {/* Intro del logo (components/IntroLogo.jsx): solo al entrar al sitio por la portada.
            "tanosoft-visita" queda guardado mientras la pestaña siga abierta: así no se repite al navegar
            ni al recargar. En los demás casos pone la pantalla de carga (components/Cargador.jsx); si algo falla,
            se quita sola a los 8 segundos. La presentación no sale si la persona pidió menos movimiento o viene directo a una sección (#contacto) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var n=!sessionStorage.getItem("tanosoft-visita");sessionStorage.setItem("tanosoft-visita","1");if(n&&location.pathname==="/"&&(!location.hash||location.hash==="#inicio")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro")}else{document.documentElement.classList.add("cargando");setTimeout(function(){document.documentElement.classList.remove("cargando")},8000)}}catch(e){}',
          }}
        />
      </head>
      <body>
        <Cargador />
        <FondoSimbolos />
        {children}
        <Revelador />
        <BotonWhatsApp />
        {/* Solo aparece para quien ya entró al chat */}
        <ChatFlotante />
        {/* Franja de abajo para aceptar términos (solo la primera visita) */}
        <AvisoTerminos />
      </body>
    </html>
  );
}
