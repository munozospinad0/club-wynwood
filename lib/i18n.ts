/**
 * Rutas por idioma.
 *
 * El sitio anterior servía español e inglés en la MISMA URL con `<span data-l>`
 * y CSS ocultando uno. Para un rastreador eso es una sola página con el
 * contenido duplicado en dos idiomas: no hay hreflang posible, ninguno de los
 * dos posiciona bien, y un modelo que lea el HTML crudo ve las dos versiones
 * pegadas una detrás de otra. Fue el defecto de SEO más grave que encontró la
 * auditoría.
 */

export const IDIOMAS = ["es", "en"] as const;
export type Idioma = (typeof IDIOMAS)[number];
/** Inglés por defecto desde el 7-sep-2026 (Daniel: «inglés predominante»; el público de la pauta es Estados Unidos). El español queda como segunda opción en el selector. */
export const IDIOMA_POR_DEFECTO: Idioma = "en";

/** Código BCP-47 para <html lang> y hreflang. */
export const BCP47: Record<Idioma, string> = { es: "es-US", en: "en-US" };

/**
 * Next genera los tipos de `params` con `lang: string`, no con nuestra unión.
 * Esto lo estrecha en un solo sitio en vez de repartir casts por las rutas —y
 * de paso valida de verdad: un /fr/ que se colara caería al idioma por defecto
 * en vez de romper en tiempo de ejecución.
 */
export function asIdioma(v: string): Idioma {
  return (IDIOMAS as readonly string[]).includes(v)
    ? (v as Idioma)
    : IDIOMA_POR_DEFECTO;
}

/**
 * Base de todas las URLs absolutas: canonical, hreflang, sitemap, JSON-LD.
 *
 * El orden importa. Mientras no exista el dominio propio, apuntar los canonical
 * a clubwynwood.com sería declarar como versión buena una URL que no resuelve:
 * el rastreador la intenta, falla, y puede acabar sin indexar ninguna de las
 * dos. Vercel expone la URL de producción en VERCEL_PROJECT_PRODUCTION_URL, así
 * que el sitio se declara a sí mismo hasta que el dominio esté.
 *
 * Cuando se compre el dominio: basta poner NEXT_PUBLIC_BASE_URL en Vercel.
 */
export const BASE = (() => {
  const explicita = process.env.NEXT_PUBLIC_BASE_URL;
  if (explicita) return explicita.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3200";
})();

/**
 * ¿Se deja indexar este sitio?
 *
 * Daniel: "no pongas el robots aún, yo tengo GoDaddy para el sitio pero aún no
 * lo vamos a mover hasta que tengamos una mejor versión".
 *
 * Tiene razón y es urgente: mientras esto viva en una URL de Vercel, dejar
 * entrar a los rastreadores significa que Google puede indexar el preview como
 * un sitio duplicado del que ya está en línea. Limpiar eso después cuesta
 * semanas de recrawl, y encima los dos se harían competencia.
 *
 * Se ata al MISMO interruptor que el dominio: solo se indexa cuando
 * NEXT_PUBLIC_BASE_URL está puesta, o sea cuando el sitio ya vive en su dominio
 * de verdad. Un solo cambio en Vercel abre las tres cosas a la vez —canonicals
 * correctos, robots abierto y metadata indexable— y no hay forma de abrir una y
 * olvidar las otras.
 */
export const INDEXABLE = Boolean(process.env.NEXT_PUBLIC_BASE_URL);

/**
 * Las rutas se traducen: /es/el-jardin y /en/the-garden.
 * Una URL en inglés que dice "el-jardin" es una señal contradictoria para el
 * rastreador y se lee peor para el visitante.
 */
