import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Flecha } from "@/components/Iconos";
import TarjetasBlog from "@/components/TarjetasBlog";
import { ROTULO_VISUALIZACION, foto } from "@/lib/fotos";
import { BASE, BCP47, IDIOMAS, asIdioma, href, type Idioma } from "@/lib/i18n";
import { pagina } from "@/lib/contenido";
import { ARTICULOS, CONSULTADO, alternativasBlog, fechaLarga, hrefArticulo } from "@/lib/blog";
import { SLUGS } from "@/lib/blog/slugs";
import { breadcrumb, grafo, localBusiness } from "@/lib/schema";
import "@/app/interior.css";
import "@/app/blog.css";

type Props = { params: Promise<{ lang: string; slug: string }> };

// Solo los artículos de este despliegue: en producción un borrador es 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return IDIOMAS.flatMap((lang) => ARTICULOS.map((a) => ({ lang, slug: SLUGS[a.clave][lang] })));
}

const buscar = (lang: Idioma, slug: string) => ARTICULOS.find((a) => SLUGS[a.clave][lang] === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l0, slug } = await params;
  const lang = asIdioma(l0);
  const a = buscar(lang, slug);
  if (!a) return {};
  const alternates = alternativasBlog(lang, a);
  return {
    title: a.title[lang],
    description: a.description[lang],
    alternates,
    ...(a.estado === "borrador" ? { robots: { index: false, follow: false } } : {}),
    openGraph: { type: "article", siteName: "Club Wynwood", locale: BCP47[lang], url: alternates.canonical, publishedTime: a.fecha, images: [{ url: foto(a.foto).src }] },
  };
}

/** `[1]` pasa a ser un enlace a la fuente 1. */
function ConFuentes({ texto, lang }: { texto: string; lang: Idioma }) {
  return texto.split(/ ?\[(\d+)\]/).map((t, i) => i % 2
    ? <sup key={i}><a href={`#fuente-${t}`} aria-label={`${lang === "es" ? "Fuente" : "Source"} ${t}`}>{t}</a></sup>
    : <Fragment key={i}>{t}</Fragment>);
}

export default async function PaginaArticulo({ params }: Props) {
  const { lang: l0, slug } = await params;
  const lang = asIdioma(l0);
  const es = lang === "es";
  const a = buscar(lang, slug);
  if (!a) notFound();

  const f = foto(a.foto);
  const canonical = `${BASE}${hrefArticulo(a, lang)}`;
  const migas = breadcrumb(lang, "Blog", `${BASE}/${lang}/blog`);
  migas.itemListElement.push({ "@type": "ListItem", position: 3, name: a.h1[lang], item: canonical });
  const negocio = localBusiness(lang);
  const ld = grafo(negocio, migas, {
    "@type": "BlogPosting",
    "@id": `${canonical}#articulo`,
    mainEntityOfPage: canonical,
    headline: a.h1[lang],
    description: a.description[lang],
    image: `${BASE}${f.src}`,
    datePublished: a.fecha,
    dateModified: a.fecha,
    inLanguage: BCP47[lang],
    author: { "@id": negocio["@id"] },
    publisher: { "@id": negocio["@id"] },
    citation: a.fuentes.map((x) => x.url),
  });
  const otros = [...ARTICULOS.filter((x) => x !== a && x.tema === a.tema), ...ARTICULOS.filter((x) => x.tema !== a.tema)].slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article>
        <header className="reja bl-cab">
          {a.estado === "borrador" && <p className="bl-aviso">{es ? "Borrador: no está publicado y no se ve en producción." : "Draft: not published, not visible in production."}</p>}
          <nav aria-label={es ? "Migas de pan" : "Breadcrumb"} className="ojo int-migas">
            <a href={href("home", lang)}>Club Wynwood</a> <span aria-hidden>/</span> <a href={`/${lang}/blog`}>Blog</a>
          </nav>
          <h1>{a.h1[lang]}</h1>
          <p className="bl-meta">Club Wynwood · <time dateTime={a.fecha}>{fechaLarga(a.fecha, lang)}</time></p>
          <p className="respuesta">{a.respuesta[lang]}</p>
        </header>
        <div className="reja">
          <figure className="int-foto bl-foto">
            <div className="int-marco"><Image src={f.src} alt={f.alt[lang]} fill quality={70} priority sizes="(min-width: 1048px) 1000px, 100vw" style={{ objectFit: "cover", objectPosition: f.encuadre }} /></div>
            <figcaption className="int-pie">{f.alt[lang]}{f.tipo === "visualizacion" && `. ${ROTULO_VISUALIZACION[lang]}`}{f.montaje && (es ? ". Montaje de una producción anterior" : ". Set up by a previous production")}.</figcaption>
          </figure>
          <div className="bl-texto">
            {a.secciones.map((s) => (
              <section key={s.titulo.en}>
                <h2>{s.titulo[lang]}</h2>
                {s.parrafos[lang].map((p) => <p key={p}><ConFuentes texto={p} lang={lang} /></p>)}
                {s.lista && <ul>{s.lista[lang].map((x) => <li key={x}><ConFuentes texto={x} lang={lang} /></li>)}</ul>}
              </section>
            ))}
            <p className="int-enlaces">
              {a.enlaces.map((c) => <a key={c} href={href(c, lang)}>{c === "faq" ? (es ? "Preguntas frecuentes" : "Frequently asked questions") : pagina(c)?.h1[lang]}</a>)}
            </p>
            {a.tema === "alquiler" && (
              <p><a className="boton" href={`${href("alquilerLargo", lang)}#disponibilidad`}>{es ? "Preguntar por el predio" : "Ask about the property"}<Flecha /></a></p>
            )}
            {a.tema === "temporada" && (
              <p><a className="boton" href={`${href("home", lang)}#disponibilidad`}>{es ? "Consultar mi fecha" : "Check my date"}<Flecha /></a></p>
            )}
            <aside className="bl-fuentes">
              <h2>{es ? "Fuentes" : "Sources"}</h2>
              <ol>{a.fuentes.map((x, i) => <li key={x.url} id={`fuente-${i + 1}`}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.nombre}</a></li>)}</ol>
              <p>
                {es ? `Consultadas el ${fechaLarga(CONSULTADO, lang)}. ` : `Accessed ${fechaLarga(CONSULTADO, lang)}. `}
                {es
                  ? "Información general, no asesoría legal ni fiscal. Las normas cambian: confirma la versión vigente con la autoridad o con un profesional."
                  : "General information, not legal or tax advice. Rules change: confirm the current version with the agency or a professional."}
              </p>
            </aside>
          </div>
        </div>
      </article>
      {otros.length > 0 && (
        <section className="reja">
          <h2 className="int-seguir-t">{es ? "Sigue leyendo" : "Keep reading"}</h2>
          <TarjetasBlog articulos={otros} lang={lang} nivel="h3" />
        </section>
      )}
    </>
  );
}
