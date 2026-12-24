// TÉRMINOS Y CONDICIONES: /terminos
// ⚠️ Es un texto base. Revísalo (idealmente con un abogado) y ajústalo a cómo trabajas.
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import { CONFIG } from "@/datos/config";
import { seo } from "@/lib/seo";

export const metadata = seo("/terminos", {
  titulo: "Términos y condiciones | TANOSOFT",
  descripcion: "Términos y condiciones de uso del sitio web de TANOSOFT y tratamiento de datos personales.",
});

// Fecha de la última actualización: cámbiala cada vez que modifiques el texto
const ACTUALIZADO = "23 de diciembre de 2026";

export default function Terminos() {
  const { correo } = CONFIG.contacto;

  return (
    <>
      <Navbar prefijo="/" />

      <main className="detalle legal">
        <section className="detalle-cabecera">
          <div className="contenedor">
            <Link href="/" className="detalle-volver">
              <span aria-hidden="true">←</span> Volver al inicio
            </Link>
            <h1>Términos y condiciones</h1>
            <p className="detalle-resumen">Última actualización: {ACTUALIZADO}</p>
          </div>
        </section>

        <article className="contenedor legal-texto">
          <h2>1. Aceptación</h2>
          <p>
            Al navegar y usar este sitio web aceptas estos términos y condiciones. Si no estás de
            acuerdo con ellos, te pedimos no utilizar el sitio.
          </p>

          <h2>2. Sobre TANOSOFT</h2>
          <p>
            TANOSOFT ofrece servicios de desarrollo de páginas web, tiendas online, sistemas a la
            medida, bases de datos, automatización y mantenimiento. La información de este sitio es
            de carácter informativo y no constituye una oferta comercial obligatoria.
          </p>

          <h2>3. Precios y propuestas</h2>
          <p>
            Los precios publicados son valores de referencia en pesos colombianos (COP) y pueden
            cambiar sin previo aviso. El alcance, el precio final, los plazos y las condiciones de
            cada proyecto se acuerdan por escrito en una propuesta o cotización antes de iniciar.
          </p>

          <h2>4. Uso del sitio</h2>
          <p>
            Te comprometes a usar este sitio de forma lícita y a no intentar dañarlo, acceder sin
            permiso a sus sistemas ni enviar información falsa o de terceros a través de sus formularios.
          </p>

          <h2>5. Propiedad intelectual</h2>
          <p>
            Los textos, imágenes, logos, videos, el personaje Tanix y el diseño de este sitio
            pertenecen a TANOSOFT. No pueden copiarse ni usarse con fines comerciales sin
            autorización previa y por escrito.
          </p>

          <h2>6. Datos personales</h2>
          <p>
            Cuando nos escribes por el formulario, el correo o WhatsApp, usamos tu nombre, datos de
            contacto y mensaje únicamente para responderte y preparar una propuesta. No vendemos ni
            compartimos tus datos con terceros con fines comerciales. De acuerdo con la Ley 1581 de
            2012 de Colombia, puedes conocer, actualizar, rectificar o pedir que eliminemos tus datos
            {correo ? (
              <> escribiendo a <a href={`mailto:${correo}`}>{correo}</a>.</>
            ) : (
              " escribiéndonos por cualquiera de nuestros medios de contacto."
            )}
          </p>

          <p>
            Para usar el chat en vivo debes entrar con tu cuenta de Google o con tu correo y una contraseña, y completar tu registro.
            Google nos comparte tu nombre, tu correo y tu foto de perfil; nunca tu clave. Si creas una contraseña, se guarda
            cifrada y nosotros no podemos verla. Guardamos esos
            datos, tu WhatsApp y los mensajes de la conversación, y los usamos solo para atenderte. La información se almacena en Supabase, nuestro proveedor de base de
            datos, cuyos servidores pueden estar fuera de Colombia. Puedes pedir en cualquier momento
            que eliminemos tu cuenta y tus mensajes.
          </p>

          <h2>7. Almacenamiento en tu navegador</h2>
          <p>
            El sitio guarda en tu navegador un pequeño registro de que aceptaste estos términos, para
            no volver a mostrarte el aviso. También guarda tu sesión del chat y lo que elijas en el
            cotizador, para que puedas continuar después. No usamos esa información para rastrearte ni para publicidad.
          </p>

          <h2>8. Enlaces externos</h2>
          <p>
            El sitio puede tener enlaces a páginas de terceros (como GitHub o WhatsApp). No somos
            responsables de su contenido ni de sus políticas de privacidad.
          </p>

          <h2>9. Responsabilidad</h2>
          <p>
            Hacemos lo posible para que el sitio funcione bien y su información sea correcta, pero no
            garantizamos que esté libre de errores o interrupciones en todo momento.
          </p>

          <h2>10. Cambios</h2>
          <p>
            Podemos actualizar estos términos en cualquier momento. La versión vigente es siempre la
            publicada en esta página, con su fecha de actualización.
          </p>
        </article>
      </main>

      <Pie prefijo="/" />
    </>
  );
}
