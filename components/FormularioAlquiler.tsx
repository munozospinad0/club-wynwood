"use client";

import { useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { ev } from "@/lib/medicion";
import { encolar, vaciarCola } from "@/lib/cola";
import { paraElLead } from "@/lib/atribucion";
import { ENDPOINT, PREFIJOS, cookie, entregar, idUnico } from "./Formulario";

/**
 * EL FORMULARIO DE ALQUILER A LARGO PLAZO Y COMPRA. Va al mismo CRM que el de eventos (`/api/solicitud`).
 *
 * El CRM no tiene un tipo para esto (comprobado el 30-dic-2026 en crm-wynwood: `aTipoEvento` guarda como OTRO cualquier texto que no
 * conozca). Por eso el motivo viaja al principio de `mensaje`, que se guarda entero y es lo que lee el equipo. No se inventan campos.
 *
 * Tampoco manda invitados, fecha ni presupuesto: no aplican. Sin ellos el CRM califica el lead como «no encaja», así que aquí solo
 * sale `generate_lead`, nunca `lead_unqualified`: serviría para excluir de los anuncios justo a quien buscamos.
 */
const MOTIVOS = [
  { valor: "Alquiler a largo plazo", es: "Alquilar a largo plazo", en: "Lease long term" },
  { valor: "Compra", es: "Comprar", en: "Buy" },
  { valor: "Representa a un cliente", es: "Represento a un cliente", en: "I represent a client" },
];
const PARTES = [
  { valor: "Predio completo", es: "El predio completo", en: "The whole property" },
  { valor: "Solo exterior", es: "Solo el exterior", en: "Outdoor space only" },
  { valor: "Solo edificio", es: "Solo el edificio", en: "Building only" },
  { valor: "Sin definir", es: "Todavía no lo sé", en: "Not sure yet" },
];
const INICIOS = [
  { valor: "En 3 meses o menos", es: "En 3 meses o menos", en: "Within 3 months" },
  { valor: "De 3 a 6 meses", es: "De 3 a 6 meses", en: "3 to 6 months" },
  { valor: "De 6 a 12 meses", es: "De 6 a 12 meses", en: "6 to 12 months" },
  { valor: "Más de un año", es: "Más de un año", en: "More than a year" },
];

type Estado = "idle" | "enviando" | "ok" | "error";

export default function FormularioAlquiler({ lang }: { lang: Idioma }) {
  const es = lang === "es";
  const [estado, setEstado] = useState<Estado>("idle");
  const empezado = useRef(false);
  const pintado = useRef(Date.now());
  const caja = useRef<HTMLParagraphElement>(null);

  useEffect(() => { void vaciarCola(ENDPOINT); }, []);
  useEffect(() => { if (estado === "ok") caja.current?.scrollIntoView({ block: "center" }); }, [estado]);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const cc = d.prefijo || "1";
    const digitos = (d.telefono || "").replace(/\D/g, "");
    const eventId = idUnico();

    const cuerpo: Record<string, unknown> = {
      ...paraElLead(),
      nombre: d.nombre, email: d.email, empresa: d.empresa, trampa: d.trampa,
      telefono: digitos ? `+${cc}${digitos}` : "",
      pais: PREFIJOS.find((p) => p.cc === cc)?.iso ?? "",
      tipo: "Alquiler a largo plazo o compra",
      mensaje: [
        `[ALQUILER A LARGO PLAZO / COMPRA] Motivo: ${d.motivo}. Espacio: ${d.parte}. Inicio: ${d.inicio || "sin indicar"}.`,
        `Uso previsto: ${d.uso}`,
        d.mensaje,
      ].filter(Boolean).join("\n"),
      idioma: lang,
      enviado: new Date().toISOString(),
      idempotencyKey: idUnico(),
      tardo: Date.now() - pintado.current,
      event_id: eventId, fbp: cookie("_fbp"), fbc: cookie("_fbc"), user_agent: navigator.userAgent,
    };

    const r = await entregar(cuerpo);
    // Solo una solicitud guardada trae `id`: el CRM contesta 200 también cuando descarta (ver Formulario.tsx).
    if (r?.id) {
      ev("generate_lead", { event_type: "Alquiler a largo plazo", lease_reason: d.motivo, event_id: eventId });
      setEstado("ok");
      return;
    }
    encolar(cuerpo);
    setEstado("error");
  }

  if (estado === "ok") {
    return (
      <p className="respuesta" role="status" ref={caja}>
        {es
          ? "Recibido. El equipo revisa tu proyecto y te escribe con disponibilidad, condiciones y fecha de visita."
          : "Got it. Our team will review your project and get back to you with availability, terms and a date for a site visit."}
      </p>
    );
  }

  const opciones = (nombre: string, lista: typeof MOTIVOS) => (
    <div className="fm-opciones">
      {lista.map((o) => (
        <label key={o.valor} className="fm-opcion">
          <input type="radio" name={nombre} value={o.valor} required />
          <span>{o[lang]}</span>
        </label>
      ))}
    </div>
  );
  const opcional = <small>{es ? "opcional" : "optional"}</small>;

  return (
    <form className="fm" onSubmit={enviar}
          onInputCapture={() => { if (!empezado.current) { empezado.current = true; ev("form_start"); } }}>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: 0, width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="al-web">{es ? "No rellenar" : "Leave this field empty"}</label>
        <input id="al-web" name="trampa" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset><legend>{es ? "¿Qué te interesa?" : "What are you looking to do?"}</legend>{opciones("motivo", MOTIVOS)}</fieldset>
      <fieldset><legend>{es ? "¿Qué parte del predio?" : "Which part of the property?"}</legend>{opciones("parte", PARTES)}</fieldset>
      <div className="fm-dos">
        <div>
          <label htmlFor="al-uso">{es ? "Uso previsto" : "Intended use"}</label>
          <input id="al-uso" name="uso" required maxLength={200} autoComplete="off" placeholder={es ? "Restaurante, showroom…" : "Restaurant, showroom…"} />
        </div>
        <div>
          <label htmlFor="al-inicio">{es ? "¿Cuándo empezarías?" : "Target start"} {opcional}</label>
          <select id="al-inicio" name="inicio" defaultValue="">
            <option value="">{es ? "Sin definir" : "Not decided"}</option>
            {INICIOS.map((o) => <option key={o.valor} value={o.valor}>{o[lang]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="al-nombre">{es ? "Nombre" : "Name"}</label>
          <input id="al-nombre" name="nombre" required autoComplete="name" />
        </div>
        <div>
          <label htmlFor="al-email">{es ? "Correo" : "Email"}</label>
          <input id="al-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor="al-telefono">{es ? "Teléfono" : "Phone"} {opcional}</label>
        <div className="fm-tel">
          <select name="prefijo" defaultValue="1" aria-label={es ? "Prefijo de país" : "Country code"}>
            {PREFIJOS.map((p) => <option key={p.cc + p.iso} value={p.cc}>{p[lang].replace(/^(.*) (\+\d+)$/, "$2 $1")}</option>)}
          </select>
          <input id="al-telefono" name="telefono" type="tel" inputMode="tel" minLength={7} autoComplete="tel-national" placeholder="305 555 0123" />
        </div>
      </div>
      <div>
        <label htmlFor="al-empresa">{es ? "Empresa" : "Company"} {opcional}</label>
        <input id="al-empresa" name="empresa" autoComplete="organization" />
      </div>
      <div>
        <label htmlFor="al-mensaje">{es ? "¿Algo más del proyecto?" : "Anything else about the project?"} {opcional}</label>
        <textarea id="al-mensaje" name="mensaje" rows={3} maxLength={3000} />
      </div>

      <div className="fm-mandos">
        <button className="boton" type="submit" disabled={estado === "enviando"}>
          {estado === "enviando" ? (es ? "Enviando…" : "Sending…") : (es ? "Pedir condiciones" : "Request lease terms")}
        </button>
      </div>

      {estado === "error" && (
        <p role="alert" className="fm-error">
          {es ? "No se pudo enviar ahora mismo. Si prefieres no esperar: " : "We couldn't send it right now. If you'd rather not wait: "}
          <a href="mailto:info@clubwynwood.com" onClick={() => ev("contact_click", { method: "email", desde: "fallo_envio" })}>info@clubwynwood.com</a>
          {" · "}
          <a href="tel:+17869423171" onClick={() => ev("contact_click", { method: "telefono", desde: "fallo_envio" })}>(786) 942-3171</a>
        </p>
      )}
    </form>
  );
}
