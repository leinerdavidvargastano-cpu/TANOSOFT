// ---------- CATÁLOGO DEL COTIZADOR ----------
// Todo lo que se ve en /cotizador sale de aquí: servicios, precios, planes y recomendaciones.
// Los precios están en pesos colombianos (COP), sin puntos: 459000 = $459.000
//   min y max iguales   -> se muestra un solo precio
//   min y max distintos -> se muestra un rango
//   evaluar: true       -> no se suma nada: aparece "Requiere evaluación técnica"
//   activo: false       -> deja de mostrarse

// ⚠️ Mientras sea true, la página y el PDF avisan que las tarifas son de ejemplo.
// Cuando hayas puesto TUS precios, cámbialo a false.
export const PRECIOS_DE_EJEMPLO = false;

export const VALIDEZ_DIAS = 15; // cuántos días vale la cotización

export const CONDICIONES = [
  "Es una estimación inicial, sujeta a validación técnica del alcance.",
  "El desarrollo y la instalación se pagan una sola vez. El mantenimiento y la infraestructura son pagos periódicos aparte.",
  "Los servicios externos (pasarelas de pago, mensajería, inteligencia artificial, licencias) los cobra cada proveedor según el consumo.",
  "Los impuestos, si aplican, se confirman en la cotización formal.",
  "La garantía cubre la corrección de errores del alcance entregado. No reemplaza un plan de mantenimiento.",
];

// Calidad base: siempre va, nunca se cobra aparte
export const SIEMPRE_INCLUIDO = [
  "Se adapta a celular, tableta y computador",
  "Accesibilidad básica",
  "Seguridad necesaria",
  "Buen rendimiento",
];

// ---------- 1. TIPOS DE PROYECTO ----------
// incluye: funcionalidades que ya vienen en el precio base (no se cobran otra vez)
export const TIPOS = [
  { id: "web", nombre: "Página web", texto: "Presenta tu negocio, servicios o emprendimiento.", imagen: "/img/servicios/paginas-web.webp" },
  { id: "tienda", nombre: "Tienda online", texto: "Vende productos directamente por internet.", imagen: "/img/servicios/tiendas-online.webp",
    base: { min: 1800000, max: 2600000, dias: 20, secciones: 6, incluye: ["catalogo", "carrito", "pedidos", "panel", "base-datos", "login", "whatsapp", "formulario", "galeria"] } },
  { id: "empresarial", nombre: "Software empresarial", texto: "Controla inventarios, ventas, empleados y procesos.", imagen: "/img/servicios/mantenimiento.webp",
    base: { min: 2800000, max: 4500000, dias: 25, incluye: ["panel", "base-datos", "login"] } },
  { id: "automatizacion", nombre: "Automatización", texto: "Reduce tareas repetitivas y conecta tus herramientas.", imagen: "/img/servicios/automatizacion.webp",
    base: { min: 500000, max: 900000, dias: 6, incluye: ["tareas"] } },
  { id: "bot", nombre: "Bot de atención", texto: "Responde consultas y atiende clientes automáticamente.", imagen: "/img/servicios/frontend.webp",
    base: { min: 700000, max: 1200000, dias: 8, incluye: ["bot-reglas"] } },
  { id: "medida", nombre: "Software a medida", texto: "Resuelve un problema específico de tu negocio.", imagen: "/img/servicios/backend.webp",
    base: { evaluar: true, min: 0, max: 0, dias: 0, incluye: [] } },
  { id: "escritorio", nombre: "Aplicación de escritorio", texto: "Un programa instalado en los computadores de tu empresa.", imagen: "/img/servicios/bases-de-datos.webp",
    base: { min: 2200000, max: 3800000, dias: 22, incluye: ["instalador", "bd-local"] } },
];

// ---------- 2. MODALIDADES ----------
// requiere: lo que esa modalidad necesita para funcionar (se agrega y se explica al cliente)
export const MODALIDADES = [
  { id: "online", nombre: "Online", texto: "Se abre en el navegador, como Chrome o Edge. No se instala nada.", ejemplos: "Inventario para varias sucursales, reservas, CRM de clientes.", requiere: [] },
  { id: "escritorio", nombre: "De escritorio", texto: "Se instala en tus computadores y puede trabajar sin internet.", ejemplos: "Sistema de caja, inventario local, programa de cotizaciones.", requiere: ["instalador", "bd-local"] },
  { id: "hibrido", nombre: "Híbrido", texto: "Un programa instalado que además guarda y muestra datos en internet.", ejemplos: "Vendes desde la caja y ves los reportes desde tu casa.", requiere: ["instalador", "bd-local", "sin-conexion", "sincronizacion"] },
];