export const RUTAS = {
  home: { es: "", en: "" },
  jardin: { es: "el-jardin", en: "the-garden" },
  /* Antes /tiki-hut (Daniel, 22-sep: fuera «palapa» y «Tiki Hut»). La vieja
     redirige con 308 desde next.config.ts. La clave interna sigue siendo tikiHut. */
  tikiHut: { es: "el-pabellon", en: "the-pavilion" },
  bodas: { es: "bodas", en: "weddings" },
  corporativo: { es: "eventos-corporativos", en: "corporate-events" },
  produccion: { es: "produccion-y-rodajes", en: "film-and-production" },
  /* Contratos de varios años: edificio, exterior o el predio completo (30-dic-2026). Formulario propio en components/Alquiler.tsx. */
  alquilerLargo: { es: "alquiler-largo-plazo-wynwood", en: "long-term-lease-wynwood" },
  faq: { es: "preguntas-frecuentes", en: "faq" },
  guia: { es: "organizar-un-evento-en-wynwood", en: "hosting-an-event-in-wynwood" },
  quinces: { es: "quinceaneras", en: "quinceaneras" },
  aforos: { es: "aforo-y-montajes", en: "capacity-and-layouts" },
  popups: { es: "pop-ups-y-mercados", en: "pop-ups-and-markets" },
  graduaciones: { es: "graduaciones", en: "graduations" },
  pequenos: { es: "eventos-pequenos", en: "small-events" },
  artbasel: { es: "art-basel-y-miami-art-week", en: "art-basel-and-miami-art-week" },
  finDeAno: { es: "fiesta-de-fin-de-ano-de-empresa", en: "company-holiday-party" },
  barrio: { es: "por-que-wynwood", en: "why-wynwood" },
  offsite: { es: "offsite-de-empresa", en: "corporate-offsite" },
  cumpleanosAdultos: { es: "fiesta-de-cumpleanos-para-adultos", en: "adult-birthday-party-venue" },
  bodasIntimas: { es: "bodas-pequenas", en: "small-weddings" },
  showers: { es: "bridal-shower-y-baby-shower", en: "bridal-shower-venue" },
  finDeSemanaBoda: { es: "cena-de-ensayo", en: "rehearsal-dinner-venue" },
  salonVsJardin: { es: "salon-de-fiestas-miami", en: "party-hall-rental-miami" },
  sweet16: { es: "sweet-sixteen", en: "sweet-16-venue" },
  swimWeek: { es: "desfiles-de-moda-y-miami-swim-week", en: "runway-shows-and-miami-swim-week" },
  /* Servicio legal de Law Offices of Sandra Clavijo, no del venue. Vive en
     este dominio porque ya vivía en el sitio anterior; no entra en la
     navegación y su formulario va al CRM de la firma. Ver components/Residencia.tsx. */
  residencia: { es: "residencia-permanente", en: "permanent-residency" },
} as const;

export type ClaveRuta = keyof typeof RUTAS;

/** URL absoluta de una página en un idioma. */
export function url(clave: ClaveRuta, lang: Idioma): string {
  const seg = RUTAS[clave][lang];
  return seg ? `${BASE}/${lang}/${seg}` : `${BASE}/${lang}`;
}

/** Ruta relativa, para los <Link> internos. */
export function href(clave: ClaveRuta, lang: Idioma): string {
  const seg = RUTAS[clave][lang];
  return seg ? `/${lang}/${seg}` : `/${lang}`;
}

/**
 * Bloque de alternativas para el `metadata` de cada página.
 * Google exige que las declaraciones sean RECÍPROCAS: si /es/ apunta a /en/,
 * /en/ tiene que apuntar de vuelta. Generarlo desde una función lo garantiza;
 * escribirlo a mano es donde se rompe siempre.
 */
export function alternativas(clave: ClaveRuta, lang: Idioma = IDIOMA_POR_DEFECTO) {
  const languages: Record<string, string> = {};
  for (const l of IDIOMAS) languages[BCP47[l]] = url(clave, l);
  languages["x-default"] = url(clave, IDIOMA_POR_DEFECTO);

  /**
   * LA CANÓNICA ES LA DE ESTA PÁGINA, NO LA DEL IDIOMA POR DEFECTO.
   *
   * Antes esta función no recibía el idioma y devolvía siempre la URL en
   * español. O sea que **las diecisiete páginas en inglés se declaraban a sí
   * mismas copia de su gemela española**: le estaban pidiendo a Google que no
   * las indexara.
   *
   * Y de paso anulaba el hreflang entero, porque Google exige que cada versión
   * se autorreferencie antes de aceptar el grupo de alternativas. Es decir: el
   * trabajo de traducir el sitio no habría servido de nada.
   *
   * Está dormido mientras el sitio siga en `noindex`. Se despierta entero el día
   * que se mueva el dominio, que es justo cuando nadie lo estaría mirando.
   */
  return { canonical: url(clave, lang), languages };
}

/** Todas las páginas de todos los idiomas. Lo usan sitemap y llms.txt. */
export function todasLasRutas(): Array<{ clave: ClaveRuta; lang: Idioma; url: string }> {
  const out: Array<{ clave: ClaveRuta; lang: Idioma; url: string }> = [];
  for (const clave of Object.keys(RUTAS) as ClaveRuta[]) {
    for (const lang of IDIOMAS) out.push({ clave, lang, url: url(clave, lang) });
  }
  return out;
}
