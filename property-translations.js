"use strict";

// PostgreSQL text and jsonb cannot store U+0000, even when it is valid JSON.
// Normalize decoded provider fields before validating or persisting them.
function sanitizeTranslationText(value, maxLength = Infinity) {
  return String(value || "").replace(/\u0000/g, "").trim().slice(0, maxLength);
}

function comparableTranslationText(value) {
  return sanitizeTranslationText(value)
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("es-MX");
}

function hasDistinctEnglishTranslation(englishValue, spanishValue) {
  const english = comparableTranslationText(englishValue);
  return Boolean(english) && english !== comparableTranslationText(spanishValue);
}

// Key editorial translations by *source text*, never by listing id or MLS.
// A revision cannot silently inherit the previous property's headline.
const key = text => comparableTranslationText(text).replace(/[.!]+$/, "");
const descriptions = new Map(Object.entries(require("./data/listing-descriptions.en.json")));
const reviewed = new Map(Object.entries(require("./data/listing-titles.en.json")).map(([k,v]) => [key(k),v]));
const fold = s => key(s).normalize("NFD").replace(/\p{M}/gu, "");
const terms = [
  ["zona hotelera","Hotel Zone"], ["frente al mar","beachfront"], ["con vista al mar","with ocean views"], ["vista al mar","ocean view"],
  ["frente al lago","lakefront"], ["con vista a la laguna","with lagoon views"], ["en el centro de","in downtown"],
  ["cerca de(?:l)?","near"], ["a estrenar","brand-new"], ["de lujo","luxury"], ["sin amueblar","unfurnished"],
  ["en venta","for sale"], ["en renta","for rent"], ["en preventa","in pre-sale"],
  ["sin muebles","unfurnished"], ["departamento","apartment"], ["depto","apartment"], ["casa","house"],
  ["terreno","lot"], ["lote","lot"], ["local comercial","retail space"], ["oficina","office"],
  ["recámaras","bedrooms"], ["recámara","bedroom"], ["baños","bathrooms"], ["baño","bathroom"],
  ["construcción","construction"], ["residencial","residential"], ["condominio","condominium"],
  ["amueblad[ao]","furnished"], ["alberca","pool"], ["terraza","terrace"], ["jardín","garden"],
  ["balcón","balcony"], ["privad[ao]","private"], ["con","with"], ["en","in"]
];
function literalTitle(source) {
  let result = source;
  for (const [es,en] of terms) result = result.replace(new RegExp("(?<![\\p{L}\\d])(?:"+es+")(?![\\p{L}\\d])","giu"),en);
  return result.replace(/^(apartment|house|penthouse|lot) (furnished|unfurnished|beachfront|lakefront|residential|luxury|brand-new)/i,"$2 $1")
    .replace(/(apartment|house|lot|penthouse|office) (for (?:rent|sale) )?de ([\d.,]+ m²)\s*/i,"$3 $1 $2")
    .replace(/\bin (St\.? Regis\b)/i,"at $1")
    .replace(/\bde (\d+) (bedrooms?)\b/gi,"with $1 $2")
    .replace(/\b(pool|terrace|garden|balcony) private\b/gi,"private $1")
    .replace(/\b(\d+ (?:bedrooms?|bathrooms?)) y /gi,"$1 and ")
    .replace(/^./, c => c.toUpperCase()).trim();
}
function compatibleTitle(source, translation) {
  const es = fold(source), en = fold(translation);
  const numbers = s => (s.match(/\d+(?:[.,]\d+)*/g) || []).sort().join("|");
  if (!en || numbers(es) !== numbers(en) || (/\bmls\b/.test(en) && !/\bmls\b/.test(es))) return false;
  if ((/\bm2\b/.test(es) && !/\b(?:m2|sqm|sq\.? m)\b/.test(en)) ||
      (/\b(?:for sale|for rent|for lease|rental)\b/.test(en) && !/\b(?:venta|renta|alquiler|sale|rent|lease|rental)\b/.test(es)) ||
      (/\bfurnished\b/.test(en) && !/\b(?:amueblad[ao]|furnished)\b/.test(es))) return false;
  for (const [a,b] of [[/\bventa\b/,/\b(?:for sale|sale)\b/],[/\brenta\b/,/\b(?:for rent|rental|for lease)\b/],
    [/\b(?:amueblad[ao])\b/,/\bfurnished\b/],[/\b(?:departamento|depto)\b/,/\b(?:apartment|condo|flat|condominium)\b/],
    [/\bcasa\b/,/\b(?:house|home|villa)\b/],[/frente al mar/,/beachfront|oceanfront|seafront|on the beach/]]) {
    if (a.test(es) && !b.test(en)) return false;
  }
  const names = fold(literalTitle(source)).replace(/\b(?:apartment|house|lot|for|rent|sale|in|at|beachfront|ocean|view|condo|unfurnished|furnished|with|pool|bedrooms|bathrooms|de|del|la|las|el|los|y|a|al)\b/g," ").match(/\p{L}{3,}/gu) || [];
  if (!names.every(word => en.split(/[^\p{L}\d]+/u).includes(word))) return false;
  // Reject an added street, city or building, even when the source had no address.
  const sourceWords = new Set((es+" "+fold(literalTitle(source))).split(/[^\p{L}\d]+/u));
  const common = /^(?:a|an|the|of|for|with|on|and|by|to|near|at|in|from|house|home|apartment|condominium|flat|condo|villa|lot|land|office|unit|studio|sqm|m2|sq|m|sale|rent|lease|rental|views?|bedrooms?|bathrooms?|oceanfront|beachfront|seafront|beach|s)$/;
  return en.split(/[^\p{L}\d]+/u).every(word=>!word||common.test(word)||sourceWords.has(word));
}
function reviewedDescription(row) {
  return descriptions.get(sanitizeTranslationText(row.description_es).replace(/\r\n/g,"\n"));
}
function englishPropertyTitle(row) {
  const titleEn = sanitizeTranslationText(row.title_en);
  const titleEs = sanitizeTranslationText(row.title_es);
  // Development names are brands: Kaána remains Kaána in either language.
  if (row.publication_section === "developments" || row.type === "Desarrollo") {
    return titleEs || titleEn;
  }
  if (!titleEs) return titleEn;
  return reviewed.get(key(titleEs)) ||
    (hasDistinctEnglishTranslation(titleEn, titleEs) && compatibleTitle(titleEs,titleEn) ? titleEn : literalTitle(titleEs));
}

module.exports = { reviewedDescription, sanitizeTranslationText, hasDistinctEnglishTranslation, englishPropertyTitle, compatibleTitle };
