import { FOTOS, ROTULO_VISUALIZACION, fotoPorSrc, type Foto } from "./fotos";
import type { ClaveRuta, Idioma } from "./i18n";

/**
 * QUÉ FOTO VA EN CADA PARTE DE UNA PÁGINA INTERIOR (29-sep-2026).
 *
 * Daniel, viendo /en/corporate-events: «páginas como estas no me gustan, porque no tienen nada visual,
 * son solo texto vacío». Cada interior tenía UNA foto y después tres columnas de párrafos. Ahora el
 * texto va acompañado de lo que describe: si habla de lluvia, el pabellón; de cabañas, las cabañas.
 *
 * Solo fotos que se pueden enseñar, comprobadas una a una en la hoja de contactos:
 *  · FUERA `aerea-predio.jpg` y `venue-exterior.webp`: llevan el parche borroso del `delogo` sobre la
 *    marca del operador (ver lib/galeria.ts). Eran la foto principal de once páginas y la tarjeta al
 *    compartirlas; ahora cada una tiene una limpia.
 *  · FUERA `edificio-fachada.jpg`: lleva el logo de otra empresa (USJ International) en la fachada.
 *  · FUERA `edificio-calle.jpg` (30-sep): marca de agua de un portal inmobiliario; es de un listado ajeno.
 *  · `palapa-sonido` es la misma toma que `montaje`, y `cabanas` la misma que `cabanas-fila`: se usa
 *    una de cada par para que la misma foto no salga dos veces en una página.
 *  · `coctel` es muy vertical (548×1434) y no cabe en un marco apaisado sin perder casi todo.
 *
 *  · 10-nov-2026: todo sale de `lib/fotos.ts` (la lista única). Entran las de la sesión de noviembre, y las
 *    visualizaciones (interior pintado de blanco) llevan el rótulo en el pie, siempre.
 *
 * Las fotos de eventos anteriores llevan la nota de que ese montaje lo trajo otra producción: el sitio
 * alquila el espacio, no el mobiliario ni el sonido, y una foto también es una promesa.
 */

type Uso =
  | "puerta" | "palmeras" | "cenital" | "aerea-palapa" | "bajo-palapa" | "lounge" | "montaje" | "cabanas-fila" | "noche"
  | "entrada-jardin" | "patio-mural" | "pabellon-frente" | "mural-lateral" | "cocina"
  | "pabellon-dron" | "lote" | "skyline" | "salon-blanco";

/**
 * LAS FOTOS DE CADA PÁGINA, ELEGIDAS A MANO (24-dic-2026). La primera abre la página; las otras acompañan a los primeros
 * bloques, en orden. Antes las escogía una búsqueda de palabras en el texto y casi todas las páginas acababan con las mismas
 * tres. La segunda se ve a lo ancho: que tenga al menos 1.500 px. No entran `fachada` ni `fachada-diagonal` (piso
 * mojado), `paseo-pabellon` ni `portada-dron` (losas manchadas), `contexto` (rótulos de una inmobiliaria encima) ni `bajo-pabellon` (hojas en el piso).
 * `mural-lateral` (el gorila) es obra de otro: acompaña, nunca abre una página ni va a lo ancho.
 */
const FOTOS_DE: Partial<Record<ClaveRuta, [Uso, ...Uso[]]>> = {
  jardin: ["entrada-jardin", "patio-mural", "lounge", "pabellon-frente"],
  tikiHut: ["pabellon-frente", "pabellon-dron", "lounge", "montaje"],
  bodas: ["aerea-palapa", "pabellon-frente", "lounge", "patio-mural"],
  corporativo: ["patio-mural", "noche", "mural-lateral", "montaje"],
  produccion: ["entrada-jardin", "pabellon-frente", "puerta", "palmeras"],
  guia: ["pabellon-dron"],
  quinces: ["noche", "entrada-jardin", "bajo-palapa", "lounge"],
  aforos: ["cenital", "lote", "lounge", "cabanas-fila"],
  popups: ["patio-mural", "noche", "mural-lateral", "montaje"],
  graduaciones: ["bajo-palapa", "pabellon-frente", "noche", "lounge"],
  pequenos: ["lounge", "pabellon-dron", "bajo-palapa", "cabanas-fila"],
  artbasel: ["skyline", "patio-mural", "puerta", "pabellon-dron"],
  finDeAno: ["montaje", "noche", "palmeras", "lounge"],
  barrio: ["skyline", "patio-mural", "lote", "mural-lateral"],
  offsite: ["cenital", "pabellon-dron", "cabanas-fila", "lounge"],
  cumpleanosAdultos: ["noche", "montaje", "cenital", "lounge"],
  bodasIntimas: ["pabellon-dron", "pabellon-frente", "puerta", "lounge"],
  showers: ["cabanas-fila", "pabellon-frente", "lounge", "cocina"],
  finDeSemanaBoda: ["lounge", "pabellon-frente", "palmeras", "skyline"],
  salonVsJardin: ["pabellon-frente", "patio-mural", "lounge", "noche"],
  sweet16: ["montaje", "entrada-jardin", "pabellon-dron", "bajo-palapa"],
  swimWeek: ["puerta", "noche", "cenital", "pabellon-frente"],
  alquilerLargo: ["lote", "patio-mural", "salon-blanco", "pabellon-dron"],
};

