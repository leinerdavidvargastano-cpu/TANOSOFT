// PALABRAS: parte un texto en palabras para que cada una entre por separado.
// El movimiento está en la sección "LETRAS ANIMADAS" de globals.css.
//   texto → lo que se escribe
//   desde → número de la primera palabra; si el título tiene dos partes, la segunda
//           sigue la cuenta de la primera para que entren en orden
import { Fragment } from "react";

export default function Palabras({ texto, desde = 0 }) {
  return texto.split(" ").map((palabra, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="palabra" style={{ "--p": desde + i }}>{palabra}</span>
    </Fragment>
  ));
}
