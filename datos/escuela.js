// ---------- ESCUELA DE PROGRAMACIÓN ----------
// Una lección por tecnología. Para agregar una, suma un objeto { } a la lista:
//   id     → nombre de los archivos en public/videos/escuela/: <id>.mp4 (video) y <id>.jpg (portada)
//   nombre → lo que dice el botón
//   logos  → archivos de public/img/tecnologias/, sin ".svg"
//   titulo y texto → lo que se lee junto al video
export const LECCIONES = [
  { id: "html-css", nombre: "HTML y CSS", logos: ["html", "css"], titulo: "Una página web se construye como una casa", texto: "HTML levanta las paredes, CSS pone la pintura y JavaScript conecta la luz." },
  { id: "javascript", nombre: "JavaScript", logos: ["javascript"], titulo: "Funciones: deja de copiar y pegar código", texto: "Escribe el trabajo una vez y úsalo todas las veces que quieras." },
  { id: "python", nombre: "Python", logos: ["python"], titulo: "¿Python o JavaScript?", texto: "Las mismas ideas en los dos lenguajes, para que elijas con cuál empezar." },
  { id: "react", nombre: "React", logos: ["react"], titulo: "Tu página como un rompecabezas", texto: "Qué es un componente y cómo cambia la pantalla con cada clic." },
  { id: "nextjs", nombre: "Next.js", logos: ["nextjs"], titulo: "De HTML y CSS a React y Next.js", texto: "Qué agrega cada herramienta y por qué HTML y CSS siguen siendo la base." },
  { id: "angular", nombre: "Angular", logos: ["angular"], titulo: "¿Qué es Angular y para qué sirve?", texto: "Haz una tarjeta una sola vez y repítela con todos tus productos." },
  { id: "node", nombre: "Node.js", logos: ["nodejs"], titulo: "¿Qué es Node.js?", texto: "No es un lenguaje: es lo que permite usar JavaScript en el servidor." },
  { id: "express", nombre: "Express", logos: ["express"], titulo: "¿Qué es Express?", texto: "No reemplaza a Node.js: te ayuda a organizar las rutas de tu servidor." },
  { id: "sql", nombre: "SQL", logos: ["sql"], titulo: "SQL y MySQL no son lo mismo", texto: "Uno es el idioma para pedir datos; el otro, el programa que los guarda." },
  { id: "git", nombre: "Git", logos: ["git"], titulo: "Guarda tu código como una partida", texto: "Vuelve a una versión que funcionaba, con cuatro comandos para empezar." },
  { id: "github", nombre: "GitHub", logos: ["github"], titulo: "Tu código en la nube y en equipo", texto: "Comparte el historial de tu proyecto y revisa los cambios antes de unirlos." },
];

export const rutaVideo = (id) => `/videos/escuela/${id}.mp4`;
export const rutaPortada = (id) => `/videos/escuela/${id}.jpg`;
