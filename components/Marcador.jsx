// Sección provisional. Recibe datos por "props": { id, titulo, texto }
export default function Marcador({ id, titulo, texto }) {
  return (
    <section className="seccion marcador" id={id}>
      <div className="contenedor">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
    </section>
  );
}
