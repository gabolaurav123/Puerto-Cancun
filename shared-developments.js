"use strict";

const {createHash} = require("node:crypto");
const {entityOf, isPublic} = require("./inventory-contract");
const details = require("./public-listing-details");
const {stripBrand} = require("./pdf-property-sheet");
const {satelliteUrl,locationZoom} = require("./catalog-map");
const {escapeHtml, renderExternalPropertyShareHtml} = require("./external-property-utils");

// Public projects have a stable, brand-free path independent of the link, address or MLS of any unit.
const projectKey = id => createHash("sha256").update(id).digest("base64url").slice(0,16);
const visible = p => entityOf(p)==="developments" && isPublic(p) && ["active","featured"].includes(p.status);
const projectTitle = p => stripBrand(p.titleEs || p.titleEn).replace(/\s*\(original\)$/i,"");
const hidden = (row, block) => row.portalHiddenBlocks?.includes(block);
const gallery = row => hidden(row,"gallery") ? [] : details.safePublicImages(row);
const url = (base,path) => new URL(path, base).href;
function developmentLinks(property, records, {neutral,siteUrl,shareOrigin,external=false}) {
  const base = neutral ? shareOrigin : siteUrl;
  const all = url(base,neutral ? "/d" : "/propiedades/desarrollos-cancun");
  // External records use the public project ID, never a name or a location guess.
  const isProject = !external && entityOf(property)==="developments";
  const parent = external ? records.find(p=>p.id===property.developmentId && visible(p))
    : isProject ? records.find(p=>p.id===property.id && visible(p))
    : details.linkedPublicDevelopment(property,records);
  const result = {all};
  if (parent) {
    result.name = projectTitle(parent);
    result.url = url(base,neutral ? "/d/"+projectKey(parent.id) : details.propertyPath(parent));
    result.isProject = isProject;
  }
  // Only the public development's location may leave the external inventory.
  const pointSource = parent || (!external && records.find(p=>p.id===property.id));
  if (pointSource && !hidden(pointSource,"location") && !hidden(property,"location") && property.locationPrecision!=="hidden") {
    const spot = details.resolvePublicLocation(pointSource,{properties:records});
    if (spot.precision==="exact") {
      result.satellite=satelliteUrl({lat:spot.latitude,lng:spot.longitude},locationZoom(spot.locationScope));
      if (external) result.mapHtml = details.renderPublicLocationSection(parent);
    }
  }
  return result;
}

function projectView(project, records) {
  const key = projectKey(project.id);
  const sources = gallery(project);
  const images = sources.map((_,i)=>`/d/${key}/foto/${i}`);
  const location = details.resolvePublicLocation(project);
  const place = location.compact || [project.zone,project.city].filter(Boolean).join(", ");
  const model = {
    titleEs:projectTitle(project), zone:stripBrand(place), images, image:images[0],
    imageMetadata:sources.map(src => ({ descriptionEs:stripBrand(project.imageMetadata?.[project.images.indexOf(src)]?.descriptionEs || "") })),
    descriptionEs:hidden(project,"description") ? "" : stripBrand(project.descriptionEs),
    amenities:details.publicAmenities(project,records).map(stripBrand).filter(Boolean),
  };
  return renderExternalPropertyShareHtml(model,{
    project:true, planned:!!project.developmentData?.amenitiesPlanned,
    mapHtml:location.precision==="exact" && !hidden(project,"location") ? details.renderPublicLocationSection(project) : "",
  });
}

