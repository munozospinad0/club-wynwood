import { VENUE, ESPACIOS, FICHA, NO_INCLUIDO } from "./venue";
import { foto } from "./fotos";
import { BASE, url, type ClaveRuta, type Idioma } from "./i18n";

/**
 * Datos estructurados, derivados de lib/venue.ts.
 *
 * La auditoría encontró dos cosas en el sitio anterior:
 *   - schema_localbusiness_count = 0. Había EventVenue, que es un Place. Para
 *     intención local hace falta LocalBusiness: es lo que alimenta el pack de
 *     mapas y lo que mejor leen los motores generativos.
 *   - FAQPage sin `name`, completitud 50/100.
 *
 * Se declaran los dos y se enlazan con containsPlace/@id para que no compitan
 * entre sí. Todo sale de la fuente única: si cambia una cifra, cambia el schema.
 *
 * NO SE INVENTAN COORDENADAS. El checker pide `geo`, pero unas coordenadas mal
 * puestas mueven el pin del mapa y eso es peor que no tenerlas. Se añadirán
 * cuando se tomen en la visita.
 */

const ID_NEGOCIO = `${BASE}/#negocio`;
const ID_VENUE = `${BASE}/#venue`;

/**
 * Los perfiles del Club en otras webs (15-dic-2026). Google: `sameAs` es «The URL
 * of a page on another website with additional information about your
 * organization». La página de Facebook no tiene nombre de usuario: va por su id.
 */
const PERFILES = ["https://www.instagram.com/club.wynwood/", "https://www.facebook.com/1267838203087103"];

/**
 * LAS FOTOS, EN EL SCHEMA. Para un venue son el campo que más pesa: Google las
 * usa en el panel de conocimiento y en el paquete local, y los motores
 * generativos las citan al describir el sitio. Una sola imagen es lo mínimo;
 * varias, de distintas partes del recinto, es lo que se recomienda.
 *
 * Salen de `lib/fotos.ts`, la misma lista que ve el visitante, así que
 * ninguna lleva la marca del operador en cuadro. Desde el 10-nov-2026 son las
 * de la sesión de noviembre, **solo reales**: una visualización (el interior
 * pintado con IA) no se declara como foto del lugar ante un buscador. Las dos
 * con parche (`aerea-predio`, `venue-exterior`) estaban aquí y ya no existen.
 */
const FOTOS = ["pabellon-dron", "pabellon-frente", "paseo-pabellon", "bajo-pabellon", "lote", "fachada", "estacionamiento", "skyline"]
  .map(foto)
  .filter((f) => f.tipo === "real")
  .map((f) => `${BASE}${f.src}`);

/** El enlace al mapa, sin inventar coordenadas: se busca por la dirección exacta. */
const MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${VENUE.direccion.calle}, ${VENUE.direccion.ciudad}, ${VENUE.direccion.region} ${VENUE.direccion.cp}`
)}`;

function direccion() {
  const d = VENUE.direccion;
  return {
    "@type": "PostalAddress",
    streetAddress: d.calle,
    addressLocality: d.ciudad,
    addressRegion: d.region,
    postalCode: d.cp,
    addressCountry: d.pais,
  };
}

export function localBusiness(lang: Idioma) {
  const desc =
    lang === "es"
      ? "Venue de eventos al aire libre en el Wynwood Arts District de Miami. Se alquila el espacio: ~18.000 ft² de jardín y un pabellón techado de ~4.000 ft², por separado o juntos."
      : "Open-air event venue in Miami's Wynwood Arts District. The space is what's rented: ~18,000 sq ft of garden and a ~4,000 sq ft covered pavilion, separately or together.";

  return {
    "@type": "LocalBusiness",
    "@id": ID_NEGOCIO,
    name: VENUE.nombre,
    description: desc,
    url: url("home", lang),
    // El logo dorado sobre blanco, el de la marca (Google: «can help Google better
    // understand which logo you want to show»).
    logo: `${BASE}/evento-nov18/logo-club-wynwood.png`,
    sameAs: PERFILES,
    telephone: VENUE.telefono,
    email: VENUE.email,
    image: FOTOS,
    photo: FOTOS,
    hasMap: MAPA,
    address: direccion(),
    /**
     * El barrio como entidad. «Wynwood Arts District» es una zona con identidad
     * propia en el grafo de Google, y la mayor parte de las búsquedas de este
     * negocio la nombran («event venue wynwood»). Declararla ata el sitio a ella.
     */
    containedInPlace: {
      "@type": "Place",
      name: "Wynwood Arts District",
      address: { "@type": "PostalAddress", addressLocality: "Miami", addressRegion: "FL", addressCountry: "US" },
    },
    areaServed: [
      { "@type": "City", name: "Miami" },
      { "@type": "AdministrativeArea", name: "Miami-Dade County" },
    ],
    currenciesAccepted: "USD",
    knowsLanguage: ["es", "en"],
    // Con cita previa: el horario público del predio es el del OPERADOR, no el
    // nuestro. Declararlo como propio sería un dato falso.
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      description:
        lang === "es"
          ? "Visitas técnicas y eventos con cita previa"
          : "Site visits and events by appointment",
    },
    makesOffer: ESPACIOS.map((e) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: lang === "es" ? `Alquiler — ${e.es}` : `Rental — ${e.en}`,
        description: lang === "es" ? e.resumenEs : e.resumenEn,
      },
    })),
    containsPlace: { "@id": ID_VENUE },
  };
}

