(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./inventory-contract") : root.PccInventory,
    node ? require("./verified-development-locations") : root.PccVerifiedDevelopmentLocations);
  if (node) module.exports = api;
  else root.PccListingDevelopmentLocation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (inventory, verifiedLocations) {
  "use strict";
  const text = value => String(value ?? "").trim();
  const empty = value => value == null || text(value) === "";
  const coordinate = (value, limit) => empty(value) || !Number.isFinite(Number(value)) || Math.abs(Number(value)) > limit ? null : Number(value);
  const textFields = ["state", "city", "zone", "neighborhood", "address", "mapPlace", "googleMapsUrl"];

  function fromDevelopment(source = {}) {
    const location = Object.fromEntries(textFields.map(name => [name, text(source[name] ?? source[{ mapPlace: "map_place", googleMapsUrl: "google_maps_url" }[name]])]));
    location.latitude = coordinate(source.latitude, 90);
    location.longitude = coordinate(source.longitude, 180);
    if (location.latitude == null || location.longitude == null) location.latitude = location.longitude = null;
    location.locationPrecision = source.locationPrecision || source.location_precision || "approximate";
    const verified = verifiedLocations?.find(source);
    if (verified && !(location.latitude != null && location.locationPrecision === "exact")) {
      location.latitude = verified.latitude;
      location.longitude = verified.longitude;
      location.address = verified.address || location.address;
      // A community pin is a reference for the unit, not its exact street address.
      location.locationPrecision = verified.kind === "building" ? "exact" : "approximate";
    }
    location.commercialLocationId = (source.catalogData || source.catalog_data)?.locationId || inventory?.resolveLocation(source).id || "";
    return location;
  }

  function inheritMissing(property, source) {
    const location = fromDevelopment(source);
    for (const name of textFields) if (empty(property[name]) && location[name]) property[name] = location[name];
    if (empty(property.latitude) && empty(property.longitude) && location.latitude != null) {
      property.latitude = location.latitude;
      property.longitude = location.longitude;
      if (property.locationPrecision !== "hidden") property.locationPrecision = location.locationPrecision;
    }
    if (!property.catalogData?.locationId && location.commercialLocationId) {
      property.catalogData = { ...property.catalogData, locationId: location.commercialLocationId };
    }
    return property;
  }

  function areaOf(record) {
    if (!record) return "";
    return record.portalAreaId || record.catalogData?.locationId || inventory.resolveLocation(record).id || "";
  }
  const fold = value => inventory.fold(value);
  const key = value => fold(value).replace(/[^a-z0-9]/g,"");
  const locationTypes = ["state","city","zone","neighborhood"];
  const cancunZones = new Map([
    ["zonahotelera","Zona Hotelera"],["zonahoteleracancun","Zona Hotelera"],
    ["puertocancun","Puerto Cancún"],["cancuncentro","Cancún Centro"],["lagosdelsol","Lagos del Sol"],
  ]);

  // Canonical labels for the suggestions only. Loading an existing form must never rewrite a free-text address.
  function placeName(type, value, context={}) {
    const original=text(value).replace(/\s+/g," ");
    if (type==="city") {
      if (["cdmx","ciudaddemexico"].includes(key(original))) return "Ciudad de México";
      if (["cancun","cancunbenitojuarez"].includes(key(original)) ||
          (key(original)==="benitojuarez" && key(context.state)==="quintanaroo")) return "Cancún";
    }
    if (type!=="zone") return original;
    const [first,...tail]=original.split(",").map(text);
    const canonical=cancunZones.get(key(first));
    if (canonical && (!context.city || placeName("city",context.city,context)==="Cancún")) return canonical;
    if (tail.length && tail.some(segment=>key(segment) && [key(context.city),key(context.state)].includes(key(segment)))) return first;
    return original;
  }

  function compatiblePlace(record, context, type="neighborhood") {
    return locationTypes.slice(0,locationTypes.indexOf(type)).every(name=>{
      if (!text(context[name])) return true;
      const value=placeName(name,record[name],record);
      const wanted=placeName(name,context[name],context);
      if (!value || !wanted) return false;
      return key(value)===key(wanted) ||
        (name==="city" && value.split("/").some(part=>key(part)===key(wanted)));
    });
  }

  function placeRows(type,context,options,records=[],area="") {
    const index=new Map(options.map(o=>[o.id,o]));
    const names=new Map();
    function add(record) {
      if (!compatiblePlace(record,context,type)) return;
      if (area && type==="neighborhood" && areaOf(record)!==area) return;
      const name=placeName(type,record[type],record);
      const id=key(name);
      if (!id || /\bbonfil\b/i.test(fold(name))) return;
      if(type==="zone" && id==="benitojuarez" && placeName("city",record.city,record)==="Cancún") return;
      const previous=names.get(id);
      if (!previous || (previous===fold(previous) && name!==fold(name)) || (/[áéíóúñ]/i.test(name) && !/[áéíóúñ]/i.test(previous))) names.set(id,name);
    }
    for (const row of options) {
      if (type!==row.type) continue;
      const record={};
      let node=row;
      for (let depth=0; node && depth<locationTypes.length; depth++) {
        record[node.type]=node.name;
        node=index.get(node.parentId);
      }
      add(record);
    }
    for (const record of records) if (record.status!=="archived") add(record);
    return [...names.values()].sort((a,b)=>a.localeCompare(b,"es",{numeric:true})).map(name=>({name}));
  }

  function projectDetail(p) {
    const mls=text(p.mls).replace(/^MLS\s*[#:]?\s*/i,"");
    return [placeName("zone",p.zone,p),placeName("city",p.city,p),mls && "MLS "+mls].filter(Boolean).join(" · ");
  }

  function projectRows(records,context,area,selected="") {
    const entries=new Map();
    for (const p of records) {
      if(p.publicationSection!=="developments" || p.status==="archived") continue;
      if(area && areaOf(p)!==area) continue;
      if(!compatiblePlace(p,context)) continue;
      const id=p.developmentData?.id || "dev-"+p.id;
      const name=text(p.titleEs || p.titleEn).replace(/\s*\(original\)$/i,"");
      if(!name) continue;
      const identity=[key(name),key(p.state),key(placeName("city",p.city,p)),key(placeName("zone",p.zone,p))].join("|");
      const prior=entries.get(identity);
      if(!prior || selected===id || selected===p.id) {
        entries.set(identity,{id,name,detail:projectDetail(p),p});
      }
    }
    return [...entries.values()];
  }

  function withNeighborhoods(parents,places) {
    const names=new Set();
    for(const row of parents) {
      const name=key(row.name),city=key(placeName("city",row.p.city,row.p));
      names.add(name);
      if(city && name.endsWith(city)) names.add(name.slice(0,-city.length));
    }
    return [...parents,...places.filter(place=>!names.has(key(place.name)))];
  }

  function searchRows(rows,query) {
    const q=key(query), terms=fold(query).split(/\s+/).map(key).filter(Boolean);
    const score=row=>key(row.name)===q ? 3 : key(row.name).startsWith(q) ? 2 : key(row.name).includes(q) ? 1 : 0;
    return rows.filter(row=>{
      const words=key([row.name,row.detail,row.p?.titleEn,row.p?.mls].join(" "));
      return terms.every(term=>words.includes(term));
    }).sort((a,b)=>score(b)-score(a) || a.name.localeCompare(b.name,"es",{sensitivity:"base",numeric:true}));
  }
  function choices(records, area, selected = "", query = "") {
    if (!area) return [];
    const byTitle = new Map();
    const search = inventory.fold(query);
    for (const record of records) {
      if (record.publicationSection !== "developments" || areaOf(record) !== area) continue;
      const id = record.developmentData?.id || "dev-" + record.id;
      const title = text(record.titleEs || record.titleEn).replace(/\s+/g, " ");
      const name = inventory.fold(title.replace(/\s*\(original\)$/i,""));
      if (!name || (search && !inventory.fold([title, record.titleEn, record.zone, record.mls].join(" ")).includes(search))) continue;
      const other = byTitle.get(name);
      if (!other || id === selected || (other.id !== selected && other.archived && record.status !== "archived"))
        byTitle.set(name,{id,title,archived:record.status==="archived"});
    }
    return [...byTitle.values()].filter(row=>!row.archived || row.id===selected)
      .sort((a,b)=>a.title.localeCompare(b.title,"es",{sensitivity:"base",numeric:true}));
  }
  return { fromDevelopment, inheritMissing, areaOf, choices, placeName, placeRows, projectDetail, projectRows, withNeighborhoods, searchRows };
});
