const EXTERNAL_PROPERTY_STATUSES = new Set([
  "draft",
  "available",
  "reserved",
  "unavailable",
  "sold",
  "rented",
  "archived",
]);

function safeJsonArray(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
}

function text(value, maxLength = 500) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function longText(value, maxLength = 50000) {
  return String(value || "").trim().slice(0, maxLength);
}

function list(value, limit = 40) {
  const source = Array.isArray(value) ? value : String(value || "").split(",");
  const seen = new Set();
  return source
    .map((item) => text(item, 120))
    .filter((item) => {
      const key = item.toLocaleLowerCase("es-MX");
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

function optionalNumber(value, label, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    const error = new Error(`Revisa ${label}.`);
    error.status = 400;
    throw error;
  }
  return number;
}

function nonNegativeInteger(value, label) {
  const number = optionalNumber(value === "" || value === undefined || value === null ? 0 : value, label, { min: 0, max: 100000 });
  if (!Number.isInteger(number)) {
    const error = new Error(`${label} debe ser un número entero.`);
    error.status = 400;
    throw error;
  }
  return number;
}

function normalizeEmail(value) {
  const email = text(value, 254).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error("El correo del contacto externo no es válido.");
    error.status = 400;
    throw error;
  }
  return email;
}

function externalReference(id, supplied = "") {
  const reference = text(supplied, 80).toUpperCase();
  if (reference) return reference;
  const suffix = String(id || "").replace(/[^a-z0-9]/gi, "").slice(-8).toUpperCase();
  return `EXT-${suffix || Date.now().toString(36).toUpperCase()}`;
}

function normalizeImageMetadata(value, count) {
  const source = Array.isArray(value) ? value : safeJsonArray(value);
  return Array.from({ length: count }, (_unused, index) => ({
    descriptionEs: longText(source[index]?.descriptionEs, 500),
    descriptionEn: longText(source[index]?.descriptionEn, 500),
  }));
}

function normalizeExternalPropertyInput(body = {}, { id, images = [] } = {}) {
  const titleEs = text(body.title || body.titleEs, 240);
  const titleEn = text(body.titleEn, 240);
  const type = text(body.type, 80);
  const state = text(body.state || "Quintana Roo", 120);
  const city = text(body.city || "Cancun", 120);
  const zone = text(body.zone, 160);
  const status = EXTERNAL_PROPERTY_STATUSES.has(String(body.status || "").toLowerCase())
    ? String(body.status).toLowerCase()
    : "available";
  const externalContactName = text(body.externalContactName, 180);
  const externalCompany = text(body.externalCompany, 180);
  if (!titleEs || !type || !state || !city || !zone) {
    const error = new Error("Completa título, tipo de propiedad, estado, ciudad y zona.");
    error.status = 400;
    throw error;
  }
  if (!externalContactName && !externalCompany && body.originPending !== true) {
    const error = new Error("Agrega el nombre del colega o la empresa de origen.");
    error.status = 400;
    throw error;
  }
  const latitude = optionalNumber(body.latitude, "la latitud", { min: -90, max: 90 });
  const longitude = optionalNumber(body.longitude, "la longitud", { min: -180, max: 180 });
  if ((latitude === null) !== (longitude === null)) {
    const error = new Error("Ingresa latitud y longitud, o deja ambas vacías.");
    error.status = 400;
    throw error;
  }
  const storedImages = safeJsonArray(images).filter(Boolean).slice(0, 60);
  return {
    id,
    developmentId: text(body.developmentId, 120) || null,
    referenceCode: externalReference(id, body.referenceCode),
    titleEs,
    titleEn,
    type,
    operation: body.operation === "rent" ? "rent" : "sale",
    state,
    city,
    zone,
    neighborhood: text(body.neighborhood, 160),
    address: text(body.address, 300),
    latitude,
    longitude,
    mapPlace: text(body.mapPlace, 260),
    locationPrecision: ["exact", "approximate", "hidden"].includes(body.locationPrecision)
      ? body.locationPrecision
      : latitude === null ? "approximate" : "exact",
    googleMapsUrl: text(body.googleMapsUrl, 500),
    currency: body.currency === "MXN" ? "MXN" : "USD",
    price: optionalNumber(body.price, "el precio"),
    priceUnit: body.priceUnit === "sqm" ? "sqm" : "total",
    beds: nonNegativeInteger(body.beds, "Recámaras"),
    baths: optionalNumber(body.baths === "" || body.baths === undefined || body.baths === null ? 0 : body.baths, "baños", { min: 0, max: 100 }),
    parking: nonNegativeInteger(body.parking, "Estacionamientos"),
    area: optionalNumber(body.area === "" || body.area === undefined || body.area === null ? 0 : body.area, "la superficie construida", { min: 0 }),
    lot: optionalNumber(body.lot === "" || body.lot === undefined || body.lot === null ? 0 : body.lot, "la superficie de terreno", { min: 0 }),
    features: list(body.features, 50),
    amenities: list(body.amenities, 50),
    keywords: list(body.keywords, 50),
    images: storedImages,
    imageMetadata: normalizeImageMetadata(body.imageMetadata, storedImages.length),
    descriptionEs: longText(body.description || body.descriptionEs),
    descriptionEn: longText(body.descriptionEn),
    additionalInformation: longText(body.additionalInformation, 8000),
    status,
    externalContactName,
    externalCompany,
    externalPhone: text(body.externalPhone, 60),
    externalWhatsapp: text(body.externalWhatsapp, 60),
    externalEmail: normalizeEmail(body.externalEmail),
    internalNotes: longText(body.internalNotes, 12000),
    externalAdditionalInfo: longText(body.externalAdditionalInfo, 8000),
  };
}

function toExternalProperty(row = {}, { includePrivate = true, mediaBase = "" } = {}) {
  const storedCount = safeJsonArray(row.images).length || (row.image ? 1 : 0);
  const imageCount = Math.max(0, Number(row.image_count ?? storedCount));
  const base = String(mediaBase || `/media/external-properties/${encodeURIComponent(row.id || "")}`).replace(/\/$/, "");
  const property = {
    id: row.id,
    developmentId: row.development_id || "",
    referenceCode: row.reference_code || "",
    external: true,
    titleEs: row.title_es || "",
    titleEn: require("./property-translations").englishPropertyTitle(row),
    type: row.type || "",
    operation: row.operation === "rent" ? "rent" : "sale",
    state: row.state || "",
    city: row.city || "",
    zone: row.zone || "",
    neighborhood: row.neighborhood || "",
    address: row.address || "",
    latitude: row.latitude === null || row.latitude === undefined ? null : Number(row.latitude),
    longitude: row.longitude === null || row.longitude === undefined ? null : Number(row.longitude),
    mapPlace: row.map_place || "",
    locationPrecision: row.location_precision || "approximate",
    googleMapsUrl: row.google_maps_url || "",
    currency: row.price_currency === "MXN" ? "MXN" : "USD",
    price: row.price_amount === null || row.price_amount === undefined ? null : Number(row.price_amount),
    priceUnit: row.price_unit === "sqm" ? "sqm" : "total",
    beds: Number(row.beds || 0),
    baths: Number(row.baths || 0),
    parking: Number(row.parking || 0),
    area: Number(row.area || 0),
    lot: Number(row.lot || 0),
    features: safeJsonArray(row.features),
    amenities: safeJsonArray(row.amenities),
    keywords: safeJsonArray(row.keywords),
    descriptionEs: row.description_es || "",
    descriptionEn: row.description_en || "",
    additionalInformation: row.additional_information || "",
    status: row.status || "draft",
    imageCount,
    imageMetadata: normalizeImageMetadata(row.image_metadata, imageCount),
    images: Array.from({ length: imageCount }, (_unused, index) => `${base}/${index}`),
    image: imageCount ? `${base}/0` : "",
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
    archivedAt: row.archived_at || null,
  };
  if (includePrivate) {
    property.externalContact = {
      name: row.external_contact_name || "",
      company: row.external_company || "",
      phone: row.external_phone || "",
      whatsapp: row.external_whatsapp || "",
      email: row.external_email || "",
      internalNotes: row.internal_notes || "",
      additionalInfo: row.external_additional_info || "",
    };
  }
  return property;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(value, currency = "USD") {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "Precio a consultar";
  return `${currency} $${new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(amount)}`;
}

function locationLabel(property) {
  return [property.neighborhood?.replace(/\s*\(original\)$/i, ""), property.zone, property.city, property.state]
    .filter(Boolean)
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(", ");
}

function normalizeWhatsAppNumber(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 15);
}

function externalPropertyWhatsappText(property, shareUrl, { includeContact = false, exchangeRate } = {}) {
  const contact = includeContact ? property.externalContact || {} : {};
  const contactLines = includeContact
    ? [
        contact.name ? `👤 ${contact.name}` : "",
        contact.company ? `🏢 ${contact.company}` : "",
        contact.whatsapp ? `💬 WhatsApp: ${contact.whatsapp}` : "",
        !contact.whatsapp && contact.phone ? `☎️ Teléfono: ${contact.phone}` : "",
        contact.email ? `✉️ ${contact.email}` : "",
      ].filter(Boolean)
    : [];
  const facts = [
    property.area ? property.area + " m²" : property.lot ? property.lot + " m² de terreno" : "",
    property.beds ? property.beds + (property.beds === 1 ? " recámara" : " recámaras") : "",
    property.baths ? property.baths + (property.baths === 1 ? " baño" : " baños") : "",
  ].filter(Boolean).join(" · ");
  return [
    "*" + property.titleEs + "*",
    [property.neighborhood?.replace(/\s*\(original\)$/i, ""),property.zone,property.city].filter(Boolean).join(" · "),
    facts,
    (property.operation === "rent" ? "Renta" : "Venta") + " · " + require("./inventory-contract").publicPriceText(property,exchangeRate,"es"),
    ...contactLines,
    "Ver ficha y fotos → " + shareUrl,
  ].filter(Boolean).join("\n");
}

function renderExternalPropertyShareHtml(property, { shareUrl, includeContact = false, exchangeRate, links, project=false, planned=false, mapHtml="" } = {}) {
  const price = project ? "" : require("./inventory-contract").publicPriceText(property,exchangeRate,"es");
  const contact = includeContact ? property.externalContact || {} : {};
  const location = locationLabel(links?.name ? {...property,neighborhood:""} : property);
  const heading = project ? "Desarrollo" : "Propiedad compartida";
  const { styles, icon, featureIcon, bindGallery } = require("./shared-sheet");
  const { bindSheetReturn } = require("./public-listing-details");
  const directory = `<a class="directory" ${project ? "hidden" : ""} href="${escapeHtml(links?.all || "/d")}">${icon("grid")}Todos los desarrollos</a>`;
  const development = links?.url ? `<aside class="development">
    <span class="kicker">Desarrollo</span><strong>${escapeHtml(links.name)}</strong>
    <a class="view-project" href="${escapeHtml(links.url)}">Ver desarrollo <span aria-hidden="true">→</span></a>
  </aside>` : "";
  const locationMap = mapHtml || links?.mapHtml || "";
  const imageDescription = property.imageMetadata?.[0]?.descriptionEs || property.titleEs;
  const whatsappNumber = normalizeWhatsAppNumber(contact.whatsapp || contact.phone);
  const contactRows = [
    ["Contacto", contact.name],
    ["Empresa", contact.company],
    ["Teléfono", contact.phone],
    ["WhatsApp", contact.whatsapp],
    ["Correo", contact.email],
  ].filter(([, value]) => value);
  const facts = [
    property.beds ? ["Recámaras", property.beds] : null,
    property.baths ? ["Baños", property.baths] : null,
    property.parking ? [property.parking === 1 ? "Estacionamiento" : "Estacionamientos", property.parking] : null,
    property.area ? ["Construcción", `${property.area} m²`] : null,
    property.lot ? ["Terreno", `${property.lot} m²`] : null,
    property.type && !(property.titleEs || "").toLowerCase().includes(property.type.toLowerCase()) ? ["Tipo", property.type] : null,

  ].filter(Boolean);
  const count = property.images?.length || 0;
  const controls = count > 1 ? `<button type="button" data-gallery-prev aria-label="Fotografía anterior">${icon("prev")}</button>
    <span class="counter" aria-live="polite"><b data-gallery-current>1</b> / ${count}</span>
    <button type="button" data-gallery-next aria-label="Fotografía siguiente">${icon("next")}</button>` : "";
  const imageMarkup = count ? `<section class="gallery" aria-label="Fotografías ${project ? "del desarrollo" : "de la propiedad"}">
    <div class="gallery-stage">
      <button type="button" data-expand aria-label="Ampliar fotografía" aria-haspopup="dialog">
        ${property.images.map((src, i) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(property.imageMetadata?.[i]?.descriptionEs || `${property.titleEs}, fotografía ${i+1}`)}" ${i ? "hidden loading=\"lazy\"" : "fetchpriority=\"high\""} data-gallery-image="${i}" data-photo-caption="${escapeHtml(property.imageMetadata?.[i]?.descriptionEs || "")}">`).join("")}
        <span>${icon("expand")}</span>
      </button>${controls}
    </div>
    <p class="sheet-photo-caption" data-sheet-caption aria-live="polite">${escapeHtml(property.imageMetadata?.[0]?.descriptionEs || "")}</p>
    ${count > 1 ? `<div class="gallery-thumbs">${property.images.map((src,i) => `<button type="button" data-gallery-thumb="${i}" aria-current="${i === 0}" aria-label="Ver fotografía ${i+1}"><img src="${escapeHtml(src)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    <dialog id="lightbox" aria-label="Fotografía ampliada"><img alt=""><p class="sheet-photo-caption" data-sheet-caption></p><button type="button" data-close aria-label="Cerrar fotografía" autofocus>${icon("close")}</button>${controls}</dialog>
  </section>` : "";
  const contactMarkup = includeContact && contactRows.length
    ? `<section class="contact"><div><span class="section-label">CONTACTO AUTORIZADO</span><h2>Datos del colaborador</h2></div><dl>${contactRows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl><div class="contact-actions">${whatsappNumber ? `<a href="https://wa.me/${escapeHtml(whatsappNumber)}" rel="nofollow noopener">Abrir WhatsApp</a>` : ""}${contact.email ? `<a href="mailto:${escapeHtml(contact.email)}" rel="nofollow">Enviar correo</a>` : ""}</div></section>`
    : "";
  const ogImage = property.image ? `<meta property="og:image" content="${escapeHtml(property.image)}"><meta property="og:image:alt" content="${escapeHtml(imageDescription)}">` : "";
  const pdfLink = shareUrl ? `<a href="${escapeHtml(shareUrl)}/pdf" download="Propiedad-compartida.pdf"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Descargar PDF</a>` : "";
  const amenities = property.amenities?.length;
  const groups = [["Características",property.features,"caracteristicas"], [planned ? "Amenidades previstas" : "Amenidades",property.amenities,"amenidades"]]
    .filter(([,list]) => list?.length)
    .map(([heading,list,id]) => `<section id="${id}"><h2>${heading}</h2><ul>${list.map(item=>`<li>${featureIcon(item)}<span>${escapeHtml(item)}</span></li>`).join("")}</ul></section>`).join("");
  const operation = property.operation === "rent" ? "En renta" : "En venta";
  const description = property.descriptionEs?.trim() || "";
  // Only move a complete introductory sentence if there is enough text for the full section too.
  const lead = project && count && description.length > 230 ? description.match(/^.{45,170}?[.!?](?=\s+[A-ZÁÉÍÓÚÑ¿¡])/u)?.[0] : "";
  const body = description.slice(lead?.length || 0).trim();
  const about = body || property.additionalInformation ? `<section class="about">
    <h2>Sobre ${project ? "el desarrollo" : "la propiedad"}</h2>
    ${[body,property.additionalInformation].filter(Boolean).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}
  </section>` : "";
  const mapLink = locationMap ? `<a class="jump" href="#ubicacion">${icon("pin")}Ver ubicación</a>` : "";
  const nav = project ? `<a data-sheet-back class="sheet-back" href="/d">← Todos los desarrollos</a>${directory}`
    : `<span data-sheet-back>${heading}</span>${pdfLink}`;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex">
<meta name="referrer" content="no-referrer"><link rel="icon" href="data:,">
<title>${heading} · ${escapeHtml(property.titleEs)}</title>
<meta property="og:title" content="${heading}">
<meta property="og:description" content="${escapeHtml([property.titleEs,links?.name,price,location].filter(Boolean).join(' · '))}">${ogImage}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&amp;family=Playfair+Display:wght@500;600&amp;display=swap" referrerpolicy="no-referrer">
<style>${styles}</style>
</head><body class="${project ? "project" : "unit"}">
<header>${nav}</header>
<script>(${bindSheetReturn.toString()})();</script>
<main>
  <div class="hero${count ? "" : " without-image"}">
    ${imageMarkup}
    <div class="summary">
      <span class="kicker">${project ? heading : operation}</span>
      <h1>${escapeHtml(property.titleEs)}</h1>
      ${location ? `<p class="place">${icon("pin")}${escapeHtml(location)}</p>` : ""}
      ${price ? `<strong class="price">${escapeHtml(price)}</strong>` : ""}
      ${lead ? `<p class="lead">${escapeHtml(lead)}</p>` : ""}
      ${!count ? '<p class="gallery-note">Sin fotografías disponibles</p>' : ""}
      ${development}
      ${project && (mapLink || amenities) ? `<nav>${mapLink}${amenities ? '<a href="#amenidades">Amenidades ↓</a>' : ""}</nav>` : ""}
    </div>
  </div>
  ${facts.length ? `<dl class="facts">${facts.map(([label,value])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : ""}
  ${!project && (development || mapLink) ? `<nav class="related">${mapLink}${development ? directory : ""}</nav>` : ""}
  ${about || groups || contactMarkup ? `<div class="content"><article class="copy">${about}${groups ? `<div class="groups">${groups}</div>` : ""}</article>${contactMarkup}</div>` : ""}
  ${locationMap ? `<div id="ubicacion">${locationMap}</div>` : ""}
</main>
${count ? `<script>(${bindGallery.toString()})();</script>` : ""}
${locationMap ? require("./catalog-map").earlyLocationScript() : ""}
</body></html>`;
}
module.exports = {
  EXTERNAL_PROPERTY_STATUSES,
  escapeHtml,
  locationLabel,
  externalPropertyWhatsappText,
  normalizeExternalPropertyInput,
  normalizeImageMetadata,
  renderExternalPropertyShareHtml,
  safeJsonArray,
  toExternalProperty,
};
