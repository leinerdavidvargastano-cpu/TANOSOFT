/** @type {import('next').NextConfig} */
const nextConfig = {
  // "export": al hacer "npm run build", Next genera HTML/CSS/JS normales
  // en la carpeta "out". Render los publica como un sitio estático.
  output: "export",
};

export default nextConfig;
