import type { Articulo } from "../tipos";

export const licencias: Articulo = {
  clave: "licencias",
  estado: "borrador",
  fecha: "2027-01-19",
  tema: "alquiler",
  foto: "cocina",
  title: {
    es: "Licencias para abrir un restaurante o venue en Miami",
    en: "Licenses to Open a Restaurant or Venue in Miami",
  },
  description: {
    es: "Certificate of Use, impuesto de negocio, licencia de comida del DBPR y licencia de alcohol: qué pide Miami para abrir un restaurante o venue, y en qué orden.",
    en: "Certificate of Use, business tax receipt, DBPR food license and alcohol license: what Miami asks for to open a restaurant or venue, and in which order.",
  },
  h1: {
    es: "Licencias para operar un restaurante o un espacio de entretenimiento en Miami",
    en: "Licenses you need to run a restaurant or entertainment venue in Miami",
  },
  respuesta: {
    es: "Para abrir en la Ciudad de Miami se empieza por la zonificación y el Certificate of Use, con inspecciones, y se termina con los recibos de impuesto de negocio de la ciudad y del condado. Si sirves comida, el estado (DBPR) revisa planos e inspecciona. Si vendes alcohol, hace falta licencia estatal y aprobación de la ciudad.",
    en: "To open in the City of Miami you start with zoning and the Certificate of Use, which includes inspections, and finish with the City and County business tax receipts. If you serve food, the state (DBPR) reviews plans and inspects. If you sell alcohol, you need a state license and City approval.",
  },
  secciones: [
    {
      titulo: { es: "1. Certificate of Use de la ciudad", en: "1. The City's Certificate of Use" },
      parrafos: {
        es: [
          "Lo necesita todo negocio nuevo o que se muda. Se pide en línea, con un pago de 50 USD no reembolsable que se descuenta del total. Después vienen las inspecciones de bomberos y de código, que deben completarse en 90 días hábiles [1].",
          "Si hay un área de reunión para 50 personas o más, se suma el Occupant Load Certificate. El certificado se renueva cada año [1].",
        ],
        en: [
          "Every new or relocating business needs one. You apply online with a non-refundable $50 fee that is credited toward the total. Fire and code inspections follow, and they must be completed within 90 working days [1].",
          "If you have an assembly area for 50 people or more, add the Occupant Load Certificate. The certificate is renewed every year [1].",
        ],
      },
    },
    {
      titulo: { es: "2. Los recibos de impuesto de negocio", en: "2. Business tax receipts" },
      parrafos: {
        es: ["Son dos: el de la ciudad (Business Tax Receipt), que llega al final, después del Certificate of Use, y el del condado de Miami-Dade [2]."],
        en: ["There are two: the City's Business Tax Receipt, which comes last, after the Certificate of Use, and Miami-Dade County's [2]."],
      },
    },
    {
      titulo: { es: "3. Comida: la licencia del DBPR", en: "3. Food: the DBPR license" },
      parrafos: {
        es: [
          "Los restaurantes los autoriza la División de Hoteles y Restaurantes del Department of Business and Professional Regulation (DBPR). El camino es crear la cuenta, pasar la revisión de planos, presentar la solicitud con su pago y superar la inspección [3]. Un local que ya fue cocina puede ahorrar obra, pero no te libra del trámite: pregunta qué cambia con el nuevo operador.",
        ],
        en: [
          "Restaurants are licensed by the Division of Hotels and Restaurants at the Department of Business and Professional Regulation (DBPR). The path is: create an account, pass plan review, file the application with its fee, and pass the inspection [3]. A space that already had a kitchen may save you construction, but it doesn't exempt you from the process: ask what changes with a new operator.",
        ],
      },
    },
    {
      titulo: { es: "4. Alcohol: el estado y la ciudad", en: "4. Alcohol: the state and the City" },
      parrafos: {
        es: [
          "La licencia para vender licor es del estado. Las licencias completas están limitadas a una por cada 7.500 residentes del condado. Un restaurante tiene otra vía, la licencia especial de servicio de comida, si cumple todo esto [4]:",
        ],
        en: [
          "The license to sell liquor comes from the state. Full licenses are capped at one per 7,500 county residents. A restaurant has another route, the special food service license, if it meets all of these [4]:",
        ],
      },
      lista: {
        es: [
          "Al menos 2.000 ft² de área de servicio.",
          "Equipo para servir a 120 personas a la vez y al menos 120 asientos físicos.",
          "Al menos el 51 % de los ingresos de comida y bebida, de comida y bebidas sin alcohol.",
        ],
        en: [
          "At least 2,000 sq ft of service area.",
          "Equipped to serve 120 people at one time, with at least 120 physical seats.",
          "At least 51% of food and beverage revenue from food and non-alcoholic beverages.",
        ],
      },
    },
    {
      titulo: { es: "Además, el lugar tiene que admitirlo", en: "The location has to allow it too" },
      parrafos: {
        es: [
          "La ciudad regula dónde y hasta qué hora. La ordenanza 13734, de 2018, creó un distrito especial en Wynwood con cierre a las 3:00 a. m. y distancias mínimas de 500 pies a escuelas y entre negocios de alcohol. También ofrece una «alcohol reservation letter»: la oficina de zonificación analiza una dirección antes de que te comprometas [5]. Pregunta por el texto vigente y por el distrito que corresponde a tu dirección.",
          "Si te dicen que el local «ya tiene licencia», pide el tipo, el titular y si se puede transferir. Una licencia existente no garantiza que tu negocio pueda usarla.",
        ],
        en: [
          "The City regulates where and until what time. Ordinance 13734, from 2018, set up a specialty district in Wynwood with a 3:00 a.m. closing time and minimum distances of 500 feet from schools and between alcohol establishments. It also offers an \"alcohol reservation letter\": the Office of Zoning reviews an address before you commit [5]. Ask for the current text and for the district that applies to your address.",
          "If you're told a space \"already has a license\", ask for its type, its holder and whether it can be transferred. An existing license doesn't guarantee that your business can use it.",
        ],
      },
    },
    {
      titulo: { es: "Qué poner en el contrato", en: "What to put in the lease" },
      parrafos: {
        es: [
          "Consulta con tu abogado una condición que te deje salir, o que aplace la renta, si la ciudad o el estado no aprueban tu uso. Es más fácil negociarla antes de firmar que explicarla después.",
          "En Club Wynwood, el tipo de licencia de licor y lo que pueda aplicarse a un negocio permanente se confirman caso por caso.",
        ],
        en: [
          "Ask your attorney about a condition that lets you walk away, or delays rent, if the City or the state doesn't approve your use. It is easier to negotiate before signing than to explain afterward.",
          "At Club Wynwood, the type of liquor license and what could apply to a permanent business are confirmed case by case.",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "City of Miami, Get a Certificate of Use (CU)", url: "https://www.miami.gov/Business-Licenses/Business-Licensing/Get-a-Certificate-of-Use-CU" },
    { nombre: "City of Miami, Guide to Opening a Business", url: "https://www.miami.gov/Business-Licenses/Guide-to-Opening-a-Business-in-The-City-of-Miami" },
    { nombre: "Florida DBPR, Division of Hotels and Restaurants, Licensing", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/general/" },
    { nombre: "2026 Florida Statutes, s. 561.20", url: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0500-0599/0561/Sections/0561.20.html" },
    { nombre: "City of Miami, Ordinance 13734 (2018), City Code Chapter 4", url: "https://wynwoodmiami.com/wp-content/uploads/Alcoholic-Beverages-Ordinance-13734.pdf" },
  ],
  enlaces: ["alquilerLargo", "faq"],
};
