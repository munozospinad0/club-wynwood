import type { Idioma } from "@/lib/i18n";
import { ARTICULOS } from "@/lib/blog";
import FormularioAlquiler from "./FormularioAlquiler";
import TarjetasBlog from "./TarjetasBlog";
import "@/app/blog.css";

/**
 * LO PROPIO DE LA PÁGINA DE ALQUILER A LARGO PLAZO (30-dic-2026): los usos que contempla la norma y el cierre con su formulario.
 *
 * Los usos se dicen como posibilidad, nunca como permiso concedido. Salen de la tabla de usos del NRD-1 (Miami 21, Apéndice J,
 * versión de octubre de 2016), columna T5-O: R = por derecho, W = Warrant, E = Exception.
 */
const FUENTE = "https://wynwoodmiami.com/wp-content/uploads/NRD-1-Regulations-1-1.pdf";

type Via = "R" | "W" | "E";
const VIA: Record<Via, Record<Idioma, string>> = {
  R: { es: "Por derecho", en: "By right" },
  W: { es: "Con Warrant (trámite administrativo)", en: "By Warrant (administrative process)" },
  E: { es: "Con Exception (audiencia pública)", en: "By Exception (public hearing)" },
};
const USOS: Array<{ es: string; en: string; via: Via }> = [
  { es: "Restaurante o espacio gastronómico", en: "Restaurant or food concept", via: "R" },
  { es: "Entretenimiento y música en vivo", en: "Entertainment and live music", via: "R" },
  { es: "Lugar de reunión y eventos", en: "Place of assembly and events", via: "R" },
  { es: "Galería de arte", en: "Art gallery", via: "R" },
  { es: "Tienda o showroom", en: "Store or showroom", via: "R" },
  { es: "Oficina", en: "Office", via: "R" },
  { es: "Mercado o venta al aire libre", en: "Open-air market or retail", via: "W" },
  { es: "Venta de alcohol como negocio", en: "Alcohol service establishment", via: "E" },
];

export function UsosPosibles({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  return (
    <section className="reja int-usos">
      <div>
        <h2>{es ? "Qué podría funcionar aquí." : "What could work here."}</h2>
        <p>
          {es
            ? "Usos que la norma del barrio contempla para la zona T5-O, y la vía que indica para cada uno."
            : "Uses the neighborhood code lists for the T5-O zone, and the review path it assigns to each."}
        </p>
      </div>
      <div>
        <dl>
          {USOS.map((u) => <div key={u.en}><dt>{u[lang]}</dt><dd>{VIA[u.via][lang]}</dd></div>)}
        </dl>
        <p className="int-nota">
          {es ? "Fuente: " : "Source: "}
          <a href={FUENTE} target="_blank" rel="noopener noreferrer">{es ? "Miami 21, Apéndice J (NRD-1), tabla 1, versión de octubre de 2016" : "Miami 21, Appendix J (NRD-1), Table 1, October 2016 version"}</a>.{" "}
          {es
            ? "Es una referencia, no un permiso: todo uso depende de la aprobación de la Ciudad de Miami, que confirma la norma vigente y los requisitos de cada proyecto."
            : "This is a reference, not a permit: every use depends on City of Miami approval, and the City confirms the current rules and requirements for each project."}
        </p>
      </div>
    </section>
  );
}

/** Los artículos para quien va a alquilar, los tres más nuevos. Sin publicados no pinta nada. */
export function LecturasAlquiler({ lang }: { lang: Idioma }) {
  const articulos = ARTICULOS.filter((a) => a.tema === "alquiler").slice(0, 3);
  if (!articulos.length) return null;
  return (
    <section className="reja">
      <h2 className="int-seguir-t">{lang === "es" ? "Antes de firmar" : "Before you sign"}</h2>
      <TarjetasBlog articulos={articulos} lang={lang} nivel="h3" />
    </section>
  );
}

/** Mismo ancla y mismo fondo que components/Cierre.tsx; cambia lo que se pide. `data-barra` lo lee la barra fija del teléfono. */
export function CierreAlquiler({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  return (
    <section id="disponibilidad" className="po-pedir" data-barra={es ? "Pedir condiciones" : "Request lease terms"}>
      <div className="reja">
        <div className="po-pedir-cab">
          <h2>{es ? "Cuéntanos tu proyecto." : "Tell us about your project."}</h2>
          <p>
            {es
              ? "Con el uso previsto y la fecha en que quieres empezar, el equipo te responde con disponibilidad, condiciones y una visita. Sin compromiso."
              : "Send us the intended use and your target start date, and the team replies with availability, terms and a site visit. No commitment."}
          </p>
        </div>
        <div className="int-ficha"><FormularioAlquiler lang={lang} /></div>
      </div>
    </section>
  );
}
