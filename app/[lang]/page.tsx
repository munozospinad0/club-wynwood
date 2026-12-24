import Image from "next/image";
import { asIdioma, href } from "@/lib/i18n";
import { FICHA, TIEMPOS, VENUE } from "@/lib/venue";
import { PAGINAS, FAQ } from "@/lib/contenido";
import { foto } from "@/lib/fotos";
import { grafo, faqPage, localBusiness, eventVenue, webPage } from "@/lib/schema";
import Formulario from "@/components/Formulario";
import LaminaEdificio from "@/components/LaminaEdificio";
import Laminas from "@/components/Laminas";
import LaminaPlanta from "@/components/LaminaPlanta";
import Recorrido from "@/components/Recorrido";
import Dudas from "@/components/Dudas";
import Cifras from "@/components/Cifras";
import BotonRecorrido from "@/components/BotonRecorrido";
import Galeria from "@/components/Galeria";
import ParaQuien from "@/components/ParaQuien";
import VideoPortada from "@/components/VideoPortada";
import "@/app/portada.css";

/**
 * Home. El orden desde el 23-dic-2026: imagen -> qué es y cifras -> los dos espacios -> fotos -> plano y
 * recorrido -> para qué -> dónde -> documentación plegada -> dudas -> pedir la fecha.
 */
