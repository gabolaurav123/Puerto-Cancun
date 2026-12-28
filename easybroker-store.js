"use strict";
const {
  norm,
  code,
  apiGet,
  readPages,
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
} = require("./easybroker-client");

const tracking = require("./easybroker-tracking");
const {missingFields,applyDecisions} = require("./easybroker-review");
const { priceOf } = require("./inventory-contract");
const { isDeepStrictEqual } = require("node:util");

const migration = {
  id: "20261210-easybroker-review",
  description: "Bandeja privada y conexión de EasyBroker",
  async up(db) {
    await db.query(`CREATE TABLE IF NOT EXISTS easybroker_connection (
      singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), encrypted_key text, last_sync_at timestamptz);
      INSERT INTO easybroker_connection(singleton) VALUES (true) ON CONFLICT DO NOTHING;
      CREATE TABLE IF NOT EXISTS easybroker_items (
        source_id text PRIMARY KEY, summary jsonb NOT NULL DEFAULT '{}', overrides jsonb NOT NULL DEFAULT '{}',
        decision text NOT NULL DEFAULT 'pending' CHECK(decision IN ('pending','active','disabled','removed')),
        source_available boolean NOT NULL DEFAULT false, property_id text UNIQUE REFERENCES properties(id) ON DELETE SET NULL);`);
    await db.query(require("./db/easybroker-visibility"));
  },
};

function assemble(rows, locals, matchUntil) {
  const owners = new Set(rows.map((row) => row.property_id).filter(Boolean));
  function comparison(p) {
    const price = priceOf(p);
    return {
      area: p.area, lot: p.lot, price: p.catalog_data?.priceOnRequest ? null : price.amount,
      currency: price.currency, priceUnit: price.basis,
    };
  }
  const inventory = locals
    .filter((p) => !owners.has(p.id) && p.status !== "archived")
    .map((p) => ({ id: p.id, title: p.title_es, mls: p.mls, operation: p.operation, places: [p.zone, p.neighborhood], ...comparison(p) }));
  const byCode = new Map();
  const byTitle = new Map();
  function index(item) {
    for (const id of [item.mls, item.internalId, item.sourceId].filter(Boolean)) {
      if (!byCode.has(code(id))) byCode.set(code(id),[]);
      byCode.get(code(id)).push(item);
    }
    const title = norm(item.title);
    if (!byTitle.has(title)) byTitle.set(title, []);
    byTitle.get(title).push(item);
  }
  function match(item, operation) {
    const candidates = [
      ...(byCode.get(code(item.id)) || []),
      ...(byCode.get(code(item.internalId)) || []),
      ...(byTitle.get(norm(item.title)) || []),
    ].filter(c => c && (!operation || !["rent", "sale"].includes(c.operation) || c.operation === operation));
    // A legacy MLS can have more than one owner. Prefer the matching offer
    // for the side-by-side comparison, but never relax the code guard.
    const score = c => Number(item.price>0 && c.price===item.price && item.currency===c.currency) +
      Number(item.area>0 && +c.area===+item.area || item.lot>0 && +c.lot===+item.lot);
    return findDuplicate(item,candidates.sort((a,b)=>score(b)-score(a)));
  }
  inventory.forEach(index);
  const linked = new Map(locals.map((p) => [p.id, p]));
  function publicationPriority(row) {
    const local = linked.get(row.property_id);
    if (row.decision === "active" && row.source_available && local?.is_public && ["active", "featured"].includes(local.status)) return 2;
    return local ? 1 : 0;
  }
  // Preserve the visible listing if a later sync makes two entries coincide.
  const sorted = [...rows].sort(
    (a, b) => publicationPriority(b) - publicationPriority(a) ||
      (Date.parse(a.first_imported_at) || 0) - (Date.parse(b.first_imported_at) || 0) || a.source_id.localeCompare(b.source_id)
  );
  const items = [];
  for (const row of sorted) {
    const own = linked.get(row.property_id);
    const source = row.summary;
    const review = reviewDetails(source, row.overrides);
    const selected = selectPhotos(source, row.overrides);
    const { detail, ...info } = source;
    const record = {
      ...info,
      id: row.source_id,
      title: review.title, location: review.location, type: review.type,
      beds: review.beds, baths: review.baths, parking: review.parking, lot: review.lot, area: review.area,
      price: review.price, operationOptions: review.operationOptions,
      photoCount: detail ? selected.length : null,
      totalPhotos: detail?.photos.length ?? null,
      imageUrl: detail && !selected.length ? "" :
        selected[0] && selected[0].key !== detail?.photos[0]?.key ? selected[0].url : source.imageUrl,
      selectionChanged: review.selectionChanged,
      descriptionPreview: review.description?.replace(/\s+/g, " ").slice(0, 150) || "",
      sourceStatus: source.sourceStatus || (row.source_available ? "published" : "unknown"),
      edited: Object.keys(row.overrides || {}).some(key => !key.startsWith("_")),
    };
    const effective = own
      ? { ...record, internalId: own.mls, title: own.title_es, location: own.zone }
      : record;
    const distinct = row.overrides?._distinctTitle;
    const resolved = distinct && source.title===distinct.original && source.location===distinct.location &&
      record.title===distinct.title;
    const identities = [resolved ? {...source,title:record.title} : source,record,effective];
    // Compare each offer separately. An existing sale does not occupy the
    // rental. A linked local draft always uses its actual operation.
    const byOperation = new Map();
    function conflict(operation) {
      if (!byOperation.has(operation)) {
        const hits = identities.map(identity => match(identity, operation));
        byOperation.set(operation, hits.find(m => m?.kind === "code") || hits.find(Boolean) || null);
      }
      return byOperation.get(operation);
    }
    const operationOf = op => op.type === "sale" ? "sale" :
      ["rental", "temporary_rental"].includes(op.type) ? "rent" : "";
    const offers = record.operationOptions || [];
    const types = own ? [own.operation] : [...new Set(offers.filter(o => o.compatible).map(operationOf))];
    if (!types.length) types.push(record.operation);
    const available = types.filter(type => !conflict(type));
    const duplicate = available.length ? null : types.map(conflict).find(hit => hit?.kind === "code") || conflict(types[0]);
    if (!own) record.operationOptions = offers.map(o => o.compatible && conflict(operationOf(o))
      ? {...o, compatible:false, duplicate:true} : o);
    if (row.source_id === matchUntil) return [{id:row.source_id, duplicate, operationOptions:record.operationOptions}];
    const published = own?.is_public && ["active", "featured"].includes(own.status);
    let status = row.decision;
    if (status !== "removed" && duplicate && status !== "disabled") status = "duplicate";
    else if (status === "active" && (!row.source_available || !published)) status = "disabled";
    if (row.source_available && !duplicate && !["removed", "disabled"].includes(status)) {
      for (const candidate of identities) for (const operation of available) {
        index({
          operation,
          id: own?.id || row.source_id,
          title: candidate.title,
          sourceId: row.source_id,
          internalId: candidate.internalId,
          places: [candidate.location, own?.neighborhood],
          ...comparison(own || record),
        });
      }
    }
    if (matchUntil) continue;
    const localPrice = own && priceOf(own);
    const queue = row.overrides?._queue;
    const removed = status==="removed";
    const retained = removed && queue?.state==="removed" && linked.get(queue.reference);
    const issues = missingFields(record,review,own);
    const readyForPublication = status==="pending" && row.source_available && !duplicate && !issues.length &&
      record.sourceStatus==="published" && !published && queue?.state!=="review" &&
      (!row.property_id || (own && queue?.state==="ready"));
    items.push({
      ...record,
      ...tracking.itemFields(row, duplicate, published),
      areaId: own?.catalog_data?.locationId || "",
      developmentId: own?.parent_development_id || "",
      manualKeywords: own?.keywords || [],
      ...(own && {
        type: own.type,
        operation: own.operation,
        descriptionPreview: own.excerpt?.replace(/\s+/g, " ").slice(0,150) ?? record.descriptionPreview,
        ...(own.photo_count != null && (own.photo_count > 0 || !row.overrides?._draftPhotoKeys) && {
          photoCount: own.photo_count,
          imageUrl: own.photo_count ? `/media/properties/${encodeURIComponent(own.id)}/0?w=240&v=${new Date(own.updated_at).getTime()}` : "",
        }),
        price: own.catalog_data?.priceOnRequest === true ? null : localPrice.amount,
        priceUnit: localPrice.basis,
        currency: localPrice.currency,
        internalId: own.mls,
      }),
      sourceChanged: Boolean(
        own &&
          source.updatedAt &&
          row.overrides?._sourceRevision &&
          row.overrides._sourceRevision !== source.updatedAt
      ),
      title: own?.title_es || record.title,
      location: own?.zone ?? record.location,
      propertyId: row.property_id,
      localDraft: own?.status === "draft" && !own.is_public,
      readyForPublication:Boolean(readyForPublication),
      reviewRequired:!removed && queue?.state==="review" && !published,
      reviewNote:!removed || queue?.state==="removed" ? queue?.note || "" : "",
      referenceMls:removed && queue?.state==="removed" ? queue.mls || "" : "",
      ...(retained && {referenceTitle:retained.title_es}),
      ...(!own && review.mapReference && {mapReference:review.mapReference}),
      missingFields:issues,revision:row.revision,localRevision:own?.revision,
      batchRevision: readyForPublication ? (own ? row.revision+"."+own.revision : row.revision) : null,
      status,
      sourceAvailable: row.source_available,
      duplicate,
    });
  }
  return items;
}