// sugiere: funcionalidad que se recomienda si la respuesta es "Sí"
const usuarios = { id: "usuarios", texto: "¿Cuántas personas lo utilizarán?", tipo: "numero" };
const sucursales = { id: "sucursales", texto: "¿En cuántas sucursales?", tipo: "numero" };
const equipos = { id: "equipos", texto: "¿En cuántos computadores se instalará?", tipo: "numero" };
export const PREGUNTAS_MODALIDAD = {
  online: [
    usuarios, sucursales,
    { id: "celular", texto: "¿Necesitas usarlo desde celulares?", tipo: "si" },
    { id: "remoto", texto: "¿Necesitas entrar desde cualquier lugar con internet?", tipo: "si" },
    { id: "archivos", texto: "¿Necesitas guardar documentos o fotografías?", tipo: "si", sugiere: "documentos" },
  ],
  escritorio: [
    { id: "sistema", texto: "¿Qué sistema usan tus computadores?", tipo: "opcion", opciones: ["Windows", "macOS", "Linux", "No sé"] },
    equipos, usuarios,
    { id: "offline", texto: "¿Necesitas trabajar sin internet?", tipo: "si", sugiere: "sin-conexion" },
    { id: "compartir", texto: "¿Los computadores deben compartir información?", tipo: "si", sugiere: "red-local" },
    { id: "dispositivos", texto: "¿Vas a conectar impresoras, lectores de código de barras u otros equipos?", tipo: "si", sugiere: "dispositivos" },
    { id: "instalar", texto: "¿Quieres que TanoSoft lo instale y lo deje listo?", tipo: "si", sugiere: "instalacion" },
  ],
  hibrido: [
    equipos, usuarios, sucursales,
    { id: "queOffline", texto: "¿Qué debe funcionar sin internet?", tipo: "texto", ejemplo: "Ej: registrar ventas e imprimir recibos" },
    { id: "queSync", texto: "¿Qué información debe pasar a internet?", tipo: "texto", ejemplo: "Ej: ventas e inventario" },
    { id: "reportesWeb", texto: "¿Quieres ver reportes desde internet?", tipo: "si", sugiere: "reportes" },
    { id: "compartirSuc", texto: "¿Las sucursales deben compartir información?", tipo: "si", sugiere: "sucursales" },
    { id: "instalar", texto: "¿Quieres que TanoSoft lo instale y lo deje listo?", tipo: "si", sugiere: "instalacion" },
  ],
};

// Cobros por cantidad: lo que pase de lo incluido
export const POR_CANTIDAD = {
  usuarios: { nombre: "Usuarios adicionales (bloques de 5)", incluidos: 5, bloque: 5, min: 150000, max: 150000 },
  sucursales: { nombre: "Sucursales adicionales", incluidos: 1, bloque: 1, min: 250000, max: 250000 },
};

// ---------- 3. NIVELES DE UNA PÁGINA WEB ----------
export const NIVELES = [
  { id: "informativa", nombre: "Página informativa", texto: "Como un volante digital: la gente te encuentra, ve qué haces y te escribe.",
    puntos: ["Presentación de tu empresa", "Servicios y datos de contacto", "Galería de imágenes", "Botón de WhatsApp"],
    base: { min: 459000, max: 459000, dias: 8, secciones: 5, incluye: ["whatsapp", "galeria", "formulario"] } },
  { id: "administrable", nombre: "Página administrable", texto: "Como tu perfil en redes: entras con tu clave y cambias textos, fotos y productos tú mismo.",
    puntos: ["Todo lo de la informativa", "Cambias textos e imágenes", "Agregas y quitas productos", "Publicas noticias"],
    base: { min: 1290000, max: 1290000, dias: 18, secciones: 8, incluye: ["whatsapp", "galeria", "formulario", "panel", "base-datos", "login", "catalogo"] } },
  { id: "plataforma", nombre: "Plataforma personalizada", texto: "Como la app de tu banco: cada cliente entra con su cuenta y ve su propia información.",
    puntos: ["Tus clientes crean su cuenta", "Perfiles e historial", "Permisos para cada persona", "Procesos hechos a tu medida"],
    base: { min: 2490000, max: 2490000, dias: 45, secciones: 10, incluye: ["whatsapp", "galeria", "formulario", "panel", "base-datos", "login", "registro-usuarios", "roles", "historial"] } },
];

// ---------- 4. SECCIONES ----------
export const SECCIONES = [
  { id: "inicio", nombre: "Inicio" }, { id: "nosotros", nombre: "Nosotros" }, { id: "servicios", nombre: "Servicios" },
  { id: "productos", nombre: "Productos", sugiere: "catalogo" }, { id: "catalogo", nombre: "Catálogo", sugiere: "catalogo" },
  { id: "portafolio", nombre: "Portafolio" }, { id: "galeria", nombre: "Galería", sugiere: "galeria" }, { id: "blog", nombre: "Blog", sugiere: "panel" },
  { id: "preguntas", nombre: "Preguntas frecuentes" }, { id: "contacto", nombre: "Contacto", sugiere: "formulario" }, { id: "testimonios", nombre: "Testimonios" },
  { id: "sucursales", nombre: "Sucursales", sugiere: "mapa" }, { id: "reservas", nombre: "Reservas", sugiere: "citas" },
  { id: "clientes", nombre: "Área de clientes", sugiere: "registro-usuarios" }, { id: "otra", nombre: "Otra sección" },
];
export const SECCION_EXTRA = { min: 50000, max: 50000, dias: 0.5 };
export const PAGINA_EXTRA = { min: 120000, max: 120000, dias: 1 };

