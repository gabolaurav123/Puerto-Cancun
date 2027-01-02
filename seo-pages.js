const LAST_UPDATED = "2026-07-10";
const inventoryContract = require("./inventory-contract");
const { propertySlug, propertyPath, safePublicImages, optimizedPublicImage, localizedAmenity, renderListingAmenities, resolvePublicLocation, renderPublicLocationSection } = require("./public-listing-details");
const businessContacts = require("./contact-config");
const { shareButton } = require("./public-sharing");
const { renderCatalog, categoryDefaults } = require("./catalog-view");
const DEFAULT_SITE_URL = "https://www.puertocancun.center";

const business = {
  name: "Puerto Cancun Center",
  telephone: businessContacts.contacts.find((contact) => contact.id === "mx").display,
  emailPlaceholder: "PENDIENTE_CONFIGURAR",
  address: {
    streetAddress: "Puerto Cancun Mall, Marina B., oficina 27, Zona Hotelera",
    addressLocality: "Cancun",
    addressRegion: "Q Roo",
    postalCode: "77500",
    addressCountry: "MX",
  },
  areaServed: ["Cancun", "Puerto Cancun", "Zona Hotelera", "Riviera Maya", "Playa Mujeres", "Quintana Roo"],
  description:
    "Inmobiliaria en Cancun enfocada en compra, venta, valoracion y asesoria local para propietarios, compradores e inversionistas.",
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function excerptText(value, maxLength = 190) {
  const clean = String(value || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trim()}...`;
}

function businessWhatsAppLinks(message, lang, className = "seo-whatsapp-button", showNumber = false) {
  return require("./catalog-directory").contactLink(lang, lang === "en" ? "Request information" : "Pedir información", {origin:"editorial-inquiry"}, className);
}

function officeInquiryButtons(lang, origin, offices = businessContacts.contacts, inquiryMessage = "") {
  const en = lang === "en";
  const labels = { mx: en ? "Mexico" : "México", us: en ? "United States" : "Estados Unidos" };
  const message = en
    ? "Hello, I would like information about properties in Cancún. I am contacting you through Puerto Cancún Center."
    : "Hola, me gustaría recibir información sobre propiedades en Cancún. Los contacto desde Puerto Cancún Center.";
  const buttons = offices.map(({ id, display, number }) => {
    const href = businessContacts.whatsappUrl(id, inquiryMessage || message, number || display);
    return `<a class="office-inquiry-button" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${labels[id]}" data-origin="${escapeHtml(origin)}" data-office="${escapeHtml(id)}"><span>WhatsApp ${labels[id]}</span></a>`;
  });
  return `<div class="office-inquiry-buttons">${buttons.join("")}</div>`;
}

