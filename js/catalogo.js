// Catálogo de empresas que la app conoce de entrada.
// dominios: desde dónde mandan las facturas/avisos de pago (se usa para buscar en Gmail y para reconocer el mail).
// pago: página oficial para pagar o ver la factura. lector: "estandar" salvo que haga falta uno propio.

export const CATEGORIAS = {
  luz: "Luz", gas: "Gas", agua: "Agua", telefonia: "Celular, internet y TV", tarjeta: "Tarjetas",
  billetera: "Billeteras", impuestos: "Impuestos", prepaga: "Prepaga", suscripcion: "Suscripciones",
  vivienda: "Vivienda", seguro: "Seguros", prestamo: "Préstamos y cuotas", educacion: "Educación", otros: "Otros",
};

const e = (id, nombre, cat, dominios, pago, extra = {}) => ({ id, nombre, cat, dominios, pago, ...extra });

export const EMPRESAS = [
  // Luz
  e("edenor", "Edenor", "luz", ["edenor.com"], "https://www.edenordigital.com/"),
  e("edesur", "Edesur", "luz", ["edesur.com.ar", "enel.com"], "https://www.enel.com.ar/es/clientes/pago-de-factura.html"),
  e("edelap", "Edelap", "luz", ["edelap.com.ar"], "https://www.edelap.com.ar/"),
  e("epec", "EPEC (Córdoba)", "luz", ["epec.com.ar"], "https://www.epec.com.ar/"),
  e("epe", "EPE (Santa Fe)", "luz", ["epe.santafe.gov.ar"], "https://www.epe.santafe.gov.ar/"),
  // Gas
  e("naturgy", "Naturgy", "gas", ["naturgy.com.ar"], "https://www.naturgy.com.ar/"),
  e("metrogas", "Metrogas", "gas", ["metrogas.com.ar"], "https://www.metrogas.com.ar/"),
  e("camuzzi", "Camuzzi", "gas", ["camuzzigas.com.ar"], "https://www.camuzzigas.com/"),
  e("ecogas", "Ecogas", "gas", ["ecogas.com.ar"], "https://www.ecogas.com.ar/"),
  // Agua
  e("aysa", "AySA", "agua", ["aysa.com.ar"], "https://www.aysa.com.ar/"),
  e("absa", "ABSA", "agua", ["aguasbonaerenses.com.ar"], "https://www.aguasbonaerenses.com.ar/"),
  e("aguascordobesas", "Aguas Cordobesas", "agua", ["aguascordobesas.com.ar"], "https://www.aguascordobesas.com.ar/"),
  // Celular, internet y TV
  e("personal", "Personal", "telefonia", ["personal.com.ar"], "https://www.personal.com.ar/"),
  e("movistar", "Movistar", "telefonia", ["movistar.com.ar", "telefonica.com"], "https://www.movistar.com.ar/"),
  e("claro", "Claro", "telefonia", ["claro.com.ar"], "https://www.claro.com.ar/"),
  e("tuenti", "Tuenti", "telefonia", ["tuenti.com.ar"], "https://www.tuenti.com.ar/"),
  e("telecentro", "Telecentro", "telefonia", ["telecentro.net.ar", "telecentro.com.ar"], "https://www.telecentro.com.ar/"),
  e("flow", "Flow / Fibertel", "telefonia", ["flow.com.ar", "fibertel.com.ar", "personal.com.ar"], "https://www.flow.com.ar/"),
  e("directv", "DirecTV", "telefonia", ["directv.com.ar"], "https://www.directv.com.ar/"),
  e("iplan", "IPLAN", "telefonia", ["iplan.com.ar"], "https://www.iplan.com.ar/"),
  // Tarjetas (resumen)
  e("bbva", "Tarjeta BBVA", "tarjeta", ["bbva.com.ar"], "https://www.bbva.com.ar/"),
  e("galicia", "Tarjeta Galicia", "tarjeta", ["bancogalicia.com.ar", "galicia.ar"], "https://www.galicia.ar/"),
  e("santander", "Tarjeta Santander", "tarjeta", ["santander.com.ar"], "https://www.santander.com.ar/"),
  e("macro", "Tarjeta Macro", "tarjeta", ["macro.com.ar"], "https://www.macro.com.ar/"),
  e("nacion", "Tarjeta Banco Nación", "tarjeta", ["bna.com.ar"], "https://www.bna.com.ar/"),
  e("provincia", "Tarjeta Banco Provincia", "tarjeta", ["bancoprovincia.com.ar"], "https://www.bancoprovincia.com.ar/"),
  e("icbc", "Tarjeta ICBC", "tarjeta", ["icbc.com.ar"], "https://www.icbc.com.ar/"),
  e("brubank", "Tarjeta Brubank", "tarjeta", ["brubank.com"], "https://www.brubank.com/"),
  e("naranjax", "Naranja X", "tarjeta", ["naranjax.com", "naranja.com"], "https://www.naranjax.com/"),
  e("uala", "Ualá", "tarjeta", ["uala.com.ar"], "https://www.uala.com.ar/"),
  e("amex", "American Express", "tarjeta", ["americanexpress.com.ar", "aexp.com"], "https://www.americanexpress.com/es-ar/"),
  // Billeteras (sirven para detectar pagos de otras cuentas)
  e("mercadopago", "Mercado Pago", "billetera", ["mercadopago.com", "mercadolibre.com"], "https://www.mercadopago.com.ar/",
    { soloPagos: true }),
  // Impuestos
  e("monotributo", "Monotributo (ARCA)", "impuestos", ["arca.gob.ar", "afip.gob.ar"], "https://www.arca.gob.ar/monotributo/"),
  e("abl", "ABL (CABA)", "impuestos", ["agip.gob.ar"], "https://lb.agip.gob.ar/ConsultaABL/"),
  e("arba", "ARBA (inmobiliario)", "impuestos", ["arba.gov.ar"], "https://www.arba.gov.ar/"),
  e("patente", "Patente del auto", "impuestos", ["arba.gov.ar", "agip.gob.ar"], "https://www.arba.gov.ar/"),
  // Prepagas
  e("osde", "OSDE", "prepaga", ["osde.com.ar"], "https://www.osde.com.ar/"),
  e("swiss", "Swiss Medical", "prepaga", ["swissmedical.com.ar"], "https://www.swissmedical.com.ar/"),
  e("galeno", "Galeno", "prepaga", ["galeno.com.ar"], "https://www.galeno.com.ar/"),
  // Suscripciones
  e("netflix", "Netflix", "suscripcion", ["netflix.com"], "https://www.netflix.com/account"),
  e("spotify", "Spotify", "suscripcion", ["spotify.com"], "https://www.spotify.com/ar/account/"),
  e("disney", "Disney+", "suscripcion", ["disneyplus.com"], "https://www.disneyplus.com/"),
  e("max", "Max", "suscripcion", ["max.com", "hbomax.com"], "https://www.max.com/"),
  e("youtube", "YouTube Premium", "suscripcion", ["youtube.com", "google.com"], "https://www.youtube.com/paid_memberships"),
  e("prime", "Amazon Prime Video", "suscripcion", ["amazon.com", "primevideo.com"], "https://www.primevideo.com/"),
];

// Cuentas propias que la persona puede agregar sin empresa del catálogo.
export const PROPIAS = [
  { tipo: "alquiler", nombre: "Alquiler", cat: "vivienda" },
  { tipo: "expensas", nombre: "Expensas", cat: "vivienda" },
  { tipo: "prestamo", nombre: "Cuota de préstamo", cat: "prestamo", cuotas: true },
  { tipo: "seguro", nombre: "Seguro del auto", cat: "seguro" },
  { tipo: "colegio", nombre: "Colegio / facultad", cat: "educacion" },
  { tipo: "gimnasio", nombre: "Gimnasio", cat: "otros" },
  { tipo: "otra", nombre: "Otra cuenta", cat: "otros" },
];

// Gastos variables del mes (nafta, súper…): categorías con tope opcional.
export const GASTOS = ["Súper", "Nafta", "Comida afuera", "Transporte", "Farmacia", "Ropa", "Salidas", "Regalos", "Otros"];

const porId = new Map(EMPRESAS.map(x => [x.id, x]));
export const empresa = id => porId.get(id) || null;
