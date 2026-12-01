// Solo cualidades, sin cifras ni clientes inventados
const CUALIDADES = [
  "Diseño adaptable a cualquier pantalla",
  "Desarrollo personalizado",
  "Soluciones orientadas a cada negocio",
];

export default function Indicadores() {
  return (
    <section className="indicadores" aria-label="Cualidades de TANOSOFT">
      <ul className="contenedor indicadores-lista">
        {/* .map recorre la lista y crea un <li> por cada texto.
            "key" ayuda a React a identificar cada elemento de la lista. */}
        {CUALIDADES.map((cualidad) => (
          <li key={cualidad}>{cualidad}</li>
        ))}
      </ul>
    </section>
  );
}
