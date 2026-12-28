/* Private inventory review for records retrieved from EasyBroker. */
(function (global) {
  "use strict";
  const base = "/api/admin/easybroker";
  const pageSize = 15;
  const labels = {
    pending: ["Pendiente", "Pending"], active: ["En la web", "On site"], disabled: ["Desactivada", "Disabled"],
    ready: ["Lista para publicar", "Ready to publish"], review: ["Por revisar", "Needs review"],
    removed: ["Retirada", "Removed"], duplicate: ["Duplicada", "Duplicate"],
    code: ["MLS o código de EasyBroker", "MLS or EasyBroker ID"], title: ["Solo título y ubicación", "Name and location only"],
    published: ["Publicada en EasyBroker", "Published on EasyBroker"],
    not_published: ["Sin publicar", "Unpublished"], sold: ["Vendida", "Sold"], rented: ["Rentada", "Rented"],
    reserved: ["Reservada", "Reserved"], suspended: ["Suspendida", "Suspended"],
    flagged: ["En revisión", "Under review"], disapproved: ["Rechazada", "Rejected"],
    unknown: ["Estado sin confirmar", "Status unconfirmed"], missing: ["Fuera del último inventario", "Absent from latest inventory"],
  };
  const controllers = new WeakMap();
  // The request opening the editor (or importing the gallery) is authoritative.
  // Fast requests finish without a poll. Never block the editor on a progress read.
  function watchProgress(api, id, active, onProgress) {
    let stopped = false;
    let timer = setTimeout(poll, 1000);
    async function poll() {
      if (stopped || !active()) return;
      const info = await api(base+"/items/"+encodeURIComponent(id)+"/progress", {
        cache:"no-store", retry:false, timeoutMs:3000,
      }).catch(()=>null);
      if (stopped || !active()) return;
      if (info) onProgress(info);
      timer = setTimeout(poll, 1500);
    }
    return () => { stopped = true; clearTimeout(timer); };
  }
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const isDuplicate = item => item.status !== "removed" && Boolean(item.duplicate || item.status === "duplicate");
  function group(item) {
    if (item.status === "removed") return "removed";
    if (item.sourceAvailable === false || (item.sourceStatus && item.sourceStatus !== "published")) return "unavailable";
    if (item.reviewRequired && item.status !== "active") return "list";
    if (isDuplicate(item)) return "duplicates";
    if (item.status === "active") return "active";
    if (item.readyForPublication != null) return item.readyForPublication ? "ready" : "list";
    if (item.status === "pending" && item.sourceAvailable && !item.propertyId && ready(item)) return "ready";
    return "list";
  }
  const matchKind = item => item.duplicate?.kind === "code" ? "code" : "title";
  const stateIn = (item, view) => view === "unavailable" ? item.sourceStatus : view === "duplicates" ? matchKind(item) : item.status;
  // The import endpoint must be able to identify a single offer by its key.
  function selectable(offer, _, options) {
    return offer.compatible && (options.length === 1 || (offer.key && options.filter(o => o.key === offer.key).length === 1));
  }
  function ready(item) {
    return item.title?.trim() && item.type?.trim() && item.location?.trim() &&
      !item.selectionChanged && !item.detailError && item.photoCount > 0 && item.descriptionPreview?.trim() &&
      item.operationOptions?.some(selectable);
  }
  function editorKeywords(host,id,ctx,initial,onSaved) {
    const tr=(es,en)=>ctx.lang==="en"?en:es;
    host.hidden=false;
    host.innerHTML=`<details class="eb-terms"><summary></summary>
      <p>${tr("Solo el equipo puede buscar estos términos. Aprueba uno para que se pueda encontrar y ver en la web. Los cambios se guardan aquí al instante.",
        "Only your team can search these terms. Approve a term to make it searchable and visible on the website. Changes save here immediately.")}</p>
      <div data-terms-list></div>
      <div class="eb-word-entry"><input type="text" maxlength="100" autocomplete="off" aria-label="${tr("Palabra clave interna","Private keyword")}" placeholder="${tr("Nueva palabra interna","New private term")}">
      <button type="button" class="ghost-button" data-word-action="add">${tr("Agregar","Add")}</button>
      <button type="button" class="ghost-button" data-word-action="cancel" hidden>${tr("Cancelar","Cancel")}</button></div>
      <p role="status"></p></details>`;
    const panel=host.firstElementChild, q=selector=>panel.querySelector(selector);
    const input=q("input"), message=q("[role=status]"), add=q("[data-word-action=add]"), cancel=q("[data-word-action=cancel]");
    const url=base+"/items/"+encodeURIComponent(id)+"/keywords";
    let state=initial, editing="", saving=false;
    function reset() {
      input.value="";editing="";cancel.hidden=true;add.textContent=tr("Agregar","Add");
    }
    function render(){
      q("summary").textContent=tr("Keywords internas · EasyBroker","Private keywords · EasyBroker")+(state?" ("+state.words.length+")":"");
      if(!state)return;
      q("[data-terms-list]").innerHTML=state.words.map((word,index)=>{
        const approved=state.approved.includes(word);
        const tag=state.manual.includes(word)?tr("Manual","Manual"):"EasyBroker";
        return `<div class="eb-term" data-word-index="${index}">
          <span><strong>${esc(word)}</strong><small>${tag} · ${approved?tr("Pública","Public"):tr("Interna","Private")}</small></span>
          <button type="button" data-word-action="${approved?"private":"approve"}">${approved?tr("Hacer interna","Make private"):tr("Aprobar para la web","Approve for site")}</button>
          <button type="button" data-word-action="rename">${tr("Editar","Edit")}</button>
          <button type="button" data-word-action="remove">${tr("Quitar","Remove")}</button></div>`;
      }).join("");
    }
    function busy(value) {
      saving=value;panel.setAttribute("aria-busy",String(value));
      panel.querySelectorAll("input,button").forEach(b=>{b.disabled=value;});
    }
    panel.addEventListener("toggle",async()=>{
      if(!panel.open || state || saving)return;
      busy(true);message.textContent=tr("Cargando…","Loading…");
      try {state=await ctx.api(url,{cache:"no-store"});render();message.textContent="";}
      catch(error){message.textContent=error.message;}
      finally {busy(false);}
    });
    input.addEventListener("keydown",event=>{
      if(event.key==="Enter"){event.preventDefault();event.stopPropagation();add.click();}
    });
    panel.addEventListener("input",event=>event.stopPropagation());
    panel.addEventListener("change",event=>event.stopPropagation());
    panel.addEventListener("click",async event=>{
      const button=event.target.closest("[data-word-action]");
      if(!button || !state || saving)return;
      const action=button===add && editing?"rename":button.dataset.wordAction;
      const word=button===add?editing:state.words[button.closest("[data-word-index]")?.dataset.wordIndex];
      if(action==="cancel"){reset();return;}
      if(action==="rename" && button!==add){
        editing=word;input.value=word;cancel.hidden=false;add.textContent=tr("Guardar","Save");input.focus();return;
      }
      if(action==="approve" && !await ctx.confirmAction(tr("Este término será visible en las búsquedas y en los datos públicos de la propiedad. Confirma que no contiene información privada.","This term will be visible in search and public listing data. Confirm it contains no private information."),tr("Aprobar para la web","Approve for site"))) return;
      if(action==="remove" && !await ctx.confirmAction(tr("Se quitará de esta ficha y se omitirá en futuras sincronizaciones. EasyBroker conservará el original.","Remove it here and skip it on future syncs. The source listing is unchanged."),tr("Quitar palabra","Remove term")))return;
      busy(true);message.textContent=tr("Guardando…","Saving…");
      try{
        state=await ctx.api(url,{method:"PATCH",body:{action,word,value:input.value}});
        if(button===add || word===editing)reset();
        render();onSaved?.(state);
        message.textContent=tr("Cambios guardados.","Changes saved.");
      }catch(error){message.textContent=error.message;}
      finally{busy(false);}
    });
    render();
  }
  const inView=(item,view)=>view==="new"?item.isNew===true:group(item)===view;
  function byDate(order){
    const date=item=>Date.parse(order==="updated"?item.updatedAt:item.firstImportedAt)||0;
    return (a,b)=>{
      const left=date(a),right=date(b);
      if(!left || !right)return right-left || (Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0) || a.id.localeCompare(b.id);
      return (order==="oldest"?left-right:right-left) || a.id.localeCompare(b.id);
    };
  }
  function matchingRows(items, view, status, search, filters = {}) {
    const words = fold(search).trim().split(/\s+/).filter(Boolean);
    const filtered = items.filter(item => {
      if (!inView(item,view) || (filters.onlyNew && !item.isNew)) return false;
      if (status && stateIn(item, view) !== status) return false;
      if (filters.type && item.type !== filters.type) return false;
      if (filters.operation && !(item.operation ? item.operation === filters.operation :
        item.operationOptions?.some(op => (op.type === "sale" ? "sale" : "rent") === filters.operation))) return false;
      if (filters.media === "ready" && !(item.photoCount && item.descriptionPreview)) return false;
      if (filters.media === "photos" && item.photoCount && !item.selectionChanged) return false;
      if (filters.media === "description" && item.descriptionPreview) return false;
      if (filters.media === "edited" && !item.edited) return false;
      if (filters.media === "changed" && !item.sourceChanged) return false;
      const haystack = fold([item.id, item.internalId, item.title, item.type, item.location, item.areaName, item.developmentName, ...(item.manualKeywords || []), ...(item.privateKeywords?.words || []), item.duplicate?.title, item.duplicate?.mls, item.duplicate?.sourceId,
        item.referenceMls, item.referenceTitle, ["removed","list"].includes(view) ? item.reviewNote : ""].join(" "));
      return words.every(word => haystack.includes(word) || haystack.replace(/[- ]/g,"").includes(word.replace(/-/g,"")));
    });
    return view==="new" || filters.order ? filtered.sort(byDate(view==="new"?"recent":filters.order)) : filtered;
  }
  function open(host, ctx) {
    if (!host) return;
    controllers.get(host)?.abort();
    const controller = new AbortController();
    controllers.set(host, controller);
    const current = () => !controller.signal.aborted && ctx.active();
    const locale = ctx.lang === "en" ? "en-US" : "es-MX";
    const tr = (es, en) => ctx.lang === "en" ? en : es;
    const statusLabel = code => labels[code] ? tr(...labels[code]) : code;
    let data = null, page = 1, view = "ready", busy = false;
    let pendingReview = null;
    const selected = new Map(), offersById = new Map();
    let focusProperty = ctx.focusProperty;
    const q = selector => host.querySelector(selector);
    const button = (action, label, primary = false) =>
      `<button type="button" class="${primary ? "primary-button" : "ghost-button"}" data-action="${action}">${esc(label)}</button>`;
    const option = (v, label) => `<option value="${esc(v)}">${esc(label)}</option>`;
    const img = (url, alt = "") => `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(url)}" alt="${esc(alt)}">`;
    const views = { new: tr("Nuevas","New"), ready: tr("Listas para publicar","Ready to publish"), list: statusLabel("review"),
      active: statusLabel("active"), duplicates: tr("Duplicados","Duplicates"),
      unavailable: tr("No publicadas en EasyBroker","Unpublished on EasyBroker"), removed: tr("Retiradas","Removed") };
    const itemPath = item => base+"/items/"+encodeURIComponent(item.id);
    host.innerHTML = `
      <div class="admin-module-heading"><div><h2>EasyBroker</h2><p>${tr("Revisa las fotos y los datos antes de publicar. Los cambios se guardan solo en esta web.", "Review photos and details before publishing. Changes are saved only on this site.")}</p></div></div>
      <ol class="eb-steps">
        <li>${tr("Conectar con la clave API","Connect with an API key")}</li>
        <li>${tr("Sincronizar inventario","Sync inventory")}</li>
        <li>${tr("Revisar y publicar","Review and publish")}</li>
      </ol>
      <p data-connection></p>
      ${ctx.canConfigure ? `<details data-config><summary>${tr("Configurar conexión","Connection settings")}</summary>
        <form data-key-form class="eb-toolbar"><label>${tr("Clave API de EasyBroker", "EasyBroker API key")}<input type="password" name="apiKey" required maxlength="1024" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <button type="submit" class="ghost-button">${tr("Guardar clave","Save key")}</button></form></details>` : ""}
      <div class="eb-sync">${button("sync", tr("Sincronizar inventario", "Sync inventory"), true)}
        ${button("sync-terms",tr("Actualizar keywords","Refresh keywords"))}
        ${ctx.canConfigure ? button("comparison",tr("Descargar comparativa","Download comparison")) : ""}
        <p role="status" aria-live="polite" data-feedback></p></div>
      <div data-sync-report hidden></div>
      ${ctx.canConfigure ? `<details class="eb-comparison"><summary>${tr("Aplicar revisión de inventario","Apply inventory review")}</summary>
        <label>${tr("Decisiones de la comparativa (JSON)","Comparison decisions (JSON)")}
          <textarea data-decisions rows="3" spellcheck="false"></textarea></label>
        <p>${tr("Solo afecta la bandeja de EasyBroker. Si una ficha cambió, se cancela la operación completa.","Only the EasyBroker inbox changes. If a listing changed, the entire operation is cancelled.")}</p>
        ${button("apply-comparison",tr("Revisar cambios","Review changes"))}</details>` : ""}
      <div data-review-tools>
        <div class="eb-views" role="group" aria-label="${tr("Vista de inventario","Inventory view")}">${Object.entries(views).map(([key,label]) => button(key,label)).join("")}</div>
        <p data-view-guide></p>
        <div class="eb-toolbar" data-filters hidden>
          <label>${tr("Nombre, zona, MLS o keyword","Name, zone, MLS or keyword")}<input type="search" data-search autocomplete="off"></label>
          <label data-status-label><span data-status-caption></span><select data-filter></select></label>
          <label>${tr("Tipo","Type")}<select data-type></select></label>
          <label>${tr("Operación","Offer")}<select data-operation>
            ${option("",tr("Todas","All"))}${option("sale",tr("Venta","Sale"))}${option("rent",tr("Renta","Rent"))}</select></label>
          <label>${tr("Revisión","Review")}<select data-media>
            ${option("",tr("Todas","All"))}${option("ready",tr("Con fotos y descripción","Photos & description"))}
            ${option("photos",tr("Revisar fotos","Check photos"))}${option("description",tr("Falta descripción","Missing description"))}
            ${option("edited",tr("Editadas aquí","Edited here"))}${option("changed",tr("Cambios en EasyBroker","EasyBroker updates"))}</select></label>
          <label data-order-label>${tr("Ordenar por","Sort by")}<select data-order>
            ${option("recent",tr("Más recientes primero","Newest first"))}${option("oldest",tr("Más antiguas primero","Oldest first"))}${option("updated",tr("Últimas actualizadas","Recently updated"))}</select></label>
          <label data-new-label><input type="checkbox" data-only-new>${tr("Solo nuevas","New only")}</label>
          ${button("clear",tr("Limpiar","Clear"))}
        </div>
      </div>
      <section data-batch-report hidden></section>
      <div class="eb-actions"><p data-count aria-live="polite"></p>${button("remove-duplicates",tr("Retirar duplicados","Remove duplicates"))}</div>
      <section class="eb-batch" data-batch hidden>
        <div class="eb-actions">
          <label><input type="checkbox" data-page-select>${tr("Esta página","This page")}</label>
          ${button("select-all",tr("Seleccionar todas","Select all"))}
          ${button("deselect",tr("Quitar selección","Clear selection"))}
          ${button("publish-selected",tr("Publicar seleccionadas","Publish selected"),true)}
        </div>
        <div data-batch-options></div>
        <p data-selection role="status"></p>
      </section>
      <div data-rows></div>
      <div class="eb-actions" data-pages>${button("prev",tr("Anterior","Previous"))}<span data-page></span>${button("next",tr("Siguiente","Next"))}</div>`;
    const feedback = (message, isError = false) => {
      q("[data-feedback]").textContent = message;
      q("[data-feedback]").classList.toggle("is-error", isError);
      const local = q("[data-row-feedback]");
      if (local) local.textContent = isError ? message : "";
    };
    const actionButton = action => q(`[data-action="${action}"]`);
    function openingIndicator(control, item) {
      const box = document.createElement("div");
      box.className = "eb-opening";
      box.innerHTML = '<span role="status"></span><small aria-hidden="true"></small><progress max="3"></progress>';
      const label = box.querySelector("span"), elapsed = box.querySelector("small"), bar = box.querySelector("progress");
      const stages = {
        reading: [0, tr("Cargando ficha", "Loading listing")],
        source: [0, tr("Consultando EasyBroker", "Contacting EasyBroker")],
        checking: [1, tr("Verificando duplicados", "Checking for duplicates")],
        draft: [2, tr("Preparando borrador", "Preparing draft")],
        form: [3, tr("Cargando formulario", "Loading form")],
      };
      function show(stage) {
        if (!Object.hasOwn(stages, stage)) return;
        const [step, message] = stages[stage];
        if (step) bar.value = step;
        label.textContent = message;
        bar.setAttribute("aria-label", message);
      }
      show("reading");
      control.hidden = true;
      control.after(box);
      const started = Date.now();
      const clock = setInterval(()=>{
        elapsed.textContent = Math.floor((Date.now()-started)/1000)+" s";
      },1000);
      const stop = item.propertyId ? null : watchProgress(ctx.api,item.id,current,info=>show(info.stage));
      return {
        ready() { stop?.(); show("form"); },
        close() { stop?.(); clearInterval(clock); box.remove(); control.hidden = false; },
      };
    }
    function setBusy(value) {
      busy = value;
      host.setAttribute("aria-busy", String(value));
      const review = q("[data-edit-form]");
      host.querySelectorAll("button, input, select, textarea").forEach(el => {
        // Allow navigation during a read, but keep the panel locked during writes.
        if (el.closest(".eb-views")) el.disabled = value && !pendingReview;
        else el.disabled = value || el.hasAttribute("data-locked") || (!!review && !review.contains(el));
      });
      if (!value && !review) {
        actionButton("sync").disabled = !data?.configured || !!data?.batch?.running;
        actionButton("sync-terms").disabled = actionButton("sync").disabled || !data?.items.length;
        updatePaging();
        lockBatchActions();
      }
    }
    function lockBatchActions() {
      if (!data?.batch?.running) return;
      host.querySelectorAll("[data-row-actions] button,[data-row-actions] select,[data-select-item],[data-action=remove-duplicates],[data-key-form] button").forEach(el=>el.disabled=true);
    }
    function selection() {
      return matchingRows(data?.items || [], view, q("[data-filter]").value, q("[data-search]").value, {
        onlyNew:q("[data-only-new]").checked, order:q("[data-order]").value,
        type: q("[data-type]").value, operation: q("[data-operation]").value, media: q("[data-media]").value,
      });
    }
    function offerPicker(item, batch = false) {
      const offers = item.operationOptions.map((offer, index, options) =>
        `<option value="${esc(offer.key)}"${selectable(offer,index,options) ? "" : " disabled"}${offersById.get(item.id) === offer.key ? " selected" : ""}>${esc(offerLabel(offer))}</option>`);
      const title = batch ? esc(item.title)+" · "+esc(item.id) : tr("Operación a publicar","Offer to publish");
      return `<label>${title}<select required data-offer="${esc(item.id)}"><option value="">${tr("Elige una operación","Choose an offer")}</option>${offers.join("")}</select></label>`;
    }
    function paintSelection(rows = selection()) {
      const panel = q("[data-batch]");
      panel.hidden = view !== "ready" || !rows.length || !!data?.batch?.running;
      if (panel.hidden) return;
      const boxes = [...host.querySelectorAll("[data-select-item]")];
      for (const box of boxes) {
        box.checked = selected.has(box.dataset.selectItem);
        const primary = box.closest("[data-item]").querySelector("[data-action=activate],[data-action=review-selection]");
        if (!primary) continue;
        primary.dataset.action = box.checked ? "review-selection" : "activate";
        primary.textContent = box.checked ? tr("Ver selección","Review selection")+" ("+selected.size+")" :
          selected.size ? tr("Publicar solo esta","Publish only this one") : tr("Publicar en la web","Publish to site");
      }
      const pageCheck = q("[data-page-select]");
      pageCheck.checked = boxes.length > 0 && boxes.every(box=>box.checked);
      pageCheck.indeterminate = !pageCheck.checked && boxes.some(box=>box.checked);
      const all = actionButton("select-all");
      const filtered = data.items.some(i=>group(i)==="ready" && !rows.includes(i));
      all.textContent = (filtered ? tr("Seleccionar resultados","Select results") : tr("Seleccionar todas","Select all")) + " ("+rows.length+")";
      all.hidden = selected.size === rows.length;
      actionButton("deselect").hidden = !selected.size;
      const publish = actionButton("publish-selected");
      publish.textContent = tr("Publicar seleccionadas","Publish selected")+" ("+selected.size+")";
      publish.hidden = !selected.size;
      const multiple = rows.filter(i=>selected.has(i.id) && !i.propertyId && i.operationOptions.length > 1);
      q("[data-batch-options]").innerHTML = multiple.map(item=>offerPicker(item,true)).join("");
      q("[data-selection]").textContent = selected.size
        ? tr(`${selected.size} de ${rows.length} seleccionadas en todas las páginas. Al cambiar los filtros se limpia la selección.`,
          `${selected.size} of ${rows.length} selected across pages. Changing filters clears your selection.`)
        : tr("Elige fichas individuales, esta página o todos los resultados.","Choose individual listings, this page or all results.");
    }
    function selectItem(item, checked) {
      if (group(item) !== "ready") return;
      if (checked) selected.set(item.id, item.batchRevision);
      else selected.delete(item.id);
    }
    function updatePaging() {
      const pages = Math.max(1, Math.ceil(selection().length / pageSize));
      page = Math.max(1, Math.min(page, pages));
      q("[data-pages]").hidden = pages < 2;
      q("[data-page]").textContent = tr(`Página ${page} de ${pages}`, `Page ${page} of ${pages}`);
      actionButton("prev").disabled = busy || page === 1;
      actionButton("next").disabled = busy || page >= pages;
    }
    function offerLabel(offer) {
      const kind = offer.type === "sale" ? tr("Venta","Sale") : offer.type === "temporary_rental" ? tr("Renta temporal","Short-term rental") : tr("Renta","Rental");
      const period = {daily:tr("día","day"),weekly:tr("semana","week"),monthly:tr("mes","month"),yearly:tr("año","year")}[offer.period];
      const price = offer.price != null && Number(offer.price)>0 ? `${offer.currency} ${Number(offer.price).toLocaleString(locale)}` : tr("Precio a consultar","Price on request");
      return [kind, price + (offer.unit === "sqm" ? "/m²" : "") + (period ? "/"+period : ""), offer.duplicate ? tr("Ya registrada","Already listed") : !offer.compatible && tr("Requiere revisión","Needs review")].filter(Boolean).join(" · ");
    }
    function matchNote(item) {
      const other = item.duplicate;
      if (!other) return "";
      const reference = [other.title, other.sourceId, other.mls && other.mls !== other.sourceId && "MLS "+other.mls,
        other.area > 0 && other.area+" m²", !(other.area > 0) && other.lot > 0 && other.lot+tr(" m² de terreno"," m² lot"),
        other.price > 0 && other.currency && other.currency+" "+Number(other.price).toLocaleString(locale)+(other.priceUnit === "sqm" ? "/m²" : "")];
      const heading = matchKind(item) === "code" ? tr("Mismo MLS o código","Same MLS or ID") : tr("Mismo título y ubicación","Same name and location");
      return `<p class="eb-check"><strong>${heading}</strong> · ${reference.filter(Boolean).map(esc).join(" · ")}</p>`;
    }
    const stamp = value => new Date(value).toLocaleString(locale,{timeZone:"America/Cancun",dateStyle:"medium",timeStyle:"short"});
    function arrival(item) {
      if (!item.firstImportedAt) return "";
      const mins=Math.max(0,Math.floor((Date.now()-Date.parse(item.firstImportedAt))/60000));
      const unit=mins>=1440?"day":mins>=60?"hour":"minute", n=Math.floor(mins/(unit==="day"?1440:unit==="hour"?60:1));
      const ago=mins?new Intl.RelativeTimeFormat(locale,{numeric:"auto"}).format(-n,unit):tr("ahora","just now");
      return `<p class="eb-arrival">${tr("Importada ","Imported ")}${esc(ago)} · ${esc(stamp(item.firstImportedAt))} ${tr("(Cancún)","(Cancun)")}</p>`;
    }
    function syncReport(report) {
      const node=q("[data-sync-report]");
      node.hidden=!report;
      if(!report)return;
      const keywords=report.kind==="keywords";
      const counts=keywords ? [] : [
        [report.added,tr("nuevas","new")],[report.updated,tr("actualizadas","updated")],
        [report.withdrawn,tr("retiradas","withdrawn")],[report.duplicates,tr("posibles duplicados","possible duplicates")]];
      counts.push([report.errors,tr("errores","errors")]);
      node.innerHTML=`<strong>${keywords?tr("Actualización de keywords","Keyword refresh"):tr("Última sincronización","Last sync")}</strong>
        <p>${counts.map(([count,label])=>Number(count)+" "+label).join(" · ")}</p>
        ${report.checked?`<p>${tr("Campo de descripción privada en ","Private description field in ")}${report.fieldPresent} ${tr("de","of")} ${report.checked} · ${report.received} ${tr("con texto o cadena vacía","string values")} · ${report.withTerms} ${tr("con palabras clave","with keywords")}</p>`:""}
        ${report.checked>report.received?`<small>${tr("Donde no llegó texto se conservó la información anterior. Puedes agregar términos manuales.","Previous data was kept where no text was returned. You can add terms manually.")}</small>`:""}
        ${!keywords?button("see-new",tr("Ver propiedades nuevas","View new listings")):""}`;
    }
    function row(item, listingView) {
      const view=group(item);
      const isRemoved = item.status === "removed";
      const possible = isDuplicate(item) && matchKind(item) === "title";
      const actions = [];
      const multipleOffers = !item.propertyId && item.operationOptions?.length > 1;
      const needsOfferReview = !item.propertyId && !item.operationOptions?.some(selectable);
      const usable = view === "ready" || (view === "list" && item.readyForPublication == null && !needsOfferReview &&
        (item.propertyId || (item.photoCount !== 0 && !item.selectionChanged && !item.detailError)));
      if (usable && ["disabled","pending"].includes(item.status)) {
        if (multipleOffers) actions.push(offerPicker(item));
        actions.push(button("activate",tr("Publicar en la web","Publish to site"),true));
      }
      if (isRemoved) {
        if (!item.reviewNote && item.revision) actions.push(button("removal-note",tr("Añadir justificación","Add reason")));
        actions.push(button("restore",tr("Restaurar para revisión","Restore for review")));
      }
      else {
        const canPrepare = !item.propertyId && !isDuplicate(item) && ["ready","list"].includes(view) && !needsOfferReview && !item.selectionChanged && !item.detailError;
        if (canPrepare && multipleOffers && !usable) actions.push(offerPicker(item));
        if (item.propertyId || canPrepare) actions.push(button("editor",tr("Editar publicación","Edit listing"),view==="list" && !usable));
        if (item.localDraft && view!=="unavailable" && (!isDuplicate(item) || possible))
          actions.push(button("draft-details",possible ? tr("Distinguir unidad","Identify unit") : tr("Ubicación y descripción","Location and description")));
        if (item.revision && view==="list")
          actions.push(button("move-ready",tr("Pasar a Listas para publicar","Move to Ready to publish")));
        if (item.revision && view==="ready")
          actions.push(button("move-review",tr("Pasar a Por revisar","Move to Needs review")));
        if (item.propertyId) actions.push(button("source",tr("Ver original","View source")));
        else actions.push(button("edit",canPrepare ? tr("Ajustes rápidos","Quick edits") : tr("Revisar y editar","Review & edit")));
        if (["active","pending","duplicate"].includes(item.status) && view !== "unavailable")
          actions.push(button("disable",isDuplicate(item) && !possible ? tr("Deshabilitar copia","Disable copy") : tr("Desactivar","Disable")));
        actions.push(button("remove",isDuplicate(item) && !possible ? tr("Retirar copia","Remove copy") : tr("Retirar","Remove")));
      }
      const meta = [item.id, item.internalId && item.internalId !== item.id && "MLS " + item.internalId, item.type, item.location];
      const classification=[item.areaName,item.developmentName].filter(value=>value && !fold(item.location || "").includes(fold(value))).join(" · ");
      const facts = [item.beds && item.beds+tr(" rec."," beds"), item.baths && item.baths+tr(" baños"," baths"),
        item.area && item.area+" m²", !item.area && item.lot && item.lot+tr(" m² de terreno"," m² lot")].filter(Boolean);
      const offers = item.propertyId ? [{ type:item.operation === "sale" ? "sale" : "rental", price:item.price, currency:item.currency,unit:item.priceUnit,compatible:true }] : item.operationOptions || [];
      const count = item.photoCount;
      const sourceLabel = statusLabel(item.sourceStatus || "unknown");
      const state = view === "ready" || view === "unavailable" ? view :
        view === "list" ? "review" : item.status;
      const badge = view === "unavailable" ? sourceLabel : view==="list" ? tr("Revisar información","Review details") :
        possible && item.status === "duplicate" ? tr("Posible duplicada","Possible duplicate") : statusLabel(state);
      const issueNames = {title:tr("título","title"),type:tr("tipo","type"),zone:tr("zona","zone"),map:tr("ubicación exacta","exact location"),
        description:tr("descripción","description"),photos:tr("fotos","photos"),offer:tr("operación y precio","offer and price")};
      const missing = (item.missingFields || []).map(key=>issueNames[key]).filter(Boolean);
      const photoLabel = count == null ? tr("Revisar fotos","Check photos") : count === 1 ? tr("1 foto","1 photo") : count + tr(" fotos"," photos");
      return `<article class="eb-row" data-item="${esc(item.id)}">
        ${listingView === "ready" && !data.batch?.running ? `<label class="eb-pick"><input type="checkbox" data-select-item="${esc(item.id)}" aria-label="${esc(tr("Seleccionar ","Select ")+(item.title || item.id)+" · "+item.id)}">${tr("Seleccionar","Select")}</label>` : ""}
        <div class="eb-card">
          <div class="eb-cover">${item.imageUrl ? img(item.imageUrl) : ""}<span>${esc(photoLabel)}</span></div>
          <div class="eb-info"><div class="eb-heading"><h3>${esc(item.title || item.id)}</h3>${item.isNew?`<span class="eb-new">${tr("NUEVA","NEW")}</span>`:""}<span class="eb-status" data-status="${esc(state)}">${esc(badge)}</span></div>
          <p>${meta.filter(Boolean).map(esc).join(" · ")}</p>
          ${view==="list" && missing.length ? `<p class="eb-check">${tr("Falta confirmar","Check")} · ${esc(missing.join(", "))}</p>` : ""}
          ${isRemoved ? `<div class="eb-reason">
            <strong>${tr("Motivo del retiro","Reason for removal")}</strong>
            <p>${esc(item.reviewNote || tr("Retiro anterior sin motivo registrado.","Earlier removal without a recorded reason."))}</p>
            ${item.referenceMls ? `<p><b>${tr("Ficha conservada","Retained listing")} · MLS ${esc(item.referenceMls)}</b>${item.referenceTitle ? " · "+esc(item.referenceTitle) : ""}</p>` : ""}
          </div>` : view==="list" && item.reviewNote ? `<p class="eb-check">${esc(item.reviewNote)}</p>` : ""}
          ${classification?`<p class="eb-classification">${esc(classification)}</p>`:""}
          ${!isRemoved && item.mapReference ? `<p class="eb-classification">${item.mapReference.scope==="condominium"
            ? tr("Mapa del condominio","Condominium map") : tr("Mapa del edificio","Building map")} · ${esc(item.mapReference.name)}</p>` : ""}
          ${arrival(item)}
          ${item.createdAtSource?`<small>${tr("Creada en EasyBroker","Created in EasyBroker")} · ${esc(stamp(item.createdAtSource))}</small>`:""}
          ${item.isNew?button("review",tr("Marcar como revisada","Mark as reviewed")):""}
          <p><strong>${offers.map(offer => esc(offerLabel(offer))).join(" / ")}</strong>${facts.length ? " · "+facts.map(esc).join(" · ") : ""}</p>
          ${item.descriptionPreview ? `<p class="eb-excerpt">${esc(item.descriptionPreview)}</p>` : item.photoCount != null ? `<p class="eb-check">${tr("Falta descripción","Missing description")}</p>` : ""}
          ${isRemoved ? "" : matchNote(item)}
          ${!isRemoved && item.privateKeywords?'<div data-private-terms></div>':""}
          ${view === "list" && !item.propertyId && (!item.title?.trim() || !item.type?.trim() || !item.location?.trim()) ? `<p class="eb-check">${tr("Completa el título, el tipo y la ubicación.","Complete the title, property type and location.")}</p>` : ""}
          ${item.sourceChanged ? `<p class="eb-check">${tr("Hay cambios en EasyBroker. Tu edición local se conserva.","EasyBroker has changes. Your local edits are preserved.")}</p>` : ""}
          ${item.selectionChanged || item.detailError || (view === "list" && !item.propertyId && !item.photoCount) ? `<p class="eb-check">${tr("Revisa la galería antes de publicar.","Check the gallery before publishing.")}</p>` : ""}
          ${needsOfferReview && usable === false && view === "list" ? `<p>${tr("Revisa la operación, moneda y precio en EasyBroker antes de publicar.","Review the offer, currency and pricing in EasyBroker before publishing.")}</p>` : ""}
          </div>
        </div><div class="eb-actions" data-row-actions>${actions.join("")}</div></article>`;
    }
    function choices(reset = false) {
      const items = data?.items?.filter(item => inView(item,view)) || [];
      const filter = q("[data-filter]"), type = q("[data-type]");
      const states = view === "unavailable"
        ? ["not_published","sold","rented","reserved","suspended","flagged","disapproved","unknown","missing"]
        : view === "duplicates" ? ["code","title"] : view === "list" ? ["pending","disabled"] : [];
      const old = reset ? "" : filter.value, typeValue = reset ? "" : type.value;
      filter.innerHTML = option("",tr("Todos","All"))+states.map(code => {
        const n = items.filter(i => stateIn(i, view) === code).length;
        return option(code, statusLabel(code)+" ("+n+")");
      }).join("");
      q("[data-status-label]").hidden = !states.length;
      const media = q("[data-media]");
      for (const opt of media.options) opt.hidden = view === "ready" && !["","edited"].includes(opt.value);
      media.closest("label").hidden = view === "ready" && !items.some(item=>item.edited);
      if (media.closest("label").hidden) media.value = "";
      q("[data-status-caption]").textContent = view === "duplicates" ? tr("Coincidencia","Match by") :
        view === "unavailable" ? tr("Estado en EasyBroker","EasyBroker status") : tr("Estado en la web","Site status");
      type.innerHTML = option("",tr("Todos","All"))+[...new Set(items.map(i=>i.type).filter(Boolean))].sort().map(t=>option(t,t)).join("");
      if (old) filter.value = old;
      if (typeValue && [...type.options].some(opt=>opt.value===typeValue)) type.value=typeValue;
      q("[data-new-label]").hidden = !["ready","list"].includes(view);
      q("[data-order-label]").hidden = view==="new";
      if (reset) {
        q("[data-only-new]").checked=false;
        q("[data-order]").value="recent";
        q("[data-operation]").value = q("[data-search]").value = q("[data-media]").value = "";
        page=1;
      }
    }
    function showRows() {
      const all = data?.items || [];
      const firstSync = !all.length && !data?.lastSyncAt;
      for (const [key,label] of Object.entries(views)) {
        const tab = actionButton(key);
        tab.setAttribute("aria-pressed", String(view === key));
        tab.textContent = firstSync ? label : `${label} (${all.filter(i=>inView(i,key)).length})`;
      }
      q("[data-filters]").hidden = !all.some(item => inView(item,view));
      const guides = {
        new: tr("Últimos ingresos pendientes, del más reciente al más antiguo. Abrir una ficha no la marca como revisada.","Newest arrivals first. Opening a listing does not mark it as reviewed."),
        ready: tr("Selecciona las fichas que quieras publicar o edítalas primero en privado.",
          "Select the listings you want to publish or edit them privately first."),
        list: tr("Completa los datos, guarda los cambios y pasa la ficha a Listas para publicar. Seguirá privada.",
          "Complete the details, save and move the listing to Ready to publish. It will stay private."),
        active: tr("Estas propiedades ya se ven en tu web. Puedes editar la ficha local o desactivarla.",
          "These properties are already on your site. Edit the local listing or disable it."),
        duplicates: tr("Estas fichas están ocultas. Si solo coinciden el título y la ubicación, compara el MLS, la superficie y el precio. Esas fichas se revisan una por una.",
          "These listings are hidden. If only the name and location match, compare the MLS, size and price. Review those listings individually."),
        unavailable: tr("Filtra por estado para distinguir vendidas, rentadas, reservadas y fichas sin publicar. Se conservan para consulta.",
          "Filter by status to find sold, rented, reserved and unpublished listings. These are kept for reference."),
        removed: tr("Aquí también aparecen las copias detectadas al comparar otras bandejas con el inventario. Puedes buscar por MLS o por motivo y restaurar sin publicar.",
          "Includes copies found by comparing other tabs against the inventory. Search by MLS or reason and restore without publishing."),
      };
      q("[data-view-guide]").textContent = firstSync ? "" : guides[view];
      const rows = selection();
      updatePaging();
      const byCode = rows.filter(i=>matchKind(i) === "code").length;
      const retained = rows.filter(i=>i.referenceMls).length;
      const summary = view === "removed" ? tr(` · Con referencia: ${retained} · Sin referencia: ${rows.length-retained}`, ` · With reference: ${retained} · Without reference: ${rows.length-retained}`)
        : view === "duplicates" ? tr(` · ${byCode} por código · ${rows.length-byCode} solo por título y ubicación`, ` · ${byCode} by ID · ${rows.length-byCode} by name and location only`)
        : view === "unavailable" && !q("[data-filter]").value
          ? [...new Set(rows.map(i=>i.sourceStatus))].map(code => " · "+statusLabel(code)+" ("+rows.filter(i=>i.sourceStatus===code).length+")").join("") : "";
      const bulk = actionButton("remove-duplicates");
      bulk.hidden = view !== "duplicates" || byCode < 2;
      bulk.textContent = tr(`Retirar ${byCode} duplicados por código`, `Remove ${byCode} ID matches`);
      q("[data-count]").textContent = rows.length
        ? tr(`${(page-1)*pageSize+1}–${Math.min(page*pageSize,rows.length)} de ${rows.length}`, `${(page-1)*pageSize+1}–${Math.min(page*pageSize,rows.length)} of ${rows.length}`) + summary : "";
      const empty = firstSync
        ? (data?.configured ? tr("Pulsa «Sincronizar inventario» para ver las fichas.", "Select Sync inventory to see listings.") :
          tr("Después de conectar y sincronizar, verás aquí los resultados.", "Connect and sync to see results here."))
        : !q("[data-filters]").hidden ? tr("No hay resultados con estos filtros.","No listings match these filters.")
        : view === "ready" ? tr("No quedan fichas listas para publicar. Consulta «Por revisar» para completar las pendientes.",
            "No listings are ready to publish. Open Needs review to complete pending listings.")
        : tr("No hay propiedades en esta vista.","No listings in this view.");
      q("[data-rows]").innerHTML = rows.length ? rows.slice((page-1)*pageSize, page*pageSize).map(item=>row(item,view)).join("") : `<p class="eb-empty">${empty}</p>`;
      for (const host of q("[data-rows]").querySelectorAll("[data-private-terms]")){
        const item=rows.find(i=>i.id===host.closest("[data-item]").dataset.item);
        editorKeywords(host,item.id,ctx,item.privateKeywords,state=>{
          item.privateKeywords=state;
          selected.delete(item.id);
          item.revision=state.revision;
          if(item.batchRevision) item.batchRevision=item.localRevision ? state.revision+"."+item.localRevision : state.revision;
          host.closest("[data-item]").querySelector("[data-select-item]")?.removeAttribute("checked");
          paintSelection();
        });
      }
      paintSelection(rows);
      lockBatchActions();
    }
    async function load() {
      const next = await ctx.api(base, {cache:"no-store"});
      if (!current()) return;
      if (!Array.isArray(next.items)) throw new Error(tr("No se pudo leer el inventario.","Unable to read the inventory."));
      data = next;
      if (ctx.classify) await ctx.classify(data.items);
      if (!current()) return;
      const currentItems = new Map(data.items.map(i=>[i.id,i]));
      for (const [id, revision] of selected) {
        const item = currentItems.get(id);
        if (!item || group(item) !== "ready" || item.batchRevision !== revision) selected.delete(id);
      }
      const focus = focusProperty && data.items.find(i=>i.propertyId === focusProperty);
      focusProperty = null;
      if (focus) view = group(focus);
      choices(Boolean(focus));
      if (focus) page = 1+Math.floor(selection().indexOf(focus)/pageSize);
      const step = !next.configured ? 0 : next.lastSyncAt || next.items.length ? 2 : 1;
      host.querySelectorAll(".eb-steps li").forEach((li, index) => {
        if (index === step) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
      });
      q(".eb-steps").hidden = step === 2;
      const date = next.lastSyncAt && new Date(next.lastSyncAt);
      const lastSync = date && Number.isFinite(date.getTime()) ? stamp(date)+" (Cancún)" : "";
      const connection = next.configured ? tr("Conexión configurada.","Connection configured.")
        : ctx.canConfigure ? tr("Guarda la clave para habilitar la sincronización.","Save the API key to enable syncing.")
        : tr("Un administrador debe configurar la clave API.","An administrator needs to configure the API key.");
      q("[data-connection]").textContent = connection + (lastSync ? tr(" Última sincronización: "," Last sync: ")+lastSync : "");
      const config = q("[data-config]");
      if (config) {
        config.hidden = next.configurationSource === "environment";
        config.open = !next.configured;
        q("[data-key-form] button").className = next.configured ? "ghost-button" : "primary-button";
      }
      syncReport(next.lastReport);
      renderReport(next.batch);
      showRows();
      if (next.batch?.running) schedulePoll();
      if (focus) {
        const back = [...host.querySelectorAll("[data-item]")].find(el=>el.dataset.item === focus.id);
        back?.scrollIntoView({block:"center",behavior:"instant"});
      }
      return next.progress;
    }
    function showGallery(form, listing, sourceOnly) {
      const photos = listing.photos || [];
      const keys = [...(listing.photoKeys || [])];
      const byKey = new Map(photos.map(photo => [photo.key, photo]));
      const host = form.querySelector("[data-gallery]");
      const draw = () => {
        const cover = byKey.get(keys[0]);
        host.innerHTML = `<div class="eb-actions"><strong>${tr("Fotografías","Photos")} · ${keys.length} / ${photos.length}</strong>
          ${sourceOnly || !photos.length ? "" : button("reset-gallery",tr("Usar orden original","Restore original order"))}</div>
          ${!photos.length ? `<p>${tr("EasyBroker no devolvió fotos. Si acabas de subirlas, vuelve a sincronizar.","No photos returned. If you just uploaded them, sync again.")}</p>` : ""}
          ${!sourceOnly && photos.length > 60 ? `<p>${tr("Selecciona hasta 60 fotos.","Choose up to 60 photos.")}</p>` : ""}
          ${cover ? `<figure>${img(cover.url,cover.title)}<figcaption>${esc(cover.title || tr("Portada","Cover"))}</figcaption></figure>` : ""}
          <div class="eb-thumbs">${photos.map((photo,index) => {
            const pos = keys.indexOf(photo.key);
            return `<div data-photo="${esc(photo.key)}" class="eb-thumb${pos<0?" is-excluded":""}">
              <button type="button" data-photo-action="view" aria-label="${tr("Ampliar foto","Preview photo")} ${index+1}">${img(photo.url, photo.title)}</button>
              ${sourceOnly ? "" : `<label><input type="checkbox" data-include ${pos>=0?"checked":""}>${tr("Foto","Photo")} ${index+1}</label>
              ${pos < 0 ? "" : pos === 0 ? `<strong>${tr("Portada","Cover")}</strong>` : `<button type="button" data-photo-action="cover">${tr("Usar de portada","Set as cover")}</button>`}`}
            </div>`;
          }).join("")}</div>`;
        form.querySelector("[name=photoKeys]").value = JSON.stringify(keys);
      };
      const refreshed = (target, selector) => {
        const top = host.querySelector(".eb-thumbs").scrollTop;
        draw();
        host.querySelector(".eb-thumbs").scrollTop = top;
        const el = [...host.querySelectorAll("[data-photo]")].find(e=>e.dataset.photo===target);
        el?.querySelector(selector)?.focus({preventScroll:true});
      };
      host.addEventListener("click", event => {
        if (event.target.closest("[data-action=reset-gallery]")) {
          keys.splice(0, keys.length, ...photos.slice(0,60).map(p=>p.key));
          draw();
          return;
        }
        const control = event.target.closest("[data-photo-action]");
        if (!control) return;
        const key = control.closest("[data-photo]").dataset.photo;
        if (control.dataset.photoAction === "cover" && keys.includes(key)) {
          keys.splice(keys.indexOf(key),1);
          keys.unshift(key);
          refreshed(key, "[data-include]");
        } else {
          const photo = byKey.get(key);
          const figure = host.querySelector("figure");
          if (!figure) return;
          figure.innerHTML = img(photo.url,photo.title)+`<figcaption>${esc(photo.title || listing.title)}</figcaption>`;
          figure.scrollIntoView({block:"nearest"});
        }
      });
      host.addEventListener("change", event => {
        if (!event.target.matches("[data-include]")) return;
        const key = event.target.closest("[data-photo]").dataset.photo;
        if (event.target.checked && keys.length >= 60) {
          event.target.checked = false;
          feedback(tr("Puedes seleccionar hasta 60 fotos.","Choose up to 60 photos."),true);
          return;
        }
        if (event.target.checked) keys.push(key);
        else keys.splice(keys.indexOf(key),1);
        refreshed(key, "[data-include]");
      });
      draw();
    }
    function draftDetails(target, item, property) {
      if (!property || property.id !== item.propertyId || property.easyBrokerId !== item.id ||
          property.status !== "draft" || property.isPublic || !property.updatedAt)
        throw new Error(tr("La ficha cambió. Actualiza el inventario.","The listing changed. Refresh the inventory."));
      const linked = Boolean(property.developmentId);
      const zones = [...(document.querySelector("#listingMainArea")?.options || [])].filter(o=>o.value);
      const zoneId = property.catalogData?.locationId || "";
      const zoneOptions = zones.map(z=>`<option value="${esc(z.value)}" ${z.value===zoneId?"selected":""}>${esc(z.textContent)}</option>`).join("");
      target.querySelector("[data-row-actions]").hidden=true;
      target.insertAdjacentHTML("beforeend",`<form class="eb-edit" data-edit-form>
        <div class="eb-actions"><strong>${esc(item.id)} · ${tr("Editar en privado","Edit privately")}</strong>
          ${button("cancel",tr("Cerrar","Close"))}</div>
        ${item.duplicate ? `<p>${tr("Compara la superficie, la operación y el precio. Si es otra unidad, identifica el inmueble en el título. Se volverá a comprobar al guardar.","Check the area, transaction and price. If this is a different unit, identify it in the title. We will check it again when you save.")}</p>` : ""}
        <label>${tr("Título de la ficha","Listing title")}<input name="title" required maxlength="300" value="${esc(property.titleEs||item.title)}"></label>
        <div class="eb-edit-columns">
          <div class="eb-fields">
            ${linked ? `<p>${tr("La ubicación proviene del desarrollo. Para cambiarlo, abre Editar publicación.","Location comes from the development. Use Edit listing to change it.")}</p>` : `
              ${zoneOptions ? `<label>${tr("Zona principal","Main zone")}<select name="locationId"><option value="">${tr("Conservar zona actual","Keep current zone")}</option>${zoneOptions}</select></label>` : ""}
              <label>${tr("Zona o localidad","Neighborhood or town")}<input name="zone" required maxlength="300" value="${esc(property.zone || "")}"></label>
              <label>${tr("Coordenadas o enlace de Google Maps","Coordinates or Google Maps link")}<input name="pin" autocomplete="off" placeholder="21.160899, -86.805907" value="${property.latitude!=null && property.longitude!=null?esc(property.latitude+", "+property.longitude):""}"></label>
              <label>${tr("Ubicación visible al publicar","Location when published")}<select name="precision">
                ${[["hidden",tr("Oculta","Hidden")],["approximate",tr("Aproximada","Approximate")],["exact",tr("Exacta","Exact")]].map(([key,label])=>`<option value="${key}" ${key===property.locationPrecision?"selected":""}>${label}</option>`).join("")}
              </select></label>`}
          </div>
          <div class="eb-fields">
            <label>${tr("Descripción en español","Spanish description")}<textarea name="description" rows="7" maxlength="50000" required>${esc(property.descriptionEs||"")}</textarea></label>
            <details ${property.descriptionEnStored?"open":""}><summary>${tr("Descripción en inglés","English description")}</summary>
              <textarea aria-label="${tr("Descripción en inglés","English description")}" name="descriptionEn" rows="5" maxlength="50000">${esc(property.descriptionEnStored||"")}</textarea></details>
          </div>
        </div>
        <p data-row-feedback role="status"></p>
        <div class="eb-actions"><button class="primary-button" type="submit">${tr("Guardar sin publicar","Save without publishing")}</button>${button("cancel",tr("Cancelar","Cancel"))}</div>
      </form>`);
      const form=target.querySelector("[data-edit-form]");
      form.review={draft:property,initial:JSON.stringify([...new FormData(form)])};
      form.addEventListener("keydown",e=>{
        if(e.key==="Enter" && e.target.matches("input")) e.preventDefault();
      });
      form.scrollIntoView({block:"start"});
    }
    async function saveDraftDetails(form) {
      const property=form.review.draft;
      const initial=new Map(JSON.parse(form.review.initial));
      const changes=Object.fromEntries([...new FormData(form)].filter(([key,value])=>value!==initial.get(key)).map(([key,value])=>[key,value.trim()]));
      if (!Object.keys(changes).length) { showRows(); setBusy(false); return; }
      const patch={savePrivately:true,preserveImages:true,expectedUpdatedAt:property.updatedAt};
      const invalid=(name,message)=>{
        form.querySelector("[data-row-feedback]").textContent=message;
        form.elements.namedItem(name)?.focus();
      };
      for (const key of ["title","description","descriptionEn","zone"]) {
        if (!(key in changes)) continue;
        if (!changes[key] && key!=="descriptionEn") return invalid(key,tr("Completa el campo.","Complete this field."));
        patch[key]=changes[key];
      }
      if (changes.locationId) {
        patch.catalogData={...property.catalogData,locationId:changes.locationId};
        patch.classificationChanged=true;
      }
      if ("precision" in changes) patch.locationPrecision=changes.precision;
      if ("pin" in changes || changes.precision==="exact") {
        const pin=window.PccPublicListingDetails.parsePlacePin(form.elements.namedItem("pin").value.trim());
        if (!pin) return invalid("pin",tr("Usa las coordenadas o el enlace completo al lugar.","Use coordinates or the full place link."));
        if ("pin" in changes) Object.assign(patch,{latitude:pin.latitude,longitude:pin.longitude});
      }
      await act(async()=>{
        await ctx.api("/api/admin/properties/"+encodeURIComponent(property.id),{method:"PUT",body:patch,retry:false});
        ctx.invalidateInventory();
      },tr("Cambios guardados en privado.","Saved privately."));
      if (current() && !q("[data-edit-form]")) {
        const row = [...host.querySelectorAll("[data-item]")].find(el=>el.dataset.item===property.easyBrokerId);
        (row || q("[data-feedback]")).scrollIntoView({block:"nearest"});
      }
    }
    async function editInline(target, item, draft=false) {
      pendingReview = target;
      setBusy(true);
      const control = target.querySelector(draft ? "[data-action=draft-details]" : "[data-action=edit], [data-action=source]");
      const before = control.textContent;
      control.textContent = tr("Cargando ficha…","Loading listing…");
      try {
        const result = await ctx.api(itemPath(item)+(draft?"/editor":""),{cache:"no-store"});
        if (!current() || pendingReview !== target) return;
        if (draft) return draftDetails(target,item,result.property);
        const sourceOnly = result.linked;
        const listing = sourceOnly ? result.original : result.listing;
        if (!listing) throw new Error(tr("Sincroniza para descargar el detalle.","Sync to download listing details."));
        const textField = (key, label, max, required = false) =>
          `<label>${esc(label)}<input name="${key}" value="${esc(listing[key])}" maxlength="${max}" ${required ? "required" : ""}></label>`;
        const numberField = (key,label,step="1",value=listing[key]) =>
          `<label>${esc(label)}<input name="${key}" type="number" step="${step}" min="0" inputmode="${step==="1"?"numeric":"decimal"}" value="${esc(value)}"></label>`;
        const ops = listing.operationOptions || [];
        const price = ops.length === 1 && ops[0].compatible && ops[0].price != null ? ops[0] : null;
        target.querySelector("[data-row-actions]").hidden = true;
        target.insertAdjacentHTML("beforeend", `<form data-edit-form class="eb-edit">
          <div class="eb-actions"><strong>${sourceOnly ? tr("Original en EasyBroker","EasyBroker original") : tr("Editar antes de publicar","Edit before publishing")}</strong>
            ${button("cancel",tr("Cerrar","Close"))}</div>
          <div class="eb-edit-columns">
            <div class="eb-fields">
              <fieldset ${sourceOnly ? "disabled" : ""}>
                ${textField("title",tr("Título","Title"),300,true)}
                ${textField("location",tr("Ubicación","Location"),300)}
                <label>${tr("Descripción","Description")}<textarea name="description" maxlength="50000" rows="8">${esc(listing.description)}</textarea></label>
                <div class="eb-pair">${textField("type",tr("Tipo de propiedad","Property type"),70,true)}
                  ${price ? numberField("price",offerLabel(price).split(" · ")[0]+" · "+price.currency+(price.unit==="sqm"?" /m²":""),"any",price.price) : ""}
                  ${numberField("beds",tr("Recámaras","Bedrooms"))}${numberField("baths",tr("Baños","Bathrooms"))}
                  ${numberField("parking",tr("Estacionamientos","Parking spaces"))}${numberField("area",tr("Construcción (m²)","Floor area (m²)"),"any")}
                  ${numberField("lot",tr("Terreno (m²)","Lot (m²)"),"any")}
                </div>
                <label>${tr("Amenidades separadas por comas","Amenities separated by commas")}<textarea name="amenities" rows="3">${esc((listing.amenities || []).join(", "))}</textarea></label>
              </fieldset>
              ${listing.address ? `<p>${esc(listing.address)}</p>` : ""}
              ${ops.map(o=>`<div>${esc(offerLabel(o))}</div>`).join("")}
            </div>
            <div data-gallery></div>
          </div>
          <input type="hidden" name="photoKeys">
          <p data-row-feedback role="alert" class="is-error"></p>
          <div class="eb-actions">${sourceOnly ? "" : `<button type="submit" class="primary-button">${tr("Guardar cambios","Save changes")}</button>`}${button("cancel",sourceOnly ? tr("Cerrar","Close") : tr("Cancelar","Cancel"))}</div></form>`);
        const form = target.querySelector("[data-edit-form]");
        form.review = { listing, price, revision:result.revision, sourceOnly };
        showGallery(form, listing, sourceOnly);
        form.review.initial = JSON.stringify([...new FormData(form)]);
        if (listing.selectionChanged) feedback(tr("EasyBroker quitó una foto. Confirma la nueva selección.","EasyBroker removed a photo. Confirm the new selection."),true);
        form.scrollIntoView({block:"start"});
      } catch(error) {
        if (current() && pendingReview === target) { feedback(error.message,true); q("[data-feedback]").scrollIntoView({block:"center"}); }
      } finally {
        if (current() && pendingReview === target) {
          pendingReview = null;
          control.textContent=before;
          setBusy(false);
        }
      }
    }
    function changedFields(form) {
      const { listing, price, revision } = form.review;
      const patch = {};
      for (const field of ["title","location","description","type"]) {
        const value = form.elements[field].value.trim();
        if (value !== (listing[field] || "")) patch[field] = value;
      }
      for (const name of ["beds","baths","parking","lot","area"]) {
        const value = Number(form.elements[name].value);
        if (value !== (listing[name] || 0)) patch[name] = value;
      }
      if (price && Number(form.elements.price.value) !== price.price)
        patch.offer = {key:price.key,price:Number(form.elements.price.value)};
      const amenities = form.elements.amenities.value;
      if (amenities !== (listing.amenities || []).join(", ")) patch.amenities=amenities.split(",").map(v=>v.trim()).filter(Boolean);
      const selected = form.elements.photoKeys.value;
      if (listing.selectionChanged || selected !== JSON.stringify(listing.photoKeys)) patch.photoKeys=JSON.parse(selected);
      return Object.keys(patch).length ? { ...patch,revision } : null;
    }
    function renderReport(batch) {
      const report = q("[data-batch-report]");
      report.hidden = !batch;
      if (!batch) return;
      const title = batch.running ? tr("Publicando en la web","Publishing to the site") :
        batch.interrupted ? tr("Publicación interrumpida","Publication interrupted") : tr("Publicación finalizada","Publication complete");
      const summary = tr(`${batch.processed} de ${batch.total} procesadas · ${batch.published} publicadas · ${batch.failures.length} con errores`,
        `${batch.processed} of ${batch.total} processed · ${batch.published} published · ${batch.failures.length} failed`);
      const expanded = report.querySelector("details")?.open;
      report.innerHTML = `<div role="status"><strong>${title}</strong><p>${summary}</p></div>
        ${batch.running ? `<progress max="${batch.total}" value="${batch.processed}" aria-label="${title}"></progress>
          <p>${tr("Puedes salir del panel. Las fichas se actualizarán al terminar.","You can leave the panel. Listings will refresh when finished.")}</p>` : ""}
        ${batch.failures.length ? `<details ${expanded || !batch.running ? "open" : ""}><summary>${tr("Revisar errores","Review errors")}</summary><ul>
          ${batch.failures.map(f=>`<li><strong>${esc(f.id)}</strong> · ${esc(f.message)}</li>`).join("")}</ul></details>` : ""}`;
    }
    let pollTimer;
    function schedulePoll() {
      clearTimeout(pollTimer);
      pollTimer = setTimeout(async () => {
        if (!current()) return;
        try {
          const {batch} = await ctx.api(base+"/publications",{cache:"no-store"});
          if (!current()) return;
          if (batch?.running) {
            data.batch = batch;
            renderReport(batch);
            feedback("");
            schedulePoll();
          } else {
            ctx.invalidateInventory();
            await load();
            if (current()) { setBusy(false); feedback(""); }
          }
        } catch (error) {
          if (!current()) return;
          feedback(tr("Reconectando para consultar el progreso…","Reconnecting to check progress…"),true);
          schedulePoll();
        }
      }, 2500);
    }
    async function publishSelected() {
      if (!selected.size || view !== "ready" || data.batch?.running) return;
      for (const select of host.querySelectorAll("[data-batch-options] select")) {
        if (!select.reportValidity()) return;
      }
      const items = selection().filter(i=>selected.has(i.id)).map(i=>({
        id:i.id, revision:selected.get(i.id), ...(!i.propertyId && i.operationOptions.length>1 ? {operationKey:offersById.get(i.id)} : {}),
      }));
      if (!items.length || items.length !== selected.size) return;
      const confirmed = await ctx.confirmAction(
        tr(`Se publicarán en tu web las ${items.length} fichas seleccionadas, incluidas las de otras páginas, con sus fotos y descripciones. Se comprobarán la disponibilidad y los duplicados antes de cada publicación.`,
          `Publish the ${items.length} selected listings across all pages with photos and descriptions? Availability and duplicates will be checked before each publication.`),
        tr(`Publicar en la web (${items.length})`,`Publish to site (${items.length})`));
      if (!confirmed || !current() || busy) return;
      setBusy(true);
      try {
        const result = await ctx.api(base+"/publications",{method:"POST",body:{items},timeoutMs:90000});
        if (!current()) return;
        selected.clear();
        offersById.clear();
        data.batch = result.batch;
        renderReport(result.batch);
        showRows();
        feedback("");
        q("[data-batch-report]").scrollIntoView({block:"center"});
        schedulePoll();
      } catch (error) {
        if (!current()) return;
        await load().catch(()=>{});
        if (current()) feedback(error.message,true);
      } finally { if (current()) setBusy(false); }
    }
    async function syncProgress(job) {
      while (job?.running && current()) {
        feedback(job.total
          ? tr(`Revisando fichas · ${job.processed} de ${job.total}`, `Checking listings · ${job.processed} of ${job.total}`)
          : tr("Consultando inventario y estados…","Checking inventory and statuses…"));
        await new Promise(resolve=>setTimeout(resolve,1600));
        if (!current()) return;
        job=await ctx.api(base+"/sync",{cache:"no-store"});
      }
      if (job?.error) throw new Error(job.error);
      ctx.invalidateInventory();
    }
    async function act(run, message) {
      if (busy || !current()) return;
      setBusy(true);
      feedback(tr("Procesando…","Working…"));
      try {
        await run();
        if (!current()) return;
        await load();
        if (current()) feedback(message);
      } catch (error) {
        if (!current()) return;
        if (error.status === 409 && !q("[data-edit-form]")) await load().catch(()=>{});
        if (current()) {
          feedback(error.message || tr("Intenta de nuevo.","Please try again."), true);
          (q("[data-row-feedback]") || q("[data-feedback]")).scrollIntoView({block:"center"});
        }
      } finally { if (current()) setBusy(false); }
    }
    host.addEventListener("error", event => {
      if (event.target.matches?.(".eb-row img")) {
        const mark=document.createElement("span");
        mark.className="eb-failed";
        mark.textContent=tr("No se pudo cargar la foto","Could not load photo");
        event.target.replaceWith(mark);
      }
    },{capture:true,signal:controller.signal});
    host.addEventListener("input", event => {
      if (event.target.matches("[data-search]")) { selected.clear(); page = 1; showRows(); }
    }, {signal: controller.signal});
    host.addEventListener("change", event => {
      const el = event.target;
      if (el.matches("[data-filters] select, [data-only-new]")) { selected.clear(); page = 1; showRows(); }
      if (el.matches("[data-offer]")) {
        offersById.set(el.dataset.offer,el.value);
        for (const select of host.querySelectorAll("[data-offer]")) {
          if (select.dataset.offer===el.dataset.offer) select.value=el.value;
        }
      }
      if (el.matches("[data-select-item],[data-page-select]")) {
        const rows = selection();
        const targets = el.matches("[data-page-select]") ? rows.slice((page-1)*pageSize,page*pageSize) :
          rows.filter(item=>item.id===el.dataset.selectItem);
        for (const item of targets) selectItem(item,el.checked);
        paintSelection(rows);
      }
    }, {signal: controller.signal});
    host.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.target;
      if (busy || !current() || !form.reportValidity()) return;
      if (form.matches("[data-key-form]")) {
        const key = form.elements.apiKey.value.trim();
        if (!key) { form.elements.apiKey.focus(); return; }
        form.reset();
        await act(()=>ctx.api(base+"/config",{method:"PUT",body:{apiKey:key}}),tr("Clave guardada. Puedes sincronizar el inventario.","API key saved. You can now sync the inventory."));
      } else if (form.matches("[data-edit-form]")) {
        if (form.review.sourceOnly) return;
        if (form.review.draft) return saveDraftDetails(form);
        const patch = changedFields(form);
        if (!patch) { showRows(); setBusy(false); return; }
        const id = form.closest("[data-item]").dataset.item;
        const path = base+"/items/"+encodeURIComponent(id);
        await act(()=>ctx.api(path,{method:"PATCH",body:patch}),tr("Cambios guardados.","Changes saved."));
        if (current() && !q("[data-edit-form]")) {
          const row = [...host.querySelectorAll("[data-item]")].find(el => el.dataset.item === id);
          (row || q("[data-feedback]")).scrollIntoView({block:"center"});
        }
      }
    }, {signal: controller.signal});
    host.addEventListener("click", async event => {
      const control = event.target.closest("[data-action]");
      if (!control || !current()) return;
      const action = control.dataset.action;
      if (Object.hasOwn(views,action)) {
        if ((busy && !pendingReview) || action === view) return;
        const form = q("[data-edit-form]");
        if (form && !form.review.sourceOnly && form.review.initial !== JSON.stringify([...new FormData(form)])) {
          const discard = await ctx.confirmAction(
            tr("Si cambias de pestaña, se perderán los cambios sin guardar de esta ficha.",
              "Switching tabs will discard unsaved changes to this listing."),
            tr("Descartar cambios y continuar","Discard changes and continue"));
          if (!discard || !current() || busy || !form.isConnected) return;
        }
        // Ignore late responses from the previous view, even on a quick round trip.
        const leavingReview = pendingReview || form;
        pendingReview = null;
        selected.clear();
        view = action;
        choices(true);
        showRows();
        if (leavingReview) { setBusy(false); feedback(""); }
        return;
      }
      if (busy) return;
      if (action === "apply-comparison" && ctx.canConfigure) {
        const input=q("[data-decisions]");
        let decisions;
        try { decisions=JSON.parse(input.value); } catch { /* Show validation below. */ }
        if (!Array.isArray(decisions) || !decisions.length || decisions.some(d=>!["ready","review","removed"].includes(d?.state))) {
          feedback(tr("Comprueba la lista de decisiones.","Check the decision list."),true);
          return;
        }
        const count=state=>decisions.filter(d=>d.state===state).length;
        const summary=["ready","list","removed"].map(key=>views[key]+" ("+count(key==="list"?"review":key)+")").join(" · ");
        if (!await ctx.confirmAction(summary+". "+tr("Se mantienen las fichas públicas y los originales en EasyBroker.",
          "Public listings and EasyBroker originals are preserved."),tr("Aplicar revisión","Apply review")) || !current()) return;
        await act(async()=>{
          await ctx.api(base+"/comparison",{method:"POST",body:{decisions},retry:false,timeoutMs:60000});
          input.value="";
          input.closest("details").open=false;
          selected.clear(); choices(true);
        },summary);
        return;
      }
      if (action === "comparison" && ctx.canConfigure) {
        control.disabled = true;
        try {
          const result = await ctx.api(base+"/comparison",{cache:"no-store"});
          if (!current()) return;
          const link = document.createElement("a");
          link.download = "EasyBroker-" + result.exportedAt.replace(/[:.]/g,"-") + ".json";
          link.href = URL.createObjectURL(new Blob([JSON.stringify(result)],{type:"application/json"}));
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        } catch (e) { if (current()) feedback(e.message,true); }
        finally { if (current() && !busy && !q("[data-edit-form]")) control.disabled = false; }
        return;
      }
      if (action === "retry") { open(host,ctx); return; }
      if (action === "review-selection") {
        const target = q("[data-batch-options] select:invalid") || actionButton("publish-selected");
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"center"});
        return;
      }
      if (action === "publish-selected") { await publishSelected(); return; }
      if (action === "select-all" || action === "deselect") {
        selected.clear();
        if (action==="select-all") selection().forEach(item=>selectItem(item,true));
        paintSelection(); return;
      }
      if (action==="see-new") {
        selected.clear(); view="new"; choices(true); showRows(); actionButton("new").focus(); return;
      }
      if (action === "clear") {
        selected.clear();
        choices(true); showRows(); return;
      }
      if (action === "prev" || action === "next") {
        page += action === "prev" ? -1 : 1;
        showRows(); q("[data-count]").scrollIntoView({block:"center"}); return;
      }
      if (action === "sync" || action==="sync-terms") {
        selected.clear(); offersById.clear();
        await act(async () => {
          const job=await ctx.api(base+"/sync",{method:"POST",body:{background:true,keywordsOnly:action==="sync-terms"},timeoutMs:600000});
          await syncProgress(job);
          if (action==="sync") {view="ready"; choices(true);}
        },action==="sync-terms"?tr("Keywords actualizadas.","Keywords refreshed."):tr("Inventario sincronizado.","Inventory synced."));
        return;
      }
      if (action === "remove-duplicates" && view === "duplicates") {
        const ids = selection().filter(item => matchKind(item) === "code").map(item => item.id);
        if (ids.length < 2 || !await ctx.confirmAction(
          tr(`Se retirarán ${ids.length} fichas con el mismo MLS o código de EasyBroker en todas las páginas de esta búsqueda. Los originales y las coincidencias solo por título y ubicación se conservan. Puedes recuperarlas en Retiradas.`,
            `Remove ${ids.length} MLS or EasyBroker ID matches across all pages of this search? Originals and name-only matches are kept. Restore copies under Removed.`),
          tr("Retirar duplicados","Remove duplicates"))) return;
        await act(async () => {
          await ctx.api(base+"/duplicates/remove",{method:"POST",body:{ids},timeoutMs:90000});
          ctx.invalidateInventory();
        },tr(`Se retiraron ${ids.length} copias.`,`${ids.length} copies removed.`));
        return;
      }
      const container = control.closest("[data-item]");
      const item = data?.items.find(entry=>entry.id === container?.dataset.item);
      if (!item) return;
      if (action==="move-ready" || action==="move-review") {
        const ready=action==="move-ready";
        await act(async()=>{
          await ctx.api(itemPath(item)+"/queue",{method:"POST",body:{state:ready?"ready":"review",
            revision:item.revision,localRevision:item.localRevision},retry:false});
          selected.delete(item.id);
        },ready ? tr("Ficha lista para publicar. Sigue privada.","Ready to publish. The listing is still private.") :
          tr("Ficha enviada a Por revisar.","Moved to Needs review."));
        return;
      }
      if (action==="review") {
        await act(()=>ctx.api(itemPath(item)+"/review",{method:"POST",body:{}}),tr("Marcada como revisada.","Marked as reviewed."));
        return;
      }
      if (["edit","source","draft-details"].includes(action)) { await editInline(container,item,action==="draft-details"); return; }
      if (action === "cancel") {
        showRows(); setBusy(false); feedback("");
        const row = [...host.querySelectorAll("[data-item]")].find(el => el.dataset.item === item.id);
        row?.querySelector("[data-action=edit], [data-action=source]")?.focus();
        return;
      }
      if (action === "editor") {
        const offer = container.querySelector("[data-offer]");
        if (offer && !offer.reportValidity()) return;
        container.querySelector(".eb-opening-error")?.remove();
        feedback("");
        setBusy(true);
        const indicator = openingIndicator(control,item);
        try {
          const options = {timeoutMs:20000, retry:false};
          const draft = item.propertyId
            ? await ctx.api(itemPath(item)+"/editor",{...options,cache:"no-store"})
            : await ctx.api(itemPath(item)+"/prepare",{...options,method:"POST",body:{operationKey:offer?.value,openEditor:true}});
          if (!current()) return;
          indicator.ready();
          if (!item.propertyId) ctx.invalidateInventory();
          await ctx.editProperty(item.propertyId || draft.propertyId, draft, item.id);
        } catch (error) {
          if (!current()) return;
          const issue = document.createElement("div");
          issue.className = "eb-opening-error";
          issue.setAttribute("role","alert");
          issue.textContent = error.status === 504
            ? tr("El servidor tardó en responder. Puedes reintentar sin duplicar la ficha.","The server took too long. Retry without duplicating the listing.")
            : error.message || tr("No se pudo abrir la ficha.","Could not open the listing.");
          if (error.status === 409 || error.status === 404)
            issue.insertAdjacentHTML("beforeend",button("retry",tr("Actualizar lista","Refresh list")));
          control.after(issue);
          control.textContent = tr("Reintentar edición","Retry editing");
        } finally {
          indicator.close();
          if (current()) {
            setBusy(false);
            if (container.querySelector(".eb-opening-error")) control.focus({preventScroll:true});
          }
        }
        return;
      }
      const path = base+"/items/"+encodeURIComponent(item.id);
      const offer = container.querySelector("[data-offer]");
      if (action === "activate" && offer && !offer.reportValidity()) return;
      let note;
      if (action==="remove" || action==="removal-note") {
        const legacy = action==="removal-note";
        note = await ctx.confirmAction(
          legacy ? item.title : tr(`«${item.title}» pasará a Retiradas. Podrás restaurarla. Se conserva el original en EasyBroker.`,
            `“${item.title}” will move to Removed. You can restore it. The original stays in EasyBroker.`),
          legacy ? tr("Añadir justificación","Add reason") : tr("Retirar propiedad","Remove listing"),
          {inputLabel:tr("Motivo del retiro","Reason for removal"),
            initialValue:!legacy && item.duplicate?.kind==="code" ? tr("Coincide el MLS o código con otra ficha del inventario.","Another listing has the same MLS or ID.") : ""});
        if (!note || !current()) return;
        if (legacy) {
          await act(()=>ctx.api(path+"/removal-note",{method:"PATCH",body:{note,revision:item.revision},retry:false}),
            tr("Motivo guardado.","Reason saved."));
          return;
        }
      }
      if (!["activate","disable","restore","remove"].includes(action)) return;
      await act(async () => {
        const endpoint = action === "remove" ? path : path+"/"+action;
        const body = action === "remove" ? {note,revision:item.revision} : action === "activate" && offer ? {operationKey:offer.value} : undefined;
        await ctx.api(endpoint,{method:action === "remove" ? "DELETE" : "POST",body,timeoutMs:300000});
        ctx.invalidateInventory();
      }, action === "activate" ? tr("Propiedad publicada. La encontrarás en «En la web».","Listing published. Find it under On site.") :
        action === "disable" && ["ready","active"].includes(view) ? tr("Ficha desactivada. La encontrarás en «Por revisar».","Listing disabled. Find it under Needs review.") :
        tr("Estado actualizado.","Status updated."));
    }, {signal: controller.signal});
    actionButton("remove-duplicates").hidden = true;
    setBusy(true);
    feedback(tr("Cargando inventario…","Loading inventory…"));
    load().then(async progress => {
      if (progress && current()) { await syncProgress({...progress,running:true}); if(current()) await load(); }
      if (current()) feedback("");
    }).catch(error => {
      if (!current()) return;
      feedback(error.message,true);
      q("[data-rows]").innerHTML = button("retry",tr("Reintentar","Retry"));
    }).finally(() => { if (current()) setBusy(false); });
  }
  global.PccEasyBroker = {open,editorKeywords,watchProgress};
  if (typeof module !== "undefined" && module.exports) module.exports = {matchingRows, group};
})(typeof window !== "undefined" ? window : {});
