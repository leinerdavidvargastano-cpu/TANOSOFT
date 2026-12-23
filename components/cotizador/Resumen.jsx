// RESUMEN: lo elegido y el precio, siempre al día. Sale a la derecha en computador
// y como panel desplegable abajo en celular.
import { SECCIONES, PRECIOS_DE_EJEMPLO } from "@/datos/cotizador";
import { pesos, precioLinea, rango, textoSemanas, textoTotal } from "@/lib/cotizador/precios";
import { descripcionProyecto } from "@/lib/cotizador/documento";

export default function Resumen({ p, c, alQuitar }) {
  if (!c.lineas.length) {
    return <p className="cot-suave">Aquí verás tu proyecto y su precio a medida que elijas.</p>;
  }
  const d = descripcionProyecto(p);
  const cobradas = c.lineas.filter((l) => !l.incluido);
  const incluidas = c.lineas.filter((l) => l.incluido && l.id !== "secciones");
  const secciones = c.lineas.some((l) => l.id === "secciones") ? SECCIONES.filter((s) => p.secciones.includes(s.id)) : [];

  return (
    <>
      <p className="cot-res-tipo"><strong>{d.tipo}</strong> · {d.modalidad}{d.estilo && ` · ${d.estilo}`}</p>

      {/* El total va primero: así se ve siempre, aunque la lista sea larga */}
      <dl className="cot-res-totales">
        <div className="principal"><dt>Desarrollo <small>pago único</small></dt><dd>{textoTotal(c.desarrollo, c)}</dd></div>
        {c.instalacion.max > 0 && <div><dt>Instalación <small>pago único</small></dt><dd>{rango(c.instalacion)}</dd></div>}
        {c.semanas && <div><dt>Tiempo estimado</dt><dd>{textoSemanas(c.semanas)}</dd></div>}
      </dl>

      <ul className="cot-res-lista">
        {cobradas.map((l) => (
          <li key={l.id}>
            <span>{l.nombre}{l.cantidad > 1 && ` × ${l.cantidad}`}{l.motivo && l.id !== "base" && <small>{l.motivo}</small>}</span>
            <span className="cot-res-precio">{precioLinea(l)}</span>
            {l.quitar ? (
              <button type="button" onClick={() => alQuitar(l)} aria-label={`Quitar ${l.nombre}`}>×</button>
            ) : <span />}
          </li>
        ))}
      </ul>

      {incluidas.length > 0 && (
        <details className="cot-res-incluido">
          <summary>{incluidas.length} funciones incluidas</summary>
          <p>{incluidas.map((l) => l.nombre).join(", ")}</p>
        </details>
      )}
      {secciones.length > 0 && (
        <details className="cot-res-incluido">
          <summary>{secciones.length} secciones</summary>
          <p>{secciones.map((s) => (s.id === "otra" && p.otraSeccion.trim()) || s.nombre).join(", ")}</p>
        </details>
      )}

      {(c.mantenimiento || c.recurrentes.length > 0 || c.externos.length > 0) && (
        <dl className="cot-res-totales">
          <p>Pagos periódicos, aparte del desarrollo</p>
          {c.mantenimiento && <div><dt>{c.mantenimiento.nombre}</dt><dd>{pesos(c.mantenimiento.precio)} {c.mantenimiento.periodo}</dd></div>}
          {c.recurrentes.map((r) => <div key={r.id}><dt>{r.nombre}</dt><dd>{rango(r)} {r.periodo}</dd></div>)}
          {c.externos.map((e) => <div key={e}><dt>{e}</dt><dd>Según consumo</dd></div>)}
        </dl>
      )}

      {c.evaluacion.length > 0 && <p className="cot-nota"><strong>Requiere evaluación técnica:</strong> {c.evaluacion.join(", ")}.</p>}
      <p className="cot-suave">
        Es una estimación inicial, sujeta a validación técnica.
        {PRECIOS_DE_EJEMPLO && <strong> Tarifas de ejemplo: no son una oferta comercial.</strong>}
      </p>
    </>
  );
}
