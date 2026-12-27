/**
 * EL EDIFICIO POR DENTRO (24-dic-2026): seis paradas. Medidas en pies desde la esquina noroeste, x este, z sur, y alto.
 * El reparto sale de los planos de 2016 y de las fotos de noviembre; la pintura blanca y los muebles son un ejemplo y la pantalla
 * lo dice siempre. No se publican superficies ni nada del operador.
 */
export type EstacionId = "entrada" | "galeria" | "salon" | "paso" | "gran-salon" | "sala";
/** Súbela cada vez que cambien public/interior/: el navegador guarda esos archivos hasta 7 días y mezclaría imágenes viejas con geometría nueva. */
export const VERSION_INTERIOR = "?v=2";
export interface Estacion { id: EstacionId; ojo: [number, number, number]; /** Hacia dónde se mira al llegar: 0 norte, 90 este. */ rumbo: number; alza?: number; vecinas: EstacionId[]; nombre: { es: string; en: string }; linea: { es: string; en: string } }
export const ESTACIONES: Estacion[] = [
  { id: "entrada", ojo: [69.5, 5.4, 90], rumbo: 14, vecinas: ["galeria"], nombre: { es: "Entrada", en: "Entrance" }, linea: { es: "Del jardín al salón por una vidriera de piso a techo.", en: "From the garden into the hall through a full glass storefront." } },
  { id: "galeria", ojo: [92, 5.4, 70], rumbo: -28, vecinas: ["entrada", "salon"], nombre: { es: "Galería", en: "Gallery" }, linea: { es: "Paredes largas y limpias para colgar obra, marca o producto.", en: "Long, clean walls for art, branding or product." } },
  { id: "salon", ojo: [43, 5.4, 66], rumbo: -78, vecinas: ["galeria", "paso"], nombre: { es: "Salón", en: "Lounge" }, linea: { es: "Planta abierta: hoy un lounge, mañana una oficina.", en: "Open floor: a lounge today, an office tomorrow." } },
  { id: "paso", ojo: [55, 5.4, 46.8], rumbo: -54, vecinas: ["salon", "gran-salon"], nombre: { es: "Barra", en: "Bar" }, linea: { es: "El paso entre los dos salones es el lugar natural para la barra.", en: "The passage between the two halls is a natural spot for the bar." } },
  { id: "gran-salon", ojo: [87.5, 5.6, 30.5], rumbo: 92, alza: 5, vecinas: ["paso"], nombre: { es: "Gran salón", en: "Great hall" }, linea: { es: "Doble altura para una cena, un escenario o un lanzamiento.", en: "Double height for a dinner, a stage or a launch." } },
  { id: "sala", ojo: [68, 17.4, 33.6], rumbo: 74, vecinas: [], nombre: { es: "Sala privada", en: "Private room" }, linea: { es: "Arriba, en el altillo, con ventanas hacia el gran salón.", en: "Upstairs on the mezzanine, with windows over the great hall." } },
];