// ---------- 5. FUNCIONALIDADES ----------
// f(id, nombre, descripción, ejemplo, min, max, días, extras)
// extras: requiere (dependencias), incompatible, externo (costo de terceros), unidad (se puede
// pedir más de uno), cobro: "instalacion", evaluar, activo
const f = (id, nombre, texto, ejemplo, min, max, dias, extras = {}) => ({
  id, nombre, texto, ejemplo, min, max, dias, requiere: [], incompatible: [], cobro: "desarrollo", activo: true, ...extras,
});
const evaluar = { evaluar: true };
export const FUNCIONES = [
  // Comunicación
  f("whatsapp", "Botón de WhatsApp", "Abre un chat contigo. Tú respondes los mensajes.", "El cliente toca el botón y te escribe.", 50000, 50000, 0.5),
  f("llamada", "Botón de llamada", "Llama a tu negocio con un toque.", "Ideal para domicilios o urgencias.", 30000, 30000, 0.5),
  f("formulario", "Formulario de contacto", "Los mensajes llegan a tu correo.", "Nombre, correo y mensaje.", 80000, 80000, 1),
  f("form-cotizacion", "Formulario de cotización", "El cliente te pide precio con los datos que necesitas.", "Producto, cantidad y ciudad.", 120000, 180000, 1.5),
  f("form-personalizado", "Formulario personalizado", "Con las preguntas que tú definas.", "Inscripción a un curso.", 150000, 250000, 2, { unidad: "formularios" }),
  f("chat", "Chat en vivo", "Conversas con quien está visitando tu página.", "Resolver dudas antes de comprar.", 150000, 250000, 1.5, { externo: "Plataforma de chat" }),
  f("bot-reglas", "Bot de respuestas automáticas", "Responde solo las preguntas frecuentes, con opciones.", "Horarios, precios y ubicación.", 500000, 900000, 6, { incompatible: ["bot-ia"] }),
  f("bot-ia", "Bot con inteligencia artificial", "Entiende preguntas escritas con palabras propias.", "“¿Tienen algo para regalar a mi mamá?”", 1200000, 2200000, 12, { incompatible: ["bot-reglas"], externo: "Inteligencia artificial" }),
  f("correos", "Correos automáticos", "Envía un correo cuando pasa algo.", "“Recibimos tu solicitud”.", 180000, 280000, 2, { externo: "Servicio de correo" }),
  f("notificaciones", "Avisos para ti", "Te avisa cuando hay algo nuevo.", "Llegó un pedido o un mensaje.", 100000, 160000, 1),
  f("leads", "Registro de interesados", "Guarda los datos de quienes te contactan.", "Una lista para hacerles seguimiento.", 200000, 350000, 2, { requiere: ["base-datos"] }),
  // Contenido visual
  f("galeria", "Galería de imágenes", "Muestra tus fotos ordenadas.", "Trabajos terminados.", 80000, 80000, 1),
  f("carrusel", "Carrusel de fotos", "Fotos que van pasando.", "Promociones en la portada.", 70000, 70000, 0.5),
  f("video", "Videos promocionales", "Ponemos en la página los videos que ya tienes.", "Un recorrido por tu local.", 60000, 60000, 0.5, { unidad: "videos" }),
  f("animaciones", "Animaciones personalizadas", "Movimientos hechos para tu marca.", "Un personaje que saluda.", 200000, 500000, 4),
  f("banners", "Banners publicitarios", "Espacios para anunciar ofertas.", "“20 % este fin de semana”.", 60000, 60000, 0.5, { unidad: "banners" }),
  f("mapa", "Mapa de ubicación", "Muestra dónde estás y cómo llegar.", "Tu local en el mapa.", 50000, 50000, 0.5),
  f("redes", "Redes sociales", "Conecta tus redes con la página.", "Tus publicaciones en la portada.", 80000, 150000, 1),
  f("grafico", "Diseño gráfico personalizado", "Piezas visuales hechas para ti.", "Íconos e imágenes propias.", 250000, 600000, 4),
  f("logo", "Diseño de logotipo", "Creamos la imagen de tu marca.", "Logo para web, redes e impresos.", 250000, 500000, 4),
  // Ventas
  f("catalogo", "Catálogo de productos", "Tus productos con foto, precio y descripción.", "Repuestos por categoría.", 350000, 550000, 4, { requiere: ["base-datos"] }),
  f("filtros", "Filtros de búsqueda", "El cliente encuentra rápido lo que busca.", "Filtrar por marca y modelo.", 150000, 250000, 2, { requiere: ["catalogo"] }),
  f("carrito", "Carrito de compras", "Junta varios productos en un pedido.", "Dos camisas y un pantalón.", 350000, 500000, 4, { requiere: ["catalogo", "pedidos"] }),
  f("pagos", "Pagos en línea", "Tus clientes pagan con tarjeta, PSE u otros medios.", "Pago con confirmación automática.", 450000, 750000, 5, { requiere: ["pedidos"], externo: "Pasarela de pagos (comisión por venta)" }),
  f("inventario", "Control de inventario", "Sabes cuánto te queda de cada producto.", "Aviso de “quedan 3 unidades”.", 500000, 900000, 7, { requiere: ["base-datos"] }),
  f("disponibilidad", "Disponibilidad", "Muestra si un producto está agotado.", "“Agotado, vuelve el lunes”.", 100000, 160000, 1, { requiere: ["inventario"] }),
  f("cupones", "Cupones y descuentos", "Códigos y promociones.", "“BIENVENIDO10”.", 180000, 280000, 2, { requiere: ["carrito"] }),
  f("variaciones", "Variaciones de productos", "Un producto con tallas o colores.", "Camiseta S, M y L.", 180000, 300000, 2, { requiere: ["catalogo"] }),
  f("pedidos", "Gestión de pedidos", "Ves y organizas lo que te compran.", "Nuevo, preparado, entregado.", 350000, 550000, 4, { requiere: ["base-datos"] }),
  f("seguimiento", "Seguimiento de pedidos", "El cliente ve cómo va su compra.", "“Tu pedido va en camino”.", 200000, 350000, 2, { requiere: ["pedidos"] }),
  f("facturacion", "Facturación electrónica", "Se conecta con un proveedor autorizado.", "Factura al terminar la venta.", 0, 0, 0, { evaluar: true, requiere: ["pedidos"], externo: "Proveedor de facturación electrónica" }),
  f("envios", "Cálculo de envíos", "Suma el envío según la ciudad.", "Bogotá y otras ciudades con tarifa distinta.", 200000, 400000, 3, { requiere: ["carrito"] }),
  f("historial-compras", "Historial de compras", "El cliente ve sus compras anteriores.", "Volver a pedir lo mismo.", 200000, 300000, 2, { requiere: ["pedidos", "registro-usuarios"] }),
  f("aviso-pedidos", "Avisos de pedidos", "Te avisa a ti y al cliente.", "Correo de “pedido confirmado”.", 150000, 220000, 1.5, { requiere: ["pedidos"], externo: "Servicio de correo" }),
  f("panel-ventas", "Panel de ventas", "Tus ventas en un solo lugar.", "Ventas de hoy y del mes.", 350000, 600000, 4, { requiere: ["pedidos"] }),
  f("pos", "Punto de venta (caja)", "Registra ventas en el mostrador.", "Cobrar y entregar recibo.", 900000, 1600000, 10, { requiere: ["inventario"] }),
  // Reservas
  f("calendario", "Calendario de disponibilidad", "Muestra tus horas libres.", "Martes a las 3 p. m.", 300000, 450000, 3, { requiere: ["base-datos"] }),
  f("citas", "Agendamiento de citas", "Tus clientes separan su turno solos.", "Corte de cabello el sábado.", 350000, 600000, 4, { requiere: ["calendario"] }),
  f("elegir-empleado", "Elegir quién atiende", "El cliente escoge con quién.", "“Con Laura, por favor”.", 150000, 220000, 1.5, { requiere: ["citas", "empleados"] }),
  f("confirmacion", "Confirmación automática", "Confirma la cita al instante.", "Correo con fecha y hora.", 120000, 180000, 1, { requiere: ["citas"], externo: "Servicio de correo" }),
  f("recordatorios", "Recordatorios", "Avisa antes de la cita para que no se olvide.", "Mensaje un día antes.", 200000, 350000, 2, { requiere: ["citas"], externo: "Mensajería (correo o WhatsApp)" }),
  f("reprogramar", "Cancelar y reprogramar", "El cliente cambia su cita sin llamarte.", "Pasarla del lunes al jueves.", 150000, 250000, 2, { requiere: ["citas"] }),
  f("pago-reservas", "Pago de reservas", "Cobras al separar el turno.", "Anticipo para confirmar.", 450000, 750000, 5, { requiere: ["citas"], externo: "Pasarela de pagos (comisión por venta)" }),
  f("historial-citas", "Historial de citas", "Qué se le hizo a cada cliente.", "Última visita y servicio.", 120000, 200000, 1, { requiere: ["citas"] }),
  // Administración
  f("panel", "Panel administrativo", "Tu oficina privada para manejar todo.", "Entras con tu clave y haces cambios.", 450000, 750000, 6, { requiere: ["base-datos", "login"] }),
  f("login", "Inicio de sesión", "Solo entra quien tú autorices.", "Usuario y contraseña.", 200000, 300000, 2, { requiere: ["base-datos"] }),
  f("registro-usuarios", "Cuentas de clientes", "Tus clientes crean su cuenta.", "Perfil con sus datos.", 300000, 500000, 4, { requiere: ["base-datos", "login"] }),
  f("clientes", "Registro de clientes (CRM)", "Todos tus clientes organizados.", "Teléfono, compras y notas.", 400000, 700000, 5, { requiere: ["base-datos"] }),
  f("empleados", "Registro de empleados", "La información de tu equipo.", "Cargo, horario y contacto.", 300000, 500000, 4, { requiere: ["base-datos"] }),
  f("base-datos", "Base de datos", "Donde queda guardada tu información, segura y ordenada.", "Clientes, productos y ventas.", 250000, 400000, 3),
  f("documentos", "Guardar documentos", "Archivos y fotos en un solo sitio.", "Contratos y facturas.", 250000, 450000, 3, { requiere: ["base-datos"] }),
  f("historial", "Historial de operaciones", "Quién hizo qué y cuándo.", "“Ana cambió el precio ayer”.", 200000, 350000, 2, { requiere: ["base-datos", "login"] }),
  f("reportes", "Reportes", "Resúmenes para tomar decisiones.", "Ventas, gastos y ganancia del mes.", 350000, 600000, 4, { requiere: ["base-datos"] }),
  f("graficas", "Gráficas", "Tus números en imágenes fáciles de leer.", "Ventas por semana.", 200000, 350000, 2, { requiere: ["reportes"] }),
  f("excel", "Exportar a Excel", "Descarga tu información.", "Lista de clientes.", 120000, 180000, 1, { requiere: ["base-datos"] }),
  f("pdf", "Generar PDF", "Crea documentos listos para enviar.", "Recibos y cotizaciones.", 180000, 300000, 2),
  f("gastos", "Control de gastos", "Registra lo que sale para saber cuánto ganas.", "Arriendo, compras y nómina.", 300000, 500000, 4, { requiere: ["base-datos"] }),
  f("roles", "Permisos por persona", "Cada quien ve solo lo que le toca.", "El cajero no ve las ganancias.", 250000, 450000, 3, { requiere: ["login"] }),
  f("sucursales", "Varias sucursales", "Controla todos tus locales desde un panel.", "Comparar ventas entre tiendas.", 600000, 1100000, 7, { requiere: ["panel"] }),
  // Escritorio
  f("instalador", "Instalador del programa", "Un archivo para instalarlo fácil.", "Doble clic y listo.", 150000, 250000, 2),
  f("actualizaciones", "Actualizaciones", "El programa recibe mejoras sin reinstalar.", "“Hay una nueva versión”.", 300000, 500000, 3, { requiere: ["instalador"] }),
  f("sin-conexion", "Funcionar sin internet", "Sigues trabajando aunque se caiga la red.", "Vender durante un corte.", 500000, 1000000, 7, { requiere: ["bd-local"] }),
  f("bd-local", "Información en tu computador", "Los datos se guardan en el equipo.", "Rápido y sin depender de internet.", 250000, 400000, 3),
  f("red-local", "Red entre computadores", "Los equipos del local comparten los datos.", "Caja y bodega ven el mismo inventario.", 500000, 900000, 5, { requiere: ["bd-local"] }),
  f("sincronizacion", "Sincronización", "Al volver internet, todo se pone al día.", "Las ventas del corte suben solas.", 900000, 1800000, 12, { requiere: ["bd-local", "base-datos"] }),
  f("imprimir", "Imprimir documentos", "Reportes y cotizaciones en papel.", "Hoja tamaño carta.", 120000, 200000, 1),
  f("tickets", "Imprimir tickets", "Recibos en impresora térmica.", "El recibo de la caja.", 200000, 350000, 2),
  f("codigos", "Leer códigos de barras", "Escanea y aparece el producto.", "Vender más rápido.", 180000, 300000, 2),
  f("dispositivos", "Conectar otros equipos", "Básculas, cajones y más.", "Depende de la marca y el modelo.", 0, 0, 0, evaluar),
  f("migracion", "Pasar tu información actual", "Llevamos tus datos al sistema nuevo.", "Tu inventario de Excel.", 0, 0, 0, evaluar),
  f("instalacion", "Instalación y configuración", "Lo dejamos listo en cada computador.", "Se cobra por equipo.", 80000, 80000, 0.5, { cobro: "instalacion", porEquipo: true }),
  // Automatizaciones
  f("auto-whatsapp", "Respuestas automáticas en WhatsApp", "El sistema contesta solo. Es distinto al botón, que solo abre el chat.", "Responde a medianoche.", 700000, 1300000, 8, { externo: "WhatsApp Business (mensajes)" }),
  f("auto-correo", "Respuestas automáticas por correo", "Contesta los correos comunes.", "Envía tu lista de precios.", 250000, 450000, 3, { externo: "Servicio de correo" }),
  f("auto-cotizacion", "Cotizaciones automáticas", "Calcula y envía el precio solo.", "Un cotizador como este.", 600000, 1200000, 8),
  f("auto-documentos", "Documentos automáticos", "Llena contratos y formatos por ti.", "Contrato con los datos del cliente.", 350000, 650000, 4),
  f("auto-clientes", "Registro automático de clientes", "Quien te escribe queda guardado.", "Del formulario a tu lista.", 250000, 400000, 3, { requiere: ["clientes"] }),
  f("auto-cobros", "Recordatorios de pago", "Avisa a quien te debe.", "“Tu cuota vence mañana”.", 250000, 450000, 3, { externo: "Mensajería (correo o WhatsApp)" }),
  f("auto-seguimiento", "Seguimiento comercial", "Vuelve a escribir a los interesados.", "Mensaje a los 3 días.", 300000, 550000, 4, { requiere: ["leads"], externo: "Mensajería (correo o WhatsApp)" }),
  f("auto-calendario", "Conectar tu calendario", "Tus citas en Google Calendar.", "Todo en tu celular.", 200000, 350000, 2),
  f("integraciones", "Conectar con otros sistemas", "Une el proyecto con lo que ya usas.", "Tu programa contable.", 0, 0, 0, evaluar),
  f("auto-formularios", "Procesar formularios", "Ordena y reparte lo que llega.", "Reclamos al área correcta.", 200000, 350000, 2),
  f("tareas", "Automatizar una tarea repetitiva", "Dejamos en automático algo que haces a mano.", "Copiar pedidos a Excel.", 350000, 650000, 4, { unidad: "tareas" }),
  f("flujos", "Flujo de trabajo personalizado", "Varios pasos conectados, a tu manera.", "Pedido, aprobación, compra y aviso.", 0, 0, 0, evaluar),
  // Posicionamiento
  f("seo", "Aparecer en Google (SEO inicial)", "Preparamos la página para que los buscadores la entiendan.", "Títulos, descripciones y mapa del sitio.", 150000, 250000, 2),
  f("analitica", "Estadísticas de visitas", "Cuánta gente entra y qué mira.", "Tus páginas más vistas.", 80000, 120000, 0.5),
  f("buscadores", "Registro en buscadores", "Avisamos a Google que tu página existe.", "Google Search Console.", 60000, 100000, 0.5),
  f("campanas", "Conectar publicidad", "Mide si tus anuncios traen clientes.", "Anuncios de Facebook o Google.", 120000, 200000, 1, { externo: "Inversión en publicidad" }),
];

