import type { Idioma } from "../i18n";

/** Las direcciones de cada artículo. Aparte del texto porque el selector de idioma (cliente) las necesita y no debe cargar los artículos. */
export const SLUGS = {
  revisar: { es: "que-revisar-antes-de-alquilar-espacio-al-aire-libre-wynwood", en: "what-to-check-before-leasing-outdoor-space-wynwood" },
  alAireLibre: { es: "evento-al-aire-libre-miami-febrero-abril-2027", en: "outdoor-event-miami-february-april-2027" },
  nnn: { es: "que-es-alquiler-triple-neto-nnn-miami", en: "triple-net-lease-nnn-miami" },
  nrd1: { es: "zonificacion-nrd-1-wynwood", en: "nrd-1-zoning-wynwood" },
  licencias: { es: "licencias-restaurante-entretenimiento-miami", en: "licenses-restaurant-entertainment-venue-miami" },
  calendario: { es: "calendario-eventos-miami-primavera-2027", en: "miami-events-calendar-spring-2027" },
  popup: { es: "alquiler-largo-plazo-o-pop-up-wynwood", en: "long-term-lease-vs-pop-up-wynwood" },
  adecuacion: { es: "costos-adecuacion-local-comercial-miami", en: "commercial-build-out-costs-miami" },
} as const satisfies Record<string, Record<Idioma, string>>;

export type ClaveArticulo = keyof typeof SLUGS;
