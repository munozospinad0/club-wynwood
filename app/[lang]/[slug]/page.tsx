import { Flecha } from "@/components/Iconos";
import type { Metadata } from "next";
import Image from "next/image";
import Cierre from "@/components/Cierre";
import { notFound } from "next/navigation";
import {
  BCP47, IDIOMAS, RUTAS, alternativas, asIdioma, href, url,
  type ClaveRuta, type Idioma,
} from "@/lib/i18n";
import { PAGINAS, FAQ, pagina, type Bloque, type Pagina } from "@/lib/contenido";
import { ENTORNO } from "@/lib/venue";
import { grafo, breadcrumb, faqPage, localBusiness, eventVenue, webPage } from "@/lib/schema";
import Calculadora from "@/components/Calculadora";
import Residencia from "@/components/Residencia";
import { CierreAlquiler, LecturasAlquiler, UsosPosibles } from "@/components/Alquiler";
import { ESCENA_DE, fotoEntorno, fotoFaq, fotoGrupoFaq, fotosDeBloques, heroeDe, miniaturaDe, type Escena, type FotoPagina } from "@/lib/fotosPagina";
import "@/app/portada.css";
import "@/app/interior.css";

/**
 * Una sola ruta dinámica para las seis páginas interiores.
 *
 * Seis archivos casi idénticos es donde se cuela la deriva: en el sitio anterior
 * cada página repetía el markup y bastó un cambio para que dejaran de parecerse.
 * Aquí el contenido vive en lib/contenido.ts y la plantilla es una.
 */

/** Mapea un segmento de URL a su clave, en el idioma que toque. */
function claveDeSegmento(lang: Idioma, slug: string): ClaveRuta | undefined {
  return (Object.keys(RUTAS) as ClaveRuta[]).find(
    (k) => RUTAS[k][lang] === slug && k !== "home"
  );
}

export function generateStaticParams() {
  const out: Array<{ lang: string; slug: string }> = [];
  for (const lang of IDIOMAS) {
    for (const k of Object.keys(RUTAS) as ClaveRuta[]) {
      if (k === "home") continue;
      out.push({ lang, slug: RUTAS[k][lang] });
    }
  }
  return out;
}

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string; slug: string }> }
): Promise<Metadata> {
  const { lang: l0, slug } = await params;
  const lang = asIdioma(l0);
  const clave = claveDeSegmento(lang, slug);
  if (!clave) return {};

  /**
   * 5-dic-2026: el `openGraph` de una página REEMPLAZA al del layout, no se
   * mezcla con él. Medido en producción: las interiores salían sin og:type,
   * og:site_name ni og:locale (solo título, descripción e imagen), y ninguna
   * página declaraba og:url. Aquí se repiten los del layout y se añade la URL.
   */
  const og = (c: ClaveRuta) => ({
    type: "website" as const,
    siteName: "Club Wynwood",
    locale: BCP47[lang],
    url: url(c, lang),
  });

  if (clave === "faq") {
    return {
      // El título decía solo «Frequently asked questions»: no nombraba ni una de las preguntas que se buscan.
      title: lang === "es"
        ? "Preguntas frecuentes: aforo, lluvia y catering"
        : "FAQ: capacity, rain plan, catering and liquor license",
      description: lang === "es"
        ? "Preguntas frecuentes de Club Wynwood: qué incluye el alquiler, cuánta gente cabe, plan de lluvia, catering y barra, estacionamiento, carga y cómo se cotiza."
        : "Club Wynwood FAQ: what the rental includes, how many people fit, the rain plan, catering and bar, parking, load-in, the liquor license and how quotes work.",
      alternates: alternativas("faq", lang),
      // Sin `images`, un openGraph propio deja la página sin og:image (comprobado en la compilación): la foto que abre la página.
      openGraph: { ...og("faq"), images: [{ url: fotoFaq(lang).src }] },
    };
  }

  if (clave === "residencia") {
    return {
      title: lang === "es"
        ? "Residencia permanente en EE. UU. — EB-5 Direct"
        : "Permanent residency in the U.S. — EB-5 Direct",
      description: lang === "es"
        ? "Law Offices of Sandra Clavijo, firma de abogados de inmigración en Miami: residencia por inversión EB-5 Direct. Independiente del alquiler del venue."
        : "A service of Law Offices of Sandra Clavijo, a Miami immigration law firm: EB-5 Direct residency-by-investment counsel. Independent from the venue rental.",
      alternates: alternativas("residencia", lang),
    };
  }

  const p = pagina(clave);
  if (!p) return {};
  return {
    title: p.title[lang].split(" | ")[0],
    description: p.description[lang],
    alternates: alternativas(clave, lang),
    // La misma foto que abre la página: dos de las de contenido.ts llevan el parche del logo borrado.
    openGraph: { ...og(clave), images: [{ url: heroeDe(clave, p.foto, lang)?.src ?? p.foto.src }] },
  };
}