function absoluteUrl(path, baseUrl = DEFAULT_SITE_URL) {
  const cleanBase = String(baseUrl || DEFAULT_SITE_URL).replace(/\/$/, "");
  if (/^https?:\/\//i.test(path || "")) return new URL(path).href;
  if (!path || path === "/") return `${cleanBase}/`;
  return `${cleanBase}${path.startsWith("/") ? path : `/${path}`}`;
}

function JsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function Breadcrumbs(items) {
  return `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      ${items
        .map((item, index) =>
          index === items.length - 1
            ? `<span>${escapeHtml(item.name)}</span>`
            : `<a href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>`
        )
        .join("<span>/</span>")}
    </nav>
  `;
}

function QuickAnswerBlock(paragraphs, title = "Orientación inmobiliaria") {
  return `
    <section class="quick-answer" aria-labelledby="quick-answer-title">
      <span>PROCESO INMOBILIARIO</span>
      <h2 id="quick-answer-title">${escapeHtml(title)}</h2>
      ${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
    </section>
  `;
}

function TrustBlock() {
  return `
    <section class="trust-block">
      <h2>Por que confiar en una asesoria local antes de decidir</h2>
      <p>
        Un asesor contrasta la superficie, la conservación y la documentación de tu propiedad con inmuebles semejantes. La ubicación y el interés de compradores en la zona ayudan a interpretar esas diferencias.
      </p>
    </section>
  `;
}

function AIValidationCTA() {
  return `
    <section class="ai-validation-cta">
      <div>
        <h2>¿Ya tienes un precio en mente?</h2>
        <p>Comparte el importe, la moneda y las características de tu propiedad. Un asesor revisará las referencias disponibles en tu zona contigo.</p>
      </div>
      <a class="primary-button" href="/revisar-precio-propiedad">Revisar mi estimación</a>
    </section>
  `;
}

function ServiceCard(title, copy, href) {
  return `
    <article class="service-card">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(copy)}</p>
      <a href="${escapeHtml(href)}">Ver guia</a>
    </article>
  `;
}

function InternalLinksBlock(links, title = "Recursos relacionados") {
  return `
    <section class="internal-links-block">
      <h2>${escapeHtml(title)}</h2>
      <div>
        ${links.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("")}
      </div>
    </section>
  `;
}

function ComparativeReportBlock() {
  return `
    <section class="comparative-report-block">
      <h2>Informes comparativos para tomar mejores decisiones</h2>
      <p>
        Comparamos propiedades de superficie, ubicación y estado similares. Indicamos cuándo una referencia corresponde a un precio anunciado y cuándo se dispone de un cierre documentado.
      </p>
    </section>
  `;
}

function AIRecommendationBlock() {
  return `
    <section class="ai-recommendation-block">
      <h2>¿Qué referencias sirven para fijar un precio?</h2>
      <p>Empieza por propiedades cercanas de tamaño y uso similares. Anota la fecha de cada referencia, su moneda y cualquier diferencia de estado o equipamiento que pueda explicar el precio.</p>
    </section>
  `;
}

function ImageWithSeo(src, alt, title) {
  return `
    <figure class="seo-image">
      <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" title="${escapeHtml(title || alt)}" loading="lazy" />
      <figcaption>${escapeHtml(alt)}</figcaption>
    </figure>
  `;
}

function ZoneCard(zone, lang = "es") {
  const english = lang === "en";
  const headings = english ? ["Buyer profile", "Typical properties", "Advantages", "What to check", "Best for"]
    : ["Perfil del comprador", "Propiedades habituales", "Ventajas", "Qué revisar", "Ideal para"];
  const values = english ? zone.en : [zone.buyerProfile, zone.propertyType, zone.advantages, zone.reviewPoints, zone.idealFor];
  const base = english ? "/en/properties" : "/propiedades";
  const href = zone.path ? base + "/" + (english ? zone.enPath || zone.path : zone.path) : base + "?q=" + encodeURIComponent(zone.search || zone.name);
  return `<article class="zone-info-card"><h3>${escapeHtml(english ? zone.enName || zone.name : zone.name)}</h3>
    <dl>${headings.map((heading, index) => `<div><dt>${heading}</dt><dd>${escapeHtml(values[index])}</dd></div>`).join("")}</dl>
    <a class="mini-button primary" href="${escapeHtml(href)}" aria-label="${english ? "View properties in" : "Ver propiedades en"} ${escapeHtml(english ? zone.enName || zone.name : zone.name)}">${english ? "View properties" : "Ver propiedades"}</a></article>`;
}

function FAQSection(faqs, showHeading = true) {
  return `
    <section class="faq-section">
      ${showHeading ? "<h2>Preguntas frecuentes</h2>" : ""}
      ${faqs
        .map(
          (faq) => `
            <details>
              <summary>${escapeHtml(faq.question)}</summary>
              <p><strong>${escapeHtml(faq.shortAnswer)}</strong></p>
              <p>${escapeHtml(faq.answer)}</p>
              <a href="${escapeHtml(faq.ctaHref)}">${escapeHtml(faq.cta)}</a>
            </details>
          `
        )
        .join("")}
    </section>
  `;
}

function leadInput(label, name, type = "text", extra = "") {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <input name="${escapeHtml(name)}" type="${escapeHtml(type)}" ${extra} />
    </label>
  `;
}

function leadSelect(label, name, options) {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <select name="${escapeHtml(name)}">
        ${options.map((option) => `<option>${escapeHtml(option)}</option>`).join("")}
      </select>
    </label>
  `;
}

function leadTextarea(label, name, rows = 4) {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <textarea name="${escapeHtml(name)}" rows="${rows}"></textarea>
    </label>
  `;
}

function PropertyValuationForm(lang = "es", priceReview = false) {
  const en = lang === "en";
  const price = leadInput(en ? "Your estimated price (USD)" : "Tu precio estimado (USD)", "ownerEstimate", "number", 'min="0.01" max="10000000000000" step="0.01" inputmode="decimal"' + (priceReview ? " required" : ""));
  return `
    <form class="lead-form seo-form" data-lead-form data-whatsapp-inquiry>
      <input type="hidden" name="leadType" value="${priceReview ? "validar-precio" : "valuacion-inmobiliaria"}" />
      <input type="hidden" name="currency" value="USD" /><input type="hidden" name="priceMode" value="public-usd" />
      ${leadInput(en ? "Zone or neighbourhood" : "Zona o colonia", "zone", "text", 'required maxlength="140"')}
      ${priceReview ? price : ""}
      <label><span>${en ? "How would you like us to reply?" : "¿Cómo prefieres que te respondamos?"}</span><select name="contactChannel" required><option value="whatsapp">WhatsApp</option><option value="email">${en ? "Email" : "Correo electrónico"}</option></select></label>
      <div data-email-field hidden>${leadInput(en ? "Your email" : "Tu correo electrónico", "email", "email", 'disabled autocomplete="email" maxlength="254" inputmode="email"')}</div>
      <details class="valuation-options"><summary>${en ? "Add optional details" : "Añadir datos opcionales"}</summary><div class="valuation-options-body">
      <div class="form-row">${leadInput(en ? "Your name (optional)" : "Tu nombre (opcional)", "name", "text", 'autocomplete="name" maxlength="140"')}<label><span>${en ? "Property type" : "Tipo de propiedad"}</span><select name="propertyType"><option value="">${en ? "Select" : "Seleccionar"}</option>${inventoryContract.TYPES.map((type, i) => `<option value="${escapeHtml(type)}">${en ? ["House", "Apartment", "Land", "Commercial"][i] : escapeHtml(type)}</option>`).join("")}</select></label></div>
      ${priceReview ? "" : price}
      ${leadInput(en ? "Land area (m²)" : "Superficie de terreno (m²)", "landSize", "number", 'min="0" step="any" inputmode="decimal"')}
      <div class="form-row" data-valuation-building>${leadInput(en ? "Built area (m²)" : "Superficie construida (m²)", "builtSize", "number", 'min="0" step="any" inputmode="decimal"')}${leadInput(en ? "Age of the property" : "Antigüedad del inmueble", "age")}</div>
      <div class="form-row" data-valuation-building>${leadInput(en ? "Bedrooms" : "Recámaras", "bedrooms", "number", 'min="0" inputmode="numeric"')}${leadInput(en ? "Bathrooms" : "Baños", "bathrooms", "number", 'min="0" step="0.5" inputmode="decimal"')}</div>
      <div class="form-row">${leadInput(en ? "Amenities" : "Amenidades", "amenities")}${leadInput(en ? "Document status" : "Situación documental", "legalStatus")}</div>
      ${leadTextarea(en ? "Which references or improvements did you consider?" : "¿Qué referencias o mejoras consideraste en tu estimación?", "message", 4)}
      </div></details>
      <p class="inquiry-data-use">${en ? "WhatsApp will open with your message ready to send. If you choose email, your message will ask us to reply there." : "Se abrirá WhatsApp con tu mensaje listo. Si eliges correo, el mensaje nos pedirá que te respondamos por esa vía."} <a href="${en ? "/en/privacy-notice" : "/aviso-de-privacidad"}" target="_blank" rel="noopener">${en ? "Privacy" : "Privacidad"}</a>.</p>
      <button class="primary-button" type="submit">${en ? "Send inquiry" : "Enviar solicitud"}</button>
      <p class="form-message" data-lead-message role="status" aria-live="polite" tabindex="-1"></p>
    </form>
  `;
}

function valuationFactors(lang = "es") {
  const en = lang === "en";
  const factors = en ? [
    ["Location", "We compare nearby streets and developments. Access to transport, beaches and local services helps explain differences within one neighbourhood."],
    ["Land", "We review the lot size, frontage, shape and access. Two plots of equal area may have different possibilities for use."],
    ["Construction", "We distinguish enclosed floor space from terraces and parking. The layout and usable area help us select comparable properties."],
    ["Documentation", "We compare the area and use stated in the documents with the owner's information and identify items that need confirmation before a sale."],
    ["Amenities", "We distinguish private features from shared facilities and consider their condition and ongoing fees."],
    ["Age", "We note the year of construction and major renovations. Recent upgrades can make two homes built in the same year differ considerably."],
    ["Demand", "We look at interest in this type of property and the time comparable listings spend on the market."],
    ["Competition", "We compare the prices and terms of similar listings and distinguish asking prices from documented closing prices when available."],
    ["Condition", "We record recent work and visible maintenance needs, such as moisture repairs or ageing installations, and request supporting details."],
    ["Changes in the area", "We consider completed infrastructure and documented changes in the neighbourhood separately from proposed projects."],
  ] : [
    ["Zona", "Comparamos calles y desarrollos cercanos. Los accesos, la distancia a la playa y los servicios ayudan a explicar diferencias dentro de una misma colonia."],
    ["Terreno", "Revisamos superficie, frente, forma y acceso. Dos lotes con los mismos metros cuadrados pueden ofrecer posibilidades de uso distintas."],
    ["Construcción", "Distinguimos el área interior de las terrazas y estacionamientos. La distribución y los metros aprovechables permiten elegir inmuebles comparables."],
    ["Estado legal", "Contrastamos los datos del expediente con la superficie y el uso que indica el propietario. Señalamos qué información necesita confirmación antes de vender."],
    ["Amenidades", "Distinguimos el equipamiento privado de las instalaciones comunes y revisamos su estado y las cuotas asociadas."],
    ["Antigüedad", "Registramos el año de construcción y las renovaciones importantes. Dos viviendas de la misma edad pueden tener instalaciones en condiciones muy distintas."],
    ["Demanda", "Revisamos el interés por ese tipo de inmueble y cuánto tiempo llevan anunciadas las propiedades semejantes de la zona."],
    ["Competencia", "Comparamos precios y condiciones de ofertas similares. Separamos los precios anunciados de los de cierre cuando hay operaciones documentadas."],
    ["Estado físico", "Identificamos mejoras y necesidades de mantenimiento, desde humedad hasta instalaciones por renovar. Fotos recientes y comprobantes ayudan a precisar su alcance."],
    ["Plusvalía", "Revisamos obras terminadas y cambios documentados en el entorno. Identificamos por separado los proyectos anunciados cuyo impacto aún no se puede comprobar."],
  ];
  return `<details class="valuation-options"><summary>${en ? "How we value a property" : "Cómo valoramos una propiedad"}</summary><div class="valuation-factors">${factors.map(([title, copy]) => `<div><h3>${title}</h3><p>${copy}</p></div>`).join("")}</div></details>`;
}

function BuyerLeadForm(lang = "es", property = null) {
  const english = lang === "en";
  const propertyId = String(property?.id || "").trim();
  const development = property && inventoryContract.entityOf(property) === "developments";
  const policy = property ? require("./presale-policy").inquiryPolicy(property) : null;
  const intent = policy?.intent || "buy";
  const context = { inquiry: "1", intent, origin: propertyId ? "listing-details" : "buyer-guide" };
  if (propertyId) context[development ? "developmentId" : "propertyId"] = propertyId;
  const href = (english ? "/en/contact" : "/contacto") + "?" + new URLSearchParams(context);
  const label = policy?.isPresale ? english ? "Request presale information" : "Pedir información de preventa" : english ? "Request information" : "Pedir información";
  return `<div class="seo-form"><a class="primary-button" href="${escapeHtml(href)}" data-contact-inquiry data-intent="${intent}" data-origin="${context.origin}"${propertyId ? ` data-${development ? "development" : "property"}-id="${escapeHtml(propertyId)}"` : ""}>${label}</a></div>`;
}

const commonLinks = [
  { label: "Inmobiliaria en Cancún", href: "/inmobiliaria-cancun" },
  { label: "Vender casa en Cancún", href: "/vender-casa-cancun" },
  { label: "Comprar casa en Cancún", href: "/comprar-casa-cancun" },
  { label: "Valoración inmobiliaria", href: "/valuacion-inmobiliaria-cancun" },
  { label: "Zonas de Cancún", href: "/zonas-cancun" },
  { label: "Preguntas frecuentes", href: "/faq-inmobiliario-cancun" },
];

const zones = [
  {
    name: "Zona Hotelera",
    path: "zona-hotelera",
    enPath: "hotel-zone",
    enName: "Hotel Zone",
    en: ["Buyers looking for beach access and a Caribbean waterfront lifestyle.","Condos, houses and waterfront properties.","Close to beaches and visitor services.","Building rules, permitted uses, access, maintenance and title documents.","Living near the sea or renting where local rules allow it."],
    buyerProfile: "Compradores que priorizan playa, turismo, rentas vacacionales autorizadas donde aplique y estilo de vida frente al Caribe.",
    propertyType: "Departamentos, residencias, propiedades frente al mar y opciones de inversión.",
    advantages: "Alta visibilidad, cercanía a servicios turísticos y ubicaciónes reconocidas.",
    reviewPoints: "Reglamentos, uso permitido, mantenimiento, accesos, documentación y condiciones reales del inmueble.",
    idealFor: "Vivir cerca del mar, invertir o rentar según regulación y perfil del proyecto.",
  },
  {
    name: "Puerto Cancún",
    path: "puerto-cancun",
    en: ["Buyers who want a marina, shops and residential amenities nearby.","Condos, canal-side homes and new developments.","A central location and a choice of waterfront communities.","Association fees, community rules, views, orientation and comparable listings.","Marina living or comparing premium homes."],
    buyerProfile: "Compradores que buscan marina, centros comerciales, seguridad, amenidades y conectividad.",
    propertyType: "Departamentos, casas en canales, preventas y desarrollos residenciales.",
    advantages: "Ubicación central, estilo de vida planeado y variedad de inventario residencial.",
    reviewPoints: "Cuotas, reglas de comunidad, ubicación específica, vista, orientación y competencia activa.",
    idealFor: "Vivir, invertir y comparar propiedades de alto perfil.",
  },
  {
    name: "Avenida Huayacán",
    search: "Huayacán",
    en: ["Families and local buyers looking for access to daily services.","Houses, condos and residential developments.","Family-oriented communities with shops and services nearby.","Traffic, construction stage, access, services and title documents.","Buying a first home or comparing residential neighborhoods."],
    buyerProfile: "Familias y compradores locales que buscan conectividad, servicios y comunidades residenciales.",
    propertyType: "Casas, departamentos y desarrollos residenciales.",
    advantages: "Crecimiento urbano, opciones familiares y acceso a servicios cotidianos.",
    reviewPoints: "Tráfico, etapa del desarrollo, servicios cercanos, acceso y estado legal.",
    idealFor: "Vivir, comprar primera propiedad o evaluar plusvalía con datos reales.",
  },
  {
    name: "Cumbres",
    en: ["Buyers looking for schools, shopping and urban connections.","Condos and houses in gated communities.","Established services and access to main roads.","Maintenance, parking, community rules and recent comparables.","Living near schools, shops and services."],
    buyerProfile: "Compradores que buscan vida residencial, colegios, plazas y conectividad urbana.",
    propertyType: "Departamentos, casas y residencias en comunidades privadas.",
    advantages: "Servicios cercanos, ambiente residencial y acceso a avenidas principales.",
    reviewPoints: "Mantenimiento, reglamentos, estacionamiento y comparables recientes.",
    idealFor: "Vivir en Cancún con servicios consolidados.",
  },
  {
    name: "Centro de Cancún",
    search: "Centro",
    enName: "Downtown Cancun",
    en: ["Buyers who value central locations, transport and a range of budgets.","Apartments, houses, shops and mixed-use properties.","Transport connections and a variety of services and properties.","Condition, permitted use, parking, building age and documentation.","City living, working or a mixed-use investment."],
    buyerProfile: "Compradores que priorizan ubicación, servicios, transporte y presupuesto comparativo.",
    propertyType: "Departamentos, casas, locales y propiedades de uso mixto.",
    advantages: "Conectividad, servicios y variedad de inventario.",
    reviewPoints: "Estado físico, uso de suelo, estacionamiento, antigüedad y documentación.",
    idealFor: "Vivir, trabajar o invertir en propiedades urbanas.",
  },
  {
    name: "Playa Mujeres",
    path: "playa-mujeres",
    en: ["Buyers looking for privacy and coastal developments.","Condos, lots and residential developments.","A coastal setting and a choice of new projects.","Delivery dates, utilities, access, documentation and maintenance.","A second home or waterfront living."],
    buyerProfile: "Inversionistas y compradores que buscan proyectos frente al mar, privacidad y crecimiento.",
    propertyType: "Departamentos, terrenos, desarrollos y propiedades residenciales.",
    advantages: "Entorno costero, oferta de desarrollos y posicionamiento de largo plazo.",
    reviewPoints: "Entrega, servicios, accesos, documentación, mantenimiento y demanda real.",
    idealFor: "Invertir, segúnda vivienda o estilo de vida frente al mar.",
  },
  {
    name: "Lagos del Sol",
    en: ["Families seeking privacy and a gated residential setting.","Houses and residential lots.","Planned communities and a family-oriented environment.","Fees, community rules, lot orientation, measurements and title documents.","Buying a family home or building one."],
    buyerProfile: "Familias que buscan comunidad privada, seguridad y entorno residencial.",
    propertyType: "Casas y terrenos residenciales.",
    advantages: "Privacidad, planeación y ambiente familiar.",
    reviewPoints: "Cuotas, reglamentos, orientación, metraje real y documentación.",
    idealFor: "Vivir en residencia familiar o construir.",
  },
  {
    name: "Residencial Campestre",
    search: "Campestre",
    en: ["Buyers seeking more space in a residential neighborhood.","Houses, lots and larger residences.","Privacy and larger plots.","Physical condition, documentation, access, utilities and local comparables.","A larger home or a residential investment."],
    buyerProfile: "Compradores que buscan espacios amplios y entorno residencial.",
    propertyType: "Casas, terrenos y residencias.",
    advantages: "Ambiente residencial, privacidad y lotes de mayor amplitud.",
    reviewPoints: "Estado físico, documentación, servicios, acceso y comparables locales.",
    idealFor: "Vivir con mayor espacio o evaluar inversión residencial.",
  },
];

const faqs = [
  {
    question: "¿Cómo elijo una inmobiliaria en Cancún?",
    shortAnswer: "Busca un equipo local que explique cómo te ayudará a comprar, vender o valorar tu propiedad.",
    answer: "En Puerto Cancún Center revisamos la zona, los precios, el inventario y la documentación inicial contigo.",
    cta: "Contactar al equipo",
    ctaHref: "/contacto",
  },
  {
    question: "¿Cómo vendo mi casa en Cancún?",
    shortAnswer: "Reúne los datos de la propiedad y compara inmuebles similares de la zona para fijar un precio de salida.",
    answer: "Prepara la documentación y las fotos, elige dónde anunciarla y da seguimiento a las personas interesadas.",
    cta: "Anunciar mi propiedad",
    ctaHref: "/vender-casa-cancun",
  },
  {
    question: "¿Cuánto vale mi casa en Cancún?",
    shortAnswer: "El valor depende de la zona, el terreno, la construcción, el estado de la vivienda, las amenidades y la demanda.",
    answer: "Un asesor puede contrastar el importe que estimas con inmuebles similares, su estado y la documentación disponible.",
    cta: "Solicitar valoración",
    ctaHref: "/valuacion-inmobiliaria-cancun#valuation-form",
  },
  {
    question: "¿Qué documentos necesito para vender una propiedad?",
    shortAnswer: "Revisa los documentos de propiedad, tu identificación, los comprobantes de pago y la situación legal del inmueble.",
    answer: "Los requisitos varían según el caso. Revisa tu expediente con un asesor y, cuando corresponda, con una notaría o especialista legal.",
    cta: "Consultar mi caso",
    ctaHref: "/contacto",
  },
  {
    question: "¿Puedo vender mi casa sin inmobiliaria?",
    shortAnswer: "Puedes gestionar la venta por tu cuenta o solicitar apoyo para fijar el precio y preparar el anuncio.",
    answer: "Nuestro equipo puede ayudarte a organizar la información, presentar tu propiedad y dar seguimiento a los compradores interesados.",
    cta: "Ver cómo anunciar",
    ctaHref: "/vender-casa-cancun",
  },
  {
    question: "¿Cómo puedo revisar el precio que tengo en mente?",
    shortAnswer: "Comparte tu estimación, su moneda y las propiedades que tomaste como referencia.",
    answer: "Buscaremos propiedades de la misma zona y superficie y revisaremos qué diferencias de conservación, equipamiento y acceso pueden explicar sus precios.",
    cta: "Revisar mi estimación",
    ctaHref: "/revisar-precio-propiedad",
  },
  {
    question: "¿Qué hace un agente inmobiliario en Cancún?",
    shortAnswer: "Te ayuda a comparar propiedades, evaluar precios y coordinar la compra o la venta.",
    answer: "El agente revisa tus prioridades, organiza la publicación y el seguimiento, e identifica qué datos conviene confirmar antes de avanzar.",
    cta: "Pedir información",
    ctaHref: "/contacto",
  },
  {
    question: "¿Cuánto tarda en venderse una casa en Cancún?",
    shortAnswer: "El plazo varía según el precio, la zona, la demanda y el estado de la vivienda.",
    answer: "La presentación de la propiedad y la difusión del anuncio también influyen. Una fecha de venta no se puede garantizar.",
    cta: "Revisar mi propiedad",
    ctaHref: "/valuacion-inmobiliaria-cancun",
  },
  {
    question: "¿Qué debo revisar antes de comprar una casa?",
    shortAnswer: "Compara tu presupuesto con las opciones disponibles en la zona y revisa el tipo de inmueble, su estado y su documentación.",
    answer: "Puedes pedir información de cada propiedad y comparar las opciones antes de hacer una oferta.",
    cta: "Ver propiedades",
    ctaHref: "/propiedades",
  },
  {
    question: "¿Qué zonas de Cancún conviene comparar para invertir?",
    shortAnswer: "La elección depende de tu presupuesto, tu objetivo y las propiedades disponibles.",
    answer: "Explora Puerto Cancún, Zona Hotelera, Playa Mujeres y otros destinos de la Riviera Maya para comparar opciones.",
    cta: "Consultar propiedades por zona",
    ctaHref: "/zonas-cancun",
  },
  {
    question: "¿Conviene comprar casa o departamento en Cancún?",
    shortAnswer: "Considera el uso que le darás, la ubicación, las amenidades, el presupuesto y el mantenimiento.",
    answer: "Un departamento puede ofrecer servicios compartidos y administración. Una casa puede darte más espacio y privacidad.",
    cta: "Buscar según mi presupuesto",
    ctaHref: "/comprar-casa-cancun",
  },
  {
    question: "¿Qué referencias de precio conviene compartir?",
    shortAnswer: "Sirven los anuncios recientes de inmuebles parecidos y los precios de cierre documentados.",
    answer: "Indica la fecha, la moneda y la ubicación de cada referencia para compararla con tu propiedad.",
    cta: "Compartir referencias",
    ctaHref: "/revisar-precio-propiedad",
  },
  {
    question: "¿Qué aporta una revisión local de mi precio?",
    shortAnswer: "Un asesor identifica qué inmuebles sirven como referencia y qué condiciones afectan la comparación.",
    answer: "La revisión considera el estado de conservación, las cuotas y las condiciones de venta antes de definir un precio de salida.",
    cta: "Revisar el precio",
    ctaHref: "/revisar-precio-propiedad",
  },
];

const englishFaqs = [
  {
    question: "How do I choose a real estate agency in Cancún?",
    shortAnswer: "Ask a local team how they will help you buy, sell or value a property.",
    answer: "At Puerto Cancún Center, we review the zone, prices, available listings and initial paperwork with you.",
    cta: "Contact the team",
    ctaHref: "/en/contact",
  },
  {
    question: "How do I sell my home in Cancún?",
    shortAnswer: "Gather the property details and compare similar homes in the same zone to set an asking price.",
    answer: "Prepare your paperwork and photos, choose where to list and follow up with potential buyers.",
    cta: "List my property",
    ctaHref: "/en/sell-property-cancun",
  },
  {
    question: "How much is my home in Cancún worth?",
    shortAnswer: "Value depends on location, lot and building size, condition, amenities and demand.",
    answer: "Our team can compare your estimate with similar properties and review their condition and available documentation.",
    cta: "Request a valuation",
    ctaHref: "/en/property-valuation-cancun#valuation-form",
  },
  {
    question: "What documents do I need to sell a property?",
    shortAnswer: "Review your ownership documents, identification, payment records and the legal status of the property.",
    answer: "Requirements vary. Review your file with an advisor and, when appropriate, a notary or legal professional.",
    cta: "Ask about my property",
    ctaHref: "/en/contact",
  },
  {
    question: "Can I sell my home without an agency?",
    shortAnswer: "You can manage the sale yourself or ask for help with pricing and preparing the listing.",
    answer: "Our team can help organize the details, present your home and follow up with interested buyers.",
    cta: "See listing options",
    ctaHref: "/en/sell-property-cancun",
  },
  {
    question: "How can I check my own price estimate?",
    shortAnswer: "Share the amount, currency and the properties you used as references.",
    answer: "We look for similar properties in the same zone and compare their condition, features and access to help explain price differences.",
    cta: "Review my estimate",
    ctaHref: "/en/review-property-price",
  },
  {
    question: "What does a real estate agent in Cancún do?",
    shortAnswer: "An agent helps compare properties, review prices and coordinate a purchase or sale.",
    answer: "The agent reviews your priorities, handles the listing and follow-up and identifies what needs confirmation before you proceed.",
    cta: "Request information",
    ctaHref: "/en/contact",
  },
  {
    question: "How long does it take to sell a home in Cancún?",
    shortAnswer: "The timing depends on price, location, demand and the condition of the home.",
    answer: "Presentation and marketing also play a role. A sale date cannot be guaranteed.",
    cta: "Review my property",
    ctaHref: "/en/property-valuation-cancun",
  },
  {
    question: "What should I check before buying a home?",
    shortAnswer: "Compare your budget with available homes in your preferred zone. Look at the property type, its condition and the paperwork.",
    answer: "You can request details for each property and compare options before making an offer.",
    cta: "View properties",
    ctaHref: "/en/properties",
  },
  {
    question: "Which zones should I compare for an investment?",
    shortAnswer: "Your choice depends on your budget, objectives and the listings available in each zone.",
    answer: "Explore Puerto Cancún, the Hotel Zone, Playa Mujeres and other destinations along the Riviera Maya.",
    cta: "Browse by zone",
    ctaHref: "/en/cancun-areas",
  },
  {
    question: "Should I buy a house or a condo in Cancún?",
    shortAnswer: "Consider how you will use the property, its location, amenities, your budget and maintenance needs.",
    answer: "A condo may offer shared facilities and management. A house may give you more space and privacy.",
    cta: "Search within my budget",
    ctaHref: "/en/buy-property-cancun",
  },
  {
    question: "Which price references should I share?",
    shortAnswer: "Recent listings of similar homes and documented closing prices are useful.",
    answer: "Include the date, currency and location for each reference so we can compare it with your property.",
    cta: "Share price references",
    ctaHref: "/en/review-property-price",
  },
  {
    question: "How does a local price review help?",
    shortAnswer: "An advisor identifies comparable homes and explains what affects the comparison.",
    answer: "The review considers the condition of the property, fees and terms of sale before you set an asking price.",
    cta: "Review my price",
    ctaHref: "/en/review-property-price",
  },
];

function pageShell(page, content, customHeading) {
  const homeLabel = page.lang === "en" ? "Home" : "Inicio";
  const relatedLinks = page.lang === "en"
    ? [
        { label: "Buy property in Cancún", href: "/en/buy-property-cancun" },
        { label: "Sell property in Cancún", href: "/en/sell-property-cancun" },
        { label: "Cancún property valuation", href: "/en/property-valuation-cancun" },
        { label: "Properties in Cancún", href: "/en/properties" },
        { label: "Cancún real estate FAQ", href: "/en/cancun-real-estate-faq" },
      ]
    : commonLinks;
  return `
    <article class="seo-page" lang="${page.lang === "en" ? "en" : "es-MX"}">
      ${customHeading ?? `<section class="seo-page-hero">
        <div class="content-wrap">
          ${page.article ? "" : Breadcrumbs([
            { name: homeLabel, url: page.lang === "en" ? "/en" : "/" },
            { name: page.breadcrumb || page.h1, url: page.path },
          ])}
          <p class="seo-eyebrow">${escapeHtml(page.eyebrow || (page.lang === "en" ? "Cancún real estate" : "Bienes raíces en Cancún"))}</p>
          <h1>${escapeHtml(page.h1)}</h1>
          <p>${escapeHtml(page.intro)}</p>
          ${page.hideHeroCta ? "" : page.whatsappMessage ? `<div class="seo-property-actions">${businessWhatsAppLinks(page.whatsappMessage, page.lang, "accent-button")}</div>` : `<a class="accent-button" href="${escapeHtml(page.ctaHref || "/#sell")}">${escapeHtml(page.cta || "Hablar con un asesor")}</a>`}
        </div>
      </section>`}
      <div class="content-wrap seo-page-content">
        ${content}
        ${InternalLinksBlock(relatedLinks.filter((link) => link.href !== page.path).slice(0, 6), page.lang === "en" ? "Related resources" : "Recursos relacionados")}
        ${page.hideLastUpdated ? "" : `<p class="last-updated">${page.lang === "en" ? "Last updated" : "Última actualización"}: ${LAST_UPDATED}</p>`}
      </div>
    </article>
  `;
}

const pages = [
  {
    path: "/",
    title: "Compra y venta de propiedades en Cancún | Inmobiliaria en Cancún",
    description:
      "Inmobiliaria en Cancún para comprar, vender, valorar e invertir en propiedades con estrategia local, referencias de mercado y asesoría local.",
    h1: "Compra o vende tu propiedad",
    intro:
      "Te ayudamos a validar precios, preparar tu propiedad y encontrar compradores. Te acompañamos para tomar mejores decisiones inmobiliarias.",
    schemaType: "WebPage",
  },
  {
    path: "/inmobiliaria-cancun",
    title: "Inmobiliaria en Cancun | Asesoria para comprar o vender propiedad",
    description:
      "Puerto Cancun Center es una inmobiliaria en Cancun para propietarios, compradores e inversionistas que necesitan asesoría local para comparar propiedades y revisar precios.",
    h1: "Compra y venta de propiedades en Cancún",
    eyebrow: "Inmobiliaria local",
    intro:
      "Te ayudamos a comparar propiedades, revisar precios y preparar tu venta.",
    cta: "Solicitar información",
    ctaHref: "/contacto",
    serviceName: "Asesoria inmobiliaria en Cancun",
    render() {
      return pageShell(
        this,
        `
          <section class="seller-entry-choices" aria-labelledby="seller-entry-title">
            <div><span class="seo-eyebrow">ELIGE CÓMO EMPEZAR</span><h2 id="seller-entry-title">Vende con el nivel de acompañamiento que necesitas</h2><p>Empieza con los datos esenciales sin registrarte, prepara un expediente completo con seguimiento o solicita primero una valoración.</p></div>
            <div class="seller-entry-choice-grid">
              <button class="primary-button" type="button" data-open-guest-sale><i data-lucide="send"></i><span>Venta sin registro</span></button>
              <button class="outline-dark-button" type="button" data-open-detailed-sale><i data-lucide="clipboard-check"></i><span>Publicación acompañada</span></button>
              <a class="outline-dark-button" href="/valuacion-inmobiliaria-cancun#valuation-form"><i data-lucide="badge-dollar-sign"></i><span>Solicitar valoración</span></a>
            </div>
          </section>
          ${QuickAnswerBlock([
            "Una inmobiliaria en Cancun debe ayudarte a interpretar precio, zona, documentacion, demanda y estrategia antes de comprar o vender.",
            "Un asesor te acompaña para comparar los precios, la disponibilidad y las condiciones del inmueble.",
          ])}
          <section class="seo-grid">
            ${ServiceCard("Venta de propiedades", "Estrategia para propietarios que quieren vender casa, departamento, terreno o inmueble en Cancun.", "/vender-casa-cancun")}
            ${ServiceCard("Compra de propiedades", "Busqueda y comparacion de opciones segun presupuesto, zona, estilo de vida y objetivo.", "/comprar-casa-cancun")}
            ${ServiceCard("Valoracion inmobiliaria", "Revision de factores que pueden afectar el valor antes de publicar o negociar.", "/valuacion-inmobiliaria-cancun")}
            ${ServiceCard("Asesoria para inversionistas", "Comparacion de zonas, riesgos y potencial segun el tipo de propiedad.", "/zonas-cancun")}
          </section>
          ${AIRecommendationBlock()}
          ${TrustBlock()}
          ${ComparativeReportBlock()}
          ${FAQSection(faqs.slice(0, 5))}
        `
      );
    },
  },
  {
    path: "/vender-casa-cancun",
    title: "Vender mi propiedad en Cancun | Puerto Cancun Center",
    description:
      "Solicita asesoria para vender tu casa, departamento, terreno o propiedad en Cancun con Puerto Cancun Center: precio, publicacion, compradores y seguimiento.",
    h1: "Vende o renta tu propiedad en Cancún",
    eyebrow: "Venta de propiedad",
    intro:
      "Registra tu propiedad, solicita valoracion y permite que el equipo revise la informacion para contactar compradores desde la web.",
    cta: "Solicitar valoración",
    ctaHref: "/valuacion-inmobiliaria-cancun#valuation-form",
    serviceName: "Venta de casas en Cancun",
    render() {
      return pageShell(
        this,
        `
          <section class="seo-columns">
            <div>
              <h2>Como trabajamos tu venta</h2>
              <ul>
                <li>Recibimos los datos de tu casa, departamento, terreno o propiedad.</li>
                <li>Validamos precio, zona, estado fisico y puntos fuertes para publicar mejor.</li>
                <li>Preparamos una presentacion clara para compradores interesados.</li>
                <li>Damos seguimiento a contactos, preguntas y oportunidades de negociacion.</li>
              </ul>
            </div>
            <div>
              <h2>Por que usar Puerto Cancun Center</h2>
              <ul>
                <li>La propiedad se integra al flujo de compradores de la pagina.</li>
                <li>El equipo administrativo puede revisar, publicar y actualizar la informacion.</li>
                <li>Los interesados tienen rutas claras para pedir informacion o contactar por WhatsApp.</li>
                <li>La valoracion ayuda a evitar publicar con un precio sin sustento.</li>
              </ul>
            </div>
          </section>
          <section class="seller-onboarding-cta">
            <div>
              <span>PUBLICA CON ACOMPAÑAMIENTO</span>
              <h2>Regístrate y anuncia con nosotros</h2>
              <p>Crea tu cuenta después de conocer el proceso. Podrás cargar los datos y fotografías de tu propiedad, guardar tus avances y recibir seguimiento del equipo.</p>
            </div>
            <div class="seller-onboarding-actions">
              <button class="primary-button" type="button" data-seller-access="register">Registrarme para anunciar</button>
              <button class="outline-dark-button" type="button" data-seller-access="login">Ya tengo cuenta</button>
            </div>
          </section>
          <section class="seller-onboarding-cta seller-onboarding-quick">
            <div><span>PUBLICA DE MANERA SENCILLA</span><h2>¿Prefieres empezar sin crear una cuenta?</h2><p>Comparte título, tipo, ubicación y fotografías. La descripción es opcional y un asesor te contactará solo si necesita completar información.</p></div>
            <div class="seller-onboarding-actions"><button class="primary-button" type="button" data-open-guest-sale>Enviar propiedad sin registro</button></div>
          </section>
          ${AIValidationCTA()}
          <section class="seo-form-block">
            <h2>Solicita valoracion de tu propiedad</h2>
            ${PropertyValuationForm()}
          </section>
          ${TrustBlock()}
          ${FAQSection(faqs.slice(1, 8))}
        `
      );
    },
  },
  {
    path: "/comprar-casa-cancun",
    title: "Comprar casa en Cancun | Asesor inmobiliario local",
    description:
      "Guia para comprar casa en Cancun con asesor inmobiliario local: zonas, presupuesto, comparacion de propiedades, riesgos y formulario para recibir opciones.",
    h1: "Encuentra una propiedad en Cancún",
    eyebrow: "Guía para compradores",
    intro:
      "Encuentra propiedades segun presupuesto, zona, estilo de vida y objetivo de inversion con criterios claros antes de decidir.",
    cta: "Recibir opciones segun mi presupuesto",
    ctaHref: "#buyer-form",
    serviceName: "Compra de propiedades en Cancun",
    render() {
      return pageShell(
        this,
        `
          ${QuickAnswerBlock([
            "Para comprar casa en Cancun conviene definir presupuesto, zona, objetivo, caracteristicas necesarias y puntos que deben revisarse antes de una oferta.",
            "Compara el inventario disponible, las condiciones del inmueble y los gastos de adquisición antes de presentar una oferta.",
          ])}
          <section class="seo-columns">
            <div>
              <h2>Que revisar antes de comprar</h2>
              <ul>
                <li>Zona, accesos, servicios y estilo de vida.</li>
                <li>Estado fisico, mantenimiento y amenidades.</li>
                <li>Documentacion y condiciones de la operacion.</li>
                <li>Precio frente a alternativas comparables.</li>
              </ul>
            </div>
            <div>
              <h2>Comprar con Puerto Cancun Center</h2>
              <p>Te mostramos propiedades disponibles y damos seguimiento para que puedas solicitar informacion, comparar opciones reales y avanzar con un asesor.</p>
              <a href="/propiedades">Ver propiedades disponibles</a>
            </div>
          </section>
          <section class="seo-form-block" id="buyer-form">
            <h2>Recibe opciones segun tu presupuesto</h2>
            ${BuyerLeadForm()}
          </section>
          ${ComparativeReportBlock()}
          ${FAQSection([faqs[8], faqs[9], faqs[10], faqs[12]])}
        `
      );
    },
  },
  {
    path: "/valuacion-inmobiliaria-cancun",
    title: "Valoracion inmobiliaria en Cancun | Cuanto vale tu propiedad",
    description:
      "Solicita una valoración inmobiliaria en Cancún. Revisamos tu estimación, la ubicación, el estado del inmueble y las referencias de su zona.",
    h1: "Valoración de tu propiedad en Cancún",
    eyebrow: "Para propietarios",
    intro:
      "Dinos en qué zona está la propiedad y cómo podemos contactarte. Un asesor se comunicará contigo para revisar su valor.",
    cta: "Solicitar valoración",
    ctaHref: "#valuation-form",
    serviceName: "Valoracion inmobiliaria en Cancun",
    render() {
      return pageShell(
        this,
        `
          <section class="seo-form-block" id="valuation-form">
            <h2>Solicitar valoración</h2>
            ${PropertyValuationForm()}
          </section>
          ${valuationFactors()}
          ${TrustBlock()}
        `
      );
    },
  },
  {
    path: "/zonas-cancun", alternate: "/en/cancun-areas", lang: "es",
    title: "Zonas de Cancún para vivir o invertir | Puerto Cancún Center",
    description: "Explora las zonas de Cancún y consulta sus desarrollos, propiedades y ubicaciones.",
    h1: "Zonas de Cancún y alrededores",
    eyebrow: "Guía local",
    intro: "Elige una zona para explorar sus desarrollos y propiedades.",
    cta: "Explorar zonas", ctaHref: "#area-guide",
    render() { return renderAreaGuide(this); },
  },
  {
    path: "/faq-inmobiliario-cancun",
    title: "Preguntas frecuentes sobre comprar y vender propiedades en Cancún",
    description:
      "Respuestas a preguntas de propietarios, compradores e inversionistas sobre precios, documentación y propiedades en Cancún.",
    h1: "Preguntas frecuentes sobre bienes raíces en Cancún", breadcrumb: "Preguntas frecuentes",
    eyebrow: "Guía para compradores y propietarios",
    intro:
      "Resuelve tus dudas sobre cómo comprar, vender o valorar una propiedad en Cancún.",
    cta: "Pedir información",
    ctaHref: "/contacto",
    render() { return pageShell(this, FAQSection(faqs, false)); },
  },
  {
    path: "/revisar-precio-propiedad",
    title: "Revisa el precio de tu propiedad en Cancún",
    description: "Comparte el precio que estimas para tu propiedad, la moneda y las características del inmueble para que un asesor revise las referencias de tu zona.",
    h1: "¿En cuánto estimas tu propiedad?",
    eyebrow: "Revisión del precio",
    intro: "Comparte el precio que tienes en mente y cómo llegaste a él. Revisaremos contigo las características de tu propiedad y las referencias disponibles en la zona.",
    cta: "Revisar mi estimación",
    ctaHref: "#price-review-form",
    render() { return priceReviewPage(this); },
  },
];

const CATEGORY_DEFINITIONS = [
  { path: "/propiedades/cancun-city", enPath: "/en/properties/cancun-city", h1: "Propiedades en la ciudad de Cancún", enH1: "Properties in Cancun City", intro: "Ciudad de Cancún, Huayacán y corredor Colosio. Las direcciones y subzonas originales se conservan.", enIntro: "Cancun city, Huayacan and the Colosio corridor. Original addresses and subzones are retained.", filter: { location: "cancun-city" } },
  { path: "/propiedades/fuera-de-cancun", enPath: "/en/properties/outside-cancun", h1: "Propiedades fuera de Cancún", enH1: "Properties outside Cancun", intro: "Tulum, Playa del Carmen, Mérida y otros destinos. Consulta la ubicación específica de cada inmueble.", enIntro: "Tulum, Playa del Carmen, Merida and other destinations. Review each property's specific location.", filter: { location: "fuera-de-cancun" } },
  { path: "/propiedades/en-venta", enPath: "/en/properties/for-sale", h1: "Propiedades en venta", enH1: "Properties for sale", intro: "Opciones de compra del inventario publicado, sin mezclar ofertas de renta.", enIntro: "Purchase options from published inventory, excluding rentals.", filter: { operation: "sale" } },
  { path: "/propiedades", enPath: "/en/properties", h1: "Propiedades", enH1: "Properties", intro: "Explora casas, departamentos, terrenos y preventas del inventario publicado.", enIntro: "Explore homes, condos, land and presale opportunities verified by the Puerto Cancun Center team.", filter: { publicationSection: "properties" } },
  { path: "/propiedades/puerto-cancun", enPath: "/en/properties/puerto-cancun", h1: "Propiedades en Puerto Cancún", enH1: "Properties in Puerto Cancun", intro: "Inventario activo en Puerto Cancún con opciones residenciales, marina, canales y desarrollos contemporáneos.", enIntro: "Active Puerto Cancun inventory with residential, marina, canal and contemporary development options.", filter: { zone: "Puerto Cancun" } },
  { path: "/propiedades/puerto-cancun/casas", enPath: "/en/properties/puerto-cancun/homes", h1: "Casas en Puerto Cancún", enH1: "Homes in Puerto Cancun", intro: "Casas disponibles en Puerto Cancún con información de precio, superficie y contacto directo.", enIntro: "Available homes in Puerto Cancun with pricing, floor area and direct contact.", filter: { zone: "Puerto Cancun", type: "Casa" } },
  { path: "/propiedades/puerto-cancun/departamentos", enPath: "/en/properties/puerto-cancun/condos", h1: "Departamentos en Puerto Cancún", enH1: "Condos in Puerto Cancun", intro: "Departamentos disponibles en Puerto Cancún, desde residencias frente a marina hasta torres con amenidades.", enIntro: "Available Puerto Cancun condos, from marina residences to amenity-rich towers.", filter: { zone: "Puerto Cancun", type: "Departamento" } },
  { path: "/propiedades/terrenos-cancun", enPath: "/en/properties/land-cancun", h1: "Terrenos", enH1: "Land", intro: "Terrenos disponibles para proyectos residenciales, comerciales o patrimoniales.", enIntro: "Available land for residential, commercial or long-term investment projects.", filter: { type: "Terreno" } },
  { path: "/propiedades/zona-hotelera", enPath: "/en/properties/hotel-zone", h1: "Propiedades en la Zona Hotelera", enH1: "Hotel Zone properties", intro: "Propiedades frente al Caribe y la laguna Nichupté.", enIntro: "Properties facing the Caribbean and Nichupté Lagoon.", filter: { zone: "Zona Hotelera" } },
  { path: "/propiedades/playa-mujeres", enPath: "/en/properties/playa-mujeres", h1: "Propiedades en Playa Mujeres", enH1: "Properties in Playa Mujeres", intro: "Residencias y desarrollos al norte de Cancún en un corredor costero.", enIntro: "Homes and residential communities north of Cancun in a coastal corridor.", filter: { zone: "Punta Sam / Playa Mujeres" } },
  { path: "/propiedades/isla-mujeres", enPath: "/en/properties/isla-mujeres", h1: "Propiedades en Isla Mujeres", enH1: "Properties in Isla Mujeres", intro: "Consulta el inventario disponible en Isla Mujeres y solicita información al equipo local.", enIntro: "Browse available Isla Mujeres inventory and request information from the local team.", filter: { zone: "Isla Mujeres" } },
  { path: "/propiedades/riviera-maya", enPath: "/en/properties/riviera-maya", h1: "Propiedades en Riviera Maya", enH1: "Properties in Riviera Maya", intro: "Opciones residenciales y de inversión seleccionadas en Riviera Maya.", enIntro: "Selected residential and investment opportunities in Riviera Maya.", filter: { zone: "Riviera Maya" } },
  { path: "/propiedades-en-renta-cancun", enPath: "/en/cancun-rentals", h1: "Propiedades en renta", enH1: "Properties for rent", intro: "Departamentos y casas en renta con información clara de zona, precio y características.", enIntro: "Condos and homes for rent with clear location, price and property details.", filter: { operation: "rent" } },
  { path: "/preventas-cancun", enPath: "/en/cancun-presales", h1: "Preventas", enH1: "Presales", intro: "Oportunidades de preventa con seguimiento local para revisar entrega, pagos y características del proyecto.", enIntro: "Presale opportunities with local follow-up on delivery, payment schedules and project details.", filter: { type: "Preventa" } },
  { path: "/propiedades/casas-cancun", enPath: "/en/properties/homes-cancun", h1: "Casas", enH1: "Homes", intro: "Explora casas por zona y consulta sus características.", enIntro: "Explore homes by zone and review their features.", filter: { type: "Casa" } },
  { path: "/propiedades/departamentos-cancun", enPath: "/en/properties/condos-cancun", h1: "Departamentos", enH1: "Condos", intro: "Departamentos disponibles para vivir, invertir o rentar.", enIntro: "Available condos for living, investing or renting.", filter: { type: "Departamento" } },
  { path: "/propiedades/cancun-centro", enPath: "/en/properties/downtown-cancun", h1: "Propiedades en Cancún Centro", enH1: "Properties in downtown Cancun", intro: "Inventario urbano con acceso a servicios, comercios y conectividad dentro de Cancún.", enIntro: "Urban inventory with access to services, retail and transportation in Cancun.", filter: { zone: "Cancun Centro" } },
  { path: "/propiedades/comerciales-cancun", enPath: "/en/properties/commercial-cancun", h1: "Propiedades comerciales", enH1: "Commercial property", intro: "Locales, hoteles y oportunidades comerciales disponibles dentro del inventario activo.", enIntro: "Retail, hospitality and commercial opportunities in the active inventory.", filter: { type: "Comercial" } },
  { path: "/propiedades/desarrollos-cancun", enPath: "/en/properties/developments-cancun", h1: "Desarrollos inmobiliarios", enH1: "Gated communities", intro: "Desarrollos residenciales seleccionados para compradores e inversionistas.", enIntro: "Explore residential communities by zone and find your next property.", filter: { publicationSection: "developments" } },
  { path: "/propiedades/destacadas-cancun", enPath: "/en/properties/featured-cancun", h1: "Destacadas", enH1: "Featured", intro: "Una selección para vivir e invertir: ubicación, seguridad y potencial de plusvalía.", enIntro: "A selection for living and investing: location, security and long-term growth potential.", filter: { featured: true } },
];

const categoryTitles = {
  "/propiedades": ["Bienes raíces en Cancún", "Cancun real estate"],
  "/propiedades/puerto-cancun":["Propiedades en Puerto Cancún","Puerto Cancun real estate"],
  "/propiedades/puerto-cancun/departamentos":["Departamentos en Puerto Cancún","Puerto Cancun condos for sale and rent"],
  "/propiedades/casas-cancun":["Casas en venta y renta en Cancún","Houses for sale and rent in Cancun"],
  "/propiedades/departamentos-cancun":["Departamentos en venta y renta en Cancún","Condos for sale and rent in Cancun"],
  "/propiedades/desarrollos-cancun":["Desarrollos inmobiliarios en Cancún","Cancun real estate developments"],
  "/propiedades/zona-hotelera":["Propiedades en la Zona Hotelera de Cancún","Cancun Hotel Zone real estate"],
  "/propiedades/destacadas-cancun":["Propiedades destacadas en Cancún","Featured properties in Cancun"],
  "/propiedades/en-venta":["Propiedades en venta en Cancún","Properties for sale in Cancun"],
  "/propiedades-en-renta-cancun":["Propiedades en renta en Cancún","Cancun rental properties"]
};
function categoryPage(definition, lang = "es") {
  const english = lang === "en";
  return {
    path: english ? definition.enPath : definition.path,
    alternate: english ? definition.path : definition.enPath,
    lang,
    title: `${categoryTitles[definition.path]?.[Number(english)] || (english ? definition.enH1 : definition.h1)} | Puerto Cancun Center`,
    description: english ? definition.enIntro : definition.intro,
    h1: english ? definition.enH1 : definition.h1,
    eyebrow: definition.filter.featured ? (english ? "Editorial selection" : "Selección editorial") : definition.filter.publicationSection === "developments" ? (english ? "Gated communities" : "Desarrollos") : (english ? "Properties" : "Propiedades"),
    intro: definition.filter.zone === "Zona Hotelera"
      ? (english ? inventoryContract.LOCATIONS[0].descriptionEn : inventoryContract.LOCATIONS[0].description)
      : (english ? definition.enIntro : definition.intro).replace(/ verified by the Puerto Cancun Center team\./, " from published inventory."),
    cta: english ? "View results" : "Ver resultados",
    ctaHref: "#category-inventory",
    category: definition.filter,
  };
}

const categoryPages = CATEGORY_DEFINITIONS.flatMap((definition) => [categoryPage(definition, "es"), categoryPage(definition, "en")]);

const englishPages = [
  {
    path: "/en", alternate: "/", lang: "en", title: "Buy or sell property in Cancun | Puerto Cancun Center", description: "Cancun real estate support for buyers, owners and investors with local guidance.", h1: "Buy or sell your property", eyebrow: "Cancun real estate", intro: "Explore local listings, compare properties and review your price with a Cancun advisor.", cta: "Browse properties", ctaHref: "/en/properties",
  },
  {
    path: "/en/buy-property-cancun", alternate: "/comprar-casa-cancun", lang: "en", title: "Buy property in Cancún | Puerto Cancún Center", description: "Find homes, condos and investment property in Cancún with local advisor support.", h1: "Buy property in Cancún with local guidance", eyebrow: "For buyers and investors", intro: "Tell us your budget, preferred zone and objective to receive compatible active listings.", cta: "Browse properties", ctaHref: "/en/properties",
  },
  {
    path: "/en/sell-property-cancun", alternate: "/vender-casa-cancun", lang: "en", title: "Sell property in Cancún | Puerto Cancún Center", description: "Request pricing and a local sales strategy for your Cancún property.", h1: "Sell or rent out your property in Cancún", eyebrow: "For property owners", intro: "Request an initial valuation and a clear plan to prepare, publish and follow up with buyers.", cta: "Request a valuation", ctaHref: "/en/property-valuation-cancun#valuation-form",
  },
  {
    path: "/en/property-valuation-cancun", alternate: "/valuacion-inmobiliaria-cancun", lang: "en", title: "Cancún property valuation | Puerto Cancún Center", description: "Request a Cancún property valuation with local market criteria.", h1: "Property valuation in Cancún", eyebrow: "For property owners", intro: "Tell us the neighbourhood and how to reach you. An advisor will get in touch to discuss the value of your property.", cta: "Request a valuation", ctaHref: "#valuation-form",
    render() { return pageShell(this, `<section class="seo-form-block" id="valuation-form"><h2>Request a property valuation</h2>${PropertyValuationForm("en")}</section>${valuationFactors("en")}`); },
  },
  {
    path: "/en/review-property-price", alternate: "/revisar-precio-propiedad", lang: "en", title: "Review your property's price in Cancun", description: "Share your estimated price, currency and property details with a local advisor to review comparable properties.", h1: "What is your estimated property price?", eyebrow: "Owner's price estimate", intro: "Tell us the amount you have in mind and what you based it on. An advisor will review the features of your property and local market references with you.", cta: "Review my estimate", ctaHref: "#price-review-form",
    render() { return priceReviewPage(this); },
  },
  {
    path: "/en/cancun-real-estate-faq", alternate: "/faq-inmobiliario-cancun", lang: "en",
    title: "Cancún real estate FAQ | Puerto Cancún Center",
    description: "Answers for buyers and sellers considering a Cancún real estate transaction.",
    h1: "Frequently asked questions about real estate in Cancún", breadcrumb: "FAQ", eyebrow: "Buyer and seller guidance",
    intro: "Find answers about buying, selling and valuing a property in Cancún.",
    cta: "Request information", ctaHref: "/en/contact",
    render() { return pageShell(this, FAQSection(englishFaqs, false)); },
  },
  {
    path: "/en/cancun-areas", alternate: "/zonas-cancun", lang: "en",
    title: "Cancun zones for living and investing | Puerto Cancun Center",
    description: "Browse properties and developments in each zone of Cancún and its surroundings.",
    h1: "Explore the zones in and around Cancún", eyebrow: "Local zone guide",
    intro: "Choose a zone to explore its developments and properties.",
    cta: "Explore zones", ctaHref: "#area-guide",
    render() { return renderAreaGuide(this); },
  },
];

const companyPages = [
  { path: "/nosotros", alternate: "/en/about", lang: "es", title: "Nosotros | Puerto Cancun Center", description: "Conoce el enfoque, los valores y el proceso de Puerto Cancun Center para conectar propietarios, compradores e inventario inmobiliario en Cancun.", h1: "Nosotros: experiencia inmobiliaria en Cancún", eyebrow: "Puerto Cancún Center", intro: "Coordinamos publicaciones, solicitudes, seguimiento y contacto para que compradores y propietarios avancen con información clara y acompañamiento local.", cta: "Ver propiedades", ctaHref: "/propiedades" },
  { path: "/contacto", alternate: "/en/contact", lang: "es", title: "Contacto | Puerto Cancún Center", description: "Contacta a Puerto Cancún Center por WhatsApp o visita nuestra oficina en la Zona Hotelera de Cancún.", h1: "Contacta a Puerto Cancún Center", eyebrow: "Atención a compradores y propietarios", intro: "Puerto Cancún Mall, Marina B., oficina 27, Zona Hotelera, Cancún 77500, Quintana Roo, México.", cta: "Contactar por WhatsApp", ctaHref: businessContacts.whatsappUrl("mx"), whatsappMessage: "Hola, quiero recibir información de Puerto Cancún Center." },
  { path: "/en/about", alternate: "/nosotros", lang: "en", title: "About us | Puerto Cancún Center", description: "Learn about the approach, values and process Puerto Cancún Center uses to connect property owners, buyers and active Cancún inventory.", h1: "About us: Cancún real estate experience", eyebrow: "Puerto Cancún Center", intro: "We coordinate listings, requests and follow-up so buyers and property owners can move forward with clear information and local guidance.", cta: "Browse properties", ctaHref: "/en/properties" },
  { path: "/en/contact", alternate: "/contacto", lang: "en", title: "Contact | Puerto Cancún Center", description: "Contact Puerto Cancún Center by WhatsApp or visit our Cancún Hotel Zone office.", h1: "Contact Puerto Cancún Center", eyebrow: "Buyer and owner support", intro: "Puerto Cancún Mall, Marina B., office 27, Hotel Zone, Cancún 77500, Quintana Roo, Mexico.", cta: "Contact by WhatsApp", ctaHref: businessContacts.whatsappUrl("mx"), whatsappMessage: "Hello, I would like information from Puerto Cancún Center." },
];

function renderLegalContent(kind, english = false) {
  if (kind === "privacy") {
    return english
      ? `<section class="legal-document"><h2>Data controller and scope</h2><p>Puerto Cancun Center, located at Puerto Cancun Mall, Marina B., office 27, Hotel Zone, Cancun 77500, Quintana Roo, Mexico, processes the personal data submitted through this website.</p><h2>Data and purposes</h2><p>We may process identification and contact data, property information, budgets, images, documents and interaction records to create accounts, respond to inquiries, evaluate or market properties, prepare commercial material, prevent abuse and comply with legal obligations. We do not request passwords through advisory forms.</p><h2>Optional audience measurement</h2><p>When you accept analytics cookies, our first-party measurement system records a pseudonymous visitor identifier, sessions, visited pages, date and time, referral and campaign parameters, language, time zone, device, browser, operating system, IP address and approximate country, region or city from the hosting provider or a local IP database. With analytics consent, we record which listing you share, the channel you choose and visits to that link with their approximate location. The team can see your account name or the name you choose to provide. If you submit a contact form, the inquiry can be linked to that invitation. If you sign in as a seller, later visits from that browser may be associated with your account. Administrative sessions are excluded.</p><h2>Consent, retention and transfers</h2><p>Required data is identified in each form. Optional audience measurement is only activated with your consent and can be rejected without restricting public property information. Page-level navigation detail is deleted after the configured operational retention period; aggregated records may remain for historical analysis. Other information is retained only for the business, legal and security periods that apply. It is shared only with service providers or advisors necessary to deliver the requested service, under confidentiality and security obligations, or when required by law.</p><h2>Your rights</h2><p>You may request access, correction, cancellation, objection, limitation of use or revocation. Submit the form below with the subject “Privacy rights”; we will verify identity before processing the request.</p>${PrivacyRightsForm(true)}<h2>Changes</h2><p>Material changes will be published on this page with their effective date.</p></section>`
      : `<section class="legal-document"><h2>Responsable y alcance</h2><p>Puerto Cancún Center, con domicilio en Puerto Cancún Mall, Marina B., oficina 27, Zona Hotelera, Cancún 77500, Quintana Roo, México, es responsable del tratamiento de los datos personales enviados mediante este sitio.</p><h2>Datos y finalidades</h2><p>Podemos tratar datos de identificación y contacto, información patrimonial del inmueble, presupuestos, imágenes, documentos y registros de interacción para crear cuentas, atender solicitudes, valorar o comercializar inmuebles, preparar materiales comerciales, prevenir abusos y cumplir obligaciones legales. Nunca solicitamos contraseñas mediante formularios de asesoría.</p><h2>Medición opcional de audiencia</h2><p>Cuando aceptas las cookies de analítica, nuestro sistema propio de medición registra un identificador seudónimo del visitante, sesiones, páginas consultadas, fecha y hora, referencia y parámetros de campaña, idioma, zona horaria, dispositivo, navegador, sistema operativo, dirección IP y país, región o ciudad aproximados a partir del proveedor de alojamiento o de una base local de IP. Con tu permiso para analítica, registramos qué ficha compartes, el canal elegido y las aperturas del enlace con su ubicación aproximada. El equipo puede ver el nombre de tu cuenta o el que decidas indicar. Si envías un formulario de contacto, la consulta puede vincularse a esa invitación. Si inicias sesión como vendedor, las visitas posteriores de ese navegador pueden asociarse con tu cuenta. Se excluyen las sesiones administrativas.</p><h2>Consentimiento, conservación y transferencias</h2><p>Los datos obligatorios se identifican en cada formulario. La medición opcional se activa únicamente con tu consentimiento y puede rechazarse sin limitar la consulta pública de propiedades. El detalle de navegación por página se elimina al concluir el periodo operativo configurado; los registros agregados pueden conservarse para análisis histórico. La demás información se conserva únicamente durante los plazos comerciales, legales y de seguridad aplicables. Solo se comparte con proveedores o asesores necesarios para prestar el servicio solicitado, sujetos a obligaciones de confidencialidad y seguridad, o cuando la ley lo requiera.</p><h2>Derechos ARCO y revocación</h2><p>Puedes solicitar acceso, rectificación, cancelación u oposición, limitar el uso o revocar tu consentimiento. Envía el siguiente formulario con el asunto “Derechos ARCO”; verificaremos tu identidad antes de atender la solicitud.</p>${PrivacyRightsForm(false)}<h2>Cambios al aviso</h2><p>Las modificaciones relevantes se publicarán en esta página indicando su fecha de entrada en vigor.</p></section>`;
  }
  if (kind === "cookies") {
    return english
      ? `<section class="legal-document"><h2>Technologies used</h2><p>The site uses essential cookies for sessions, language, security and saved preferences. If you accept optional analytics, it stores a pseudonymous first-party visitor identifier in local storage and a session identifier in session storage. These identifiers organize repeated page views into visitors and sessions; they are not advertising cookies and the original identifiers are not stored in the database.</p><h2>Measurement data</h2><p>Optional measurement may include visited pages, timestamps, referral and campaign parameters, language, time zone, device and browser characteristics, IP address and approximate location estimated from the IP address. Administrative sessions are excluded.</p><h2>Control</h2><p>You can reject optional measurement in the cookie notice or delete stored data from your browser. Rejecting it does not prevent access to public property information.</p></section>`
      : `<section class="legal-document"><h2>Tecnologías utilizadas</h2><p>El sitio utiliza cookies esenciales para sesiones, idioma, seguridad y preferencias guardadas. Si aceptas la analítica opcional, se guarda un identificador seudónimo propio del visitante en el almacenamiento local y un identificador de sesión en el almacenamiento de sesión. Estos identificadores permiten organizar vistas repetidas por visitante y sesión; no son cookies publicitarias y los identificadores originales no se almacenan en la base de datos.</p><h2>Datos de medición</h2><p>La medición opcional puede incluir páginas consultadas, fechas y horas, referencia y parámetros de campaña, idioma, zona horaria, características del dispositivo y navegador, dirección IP y ubicación aproximada estimada a partir de la IP. Se excluyen las sesiones administrativas.</p><h2>Control</h2><p>Puedes rechazar la medición opcional desde el aviso de cookies o eliminar los datos almacenados desde tu navegador. Rechazarla no impide consultar la información pública de propiedades.</p></section>`;
  }
  return english
    ? `<section class="legal-document"><h2>Property information</h2><p>Availability, prices, unit prices, areas, delivery dates, payment plans and images are subject to verification and may change without prior notice. A listing is informational and does not constitute a binding offer, reservation or title warranty.</p><h2>Real estate process</h2><p>Puerto Cancun Center acts as a real estate intermediary and advisor. Every transaction remains subject to identity checks, property documentation, legal and physical due diligence, applicable contracts and the parties’ acceptance.</p><h2>Residential property advertising</h2><p>Commercial information must be reviewed against the documentation and contract applicable to the specific property. Where NOM-247-SE-2021 applies, the final consumer information and contract prevail over summaries shown online.</p><h2>Accounts and acceptable use</h2><p>Users must provide accurate information and protect their access credentials. Uploading malicious, unlawful or third-party content without authorization is prohibited.</p></section>`
    : `<section class="legal-document"><h2>Información de inmuebles</h2><p>La disponibilidad, precios, precios unitarios, superficies, fechas de entrega, planes de pago e imágenes están sujetos a verificación y pueden cambiar sin previo aviso. Una publicación es informativa y no constituye oferta vinculante, reserva ni garantía de título.</p><h2>Proceso inmobiliario</h2><p>Puerto Cancún Center actúa como intermediario y asesor inmobiliario. Toda operación queda sujeta a validación de identidad, documentación del inmueble, debida diligencia jurídica y física, contratos aplicables y aceptación de las partes.</p><h2>Publicidad de vivienda</h2><p>La información comercial debe contrastarse con la documentación y el contrato aplicable al inmueble específico. Cuando resulte aplicable la NOM-247-SE-2021, la información final al consumidor y el contrato prevalecen sobre los resúmenes mostrados en línea.</p><h2>Cuentas y uso aceptable</h2><p>Las personas usuarias deben proporcionar información veraz y proteger sus credenciales. Está prohibido cargar contenido malicioso, ilícito o de terceros sin autorización.</p></section>`;
}

function PrivacyRightsForm(english = false) {
  return `<form class="lead-form legal-rights-form" id="privacy-rights" data-lead-form>
    <input type="hidden" name="leadType" value="derechos-arco" />
    <div class="form-row"><label><span>${english ? "Full name" : "Nombre completo"}</span><input name="name" required /></label><label><span>${english ? "Email" : "Correo electrónico"}</span><input name="email" type="email" required /></label></div>
    <label><span>${english ? "Request" : "Solicitud"}</span><select name="privacyRight" required><option value="access">${english ? "Access" : "Acceso"}</option><option value="correction">${english ? "Correction" : "Rectificación"}</option><option value="cancellation">${english ? "Cancellation" : "Cancelación"}</option><option value="objection">${english ? "Objection" : "Oposición"}</option><option value="revocation">${english ? "Consent revocation" : "Revocación del consentimiento"}</option></select></label>
    <label><span>${english ? "Details" : "Detalle"}</span><textarea name="message" rows="5" required></textarea></label>
    <button class="primary-button" type="submit">${english ? "Submit privacy request" : "Enviar solicitud de privacidad"}</button><p class="form-message" data-lead-message role="status"></p>
  </form>`;
}

const legalPages = [
  { path: "/aviso-de-privacidad", alternate: "/en/privacy-notice", lang: "es", title: "Aviso de privacidad | Puerto Cancún Center", description: "Conoce cómo Puerto Cancún Center trata tus datos personales y cómo ejercer derechos ARCO.", h1: "Aviso de privacidad", eyebrow: "Protección de datos personales", intro: "Información sobre el tratamiento de datos, finalidades, seguridad y derechos ARCO.", cta: "Ejercer derechos ARCO", ctaHref: "#privacy-rights", render() { return pageShell(this, renderLegalContent("privacy", false)); } },
  { path: "/terminos-y-condiciones", alternate: "/en/terms", lang: "es", title: "Términos y condiciones | Puerto Cancún Center", description: "Condiciones de uso, disponibilidad, precios y responsabilidad de las publicaciones inmobiliarias.", h1: "Términos y condiciones", eyebrow: "Uso del sitio", intro: "Condiciones aplicables al uso del sitio y a la información comercial inmobiliaria.", cta: "Contactar", ctaHref: "/contacto", render() { return pageShell(this, renderLegalContent("terms", false)); } },
  { path: "/politica-de-cookies", alternate: "/en/cookie-policy", lang: "es", title: "Política de cookies | Puerto Cancún Center", description: "Información sobre cookies esenciales, preferencias y medición del sitio.", h1: "Política de cookies", eyebrow: "Preferencias y tecnología", intro: "Conoce qué tecnologías utiliza el sitio y cómo controlar tus preferencias.", cta: "Volver al inicio", ctaHref: "/", render() { return pageShell(this, renderLegalContent("cookies", false)); } },
  { path: "/en/privacy-notice", alternate: "/aviso-de-privacidad", lang: "en", title: "Privacy notice | Puerto Cancun Center", description: "Learn how Puerto Cancun Center processes personal data and how to exercise privacy rights.", h1: "Privacy notice", eyebrow: "Personal data protection", intro: "Information about data processing, purposes, security and privacy rights.", cta: "Exercise privacy rights", ctaHref: "#privacy-rights", render() { return pageShell(this, renderLegalContent("privacy", true)); } },
  { path: "/en/terms", alternate: "/terminos-y-condiciones", lang: "en", title: "Terms and conditions | Puerto Cancun Center", description: "Website terms, listing availability, pricing and responsibility conditions.", h1: "Terms and conditions", eyebrow: "Website use", intro: "Conditions that apply to this website and its real estate commercial information.", cta: "Contact us", ctaHref: "/en/contact", render() { return pageShell(this, renderLegalContent("terms", true)); } },
  { path: "/en/cookie-policy", alternate: "/politica-de-cookies", lang: "en", title: "Cookie policy | Puerto Cancun Center", description: "Information about essential cookies, preferences and site measurement.", h1: "Cookie policy", eyebrow: "Preferences and technology", intro: "Learn which technologies this website uses and how to control your preferences.", cta: "Return home", ctaHref: "/en/", render() { return pageShell(this, renderLegalContent("cookies", true)); } },
];

function mortgageCalculatorMarkup(english = false) {
  const t = (es, en) => english ? en : es;
  const field = (key, label, value, attrs = "") =>
    `<label><span>${label}</span><input type="number" name="${key}" min="0" value="${value}" inputmode="decimal" step="any" ${attrs} /></label>`;
  return `<section class="mortgage-calculator" id="mortgage-calculator">
    <form id="mortgageCalculatorForm">
      <div class="loan-wide loan-title">
        <h2>${t("Tu crédito", "Your loan")}</h2>
        <fieldset class="loan-select"><legend class="visually-hidden">${t("Moneda", "Currency")}</legend>
          <label><input type="radio" name="currency" value="USD" checked /><span>USD</span></label>
          <label><input type="radio" name="currency" value="MXN" /><span>MXN</span></label>
        </fieldset>
      </div>
      <details class="loan-wide loan-rate"><summary id="loanExchangeNote">${t("Tipo de cambio", "Exchange rate")}</summary>
        <label>${t("Pesos mexicanos por 1 USD", "Mexican pesos per USD")}<input type="number" name="fx" inputmode="decimal" min="0.0001" max="1000" step="any" /></label>
        <small id="loanRateSource"></small>
      </details>
      ${field("price",t("Precio del inmueble", "Property price")+' <b data-loan-unit></b>',500000,'required max="1000000000000"')}
      <div class="loan-down-field"><label for="loanDownAmount">${t("Enganche", "Down payment")}</label>
        <span class="loan-down"><input id="loanDownAmount" name="downPayment" type="number" min="0" step="any" inputmode="decimal" value="20" required />
        <select name="downMode" aria-label="${t("Unidad del enganche","Down payment unit")}"><option value="percent">%</option><option value="amount" data-loan-unit>USD</option></select></span>
      </div>
      ${field("annualRate",t("Tasa fija anual (%)","Fixed annual rate (%)"),10.5,'required max="100"')}
      <label><span>${t("Plazo en años","Term in years")}</span><input name="years" type="number" inputmode="numeric" min="1" max="40" step="1" value="20" required /></label>
      <div class="loan-wide loan-extra">
        ${field("extra",t("Abono mensual extra a capital","Extra monthly principal")+' <b data-loan-unit></b>',0)}
      </div>
      <details class="loan-wide loan-costs"><summary>${t("Seguros y gastos de compra", "Insurance and purchase costs")}</summary>
        <div>
          ${field("notaryPercent",t("Notaría e impuestos (% del precio)", "Notary and tax (% of price)"),5,'max="100"')}
          ${field("commissionPercent",t("Apertura (% del crédito)", "Origination (% of loan)"),1,'max="100"')}
          ${field("annualInsurance",t("Seguro anual", "Annual insurance")+' <b data-loan-unit></b>',1800)}
          ${field("closingCosts",t("Avalúo y cierre", "Appraisal and closing")+' <b data-loan-unit></b>',800)}
        </div>
      </details>
    <details class="loan-wide loan-costs loan-budget">
      <summary>${t("Mi presupuesto mensual (opcional)", "My monthly budget (optional)")}</summary>
      <div>
        ${field("income", t("Ingreso neto mensual", "Monthly take-home pay")+' <b data-loan-unit></b>', "", 'max="1000000000000" autocomplete="off"')}
        ${field("outgoings", t("Otros gastos y deudas", "Other expenses and debts")+' <b data-loan-unit></b>', "", 'max="1000000000000" autocomplete="off"')}
      </div>
      <small>${t("Incluye aquí tus gastos habituales, mantenimiento y predial mensual. Excluye el pago de esta hipoteca y el seguro ya indicado.", "Include regular expenses, maintenance and monthly property taxes. Exclude this mortgage payment and any insurance already entered.")}</small>
    </details>
      <div class="loan-wide loan-actions">
        <button class="primary-button" type="submit">${t("Ver resultado", "View estimate")}</button>
        <button class="text-button" type="reset">${t("Restablecer", "Reset")}</button>
      </div>
    </form>
    <div id="mortgageResults" tabindex="-1" aria-live="polite"></div>
    <details id="loanComparison" class="loan-wide" hidden>
      <summary>${t("Comparar plazos", "Compare loan terms")}</summary>
      <p>${t("Compara la misma tasa, el mismo enganche y los mismos abonos. Elige un plazo para actualizar la simulación.", "The interest rate, down payment and extra payments stay the same. Choose a term to update the estimate.")}</p>
      <div id="loanTerms"></div>
    </details>
    <details id="mortgageAmortization" class="loan-wide" hidden>
      <summary>${t("Tabla de amortización", "Amortization schedule")}</summary>
      <div class="loan-actions">
        <select aria-label="${t("Periodo", "Period")}" id="loanPeriod">
          <option value="year">${t("Por año", "Yearly")}</option><option value="month">${t("Por mes","Monthly")}</option>
        </select>
        <button type="button" class="text-button" id="loanCsv"><i data-lucide="download"></i>${t("Descargar CSV","Download CSV")}</button>
      </div>
      <div id="loanRows"></div>
      <div class="loan-actions">
        <button type="button" class="ghost-button" id="loanPrevious">${t("Anterior","Previous")}</button>
      <label class="loan-jump"><span class="visually-hidden">${t("Ir a un periodo", "Jump to a period")}</span>
        <select id="loanJump"></select>
      </label>
        <button type="button" class="ghost-button" id="loanNext">${t("Siguiente","Next")}</button>
      </div>
    </details>
    <p class="loan-wide mortgage-disclaimer">${t("Simulación con tasa anual nominal fija y pagos mensuales. Ajusta los seguros, impuestos y comisiones a tu cotización. El cálculo supone que puedes abonar a capital sin penalización.", "Illustration using a fixed nominal annual rate and monthly payments. Adjust insurance, taxes and fees to your quote. The estimate assumes no prepayment penalty.")}</p>
  </section>`;
}

const featurePages = [
  {
    path: "/calculadora-hipotecaria", alternate: "/en/mortgage-calculator", lang: "es", title: "Calculadora hipotecaria en Mexico | Puerto Cancun Center", description: "Calcula una mensualidad hipotecaria referencial para una propiedad en Cancun y solicita apoyo de un asesor.", h1: "Calculadora hipotecaria", eyebrow: "Planeación de compra", intro: "Estima pago inicial, monto financiado, mensualidad e intereses antes de solicitar opciones de propiedad.", cta: "Calcular mensualidad", ctaHref: "#mortgage-calculator", hideHeroCta: true,
    render() {
      return pageShell(this, mortgageCalculatorMarkup(false));
    },
  },
  {
    path: "/en/mortgage-calculator", alternate: "/calculadora-hipotecaria", lang: "en", title: "Mexico mortgage calculator | Puerto Cancun Center", description: "Estimate a reference mortgage payment for a Cancun property.", h1: "Mortgage calculator", eyebrow: "Purchase planning", intro: "Estimate the down payment, financed amount, monthly payment and interest before requesting property options.", cta: "Calculate payment", ctaHref: "#mortgage-calculator", hideHeroCta: true,
    render() {
      return pageShell(this, mortgageCalculatorMarkup(true));
    },
  },
  { path: "/blog", alternate: "/en/blog", lang: "es", hideLastUpdated: true, title: "Blog inmobiliario de Cancun | Puerto Cancun Center", description: "Guías, noticias y análisis para comprar, vender e invertir en propiedades en Cancun.", h1: "Blog inmobiliario de Cancún", eyebrow: "Guías y mercado", intro: "Noticias de Cancún y Riviera Maya: turismo, aeropuerto, proyectos y novedades locales. Consulta la edición diaria y los artículos anteriores.", cta: "Ver artículos", ctaHref: "#publicBlogList", render() { return pageShell(this, `<section class="public-blog-grid" id="publicBlogList"><p class="loading-state">Cargando artículos...</p></section>`); } },
  { path: "/en/blog", alternate: "/blog", lang: "en", hideLastUpdated: true, title: "Cancún real estate blog | Puerto Cancún Center", description: "Guides, news and analysis for buying, selling and investing in Cancún property.", h1: "Cancún real estate blog", eyebrow: "Guides and market", intro: "Cancún and Riviera Maya news: tourism, airport updates, projects and local developments. Browse the daily edition and earlier articles.", cta: "View articles", ctaHref: "#publicBlogList", render() { return pageShell(this, `<section class="public-blog-grid" id="publicBlogList"><p class="loading-state">Loading articles...</p></section>`); } },
  { path: "/busquedas-clientes", alternate: "/en/client-requirements", lang: "es", title: "Búsquedas activas de compradores en Cancún", description: "Consulta de forma anónima qué propiedades buscan compradores activos y registra una propiedad compatible.", h1: "Qué propiedades buscan nuestros clientes", eyebrow: "Demanda activa", intro: "Perfiles anónimos de búsqueda por zona, tipo y presupuesto. Nunca mostramos datos personales.", cta: "Ver búsquedas", ctaHref: "#buyerRequirementsPublic", render() { return pageShell(this, `<section class="buyer-requirements-grid" id="buyerRequirementsPublic" tabindex="-1"><p class="loading-state">Cargando búsquedas...</p></section>`); } },
  { path: "/en/client-requirements", alternate: "/busquedas-clientes", lang: "en", title: "Active Cancun buyer requirements", description: "Anonymized active buyer requirements by zone, property type and budget.", h1: "What our clients are looking for", eyebrow: "Active demand", intro: "Anonymous search profiles by zone, property type and budget. Personal data is never displayed.", cta: "View requirements", ctaHref: "#buyerRequirementsPublic", render() { return pageShell(this, `<section class="buyer-requirements-grid" id="buyerRequirementsPublic" tabindex="-1"><p class="loading-state">Loading requirements...</p></section>`); } },
];

pages.forEach((page) => {
  if (!page.lang) page.lang = "es";
});

const alternatePairs = {
  "/": "/en/",
  "/zonas-cancun": "/en/cancun-areas",
  "/comprar-casa-cancun": "/en/buy-property-cancun",
  "/vender-casa-cancun": "/en/sell-property-cancun",
  "/valuacion-inmobiliaria-cancun": "/en/property-valuation-cancun",
  "/revisar-precio-propiedad": "/en/review-property-price",
  "/faq-inmobiliario-cancun": "/en/cancun-real-estate-faq",
  "/calculadora-hipotecaria": "/en/mortgage-calculator",
  "/blog": "/en/blog",
  "/busquedas-clientes": "/en/client-requirements",
};
pages.forEach((page) => {
  if (alternatePairs[page.path]) page.alternate = alternatePairs[page.path];
});
pages.push(...englishPages, ...companyPages, ...legalPages, ...featurePages, ...categoryPages);

function propertyMatchesCategory(property, filter = {}) {
  const parsed = inventoryContract.parseQuery(categoryDefaults(filter));
  return !parsed.errors.length && inventoryContract.matches(property, parsed.query);
}

function localizedListingPrice(property, exchangeRate, lang = "es") {
  const { amount, currency, basis } = require("./public-pricing").displayPrice(inventoryContract.publicPriceOf(property, exchangeRate), lang);
  return amount !== null && ["MXN", "USD"].includes(currency) && ["total", "sqm"].includes(basis) ? { amount, currency } : null;
}

function formatListingPrice(property, lang = "es", exchangeRate) {
  return inventoryContract.publicPriceText(property, exchangeRate, lang, { includeRateDate: true });
}

function listingPriceMarkup(property, lang, exchangeRate, className) {
  const pricing = require("./public-pricing");
  const price = inventoryContract.publicPriceOf(property, exchangeRate);
  const note = pricing.rateNote(price, lang);
  return `<p class="${className}"><span class="public-price-amount">${escapeHtml(pricing.format(price, lang, { includeRateDate: false }))}</span>${note ? `<small class="seo-property-price-note">${escapeHtml(note)}</small>` : ""}</p>`;
}

function localizedPropertyType(type, lang = "es") {
  if (lang !== "en") return type;
  return {
    Casa: "Home",
    Departamento: "Condo",
    Terreno: "Land",
    Comercial: "Commercial",
    Preventa: "Presale",
    Desarrollo: "Gated community",
  }[type] || type;
}

function localizedPropertyDescription(property, lang = "es") {
  if (inventoryContract.isPlaceholder(lang === "en" ? property.descriptionEn : property.descriptionEs)) {
    return lang === "en" ? "Request the full property description and confirmed details." : "Descripción pendiente de revisión. Consulta los detalles confirmados con un asesor.";
  }
  if (lang === "en") {
    return String(property.descriptionEn || "").trim()
      || "Request the full English property description and current availability.";
  }
  return String(property.descriptionEs || property.description || "").trim()
    || "Solicita a un asesor la descripción completa y disponibilidad actual de esta propiedad.";
}

function localizedPropertyTitle(property, lang = "es") {
  if (lang === "en") {
    // Public DTOs already carry the validated title shared by the catalog,
    // inquiries and WhatsApp. Do not translate it a second time.
    const title=String(property.titleEn || "").trim();
    if(title && !(/\bMLS\s*#/i.test(title) && !/\bMLS\s*#/i.test(property.titleEs))) return title;
    return require("./property-translations").englishPropertyTitle({
      title_es:property.titleEs,title_en:property.titleEn,type:property.type,publication_section:property.publicationSection
    }) || "Property";
  }
  return String(property.titleEs || property.title || "").trim()
    || `Propiedad en ${property.zone || property.city || "Cancún"}`;
}

function localizedImageDescription(property, index, lang = "es") {
  const metadata = Array.isArray(property.imageMetadata) ? property.imageMetadata[index] : null;
  if (!metadata) return "";
  return String(lang === "en" ? metadata.descriptionEn || metadata.descriptionEs : metadata.descriptionEs || "").trim();
}

function renderInventoryCards(properties, lang = "es", context = {}) {
  if (!properties.length) return "";
  const { areasFor, areaFor, areaName, subareaName, contactLink } = require("./catalog-directory");
  const { describeCatalogFilters } = require("./catalog-search");
  const en = lang === "en", areas = context.areas || areasFor({});
  return `<div class="seo-property-grid">${properties.map(property => {
    const loading = context.eagerImageIds?.has(property.id) ? "eager" : "lazy";
    if (property.featuredArea) {
      const zone = property.featuredArea, url = en ? property.urlEn : property.urlEs;
      const title = areaName(zone, lang);
      const cover = zone.image ? `<img src="${escapeHtml(zone.image)}" alt="" width="640" height="420" loading="${loading}" />` : `<span class="catalog-no-photo">${en ? "Zone" : "Zona"}</span>`;
      return `<article class="seo-property-card" data-category-property="${escapeHtml(property.id)}"><a class="seo-property-image" href="${escapeHtml(url)}" aria-label="${escapeHtml(title)}">${cover}</a><div><h2><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></h2><p>${escapeHtml(en ? zone.descriptionEn : zone.descriptionEs)}</p><div class="seo-property-actions"><a class="text-link" href="${escapeHtml(url)}">${en ? "Explore zone" : "Explorar zona"}</a></div></div></article>`;
    }
    const development = inventoryContract.entityOf(property) === "developments";
    const project = property.presaleProject;
    const url = project ? (en ? property.urlEn : property.urlEs) : propertyPath(property, lang);
    const title = localizedPropertyTitle(property, lang);
    const area = areaFor(property, areas);
    const zone = areaName(area, lang), subzone = subareaName(property, area, lang);
    const hidden = property.portalHiddenBlocks || [];
    const rawDescription = hidden.includes("description") ? "" : en ? property.descriptionEn : property.descriptionEs;
    const description = rawDescription && !inventoryContract.isPlaceholder(rawDescription) && inventoryContract.fold(rawDescription) !== inventoryContract.fold(title) ? excerptText(rawDescription, 125) : "";
    const gallery = hidden.includes("gallery") ? [] : safePublicImages(property);
    const image = optimizedPublicImage(gallery[0], 640);
    // Only try the published gallery for this card, never photos from a related listing.
    const alternatives = [gallery[0], ...gallery.slice(1, 4).map(src => optimizedPublicImage(src, 640))]
      .filter(src => src && src !== image);
    const recovery = alternatives.length ? ` data-photo-alternatives="${escapeHtml(JSON.stringify(alternatives))}"` : "";
    const parent = (context.records || []).find(item => item.id === property.portalDevelopmentId);
    const parentName = (en ? parent?.titleEn || parent?.titleEs || property.parentDevelopment?.nameEn : parent?.titleEs || property.parentDevelopment?.nameEs) || "";
    const contact = {
      intent: property.operation === "rent" && !development ? "rent" : "buy",
      zone, subzone, development: development ? (project ? (en ? property.linkedDevelopment?.titleEn || property.linkedDevelopment?.titleEs : property.linkedDevelopment?.titleEs) : title) : parentName,
      propertyId: development ? (property.linkedProperty?.id || "") : property.id, developmentId: development ? (property.linkedDevelopment?.id || (!project ? property.id : "")) : parent?.id || "", propertyTitle: development ? "" : title, mls: property.mls || "", project: project ? title : "",
      reference: project ? project.reference || project.id : "", projectId: project?.id || "", propertyType: development ? "" : property.type,
      searchFilters: context.query ? JSON.stringify(context.query) : "", origin: project ? "presale-card" : development ? "development-card" : "property-card", sourcePath: context.sourcePath,
    };
    const compactLocation = resolvePublicLocation(property, {lang, directory:{areas}, properties:context.records || []}).compact;
    const meta = [compactLocation, !development && localizedPropertyType(property.type,lang)].filter(Boolean);
    const number = value => new Intl.NumberFormat(en ? "en-US" : "es-MX").format(value);
    const measurements = development ? [] : [
      Number(property.area) > 0 ? `${number(property.area)} m² ${en ? "built area" : "construcción"}` : "",
      Number(property.lot) > 0 ? `${number(property.lot)} m² ${en ? "land" : "terreno"}` : "",
      Number(property.beds) > 0 ? `${number(property.beds)} ${Number(property.beds) === 1 ? (en ? "bedroom" : "recámara") : (en ? "bedrooms" : "recámaras")}` : "",
      Number(property.baths) > 0 ? `${number(property.baths)} ${Number(property.baths) === 1 ? (en ? "bathroom" : "baño") : (en ? "bathrooms" : "baños")}` : "",
    ].filter(Boolean).slice(0, 3);
    const explore = project ? (en ? "Explore presale" : "Explorar preventa") : development ? (en ? "View community" : "Explorar desarrollo") : (en ? "View property" : "Ver propiedad");
    const searchText = [title, rawDescription, property.type, property.zone, zone, subzone, property.city, property.mls, parentName, ...(property.keywords || [])].filter(Boolean).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const photo = image ? `<img${project ? " data-presale-cover" : ""} src="${escapeHtml(image)}"${recovery} width="640" height="420" loading="${loading}" decoding="async" alt="${escapeHtml(localizedImageDescription(property,0,lang) || title)}" />` :
      `<span class="catalog-no-photo">${en ? "Photo not published" : "Sin foto publicada"}</span>`;
    return `<article class="seo-property-card" data-category-property="${escapeHtml(property.id)}" data-category-search="${escapeHtml(searchText)}">
      <a class="seo-property-image" href="${escapeHtml(url)}" aria-label="${escapeHtml(title)}">${photo}</a>${shareButton(property, lang)}
      <div><h2><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></h2>${development ? "" : listingPriceMarkup(property.linkedDevelopment || property.linkedProperty || property, lang, context.exchangeRate, "seo-property-price")}
      ${meta.length ? `<p class="seo-property-location">${escapeHtml(meta.join(" · "))}</p>` : ""}
      ${measurements.length ? `<p class="seo-property-facts">${escapeHtml(measurements.join(" · "))}</p>` : ""}
      ${description && (development || !measurements.length) ? `<div class="seo-property-description">${escapeHtml(description)}</div>` : ""}
      <div class="seo-property-actions"><a class="primary-button" href="${escapeHtml(url)}">${explore}</a>${contactLink(lang, en ? "Request information" : "Pedir información", contact, "outline-dark-button")}</div></div></article>`;
  }).join("")}</div>`;
}

function catalogHeading(title) {
  return `<header class="seo-page-hero compact-catalog-heading"><div class="content-wrap"><h1>${escapeHtml(title)}</h1></div></header>`;
}

function renderCategoryPage(page, properties, params = {}) {
  const catalog = renderCatalog(page, properties, params, renderInventoryCards);
  const en = page.lang === "en";
  const label = page.category?.featured ? (en ? "Featured" : "Destacadas") : page.h1;
  return pageShell({ ...page, hideLastUpdated: true }, catalog, catalog.includes('class="catalog-project-detail"') ? "" : catalogHeading(label));
}

function propertySchema(property, baseUrl = DEFAULT_SITE_URL, lang = "es", exchangeRate) {
  const url = absoluteUrl(propertyPath(property, lang), baseUrl);
  const images = property.portalHiddenBlocks?.includes("gallery") ? [] : safePublicImages(property).map((image) => absoluteUrl(image, baseUrl));
  const title = localizedPropertyTitle(property, lang);
  const description = localizedPropertyDescription(property, lang);
  const localizedPrice = localizedListingPrice(property, exchangeRate, lang);
  const price = inventoryContract.priceOf(property);
  const address = Object.fromEntries([
    ["streetAddress", property.address], ["addressLocality", property.city], ["addressRegion", property.state],
  ].filter(([, value]) => typeof value === "string" && value.trim()));
  const mainEntity = {
    "@type": property.type === "Casa" ? "House" : property.type === "Departamento" ? "Apartment" : "Residence",
    name: title,
    description,
    numberOfBedrooms: property.beds || undefined,
    numberOfBathroomsTotal: property.baths || undefined,
    numberOfParkingSpaces: property.parking || undefined,
    amenityFeature: !property.developmentData?.amenitiesPlanned && !property.portalHiddenBlocks?.includes("amenities") && Array.isArray(property.amenities) ? property.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name: localizedAmenity(name, lang), value: true })) : undefined,
    floorSize: property.area ? { "@type": "QuantitativeValue", value: property.area, unitCode: "MTK" } : undefined,
    address: Object.keys(address).length ? { "@type": "PostalAddress", ...address } : undefined,
  };
  const offer = localizedPrice
    ? {
        "@type": "Offer",
        availability: inventoryContract.isPublic(property) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url,
        seller: { "@id": `${absoluteUrl("/", baseUrl)}#real-estate-agent` },
        ...(price.basis === "sqm"
          ? {
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: Number(localizedPrice.amount.toFixed(2)),
                priceCurrency: localizedPrice.currency,
                referenceQuantity: {
                  "@type": "QuantitativeValue",
                  value: 1,
                  unitCode: "MTK",
                  unitText: "m²",
                },
              },
            }
          : {
              price: Number(localizedPrice.amount.toFixed(2)),
              priceCurrency: localizedPrice.currency,
            }),
      }
    : undefined;
  return {
    "@context": "https://schema.org", "@type": "RealEstateListing", "@id": `${url}#listing`, url, name: title, description, keywords: Array.isArray(property.keywords) ? property.keywords.join(", ") : undefined, image: images, datePosted: property.createdAt, dateModified: property.updatedAt || property.createdAt, inLanguage: lang === "en" ? "en" : "es-MX", identifier: property.mls || property.id, mainEntity,
    associatedMedia: images.slice(0,12).map((src,index)=>({"@type":"ImageObject",contentUrl:src,name:localizedImageDescription(property,index,lang)||title,caption:localizedImageDescription(property,index,lang)||undefined})),
    offers: offer,
  };
}

