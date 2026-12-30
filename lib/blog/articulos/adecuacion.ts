import type { Articulo } from "../tipos";

export const adecuacion: Articulo = {
  clave: "adecuacion",
  estado: "borrador",
  fecha: "2027-01-28",
  tema: "alquiler",
  foto: "salon-blanco",
  title: {
    es: "Adecuar un local comercial en Miami: qué lo encarece",
    en: "Commercial Build-Out in Miami: What Drives the Cost",
  },
  description: {
    es: "Qué mueve el costo de adecuar un local en Miami: uso, cocina, electricidad, accesibilidad ADA, edad del edificio y contrato. Y cómo pedir presupuestos.",
    en: "What drives the cost of a commercial build-out in Miami: use, kitchen, power, ADA access, building age and the lease. And how to ask for comparable bids.",
  },
  h1: {
    es: "Costos de adecuación de un local en Miami: qué los mueve",
    en: "What drives the cost of a commercial build-out in Miami",
  },
  respuesta: {
    es: "No hay un precio por pie cuadrado que sirva para todos. Lo que mueve el costo es cuánto se aleja tu uso del anterior, si hay cocina, cuánta electricidad necesitas, qué accesibilidad exige la ley y la edad del edificio. Antes de firmar, visita con un arquitecto o contratista y acuerda por escrito quién paga cada parte.",
    en: "No single price per square foot works for everyone. What drives the cost is how far your use is from the previous one, whether there's a kitchen, how much power you need, what accessibility the law requires and the age of the building. Before you sign, visit with an architect or contractor and agree in writing on who pays for what.",
  },
  secciones: [
    {
      titulo: { es: "1. La distancia entre el uso anterior y el tuyo", en: "1. The gap between the old use and yours" },
      parrafos: {
        es: [
          "Convertir una oficina en otra oficina es una obra. Convertir un almacén en restaurante es otra muy distinta: cambia la ventilación, los baños, las salidas y el aforo. La ciudad revisa zonificación, bomberos y código antes de dar el Certificate of Use, y pide un Occupant Load Certificate para áreas de reunión de 50 personas o más [1].",
        ],
        en: [
          "Turning an office into another office is one job. Turning a warehouse into a restaurant is a very different one: ventilation, restrooms, exits and occupancy all change. The City checks zoning, fire and code before it issues a Certificate of Use, and requires an Occupant Load Certificate for assembly areas of 50 people or more [1].",
        ],
      },
    },
    {
      titulo: { es: "2. La cocina", en: "2. The kitchen" },
      parrafos: {
        es: [
          "Suele ser la partida que más pesa en un restaurante, y además pasa por la revisión de planos del estado antes de abrir [2]. Si el local ya tiene cocina, averigua qué equipos se quedan, de quién son, cuándo se revisaron y si la campana y las conexiones sirven para tu menú.",
        ],
        en: [
          "It is often the heaviest line in a restaurant budget, and it goes through state plan review before you open [2]. If the space already has a kitchen, find out which equipment stays, who owns it, when it was last inspected, and whether the hood and connections suit your menu.",
        ],
      },
    },
    {
      titulo: { es: "3. La accesibilidad (ADA)", en: "3. Accessibility (ADA)" },
      parrafos: {
        es: [
          "La norma federal obliga tanto al propietario como al inquilino de un lugar abierto al público, y permite que se repartan las tareas en el contrato [3]. Cuando alteras un área principal, también hay que hacer accesible el recorrido hasta ella: entrada, baños, teléfonos y fuentes. Ese trabajo se considera desproporcionado cuando pasa del 20 % del costo de la reforma principal [4].",
          "Traducido al presupuesto: reserva una partida para el recorrido accesible desde el primer día y deja escrito quién la paga.",
        ],
        en: [
          "Federal rules bind both the landlord and the tenant of a place open to the public, and let them divide the work in the lease [3]. When you alter a primary area, the path to it has to be made accessible too: entrance, restrooms, telephones and drinking fountains. That work is considered disproportionate once it exceeds 20% of the cost of the main alteration [4].",
          "In budget terms: set aside a line for the accessible path from day one, and put in writing who pays for it.",
        ],
      },
    },
    {
      titulo: { es: "4. La edad del edificio", en: "4. The age of the building" },
      parrafos: {
        es: [
          "Un edificio de varias décadas puede esconder electricidad insuficiente, cubiertas al final de su vida o una recertificación pendiente. Miami-Dade la exige a partir de cierta edad y después cada diez años [5]. Pide el último informe antes de presupuestar.",
        ],
        en: [
          "A building that is several decades old can hide undersized electrical service, roofs at the end of their life or a pending recertification. Miami-Dade requires it from a certain age and every ten years after that [5]. Ask for the latest report before you budget.",
        ],
      },
    },
    {
      titulo: { es: "5. Lo que diga el contrato", en: "5. What the lease says" },
      parrafos: {
        es: [
          "El propietario puede aportar dinero para la obra, dar meses sin renta o entregar el local ya acondicionado. También puede protegerse de los gravámenes que genere tu obra: la ley de Florida lo permite cuando el contrato lo prohíbe y se registra como corresponde, y te obliga a avisar a tu contratista [6]. Revísalo con un abogado antes de contratar.",
        ],
        en: [
          "The landlord may contribute to the work, give rent-free months or deliver the space already fitted out. The landlord can also be protected from liens created by your construction: Florida law allows it when the lease prohibits them and is properly recorded, and it requires you to tell your contractor [6]. Go over it with an attorney before you hire anyone.",
        ],
      },
    },
    {
      titulo: { es: "Cómo pedir presupuestos comparables", en: "How to ask for bids you can compare" },
      parrafos: { es: ["Entrega a todos lo mismo:"], en: ["Give everyone the same package:"] },
      lista: {
        es: [
          "Un plano medido, no el del anuncio.",
          "El uso, el número de personas y los equipos con su consumo eléctrico.",
          "La lista de lo que se queda y lo que se retira.",
          "Partidas separadas: demolición, electricidad, plomería, ventilación, accesibilidad, acabados, permisos y honorarios.",
          "Una reserva para imprevistos y un calendario que incluya la revisión de permisos.",
        ],
        en: [
          "A measured plan, not the one in the listing.",
          "The use, the number of people and the equipment with its electrical load.",
          "A list of what stays and what goes.",
          "Separate lines: demolition, electrical, plumbing, ventilation, accessibility, finishes, permits and fees.",
          "A contingency, and a schedule that includes permit review.",
        ],
      },
    },
    {
      titulo: { es: "Si visitas Club Wynwood", en: "If you visit Club Wynwood" },
      parrafos: {
        es: [
          "El edificio es de 1940, tiene dos niveles, 15.961 ft² y cocina. Las imágenes del interior rotuladas como visualización no son fotos. Ven con tu arquitecto o contratista: el estado real se comprueba en la visita.",
        ],
        en: [
          "The building dates from 1940 and has two levels, 15,961 sq ft and a kitchen. Interior images labeled as renderings on this site are not photos. Come with your architect or contractor: the actual condition is checked at the site visit.",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "City of Miami, Get a Certificate of Use (CU)", url: "https://www.miami.gov/Business-Licenses/Business-Licensing/Get-a-Certificate-of-Use-CU" },
    { nombre: "Florida DBPR, Division of Hotels and Restaurants, Licensing", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/general/" },
    { nombre: "28 CFR 36.201(b), Landlord and tenant responsibilities", url: "https://www.law.cornell.edu/cfr/text/28/36.201" },
    { nombre: "28 CFR 36.403, Alterations: path of travel", url: "https://www.law.cornell.edu/cfr/text/28/36.403" },
    { nombre: "Miami-Dade County, Building Recertification", url: "https://www.miamidade.gov/global/economy/building/recertification.page" },
    { nombre: "2026 Florida Statutes, s. 713.10", url: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0700-0799/0713/Sections/0713.10.html" },
  ],
  enlaces: ["alquilerLargo", "faq"],
};
