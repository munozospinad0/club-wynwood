import { FAQ } from "@/lib/contenido";
import type { Idioma } from "@/lib/i18n";

/**
 * LAS DUDAS, EN LA HOME Y ANTES DEL FORMULARIO.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * POR QUÉ AQUÍ Y NO SOLO EN /preguntas
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Había ocho respuestas buenas, y estaban todas en una página aparte. Quien
 * llegaba a la home con una duda tenía que **irse a buscarla**, y una duda que
 * obliga a navegar casi siempre acaba en cerrar la pestaña, no en encontrar la
 * respuesta.
 *
 * Van justo ANTES del formulario a propósito. Ése es el momento en que las
 * dudas dejan de ser curiosidad y pasan a ser freno: la persona ya decidió que
 * el sitio le gusta y ahora piensa «ya, ¿pero cuánto cuesta y qué pasa si
 * llueve?». Contestar ahí es quitar el freno justo donde aprieta.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * AHORA SÍ SE PLIEGAN (23-dic-2026)
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Estuvieron abiertas para que los buscadores de IA citaran el texto. Con `<details>` el texto sigue entero en el HTML
 * servido, así que se cita igual, y las dieciséis preguntas se leen en una pantalla de teléfono en lugar de dos y
 * media. La primera —el precio— queda abierta: es la que todos traen.
 */
export default function Dudas({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  return (
    <section aria-labelledby="dudas-titulo" style={{ borderTop: "1px solid var(--regla)", background: "var(--papel)" }}>
      <div className="reja du-rejilla">
        <div>
          <h2 id="dudas-titulo" style={{ marginBottom: 16, maxWidth: "14ch" }}>
            {es ? "Lo que casi todos preguntan." : "The questions everyone asks."}
          </h2>
          <p style={{ margin: 0, maxWidth: "36ch", fontSize: 16, lineHeight: 1.6, color: "var(--texto)" }}>
            {es
              ? "Si lo tuyo no está, escríbelo en el formulario y te respondemos con la disponibilidad."
              : "If yours isn't here, add it to the form and we'll answer it along with availability."}
          </p>
        </div>
        <div className="du-lista">
          {FAQ.map((f, i) => (
            <details key={f.q.es} className="du plegado" open={i === 0}>
              <summary>{f.q[lang]}</summary>
              <p>{f.a[lang]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
