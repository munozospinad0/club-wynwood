"use client";

import { Flecha } from "@/components/Iconos";
import { useEffect, useRef, useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { bandaInvitados, ev, horizonteFecha } from "@/lib/medicion";
import { encolar, vaciarCola } from "@/lib/cola";
import { paraElLead } from "@/lib/atribucion";
import { VENUE } from "@/lib/venue";

/**
 * EL FORMULARIO. Va DIRECTO al CRM: ya no pasa por n8n.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * POR QUÉ SE QUITÓ EL INTERMEDIARIO
 * ─────────────────────────────────────────────────────────────────────────
 *
 * n8n compraba tres cosas:
 *
 *  · LA IP DEL VISITANTE. Era el argumento más fuerte para tenerlo, y resulta
 *    que es el argumento más fuerte para quitarlo: con un servidor en medio, el
 *    CRM veía la IP DE n8n en todos los leads —el mismo valor para todo el
 *    mundo, así que Meta no podía casar a nadie— y había que reenviarla a mano
 *    en un nodo de código. Llamando directo, la IP correcta llega sola.
 *
 *  · EL REINTENTO. Se repone aquí: tres intentos inmediatos y, si aun así no
 *    entra, el envío queda en una cola local que se vacía la próxima vez que
 *    esta persona abra el sitio. Ver `lib/cola.ts`.
 *
 *  · LA COPIA A GOOGLE SHEETS. Se repone en el CRM, y mejor: manda el lead por
 *    correo **aunque no haya podido guardarlo**. Un correo sobrevive a que se
 *    caiga la base de datos.
 *
 * Y se va con él una clase entera de fallos silenciosos: en n8n Cloud las
 * variables de entorno están bloqueadas dentro de los nodos de código, así que
 * el nodo que firmaba devolvía vacío y la rama del CRM no corría nunca. Sin
 * error, sin aviso, todo aparentemente bien.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * LA CUALIFICACIÓN NO SE CALCULA AQUÍ
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Llegó a estar escrita cuatro veces con dos versiones distintas: la misma
 * solicitud salía EXPLORANDO por un camino y NO ENCAJA por el otro, y eso
 * decide qué evento de conversión ve Meta. Ahora vive en un solo archivo del
 * CRM, y la respuesta del envío trae la calidad ya calculada.
 *
 * ATRIBUCIÓN — gclid/fbclid/utm se leen de la URL al aterrizar y se guardan en
 * sessionStorage. Una visita puede caer en /bodas desde un anuncio y rellenar
 * el formulario en la home; sin esto se perdería el origen de ese lead.
 */

const CRM = process.env.NEXT_PUBLIC_CRM_URL ?? "https://crm-wynwood.vercel.app";
export const ENDPOINT = `${CRM}/api/solicitud`;

type Estado = "idle" | "enviando" | "ok" | "error";

/** Lee una cookie por nombre. Devuelve "" si no está o si están bloqueadas. */
export function cookie(nombre: string): string {
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + nombre + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  } catch {
    return "";
  }
}