export function eventVenue(lang: Idioma) {
  const verificados = FICHA.filter((f) => f.estado === "verificado");
  const es = lang === "es";
  return {
    "@type": "EventVenue",
    "@id": ID_VENUE,
    name: VENUE.nombre,
    url: url("home", lang),
    address: direccion(),
    image: FOTOS,
    photo: FOTOS,
    hasMap: MAPA,
    maximumAttendeeCapacity: 600,
    isAccessibleForFree: false,
    /**
     * `publicAccess: false` no es un detalle: este recinto NO es un local de
     * público al que se entra, es un espacio que se alquila con cita. Decirlo
     * evita que Google lo trate como un sitio con horario de puertas abiertas.
     */
    publicAccess: false,
    /**
     * El aforo sentado no cabe en `maximumAttendeeCapacity`, que es uno solo.
     * Va como propiedad adicional para que la cifra exista de forma legible.
     */
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: es ? "Aforo sentado" : "Seated capacity",
        value: 300,
      },
      {
        "@type": "PropertyValue",
        name: es ? "Aforo de pie" : "Standing capacity",
        value: 600,
      },
    ],
    amenityFeature: verificados.map((f) => ({
      "@type": "LocationFeatureSpecification",
      name: es ? f.es : f.en,
      value: es ? f.valorEs : f.valorEn,
    })),
  };
}

export interface Pregunta {
  q: string;
  a: string;
}

export function faqPage(lang: Idioma, preguntas: Pregunta[]) {
  return {
    "@type": "FAQPage",
    "@id": `${url("faq", lang)}#faq`,
    name:
      lang === "es"
        ? "Preguntas frecuentes sobre Club Wynwood"
        : "Frequently asked questions about Club Wynwood",
    inLanguage: lang === "es" ? "es-US" : "en-US",
    mainEntity: preguntas.map((p) => ({
      "@type": "Question",
      name: p.q,
      acceptedAnswer: { "@type": "Answer", text: p.a },
    })),
  };
}

/**
 * LA PÁGINA COMO ENTIDAD, CON LO QUE SE PUEDE LEER EN VOZ ALTA.
 *
 * `speakable` es la señal que los asistentes de voz y los motores generativos
 * usan para saber qué parte de la página es la respuesta. Aquí apunta a los
 * bloques de respuesta (40-60 palabras, conclusión primero) y a la
 * transcripción del recorrido guiado, que son exactamente las ocho preguntas
 * que hace un productor con su respuesta. Un modelo que quiera citar «qué pasa
 * si llueve en un venue de Wynwood» tiene ahí el párrafo entero, limpio.
 *
 * 5-dic-2026: también en las interiores. Solo la portada y las preguntas se
 * declaraban como página; /en/weddings o /en/the-garden —las que traen
 * solicitudes— llevaban el negocio y las migas, pero nada decía de qué trata
 * esa página ni cuál es su foto. `extra` lleva la descripción y la foto que
 * abre la página, como `ImageObject` con su pie (punto 2.5 del plan).
 */
export function webPage(
  lang: Idioma,
  clave: ClaveRuta,
  nombre: string,
  extra?: { descripcion?: string; imagen?: { src: string; w: number; h: number; pie: string } | null },
) {
  return {
    "@type": "WebPage",
    "@id": `${url(clave, lang)}#webpage`,
    url: url(clave, lang),
    name: nombre,
    ...(extra?.descripcion ? { description: extra.descripcion } : {}),
    ...(extra?.imagen
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            contentUrl: `${BASE}${extra.imagen.src}`,
            width: extra.imagen.w,
            height: extra.imagen.h,
            caption: extra.imagen.pie,
          },
        }
      : {}),
    inLanguage: lang === "es" ? "es-US" : "en-US",
    about: { "@id": ID_VENUE },
    isPartOf: { "@type": "WebSite", "@id": `${BASE}/#sitio`, url: BASE, name: VENUE.nombre },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".respuesta", ".rec-transcripcion-cap"],
    },
  };
}

export function breadcrumb(lang: Idioma, nombre: string, href: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: VENUE.nombre, item: url("home", lang) },
      { "@type": "ListItem", position: 2, name: nombre, item: href },
    ],
  };
}

/** Envuelve varios nodos en un solo @graph: un bloque por página, no cinco. */
export function grafo(...nodos: object[]) {
  return { "@context": "https://schema.org", "@graph": nodos };
}

/**
 * Se exporta para tests: ninguna atracción del operador puede aparecer en el
 * schema. Es el error más caro que podríamos cometer.
 */
export function sinAtraccionesDelOperador(json: string): boolean {
  const s = json.toLowerCase();
  return !NO_INCLUIDO.some((t) => s.includes(t.toLowerCase()));
}
