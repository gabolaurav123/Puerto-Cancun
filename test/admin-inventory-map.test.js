"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { records, select, isMap } = require("../admin-inventory-map");
const { entityOf } = require("../inventory-contract");
const { clusterItems } = require("../catalog-map");
const read = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const rows = [
  { id:"d", titleEs:"Marina", publicationSection:"developments", zone:"Puerto Cancún", latitude:"21.2", longitude:"-86.80" },
  { id:"p1", titleEs:"Vivienda", mls:"PCC-33", developmentId:"dev-d", latitude:null, longitude:"", status:"active" },
  { id:"p2", titleEs:"Otra", latitude:"21.2", longitude:"-86.80", locationPrecision:"hidden", status:"archived" },
  { id:"p3", titleEs:"Sin punto", latitude:" ", longitude:0 },
  { id:"p4", titleEs:"Incompleta", developmentId:"dev-d", latitude:21.2, longitude:null },
  { id:"type", type:"Tipología", publicationSection:"typologies" },
];
const forMap = section => records(rows,section,false,entityOf,row=>"dev-"+row.id);
test("map submenus are scoped to the corresponding inventories and keep the public catalog separate", () => {
  const html = read("index.html");
  for (const [parent,key] of [["properties","property-map"],["developments","development-map"],["external-properties","external-property-map"]]) {
    assert.ok(isMap(key));
    const subnav = html.split(`data-admin-section="${parent}"`)[1].split("</div>")[0];
    assert.ok(subnav.includes(`data-admin-section-link="${key}"`));
  }
  assert.deepEqual(forMap("development-map").map(x=>x.id),["d"]);
  assert.deepEqual(forMap("property-map").map(x=>x.id),["p1","p2","p3","p4"]);
  assert.deepEqual(forMap("unknown"),[]);
});
test("inherited points stay labelled, missing pairs stay missing, coincident units stay individually accessible", () => {
  const list=forMap("property-map");
  assert.equal(select(list,"cancun PCC-33","active")[0].precision,"parent");
  assert.equal(select(list,"","archived")[0].precision,"hidden");
  assert.equal(list.filter(x=>!x.pin).length,2);
  const groups=clusterItems(list.filter(x=>x.pin),([x,y])=>({x,y}));
  assert.deepEqual(groups.map(g=>g.map(x=>x.id)),[["p1","p2"]]);
  assert.equal(rows[1].latitude,null);
});
test("internal maps resolve the catalog's verified pins for matching developments and their linked units only", () => {
  const data = require("../verified-development-location-data");
  const projects = data.map(({ id, title }) => Object.freeze({
    id, titleEs:title, publicationSection:"developments", latitude:null, longitude:null, locationPrecision:"approximate"
  }));
  const map = (items, section = "development-map") => records(items,section,false,entityOf,row=>"dev-"+row.id);
  const points = map(projects);
  assert.equal(points.length,data.length);
  points.forEach((point, i) => {
    assert.equal(point.precision,"verified");
    assert.deepEqual(point.pin,{latitude:data[i].latitude,longitude:data[i].longitude});
  });
  const project = projects[0], saved = {latitude:21.1,longitude:-86.81};
  assert.deepEqual(map([{...project,...saved,locationPrecision:"exact"}])[0].pin,saved);
  assert.deepEqual(map([{...project,...saved}])[0].pin,points[0].pin);
  assert.equal(map([{...project,titleEs:"Different project"}])[0].pin,null);
  assert.equal(map([{...project,locationPrecision:"hidden"}])[0].pin,null);
  assert.equal(map([project],"external-property-map")[0].pin,null);
  const unit = map([project,{id:"unit",developmentId:"dev-"+project.id}],"property-map")[0];
  assert.deepEqual(unit.pin,points[0].pin);
  assert.equal(unit.precision,"parent");
});
test("external map omits partner contacts, uses the whole list and rejects invalid coordinates", () => {
  const external = Array.from({ length:245 }, (_,i)=>({ id:"e"+i,referenceCode:"Ref-"+i, internalNotes:"private",
    titleEs:"Casa", titleEn:"House", latitude:i===0?91:0, longitude:i===1?0:-86.8, externalContact:{name:"test"} }));
  const list = records(external,"external-property-map",true);
  assert.equal(list.length,245);
  assert.equal(list.filter(x=>x.pin).length,243);
  assert.equal(select(list,"ref-244","")[0].title,"House");
  assert.doesNotMatch(JSON.stringify(list), /internalNotes|externalContact|private/);
  const endpoint=read("server.js").split('app.get("/api/admin/external-properties/map", requireRole("admin")')[1].split('app.get(')[0];
  assert.match(endpoint,/private, no-store/);
  assert.doesNotMatch(endpoint,/external_phone|internal_notes|external_email|\bLIMIT\b/i);
});