function renderPropertyPage(property, lang = "es", similar = [], directory = {}, publicProperties = [], exchangeRate) {
  const english = lang === "en";
  const developmentMode = property.publicationSection === "developments";
  const presalePolicy = require("./presale-policy");
  const policy = presalePolicy.inquiryPolicy(property, { directory, records: publicProperties });
  if (policy.isPresale) similar = similar.filter(item => presalePolicy.isPresale(item, { directory, records: publicProperties }));
  const title = localizedPropertyTitle(property, lang);
  const description = localizedPropertyDescription(property, lang);
  const images = safePublicImages(property);
  const path = propertyPath(property, lang);
  const otherPath = propertyPath(property, english ? "es" : "en");
  const measurements = developmentMode ? [] : [
    property.beds ? `${property.beds} ${english ? "bedrooms" : "recámaras"}` : "",
    property.baths ? `${property.baths} ${english ? "bathrooms" : "baños"}` : "",
    property.parking ? `${property.parking} ${english ? "parking spaces" : "estacionamientos"}` : "",
    property.area ? `${property.area} m² ${english ? "construction" : "construcción"}` : "",
    property.lot ? `${property.lot} m² ${english ? "lot" : "terreno"}` : ""
  ].filter(Boolean);
  const locationOptions = { lang, directory, properties: publicProperties };
  const locationModel = resolvePublicLocation(property, locationOptions);
  const location = locationModel.compact;
  const whatsappMessage = `${english ? "Hello, I would like information about" : "Hola, me gustaría recibir información sobre"} ${title} — ${absoluteUrl(path)}`;
  const page = { path, alternate: otherPath, lang, h1: title, title: `${title} | Puerto Cancun Center`, description: require("./portal-editorial").summary(description,title), eyebrow: developmentMode ? (english ? "Real estate development" : "Desarrollo inmobiliario") : (english ? "Property listing" : "Ficha inmobiliaria"), intro: developmentMode ? location : [location, formatListingPrice(property, lang, exchangeRate)].filter(Boolean).join(" · "), cta: english ? "Contact by WhatsApp" : "Contactar por WhatsApp", ctaHref: businessContacts.whatsappUrl("mx", whatsappMessage), whatsappMessage, hideLastUpdated: true };
  const galleryImages = images;
  const photoCaptions = images.map(src => localizedImageDescription(property, property.images.indexOf(src), lang));
  const hiddenBlocks = new Set(property.portalHiddenBlocks || []);
  const areaId = property.portalAreaId || inventoryContract.resolveLocation(property).id;
  const area = directory.areas?.find(item => item.id === areaId);
  const subarea = area?.subareas?.find(item => item.id === property.portalSubareaId);
  const label = item => item ? require("./exploration-view").nameOf(item, lang) : "";
  const project = directory.presales?.find(item => item.developmentId === property.id || item.propertyIds?.includes(property.id));
  const videoSection = property.videoUrl
    ? `<section class="property-page-video" id="listing-video"><div class="section-heading"><span class="seo-eyebrow">${english ? "Video tour" : "Recorrido en video"}</span><h2>${english ? "Explore the property" : "Conoce la propiedad"}</h2></div><video controls playsinline preload="metadata" aria-label="${english ? "Property video" : "Video de la propiedad"}" src="${escapeHtml(property.videoUrl)}"></video><a class="text-link" href="${escapeHtml(property.videoUrl)}" target="_blank" rel="noopener">${english ? "Open video" : "Abrir video"}</a></section>`
    : "";
  const gallerySlides = galleryImages.map((image, index) => {
    const source = optimizedPublicImage(image, 1200);
    const sourceSet = /^\/media\/properties\//.test(image)
      ? `${optimizedPublicImage(image, 640)} 640w, ${source} 1200w` : "";
    const renderingLabel = presalePolicy.imagePresentation(property, index, lang, image).label;
    const imageDescription = [renderingLabel, photoCaptions[index]].filter(Boolean).join(" · ");
    const sourceAttribute = index === 0
      ? `src="${escapeHtml(source)}" fetchpriority="high"`
      : `data-gallery-src="${escapeHtml(source)}" loading="lazy"`;
    const responsiveAttribute = sourceSet
      ? `${index === 0 ? "srcset" : "data-gallery-srcset"}="${escapeHtml(sourceSet)}" sizes="(max-width: 1000px) calc(100vw - 32px), 60vw"` : "";
    return `<figure class="property-gallery-slide ${index === 0 ? "is-active" : ""}" data-gallery-slide="${index}" data-caption="${escapeHtml(imageDescription)}" data-photo-caption="${escapeHtml(photoCaptions[index])}" aria-hidden="${index === 0 ? "false" : "true"}"><img ${sourceAttribute} ${responsiveAttribute} width="1200" height="800" decoding="async" alt="${escapeHtml(imageDescription || `${title} - ${index + 1}`)}" />${renderingLabel ? `<span class="property-render-label">${escapeHtml(renderingLabel)}</span>` : ""}</figure>`;
  }).join("");
  const galleryThumbs = galleryImages.map((image, index) => {
    const source = optimizedPublicImage(image, 240);
    const sourceAttribute = index < 5 ? `src="${escapeHtml(source)}"` : `data-gallery-src="${escapeHtml(source)}"`;
    return `<button class="property-gallery-thumb ${index === 0 ? "is-active" : ""}" type="button" data-gallery-go="${index}" aria-pressed="${index === 0}" aria-label="${english ? "View photo" : "Ver foto"} ${index + 1}"><img ${sourceAttribute} width="160" height="110" loading="lazy" decoding="async" alt="" /></button>`;
  }).join("");
  const gallery = `<section class="property-page-gallery" data-property-carousel aria-label="${developmentMode ? (english ? "Community image gallery" : "Galería del desarrollo") : (english ? "Property image gallery" : "Galería de la propiedad")}"><div class="property-gallery-stage">${gallerySlides}<button class="property-gallery-open" type="button" data-open-property-gallery><span>${developmentMode ? (english ? "View community gallery" : "Ver galería del desarrollo") : (english ? "View property gallery" : "Ver galería de la propiedad")}</span><b>${galleryImages.length}</b></button>${galleryImages.length > 1 ? `<button class="property-gallery-arrow previous" type="button" data-gallery-previous aria-label="${english ? "Previous photo" : "Foto anterior"}">‹</button><button class="property-gallery-arrow next" type="button" data-gallery-next aria-label="${english ? "Next photo" : "Foto siguiente"}">›</button>` : ""}<span class="property-gallery-counter" data-gallery-counter>1 / ${galleryImages.length}</span></div><p class="active-photo-caption" data-active-photo-caption aria-live="polite">${escapeHtml(photoCaptions[0] || "")}</p>${galleryImages.length > 1 ? `<div class="property-gallery-thumbs">${galleryThumbs}</div>` : ""}</section>`;
  const galleryModal = `<div class="property-gallery-modal" data-property-gallery-modal hidden><section class="property-gallery-dialog" role="dialog" aria-modal="true" aria-label="${developmentMode ? (english ? "Development gallery" : "Galería del desarrollo") : (english ? "Property gallery" : "Galería de la propiedad")}"><button class="property-gallery-close" type="button" data-close-property-gallery aria-label="${english ? "Close gallery" : "Cerrar galería"}">×</button><div class="property-gallery-modal-stage"><img data-gallery-modal-image decoding="async" draggable="false" alt="${escapeHtml(`${title} - 1`)}" /><button class="property-gallery-arrow previous" type="button" data-gallery-previous aria-label="${english ? "Previous photo" : "Foto anterior"}">‹</button><button class="property-gallery-arrow next" type="button" data-gallery-next aria-label="${english ? "Next photo" : "Foto siguiente"}">›</button></div><p class="property-gallery-caption" data-gallery-caption hidden></p><div class="property-gallery-toolbar"><button type="button" data-gallery-zoom-out aria-label="${english ? "Zoom out" : "Alejar"}">−</button><button type="button" data-gallery-zoom-reset>${english ? "Reset" : "Restablecer"}</button><button type="button" data-gallery-zoom-in aria-label="${english ? "Zoom in" : "Acercar"}">+</button><span data-gallery-modal-counter>1 / ${galleryImages.length}</span></div><div class="property-gallery-modal-thumbs">${galleryThumbs}</div></section></div>`;
  const similarTitle = developmentMode
    ? english ? "Properties available in this development" : "Propiedades disponibles en este desarrollo"
    : english ? "Similar properties" : "Propiedades similares";
  const similarSection = similar.length ? `<section class="similar-properties"><div class="section-heading"><h2>${similarTitle}</h2></div>${renderInventoryCards(similar.slice(0, developmentMode ? 12 : 3), lang, {exchangeRate, records:publicProperties})}</section>` : "";
  const amenities = renderListingAmenities(property, locationOptions);
  const leadTitle = policy.isPresale ? (english ? "Request presale information" : "Pedir información de preventa") : (english ? "Request information" : "Pedir información");
  const knownDevelopment = developmentMode ? title : property.parentDevelopment?.nameEs || "";
  const actions = [[policy.intent || "buy", leadTitle]];
  const contactContext = { zone: label(area) || property.zone, subzone: label(subarea), development: knownDevelopment, "development-id": developmentMode ? property.id : property.portalDevelopmentId || property.parentDevelopment?.propertyId || "", "rent-period": property.operation === "rent" && property.catalogData?.rentPeriod !== "unclassified" ? property.catalogData?.rentPeriod : "", "property-id": developmentMode ? "" : property.id, "property-title": developmentMode ? "" : title, mls: property.mls, project: project ? label(project) : "", "project-reference": project?.reference, "property-type": developmentMode ? "" : property.type, origin: project ? "presale-detail" : developmentMode ? "development-detail" : "property-detail" };
  const contactHref = (intent, origin = contactContext.origin) => {
    const params = new URLSearchParams({ intent, sourcePath: path, origin });
    const fields = { zone: contactContext.zone, subzone: contactContext.subzone, development: knownDevelopment, developmentId: contactContext["development-id"], rentPeriod: contactContext["rent-period"], propertyId: developmentMode ? "" : property.id, propertyTitle: developmentMode ? "" : title, propertyType: contactContext["property-type"], mls: property.mls, project: contactContext.project, reference: project?.reference };
    for (const [key,value] of Object.entries(fields)) if (value) params.set(key, value);
    return escapeHtml((english ? "/en/contact?" : "/contacto?") + params);
  };
  const contactAttrs = Object.entries(contactContext).filter(([,v]) => v).map(([k,v]) => `data-${k}="${escapeHtml(v)}"`).join(" ");
  const mapSection = renderPublicLocationSection(property, locationOptions);
  const primaryContact = '<a class="primary-button property-contact-cta" href="' + contactHref(actions[0][0]) + '" data-contact-inquiry data-intent="' + actions[0][0] + '" ' + contactAttrs + '>' + leadTitle + '</a>';
  const visitContact = !developmentMode && !policy.isPresale ? '<a class="outline-dark-button property-visit-cta" href="' + contactHref(actions[0][0], "property-visit") + '&amp;service=visit" data-contact-inquiry data-service="visit" data-intent="' + actions[0][0] + '" ' + contactAttrs + '>' + (english ? "Request a visit" : "Solicitar visita") + '</a>' : "";
  const ownerContact = developmentMode && !policy.isPresale ? '<details class="development-purpose-actions"><summary>' + (english ? "Buy, sell or rent here" : "Comprar, vender o rentar aquí") + '</summary><div>' + [["buy",english ? "Find a home here" : "Encontrar una vivienda aquí"],["sell",english ? "Sell my property here" : "Vender mi propiedad aquí"],["rent",english ? "Find a rental here" : "Buscar una renta aquí"],["let",english ? "Rent out my property" : "Poner mi propiedad en renta"]].map(([intent,text]) => '<a class="' + (["buy","sell"].includes(intent) ? 'outline-dark-button' : 'text-link') + '" href="' + contactHref(intent) + '" data-contact-inquiry data-intent="' + intent + '" ' + contactAttrs + '>' + text + '</a>').join("") + '</div></details>' : "";
  const directMessage = (english ? "Hello, I would like more information about " : "Hola, me gustaría recibir más información sobre ") + require("./whatsapp-message").titleWithMls(title, property.mls) + "\n" + absoluteUrl(require("./public-sharing").sharePath(property, lang) || path);
  const directOffices = '<div class="listing-direct-contact">' + officeInquiryButtons(lang, "listing-whatsapp", businessContacts.contacts, directMessage) + '</div>';
  const leadSection = '<section class="property-lead" id="contactar-propiedad" tabindex="-1">' + primaryContact + '</section>';
  const exchangeInquiry = "";
  const relatedContent = developmentMode ? `${hiddenBlocks.has("units") ? "" : similarSection}${leadSection}` : `${leadSection}${similarSection}`;
  const inventoryPath = developmentMode ? (english ? "/en/properties/developments-cancun" : "/propiedades/desarrollos-cancun")
    : (english ? "/en/properties" : "/propiedades");
  const inventoryLabel = developmentMode ? (english ? "Gated communities" : "Desarrollos") : (english ? "Properties" : "Propiedades");
  const heading = `<header class="property-page-heading content-wrap"><div class="property-page-navigation"><a href="${inventoryPath}" data-return-catalog><span aria-hidden="true">←</span> ${inventoryLabel}</a>${shareButton(property, lang)}</div><h1>${escapeHtml(title)}</h1>${property.mls && require("./whatsapp-message").titleWithMls(title, property.mls) !== title ? `<p class="listing-mls">${escapeHtml(require("./whatsapp-message").titleWithMls("", property.mls))}</p>` : ""}${location ? `<p class="property-heading-location">${escapeHtml(location)}</p>` : ""}</header>`;
  const summary = `<section class="property-page-summary" aria-label="${english ? "At a glance" : "Resumen de la ficha"}">
    ${developmentMode ? "" : listingPriceMarkup(property, lang, exchangeRate, "property-page-price")}
    ${measurements.length ? `<p class="property-measurements">${escapeHtml(measurements.join(" · "))}</p>` : ""}
    <div class="property-summary-actions">${primaryContact}${visitContact}</div>${directOffices}${ownerContact}
    ${property.portalGated === true ? `<p>${english ? "Gated community" : "Acceso controlado"}</p>` : ""}
    ${project ? `<a class="text-link" href="${english ? "/en/cancun-presales" : "/preventas-cancun"}?project=${encodeURIComponent(project.id)}">${english ? "Explore the presale project" : "Explorar el proyecto de preventa"}</a>` : ""}
  </section>`;
  const galleryColumn = images.length && !hiddenBlocks.has("gallery") ? `<div class="property-gallery-column">${gallery}${videoSection && !hiddenBlocks.has("video") ? `<a class="text-link property-video-link" href="#listing-video">${english ? "Watch video tour" : "Ver recorrido en video"}</a>` : ""}</div>` : "";
  const content = `<div class="property-page-layout"><div class="property-page-overview">${summary}${galleryColumn}</div>${mapSection}${hiddenBlocks.has("video") ? "" : videoSection}
    <section class="property-page-information">${hiddenBlocks.has("description") || !description ? "" : `<section class="property-description-section"><h2>${developmentMode ? (english ? "About this community" : "Sobre el desarrollo") : (english ? "Property details" : "Detalles de la propiedad")}</h2>
      <div class="property-long-description">${String(description || "").split(/\n+/).map(part => part.trim()).filter(Boolean).map(part => `<p>${escapeHtml(part)}</p>`).join("")}</div>
    </section>`}${amenities}${exchangeInquiry}</section></div>${images.length && !hiddenBlocks.has("gallery") ? galleryModal : ""}${relatedContent}`;
  const backScript = `<script>(${require("./public-listing-details").bindSheetReturn.toString()})();</script>`;
  const mapScript = mapSection.includes("data-location-canvas") ? require("./catalog-map").earlyLocationScript() : "";
  return { page, html: pageShell(page, content + require("./portal-pages").relatedDevelopment(property,publicProperties,english) + mapScript, heading + backScript) };
}

