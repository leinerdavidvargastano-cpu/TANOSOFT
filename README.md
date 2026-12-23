# TANOSOFT 🚀
### Transformamos ideas en soluciones digitales.

En **TANOSOFT** desarrollamos soluciones tecnológicas enfocadas en crear experiencias digitales modernas, funcionales y eficientes. Nuestro objetivo es ayudar a empresas, emprendedores y organizaciones a llevar sus ideas al mundo digital mediante software y aplicaciones web.

🌐 **Sitio web:** [tanosoft.onrender.com](https://tanosoft.onrender.com)

---

## 💻 ¿Quiénes somos?

Somos una empresa enfocada en el desarrollo de software y soluciones digitales. Creemos que la tecnología es una herramienta fundamental para innovar, optimizar procesos y crear nuevas oportunidades.

Trabajamos para convertir ideas en productos digitales que aporten valor, combinando creatividad, diseño y programación.

## 🛠️ Nuestros servicios

- 🌐 **Desarrollo web:** creación de páginas web modernas y adaptables.
- ⚙️ **Desarrollo de software:** soluciones digitales adaptadas a las necesidades de cada proyecto.
- 📱 **Aplicaciones web:** plataformas interactivas y funcionales.
- 🎨 **Diseño de interfaces:** experiencias visuales intuitivas y atractivas.
- 🔧 **Mantenimiento y optimización:** mejoras, actualizaciones y soporte para proyectos digitales.

## 🎯 Nuestra misión

Desarrollar soluciones tecnológicas innovadoras que faciliten procesos, resuelvan problemas y contribuyan al crecimiento de nuestros clientes.

## 🔭 Nuestra visión

Consolidarnos como una empresa de desarrollo de software reconocida por su creatividad, calidad técnica e innovación, creando productos digitales que generen un impacto positivo.

## 🚀 Nuestra filosofía

- **Innovación:** buscamos nuevas formas de resolver problemas.
- **Calidad:** trabajamos para construir soluciones funcionales y confiables.
- **Creatividad:** convertimos ideas en experiencias digitales.
- **Compromiso:** cada proyecto representa una oportunidad para aportar valor.
- **Aprendizaje continuo:** evolucionamos junto con la tecnología.

## 🧰 Tecnologías

Utilizamos herramientas y tecnologías de desarrollo web según las necesidades de cada proyecto.

Algunas de las tecnologías con las que podemos trabajar incluyen:

- HTML5
- CSS3
- JavaScript
- React
- Next.js
- Node.js
- Git y GitHub

*La selección tecnológica depende de los requisitos de cada solución.*

## 🧮 Cotizador (`/cotizador`)

El cliente arma su proyecto, ve el precio y descarga la cotización en PDF. No hay servidor ni se guardan cotizaciones.

**Cambiar servicios y precios:** todo está en `datos/cotizador.js`, en pesos y sin puntos (`459000`).

- `min` y `max`: el precio. Si son distintos, se muestra un rango.
- `evaluar: true`: no suma nada y muestra "Requiere evaluación técnica".
- `activo: false`: oculta la funcionalidad.
- `requiere`: lo que se agrega solo porque hace falta. `incompatible`: lo que reemplaza.
- `PRECIOS_DE_EJEMPLO`: ponlo en `false` cuando los precios sean los definitivos. Quita el aviso de la página y del PDF.

| Archivo | Qué hace |
|---|---|
| `datos/cotizador.js` | Servicios, precios, planes y reglas de recomendación |
| `lib/cotizador/precios.js` | Calcula precios, dependencias y etapas |
| `lib/cotizador/recomendaciones.js` | Recomienda según lo que cuenta el cliente |
| `lib/cotizador/documento.js` | PDF y mensaje de WhatsApp |
| `components/cotizador/` | Pantallas y resumen |

Después de cambiar precios o dependencias, corre las pruebas: `npm test`

## 💬 Chat en vivo (`/chat` y `/panel`)

Las personas entran con su cuenta de Google y escriben en `/chat`; TANOSOFT contesta en `/panel`. Las cuentas y los mensajes se guardan en Supabase. Los pasos para conectarlo están en [supabase/GUIA.md](supabase/GUIA.md), y las reglas de quién puede ver qué, en `supabase/chat.sql`.

## ▶️ Cómo correr el proyecto

Hecho con **Next.js + React**. Necesitas [Node.js](https://nodejs.org) instalado.

```bash
npm install      # instala las dependencias (solo la primera vez)
npm run dev      # abre http://localhost:3000 y se recarga al guardar
npm run build    # genera la versión final en la carpeta /out
```

**Dónde editar:**

- `app/page.js` → orden de las secciones
- `components/` → una sección por archivo (Navbar, Hero, Servicios, Proyectos...)
- `datos/config.js` → datos de contacto y lista de proyectos
- `app/globals.css` → estilos y paleta de colores

**Render (sitio estático):** Build Command `npm install && npm run build` · Publish Directory `out`

## 📂 Proyectos

En TANOSOFT trabajamos en la creación de productos digitales, plataformas web y herramientas que buscan resolver problemas reales.

Visita nuestro sitio web para conocer más sobre nuestra propuesta:

👉 [tanosoft.onrender.com](https://tanosoft.onrender.com)

## 📬 Contacto

¿Tienes una idea o necesitas una solución digital?

Visita nuestro sitio web y conoce más sobre TANOSOFT:

🌐 **Web:** https://tanosoft.onrender.com

---

<div align="center">

### TANOSOFT
**Innovación. Desarrollo. Futuro.**

*Transformamos ideas en soluciones digitales.* 🚀

</div>
