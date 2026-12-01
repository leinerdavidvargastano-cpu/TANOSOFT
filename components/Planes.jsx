// PLANES: el texto fijo está aquí; precios y condiciones vienen de datos/config.js
import { CONFIG } from "@/datos/config";

const PLANES = [
  {
    id: "basico",
    nombre: "Básico",
    para: "Pensado para emprendedores y negocios que necesitan comenzar su presencia digital.",
    incluye: [
      "Página web informativa",
      "Diseño adaptable a móviles",
      "Presentación de servicios o productos",
      "Información de contacto",
      "Integración con WhatsApp",
      "Formulario de contacto sencillo",
    ],
    boton: "Elegir plan básico",
  },
  {
    id: "estandar",
    nombre: "Estándar",
    recomendado: true,
    para: "Pensado para empresas que necesitan una presencia digital más completa.",
    incluye: [
      "Todo lo incluido en el plan básico, según las condiciones definidas",
      "Más páginas o secciones",
      "Diseño personalizado",
      "Galería de imágenes o portafolio",
      "Formularios ampliados",
      "Optimización SEO básica",
      "Integraciones adicionales según el proyecto",
    ],
    boton: "Elegir plan estándar",
  },
  {
    id: "avanzado",
    nombre: "Avanzado",
    para: "Pensado para negocios que necesitan funcionalidades más específicas.",
    incluye: [
      "Diseño personalizado avanzado",
      "Funcionalidades interactivas",
      "Integración con API",
      "Gestión de información mediante bases de datos, cuando corresponda",
      "Panel administrativo o funcionalidades adicionales según el alcance",
      "Automatizaciones mediante n8n cuando sean necesarias",
      "Posibilidad de desarrollar sistemas personalizados",
    ],
    boton: "Solicitar propuesta avanzada",
  },
];

export default function Planes() {
  return (
    <section className="seccion" id="planes">
      <div className="contenedor">

        <div className="encabezado-seccion revelar">
          <span className="etiqueta">Planes</span>
          <h2>Elige el punto de partida para tu proyecto</h2>
          <p>Tres caminos según lo que tu negocio necesita hoy. Los alcances exactos se definen contigo en la propuesta.</p>
        </div>

        <div className="planes-grid">
          {PLANES.map((plan, i) => (
            <article
              key={plan.id}
              className={`plan ${plan.recomendado ? "plan-recomendado" : ""} revelar`}
              style={{ "--i": i }}
            >
              {/* && : si recomendado es true, muestra la insignia; si no, nada */}
              {plan.recomendado && <span className="plan-insignia">Recomendado</span>}
              <p className="plan-numero">Plan 0{i + 1}</p>
              <h3>{plan.nombre}</h3>
              <p className="plan-para">{plan.para}</p>

              {/* || : si no hay precio en config.js, muestra "Consultar precio" */}
              <p className="plan-precio">{CONFIG.planes[plan.id]?.precio || "Consultar precio"}</p>

              <ul className="plan-lista">
                {plan.incluye.map((item) => <li key={item}>{item}</li>)}
              </ul>

              <a
                href="#contacto"
                className={plan.recomendado ? "boton" : "boton boton-secundario"}
                data-plan-interes={plan.nombre}
              >
                {plan.boton}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
