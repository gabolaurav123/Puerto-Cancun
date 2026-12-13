/* Private inventory review for records retrieved from EasyBroker. */
(function (global) {
  "use strict";
  const base = "/api/admin/easybroker";
  const pageSize = 15;
  const labels = {
    pending: ["Pendiente", "Pending"], active: ["Publicada", "Published"], disabled: ["Desactivada", "Disabled"],
    removed: ["Retirada", "Removed"], duplicate: ["Duplicada", "Duplicate"],
  };
  const controllers = new WeakMap();
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const isDuplicate = item => item.status !== "removed" && Boolean(item.duplicate || item.status === "duplicate");
  function matchingRows(items, duplicates, status, search) {
    const words = fold(search).trim().split(/\s+/).filter(Boolean);
    return items.filter(item => {
      if (isDuplicate(item) !== duplicates || (status && item.status !== status)) return false;
      const haystack = fold([item.id, item.internalId, item.title, item.type, item.location, item.duplicate?.title].join(" "));
      return words.every(word => haystack.includes(word));
    });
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
    let data = null, page = 1, duplicates = false, busy = false;
    const q = selector => host.querySelector(selector);
    const button = (action, label, primary = false) =>
      `<button type="button" class="${primary ? "primary-button" : "ghost-button"}" data-action="${action}">${esc(label)}</button>`;
    host.innerHTML = `
      <div class="admin-module-heading"><div><h2>EasyBroker</h2><p>${tr("Importa las fichas para revisarlas. Tú eliges cuáles publicar.", "Sync listings for review, then choose which ones to publish.")}</p></div></div>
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
        <p role="status" aria-live="polite" data-feedback></p></div>
      <div data-review-tools><div class="eb-views" role="group" aria-label="${tr("Vista de inventario","Inventory view")}">
        ${button("list", tr("Propiedades","Properties"))}${button("duplicates",tr("Duplicados","Duplicates"))}</div>
      <p data-view-guide></p>
      <div class="eb-toolbar" data-filters hidden><label>${tr("Buscar por nombre, ubicación o código","Search by name, location or code")}
        <input type="search" data-search autocomplete="off"></label>
        <label data-status-label>${tr("Estado","Status")}<select data-filter>
        <option value="">${tr("Todos los estados","All statuses")}</option>
        ${["pending","active","disabled","removed"].map(code => `<option value="${code}">${statusLabel(code)}</option>`).join("")}</select></label></div></div>
      <div class="eb-actions"><p data-count></p>${button("remove-duplicates",tr("Retirar duplicados","Remove duplicates"))}</div>
      <div data-rows></div>
      <div class="eb-actions" data-pages>${button("prev",tr("Anterior","Previous"))}<span data-page></span>${button("next",tr("Siguiente","Next"))}</div>`;
    const feedback = (message, isError = false) => {
      q("[data-feedback]").textContent = message;
      q("[data-feedback]").classList.toggle("is-error", isError);
    };
    const actionButton = action => q(`[data-action="${action}"]`);
    function setBusy(value) {
      busy = value;
      host.setAttribute("aria-busy", String(value));
      host.querySelectorAll("button, input, select").forEach(el => { el.disabled = value; });
      if (!value) {
        actionButton("sync").disabled = !data?.configured;
        updatePaging();
      }
    }
    function selection() {
      return matchingRows(data?.items || [], duplicates, duplicates ? "" : q("[data-filter]").value, q("[data-search]").value);
    }
    function updatePaging() {
      const pages = Math.max(1, Math.ceil(selection().length / pageSize));
      page = Math.max(1, Math.min(page, pages));
      q("[data-pages]").hidden = pages < 2;
      q("[data-page]").textContent = tr(`Página ${page} de ${pages}`, `Page ${page} of ${pages}`);
      actionButton("prev").disabled = busy || page === 1;
      actionButton("next").disabled = busy || page >= pages;
    }
    function row(item) {
      const isRemoved = item.status === "removed";
      const actions = [];
      const multipleOffers = !item.propertyId && item.operationOptions?.length > 1;
      const needsOfferReview = !item.propertyId && Array.isArray(item.operationOptions) && !item.operationOptions.some(offer => offer.compatible);
      if (!needsOfferReview && !isDuplicate(item) && ["disabled","pending"].includes(item.status) && item.sourceAvailable !== false) {
        if (multipleOffers) {
          const offers = item.operationOptions.map(offer => {
            const kind = offer.type === "sale" ? tr("Venta","Sale") : offer.type === "temporary_rental" ? tr("Renta temporal","Short-term rental") : tr("Renta","Rental");
            const period = {daily:tr("día","day"),weekly:tr("semana","week"),monthly:tr("mes","month"),yearly:tr("año","year")}[offer.period];
            const price = offer.price != null && Number(offer.price)>0 ? `${offer.currency} ${Number(offer.price).toLocaleString(locale)}` : tr("Precio a consultar","Price on request");
            const text = [kind, price + (offer.unit === "sqm" ? "/m²" : "") + (period ? "/"+period : ""), !offer.compatible && tr("Requiere revisión","Needs review")].filter(Boolean).join(" · ");
            return `<option value="${esc(offer.key)}"${offer.compatible ? "" : " disabled"}>${esc(text)}</option>`;
          });
          actions.push(`<label>${tr("Operación a publicar","Offer to publish")}<select required data-offer><option value="">${tr("Elige una operación","Choose an offer")}</option>${offers.join("")}</select></label>`);
        }
        actions.push(button("activate",tr("Publicar en la web","Publish to site"),true));
      }
      if (item.status === "active" || item.status === "pending") actions.push(button("disable",tr("Desactivar","Disable")));
      if (item.status === "duplicate") actions.push(button("disable",tr("Deshabilitar copia","Disable copy")));
      if (isDuplicate(item)) actions.push(button("edit",tr("Editar copia","Edit copy")));
      else if (!isRemoved) {
        actions.push(button(item.propertyId ? "editor" : "edit",tr("Editar","Edit")));
      }
      if (!isRemoved) actions.push(button("remove",isDuplicate(item) ? tr("Retirar copia","Remove copy") : tr("Retirar","Remove")));
      if (isRemoved) actions.push(button("restore",tr("Restaurar para revisión","Restore for review")));
      const metadata = [item.id, item.type, item.location];
      if (item.internalId && item.internalId !== item.id) metadata.push("MLS " + item.internalId);
      if (!multipleOffers && item.operation === "sale") metadata.push(tr("Venta","For sale"));
      if (!multipleOffers && item.operation === "rent") metadata.push(tr("Renta","For rent"));
      if (!multipleOffers && item.price != null && item.price !== "" && Number.isFinite(Number(item.price)) && Number(item.price) > 0) {
        const unit = item.priceUnit === "sqm" ? "/m²" : "";
        metadata.push(`${item.currency || ""} ${Number(item.price).toLocaleString(locale)}${unit}`.trim());
      }
      return `<article class="eb-row" data-item="${esc(item.id)}">
        <div><div class="eb-heading"><h3>${esc(item.title || item.id)}</h3><span class="eb-status" data-status="${esc(item.status)}">${esc(statusLabel(item.status))}</span></div>
          <p>${metadata.filter(Boolean).map(esc).join(" · ")}</p>
          ${item.duplicate ? `<p><strong>${tr("Coincide con","Matches")}</strong> ${esc(item.duplicate.title || item.duplicate.id)}${item.duplicate.reason ? " · " + esc(item.duplicate.reason) : ""}</p>` : ""}
          ${item.sourceAvailable === false ? `<small>${tr("Ya no está disponible en EasyBroker.","No longer available on EasyBroker.")}</small>` : ""}
          ${item.sourceChanged ? `<p>${tr("EasyBroker tiene cambios. Revisa la ficha local para decidir qué actualizar.","EasyBroker has changes. Review the local listing to decide what to update.")}</p>` : ""}
          ${needsOfferReview && !item.duplicate && !isRemoved ? `<p>${tr("Revisa la operación, moneda y precio en EasyBroker antes de publicar.","Review the offer, currency and pricing in EasyBroker before publishing.")}</p>` : ""}
        </div><div class="eb-actions">${actions.join("")}</div></article>`;
    }
    function showRows() {
      updatePaging();
      const all = data?.items || [];
      const n = all.filter(isDuplicate).length;
      const firstSync = !all.length && !data?.lastSyncAt;
      for (const [command, active, label] of [
        ["list", !duplicates, tr(`Propiedades (${all.length-n})`, `Properties (${all.length-n})`)],
        ["duplicates", duplicates, tr(`Duplicados (${n})`, `Duplicates (${n})`)]]) {
        const tab = actionButton(command);
        tab.setAttribute("aria-pressed", String(active));
        tab.textContent = firstSync ? label.replace(/ \(0\)$/, "") : label;
      }
      q("[data-status-label]").hidden = duplicates;
      q("[data-filters]").hidden = !all.length;
      q("[data-view-guide]").textContent = duplicates
        ? tr("Las copias quedan ocultas. Revisa con qué ficha coinciden antes de retirarlas. Se conservan el original y la ficha en EasyBroker.",
          "Copies stay hidden. Check the matching listing before removing a copy. The original and the EasyBroker record are kept.")
        : firstSync ? tr("Las fichas nuevas quedan pendientes hasta que elijas «Publicar en la web».",
          "New listings stay pending until you select Publish to site.")
        : tr("Edita, publica o desactiva cada ficha. Para recuperar una, elige «Retirada» en Estado y pulsa «Restaurar para revisión».",
          "Edit, publish or disable each listing. To recover one, select Removed under Status and choose Restore for review.");
      const rows = selection();
      const bulk = actionButton("remove-duplicates");
      bulk.hidden = !duplicates || rows.length < 2;
      bulk.textContent = tr(`Retirar ${rows.length} duplicados`, `Remove ${rows.length} duplicates`);
      q("[data-count]").textContent = rows.length
        ? tr(`${(page-1)*pageSize+1}–${Math.min(page*pageSize,rows.length)} de ${rows.length}`, `${(page-1)*pageSize+1}–${Math.min(page*pageSize,rows.length)} of ${rows.length}`)
        : "";
      const empty = firstSync
        ? (data?.configured ? tr("Pulsa «Sincronizar inventario» para ver aquí las fichas.", "Select Sync inventory to see listings here.") :
          tr("Después de conectar y sincronizar, verás aquí los resultados.", "Connect and sync to see results here."))
        : duplicates && !n ? tr("No se detectaron duplicados.","No duplicates detected.") : tr("No hay propiedades en esta vista.","No listings in this view.");
      q("[data-rows]").innerHTML = rows.length ? rows.slice((page-1)*pageSize, page*pageSize).map(row).join("") : `<p class="eb-empty">${empty}</p>`;
    }
    async function load() {
      const next = await ctx.api(base, {cache:"no-store"});
      if (!current()) return;
      if (!Array.isArray(next.items)) throw new Error(tr("No se pudo leer el inventario.","Unable to read the inventory."));
      data = next;
      const step = !next.configured ? 0 : next.lastSyncAt || next.items.length ? 2 : 1;
      host.querySelectorAll(".eb-steps li").forEach((li, index) => {
        if (index === step) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
      });
      q(".eb-steps").hidden = step === 2;
      const date = next.lastSyncAt && new Date(next.lastSyncAt);
      const lastSync = date && Number.isFinite(date.getTime()) ? date.toLocaleString(locale) : "";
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
      showRows();
    }
    function editInline(container, item) {
      const existing = host.querySelector("[data-edit-form]");
      if (existing) showRows();
      const target = existing ? [...host.querySelectorAll("[data-item]")].find(el => el.dataset.item === item.id) : container;
      if (!target) return;
      target.querySelector(".eb-actions").hidden = true;
      target.insertAdjacentHTML("beforeend", `<form data-edit-form class="eb-edit">
        <label>${tr("Título","Title")}<input name="title" value="${esc(item.title)}" required maxlength="300"></label>
        <label>${tr("Ubicación","Location")}<input name="location" value="${esc(item.location)}" maxlength="300"></label>
        <div class="eb-actions"><button type="submit" class="primary-button">${tr("Guardar cambios","Save changes")}</button>${button("cancel",tr("Cancelar","Cancel"))}</div></form>`);
      target.querySelector("input").focus();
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
        if (error.status === 409) await load().catch(()=>{});
        if (current()) feedback(error.message || tr("Intenta de nuevo.","Please try again."), true);
      } finally { if (current()) setBusy(false); }
    }
    host.addEventListener("input", event => {
      if (event.target.matches("[data-search]")) { page = 1; showRows(); }
    }, {signal: controller.signal});
    host.addEventListener("change", event => {
      if (event.target.matches("[data-filter]")) { page = 1; showRows(); }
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
        const title = form.elements.title.value.trim(), location = form.elements.location.value.trim();
        if (!title) { form.elements.title.focus(); return; }
        const path = base+"/items/"+encodeURIComponent(form.closest("[data-item]").dataset.item);
        await act(()=>ctx.api(path,{method:"PATCH",body:{title,location}}),tr("Cambios guardados.","Changes saved."));
      }
    }, {signal: controller.signal});
    host.addEventListener("click", async event => {
      const control = event.target.closest("[data-action]");
      if (!control || busy || !current()) return;
      const action = control.dataset.action;
      if (action === "retry") { open(host,ctx); return; }
      if (action === "list" || action === "duplicates") {
        if (duplicates !== (action === "duplicates")) q("[data-search]").value = "";
        duplicates = action === "duplicates"; page = 1; showRows(); return;
      }
      if (action === "prev" || action === "next") { page += action === "prev" ? -1 : 1; showRows(); return; }
      if (action === "sync") {
        await act(async () => {
          await ctx.api(base+"/sync",{method:"POST",body:{},timeoutMs:600000});
          ctx.invalidateInventory();
        },tr("Inventario sincronizado.","Inventory synced."));
        return;
      }
      if (action === "remove-duplicates" && duplicates) {
        const ids = selection().map(item => item.id);
        if (ids.length < 2 || !await ctx.confirmAction(
          tr(`Se retirarán las ${ids.length} copias de esta búsqueda en todas las páginas. Los originales quedan intactos. Puedes recuperarlas en Propiedades → Estado → Retirada.`,
            `Remove all ${ids.length} copies matching this search across all pages? Originals are kept. Restore copies under Properties → Status → Removed.`),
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
      if (action === "edit") { editInline(container,item); return; }
      if (action === "cancel") { showRows(); return; }
      if (action === "editor") {
        try { await ctx.editProperty(item.propertyId); }
        catch (error) { if (current()) feedback(error.message,true); }
        return;
      }
      const path = base+"/items/"+encodeURIComponent(item.id);
      const offer = container.querySelector("[data-offer]");
      if (action === "activate" && offer && !offer.reportValidity()) return;
      if (action === "remove" && !await ctx.confirmAction(
        tr(`«${item.title}» quedará retirada de este inventario. Podrás restaurarla en Propiedades → Estado → Retirada. La ficha de EasyBroker y las coincidencias se conservan.`,
          `“${item.title}” will be removed from this inventory. You can restore it using the Removed filter. The source listing and matching records are preserved.`),
        tr("Retirar propiedad","Remove listing"))) return;
      if (!["activate","disable","restore","remove"].includes(action)) return;
      await act(async () => {
        const endpoint = action === "remove" ? path : path+"/"+action;
        const body = action === "activate" && offer ? {operationKey:offer.value} : undefined;
        await ctx.api(endpoint,{method:action === "remove" ? "DELETE" : "POST",body,timeoutMs:90000});
        ctx.invalidateInventory();
      }, action === "activate" ? tr("Propiedad publicada en la web.","Listing published to the site.") : tr("Estado actualizado.","Status updated."));
    }, {signal: controller.signal});
    actionButton("remove-duplicates").hidden = true;
    setBusy(true);
    feedback(tr("Cargando inventario…","Loading inventory…"));
    load().then(() => {
      if (current()) feedback("");
    }).catch(error => {
      if (!current()) return;
      feedback(error.message,true);
      q("[data-rows]").innerHTML = button("retry",tr("Reintentar","Retry"));
    }).finally(() => { if (current()) setBusy(false); });
  }
  global.PccEasyBroker = {open};
  if (typeof module !== "undefined" && module.exports) module.exports = {matchingRows};
})(typeof window !== "undefined" ? window : {});
