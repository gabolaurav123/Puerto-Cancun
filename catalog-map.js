(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PccCatalogMap = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const instances = new WeakMap();
  const active = new Set();
  const loaders = new WeakMap();
  const listingLocations = new WeakMap();
  const ASSETS = {
    css: "/assets/leaflet-1.9.4/leaflet.css",
    js: "/assets/leaflet-1.9.4/leaflet.js",
    cssHash: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=",
    jsHash: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=",
  };
  const DEFAULT_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  // The original 2016 mosaic is the CC BY layer. WMTS orders coordinates as row, column.
  const SATELLITE_TILES = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg";
  const SATELLITE_CREDIT = 'Sentinel-2 cloudless by <a href="https://cloudless.eox.at/" rel="noreferrer">EOX IT Services GmbH</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a> (Contains modified Copernicus Sentinel data 2016)';
  function satelliteUrl({lat,lng}, zoom) {
    return "https://www.google.com/maps/@?" + new URLSearchParams({
      api:"1", map_action:"map", center:lat+","+lng, zoom, basemap:"satellite",
    });
  }

  const locationZoom = scope => scope==="community" ? 15 : scope==="complex" ? 16 : 17;

  function layerPicker(doc, t) {
    if (!doc.getElementById("pccLayerPickerStyles")) {
      const style=doc.createElement("style");
      style.id="pccLayerPickerStyles";
      style.textContent=`
        .pcc-map-views { display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:12px 0 8px; }
        .pcc-map-views.leaflet-control { flex-direction:column;align-items:end;max-width:190px; }
        .pcc-map-views [role=group] { display:flex;background:#fff;padding:3px;border:1px solid #bdd4d1;border-radius:12px;box-shadow:0 2px 8px #08273120; }
        .pcc-map-views [role=group] button { box-sizing:border-box;background:#fff;color:#073540;border:0;box-shadow:none;border-radius:9px;font:700 13px/1.2 system-ui,sans-serif;width:auto;min-width:0;min-height:42px;cursor:pointer;padding:7px 13px;margin:0; }
        .pcc-map-views [role=group] button[aria-pressed=true] { background:#075562;color:white; }
        .pcc-map-views [role=group] button:is(:hover,:focus-visible) { outline:2px solid #d9ae4d;outline-offset:-3px; }
        .pcc-map-views a.pcc-map-detail, .pcc-map-views [role=status]:not(:empty) { font:600 13px/1.3 system-ui,sans-serif;padding:10px 12px;background:white;border-radius:8px;color:#073540;text-underline-offset:3px; }
        .pcc-map-views [hidden], .pcc-map-views [role=status]:empty { display:none; }
        [data-public-location] iframe.pcc-satellite { display:block;width:100%;height:clamp(280px,42vh,420px);border:1px solid #bdd4d1;border-radius:12px;box-sizing:border-box; }
        [data-public-location] [data-location-canvas][hidden] { display:none; }
      `;
      doc.head.append(style);
    }
    const bar=doc.createElement("div");
    bar.className="pcc-map-views";
    const group=doc.createElement("div");
    group.setAttribute("role","group");
    group.setAttribute("aria-label",t("Vista del mapa","Map view"));
    const street=doc.createElement("button"), satellite=doc.createElement("button");
    street.type=satellite.type="button";
    street.textContent=t("Calles","Streets");
    satellite.textContent=t("Satélite","Satellite");
    group.append(street,satellite);
    const detail=doc.createElement("a"), status=doc.createElement("span");
    detail.className="pcc-map-detail";
    detail.textContent=t("Ampliar satélite ↗","Larger satellite map ↗");
    detail.target="_blank";
    detail.rel="noopener noreferrer";
    status.setAttribute("role","status");
    bar.append(group,detail,status);
    function select(on) {
      street.setAttribute("aria-pressed",String(!on));
      satellite.setAttribute("aria-pressed",String(on));
      detail.hidden=!on;
      status.textContent="";
    }
    select(false);
    return {bar,street,satellite,select,detail,status};
  }

  // In inventory and catalog views only switch the base layer. The pins, selected area
  // and editing events belong to the same Leaflet instance on both maps.
  function installSatelliteControl(L, map, getStreetLayer, t) {
    const doc=map.getContainer().ownerDocument;
    const ui=layerPicker(doc,t);
    const control=L.control({position:"topright"});
    control.onAdd=()=>{
      L.DomEvent.disableClickPropagation(ui.bar);
      L.DomEvent.disableScrollPropagation(ui.bar);
      L.DomEvent.on(ui.bar,"keydown",L.DomEvent.stopPropagation);
      return ui.bar;
    };
    control.addTo(map);
    let satellite;
    const refreshLink=()=>{
      if (satellite) ui.detail.href=satelliteUrl(map.getCenter(), Math.min(19,Math.max(14,map.getZoom())));
    };
    const restore=()=>{
      if (!satellite) return;
      map.removeLayer(satellite);
      satellite=null;
      ui.select(false);
      const streets=getStreetLayer();
      if (!map.hasLayer(streets)) streets.addTo(map);
    };
    ui.street.onclick=restore;
    ui.satellite.onclick=()=>{
      if (satellite) return;
      const layer=L.tileLayer(SATELLITE_TILES,{maxNativeZoom:14,maxZoom:19,attribution:SATELLITE_CREDIT,referrerPolicy:"no-referrer",zIndex:2});
      satellite=layer;
      ui.select(true);
      ui.status.textContent=t("Cargando satélite…","Loading satellite…");
      refreshLink();
      layer.once("tileload",()=>{
        if (layer!==satellite) return;
        map.removeLayer(getStreetLayer());
        ui.status.textContent="";
      });
      layer.on("tileerror",()=>{
        if (layer!==satellite) return;
        restore();
        ui.status.textContent=t("Satélite no disponible. Intenta de nuevo.","Satellite unavailable. Try again.");
        ui.detail.hidden=false;
      });
      layer.addTo(map);
    };
    map.on("moveend",refreshLink);
    map.once("unload",()=>{ satellite=null; map.off("moveend",refreshLink); });
  }

  // A single verified point can use high-resolution imagery with its own labeled pin.
  // No map provider receives a unit ID, the shared link or the referring page.
  function installLocationViews(canvas,point,zoom,t,revealStreet) {
    const doc=canvas.ownerDocument;
    const ui=layerPicker(doc,t);
    ui.detail.href=satelliteUrl({lat:point.latitude,lng:point.longitude},zoom);
    canvas.before(ui.bar);
    let frame;
    ui.satellite.onclick=()=>{
      if (frame) return;
      frame=doc.createElement("iframe");
      frame.title=t("Vista satelital de la ubicación publicada","Satellite view of the published location");
      frame.className="pcc-satellite";
      frame.referrerPolicy="no-referrer";
      frame.allowFullscreen=true;
      frame.src="https://www.google.com/maps?"+new URLSearchParams({
        q:point.latitude+","+point.longitude,t:"k",z:zoom,hl:t("es","en"),output:"embed",
      });
      ui.select(true);
      canvas.hidden=true;
      canvas.after(frame);
    };
    ui.street.onclick=()=>{
      if (!frame) return;
      frame.remove();
      frame=null;
      ui.select(false);
      canvas.hidden=false;
      revealStreet();
    };
    return ()=>{ frame?.remove(); ui.bar.remove(); canvas.hidden=false; };
  }
  const STYLES = `
    .pcc-catalog-map-mounted [data-catalog-map] { scroll-margin-top:calc(var(--public-header-height,116px) + 10px);min-width:0;align-self:start;border-radius:16px;background:#fff;border:1px solid #cbdedf;box-shadow:0 8px 26px #0735400d; }
    .pcc-catalog-map-mounted [data-catalog-map] [hidden] { display:none; }
    .pcc-catalog-map-mounted .catalog-map-canvas { width:100%;height:clamp(340px,56dvh,570px);min-height:320px;position:relative;z-index:0;border-inline:0; }
    .pcc-catalog-map-toolbar { display:flex;flex-wrap:wrap;align-items:stretch;gap:8px;padding:12px; }
    .pcc-catalog-map-toolbar button { min-height:44px;min-width:0;flex:1 1 auto;padding:8px 12px;border:1px solid #aecbc9;border-radius:9px;background:#fff;color:#073540;font:700 .84rem/1.3 Montserrat,sans-serif;white-space:normal;cursor:pointer; }
    .pcc-catalog-map-toolbar button:disabled { opacity:.55;cursor:default; }
    .pcc-catalog-map-toolbar button[aria-pressed=true], .pcc-catalog-map-toolbar [data-catalog-search-area] { background:#075562;color:#fff;border-color:#075562; }
    .pcc-catalog-map-toolbar button:hover:not(:disabled) { box-shadow:inset 0 0 0 2px #d9ae4d; }
    .pcc-catalog-map-mounted .pcc-catalog-map-gesture-hint { margin:0;padding:0 14px 12px;font-size:.82rem;line-height:1.45; }
    .pcc-catalog-map-legend { display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:12px 14px 0;font-size:.82rem;line-height:1.5; }
    .pcc-catalog-map-legend span:last-child { flex:1 1 14rem; }
    .pcc-symbol-key { display:inline-flex;align-items:center;gap:6px;font-weight:700; }
    .pcc-symbol-key svg { border-radius:8px;background:#075562;color:white;padding:5px;width:27px;height:27px;box-sizing:border-box; }
    .pcc-catalog-map-mounted .pcc-catalog-map-summary, .pcc-catalog-map-mounted .catalog-map-status { margin:0;padding:10px 14px 12px;font-size:.8rem;color:#3e6268;line-height:1.5; }
    .pcc-catalog-map-mounted .catalog-map-status:empty { display:none; }
    .pcc-catalog-map-toolbar .leaflet-control-zoom {
      display:flex;align-items:stretch;float:none;position:static;margin:0;box-shadow:none;
      border:1px solid #aecbc9;border-radius:9px;overflow:hidden;background:white;
    }
    .pcc-catalog-map-toolbar .leaflet-control-zoom a {
      display:grid;place-items:center;flex:1;min-width:44px;width:auto;height:auto;min-height:44px;
      padding:0;border:0;border-radius:0;background:white;color:#073540;font:600 22px/1 Arial,sans-serif;text-decoration:none;
    }
    .pcc-catalog-map-toolbar .leaflet-control-zoom a + a { border-left:1px solid #aecbc9; }
    .pcc-catalog-map-toolbar .leaflet-control-zoom a:is(:hover,:focus-visible) { background:#edf5f3;outline-offset:-3px; }
    .pcc-catalog-map-toolbar .leaflet-control-zoom a.leaflet-disabled { opacity:.5; }
    .pcc-catalog-map-toolbar:has([data-catalog-map-gestures]:not([hidden])) { display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); }
    .pcc-catalog-map-toolbar [data-catalog-map-gestures][aria-pressed=true] { background:#f1ce71;color:#073540;border-color:#c5a355; }
    .pcc-catalog-map-mounted .pcc-catalog-map-gesture-hint:empty { display:none; }
    .catalog-map-canvas .leaflet-control-attribution { font-size:10px;max-width:100%; }
    @media(min-width:901px) and (min-height:820px) {
      .catalog-map-open [data-catalog-map]:not(:has(details[open])) { position:sticky;top:calc(var(--public-header-height,110px) + 12px); }
    }
    @media(max-width:550px) {
      .pcc-catalog-map-toolbar { gap:6px;padding:8px; }
      .pcc-catalog-map-toolbar button { padding:6px;font-size:.78rem;flex:1 1 0; }
      .pcc-catalog-map-toolbar [data-catalog-search-area] { flex-grow:1.35; }
      .pcc-catalog-map-legend { gap:6px 10px; }
      .pcc-catalog-map-legend span:last-child { flex-basis:8rem; }
    }
    .pcc-catalog-map-mounted .catalog-map-canvas.is-page-scroll { touch-action:pan-y pinch-zoom; }
    .pcc-catalog-map-mounted .catalog-map-canvas.is-map-interactive { touch-action:none; }
    .pcc-catalog-map-mounted :focus-visible { outline:3px solid #ae8c42;outline-offset:3px; }
    .catalog-map-canvas .pcc-catalog-map-pin { box-sizing:border-box;background:#075562;color:#fff;border:2px solid white;border-radius:50%;font:700 16px/1 Arial,sans-serif;box-shadow:0 2px 6px #0006; }
    .catalog-map-canvas .pcc-catalog-map-pin > span { position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0;margin:0;color:#fff;font:inherit;letter-spacing:0;text-indent:0;white-space:nowrap; }
    .catalog-map-canvas .pcc-catalog-map-pin.is-group { box-shadow:0 0 0 4px #07556238,0 3px 9px #002a3650; }
    .catalog-map-canvas .pcc-catalog-map-pin.is-single { border-radius:14px; }
    .catalog-map-canvas .pcc-catalog-map-pin.is-approximate { border-style:dashed;background:#644b19; }
    .catalog-map-canvas .pcc-catalog-map-pin:is(:hover,.is-linked,[aria-expanded=true]) { color:#073540;background:#f1ce71;box-shadow:0 0 0 4px #c2983540,0 3px 9px #002a3650; }
    .catalog-map-canvas .pcc-catalog-map-pin > span { color:inherit; }
    .pcc-result-balloon .leaflet-popup-content-wrapper { border-radius:14px; }
    .pcc-result-balloon .leaflet-popup-content { margin:12px 12px 8px;font-family:Montserrat,sans-serif;color:#073540; }
    .catalog-map-canvas .pcc-result-balloon a.leaflet-popup-close-button { display:grid;place-items:center;top:2px;right:2px;width:39px;height:39px;color:#073540;font-size:24px; }
    .pcc-catalog-map-popup { padding:0;margin:0;list-style:none;max-height:min(245px,34svh);overflow:auto;overflow-wrap:anywhere;overscroll-behavior:contain; }
    .pcc-catalog-map-popup .pcc-catalog-map-popup-title { padding-right:26px; }
    .pcc-catalog-map-popup .pcc-catalog-map-price { margin:6px 0;font-weight:700; }
    .pcc-catalog-map-popup small { margin-top:6px;font-size:11px;line-height:1.4; }
    .pcc-catalog-map-popup li { padding:8px 0;border-bottom:1px solid #cbdedf; }
    .pcc-catalog-map-popup a { display:flex;align-items:center;min-height:44px;padding:4px 0;font-weight:650; }
    .pcc-catalog-map-popup small { display:block; }
    .pcc-catalog-map-popup-title { display:block;font-weight:700;font-size:14px;line-height:1.4; }
    .pcc-catalog-map-popup-actions { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px; }
    .pcc-catalog-map-popup-actions a { justify-content:center;min-width:0;color:#075562;padding:7px 4px;border:1px solid #075562;border-radius:8px;font-size:12px;line-height:1.4;text-align:center;text-decoration:none; }
    .pcc-catalog-map-popup-actions a:first-child { color:#fff;background:#075562; }
    .pcc-catalog-map-popup-actions a:only-child { grid-column:1 / -1; }
    .pcc-catalog-map-missing { margin:0 14px;overflow-wrap:anywhere;border-top:1px solid #cbdedf;font-size:.85rem; }
    .pcc-catalog-map-missing summary { cursor:pointer;padding-block:12px;min-height:44px;font-weight:700; }
    .pcc-catalog-map-missing a { display:inline-block;padding:8px 0; }
    .pcc-catalog-map-missing > ul { max-height:320px;overflow-y:auto;padding-left:20px; }
    .pcc-catalog-map-missing li + li { margin-top:10px; }
    .pcc-catalog-map-missing .pcc-catalog-map-popup-actions a { display:flex; }
    .pcc-catalog-map-mounted .map-highlight { outline:3px solid #ae8c42; }
    .public-location-canvas { width:100%;max-width:100%;background:#eaf2f2;border:1px solid #cbdedf;border-radius:6px;overflow:hidden; }
    .public-location-canvas.is-page-scroll { touch-action:pan-y pinch-zoom; }
    .public-location-canvas .leaflet-control-zoom a { width:44px;height:44px;line-height:44px;font-size:24px; }
    .public-location-canvas .leaflet-control-attribution { font-size:11px;line-height:1.4;max-width:100%; }
    .public-location-canvas .pcc-location-point { background:transparent;filter:drop-shadow(0 1px 2px #0007); }
    .public-location-canvas .pcc-location-point::before { content:"";display:block;width:22px;height:22px;border:3px solid #fff;border-radius:50% 50% 50% 0;background:#075562;transform:translateY(1px) rotate(-45deg);box-sizing:border-box; }
    .public-location-status { margin:8px 0 0;line-height:1.5;overflow-wrap:anywhere; }
    @media(max-width:900px) {
      .pcc-catalog-map-mounted.catalog-map-open .catalog-results { display:flex;flex-direction:column;gap:16px; }
      .pcc-catalog-map-mounted.catalog-map-open [data-catalog-map] { order:0;min-width:0; }
      .pcc-catalog-map-mounted.catalog-map-open [data-catalog-list] { display:block;order:1;min-width:0; }
      .pcc-catalog-map-mounted .catalog-map-canvas { height:clamp(240px,53svh,455px);min-height:240px; }
    }
  `;

  function number(value) {
    if (typeof value !== "number" && typeof value !== "string") return null;
    if (String(value).trim() === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function openStreetMapEmbed(latitude, longitude, showMarker = true) {
    const lat = number(latitude), lon = number(longitude);
    if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return "";
    const box = [Math.max(-180, lon - 0.016), Math.max(-90, lat - 0.012), Math.min(180, lon + 0.016), Math.min(90, lat + 0.012)];
    const params = new URLSearchParams({ bbox: box.join(","), layer: "mapnik" });
    if (showMarker) params.set("marker", lat + "," + lon);
    return "https://www.openstreetmap.org/export/embed.html?" + params.toString();
  }

  function safeUrl(value, base) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, base);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
      if (url.origin !== new URL(base).origin) return "";
      return value;
    } catch { return ""; }
  }

  function prepareItems(input, base = "https://www.puertocancun.center/") {
    if (!Array.isArray(input)) throw new TypeError("Map items must be an array");
    const byId = new Map();
    let invalid = 0;
    for (const raw of input) {
      if (!raw || typeof raw !== "object") { invalid++; continue; }
      if (raw.isPublic === false || raw.is_public === false || raw.status && !["active", "featured"].includes(raw.status)) continue;
      if (!["string", "number"].includes(typeof raw.id) || !String(raw.id).trim()) { invalid++; continue; }
      const id = String(raw.id);
      const flags = [raw.locationPrecision, raw.location_precision, raw.precision];
      const hidden = flags.includes("hidden");
      const declared = flags.find((value) => value !== undefined && value !== null && value !== "");
      const uncertain = flags.some((value) => value && value !== "exact");
      const precision = hidden ? "hidden" : !uncertain && (declared === "exact" && raw.approximate !== true || !declared && raw.approximate === false) ? "exact" : "approximate";
      const kind = ["development", "presale"].includes(raw.kind) ? raw.kind : "property";
      const item = { id, title: String(raw.title || raw.titleEs || raw.title_es || id), url: safeUrl(raw.url || raw.urlEs || "", base), precision, kind };
      const contactUrl = safeUrl(raw.contactUrl || "", base);
      if (contactUrl && ["/contacto", "/en/contact"].includes(new URL(contactUrl,base).pathname)) item.contactUrl = contactUrl;
      if (typeof raw.priceText === "string" && raw.priceText.trim()) item.priceText = raw.priceText.trim().slice(0, 300);
      const lat = number(raw.latitude), lng = number(raw.longitude);
      if (hidden) item.reason = "hidden";
      else if (kind === "development" && precision !== "exact") item.reason = "unverified";
      else if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) item.reason = "missing";
      else {
        item.latitude = precision === "exact" ? lat : Math.round(lat * 100) / 100;
        item.longitude = precision === "exact" ? lng : Math.round(lng * 100) / 100;
        if (precision === "exact") {
          if (["building", "complex", "community"].includes(raw.locationScope)) item.locationScope = raw.locationScope;
          if (typeof raw.evidenceLabel === "string" && raw.evidenceLabel.trim()) item.evidenceLabel = raw.evidenceLabel.trim().slice(0, 200);
        }
      }
      const old = byId.get(id);
      if (!old) byId.set(id, item);
      else if (old.precision === "hidden" || hidden || old.latitude !== item.latitude || old.longitude !== item.longitude || old.precision !== item.precision) {
        // Conflicting duplicate IDs never choose the more precise/exposing position.
        byId.set(id, { id, title: old.title, url: old.url, precision: "hidden", reason: "unavailable" });
      }
    }
    const records = [...byId.values()];
    return { items: records.filter((item) => !item.reason), missing: records.filter((item) => item.reason), total: records.length, invalid };
  }

  // Keep the first real coordinate as the anchor. Check neighbouring buckets
  // as well, so markers on opposite sides of a cell edge cannot overlap.
  function clusterItems(items, project, cellSize = 54) {
    if (!(cellSize > 0) || !Number.isFinite(cellSize)) throw new RangeError("Invalid cell size");
    const buckets = new Map(), groups = [], seen = new Set();
    for (const item of [...items].sort((a, b) => a.id.localeCompare(b.id))) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const { x, y } = project([item.latitude, item.longitude]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RangeError("Invalid projected point");
      const col = Math.floor(x / cellSize), row = Math.floor(y / cellSize);
      let nearest, limit = cellSize ** 2;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const anchors = buckets.get(`${col + dx}:${row + dy}`) || [];
          for (const anchor of anchors) {
            const distance = (x - anchor.x) ** 2 + (y - anchor.y) ** 2;
            if (distance < limit) { nearest = anchor; limit = distance; }
          }
        }
      }
      if (nearest) nearest.items.push(item);
      else {
        const key = `${col}:${row}`, itemsAtPoint = [item];
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ x, y, items: itemsAtPoint });
        groups.push(itemsAtPoint);
      }
    }
    return groups;
  }

  function pinSymbol(kind) {
    const path = kind === "property"
      ? "M3 10 12 3l9 7v11h-6v-7H9v7H3Z"
      : "M5 21V3h12v18M3 21h18M9 7h.5m3.5 0h.5M9 11h.5m3.5 0h.5M10 21v-6h3v6";
    return `<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  }

  function serializeBounds(value) {
    const parts = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : value && [value.getWest(), value.getSouth(), value.getEast(), value.getNorth()];
    if (!parts || parts.length !== 4) return "";
    let [west, south, east, north] = parts.map(number);
    if ([west, south, east, north].includes(null) || east <= west || north <= south || south < -90 || north > 90) return "";
    const width = east - west;
    if (width >= 360) { west = -180; east = 180; }
    else {
      if (west < -180 || west >= 180) {
        west = ((west + 180) % 360 + 360) % 360 - 180;
        east = west + width;
      }
      // The four-number contract has no antimeridian OR. Never broaden silently.
      if (east > 180) return "";
    }
    const outward = (coordinate, down) => {
      const scaled = coordinate * 1e6, nearest = Math.round(scaled);
      return (Math.abs(scaled - nearest) < 1e-7 ? nearest : down ? Math.floor(scaled) : Math.ceil(scaled)) / 1e6;
    };
    return [outward(west, true), outward(south, true), outward(east, false), outward(north, false)].join(",");
  }

  function loadLeaflet(doc) {
    if (loaders.has(doc)) return loaders.get(doc);
    const win = doc.defaultView;
    const asset = (kind) => new Promise((resolve, reject) => {
      const css = kind === "css", id = css ? "leafletStyles" : "leafletScript";
      let element = doc.getElementById(id);
      if (!css && win.L) { resolve(); return; }
      if (css && element?.sheet) { resolve(); return; }
      const owned = !element;
      if (!element) {
        element = doc.createElement(css ? "link" : "script");
        element.id = id;
        if (css) { element.rel = "stylesheet"; element.href = ASSETS.css; }
        else { element.src = ASSETS.js; element.async = true; }
        element.integrity = css ? ASSETS.cssHash : ASSETS.jsHash;
        element.crossOrigin = "anonymous";
      }
      const cleanup = () => { win.clearTimeout(timer); element.removeEventListener("load", success); element.removeEventListener("error", failure); };
      const success = () => { cleanup(); resolve(); };
      const failure = () => { cleanup(); if (owned) element.remove(); reject(new Error("leaflet-unavailable")); };
      const timer = win.setTimeout(failure, 10000);
      element.addEventListener("load", success, { once: true });
      element.addEventListener("error", failure, { once: true });
      if (owned) doc.head.append(element);
    });
    const promise = Promise.all([asset("css"), asset("js")]).then(() => {
      if (!win.L?.map || !win.L?.marker) throw new Error("leaflet-unavailable");
      return win.L;
    }).catch((error) => { loaders.delete(doc); throw error; });
    loaders.set(doc, promise);
    return promise;
  }

  function mount(root) {
    if (!root?.querySelector || !root.ownerDocument) throw new TypeError("A catalog root element is required");
    if (instances.has(root)) { const current = instances.get(root); current.show(); return current; }
    const doc = root.ownerDocument, win = doc.defaultView;
    const english = (root.lang || doc.documentElement.lang || "").startsWith("en");
    const t = (es, en) => english ? en : es;
    const holder = root.querySelector("[data-catalog-map]");
    if (!holder) throw new Error("Missing data-catalog-map holder");
    const form = root.querySelector("form#catalogFilters, form[data-catalog-filters]");
    const created = [], listeners = [], markedCards = new Set();
    let map, markers = [], observer, resize, viewport, destroyed = false, failedTiles = false;
    const touchDevice = win.matchMedia?.("(pointer: coarse)").matches || win.navigator.maxTouchPoints > 0;
    let gesturesEnabled = !touchDevice;
    const make = (tag, className, parent) => { const element = doc.createElement(tag); element.className = className; parent.append(element); created.push(element); return element; };
    const listen = (element, event, fn) => { element.addEventListener(event, fn); listeners.push(() => element.removeEventListener(event, fn)); };
    if (!doc.getElementById("pccCatalogMapStyles")) {
      const style = doc.createElement("style"); style.id = "pccCatalogMapStyles"; style.textContent = STYLES; doc.head.append(style);
    }
    const canvas = holder.querySelector(".catalog-map-canvas") || make("div", "catalog-map-canvas", holder);
    const canvasAttributes = Object.fromEntries(["class", "style", "tabindex"].map((name) => [name, canvas.getAttribute(name)]));
    const status = holder.querySelector(".catalog-map-status") || make("p", "catalog-map-status", holder);
    status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); status.setAttribute("aria-atomic", "true");
    canvas.setAttribute("role", "region"); canvas.setAttribute("aria-label", t("Mapa de resultados", "Results map"));
    const toolbar = make("div", "pcc-catalog-map-toolbar", holder);
    holder.insertBefore(toolbar, canvas);
    const search = make("button", "", toolbar); search.type = "button"; search.disabled = true;
    search.setAttribute("data-catalog-search-area", ""); search.textContent = t("Buscar esta \u00e1rea", "Search this area");
    const reset = make("button", "", toolbar);
    reset.type = "button"; reset.disabled = true; reset.textContent = t("Recentrar", "Recenter");
    reset.setAttribute("data-catalog-recenter", "");
    const gestures = make("button", "", toolbar); gestures.type = "button"; gestures.hidden = !touchDevice; gestures.disabled = true;
    gestures.setAttribute("data-catalog-map-gestures", "");
    const gestureHint = make("p", "pcc-catalog-map-gesture-hint", holder); gestureHint.hidden = !touchDevice;
    holder.insertBefore(gestureHint, canvas);
    const retry = make("button", "", toolbar); retry.type = "button"; retry.hidden = true; retry.textContent = t("Reintentar mapa", "Retry map");
    const legend = make("div", "pcc-catalog-map-legend", holder);
    legend.hidden = true;
    const summary = make("p", "pcc-catalog-map-summary", holder);
    const details = make("details", "pcc-catalog-map-missing", holder);
    const missingHeading = make("summary", "", details);
    const missingList = make("ul", "", details);

    function updateGestures() {
      if (!touchDevice) return;
      gestures.disabled = !map;
      gestures.setAttribute("aria-pressed", String(gesturesEnabled));
      gestures.textContent = gesturesEnabled ? t("Desplazar página", "Scroll page") : t("Mover mapa", "Move map");
      gestureHint.textContent = gesturesEnabled
        ? t("Arrastra o pellizca. Pulsa «Desplazar página» para salir.", "Drag or pinch. Select “Scroll page” to exit.")
        : "";
      canvas.classList.toggle("is-page-scroll", !gesturesEnabled);
      canvas.classList.toggle("is-map-interactive", gesturesEnabled);
      for (const handler of [map?.dragging, map?.touchZoom, map?.doubleClickZoom, map?.scrollWheelZoom]) {
        if (handler) gesturesEnabled ? handler.enable() : handler.disable();
      }
    }
    updateGestures();

    function removeMap() {
      map?.remove(); map = null; markers = [];
      gestures.disabled = true; reset.disabled = true; legend.hidden = true; reset.onclick = null;
      for (const [name, value] of Object.entries(canvasAttributes)) {
        if (value === null) canvas.removeAttribute(name);
        else canvas.setAttribute(name, value);
      }
    }

    function clearHighlight() {
      for (const card of markedCards) {
        card.classList.remove("map-highlight");
        if (!card.className) card.removeAttribute("class");
      }
      markedCards.clear();
    }
    function highlight(ids) {
      clearHighlight();
      for (const card of root.querySelectorAll("[data-category-property]")) {
        if (ids.includes(card.getAttribute("data-category-property")) && !card.classList.contains("map-highlight")) { card.classList.add("map-highlight"); markedCards.add(card); }
      }
    }
    function link(item, parent) {
      const element = doc.createElement(item.url ? "a" : "span");
      element.textContent = item.title;
      if (item.url) element.setAttribute("href", item.url);
      parent.append(element);
      return element;
    }
    function itemActions(item, parent) {
      const actions = doc.createElement("div"); actions.className = "pcc-catalog-map-popup-actions"; parent.append(actions);
      const propertyLink = link(item, actions);
      propertyLink.textContent = item.kind === "development" ? t("Ver desarrollo", "View development")
        : item.kind === "presale" ? t("Ver proyecto", "View project") : t("Ver propiedad", "View property");
      propertyLink.setAttribute("data-catalog-map-id", item.id);
      if (item.contactUrl) {
        const contact = doc.createElement("a"); contact.href = item.contactUrl;
        contact.setAttribute("data-contact-inquiry", ""); contact.textContent = t("Pedir información", "Request information"); actions.append(contact);
      }
      return propertyLink;
    }
    function updateArea() {
      search.disabled = !map || !form || typeof form.requestSubmit !== "function" || !serializeBounds(map.getBounds());
    }
    function draw(items, L) {
      const activeId = doc.activeElement?.getAttribute("data-catalog-map-id");
      markers.forEach((marker) => marker.remove()); markers = []; clearHighlight();
      for (const group of clusterItems(items, (point) => map.project(point, map.getZoom()))) {
        const ids = group.map((item) => item.id);
        const first = group[0], grouped = group.length > 1;
        const zoomGroup = grouped && map.getZoom() < map.getMaxZoom() &&
          group.some(item => item.latitude !== first.latitude || item.longitude !== first.longitude);
        const approximate = group.every(item => item.precision === "approximate");
        const label = !grouped ? first.title + (approximate ? t(" · Ubicación aproximada", " · Approximate location") : "")
          : zoomGroup ? t(`Ampliar grupo de ${group.length} resultados`, `Zoom in on ${group.length} results`)
          : t(`Ver ${group.length} resultados en este punto`, `View ${group.length} results here`);
        const marker = L.marker([first.latitude, first.longitude], {
          keyboard: true, title: label, alt: label, autoPanOnFocus: false,
          icon: L.divIcon({
            className: `pcc-catalog-map-pin ${grouped ? "is-group" : "is-single"}${approximate ? " is-approximate" : ""}`,
            html: `<span aria-hidden="true">${grouped ? group.length : pinSymbol(first.kind)}</span>`,
            iconSize: [44, 44], iconAnchor: [22, 22],
          }),
        });
        marker.catalogIds = ids;
        if (zoomGroup) {
          const expand = (keyboard = false) => {
            const points = group.map(item => [item.latitude, item.longitude]);
            map.fitBounds(points, { padding: [44, 44], maxZoom: map.getMaxZoom(), animate: false });
            if (keyboard) markers.find(child => child.catalogIds.includes(first.id))?.getElement()?.focus({ preventScroll: true });
          };
          marker.on("click", () => expand()).addTo(map);
          const icon = marker.getElement();
          icon.setAttribute("aria-label", label); icon.setAttribute("role", "button");
          icon.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); expand(true); }
          });
          markers.push(marker);
          continue;
        }
        const popup = doc.createElement("ul"); popup.className = "pcc-catalog-map-popup";
        popup.setAttribute("aria-label", label);
        for (const item of group) {
          const row = doc.createElement("li"); popup.append(row);
          const title = doc.createElement("strong"); title.className = "pcc-catalog-map-popup-title"; title.textContent = item.title; row.append(title);
          if (item.priceText) { const price = doc.createElement("p"); price.className = "pcc-catalog-map-price"; price.textContent = item.priceText; row.append(price); }
          const propertyLink = itemActions(item, row);
          propertyLink.addEventListener("focus", () => highlight([item.id]));
          propertyLink.addEventListener("mouseenter", () => highlight([item.id]));
          propertyLink.addEventListener("mouseleave", clearHighlight);
          propertyLink.addEventListener("blur", clearHighlight);
          const kindLabel = item.kind === "presale" ? t("Preventa", "Presale") : item.kind === "development" ? t("Desarrollo", "Development") : t("Propiedad", "Property");
          const precision = doc.createElement("small"); precision.textContent = kindLabel + " · " + (item.evidenceLabel || (item.precision === "exact" ? t("Ubicación exacta publicada", "Published exact location") : t("Ubicación aproximada", "Approximate location"))); row.append(precision);
        }
        marker.bindPopup(popup, {
          autoPanPadding: [10, 10], maxWidth: Math.max(130, Math.min(310, canvas.clientWidth - 56)),
          closeButton: true, className: "pcc-result-balloon",
        }).addTo(map);
        const icon = marker.getElement();
        icon?.setAttribute("aria-label", label); icon?.setAttribute("aria-expanded", "false"); icon?.setAttribute("role", "button");
        icon?.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); marker.openPopup(); popup.querySelector("a")?.focus(); }
        });
        popup.addEventListener("keydown", (event) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); marker.closePopup(); icon?.focus(); } });
        marker.on("popupopen", () => {
          icon?.setAttribute("aria-expanded", "true");
          if (!grouped) highlight(ids);
          const close = marker.getPopup().getElement()?.querySelector(".leaflet-popup-close-button");
          if (close) { close.setAttribute("aria-label", t("Cerrar", "Close")); close.title = t("Cerrar", "Close"); }
        });
        marker.on("popupclose", () => { icon?.setAttribute("aria-expanded", "false"); clearHighlight(); });
        markers.push(marker);
        if (activeId && ids.includes(activeId)) { marker.openPopup(); [...popup.querySelectorAll("[data-catalog-map-id]")].find((element) => element.getAttribute("data-catalog-map-id") === activeId)?.focus(); }
      }
    }

    async function start() {
      retry.hidden = true; search.disabled = true; canvas.hidden = false;
      status.textContent = t("Cargando mapa...", "Loading map..."); holder.setAttribute("aria-busy", "true");
      try {
        const source = root.querySelector("[data-catalog-map-items], [data-catalog-map-data]");
        const raw = root.getAttribute("data-catalog-map-items") || source?.getAttribute("data-catalog-map-items") || source?.textContent;
        if (!raw) throw new Error("map-data-missing");
        const payload = JSON.parse(raw);
        const data = prepareItems(Array.isArray(payload) ? payload : payload.items, doc.baseURI);
        const suppliedTotal = number(Array.isArray(payload) ? root.getAttribute("data-catalog-map-total") : payload.total);
        const total = suppliedTotal !== null && Number.isInteger(suppliedTotal) && suppliedTotal >= data.total ? suppliedTotal : data.total;
        const absent = Math.max(data.missing.length, total - data.items.length);
        const approximate = data.items.filter((item) => item.precision === "approximate").length;
        const scope = suppliedTotal !== null ? (total === 1 ? t("resultado", "result") : t("resultados", "results")) : t("registros recibidos", "received records");
        summary.textContent = [
          t(`${data.items.length} de ${total} ${scope} en el mapa`, `${data.items.length} of ${total} ${scope} on the map`),
          absent && t(`${absent} sin ubicación pública`, `${absent} without a public location`),
          approximate && t(`${approximate} ${approximate === 1 ? "aproximado" : "aproximados"} (borde discontinuo)`, `${approximate} approximate (dashed border)`),
        ].filter(Boolean).join(" · ");
        missingHeading.textContent = t("Ver fichas sin ubicación pública", "View listings without a public location");
        details.hidden = !absent; missingList.replaceChildren();
        for (const item of data.missing) {
          const row = doc.createElement("li"); missingList.append(row);
          const title = doc.createElement("strong"); title.textContent = item.title; row.append(title);
          itemActions(item, row);
        }
        const existingBounds = serializeBounds(form?.querySelector('[name="bounds"]')?.value || "");
        if (!data.items.length && !existingBounds) {
          canvas.hidden = true; status.textContent = t("Sin ubicaciones públicas para mostrar. Los resultados están en la lista.", "No public locations to display. Results remain in the list.");
          return "empty";
        }
        const L = await loadLeaflet(doc);
        if (destroyed || !root.isConnected) return "destroyed";
        map = L.map(canvas, {
          zoomControl: false, scrollWheelZoom: true, touchZoom: true, doubleClickZoom: true,
          keyboard: true, zoomAnimation: false, minZoom: 2, maxZoom: 19,
        });
        updateGestures();
        const zoom = L.control.zoom({
          zoomInTitle: t("Acercar mapa", "Zoom in"),
          zoomOutTitle: t("Alejar mapa", "Zoom out"),
        }).addTo(map);
        // Keep the zoom buttons out of the tappable map, including on narrow phones.
        toolbar.append(zoom.getContainer());
        const tileUrl = root.getAttribute("data-catalog-tile-url") || DEFAULT_TILES;
        const attribution = tileUrl === DEFAULT_TILES ? ATTRIBUTION : root.getAttribute("data-catalog-tile-attribution");
        if (!/^https:\/\//.test(tileUrl) || !attribution) throw new Error("tile-configuration");
        const tiles = L.tileLayer(tileUrl, { maxZoom: 19, attribution });
        tiles.on("tileerror", () => { failedTiles = true; status.textContent = t("No se cargaron algunas imágenes del mapa. Las fichas siguen disponibles en la lista.", "Some map tiles could not load. Listings remain available in the list."); });
        tiles.addTo(map);
        const recenter = () => {
          map.closePopup();
          if (existingBounds) {
            const [w, s, e, n] = existingBounds.split(",").map(Number);
            map.fitBounds([[s, w], [n, e]], { animate: false });
          } else map.fitBounds(data.items.map(item => [item.latitude, item.longitude]), { padding: [38, 38], maxZoom: 14, animate: false });
        };
        recenter();
        installSatelliteControl(L,map,()=>tiles,t);
        reset.disabled = false; reset.onclick = recenter;
        const kind = data.items[0]?.kind;
        legend.hidden = !kind;
        if (kind) {
          const label = kind === "development" ? t("Desarrollo", "Development") : kind === "presale" ? t("Preventa", "Presale") : t("Propiedad", "Property");
          legend.innerHTML = '<span class="pcc-symbol-key">' + pinSymbol(kind) + label + '</span><span>' +
            t("Toca un icono para ver la ficha o un número para abrir el grupo.", "Tap an icon to view a listing or a number to explore a group.") + '</span>';
        }
        map.on("zoomend", () => draw(data.items, L)); map.on("moveend", updateArea);
        draw(data.items, L); updateArea();
        if (!failedTiles) status.textContent = form ? "" : t("Formulario de filtros no disponible; busqueda por area desactivada.", "Filter form unavailable; area search disabled.");
        if (data.invalid) status.textContent = t("Hay registros de mapa invalidos. La lista no fue modificada.", "Some map records are invalid. The list was not changed.");
        if (win.ResizeObserver) { resize = new win.ResizeObserver(() => map?.invalidateSize({ pan: false })); resize.observe(canvas); }
        return "ready";
      } catch {
        if (destroyed) return "destroyed";
        removeMap(); canvas.hidden = true; retry.hidden = false;
        status.textContent = t("No se pudo cargar el mapa. Las fichas y filtros siguen disponibles en la lista.", "The map could not load. Listings and filters remain available in the list.");
        return "error";
      } finally { holder.removeAttribute("aria-busy"); }
    }

    const controller = {
      ready: null,
      show() {
        if (destroyed) return;
        holder.hidden = false; root.classList.add("catalog-map-open", "pcc-catalog-map-mounted"); map?.invalidateSize({ pan: false });
        root.querySelectorAll("[data-catalog-view]").forEach((button) => button.setAttribute("aria-pressed", String(button.getAttribute("data-catalog-view") === "map")));
      },
      hide() {
        if (destroyed) return;
        if (touchDevice) { gesturesEnabled = false; updateGestures(); }
        holder.hidden = true; root.classList.remove("catalog-map-open"); clearHighlight();
        root.querySelectorAll("[data-catalog-view]").forEach((button) => button.setAttribute("aria-pressed", String(button.getAttribute("data-catalog-view") === "list")));
      },
      destroy() {
        if (destroyed) return;
        destroyed = true; observer?.disconnect(); resize?.disconnect(); viewport?.disconnect();
        holder.classList.remove("is-map-visible");
        listeners.forEach((remove) => remove());
        removeMap(); clearHighlight(); created.forEach((element) => element.remove());
        holder.removeAttribute("aria-busy"); root.classList.remove("catalog-map-open", "pcc-catalog-map-mounted"); holder.hidden = true; instances.delete(root); active.delete(controller);
      },
    };
    listen(search, "click", () => {
      if (!map || !form || typeof form.requestSubmit !== "function") return;
      const bounds = serializeBounds(map.getBounds());
      if (!bounds) { status.textContent = t("El area cruza el antimeridiano o no es valida; elige un area menor.", "The area crosses the antimeridian or is invalid; choose a smaller area."); return; }
      let input = form.querySelector('input[name="bounds"]');
      if (!input) { input = doc.createElement("input"); input.type = "hidden"; input.name = "bounds"; form.append(input); }
      input.value = bounds; input.disabled = false;
      // No local filtering, fetch, replacement, URL synthesis or other form edits.
      form.requestSubmit();
    });
    listen(gestures, "click", () => { gesturesEnabled = !gesturesEnabled; updateGestures(); });
    listen(canvas, "keydown", (event) => {
      if (touchDevice && gesturesEnabled && event.key === "Escape") {
        gesturesEnabled = false; updateGestures(); gestures.focus();
      }
    });
    listen(retry, "click", () => { controller.ready = start(); });
    let linkedIcon;
    const clearLinkedIcon = () => {
      linkedIcon?.classList.remove("is-linked");
      linkedIcon = null;
    };
    const reveal = event => {
      if (holder.hidden) return;
      const card = event.target.closest?.("[data-category-property]");
      if (!card || !root.contains(card)) return;
      const marker = markers.find(pin => pin.catalogIds.includes(card.getAttribute("data-category-property")));
      clearLinkedIcon();
      if (!marker) return;
      if (marker.getPopup()) marker.openPopup();
      else {
        linkedIcon = marker.getElement();
        linkedIcon?.classList.add("is-linked");
      }
    };
    listen(root, "focusin", reveal); listen(root, "mouseover", reveal);
    listen(root, "focusout", clearLinkedIcon); listen(root, "mouseout", clearLinkedIcon);
    if (win.IntersectionObserver) {
      viewport = new win.IntersectionObserver(entries => {
        if (!destroyed) holder.classList.toggle("is-map-visible", entries.at(-1).isIntersecting);
      });
      viewport.observe(holder);
    }
    if (win.MutationObserver) {
      observer = new win.MutationObserver(() => { if (!root.isConnected) controller.destroy(); });
      observer.observe(doc.documentElement, { childList: true, subtree: true });
    }
    controller.open = controller.show;
    controller.dispose = controller.destroy;
    instances.set(root, controller); active.add(controller); controller.show(); controller.ready = start();
    return controller;
  }

  function mountListingLocationMaps(root, options = {}) {
    if (!root?.querySelectorAll) return [];
    const sections = [...(root.matches?.("[data-public-location]") ? [root] : []), ...root.querySelectorAll("[data-public-location]")];
    return sections.filter(section => section.querySelector("[data-location-canvas]")).map(section => {
      if (listingLocations.has(section)) return listingLocations.get(section);
      const doc = section.ownerDocument, win = doc.defaultView;
      const canvas = section.querySelector("[data-location-canvas]"), status = section.querySelector("[data-location-status]");
      const english = (section.lang || doc.documentElement.lang || "").startsWith("en"), t = (es, en) => english ? en : es;
      const touchDevice = win.matchMedia?.("(pointer: coarse)").matches || win.navigator.maxTouchPoints > 0;
      const precision = section.dataset.locationPrecision;
      const scope = section.dataset.locationScope;
      const verifiedLabel = scope === "building" ? t("Ubicación verificada del edificio", "Verified building location")
        : scope === "complex" ? t("Ubicación verificada del conjunto", "Verified complex location")
          : scope === "community" ? t("Ubicación verificada de la comunidad", "Verified community location") : "";
      let map, viewport, resize, removal, loading, removeViews, destroyed = false, resolveReady;
      let failedTiles = false;
      const ready = new Promise(resolve => { resolveReady = resolve; });
      const setStatus = (message) => { if (status && !destroyed) status.textContent = message; };
      const validPoint = (raw) => {
        const latitude = number(raw?.latitude), longitude = number(raw?.longitude);
        return latitude !== null && longitude !== null && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 && (latitude !== 0 || longitude !== 0) ? { latitude, longitude } : null;
      };
      const failure = () => {
        setStatus(t("Mapa no disponible por el momento.", "The map is currently unavailable."));
        section.dataset.locationMapState = "unavailable";
      };
      const load = () => {
        if (loading || destroyed) return loading || Promise.resolve(null);
        viewport?.disconnect();
        loading = (async () => {
          try {
            section.dataset.locationMapState = "loading";
            setStatus(t("Cargando mapa…", "Loading map…"));
            if (!["exact", "approximate"].includes(precision)) throw new Error("location-not-public");
            const point = validPoint({ latitude:section.dataset.locationLatitude, longitude:section.dataset.locationLongitude });
            if (precision !== "exact" || !point) throw new Error("unconfirmed-location");
            removeViews=installLocationViews(canvas,point,locationZoom(scope),t,()=>map?.invalidateSize({pan:false}));
            const L = await loadLeaflet(doc);
            if (destroyed || !section.isConnected) { controller.destroy(); return null; }
            if (!doc.getElementById("pccCatalogMapStyles")) {
              const style = doc.createElement("style"); style.id = "pccCatalogMapStyles"; style.textContent = STYLES; doc.head.append(style);
            }
            canvas.classList.toggle("is-page-scroll", Boolean(touchDevice));
            map = L.map(canvas, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, dragging: !touchDevice, touchZoom: false, doubleClickZoom: !touchDevice, boxZoom: false, keyboard: true });
            map.setView([point.latitude, point.longitude], scope === "building" ? 17 : scope === "community" ? 15 : 16);
            const tiles = L.tileLayer(options.tileUrl || DEFAULT_TILES, { maxZoom: 19, attribution: ATTRIBUTION });
            tiles.on("tileerror", () => { failedTiles = true; failure(); });
            tiles.addTo(map);
            L.marker([point.latitude, point.longitude], { icon: L.divIcon({ className: "pcc-location-point", iconSize: [24, 30], iconAnchor: [12, 30] }), title: verifiedLabel || t("Ubicación exacta publicada", "Published exact location"), keyboard: true }).addTo(map);
            const zoomIn = canvas.querySelector(".leaflet-control-zoom-in"), zoomOut = canvas.querySelector(".leaflet-control-zoom-out");
            if (zoomIn) { zoomIn.title = t("Acercar mapa", "Zoom in"); zoomIn.setAttribute("aria-label", zoomIn.title); }
            if (zoomOut) { zoomOut.title = t("Alejar mapa", "Zoom out"); zoomOut.setAttribute("aria-label", zoomOut.title); }
            setStatus("");
            section.dataset.locationMapState = "ready";
            if (win.ResizeObserver) { resize = new win.ResizeObserver(() => map?.invalidateSize()); resize.observe(canvas); }
            if (win.MutationObserver) { removal = new win.MutationObserver(() => { if (!section.isConnected) controller.destroy(); }); removal.observe(doc.documentElement, { childList: true, subtree: true }); }
            map.invalidateSize();
            if (failedTiles) failure();
            return map;
          } catch { if (!destroyed) failure(); return null; }
          finally { resolveReady(map || null); }
        })();
        return loading;
      };
      const controller = {
        ready, load,
        get map() { return map || null; },
        destroy() { if (destroyed) return; destroyed = true; viewport?.disconnect(); resize?.disconnect(); removal?.disconnect(); removeViews?.(); map?.remove(); map = null; listingLocations.delete(section); resolveReady(null); },
      };
      listingLocations.set(section, controller);
      if (win.IntersectionObserver) { viewport = new win.IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) void load(); }, { rootMargin: "300px 0px" }); viewport.observe(section); }
      else void load();
      return controller;
    });
  }

  function hide(root) { instances.get(root)?.hide(); }
  function dispose(root) {
    if (root) {
      instances.get(root)?.destroy();
      const locations = [...(root.matches?.("[data-public-location]") ? [root] : []), ...(root.querySelectorAll?.("[data-public-location]") || [])];
      for (const section of locations) listingLocations.get(section)?.destroy();
    }
    else for (const controller of [...active]) controller.destroy();
  }

  return { mount, open: mount, hide, dispose, prepareItems, clusterItems, serializeBounds, openStreetMapEmbed, loadLeaflet, mountListingLocationMaps,
    pinSymbol, DEFAULT_TILES, ATTRIBUTION, installSatelliteControl, satelliteUrl, locationZoom };
});