export function idUnico(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `cw-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Prefijos telefónicos.
 *
 * No es adorno: sin el prefijo, un móvil de Colombia y uno de Estados Unidos
 * tienen los mismos diez dígitos y el CRM tiene que ADIVINAR. Adivinaba Estados
 * Unidos, así que un número colombiano se convertía en un teléfono
 * estadounidense inexistente y el hash no casaba con nadie en Meta.
 *
 * Preguntarlo convierte una suposición en un dato, y de paso da el país, que es
 * otra señal de coincidencia gratis.
 */
/**
 * Los nombres van en los dos idiomas. Estaban solo en español y en la página
 * inglesa el primer campo del teléfono decía «Estados Unidos +1», que es
 * exactamente donde un productor de Miami se da cuenta de que la página no está
 * hecha para él. La página por defecto es la inglesa, así que lo veía casi todo
 * el mundo.
 */
export const PREFIJOS: Array<{ cc: string; iso: string; es: string; en: string }> = [
  { cc: "1", iso: "US", es: "Estados Unidos +1", en: "United States +1" },
  { cc: "57", iso: "CO", es: "Colombia +57", en: "Colombia +57" },
  { cc: "52", iso: "MX", es: "México +52", en: "Mexico +52" },
  { cc: "34", iso: "ES", es: "España +34", en: "Spain +34" },
  { cc: "54", iso: "AR", es: "Argentina +54", en: "Argentina +54" },
  { cc: "55", iso: "BR", es: "Brasil +55", en: "Brazil +55" },
  { cc: "56", iso: "CL", es: "Chile +56", en: "Chile +56" },
  { cc: "51", iso: "PE", es: "Perú +51", en: "Peru +51" },
  { cc: "58", iso: "VE", es: "Venezuela +58", en: "Venezuela +58" },
  { cc: "507", iso: "PA", es: "Panamá +507", en: "Panama +507" },
  { cc: "593", iso: "EC", es: "Ecuador +593", en: "Ecuador +593" },
];

const TIPOS = [
  { valor: "Activación de marca", es: "Activación de marca", en: "Brand activation" },
  { valor: "Corporativo", es: "Corporativo", en: "Corporate" },
  /* El valor que viaja al CRM no cambia; la etiqueta dice qué cabe aquí. El 29-sep no había «boda» en la lista y
     quien llegaba desde /bodas tenía que adivinar entre «Fiesta privada» y «Otro» (ley de Hick: una decisión que no
     debería existir). */
  { valor: "Fiesta privada", es: "Celebración privada (boda, quince, cumpleaños)", en: "Private celebration (wedding, quinceañera, birthday)" },
  { valor: "Rodaje / producción", es: "Rodaje / producción", en: "Film or photo shoot" },
  { valor: "Otro", es: "Otro", en: "Other" },
];

interface Respuesta {
  ok?: boolean;
  /**
   * EL CAMPO QUE DECIDE SI ESTO SE GUARDÓ DE VERDAD.
   *
   * El CRM contesta 200 también cuando descarta un envío, y lo hace a propósito:
   * decirle a un robot cuál de las cuatro capas lo cazó es enseñarle a saltarla.
   * Pero **solo la respuesta de una solicitud guardada trae `id`**.
   *
   * Sin mirar este campo, el sitio celebraba los descartes: pintaba «Recibido» y
   * disparaba `generate_lead` sin que existiera nada en el CRM. Da igual con un
   * robot; el problema es que la primera capa que descarta es el ORIGEN, y esa
   * no se rompe por ataque sino por despliegue. Un dominio nuevo sin añadir a la
   * lista y todos los leads se pierden uno a uno, con el formulario diciendo que
   * llegaron.
   */
  id?: string;
  calidad?: string | null;
  degradado?: boolean;
}

interface Pedido {
  nombre: string;
  tipo: string;
  fecha: string;
  invitados: string;
  /** Los 6 últimos caracteres del id de la solicitud en el CRM. Con ellos el
   *  asistente de WhatsApp la encuentra aunque escriba desde otro número
   *  (26-sep: Lauren dejó un teléfono y escribió desde otro). */
  ref: string;
}

/**
 * EL MENSAJE DE WHATSAPP, YA ESCRITO con lo que acaba de pedir. Así la
 * conversación empieza con contexto y el equipo no tiene que preguntar lo que
 * la persona ya contestó en el formulario.
 */
const TIPO_EN_FRASE: Record<string, { es: string; en: string }> = {
  "Activación de marca": { es: "una activación de marca", en: "a brand activation" },
  "Corporativo": { es: "un evento corporativo", en: "a corporate event" },
  "Fiesta privada": { es: "una fiesta privada", en: "a private party" },
  "Rodaje / producción": { es: "un rodaje o producción", en: "a film or photo shoot" },
  "Otro": { es: "un evento", en: "an event" },
};

function mensajeWhatsApp(es: boolean, p: Pedido | null): string {
  const nombre = p?.nombre.trim().split(/\s+/)[0] ?? "";
  const tipo = p?.tipo ? TIPO_EN_FRASE[p.tipo]?.[es ? "es" : "en"] ?? "" : "";
  let fecha = "";
  if (p?.fecha && /^\d{4}-\d{2}-\d{2}$/.test(p.fecha)) {
    const d = new Date(`${p.fecha}T00:00:00Z`);
    fecha = new Intl.DateTimeFormat(es ? "es-US" : "en-US", { timeZone: "UTC", day: "numeric", month: "long" }).format(d);
  }
  const personas = p?.invitados && /^\d+$/.test(p.invitados.trim()) ? p.invitados.trim() : "";
  if (es) {
    return [
      `Hola${nombre ? `, soy ${nombre}` : ""}. Acabo de pedir disponibilidad en clubwynwood.com`,
      tipo ? ` para ${tipo}` : "",
      fecha ? ` el ${fecha}` : "",
      personas ? `, unas ${personas} personas` : "",
      ".",
      p?.ref ? ` (Ref. ${p.ref})` : "",
    ].join("");
  }
  return [
    `Hi${nombre ? `, this is ${nombre}` : ""}. I just requested availability on clubwynwood.com`,
    tipo ? ` for ${tipo}` : "",
    fecha ? ` on ${fecha}` : "",
    personas ? `, about ${personas} guests` : "",
    ".",
    p?.ref ? ` (Ref. ${p.ref})` : "",
  ].join("");
}

/**
 * LO QUE VE AL TERMINAR.
 *
 * Daniel, 11-sep-2026: «no les pongas la posibilidad de pasar sin llenar el
 * formulario; cuando lo terminen de llenar, que sí los lleve a WhatsApp». Por
 * eso WhatsApp no aparece en ningún otro sitio de la página: se llega aquí
 * después de enviar, y la solicitud ya está en el CRM con su atribución.
 *
 * Se espera unos segundos antes de salir por una razón que no es de cortesía:
 * `generate_lead` acaba de salir hacia GTM y las etiquetas de conversión de
 * Google Ads necesitan ese margen para enviarse. Irse en el mismo instante
 * perdería justo la conversión que paga la pauta. Se sale con
 * `location.href`, no con `window.open`: fuera de un clic el navegador
 * bloquea las ventanas nuevas.
 *
 * Sin número en `venue.ts` (el WhatsApp de Rene), se queda el mensaje de
 * recibido de siempre.
 */
function Enviado({ es, pedido }: { es: boolean; pedido: Pedido | null }) {
  const numero = VENUE.whatsapp.replace(/[^\d]/g, "");
  const enlace = numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensajeWhatsApp(es, pedido))}` : null;
  const [segundos, setSegundos] = useState(4);
  const [quieto, setQuieto] = useState(false);

  /* El formulario mide una pantalla y este mensaje, un tercio: al cambiar uno por otro la página se encoge y quien
     acababa de enviar quedaba mirando el pie, sin saber si había llegado (visto el 23-dic). Se trae a la vista. */
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { caja.current?.scrollIntoView({ block: "center" }); }, []);

  useEffect(() => {
    if (!enlace || quieto) return;
    if (segundos <= 0) {
      ev("contact_click", { method: "whatsapp", desde: "tras_formulario", automatico: "si" });
      window.location.href = enlace;
      return;
    }
    const t = setTimeout(() => setSegundos((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [enlace, quieto, segundos]);

  return (
    <div className="enviado" role="status" ref={caja}>
      <p className="respuesta">
        {es
          ? "Recibido. El equipo revisa tu solicitud y te escribe con la disponibilidad y las condiciones."
          : "Got it. Our team will review your request and get back to you with availability and terms."}
      </p>
      {enlace && (
        <>
          <p className="enviado-sigue">
            {es
              ? "Si quieres, sigue por WhatsApp: tu solicitud ya va escrita."
              : "Want to keep going? Continue on WhatsApp — your request is already written."}
          </p>
          <a
            className="boton boton--wa"
            href={enlace}
            onClick={() => {
              setQuieto(true);
              ev("contact_click", { method: "whatsapp", desde: "tras_formulario", automatico: "no" });
            }}
          >
            {es ? "Continuar en WhatsApp" : "Continue on WhatsApp"}
          </a>
          {!quieto && (
            <p className="enviado-cuenta">
              {es ? `Te llevamos en ${segundos} s.` : `Taking you there in ${segundos}s.`}{" "}
              <button type="button" onClick={() => setQuieto(true)}>
                {es ? "Prefiero quedarme aquí" : "I'd rather stay here"}
              </button>
            </p>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Opciones para tocar. Es un radio de verdad: teclado, lector de pantalla y `required` funcionan solos.
 * Vive FUERA de `Formulario` a propósito: definido dentro, cada cambio de paso lo volvía a montar y se perdía lo elegido.
 */
function Opciones({ nombre, lista, valor }: { nombre: string; lista: Array<{ valor: string; texto: string }>; valor?: string }) {
  return (
    <div className="fm-opciones">
      {lista.map((o) => (
        <label key={o.valor} className="fm-opcion">
          <input type="radio" name={nombre} value={o.valor} required defaultChecked={o.valor === valor} />
          <span>{o.texto}</span>
        </label>
      ))}
    </div>
  );
}

/** Tres intentos con espera creciente. Un 4xx no se reintenta: no mejora. */
export async function entregar(cuerpo: Record<string, unknown>): Promise<Respuesta | null> {
  for (let intento = 1; intento <= 3; intento++) {
    try {
      const r = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      if (r.ok) return (await r.json().catch(() => ({}))) as Respuesta;
      if (r.status >= 400 && r.status < 500) return null;
    } catch { /* corte de red: se reintenta */ }

    if (intento < 3) await new Promise((r) => setTimeout(r, 400 * 2 ** (intento - 1)));
  }
  return null;
}

/**
 * IDENTIFICADORES CON PREFIJO, porque la home monta DOS formularios.
 *
 * Uno vive al final del recorrido guiado y otro en el cierre de la página. Con
 * identificadores literales los trece campos se repetían, y un identificador
 * duplicado no da error: el navegador se queda con el primero. Consecuencia
 * concreta: pulsar «Nombre» en el formulario de abajo enfocaba el campo del
 * formulario de arriba, que además está fuera de la vista. La persona ve que su
 * clic no hace nada.
 *
 * También rompe el lector de pantalla, que anuncia la etiqueta de un campo que
 * no es el que va a rellenar.
 */
export default function Formulario({ lang, idPrefijo, invitadosInicial, tipoInicial }: {
  lang: Idioma;
  idPrefijo?: string;
  invitadosInicial?: number;
  /** El tipo que ya dice la página (bodas → celebración privada). Se puede cambiar; lo normal es que no haga falta. */
  tipoInicial?: string;
}) {
  const es = lang === "es";
  const ide = (n: string) => (idPrefijo ? `${idPrefijo}-${n}` : n);
  const [estado, setEstado] = useState<Estado>("idle");
  /** Lo que pidió, para escribirlo en el WhatsApp que se abre al terminar. */
  const [pedido, setPedido] = useState<Pedido | null>(null);
  /**
   * TRES PASOS, LOS MISMOS DATOS (23-dic-2026).
   *
   * El 23-sep se probó a plegar campos y el 28-sep volvieron todos: Daniel, «que se llene con los datos como el primer
   * lead». Eso no cambia: los obligatorios siguen siendo los mismos y viajan con los mismos nombres. Cambia cómo se
   * piden: once cajas seguidas en un teléfono eran dos pantallas y media de formulario. Ahora va el evento primero
   * (tocar, no escribir), después cómo se monta y al final los datos de contacto, con el avance a la vista.
   *
   * Los tres pasos están siempre en el HTML; los que no tocan van con `hidden`. «Siguiente» valida solo su paso, así
   * que al enviar no queda ningún campo inválido escondido que el navegador no pueda enfocar.
   */
  const [paso, setPaso] = useState(1);
  const formRef = useRef<HTMLFormElement>(null);
  const empezado = useRef(false);
  const pintado = useRef(Date.now());
  const invitadosRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // La captura de atribución ya NO vive aquí: la hace <Atribucion /> desde el
    // layout, para que también corra en las páginas que no montan formulario.
    // Tenerla aquí dejaba /residencia/ y /preguntas-frecuentes/ sin cookie.
    //
    // Si quedó algo sin entregar de una visita anterior, este es el momento.
    void vaciarCola(ENDPOINT);
  }, []);

  /**
   * EL NÚMERO DE INVITADOS LLEGA YA PUESTO si la persona lo escribió antes en
   * «Tu evento, en el dibujo» (components/Recorrido.tsx). Es el dato que más
   * pesa en la cualificación y el que ya nos dio: pedírselo dos veces es
   * hacerle repetir, y cada campo que hay que rellenar pierde gente.
   *
   * Llega por dos caminos: la prop, para el formulario que vive dentro del
   * recorrido, y un evento del navegador más sessionStorage, para el del cierre
   * de la página, que ya estaba montado cuando la persona escribió el número.
   * Solo se rellena si el campo sigue vacío: lo que la persona escribió a mano
   * manda.
   */
  useEffect(() => {
    const el = invitadosRef.current;
    if (!el) return;
    const poner = (n: unknown) => {
      const v = Number(n);
      if (Number.isFinite(v) && v > 0 && !el.value) el.value = String(v);
    };
    if (invitadosInicial) poner(invitadosInicial);
    else { try { poner(sessionStorage.getItem("cw-invitados")); } catch { /* bloqueado */ } }
    const oir = (e: Event) => poner((e as CustomEvent).detail);
    window.addEventListener("cw-invitados", oir);
    return () => window.removeEventListener("cw-invitados", oir);
  }, [invitadosInicial]);

  /** Solo la primera vez: mide cuánta gente empieza y no termina. */
  function alEmpezar() {
    if (empezado.current) return;
    empezado.current = true;
    ev("form_start");
  }

  function irA(n: number) {
    const form = formRef.current;
    if (!form) return;
    if (n > paso) {
      for (const el of form.querySelectorAll<HTMLInputElement>(`[data-paso="${paso}"] :is(input, select, textarea)`)) {
        if (!el.checkValidity()) { el.reportValidity(); return; }
      }
      ev("form_step", { step: n });
    }
    setPaso(n);
    requestAnimationFrame(() => {
      const arriba = form.getBoundingClientRect().top;
      if (arriba < 70) form.scrollIntoView({ behavior: "smooth", block: "start" });
      form.querySelector<HTMLElement>(`[data-paso="${n}"]`)?.focus({ preventScroll: true });
    });
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");

    const fd = new FormData(e.currentTarget);
    const d = Object.fromEntries(fd.entries()) as Record<string, string>;

    // El teléfono se compone en E.164 con el prefijo que eligió la persona.
    const cc = d.prefijo || "1";
    const digitos = (d.telefono || "").replace(/\D/g, "");
    const telefono = digitos ? `+${cc}${digitos}` : "";
    const pais = PREFIJOS.find((p) => p.cc === cc)?.iso ?? "";

    const attr = paraElLead();

    /**
     * UN SOLO id PARA LOS DOS CAMINOS.
     *
     * Este envío va a llegar a Meta dos veces: por el píxel del navegador y por
     * la API de Conversiones desde el CRM. Es deliberado —el servidor casa
     * mejor y sobrevive a los bloqueadores— pero solo funciona si Meta reconoce
     * que son EL MISMO hecho, y lo reconoce por `event_id`. Si no coincidiera,
     * contaría dos conversiones por lead: el informe al doble y el coste por
     * lead a la mitad del real.
     */
    const eventId = idUnico();

    const cuerpo: Record<string, unknown> = {
      ...d, ...attr,
      telefono,
      pais,
      idioma: lang,
      enviado: new Date().toISOString(),

      // La clave de deduplicación se genera AQUÍ y se repite en cada reintento
      // y en la cola. Es lo que hace que insistir no cree solicitudes dobles.
      idempotencyKey: idUnico(),

      // Cuánto tardó en rellenarlo. Nadie rellena diez campos en tres segundos.
      tardo: Date.now() - pintado.current,

      // ── huella para la API de Conversiones ────────────────────────────────
      // Estas cookies las pone el píxel de Meta y SOLO existen aquí, en el
      // navegador de la persona. El CRM no puede deducirlas.
      // La IP ya no se manda: la lee el CRM de la cabecera, que es de donde hay
      // que leerla. Si se aceptara del cuerpo, cualquiera podría decir que es
      // otro y saltarse el límite por IP.
      event_id: eventId,
      fbp: cookie("_fbp"),
      fbc: cookie("_fbc"),
      user_agent: navigator.userAgent,
    };

    const r = await entregar(cuerpo);

    const parametros = {
      lead_quality: r?.calidad ?? "sin_dato",
      event_type: d.tipo || "sin_dato",
      guests_band: bandaInvitados(d.invitados),
      date_horizon: horizonteFecha(d.fecha),
      production: d.produccion || "sin_dato",
      budget_band: d.presupuesto || "sin_dato",
      event_id: eventId,
    };

    // `r.id` y no solo `r`: una respuesta sin identificador significa que el CRM
    // descartó el envío, y celebrarlo sería mentirle a la persona y contarle a
    // GA4 un lead que no existe. Ver el comentario de `Respuesta.id`.
    if (r?.id) {
      setPedido({ nombre: d.nombre || "", tipo: d.tipo || "", fecha: d.fecha || "", invitados: d.invitados || "", ref: String(r.id).slice(-6).toUpperCase() });
      setEstado("ok");
      // Todo envío cuenta como generate_lead, pero SOLO el calificado es
      // conversión primaria. Contar todo entrena a las plataformas a traer
      // volumen, y volumen barato es lo que este venue no puede atender.
      ev("generate_lead", parametros);
      ev(r.calidad === "CALIFICADO" ? "lead_qualified" : "lead_unqualified", parametros);
      return;
    }

    // No entró. Queda en la cola por si esta persona vuelve, y se le dice la
    // verdad con una alternativa que sí funciona ahora mismo.
    encolar(cuerpo);
    setEstado("error");
  }

  if (estado === "ok") {
    return <Enviado es={es} pedido={pedido} />;
  }

  const titulos = es ? ["Tu evento", "El montaje", "Tus datos"] : ["Your event", "The setup", "Your details"];
  return (
    // form_start al primer dato ESCRITO o elegido, no al primer foco. 24-sep: con
    // el foco contaba 217 inicios en 251 visitas del recorrido, porque la barra
    // fija pone el cursor en «Nombre» al llevarte al formulario: medía clics.
    <form ref={formRef} className="fm" onSubmit={enviar} onInputCapture={alEmpezar}
          onKeyDown={(e) => { if (e.key === "Enter" && paso < 3 && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); irA(paso + 1); } }}>
      {/* LA TRAMPA. Invisible para una persona, irresistible para un robot que
          rellena todo lo que encuentra. No lleva `display:none` —algunos robots
          ya lo detectan— sino posición fuera de pantalla, y queda excluida de
          la navegación por teclado y de los lectores de pantalla. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: 0, width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={ide("cw-web")}>{es ? "No rellenar" : "Leave this field empty"}</label>
        <input id={ide("cw-web")} name="trampa" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="fm-avance" role="group" aria-label={es ? `Paso ${paso} de 3` : `Step ${paso} of 3`}>
        {titulos.map((x, i) => (
          <button key={x} type="button" className={i + 1 <= paso ? "hecho" : undefined} disabled={i + 1 >= paso}
                  aria-current={i + 1 === paso ? "step" : undefined} onClick={() => irA(i + 1)}>
            {x}
          </button>
        ))}
      </div>

      {/* ── 1 · el evento ─────────────────────────────────────────────────── */}
      <div data-paso="1" className="fm-paso" hidden={paso !== 1} tabIndex={-1}>
        <fieldset>
          <legend>{es ? "¿Qué vas a hacer?" : "What are you planning?"}</legend>
          <Opciones nombre="tipo" valor={tipoInicial} lista={TIPOS.map((t) => ({ valor: t.valor, texto: es ? t.es : t.en }))} />
        </fieldset>
        <div className="fm-dos">
          <div>
            <label htmlFor={ide("invitados")}>{es ? "¿Cuántas personas?" : "How many guests?"}</label>
            <input ref={invitadosRef} id={ide("invitados")} name="invitados" required inputMode="numeric" autoComplete="off"
                   placeholder={es ? "Aprox. 120" : "About 120"} />
          </div>
          <div>
            <label htmlFor={ide("fecha")}>{es ? "Fecha" : "Date"} <small>{es ? "si ya la tienes" : "if you have one"}</small></label>
            <input id={ide("fecha")} name="fecha" type="date" />
          </div>
        </div>
      </div>

      {/* ── 2 · el montaje ────────────────────────────────────────────────── */}
      <div data-paso="2" className="fm-paso" hidden={paso !== 2} tabIndex={-1}>
        <fieldset>
          <legend>{es ? "¿Quién lo monta?" : "Who's producing it?"}</legend>
          <Opciones nombre="produccion" lista={es
            ? [{ valor: "productora", texto: "Trabajo con una productora" }, { valor: "equipo", texto: "Lo produce mi equipo" }, { valor: "sin-resolver", texto: "Todavía no lo tengo resuelto" }]
            : [{ valor: "productora", texto: "A production company" }, { valor: "equipo", texto: "My own team" }, { valor: "sin-resolver", texto: "Not decided yet" }]} />
          <p className="fm-pista">
            {es
              ? "Aquí se alquila el espacio: la producción la traes tú. Si aún no la tienes, el equipo lo revisa contigo."
              : "You rent the space and bring your own production. If you don't have a team yet, we'll talk it through."}
          </p>
        </fieldset>
        <fieldset>
          <legend>{es ? "¿Qué presupuesto tienes en mente?" : "What budget do you have in mind?"}</legend>
          <Opciones nombre="presupuesto" lista={es
            ? [{ valor: "bajo", texto: "Menos de 6.000 USD" }, { valor: "medio", texto: "6.000 a 15.000 USD" }, { valor: "alto", texto: "Más de 15.000 USD" }, { valor: "sin-definir", texto: "Todavía no lo sé" }]
            : [{ valor: "bajo", texto: "Under $6,000" }, { valor: "medio", texto: "$6,000 to $15,000" }, { valor: "alto", texto: "Over $15,000" }, { valor: "sin-definir", texto: "I don't know yet" }]} />
          <p className="fm-pista">
            {es
              ? "Es solo para saber qué proponerte. No publicamos tarifas porque cada montaje es distinto."
              : "Just so we know what to suggest. We don't publish rates because every setup is different."}
          </p>
        </fieldset>
      </div>

      {/* ── 3 · cómo te contestamos ───────────────────────────────────────── */}
      <div data-paso="3" className="fm-paso" hidden={paso !== 3} tabIndex={-1}>
        <div className="fm-dos">
          <div>
            <label htmlFor={ide("nombre")}>{es ? "Nombre" : "Name"}</label>
            <input id={ide("nombre")} name="nombre" required autoComplete="name" />
          </div>
          <div>
            <label htmlFor={ide("email")}>{es ? "Correo" : "Email"}</label>
            <input id={ide("email")} name="email" type="email" required autoComplete="email" />
          </div>
        </div>
        <div>
          <label htmlFor={ide("telefono")}>{es ? "Teléfono con WhatsApp" : "Phone (WhatsApp if you have it)"}</label>
          <div className="fm-tel">
            <select id={ide("prefijo")} name="prefijo" defaultValue="1" aria-label={es ? "Prefijo de país" : "Country code"}>
              {PREFIJOS.map((p) => (
                <option key={p.cc + p.iso} value={p.cc}>{(es ? p.es : p.en).replace(/^(.*) (\+\d+)$/, "$2 $1")}</option>
              ))}
            </select>
            <input id={ide("telefono")} name="telefono" type="tel" inputMode="tel" required
                   minLength={7} autoComplete="tel-national" placeholder="305 555 0123" />
          </div>
          {/* Obligatorio desde el 28-sep: la confirmación y la respuesta van por
              WhatsApp (plantilla del CRM). Sin número, la solicitud solo llega por correo. */}
          <p className="fm-pista">
            {es
              ? "Lo usamos para contestarte sobre tu solicitud. No lo usamos para nada más."
              : "We use it to reply about your request. We don't use it for anything else."}
          </p>
        </div>
        <div>
          <label htmlFor={ide("mensaje")}>{es ? "¿Algo que debamos saber?" : "Anything we should know?"} <small>{es ? "opcional" : "optional"}</small></label>
          <textarea id={ide("mensaje")} name="mensaje" rows={3}
                    placeholder={es ? "Cena sentada, música hasta tarde, hace falta carpa…" : "Seated dinner, late music, we'd need a tent…"} />
        </div>
        <div className="fm-dos">
          <div>
            <label htmlFor={ide("empresa")}>{es ? "Empresa" : "Company"} <small>{es ? "opcional" : "optional"}</small></label>
            <input id={ide("empresa")} name="empresa" autoComplete="organization" />
          </div>
          <div>
            <label htmlFor={ide("ciudad")}>{es ? "Ciudad" : "City"} <small>{es ? "opcional" : "optional"}</small></label>
            <input id={ide("ciudad")} name="ciudad" autoComplete="address-level2" />
          </div>
        </div>
      </div>

      <div className="fm-mandos">
        {paso > 1 && (
          <button type="button" className="fm-atras" onClick={() => irA(paso - 1)}>{es ? "Atrás" : "Back"}</button>
        )}
        {/* Con `key`, React no recicla el botón: si «Siguiente» se volviera «enviar» en el mismo clic, saldría solo. */}
        {paso < 3 ? (
          <button key="sigue" type="button" className="boton" onClick={() => irA(paso + 1)}>
            {es ? "Siguiente" : "Next"}<Flecha />
          </button>
        ) : (
          <button key="envia" className="boton" type="submit" disabled={estado === "enviando"}>
            {estado === "enviando"
              ? (es ? "Enviando…" : "Sending…")
              : (es ? "Consultar mi fecha" : "Check my date")}
          </button>
        )}
      </div>

      {estado === "error" && (
        <p role="alert" className="fm-error">
          {es
            ? "No se pudo enviar ahora mismo. Si vuelves a abrir la página lo reintentamos; si prefieres no esperar: "
            : "We couldn't send it right now. We'll retry the next time you open the site; if you'd rather not wait: "}
          {/* `contact_click` es micro-conversión: sirve para MIRAR, nunca para
              optimizar. Y aquí tiene un valor extra que no tiene en el pie de
              página: un clic en el correo desde ESTE punto significa que el
              envío falló y la persona siguió intentándolo por su cuenta. Es la
              medida de cuánto negocio salva —o pierde— el respaldo. */}
          <a href="mailto:info@clubwynwood.com"
             onClick={() => ev("contact_click", { method: "email", desde: "fallo_envio" })}>
            info@clubwynwood.com
          </a>
          {" · "}
          <a href="tel:+17869423171"
             onClick={() => ev("contact_click", { method: "telefono", desde: "fallo_envio" })}>
            (786) 942-3171
          </a>
        </p>
      )}

      {/* Lo que la persona necesita saber justo antes de pulsar es qué recibe y
          a qué se compromete: nada. */}
      <p className="fm-pista" style={{ margin: 0 }}>
        {es
          ? "El equipo revisa tu solicitud y te escribe con disponibilidad y presupuesto. Sin compromiso."
          : "Our team reviews your request and gets back to you with availability and a quote. No commitment."}
      </p>
    </form>
  );
}