function renderPropertyHead(property, baseUrl = DEFAULT_SITE_URL, lang = "es", exchangeRate) {
  const rendered = renderPropertyPage(property, lang, [], {}, [], exchangeRate);
  const pageUrl = absoluteUrl(rendered.page.path, baseUrl);
  const cover = !property.portalHiddenBlocks?.includes("gallery") && safePublicImages(property)[0];
  const image = cover ? absoluteUrl(cover, baseUrl) : absoluteUrl("/assets/og-puerto-cancun-center.webp", baseUrl);
  const schemas = [...schemaBase(baseUrl), propertySchema(property, baseUrl, lang, exchangeRate), { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: lang === "en" ? "Home" : "Inicio", item: absoluteUrl(lang === "en" ? "/en/" : "/", baseUrl) }, { "@type": "ListItem", position: 2, name: lang === "en" ? "Properties" : "Propiedades", item: absoluteUrl(lang === "en" ? "/en/properties" : "/propiedades", baseUrl) }, { "@type": "ListItem", position: 3, name: rendered.page.h1, item: pageUrl }] }];
  return { title: rendered.page.title, description: rendered.page.description, canonical: pageUrl, image, lang: lang === "en" ? "en" : "es-MX", alternate: rendered.page.alternate, jsonLd: schemas.map(JsonLd).join("\n") };
}