async function inventory(db, comparison = false) {
  const listings = await db.query(
    "SELECT xmin::text AS revision, * FROM easybroker_items"
  );
  if (!listings.rows.length && !comparison) return [];
  const locals = await db.query(
    `SELECT id,title_es,type,zone,neighborhood,mls,status,is_public,area,lot,price_amount,price_currency,price_unit,
       xmin::text AS revision,latitude,longitude,location_precision,
       price_usd,price_mxn,operation,catalog_data,updated_at,parent_development_id,keywords,
       CASE WHEN idempotency_key LIKE 'easybroker:%' THEN left(description_es,300) END AS excerpt,
       CASE WHEN idempotency_key LIKE 'easybroker:%' AND jsonb_typeof(image_metadata)='array'
            THEN jsonb_array_length(image_metadata) END AS photo_count
       ${comparison ? ", publication_section,beds,baths,parking,description_es,address" : ""}
       FROM properties WHERE publication_section='properties' ${comparison ? "OR (publication_section='developments' AND status<>'archived')" : ""}`
  );
  if (!comparison) return assemble(listings.rows, locals.rows);
  const items = assemble(listings.rows,locals.rows.filter(p=>p.publication_section==="properties"));
  const sources = new Map(listings.rows.map(row=>[row.source_id,row]));
  // Explicit projection: never export internal keywords, notes, credentials or galleries.
  return {
    exportedAt:new Date().toISOString(),
    items:items.filter(i=>i.sourceAvailable && i.sourceStatus==="published").map(i=>{
      const row = sources.get(i.id);
      const s = reviewDetails(row.summary,row.overrides);
      return {
        id:i.id,revision:row.revision,status:i.status,propertyId:i.propertyId,duplicate:i.duplicate,
        sourceTitle:row.summary.title,sourceLocation:row.summary.location,ready:i.readyForPublication,
        missing:i.missingFields,review:i.reviewRequired,note:i.reviewNote,referenceMls:i.referenceMls,
        ...(i.mapReference && {mapReference:i.mapReference}),
        mls:s.internalId,title:s.title,type:s.type,location:s.location,offers:s.operationOptions,
        beds:s.beds,baths:s.baths,parking:s.parking,area:s.area,lot:s.lot,photos:i.photoCount,
        description:s.description,precision:s.locationPrecision,
        ...(s.locationPrecision==="exact" && {latitude:s.latitude,longitude:s.longitude,address:s.address}),
        changed:i.selectionChanged,detailError:!!i.detailError,edited:i.edited,
      };
    }),
    inventory:locals.rows.filter(p=>p.status!=="archived").map(p=>({
      id:p.id,revision:p.revision,section:p.publication_section,mls:p.mls,title:p.title_es,
      type:p.type,status:p.status,public:p.is_public,operation:p.operation,price:priceOf(p),
      beds:p.beds,baths:p.baths,parking:p.parking,area:p.area,lot:p.lot,photos:p.photo_count,
      zone:p.zone,neighborhood:p.neighborhood,precision:p.location_precision,
      ...(p.location_precision==="exact" && {latitude:p.latitude,longitude:p.longitude,address:p.address}),
      description:p.publication_section==="properties" ? p.description_es : undefined,
    })),
  };
}
// Use the same ordering, overrides, title + area matching and linked owners as
// the inbox. Never move every gallery, description and private note over the
// database connection while holding the write lock for a single draft.
function checkOffer(item, operationKey) {
  if (item.duplicate || (!item.propertyId && item.operationOptions?.some(o => o.key === operationKey && o.duplicate)))
    throw fail(409, "Ya existe una ficha para esta operación. Revisa la venta o la renta seleccionada.");
}

