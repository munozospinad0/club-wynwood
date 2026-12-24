/**
 * EL RECORRIDO 3D, SLIDE POR SLIDE (24-dic-2026).
 *
 * Aquí está todo lo que se dice y lo que hace la maqueta en cada slide; el motor (components/maqueta/motor.ts) solo obedece.
 * Regla: un slide = una idea = una cosa que se mueve. Título corto, una línea, un dato.
 *
 * Cámara: `mira` es el punto que queda al centro [este, alto, sur] en pies del plano (lib/recinto.geo.ts); `az` gira alrededor
 * (0 = desde el sur, 90 = desde el este), `el` es la altura en grados y `dist` la distancia. `movil` cambia lo que haga falta
 * en vertical. `lado` corre la maqueta a la derecha (fracción del ancho) para dejarle sitio al texto.
 */
import type { Idioma } from "./i18n";
import type { Luz } from "@/components/maqueta/luz";

export interface Camara { mira: [number, number, number]; az: number; el: number; dist: number; fov?: number; lado?: number; alto?: number }
/** Todo lo que se puede mover, de 0 a 1. Lo que un slide no nombra vuelve a 0. */
export interface Escena { gente?: number; mesas?: number; mesasFuera?: number; bajoTecho?: number; coctel?: number; techoPaja?: number; camion?: number; escenario?: number; barra?: number; luces?: number; fiesta?: number; cubierta?: number; altillo?: number; lluvia?: number; mueble?: number }
export interface FotoReal { src: string; prof: string; alt: Record<Idioma, string>; pie: Record<Idioma, string>; camara: Camara; /** lo que cambia de la escena mientras se entra (el techo baja) */ escena?: Escena; /** otra foto para pantallas verticales */ movil?: { src: string; prof: string; camara: Camara } }
export interface Slide {
  id: string; luz: Luz; oscuro: boolean; camara: Camara; movil: Partial<Camara>; escena: Escena;
  titulo: Record<Idioma, string>; linea: Record<Idioma, string>; dato?: { cifra: string; es: string; en: string }; dato2?: { cifra: string; es: string; en: string };
  foto?: FotoReal;
}

const F = "/maqueta/fotos/";

