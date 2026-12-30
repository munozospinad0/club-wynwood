import type { Articulo } from "../tipos";

export const alAireLibre: Articulo = {
  clave: "alAireLibre",
  estado: "borrador",
  fecha: "2027-01-07",
  tema: "temporada",
  foto: "pabellon-frente",
  title: {
    es: "Evento al aire libre en Miami: febrero a abril de 2027",
    en: "Outdoor Events in Miami: February to April 2027",
  },
  description: {
    es: "Clima, permisos y fechas para un evento al aire libre en Miami entre febrero y abril de 2027: lluvia normal por mes y plazos de la Ciudad de Miami.",
    en: "Weather, permits and dates for an outdoor event in Miami between February and April 2027: normal rainfall by month and City of Miami deadlines.",
  },
  h1: {
    es: "Cómo planear un evento al aire libre en Miami entre febrero y abril de 2027",
    en: "How to plan an outdoor event in Miami between February and April 2027",
  },
  respuesta: {
    es: "De febrero a abril es la parte seca y templada del año en Miami: máximas normales de 25 a 29 °C (77 a 85 °F) y entre 2 y 3,5 pulgadas de lluvia al mes, frente a más de 10 en junio. Aun así conviene tener techo. Si tu evento necesita permiso de evento especial, la ciudad lo pide con 30 días o más.",
    en: "February through April is the dry, mild part of the year in Miami: normal highs of 77 to 85 °F and roughly 2 to 3.5 inches of rain a month, compared with more than 10 in June. You still want a roof as a backup. If your event needs a special event permit, the City asks for at least 30 days.",
  },
  secciones: [
    {
      titulo: { es: "El clima, con números", en: "The weather, in numbers" },
      parrafos: {
        es: ["Estas son las normales de 1991 a 2020 en el aeropuerto de Miami, sumadas por mes a partir de la tabla diaria del Servicio Meteorológico Nacional [1]:"],
        en: ["These are the 1991–2020 normals at Miami International Airport, added up by month from the National Weather Service's daily table [1]:"],
      },
      lista: {
        es: [
          "Febrero: máxima normal de 77 a 79 °F y unas 2,2 pulgadas de lluvia.",
          "Marzo: de 80 a 82 °F y unas 2,5 pulgadas.",
          "Abril: de 82 a 85 °F y unas 3,4 pulgadas.",
          "Junio, para comparar: de 88 a 90 °F y unas 10,5 pulgadas.",
        ],
        en: [
          "February: normal highs of 77 to 79 °F and about 2.2 inches of rain.",
          "March: 80 to 82 °F and about 2.5 inches.",
          "April: 82 to 85 °F and about 3.4 inches.",
          "June, for comparison: 88 to 90 °F and about 10.5 inches.",
        ],
      },
    },
    {
      titulo: { es: "El permiso manda sobre el calendario", en: "The permit sets your calendar" },
      parrafos: {
        es: [
          "La Ciudad de Miami clasifica los eventos especiales por asistencia: pequeños hasta 250 personas, medianos de 251 a 1.000 y grandes por encima. Los dos primeros se solicitan con al menos 30 días y los grandes con 45. En propiedad privada el máximo es de cuatro eventos especiales por año calendario, y cada uno puede durar hasta siete días seguidos [2].",
          "No todo evento necesita ese permiso. Confírmalo con la ciudad para tu caso: depende de lo que montes, de si hay venta al público y de dónde ocurra.",
        ],
        en: [
          "The City of Miami sorts special events by attendance: small up to 250 people, medium from 251 to 1,000, and large above that. Small and medium events apply at least 30 days ahead, large ones 45. On private property the limit is four special events per calendar year, each lasting up to seven consecutive days [2].",
          "Not every event needs that permit. Confirm your case with the City: it depends on what you build, whether you sell to the public and where it happens.",
        ],
      },
    },
    {
      titulo: { es: "Fechas límite, ya calculadas", en: "Deadlines, already worked out" },
      parrafos: {
        es: ["Contando los 30 días de un evento pequeño o mediano:"],
        en: ["Counting the 30 days for a small or medium event:"],
      },
      lista: {
        es: [
          "Evento el sábado 13 de febrero: solicitud a más tardar el 14 de enero.",
          "Evento el domingo 14 de marzo: a más tardar el 12 de febrero.",
          "Evento el sábado 10 de abril: a más tardar el 11 de marzo.",
        ],
        en: [
          "Event on Saturday, February 13: apply by January 14.",
          "Event on Sunday, March 14: apply by February 12.",
          "Event on Saturday, April 10: apply by March 11.",
        ],
      },
    },
    {
      titulo: { es: "El plan de lluvia se decide al reservar", en: "The rain plan is decided when you book" },
      parrafos: {
        es: [
          "Un mes seco también tiene días de lluvia. Pregunta qué parte del espacio está techada, cuánta gente cabe ahí y si hacen falta cierres laterales. Rentar una carpa a última hora cuesta más y puede requerir su propio trámite.",
          "En Club Wynwood el Pabellón son ~4.000 ft² bajo techo de paja, abierto por los cuatro costados, junto a ~18.000 ft² de jardín. Protege del sol y de la lluvia que cae recta; con viento conviene presupuestar cierres.",
        ],
        en: [
          "A dry month still has rainy days. Ask how much of the space is covered, how many people fit there and whether you need side walls. A last-minute tent costs more and may need its own approval.",
          "At Club Wynwood the Pavilion is ~4,000 sq ft under a thatched roof, open on all four sides, next to ~18,000 sq ft of garden. It handles sun and rain that falls straight down; for a windy day, budget for side walls.",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "National Weather Service Miami, Daily Normals 1991–2020, MIA", url: "https://www.weather.gov/media/mfl/climate/Daily%20Normals%20(1991-2020)%20-%20MIA.pdf" },
    { nombre: "City of Miami, Special Events", url: "https://www.miami.gov/specialevents" },
  ],
  enlaces: ["tikiHut", "jardin", "guia"],
};
