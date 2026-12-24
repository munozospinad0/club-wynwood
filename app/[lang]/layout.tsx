import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import "../responsive.css";
import "../lamina.css";
import "../formulario.css";
import { BASE, BCP47, IDIOMAS, INDEXABLE, alternativas, asIdioma, href } from "@/lib/i18n";
const asIdioma_ = (p: { lang: string }) => ({ lang: asIdioma(p.lang) });
import { VENUE } from "@/lib/venue";
import { PAGINAS } from "@/lib/contenido";
import type { ClaveRuta } from "@/lib/i18n";
import Marca from "@/components/Marca";
import SelectorIdioma from "@/components/SelectorIdioma";
import Revelado from "@/components/Revelado";
import Medicion from "@/components/Medicion";
import Atribucion from "@/components/Atribucion";
import BarraFija from "@/components/BarraFija";

export function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

/**
 * SOLO EXISTEN /es Y /en. Medido en producción el 5-dic-2026: /foo, /fr, /tour
 * y /index.html respondían 200 con la portada en inglés entera, porque
 * `asIdioma` convierte cualquier primer segmento en el idioma por defecto. Para
 * un buscador eso es un 404 blando: direcciones infinitas con el mismo
 * contenido. Con esto, lo que no sea un idioma de `generateStaticParams` es 404,
 * igual que ya pasa con los slugs en [slug]/page.tsx.
 */
export const dynamicParams = false;

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string }> }
): Promise<Metadata> {
  const { lang } = asIdioma_(await params);
  const es = lang === "es";
  return {
    /**
     * La base de las URLs absolutas de la metadata. Sin esto, Next resuelve la
     * imagen de `app/opengraph-image.png` contra `http://localhost:3000` y el
     * enlace compartido por WhatsApp o por un anuncio llega sin imagen: el
     * servidor de la otra punta intenta descargar una URL que no existe. Se usa
     * la MISMA base que canonical, sitemap y JSON-LD (`lib/i18n.ts`), así que
     * al poner NEXT_PUBLIC_BASE_URL se arregla todo a la vez.
     */
    metadataBase: new URL(BASE),
    title: {
      default: es
        ? "Club Wynwood — Lugar para eventos al aire libre en Wynwood, Miami"
        : "Club Wynwood — Outdoor event venue for rent in Wynwood, Miami",
      template: "%s | Club Wynwood",
    },
    // Por debajo de 160 caracteres a propósito: pasado ese punto Google trunca,
    // y con los anuncios dinámicos encendidos esta frase es además la que usa
    // para escribir el anuncio. Un anuncio cortado a media palabra es peor que
    // uno corto. Se comprueba con `.qa/meta-largas.mjs`.
    description: es
      ? "Venue al aire libre en Wynwood, Miami: ~22.000 ft² entre jardín y pabellón techado, ~600 de pie. Tú traes la producción; nosotros el espacio."
      : "Outdoor event venue for rent in Wynwood, Miami: ~22,000 sq ft of garden and covered pavilion, ~600 standing. You bring the production; we provide the space.",
    alternates: alternativas("home", lang),
    // Cerrado mientras esto viva en Vercel: robots.txt solo frena el rastreo,
    // no la indexación de una URL que alguien enlace. La meta sí. Se necesitan
    // las dos. Ver INDEXABLE en lib/i18n.ts.
    robots: INDEXABLE
      ? { index: true, follow: true, "max-image-preview": "large" }
      : { index: false, follow: false, nocache: true },
    openGraph: {
      type: "website",
      siteName: "Club Wynwood",
      locale: BCP47[lang],
      alternateLocale: IDIOMAS.filter((l) => l !== lang).map((l) => BCP47[l]),
      // La imagen al compartir la genera `app/opengraph-image.png`: la aérea con
      // la marca y el claim encima. Antes se compartía la foto pelada, sin decir
      // de quién era ni qué se alquilaba — y es lo que ve quien recibe el enlace
      // por WhatsApp o lo abre desde un anuncio.
    },
    twitter: { card: "summary_large_image" },
    /**
     * VERIFICACIÓN DE DOMINIO DE META, por variable de entorno.
     *
     * Meta pide demostrar que el dominio es nuestro antes de dejar editar los
     * enlaces de los anuncios que apuntan aquí. De los tres métodos que ofrece
     * (registro TXT en el DNS, archivo HTML o etiqueta meta), la etiqueta es la
     * única que no obliga a volver a tocar el DNS de GoDaddy ni a subir un
     * archivo que alguien pueda borrar en una limpieza.
     *
     * Queda cableado de antemano para que, cuando exista el Business Manager,
     * baste con pegar el código en Vercel como `NEXT_PUBLIC_META_DOMAIN_VERIFICATION`
     * y volver a desplegar. Sin variable no se pinta nada, así que no ensucia el
     * HTML mientras tanto.
     *
     * Se pega el valor del `content`, no la etiqueta entera: Next la construye.
     * Y el dominio se declara en Meta **sin prefijos** (`clubwynwood.com`, ni
     * `www.` ni `https://`).
     *
     * ⚠️ No se quita después de verificar. Meta se contradice sobre esto: el
     * centro de ayuda dice que una vez verificado se pueden borrar etiqueta,
     * TXT y archivo «sin afectar el estado», y su documentación para
     * desarrolladores dice «deja la etiqueta en la página de inicio, ya que
     * puede comprobarse periódicamente». Dejarla no cuesta nada; quitarla
     * arriesga perder el dominio por una duda que no vale la pena resolver.
     */
    verification: META_DOMINIO
      ? { other: { "facebook-domain-verification": META_DOMINIO } }
      : undefined,
  };
}

