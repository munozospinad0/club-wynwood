import type { Articulo } from "../tipos";

export const revisar: Articulo = {
  clave: "revisar",
  estado: "borrador",
  fecha: "2027-01-05",
  tema: "alquiler",
  foto: "cenital",
  title: {
    es: "Qué revisar antes de alquilar un espacio en Wynwood",
    en: "Leasing Outdoor Space in Wynwood: What to Check",
  },
  description: {
    es: "Zonificación, aforo, licencias, impuestos y estado del predio: qué revisar en un espacio comercial al aire libre en Wynwood antes de firmar.",
    en: "Zoning, occupancy, licenses, taxes and site condition: a checklist for reviewing outdoor commercial space in Wynwood before you sign a long-term lease.",
  },
  h1: {
    es: "Qué revisar antes de alquilar un espacio al aire libre en Wynwood",
    en: "What to check before leasing outdoor space in Wynwood",
  },
  respuesta: {
    es: "Antes de firmar, confirma cinco cosas: que la zonificación admita tu uso, qué permisos hay que tramitar, cuánta gente podrás recibir, quién paga impuestos, seguro y mantenimiento, y en qué estado están la electricidad, el agua y las cubiertas. En un espacio al aire libre, suma lluvia, sonido y horarios. Pide todo por escrito.",
    en: "Before you sign, confirm five things: that zoning allows your use, which permits you will need, how many people you can host, who pays taxes, insurance and maintenance, and what condition the power, water and roofs are in. For outdoor space, add rain, sound and hours. Get every answer in writing.",
  },
  secciones: [
    {
      titulo: { es: "1. El uso, antes que la renta", en: "1. The use, before the rent" },
      parrafos: {
        es: [
          "La Ciudad de Miami pide confirmar la zonificación antes de solicitar el Certificate of Use, el documento que necesita todo negocio nuevo o que se muda [1]. Hazlo antes de firmar, no después: si el uso no cabe en la zona, la renta da igual.",
          "Buena parte de Wynwood está dentro del NRD-1, un distrito con reglas propias que se suman a las del código Miami 21 [2]. Pregunta por la dirección exacta y por el uso exacto. «Restaurante con música en vivo y patio» son varias preguntas, no una.",
        ],
        en: [
          "The City of Miami tells applicants to confirm zoning before requesting a Certificate of Use, the document every new or relocating business needs [1]. Do it before you sign, not after: if the use doesn't fit the zone, the rent doesn't matter.",
          "Much of Wynwood sits inside the NRD-1, a district with its own rules on top of the Miami 21 code [2]. Ask about the exact address and the exact use. \"Restaurant with live music and a patio\" is several questions, not one.",
        ],
      },
    },
    {
      titulo: { es: "2. El aforo de un negocio no es el de un evento", en: "2. A business's occupancy isn't an event's capacity" },
      parrafos: {
        es: [
          "Un espacio puede anunciar cuánta gente recibe en un evento. Para un negocio permanente la cifra que cuenta es otra: si hay un área de reunión para 50 personas o más, la ciudad pide un Occupant Load Certificate [1]. Pregunta si existe uno vigente y para qué distribución se emitió.",
        ],
        en: [
          "A space may advertise how many people it holds for an event. For a permanent business a different number counts: if there is an assembly area for 50 people or more, the City requires an Occupant Load Certificate [1]. Ask whether a current one exists and which layout it was issued for.",
        ],
      },
    },
    {
      titulo: { es: "3. Lo que solo importa al aire libre", en: "3. What only matters outdoors" },
      parrafos: {
        es: [
          "La temporada de lluvias del sur de Florida va del 15 de mayo al 15 de octubre, y en ella cae entre el 60 y el 70 % de la lluvia del año [3]. Un negocio que depende del patio necesita saber cuánta superficie queda bajo techo y qué pasa con el resto cinco meses al año.",
        ],
        en: [
          "South Florida's wet season runs from May 15 to October 15, and 60–70% of the year's rain falls in it [3]. A business that depends on its patio needs to know how much of the space is under a roof, and what happens to the rest for five months a year.",
        ],
      },
      lista: {
        es: [
          "Superficie techada y cómo se cierra cuando el viento mete la lluvia de lado.",
          "Drenaje: pide ver el terreno después de un aguacero.",
          "Límites de sonido y de horario que aplican a la dirección.",
          "Qué estructuras existentes tienen permiso y quién las mantiene.",
          "Por dónde entra la carga y si cruza la zona de clientes.",
        ],
        en: [
          "Covered area, and how it closes when wind blows rain in sideways.",
          "Drainage: ask to see the site after a downpour.",
          "Sound and hours limits that apply to the address.",
          "Which existing structures are permitted, and who maintains them.",
          "Where deliveries come in, and whether they cross the customer area.",
        ],
      },
    },
    {
      titulo: { es: "4. La edad del edificio", en: "4. The age of the building" },
      parrafos: {
        es: [
          "Wynwood fue un barrio industrial y muchos de sus edificios tienen décadas. El condado de Miami-Dade exige recertificar los edificios al llegar a cierta edad y después cada diez años [4]. Pregunta cuándo fue la última recertificación, qué reparaciones pidió y a quién le toca pagar la próxima durante tu contrato.",
        ],
        en: [
          "Wynwood was an industrial neighborhood and many of its buildings are decades old. Miami-Dade County requires buildings to be recertified once they reach a certain age and every ten years after that [4]. Ask when the last recertification was, what repairs it called for, and who pays for the next one during your term.",
        ],
      },
    },
    {
      titulo: { es: "5. El costo completo", en: "5. The full cost" },
      parrafos: {
        es: [
          "La renta base es solo una parte. Pide el detalle de impuestos, seguro y mantenimiento del último año, y si el inmueble paga la contribución especial del distrito de mejoras de Wynwood [5]. Una buena noticia: Florida eliminó el impuesto estatal sobre la renta comercial para los períodos de ocupación desde el 1 de octubre de 2025 [6].",
        ],
        en: [
          "Base rent is only part of it. Ask for last year's taxes, insurance and maintenance, and whether the property pays the special assessment of the Wynwood Business Improvement District [5]. One piece of good news: Florida ended its sales tax on commercial rent for occupancy periods starting October 1, 2025 [6].",
        ],
      },
    },
    {
      titulo: { es: "Cómo responde Club Wynwood", en: "How Club Wynwood answers" },
      parrafos: {
        es: [
          "Publicamos lo que podemos sostener: ~22.000 ft² al aire libre, con ~4.000 ft² bajo techo, un edificio de dos niveles de 1940, zonificación T5-O dentro del NRD-1 y dos entradas por calles distintas. Lo que no hemos medido o está por confirmar (superficie exacta del edificio, potencia eléctrica, estacionamiento, límites de sonido, baños) lo decimos así y se revisa en la visita.",
        ],
        en: [
          "We publish what we can stand behind: roughly 22,000 sq ft outdoors with ~4,000 sq ft under a roof, a two-level building from 1940, T5-O zoning inside the NRD-1, and two entrances on different streets. What we haven't measured or is still being confirmed (exact building area, electrical service, parking, sound limits, restrooms) we say so, and it gets reviewed at the site visit.",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "City of Miami, Get a Certificate of Use (CU)", url: "https://www.miami.gov/Business-Licenses/Business-Licensing/Get-a-Certificate-of-Use-CU" },
    { nombre: "City of Miami Planning, Neighborhood Revitalization District 1 (NRD-1)", url: "https://www.miami.gov/My-Government/Departments/Planning/Urban-Design-Main-Landing-Page/Neighborhood-Revitalization-Districts-NRD/Neighborhood-Revitalization-District-1-NRD-1" },
    { nombre: "National Weather Service Miami, Rainy Season 2025 Outlook (May 22, 2025)", url: "https://www.weather.gov/media/mfl/news/RainySeasonOutlook2025.pdf" },
    { nombre: "Miami-Dade County, Building Recertification", url: "https://www.miamidade.gov/global/economy/building/recertification.page" },
    { nombre: "City of Miami, Wynwood BID 2023 Re-Establishment", url: "https://www.miami.gov/My-Government/Departments/City-Clerks-Office/Wynwood-Business-Improvement-District-Re-Establishment" },
    { nombre: "Florida Department of Revenue, TIP 25A01-04 (July 24, 2025)", url: "https://floridarevenue.com/taxes/tips/Documents/TIP_25A01-04.pdf" },
  ],
  enlaces: ["alquilerLargo", "aforos"],
};
