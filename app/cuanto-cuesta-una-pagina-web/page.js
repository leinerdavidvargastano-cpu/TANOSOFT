// PRECIOS: /cuanto-cuesta-una-pagina-web
// Página para quien busca en Google cuánto cuesta una página web.
// Todos los precios salen de datos/cotizador.js: si los cambias allá, cambian aquí.
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Pie from "@/components/Pie";
import { CONFIG } from "@/datos/config";
import { NIVELES, TIPOS, FUNCIONES, INFRAESTRUCTURA, MANTENIMIENTO, SECCION_EXTRA, PAGINA_EXTRA, CONTENIDO, VALIDEZ_DIAS } from "@/datos/cotizador";
import { INICIAL, calcular, pesos, rango, textoSemanas } from "@/lib/cotizador/precios";
import { seo } from "@/lib/seo";
import "./precios.css";

export const metadata = seo("/cuanto-cuesta-una-pagina-web");

const buscar = (lista, id) => lista.find((x) => x.id === id);
const infra = (id) => buscar(INFRAESTRUCTURA, id).costo;
const semanas = (proyecto) => textoSemanas(calcular({ ...INICIAL, ...proyecto }).semanas);

const [informativa, administrable, plataforma] = NIVELES;
const tienda = buscar(TIPOS, "tienda");
const dominio = infra("dominio");
const hosting = infra("hosting");
const planes = MANTENIMIENTO.filter((m) => m.precios);

const OPCIONES = [
  ...NIVELES.map((n) => ({ ...n, tiempo: semanas({ tipo: "web", nivel: n.id }) })),
  { ...tienda, texto: "Tus clientes ven los productos, los agregan al carrito y te hacen el pedido.",
    puntos: ["Catálogo de productos", "Carrito y pedidos", "Panel para cambiar productos y precios", "Botón de WhatsApp"], tiempo: semanas({ tipo: "tienda" }) },
];

const EXTRAS = [
  { nombre: "Sección adicional", ...SECCION_EXTRA },
  { nombre: "Página adicional", ...PAGINA_EXTRA },
  { nombre: CONTENIDO.nombre, min: CONTENIDO.min, max: CONTENIDO.max },
  ...["pagos", "citas", "seo"].map((id) => buscar(FUNCIONES, id)),
];

// Primer año de la página más sencilla: desarrollo + dominio + 12 meses de alojamiento
const primerAnio = { min: informativa.base.min + dominio.min + hosting.min * 12, max: informativa.base.max + dominio.max + hosting.max * 12 };

const PREGUNTAS = [
  ["¿Cuánto cuesta la página web más sencilla?", `Una página informativa cuesta ${rango(informativa.base)}. Incluye hasta ${informativa.base.secciones} secciones, galería, formulario de contacto y botón de WhatsApp. El dominio y el alojamiento se pagan aparte.`],
  ["¿Cuánto cuesta una tienda online?", `Una tienda online cuesta de ${rango(tienda.base)}, con catálogo, carrito, pedidos y un panel para que cambies tus productos. Los pagos en línea se cotizan aparte.`],
  ["¿Tengo que pagar todos los meses?", "El desarrollo se paga una sola vez. El alojamiento es un pago periódico y el dominio se renueva cada año. El plan de mantenimiento es opcional."],
  ["¿Cuánto se demora?", `Una página informativa toma cerca de ${OPCIONES[0].tiempo}. Una administrable, ${OPCIONES[1].tiempo}. El tiempo exacto depende de lo que agregues.`],
  ["¿Puedo cambiar los textos y las fotos yo mismo?", `Sí, con la página administrable, desde ${pesos(administrable.base.min)}. Entras con tu clave y cambias textos, imágenes y productos.`],
  ["¿El precio del cotizador es definitivo?", `Es un precio estimado y la cotización vale ${VALIDEZ_DIAS} días. Antes de empezar revisamos contigo lo que necesitas y confirmamos el valor final.`],
];

export default function PaginaPrecios() {
  const { ciudad } = CONFIG.contacto;

  return (
    <>
      <Navbar prefijo="/" />

      <main className="detalle precios">
        <section className="detalle-cabecera">
          <div className="contenedor">
            <Link href="/" className="detalle-volver"><span aria-hidden="true">←</span> Volver al inicio</Link>
            <h1>¿Cuánto cuesta una página web en {ciudad}?</h1>
            <p className="detalle-resumen">
              En TANOSOFT, una página web cuesta desde <strong>{pesos(informativa.base.min)}</strong> si es informativa,{" "}
              <strong>{pesos(administrable.base.min)}</strong> si quieres cambiarla tú mismo y{" "}
              <strong>{pesos(plataforma.base.min)}</strong> si tus clientes van a tener su propia cuenta. Son precios en pesos colombianos.
            </p>
            <Link href="/cotizador" className="boton">Cotizar <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section className="contenedor">
          <h2>Precios según lo que necesitas</h2>
          <ul className="precios-grid">
            {OPCIONES.map((o) => (
              <li key={o.id} className="detalle-caja">
                <h3>{o.nombre}</h3>
                <p className="precios-valor">{rango(o.base)}</p>
                <p className="precios-suave">Se paga una sola vez · {o.tiempo}</p>
                <p>{o.texto}</p>
                <ul className="precios-puntos">{o.puntos.map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="contenedor detalle-listas">
          <div className="detalle-caja">
            <h2>Qué hace que cueste más</h2>
            <p className="precios-suave">Solo lo pagas si lo necesitas.</p>
            <dl className="precios-lista">
              {EXTRAS.map((e) => <div key={e.nombre}><dt>{e.nombre}</dt><dd>{rango(e)}</dd></div>)}
            </dl>
          </div>
          <div className="detalle-caja">
            <h2>Qué se paga cada mes o cada año</h2>
            <p className="precios-suave">Va aparte del desarrollo.</p>
            <dl className="precios-lista">
              {[dominio, hosting, { ...infra("bd"), nombre: "Base de datos (solo si tu página la necesita)" }].map((c) => <div key={c.nombre}><dt>{c.nombre}</dt><dd>{rango(c)} {c.periodo}</dd></div>)}
              {planes.map((m) => <div key={m.id}><dt>Mantenimiento {m.nombre} (opcional)</dt><dd>{pesos(m.precios.mensual)} al mes</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="contenedor">
          <div className="detalle-caja precios-ejemplo">
            <h2>Ejemplo: tu primer año con una página informativa</h2>
            <p>
              Desarrollo ({pesos(informativa.base.min)}), dominio ({rango(dominio)}) y doce meses de alojamiento ({rango(hosting)} cada mes).
              En total, <strong>entre {pesos(primerAnio.min)} y {pesos(primerAnio.max)}</strong>. Desde el segundo año solo pagas el dominio y el alojamiento.
            </p>
            <p className="precios-nota">Son precios estimados. El valor final y los impuestos, si aplican, se confirman en la cotización formal.</p>
          </div>
        </section>

        <section className="contenedor">
          <h2>Preguntas frecuentes</h2>
          <div className="precios-preguntas">
            {PREGUNTAS.map(([pregunta, respuesta]) => (
              <details key={pregunta} className="detalle-caja"><summary>{pregunta}</summary><p>{respuesta}</p></details>
            ))}
          </div>
        </section>

        <section className="contenedor">
          <div className="detalle-cta">
            <div>
              <h2>Mira el precio de la tuya</h2>
              <p>Elige lo que necesitas y descarga tu cotización en PDF. Es gratis y sin compromiso.</p>
            </div>
            <Link href="/cotizador" className="boton">Cotizar <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>

      <Pie prefijo="/" />
    </>
  );
}
