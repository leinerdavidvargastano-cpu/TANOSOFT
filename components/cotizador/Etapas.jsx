// ETAPAS del configurador: una función por pantalla. Todas reciben
//   p: el proyecto   c: el cálculo   cambiar({...}): guarda cambios   alternar(id): funcionalidad
import { useState } from "react";
import {
  CONTENIDO, DIFERENCIAS, ESTILOS, MANTENIMIENTO, MODALIDADES, NIVELES, PERIODOS, PREGUNTAS_MODALIDAD, PROBLEMAS,
  PUNTUALES, SECCIONES, SIEMPRE_INCLUIDO, TIPOS, PAGINA_EXTRA, SECCION_EXTRA,
} from "@/datos/cotizador";
import { baseDe, buscarFuncion, buscarTipo, elegirModalidad, gruposVisibles, modalidadDe, pesos, preguntasInfra, rango } from "@/lib/cotizador/precios";
import { NECESIDADES, aplicar, recomendar, recomendarModalidad, sugerencias } from "@/lib/cotizador/recomendaciones";
import Icono from "./Icono";

const alternarEn = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

// ----- PIEZAS -----
// Tarjeta que se elige. aria-pressed le dice al lector de pantalla si está elegida
function Tarjeta({ elegida, alElegir, className = "", children, ...resto }) {
  return (
    <button type="button" className={`cot-tarjeta ${className}`} aria-pressed={elegida} onClick={alElegir} {...resto}>
      {children}
      <span className="cot-visto" aria-hidden="true"><Icono nombre="check" /></span>
    </button>
  );
}
function SiNo({ valor, alCambiar, nombre }) {
  return (
    <div className="cot-sino" role="group" aria-label={nombre}>
      {[["si", "Sí"], ["no", "No"]].map(([v, t]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => alCambiar(valor === v ? "" : v)}>{t}</button>
      ))}
    </div>
  );
}
function Contador({ valor, alCambiar, min = 0, max = 999, nombre }) {
  return (
    <div className="cot-contador" role="group" aria-label={nombre}>
      <button type="button" aria-label="Quitar uno" disabled={valor <= min} onClick={() => alCambiar(valor - 1)}>−</button>
      <input type="number" inputMode="numeric" aria-label={nombre} min={min} max={max} value={valor}
        onChange={(e) => alCambiar(Math.min(max, Math.max(min, Math.floor(Number(e.target.value)) || min)))} />
      <button type="button" aria-label="Agregar uno" disabled={valor >= max} onClick={() => alCambiar(valor + 1)}>+</button>
    </div>
  );
}

// ----- 1. TIPO -----
export function EtapaTipo({ p, cambiar }) {
  return (
    <div className="cot-rejilla">
      {TIPOS.map((t) => (
        <Tarjeta key={t.id} className="con-foto" elegida={p.tipo === t.id} alElegir={() => cambiar({ tipo: t.id, guiado: false })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.imagen} alt="" width="400" height="200" />
          <strong>{t.nombre}</strong><span>{t.texto}</span>
        </Tarjeta>
      ))}
      <Tarjeta className="con-foto cot-nose" elegida={p.guiado} alElegir={() => cambiar({ guiado: true, tipo: "" })}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/asistente/pensando.webp" alt="" width="200" height="200" />
        <strong>No sé qué necesito</strong><span>Cuéntanos tu problema y te recomendamos una solución.</span>
      </Tarjeta>
    </div>
  );
}

