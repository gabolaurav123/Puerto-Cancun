"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { mergeCaptions, alignCaptions, runInventory, registerInventoryCaptions } = require("../inventory-captions");

test("the photo review pack only populates matching gallery revisions and blank fields", async () => {
  const { captionMigration } = require("../inventory-captions");
  const galleries = require("../data/photo-captions-20261230.json");
  const byHash = new Map();
  let count = 0;
  for (const { version, photos } of galleries) {
    assert.ok(Number.isSafeInteger(version) && version > 0);
    const indices = new Set();
    for (const [index, hash, es, en] of photos) {
      assert.ok(Number.isInteger(index) && index >= 0 && index < 60 && !indices.has(index));
      indices.add(index);
      assert.match(hash, /^[\w-]{43}$/);
      for (const text of [es, en]) {
        assert.ok(text.trim() && text.length <= 240);
        assert.doesNotMatch(text, /[<>@]|https?:|www\.|\d{5}/i);
      }
      if (byHash.has(hash)) assert.deepEqual([es,en], byHash.get(hash));
      byHash.set(hash, [es,en]);
      count++;
    }
  }
  assert.equal(count, 2953);
  const [first, changed] = galleries;
  const updates = [];
  await captionMigration.up({query: async (sql, values) => {
    if (sql.startsWith("SELECT")) {
      assert.match(sql, /FOR UPDATE/);
      return { rows: [
        { id:first.id, updated_at:new Date(first.version), n:2, image_metadata:[{descriptionEs:"Original", custom:7}] },
        { id:changed.id, updated_at:new Date(changed.version + 1), n:2, image_metadata:[] },
      ] };
    }
    assert.match(sql, /UPDATE properties p SET image_metadata = u.metadata/);
    updates.push(...JSON.parse(values[0]));
  }});
  assert.deepEqual(updates, [{id:first.id, metadata:[
    {descriptionEs:"Original", custom:7, descriptionEn:first.photos[0][3]},
    {descriptionEs:first.photos[1][2], descriptionEn:first.photos[1][3]},
  ]}]);
});

test("a reordered private copy gets the reviewed caption by image only, without a remote call", async () => {
  const source = await sharp({create:{width:250,height:125,channels:3,background:"gold"}}).png().toBuffer();
  const thumbnail = await sharp(source).resize({width:240}).webp({quality:72}).toBuffer();
  const hash = require("node:crypto").createHash("sha256").update(thumbnail).digest("base64url");
  const reviewed = new Map([[hash, { descriptionEs:"Dorado", descriptionEn:"Gold" }]]);
  const other = await sharp({create:{width:250,height:125,channels:3,background:"green"}}).png().toBuffer();
  const images = [other,source].map(buf => "data:image/png;base64," + buf.toString("base64"));
  const client = {query:async (sql,args) => {
    if (sql.includes("UNION ALL")) return {rows:[{section:"external",id:"ext",n:2,revision:"2026-12-30",image_metadata:[{}, {descriptionEn:"Keep"}]}]};
    if (sql.startsWith("SELECT images")) return {rows:[{images}]};
    assert.match(sql,/UPDATE external_properties SET image_metadata/);
    assert.deepEqual(JSON.parse(args[0]), [{},{descriptionEs:"Dorado",descriptionEn:"Keep"}]);
    return {rowCount:1};
  }};
  const state = {groups:{external:{total:0,filled:0,pending:0}},analyzed:0};
  await runInventory(client,state,{reviewed,photoCountSql:()=>"1",maxImages:60,mergeImages:items=>items,
    invalidate:()=>{},fetchImpl:()=>assert.fail("network call")});
  assert.equal(state.analyzed,0);
  assert.deepEqual(state.groups.external,{total:2,pending:1,filled:1});
});