// Grupos en que se muestran. Una funcionalidad puede salir en dos grupos: se cobra una vez.
// tipos / modalidades: cuándo aparece el grupo (sin eso, aparece siempre)
export const GRUPOS = [
  { id: "comunicacion", nombre: "Hablar con tus clientes", icono: "chat", ids: ["whatsapp", "llamada", "formulario", "form-cotizacion", "form-personalizado", "chat", "bot-reglas", "bot-ia", "correos", "notificaciones", "leads"] },
  { id: "visual", nombre: "Imágenes y videos", icono: "imagen", tipos: ["web", "tienda"], ids: ["galeria", "carrusel", "video", "animaciones", "banners", "mapa", "redes", "grafico", "logo"] },
  { id: "ventas", nombre: "Vender", icono: "carrito", tipos: ["web", "tienda", "empresarial", "medida", "escritorio"], ids: ["catalogo", "filtros", "carrito", "pagos", "inventario", "disponibilidad", "cupones", "variaciones", "pedidos", "seguimiento", "facturacion", "envios", "historial-compras", "aviso-pedidos", "panel-ventas", "pos"] },
  { id: "reservas", nombre: "Reservas y citas", icono: "calendario", tipos: ["web", "tienda", "empresarial", "medida", "bot", "escritorio"], ids: ["calendario", "citas", "elegir-empleado", "confirmacion", "recordatorios", "reprogramar", "pago-reservas", "historial-citas"] },
  { id: "administracion", nombre: "Administrar y guardar información", icono: "datos", ids: ["panel", "login", "registro-usuarios", "clientes", "empleados", "base-datos", "documentos", "historial", "reportes", "graficas", "excel", "pdf", "gastos", "inventario", "roles", "sucursales"] },
  { id: "escritorio", nombre: "Programa instalado", icono: "monitor", modalidades: ["escritorio", "hibrido"], ids: ["instalador", "actualizaciones", "sin-conexion", "bd-local", "red-local", "sincronizacion", "imprimir", "tickets", "codigos", "dispositivos", "migracion", "instalacion"] },
  { id: "automatizaciones", nombre: "Que se haga solo", icono: "rayo", ids: ["auto-whatsapp", "auto-correo", "auto-cotizacion", "auto-documentos", "auto-clientes", "auto-cobros", "auto-seguimiento", "auto-calendario", "integraciones", "auto-formularios", "tareas", "flujos"] },
  { id: "posicionamiento", nombre: "Que te encuentren", icono: "lupa", tipos: ["web", "tienda"], ids: ["seo", "analitica", "buscadores", "campanas"] },
];