// ----- 2. MODALIDAD -----
export function EtapaModalidad({ p, cambiar }) {
  const [ayuda, setAyuda] = useState(false);
  const [necesidades, setNecesidades] = useState([]);
  const sugerida = recomendarModalidad(necesidades);
  const preguntas = PREGUNTAS_MODALIDAD[p.modalidad] ?? [];
  const responder = (id, valor) => cambiar({ respuestas: { ...p.respuestas, [id]: valor } });
  const elegir = (id) => cambiar(elegirModalidad(p, id));

  return (
    <>
      <div className="cot-rejilla">
        {MODALIDADES.map((m) => (
          <Tarjeta key={m.id} elegida={p.modalidad === m.id} alElegir={() => { elegir(m.id); setAyuda(false); }}>
            <span className="cot-circulo"><Icono nombre={m.id} /></span>
            <strong>{m.nombre}</strong><span>{m.texto}</span><small>{m.ejemplos}</small>
          </Tarjeta>
        ))}
      </div>
      <button type="button" className="cot-enlace" aria-expanded={ayuda} onClick={() => setAyuda(!ayuda)}>No estoy seguro, ayúdame a elegir</button>

      {ayuda && (
        <div className="cot-panel">
          <h3>¿Qué necesitas? Marca todo lo que aplique</h3>
          <div className="cot-fichas">
            {NECESIDADES.map((n) => (
              <button key={n.id} type="button" aria-pressed={necesidades.includes(n.id)} onClick={() => setNecesidades(alternarEn(necesidades, n.id))}>{n.texto}</button>
            ))}
          </div>
          {sugerida && (
            <div className="cot-recomendacion" aria-live="polite">
              <p><strong>Te recomendamos: {MODALIDADES.find((m) => m.id === sugerida.id).nombre}.</strong> {sugerida.motivo}</p>
              <div className="cot-acciones">
                <button type="button" className="boton" onClick={() => { elegir(sugerida.id); setAyuda(false); }}>Aceptar recomendación</button>
                <button type="button" className="cot-boton2" onClick={() => { elegir(""); setAyuda(false); }}>Prefiero que lo evalúen</button>
              </div>
            </div>
          )}
        </div>
      )}
      {p.evaluarModalidad && <p className="cot-nota">Listo: un técnico definirá contigo la mejor modalidad. Puedes continuar.</p>}

      {preguntas.length > 0 && (
        <div className="cot-panel">
          <h3>Unas preguntas rápidas</h3>
          {preguntas.map((q) => (
            <div key={q.id} className="cot-pregunta">
              <span id={`q-${q.id}`}>{q.texto}</span>
              {q.tipo === "numero" && <Contador nombre={q.texto} min={1} max={500} valor={p.respuestas[q.id] ?? 1} alCambiar={(v) => responder(q.id, v)} />}
              {q.tipo === "si" && <SiNo nombre={q.texto} valor={p.respuestas[q.id]} alCambiar={(v) => responder(q.id, v)} />}
              {q.tipo === "opcion" && (
                <select aria-labelledby={`q-${q.id}`} value={p.respuestas[q.id] ?? ""} onChange={(e) => responder(q.id, e.target.value)}>
                  <option value="">Elige</option>
                  {q.opciones.map((o) => <option key={o}>{o}</option>)}
                </select>
              )}
              {q.tipo === "texto" && <input type="text" maxLength={150} aria-labelledby={`q-${q.id}`} placeholder={q.ejemplo} value={p.respuestas[q.id] ?? ""} onChange={(e) => responder(q.id, e.target.value)} />}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ----- 3. NIVEL DE LA PÁGINA -----
export function EtapaNivel({ p, cambiar }) {
  return (
    <div className="cot-rejilla">
      {NIVELES.map((n) => (
        <Tarjeta key={n.id} elegida={p.nivel === n.id} alElegir={() => cambiar({ nivel: n.id })}>
          <strong>{n.nombre}</strong><span>{n.texto}</span>
          <ul>{n.puntos.map((x) => <li key={x}>{x}</li>)}</ul>
          <b className="cot-precio">{rango(n.base)}</b>
        </Tarjeta>
      ))}
    </div>
  );
}

// ----- 4. SECCIONES -----
export function EtapaSecciones({ p, cambiar }) {
  const base = baseDe(p);
  return (
    <>
      <p className="cot-suave">Tu proyecto incluye {base?.secciones} secciones. Cada una adicional suma {rango(SECCION_EXTRA)}. Llevas {p.secciones.length}.</p>
      <div className="cot-fichas">
        {SECCIONES.map((s) => (
          <button key={s.id} type="button" aria-pressed={p.secciones.includes(s.id)} onClick={() => cambiar({ secciones: alternarEn(p.secciones, s.id) })}>{s.nombre}</button>
        ))}
      </div>
      {p.secciones.includes("otra") && (
        <label className="cot-campo">¿Qué sección quieres agregar?
          <input type="text" maxLength={60} value={p.otraSeccion} onChange={(e) => cambiar({ otraSeccion: e.target.value })} placeholder="Ej: Nuestro equipo" />
        </label>
      )}
      <div className="cot-panel">
        <h3>¿Sección o página independiente?</h3>
        <div className="cot-comparar">
          <figure>
            <div className="cot-dibujo una" aria-hidden="true"><i /><i /><i /></div>
            <figcaption><strong>Sección:</strong> una parte de la misma página. Bajas y la encuentras, como los capítulos de una hoja larga.</figcaption>
          </figure>
          <figure>
            <div className="cot-dibujo varias" aria-hidden="true"><i /><i /><i /></div>
            <figcaption><strong>Página independiente:</strong> se abre aparte y tiene su propia dirección, como tunegocio.com/servicios.</figcaption>
          </figure>
        </div>
        <div className="cot-pregunta">
          <span>Páginas independientes adicionales <small>({rango(PAGINA_EXTRA)} cada una)</small></span>
          <Contador nombre="Páginas independientes adicionales" max={100} valor={p.paginasExtra} alCambiar={(v) => cambiar({ paginasExtra: v })} />
        </div>
      </div>
    </>
  );
}

// ----- 5. FUNCIONES -----
export function EtapaFunciones({ p, c, cambiar, alternar }) {
  const grupos = gruposVisibles(p);
  const [abierto, setAbierto] = useState(grupos[0]?.id);
  const sugeridas = sugerencias(p, c.activas);
  return (
    <>
      <p className="cot-suave">Siempre incluido, sin costo extra: {SIEMPRE_INCLUIDO.join(", ").toLowerCase()}.</p>
      {sugeridas.length > 0 && (
        <div className="cot-panel">
          <h3>Según tus respuestas, te puede servir</h3>
          {sugeridas.map((s) => (
            <div key={s.id} className="cot-pregunta">
              <span>{buscarFuncion(s.id).nombre}<small>{s.motivo}</small></span>
              <button type="button" className="cot-boton2" onClick={() => alternar(s.id)}>Agregar</button>
            </div>
          ))}
        </div>
      )}
      {grupos.map((g) => {
        const activas = g.funciones.filter((f) => c.activas.has(f.id)).length;
        return (
          <section key={g.id} className="cot-grupo">
            <h3>
              <button type="button" aria-expanded={abierto === g.id} aria-controls={`grupo-${g.id}`} onClick={() => setAbierto(abierto === g.id ? "" : g.id)}>
                <span className="cot-circulo"><Icono nombre={g.icono} /></span>{g.nombre}
                {activas > 0 && <small>{activas} en tu proyecto</small>}
              </button>
            </h3>
            {abierto === g.id && (
              <div className="cot-rejilla" id={`grupo-${g.id}`}>
                {g.funciones.map((f) => {
                  const linea = c.lineas.find((l) => l.id === f.id);
                  const elegida = p.funciones.includes(f.id);
                  const fija = Boolean(linea) && !elegida; // incluida o necesaria para otra
                  const faltan = f.requiere.filter((id) => !c.activas.has(id));
                  return (
                    <div key={f.id} className="cot-funcion">
                      <Tarjeta elegida={Boolean(linea)} disabled={fija || linea?.incluido} alElegir={() => alternar(f.id)}>
                        <span className="cot-circulo chico"><Icono nombre={g.icono} /></span>
                        <strong>{f.nombre}</strong><span>{f.texto}</span><small>Ej: {f.ejemplo}</small>
                        {fija && !linea.incluido && <small className="cot-motivo">{linea.motivo}</small>}
                        {!linea && faltan.length > 0 && <small className="cot-motivo">También agrega: {faltan.map((id) => buscarFuncion(id).nombre).join(", ")}</small>}
                        {f.externo && <small className="cot-motivo">Costo aparte: {f.externo}</small>}
                        <b className="cot-precio">{linea?.incluido ? "Incluido" : f.evaluar ? "Requiere evaluación" : `+ ${rango(f)}${f.unidad || f.porEquipo ? " c/u" : ""}`}</b>
                      </Tarjeta>
                      {elegida && f.unidad && !linea?.incluido && (
                        <Contador nombre={`Cantidad de ${f.unidad}`} min={1} max={50} valor={p.cantidades[f.id] ?? 1} alCambiar={(v) => cambiar({ cantidades: { ...p.cantidades, [f.id]: v } })} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

// ----- 6. PROBLEMA -----
export function EtapaProblema({ p, c, cambiar }) {
  const r = recomendar(p.descripcion, p.problemas);
  const visibles = new Set(gruposVisibles(p.tipo ? p : { ...p, tipo: r?.tipo ?? "", modalidad: r?.modalidad ?? "" }).flatMap((g) => g.ids));
  const propuestas = r?.funciones.filter((id) => visibles.has(id) || (!p.tipo && r.modalidad)) ?? [];
  const nuevas = propuestas.filter((id) => !c.activas.has(id));
  const otroTipo = r && p.tipo && r.tipo !== p.tipo;
  return (
    <>
      <div className="cot-fichas grandes">
        {PROBLEMAS.map((x) => (
          <button key={x.id} type="button" aria-pressed={p.problemas.includes(x.id)} onClick={() => cambiar({ problemas: alternarEn(p.problemas, x.id) })}>{x.texto}</button>
        ))}
      </div>
      <label className="cot-campo">Cuéntanos con tus propias palabras qué problema quieres resolver
        <textarea rows="4" maxLength={600} value={p.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })}
          placeholder="Ej: Tengo una peluquería y pierdo mucho tiempo agendando citas." />
      </label>
      {r && (
        <div className="cot-recomendacion" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/asistente/idea.webp" alt="" width="110" height="110" />
          <div>
            <h3>{p.tipo ? "Tanix te recomienda agregar" : `Tanix te recomienda: ${buscarTipo(r.tipo).nombre}`}</h3>
            <p>{r.motivos.join(". ")}.</p>
            {propuestas.length > 0 && <ul>{propuestas.map((id) => <li key={id}>{buscarFuncion(id).nombre}{c.activas.has(id) && " (ya lo tienes)"}</li>)}</ul>}
            {otroTipo && <p>Para esto también podría servirte un proyecto de tipo “{buscarTipo(r.tipo).nombre}”. Puedes cambiarlo en la primera etapa.</p>}
            {!p.tipo || nuevas.length > 0
              ? <button type="button" className="boton" onClick={() => cambiar(aplicar(p, { ...r, funciones: nuevas }))}>{p.tipo ? "Agregar a mi proyecto" : "Aceptar recomendación"}</button>
              : <p><strong>Ya está en tu proyecto.</strong> Puedes continuar.</p>}
          </div>
        </div>
      )}
      {!r && p.descripcion.trim().length > 15 && (
        <div className="cot-recomendacion">
          <div>
            <p>No tenemos una recomendación automática para eso. Tu descripción irá en la cotización para que la evaluemos contigo.</p>
            {!p.tipo && <button type="button" className="boton" onClick={() => cambiar({ tipo: "medida", problemas: ["otro"] })}>Continuar como software a medida</button>}
          </div>
        </div>
      )}
    </>
  );
}

// ----- 7. DISEÑO -----
export function EtapaDiseno({ p, cambiar }) {
  const marca = (campo, valor) => cambiar({ marca: { ...p.marca, [campo]: valor } });
  return (
    <>
      <div className="cot-rejilla">
        {ESTILOS.map((e) => (
          <Tarjeta key={e.id} elegida={p.estilo === e.id} alElegir={() => cambiar({ estilo: p.estilo === e.id ? "" : e.id })}>
            <span className={`cot-estilo ${e.id}`} aria-hidden="true" style={{ "--a": e.colores[0], "--b": e.colores[1], "--c": e.colores[2] }}><i /><i /><i /><i /></span>
            <strong>{e.nombre}</strong><span>{e.texto}</span>
            {e.funcion && <b className="cot-precio">+ {rango(buscarFuncion(e.funcion))}</b>}
          </Tarjeta>
        ))}
      </div>
      <p className="cot-suave">Son referencias para orientarnos, no el diseño final.</p>
      <div className="cot-panel">
        <h3>¿Qué tienes listo?</h3>
        {[["logo", "¿Tienes logotipo?"], ["imagenes", "¿Tienes fotos o imágenes?"], ["textos", "¿Tienes los textos?"], ["contenido", `¿Quieres que creemos textos e imágenes? (+ ${rango(CONTENIDO)})`]].map(([id, t]) => (
          <div key={id} className="cot-pregunta"><span>{t}</span><SiNo nombre={t} valor={p.marca[id]} alCambiar={(v) => marca(id, v)} /></div>
        ))}
        <label className="cot-campo">Colores de tu marca
          <input type="text" maxLength={80} value={p.marca.colores ?? ""} onChange={(e) => marca("colores", e.target.value)} placeholder="Ej: azul y blanco" />
        </label>
        <label className="cot-campo">Una página que te guste
          <input type="text" maxLength={150} value={p.marca.referencia ?? ""} onChange={(e) => marca("referencia", e.target.value)} placeholder="Ej: www.ejemplo.com" />
        </label>
      </div>
    </>
  );
}

// ----- 8. MANTENIMIENTO -----
export function EtapaMantenimiento({ p, cambiar }) {
  return (
    <>
      <p className="cot-suave">Es un servicio posterior a la entrega: atiende fallas, actualiza y cuida que todo siga funcionando. Se paga aparte del desarrollo.</p>
      <div className="cot-sino" role="group" aria-label="Cada cuánto pagar">
        {Object.keys(PERIODOS).map((x) => (
          <button key={x} type="button" aria-pressed={p.periodo === x} onClick={() => cambiar({ periodo: x })}>{x[0].toUpperCase() + x.slice(1)}</button>
        ))}
      </div>
      <div className="cot-rejilla">
        {MANTENIMIENTO.map((m) => (
          <Tarjeta key={m.id} elegida={p.mantenimiento === m.id} alElegir={() => cambiar({ mantenimiento: m.id })}>
            <strong>{m.nombre}</strong><span>{m.para}</span>
            <ul>{m.incluye.map((x) => <li key={x}>{x}</li>)}</ul>
            {m.precios && (
              <small>
                {m.horas} h al mes · Respuesta: {m.respuesta} · {m.horario}. Cubre: {m.cobertura}. Copias: {m.copias.toLowerCase()}. Hora adicional: {pesos(m.horaAdicional)}.
                {" "}No incluye: {m.excluye.join(", ").toLowerCase()}. Renovación: {m.renovacion.toLowerCase()}.
              </small>
            )}
            <b className="cot-precio">{m.precios ? `${pesos(m.precios[p.periodo])} ${PERIODOS[p.periodo]}` : m.puntual ? "Requiere evaluación" : "Sin costo mensual"}</b>
          </Tarjeta>
        ))}
      </div>
      {p.mantenimiento === "puntual" && (
        <div className="cot-panel">
          <h3>¿Qué servicio necesitas?</h3>
          <div className="cot-fichas">
            {PUNTUALES.map((x) => <button key={x} type="button" aria-pressed={p.puntuales.includes(x)} onClick={() => cambiar({ puntuales: alternarEn(p.puntuales, x) })}>{x}</button>)}
          </div>
        </div>
      )}
      <dl className="cot-diferencias">
        {DIFERENCIAS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
      </dl>
    </>
  );
}

// ----- 9. SERVICIOS E INFRAESTRUCTURA -----
export function EtapaInfra({ p, c, cambiar, irA }) {
  return (
    <>
      <p className="cot-suave">Son pagos periódicos a otros proveedores. No hacen parte del precio de desarrollo. {modalidadDe(p) === "escritorio" && "Un programa de escritorio casi no los necesita."}</p>
      <div className="cot-panel">
        {preguntasInfra(p, c.activas).map((i) => {
          const responde = p.infra[i.id] === i.cuando;
          return (
            <div key={i.id} className="cot-pregunta">
              <span>{i.pregunta}<small>{i.ayuda}</small>
                {responde && i.costo && <small className="cot-motivo">{i.costo.nombre}: {rango(i.costo)} {i.costo.periodo}</small>}
                {responde && i.evaluar && <small className="cot-motivo">Lo evaluamos contigo.</small>}
                {responde && i.mantenimiento && (p.mantenimiento === "ninguno"
                  ? <button type="button" className="cot-enlace" onClick={() => irA("mantenimiento")}>Ver los planes de mantenimiento</button>
                  : <small className="cot-motivo">Ya elegiste una opción de mantenimiento.</small>)}
              </span>
              <SiNo nombre={i.pregunta} valor={p.infra[i.id]} alCambiar={(v) => cambiar({ infra: { ...p.infra, [i.id]: v } })} />
            </div>
          );
        })}
      </div>
    </>
  );
}