/** El código que da Meta en Configuración del negocio → Dominios. Solo el valor
 *  del `content`, sin la etiqueta entera. */
const META_DOMINIO = (process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION ?? "").trim();

/**
 * LAS TIPOGRAFÍAS DE LA MARCA. Faltaban, y era el fallo más caro del sitio.
 *
 * `globals.css` declaraba `--display: "Fraunces"`, `--cuerpo: "Geist"` y
 * `--mono: "Geist Mono"` desde el principio. **Ninguna se cargaba nunca**: no
 * había `@font-face`, ni `next/font`, ni enlace a Google Fonts, ni un solo
 * archivo de fuente en el repositorio.
 *
 * O sea que todo el sitio se veía en Georgia y en la sans del sistema, y el
 * navegador no da ningún error por eso: aplica el respaldo declarado y sigue.
 * Es un fallo que solo se ve comparando con lo que debería ser, y explica por
 * qué el conjunto se sentía menos cuidado de lo que el código merecía.
 *
 * Se cargan con `next/font`, que las descarga en la compilación y las sirve
 * desde el propio dominio: sin petición a Google en cada visita, sin salto de
 * maqueta al llegar la fuente, y sin depender de que un tercero esté en pie.
 *
 * `SOFT` y `WONK` son los ejes de Fraunces que fija el kit de marca: SOFT 0
 * mantiene los remates afilados y WONK 1 enciende las variantes de carácter en
 * la itálica y en ciertas letras. Sin declararlos, la variable cae en valores
 * por defecto y la letra se parece a cualquier otra serif.
 */