// ---------- 6. PROBLEMAS Y RECOMENDACIONES ----------
// Nada de esto se suma al precio hasta que el cliente lo acepta.
export const PROBLEMAS = [
  { id: "clientes", texto: "Pierdo información de mis clientes", solucion: "Registro de clientes (CRM) y base de datos", tipo: "empresarial", funciones: ["clientes"] },
  { id: "excel", texto: "Llevo mis inventarios en Excel", solucion: "Sistema de inventario", tipo: "empresarial", funciones: ["inventario", "excel"] },
  { id: "citas", texto: "Se me olvidan las citas", solucion: "Agenda y recordatorios", tipo: "web", nivel: "administrable", funciones: ["citas", "recordatorios"] },
  { id: "mensajes", texto: "Pierdo ventas por no responder mensajes", solucion: "Bot de atención", tipo: "bot", funciones: ["auto-whatsapp"] },
  { id: "ganancia", texto: "No sé cuánto dinero gana mi negocio", solucion: "Control de ventas, gastos y reportes", tipo: "empresarial", funciones: ["gastos", "reportes", "panel-ventas"] },
  { id: "empleados", texto: "Necesito controlar mis empleados", solucion: "Registro de empleados y permisos", tipo: "empresarial", funciones: ["empleados", "roles"] },
  { id: "manual", texto: "Quiero dejar de hacer tareas manuales", solucion: "Automatización de procesos", tipo: "automatizacion", funciones: ["tareas"] },
  { id: "cotizaciones", texto: "Necesito generar cotizaciones automáticamente", solucion: "Cotizador automatizado", tipo: "automatizacion", funciones: ["auto-cotizacion", "pdf"] },
  { id: "ventas", texto: "Quiero controlar mis ventas y gastos", solucion: "Sistema de ventas y reportes", tipo: "empresarial", funciones: ["panel-ventas", "gastos", "reportes"] },
  { id: "negocios", texto: "Necesito administrar varios negocios", solucion: "Panel centralizado", tipo: "empresarial", funciones: ["sucursales", "reportes"] },
  { id: "digitalizar", texto: "Quiero digitalizar documentos", solucion: "Archivo digital de documentos", tipo: "empresarial", funciones: ["documentos"] },
  { id: "otro", texto: "Tengo otro problema", solucion: "Cuéntanoslo abajo y lo evaluamos contigo", tipo: "medida", funciones: [] },
];