/** La maqueta 3D que se asoma en cada página, camino del recorrido: la escena que más se parece a lo que cuenta. */
export type Escena = "jardin" | "pabellon" | "lluvia" | "montaje" | "noche";
export const ESCENA_DE: Partial<Record<ClaveRuta, Escena>> = {
  tikiHut: "pabellon", bodas: "pabellon", bodasIntimas: "pabellon", pequenos: "pabellon", aforos: "pabellon", salonVsJardin: "pabellon",
  graduaciones: "lluvia", showers: "lluvia", guia: "lluvia",
  corporativo: "montaje", produccion: "montaje", offsite: "montaje",
  cumpleanosAdultos: "noche", sweet16: "noche", quinces: "noche", finDeAno: "noche", swimWeek: "noche", finDeSemanaBoda: "noche",
};

export interface FotoPagina {
  id: string;
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Pie de foto: lo que se ve y, si es un montaje de otra producción, que lo trajo ella. */
  pie: string;
  encuadre: string;
}

const porId = new Map(FOTOS.map((f) => [f.id, f]));

function aFoto(f: Foto, lang: Idioma, texto?: { alt: string; pie: string }): FotoPagina {
  const nota = f.montaje
    ? lang === "es" ? " Montaje de una producción anterior: cada evento trae el suyo." : " Set up by a previous production; each event brings its own."
    : f.tipo === "visualizacion" ? ` ${ROTULO_VISUALIZACION[lang]}.` : "";
  const alt = texto?.alt ?? f.alt[lang];
  const pie = (texto?.pie ?? alt).replace(/\.$/, "");
  return { id: f.id, src: f.src, w: f.w, h: f.h, alt, pie: `${pie}.${nota}`, encuadre: f.encuadre ?? "50% 50%" };
}

/**
 * La foto principal de la página: la elegida aquí o, si la de contenido.ts se queda, esa misma con el
 * pie que se le escribió a mano (dice más que el genérico de la galería).
 */
export function heroeDe(
  clave: ClaveRuta,
  foto: { src: string; alt: Record<Idioma, string>; pie: Record<Idioma, string> },
  lang: Idioma,
): FotoPagina | null {
  const id = FOTOS_DE[clave]?.[0];
  if (id) return aFoto(porId.get(id)!, lang);
  const f = fotoPorSrc(foto.src);
  return f ? aFoto(f, lang, { alt: foto.alt[lang], pie: foto.pie[lang] }) : null;
}

/** Las fotos que acompañan a los primeros bloques de la página, sin la principal. */
export function fotosDeBloques(clave: ClaveRuta, lang: Idioma): FotoPagina[] {
  return (FOTOS_DE[clave] ?? []).slice(1).map((id) => aFoto(porId.get(id)!, lang));
}

/** Preguntas frecuentes: la foto que abre y una por grupo. Solo del lugar sin montar: un lounge al lado de «¿qué incluye?» lo prometería. */
export function fotoFaq(lang: Idioma): FotoPagina {
  return aFoto(porId.get("pabellon-frente")!, lang);
}
export function fotoGrupoFaq(grupo: "reservar" | "lugar" | "evento", lang: Idioma): FotoPagina {
  return aFoto(porId.get({ reservar: "entrada-jardin", lugar: "pabellon-dron", evento: "patio-mural" }[grupo])!, lang);
}

/** La foto que acompaña al entorno en cifras: el predio sobre la manzana, o la primera que no salga ya en la página. */
export function fotoEntorno(usadas: Iterable<string | undefined>, lang: Idioma): FotoPagina {
  const ya = new Set(usadas);
  const id = (["skyline", "lote", "palmeras"] as const).find((x) => !ya.has(x)) ?? "skyline";
  return aFoto(porId.get(id)!, lang);
}

/**
 * La miniatura de una página en «Relacionado»: su foto principal o, si otra tarjeta ya la enseña, la de
 * su primer bloque. Dos tarjetas con la misma foto se leen como la misma página.
 */
export function miniaturaDe(
  pagina: { clave: ClaveRuta; foto: { src: string; alt: Record<Idioma, string>; pie: Record<Idioma, string> } },
  lang: Idioma,
  usadas: Set<string>,
): FotoPagina | null {
  const h = heroeDe(pagina.clave, pagina.foto, lang);
  const f = h && !usadas.has(h.id) ? h : fotosDeBloques(pagina.clave, lang).find((x) => !usadas.has(x.id)) ?? h;
  if (f) usadas.add(f.id);
  return f;
}
