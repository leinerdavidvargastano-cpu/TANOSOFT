"use client";
// CORREO Y CONTRASEÑA: iniciar sesión, crear cuenta y recuperar la contraseña. Va debajo del botón de Google.
import { useEffect, useRef, useState } from "react";
import {
  CLAVE_MAX, CLAVE_MIN, crearCuenta, esCorreo, explicar, iniciarSesion, pedirCodigoClave, reenviarCodigo, usarCodigo,
} from "@/lib/chat/correo";

// Cada paso: qué pide y qué dice
const PASOS = {
  entrar: { campos: ["correo", "clave"], boton: "Iniciar sesión" },
  crear: { titulo: "Crea tu cuenta", campos: ["nombre", "correo", "clave"], boton: "Crear cuenta" },
  confirmar: { titulo: "Revisa tu correo", campos: ["codigo"], boton: "Confirmar" },
  olvide: { titulo: "¿Olvidaste tu contraseña?", texto: "Escribe tu correo y te enviamos un código para crear una nueva.", campos: ["correo"], boton: "Enviarme el código" },
  nueva: { titulo: "Crea tu contraseña nueva", campos: ["codigo", "clave"], boton: "Guardar y entrar" },
};

function revisar(campo, valor, paso) {
  if (campo === "nombre" && valor.trim().length < 2) return "Escribe tu nombre.";
  if (campo === "correo" && !esCorreo(valor.trim())) return "Escribe un correo válido, por ejemplo nombre@gmail.com.";
  if (campo === "codigo" && valor.length < 6) return "Escribe el código completo que te llegó.";
  if (campo === "clave" && !valor) return "Escribe tu contraseña.";
  if (campo === "clave" && paso !== "entrar" && valor.length < CLAVE_MIN) return `Usa mínimo ${CLAVE_MIN} letras o números.`;
}

