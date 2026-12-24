import { PARA_QUIEN, USOS } from "@/lib/venue";
import { href, type ClaveRuta, type Idioma } from "@/lib/i18n";
import { pagina } from "@/lib/contenido";

/**
 * Los tipos de evento con página propia (5-dic-2026). El cuerpo de la portada solo enlazaba a los dos
 * espacios, a los aforos y a las preguntas: a bodas, corporativo o showers se llegaba únicamente por la
 * barra y el pie. La portada es la página que más enlaces recibe, así que aquí los reparte.
 */
const EVENTOS: Array<{ es: string; en: string; claves: ClaveRuta[] }> = [
  { es: "Celebraciones", en: "Celebrations", claves: ["bodas", "showers", "quinces", "sweet16", "graduaciones", "cumpleanosAdultos"] },
  { es: "Marcas y empresas", en: "Brands and companies", claves: ["corporativo", "offsite", "finDeAno", "artbasel", "popups", "produccion"] },
];

/**
 * PARA QUÉ, PARA QUIÉN Y DESDE CUÁNDO.
 *
 * Nació el 7-sep-2026 de las notas de Daniel, con Miami Art Week de titular porque era la fecha que mandaba. Esa
 * semana pasó, y desde el 23-dic el titular es 2027. «De febrero a abril es lo que más nos piden» sale del CRM: 16 de
 * las 22 solicitudes con fecha de 2027 caen en esos tres meses. Si deja de ser cierto, se cambia.
 *
 * Los usos salen de lib/venue.ts, la fuente única.
 */
export default function ParaQuien({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  return (
    <section className="pu">
      <div className="reja pu-rejilla">
        <div>
          <h2>{es ? <>¿Qué vas a celebrar en 2027?</> : <>What are you hosting in 2027?</>}</h2>
          <p className="pu-intro">
            {es
              ? "El jardín, el Pabellón y el edificio están disponibles. De febrero a abril es lo que más nos piden: si tu fecha cae ahí, consúltala pronto."
              : "The Garden, the Pavilion and the building are available. February through April is what we get asked about most, so if your date falls there, check it early."}
          </p>
          <a href="#disponibilidad" className="boton">
            {es ? "Consultar mi fecha" : "Check my date"} <span aria-hidden>→</span>
          </a>
        </div>

        <div className="pu-grupos">
          {EVENTOS.map((g) => (
            <div key={g.en}>
              <h3>{es ? g.es : g.en}</h3>
              <ul>
                {g.claves.map((c) => (
                  <li key={c}><a href={href(c, lang)}>{pagina(c)?.h1[lang] ?? c}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <dl className="pu-usos">
          <div>
            <dt>{es ? "Para quién" : "Who books it"}</dt>
            <dd>{PARA_QUIEN.map((p) => (es ? p.es : p.en)).join(" · ")}</dd>
          </div>
          {USOS.filter((u) => u.clave !== "evento").map((u) => (
            <div key={u.clave}>
              <dt>{es ? u.es : u.en}</dt>
              <dd>{es ? u.detalleEs : u.detalleEn}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