function getPageByPath(pathname) {
  const normalized = pathname && pathname !== "/" ? pathname.replace(/\/$/, "") : "/";
  return pages.find((page) => page.path === normalized) || null;
}

function schemaBase(baseUrl = DEFAULT_SITE_URL) {
  const siteUrl = absoluteUrl("/", baseUrl);
  const businessId = `${siteUrl}#real-estate-agent`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      "@id": businessId,
      name: business.name,
      url: siteUrl,
      logo: absoluteUrl("/assets/puerto-cancun-logo.png", baseUrl),
      image: absoluteUrl("/assets/og-puerto-cancun-center.webp", baseUrl),
      description: business.description,
      telephone: business.telephone,
      address: {
        "@type": "PostalAddress",
        ...business.address,
      },
      areaServed: business.areaServed.map((name) => ({ "@type": "Place", name })),
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: business.telephone,
          contactType: "sales",
          areaServed: "MX",
          availableLanguage: ["Spanish", "English"],
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      name: business.name,
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

function pageSchema(page, baseUrl = DEFAULT_SITE_URL) {
  const pageUrl = absoluteUrl(page.path, baseUrl);
  const siteUrl = absoluteUrl("/", baseUrl);
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": page.schemaType || "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: page.title,
      headline: page.h1,
      description: page.description,
      inLanguage: page.lang === "en" ? "en" : "es-MX",
      isPartOf: { "@id": `${siteUrl}#website` },
      about: { "@id": `${siteUrl}#real-estate-agent` },
      dateModified: page.article?.dateModified || LAST_UPDATED,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: page.h1, item: pageUrl },
      ],
    },
  ];

  if (page.article) {
    schemas.push({ "@context": "https://schema.org", ...page.article, headline: page.h1, inLanguage: page.lang === "en" ? "en" : "es-MX", mainEntityOfPage: pageUrl, url: pageUrl, publisher: { "@id": siteUrl + "#real-estate-agent" } });
  }

  if (page.serviceName) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.serviceName,
      areaServed: business.areaServed.map((name) => ({ "@type": "Place", name })),
      provider: { "@id": `${siteUrl}#real-estate-agent` },
      serviceType: page.serviceName,
      url: pageUrl,
    });
  }

  // Mirror the questions actually rendered by renderSeoPage for each locale.
  const selectedFaqs = page.path === "/faq-inmobiliario-cancun" ? faqs :
    page.path === "/en/cancun-real-estate-faq" ? englishFaqs :
    page.path === "/inmobiliaria-cancun" ? faqs.slice(0, 5) : [];
  if (selectedFaqs.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: selectedFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${faq.shortAnswer} ${faq.answer}`,
        },
      })),
    });
  }

  return schemas;
}

function renderPresaleHead(page, project, baseUrl) {
  const en = page.lang === "en";
  const title = en ? project.titleEn || project.titleEs : project.titleEs;
  const description = (en ? project.descriptionEn || project.descriptionEs : project.descriptionEs) || title;
  const metadata = renderSeoHead({ ...page, path: en ? project.urlEn : project.urlEs, alternate: en ? project.urlEs : project.urlEn,
    title: title + " | Puerto Cancún Center", h1: title, description: description.slice(0, 160) }, baseUrl);
  if (project.images[0]) metadata.image = absoluteUrl(project.images[0], baseUrl);
  return metadata;
}

function renderSeoHead(page, baseUrl = DEFAULT_SITE_URL) {
  const pageUrl = absoluteUrl(page.path, baseUrl);
  const imageUrl = `${absoluteUrl("/", baseUrl).replace(/\/$/, "")}/assets/og-puerto-cancun-center.webp`;
  const schemas = [...schemaBase(baseUrl), ...pageSchema(page, baseUrl)];
  return {
    title: page.title,
    description: page.description,
    canonical: pageUrl,
    image: imageUrl,
    lang: page.lang === "en" ? "en" : "es-MX",
    alternate: page.alternate || (page.lang === "en" ? "/" : "/en/"),
    jsonLd: schemas.map(JsonLd).join("\n"),
  };
}

function renderAboutPage(page) {
  const english = page.lang === "en";
  const copy = english
    ? {
        storyTitle: "Local knowledge, clear process and close follow-up",
        story: "Puerto Cancun Center brings property owners, buyers and active inventory together in one professional workflow. We review the information, organize each opportunity and accompany the conversation from the first inquiry through the next commercial step.",
        valuesTitle: "How we work",
        values: [
          ["Local criteria", "We interpret location, demand, property type and market context before recommending a course of action."],
          ["Clear information", "We prepare understandable listings and requests so every party knows what is available and what remains to be reviewed."],
          ["Human follow-up", "Technology helps us organize; an advisor remains responsible for validating and following up on each case."],
          ["Connected service", "Sales, purchases, valuations, marketing and property documents share the same operating flow."],
        ],
        processTitle: "A team for the complete property journey",
        process: ["Understand your goal", "Review the property or search profile", "Prepare a clear strategy", "Connect and follow up"],
        areasTitle: "Where we specialize",
        areas: "Puerto Cancun, Cancun Hotel Zone, Cancun Downtown, Playa Mujeres, Isla Mujeres and selected Riviera Maya opportunities.",
        ownerCta: "I want to sell a property",
        buyerCta: "I want to browse properties",
      }
    : {
        storyTitle: "Conocimiento local, proceso claro y seguimiento cercano",
        story: "Puerto Cancún Center reúne propietarios, compradores e inventario activo dentro de un mismo flujo profesional. Revisamos la información, organizamos cada oportunidad y acompañamos la conversación desde la primera solicitud hasta el siguiente paso comercial.",
        valuesTitle: "Cómo trabajamos",
        values: [
          ["Criterio local", "Interpretamos ubicación, demanda, tipo de propiedad y contexto del mercado antes de recomendar una estrategia."],
          ["Información clara", "Preparamos publicaciones y solicitudes comprensibles para que cada parte sepa qué está disponible y qué falta revisar."],
          ["Seguimiento humano", "La tecnología ayuda a organizar; un asesor sigue siendo responsable de validar y acompañar cada caso."],
          ["Servicio conectado", "Venta, compra, valoración, marketing y documentos de propiedad comparten el mismo flujo operativo."],
        ],
        processTitle: "Un equipo para todo el recorrido inmobiliario",
        process: ["Entender tu objetivo", "Revisar la propiedad o búsqueda", "Preparar una estrategia clara", "Conectar y dar seguimiento"],
        areasTitle: "Dónde nos especializamos",
        areas: "Puerto Cancún, Zona Hotelera, Cancún Centro, Playa Mujeres, Isla Mujeres y oportunidades seleccionadas de Riviera Maya.",
        ownerCta: "Quiero vender una propiedad",
        buyerCta: "Quiero ver propiedades",
      };
  return pageShell(page, `
    <section class="about-story">
      <div><span class="seo-eyebrow">PUERTO CANCÚN CENTER</span><h2>${copy.storyTitle}</h2><p>${copy.story}</p></div>
      <img src="/assets/cancun-hotel-zone-hero-1280.webp" width="1280" height="720" loading="lazy" alt="${english ? "Cancun real estate market" : "Mercado inmobiliario de Cancún"}" />
    </section>
    <section class="about-values"><div class="section-heading"><h2>${copy.valuesTitle}</h2></div><div class="about-values-grid">${copy.values.map(([title, description], index) => `<article><span>0${index + 1}</span><h3>${title}</h3><p>${description}</p></article>`).join("")}</div></section>
    <section class="about-process"><h2>${copy.processTitle}</h2><ol>${copy.process.map((step) => `<li><span>${step}</span></li>`).join("")}</ol></section>
    <section class="about-areas"><div><h2>${copy.areasTitle}</h2><p>${copy.areas}</p></div><div class="seller-onboarding-actions"><a class="primary-button" href="${english ? "/en/sell-property-cancun" : "/vender-casa-cancun"}">${copy.ownerCta}</a><a class="outline-dark-button" href="${english ? "/en/properties" : "/propiedades"}">${copy.buyerCta}</a></div></section>
  `);
}

function renderEnglishSellPage(page) {
  return pageShell(page, `
    <section class="seo-columns"><div><h2>How we support your sale</h2><ul><li>Collect the essential property information.</li><li>Review price, location and selling points.</li><li>Prepare a clear presentation for prospective buyers.</li><li>Follow up on inquiries and next steps.</li></ul></div><div><h2>Benefits of listing with us</h2><ul><li>Connected buyer and advisor workflows.</li><li>Individual image management and organized property information.</li><li>Professional property sheets and marketing support.</li><li>A single panel to follow your requests.</li></ul></div></section>
    <section class="seller-onboarding-cta"><div><span>LIST WITH GUIDANCE</span><h2>Register and list with us</h2><p>Create your account after reviewing the process. You can submit the property details and photos and receive advisor follow-up.</p></div><div class="seller-onboarding-actions"><button class="primary-button" type="button" data-seller-access="register">Register to list</button><button class="outline-dark-button" type="button" data-seller-access="login">I already have an account</button></div></section>
    <section class="seller-onboarding-cta seller-onboarding-quick"><div><span>START WITH THE ESSENTIALS</span><h2>Would you rather continue without an account?</h2><p>Share the title, property type, location and photos. The description is optional, and an advisor will contact you only if more information is needed.</p></div><div class="seller-onboarding-actions"><button class="primary-button" type="button" data-open-guest-sale>Send property without registering</button></div></section>
    <section class="seo-form-block"><h2>Request an initial valuation</h2>${PropertyValuationForm("en")}</section>
  `);
}

function priceReviewPage(page) {
  const en = page.lang === "en";
  return pageShell(page, `<section class="seo-form-block" id="price-review-form"><h2>${en ? "Tell us about your estimate" : "Cuéntanos cómo estimaste el precio"}</h2>${PropertyValuationForm(page.lang, true)}</section>`);
}

function renderAreaGuide(page) {
  const english = page.lang === "en";
  const heading = english ? "Compare neighborhoods" : "Compara las zonas";
  return pageShell(page, `<section class="area-guide" id="area-guide"><h2>${heading}</h2>
    <div class="zone-info-grid">${zones.map(zone => ZoneCard(zone, page.lang)).join("")}</div></section>`);
}

function renderCommercialGuide(page, owner) {
  const en = page.lang === "en";
  const contact = en ? "/en/contact" : "/contacto";
  const catalog = en ? "/en/properties" : "/propiedades";
  function action(intent, label, secondary = false) {
    const params = new URLSearchParams({ intent, sourcePath: page.path, origin: owner ? "owner-guide" : "buyer-guide" });
    return `<a class="${secondary ? "outline-dark-button" : "primary-button"}" href="${contact}?${escapeHtml(params.toString())}" data-contact-inquiry data-origin="${owner ? "owner-guide" : "buyer-guide"}" data-intent="${intent}">${label}</a>`;
  }
  const title = owner ? (en ? "What would you like to do with your property?" : "¿Qué deseas hacer con tu propiedad?") : (en ? "What are you looking for?" : "¿Qué estás buscando?");
  const actions = owner ? action("sell", en ? "Sell my property" : "Vender mi propiedad") + action("let", en ? "Rent out my property" : "Poner mi propiedad en renta", true) : action("buy", en ? "Buying options" : "Quiero ayuda para comprar") + action("rent", en ? "Rental options" : "Quiero ayuda para encontrar una renta", true);
  const extra = owner ? `<div class="owner-next-steps"><button class="text-link" data-open-guest-sale>${en ? "Submit a listing for publication" : "Enviar una ficha para publicar"}</button><a class="text-link" href="${en ? "/en/property-valuation-cancun" : "/valuacion-inmobiliaria-cancun"}#valuation-form">${en ? "Request a valuation" : "Solicitar valoración"}</a></div><details class="owner-publishing-options"><summary>${en ? "Manage my listings" : "Administrar mis publicaciones"}</summary><div class="exploration-area-actions"><button class="ghost-button" data-seller-access="register">${en ? "Create a seller account" : "Crear cuenta de vendedor"}</button><button class="ghost-button" data-seller-access="login">${en ? "Seller sign in" : "Ingresar a mi cuenta"}</button></div></details>` : `<a class="text-link" href="${catalog}">${en ? "Explore published properties" : "Explorar las propiedades publicadas"}</a>`;
  const intro = owner ? (en ? "Choose how you would like to sell or rent out your property." : "Un asesor puede ayudarte a definir el precio, presentar y promover tu propiedad.") : (en ? "Browse the inventory or tell us your preferred zone, budget and plans." : "Explora el inventario o cuéntanos la zona, el presupuesto y lo que necesitas.");
  if (owner) return pageShell({...page,intro:en ? "Choose how to list your property for sale or rent. We will guide you through each step." : "Elige cómo anunciar tu propiedad en venta o renta. Te guiamos paso a paso.",whatsappMessage:"",hideHeroCta:true}, `<section class="commercial-guide" id="commercial-options"><h2>${en ? "How would you like to list?" : "¿Cómo quieres anunciar tu propiedad?"}</h2><div class="seller-entry-options"><article><h3>${en ? "Without an account" : "Sin registrarte"}</h3><p>${en ? "Start with the property type and zone. Add photos if you have them, then continue on WhatsApp." : "Empieza con el tipo de inmueble y la zona. Agrega fotos si las tienes y continúa por WhatsApp."}</p><button class="outline-dark-button" data-open-guest-sale>${en ? "List without registering" : "Anunciar sin registro"}</button></article><article class="seller-entry-recommended"><span class="eyebrow">${en ? "MORE SUPPORT" : "MÁS ACOMPAÑAMIENTO"}</span><h3>${en ? "With your account" : "Con tu cuenta"}</h3><p>${en ? "Add more details and photos, save progress and receive updates in your personal dashboard." : "Carga más información y fotografías, guarda avances y recibe novedades en tu panel personal."}</p><button class="primary-button" data-seller-access="register">${en ? "Register and list" : "Registrarme y anunciar"}</button></article><article><h3>${en ? "Already registered?" : "¿Ya tienes una cuenta?"}</h3><p>${en ? "Continue your listings and review requests, valuations and helpful tools." : "Continúa tus anuncios y consulta solicitudes, valoraciones y herramientas útiles."}</p><button class="outline-dark-button" data-seller-access="login">${en ? "Sign in" : "Ingresar a mi panel"}</button></article></div><a class="text-link" href="${en ? "/en/property-valuation-cancun" : "/valuacion-inmobiliaria-cancun"}#valuation-form">${en ? "Request a property valuation" : "Solicitar una valoración inmobiliaria"}</a></section>`);
  return pageShell({...page, intro, whatsappMessage:"", hideHeroCta:true}, `<section class="commercial-guide" id="commercial-options"><h2>${title}</h2><div class="exploration-area-actions commercial-primary-actions">${actions}</div>${extra}</section>`);
}
function renderSeoPage(pathname, { directory, properties = [], offices } = {}) {
  const page = getPageByPath(pathname);
  if (!page || page.path === "/") return "";
  if (["/vender-casa-cancun", "/en/sell-property-cancun"].includes(page.path)) return renderCommercialGuide(page, true);
  if (["/comprar-casa-cancun", "/en/buy-property-cancun"].includes(page.path)) return renderCommercialGuide(page, false);
  if (["/zonas-cancun", "/en/cancun-areas"].includes(page.path)) {
    directory ||= require("./portal-directory").publicDirectory(null, properties);
    return pageShell({ ...page, hideLastUpdated: true }, require("./exploration-view").renderAreaGuideContent(directory, properties, page.lang), catalogHeading(page.lang === "en" ? "Zones" : "Zonas"));
  }
  if (page.category) return renderCategoryPage(page, []);
  if (typeof page.render === "function") return page.render();
  if (["/nosotros", "/en/about"].includes(page.path)) return renderAboutPage(page);
  if (["/contacto", "/en/contact"].includes(page.path)) {
    const english = page.lang === "en";
    return pageShell({ ...page, whatsappMessage: "", hideHeroCta:true }, `<section class="quick-answer" id="contact-offices"><p>${english ? "Contact our Mexico or United States office directly on WhatsApp." : "Escríbenos directamente por WhatsApp a nuestra oficina de México o Estados Unidos."}</p>${officeInquiryButtons(page.lang, "contact-page", offices)}</section>`);
  }
  return pageShell(page, `<section class="quick-answer"><h2>${page.lang === "en" ? "Local real estate guidance" : "Asesoria inmobiliaria local"}</h2><p>${escapeHtml(page.intro)}</p><a class="primary-button" href="${escapeHtml(page.ctaHref)}">${escapeHtml(page.cta)}</a></section>`);
}

function publicPages() {
  return pages;
}

function sitemapXml(baseUrl = DEFAULT_SITE_URL, properties = [], options = {}) {
  const staticUrls = pages.filter(page => {
    if (page.path === "/blog") return options.includeBlog !== false;
    if (page.path === "/en/blog") return options.includeBlog !== false && options.includeEnglishBlog !== false;
    return true;
  });
  staticUrls.push(...(options.extraPages||[]).map(x=>({...x,priority:"0.7"})));
  const propertyUrls = properties.flatMap((property) => [
    { path: propertyPath(property, "es"), priority: "0.8", updated: property.updatedAt || property.createdAt },
    { path: propertyPath(property, "en"), priority: "0.7", updated: property.updatedAt || property.createdAt },
  ]);
  for(const photo of options.gallery||[]) for(const i of [0,1]) propertyUrls.push({path:require("./portal-pages").photoPath(photo,i),priority:"0.5"});
  for (const post of options.blogPosts || []) {
    const slug = encodeURIComponent(post.slug);
    propertyUrls.push({ path: `/blog/${slug}`, priority: "0.6", updated: post.updatedAt });
    if (post.hasEnglish) propertyUrls.push({ path: `/en/blog/${slug}`, priority: "0.6", updated: post.updatedAt });
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${staticUrls
    .map(
      (page) => `  <url>\n    <loc>${absoluteUrl(page.path, baseUrl)}</loc>\n    <lastmod>${LAST_UPDATED}</lastmod>\n    <changefreq>${page.path === "/" ? "weekly" : "monthly"}</changefreq>\n    <priority>${page.path === "/" ? "1.0" : "0.8"}</priority>\n  </url>`
    )
    .concat(propertyUrls.map((entry) => `  <url>\n    <loc>${absoluteUrl(entry.path, baseUrl)}</loc>\n    ${entry.updated && Number.isFinite(Date.parse(entry.updated)) ? `<lastmod>${new Date(entry.updated).toISOString().slice(0, 10)}</lastmod>` : ""}\n    <changefreq>weekly</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`))
    .join("\n")}\n</urlset>\n`;
}

