import type { Articulo } from "../tipos";

export const popup: Articulo = {
  clave: "popup",
  estado: "borrador",
  fecha: "2027-01-26",
  tema: "alquiler",
  foto: "patio-mural",
  title: {
    es: "¿Alquiler largo o pop-up en Wynwood? Cómo decidir",
    en: "Long-Term Lease or Pop-Up in Wynwood? How to Decide",
  },
  description: {
    es: "Alquiler a largo plazo o pop-up en Wynwood: qué cambia en permisos, inversión y riesgo, y cuándo conviene probar primero con un evento corto.",
    en: "Long-term lease or pop-up in Wynwood: what changes in permits, investment and risk, and when it makes sense to test with a short event first.",
  },
  h1: {
    es: "Alquiler a largo plazo o pop-up en Wynwood: cómo decidir",
    en: "Long-term lease or pop-up in Wynwood: how to decide",
  },
  respuesta: {
    es: "Un pop-up sirve para probar un concepto con poca inversión y fecha de salida; un alquiler largo, para un negocio que necesita obra, licencias propias y tiempo para recuperarla. La norma también pesa: en propiedad privada, la Ciudad de Miami permite hasta cuatro eventos especiales al año, de siete días seguidos como máximo cada uno.",
    en: "A pop-up lets you test a concept with a small investment and a set end date. A long-term lease suits a business that needs construction, its own licenses and time to earn that back. The rules matter too: on private property, the City of Miami allows up to four special events a year, each lasting no more than seven consecutive days.",
  },
  secciones: [
    {
      titulo: { es: "Lo que cambia de verdad", en: "What really changes" },
      parrafos: { es: ["Cuatro diferencias que se notan en el presupuesto:"], en: ["Four differences that show up in the budget:"] },
      lista: {
        es: [
          "Permisos: un pop-up puede ir por la vía de evento especial; un negocio permanente necesita Certificate of Use e inspecciones [1][2].",
          "Inversión: en un pop-up lo que montas se va contigo; en un alquiler largo, buena parte de la obra se queda en el inmueble.",
          "Costos fijos: un alquiler largo suele sumar impuestos, seguro y mantenimiento a la renta.",
          "Salida: el pop-up termina solo; de un contrato largo se sale con lo que hayas negociado.",
        ],
        en: [
          "Permits: a pop-up may go through the special event route; a permanent business needs a Certificate of Use and inspections [1][2].",
          "Investment: in a pop-up, what you build leaves with you; in a long lease, much of the construction stays with the property.",
          "Fixed costs: a long lease often adds taxes, insurance and maintenance to the rent.",
          "Exit: a pop-up ends by itself; you leave a long lease on the terms you negotiated.",
        ],
      },
    },
    {
      titulo: { es: "El límite de los eventos especiales", en: "The special event limit" },
      parrafos: {
        es: [
          "En propiedad privada son cuatro eventos especiales por año calendario y hasta siete días consecutivos cada uno. Se solicitan con al menos 30 días si esperas hasta 1.000 personas [1]. Es margen de sobra para un lanzamiento o un mercado de temporada, y poco para una tienda que quiere abrir todos los fines de semana.",
          "Pregunta cómo se aplica el tope a la dirección y cuántos eventos se han usado ya en el año.",
        ],
        en: [
          "On private property the limit is four special events per calendar year, up to seven consecutive days each. You apply at least 30 days ahead if you expect up to 1,000 people [1]. That is plenty for a launch or a seasonal market, and not enough for a store that wants to open every weekend.",
          "Ask how the limit applies to the address, and how many events have already been used there this year.",
        ],
      },
    },
    {
      titulo: { es: "Cuándo conviene un pop-up", en: "When a pop-up makes sense" },
      parrafos: { es: ["Empieza corto si:"], en: ["Start short if:"] },
      lista: {
        es: [
          "Todavía no sabes si tu público va a Wynwood entre semana.",
          "Quieres medir ventas antes de hablar con inversionistas.",
          "Tu producto depende de una fecha: Art Week, el Boat Show, la temporada de regalos.",
        ],
        en: [
          "You don't know yet whether your customers come to Wynwood on weekdays.",
          "You want sales figures before you talk to investors.",
          "Your product depends on a date: Art Week, the Boat Show, the holiday season.",
        ],
      },
    },
    {
      titulo: { es: "Cuándo conviene un alquiler largo", en: "When a long lease makes sense" },
      parrafos: { es: ["Piensa en varios años si:"], en: ["Think in years if:"] },
      lista: {
        es: [
          "Necesitas cocina, electricidad o climatización hechas a tu medida.",
          "Tu negocio requiere licencias a nombre propio y en una dirección fija.",
          "Ya probaste el concepto y lo que falta es estabilidad.",
        ],
        en: [
          "You need a kitchen, electrical service or climate control built for you.",
          "Your business requires licenses in its own name at a fixed address.",
          "You've already tested the concept, and what you need now is stability.",
        ],
      },
    },
    {
      titulo: { es: "El camino intermedio", en: "The middle path" },
      parrafos: {
        es: [
          "Puedes hacer un evento en el mismo lugar que piensas alquilar. En un fin de semana ves cómo llega la gente, por dónde entra la carga, qué se oye desde la calle y qué pasa si llueve. Es información que ningún plano te da.",
          "En Club Wynwood se alquilan las dos cosas: el jardín y el pabellón por fecha, y el predio, el exterior o el edificio a largo plazo. Las condiciones se dan a solicitud.",
        ],
        en: [
          "You can hold an event at the place you are thinking of leasing. In one weekend you see how people arrive, where deliveries come in, what can be heard from the street and what happens if it rains. No floor plan tells you that.",
          "Club Wynwood offers both: the Garden and the Pavilion by the date, and the whole property, the outdoor space or the building on a long-term lease. Terms are available on request.",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "City of Miami, Special Events", url: "https://www.miami.gov/specialevents" },
    { nombre: "City of Miami, Get a Certificate of Use (CU)", url: "https://www.miami.gov/Business-Licenses/Business-Licensing/Get-a-Certificate-of-Use-CU" },
  ],
  enlaces: ["alquilerLargo", "popups"],
};
