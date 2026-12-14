"use strict";

// Public editorial features. A CMS entry with the same slug takes precedence,
// including when an editor has intentionally kept that entry private.
const features = [
  {
    slug: "vuelos-invierno-cancun-2026",
    date: "2026-12-10",
    title_es: "Cancún suma vuelos desde Acapulco y Los Cabos este invierno",
    title_en: "Cancún adds winter flights from Acapulco and Los Cabos",
    excerpt_es: "El aeropuerto amplía sus conexiones nacionales. Para la temporada también se anunciaron rutas desde Canadá y Estados Unidos.",
    excerpt_en: "The airport adds domestic connections, with seasonal routes from Canada and the United States also announced.",
    content_es: `El Gobierno de Quintana Roo confirmó el 10 de diciembre que el aeropuerto de Cancún ya cuenta con enlaces directos desde Acapulco y Los Cabos. El anuncio distingue estas rutas de los servicios de temporada previstos para Halifax, Windsor y Tampa. [1]
## Qué revisar antes de viajar
Si planeas venir a conocer una propiedad, comprueba los días de operación tanto de ida como de vuelta. En una conexión de temporada, la frecuencia que encuentres en diciembre puede cambiar para una segunda visita.
Para aprovechar una estancia corta, agrupa las visitas por zona y reserva tiempo para recorrer el trayecto que harías a diario. La distancia al aeropuerto es solo una parte del recorrido.`,
    content_en: `On December 10, the state of Quintana Roo confirmed that Acapulco and Los Cabos now have direct air links to Cancún. The update also announced seasonal service from Halifax, Windsor and Tampa. [1]
## Planning a visit
If you are flying in to see a property, check the operating days for both legs of your trip. A seasonal route available in December may have a different schedule when you return.
For a short stay, group viewings by neighborhood. Leave time to try a typical weekday trip from the property as well as the drive to the airport.`,
    source: "Gobierno de Quintana Roo · Conectividad aérea de invierno",
    url: "https://qroo.gob.mx/quintana-roo-preve-recibir-cerca-de-tres-millones-de-visitantes-en-diciembre-mara-lezama/",
  },
  {
    slug: "inversion-obra-publica-cancun-2026",
    date: "2026-12-08",
    title_es: "Cancún amplía su programa de obras y prevé modernizar los semáforos",
    title_en: "Cancún expands its public works program with traffic signal upgrades",
    excerpt_es: "El Cabildo aprobó más recursos para obras en el municipio. Entre los proyectos figuran cruces peatonales y la primera etapa del Distrito Deportivo.",
    excerpt_en: "The city council approved more funding for municipal works, including pedestrian crossings and the first phase of the sports district.",
    content_es: `El 8 de diciembre, el Cabildo de Benito Juárez aprobó sumar 247 millones de pesos al programa de inversión de 2026. Con el ajuste, el presupuesto anual de obra pública del municipio alcanza 1,243 millones de pesos. Esa cifra abarca el conjunto de proyectos municipales. [1]
## Qué cambia en los traslados
El plan contempla conectar semáforos al centro de control y mejorar los cruces para peatones. También incluye la primera etapa del Distrito Deportivo. La aprobación de recursos es un paso previo a la ejecución de las obras. [1]
Al comparar dos viviendas, recorre la ruta a pie hasta la parada de transporte o el comercio más cercano. Fíjate en los cruces que ya están disponibles y mide el tiempo de espera en hora pico.`,
    content_en: `On December 8, the Benito Juárez council added MXN 247 million to its 2026 investment program. The revised MXN 1.243 billion budget covers the municipality's full year of public works. [1]
## What to look for on your commute
Plans include linking traffic signals to the control center, improving pedestrian crossings and starting the first phase of the sports district. The announcement concerns funding. Construction and opening dates are separate milestones. [1]
When comparing homes, walk to the nearest bus stop or neighborhood store. Check where you can cross today and how long it takes at rush hour.`,
    source: "Municipio de Benito Juárez · Programa de Inversión Anual 2026",
    url: "https://cancun.gob.mx/cancun/noticias/leer/4569",
  },
  {
    slug: "ruta-mar-playas-cancun-diciembre-2026",
    date: "2026-12-02",
    title_es: "Ruta Mar regresa con transporte gratuito a cuatro playas de Cancún",
    title_en: "Ruta Mar brings back free rides to four Cancún beaches",
    excerpt_es: "Las Perlas, Langosta, Tortugas y Forum vuelven a estar conectadas con la zona urbana. La parada de Caracol solo funciona en el regreso.",
    excerpt_en: "Las Perlas, Langosta, Tortugas and Forum are again linked to the city. The Caracol stop is available only on the return journey.",
    content_es: `El Ayuntamiento de Benito Juárez anunció la reactivación de Ruta Mar a partir del 5 de diciembre. El servicio gratuito permite llegar desde la ciudad a cuatro playas públicas de la Zona Hotelera. [1]
## Horarios para planear la vuelta
El municipio indicó salidas hacia la costa entre las 10:00 y las 18:00. Los regresos se programaron de 11:00 a 19:00. Playa Caracol figura como parada adicional únicamente de vuelta a la ciudad. [1]
Si estás conociendo una colonia, ubica primero el punto de salida más cercano y consulta los días de servicio en el aviso municipal. Suma al trayecto los minutos a pie desde la vivienda hasta la parada.`,
    content_en: `Benito Juárez announced that Ruta Mar would resume on December 5. The free service links the city to four public beaches in the Hotel Zone. [1]
## Planning the ride home
The city announced departures toward the coast from 10 a.m. to 6 p.m. and return trips from 11 a.m. to 7 p.m. Playa Caracol is an extra stop available only on the way back to the city. [1]
If you are exploring a neighborhood, locate the nearest departure point and check the operating days in the city notice. Include the walk from the property to the stop when comparing journey times.`,
    source: "Municipio de Benito Juárez · Regreso de Ruta Mar",
    url: "https://cancun.gob.mx/cancun/noticias/leer/4540",
  },
];

const records = features.map(({date, source, url, ...article}) => ({
  ...article,
  id: "news-" + article.slug,
  status: "published",
  author_name: "Puerto Cancún Center",
  source_links: [{ id: 1, title: source, url, publishedAt: date }],
  published_at: date + "T17:00:00Z",
  created_at: date + "T17:00:00Z",
  updated_at: date + "T17:00:00Z",
}));

// Bind as data so dates, language, topic and pagination follow the CMS rules.
function publicBlogSource(params, slug) {
  if (slug !== undefined && !records.some(article => article.slug === slug)) return "blog_posts";
  const position = params.push(JSON.stringify(records));
  return `(SELECT * FROM blog_posts
    UNION ALL
    SELECT local.* FROM jsonb_populate_recordset(NULL::blog_posts, $${position}::jsonb) AS local
    WHERE NOT EXISTS (SELECT 1 FROM blog_posts AS cms WHERE cms.slug = local.slug)) AS archive`;
}

module.exports = { publicBlogSource };