const ESPACIOS_PORTADA = [
  { clave: "jardin", foto: "palmeras-pabellon", encuadre: "60% 50%",
    dato: { es: "~18.000 ft² al aire libre", en: "~18,000 sq ft, open-air" } },
  { clave: "tikiHut", foto: "pabellon-frente", encuadre: "46% 50%",
    dato: { es: "~4.000 ft² bajo techo de paja", en: "~4,000 sq ft under a thatched roof" } },
] as const;

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = asIdioma((await params).lang);
  const es = lang === "es";
  const verificados = FICHA.filter((f) => f.estado === "verificado");

  /**
   * EL GRAFO DE LA HOME: negocio, venue, página y preguntas.
   *
   * Hasta el 6-sep-2026 LocalBusiness y EventVenue los inyectaba el LAYOUT, en
   * todas las páginas. Tenía un efecto que la auditoría marcó: la página de
   * residencia permanente —contenido legal de otro negocio— se declaraba a sí
   * misma como el venue. Ahora cada página declara lo suyo, y la de residencia
   * no declara el venue. Aquí van los dos, una sola vez —duplicarlos en el
   * mismo documento es peor que no tenerlos: un buscador que encuentra la misma
   * entidad dos veces no sabe cuál vale— más la WebPage con `speakable` y el
   * FAQPage, que es lo que permite que una respuesta nuestra salga citada cuando
   * alguien pregunta «¿qué pasa si llueve en un venue al aire libre en Wynwood?».
   */
  const ld = grafo(
    localBusiness(lang),
    eventVenue(lang),
    webPage(lang, "home", es ? "Club Wynwood — Jardín de eventos al aire libre" : "Club Wynwood — Open-air event garden"),
    faqPage(lang, FAQ.map((f) => ({ q: f.q[lang], a: f.a[lang] })))
  );
  const enVisita = FICHA.filter((f) => f.estado === "en-visita");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      {/* ---------------- PORTADA (23-dic-2026) ----------------
          La imagen manda. Antes era media pantalla de texto sobre papel y, en el teléfono, el botón de pedir
          fecha caía debajo del primer pantallazo. El video es el del anuncio que más solicitudes trajo, sin las
          tomas hechas con IA (components/VideoPortada.tsx); la foto es su primer cuadro y es lo que pinta primero. */}
      <header className="pt">
        <div className="pt-texto">
          <p className="pt-dir">
            {VENUE.direccion.calle}, Wynwood, {VENUE.direccion.ciudad}
          </p>
          <h1>
            {es ? <>Jardín abierto.<br />Techo cuando<br />hace falta.</>
                : <>Open garden.<br />A roof when<br />you need one.</>}
          </h1>
          <p className="pt-lead">
            {es
              ? "Un lugar al aire libre para tu evento: hasta ~600 personas de pie o ~300 sentadas."
              : "An outdoor venue for your event: up to ~600 guests standing or ~300 seated."}
          </p>
          <div className="pt-acciones">
            <a href="#disponibilidad" className="boton">
              {es ? "Consultar mi fecha" : "Check my date"} <span aria-hidden>→</span>
            </a>
            <BotonRecorrido lang={lang} />
          </div>
        </div>
        <VideoPortada lang={lang}>
          <Image
            src="/video/portada.webp"
            alt={es ? "El paseo entre palmeras reales, con el Pabellón a la izquierda y el mural de la fachada al fondo"
                    : "The walkway between royal palms, with the Pavilion on the left and the mural on the façade at the end"}
            fill
            priority
            quality={45}
            /* 75vw y no 100vw: en el teléfono pide 640 px en lugar de 828. Con 97 KB la primera imagen tardaba 4 s
               en una red de celular; así pesa menos de la mitad y va debajo del velo y del video. */
            sizes="(max-width: 860px) 75vw, 44vw"
          />
        </VideoPortada>
      </header>

      {/* Bloque de respuesta: la frase que citan los buscadores de IA, y las cifras dibujadas. */}
      <div className="pq reja">
        <p>
          {es
            ? "Club Wynwood son ~22.000 ft² al aire libre en el Wynwood Arts District de Miami, con un pabellón techado de ~4.000 ft² como plan de lluvia, estacionamiento propio y licencia de licor propia. Tú traes la producción; nosotros entregamos el espacio."
            : "Club Wynwood is ~22,000 sq ft of outdoor event space in Miami's Wynwood Arts District, with a ~4,000 sq ft covered pavilion for rainy days, on-site parking and its own liquor license. You bring the production; we provide the space."}
        </p>
        <Cifras lang={lang} />
      </div>

      {/* ---------------- QUÉ SE ALQUILA ---------------- */}
      <section className="pe">
        <div className="reja pe-rejilla">
          {ESPACIOS_PORTADA.map((e) => {
            const p = PAGINAS.find((x) => x.clave === e.clave)!;
            const f = foto(e.foto);
            return (
              <a key={e.clave} className="pe-espacio" href={href(e.clave, lang)}>
                <div className="pe-foto">
                  <Image src={f.src} alt={f.alt[lang]} fill quality={70} sizes="(max-width: 720px) 100vw, 46vw" style={{ objectPosition: e.encuadre }} />
                </div>
                <h2>{p.h1[lang]}</h2>
                <p className="pe-dato">{e.dato[lang]}</p>
                <p className="pe-texto">{p.respuesta[lang]}</p>
                <span className="pe-ver">{es ? "Ver el espacio" : "See the space"}</span>
              </a>
            );
          })}
        </div>
      </section>

      <Galeria lang={lang} />

      {/* ---------------- EL TERRENO, EN UN DIBUJO ----------------
          El dibujo narrado sigue siendo lo que ningún otro lugar tiene. Desde el 23-dic va después de las fotos y
          el SVG vivo entra cuando alguien lo pide (components/LaminaRecinto.tsx): al bajar la página se ve una
          imagen suya, que no frena el teléfono. */}
      <Recorrido lang={lang} />

      <ParaQuien lang={lang} />

      {/* ---------------- DÓNDE ---------------- */}
      <section style={{ borderBottom: "1px solid var(--regla)" }}>
        <div className="reja" style={{ paddingBlock: 76, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 44 }}>
          <div>
            <h2 style={{ marginBottom: 16 }}>{VENUE.direccion.calle}</h2>
            <p className="respuesta" style={{ color: "var(--texto)" }}>
              {es
                ? "El predio está en el Wynwood Arts District, a cuatro minutos a pie de Wynwood Walls y a tres del acceso a la I-95."
                : "The venue is in the Wynwood Arts District, a four-minute walk from Wynwood Walls and three minutes from I-95."}
            </p>
            <a className="boton" style={{ marginTop: 8 }} href={`https://maps.google.com/?q=${encodeURIComponent(`${VENUE.direccion.calle}, ${VENUE.direccion.ciudad}, ${VENUE.direccion.region} ${VENUE.direccion.cp}`)}`} target="_blank" rel="noopener noreferrer">
              {es ? "Cómo llegar" : "Directions"} →
            </a>
          </div>
          <div>
            {TIEMPOS.map((t) => (
              <div key={t.es} style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "12px 0", borderBottom: "1px solid var(--regla)" }}>
                <span style={{ fontSize: 15 }}>{es ? t.es : t.en}</span>
                <span style={{ fontSize: 15, color: "var(--texto)" }}>{es ? t.valor : t.valorEn}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- PARA QUIEN PRODUCE ----------------
          La ficha y los planos, plegados. Eran tres pantallas de teléfono de datos técnicos entre las fotos y el
          formulario; quien monta el evento los abre, y siguen en el HTML para los buscadores. */}
      <details id="ficha" className="plegado" style={{ borderBottom: "1px solid var(--regla)", background: "var(--papel-3)" }}>
        <summary className="reja pr-sum">
          <span>
            {es ? "Ficha técnica y planos a escala" : "Spec sheet and scale plans"}
            <small>{es ? "Para producción: medidas, accesos, licencia y zonificación" : "For production teams: measurements, access, licensing and zoning"}</small>
          </span>
        </summary>
        <div style={{ background: "var(--tinta)", color: "var(--papel-3)" }}>
          <div className="reja" style={{ paddingBlock: "40px 56px" }}>
            <dl style={{ margin: 0 }}>
              {verificados.map((f) => (
                <div key={f.clave} className="ficha-fila">
                  <dt>{es ? f.es : f.en}</dt>
                  <dd>{es ? f.valorEs : f.valorEn}</dd>
                </div>
              ))}
              <div className="ficha-fila">
                <dt>{es ? "Se revisa contigo en la visita" : "Reviewed with you at the site visit"}</dt>
                <dd>{enVisita.map((f) => (es ? f.es : f.en)).join(" · ")}</dd>
              </div>
            </dl>
          </div>
        </div>
        <Laminas lang={lang}
                 planta={<LaminaPlanta lang={lang} />}
                 edificio={<LaminaEdificio lang={lang} />} />
      </details>

      {/* Las dudas van ANTES del formulario: es el momento en que dejan de ser curiosidad y pasan a ser freno. */}
      <Dudas lang={lang} />

      {/* ---------------- SOLICITAR ---------------- */}
      <section id="disponibilidad" className="pf">
        <div className="reja pf-rejilla">
          <div>
            <h2 style={{ marginBottom: 18 }}>{es ? "Cuéntanos tu evento." : "Tell us about your event."}</h2>
            <p className="respuesta" style={{ color: "var(--texto)", margin: 0 }}>
              {es
                ? "Tres pasos cortos. Con eso revisamos tu fecha y te escribimos con disponibilidad y condiciones."
                : "Three short steps. That's what we need to check your date and get back to you with availability and terms."}
            </p>
            <ol className="pf-sigue">
              {(es
                ? ["El equipo revisa tu fecha y tu número de invitados.", "Te escribimos por WhatsApp o por correo con disponibilidad y condiciones.", "Si te sirve, coordinamos la visita y repasamos la ficha técnica contigo."]
                : ["Our team checks your date and guest count.", "We write back on WhatsApp or by email with availability and terms.", "If it works for you, we set up a site visit and go through the spec sheet together."]
              ).map((x) => <li key={x}>{x}</li>)}
            </ol>
          </div>
          <Formulario lang={lang} />
        </div>
      </section>
    </>
  );
}
