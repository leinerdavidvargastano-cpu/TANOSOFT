// TECNOLOGÍAS: presentadas como una "tabla periódica".
// Cada tecnología es un elemento con número, símbolo, nombre y categoría.
// Para agregar una, suma un objeto a la lista TECNOLOGIAS.

const CATEGORIAS = {
  frontend: "Frontend",
  backend: "Backend",
  datos: "Bases de datos",
  herramientas: "Herramientas",
};

const TECNOLOGIAS = [
  { simbolo: "Ht", nombre: "HTML", uso: "Estructura", categoria: "frontend" },
  { simbolo: "Cs", nombre: "CSS", uso: "Diseño", categoria: "frontend" },
  { simbolo: "Js", nombre: "JavaScript", uso: "Interacción", categoria: "frontend" },
  { simbolo: "Re", nombre: "React", uso: "Interfaces", categoria: "frontend" },
  { simbolo: "Nx", nombre: "Next.js", uso: "Sitios rápidos", categoria: "frontend" },
  { simbolo: "No", nombre: "Node.js", uso: "Servidor", categoria: "backend" },
  { simbolo: "Ex", nombre: "Express", uso: "APIs", categoria: "backend" },
  { simbolo: "Py", nombre: "Python", uso: "Lógica y scripts", categoria: "backend" },
  { simbolo: "Sq", nombre: "SQL", uso: "Consultas", categoria: "datos" },
  { simbolo: "Pg", nombre: "PostgreSQL", uso: "Base de datos", categoria: "datos" },
  { simbolo: "Gi", nombre: "Git", uso: "Versiones", categoria: "herramientas" },
  { simbolo: "Gh", nombre: "GitHub", uso: "Repositorios", categoria: "herramientas" },
  { simbolo: "N8", nombre: "n8n", uso: "Automatización", categoria: "herramientas" },
  { simbolo: "Rd", nombre: "Render", uso: "Publicación", categoria: "herramientas" },
];

export default function Tecnologias() {
  return (
    <section className="seccion" id="tecnologias">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Tecnologías</span>
          <h2>Los elementos con los que construimos</h2>
          <p>Herramientas modernas para crear sitios rápidos, seguros y fáciles de mantener. Elegimos las adecuadas según cada proyecto.</p>
        </div>

        {/* Leyenda: qué color tiene cada categoría.
            Object.entries convierte el objeto en una lista de pares [clave, valor] */}
        <ul className="tec-leyenda revelar" aria-label="Categorías">
          {Object.entries(CATEGORIAS).map(([clave, texto]) => (
            <li key={clave} className={`tec-${clave}`}>{texto}</li>
          ))}
        </ul>

        <ul className="tec-tabla">
          {TECNOLOGIAS.map((tec, i) => (
            <li
              key={tec.nombre}
              className={`tec-elemento tec-${tec.categoria} revelar`}
              style={{ "--i": i % 7 }}
            >
              {/* padStart: 1 -> "01" */}
              <span className="tec-numero">{String(i + 1).padStart(2, "0")}</span>
              <span className="tec-simbolo" aria-hidden="true">{tec.simbolo}</span>
              <strong className="tec-nombre">{tec.nombre}</strong>
              <span className="tec-uso">{tec.uso}</span>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
