"use strict";

const {fail, validId, norm} = require("./easybroker-client");

function validPin(lat, lng) {
  return lat != null && lng != null && String(lat).trim() !== "" && String(lng).trim() !== "" &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (+lat !== 0 || +lng !== 0);
}

// The editable draft is authoritative after it exists. A source photo count
// can't substitute for a gallery that hasn't finished transferring.
function missingFields(record, detail, local) {
  const issues = [];
  if (!(local ? local.title_es : record.title)?.trim()) issues.push("title");
  if (!(local ? local.type : record.type)?.trim()) issues.push("type");
  if (!(local ? local.zone : record.location)?.trim()) issues.push("zone");
  if (!(local ? local.excerpt : record.descriptionPreview)?.trim()) issues.push("description");
  if (local ? !local.photo_count : !record.photoCount || record.selectionChanged || record.detailError)
    issues.push("photos");
  if (local ? !["sale","rent"].includes(local.operation) || (!local.catalog_data?.priceOnRequest && !(local.price_amount > 0)) :
    !record.operationOptions?.some(o=>o.compatible)) issues.push("offer");
  const pin = local || detail;
  if ((local ? local.location_precision : detail.locationPrecision) !== "exact" || !validPin(pin.latitude,pin.longitude))
    issues.push("map");
  return issues;
}

const fields = {
  title:"título",type:"tipo",zone:"zona",description:"descripción",
  photos:"fotografías",offer:"operación y precio",map:"ubicación exacta",
};
const checkText = (text,limit) => {
  if (typeof text !== "string" || !text.trim() || text.length>limit) throw fail(422,"Revisa los datos de la clasificación.");
  return text.trim();
};

// Apply reviewed, private corrections with the same validation as the single
// listing editor. Prices, MLS codes, photo selections and coordinates are not
// writable here. A linked property must go through its own editor.
const editorialFields = new Set(["title","description","location","beds","baths","parking","lot","area"]);
async function applyDecisions(db, decisions, inventory, {bulk=false,reviewPatch}={}) {
  if (!Array.isArray(decisions) || !decisions.length || decisions.length>500 ||
      decisions.some(d=>!d || typeof d.id!=="string" || !validId(d.id) ||
        !["ready","review",...(bulk?["removed"]:[])].includes(d.state)) ||
      new Set(decisions.map(d=>d.id)).size!==decisions.length) throw fail(400,"Revisa las fichas de la selección.");
  // Serialize saves with sync, publication and edits in the regular editor.
  await db.query("LOCK TABLE properties IN SHARE MODE");
  await db.query("SELECT source_id FROM easybroker_items WHERE source_id=ANY($1::text[]) FOR UPDATE",[decisions.map(d=>d.id)]);
  const all = await inventory(db,true);
  const byId = new Map(all.items.map(i=>[i.id,i]));
  const local = new Map(all.inventory.map(i=>[i.id,i]));
  const changes = [];
  for (const d of decisions) {
    const item = byId.get(d.id);
    const own = local.get(item?.propertyId);
    if (!item || item.revision!==d.revision || ["removed","active"].includes(item.status) ||
        (item.propertyId && (!own || own.public || own.revision!==d.localRevision)))
      throw fail(409,`${d.id} cambió o ya no está disponible. Actualiza la comparativa.`);
    const queue = {state:d.state, note:d.note ? checkText(d.note,320) : ""};
    const patch = {_queue:queue};
    if (d.fields !== undefined) {
      if (!bulk || own || d.state==="removed" || !item.review || d.distinctTitle ||
          !d.fields || typeof d.fields!=="object" || Array.isArray(d.fields) ||
          Object.keys(d.fields).some(key=>!editorialFields.has(key)))
        throw fail(422,"Solo puedes completar datos editoriales de fichas privadas en revisión sin vincular.");
      Object.assign(patch,reviewPatch(d.fields,item,false));
    }
    if (d.state==="removed") {
      const ref = local.get(d.reference);
      if (!ref || ref.revision!==d.referenceRevision || !ref.public || ref.status!=="active" && ref.status!=="featured" ||
        ref.section!=="properties" || ref.id===item.propertyId || !queue.note)
        throw fail(409,`${d.id} necesita una ficha publicada de referencia vigente.`);
      queue.reference = ref.id;
      queue.mls = ref.mls;
    }
    if (bulk && d.distinctTitle) {
      if (own || item.duplicate?.kind!=="title" || item.duplicate.id!==d.match || !queue.note)
        throw fail(409,`${d.id} requiere volver a comparar las fichas.`);
      patch.title = checkText(d.distinctTitle,300);
      if (norm(patch.title)===norm(item.title)) throw fail(422,"Distingue la unidad en el título.");
      patch._distinctTitle = {original:item.sourceTitle,location:item.sourceLocation,title:patch.title};
    }
    if (bulk && d.building) {
      const building = local.get(d.building);
      if (!building?.public || building.section!=="developments" || building.revision!==d.buildingRevision ||
          item.precision!=="exact" || own || !norm(item.title+" "+item.description).includes(norm(checkText(d.name,90))) ||
          norm(d.name).length<4 || !norm(building.title).includes(norm(d.name)))
        throw fail(409,`${d.id} necesita confirmar el edificio y el permiso de ubicación.`);
      const verified = require("./verified-development-location-data").find(v=>v.id===building.id &&
        norm(v.title)===norm(building.title));
      // A named condominium footprint identifies the complex only. Never use
      // it for a lot, house, a hidden pin, or a general neighborhood.
      const condominium = d.scope==="condominium";
      if (condominium && !(verified?.kind==="complex" && verified.coordinateMethod==="named-footprint-center" &&
          norm(item.type)==="departamento" && norm(d.name).split(" ")[0]===norm(verified.title).split(" ")[0] &&
          queue.note && !item.duplicate))
        throw fail(422,"La ubicación debe corresponder al condominio identificado.");
      const point = condominium ? verified : building.precision==="exact" ? building : verified?.kind==="building" ? verified : null;
      if (!point || !validPin(point.latitude,point.longitude)) throw fail(422,"Falta la ubicación verificada del edificio.");
      patch._building = {id:building.id,name:d.name,latitude:+point.latitude,longitude:+point.longitude,
        address:condominium ? [building.title,point.address].filter(Boolean).join(", ") : point.address||"",
        scope:condominium ? "condominium" : "building",sourceTitle:item.sourceTitle,sourceLocation:item.sourceLocation};
    }
    changes.push({id:d.id,patch,decision:d.state==="removed"?"removed":"pending"});
  }
  // Retirar solo clasifica la copia. No se borra la ficha ni se modifica el original.
  await db.query(`UPDATE easybroker_items e SET decision=c.decision, reviewed_at=now(),new_candidate=false,
    overrides=e.overrides || c.patch FROM jsonb_to_recordset($1::jsonb) AS c(id text,decision text,patch jsonb)
    WHERE e.source_id=c.id`,[JSON.stringify(changes)]);
  const after = new Map((await inventory(db)).map(i=>[i.id,i]));
  for (const d of decisions) {
    const item = after.get(d.id);
    if (d.state==="ready" && !item.readyForPublication) {
      const reason = item.duplicate ? "posible duplicado" : item.missingFields.map(f=>fields[f]).join(", ");
      throw fail(409,`${d.id} · Revisa ${reason || "la ficha"} antes de pasarla a Listas para publicar.`);
    }
  }
  return {updated:changes.length};
}

module.exports = {missingFields,applyDecisions};