export default async function PaginaInterior(
  { params }: { params: Promise<{ lang: string; slug: string }> }
) {
  const { lang: l0, slug } = await params;
  const lang = asIdioma(l0);
  const es = lang === "es";
  const clave = claveDeSegmento(lang, slug);
  if (!clave) notFound();

  // ---------------------------------------------------------------- FAQ
  if (clave === "faq") {
    const preguntas = FAQ.map((f) => ({ q: f.q[lang], a: f.a[lang] }));
    const heroeFaq = fotoFaq(lang);
    // El negocio y el venue van en cada página del venue, no en el layout: así
    // la de residencia permanente, que es otro negocio, no los hereda.
    const ld = grafo(
      localBusiness(lang),
      eventVenue(lang),
      webPage(lang, "faq", es ? "Preguntas frecuentes sobre Club Wynwood" : "Frequently asked questions about Club Wynwood"),
      breadcrumb(lang, es ? "Preguntas frecuentes" : "FAQ", url("faq", lang)),
      faqPage(lang, preguntas)
    );
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <Portada
          lang={lang}
          miga={es ? "Preguntas frecuentes" : "FAQ"}
          ojo={es ? "Preguntas frecuentes" : "Frequently asked questions"}
          titular={es ? "Lo que casi todos preguntan." : "The questions everyone asks."}
          foto={heroeFaq}
          texto={es
            ? "Lo que todavía no está medido lo dice así, y se revisa contigo en la visita."
            : "Anything not yet measured says so, and we go over it with you at the site visit."}
        />
        {GRUPOS_FAQ.map((g) => {
          const foto = fotoGrupoFaq(g.clave, lang);
          return (
            <section key={g.clave} className="faq-grupo">
              <div className="reja faq-rejilla">
                <div className="faq-lado">
                  <h2>{g[lang]}</h2>
                  <Marco foto={foto} sizes="(min-width: 900px) 34vw, 1px" />
                </div>
                <div className="du-lista">
                  {FAQ.filter((f) => g.preguntas.test(f.q.es)).map((f, i) => (
                    <details key={f.q.es} className="du plegado" open={i === 0}>
                      <summary><h3>{f.q[lang]}</h3></summary>
                      <p>{f.a[lang]}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
        {/* El cierre también aquí. Preguntas frecuentes está en el feed de
            páginas de Google Ads, así que es una de las que puede recibir un
            clic pagado, y hasta hoy terminaba en trece enlaces y nada más: sin
            formulario, sin ancla `disponibilidad` y, por tanto, sin la barra
            fija del móvil. Alguien que llega buscando «¿puedo traer mi
            catering?», lee que sí y no encuentra dónde pedir la fecha. */}
        <Cierre lang={lang} />
        <Seguir lang={lang} actual={clave} />
      </>
    );
  }

  // ------------------------------------------------- servicio legal aparte
  // No es una página del venue y no usa su plantilla: ni foto, ni cifras, ni
  // el cierre que ofrece disponibilidad. Ver components/Residencia.tsx.
  if (clave === "residencia") {
    const ld = grafo(
      breadcrumb(lang, es ? "Residencia permanente" : "Permanent residency", url("residencia", lang))
    );
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <div className="reja" style={{ paddingBlock: "56px 0" }}>
          <Migas lang={lang} nombre={es ? "Residencia permanente" : "Permanent residency"} />
        </div>
        <Residencia lang={lang} />
      </>
    );
  }

  // ------------------------------------------------------- páginas normales
  const p = pagina(clave);
  if (!p) notFound();

  const heroe = heroeDe(clave, p.foto, lang);
  const ld = grafo(
    localBusiness(lang),
    eventVenue(lang),
    webPage(lang, clave, p.title[lang].split(" | ")[0], { descripcion: p.description[lang], imagen: heroe }),
    breadcrumb(lang, p.h1[lang], url(clave, lang))
  );
  const fotos = fotosDeBloques(clave, lang);
  const conFoto = p.bloques.slice(0, fotos.length);
  const preguntas = p.bloques.filter((b) => b.aqui);
  const resto = p.bloques.slice(fotos.length).filter((b) => !b.aqui);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      {/* ─── EL ORDEN DE UNA INTERIOR (24-dic-2026) ─────────────────────────
          portada (de qué va, por qué, cifras, pedir) → la respuesta → herramienta, si hay → tres bloques con foto →
          la maqueta 3D → resto → entorno → pedir → relacionado

          Antes las 24 eran la misma plantilla: titular de una palabra, tres filas foto/texto iguales y las cifras al
          final. Ahora el primer pantallazo ya responde, y los párrafos largos van plegados debajo de su idea. */}
      <Portada lang={lang} miga={p.h1[lang]} ojo={p.ojo[lang]} titular={p.titular[lang]} foto={heroe} cifras={p.cifras}
        cta={clave === "alquilerLargo" ? (es ? "Pedir condiciones" : "Request lease terms") : undefined} />

      {/* Bloque de respuesta citable: 40-60 palabras, conclusión primero. */}
      <div className="reja int-lede"><p className="respuesta">{p.respuesta[lang]}</p></div>

      {/* La calculadora solo en /aforo-y-montajes/, y lo primero: es a lo que se viene. */}
      {clave === "aforos" && (
        <section className="reja int-herramienta">
          <h2>{es ? "Calcula tu espacio" : "Calculate your space"}</h2>
          <Calculadora lang={lang} />
          <p className="int-nota">
            {es
              ? "Los ratios son estándares de planificación de eventos, y el resultado nunca supera el aforo declarado del inmueble: si la aritmética da más de lo que el venue admite, la calculadora lo dice."
              : "The ratios are standard event-planning figures, and the result never goes above the venue's stated capacity: if the math allows more guests than the venue holds, the calculator tells you."}
          </p>
        </section>
      )}

      {clave === "salonVsJardin" && <Comparacion lang={lang} />}

      {preguntas.length > 0 && (
        <section className="reja">
          <ol className="int-preguntas">
            {preguntas.map((b) => (
              <li key={b.titulo.es}>
                <div>
                  <h2>{b.titulo[lang]}</h2>
                  <p>{b.cuerpo[lang]}</p>
                </div>
                <p className="int-aqui"><b>{es ? "En Club Wynwood" : "At Club Wynwood"}</b>{b.aqui![lang]}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {conFoto.length > 0 && (
        <section className="reja int-bloques">
          {conFoto.map((b, i) => (
            <article key={b.titulo.es} className={i === 0 ? "int-ancho" : "int-mitad"}>
              <Marco foto={fotos[i]} sizes={i === 0 ? "(min-width: 1280px) 1216px, 100vw" : "(min-width: 1280px) 590px, (min-width: 900px) 48vw, 100vw"} />
              <Texto b={b} lang={lang} />
            </article>
          ))}
        </section>
      )}

      {clave === "alquilerLargo" && <UsosPosibles lang={lang} />}

      <Recorrido lang={lang} escena={ESCENA_DE[clave] ?? "jardin"} />

      {resto.length > 0 && (
        <section className="reja int-resto">
          {resto.map((b) => <article key={b.titulo.es}><Texto b={b} lang={lang} /></article>)}
        </section>
      )}

      {/* El entorno en cifras, solo donde alguien lo está buscando. Ver ENTORNO. */}
      {CON_ENTORNO.has(clave) && <Entorno lang={lang} foto={fotoEntorno([heroe?.id, ...fotos.map((f) => f.id)], lang)} />}

      {/* El cierre va ANTES de «Relacionado». Quien acaba de leer la página
          está en su punto de más intención: ofrecerle primero más lectura y
          después el formulario es pedirle que se enfríe antes de escribir. */}
      {clave === "alquilerLargo"
        ? <><LecturasAlquiler lang={lang} /><CierreAlquiler lang={lang} /></>
        : <Cierre lang={lang} tema={TEMA[clave]?.[lang]} tipo={TIPO[clave]} />}

      <Seguir lang={lang} actual={clave} />
    </>
  );
}

/** Las preguntas, repartidas por lo que preocupa: se busca una, no se leen dieciséis. */
const GRUPOS_FAQ: Array<{ clave: "reservar" | "lugar" | "evento"; es: string; en: string; preguntas: RegExp }> = [
  { clave: "reservar", es: "Reservar", en: "Booking", preguntas: /cuesta|incluye|reservar|oficina/i },
  { clave: "lugar", es: "El lugar", en: "The venue", preguntas: /gente cabe|separado|tipos de evento|cerrado|dónde queda/i },
  { clave: "evento", es: "El día del evento", en: "On the day", preguntas: /llueve|catering|qué hora|potencia|proveedores|licor/i },
];

/** Una foto en su marco, con el pie que dice qué se ve (y si el montaje era de otra producción). */
function Marco({ foto, sizes }: { foto: FotoPagina; sizes: string }) {
  return (
    <figure className="int-foto">
      <div className="int-marco">
        <Image src={foto.src} alt={foto.alt} fill quality={70} sizes={sizes} style={{ objectFit: "cover", objectPosition: foto.encuadre }} />
      </div>
      <figcaption className="int-pie">{foto.pie}</figcaption>
    </figure>
  );
}

/** Título, idea y, plegado, el detalle completo. Sin `corto` el cuerpo ya es breve y se ve entero. */
function Texto({ b, lang }: { b: Bloque; lang: Idioma }) {
  return (
    <div className="int-texto">
      <h2>{b.titulo[lang]}</h2>
      <p>{(b.corto ?? b.cuerpo)[lang]}</p>
      {b.corto && (
        <details className="plegado int-mas">
          <summary>{lang === "es" ? "El detalle completo" : "The full detail"}</summary>
          <p>{b.cuerpo[lang]}</p>
        </details>
      )}
      <Enlaces lang={lang} claves={b.enlaces} />
    </div>
  );
}

/**
 * EL PRIMER PANTALLAZO: de qué va, por qué aquí, cuánto cabe y los dos caminos (pedir fecha o verlo en 3D).
 * El `h1` lleva las dos cosas, el tema que se busca y el titular.
 */
function Portada({ lang, miga, ojo, titular, foto, cifras, texto, cta }: {
  lang: Idioma; miga: string; ojo: string; titular: string; foto: FotoPagina | null; cifras?: Pagina["cifras"]; texto?: string;
  /** El botón principal, donde lo que se pide no es una fecha (alquiler a largo plazo). */
  cta?: string;
}) {
  const es = lang === "es";
  return (
    <header className="noche int-portada">
      <div className="reja int-portada-in">
        <Migas lang={lang} nombre={miga} />
        {/* Una frase por línea: «Cásate entre palmeras. / Si llueve, hay techo.» */}
        <h1><small>{ojo}</small> {titular.split(/(?<=\.) /).map((f) => <span key={f}>{f} </span>)}</h1>
        {texto && <p className="int-portada-p">{texto}</p>}
        {/* 24-sep: la primera solicitud real entró por una página así (/en/company-holiday-party) y tuvo que bajar
            cuatro pantallas para encontrar dónde pedir fecha. El botón va donde ya decidió leer. */}
        <div className="int-acciones">
          <a href="#disponibilidad" className="boton boton-claro">{cta ?? (es ? "Consultar mi fecha" : "Check my date")}<Flecha /></a>
          <a href={`/${lang}/tour`} className="boton boton-hueco">{es ? "Verlo en 3D" : "See it in 3D"}</a>
        </div>
      </div>
      {foto && (
        <figure className="int-heroe">
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            quality={70}
            priority
            // En el teléfono se pide la de 640 px y no la de 1080: es lo último grande que se pinta y a estas páginas llegan los
            // anuncios. Medido el 24-dic (4G lento, CPU 4x): a 100vw tardaba 3,1 s.
            sizes="(min-width: 900px) 58vw, 55vw"
            style={{ objectFit: "cover", objectPosition: foto.encuadre }}
          />
          <figcaption>{foto.pie}</figcaption>
        </figure>
      )}
      {cifras && (
        <dl className="reja int-cifras">
          {cifras.map((c) => (
            <div key={c.etiqueta.es}>
              <dt>{c.etiqueta[lang]}</dt>
              <dd>{typeof c.valor === "string" ? c.valor : c.valor[lang]}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

/** La puerta al recorrido 3D, con la escena de la maqueta que contesta la duda de esa página. */
const ESCENAS: Record<Escena, { es: string; en: string }> = {
  jardin: { es: "Camina el jardín sin salir de casa.", en: "Walk the garden from home." },
  pabellon: { es: "Levanta el techo y mira las mesas.", en: "Lift the roof and see the tables." },
  lluvia: { es: "Haz que llueva y mira qué pasa.", en: "Make it rain and see what happens." },
  montaje: { es: "Mira por dónde entra tu camión.", en: "See where your truck pulls in." },
  noche: { es: "Míralo de noche, con escenario y gente.", en: "See it at night, with a stage and a crowd." },
};

function Recorrido({ lang, escena }: { lang: Idioma; escena: Escena }) {
  const es = lang === "es";
  return (
    <section className={`noche int-3d int-3d--${escena}`}>
      <Image src={`/maqueta/fijas/${escena}.webp`} alt="" fill quality={70} sizes="100vw" style={{ objectFit: "cover" }} />
      <div className="reja">
        <h2>{ESCENAS[escena][lang]}</h2>
        <p>{es ? "Una maqueta 3D del predio en siete escenas, con las fotos reales al lado." : "A 3D model of the property in seven scenes, with the real photos alongside."}</p>
        <a href={`/${lang}/tour`} className="boton boton-claro">{es ? "Abrir el recorrido 3D" : "Open the 3D tour"}<Flecha /></a>
      </div>
    </section>
  );
}

/** Salón o jardín, punto por punto. Todo sale de los textos de la página; el salón se describe como lo habitual, no como una regla. */
const COMPARACION: Array<Record<Idioma, [string, string, string]>> = [
  { es: ["Clima", "Paredes y aire acondicionado", "Al aire libre, con ~4.000 ft² techados"], en: ["Climate", "Walls and air conditioning", "Open air, with ~4,000 sq ft covered"] },
  { es: ["Comida", "Suele venir de la casa", "Tu catering, el que elijas"], en: ["Food", "Usually comes from the house", "Your own caterer"] },
  { es: ["Entradas", "Suelen compartirse con la carga", "Dos calles: invitados y carga"], en: ["Entrances", "Often shared with load-in", "Two streets: guests and freight"] },
  { es: ["Barra", "Pregunta de quién es la licencia", "Licencia de licor propia"], en: ["Bar", "Ask who holds the license", "The venue's own liquor license"] },
  { es: ["Decoración", "Convive con la del salón", "Llega vacío: la pones tú"], en: ["Decor", "Has to live with the hall's own", "Comes empty: it's all yours"] },
  { es: ["Precio", "Suele ser cerrado por persona", "Según espacio, horas y día"], en: ["Price", "Usually a flat rate per person", "Based on space, hours and date"] },
];

function Comparacion({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  return (
    <section className="reja">
      <table className="int-tabla">
        <thead><tr><td /><th scope="col">{es ? "Un salón" : "A banquet hall"}</th><th scope="col">Club Wynwood</th></tr></thead>
        <tbody>
          {COMPARACION.map((f) => { const [tema, salon, aqui] = f[lang]; return (
            <tr key={tema}><th scope="row">{tema}</th><td>{salon}</td><td>{aqui}</td></tr>
          ); })}
        </tbody>
      </table>
    </section>
  );
}

/**
 * DÓNDE APARECE EL ENTORNO EN CIFRAS.
 *
 * En cinco páginas y no en las catorce, porque el dato solo sirve a quien está
 * decidiendo *dónde*: una marca que evalúa una activación, un pop-up que
 * necesita saber quién pasa por delante, una productora que justifica la
 * localización, quien monta durante Art Basel y quien llega leyendo sobre el
 * barrio. A la novia que busca sitio para su boda, «465 millones de gasto en
 * comida y bebida» no le dice nada y le alarga la página.
 */
const CON_ENTORNO = new Set<ClaveRuta>(["alquilerLargo", "corporativo", "swimWeek", "offsite", "popups", "produccion", "artbasel", "barrio"]);

/**
 * El barrio en números, con la fuente a la vista.
 *
 * Se cita a Newmark en el pie y no se disimula: son las cifras de la ficha
 * comercial del inmueble, no un estudio propio, y el sitio distingue lo propio
 * de lo ajeno en todas partes. Decir de quién son las hace más creíbles, no
 * menos — quien las va a usar en una presentación necesita saber a quién citar.
 */
function Entorno({ lang, foto }: { lang: Idioma; foto: FotoPagina }) {
  const es = lang === "es";
  return (
    <section className="reja int-entorno">
      {/* El predio señalado sobre su manzana: las cifras dicen quién hay alrededor, la foto dónde. */}
      <Marco foto={foto} sizes="(min-width: 1280px) 440px, (min-width: 900px) 34vw, 100vw" />
      <div>
        <h2>{es ? "Quién vive y gasta alrededor." : "Who lives and spends nearby."}</h2>
        <p>
          {/* «área inmediata» decía más de lo que dice la fuente: el flyer da un radio de 2 millas. */}
          {es
            ? "Las cifras de un radio de 2 millas alrededor del predio, las mismas con las que se comercializa el inmueble."
            : "Figures for a 2-mile radius around the venue, the same ones used to market the property."}
        </p>
        <dl className="int-entorno-cifras">
          {ENTORNO.datos.map((d) => (
            <div key={d.clave}>
              <dt>{es ? d.es : d.en}</dt>
              <dd>{es ? d.valorEs : d.valorEn}</dd>
            </div>
          ))}
        </dl>
        <p className="int-nota">{es ? "Fuente: " : "Source: "}{es ? ENTORNO.fuente : ENTORNO.fuenteEn}.</p>
      </div>
    </section>
  );
}

/**
 * Los enlaces de un bloque a las páginas que su texto nombra (`enlaces` en
 * lib/contenido.ts). El texto decía «tiene página propia» o «see Small events»
 * y no había dónde hacer clic; para el rastreador, esa mención no existía.
 */
function Enlaces({ lang, claves }: { lang: Idioma; claves?: ClaveRuta[] }) {
  if (!claves?.length) return null;
  return (
    <p className="int-enlaces">
      {claves.map((c) => (
        <a key={c} href={href(c, lang)}>
          {c === "faq" ? (lang === "es" ? "Preguntas frecuentes" : "Frequently asked questions") : pagina(c)?.h1[lang]}
        </a>
      ))}
    </p>
  );
}

function Migas({ lang, nombre }: { lang: Idioma; nombre: string }) {
  return (
    <nav aria-label={lang === "es" ? "Migas de pan" : "Breadcrumb"} className="ojo int-migas">
      <a href={href("home", lang)}>
        Club Wynwood
      </a>{" "}
      <span aria-hidden>/</span> <span>{nombre}</span>
    </nav>
  );
}

/**
 * A qué familia pertenece cada página. Sirve para enlazar lo que de verdad se
 * parece, en vez de listarlo todo.
 *
 *   espacio    — qué alquilas
 *   ocasion    — para qué lo alquilas
 *   referencia — cómo funciona, y el barrio
 */
/**
 * Cómo se nombra el evento en el cierre de cada página.
 *
 * Va aquí y no en contenido.ts para tenerlo todo a la vista de un golpe: son
 * catorce frases que tienen que encajar en «¿Tienes fecha para ___?», y eso se
 * revisa mejor en una lista que repartido por novecientas líneas.
 *
 * Donde no encaja bien —la guía, el barrio, los aforos— se deja sin tema y el
 * cierre usa el titular genérico. Forzar «¿Tienes fecha para por qué Wynwood?»
 * sería peor que no personalizar.
 */
const TEMA: Partial<Record<string, { es: string; en: string }>> = {
  swimWeek: { es: "tu desfile", en: "your runway show" },
  sweet16: { es: "el Sweet 16", en: "the Sweet 16" },
  salonVsJardin: { es: "tu fiesta", en: "your party" },
  finDeSemanaBoda: { es: "la cena de ensayo", en: "the rehearsal dinner" },
  showers: { es: "el shower", en: "your bridal or baby shower" },
  bodasIntimas: { es: "tu boda pequeña", en: "your small wedding" },
  cumpleanosAdultos: { es: "tu cumpleaños", en: "your birthday" },
  offsite: { es: "el offsite de tu equipo", en: "your team's offsite" },
  jardin:       { es: "tu evento en el Jardín",     en: "your event in the Garden" },
  tikiHut:      { es: "tu evento bajo el Pabellón", en: "your event under the Pavilion" },
  bodas:        { es: "tu boda",                    en: "your wedding" },
  corporativo:  { es: "tu evento de empresa",       en: "your company event" },
  quinces:      { es: "los quince",                 en: "the quinceañera" },
  graduaciones: { es: "la graduación",              en: "the graduation" },
  popups:       { es: "tu pop-up",                  en: "your pop-up" },
  produccion:   { es: "tu rodaje",                  en: "your shoot" },
  artbasel:     { es: "Art Basel",                  en: "Art Basel" },
  finDeAno:     { es: "la fiesta de fin de año",    en: "the holiday party" },
  pequenos:     { es: "tu evento",                  en: "your event" },
};

/**
 * EL TIPO DE EVENTO QUE YA DICE LA PÁGINA (ley de Hick, 30-sep). Quien llega a /bodas no tiene que volver a
 * decir que es una boda: el formulario llega con la opción elegida y se puede cambiar. Donde la página no lo
 * sabe (los espacios, la guía, el barrio, la FAQ) se deja vacío. Los valores son los de TIPOS en Formulario.tsx.
 */
const TIPO: Partial<Record<string, string>> = {
  bodas: "Fiesta privada", bodasIntimas: "Fiesta privada", finDeSemanaBoda: "Fiesta privada", showers: "Fiesta privada",
  quinces: "Fiesta privada", sweet16: "Fiesta privada", cumpleanosAdultos: "Fiesta privada", graduaciones: "Fiesta privada",
  salonVsJardin: "Fiesta privada", pequenos: "Fiesta privada",
  corporativo: "Corporativo", offsite: "Corporativo", finDeAno: "Corporativo",
  popups: "Activación de marca", artbasel: "Activación de marca", swimWeek: "Activación de marca",
  produccion: "Rodaje / producción",
};

const FAMILIA: Record<string, "espacio" | "ocasion" | "referencia"> = {
  swimWeek: "ocasion",
  sweet16: "ocasion",
  salonVsJardin: "referencia",
  finDeSemanaBoda: "ocasion",
  showers: "ocasion",
  bodasIntimas: "ocasion",
  cumpleanosAdultos: "ocasion",
  offsite: "ocasion",
  jardin: "espacio", tikiHut: "espacio", alquilerLargo: "espacio",
  bodas: "ocasion", corporativo: "ocasion", quinces: "ocasion",
  graduaciones: "ocasion", popups: "ocasion", produccion: "ocasion",
  artbasel: "ocasion", finDeAno: "ocasion", pequenos: "ocasion",
  aforos: "referencia", guia: "referencia", barrio: "referencia",
};

/**
 * Enlazado interno. Sin esto las interiores quedan huérfanas para el rastreador.
 *
 * ANTES LISTABA LAS TRECE. Desde una página de bodas ofrecía rodajes, pop-ups y
 * Art Basel — trece enlaces de los que doce no venían a cuento. Eso no es
 * navegación, es un vertedero: no ayuda a quien lee y reparte el peso de enlace
 * entre trece destinos en vez de concentrarlo donde importa.
 *
 * Ahora enseña cuatro, y elegidos: primero las de su misma familia
 * —si estás mirando bodas, lo que se parece son quinceañeras y graduaciones—,
 * después un espacio, que vale desde cualquier página porque es lo que
 * de verdad se alquila, y al final las preguntas.
 */
function Seguir({ lang, actual }: { lang: Idioma; actual: ClaveRuta }) {
  const es = lang === "es";
  const miFamilia = FAMILIA[actual];

  const mismas = PAGINAS.filter((p) => p.clave !== actual && FAMILIA[p.clave] === miFamilia);
  const espacios = PAGINAS.filter((p) => p.clave !== actual && FAMILIA[p.clave] === "espacio");

  /**
   * LAS TRES HERMANAS SE ELIGEN EN RUEDA, NO SIEMPRE LAS TRES PRIMERAS.
   *
   * Medido el 10-sep-2026 con la auditoría de contenido: **diez páginas del
   * venue no recibían ni un enlace desde el cuerpo de ninguna otra** —pop-ups,
   * graduaciones, eventos pequeños, fin de año, Art Basel, en los dos idiomas—.
   * La familia «ocasión» tiene nueve páginas y `slice(0, 3)` devolvía siempre
   * bodas, corporativo y quinceañeras: las seis restantes solo vivían del pie.
   * Para el rastreador eso son páginas huérfanas, y para quien lee, un
   * «relacionado» que repite lo mismo en todas partes.
   *
   * Ahora cada página arranca la rueda en la posición siguiente a la suya
   * dentro de su familia, así que las nueve se reparten los enlaces entre sí de
   * forma pareja y determinista: la misma página enlaza siempre a las mismas
   * tres, pero cada una recibe enlaces de otras tres. Es un anillo, no una
   * lista con cabecera fija.
   */
  const familiaEntera = PAGINAS.filter((p) => FAMILIA[p.clave] === miFamilia);
  const miIndice = Math.max(0, familiaEntera.findIndex((p) => p.clave === actual));
  const enRueda = mismas.length
    ? Array.from({ length: Math.min(3, mismas.length) }, (_, i) =>
        familiaEntera[(miIndice + 1 + i) % familiaEntera.length])
      .filter((p) => p.clave !== actual)
    : [];

  // Sin repetidos y con tope: tres de su familia en rueda, un espacio y, si faltan (los dos espacios solo se tienen el uno al otro),
  // las que más se piden. Cuatro siempre: con cinco quedaba un hueco al final de la reja.
  const pedidas = PAGINAS.filter((p) => p.clave !== actual && (actual === "alquilerLargo" ? ["aforos", "barrio"] : ["aforos", "bodas", "corporativo"]).includes(p.clave));
  const vistos = new Set<string>();
  const elegidas = [...enRueda, ...espacios, ...pedidas]
    .filter((p) => !vistos.has(p.clave) && vistos.add(p.clave))
    .slice(0, 4);
  /** Fotos ya enseñadas en las tarjetas: ninguna se repite. */
  const miniaturas = new Set<string>();

  return (
    <section>
      <div className="reja" style={{ paddingBlock: 88 }}>
        <h2 className="int-seguir-t">{es ? "Sigue mirando" : "Keep looking"}</h2>
        {/* Con la foto de cada página: se elige mirando, no leyendo trece títulos seguidos. */}
        <div className="int-seguir">
          {elegidas.map((o) => {
            const f = miniaturaDe(o, lang, miniaturas);
            return (
              <a key={o.clave} href={href(o.clave, lang)} className="int-tarjeta">
                <div className="int-marco int-marco--tarjeta">
                  {f && (
                    <Image
                      src={f.src}
                      alt=""
                      fill
                      quality={70}
                      sizes="(min-width: 1280px) 290px, (min-width: 900px) 23vw, 50vw"
                      style={{ objectFit: "cover", objectPosition: f.encuadre }}
                    />
                  )}
                </div>
                <span className="int-tarjeta-t">
                  {o.h1[lang]}<Flecha />
                </span>
              </a>
            );
          })}
        </div>
        {actual !== "faq" && (
          <a href={href("faq", lang)} className="int-faq">
            {es ? "Preguntas frecuentes" : "Frequently asked questions"}<Flecha />
          </a>
        )}
      </div>
    </section>
  );
}

// Solo existen las rutas de generateStaticParams: cualquier otro slug es 404.
// Sin esto, /es/cualquier-cosa devolvería 200 con una página vacía, que es
// contenido basura indexable.
export const dynamicParams = false;
