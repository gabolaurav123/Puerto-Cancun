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
    titleEn: row.title_en || "",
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
  const directory = `<a class="directory" href="${escapeHtml(links?.all || "/d")}">Todos los desarrollos</a>`;
  const development = links?.url ? `<aside class="development">
    <span class="kicker">Desarrollo vinculado</span><strong>${escapeHtml(links.name)}</strong>
    <div><a class="view-project" href="${escapeHtml(links.url)}">Ver desarrollo <span aria-hidden="true">→</span></a>${directory}</div>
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
  const imageMarkup = property.images?.length
    ? `<section class="gallery" aria-label="Fotografías de la propiedad">
        <div class="gallery-stage">${property.images.map((src, index) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(property.imageMetadata?.[index]?.descriptionEs || `${property.titleEs}, fotografía ${index + 1}`)}" ${index ? "hidden" : ""} loading="${index ? "lazy" : "eager"}" data-gallery-image="${index}" />`).join("")}</div>
        ${property.images.length > 1 ? `<div class="gallery-controls"><button type="button" data-gallery-prev aria-label="Fotografía anterior">‹</button><span><b data-gallery-current>1</b> / ${property.images.length}</span><button type="button" data-gallery-next aria-label="Fotografía siguiente">›</button></div><div class="gallery-thumbs">${property.images.map((src, index) => `<button type="button" data-gallery-thumb="${index}" class="${index === 0 ? "active" : ""}" aria-label="Ver fotografía ${index + 1}"><img src="${escapeHtml(src)}" alt="" loading="lazy" /></button>`).join("")}</div>` : ""}
      </section>`
    : "";
  const contactMarkup = includeContact && contactRows.length
    ? `<section class="contact"><div><span class="section-label">CONTACTO AUTORIZADO</span><h2>Datos del colaborador</h2></div><dl>${contactRows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl><div class="contact-actions">${whatsappNumber ? `<a href="https://wa.me/${escapeHtml(whatsappNumber)}" rel="nofollow noopener">Abrir WhatsApp</a>` : ""}${contact.email ? `<a href="mailto:${escapeHtml(contact.email)}" rel="nofollow">Enviar correo</a>` : ""}</div></section>`
    : "";
  const ogImage = property.image ? `<meta property="og:image" content="${escapeHtml(property.image)}"><meta property="og:image:alt" content="${escapeHtml(imageDescription)}">` : "";
  const pdfLink = shareUrl ? `<a href="${escapeHtml(shareUrl)}/pdf" download="Propiedad-compartida.pdf"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Descargar PDF</a>` : "";
  const groups = [["Características",property.features],[planned ? "Amenidades previstas" : "Amenidades",property.amenities]]
    .filter(([,list]) => list?.length)
    .map(([heading,list]) => `<section><h2>${heading}</h2><ul>${list.map(item=>`<li>${escapeHtml(item)}</li>`).join("")}</ul></section>`).join("");
  const operation = property.operation === "rent" ? "En renta" : "En venta";
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex">
<meta name="referrer" content="no-referrer"><link rel="icon" href="data:,">
<title>${heading} · ${escapeHtml(property.titleEs)}</title>
<meta property="og:title" content="${heading}">
<meta property="og:description" content="${escapeHtml([property.titleEs,links?.name,price,location].filter(Boolean).join(' · '))}">${ogImage}
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f7f4;color:#183333;font:16px/1.58 system-ui,sans-serif;overflow-wrap:anywhere}
main,header{max-width:1160px;width:91%;margin:auto}header,header a,.gallery-controls,.gallery-controls button,.contact-actions{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding:22px 0 19px;border-bottom:1px solid #cdd6d1;font-weight:650}header a,.contact-actions a{background:#183f40;color:white;border-radius:10px;text-decoration:none;padding:12px 18px;font-size:14px}
a:focus-visible,button:focus-visible{outline:3px solid #b79053;outline-offset:3px}
.hero{display:grid;grid-template-columns:minmax(0,1.38fr) minmax(0,1fr);gap:4%;align-items:center;margin:30px 0}
.gallery{position:relative;min-width:0}.gallery-stage{background:#e7ece8;border-radius:16px;overflow:hidden;aspect-ratio:4/3;touch-action:pan-y}
.gallery-stage img{width:100%;height:100%;object-fit:contain}.gallery-controls{position:absolute;top:0;left:0;right:0;aspect-ratio:4/3;pointer-events:none;padding:0 12px;justify-content:space-between}
button{cursor:pointer;border:0;padding:0}.gallery-controls button,.gallery-controls span{pointer-events:auto;background:#132828d6;border:1px solid #fff8;color:white;border-radius:50%;width:44px;height:44px;justify-content:center;font:30px/1 system-ui;padding-bottom:5px}
.gallery-controls span{position:absolute;right:14px;bottom:12px;width:auto;height:auto;border-radius:26px;font:13px system-ui;padding:6px 12px}
.gallery-thumbs{display:flex;gap:8px;overflow:auto;padding:10px 3px}.gallery-thumbs button{width:74px;flex:none;background:none;border-radius:9px;border:2px solid transparent;padding:2px}.gallery-thumbs img{width:100%;aspect-ratio:1.46;object-fit:cover;display:block;border-radius:5px}.gallery-thumbs .active{border-color:#34685c}
h1,h2{font-family:Georgia,serif;font-weight:normal;letter-spacing:-.025em;line-height:1.1;margin:12px 0 16px}h1{font-size:clamp(32px,3.1vw,48px);text-wrap:balance}h2{font-size:28px}
.kicker,dt{color:#536660;font-size:14px}.kicker{letter-spacing:.16em;text-transform:uppercase;font-size:12px;font-weight:700;color:#78603a}
.price{display:block;font-size:clamp(22px,2vw,29px);letter-spacing:-.025em;margin-top:16px}.place{margin:0;color:#50605c}
dl{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:20px 0 0}dl div{border-top:1px solid #cdd6d1;padding-top:9px}dd{margin:0;font-size:18px;font-weight:600}
.details{background:white;border:1px solid #dde4df;padding:clamp(18px,3vw,40px);border-radius:18px;margin:0 0 36px}
.details p{white-space:pre-line;max-width:85ch}.details section{border-top:1px solid #dde4df;margin-top:22px;padding-top:14px}ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px 30px;list-style:none;margin:0;padding:0}li{display:flex;gap:10px}li:before{content:"";background:#b2955c;flex:none;width:6px;height:6px;border-radius:50%;margin-top:10px}
.contact-actions{justify-content:start;margin-top:10px}.hero>*:only-child{grid-column:1/-1}
.development{border-left:3px solid #b2955c;border-radius:0 12px 12px 0;background:#edf2ee;padding:14px 18px;margin-top:20px}
.development strong{display:block;font:600 23px/1.22 Georgia,serif;margin:5px 0 13px}
.development div{display:flex;align-items:center;gap:4px 16px;flex-wrap:wrap}
.development a{display:inline-flex;align-items:center;gap:12px;font-size:14px;font-weight:650;min-height:44px;color:#183f40;text-underline-offset:4px}
.development .view-project{color:#fff;background:#183f40;padding:10px 16px;text-decoration:none;border-radius:9px}
.view-project:hover,header a:hover{background:#265b58}
.public-location-section{margin:20px 0 36px}.public-location-section p{margin:4px 0}.public-location-summary{display:none}
.public-location-precision{color:#50605c;font-size:14px}.public-location-canvas{margin-top:14px;overflow:hidden;border:1px solid #cdd6d1;border-radius:14px}
@media(max-width:800px){.hero{display:flex;flex-direction:column;align-items:stretch;gap:14px;margin:18px 0 24px}.gallery-thumbs button{width:58px}.gallery-thumbs{gap:5px;padding-bottom:2px}header{padding:12px 0;font-size:14px;line-height:1.25}header a{white-space:nowrap;font-size:13px;padding:12px 10px;gap:6px}h1{margin:8px 0 10px;font-size:30px}.price{margin-top:8px}dl{margin-top:12px;gap:12px}.details{font-size:15px}h2{font-size:24px}}
@media print{header a,.gallery-thumbs,.gallery-controls{display:none}.details{break-inside:avoid}body{background:white}}
</style>
</head><body><header><span>${heading}</span>${project ? directory : pdfLink}</header>
<main><div class="hero">${imageMarkup}<div>${project ? "" : `<span class="kicker">${operation}</span>`}
<h1>${escapeHtml(property.titleEs)}</h1><p class="place">${escapeHtml(location)}</p>
${price ? `<strong class="price">${escapeHtml(price)}</strong>` : ""}
${development}
${facts.length ? `<dl>${facts.map(([label,value])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : ""}
</div></div>
${property.descriptionEs || property.additionalInformation || groups || contactMarkup ? `<article class="details">
${property.descriptionEs ? `<h2>${project ? "Sobre el desarrollo" : "Sobre la propiedad"}</h2><p>${escapeHtml(property.descriptionEs)}</p>` : ""}
${property.additionalInformation ? `<p>${escapeHtml(property.additionalInformation)}</p>` : ""}${groups}${contactMarkup}</article>` : ""}
${locationMap}
</main>
${locationMap ? '<script src="/catalog-map.js"></script><script>window.PccCatalogMap?.mountListingLocationMaps(document)</script>' : ""}
<script>
const pictures=[...document.querySelectorAll('[data-gallery-image]')],thumbs=[...document.querySelectorAll('[data-gallery-thumb]')],stage=document.querySelector('.gallery-stage');
let current=0,start;
function show(index){
 if(!thumbs.length)return;
 current=(index+pictures.length)%pictures.length;
 pictures.forEach((image,i)=>{image.hidden=i!==current;thumbs[i].classList.toggle('active',i===current);thumbs[i].setAttribute('aria-current',String(i===current))});
 document.querySelector('[data-gallery-current]').textContent=current+1;
 const thumb=thumbs[current],list=thumb.parentElement;
 list.scrollLeft=thumb.offsetLeft-(list.clientWidth-thumb.offsetWidth)/2;
}
thumbs.forEach((button,i)=>button.onclick=()=>show(i));
document.querySelector('[data-gallery-prev]')?.addEventListener('click',()=>show(current-1));
document.querySelector('[data-gallery-next]')?.addEventListener('click',()=>show(current+1));
stage?.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
stage?.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=start.clientX-t.clientX;if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(start.clientY-t.clientY))show(current+Math.sign(dx));start=null});
document.addEventListener('keydown',e=>{if(e.target.closest('[data-public-location]'))return;if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});
</script></body></html>`;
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
