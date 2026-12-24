"use strict";
const crypto = require("node:crypto");
const sharp = require("sharp");

const apiRoot = "https://api.easybroker.com/v1/";
const fail = (status, message) => Object.assign(new Error(message), { status });
const clean = (value, max = 300) =>
  String(value ?? "")
    .trim()
    .slice(0, max);
const norm = (value) =>
  clean(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const code = (value) => norm(value).replace(/ /g, "");
const validId = (value) => /^EB-[A-Z0-9-]{1,60}$/i.test(value || "");
const listingStatuses = new Set(["published", "not_published", "sold", "rented", "reserved", "suspended", "flagged", "disapproved"]);
function imageUrl(value) {
  try {
    const u = new URL(value);
    return u.origin === "https://assets.easybroker.com" &&
      u.pathname.startsWith("/property_images/") &&
      !u.username &&
      !u.password
      ? u.href
      : "";
  } catch {
    return "";
  }
}
async function apiGet(path, key, fetcher = fetch) {
  if (!key) throw fail(409, "Configura la clave de EasyBroker para continuar.");
  let response;
  try {
    response = await fetcher(apiRoot + path, {
      headers: { Accept: "application/json", "X-Authorization": key },
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw fail(502, "EasyBroker no respondió. Intenta de nuevo.");
  }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      throw fail(422, "EasyBroker rechazó la clave o sus permisos.");
    if (response.status === 429)
      throw fail(429, "EasyBroker alcanzó su límite de consultas. Intenta de nuevo en unos minutos.");
    if (response.status === 404 && path.startsWith("properties/"))
      throw fail(404, "EasyBroker no encontró esta ficha. Actualiza el inventario.");
    throw fail(502, "EasyBroker no pudo devolver el inventario solicitado.");
  }
  try {
    return await response.json();
  } catch {
    throw fail(502, "EasyBroker devolvió una respuesta ilegible.");
  }
}
async function readPages(endpoint, key, fetcher) {
  const records = new Map();
  let page = 1, total = null;
  for (;;) {
    const data = await apiGet(endpoint + "?limit=50&page=" + page, key, fetcher);
    const pagination = data?.pagination;
    if (
      !Array.isArray(data?.content) ||
      !pagination ||
      Number(pagination.page) !== page ||
      !Object.hasOwn(pagination, "next_page")
    )
      throw fail(502, "EasyBroker devolvió una página incompleta.");
    if (pagination.total != null) {
      if (!Number.isInteger(Number(pagination.total)) || (total !== null && Number(pagination.total) !== total))
        throw fail(409, "El inventario de EasyBroker cambió durante la consulta. Sincroniza otra vez.");
      total = Number(pagination.total);
    }
    for (const item of data.content) {
      if (!validId(item?.public_id) || records.has(item.public_id))
        throw fail(409, "El inventario de EasyBroker cambió durante la consulta. Sincroniza otra vez.");
      if (endpoint === "listing_statuses" && !listingStatuses.has(item.status))
        throw fail(502, "EasyBroker devolvió un estado de publicación desconocido. No se actualizó el inventario.");
      records.set(item.public_id, item);
    }
    if (!pagination.next_page) {
      if (total !== null && total !== records.size)
        throw fail(409, "No se recibieron todas las propiedades. Reintenta la sincronización.");
      return records;
    }
    if (!data.content.length || ++page > 2000)
      throw fail(502, "EasyBroker devolvió una paginación inválida o demasiado extensa.");
  }
}
function typeName(value) {
  const type = norm(value);
  if (
    /warehouse|bodega|oficina|office|retail|local comercial|commercial space|shopping center|industrial building|nave industrial/.test(
      type
    )
  )
    return "Comercial";
  if (/apartment|departamento|penthouse|duplex/.test(type)) return "Departamento";
  if (/house|casa|residencia/.test(type)) return "Casa";
  if (/condo|minio/.test(type)) return "Departamento";
  if (/lot|land|terreno/.test(type)) return "Terreno";
  return clean(value, 70);
}
function operationOptions(raw) {
  return (raw.operations || []).map((op) => {
    const currency = clean(op.currency, 8).toUpperCase(),
      period = clean(op.period, 20);
    const rawPrice = Number(op.amount) > 0 && raw.show_prices !== false ? Number(op.amount) : null;
    const rawUnit = op.unit || "total";
    const price = rawPrice !== null && rawUnit === "hectare" ? rawPrice / 10000 : rawPrice;
    const unit = rawUnit === "total" ? "total" : "sqm";
    const compatible =
      ["sale", "rental", "temporary_rental"].includes(op.type) &&
      (price === null || ["USD", "MXN"].includes(currency)) &&
      ["total", "square_meter", "hectare"].includes(rawUnit) &&
      (op.type === "temporary_rental"
        ? ["monthly", "daily"].includes(period)
        : !period || period === "monthly");
    return {
      key: [op.type, period, currency, rawUnit].join(":"),
      type: op.type,
      period,
      price,
      currency,
      unit,
      compatible,
    };
  });
}
function summaryOf(raw) {
  const options = operationOptions(raw);
  const op = options.length === 1 ? options[0] : null;
  const rawLocation = raw.location;
  return {
    id: raw.public_id,
    title: clean(raw.title),
    type: typeName(raw.property_type),
    location: clean(typeof rawLocation === "string" ? rawLocation : rawLocation?.name),
    internalId: clean(raw.internal_id, 90),
    imageUrl: imageUrl(raw.title_image_thumb) || imageUrl(raw.title_image_full) || imageUrl(raw.images?.[0]?.url),
    price: op?.price ?? null,
    currency: op?.currency || "",
    priceUnit: op?.unit || "",
    operation: op?.type === "sale" ? "sale" : op ? "rent" : "",
    operationOptions: options,
    updatedAt: clean(raw.updated_at),
    beds: Number(raw.bedrooms) || 0,
    baths: Math.trunc(Number(raw.bathrooms) || 0),
    halfBaths: Number(raw.half_bathrooms) || 0,
    parking: Number(raw.parking_spaces) || 0,
    lot: Number(raw.lot_size) || 0,
    area: Number(raw.construction_size) || 0,
  };
}
// Only project fields intended for a listing. In particular, never persist the
// provider response, agent contacts, commissions, private notes or a hidden pin.
function galleryOf(raw) {
  const gallery = raw.images?.length ? raw.images : raw.property_images || [];
  const unique = new Map();
  function add(value) {
    const url = imageUrl(typeof value === "string" ? value : value?.url);
    if (!url) return;
    // Signatures and version parameters may rotate. Keep the URL intact for
    // downloads but identify the photo by its path across synchronizations.
    const key = crypto.createHash("sha256").update(new URL(url).pathname).digest("hex").slice(0, 24);
    if (!unique.has(key)) unique.set(key, { key, url, title: clean(value?.title, 500) });
  }
  for (const photo of gallery) add(photo);
  if (!unique.size) add(raw.title_image_full);
  return [...unique.values()];
}
function fullSummary(raw, index = {}) {
  const data = { ...index, ...raw };
  const summary = summaryOf(data);
  const loc = data.location || {};
  const exact = loc.show_exact_location === true && loc.hide_exact_location !== true;
  const photos = galleryOf(data);
  const parts = summary.location.split(",").map(v => v.trim());
  const amenities = [...new Set((data.features || [])
    .map(v => clean(typeof v === "string" ? v : v?.name_es || v?.name, 200))
    .filter(Boolean))].slice(0, 60);
  return {
    ...summary,
    detailsChecked: true,
    imageUrl: photos.length ? imageUrl(index.title_image_thumb) || photos[0].url : "",
    detail: {
      description: clean(data.description, 50000),
      amenities, photos,
      city: parts.length >= 3 ? parts.at(-2) : "",
      state: parts.length >= 3 ? parts.at(-1) : "",
      address: exact ? [loc.street, loc.exterior_number, loc.interior_number].filter(Boolean).join(" ") : "",
      latitude: exact ? loc.latitude ?? null : null,
      longitude: exact ? loc.longitude ?? null : null,
      locationPrecision: exact ? "exact" : "hidden",
    },
  };
}
function selectPhotos(source, overrides = {}) {
  const gallery = source.detail?.photos || [];
  if (!Array.isArray(overrides.photoKeys)) return gallery.slice(0, 60);
  const byKey = new Map(gallery.map(v => [v.key, v]));
  return overrides.photoKeys.map(key => byKey.get(key)).filter(Boolean);
}
const editableFields = ["title", "location", "description", "amenities", "type", "beds", "baths", "parking", "area", "lot"];
function reviewDetails(source, overrides = {}) {
  const record = { ...source, ...source.detail };
  delete record.detail;
  const building = overrides._building;
  if (building && record.locationPrecision==="exact" && source.title===building.sourceTitle &&
      source.location===building.sourceLocation) {
    record.latitude=building.latitude;
    record.longitude=building.longitude;
    record.address=building.address || building.name;
    record.mapReference = {name:building.name,scope:building.scope || "building"};
  }
  for (const name of editableFields) if (overrides[name] != null) record[name] = overrides[name];
  const selected = selectPhotos(source, overrides);
  record.photoKeys = selected.map(v => v.key);
  record.selectionChanged = Boolean(overrides.photoKeys && selected.length !== overrides.photoKeys.length);
  if (overrides.offer) {
    record.operationOptions = record.operationOptions.map(op => op.key === overrides.offer.key && op.price !== null
      ? { ...op, price: overrides.offer.price } : op);
    if (record.operationOptions.length === 1) record.price = record.operationOptions[0].price;
  }
  return record;
}
function listingInput(raw, overrides, images, operationKey) {
  return listingInputFromSummary(fullSummary(raw), overrides, images, operationKey);
}
function listingInputFromSummary(source, overrides, images, operationKey) {
  const s = reviewDetails(source, overrides);
  const options = operationKey
    ? s.operationOptions.filter((op) => op.key === operationKey)
    : s.operationOptions;
  if (options.length !== 1)
    throw fail(422, "Selecciona una operación de EasyBroker antes de publicar la ficha.");
  const op = options[0];
  if (!op.compatible)
    throw fail(
      422,
      "El periodo, la moneda o la base del precio de esta operación no son compatibles con el inventario."
    );
  if (s.selectionChanged)
    throw fail(409, "La galería cambió en EasyBroker. Vuelve a seleccionar las fotografías.");
  return {
    title: s.title, description: s.description, type: s.type,
    zone: s.location, city: s.city, state: s.state,
    address: s.address, latitude: s.latitude, longitude: s.longitude,
    locationPrecision: s.locationPrecision,
    mls: s.internalId || s.id,
    beds: s.beds, baths: s.baths, parking: s.parking,
    lot: s.lot, area: s.area, amenities: s.amenities,
    price: op.price, currency: op.currency, priceUnit: op.unit,
    operation: op.type === "sale" ? "sale" : "rent",
    catalogData: {
      priceOnRequest: op.price === null,
      rentPeriod: op.type === "sale" ? "unclassified" : op.period === "daily" ? "day" : "month",
    },
    status: "active",
    isPublic: true,
    images,
    imageMetadata: selectPhotos(source, overrides).map(photo => ({ descriptionEs: photo.title })),
  };
}
async function readImage(url, fetcher) {
  const response = await fetcher(url, { redirect: "error", signal: AbortSignal.timeout(18000) });
  const max = 6 * 1024 * 1024;
  if (!response.ok || Number(response.headers.get("content-length")) > max) throw new Error("image");
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > max) throw new Error("image");
    chunks.push(chunk);
  }
  const input = Buffer.concat(chunks);
  for (const [width, quality] of [
    [1400, 78],
    [1120, 64],
    [800, 50],
  ]) {
    const bytes = await sharp(input, { limitInputPixels: 40000000 })
      .rotate()
      .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
    if (bytes.length <= 240 * 1024)
      return {
        imageDataUrl: "data:image/webp;base64," + bytes.toString("base64"),
        imageSize: bytes.length,
        imageType: "image/webp",
      };
  }
  throw new Error("image");
}
async function importPhotos(raw, fetcher = fetch, overrides = {}) {
  return importSummaryPhotos(fullSummary(raw), fetcher, overrides);
}
async function importSummaryPhotos(source, fetcher, overrides, onPhoto) {
  const urls = selectPhotos(source, overrides).map(photo => imageUrl(photo.url));
  if (urls.some(url=>!url)) throw fail(422, "Revisa las direcciones de las fotos en EasyBroker.");
  if (overrides.photoKeys && overrides.photoKeys.length !== urls.length)
    throw fail(409, "La galería cambió en EasyBroker. Vuelve a seleccionar las fotografías.");
  if (!urls.length) throw fail(422, "EasyBroker no tiene fotografías disponibles para publicar esta ficha.");
  const photos = [];
  // Keep order even when downloads finish out of order. Never silently publish
  // a partial gallery; an unavailable photo can be excluded in the review.
  for (let i = 0; i < urls.length; i += 3) {
    const batch = await Promise.all(urls.slice(i, i + 3).map(async (url, j) => {
      try {
        const photo = await readImage(url, fetcher);
        onPhoto?.();
        return photo;
      } catch {
        throw fail(422, "No se pudo importar la foto " + (i + j + 1) +
          ". Reintenta o quítala de la selección y guarda los cambios.");
      }
    }));
    photos.push(...batch);
  }
  return photos;
}
function encryptionKey(secret) {
  if (!secret || secret.length < 32 || /dev-session-secret|change-this/i.test(secret))
    throw fail(
      503,
      "Configura una clave segura en SESSION_SECRET o EASYBROKER_ENCRYPTION_SECRET para guardar la conexión."
    );
  return crypto.hkdfSync("sha256", secret, "PuertoCancunCenter", "easybroker-api-key-v1", 32);
}
function encrypt(key, secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(secret), iv);
  const data = Buffer.concat([cipher.update(key, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((v) => v.toString("base64")).join(".");
}
function decrypt(value, secret) {
  const k = encryptionKey(secret);
  try {
    const [iv, tag, data] = value.split(".").map((v) => Buffer.from(v, "base64"));
    const cipher = crypto.createDecipheriv("aes-256-gcm", k, iv);
    cipher.setAuthTag(tag);
    return Buffer.concat([cipher.update(data), cipher.final()]).toString("utf8");
  } catch {
    throw fail(409, "Vuelve a guardar la clave de EasyBroker para reconectar.");
  }
}
// An MLS or provider ID takes priority. For name matches require additional
// locality evidence, avoiding automatic matches on a development's name alone.
function findDuplicate(source, candidates) {
  const ids = [source.id, source.internalId].filter(Boolean).map(code).filter(Boolean);
  const title = norm(source.title),
    area = norm(source.location);
  let possible = null;
  function match(candidate, kind) {
    return {
      id: candidate.id, title: candidate.title, kind,
      mls: candidate.mls || candidate.internalId || "", sourceId: candidate.sourceId || "",
      area: Number(candidate.area) || 0, lot: Number(candidate.lot) || 0,
      price: candidate.price, currency: candidate.currency, priceUnit: candidate.priceUnit,
      reason: kind === "code" ? "Coincide el código MLS o EasyBroker." : "Coinciden el título y la ubicación.",
    };
  }
  for (const candidate of candidates) {
    const codes = [candidate.mls, candidate.sourceId, candidate.internalId].filter(Boolean).map(code);
    if (codes.some((v) => ids.includes(v))) return match(candidate, "code");
    if (possible || title.length < 8 || title !== norm(candidate.title) || !area) continue;
    const places = (candidate.places || []).map(norm).filter((v) => v.length > 3);
    if (places.some((p) => area === p || area.startsWith(p + " ") || area.endsWith(" " + p)))
      possible = match(candidate, "title");
  }
  return possible;
}
module.exports = {
  norm,
  code,
  apiGet,
  readPages,
  imageUrl,
  summaryOf,
  fullSummary,
  reviewDetails,
  selectPhotos,
  listingInput,
  listingInputFromSummary,
  importPhotos,
  importSummaryPhotos,
  findDuplicate,
  encrypt,
  decrypt,
  fail,
  validId,
};
