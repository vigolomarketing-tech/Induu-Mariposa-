// CONFIG de Indu Mariposa — todo lo que cambia de un comercio a otro vive acá.
// Los precios son DE EJEMPLO: PENDIENTE CLIENTE (se editan desde el panel o acá).

const CONFIG = {
  negocio: {
    nombre: "Indu Mariposa",
    rubro: "Indumentaria y cosmética",
    localidad: "Guernica",
    eslogan: "Indumentaria para toda la familia y cosmética",
    claveAdmin: "mariposa", // PENDIENTE CLIENTE: cambiar antes de entregar
  },

  colores: {
    primario: "#E04C8E",
    secundario: "#4B2E83",
    acento: "#4C6FFF",
    fondo: "#FFF7FB",
    texto: "#2A1A3D",
  },

  contacto: {
    whatsapp: "5491131786939",
    mensajeWhatsapp: "¡Hola! Vi su web y quería consultar...",
    telefono: "+54 11 3178-6939",
    instagram: "https://instagram.com/induu.mariposaa",
    instagramUsuario: "@induu.mariposaa",
    seguidores: "+3.200",
    direccion: "Calle 121 n° 1422, Guernica, Buenos Aires",
    mapsEmbed: "https://www.google.com/maps?q=Calle+121+1422+Guernica+Buenos+Aires&output=embed",
    mapsLink: "https://www.google.com/maps/search/?api=1&query=Calle+121+1422+Guernica+Buenos+Aires",
  },

  pedidos: {
    entregas: [
      { id: "zona", nombre: "Envío por la zona (gratis)", pideDireccion: true },
      { id: "didi", nombre: "Entrega con Didi en estación de tren", pideEstacion: true },
      { id: "retiro", nombre: "Retiro en Calle 121 n° 1422" },
    ],
    formasDePago: ["Efectivo", "Transferencia", "Mercado Pago"], // PENDIENTE CLIENTE
  },

  categorias: ["Bodys", "Cuidado facial", "Cuidado corporal", "Manos y pies", "Íntimo"],

  // Cada producto puede tener variantes (aroma, tipo) con su propio precio.
  productos: [
    { id: "body-violeta", categoria: "Bodys", nombre: "Body con puntilla violeta", descripcion: "Body de microfibra con puntilla en el escote. Bordó violáceo, súper cómodo.", foto: "img/body-violeta.webp", destacado: true, variantes: [{ nombre: "Talle único", precio: 14900 }] },
    { id: "body-negro", categoria: "Bodys", nombre: "Body con puntilla negro", descripcion: "El básico que va con todo. Puntilla en el escote y calce perfecto.", foto: "img/body-negro.webp", destacado: true, variantes: [{ nombre: "Talle único", precio: 14900 }] },
    { id: "body-crema", categoria: "Bodys", nombre: "Body con puntilla crema", descripcion: "Color crema con puntilla lila. Suave y delicado.", foto: "img/body-crema.webp", destacado: true, variantes: [{ nombre: "Talle único", precio: 14900 }] },

    { id: "serum-rostro", categoria: "Cuidado facial", nombre: "Sérum antioxidante Vegan Life", descripcion: "Con ácido hialurónico, extracto de kale, kiwi y pepino. 30 ml.", foto: "img/serum-rostro.webp", destacado: true, variantes: [{ nombre: "30 ml", precio: 9800 }] },
    { id: "vitaclean", categoria: "Cuidado facial", nombre: "Línea VitaClean", descripcion: "Limpieza, hidratación y luminosidad para tu rutina facial.", foto: "img/vitaclean.webp", variantes: [
      { nombre: "Gel dermo abrasivo (80 g)", precio: 5200 },
      { nombre: "Crema ultra hidratante (75 g)", precio: 5200 },
      { nombre: "Crema ultra blanqueadora (75 g)", precio: 5200 },
      { nombre: "Crema de limpieza profunda (75 g)", precio: 5200 } ] },

    { id: "sol-del-plata", categoria: "Cuidado corporal", nombre: "Sol del Plata", descripcion: "Sérum corporal humectante y Parfum Mist. Dos aromas: cereza praliné y violetas.", foto: "img/sol-del-plata.webp", destacado: true, variantes: [
      { nombre: "Sérum corporal Cereza Praliné (230 g)", precio: 8900 },
      { nombre: "Sérum corporal Violetas (230 g)", precio: 8900 },
      { nombre: "Parfum Mist Cereza Praliné (80 ml)", precio: 7500 },
      { nombre: "Parfum Mist Violetas (80 ml)", precio: 7500 } ] },
    { id: "jabon-exfoliante", categoria: "Cuidado corporal", nombre: "Jabón exfoliante corporal Natural", descripcion: "Con exfoliantes naturales. Vegano y cruelty free.", foto: "img/jabon-exfoliante.webp", variantes: [
      { nombre: "Papaya, mango y carozo de damasco (200 g)", precio: 6200 },
      { nombre: "Rosas (200 g)", precio: 6200 } ] },

    { id: "manos-pies", categoria: "Manos y pies", nombre: "Cremas Amodil Natural", descripcion: "Crema para manos de rosas y crema exfoliante para pies de lavanda.", foto: "img/manos-pies.webp", variantes: [
      { nombre: "Crema para manos Rosas (100 g)", precio: 4800 },
      { nombre: "Crema exfoliante para pies Lavanda", precio: 5400 } ] },

    { id: "intimo", categoria: "Íntimo", nombre: "Línea Amodil Íntimo", descripcion: "Higiene íntima con ácido hialurónico. Hipoalergénica y ginecológicamente testeada.", foto: "img/intimo.webp", variantes: [
      { nombre: "Jabón líquido con hialurónico y caléndula (190 ml)", precio: 6900 },
      { nombre: "Espuma de higiene íntima pH 3,5", precio: 7200 },
      { nombre: "Desodorante en spray (80 ml)", precio: 6400 } ] },
  ],

  seo: {
    titulo: "Indumentaria y cosmética en Guernica | Indu Mariposa",
    descripcion: "Indumentaria para toda la familia y cosmética en Guernica. Mirá el catálogo con precios, armá tu pedido y mandalo por WhatsApp. Envíos gratis en la zona.",
    ogImage: "img/og.jpg",
  },
};
