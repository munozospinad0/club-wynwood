import type { Articulo } from "../tipos";

export const nnn: Articulo = {
  clave: "nnn",
  estado: "borrador",
  fecha: "2027-01-12",
  tema: "alquiler",
  foto: "skyline",
  title: {
    es: "Alquiler triple neto (NNN) en Miami, explicado",
    en: "Triple Net (NNN) Leases in Miami, Explained",
  },
  description: {
    es: "Qué paga el inquilino en un contrato triple neto (NNN) en Miami, qué cambió con el impuesto a la renta comercial en Florida y qué preguntar antes de firmar.",
    en: "What a tenant pays under a triple net (NNN) lease in Miami, what changed with Florida's commercial rent tax, and the questions to ask before you sign.",
  },
  h1: {
    es: "Qué es un alquiler triple neto (NNN) y cómo leerlo en Miami",
    en: "What a triple net (NNN) lease is, and how to read one in Miami",
  },
  respuesta: {
    es: "En un alquiler triple neto (NNN) el inquilino paga la renta base y, además, los impuestos sobre la propiedad, el seguro y el mantenimiento de las áreas comunes; a veces también servicios o reparaciones. Por eso dos rentas iguales pueden costar muy distinto. Para comparar, suma los tres conceptos y pide el dato real del último año.",
    en: "In a triple net (NNN) lease, the tenant pays base rent plus property taxes, insurance and common-area maintenance, and sometimes utilities or repairs too. That's why two spaces with the same rent can cost very different amounts. To compare them, add up the three charges and ask for last year's actual figures.",
  },
  secciones: [
    {
      titulo: { es: "Los tres netos", en: "The three nets" },
      parrafos: {
        es: ["El Legal Information Institute de Cornell distingue tres contratos [1]:"],
        en: ["Cornell's Legal Information Institute describes three kinds of lease [1]:"],
      },
      lista: {
        es: [
          "Neto simple (N): renta base más impuestos sobre la propiedad.",
          "Doble neto (NN): lo anterior más seguro.",
          "Triple neto (NNN): lo anterior más mantenimiento de áreas comunes (CAM), y a veces servicios o reparaciones.",
        ],
        en: [
          "Single net (N): base rent plus property taxes.",
          "Double net (NN): the above plus insurance.",
          "Triple net (NNN): the above plus common-area maintenance (CAM), and sometimes utilities or repairs.",
        ],
      },
    },
    {
      titulo: { es: "La etiqueta no alcanza", en: "The label isn't enough" },
      parrafos: {
        es: [
          "«NNN» resume una idea, no un contrato. Lo que pagas lo define el texto: si el techo y la estructura son tuyos o del propietario, si el mantenimiento tiene tope y cómo se reparte el gasto cuando hay varios inquilinos. Léelo con un abogado de bienes raíces antes de comparar cifras.",
        ],
        en: [
          "\"NNN\" sums up an idea, not a contract. What you pay is defined by the text: whether the roof and structure are yours or the landlord's, whether maintenance is capped, and how costs are split when there are several tenants. Read it with a real estate attorney before you compare numbers.",
        ],
      },
    },
    {
      titulo: { es: "Los impuestos pueden subir de golpe", en: "Taxes can jump" },
      parrafos: {
        es: [
          "En Florida, el valor fiscal de un inmueble comercial no puede subir más del 10 % al año, pero vuelve a valorarse al precio de mercado el 1 de enero siguiente a un cambio de dueño o de control [2]. Si el contrato te traslada los impuestos y el edificio se vende, tu costo puede cambiar aunque la renta no se mueva. Pregunta cuándo se vendió por última vez y qué dice el contrato sobre una venta futura.",
          "En Wynwood hay otra línea posible: la contribución especial del distrito de mejoras (BID), que la ciudad renovó en 2023 [3]. Pregunta si el inmueble la paga y si está incluida en los gastos que te trasladan.",
        ],
        en: [
          "In Florida, the assessed value of non-residential property can't rise more than 10% a year, but it goes back to market value on the January 1 after a change of ownership or control [2]. If the lease passes taxes on to you and the building is sold, your cost can change even though your rent doesn't. Ask when it last sold and what the lease says about a future sale.",
          "Wynwood adds another possible line: the special assessment of the Business Improvement District (BID), which the City re-established in 2023 [3]. Ask whether the property pays it and whether it is part of the costs passed on to you.",
        ],
      },
    },
    {
      titulo: { es: "Lo que ya no se paga: el impuesto a la renta", en: "What you no longer pay: sales tax on rent" },
      parrafos: {
        es: [
          "Florida derogó el impuesto sobre la venta que gravaba el alquiler comercial. Para los períodos de ocupación desde el 1 de octubre de 2025 no se paga ni el impuesto estatal ni el recargo local. El alquiler de plazas de estacionamiento en lotes y garajes sí sigue gravado [4]. Si te muestran un modelo de costos anterior a esa fecha, réstale esa línea.",
        ],
        en: [
          "Florida repealed the sales tax on commercial rent. For occupancy periods beginning October 1, 2025, neither the state tax nor the local surtax is due. Renting parking spaces in lots and garages is still taxable [4]. If someone shows you a cost model from before that date, take that line out.",
        ],
      },
    },
    {
      titulo: { es: "Siete preguntas antes de firmar", en: "Seven questions before you sign" },
      parrafos: { es: ["Pide respuesta escrita a cada una:"], en: ["Get a written answer to each one:"] },
      lista: {
        es: [
          "¿Cuánto sumaron impuestos, seguro y mantenimiento el último año?",
          "¿Hay tope anual para el mantenimiento? ¿Qué queda fuera del tope?",
          "¿Quién repara y quién reemplaza techo, estructura y aire acondicionado?",
          "¿Cuándo se concilian los gastos estimados con los reales? ¿Puedo revisar las cuentas?",
          "¿Qué pasa con los impuestos si se vende el inmueble?",
          "¿Qué coberturas de seguro contrato yo y cuáles contrata el propietario?",
          "¿Desde qué día empiezo a pagar los gastos: al firmar, al recibir las llaves o al abrir?",
        ],
        en: [
          "How much did taxes, insurance and maintenance add up to last year?",
          "Is there an annual cap on maintenance? What is excluded from it?",
          "Who repairs, and who replaces, the roof, structure and air conditioning?",
          "When are estimated costs reconciled with actual ones? Can I review the books?",
          "What happens to the taxes if the property is sold?",
          "Which insurance do I carry, and which does the landlord carry?",
          "When do I start paying the charges: at signing, at delivery or at opening?",
        ],
      },
    },
  ],
  fuentes: [
    { nombre: "Cornell Legal Information Institute, Net lease (reviewed November 2025)", url: "https://www.law.cornell.edu/wex/net_lease" },
    { nombre: "2026 Florida Statutes, s. 193.1555", url: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0100-0199/0193/Sections/0193.1555.html" },
    { nombre: "City of Miami, Wynwood BID 2023 Re-Establishment", url: "https://www.miami.gov/My-Government/Departments/City-Clerks-Office/Wynwood-Business-Improvement-District-Re-Establishment" },
    { nombre: "Florida Department of Revenue, TIP 25A01-04 (July 24, 2025)", url: "https://floridarevenue.com/taxes/tips/Documents/TIP_25A01-04.pdf" },
  ],
  enlaces: ["alquilerLargo", "barrio"],
};