export const SLIDES: Slide[] = [
  {
    id: "inicio", luz: "tarde", oscuro: true,
    camara: { mira: [62, 2, 150], az: 37, el: 26, dist: 350, lado: 0.135, alto: -0.01 }, movil: { mira: [60, 0, 156], az: 33, el: 35, dist: 520, lado: 0, alto: 0.2 },
    escena: { luces: 1 },
    titulo: { es: "Jardín abierto. Techo cuando hace falta.", en: "Open garden. A roof when you need one." },
    linea: { es: "Un lugar al aire libre para tu evento en Wynwood, Miami.", en: "An outdoor venue for your event in Wynwood, Miami." },
  },
  {
    id: "jardin", luz: "dia", oscuro: false,
    camara: { mira: [70, 6, 136], az: 4, el: 21, dist: 172, lado: 0.15 }, movil: { mira: [70, 6, 138], az: 3, el: 28, dist: 262, lado: 0, alto: 0.17 },
    escena: { gente: 1 },
    titulo: { es: "El Jardín", en: "The Garden" },
    linea: { es: "Un paseo entre palmeras reales que termina en el mural.", en: "A walkway between royal palms that ends at the mural." },
    dato: { cifra: "~600", es: "personas de pie", en: "guests standing" }, dato2: { cifra: "~18.000", es: "ft² al aire libre", en: "sq ft open-air" },
    foto: { src: F + "entrada.webp", prof: F + "entrada-p.webp", camara: { mira: [70, 9, 104], az: 0, el: 2, dist: 132, fov: 50 },
      alt: { es: "La entrada real del jardín: setos, palmeras y el mural al fondo", en: "The real garden entrance: hedges, palms and the mural at the end" }, pie: { es: "Foto real, noviembre de 2026", en: "Real photo, November 2026" } },
  },
  {
    id: "pabellon", luz: "dia", oscuro: false,
    camara: { mira: [38, 20, 172], az: 210, el: 29, dist: 192, lado: 0.13 }, movil: { mira: [34, 18, 174], az: 204, el: 32, dist: 268, lado: 0, alto: 0.16 },
    escena: { mesas: 1, mesasFuera: 1, techoPaja: 1 },
    titulo: { es: "El Pabellón", en: "The Pavilion" },
    linea: { es: "Techo de paja sobre postes de madera, abierto por los cuatro lados.", en: "A thatched roof on timber posts, open on all four sides." },
    dato: { cifra: "~300", es: "personas sentadas", en: "guests seated" }, dato2: { cifra: "~4.000", es: "ft² bajo techo", en: "sq ft covered" },
    foto: { src: F + "lounge.webp", prof: F + "lounge-p.webp", camara: { mira: [31, 9, 168], az: 0, el: 1, dist: 52, fov: 58 }, escena: { techoPaja: 0 },
      alt: { es: "Bajo el Pabellón, con el montaje de una producción anterior", en: "Under the Pavilion, set up by a past production" }, pie: { es: "Foto real, montaje de una producción anterior", en: "Real photo, set up by a past production" } },
  },
  {
    id: "lluvia", luz: "lluvia", oscuro: true,
    camara: { mira: [31, 9, 172], az: 196, el: 4, dist: 64, fov: 52, lado: 0.12 }, movil: { mira: [31, 9, 172], az: 192, el: 5, dist: 64, fov: 66, lado: 0, alto: 0.15 },
    escena: { mesas: 1, bajoTecho: 1, lluvia: 1, luces: 0.7 },
    titulo: { es: "Si llueve, sigue la fiesta.", en: "If it rains, the party goes on." },
    linea: { es: "El Pabellón cubre la lluvia que cae derecha. Con viento, se suman cortinas laterales.", en: "The Pavilion handles rain that falls straight down. On a windy day, add side walls." },
    dato: { cifra: "~4.000", es: "ft² secos", en: "sq ft that stay dry" },
  },
  {
    id: "montaje", luz: "tarde", oscuro: true,
    camara: { mira: [42, 4, 118], az: -63, el: 31, dist: 158, lado: 0.12 }, movil: { mira: [34, 4, 120], az: -60, el: 38, dist: 240, lado: 0, alto: 0.16 },
    escena: { camion: 1, barra: 1, coctel: 1, luces: 0.55 },
    titulo: { es: "Tú traes la producción.", en: "You bring the production." },
    linea: { es: "Tu catering, tu barra, tu DJ. La carga entra por su propio portón en NW 1st Ct.", en: "Your caterer, your bar, your DJ. Load-in has its own gate on NW 1st Ct." },
    dato: { cifra: "2", es: "entradas: invitados y carga", en: "entrances: guests and freight" },
  },
  {
    id: "noche", luz: "noche", oscuro: true,
    camara: { mira: [50, 8, 222], az: 52, el: 14, dist: 172, lado: 0.12 }, movil: { mira: [44, 8, 222], az: 48, el: 20, dist: 262, lado: 0, alto: 0.17 },
    escena: { luces: 1, escenario: 1, fiesta: 1, barra: 1 },
    titulo: { es: "Y entonces cae la noche.", en: "Then night falls." },
    linea: { es: "Así se puede ver montado. Las luces y el escenario los trae tu equipo.", en: "This is how a setup can look. Your team brings the lights and the stage." },
    foto: { src: F + "noche.webp", prof: F + "noche-p.webp", camara: { mira: [70, 0, 160], az: 90, el: 87, dist: 118, fov: 46 }, movil: { src: F + "noche-v.webp", prof: F + "noche-v-p.webp", camara: { mira: [70, 0, 160], az: 0, el: 87, dist: 118, fov: 46 } },
      alt: { es: "Una noche real en el club, vista desde arriba: alfombra roja entre las palmeras", en: "A real night at the club from above: a red carpet between the palms" }, pie: { es: "Foto real de una producción anterior", en: "Real photo from a past production" } },
  },
  {
    id: "edificio", luz: "noche", oscuro: true,
    camara: { mira: [64, 8, 56], az: 24, el: 42, dist: 212, lado: 0.15 }, movil: { mira: [64, 8, 58], az: 22, el: 50, dist: 330, lado: 0, alto: 0.17 },
    escena: { cubierta: 1, altillo: 1, luces: 0.7 },
    titulo: { es: "¿Y adentro? El edificio.", en: "Need indoors? There's the building." },
    linea: { es: "Salón a doble altura, altillo con salas, cocina y baños. Se alquila aparte, para eventos u oficina.", en: "Double-height hall, mezzanine with rooms, kitchen and restrooms. Rented separately, for events or as an office." },
    foto: { src: F + "salon.webp", prof: F + "salon-p.webp", camara: { mira: [64, 9, 70], az: -30, el: 6, dist: 60, fov: 58 },
      alt: { es: "El salón pintado de blanco, con una galería de ejemplo", en: "The hall painted white, with a sample gallery setup" }, pie: { es: "Visualización: pintura y montaje de ejemplo", en: "Rendering: paint and sample setup" } },
  },
];
