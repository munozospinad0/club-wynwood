import Image from "next/image";
import { asIdioma, href } from "@/lib/i18n";
import { FICHA, TIEMPOS, USOS, VENUE } from "@/lib/venue";
import { FAQ, pagina } from "@/lib/contenido";
import { foto, ROTULO_VISUALIZACION } from "@/lib/fotos";
import { grafo, faqPage, localBusiness, eventVenue, webPage } from "@/lib/schema";
import type { ClaveRuta } from "@/lib/i18n";
import Boleto from "@/components/Boleto";
import LaminaEdificio from "@/components/LaminaEdificio";
import Laminas from "@/components/Laminas";
import LaminaPlanta from "@/components/LaminaPlanta";
import Maqueta from "@/components/maqueta/Maqueta";
import Dudas from "@/components/Dudas";
import Galeria from "@/components/Galeria";
import { Flecha } from "@/components/Iconos";
import "@/app/maqueta.css";
import "@/app/portada.css";

/**
 * LA PORTADA (24-dic-2026). Daniel: «un resultado innovador, increíble… que sea más fácil; ahora mismo la atención no se enfoca
 * en nada». Orden: la maqueta en siete slides → el lugar de verdad, en fotos → pedir la fecha → para qué → dónde → dudas.
 * Una sola acción en toda la página: pedir la fecha.
 */