// Sin `weight`: declararlo y pedir ejes a la vez es un error de `next/font`
// («Axes can only be defined for variable fonts when the weight property is
// nonexistent or set to variable»). Al omitirlo se sirve el archivo variable
// entero, que es lo que hace falta para poder mover SOFT y WONK.
/*
 * PRECARGA SOLO LA FUENTE DEL CUERPO (29-sep). El párrafo de respuesta de cada página interior es lo
 * último grande que pinta el móvil (el LCP), y va en Geist (29 KB). Fraunces variable con SOFT, WONK y
 * opsz pesa 120 KB y solo la usan los titulares; precargada, competía por la misma conexión y retrasaba
 * al párrafo. Google califica la «experiencia en la página» de los anuncios por debajo del promedio en
 * 42 de 43 palabras. Sin precarga, los titulares entran con su respaldo ajustado y cambian a Fraunces al
 * llegar (display: swap, sin salto de maqueta por el ajuste de métricas de next/font).
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--f-display",
  display: "swap",
  preload: false,
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--f-cuerpo",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--f-mono",
  display: "swap",
  preload: false,
});

const NAV = [
  { es: "El lugar", en: "The venue", clave: "jardin" as const },
  { es: "El Pabellón", en: "The Pavilion", clave: "tikiHut" as const },
  { es: "Bodas", en: "Weddings", clave: "bodas" as const },
  { es: "Corporativo", en: "Corporate", clave: "corporativo" as const },
  { es: "Preguntas", en: "FAQ", clave: "faq" as const },
];

export default async function Layout(
  { children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }
) {
  const { lang } = asIdioma_(await params);
  const es = lang === "es";

  // El JSON-LD del negocio YA NO va aquí. Iba, y tenía un efecto que marcó la
  // auditoría del 5-sep: la página de residencia permanente —un servicio legal,
  // otro negocio— heredaba LocalBusiness y EventVenue y se declaraba a sí misma
  // como el venue. Ahora lo declara cada página del venue (app/[lang]/page.tsx y
  // [slug]/page.tsx), y la de residencia solo sus migas.

  /**
   * EL PIE COMO MAPA DEL SITIO. La auditoría encontró tres páginas a las que no
   * se llegaba navegando —aforos, guía y barrio—, y con ellas se perdía la
   * calculadora, que es la mejor herramienta de cualificación del sitio. Para un
   * rastreador una página sin enlaces entrantes casi no existe; para una
   * persona, directamente no existe. El pie las enlaza todas, agrupadas como
   * las piensa quien busca: qué alquilo, para qué, y cómo funciona.
   */
  const nombre = (clave: ClaveRuta) => PAGINAS.find((p) => p.clave === clave)?.h1[lang] ?? clave;
  const GRUPOS: Array<{ titulo: string; claves: ClaveRuta[] }> = [
    { titulo: es ? "Qué se alquila" : "The spaces", claves: ["jardin", "tikiHut", "aforos"] },
    // 5-dic-2026: seis páginas no estaban en el pie y solo recibían enlaces de cuatro páginas cada una
    // (las demás, de 25): bodas pequeñas, cena de ensayo, showers, Sweet 16, cumpleaños de adulto y
    // desfiles. /en/bridal-shower-venue, una de ellas, es de las que han traído solicitudes.
    { titulo: es ? "Celebraciones" : "Celebrations", claves: ["bodas", "bodasIntimas", "finDeSemanaBoda", "showers", "quinces", "sweet16", "graduaciones", "cumpleanosAdultos", "pequenos"] },
    { titulo: es ? "Marcas y empresas" : "Brands and companies", claves: ["corporativo", "offsite", "finDeAno", "artbasel", "swimWeek", "popups", "produccion"] },
    { titulo: es ? "Cómo funciona" : "Planning", claves: ["guia", "barrio", "salonVsJardin", "faq"] },
  ];

  return (
    <html
      lang={BCP47[lang]}
      data-lang={lang}
      className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body>
        {/* Consentimiento por defecto y, detrás, el transporte: el contenedor
            de GTM si existe, GA4 directo si no. Sin ninguno de los dos, los
            eventos se acumulan en el dataLayer. Ver components/Medicion.tsx. */}
        <Medicion />

        {/* La atribución se captura en TODAS las páginas. Antes solo corría
            donde estaba el formulario del venue, y las rutas de preguntas
            frecuentes y de residencia se quedaban sin cookie: los anuncios que
            apuntaran ahí perdían su identificador de clic. Ver el componente. */}
        <Atribucion />

        {/**
          * EL ENLACE PARA SALTAR AL CONTENIDO, que hasta ahora no servía.
          *
          * Estaba escondido con `left: -9999px` **en línea**, y la clase
          * `.saltar` no existía en ningún archivo de estilos. Un estilo en línea
          * gana a cualquier regla CSS, así que ni aunque la clase hubiera
          * existido podría haberse mostrado al recibir el foco: quien navega con
          * teclado tenía que pasar por los nueve enlaces de la barra en cada
          * página, siempre.
          *
          * Ahora todo vive en la clase, que sí existe, y aparece al enfocarlo.
          */}
        <a href="#contenido" className="saltar">
          {es ? "Saltar al contenido" : "Skip to content"}
        </a>

        <nav
          style={{
            position: "sticky", top: 0, zIndex: 50, background: "var(--tinta)",
            borderBottom: "1px solid var(--regla-osc)",
          }}
        >
          <div
            className="reja"
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 24, height: 64, color: "var(--papel)",
            }}
          >
            <a href={href("home", lang)} style={{ textDecoration: "none", color: "var(--papel)" }} aria-label="Club Wynwood">
              <Marca />
            </a>

            <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
              {NAV.map((n) => (
                <a
                  key={n.clave}
                  href={href(n.clave, lang)}
                  style={{ textDecoration: "none", fontSize: 14, color: "var(--papel)" }}
                >
                  {es ? n.es : n.en}
                </a>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <SelectorIdioma lang={lang} />
              <a
                href={`${href("home", lang)}#disponibilidad`}
                className="boton"
                style={{ background: "var(--papel-2)", color: "var(--tinta)" }}
              >
                {es ? "Solicitar disponibilidad" : "Request availability"}
              </a>
            </div>
          </div>
        </nav>

        <main id="contenido">{children}</main>

        {/* PRECARGA AL ACERCARSE (23-dic): el navegador baja la página cuando el cursor se queda sobre el enlace, y
            al tocarlo abre casi de inmediato. Es `prefetch` y no `prerender` a propósito: no ejecuta JavaScript, así
            que no cuenta visitas que nadie hizo. Donde no se admite, el enlace funciona como siempre. */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/*#*" } }] }, eagerness: "moderate" }],
        }) }} />

        <footer style={{ background: "var(--tinta)", color: "var(--texto-3)", marginTop: 0 }}>
          <div className="reja" style={{ paddingBlock: "52px 22px" }}>
            <nav
              aria-label={es ? "Todas las páginas" : "All pages"}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "32px 40px",
                paddingBottom: 40,
                borderBottom: "1px solid var(--regla-osc)",
              }}
            >
              <div>
                <div style={{ color: "var(--papel)", paddingBottom: 14 }}>
                  <Marca />
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "var(--texto-3)", maxWidth: "30ch" }}>
                  {es ? VENUE.descriptorEs : VENUE.descriptorEn}.{" "}
                  {es
                    ? "Se alquila el exterior: jardín y estructura techada. Tú traes la producción."
                    : "You rent the outdoor space — the Garden and the covered Pavilion — and bring your own production."}
                </p>
                <p style={{ margin: "16px 0 0", fontSize: 14, lineHeight: 1.7 }}>
                  {VENUE.direccion.calle}<br />
                  {VENUE.direccion.ciudad}, {VENUE.direccion.region} {VENUE.direccion.cp}<br />
                  <a href="tel:+17869423171" style={{ color: "var(--papel)", textDecoration: "none" }}>(786) 942-3171</a><br />
                  <a href={`mailto:${VENUE.email}`} style={{ color: "var(--papel)", textDecoration: "none" }}>{VENUE.email}</a>
                </p>
              </div>
              {GRUPOS.map((g) => (
                <div key={g.titulo}>
                  <div className="ojo" style={{ color: "var(--texto-3)", paddingBottom: 14 }}>{g.titulo}</div>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 9 }}>
                    {g.claves.map((c) => (
                      <li key={c}>
                        <a href={href(c, lang)} style={{ color: "var(--papel)", textDecoration: "none", fontSize: 14 }}>
                          {c === "faq" ? (es ? "Preguntas frecuentes" : "Frequently asked questions") : nombre(c)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div
              style={{
                display: "flex", justifyContent: "space-between", gap: 24, flexWrap: "wrap",
                paddingTop: 22, fontFamily: "var(--mono)", fontSize: 10,
                letterSpacing: ".14em", textTransform: "uppercase",
              }}
            >
              <div>© {new Date().getFullYear()} Club Wynwood · Wynwood Arts District, Miami</div>
              {/* El servicio legal de Sandra Clavijo vive en este dominio desde
                  el sitio anterior. Va SOLO en el pie: en la navegación
                  competiría con lo que el venue vende. */}
              <div>
                <a href={href("residencia", lang)} style={{ color: "var(--texto-3)" }}>
                  {es ? "Residencia permanente · EB-5" : "Permanent residency · EB-5"}
                </a>
              </div>
            </div>
          </div>
        </footer>

        <Revelado />
        {/* Va al final del body a propósito: es `position: fixed`, así que su
            sitio en el árbol no cambia dónde se pinta, y quien navega con
            teclado o lector de pantalla llega a ella después del contenido y
            del pie, no antes. */}
        <BarraFija lang={lang} />
      </body>
    </html>
  );
}