function directoryHtml(rows) {
  const e=escapeHtml;
  const items=rows.map(p=>{
    const path="/d/"+projectKey(p.id);
    const place = stripBrand(details.resolvePublicLocation(p).compact || p.zone);
    const image=gallery(p).length ? `<img src="${path}/foto/0?w=640" alt="" loading="lazy" decoding="async">` : "";
    return `<a class="item" href="${path}"><div class="photo">${image}</div><div class="text"><strong>${e(projectTitle(p))}</strong><span>${e(place)}</span></div></a>`;
  });
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer"><link rel="icon" href="data:,"><title>Todos los desarrollos</title>
<style>
*{box-sizing:border-box}body{background:#f7f7f4;color:#183333;font:16px/1.45 system-ui,sans-serif;margin:0}
main{max-width:1160px;width:91%;margin:clamp(24px,5vw,64px) auto}h1,strong{font-family:Georgia,serif;line-height:1.15}
h1{margin:0 0 24px;font-size:clamp(30px,5vw,46px)}header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
input{font:inherit;border:1px solid #abc0b8;border-radius:10px;min-height:48px;width:min(100%,480px);padding:10px 14px}
#items{margin-top:20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,305px),1fr));gap:20px}
.item{background:#fff;border:1px solid #dae4df;border-radius:14px;overflow:hidden;text-decoration:none;color:inherit}
.item:is(:hover,:focus-visible){border-color:#306760;box-shadow:0 6px 16px #183f4018}
.photo{aspect-ratio:16/9;background:#e7eeea}.photo:empty{display:none}img{display:block;width:100%;height:100%;object-fit:cover}
.text{padding:17px 20px;overflow-wrap:anywhere}strong{display:block;font-size:22px;margin-bottom:6px}span{font-size:14px;color:#50605c}
.sheet-back{background:none;border:0;padding:0 0 14px;min-height:44px;cursor:pointer;font:600 15px system-ui;color:#174940}
.sheet-back:hover{text-decoration:underline;text-underline-offset:4px}
</style></head>
<body><main><span hidden data-sheet-back></span><h1>Todos los desarrollos</h1><header><input id="search" type="search" placeholder="Buscar por desarrollo o zona" aria-label="Buscar por desarrollo o zona"><output id="count" for="search" role="status">${rows.length===1?"1 desarrollo":rows.length+" desarrollos"}</output></header>
<div id="items">${items.join("")}</div></main>
<script>
(${details.bindSheetReturn.toString()})();
const field=document.querySelector('#search'),list=[...document.querySelectorAll('.item')];
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const terms=list.map(row=>fold(row.textContent));
const titles=list.map(row=>fold(row.querySelector('strong').textContent));
let promoted=-1;
function filter(){
 const q=field.value.trim().split(/\\s+/).map(fold);let count=0;
 const exact=titles.indexOf(fold(field.value));
 if(promoted!==exact){
   const items=document.querySelector('#items');
   if(promoted>0) items.insertBefore(list[promoted],list[promoted+1]||null);
   if(exact>0) items.prepend(list[exact]);
   promoted=exact;
 }
 list.forEach((row,i)=>{row.hidden=!q.every(word=>terms[i].includes(word));if(!row.hidden)count++});
 document.querySelector('#count').textContent=count===0?'Sin resultados. Prueba otra zona o nombre.':count+(count===1?' desarrollo':' desarrollos');
}
field.addEventListener('input',filter);window.addEventListener('pageshow',filter);filter();
</script></body></html>`;
}

function registerSharedDevelopments(app,{getPublicProperties,query,decodeDataImage,sharp}) {
  app.get(["/d","/d/:key","/d/:key/foto/:index"],async(req,res,next)=>{
    try {
      res.set({"X-Robots-Tag":"noindex, nofollow, noarchive, nosnippet, noimageindex","Referrer-Policy":"no-referrer","Cache-Control":"private, no-store"});
      const records=await getPublicProperties();
      const projects=records.filter(visible);
      if (!req.params.key) return res.type("html").send(directoryHtml(projects.sort((a,b)=>projectTitle(a).localeCompare(projectTitle(b),"es"))));
      const project=projects.find(p=>projectKey(p.id)===req.params.key);
      if (!project) return res.status(404).type("text/plain").send("Este desarrollo no está disponible.");
      if (req.params.index===undefined) return res.type("html").send(projectView(project,records));
      const index=Number(req.params.index);
      if (!Number.isInteger(index) || !gallery(project)[index]) return res.status(404).end();
      const result=await query(`SELECT CASE WHEN jsonb_array_length(COALESCE(images,'[]'::jsonb))>0 THEN images->>($2::int)
        WHEN $2::int=0 THEN image END AS photo FROM properties
        WHERE id=$1 AND publication_section='developments' AND is_public AND status IN ('active','featured')`,[project.id,index]);
      const data=decodeDataImage(result.rows[0]?.photo);
      if (!data) return res.status(404).end();
      const width=req.query.w==="640" ? 640 : 1400;
      const img=await sharp(data.buffer).rotate().resize({width,withoutEnlargement:true}).webp({quality:83}).toBuffer();
      res.set("Cache-Control","private, max-age=600").type("image/webp").send(img);
    } catch(error) {next(error);}
  });
}

module.exports={developmentLinks, registerSharedDevelopments};
