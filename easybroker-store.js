"use strict";
const {
  norm,
  code,
  apiGet,
  readPages,
  summaryOf,
  listingInput,
  importPhotos,
  findDuplicate,
  encrypt,
  decrypt,
  fail,
  validId,
} = require("./easybroker-client");

const { priceOf } = require("./inventory-contract");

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

function assemble(rows, locals) {
  const owners = new Set(rows.map((row) => row.property_id).filter(Boolean));
  const inventory = locals
    .filter((p) => !owners.has(p.id) && p.status !== "archived")
    .map((p) => ({ id: p.id, title: p.title_es, mls: p.mls, places: [p.zone, p.neighborhood] }));
  const byCode = new Map();
  const byTitle = new Map();
  function index(item) {
    for (const id of [item.mls, item.internalId, item.sourceId].filter(Boolean)) byCode.set(code(id), item);
    const title = norm(item.title);
    if (!byTitle.has(title)) byTitle.set(title, []);
    byTitle.get(title).push(item);
  }
  function match(item) {
    const candidates = [
      byCode.get(code(item.id)),
      byCode.get(code(item.internalId)),
      ...(byTitle.get(norm(item.title)) || []),
    ].filter(Boolean);
    return findDuplicate(item, candidates);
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
    (a, b) => publicationPriority(b) - publicationPriority(a) || a.source_id.localeCompare(b.source_id)
  );
  const items = [];
  for (const row of sorted) {
    const own = linked.get(row.property_id);
    const source = row.summary;
    const record = {
      ...source,
      id: row.source_id,
      title: row.overrides?.title ?? source.title,
      location: row.overrides?.location ?? source.location,
    };
    const effective = own
      ? { ...record, internalId: own.mls, title: own.title_es, location: own.zone }
      : record;
    const duplicate = match(source) || match(record) || match(effective);
    const published = own?.is_public && ["active", "featured"].includes(own.status);
    let status = row.decision;
    if (status !== "removed" && duplicate && status !== "disabled") status = "duplicate";
    else if (status === "active" && (!row.source_available || !published)) status = "disabled";
    if (row.source_available && !duplicate && !["removed", "disabled"].includes(status)) {
      for (const candidate of [source, record, effective]) {
        index({
          id: own?.id || row.source_id,
          title: candidate.title,
          sourceId: row.source_id,
          internalId: candidate.internalId,
          places: [candidate.location, own?.neighborhood],
        });
      }
    }
    const localPrice = own && priceOf(own);
    items.push({
      ...record,
      ...(own && {
        type: own.type,
        operation: own.operation,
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
      status,
      sourceAvailable: row.source_available,
      duplicate,
    });
  }
  return items;
}

async function inventory(db) {
  const listings = await db.query(
    "SELECT source_id, summary, overrides, decision, source_available, property_id FROM easybroker_items"
  );
  if (!listings.rows.length) return [];
  const locals = await db.query(
    "SELECT id,title_es,type,zone,neighborhood,mls,status,is_public,price_amount,price_currency,price_unit,price_usd,price_mxn,operation,catalog_data FROM properties WHERE publication_section='properties'"
  );
  return assemble(listings.rows, locals.rows);
}
async function transaction(pool, callback) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    await db.query("SELECT pg_advisory_xact_lock(817244911)");
    const result = await callback(db);
    await db.query("COMMIT");
    return result;
  } catch (e) {
    await db.query("ROLLBACK").catch(() => {});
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

function registerRoutes(
  app,
  { pool, requireRole, invalidate, createListing, env = process.env, fetcher = fetch }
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
      (await db.query("SELECT encrypted_key,last_sync_at FROM easybroker_connection WHERE singleton=true"))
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
    const row = (await db.query("SELECT * FROM easybroker_items WHERE source_id=$1 FOR UPDATE", [id]))
      .rows[0];
    if (!row) throw fail(404, "Propiedad de EasyBroker no encontrada.");
    return row;
  }
  route("get", "", async () => {
    const row = await config();
    return {
      configured: !!(envKey() || row.encrypted_key),
      configurationSource: envKey() ? "environment" : row.encrypted_key ? "panel" : "none",
      lastSyncAt: row.last_sync_at || null,
      items: await inventory(pool),
    };
  });
  route("put", "/config", async (req) => {
    if (envKey()) throw fail(409, "La conexión está configurada en el entorno del servidor.");
    const key = cleanKey(req.body?.apiKey);
    if (!key || key.length > 1024 || /\s/.test(key))
      throw fail(400, "Introduce una clave válida de EasyBroker.");
    const sealed = encrypt(key, secret());
    await apiGet("properties?limit=1&page=1", key, fetcher);
    await transaction(pool, (db) =>
      db.query("UPDATE easybroker_connection SET encrypted_key=$1 WHERE singleton=true", [sealed])
    );
    return { ok: true };
  });
  let syncing = false;
  async function syncInventory() {
    const key = await getKey();
    // On partial failures discard the entire feed; a failed page must never
    // be interpreted as a property being withdrawn.
    const start = new Date();
    const listings = await readPages("properties", key, fetcher);
    const statuses = await readPages("listing_statuses", key, fetcher);
    const existing = await pool.query("SELECT source_id,summary FROM easybroker_items");
    const previous = new Map(existing.rows.map((row) => [row.source_id, row.summary]));
    const records = Array.from(listings, ([id, raw]) => ({
      source_id: id,
      summary: summaryOf(raw),
      available: statuses.get(id)?.status === "published",
    }));
    // The index omits the agency's internal MLS. Hydrate changed summaries so
    // duplicates appear in the review tab before anyone attempts activation.
    const changed = [];
    for (const record of records) {
      const previousSummary = previous.get(record.source_id);
      if (
        previousSummary?.detailsChecked &&
        record.summary.updatedAt &&
        previousSummary.updatedAt === record.summary.updatedAt
      ) {
        record.summary.internalId = previousSummary.internalId;
        record.summary.detailsChecked = true;
      } else changed.push(record);
    }
    for (let index = 0; index < changed.length; index += 4) {
      const started = Date.now();
      await Promise.all(
        changed.slice(index, index + 4).map(async (record) => {
          const detail = await apiGet("properties/" + encodeURIComponent(record.source_id), key, fetcher);
          if (detail.public_id !== record.source_id)
            throw fail(502, "La respuesta de EasyBroker no corresponde a la ficha solicitada.");
          record.summary.internalId = String(detail.internal_id || "")
            .trim()
            .slice(0, 90);
          record.summary.detailsChecked = true;
        })
      );
      if (index + 4 < changed.length)
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, 300 - (Date.now() - started))));
    }
    await transaction(pool, async (db) => {
      const stored = await config(db);
      if (stored.last_sync_at && new Date(stored.last_sync_at) > start)
        throw fail(409, "Ya terminó otra sincronización más reciente.");
      await db.query("UPDATE easybroker_items SET source_available=false WHERE source_available");
      await db.query(
        `INSERT INTO easybroker_items(source_id,summary,source_available)
        SELECT source_id,summary,available FROM jsonb_to_recordset($1) AS r(source_id text,summary jsonb,available boolean)
        ON CONFLICT(source_id) DO UPDATE SET summary=EXCLUDED.summary, source_available=EXCLUDED.source_available`,
        [JSON.stringify(records)]
      );
      for (const item of await inventory(db)) {
        if (item.propertyId && (!item.sourceAvailable || item.duplicate) && item.status !== "removed") {
          await hideOwned(db, item, false);
          // A withdrawn record requires an explicit decision to publish again.
          await db.query(
            "UPDATE easybroker_items SET decision='pending' WHERE source_id=$1 AND decision='active'",
            [item.id]
          );
        }
      }
      await db.query("UPDATE easybroker_connection SET last_sync_at=now() WHERE singleton=true");
    });
    invalidate();
    return { synced: records.length };
  }
  route("post", "/sync", async () => {
    if (syncing) throw fail(409, "Ya hay una sincronización en curso.");
    syncing = true;
    try {
      return await syncInventory();
    } finally {
      syncing = false;
    }
  });
  route("patch", "/items/:id", async (req) => {
    const patch = {};
    for (const key of ["title", "location"])
      if (typeof req.body?.[key] === "string") patch[key] = req.body[key].trim().slice(0, 300);
    if (!Object.keys(patch).length || patch.title === "")
      throw fail(400, "Introduce un título o ubicación válidos.");
    await transaction(pool, async (db) => {
      const row = await lockItem(db, req.params.id);
      if (row.decision === "removed") throw fail(409, "Restaura la ficha antes de editar.");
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
  route("post", "/items/:id/activate", async (req) => {
    const id = req.params.id;
    if (!validId(id)) throw fail(400, "ID de EasyBroker inválido.");
    const original = (await pool.query("SELECT * FROM easybroker_items WHERE source_id=$1", [id])).rows[0];
    if (!original) throw fail(404, "Sincroniza el inventario antes de activar la propiedad.");
    function assertAvailable(row) {
      if (row.decision === "removed" || !row.source_available)
        throw fail(409, "La ficha está retirada o no está publicada en EasyBroker.");
    }
    assertAvailable(original);
    let detail, photos;
    if (!original.property_id) {
      detail = await apiGet("properties/" + encodeURIComponent(id), await getKey(), fetcher);
      if (detail.public_id !== id) throw fail(502, "EasyBroker devolvió otra ficha.");
      const details = summaryOf(detail);
      // Persist the provider's internal MLS even when it reveals a duplicate
      // that could not be identified from the lightweight listing endpoint.
      await transaction(pool, (db) =>
        db.query("UPDATE easybroker_items SET summary=summary || $2::jsonb WHERE source_id=$1", [
          id,
          JSON.stringify(details),
        ])
      );
      if ((await inventory(pool)).find((i) => i.id === id)?.duplicate)
        throw fail(409, "Esta propiedad ya existe en el inventario.");
      listingInput(detail, original.overrides, [], req.body?.operationKey);
      photos = await importPhotos(detail, fetcher);
    }
    await transaction(pool, async (db) => {
      const row = await lockItem(db, id);
      assertAvailable(row);
      // Serialize against edits to the inventory as well as parallel imports.
      await db.query("LOCK TABLE properties IN SHARE ROW EXCLUSIVE MODE");
      const item = (await inventory(db)).find((i) => i.id === id);
      if (item.duplicate) throw fail(409, "Esta propiedad ya existe en el inventario.");
      await db.query("UPDATE easybroker_items SET decision='active' WHERE source_id=$1", [id]);
      let propertyId = row.property_id;
      if (!propertyId) {
        propertyId = await createListing(
          db,
          listingInput(detail, row.overrides, photos, req.body?.operationKey),
          id
        );
        await db.query("UPDATE easybroker_items SET overrides=overrides || $2::jsonb WHERE source_id=$1", [
          id,
          JSON.stringify({ _sourceRevision: detail.updated_at || row.summary.updatedAt }),
        ]);
      } else {
        const activated = await db.query(
          `UPDATE properties SET status='active',is_public=true,archived_at=NULL,
          published_at=COALESCE(published_at,now()),updated_at=now() WHERE id=$1 AND idempotency_key=$2 RETURNING id`,
          [propertyId, "easybroker:" + id]
        );
        if (!activated.rowCount) throw fail(409, "La ficha vinculada ya no pertenece a esta importación.");
      }
      await db.query("UPDATE easybroker_items SET property_id=$2,decision='active' WHERE source_id=$1", [
        id,
        propertyId,
      ]);
    });
    invalidate();
    return { ok: true };
  });
  async function deactivate(req, archive) {
    await transaction(pool, async (db) => {
      const row = await lockItem(db, req.params.id);
      await hideOwned(db, { id: row.source_id, propertyId: row.property_id }, archive);
      await db.query("UPDATE easybroker_items SET decision=$2 WHERE source_id=$1", [
        row.source_id,
        archive ? "removed" : "disabled",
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
      if (copies.some(item => !item?.duplicate || item.status === "removed"))
        throw fail(409, "Las coincidencias cambiaron. Vuelve a revisar los duplicados.");
      for (const item of copies) await hideOwned(db, item, true);
      await db.query("UPDATE easybroker_items SET decision='removed' WHERE source_id = ANY($1::text[])", [ids]);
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
      await db.query("UPDATE easybroker_items SET decision='pending' WHERE source_id=$1", [row.source_id]);
    });
    invalidate();
    return { ok: true };
  });
  route("delete", "/items/:id", (req) => deactivate(req, true));
}
module.exports = { migration, registerRoutes, assemble };