// Reglas para entender lo que el cliente escribe. Todas las que coincidan se combinan.
// palabras: sin tildes y en minúscula. Gana el tipo de la regla con mayor prioridad.
export const REGLAS = [
  { palabras: ["vender", "tienda online", "repuesto", "producto", "catalogo", "ropa"], tipo: "tienda", prioridad: 2, motivo: "Quieres vender productos", funciones: ["catalogo", "filtros", "inventario", "whatsapp", "carrito", "pedidos"] },
  { palabras: ["cita", "agenda", "turno", "reserva", "peluqueria", "barberia", "consultorio", "spa"], tipo: "web", nivel: "administrable", prioridad: 3, motivo: "Trabajas con citas o turnos", funciones: ["citas", "calendario", "clientes", "recordatorios", "panel"] },
  { palabras: ["caiga internet", "caiga el internet", "sin internet", "sin conexion", "se va el internet", "se va internet"], tipo: "empresarial", modalidad: "hibrido", mantenimiento: "empresarial", prioridad: 5, motivo: "Necesitas trabajar aunque falle internet", funciones: ["sin-conexion", "sincronizacion", "pos", "inventario"] },
  { palabras: ["sucursal", "varias tiendas", "dos tiendas", "tres tiendas", "varios negocios", "varios locales"], tipo: "empresarial", prioridad: 4, motivo: "Tienes varios puntos", funciones: ["sucursales", "inventario", "reportes"] },
  { palabras: ["inventario", "bodega", "excel", "stock"], tipo: "empresarial", prioridad: 2, motivo: "Necesitas controlar existencias", funciones: ["inventario", "reportes"] },
  { palabras: ["mensaje", "whatsapp", "responder", "preguntan"], tipo: "bot", prioridad: 1, motivo: "Recibes muchos mensajes", funciones: ["bot-reglas", "auto-whatsapp"] },
  { palabras: ["cotizacion", "cotizaciones", "presupuestos"], tipo: "automatizacion", prioridad: 1, motivo: "Haces cotizaciones a mano", funciones: ["auto-cotizacion", "pdf"] },
  { palabras: ["repetitiv", "a mano", "manual", "automatiz"], tipo: "automatizacion", prioridad: 1, motivo: "Repites tareas todos los días", funciones: ["tareas"] },
  { palabras: ["empleado", "personal", "nomina"], tipo: "empresarial", prioridad: 2, motivo: "Quieres organizar tu equipo", funciones: ["empleados", "roles"] },
  { palabras: ["pagina", "sitio web", "que me conozcan", "emprendimiento"], tipo: "web", nivel: "informativa", prioridad: 1, motivo: "Quieres que te encuentren en internet", funciones: ["whatsapp", "seo"] },
];

