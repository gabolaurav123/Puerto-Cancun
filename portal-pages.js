"use strict";
const {groups,types,operations,messages,slug}=require("./portal-data");
const {editorialCredit}=require("./blog-list-view");
const {sourceFor}=require("./portal-editorial");
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const links={
  invest:["/inversiones-inmobiliarias-cancun","/en/invest-in-cancun-real-estate"],
  requests:["/busquedas-clientes","/en/client-requirements"],
  voices:["/opiniones","/en/client-reviews"],
  gallery:["/galeria","/en/gallery"]
};
const labels={
  invest:["Invertir en Cancún","Invest in Cancún"],
  requests:["Requerimientos inmobiliarios","Property requests"],
  voices:["Opiniones y referidos","Reviews and referrals"],
  gallery:["Galería","Gallery"]
};
const headings={
  invest:["Inversiones inmobiliarias en Cancún","Invest in Cancun in Real Estate"],
  requests:labels.requests,
  voices:["Opiniones de clientes","Client reviews"],
  gallery:["Vistas de Cancún","Views of Cancún"]
};
const intros={
  invest:["Compara propiedades en venta en Cancún por zona, uso y presupuesto. Examina el precio, el mantenimiento y los gastos de cada opción.","Explore Cancun real estate by location, budget and intended use. Compare purchase prices, maintenance and the running costs of each property."],
  requests:["Comparte lo que necesitas para comprar, vender, rentar o invertir. Las solicitudes aprobadas se publican sin datos de contacto durante 90 días.","Tell us what you need to buy, sell, rent or invest. Approved requests appear without contact details for 90 days."],
  voices:["Conoce las experiencias de nuestros clientes o cuéntanos cómo fue la tuya.","Read about our clients’ experiences or tell us about yours."],
  gallery:["De la laguna al Caribe, recorre Cancún y sus alrededores en fotos. Abre una imagen para compartirla.","From the lagoon to the Caribbean, explore Cancún and its surroundings in photos. Open any view to share it."]
};
const pages=Object.entries(links).flatMap(([key,paths])=>paths.map((path,i)=>({path,key,lang:i?"en":"es",
  title:`${headings[key][i]} | Puerto Cancún Center`,alternate:paths[1-i],h1:headings[key][i],description:intros[key][i],
  schemaType:key==="gallery"?"ImageGallery":key==="invest"?"WebPage":"CollectionPage"})));
