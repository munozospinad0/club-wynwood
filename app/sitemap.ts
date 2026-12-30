import type { MetadataRoute } from "next";
import { execSync } from "node:child_process";
import { BASE, BCP47, IDIOMAS, IDIOMA_POR_DEFECTO, RUTAS, todasLasRutas, url, type ClaveRuta, type Idioma } from "@/lib/i18n";
import { pagina } from "@/lib/contenido";
import { foto, PORTADA } from "@/lib/fotos";
import { fotoFaq, heroeDe } from "@/lib/fotosPagina";
import { ARTICULOS, alternativasBlog } from "@/lib/blog";

/**
 * Sitemap con alternativas por idioma.
 *
 * El sitemap anterior tenía dos problemas que marcó la auditoría:
 *   - <priority> en las 7 URLs. Google lo ignora desde hace años.
 *   - ningún <lastmod>. Eso sí lo lee.
 *
 * Aquí además cada URL declara sus alternativas de idioma, que es la forma que
 * Google recomienda para sitios multi-idioma: más fiable que meter hreflang solo
 * en el <head>, porque el sitemap se procesa aunque la página no se re-rastree.
 *
 * lastmod sale del commit, no de Date.now(): una fecha que cambia en cada build
 * sin que cambie el contenido es exactamente el patrón de "toques programados"
 * que Google aprendió a descontar.
 *
 * 5-dic-2026: aquí se leía `VERCEL_GIT_COMMIT_DATE`, una variable que Vercel no
 * define (su lista de variables de sistema trae el SHA, el mensaje y el autor del
 * commit, no la fecha). Medido en producción: las 50 URLs decían 2026-08-14, la
 * fecha de respaldo, cuatro meses después. Ahora la fecha se le pide a git en la
 * compilación; si git no está, queda la de respaldo, que hay que subir a mano.
 */
function fechaDelCommit(): string | undefined {
  try {
    return execSync("git log -1 --format=%cI", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || undefined;
  } catch {
    return undefined;
  }
}
const LASTMOD = new Date(process.env.FECHA_BUILD ?? fechaDelCommit() ?? "2026-12-05");

/**
 * La foto que abre cada página, para el sitemap de imágenes: es la misma que ve
 * el visitante (lib/fotosPagina.ts), así que ninguna lleva marcas ajenas.
 */
function imagenDe(clave: ClaveRuta, lang: Idioma): string[] | undefined {
  const p = pagina(clave);
  const src =
    clave === "home" ? foto(PORTADA).src
    : clave === "faq" ? fotoFaq(lang).src
    : p ? heroeDe(clave, p.foto, lang)?.src ?? p.foto.src
    : undefined;
  return src ? [`${BASE}${src}`] : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paginas: MetadataRoute.Sitemap = todasLasRutas().map(({ clave, lang, url: loc }) => ({
    url: loc,
    lastModified: LASTMOD,
    changeFrequency: clave === "home" ? ("weekly" as const) : ("monthly" as const),
    alternates: {
      languages: {
        ...Object.fromEntries(
          IDIOMAS.map((l) => [BCP47[l], url(clave as ClaveRuta, l)])
        ),
        // El mismo x-default que declara el <head> de cada página (lib/i18n.ts).
        "x-default": url(clave as ClaveRuta, IDIOMA_POR_DEFECTO),
      },
    },
    images: imagenDe(clave as ClaveRuta, lang),
  }));

  // El blog: solo lo publicado, nunca un borrador (tampoco en las vistas previas).
  const publicados = ARTICULOS.filter((a) => a.estado === "publicado");
  const blog: MetadataRoute.Sitemap = IDIOMAS.flatMap((lang) => [
    ...(publicados.length ? [{ url: alternativasBlog(lang).canonical, lastModified: publicados[0].fecha, alternates: { languages: alternativasBlog(lang).languages } }] : []),
    ...publicados.map((a) => ({
      url: alternativasBlog(lang, a).canonical,
      lastModified: a.fecha,
      alternates: { languages: alternativasBlog(lang, a).languages },
      images: [`${BASE}${foto(a.foto).src}`],
    })),
  ]);
  return [...paginas, ...blog];
}

/** Se exporta para que un test pueda comprobar que salen 7 x 2 = 14 URLs. */
export const TOTAL_URLS = Object.keys(RUTAS).length * IDIOMAS.length;
