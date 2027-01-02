"use strict";
const {randomUUID,createHash} = require("node:crypto");
const curated = require("./data/gallery.json");
const groups = {hotel:["Zona Hotelera","Hotel Zone"],puerto:["Puerto Cancún","Puerto Cancún"],city:["Cancún","Cancún"],nearby:["Fuera de Cancún","Beyond Cancún"]};
const operations = {buy:["Compra","Buy"],sell:["Venta","Sell"],rent:["Renta","Rent"],invest:["Inversión","Invest"]};
const types = {Casa:["Casa","House"],Departamento:["Departamento","Apartment"],Terreno:["Terreno","Land"],Oficina:["Oficina","Office"],Local:["Local","Retail space"],Otro:["Otro","Other"]};
const messages = [
  ["¿Quieres anunciarte con nosotros? Es rápido y puedes hacerlo desde tu celular.","Want to list with us? It only takes a few minutes on your phone."],
  ["Vende tu propiedad en pocas semanas. Los honorarios notariales y gastos catastrales van por nuestra cuenta.","Sell your property in a matter of weeks. We cover notary and cadastral fees."],
  ["Te ayudamos a encontrar la mejor opción y te reembolsamos los gastos de viaje si compras con nosotros.","We help you find the right property and reimburse your travel expenses when you buy with us."],
  ["Te asesoramos sin costo en temas notariales, fideicomisos y definición de plusvalía.","Get free guidance on notarial matters, trusts and property appreciation."],
  ["Contamos con los honorarios por venta más bajos del mercado, totalmente deducibles fiscalmente.","We offer the lowest sales fees on the market, fully tax deductible."],
  ["Nuestro equipo cuenta con certificación y licencia inmobiliaria.","Our team is certified and licensed in real estate."]
];
async function schema(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS portal_entries (
      id uuid PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('promo','request','review','referral')),
      status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','live','hidden')),
      body jsonb NOT NULL, contact text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz, expires_at timestamptz,
      edition date UNIQUE, reviewed_by text, reviewed_at timestamptz
    );
    CREATE INDEX IF NOT EXISTS portal_active ON portal_entries(kind, status, published_at DESC);
    CREATE TABLE IF NOT EXISTS portal_media (
      id uuid PRIMARY KEY, category text NOT NULL, es text NOT NULL, en text NOT NULL,
      bytes bytea NOT NULL, visible boolean NOT NULL DEFAULT true, created_at timestamptz DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS portal_settings (name text PRIMARY KEY, data jsonb NOT NULL)`);
  // Installation never overrides an editor's decision to show or hide a mark.
  for (const [id,category,label,file] of [
    ["82df9b32-9387-471d-820d-82939c1abc31","ampi","AMPI Cancún","ampi-cancun.webp"],
    ["e64d397a-19ea-4e00-9b93-641f631c97e0","realtor","REALTOR®","realtor.webp"]
  ]) {
    const bytes = await require("node:fs/promises").readFile(require("node:path").join(__dirname,"data",file));
    await db.query(`WITH first_use AS (
      INSERT INTO portal_settings(name,data) VALUES('footer-2027-'||$2,'true'::jsonb)
      ON CONFLICT(name) DO NOTHING RETURNING name
    ) INSERT INTO portal_media(id,category,es,en,bytes,visible)
      SELECT $1::uuid,$2,$3,$3,$4,true FROM first_use
      WHERE NOT EXISTS (SELECT 1 FROM portal_media WHERE category=$2 AND id<>$1)
      ON CONFLICT(id) DO UPDATE SET visible=true`,[id,category,label,bytes]);
  }
}
const slug = s => String(s).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,70).replace(/^-|-$/g,"");
const safe = s => typeof s==="string"?s.trim().replace(/[\x00-\x1f]/g," ").replace(/\s+/g," "):"";
function validate(b) {
  const text = safe(b.text), contact = safe(b.contact), name = safe(b.name);
  const kind = b.kind, lang = b.lang === "en" ? "en" : "es";
  if (!["request","review","referral"].includes(kind) || b.permission !== "yes" || b.website ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) || contact.length>180 || !text || text.length>600 || name.length>60) return;
  const body = {text,lang,name};
  if (kind === "request") {
    const zone = safe(b.zone), budget = Number(b.budget);
    if (!zone || zone.length>100 || typeof b.operation!=="string" || typeof b.type!=="string" ||
      !["string","number"].includes(typeof b.budget) || !Object.hasOwn(operations,b.operation) || !Object.hasOwn(types,b.type) ||
      !["MXN","USD"].includes(b.currency) || !Number.isFinite(budget) || budget<=0 || budget>1e12 || !/^\d+(\.\d{1,2})?$/.test(b.budget)) return;
    Object.assign(body,{zone,budget,operation:b.operation,type:b.type,currency:b.currency});
  } else if (!name) return;
  // Only the consented display name and review are public. Requests are anonymous.
  return {kind,contact,body};
}
function curatedViews(records) {
  const byId = new Map(records.map(x=>[x.id,x]));
  const views = curated.flatMap(({id,i,src,category,es,en})=>{
    const row = byId.get(id);
    if (!row || row.portalHiddenBlocks?.includes("gallery") || !row.isPublic || row.images?.[i]!==src || row.publicationSection==="external") return [];
    return [{id:createHash("sha256").update(src).digest("hex").slice(0,16),src,category,es,en,property:id}];
  });
  for (const [category,file,es,en] of [
    ["city","avenida-tulum","Avenida Tulum, en el centro de Cancún","Avenida Tulum in downtown Cancún"],
    ["hotel","kukulcan","Bulevar Kukulcán, Zona Hotelera","Kukulcán Boulevard in the Hotel Zone"],
    ["nearby","aeropuerto","Aeropuerto Internacional de Cancún","Cancún International Airport"],
    ["hotel","cancun-aerea","Vista aérea de Cancún","Aerial view of Cancún"]
  ]) views.push({category,id:file,src:`/assets/blog-${file}.webp`,es,en});
  views.push({category:"puerto",id:"marina-2021",src:"/assets/marina-puerto-cancun-2021.webp",es:"Entrada a Marina Puerto Cancún",en:"Entrance to Marina Puerto Cancún"});
  views.push({category:"hotel",id:"la-isla-2019",src:"/assets/plaza-la-isla-cancun.webp",es:"Bulevar Kukulcán junto a La Isla",en:"Kukulcán Boulevard by La Isla"});
  views.push({category:"nearby",id:"cenote-2015",src:"/assets/gran-cenote.webp",es:"Agua cristalina del Gran Cenote en Tulum",en:"Clear waters at Gran Cenote in Tulum"});
  views.push({category:"nearby",id:"xcaret-2016",src:"/assets/playa-xcaret.webp",es:"Playa y palmeras en el parque Xcaret",en:"Beach and palm trees at Xcaret Park"});
  return views;
}
function combinedMedia(rows,records,admin=false) {
  const hidden = new Set(rows.filter(x=>x.category==="excluded").map(x=>x.es));
  const assets = rows.filter(x=>x.category!=="excluded").map(x=>({...x,src:admin && !x.visible ?
    `/api/admin/community/media/${x.id}` : `/media/portal/${x.id}/${slug(x.es)}.webp`}));
  const photos = curatedViews(records).map(x=>({...x,visible:!hidden.has(x.id)}));
  return [...assets,...photos].filter(x=>admin||x.visible);
}
async function media(query, records, admin=false) {
  const {rows} = await query("SELECT id,category,es,en,visible FROM portal_media ORDER BY created_at DESC");
  return combinedMedia(rows,records,admin);
}
const validEntry = "status='live' AND published_at<=now() AND (expires_at IS NULL OR expires_at>now())";
async function published(query, reviews) {
  const {rows} = await query(`SELECT kind,body,created_at,published_at,expires_at FROM portal_entries WHERE ${validEntry}
    AND ${reviews?"kind='review'":"kind IN ('promo','request')"} ORDER BY published_at DESC ${reviews?"LIMIT 20":""}`);
  return rows;
}
async function moderate(query,id,visible,actor,translation) {
  return query(`UPDATE portal_entries SET status=CASE WHEN $2 THEN 'live' ELSE 'hidden' END,
    reviewed_by=$3,reviewed_at=now(),body=CASE WHEN $4::text<>'' THEN jsonb_set(body,'{translation}',to_jsonb($4::text)) ELSE body END,
    published_at=CASE WHEN $2 THEN coalesce(published_at,now()) ELSE published_at END,
    expires_at=CASE WHEN $2 AND kind='request' THEN coalesce(expires_at,now()+interval '90 days') ELSE expires_at END
    WHERE id=$1 AND (NOT $2 OR (kind IN ('request','review') AND (expires_at IS NULL OR expires_at>now())))
      RETURNING id`,[id,visible,String(actor),safe(translation).slice(0,900)]);
}
async function dailyPromo(query,getProperties,generate) {
  // One edition per local calendar day across replicas.
  await query("UPDATE portal_entries SET status='hidden' WHERE status='live' AND expires_at<=now()");
  const day = (await query(`SELECT (now() AT TIME ZONE 'America/Cancun')::date::text AS day
    WHERE NOT EXISTS (SELECT FROM portal_entries WHERE edition=(now() AT TIME ZONE 'America/Cancun')::date)`)).rows[0]?.day;
  if (!day) return;
  const records = (await getProperties()).filter(x=>x.isPublic && x.publicationSection==="properties" && x.zone && x.price>0 && (!x.priceUnit||x.priceUnit==="total") && !x.catalogData?.priceOnRequest && !x.portalHiddenBlocks?.includes("location") && ["MXN","USD"].includes(x.currency) && Object.hasOwn(types,x.type) && ["rent","sale"].includes(x.operation));
  if (!records.length) return;
  const body = await generate(day,records);
  if (!body) return;
  // In one statement, reserve the new slot and retire any overflow. The
  // snapshot used by the UPDATE contains the previous editions only.
  await query(`WITH added AS (
      INSERT INTO portal_entries(id,kind,status,body,edition,published_at,expires_at)
      VALUES($1,'promo','live',$2,$3,now(),now()+interval '30 days')
      ON CONFLICT(edition) DO NOTHING RETURNING id)
    UPDATE portal_entries SET status='hidden' WHERE EXISTS(SELECT FROM added) AND id IN
    (SELECT id FROM portal_entries WHERE kind='promo' AND status='live' ORDER BY edition DESC OFFSET 19)`,
    [randomUUID(),body,day]);
}
module.exports={schema,groups,operations,types,messages,slug,safe,validate,media,curatedViews,combinedMedia,published,moderate,dailyPromo};
