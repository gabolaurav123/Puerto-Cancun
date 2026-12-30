"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { mergeCaptions, alignCaptions, runInventory, registerInventoryCaptions } = require("../inventory-captions");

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