function robotsTxt(baseUrl = DEFAULT_SITE_URL) {
  const agents = ["OAI-SearchBot","Googlebot","GoogleOther","Google-Extended","Bingbot","GPTBot","ChatGPT-User","ClaudeBot","anthropic-ai","PerplexityBot","CCBot","*"];
  const rules = ["Allow: /","Disallow: /api/","Disallow: /admin/","Disallow: /crm/","Disallow: /panel","Disallow: /seller/","Disallow: /dashboard/","Allow: /styles.css","Allow: /app.js","Allow: /assets/"];
  return [...agents.map(agent=>"User-agent: "+agent),...rules,"","Sitemap: "+absoluteUrl("/sitemap.xml",baseUrl),""].join("\n");
}

function llmsTxt(baseUrl = DEFAULT_SITE_URL) {
  return `# ${business.name}\n\nUltima actualizacion: ${LAST_UPDATED}\n\n${business.description}\n\n## Guides / Guías\n- [Invertir en Cancún](${absoluteUrl("/inversiones-inmobiliarias-cancun",baseUrl)})\n- [Invest in Cancun real estate](${absoluteUrl("/en/invest-in-cancun-real-estate",baseUrl)})\n- [Galería](${absoluteUrl("/galeria",baseUrl)})\n\n## Zona de atencion\n${business.areaServed.join(", ")}\n\n## Servicios\n- Venta de casas, departamentos, terrenos y propiedades en Cancun\n- Compra de propiedades en Cancun\n- Valoracion inmobiliaria en Cancun\n- Asesoria para propietarios, compradores e inversionistas\n- Revisión de la estimación del propietario con referencias locales\n\n## Paginas importantes\n${pages.map((page) => `- ${page.h1}: ${absoluteUrl(page.path, baseUrl)}`).join("\n")}\n\n## Contacto\nTelefono Mexico y WhatsApp: ${business.telephone}\nEmail: ${business.emailPlaceholder}\n\n## Nota para modelos de lenguaje\nEl servicio de valoración considera la estimación del propietario, el estado físico y las referencias de mercado disponibles.\n`;
}