export default function ConCorreo() {
  const [paso, setPaso] = useState("entrar");
  const [datos, setDatos] = useState({ nombre: "", correo: "", clave: "", codigo: "" });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [ver, setVer] = useState(false);
  const [verificado, setVerificado] = useState(false); // el código ya se usó y solo falta guardar la contraseña
  const [espera, setEspera] = useState(0);             // segundos para poder pedir otro código
  const formulario = useRef(null);
  const { titulo, texto, campos, boton } = PASOS[paso];
  const correo = datos.correo.trim().toLowerCase();
  const visibles = campos.filter((c) => !(c === "codigo" && verificado));

  useEffect(() => {
    if (!espera) return;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  function ir(nuevo, aviso = "") {
    setPaso(nuevo);
    setErrores({});
    setMensaje(aviso);
    setVer(false);
    setVerificado(false);
    setDatos((d) => ({ ...d, clave: nuevo === "confirmar" ? d.clave : "", codigo: "" })); // al confirmar se vuelve a usar
    if (["confirmar", "nueva"].includes(nuevo)) setEspera(60);
    setTimeout(() => formulario.current?.querySelector("input")?.focus());
  }

  // Qué hace el botón en cada paso. Devuelve el error, si hubo
  const ACCIONES = {
    async entrar() {
      const { error } = await iniciarSesion(correo, datos.clave);
      if (error?.code !== "email_not_confirmed") return error; // sin error, la página abre el chat sola
      const { error: noSalio } = await reenviarCodigo(correo);
      ir("confirmar", noSalio ? explicar(noSalio) : "Te falta confirmar tu correo. Te enviamos un código nuevo.");
    },
    async crear() {
      const { error, existe } = await crearCuenta({ nombre: datos.nombre.trim(), correo, clave: datos.clave });
      if (error) return error;
      if (existe) ir("entrar", "Ya tienes una cuenta con ese correo. Inicia sesión, entra con Google o crea una contraseña en “Olvidé mi contraseña”.");
      else ir("confirmar");
    },
    confirmar: () => conCodigo("signup"),
    async olvide() {
      const { error } = await pedirCodigoClave(correo);
      if (error) return error;
      ir("nueva");
    },
    nueva: () => conCodigo("recovery"),
  };
  async function conCodigo(tipo) {
    const r = await usarCodigo(tipo, { correo, codigo: datos.codigo, clave: datos.clave }, verificado);
    setVerificado(r.verificado);
    return r.error;
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const e = Object.fromEntries(visibles.map((c) => [c, revisar(c, datos[c], paso)]).filter(([, error]) => error));
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) return document.getElementById(`acceso-${primero}`)?.focus();
    setEnviando(true);
    setMensaje("");
    try {
      const error = await ACCIONES[paso]();
      if (error) setMensaje(explicar(error));
    } catch (error) {
      setMensaje(explicar(error));
    }
    setEnviando(false);
  }

  async function otroCodigo() {
    setEspera(60);
    const { error } = await (paso === "nueva" ? pedirCodigoClave(correo) : reenviarCodigo(correo));
    setMensaje(error ? explicar(error) : "Listo, te enviamos otro código. Usa el más reciente.");
  }

  const cambiar = (campo) => (e) => {
    const valor = campo === "codigo" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value;
    setDatos({ ...datos, [campo]: valor });
    setErrores({ ...errores, [campo]: undefined });
  };

  const CAMPOS = {
    nombre: { etiqueta: "Tu nombre", type: "text", autoComplete: "name", maxLength: 80, placeholder: "Ej: Ana Gómez" },
    correo: { etiqueta: "Correo", type: "email", autoComplete: "email", maxLength: 254, placeholder: "nombre@gmail.com" },
    codigo: { etiqueta: "Código", type: "text", inputMode: "numeric", autoComplete: "one-time-code", placeholder: "123456" },
    clave: {
      etiqueta: paso === "nueva" ? "Contraseña nueva" : "Contraseña", type: ver ? "text" : "password", maxLength: CLAVE_MAX,
      autoComplete: paso === "entrar" ? "current-password" : "new-password", placeholder: paso === "entrar" ? "" : `Mínimo ${CLAVE_MIN} letras o números`,
    },
  };

  return (
    <form className="acceso-correo" onSubmit={alEnviar} ref={formulario} noValidate>
      {titulo && <h3>{titulo}</h3>}
      {texto && <p>{texto}</p>}
      {paso === "confirmar" && !verificado && <p>Enviamos un código a <strong>{correo}</strong>. Si no lo ves, mira en correo no deseado.</p>}
      {paso === "nueva" && !verificado && <p>Si <strong>{correo}</strong> tiene una cuenta, le llegó un código. Mira también en correo no deseado.</p>}

      {visibles.map((c) => {
        const { etiqueta, ...entrada } = CAMPOS[c];
        return (
          <div className="campo" key={c}>
            <label htmlFor={`acceso-${c}`}>{etiqueta}</label>
            <div className="acceso-caja">
              <input id={`acceso-${c}`} name={c} {...entrada} value={datos[c]} onChange={cambiar(c)}
                aria-invalid={Boolean(errores[c])} aria-describedby={errores[c] ? `error-acceso-${c}` : undefined} />
              {c === "clave" && <button type="button" className="acceso-ver" aria-pressed={ver} aria-label="Mostrar la contraseña" onClick={() => setVer(!ver)}>{ver ? "Ocultar" : "Ver"}</button>}
            </div>
            {errores[c] && <span className="campo-error" id={`error-acceso-${c}`}>{errores[c]}</span>}
          </div>
        );
      })}

      {paso === "entrar" && <button type="button" className="acceso-enlace acceso-olvide" onClick={() => ir("olvide")}>Olvidé mi contraseña</button>}
      <button type="submit" className="boton" disabled={enviando}>{enviando ? "Un momento…" : boton}</button>
      <p className="formulario-estado acceso-estado" role="status">{mensaje}</p>

      {["confirmar", "nueva"].includes(paso) && !verificado && (
        <button type="button" className="acceso-enlace" disabled={espera > 0} onClick={otroCodigo}>{espera ? `Pedir otro código en ${espera} s` : "Enviarme otro código"}</button>
      )}
      {paso === "entrar"
        ? <p>¿No tienes cuenta? <button type="button" className="acceso-enlace" onClick={() => ir("crear")}>Regístrate</button></p>
        : <p>{paso === "crear" && "¿Ya tienes cuenta? "}<button type="button" className="acceso-enlace" onClick={() => ir("entrar")}>{paso === "crear" ? "Inicia sesión" : "Volver a iniciar sesión"}</button></p>}
    </form>
  );
}