// ---------- 7. ESTILOS ----------
export const ESTILOS = [
  { id: "minimalista", nombre: "Minimalista", texto: "Poco y bien puesto.", colores: ["#ffffff", "#111111", "#d9d9d9"] },
  { id: "elegante", nombre: "Elegante y premium", texto: "Sobrio, con detalles finos.", colores: ["#1b1714", "#c9a45c", "#f3ead9"] },
  { id: "tecnologico", nombre: "Tecnológico", texto: "Moderno, con fondo oscuro.", colores: ["#0b1220", "#38bdf8", "#1e293b"] },
  { id: "creativo", nombre: "Creativo", texto: "Colores vivos y formas libres.", colores: ["#ffd23f", "#ee4266", "#3bceac"] },
  { id: "corporativo", nombre: "Corporativo", texto: "Ordenado y formal.", colores: ["#f5f7fa", "#1d4e89", "#9fb3c8"] },
  { id: "personalizado", nombre: "Diseño personalizado", texto: "Lo creamos contigo desde cero.", colores: ["#f6efe3", "#701f36", "#f2b705"], funcion: "grafico" },
];
export const CONTENIDO = { nombre: "Creación de textos e imágenes", min: 200000, max: 450000, dias: 3 };

// ---------- 8. MANTENIMIENTO ----------
export const PERIODOS = { mensual: "al mes", trimestral: "cada 3 meses", anual: "al año" };
export const MANTENIMIENTO = [
  { id: "ninguno", nombre: "Sin plan", para: "Solo el desarrollo y la entrega.", precios: null,
    incluye: ["Entrega según lo acordado", "Garantía de corrección de errores del alcance", "Mantenimiento después, con cotización aparte"] },
  { id: "basico", nombre: "Básico", para: "Páginas informativas y proyectos pequeños.", precios: { mensual: 80000, trimestral: 240000, anual: 960000 },
    horas: 1, horario: "Lunes a viernes, horario de oficina", respuesta: "3 días hábiles", cobertura: "1 sitio", copias: "Mensual", horaAdicional: 60000,
    incluye: ["Revisión del funcionamiento", "Actualización de componentes", "Corrección de fallas menores", "Revisión de formularios y enlaces"],
    excluye: ["Funciones nuevas", "Rediseños"], renovacion: "Se renueva solo si tú lo confirmas" },
  { id: "profesional", nombre: "Profesional", para: "Páginas administrables, tiendas y sistemas.", precios: { mensual: 180000, trimestral: 540000, anual: 2160000 },
    horas: 3, horario: "Lunes a viernes, horario de oficina", respuesta: "2 días hábiles", cobertura: "1 sistema", copias: "Semanal", horaAdicional: 60000,
    incluye: ["Todo lo del plan Básico", "Monitoreo del servicio en línea", "Revisión de base de datos y errores", "Ajustes menores de contenido", "Informe periódico"],
    excluye: ["Módulos nuevos", "Servicios de terceros"], renovacion: "Se renueva solo si tú lo confirmas" },
  { id: "empresarial", nombre: "Empresarial", para: "Software a medida, varias sucursales y programas instalados.", precios: { mensual: 400000, trimestral: 1200000, anual: 4800000 },
    horas: 6, horario: "Según acuerdo", respuesta: "1 día hábil", cobertura: "Hasta 5 equipos o 3 sucursales", copias: "Diaria", horaAdicional: 55000,
    incluye: ["Mantenimiento de programas instalados", "Nuevas versiones en tus equipos", "Revisión de servidores y sincronización", "Copias de seguridad y recuperación", "Soporte a usuarios autorizados"],
    excluye: ["Desarrollo de módulos nuevos fuera de las horas incluidas", "Reparación de computadores"], renovacion: "Según acuerdo" },
  { id: "puntual", nombre: "Servicio puntual", para: "Sin mensualidad: pagas solo cuando lo necesitas.", precios: null, puntual: true,
    incluye: ["Se cotiza cada trabajo por separado"] },
];
export const PUNTUALES = ["Corrección de errores", "Actualización de contenido", "Instalación en un nuevo computador", "Migración de información", "Recuperación de copias de seguridad", "Actualización de versión", "Revisión técnica", "Modificación o ampliación"];
export const DIFERENCIAS = [
  ["Garantía", "Corregimos errores de lo que entregamos."],
  ["Mantenimiento", "Revisamos y cuidamos que siga funcionando."],
  ["Soporte", "Te ayudamos a usarlo."],
  ["Desarrollo nuevo", "Creamos funciones que antes no existían."],
];