function route(path) {
  const p=path.replace(/\/$/,"");
  return pages.find(x=>x.path===p || (x.key==="gallery"&&p.startsWith(x.path+"/")));
}
function photoPath(row,i) {return `${links.gallery[i]}/${slug(row[i?"en":"es"])}-${row.id}`;}
function menu(i,keys=["invest","gallery","voices"]) {
  return keys.map(key=>`<a href="${links[key][i]}">${labels[key][i]}</a>`).join("");
}
const preview=src=>/^\/media\/properties\//.test(src)?src+(src.includes("?")?"&":"?")+"w=640":src;
const onlyPhotos=rows=>rows.filter(r=>Object.hasOwn(groups,r.category));
function teaser(rows,i) {
  const views=onlyPhotos(rows);
  if(!views.length) return "";
  const pick=views.find(x=>x.category==="hotel")||views[0];
  return `<aside class="home-only content-wrap pc-teaser"><a href="${links.gallery[i]}"><img loading="lazy" decoding="async" width="120" height="80" src="${h(preview(pick.src))}" alt=""><span>${labels.gallery[i]}<strong>${headings.gallery[i]}</strong></span><b>${views.length} ${i?"photos":"fotos"} ↗</b></a><div>${menu(i,["invest","requests","voices"])}</div></aside>`;
}
function contactForm(kind,i) {
  const t=(es,en)=>i?en:es,request=kind==="request",review=kind==="review";
  const heading=request?t("Publica tu requerimiento","Post your request"):review?t("Deja tu comentario si ya eres cliente","Leave a comment if you’re already a client"):t("¿Te recomendaron nuestro equipo?","Were you referred to us?");
  const select=(name,label,items)=>`<label>${label}<select name="${name}">${Object.entries(items).map(([k,v])=>`<option value="${k}">${v[i]}</option>`).join("")}</select></label>`;
  return `<form class="pc-form" data-pc-submit id="${kind}">
    <h2>${heading}</h2><input type="hidden" name="kind" value="${kind}">
    ${request?`${select("operation",t("Operación","Goal"),operations)}${select("type",t("Tipo de propiedad","Property type"),types)}
      <label class="wide">${t("Zona o localidad","Area or town")}<input name="zone" required maxlength="100" placeholder="Puerto Cancún"></label>
      <label>${t("Presupuesto","Budget")}<input name="budget" type="number" min="0.01" step=".01" max="1000000000000" required></label>
      ${select("currency",t("Moneda","Currency"),{MXN:["MXN","MXN"],USD:["USD","USD"]})}`:
      `<label class="wide">${review?t("Nombre para mostrar","Display name"):t("Tu nombre","Your name")}<input name="name" maxlength="60" required></label>`}
    <label class="wide">${request?t("Características","Features"):review?t("Tu experiencia","Your experience"):t("Cuéntanos cómo llegaste y qué necesitas","Tell us how you heard about us and what you need")}
      <textarea name="text" maxlength="600" required rows="3" placeholder="${t("Evita incluir teléfonos, correos o direcciones personales","Leave out phone numbers, emails and private addresses")}"></textarea></label>
    <label class="wide">${t("Tu correo · privado","Your email · private")}<input type="email" autocomplete="email" name="contact" maxlength="180" required></label>
    <input type="text" name="website" tabindex="-1" hidden autocomplete="off">
    <label class="wide pc-check"><input type="checkbox" required name="permission" value="yes">${kind==="referral"?t("Acepto que me contacten. Este mensaje es privado.","I agree to be contacted. This message is private."):t("Autorizo la revisión y publicación de este contenido. Mi correo será privado.","I agree to review and publication of this submission. My email stays private.")}</label>
    <button class="primary-button wide">${t("Enviar","Submit")}</button><span class="wide" role="status"></span></form>`;
}
function card(r,i) {
  const b=r.body, promo=r.kind==="promo",review=r.kind==="review";
  const localized=promo?(i?b.en:b.es):(b.lang===(i?"en":"es")?b.text:b.translation||b.text);
  const when=new Date(r.published_at).toLocaleDateString(i?"en-US":"es-MX",{timeZone:"America/Cancun",dateStyle:"medium"});
  const price=review?"":new Intl.NumberFormat(i?"en-US":"es-MX",{maximumFractionDigits:2}).format(b.budget);
  return `<article class="pc-entry"><small>${promo?(i?"Promotional example":"Ejemplo promocional"):review?h(b.name):(i?"Client request":"Solicitud de cliente")} · ${h(when)}</small>
    ${review?"":`<h3>${operations[b.operation][i]} · ${types[b.type][i]}</h3><strong>${h(b.zone)}</strong><p>${h(b.currency)} ${price}</p>`}
    <p lang="${h(!promo&&!b.translation?b.lang:i?"en":"es")}">${h(localized)}</p>
    ${review?"":`<a class="text-link" href="${i?"/en/contact":"/contacto"}?zone=${encodeURIComponent(b.zone)}&amp;type=${encodeURIComponent(b.type)}&amp;origin=requirements">${i?"Discuss this search":"Consultar con el equipo"} →</a>`}</article>`;
}
function board(rows,i,reviews) {
  const list=rows.filter(r=>r.kind!=="promo"), promos=rows.filter(r=>r.kind==="promo");
  const grid=items=>`<div class="pc-grid">${items.map(r=>card(r,i)).join("")}</div>`;
  if(reviews) return `<div class="pc-split">${contactForm("review",i)}${contactForm("referral",i)}</div>${grid(list)}`;
  return `<div class="pc-split"><section><h2>${i?"Client requests":"Solicitudes de clientes"}</h2>
    <div id="buyerRequirementsPublic" class="buyer-requirements-grid" tabindex="-1"></div>${grid(list)}</section>${contactForm("request",i)}</div>
    ${promos.length?`<section><h2>${i?"Sample searches":"Ejemplos de búsqueda"}</h2><p>${i?"Promotional content based on listed properties. These examples do not represent actual clients.":"Contenido promocional basado en el inventario. Estos ejemplos no corresponden a clientes reales."}</p>${grid(promos)}</section>`:""}`;
}
function investment(i,offers) {
  const tiles=[
    ["/propiedades/puerto-cancun/departamentos","/en/properties/puerto-cancun/condos","Departamentos en Puerto Cancún","Puerto Cancun condos for sale","Compara la orientación, la superficie interior y la terraza por separado. Revisa qué incluye la cuota de mantenimiento y si el acceso a la marina es independiente.","Compare interior and terrace areas separately. Check which services the maintenance fee covers and whether marina access is separate."],
    ["/propiedades/zona-hotelera","/en/properties/hotel-zone","Departamentos frente al mar en Cancún","Cancun Hotel Zone real estate","Una vista al mar y un acceso directo a la playa son características distintas. Verifica ambas y consulta el reglamento del condominio si planeas rentar.","When comparing beachfront properties in Cancun, check beach access separately from ocean views. Review the building’s rental rules before you decide."],
    ["/propiedades/casas-cancun","/en/properties/homes-cancun","Casas en venta en Cancún","Houses for sale in Cancun","Revisa los metros de terreno y construcción. Incluye el mantenimiento de jardín, alberca y equipos al estimar tus gastos anuales.","Check the lot and living areas. Include garden, pool and equipment maintenance in your annual budget."],
    ["/propiedades-en-renta-cancun","/en/cancun-rentals","Propiedades en renta en Cancún","Rental properties in Cancún","Contrasta opciones del mismo tamaño y zona, con y sin muebles. Los precios anunciados pueden diferir del importe final de un contrato.","Compare furnished and unfurnished homes of similar size in the same area. Asking rents may differ from signed leases."]
  ];
  return `<div class="pc-split pc-guides">${tiles.map(a=>`<article class="pc-entry"><h2><a href="${a[i]}">${a[i+2]} ↗</a></h2><p>${a[i+4]}</p></article>`).join("")}</div>
    <section class="pc-guidance"><h2>${i?"How do I compare two properties?":"¿Cómo comparo dos propiedades?"}</h2>
    <p>${i?"Start with the same currency and a comparable area. List the purchase price, recurring fees and any repairs. Run different financing scenarios and compare the monthly totals.":"Usa la misma moneda y superficies comparables. Anota el precio de compra, los gastos recurrentes y las reparaciones. Simula distintos plazos de crédito y compara los pagos mensuales."}</p>
    <div class="pc-nav"><a class="primary-button" href="${i?"/en/properties/for-sale":"/propiedades/en-venta"}">${i?"View homes for sale":"Ver propiedades en venta"}</a>
    <a href="${i?"/en/mortgage-calculator":"/calculadora-hipotecaria"}">${i?"Mortgage calculator":"Calculadora hipotecaria"}</a>
    <a href="${i?"/en/blog":"/blog"}">${i?"Market news":"Noticias del mercado"}</a></div></section>
    <div class="pc-grid">${[0,...offers].map(n=>`<article class="pc-entry"><p>${h(messages[n][i])}</p><a class="text-link" href="${i?"/en/contact":"/contacto"}${n===0?"?intent=sell":""}">${i?"Contact us":"Contáctanos"} →</a></article>`).join("")}</div>`;
}
function gallery(rows,i,current) {
  if(current) {
    const index=rows.indexOf(current),label=current[i?"en":"es"];
    const wa=i?"Share on WhatsApp":"Compartir por WhatsApp";
    return `<div class="pc-nav"><a href="${links.gallery[i]}">← ${labels.gallery[i]}</a>
      <a href="${photoPath(rows[(index+1)%rows.length],i)}">${i?"Next photo":"Siguiente foto"} →</a></div>
      <figure class="pc-photo"><img src="${h(current.src)}" alt="${h(label)}" fetchpriority="high"><figcaption>${groups[current.category][i]} · ${h(label)} ${editorialCredit(current.src,i?"en":"es")}</figcaption></figure>
      <div class="pc-nav"><button class="primary-button" data-share-view>${i?"Share photo":"Compartir foto"}</button>
      <a href="#" data-pc-wa target="_blank" rel="noopener noreferrer">${wa}</a><button class="ghost-button" data-copy-view>${i?"Copy link":"Copiar enlace"}</button><span role="status"></span></div>`;
  }
  return `<nav class="pc-nav">${Object.keys(groups).map(k=>`<a href="#views-${k}">${groups[k][i]} <b>${rows.filter(p=>p.category===k).length}</b></a>`).join("")}</nav>
    ${Object.keys(groups).map(k=>`<section class="pc-area" id="views-${k}"><h2>${groups[k][i]}</h2><div class="pc-grid">${rows.filter(x=>x.category===k).map((x,n)=>`<div><a class="pc-shot" href="${photoPath(x,i)}"><img loading="${k==="hotel"&&n===0?"eager":"lazy"}" decoding="async" width="640" height="410" src="${h(preview(x.src))}" alt="${h(i?x.en:x.es)}"><span>${h(i?x.en:x.es)} ↗</span></a>${editorialCredit(x.src,i?"en":"es")}</div>`).join("")}</div></section>`).join("")}`;
}
async function render(path,portal,renderSeoHead,siteUrl) {
  const base=route(path);
  if (!base) return;
  const page={...base},i=Number(page.lang==="en"),key=page.key;
  let content,cover;
  if(key==="gallery"){
    const photos=onlyPhotos(await portal.gallery());
    const current=photos.find(x=>photoPath(x,i)===path);
    if(path.replace(/\/$/,"")!==page.path&&!current) return;
    if(current) Object.assign(page,{path,alternate:photoPath(current,1-i),h1:i?current.en:current.es,
      title:`${i?current.en:current.es} | ${groups[current.category][i]}`,description:`${groups[current.category][i]} · ${i?current.en:current.es}`,schemaType:"WebPage"});
    else page.description+=` ${photos.length} ${i?"photos":"fotos"}.`;
    content=gallery(photos,i,current);
    cover=current||photos[0];
  }else if(key==="invest") content=investment(i,await portal.preferences());
  else content=board(await portal.published(key==="voices"),i,key==="voices");
  const seo=renderSeoHead(page,siteUrl);
  if(cover) {
    seo.image=new URL(cover.src,siteUrl).href;
    seo.jsonLd+=`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ImageObject",url:seo.canonical,contentUrl:seo.image,caption:i?cover.en:cover.es,inLanguage:i?"en":"es-MX"}).replace(/</g,"\\u003c")}</script>`;
  }
  const image=key==="invest"?`<figure><img width="680" height="390" src="/assets/blog-cancun-aerea.webp" alt="${i?"Cancún coastline":"Costa de Cancún"}" fetchpriority="high">${editorialCredit("/assets/blog-cancun-aerea.webp",page.lang)}</figure>`:"";
  if(image)seo.image=new URL("/assets/blog-cancun-aerea.webp",siteUrl).href;
  const pageContent=`<div class="content-wrap pc-public"><header class="${image?"pc-invest":""}"><div><h1>${h(page.h1)}</h1>${page.schemaType==="ImageObject"?"":`<p>${h(page.description)}</p>`}</div>${image}</header>${content}
    <nav class="pc-nav pc-related">${menu(i,Object.keys(links).filter(k=>k!==key))}</nav></div>`;
  return {page,seo,pageContent,bodyPage:"seo"};
}
function relatedDevelopment(property,all,en) {
  if(property.publicationSection!=="developments") return "";
  const source=sourceFor(property,en);
  const units=property.portalHiddenBlocks?.includes("gallery")?[]:all.filter(x=>
    (x.portalDevelopmentId ? x.portalDevelopmentId===property.id : x.developmentId===(property.developmentData?.id||"dev-"+property.id)) &&
    x.isPublic && x.publicationSection==="properties" && !x.portalHiddenBlocks?.includes("gallery") && x.images?.[1] && x.urlEs && x.urlEn).slice(0,3);
  const details=source&&!property.portalHiddenBlocks?.includes("description")?`<p>${h(source.text)} <a class="text-link" href="${source.url}" target="_blank" rel="noopener noreferrer">${en?"Project website":"Sitio del desarrollo"} ↗</a></p>`:"";

  const original=property.id==="prop-xlsx-acb3b2db5b3ad18d0c539c05"&&/^Bay View Grand Cancún( \(original\))?$/i.test(property.titleEs);
  const archive=original&&!property.portalHiddenBlocks?.includes("gallery")?
    '<h2>'+(en?"Bay View Grand in 2009":"Bay View Grand en 2009")+'</h2><div class="pc-archive">'+[
      ["bay-view-grand-cancun","Bay_View_Grand_Condo","Vista hacia la playa","View of the beachfront"],
      ["alberca-bay-view-grand-cancun","Pool_at_Bay_View_Grand_Condo","Alberca frente al mar","Beachfront pool"]
    ].map(([asset,file,es,english])=>'<figure><img loading="lazy" decoding="async" src="/assets/'+asset+'-2009.webp" alt="'+(en?english:es)+'"><figcaption><a href="https://commons.wikimedia.org/wiki/File:'+file+'_-_panoramio.jpg">Dameon Hudson</a> · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> · WebP</figcaption></figure>').join("")+'</div>':"";
  if(!units.length&&!details&&!archive) return "";
  return `<section class="pc-context">${details}${archive}${units.length?`<h2>${en?"Photos from listed units":"Fotos de las unidades anunciadas"}</h2><div class="pc-grid">${units.map(x=>`<a class="pc-shot" href="${h(en?x.urlEn:x.urlEs)}"><img loading="lazy" src="${h(preview(x.images[1]))}" alt="${h(en?x.titleEn:x.titleEs)}" width="640" height="410"><span>${h(en?x.titleEn:x.titleEs)} ↗</span></a>`).join("")}</div>`:""}</section>`;
}
module.exports={pages,route,render,links,photoPath,menu,teaser,onlyPhotos,relatedDevelopment};
