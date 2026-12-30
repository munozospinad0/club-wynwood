"use client";

import { useEffect, useState } from "react";
import type { Idioma } from "@/lib/i18n";

/**
 * LA BARRA FIJA DEL MÓVIL.
 *
 * Medido el 12-sep-2026 con un iPhone simulado, sobre las páginas a las que
 * apuntan los anuncios:
 *
 *   /en          19.997 px de alto · el formulario empieza a 17.753 px
 *   /en/tour      8.821 px         · el formulario a 6.504 px
 *   /en/weddings  5.014 px         · el formulario a 2.304 px
 *
 * Veintiuna pantallas de desplazamiento hasta el único sitio donde se puede
 * pedir algo. Quien llega de un anuncio no baja veintiuna pantallas: se va. La
 * barra pone esa acción a un toque desde cualquier punto de la página.
 *
 * Tres decisiones y su motivo:
 *
 *  · NO APARECE ARRIBA DEL TODO. La portada ya tiene su llamada a la acción a
 *    12 px; taparla con otra igual es ruido. Sale al pasar la primera pantalla.
 *  · SE APARTA CUANDO EL FORMULARIO ESTÁ A LA VISTA. Una barra fija sobre el
 *    campo que la persona está rellenando es el error clásico de este patrón,
 *    y en un móvil bajo tapa justo el botón de enviar.
 *  · NO LLEVA WHATSAPP. Regla de Daniel del 11-sep: a WhatsApp se llega después
 *    de rellenar el formulario, nunca antes. Si estuviera aquí, sería el atajo
 *    que se salta el CRM y la atribución del anuncio que acabamos de pagar.
 *
 * Solo se pinta en móvil: la regla vive en `responsive.css`, no en JavaScript,
 * para que no dependa de que el navegador haya ejecutado nada.
 */
/**
 * El bloque de solicitud NO tiene el mismo identificador en todo el sitio:
 * las páginas de tema lo llaman `disponibilidad` (components/Cierre.tsx) y la
 * del recorrido lo llama `pedir` (app/[lang]/tour/page.tsx). Tres de los cuatro
 * grupos de anuncios activos llevan justamente al recorrido, así que buscar
 * solo el primero dejaba la barra muerta donde más falta hace.
 */
const ANCLAS = ["disponibilidad", "pedir"];
const buscarDestino = () =>
  ANCLAS.map((a) => document.getElementById(a)).find(Boolean) ?? null;

export default function BarraFija({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  const [visible, setVisible] = useState(false);
  const [ancla, setAncla] = useState<string | null>(null);
  /** El bloque puede pedir otro texto (`data-barra`): en alquiler a largo plazo no se consulta una fecha. */
  const [texto, setTexto] = useState<string | null>(null);

  useEffect(() => {
    const destino = buscarDestino();
    // Hay páginas sin bloque de solicitud (preguntas frecuentes, residencia).
    // Allí la barra no tiene a dónde llevar, así que no se pinta.
    if (!destino) return;
    setAncla(destino.id);
    setTexto(destino.dataset.barra ?? null);

    /**
     * Dos observadores en vez de un `scroll`: un `scroll` en móvil dispara
     * decenas de veces por segundo y obliga a recalcular la página en cada una.
     */
    let pasoElInicio = false;
    let formularioALaVista = false;
    // Bloques que se adueñan de la pantalla (el recorrido a pie): mientras se
    // ven, la barra les taparía el texto del paso y los mandos (10-nov-2026).
    const apartan = new Set<Element>();
    const pintar = () => setVisible(pasoElInicio && !formularioALaVista && apartan.size === 0);

    // Centinela invisible: al dejarlo atrás, aparece. A 70 vh y no a 100: el segundo slide encaja justo en 100 y ahí también hace falta.
    const centinela = document.createElement("div");
    centinela.setAttribute("aria-hidden", "true");
    centinela.style.cssText = "position:absolute;top:0;left:0;width:1px;height:70vh;pointer-events:none";
    document.body.appendChild(centinela);

    const oInicio = new IntersectionObserver(([e]) => {
      pasoElInicio = !e.isIntersecting;
      pintar();
    }, { threshold: 0 });
    oInicio.observe(centinela);

    let oForm: IntersectionObserver | null = null;
    if (destino) {
      oForm = new IntersectionObserver(([e]) => {
        formularioALaVista = e.isIntersecting;
        pintar();
      }, { threshold: 0 });
      oForm.observe(destino);
    }

    const oAparta = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) apartan.add(e.target);
        else apartan.delete(e.target);
      }
      pintar();
    }, { threshold: 0.25 });
    document.querySelectorAll("[data-aparta-barra]").forEach((el) => oAparta.observe(el));

    return () => {
      oInicio.disconnect();
      oForm?.disconnect();
      oAparta.disconnect();
      centinela.remove();
    };
  }, []);

  return (
    // En una página sin bloque de solicitud el efecto sale antes de tiempo,
    // `visible` se queda en falso y el CSS la deja invisible y sin ocupar sitio.
    <div className={`barra-fija${visible ? " barra-fija--vista" : ""}`}>
      <a
        className="barra-fija__boton"
        href={`#${ancla ?? "disponibilidad"}`}
        onClick={(e) => {
          const d = buscarDestino();
          if (!d) return; // que lo resuelva el navegador
          e.preventDefault();
          d.scrollIntoView({ behavior: "smooth", block: "start" });
          // El foco pasa a la sección cuando termina el desplazamiento. Ya no a «Nombre»: desde el 23-dic el
          // formulario empieza por el evento, y abrir el teclado de una taparía las opciones.
          window.setTimeout(() => { d.tabIndex = -1; d.focus({ preventScroll: true }); }, 700);
        }}
      >
        {texto ?? (es ? "Consultar mi fecha" : "Check my date")}
      </a>
      <p className="barra-fija__nota">
        {es ? "Sin compromiso" : "No commitment"}
      </p>
    </div>
  );
}