async function checkDraftDuplicate(db, id, operationKey) {
  const rows = await db.query(`SELECT source_id, property_id, decision, source_available, first_imported_at,
      summary - ARRAY['detail','imageUrl'] AS summary,
      overrides - ARRAY['description','amenities','photoKeys','_draftPhotoKeys','_independentLocation'] AS overrides
    FROM easybroker_items
    WHERE source_id=$1 OR property_id IS NOT NULL
      OR (source_available AND decision NOT IN ('removed','disabled'))`, [id]);
  const locals = await db.query(`SELECT id,title_es,zone,neighborhood,mls,status,is_public,operation
    FROM properties WHERE publication_section='properties'`);
  const [item] = assemble(rows.rows, locals.rows, id);
  if (!item) throw fail(409,"La ficha cambió. Actualiza el inventario.");
  checkOffer(item, operationKey);
}

async function transaction(pool, callback, openingEditor = false) {
  const db = await pool.connect();
  try {
    await db.query(openingEditor ? "BEGIN; SET LOCAL lock_timeout='4s'" : "BEGIN");
    await db.query("SELECT pg_advisory_xact_lock(817244911)");
    const result = await callback(db);
    await db.query("COMMIT");
    return result;
  } catch (e) {
    await db.query("ROLLBACK").catch(() => {});
    if (openingEditor && e.code === "55P03")
      throw fail(409, "El inventario se está actualizando. Vuelve a abrir la ficha en unos segundos.");
    throw e;
  } finally {
    db.release();
  }
}
async function hideOwned(db, item, archive) {
  if (!item.propertyId) return;
  await db.query(
    `UPDATE properties SET is_public=false,status=$3,updated_at=now(),archived_at=CASE WHEN $3='archived' THEN now() ELSE NULL END
    WHERE id=$1 AND idempotency_key=$2 AND (is_public OR status<>$3)`,
    [item.propertyId, "easybroker:" + item.id, archive ? "archived" : "disabled"]
  );
}

// Overrides concern only what will be published here. The provider is read-only.
function reviewPatch(body, source, linked) {
  const patch = {};
  const textFields = linked ? { title: 300, location: 300 } : { title: 300, location: 300, description: 50000, type: 70 };
  for (const [key, max] of Object.entries(textFields)) {
    if (!Object.hasOwn(body, key)) continue;
    if (typeof body[key] !== "string" || body[key].length > max)
      throw fail(422, "Revisa la longitud de los campos.");
    patch[key] = body[key].trim();
    if (!patch[key] && ["type", "title"].includes(key)) throw fail(400, "Completa el título y tipo de propiedad.");
  }
  if (!linked) {
    for (const name of ["beds", "baths", "parking", "area", "lot"]) {
      if (!Object.hasOwn(body, name)) continue;
      const value = body[name];
      if (!Number.isFinite(value) || value < 0 || value > 1000000000 ||
        (!["area", "lot"].includes(name) && !Number.isInteger(value)))
        throw fail(422, "Revisa los valores de las características.");
      patch[name] = value;
    }
    if (Object.hasOwn(body, "amenities")) {
      if (!Array.isArray(body.amenities) || body.amenities.length > 60 ||
        body.amenities.some(v => typeof v !== "string" || v.length > 200))
        throw fail(422, "Revisa las amenidades. Puedes elegir hasta 60.");
      patch.amenities = [...new Set(body.amenities.map(v => v.trim()).filter(Boolean))];
    }
    if (Object.hasOwn(body, "photoKeys")) {
      const keys = body.photoKeys;
      const gallery = new Set(source.detail?.photos.map(v => v.key));
      if (!Array.isArray(keys) || keys.length > 60 || keys.length !== new Set(keys).size ||
        keys.some(key => !gallery.has(key)))
        throw fail(422, "Selecciona hasta 60 fotografías de la galería actual de EasyBroker.");
      patch.photoKeys = keys;
    }
    if (Object.hasOwn(body, "offer")) {
      const offer = source.operationOptions.find(op => op.key === body.offer?.key);
      if (!offer?.compatible || offer.price == null || !(body.offer.price > 0) || !Number.isFinite(body.offer.price))
        throw fail(422, "El precio no corresponde a una operación disponible.");
      patch.offer = { key: offer.key, price: body.offer.price };
    }
  }
  if (!Object.keys(patch).length) throw fail(400, "No hay cambios para guardar.");
  return patch;
}

