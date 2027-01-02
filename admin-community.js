"use strict";
window.renderCommunityAdmin=async function(request,lang,tab="queue",page=0,message=""){
  const i=Number(lang==="en"), t=(es,en)=>i?en:es;
  const panel=document.getElementById("communityAdmin"), endpoint="/api/admin/community";
  if(!panel)return;
  const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const post=(path,body)=>request(endpoint+path,{method:"POST",body,retry:false,timeoutMs:65000});
  const show=(next=tab,n=page,note="")=>window.renderCommunityAdmin(request,lang,next,n,note);
  const tabs={queue:t("Requerimientos y opiniones","Requests and reviews"),media:t("Galería y logos","Gallery and logos"),offers:t("Promociones","Offers"),search:"SEO"};
  const action=(label,attrs="",primary=false)=>`<button type="button" ${attrs} class="${primary?"primary":"ghost"}-button">${h(label)}</button>`;
  const token=Symbol();
  panel.renderKey=token;
  panel.innerHTML=`<h2>${t("Comunidad y SEO","Community and SEO")}</h2>
    <div class="pc-nav">${Object.entries(tabs).map(([k,label])=>action(label,`data-tab="${k}" aria-pressed="${tab===k}"`,tab===k)).join("")}</div>
    <p role="status">${t("Cargando…","Loading…")}</p><div class="pc-admin"></div>`;
  const status=panel.querySelector("[role=status]"),area=panel.querySelector(".pc-admin");
  panel.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>show(b.dataset.tab,0));
  let data;
  try{data=await request(endpoint+"?page="+page);}catch(e){status.textContent=e.message;return;}
  if(panel.renderKey!==token)return;
  status.textContent=message;
  const checked=label=>`<label class="wide pc-check"><input name="permission" type="checkbox" value="yes" required>${h(label)}</label>`;
  const save=`<button class="primary-button wide">${t("Guardar","Save")}</button>`;
  const bool=visible=>visible?t("Ocultar","Hide"):t("Mostrar","Show");
  const compact=async(button,fn)=>{
    button.disabled=true;status.textContent=t("Procesando…","Working…");
    try{await fn();}catch(e){status.textContent=e.message;status.scrollIntoView({block:"center"});}
    finally{button.disabled=false;}
  };
  if(tab==="queue"){
    const names={request:t("Solicitud","Request"),referral:t("Referido privado","Private referral"),review:t("Opinión","Review"),promo:t("Promocional","Promotional")};
    const states={pending:t("Por revisar","Pending"),live:t("Publicado","Published"),hidden:t("Archivado","Archived")};
    const pagination=`<div class="pc-nav">${page?action("←",`data-page="${page-1}"`):""}${data.entries[0]?.total>(page+1)*40?action(t("Siguiente","Next"),`data-page="${page+1}"`):""}</div>`;
    area.innerHTML=`<p>${t("Verifica al cliente y retira datos personales antes de aprobar. Los referidos se mantienen privados.","Verify the client and check for personal details before approval. Referrals stay private.")}</p>
      ${action(t("Comprobar el ejemplo de hoy","Check today’s example"),"data-daily")}
      ${pagination}<div class="pc-grid">${data.entries.map(r=>{
        const b=r.body,live=r.status==="live",expired=r.expires_at&&new Date(r.expires_at)<=new Date();
        const details=[b.name,data.operations[b.operation]?.[i],data.types[b.type]?.[i],b.zone,b.currency&&b.currency+" "+Number(b.budget).toLocaleString()].filter(Boolean);
        return `<article class="pc-entry"><small>${names[r.kind]} · ${new Date(r.created_at).toLocaleDateString()} · ${expired?t("Vencido","Expired"):states[r.status]}</small>
          <strong>${h(details.join(" · "))}</strong><p>${h(b.text||b[i?"en":"es"])}</p>
          ${r.contact?`<p>${h(r.contact)} · ${t("Privado","Private")}</p>`:""}
          ${!expired&&(live||r.kind==="referral"&&r.status==="pending")?action(r.kind==="referral"?t("Archivar","Archive"):bool(true),`data-hide="${r.id}"`):""}
          ${!expired&&!live&&["review","request"].includes(r.kind)?`<form data-review="${r.id}">
            <label>${b.lang==="en"?"Español":"English"}<textarea name="translation" maxlength="900" placeholder="${t("Traducción opcional","Optional translation")}">${h(b.translation)}</textarea></label>
            ${checked(t("Cliente y contenido verificados","Verified client and content"))}
            <button class="primary-button">${t("Aprobar y publicar","Approve and publish")}</button></form>`:""}</article>`;
      }).join("")||`<p>${t("Aún no hay envíos.","No submissions yet.")}</p>`}</div>${pagination}`;
    area.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>show(tab,Number(b.dataset.page)));
    area.querySelector("[data-daily]").onclick=e=>compact(e.currentTarget,async()=>{await post("/daily",{});await show(tab,0);});
    area.querySelectorAll("[data-hide]").forEach(b=>b.onclick=()=>compact(b,async()=>{await post("/review",{id:b.dataset.hide,visible:false});await show();}));
  } else if(tab==="media"){
    area.innerHTML=`<form class="pc-form" data-media><h3>${t("Agregar imagen","Upload image")}</h3>
      <label>${t("Destino","Destination")}<select name="category">${Object.entries(data.groups).map(([k,v])=>`<option value="${k}">${h(v[i])}</option>`).join("")}
      <option value="ampi">AMPI · ${t("Pie de página","Footer")}</option><option value="realtor">REALTOR® · ${t("Pie de página","Footer")}</option></select></label>
      <label>JPG, PNG, WebP · 10 MB<input type="file" name="file" accept="image/jpeg,image/webp,image/png" required></label>
      <label hidden>${t("Nombre del afiliado para el pie de página","Member name for the footer")}<input name="member" maxlength="120" disabled required></label>
      <label>Pie de foto · ES<input name="es" maxlength="160" required></label><label>Caption · EN<input name="en" maxlength="160" required></label>
      ${checked(t("Confirmo que esta imagen es auténtica y está autorizada para su publicación y uso.","I confirm this asset is authentic and licensed for publication and use."))}${save}</form>
      <div class="pc-grid">${data.media.map(x=>{
        const logo=["ampi","realtor"].includes(x.category);
        return `<article class="pc-entry${logo?" pc-affiliation":""}"><img loading="lazy" alt="${h(i?x.en:x.es)}" src="${h(x.src+(x.property?"&w=240":""))}">
        <small>${h(data.groups[x.category]?.[i]||x.es)} · ${x.visible?t("Visible","Visible"):t("Oculta","Hidden")}</small>
        ${logo&&!x.visible?`<label>${t("Nombre del afiliado","Member name")}<input name="member" required maxlength="120" value="${h(x.member_name)}"></label>
          ${checked(t("Confirmo la afiliación vigente y el permiso para usar el logo.","I confirm current membership and permission to use the logo."))}`:
          `<span>${h(logo?x.member_name:(i?x.en:x.es))}</span>`}
        ${action(logo&&!x.visible?t("Mostrar en el pie de página","Show in footer"):bool(x.visible),`data-media-id="${h(x.id)}" data-visible="${x.visible}"`)}</article>`;
      }).join("")}</div>`;
    const form=area.querySelector("form");
    form.elements.category.onchange=()=>{
      const logo=["ampi","realtor"].includes(form.elements.category.value);
      form.elements.member.disabled=!logo;form.elements.member.closest("label").hidden=!logo;
      for(const key of ["es","en"]){const input=form.elements[key];input.disabled=logo;input.closest("label").hidden=logo;}
    };
    area.querySelectorAll("[data-media-id]").forEach(b=>b.onclick=()=>{
      const entry=b.closest("article"),member=entry.querySelector("[name=member]"),permission=entry.querySelector("[name=permission]");
      if(member)member.value=member.value.trim();
      if(member&&(!member.reportValidity()||!permission.reportValidity()))return;
      return compact(b,async()=>{
        await post("/visibility",{id:b.dataset.mediaId,visible:b.dataset.visible!=="true",member:member?.value,permission:permission?.checked});
        await show();
      });
    });
  }else if(tab==="offers"){
    area.innerHTML=`<form class="pc-form" data-offers><p class="wide">${t("Activa solo mensajes con condiciones verificadas para la página de inversión.","Enable only verified claims on the investment page.")}</p>
      ${data.messages.map((v,k)=>`<label class="wide pc-check"><input type="checkbox" name="offers" value="${k}" ${!k?"checked disabled":data.offers.includes(k)?"checked":""}>${h(v[i])}</label>`).join("")}${save}</form>`;
  }else{
    const config=data.settings;
    area.innerHTML=`<div class="pc-grid">${Object.entries({"Google Analytics 4":config.ga,"Google Search Console":config.console,"Google verification":config.google,"Bing Webmaster Tools":config.bing}).map(([key,v])=>`<article class="pc-entry"><strong>${key}</strong><span>${v?t("Configurado","Configured"):t("Pendiente de conexión","Not connected")}</span></article>`).join("")}</div>
      <div class="pc-nav"><a href="https://analytics.google.com/" target="_blank" rel="noopener">Google Analytics ↗</a><a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console ↗</a><a href="/sitemap.xml">Sitemap XML</a></div>
      <form class="pc-form" data-inspect><label class="wide">${t("Ruta pública para revisar indexación","Public path to inspect")}<input name="path" placeholder="/galeria"></label>
        <button class="primary-button wide" ${config.console?"":"disabled"}>${t("Consultar Google","Check Google")}</button></form><div class="pc-report"></div>`;
    if(config.console)try{await report("");}catch(e){status.textContent=e.message;}
  }
  async function report(path){
    const result=await post("/search",{path}),item=result.inspection;
    const container=area.querySelector(".pc-report");
    container.innerHTML=item?`<p>${[item.verdict,item.coverageState,item.robotsTxtState,item.googleCanonical,item.lastCrawlTime].filter(Boolean).map(h).join(" · ")}</p>`:
      `<h3>${t("Google orgánico · últimos 28 días","Google organic · last 28 days")}</h3>
      <table><thead><tr><th>${t("Consulta","Query")}</th><th>${t("Clics","Clicks")}</th><th>${t("Impresiones","Impressions")}</th><th>${t("Posición","Position")}</th></tr></thead>
      <tbody>${[result.total,...result.rows].filter(Boolean).map(r=>`<tr><td>${h(r.keys?.[0]||"Total")}</td><td>${Number(r.clicks)}</td><td>${Number(r.impressions)}</td><td>${Number(r.position).toFixed(1)}</td></tr>`).join("")}</tbody></table>`;
  }
  area.onsubmit=e=>{
    e.preventDefault();
    const f=e.target,formData=new FormData(f);
    const b=Object.fromEntries(formData);
    void compact(f.querySelector("button"),async()=>{
      if(f.hasAttribute("data-inspect")){await report(b.path);status.textContent="";return;}
      if(f.hasAttribute("data-media")){
        if(b.file.size>10*1024*1024)throw Error("10 MB max.");
        b.file=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(b.file);});
        await post("/media",{...b,permission:b.permission==="yes"});
      }else if(f.hasAttribute("data-offers"))await post("/offers",{offers:formData.getAll("offers").map(Number)});
      else await post("/review",{id:f.dataset.review,visible:true,confirmed:b.permission==="yes",translation:b.translation});
      await show(tab,page,t("Cambios guardados.","Changes saved."));
    });
  };
};
