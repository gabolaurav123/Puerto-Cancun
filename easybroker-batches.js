"use strict";
const { randomUUID } = require("node:crypto");
const { fail, validId } = require("./easybroker-client");

// Only the last publication report is needed. An expired worker may never
// publish another item in a replacement batch, even after a slow photo download.
const migration = {
  id: "20261218-easybroker-publication",
  description: "Progreso y resultados de la publicación en grupo de EasyBroker",
  async up(db) {
    await db.query(`CREATE TABLE IF NOT EXISTS easybroker_publication (
      singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
      job_id text NOT NULL, running boolean NOT NULL, report jsonb NOT NULL,
      touched_at timestamptz NOT NULL DEFAULT now())`);
  },
};

function registerBatch({pool, route, inventory, publish, syncing}) {
  const fresh = "touched_at > now() - interval '12 minutes'";
  async function status(db = pool) {
    const {rows:[row]} = await db.query(`SELECT job_id, running, report, ${fresh} AS fresh FROM easybroker_publication`);
    if (!row) return null;
    return { ...row.report, id: row.job_id, running: row.running && row.fresh,
      interrupted: row.running && !row.fresh || row.report.processed < row.report.total && !row.running };
  }
  async function assertCurrent(db, job) {
    const lock = await db.query(`SELECT job_id FROM easybroker_publication
      WHERE job_id=$1 AND running AND ${fresh} FOR UPDATE`, [job]);
    if (!lock.rowCount) throw fail(409, "Se detuvo la publicación en grupo.");
  }
  async function save(job, report, running) {
    const result = await pool.query(`UPDATE easybroker_publication SET report=$2, running=$3, touched_at=now()
      WHERE job_id=$1 AND running AND ${fresh}`, [job, report, running]);
    return result.rowCount === 1;
  }
  async function run(job, entries, report) {
    const cache = {};
    // One import at a time bounds both image memory and provider traffic.
    for (const {id, operationKey, revision} of entries) {
      try {
        await publish(id, { operationKey, revision, cache, job });
        report.published++;
      } catch (error) {
        const message = error.constraint === "listing_mls_owner" ? "Ese MLS ya pertenece a otra ficha." :
          error.code === "PCE01" ? "Posible duplicado. Revisa la ficha." :
          error.status && error.status < 500 ? error.message : "No se pudo importar la ficha. Vuelve a intentarlo.";
        report.failures.push({id, message});
      }
      report.processed++;
      if (!await save(job, report, report.processed < entries.length)) return;
    }
  }
  route("get", "/publications", async () => ({batch: await status()}));
  route("post", "/publications", async req => {
    const entries = req.body?.items;
    if (!Array.isArray(entries) || !entries.length ||
        entries.some(e=>typeof e?.id !== "string" || !validId(e.id) || !e.revision) ||
        new Set(entries.map(e=>e.id)).size !== entries.length)
      throw fail(400, "Selecciona fichas distintas de Listas para publicar.");
    const index = new Map((await inventory(pool)).map(item=>[item.id,item]));
    for (const {id,operationKey,revision} of entries) {
      const item = index.get(id);
      if (!item?.readyForPublication || !item.batchRevision || item.batchRevision !== revision)
        throw fail(409, `${id} cambió o ya no está lista para publicar. Revisa la selección.`);
      if (item.propertyId) continue;
      const options = item.operationOptions.filter(o=>!operationKey || o.key === operationKey);
      if (options.length !== 1 || !options[0].compatible)
        throw fail(422, `Elige una operación compatible para ${id}.`);
    }
    if (syncing()) throw fail(409, "Espera a que termine la sincronización de EasyBroker.");
    const job = randomUUID();
    const report = { total: entries.length, processed: 0, published: 0, failures: [] };
    const claimed = await pool.query(`INSERT INTO easybroker_publication(job_id, running, report) VALUES ($1,true,$2)
      ON CONFLICT (singleton) DO UPDATE SET job_id=$1, running=true, report=$2, touched_at=now()
      WHERE NOT easybroker_publication.running OR NOT (easybroker_publication.${fresh})`, [job,report]);
    if (!claimed.rowCount) throw fail(409, "Ya hay una publicación en curso. Consulta su progreso.");
    void run(job, entries, report).catch(()=>save(job,report,false).catch(()=>{}));
    return {batch: {...report, id:job, running:true}};
  });
  return { status, assertCurrent };
}
module.exports = { migration, registerBatch };
