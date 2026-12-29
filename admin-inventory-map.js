(function (root, factory) {
  "use strict";
  const node = typeof module !== "undefined" && module.exports;
  const api = factory(node ? require("./verified-development-locations") : root.PccVerifiedDevelopmentLocations);
  if (node) module.exports = api;
  else root.PccAdminMap = api;
})(typeof globalThis === "object" ? globalThis : this, function (verifiedLocations) {
  "use strict";
  const sections = {
    "property-map": "properties",
    "development-map": "developments",
    "external-property-map": "external-properties",
  };
  const isMap = section => Object.hasOwn(sections, section);
  const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  function coordinates(row) {
    if (!row || [row.latitude, row.longitude].some(n => !["number", "string"].includes(typeof n) || !String(n).trim())) return null;
    const lat = Number(row.latitude), lng = Number(row.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (!lat && !lng)) return null;
    return { latitude: lat, longitude: lng };
  }

  // The catalog also uses a separate registry of verified development pins.
  // Resolve only existing inventory rows, never add or mutate a listing.
  function developmentPoint(row) {
    const saved = coordinates(row);
    if (saved && row.locationPrecision === "exact") return { pin: saved };
    const verified = coordinates(verifiedLocations?.find(row));
    return verified ? { pin: verified, verified: true } : { pin: saved };
  }

  function records(rows, section, en, entityOf, developmentId) {
    if (!isMap(section)) return [];
    const external = section === "external-property-map";
    const parents = new Map();
    if (section === "property-map") {
      for (const row of rows) if (entityOf(row) === "developments") parents.set(developmentId(row), row);
    }
    const result = new Map();
    for (const row of rows) {
      if (!row.id || result.has(row.id) || (!external && entityOf(row) !== sections[section])) continue;
      const project = section === "development-map" ? developmentPoint(row) : null;
      const own = project ? project.pin : coordinates(row);
      const parent = row.developmentId && parents.get(row.developmentId);
      const inherited = parent && !own && !String(row.latitude ?? "").trim() && !String(row.longitude ?? "").trim() && developmentPoint(parent).pin;
      const pin = own || inherited || null;
      const ref = (external ? row.referenceCode : row.mls) || "";
      const title = (en && row.titleEn) || row.titleEs || row.title || row.titleEn || ref || (en ? "Untitled" : "Sin título");
      const zone = [...new Set([row.zone || parent?.zone, row.neighborhood || parent?.neighborhood].filter(Boolean))].join(" · ") || row.city || "";
      const precision = row.locationPrecision === "hidden" ? "hidden" : inherited ? "parent"
        : project?.verified ? "verified" : row.locationPrecision === "exact" ? "exact" : "approximate";
      const search = normalize([title, row.titleEs, row.titleEn, zone, row.city, row.type, ref, parent?.titleEs, row.address, (row.keywords || []).toString()].join(" "));
      result.set(row.id, { id: String(row.id), title, ref, zone, status: row.status || "draft", search, precision, pin, ...pin });
    }
    return [...result.values()];
  }

  function select(items, query, status) {
    const terms = normalize(query).split(/\s+/);
    return items.filter(item => (!status || item.status === status) && terms.every(term => item.search.includes(term)));
  }

  let current;
  let returnView;
  function unmount(keepView = false) {
    returnView = keepView ? current?.view() : null;
    current?.destroy();
    current = null;
  }

  function mount(host, options) {
    const restore = returnView?.section === options.section && returnView?.user === options.user ? returnView : null;
    unmount();
    const { section, en, load, editable, edit, statusLabel, escape, active, engine } = options;
    const t = (es, english) => en ? english : es;
    const development = section === "development-map", external = section === "external-property-map";
    const title = external ? t("Mapa de propiedades externas", "External property map")
      : development ? t("Mapa de desarrollos", "Development map") : t("Mapa de propiedades", "Property map");
    const find = css => host.querySelector(css);
    let disposed = false, map, layer, resize, leaflet, loading, list = [], visible = [], selected = [], page = 0;
    let gestures = false, failed = false;
    const live = () => !disposed && active();
    const size = 8;
    const touch = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
    const precision = {
      exact: t("Exacta", "Exact"), approximate: t("Aproximada", "Approximate"),
      verified: t("Referencia verificada", "Verified location"),
      hidden: t("Oculta en la web", "Hidden on website"), parent: t("Del desarrollo", "From development"),
    };
    current = { view: () => ({ section, user:options.user, search: input.value, status:status.value,
      missing:missing.getAttribute("aria-pressed") === "true" }), destroy() {
      disposed = true;
      resize?.disconnect();
      map?.remove();
      host.replaceChildren();
    } };
    host.innerHTML = `<div class="im-head"><h2 tabindex="-1">${title}</h2>
      <button type="button" class="ghost-button" data-admin-section-link="${sections[section]}">${t("Ver inventario", "View inventory")}</button></div>
      <p class="im-note">${external ? t("Fichas privadas de colaboradores.", "Private partner listings.")
        : t("Vista interna. Incluye ubicaciones ocultas en la web.", "Internal view. Includes locations hidden on the website.")}</p>
      <p class="im-load" role="status">${t("Cargando inventario…", "Loading inventory…")}</p>
      <div class="im-body" hidden>
        <div class="im-filters">
          <label><span>${t("Buscar en el mapa", "Search the map")}</span>
            <input type="search" autocomplete="off" placeholder="${external ? t("Título, zona o referencia", "Title, zone or reference") : t("Título, zona o MLS", "Title, zone or MLS")}" /></label>
          <label><span>${t("Estado", "Status")}</span><select><option value="">${t("Todos", "All")}</option></select></label>
          <button type="button" class="ghost-button" data-clear>${t("Limpiar", "Clear")}</button>
        </div>
        <div class="im-totals" aria-live="polite"><button data-show="pins" type="button" aria-pressed="true"></button>
          <button data-show="missing" type="button" aria-pressed="false"></button></div>
        <div class="im-columns">
          <div class="im-geo">
            <div class="im-tools">
              <button type="button" data-reset>${t("Recentrar", "Recenter")}</button>
              <button type="button" data-drag aria-pressed="false" ${touch ? "" : "hidden"}>${t("Mover mapa", "Move map")}</button>
              <span class="im-zoom"><button type="button" data-zoom="1" aria-label="${t("Acercar", "Zoom in")}">+</button><button type="button" data-zoom="-1" aria-label="${t("Alejar", "Zoom out")}">−</button></span>
            </div>
            <div class="im-canvas" role="region" aria-label="${title}"></div>
            <p class="im-help" role="status"></p>
            <button class="ghost-button" type="button" data-retry hidden>${t("Reintentar mapa", "Retry map")}</button>
          </div>
          <div class="im-results"><div class="im-group"></div><ul></ul>
            <div class="im-pages"><button type="button" data-prev>${t("Anterior", "Previous")}</button><output></output><button type="button" data-next>${t("Siguiente", "Next")}</button></div>
          </div>
        </div>
      </div>`;
    const input = find("input"), status = find("select"), canvas = find(".im-canvas"), help = find(".im-help");
    const results = find(".im-results"), group = find(".im-group"), ul = find("ul");
    const missing = find("[data-show=missing]"), pins = find("[data-show=pins]");
    const info = item => [item.ref, item.zone, statusLabel(item.status), item.pin && precision[item.precision]].filter(Boolean).join(" · ");
    const editLabel = item => item.pin ? t("Editar", "Edit") : t("Completar ubicación", "Add location");
    function editButton(item) {
      return editable ? `<button type="button" class="im-edit" data-action="edit" data-id="${escape(item.id)}">${editLabel(item)}</button>` : "";
    }
    async function openEditor(button, item) {
      if (!editable || !live() || !item || button.disabled) return;
      button.disabled = true;
      try { await edit(item.id, !item.pin); }
      finally { button.disabled = false; }
    }
    function renderList() {
      const rows = selected.length ? selected : visible;
      group.hidden = !selected.length;
      group.innerHTML = selected.length ? `<strong>${t("En este punto", "At this point")} (${selected.length})</strong><button data-all type="button">${t("Ver todos", "Show all")}</button>` : "";
      const start = page * size;
      ul.innerHTML = rows.slice(start, start + size).map(item => `<li>
        ${item.pin ? `<button type="button" data-action="locate" data-id="${escape(item.id)}" class="im-locate"><span aria-hidden="true">${engine.pinSymbol(development ? "development" : "property")}</span>${escape(item.title)}</button>` : `<strong>${escape(item.title)}</strong>`}
        <small>${escape(info(item))}</small>${editButton(item)}</li>`).join("");
      if (!rows.length) ul.innerHTML = `<li>${!list.length ? t("Aún no hay fichas en este inventario.", "No listings in this inventory yet.") : t("No hay coincidencias. Prueba con otra zona o nombre.", "No matches. Try another zone or name.")}</li>`;
      ul.scrollTop = 0;
      find(".im-pages").hidden = rows.length <= size;
      find("output").textContent = `${start + 1}–${Math.min(start+size,rows.length)} / ${rows.length}`;
      find("[data-prev]").disabled = !page;
      find("[data-next]").disabled = start + size >= rows.length;
    }
    results.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const item = visible.find(row => row.id === button.dataset.id);
      if (button.dataset.action === "edit") return void openEditor(button, item);
      if (button.dataset.action === "locate") {
        if (!item || !map) return;
        map.setView([item.latitude,item.longitude], Math.max(16,map.getZoom()), { animate:false });
        canvas.scrollIntoView({ block:"nearest", behavior:"instant" });
        openPin(item);
        return;
      }
      if (button.matches("[data-all]")) { selected = []; page = 0; }
      if (button.matches("[data-prev]")) page--;
      if (button.matches("[data-next]")) page++;
      renderList();
      ul.querySelector("button")?.focus({preventScroll:true});
    });

    function openPin(item) {
      const popup = document.createElement("div");
      popup.className = "im-popup";
      popup.innerHTML = `<strong>${escape(item.title)}</strong><small>${escape(info(item))}</small>${editButton(item)}`;
      const button = popup.querySelector("button");
      if (button) button.onclick = () => openEditor(button, item);
      leaflet.popup({maxWidth:Math.max(110,Math.min(285,canvas.clientWidth-66)), autoPanPadding:[12,10], offset:[0,-19]})
        .setLatLng([item.latitude,item.longitude]).setContent(popup).openOn(map);
      const close = canvas.querySelector(".leaflet-popup-close-button");
      close?.setAttribute("aria-label", t("Cerrar","Close"));
    }
    function draw() {
      layer.clearLayers();
      const zoom = map.getZoom();
      for (const batch of engine.clusterItems(visible, point => map.project(point, zoom))) {
        const item = batch[0], single = batch.length === 1;
        const expands = !single && zoom < map.getMaxZoom() && batch.some(p => p.latitude !== item.latitude || p.longitude !== item.longitude);
        const label = single ? item.title : t("Ver grupo de ","View group of ") + batch.length;
        const icon = leaflet.divIcon({className: "im-pin" + (single ? " single" : " cluster"), iconSize:[44,44],
          html: single ? engine.pinSymbol(development ? "development" : "property") : String(batch.length)});
        const marker = leaflet.marker([item.latitude,item.longitude], { icon, keyboard:true, title:label, autoPanOnFocus:false }).addTo(layer);
        const activate = () => {
          map.closePopup();
          if (single) return openPin(item);
          if (expands) {
            const bounds = leaflet.latLngBounds(batch.map(p => [p.latitude,p.longitude]));
            map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), Math.max(zoom+1, map.getBoundsZoom(bounds, false, [90,90]))), {animate:false});
          } else {
            selected = batch; page = 0; renderList();
            group.querySelector("button").focus({preventScroll:true});
            group.scrollIntoView({block:"nearest",behavior:"instant"});
          }
        };
        marker.on("click", activate);
        const el = marker.getElement();
        el.setAttribute("aria-label", label);
        el.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault(); event.stopPropagation(); activate();
            if (single) canvas.querySelector(".im-popup button, .leaflet-popup-close-button")?.focus();
          }
        });
      }
      find("[data-zoom='1']").disabled = zoom >= map.getMaxZoom();
      find("[data-zoom='-1']").disabled = zoom <= map.getMinZoom();
    }
    function fit() {
      if (!map || !visible.length || !visible[0].pin) return;
      map.closePopup();
      map.invalidateSize({pan:false});
      map.fitBounds(visible.map(p => [p.latitude,p.longitude]), {padding:[34,34],maxZoom:16,animate:false});
      draw();
    }
    function drag(enable) {
      if (!map || !touch) return;
      gestures = enable;
      for (const handler of [map.dragging, map.touchZoom, map.doubleClickZoom]) enable ? handler.enable() : handler.disable();
      canvas.classList.toggle("im-scroll", !enable);
      find("[data-drag]").setAttribute("aria-pressed", String(enable));
      find("[data-drag]").textContent = enable ? t("Desplazar página","Scroll page") : t("Mover mapa","Move map");
    }
    function reportFailure() {
      failed = true;
      help.textContent = t("El fondo del mapa no se cargó. Puedes seguir usando la lista.", "The basemap did not load. The list is still available.");
      find("[data-retry]").hidden = false;
    }
    async function start() {
      if (map) return fit();
      if (loading) return;
      loading = true;
      find(".im-tools").hidden = true;
      help.textContent = t("Cargando mapa…","Loading map…");
      try {
        leaflet = await engine.loadLeaflet(document);
        if (!live() || !visible[0]?.pin) return;
        map = leaflet.map(canvas, {zoomControl:false,scrollWheelZoom:false,zoomAnimation:false, minZoom:2, maxZoom:19, attributionControl:true});
        layer = leaflet.layerGroup().addTo(map);
        const streets=leaflet.tileLayer(engine.DEFAULT_TILES, {maxZoom:19,attribution:engine.ATTRIBUTION})
          .on("tileerror", () => { if (live()) reportFailure(); }).addTo(map);
        engine.installSatelliteControl(leaflet,map,()=>streets,t);
        drag(false);
        if (window.ResizeObserver) {
          resize = new ResizeObserver(() => { if (live() && canvas.clientWidth) map?.invalidateSize({pan:false}); });
          resize.observe(canvas);
        }
        find(".im-tools").hidden = false;
        help.textContent = t("Toca un icono para abrir la ficha o un número para explorar el grupo.", "Select an icon to view a listing or a number to explore the group.");
        fit();
        map.on("zoomend", draw);
      } catch (error) {
        if (!live()) return;
        console.warn("Inventory map could not start", error.message);
        map?.remove(); map = null;
        canvas.hidden = true;
        reportFailure();
      } finally { loading = false; }
    }

    function update(mode) {
      const matches = select(list, input.value, status.value);
      const mapped = matches.filter(item => item.pin);
      const count = matches.length - mapped.length;
      const showMissing = !!count && (mode === "missing" || !mapped.length);
      pins.textContent = t("En el mapa","On map") + " · " + mapped.length;
      missing.textContent = t("Sin coordenadas","No coordinates") + " · " + count;
      pins.disabled = !mapped.length; missing.disabled = !count;
      pins.setAttribute("aria-pressed",String(!showMissing)); missing.setAttribute("aria-pressed",String(showMissing));
      visible = showMissing ? matches.filter(item => !item.pin) : mapped;
      selected = []; page = 0;
      const hide = showMissing || !visible.length;
      find(".im-geo").hidden = hide;
      find(".im-columns").classList.toggle("is-list",hide);
      renderList();
      map?.closePopup();
      if (hide) { layer?.clearLayers(); drag(false); }
      else void start();
    }
    find("[data-reset]").onclick = () => { selected = []; page = 0; renderList(); fit(); };
    find("[data-drag]").onclick = () => drag(!gestures);
    find("[data-retry]").onclick = () => {
      if (!failed) return;
      map?.remove(); map = null;
      resize?.disconnect();
      canvas.hidden = false; failed = false; find("[data-retry]").hidden = true;
      void start();
    };
    for (const button of host.querySelectorAll("[data-zoom]")) button.onclick = () => map?.zoomIn(Number(button.dataset.zoom));
    input.oninput = status.onchange = () => update(missing.getAttribute("aria-pressed") === "true" ? "missing" : "pins");
    pins.onclick = () => update("pins");
    missing.onclick = () => update("missing");
    find("[data-clear]").onclick = () => { input.value = ""; status.value = ""; update(); input.focus(); };
    async function fetchRows() {
      try {
        const rows = await load();
        if (!live()) return;
        list = records(rows,section,en,window.PccInventory.entityOf,options.developmentId);
        for (const value of new Set(list.map(item => item.status))) status.add(new Option(statusLabel(value),value));
        find(".im-load").hidden = true;
        find(".im-body").hidden = false;
        input.value = restore?.search || "";
        if (restore?.status && list.some(item => item.status === restore.status)) status.value = restore.status;
        update(restore?.missing ? "missing" : "pins");
      } catch {
        if (!live()) return;
        const notice = find(".im-load");
        notice.textContent = t("No se pudo cargar el inventario. ", "Inventory could not be loaded. ");
        const retry = document.createElement("button");
        retry.type = "button"; retry.textContent = t("Reintentar","Retry"); retry.className = "ghost-button";
        retry.onclick = () => { retry.disabled = true; void fetchRows(); }; notice.append(retry);
      }
    }
    void fetchRows();
  }
  return { records, select, isMap, mount, unmount };
});
