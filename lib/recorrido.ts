import type { Idioma } from "./i18n";

/**
 * LAS OCHO PREGUNTAS DE QUIEN PRODUCE UN EVENTO, CON SU RESPUESTA. Nacieron como guion del recorrido narrado (sep-2026), que el
 * 24-dic-2026 reemplazó la maqueta 3D (lib/maqueta.ts). El texto se queda porque es lo que los asistentes de IA leen en /llms.txt.
 */
export interface Capitulo { id: string; pregunta: Record<Idioma, string>; texto: Record<Idioma, string> }

export const CAPITULOS: Capitulo[] = [
  {
    "id": "recinto",
    "pregunta": {
      "es": "El recinto",
      "en": "The venue"
    },
    "texto": {
      "es": "Bienvenido a Club Wynwood. Lo que ves es el recinto desde el aire: unos dieciocho mil pies cuadrados al aire libre, con césped, dos hileras de palmeras reales y setos alrededor. Junto al paseo, el pabellón techado. Y de la calle al edificio, un paseo pavimentado por donde entra todo. Se alquila solo el exterior: tú traes la producción, nosotros entregamos el espacio.",
      "en": "Welcome to Club Wynwood. This is the venue from the air: about eighteen thousand square feet outdoors, with turf, two rows of real palms and hedges all around. Next to the walkway is the covered Pavilion, and a paved walkway runs from the street to the building. You rent only the outdoor space: you bring the production, and we provide the venue."
    }
  },
  {
    "id": "aforo",
    "pregunta": {
      "es": "Aforo: 600 de pie · 300 sentados",
      "en": "Capacity: 600 standing · 300 seated"
    },
    "texto": {
      "es": "¿Cabe tu evento? Hasta seiscientas personas de pie: así se ven, a escala, dentro del jardín. O unas trescientas sentadas: aquí van veinticuatro mesas redondas de diez y una mesa imperial de sesenta a lo largo del paseo, dibujadas a la misma escala, y sobra pasillo entre mesa y mesa. Por encima de eso no entra, y preferimos decírtelo antes de la visita.",
      "en": "Will your event fit? Up to six hundred people standing — this is what that looks like, to scale, in the Garden. Or about three hundred seated: here are twenty-four round tables of ten and one sixty-seat banquet table along the walkway, drawn to the same scale, with room to walk between them. If your event is bigger than that, it won't fit, and we'd rather tell you before the site visit."
    }
  },
  {
    "id": "lluvia",
    "pregunta": {
      "es": "Plan de lluvia: pabellón de 4 000 ft²",
      "en": "Rain plan: the 4,000 sq ft Pavilion"
    },
    "texto": {
      "es": "¿Y si llueve? Para eso está el pabellón: cuatro mil pies cuadrados bajo techo de paja, sobre postes de madera y abierto por los cuatro costados. Protege del sol y del agua que cae recta. Lo que no para es el viento con lluvia, así que para un evento de invierno conviene presupuestar carpa lateral. El resto del jardín queda al aire, y en Miami eso decide la fecha más que cualquier otra cosa.",
      "en": "What if it rains? That's what the Pavilion is for: four thousand square feet under a thatched roof on timber posts, open on all four sides. It keeps out the sun and rain that falls straight down, but not wind-driven rain, so for a winter event, budget for side walls. The rest of the Garden is open-air, and in Miami that affects your date more than anything else."
    }
  },
  {
    "id": "carga",
    "pregunta": {
      "es": "Acceso y load-in",
      "en": "Access and load-in"
    },
    "texto": {
      "es": "¿Por dónde entra la producción? La carga tiene su propia entrada, aparte de la principal: por NW 1st Ct, a la franja pavimentada junto al edificio, continua y a nivel. Un camión de cuarenta pies descarga a un paso del pabellón y de la puerta, sin pisar césped. La entrada principal, por el estacionamiento y el paseo, queda para tus invitados. El ancho exacto del portón, la potencia disponible y el resto de las medidas se levantan contigo en la visita y se entregan por escrito.",
      "en": "How does your production get in? Vendors have their own entrance, separate from the main one: from NW 1st Ct onto the flat paved strip along the building. A forty-foot truck unloads a few steps from the Pavilion and the door without touching the turf. The main entrance, through the parking lot and the walkway, is kept for your guests. The exact gate width, the available power and the other measurements are checked with you at the site visit and confirmed in writing."
    }
  },
  {
    "id": "que-hay",
    "pregunta": {
      "es": "Infraestructura incluida",
      "en": "What's included"
    },
    "texto": {
      "es": "¿Qué hay, y qué no? Hay seis cabañas amuebladas en hilera, mesas de picnic fijas y un área donde montar barra, con licencia de licor propia. El edificio del fondo, donde termina el paseo, tiene dos niveles: abajo, un salón a doble altura con cocina y baños; arriba, un altillo con cuatro salas privadas. Se alquila aparte, como evento o como oficina, con su propia lámina, y resuelve camerinos, cocina de catering o plan B bajo techo. Al aire libre no hay cocina, ni cerramiento fijo, ni climatización: el catering monta en el sitio. Producción, sonido, iluminación y mobiliario los trae tu equipo, y esa libertad es justamente la propuesta.",
      "en": "What's here, and what isn't? Six furnished cabanas in a row, fixed picnic tables and an area to set up a bar, under the venue's own liquor license. The building at the end of the walkway has two levels: downstairs, a double-height hall with a kitchen and restrooms; upstairs, a mezzanine with four private rooms. It's rented separately, for events or as an office, and can serve as green rooms, a catering kitchen or an indoor backup plan. Outdoors there's no kitchen, no walls and no climate control: your caterer sets up on site. Production, sound, lighting and furniture come with your team — and that freedom is the whole point."
    }
  },
  {
    "id": "montado",
    "pregunta": {
      "es": "Montaje tipo, nocturno",
      "en": "A sample night setup"
    },
    "texto": {
      "es": "¿Cómo se ve montado? Así, por ejemplo, de noche: el escenario sobre el estacionamiento, de frente al paseo, tu barra bajo el pabellón, el público en el césped y luz de ambiente entre las palmeras. Todo lo que ves encendido lo monta tu equipo. Lo que no se ve, el piso firme, la sombra y el paseo por donde entró todo, ya estaba.",
      "en": "What does it look like set up? Here's one example, at night: a stage in the parking lot facing the walkway, your bar under the thatched roof, the crowd on the turf and string lights between the palms. Everything you see lit up is brought in by your team. What you don't see — the firm ground, the shade and the walkway — was already here."
    }
  },
  {
    "id": "precio",
    "pregunta": {
      "es": "Tarifas y condiciones",
      "en": "Pricing and terms"
    },
    "texto": {
      "es": "¿Cuánto cuesta? No publicamos tarifas, y no es por esconderlas: el paquete se arma contra tu evento, según la fecha, el espacio que uses y el montaje. Cuéntanos qué tienes en mente y respondemos con disponibilidad real y condiciones, por escrito.",
      "en": "How much does it cost? We don't publish rates, and not because we're hiding them: the price is built around your event — the date, the space you use and your setup. Tell us what you have in mind, and we'll reply in writing with real availability and terms."
    }
  },
  {
    "id": "ahora",
    "pregunta": {
      "es": "Disponibilidad y visita técnica",
      "en": "Availability and site visit"
    },
    "texto": {
      "es": "¿Y ahora? El exterior y el edificio ya están disponibles; el edificio se alquila aparte. Si el sitio te sirve, pide disponibilidad con tu fecha y tu número de invitados. Si quieres verlo, coordinamos la visita y levantamos contigo la ficha técnica. Gracias por el recorrido.",
      "en": "What's next? The outdoor venue and the building are available now; the building is rented separately. If the venue works for you, request availability with your date and guest count. If you'd like to see it in person, we'll schedule a site visit and go through the spec sheet with you. Thanks for taking the tour."
    }
  }
];

export const transcripcion = (c: Capitulo, lang: Idioma) => c.texto[lang];
