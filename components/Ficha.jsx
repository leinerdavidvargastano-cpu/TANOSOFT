// Datos para buscadores (JSON-LD): no se ven en la página.
export default function Ficha({ datos }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />;
}
