// SERVICIOS: una sola lista que usan la sección "Servicios" de la portada
// y la página de detalle de cada uno (/servicios/<slug>).
// Para editar un texto, cámbialo aquí y se actualiza en los dos lugares.
//
// Campos:
//   slug     → la parte final de la dirección: /servicios/bases-de-datos
//   imagen   → foto de la tarjeta, en public/img/servicios/ (800 x 400). Son de Unsplash (licencia gratuita)
//   texto    → resumen corto de la tarjeta en la portada
//   queEs    → explicación de la página de detalle
//   paraQue  → para qué sirve (lista)
//   porQue   → por qué usarlo / beneficios (lista)
//   video    → dirección del video de Tanix (déjala en "" hasta que el video exista)

export const SERVICIOS = [
  {
    slug: "paginas-web",
    titulo: "Desarrollo de páginas web",
    imagen: "/img/servicios/paginas-web.webp",
    texto: "Sitios corporativos, páginas de presentación, landing pages y páginas para pequeños negocios.",
    icono: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></>,
    queEs:
      "Una página web es la casa de tu negocio en internet: el lugar donde la gente te encuentra, conoce lo que haces y decide contactarte. Puede ser una sola página de presentación (landing page) o un sitio con varias secciones como servicios, galería, preguntas frecuentes y contacto.",
    paraQue: [
      "Mostrar tus productos o servicios las 24 horas, todos los días.",
      "Aparecer en Google cuando alguien busca lo que ofreces.",
      "Recibir mensajes, cotizaciones o reservas desde un formulario.",
      "Tener un enlace profesional para compartir en redes y WhatsApp.",
    ],
    porQue: [
      "Da confianza: un negocio con página propia se ve más serio que uno que solo está en redes.",
      "Es tuya: no depende de los cambios de una red social.",
      "Trabaja por ti incluso cuando estás descansando.",
    ],
    video: "",
  },
  {
    slug: "tiendas-online",
    titulo: "Tiendas online",
    imagen: "/img/servicios/tiendas-online.webp",
    texto: "Experiencias de comercio electrónico para mostrar productos y facilitar las ventas por internet.",
    icono: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M3 4h2.5l2.2 11h10.3l2-7.5H6.2" /></>,
    queEs:
      "Una tienda online es una página web pensada para vender: muestra un catálogo de productos con fotos, precios y descripciones, y permite que el cliente los agregue a un carrito y haga su pedido o pague por internet.",
    paraQue: [
      "Vender sin necesidad de un local físico, o como complemento de tu local.",
      "Organizar tus productos por categorías, tallas, colores y precios.",
      "Recibir pedidos y pagos en línea de forma ordenada.",
      "Llegar a clientes de otras ciudades.",
    ],
    porQue: [
      "Vendes a cualquier hora, incluso mientras duermes.",
      "Ahorras tiempo respondiendo una y otra vez las mismas preguntas de precios.",
      "Sabes qué productos se venden más y puedes tomar mejores decisiones.",
    ],
    video: "",
  },
  {
    slug: "frontend",
    titulo: "Desarrollo frontend",
    imagen: "/img/servicios/frontend.webp",
    texto: "Interfaces visuales atractivas, interactivas, rápidas y adaptables a computadoras, tabletas y celulares.",
    icono: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></>,
    queEs:
      "El frontend es todo lo que ves y tocas en una página o aplicación: los colores, los botones, los menús, las animaciones y la forma en que todo se acomoda en la pantalla. Es la cara de tu proyecto.",
    paraQue: [
      "Que tu página se vea bien en computador, tableta y celular.",
      "Que la gente encuentre fácilmente lo que busca.",
      "Que la página cargue rápido y se sienta fluida.",
      "Transmitir la identidad visual de tu marca.",
    ],
    porQue: [
      "La primera impresión cuenta: un diseño claro hace que la gente se quede.",
      "Una interfaz fácil de usar convierte más visitas en clientes.",
      "La mayoría de visitas llegan desde el celular, y tiene que verse perfecto ahí.",
    ],
    video: "",
  },
  {
    slug: "backend",
    titulo: "Desarrollo backend",
    imagen: "/img/servicios/backend.webp",
    texto: "Sistemas que procesan información, gestionan usuarios, conectan servicios y permiten que una aplicación funcione detrás de su interfaz.",
    icono: <><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6.5h.01M7 17.5h.01" /></>,
    queEs:
      "El backend es la parte que no se ve pero que hace que todo funcione: recibe la información que envías desde la página, la procesa, la guarda y responde. Es como la cocina de un restaurante: el cliente no la ve, pero de ahí sale todo.",
    paraQue: [
      "Crear cuentas de usuario con inicio de sesión.",
      "Procesar pedidos, pagos y reservas.",
      "Conectar tu página con otros servicios (correo, pasarelas de pago, WhatsApp).",
      "Proteger la información de tu negocio y de tus clientes.",
    ],
    porQue: [
      "Permite que tu página haga cosas, no solo que muestre información.",
      "Automatiza procesos que hoy haces a mano.",
      "Hace que tu sistema sea seguro y pueda crecer contigo.",
    ],
    video: "",
  },
  {
    slug: "bases-de-datos",
    titulo: "Bases de datos",
    imagen: "/img/servicios/bases-de-datos.webp",
    texto: "Organización, almacenamiento y consulta de información mediante bases de datos SQL.",
    icono: <><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
    queEs:
      "Una base de datos es un lugar ordenado donde se guarda la información de tu negocio: clientes, productos, ventas, citas o inventario. Funciona como un archivador digital muy organizado, con tablas parecidas a una hoja de cálculo, pero mucho más rápido, seguro y capaz de manejar miles de registros sin enredarse.",
    paraQue: [
      "Guardar los datos de tus clientes y su historial de compras.",
      "Llevar el control del inventario y saber qué tienes disponible.",
      "Registrar ventas, pedidos, citas o reservas.",
      "Consultar información en segundos: por ejemplo, cuánto vendiste este mes.",
    ],
    porQue: [
      "Evitas perder información en cuadernos, chats o archivos sueltos.",
      "Todos en tu equipo trabajan con los mismos datos, siempre actualizados.",
      "La información queda protegida y con copias de seguridad.",
      "Te ayuda a tomar decisiones con datos reales y no con suposiciones.",
    ],
    video: "",
  },
  {
    slug: "automatizacion",
    titulo: "Automatización de procesos",
    imagen: "/img/servicios/automatizacion.webp",
    texto: "Flujos automatizados para reducir tareas repetitivas e integrar herramientas mediante n8n.",
    icono: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 6h7M6 8.5V12a3 3 0 0 0 3 3h6.5" /></>,
    queEs:
      "Automatizar es hacer que las tareas repetitivas se hagan solas. Con herramientas como n8n conectamos tus aplicaciones (formularios, correo, hojas de cálculo, WhatsApp, tu tienda) para que la información pase de una a otra sin que nadie tenga que copiarla a mano.",
    paraQue: [
      "Enviar un correo o mensaje automático cuando alguien llena un formulario.",
      "Pasar los pedidos de tu tienda a una hoja de cálculo o a tu sistema.",
      "Generar recordatorios de citas o pagos.",
      "Crear reportes diarios o semanales sin hacerlos a mano.",
    ],
    porQue: [
      "Ahorras horas de trabajo cada semana.",
      "Reduces errores humanos al copiar y pegar información.",
      "Respondes más rápido a tus clientes.",
    ],
    video: "",
  },
  {
    slug: "mantenimiento",
    titulo: "Mantenimiento y optimización",
    imagen: "/img/servicios/mantenimiento.webp",
    texto: "Actualización, corrección de errores y mejora continua de sitios web existentes.",
    icono: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
    queEs:
      "Una página web necesita cuidados, igual que un carro. El mantenimiento consiste en revisarla, actualizarla, corregir errores y mejorar su velocidad para que siga funcionando bien y segura con el paso del tiempo.",
    paraQue: [
      "Corregir errores o partes que dejaron de funcionar.",
      "Actualizar textos, precios, fotos y secciones.",
      "Hacer que la página cargue más rápido.",
      "Mantener la seguridad y las copias de respaldo al día.",
    ],
    porQue: [
      "Una página lenta o con errores hace que los clientes se vayan.",
      "Google posiciona mejor a las páginas rápidas y actualizadas.",
      "Prevenir problemas sale más barato que repararlos.",
    ],
    video: "",
  },
];

// Busca un servicio por su slug (devuelve undefined si no existe)
export const buscarServicio = (slug) => SERVICIOS.find((s) => s.slug === slug);
