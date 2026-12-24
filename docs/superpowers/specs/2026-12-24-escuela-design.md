# Escuela de programación (aprobado el 2026-12-24)

- **Para qué:** que los visitantes aprendan con los videos de TANOSOFT y vean que sabemos del tema.
- **Qué es:** página aparte, `/escuela`, separada de la venta (sin cotizador, WhatsApp, chat ni pie comercial; barra propia). Se llega desde el menú y el pie de página. 11 tecnologías, un video vertical cada una; al tocar un logo cambia el video.
- **Decisiones:** lista en `datos/escuela.js`, reproductor propio (`Video.jsx`), copias a 720p en `public/videos/escuela/` que solo se descargan al dar play.
- **Descartado:** los 11 videos a la vez (portada muy larga) y YouTube (saldría su reproductor).
- **Por fuera:** PostgreSQL, n8n y Render (no tienen video) y programación orientada a objetos (no es una tecnología).