function registerRoutes(
  app,
  { pool, requireRole, invalidate, createListing, readEditorProperty, env = process.env, fetcher = fetch }
) {
  const base = "/api/admin/easybroker",
    guard = requireRole("admin");
  const envKey = () => cleanKey(env.EASYBROKER_API_KEY);
  const secret = () => env.EASYBROKER_ENCRYPTION_SECRET || env.SESSION_SECRET;
  function cleanKey(value) {
    return String(value || "").trim();
  }
  async function config(db = pool) {
    return (
      (await db.query("SELECT encrypted_key,last_sync_at,last_report FROM easybroker_connection WHERE singleton=true"))
        .rows[0] || {}
    );
  }
  async function getKey() {
    if (envKey()) return envKey();
    const row = await config();
    return row.encrypted_key && decrypt(row.encrypted_key, secret());
  }
  const route = (method, path, fn) =>
    app[method](base + path, guard, async (req, res, next) => {
      try {
        res.set("Cache-Control", "private, no-store").json(await fn(req));
      } catch (e) {
        next(e);
      }
    });
  async function lockItem(db, id) {
    const row = (await db.query("SELECT *,xmin::text AS revision FROM easybroker_items WHERE source_id=$1 FOR UPDATE", [id]))
      .rows[0];
    if (!row) throw fail(404, "Propiedad de EasyBroker no encontrada.");
    return row;
  }
  let syncing = false, progress = null;
  const batches = require("./easybroker-batches").registerBatch({pool, route, inventory, publish: importListing, syncing: () => syncing});
  async function requireIdleBatch(db) {
    if ((await batches.status(db))?.running) throw fail(409, "Espera a que termine la publicación en grupo.");
  }
  route("get", "", async () => {
    const row = await config();
    return {
      configured: !!(envKey() || row.encrypted_key),
      configurationSource: envKey() ? "environment" : row.encrypted_key ? "panel" : "none",
      lastSyncAt: row.last_sync_at || null,
      lastReport: row.last_report || null,
      progress: syncing ? progress : null,
      batch: await batches.status(),
      items: await inventory(pool),
    };
  });
  route("get", "/comparison", async () => {
    const db = await pool.connect();
    try {
      await db.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
      const result = await inventory(db,true);
      await db.query("COMMIT");
      return result;
    } catch (error) {
      await db.query("ROLLBACK").catch(()=>{});
      throw error;
    } finally { db.release(); }
  });
  async function classify(decisions,bulk=false) {
    if (syncing) throw fail(409,"Espera a que termine la sincronización.");
    return transaction(pool,async db=>{
      await requireIdleBatch(db);
      return applyDecisions(db,decisions,inventory,{bulk,reviewPatch});
    });
  }
  route("post", "/comparison", req=>classify(req.body?.decisions,true));
  route("post", "/items/:id/queue", req=>classify([{...req.body,id:req.params.id}]));
  route("put", "/config", async (req) => {
    if (envKey()) throw fail(409, "La conexión está configurada en el entorno del servidor.");
    const key = cleanKey(req.body?.apiKey);
    if (!key || key.length > 1024 || /\s/.test(key))
      throw fail(400, "Introduce una clave válida de EasyBroker.");
    const sealed = encrypt(key, secret());
    await apiGet("properties?limit=1&page=1", key, fetcher);
    await transaction(pool, async (db) => {
      await requireIdleBatch(db);
      await db.query("UPDATE easybroker_connection SET encrypted_key=$1 WHERE singleton=true", [sealed]);
    });
    return { ok: true };
  });
  async function readDetail(id, key) {
    if (!validId(id)) throw fail(400, "ID de EasyBroker inválido.");
    const url = "properties/" + encodeURIComponent(id);
    const detail = await apiGet(url, key, fetcher).catch(async error => {
      if (![429, 502].includes(error.status)) throw error;
      await new Promise(resolve=>setTimeout(resolve, error.status === 429 ? 3000 : 900));
      return apiGet(url, key, fetcher);
    });
    if (detail?.public_id !== id) throw fail(502, "EasyBroker devolvió otra ficha.");
    return detail;
  }
  route("get", "/items/:id", async req => {
    const row = (await pool.query("SELECT * FROM easybroker_items WHERE source_id=$1", [req.params.id])).rows[0];
    if (!row || row.decision === "removed") throw fail(404, "Ficha no encontrada.");
    const source = row.summary.detail ? row.summary : fullSummary(await readDetail(row.source_id, await getKey()));
    return { listing: reviewDetails(source, row.overrides), original: reviewDetails(source),
      revision: row.summary.updatedAt || "", linked: !!row.property_id };
  });
  route("post", "/items/:id/review", async req => {
    return transaction(pool, async db => {
      const row = await lockItem(db, req.params.id);
      if (!row.reviewed_at)
        await db.query("UPDATE easybroker_items SET reviewed_at=now() WHERE source_id=$1", [row.source_id]);
      return {ok:true};
    });
  });
  route("get", "/items/:id/keywords", async req => {
    const {rows:[row]}=await pool.query("SELECT imported_terms,keyword_edits,approved_terms FROM easybroker_items WHERE source_id=$1 AND decision<>'removed'",[req.params.id]);
    if (!row) throw fail(404,"Ficha de EasyBroker no encontrada.");
    return tracking.keywordState(row);
  });
  route("patch", "/items/:id/keywords", async req => {
    const result = await transaction(pool, async db => {
      const row = await lockItem(db, req.params.id);
      if (row.decision === "removed") throw fail(409,"Restaura la ficha antes de editar.");
      const {edits, approved} = tracking.editTerms(row, req.body || {});
      const {rows:[updated]}=await db.query("UPDATE easybroker_items SET keyword_edits=$2::jsonb,approved_terms=$3::jsonb WHERE source_id=$1 RETURNING xmin::text AS revision",
        [row.source_id, JSON.stringify(edits), JSON.stringify(approved)]);
      return {...tracking.keywordState({...row,keyword_edits:edits,approved_terms:approved}),revision:updated.revision};
    });
    invalidate();
    return result;
  });

  // Keep the public listing projection independent from private terms. Merge
  // against the latest local decisions under the same transaction lock as sync.
  async function updateTerms(db, records, report) {
    const current = await db.query("SELECT source_id, imported_terms, keyword_edits, approved_terms FROM easybroker_items WHERE source_id=ANY($1::text[])", [records.map(row=>row.source_id)]);
    const byId = new Map(current.rows.map(row=>[row.source_id,row]));
    const changes = [];
    let received = 0, withTerms = 0, checked = 0;
    for (const record of records) {
      const row = byId.get(record.source_id);
      if (!row) continue;
      const {source_id,created,imported} = record;
      const change = {source_id,created,checked:!!record.checked};
      if (record.checked) checked++;
      if (imported) {
        received++;
        if (imported.length) withTerms++;
        change.imported = imported;
        change.approved = tracking.keywordState({...row,imported_terms:imported}).approved;
      }
      changes.push(change);
    }
    Object.assign(report,{checked,received,withTerms,fieldPresent:records.filter(record=>record.present).length});
    if (!changes.length) return;
    await db.query(`UPDATE easybroker_items e SET
      last_synced_at=CASE WHEN $2 THEN now() ELSE e.last_synced_at END,
      source_created_at=COALESCE(e.source_created_at,r.created),
      terms_checked_at=CASE WHEN r.checked THEN now() ELSE e.terms_checked_at END,
      terms_received=CASE WHEN r.checked THEN r.imported IS NOT NULL ELSE e.terms_received END,
      imported_terms=COALESCE(r.imported,e.imported_terms),approved_terms=COALESCE(r.approved,e.approved_terms)
      FROM jsonb_to_recordset($1) AS r(source_id text,created timestamptz,checked boolean,imported jsonb,approved jsonb)
      WHERE e.source_id=r.source_id`, [JSON.stringify(changes),report.kind==="inventory"]);
  }
  async function refreshTerms() {
    await requireIdleBatch(pool);
    const key = await getKey(), start = new Date();
    if (!key) throw fail(409,"Configura primero la conexión con EasyBroker.");
    const {rows} = await pool.query("SELECT source_id FROM easybroker_items ORDER BY source_available DESC,source_id");
    const records = [], report = {kind:"keywords",errors:0};
    progress.total=rows.length;
    for (let index=0; index<rows.length; index+=4) {
      const started = Date.now();
      await Promise.all(rows.slice(index,index+4).map(async row=>{
        try {
          const raw = await readDetail(row.source_id,key);
          records.push({source_id:row.source_id,...tracking.fromProvider(raw)});
        } catch (error) {
          if (error.status!==404) throw error;
          report.errors++;
        }
        progress.processed++;
      }));
      if (index+4<rows.length) await new Promise(resolve=>setTimeout(resolve,Math.max(0,300-(Date.now()-started))));
    }
    await transaction(pool, async db=>{
      await requireIdleBatch(db);
      const stored = await config(db);
      if ((!envKey() && (!stored.encrypted_key || decrypt(stored.encrypted_key,secret())!==key)) ||
          (stored.last_sync_at && new Date(stored.last_sync_at)>start))
        throw fail(409,"Cambió la conexión o el inventario. Actualiza las palabras clave de nuevo.");
      await updateTerms(db,records,report);
      await db.query("UPDATE easybroker_connection SET last_report=$1::jsonb WHERE singleton=true",[JSON.stringify(report)]);
    });
    progress.report=report;
    invalidate();
    return {synced:records.length,report};
  }
  async function syncInventory() {
    await requireIdleBatch(pool);
    const key = await getKey();
    // On partial failures discard the entire feed; a failed page must never
    // be interpreted as a property being withdrawn.
    const start = new Date();
    const listings = await readPages("properties", key, fetcher);
    const statuses = await readPages("listing_statuses", key, fetcher);
    const existing = await pool.query("SELECT source_id,summary,source_available,decision,terms_checked_at,imported_terms FROM easybroker_items");
    if (existing.rows.length && !listings.size && !statuses.size)
      throw fail(409, "EasyBroker devolvió dos listas vacías. Se conservó el inventario anterior.");
    if (listings.size && ![...listings.keys()].some(id => statuses.has(id)))
      throw fail(409, "No se recibió la lista de estados. Vuelve a sincronizar.");
    if ([...statuses].some(([id, entry]) => entry.status === "published" && !listings.has(id)))
      throw fail(409, "EasyBroker omitió una propiedad publicada. Sincroniza otra vez.");
    if (existing.rows.some(row => row.source_available && row.decision === "active" &&
        listings.has(row.source_id) && !statuses.has(row.source_id)))
      throw fail(409, "Falta el estado de una propiedad publicada. La web conserva la última sincronización.");
    const storedRows = new Map(existing.rows.map(row=>[row.source_id,row]));
    const previous = new Map(existing.rows.map((row) => [row.source_id, row.summary]));
    // Only an explicit published status admits a new record to the public queue.
    // Read all pages first. A missing status is not evidence of a sale.
    const records = [];
    const changed = [];
    progress.total = listings.size;
    for (const [id, raw] of listings) {
      const sourceStatus = statuses.get(id)?.status || "unknown";
      const old = previous.get(id);
      const available = sourceStatus === "published";
      const summary = summaryOf(raw);
      const row = { source_id: id, summary: { ...summary, sourceStatus }, available };
      // Migrate previous (code-only) reviews, even when updated_at is unchanged.
      if (storedRows.get(id)?.terms_checked_at && old?.detail && old.detailsChecked && old.detail.photos.length && !old.detailError &&
          summary.updatedAt && summary.updatedAt === old.indexRevision && old.sourceStatus === sourceStatus) {
        row.summary = { ...old, imageUrl: summary.imageUrl || old.imageUrl };
        if (typeof raw.private_description === "string") Object.assign(row,tracking.fromProvider(raw));
        progress.processed++;
      } else changed.push(row);
      records.push(row);
    }
    // Preserve the last known contents for historical listings.
    for (const [id, old] of previous) {
      if (listings.has(id)) continue;
      const status = statuses.get(id)?.status;
      records.push({ source_id: id, summary: { ...old, sourceStatus: status || "missing" }, available: false });
    }
    // Process the published inventory first and stay below the provider's rate limit.
    changed.sort((a, b) => Number(b.available) - Number(a.available));
    for (let index = 0; index < changed.length; index += 4) {
      const started = Date.now();
      await Promise.all(changed.slice(index, index + 4).map(async record => {
        const id = record.source_id;
        const { sourceStatus, updatedAt: indexRevision } = record.summary;
        try {
          const detail = await readDetail(id, key);
          Object.assign(record,tracking.fromProvider(detail,listings.get(id)));
          record.summary = { ...fullSummary(detail, listings.get(id)), sourceStatus, indexRevision };
        } catch (e) {
          if (e.status !== 404) throw e;
          if (record.available)
            throw fail(409, "Una propiedad publicada dejó de responder en EasyBroker. Sincroniza otra vez.");
          record.summary = { ...(previous.get(id) || record.summary), sourceStatus, detailError: true };
        }
        progress.processed++;
      }));
      if (index + 4 < changed.length)
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, 300 - (Date.now() - started))));
    }
    await transaction(pool, async (db) => {
      await requireIdleBatch(db);
      const stored = await config(db);
      if (stored.last_sync_at && new Date(stored.last_sync_at) > start)
        throw fail(409, "Ya terminó otra sincronización más reciente.");
      if (!envKey() && (!stored.encrypted_key || decrypt(stored.encrypted_key, secret()) !== key))
        throw fail(409, "La conexión cambió durante la consulta. Sincroniza otra vez.");
      const before = new Map((await inventory(db)).map(item=>[item.id,item]));
      await db.query(
        `INSERT INTO easybroker_items(source_id,summary,source_available,new_candidate)
        SELECT source_id,summary,available,available FROM jsonb_to_recordset($1) AS r(source_id text,summary jsonb,available boolean)
        ON CONFLICT(source_id) DO UPDATE SET summary=EXCLUDED.summary, source_available=EXCLUDED.source_available`,
        [JSON.stringify(records.map(({source_id,summary,available})=>({source_id,summary,available})))]
      );
      const report = {kind:"inventory", added:0, updated:0, withdrawn:0, duplicates:0, errors:0};
      const incoming = new Map(records.map(record=>[record.source_id,record]));
      await updateTerms(db, records, report);
      const excluded = [];
      for (const item of await inventory(db)) {
        const prior = before.get(item.id), old = storedRows.get(item.id), record = incoming.get(item.id);
        if (!record) continue;
        if (!prior && item.isNew) report.added++;
        if (prior?.sourceAvailable && !item.sourceAvailable) report.withdrawn++;
        else if (prior && old && (!isDeepStrictEqual(old.summary, record.summary) ||
          (record.imported && !isDeepStrictEqual(old.imported_terms,record.imported)))) report.updated++;
        if (item.duplicate && !prior?.duplicate && item.sourceAvailable && item.status !== "removed") report.duplicates++;
        if (item.duplicate || !item.sourceAvailable) excluded.push(item.id);
        if (item.propertyId && (!item.sourceAvailable || item.duplicate) && item.status !== "removed") {
          await hideOwned(db, item, false);
          // A withdrawn record requires an explicit decision to publish again.
          await db.query(
            "UPDATE easybroker_items SET decision='pending' WHERE source_id=$1 AND decision='active'",
            [item.id]
          );
        }
      }
      if (excluded.length) await db.query("UPDATE easybroker_items SET new_candidate=false WHERE new_candidate AND source_id=ANY($1::text[])", [excluded]);
      report.errors = records.filter(record => record.summary.detailError && listings.has(record.source_id)).length;
      await db.query("UPDATE easybroker_connection SET last_sync_at=now(), last_report=$1::jsonb WHERE singleton=true", [JSON.stringify(report)]);
      progress.report = report;
    });
    invalidate();
    return { synced: listings.size, report: progress.report };
  }
  route("get", "/sync", async () => ({ ...progress, running: syncing }));
  route("post", "/sync", async req => {
    if (syncing) throw fail(409, "Ya hay una sincronización en curso.");
    syncing = true;
    const termsOnly = req.body?.keywordsOnly === true;
    progress = { processed: 0, total: 0, keywordsOnly: termsOnly };
    const job = (termsOnly ? refreshTerms() : syncInventory()).then(result => {
      progress.synced = result.synced;
      return result;
    }).catch(error => {
      progress.error = error.status ? error.message : "No se pudo sincronizar. Se conservó la última revisión.";
      throw error;
    }).finally(() => { syncing = false; });
    if (req.body?.background === true) {
      job.catch(() => {});
      return { running: true };
    }
    return job;
  });
  route("patch", "/items/:id", async (req) => {
    await transaction(pool, async (db) => {
      const row = await lockItem(db, req.params.id);
      if (row.decision === "removed") throw fail(409, "Restaura la ficha antes de editar.");
      if (req.body?.revision != null && req.body.revision !== (row.summary.updatedAt || ""))
        throw fail(409, "EasyBroker cambió la ficha. Revisa sus datos antes de guardar.");
      const patch = reviewPatch(req.body || {}, row.summary, row.property_id);
      await db.query("UPDATE easybroker_items SET overrides=overrides || $2::jsonb WHERE source_id=$1", [
        row.source_id,
        JSON.stringify(patch),
      ]);
      if (row.property_id)
        await db.query(
          `UPDATE properties SET title_es=COALESCE($3,title_es),zone=COALESCE($4,zone),updated_at=now()
        WHERE id=$1 AND idempotency_key=$2`,
          [row.property_id, "easybroker:" + row.source_id, patch.title ?? null, patch.location ?? null]
        );
      const item = (await inventory(db)).find((i) => i.id === row.source_id);
      if (item.duplicate && item.propertyId) await hideOwned(db, item, false);
    });
    invalidate();
    return { ok: true };
  });
  async function checkPublished(id, key, cache = {}) {
    if (!cache.statuses || cache.key !== key || Date.now() >= cache.expires) {
      cache.statuses = await readPages("listing_statuses", key, fetcher);
      cache.key = key;
      cache.expires = Date.now() + 20000;
    }
    if (cache.statuses.get(id)?.status !== "published")
      throw fail(409, "EasyBroker no confirma que esté publicada. Sincroniza el inventario para ver el estado actual.");
  }
  async function importListing(id, { operationKey, draft = false, opening, job, revision, cache } = {}) {
    const deferPhotos = draft && !!opening;
    if (!validId(id)) throw fail(400, "ID de EasyBroker inválido.");
    const original = (await pool.query("SELECT xmin::text AS revision, * FROM easybroker_items WHERE source_id=$1", [id])).rows[0];
    if (!original) throw fail(404, "Sincroniza el inventario antes de activar la propiedad.");
    function assertAvailable(row) {
      if (row.decision === "removed" || !row.source_available)
        throw fail(409, "La ficha está retirada o no está publicada en EasyBroker.");
    }
    assertAvailable(original);
    if (draft && original.property_id) return {propertyId:original.property_id};
    if (!draft && original.overrides?._queue?.state==="review")
      throw fail(409,"Completa la revisión y pasa la ficha a Listas para publicar.");
    if (job && (original.decision !== "pending" || original.revision !== revision?.split(".")[0]))
      throw fail(409, "La ficha cambió después de seleccionarla. Revísala antes de publicar.");
    // Only a private draft can start from the last full sync. Publishing still
    // requires a live status check and a second duplicate check under lock.
    const staged = deferPhotos && original.summary.detail && !original.summary.detailError;
    if (opening) opening.stage = staged ? "checking" : "source";
    const key = staged ? null : await getKey();
    let detail, photos;
    if (!staged && deferPhotos) {
      // Old, unsynchronized rows need both checks. Neither depends on the
      // other and no write takes place until they have both succeeded.
      [detail] = await Promise.all([readDetail(id, key), checkPublished(id, key, cache)]);
    } else if (!staged) await checkPublished(id, key, cache);
    if (!original.property_id && !staged) {
      detail ??= await readDetail(id, key);
      const details = fullSummary(detail);
      // Persist the provider's internal MLS even when it reveals a duplicate
      // that could not be identified from the lightweight listing endpoint.
      await transaction(pool, async (db) => {
        const current = await lockItem(db, id);
        if (!isDeepStrictEqual(current.summary, original.summary) || current.decision !== original.decision ||
            current.property_id !== original.property_id || !isDeepStrictEqual(current.overrides,original.overrides))
          throw fail(409, "La ficha cambió mientras se preparaba. Vuelve a revisarla.");
        await db.query("UPDATE easybroker_items SET summary=summary || $2::jsonb WHERE source_id=$1", [
          id,
          JSON.stringify({ ...details, sourceStatus: "published", detailError: false }),
        ]);
        await updateTerms(db,[{source_id:id,...tracking.fromProvider(detail)}],{kind:"detail"});
      }, deferPhotos);
      if (original.summary.updatedAt && details.updatedAt && details.updatedAt !== original.summary.updatedAt)
        throw fail(409, "EasyBroker actualizó la ficha. Comprueba los cambios antes de publicarla.");
      if (!deferPhotos && (await inventory(pool)).find((i) => i.id === id)?.duplicate)
        throw fail(409, "Esta propiedad ya existe en el inventario.");
      const input = listingInput(detail, original.overrides, [], operationKey);
      if (job && (!input.description?.trim() || !input.zone?.trim() || !input.type?.trim() || !input.title?.trim()))
        throw fail(409, "Faltan datos para publicar esta ficha en grupo.");
      photos = deferPhotos || (draft && !reviewDetails(details,original.overrides).photoKeys.length) ? [] :
        await importPhotos(detail, fetcher, original.overrides);
    }
    if (job) await checkPublished(id, key, cache);
    if (opening) opening.stage = "checking";
    const linked = await transaction(pool, async (db) => {
      if (job) await batches.assertCurrent(db, job);
      const row = await lockItem(db, id);
      assertAvailable(row);
      if (row.decision !== original.decision || row.property_id !== original.property_id ||
          !isDeepStrictEqual(row.overrides, original.overrides) || (staged && !isDeepStrictEqual(row.summary, original.summary)) ||
          (detail && detail.updated_at && row.summary.updatedAt !== detail.updated_at))
        throw fail(409, "La ficha cambió durante la importación. Revisa la selección antes de publicar.");
      // Serialize against edits to the inventory as well as parallel imports.
      await db.query("LOCK TABLE properties IN SHARE ROW EXCLUSIVE MODE");
      if (deferPhotos) await checkDraftDuplicate(db, id, operationKey);
      else {
        const checked = (await inventory(db)).find(i => i.id === id);
        checkOffer(checked, operationKey);
        if (job && (!checked.readyForPublication || (row.property_id && checked.batchRevision!==revision)))
          throw fail(409,"La ficha cambió después de seleccionarla. Revisa la selección antes de publicar.");
      }
      if (!draft) await db.query("UPDATE easybroker_items SET decision='active',reviewed_at=COALESCE(reviewed_at,now()) WHERE source_id=$1", [id]);
      let propertyId = row.property_id;
      if (!propertyId) {
        const input = staged ? listingInputFromSummary(row.summary, row.overrides, [], operationKey) :
          listingInput(detail, row.overrides, photos, operationKey);
        // Keep the provider MLS on the source. Let the normal registry allocate
        // a unique local MLS when the other transaction already owns that code.
        if (input.mls && (await db.query(
          "SELECT 1 FROM properties WHERE upper(btrim(mls))=upper(btrim($1)) AND operation<>$2 LIMIT 1",
          [input.mls, input.operation]
        )).rowCount) input.mls = "";
        const photoKeys = deferPhotos ? selectPhotos(row.summary,row.overrides).map(p=>p.key) : [];
        if (draft) Object.assign(input, {status:"draft", isPublic:false});
        if (opening) opening.stage = "draft";
        propertyId = await createListing(db, input, id);
        await db.query("UPDATE easybroker_items SET property_id=$3, overrides=overrides || $2::jsonb WHERE source_id=$1", [
          id,
          JSON.stringify({ _sourceRevision: detail?.updated_at || row.summary.updatedAt,
            ...(photoKeys.length ? { _draftPhotoKeys:photoKeys } : {}) }),
          propertyId,
        ]);
        if (deferPhotos) return {propertyId, pending:photoKeys};
      } else {
        if (row.overrides._draftPhotoKeys?.length && !(await db.query(
          "SELECT id FROM properties WHERE id=$1 AND jsonb_array_length(images)>0",[propertyId])).rowCount)
          throw fail(409, "Abre el editor para completar las fotos antes de publicar.");
        const activated = await db.query(
          `UPDATE properties SET status='active',is_public=true,archived_at=NULL,
          published_at=COALESCE(published_at,now()),updated_at=now() WHERE id=$1 AND idempotency_key=$2 RETURNING id`,
          [propertyId, "easybroker:" + id]
        );
        if (!activated.rowCount) throw fail(409, "La ficha vinculada ya no pertenece a esta importación.");
      }
      return {propertyId};
    }, deferPhotos);
    invalidate();
    return draft ? linked : { ok: true };
  }
  route("post", "/items/:id/activate", req => importListing(req.params.id, {operationKey:req.body?.operationKey}));
  async function editor(id, prepared) {
    // A brand-new draft already has its gallery selection from the transaction.
    // For a reopened listing read its current links and location from storage.
    const entry = prepared?.pending ? {property_id:prepared.propertyId, pending:prepared.pending} :
      (await pool.query("SELECT property_id, summary, overrides, overrides->'_draftPhotoKeys' AS pending FROM easybroker_items WHERE source_id=$1", [id])).rows[0];
    const property = entry?.property_id && await readEditorProperty(entry.property_id);
    if (!property) throw fail(404, "No se encontró la ficha vinculada.");
    const pendingPhotos = property.images.length || property.isPublic || property.status !== "draft" ? 0 : entry.pending?.length || 0;
    property.easyBrokerId=id;
    if (property.developmentId) property.independentLocation=tracking.independentLocation(entry);
    return { propertyId:property.id, property, pendingPhotos };
  }
  route("get", "/items/:id/editor", req => editor(req.params.id));
  const openings = new Map();
  route("post", "/items/:id/prepare", async req => {
    const id = req.params.id;
    const opening = req.body?.openEditor === true ? {stage:"reading"} : null;
    if (opening) openings.set(id, opening);
    try {
      const result = await importListing(id, {operationKey:req.body?.operationKey, draft:true, opening});
      if (!opening) return result;
      opening.stage = "form";
      return await editor(id, result);
    } finally {
      if (opening && openings.get(id) === opening) openings.delete(id);
    }
  });

  // A second request keeps photo work off the critical path to the editor.
  // Persist the exact selection so an interrupted transfer can resume on reopen.
  const importing = new Map();
  async function fillDraftGallery(id, propertyId, refresh, transfer) {
    const {rows:[entry]} = await pool.query("SELECT * FROM easybroker_items WHERE source_id=$1", [id]);
    const photoKeys = entry?.overrides._draftPhotoKeys;
    if (!entry || entry.property_id !== propertyId || entry.decision === "removed" || !entry.source_available)
      throw fail(409,"La ficha ya no está disponible para importar las fotos.");
    if (!photoKeys?.length) return;
    const source = refresh ? fullSummary(await readDetail(id, await getKey())) : entry.summary;
    const photos = await importSummaryPhotos(source, fetcher, {photoKeys}, () => transfer.completed++);
    const images = photos.map(photo=>photo.imageDataUrl);
    const metadata = selectPhotos(source, {photoKeys}).map(photo=>({descriptionEs:photo.title, descriptionEn:""}));
    await transaction(pool, async db => {
      const current = await lockItem(db, id);
      if (current.property_id !== propertyId || current.decision === "removed" || !current.source_available ||
          !isDeepStrictEqual(current.overrides._draftPhotoKeys,photoKeys)) return;
      // Only complete the initial empty gallery. Keep the draft version intact
      // for concurrent text edits and never replace a user's own photographs.
      const saved = await db.query(`UPDATE properties SET image=$3,images=$4::jsonb,image_metadata=$5::jsonb
        WHERE id=$1 AND idempotency_key=$2 AND NOT is_public AND status='draft'
          AND image IS NULL AND COALESCE(jsonb_array_length(images),0)=0`,
        [propertyId,"easybroker:"+id,images[0],JSON.stringify(images),JSON.stringify(metadata)]);
      if (!saved.rowCount) return;
      await db.query("UPDATE easybroker_items SET overrides=overrides-'_draftPhotoKeys' WHERE source_id=$1",[id]);
    });
  }
  // Report actual work only. The client polls only while a slow request is
  // pending. A different worker may have no local progress for this request.
  route("get", "/items/:id/progress", req => {
    const id = req.params.id;
    const transfer = importing.get(id);
    return { stage:openings.get(id)?.stage || null, completed:transfer?.completed ?? null };
  });
  route("post", "/items/:id/photos", async req => {
    const id = req.params.id, propertyId = req.body?.propertyId;
    if (!validId(id) || typeof propertyId !== "string" || !propertyId) throw fail(400,"Falta el identificador de la ficha.");
    if (!importing.has(id)) {
      const transfer = {propertyId, completed:0};
      transfer.promise = fillDraftGallery(id, propertyId, req.body.refresh === true, transfer)
        .finally(()=>importing.delete(id));
      importing.set(id, transfer);
    }
    const transfer = importing.get(id);
    if (transfer.propertyId !== propertyId) throw fail(409,"La ficha cambió. Vuelve a abrir el editor.");
    await transfer.promise;
    return editor(id);
  });
  function removalReason(value) {
    if (typeof value !== "string" || !value.trim() || value.length>320)
      throw fail(422, "Escribe el motivo del retiro en un máximo de 320 caracteres.");
    return value.trim();
  }
  function removal(item, reason) {
    const match = item?.duplicate?.kind === "code" && item.duplicate;
    const mls = match && (match.mls || match.sourceId);
    const note = removalReason(reason ?? (match ? "Coincidencia de MLS o código de EasyBroker con otra ficha del inventario." : ""));
    return {state:"removed",note,...(mls && {mls,reference:match.id})};
  }
  // Older withdrawals may have no reason. Fill the gap without restoring the
  // listing or allowing a subsequent request to rewrite a recorded decision.
  route("patch", "/items/:id/removal-note", async req => {
    const note = removalReason(req.body?.note);
    await transaction(pool, async db => {
      const row = await lockItem(db,req.params.id);
      const previous = row.overrides?._queue;
      if (row.decision!=="removed" || req.body?.revision!==row.revision ||
          (previous?.state==="removed" && previous.note))
        throw fail(409,"La ficha cambió. Actualiza las retiradas.");
      const record = previous?.state==="removed" ? previous : {state:"removed"};
      await db.query("UPDATE easybroker_items SET overrides=overrides || $2::jsonb WHERE source_id=$1",
        [row.source_id,{_queue:{...record,note}}]);
    });
    return {ok:true};
  });
  async function deactivate(req, archive) {
    await transaction(pool, async (db) => {
      const row = await lockItem(db, req.params.id);
      if (row.decision==="removed" || (req.body?.revision && req.body.revision!==row.revision))
        throw fail(409,"La ficha cambió. Actualiza el inventario.");
      const patch = archive ? {_queue:removal((await inventory(db)).find(i=>i.id===row.source_id),req.body?.note)} : {};
      await hideOwned(db, { id: row.source_id, propertyId: row.property_id }, archive);
      await db.query("UPDATE easybroker_items SET decision=$2,new_candidate=false,overrides=overrides || $3::jsonb WHERE source_id=$1", [
        row.source_id,
        archive ? "removed" : "disabled",patch,
      ]);
    });
    invalidate();
    return { ok: true };
  }
  // Only archive the reviewed imports. Never follow a duplicate link to its original.
  route("post", "/duplicates/remove", async (req) => {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.length || !ids.every(id => typeof id === "string" && validId(id))
        || new Set(ids).size !== ids.length) throw fail(400, "Selecciona las copias que quieres retirar.");
    await transaction(pool, async (db) => {
      await db.query("SELECT source_id FROM easybroker_items WHERE source_id = ANY($1::text[]) FOR UPDATE", [ids]);
      const items = new Map((await inventory(db)).map(item => [item.id, item]));
      const copies = ids.map(id => items.get(id));
      if (copies.some(item => !item?.sourceAvailable || item.duplicate?.kind !== "code" || item.status === "removed"))
        throw fail(409, "Solo se pueden retirar en grupo las fichas vigentes que coinciden por MLS o código de EasyBroker.");
      for (const item of copies) await hideOwned(db, item, true);
      await db.query(`UPDATE easybroker_items e SET decision='removed',new_candidate=false,
        overrides=e.overrides || c.patch FROM jsonb_to_recordset($1::jsonb) AS c(id text,patch jsonb)
        WHERE e.source_id=c.id`,[JSON.stringify(copies.map(item=>({id:item.id,patch:{_queue:removal(item)}})))]);
    });
    invalidate();
    return { removed: ids.length };
  });
  route("post", "/items/:id/disable", (req) => deactivate(req, false));
  route("post", "/items/:id/restore", async (req) => {
    await transaction(pool, async (db) => {
      const row = await lockItem(db, req.params.id);
      if (row.decision === "pending") return;
      if (row.decision !== "removed") throw fail(409, "Solo se pueden restaurar fichas retiradas.");
      await hideOwned(db, { id: row.source_id, propertyId: row.property_id }, false);
      await db.query("UPDATE easybroker_items SET decision='pending',overrides=overrides-'_queue' WHERE source_id=$1", [row.source_id]);
    });
    invalidate();
    return { ok: true };
  });
  route("delete", "/items/:id", (req) => deactivate(req, true));

  // A draft opened from EasyBroker uses the ordinary listing PUT. Check the
  // provider before taking locks, then authorize only this linked property in
  // the same transaction as the edit. The SQL visibility guard still runs.
  return async function editorPublication(propertyId, body) {
    if (body.isPublic !== true || !["active","featured"].includes(body.status)) return null;
    const {rows:[entry]} = await pool.query(
      `SELECT e.source_id,e.xmin::text AS revision, e.decision,e.source_available
       FROM easybroker_items e JOIN properties p ON p.id=e.property_id
       WHERE e.property_id=$1 AND (e.decision<>'active' OR NOT p.is_public OR p.status NOT IN ('active','featured'))`,
      [propertyId]);
    if (!entry) return null;
    if (entry.decision === "removed" || !entry.source_available)
      throw fail(409,"Esta ficha está retirada o no está publicada en EasyBroker.");
    await checkPublished(entry.source_id, await getKey());
    return async db => {
      await db.query("SELECT pg_advisory_xact_lock(817244911)");
      const locked = await db.query(
        `SELECT source_id FROM easybroker_items WHERE source_id=$1 AND property_id=$2 AND xmin::text=$3
         AND source_available AND decision<>'removed' FOR UPDATE`, [entry.source_id, propertyId, entry.revision]);
      if (!locked.rowCount) throw fail(409,"Cambió la ficha de EasyBroker. Vuelve a revisarla.");
      const item = (await inventory(db)).find(i=>i.id===entry.source_id);
      if (!item || item.duplicate) throw fail(409,"Revisa la posible coincidencia en EasyBroker.");
      await db.query("UPDATE easybroker_items SET decision='active', reviewed_at=COALESCE(reviewed_at,now()), overrides=overrides-'_draftPhotoKeys' WHERE source_id=$1", [entry.source_id]);
    };
  };
}
module.exports = { migration, registerRoutes, assemble };
