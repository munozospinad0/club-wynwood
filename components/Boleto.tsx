"use client";

import { useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import Formulario from "./Formulario";
import Marca from "./Marca";

/**
 * EL FORMULARIO ES UN BOLETO: el mismo de los anuncios («Four blanks. One date.»). A medida que se contesta, el talón se va
 * llenando con el evento, la fecha y los invitados: se ve para qué sirve cada respuesta. El talón es un reflejo, no un
 * formulario aparte: los datos viajan por components/Formulario.tsx, que no cambió.
 */
const TIPO: Record<string, { es: string; en: string }> = {
  "Activación de marca": { es: "Activación de marca", en: "Brand activation" }, "Corporativo": { es: "Evento corporativo", en: "Corporate event" },
  "Fiesta privada": { es: "Celebración privada", en: "Private celebration" }, "Rodaje / producción": { es: "Rodaje o producción", en: "Film or photo shoot" }, "Otro": { es: "Tu evento", en: "Your event" },
};

export default function Boleto({ lang, tipoInicial, idPrefijo }: { lang: Idioma; tipoInicial?: string; idPrefijo?: string }) {
  const es = lang === "es"; const caja = useRef<HTMLDivElement>(null);
  const [v, setV] = useState({ tipo: tipoInicial ?? "", fecha: "", invitados: "", nombre: "" });
  const leer = () => { const f = caja.current?.querySelector("form"); if (!f) return; const d = new FormData(f); const g = (k: string) => String(d.get(k) ?? ""); setV({ tipo: g("tipo") || tipoInicial || "", fecha: g("fecha"), invitados: g("invitados"), nombre: g("nombre") }); };
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(v.fecha) ? new Intl.DateTimeFormat(es ? "es-US" : "en-US", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(v.fecha + "T00:00:00Z")) : "";
  const filas: Array<[string, string]> = [
    [es ? "Evento" : "Event", TIPO[v.tipo]?.[lang] ?? ""], [es ? "Fecha" : "Date", fecha], [es ? "Invitados" : "Guests", v.invitados], [es ? "A nombre de" : "Name", v.nombre],
  ];
  return (
    <div className="bo" onInput={leer} onChange={leer} ref={caja}>
      <div className="bo-cuerpo"><Formulario lang={lang} tipoInicial={tipoInicial} idPrefijo={idPrefijo} /></div>
      <div className="bo-talon" aria-hidden="true">
        <Marca nota="2129 NW 1st Ct · Miami" />
        <p className="titular">{es ? "Vale por tu fecha." : "Good for one date."}</p>
        <dl>{filas.map(([k, x]) => <div key={k} className={x ? "llena" : ""}><dt>{k}</dt><dd key={x}>{x || " "}</dd></div>)}</dl>
      </div>
    </div>
  );
}
