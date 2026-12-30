import { BASE, BCP47, IDIOMAS, IDIOMA_POR_DEFECTO, type Idioma } from "../i18n";
import { SLUGS } from "./slugs";
import type { Articulo } from "./tipos";
import { revisar } from "./articulos/revisar";
import { alAireLibre } from "./articulos/alAireLibre";
import { nnn } from "./articulos/nnn";
import { nrd1 } from "./articulos/nrd1";
import { licencias } from "./articulos/licencias";
import { calendario } from "./articulos/calendario";
import { popup } from "./articulos/popup";
import { adecuacion } from "./articulos/adecuacion";

/**
 * EL BLOG (30-dic-2026).
 *
 * PUBLICAR ES A MANO. El sitio se compila entero y no tiene programación: para publicar un artículo se cambia su `estado` a
 * "publicado" y se despliega. La `fecha` no publica nada por sí sola.
 *
 * Un borrador no sale en producción de ninguna forma: ni página, ni índice, ni sitemap, ni llms.txt, ni pie. Se ve en local
 * (`npm run dev`) y en las vistas previas de Vercel, con un aviso y en `noindex`.
 */
const TODOS: Articulo[] = [revisar, alAireLibre, nnn, nrd1, licencias, calendario, popup, adecuacion];

const VER_BORRADORES = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

/** Los que existen en este despliegue, del más nuevo al más viejo. */
export const ARTICULOS = TODOS
  .filter((a) => a.estado === "publicado" || VER_BORRADORES)
  .sort((a, b) => b.fecha.localeCompare(a.fecha));

/** El día en que se leyeron las fuentes de estos ocho artículos. */
export const CONSULTADO = "2026-12-30";

export const hrefArticulo = (a: Articulo, lang: Idioma) => `/${lang}/blog/${SLUGS[a.clave][lang]}`;

/** Canonical y hreflang recíprocos, como `alternativas()` de lib/i18n.ts. Sin artículo, los del índice. */
export function alternativasBlog(lang: Idioma, a?: Articulo) {
  const u = (l: Idioma) => `${BASE}${a ? hrefArticulo(a, l) : `/${l}/blog`}`;
  return {
    canonical: u(lang),
    languages: { ...Object.fromEntries(IDIOMAS.map((l) => [BCP47[l], u(l)])), "x-default": u(IDIOMA_POR_DEFECTO) },
  };
}

export function fechaLarga(iso: string, lang: Idioma) {
  return new Intl.DateTimeFormat(BCP47[lang], { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${iso}T00:00:00Z`));
}
