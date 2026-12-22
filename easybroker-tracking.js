"use strict";
const {fail} = require("./easybroker-client");

// A NULL first import means the row predates tracking. Never synthesize its
// age from the provider's updated_at or the time this migration was applied.
const migration = {
  id: "20261221-easybroker-tracking",
  description: "Ingreso, revisión y palabras clave internas de EasyBroker",
  async up(db) {
    await db.query(`
      ALTER TABLE easybroker_items
        ADD COLUMN IF NOT EXISTS first_imported_at timestamptz,
        ADD COLUMN IF NOT EXISTS last_synced_at timestamptz,
        ADD COLUMN IF NOT EXISTS source_created_at timestamptz,
        ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
        ADD COLUMN IF NOT EXISTS new_candidate boolean NOT NULL DEFAULT false,
        ADD COLUMN IF NOT EXISTS terms_checked_at timestamptz,
        ADD COLUMN IF NOT EXISTS terms_received boolean,
        ADD COLUMN IF NOT EXISTS imported_terms jsonb NOT NULL DEFAULT '[]',
        ADD COLUMN IF NOT EXISTS keyword_edits jsonb NOT NULL DEFAULT '{}',
        ADD COLUMN IF NOT EXISTS approved_terms jsonb NOT NULL DEFAULT '[]';
      ALTER TABLE easybroker_items ALTER COLUMN first_imported_at SET DEFAULT now();
      ALTER TABLE easybroker_connection ADD COLUMN IF NOT EXISTS last_report jsonb;`);
  }
};
const key = value => value.trim().replace(/\s+/g," ").normalize("NFC").toLowerCase();

function terms(values) {
  const result = new Map();
  for (const part of values) {
    if (typeof part !== "string") continue;
    const text = part.replace(/[\s\x00-\x1f]+/g, " ").trim();
    if (text && !result.has(key(text))) result.set(key(text),text);
  }
  return [...result.values()];
}
function fromProvider(raw, summary = {}) {
  const created = Date.parse(raw.created_at || summary.created_at || "");
  const present = Object.hasOwn(raw,"private_description");
  const out = {checked:true, present, created:Number.isFinite(created) ? new Date(created).toISOString() : null};
  // Omitted, null, malformed or incomplete payloads are not a deletion.
  const value = present ? raw.private_description : summary.private_description;
  if (typeof value === "string" && typeof raw.title==="string" && raw.title.trim()) {
    out.imported = terms(value.split(/[,;\r\n]+/));
  }
  return out;
}
function keywordState(row) {
  const edits = row.keyword_edits || {};
  const excluded = new Set(edits.removed || []);
  const imported = (row.imported_terms || []).filter(word => !excluded.has(key(word)));
  const manual = edits.manual || [];
  const words = terms([...manual,...imported]);
  // Only an exact, still present string may be published, even if a sync
  // changes the case of the source. A renamed word starts out private.
  const allowed = new Set(row.approved_terms || []);
  return {words, manual, approved:words.filter(word => allowed.has(word))};
}
function editTerms(row, body) {
  const state = keywordState(row);
  const current = state.words.find(value => value === body.word);
  const manual = [...state.manual], removed = new Set(row.keyword_edits?.removed || []);
  const approved = new Set(state.approved);
  if (body.action !== "add" && !current) throw fail(409,"La palabra cambió. Actualiza la ficha.");
  if (body.action === "approve") {
    if (current.length > 100) throw fail(400,"Acorta el término antes de aprobarlo para búsqueda pública.");
    approved.add(current);
  } else if (body.action === "private") approved.delete(current);
  else if (["remove","rename","add"].includes(body.action)) {
    if (current && body.action !== "add") {
      approved.delete(current);
      removed.add(key(current));
      const index = manual.indexOf(current);
      if (index !== -1) manual.splice(index,1);
    }
    if (body.action !== "remove") {
      const [word] = terms([body.value]);
      if (!word || word.length > 100 || /[,;\r\n]/.test(body.value)) throw fail(400,"Escribe una palabra o frase de hasta 100 caracteres.");
      if (state.words.some(v => key(v) === key(word) && (body.action === "add" || v !== current))) throw fail(409,"Esa palabra ya existe.");
      if (manual.length >= 100) throw fail(400,"Ya hay 100 palabras manuales en esta ficha.");
      manual.push(word);
    }
  } else throw fail(400,"Elige una acción válida.");
  return {edits:{manual,removed:[...removed]},approved:[...approved]};
}

function itemFields(row, duplicate, published) {
  const keywords = keywordState(row);
  return {
    firstImportedAt:row.first_imported_at || null, lastSyncedAt:row.last_synced_at || null,
    createdAtSource:row.source_created_at || null, reviewedAt:row.reviewed_at || null,
    isNew:Boolean(row.new_candidate && row.first_imported_at && row.source_available &&
      row.decision === "pending" && !row.reviewed_at && !duplicate && !published),
    privateKeywords:keywords, termsReceived:row.terms_received ?? null,
  };
}

// Keep a snapshot of the unit's own geography before inheriting a parent's
// address. It lives on the private staging row and never replaces source data.
const locationFields = {state:"state",city:"city",zone:"zone",neighborhood:"neighborhood",address:"address",
  latitude:"latitude",longitude:"longitude",mapPlace:"map_place",locationPrecision:"location_precision",googleMapsUrl:"google_maps_url"};
function independentLocation(row) {
  if (row.overrides?._independentLocation) return row.overrides._independentLocation;
  const detail=row.summary?.detail;
  if (!detail) return null;
  return {state:detail.state,city:detail.city,zone:row.overrides?.location || row.summary.location,
    address:detail.address,latitude:detail.latitude,longitude:detail.longitude,locationPrecision:detail.locationPrecision};
}
async function prepareGeography(client,id,body,previous) {
  if (!previous?.idempotency_key?.startsWith("easybroker:") || !body.classificationChanged) return;
  const {rows:[row]}=await client.query("SELECT summary,overrides FROM easybroker_items WHERE property_id=$1 FOR UPDATE",[id]);
  if (!row) return;
  if (!previous.parent_development_id && body.developmentId) {
    const saved=Object.fromEntries(Object.entries(locationFields).map(([field,column])=>[field,previous[column]]));
    await client.query("UPDATE easybroker_items SET overrides=overrides||$2::jsonb WHERE property_id=$1",
      [id,JSON.stringify({_independentLocation:saved})]);
  } else if (previous.parent_development_id && body.unlinkDevelopment) {
    const saved=independentLocation(row);
    if (!saved) return;
    for (const [field,column] of Object.entries(locationFields)) {
      // Restore fields still inherited from the old parent. Keep explicit changes.
      if (body[field]===undefined || String(body[field]??"")===String(previous[column]??""))
        body[field]=saved[field] ?? "";
    }
    body.restoreIndependentLocation=true;
  }
}
module.exports = {independentLocation,prepareGeography,migration, fromProvider, keywordState, editTerms, itemFields};
