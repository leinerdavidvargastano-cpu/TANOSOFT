// TECNOLOGÍAS: presentadas como una "tabla periódica".
// Cada tecnología es un elemento con número, logo, nombre y categoría.
// Para agregar una, suma un objeto a la lista TECNOLOGIAS y guarda su logo
// en public/img/tecnologias/ (el nombre del archivo va en "logo", sin ".svg").

const CATEGORIAS = {
  frontend: "Frontend",
  backend: "Backend",
  datos: "Bases de datos",
  herramientas: "Herramientas",
};

const TECNOLOGIAS = [
  { logo: "html", nombre: "HTML", uso: "Estructura", categoria: "frontend" },
  { logo: "css", nombre: "CSS", uso: "Diseño", categoria: "frontend" },
  { logo: "javascript", nombre: "JavaScript", uso: "Interacción", categoria: "frontend" },
  { logo: "react", nombre: "React", uso: "Interfaces", categoria: "frontend" },
  { logo: "nextjs", nombre: "Next.js", uso: "Sitios rápidos", categoria: "frontend" },
  { logo: "nodejs", nombre: "Node.js", uso: "Servidor", categoria: "backend" },
  { logo: "express", nombre: "Express", uso: "APIs", categoria: "backend" },
  { logo: "python", nombre: "Python", uso: "Lógica y scripts", categoria: "backend" },
  { logo: "sql", nombre: "SQL", uso: "Consultas", categoria: "datos" },
  { logo: "postgresql", nombre: "PostgreSQL", uso: "Base de datos", categoria: "datos" },
  { logo: "git", nombre: "Git", uso: "Versiones", categoria: "herramientas" },
  { logo: "github", nombre: "GitHub", uso: "Repositorios", categoria: "herramientas" },
  { logo: "n8n", nombre: "n8n", uso: "Automatización", categoria: "herramientas" },
  { logo: "render", nombre: "Render", uso: "Publicación", categoria: "herramientas" },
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/tecnologias/${tec.logo}.svg`} alt="" className="tec-logo" width="48" height="48" loading="lazy" />
              <strong className="tec-nombre">{tec.nombre}</strong>
              <span className="tec-uso">{tec.uso}</span>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