const PARA: Array<{ clave: string; foto: string; es: string; en: string; claves: ClaveRuta[] }> = [
  { clave: "celebrar", foto: "noche", es: "Celebrar", en: "Celebrate", claves: ["bodas", "bodasIntimas", "showers", "quinces", "sweet16", "graduaciones", "cumpleanosAdultos"] },
  { clave: "marcas", foto: "montaje", es: "Lanzar y reunir", en: "Launch and gather", claves: ["corporativo", "offsite", "popups", "finDeAno", "artbasel", "produccion"] },
];

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = asIdioma((await params).lang);
  const es = lang === "es";
  const verificados = FICHA.filter((f) => f.estado === "verificado");
  const enVisita = FICHA.filter((f) => f.estado === "en-visita");
  /* EL GRAFO DE LA HOME: negocio, venue, página y preguntas, una sola vez cada uno. */
  const ld = grafo(
    localBusiness(lang), eventVenue(lang),
    webPage(lang, "home", es ? "Club Wynwood — Jardín de eventos al aire libre" : "Club Wynwood — Open-air event garden"),
    faqPage(lang, FAQ.map((f) => ({ q: f.q[lang], a: f.a[lang] })))
  );
  const skyline = foto("skyline"); const edificio = foto("salon-blanco"); const oficina = USOS.find((u) => u.clave === "oficina")!;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <Maqueta lang={lang} enlaces={{ jardin: href("jardin", lang), pabellon: href("tikiHut", lang) }} />

      {/* El puente de la maqueta a la realidad, con el párrafo que citan los buscadores de IA. */}
      <section className="noche po-real">
        <div className="reja po-real-txt">
          <h2>{es ? <>Eso era la maqueta.<br /><em>Este es el lugar.</em></> : <>That was the model.<br /><em>This is the place.</em></>}</h2>
          <p className="respuesta">
            {es
              ? "Club Wynwood son ~22.000 ft² al aire libre en el Wynwood Arts District de Miami, con un pabellón techado de ~4.000 ft² como plan de lluvia, estacionamiento propio y licencia de licor propia. Tú traes la producción; nosotros entregamos el espacio."
              : "Club Wynwood is ~22,000 sq ft of outdoor event space in Miami's Wynwood Arts District, with a ~4,000 sq ft covered pavilion for rainy days, on-site parking and its own liquor license. You bring the production; we provide the space."}
          </p>
        </div>
        <Galeria lang={lang} />
      </section>

      {/* ---------------- PEDIR LA FECHA ---------------- */}
      <section id="disponibilidad" className="po-pedir">
        <div className="reja">
          <div className="po-pedir-cab">
            <h2>{es ? <>Cuatro espacios.<br />Una fecha.</> : <>Four blanks.<br />One date.</>}</h2>
            <p>{es
              ? "Llénalo y el equipo revisa tu fecha. Te escribimos por WhatsApp o por correo con disponibilidad y condiciones. Sin compromiso."
              : "Fill it in and our team checks your date. We write back on WhatsApp or by email with availability and terms. No commitment."}</p>
          </div>
          <Boleto lang={lang} />
        </div>
      </section>

      {/* ---------------- PARA QUÉ ---------------- */}
      <section className="po-para">
        <div className="reja">
          <h2>{es ? "¿Qué vas a hacer en 2027?" : "What are you hosting in 2027?"}</h2>
          <p className="po-para-intro">{es
            ? "De febrero a abril es lo que más nos piden. Si tu fecha cae ahí, consúltala pronto."
            : "February through April is what we get asked about most. If your date falls there, check it early."}</p>
          <div className="po-para-dos">
            {PARA.map((g) => { const f = foto(g.foto); return (
              <article key={g.clave}>
                <div className="po-foto"><Image src={f.src} alt={f.alt[lang]} fill quality={70} sizes="(max-width: 860px) 100vw, 50vw" style={{ objectPosition: f.encuadre }} /><h3 className="titular">{es ? g.es : g.en}</h3></div>
                <ul>{g.claves.map((c) => <li key={c}><a href={href(c, lang)}>{pagina(c)?.h1[lang] ?? c}<Flecha tam={18} /></a></li>)}</ul>
              </article>); })}
          </div>
          <article className="po-edificio">
            <div className="po-foto"><Image src={edificio.src} alt={edificio.alt[lang]} fill quality={70} sizes="(max-width: 860px) 100vw, 60vw" /><span className="po-viz">{ROTULO_VISUALIZACION[lang]}</span></div>
            <div>
              <h3 className="titular">{es ? "El edificio, aparte." : "The building, on its own."}</h3>
              <p>{es ? oficina.detalleEs : oficina.detalleEn}</p>
              <p>{es ? "La cocina se puede sumar al alquiler si tu catering la necesita." : "The kitchen can be added to your rental if your caterer needs it."}</p>
              <a className="boton" href="#disponibilidad">{es ? "Preguntar por el edificio" : "Ask about the building"}<Flecha /></a>
              <p><a href={href("alquilerLargo", lang)}>{es ? "¿Buscas un contrato de varios años? Alquiler a largo plazo" : "Looking for a multi-year lease? See long-term leasing"}</a></p>
            </div>
          </article>
        </div>
      </section>

      {/* ---------------- DÓNDE ---------------- */}
      <section className="po-donde">
        <Image src={skyline.src} alt={skyline.alt[lang]} fill quality={70} sizes="100vw" style={{ objectPosition: "50% 62%" }} />
        <div className="reja">
          <h2>{es ? <>En medio de<br />Wynwood.</> : <>In the middle<br />of Wynwood.</>}</h2>
          <p>{VENUE.direccion.calle}, {VENUE.direccion.ciudad}, {VENUE.direccion.region} {VENUE.direccion.cp}</p>
          <ul>{TIEMPOS.map((t) => <li key={t.es}><b>{es ? t.valor : t.valorEn}</b>{es ? t.es : t.en}</li>)}</ul>
          <a className="boton boton-claro" href={`https://maps.google.com/?q=${encodeURIComponent(`${VENUE.direccion.calle}, ${VENUE.direccion.ciudad}, ${VENUE.direccion.region} ${VENUE.direccion.cp}`)}`} target="_blank" rel="noopener noreferrer">
            {es ? "Cómo llegar" : "Get directions"}<Flecha />
          </a>
        </div>
      </section>

      <Dudas lang={lang} />

      {/* ---------------- PARA QUIEN PRODUCE ----------------
          La ficha y los planos, plegados: los abre quien monta el evento, y siguen en el HTML para los buscadores. */}
      <details id="ficha" className="plegado po-ficha">
        <summary className="reja pr-sum">
          <span>
            {es ? "Ficha técnica y planos a escala" : "Spec sheet and scale plans"}
            <small>{es ? "Para producción: medidas, accesos, licencia y zonificación" : "For production teams: measurements, access, licensing and zoning"}</small>
          </span>
        </summary>
        <div className="noche">
          <div className="reja" style={{ paddingBlock: "40px 56px" }}>
            <dl style={{ margin: 0 }}>
              {verificados.map((f) => (
                <div key={f.clave} className="ficha-fila"><dt>{es ? f.es : f.en}</dt><dd>{es ? f.valorEs : f.valorEn}</dd></div>
              ))}
              <div className="ficha-fila"><dt>{es ? "Se revisa contigo en la visita" : "Reviewed with you at the site visit"}</dt><dd>{enVisita.map((f) => (es ? f.es : f.en)).join(" · ")}</dd></div>
            </dl>
          </div>
        </div>
        <Laminas lang={lang} planta={<LaminaPlanta lang={lang} />} edificio={<LaminaEdificio lang={lang} />} />
      </details>
    </>
  );
}