test("only fills blank fields, preserving extra information and order", () => {
  const original = [{ descriptionEs: "  Mi pie  ", descriptionEn: " ", custom: 7 }, { descriptionEn:"Patio" }];
  const additions = [{descriptionEs:"Otro", descriptionEn:"Room"}, {descriptionEs:"Patio",descriptionEn:"Yard"}, null, {descriptionEs:"Cocina"}];
  const { metadata, changed } = mergeCaptions(original, additions);
  assert.deepEqual(metadata, [{descriptionEs:"  Mi pie  ", descriptionEn:"Room",custom:7},{descriptionEs:"Patio",descriptionEn:"Patio"},{},{descriptionEs:"Cocina"}]);
  assert.equal(changed,3);
  assert.equal(original[0].descriptionEn," ");
  assert.equal(mergeCaptions(metadata, additions).changed,0);
});

test("matches explicit indices or refuses an ambiguous response", () => {
  const frame = {index:1,descriptionEs:"Balcón con vista al mar",descriptionEn:"Balcony overlooking the sea"};
  assert.throws(()=>alignCaptions([frame,frame],2));
  assert.throws(()=>alignCaptions([frame],1));
  assert.throws(()=>alignCaptions([frame],2));
  const items = alignCaptions([frame,{index:0,descriptionEs:"https://bad.test",descriptionEn:"<x>"}],2);
  assert.equal(items[1].descriptionEs, frame.descriptionEs);
  assert.deepEqual(items[0],{descriptionEs:"",descriptionEn:""});
});

test("scans three inventories, skips completed photos, resizes, deduplicates and guards concurrent edits", async () => {
  const image = "data:image/png;base64,"+(await sharp({ create: { width:720, height:540, channels:3, background:"green" } }).png().toBuffer()).toString("base64");
  const sections = ["external","developments","properties"];
  const rows = sections.map(section=>({section,id:section,n:4,revision:"2026-12-30",image_metadata:[{}, {descriptionEs:"Mar",descriptionEn:"Sea"}]}));
  let calls = 0;
  const writes = [];
  const client = {query:async(sql,args)=>{
    if (sql.includes("UNION ALL")) { assert.match(sql,/archived_at IS NULL/); return {rows}; }
    if (sql.startsWith("SELECT images")) return {rows:[{ images:[image,"skipped",image,"https://private.test"] }]};
    assert.match(sql,/SET image_metadata = \$1::jsonb/);
    assert.match(sql,/updated_at = \$3::timestamptz AND image_metadata = \$4::jsonb/);
    assert.equal(args[2],"2026-12-30");
    writes.push([sql,JSON.parse(args[0])]);
    return {rowCount:args[1]==="properties"?0:1};
  }};
  const state = {groups:Object.fromEntries(sections.map(section=>[section,{total:0,filled:0,pending:0}])), conflicts:0,analyzed:0};
  await runInventory(client,state,{
    photoCountSql:()=>"1",maxImages:60,mergeImages:images=>images,invalidate:()=>{},responseOutputText:data=>JSON.stringify(data),
    fetchImpl:async(url,{body})=>{
      calls++;
      const request = JSON.parse(body);
      assert.equal(request.store,false);
      assert.equal(request.input[0].content.length,2);
      const jpeg = Buffer.from(request.input[0].content[1].image_url.split(",")[1],"base64");
      assert.equal((await sharp(jpeg).metadata()).width,512);
      return {ok:true,json:async()=>({items:[{index:0,descriptionEs:"Jardín",descriptionEn:"Garden"}]})};
    }
  });
  assert.equal(calls,1);
  assert.equal(writes.length,3);
  assert.match(writes[0][0],/UPDATE external_properties/);
  assert.equal(writes[0][1][1].descriptionEs,"Mar");
  assert.equal(writes[0][1][2].descriptionEs,"Jardín");
  assert.equal(state.conflicts,1);
  assert.deepEqual(state.groups.external,{total:4,filled:2,pending:1});
  assert.equal(state.groups.properties.filled,0);
});

test("admin routes are protected and a disabled integration cannot start", async () => {
  const admin=()=>{};
  let post;
  registerInventoryCaptions({ get(path,guard){assert.equal(guard,admin);}, post(path,guard,fn){assert.equal(guard,admin);post=fn;} },
    {requireRole:role=>{assert.equal(role,"admin");return admin;},enabled:false,apiKey:"test"});
  await post({body:{action:"start"}},{status:code=>{ assert.equal(code,503);return {json:()=>{}}; }});
});