// ---------- 9. INFRAESTRUCTURA ----------
// cuando: respuesta que genera el costo. en: "red" (algo en internet), "local" (programa instalado)
export const INFRAESTRUCTURA = [
  { id: "dominio", en: "red", tipos: ["web", "tienda"], pregunta: "¿Ya tienes un dominio?", ayuda: "Es tu dirección en internet: tunegocio.com", cuando: "no", costo: { nombre: "Dominio", min: 60000, max: 120000, periodo: "al año" } },
  { id: "hosting", en: "red", pregunta: "¿Ya tienes alojamiento web?", ayuda: "Es el “terreno” donde vive tu página para estar siempre disponible.", cuando: "no", costo: { nombre: "Alojamiento (hosting)", min: 30000, max: 90000, periodo: "al mes" } },
  { id: "correos", en: "red", pregunta: "¿Necesitas correos empresariales?", ayuda: "Como ventas@tunegocio.com. Se cobra por cada correo.", cuando: "si", costo: { nombre: "Correo empresarial (por cuenta)", min: 15000, max: 35000, periodo: "al mes" } },
  { id: "bd", en: "red", necesita: "base-datos", pregunta: "¿Quieres que nos encarguemos de alojar la base de datos?", ayuda: "Un servicio en internet que guarda y protege tu información.", cuando: "si", costo: { nombre: "Base de datos administrada", min: 40000, max: 120000, periodo: "al mes" } },
  { id: "almacenamiento", en: "red", pregunta: "¿Vas a guardar muchos archivos o fotos?", ayuda: "Espacio extra, como un Google Drive para tu sistema.", cuando: "si", costo: { nombre: "Almacenamiento de archivos", min: 20000, max: 80000, periodo: "al mes" } },
  { id: "servidor", en: "local", pregunta: "¿Necesitas un servidor en tu local?", ayuda: "Un computador que guarda la información para los demás. Si no sabes, déjalo sin responder.", cuando: "si", evaluar: "Servidor local" },
  { id: "soporte", en: "todos", pregunta: "¿Quieres ayuda y actualizaciones después de la entrega?", ayuda: "Eso lo cubre un plan de mantenimiento, no un cobro aparte.", cuando: "si", mantenimiento: true },
];
