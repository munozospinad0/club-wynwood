import type { Articulo } from "../tipos";

export const calendario: Articulo = {
  clave: "calendario",
  estado: "borrador",
  fecha: "2027-01-21",
  tema: "temporada",
  foto: "noche",
  title: {
    es: "Calendario de eventos en Miami: febrero a mayo de 2027",
    en: "Miami Events Calendar: February to May 2027",
  },
  description: {
    es: "Las fechas de 2027 que llenan Miami: Boat Show, SOBEWFF, Calle Ocho, Miami Open, Ultra y Fórmula 1. Qué semanas evitar y cuáles aprovechar para tu evento.",
    en: "The 2027 dates that fill Miami: Boat Show, SOBEWFF, Calle Ocho, Miami Open, Ultra and Formula 1. Which weeks to avoid and which to use for your event.",
  },
  h1: {
    es: "Calendario de Miami de febrero a mayo de 2027: qué semanas se llenan",
    en: "Miami calendar, February to May 2027: which weeks fill up",
  },
  respuesta: {
    es: "Entre febrero y mayo de 2027 Miami encadena el Boat Show (10 al 14 de febrero), SOBEWFF (25 al 28 de febrero), Calle Ocho (14 de marzo), el Miami Open (14 al 28 de marzo), Ultra (26 al 28 de marzo) y la Fórmula 1 (30 de abril al 2 de mayo). Si tu evento no depende de ellos, busca las semanas intermedias.",
    en: "Between February and May 2027, Miami runs through the Boat Show (February 10–14), SOBEWFF (February 25–28), Calle Ocho (March 14), the Miami Open (March 14–28), Ultra (March 26–28) and Formula 1 (April 30–May 2). If your event doesn't depend on them, look at the weeks in between.",
  },
  secciones: [
    {
      titulo: { es: "Febrero", en: "February" },
      parrafos: { es: ["Tres eventos grandes, dos en la misma semana:"], en: ["Three large events, two of them in the same week:"] },
      lista: {
        es: [
          "Miami International Boat Show: del 10 al 14 de febrero [1].",
          "Coconut Grove Arts Festival: del 13 al 15 de febrero [2].",
          "South Beach Wine & Food Festival: del 25 al 28 de febrero [3].",
        ],
        en: [
          "Miami International Boat Show: February 10–14 [1].",
          "Coconut Grove Arts Festival: February 13–15 [2].",
          "South Beach Wine & Food Festival: February 25–28 [3].",
        ],
      },
    },
    {
      titulo: { es: "Marzo", en: "March" },
      parrafos: { es: ["El mes más cargado. El último fin de semana coinciden el cierre del Miami Open y Ultra:"], en: ["The busiest month. On the last weekend, the end of the Miami Open overlaps with Ultra:"] },
      lista: {
        es: [
          "Calle Ocho: domingo 14 de marzo, de 11:00 a. m. a 7:00 p. m. [4].",
          "Miami Open: del 14 al 28 de marzo [5].",
          "Winter Music Conference: del 24 al 26 de marzo [6].",
          "Ultra Music Festival: del 26 al 28 de marzo [7].",
        ],
        en: [
          "Calle Ocho: Sunday, March 14, 11 a.m. to 7 p.m. [4].",
          "Miami Open: March 14–28 [5].",
          "Winter Music Conference: March 24–26 [6].",
          "Ultra Music Festival: March 26–28 [7].",
        ],
      },
    },
    {
      titulo: { es: "Abril y mayo", en: "April and May" },
      parrafos: {
        es: ["Entre el 28 de marzo y el 30 de abril no hay en esta lista ningún evento de esa escala. Después llega el Gran Premio de Miami de Fórmula 1, del 30 de abril al 2 de mayo, en Miami Gardens [8]."],
        en: ["Between March 28 and April 30 this list has no event of that size. Then comes the Formula 1 Miami Grand Prix, April 30 to May 2, in Miami Gardens [8]."],
      },
    },
    {
      titulo: { es: "Aprovechar la semana o esquivarla", en: "Use the week, or avoid it" },
      parrafos: {
        es: [
          "Si tu público ya viene a la ciudad, una marca o una productora puede sumarse a esas fechas: una cena durante el Boat Show, una activación en la semana de Ultra. Reserva antes hoteles, proveedores y personal, porque compiten por los mismos días.",
          "Si tus invitados viajan solo por ti (una boda, un offsite), las semanas del 1 al 7 de febrero, del 1 al 12 de marzo y casi todo abril dejan más aire. En cualquier caso, confirma las fechas en la página oficial de cada evento: pueden cambiar.",
        ],
        en: [
          "If your audience is already coming to town, a brand or production can build on those dates: a dinner during the Boat Show, an activation in Ultra week. Book hotels, vendors and crew early, because everyone wants them on the same days.",
          "If your guests are traveling just for you (a wedding, an offsite), February 1–7, March 1–12 and most of April leave more room. Either way, check the dates on each event's official page: they can change.",
        ],
      },
    },
    {
      titulo: { es: "Si tu fecha necesita permiso", en: "If your date needs a permit" },
      parrafos: {
        es: ["La Ciudad de Miami pide al menos 30 días para eventos especiales de hasta 1.000 personas y 45 para los mayores [9]. Para un evento la semana de Ultra, eso es finales de febrero."],
        en: ["The City of Miami asks for at least 30 days for special events of up to 1,000 people and 45 for larger ones [9]. For an event in Ultra week, that means late February."],
      },
    },
  ],
  fuentes: [
    { nombre: "Miami International Boat Show", url: "https://www.miamiboatshow.com" },
    { nombre: "Coconut Grove Arts Festival", url: "https://www.cgaf.com" },
    { nombre: "South Beach Wine & Food Festival", url: "https://sobewff.org" },
    { nombre: "Carnaval Miami, Calle Ocho", url: "https://carnavalmiami.com/events/calle-ocho/" },
    { nombre: "Miami Open", url: "https://www.miamiopen.com" },
    { nombre: "Winter Music Conference", url: "https://wintermusicconference.com" },
    { nombre: "Ultra Music Festival", url: "https://ultramusicfestival.com" },
    { nombre: "Greater Miami & Miami Beach, Formula 1 Miami Grand Prix 2027", url: "https://www.miamiandbeaches.com/event/formula-one-miami-grand-prix/17794" },
    { nombre: "City of Miami, Special Events", url: "https://www.miami.gov/specialevents" },
  ],
  enlaces: ["corporativo", "popups", "offsite"],
};
