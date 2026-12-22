"use strict";
const directory = require("./portal-directory");
const KEY = "portal_directory";

async function readStored(client) {
  const result = await client.query("SELECT value FROM app_settings WHERE key = $1", [KEY]);
  return result.rows[0]?.value || null;
}
async function readRecords(client) {
  const result = await client.query(`SELECT p.id, p.title_es AS "titleEs", COALESCE(NULLIF(p.title_en,''),p.title_es) AS "titleEn",
    p.type,p.publication_section AS "publicationSection",p.state,p.city,p.zone,p.neighborhood,p.address,p.latitude,p.longitude,p.location_precision AS "locationPrecision",p.mls,p.featured,p.is_public AS "isPublic",p.status,
    p.catalog_data AS "catalogData",p.parent_development_id AS "developmentId", jsonb_build_object('id',d.id) AS "developmentData",
    CASE WHEN p.image IS NOT NULL OR jsonb_array_length(COALESCE(p.images,'[]'::jsonb))>0 THEN '/media/properties/' || p.id || '/0' ELSE '' END AS image
    FROM properties p LEFT JOIN developments d ON d.property_id=p.id ORDER BY p.featured DESC,p.updated_at DESC,p.id`);
  return result.rows;
}
function adminPayload(stored, records) {
  const config = directory.materialize(stored, records);
  return {config, records, effective:directory.adminAssignments(config, records)};
}
function registerPortalDirectory({app, pool, query, requireRole, getPublicProperties, publicSnapshot, invalidate}) {
  app.get("/api/portal-directory", async (_req,res,next) => {
    try {
      const properties = await getPublicProperties();
      const result = publicSnapshot() || directory.publicDirectory(await readStored({query}), properties);
      res.set("Cache-Control","no-cache").json({directory:result});
    } catch (error) { next(error); }
  });
  app.get("/api/admin/portal-directory", requireRole("admin"), async (_req,res,next) => {
    try {
      const [stored,records] = await Promise.all([readStored({query}),readRecords({query})]);
      res.json(adminPayload(stored,records));
    } catch (error) { next(error); }
  });
  app.put("/api/admin/portal-directory", requireRole("admin"), async (req,res,next) => {
    let client;
    try {
      client = await pool.connect();
      await client.query("BEGIN");
      // Serializes first creation too, without locking any inventory or unrelated setting.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))",[KEY]);
      const stored = await readStored(client), revision = stored?.revision || 0;
      if (req.body?.revision !== revision) throw Object.assign(new Error("Otra persona actualizó el directorio. Recarga para revisar los cambios."),{status:409});
      const records = await readRecords(client);
      const value = {...directory.validate(req.body,records,directory.materialize(stored,records)),revision:revision+1};
      await client.query(`INSERT INTO app_settings (key,value,updated_by) VALUES ($1,$2::jsonb,$3)
        ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_by=EXCLUDED.updated_by,updated_at=NOW()`,[KEY,JSON.stringify(value),req.session.user.id]);
      await client.query("COMMIT");
      invalidate(); res.json(adminPayload(value,records));
    } catch (error) {
      if (client) await client.query("ROLLBACK").catch(() => {});
      next(error);
    } finally { client?.release(); }
  });
}
// Apply an intentional editor change to a pre-existing directory override in
// the same transaction. Preserve hidden blocks, evidence and unrelated edits.
async function reconcileListing(client, property, userId, previous, explicit) {
  if (property.publicationSection !== "properties") return;
  const areaId = property.catalogData?.locationId || "";
  const changed = previous && (areaId !== (previous.catalog_data?.locationId || "") ||
    (property.developmentId || "") !== (previous.parent_development_id || ""));
  if (!explicit && !changed && (previous || !property.developmentId)) return;
  await client.query("SELECT pg_advisory_xact_lock(hashtext($1))",[KEY]);
  const stored = await readStored(client);
  const override = stored?.assignments?.[property.id];
  let parentId = "";
  if (property.developmentId) {
    const records = await readRecords(client);
    const master=records.find(row=>row.publicationSection === "developments" && row.developmentData?.id === property.developmentId);
    if (!master) throw Object.assign(new Error("El desarrollo seleccionado ya no está disponible."),{status:409});
    parentId = master.id;
    const effective=directory.adminAssignments(stored || directory.initialConfig(),records)[parentId];
    if (effective?.areaId && areaId && effective.areaId !== areaId)
      throw Object.assign(new Error("El desarrollo pertenece a otra zona. Actualiza la selección."),{status:409});
    if (effective?.areaId) property.catalogData.locationId=effective.areaId;
  }
  if (!override) return;
  const zone = property.catalogData.locationId;
  const next = {...override, areaId:zone,subareaId:zone===override.areaId ? override.subareaId || "" : ""};
  if (Object.hasOwn(override,"developmentId")) next.developmentId=parentId;
  stored.assignments[property.id]=next;
  stored.revision=(stored.revision || 0)+1;
  await client.query("UPDATE app_settings SET value=$2::jsonb,updated_by=$3,updated_at=now() WHERE key=$1",[KEY,JSON.stringify(stored),userId]);
}
module.exports = {readStored,registerPortalDirectory,reconcileListing};