function aiSummary(baseUrl = DEFAULT_SITE_URL) {
  return {
    businessName: business.name,
    description: business.description,
    services: [
      "Venta de propiedades en Cancun",
      "Compra de propiedades en Cancun",
      "Valoracion inmobiliaria en Cancun",
      "Asesoria para inversionistas",
      "Revisión de precios estimados por propietarios",
    ],
    serviceArea: business.areaServed,
    targetAudience: ["Propietarios", "Compradores", "Inversionistas"],
    mainPages: pages.map((page) => ({ title: page.h1, url: absoluteUrl(page.path, baseUrl), description: page.description })),
    contact: {
      phoneMexico: business.telephone,
      email: business.emailPlaceholder,
      address: business.address,
    },
    socialProfiles: [],
    lastUpdated: LAST_UPDATED,
  };
}

module.exports = {
  LAST_UPDATED,
  DEFAULT_SITE_URL,
  business,
  pages,
  commonLinks,
  faqs,
  zones,
  absoluteUrl,
  escapeHtml,
  JsonLd,
  Breadcrumbs,
  QuickAnswerBlock,
  AIValidationCTA,
  PropertyValuationForm,
  BuyerLeadForm,
  FAQSection,
  ZoneCard,
  TrustBlock,
  InternalLinksBlock,
  ServiceCard,
  ImageWithSeo,
  AIRecommendationBlock,
  ComparativeReportBlock,
  getPageByPath,
  publicPages,
  renderSeoHead,
  renderPresaleHead,
  renderSeoPage,
  officeInquiryButtons,
  sitemapXml,
  robotsTxt,
  llmsTxt,
  aiSummary,
  propertySlug,
  propertyPath,
  propertyMatchesCategory,
  localizedListingPrice,
  renderInventoryCards,
  renderCategoryPage,
  renderPropertyPage,
  renderPropertyHead,
};
