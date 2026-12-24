"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const {matchingRows, group} = require("../admin-easybroker");
const items = [
  {id:"EB-M1",title:"Casa Azul",location:"Puerto Cancún",status:"pending",sourceAvailable:true,
    operationOptions:[{key:"sale",type:"sale",price:100000,currency:"USD",compatible:true},{key:"rent",type:"rental",period:"monthly",price:1500,currency:"USD",compatible:true}]},
  {id:"EB-M2",title:"Otra casa",location:"Centro",status:"duplicate",duplicate:{id:"existing",title:"Casa original",kind:"code",mls:"1284"}},
  {id:"EB-M3",title:"Unidad retirada",location:"Puerto Cancún",status:"removed",sourceAvailable:false,
    referenceMls:"REF-973",reviewNote:"Área y precio coincidentes.",referenceTitle:"Torre de prueba"},
  {id:"EB-S1",title:"Casa vendida",location:"Centro",status:"pending",sourceAvailable:false,sourceStatus:"sold"},
  {id:"EB-R1",title:"Terreno reservado",location:"Centro",status:"pending",sourceAvailable:false,sourceStatus:"reserved"},
];
const prepared = { ...items[0], id:"EB-P1", sourceStatus:"published", title:"Casa en la marina", type:"Casa",
  photoCount:3, descriptionPreview:"Vista desde la terraza" };

test("Only new, complete, published and unmatched listings are ready to publish", () => {
  const rows = [prepared, ...[
    {status:"disabled"}, {status:"active",propertyId:"linked"}, {status:"removed"},
    {status:"duplicate"}, {duplicate:{kind:"title"}}, {duplicate:{kind:"code"}},
    {sourceAvailable:false}, {sourceStatus:"sold"}, {propertyId:"already-imported"},
    {title:" "}, {type:""}, {location:""}, {photoCount:0}, {photoCount:null}, {descriptionPreview:" "},
    {selectionChanged:true}, {detailError:true}, {operationOptions:[]},
    {operationOptions:[{compatible:false}]}, {operationOptions:[prepared.operationOptions[0],prepared.operationOptions[0]]},
  ].map((change,i)=>({...prepared,id:"EB-T"+i,...change}))];
  const views = ["ready","list","active","duplicates","unavailable","removed"];
  assert.deepEqual(matchingRows(rows,"ready","",""),[prepared]);
  assert.deepEqual(matchingRows(rows,"ready","","marina",{operation:"rent",type:"Casa"}),[prepared]);
  assert.deepEqual(matchingRows(rows,"active","","").map(item=>item.propertyId),["linked"]);
  assert.equal(matchingRows(rows,"list","disabled","").length,1);
  assert.equal(matchingRows(rows,"duplicates","","").length,3);
  assert.equal(matchingRows(rows,"unavailable","","").length,2);
  assert.equal(views.flatMap(view=>matchingRows(rows,view,"","")).length,rows.length);
});

test("EasyBroker review separates duplicates and searches normalized names, areas and codes", () => {
  assert.deepEqual(matchingRows(items,"list","","cancun azul").map(i=>i.id),["EB-M1"]);
  assert.deepEqual(matchingRows(items,"duplicates","","original"),[items[1]]);
  assert.deepEqual(matchingRows(items,"removed","","eb-m3"),[items[2]]);
  assert.deepEqual(matchingRows(items,"removed","","area precio REF973"),[items[2]]);
  assert.deepEqual(matchingRows(items,"unavailable","sold",""),[items[3]]);
  assert.deepEqual(matchingRows(items,"list","","ebm1",{operation:"rent"}),[items[0]]);
  assert.deepEqual(matchingRows(items,"list","",""),[items[0]]);
  assert.equal(group({...items[1],sourceAvailable:false}),"unavailable");
});

test("EasyBroker muestra el avance en la fila y permite reintentar sin recargar el inventario", {
  skip: !process.env.PCC_EASYBROKER_BROWSER_QA, timeout: 45000,
}, async () => {
  const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
  try {
    const page = await browser.newPage({viewport:{width:360,height:780}});
    page.setDefaultTimeout(6000);
    await page.setContent('<article id="easyBrokerPanel" class="panel-card"></article>');
    for (const file of ["styles.css","admin-inventory.css"])
      await page.addStyleTag({path:path.resolve(__dirname,"..",file)});
    await page.addScriptTag({path:require.resolve("../admin-easybroker")});
    await page.evaluate(item=>{
      const host = document.querySelector("article");
      window.counts = {lists:0,opens:0,edits:0};
      window.PccEasyBroker.open(host,{
        lang:"es",active:()=>true,invalidateInventory:()=>{},
        editProperty:async()=>{window.counts.edits++},
        api: async (url,options)=>{
          if(url.endsWith("/easybroker")){
            window.counts.lists++;
            return {configured:true,items:[item]};
          }
          if(url.endsWith("/progress")) return {stage:"checking"};
          if(url.endsWith("/prepare") && options.body.openEditor){
            if(++window.counts.opens===1) return new Promise((_,reject)=>{
              window.finish = ()=>reject(Object.assign(new Error("timeout"),{status:504}));
            });
            return {propertyId:"saved"};
          }
          throw new Error("Unexpected request");
        },
      });
    },{...prepared,operationOptions:prepared.operationOptions.slice(0,1)});
    const edit=page.locator('[data-action=editor]');
    await edit.click();
    await page.locator(".eb-opening progress[value='1']").waitFor();
    assert.match(await page.locator(".eb-opening").innerText(),/Verificando duplicados/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.evaluate(()=>window.finish());
    await edit.waitFor();
    assert.match(await page.locator(".eb-opening-error").innerText(),/reintentar/);
    assert.equal(await edit.isEnabled(),true);
    await edit.click();
    await page.waitForFunction(()=>window.counts.edits===1);
    assert.equal(await page.locator(".eb-opening, .eb-opening-error").count(),0);
    assert.deepEqual(await page.evaluate(()=>window.counts),{lists:1,opens:2,edits:1});
  } finally { await browser.close(); }
});

test("La edición rápida del pin conserva el ID privado y no abre otra publicación", {
  skip: !process.env.PCC_EASYBROKER_BROWSER_QA, timeout:30000,
}, async ()=>{
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  try {
    const page=await browser.newPage({viewport:{width:360,height:780}});
    page.setDefaultTimeout(5000);
    await page.setContent('<article id="easyBrokerPanel"></article>');
    await page.addScriptTag({path:require.resolve("../admin-easybroker")});
    await page.evaluate(item=>{
      window.PccPublicListingDetails={parsePlacePin:v=>v==="21.17, -86.81"?{latitude:21.17,longitude:-86.81}:null};
      window.PccEasyBroker.open(document.querySelector("article"),{
        active:()=>true,lang:"es",invalidateInventory:()=>{},
        api:async (url,opts={})=>{
          if(url.endsWith("/easybroker")) return {configured:true,items:[item]};
          if(url.endsWith("/editor")) return {property:{id:item.propertyId,easyBrokerId:item.id,status:"draft",
            updatedAt:"v1",zone:"Cancún",descriptionEs:"Casa con terraza",locationPrecision:"hidden",isPublic:false}};
          window.write={url,method:opts.method,body:opts.body};
          return {};
        },
      });
    },{...prepared,propertyId:"private",localDraft:true,readyForPublication:false,status:"duplicate",
      duplicate:{kind:"title",title:prepared.title,id:"other",mls:"other"}});
    await page.click("[data-action=duplicates]");
    await page.click("[data-action=draft-details]");
    await page.fill("[name=title]","Casa en la marina de 150 m²");
    await page.fill("[name=pin]","21.17, -86.81");
    await page.press("[name=pin]","Enter");
    assert.equal(await page.evaluate(()=>window.write),undefined);
    await page.selectOption("[name=precision]","exact");
    await page.click("[data-edit-form] button[type=submit]");
    assert.deepEqual(await page.evaluate(()=>window.write),{url:"/api/admin/properties/private",method:"PUT",
      body:{savePrivately:true,preserveImages:true,expectedUpdatedAt:"v1",title:"Casa en la marina de 150 m²",locationPrecision:"exact",latitude:21.17,longitude:-86.81}});
  } finally {await browser.close();}
});

test("Full editor and confirmed EasyBroker selection across pages, filters and multiple offers", {
  skip: !process.env.PCC_EASYBROKER_BROWSER_QA, timeout: 60000,
}, async () => {
  const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
  try {
    const page = await browser.newPage({viewport:{width:360,height:740}});
    page.setDefaultTimeout(6000);
    await page.setContent('<main><article id="easyBrokerPanel" class="panel-card"></article></main>');
    for (const file of ["styles.css","admin-inventory.css"])
      await page.addStyleTag({path:path.resolve(__dirname,"..",file)});
    await page.addScriptTag({path:require.resolve("../admin-easybroker")});
    await page.evaluate(({prepared,duplicate})=>{
      const rows = Array.from({length:114},(_,i)=>({...prepared, id:"EB-X"+String(i).padStart(3,"0"),
        title:(i<20?"Norte ":"Sur ")+i, batchRevision:"v"+i,
        operationOptions:i===110?prepared.operationOptions:prepared.operationOptions.slice(0,1)}));
      window.actions=[];
      window.PccEasyBroker.open(document.querySelector("article"),{
        active:()=>true, lang:"es", invalidateInventory:()=>{},
        editProperty:async id=>window.actions.push(id),
        confirmAction:async()=>!!window.approve,
        api:async (url,opts={})=>{
          if (url.endsWith("/easybroker")) return {configured:true,items:[...rows,duplicate]};
          window.actions.push(url.split("/easybroker/")[1]);
          if (url.endsWith("/prepare")) return {propertyId:"private-id"};
          window.sent=opts.body.items;
          return {batch:{total:window.sent.length,processed:0,published:0,running:true,failures:[]}};
        },
      });
    },{prepared,duplicate:items[1]});
    const button = action=>page.locator("[data-action="+action+"]");
    const publish = button("publish-selected");
    await button("editor").first().click();
    assert.deepEqual(await page.evaluate(()=>window.actions),["items/EB-X000/prepare","private-id"]);
    await page.locator("[data-page-select]").check();
    assert.match(await publish.innerText(),/\(15\)/);
    await button("next").click();
    await page.locator("[data-select-item]").first().check();
    assert.match(await publish.innerText(),/\(16\)/);
    await button("review-selection").click();
    assert.equal(await publish.evaluate(el=>el===document.activeElement),true);
    await page.locator("[data-search]").fill("Norte");
    assert.equal(await publish.isHidden(),true);
    await button("select-all").click();
    assert.match(await publish.innerText(),/\(20\)/);
    await page.locator("[data-search]").fill("");
    await button("select-all").click();
    assert.match(await publish.innerText(),/\(114\)/);
    await page.locator("[data-select-item]").first().uncheck();
    const offer = page.locator("[data-batch-options] select");
    await publish.click();
    assert.equal(await offer.evaluate(el=>el.validity.valueMissing),true);
    await offer.selectOption("rent");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > document.documentElement.clientWidth),false);
    await publish.click();
    assert.equal(await page.evaluate(()=>window.actions.length),2);
    await page.evaluate(()=>window.approve=true);
    await publish.click();
    const sent=await page.evaluate(()=>window.sent);
    assert.equal(sent.length,113);
    assert.ok(sent.every(item=>!["EB-M2","EB-X000"].includes(item.id)));
    assert.deepEqual(sent.find(i=>i.id==="EB-X110"),{id:"EB-X110",revision:"v110",operationKey:"rent"});
    assert.equal(await page.locator("[data-batch-report] progress").isVisible(),true);
    assert.equal(await button("sync").isDisabled(),true);
  } finally { await browser.close(); }
});

test("EasyBroker hides duplicate activation, edits pending entries and opens activated entries in the inventory editor", {
  skip: !process.env.PCC_EASYBROKER_BROWSER_QA, timeout: 90000,
}, async () => {
  const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
  try {
    for (const [width, lang] of [[360,"en"],[390,"es"],[768,"es"],[1440,"en"]]) {
      const page = await browser.newPage({viewport:{width,height:844}});
      await page.setContent('<meta name="viewport" content="width=device-width"><main><article id="easyBrokerPanel" class="panel-card"></article></main>');
      for (const file of ["styles.css","admin-inventory.css"]) {
        await page.addStyleTag({path:path.resolve(__dirname,"..",file)});
      }
      await page.addScriptTag({path:require.resolve("../admin-easybroker")});
      await page.evaluate(({items,lang,prepared})=>{
        const data = {items:[],configured:false,configurationSource:"none"};
        window.actions = [];
        window.PccEasyBroker.open(document.querySelector("article"),{
          lang,canConfigure:true,active:()=>true,
          editProperty:async id=>window.actions.push(["edit",id]),
          confirmAction:async(_message,_title,options)=>window.allowRemoval!==false && (options?.inputLabel ? "Código y precio coincidentes" : true), invalidateInventory:()=>{},
          api:async (url,opts={})=>{
            const route = url.replace("/api/admin/easybroker","");
            if (url === "/api/admin/easybroker") return structuredClone(data);
            if (route === "/config") { data.configured = Boolean(opts.body?.apiKey); data.configurationSource="panel"; }
            if (route === "/sync") {
              data.lastSyncAt="2026-01-01T12:00:00Z";
              data.items=[...items,prepared,{...items[1],id:"EB-M4"},{...items[1],id:"EB-M5"},
                {...items[1],id:"EB-AMB",duplicate:{id:"prop-long-id",title:"Otra casa",kind:"title",mls:"1713",area:301}}];
            }
            if (route === "/duplicates/remove") {
              window.removedIds=opts.body.ids;
              for (const copy of data.items.filter(i=>opts.body.ids.includes(i.id))) copy.status="removed";
            }
            const item = data.items.find(i=>route.includes(i.id));
            if (!opts.method && item) {
              if (window.delayReview) await new Promise(resolve=>window.finishReview=resolve);
              const url="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
              return {revision:"v1",listing:{ ...item,description:"Vista desde la terraza",type:"Casa",beds:2,amenities:["Alberca"],
                photoKeys:["a","b","c"],photos:["a","b","c"].map(key=>({key,url,title:"Foto "+key})) }};
            }
            if (opts.method === "PATCH") { Object.assign(item,opts.body); window.patch=opts.body; }
            if (route.endsWith("/activate")) {
              if (opts.body?.operationKey !== "rent") throw Error("The selected offer must be sent to the API");
              item.propertyId = "local-unit"; item.status = "active";
            }
            if (route.endsWith("/disable")) item.status = "disabled";
            if (route.endsWith("/restore")) item.status = "pending";
            if (opts.method === "DELETE") {
              item.status = "removed";
              item.reviewNote = opts.body.note;
            }
            window.actions.push([opts.method,route]);
            return {ok:true};
          },
        });
      },{items,lang,prepared});
      const key = page.locator("[data-key-form]");
      assert.equal(await page.locator(".eb-steps [aria-current]").innerText(), lang==="es"?"Conectar con la clave API":"Connect with an API key");
      assert.equal(await page.locator("[data-action=duplicates]").isVisible(),true);
      assert.equal(await page.locator("[data-action=sync]").isVisible(),true);
      assert.equal(await page.locator("[data-action=sync]").isDisabled(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > document.documentElement.clientWidth),false);
      await key.locator("input").fill("local-fixture");
      await key.locator("button").click();
      assert.equal(await key.locator("input").inputValue(),"");
      assert.equal(await page.locator("[data-action=sync]").isEnabled(),true);
      assert.equal(await page.locator(".eb-steps [aria-current]").innerText(),lang==="es"?"Sincronizar inventario":"Sync inventory");
      await page.locator("[data-action=sync]").click();
      const readyTab = page.locator("[data-action=ready]");
      assert.equal(await readyTab.getAttribute("aria-pressed"),"true");
      assert.equal(await readyTab.innerText(),lang==="es"?"Listas para publicar (1)":"Ready to publish (1)");
      assert.equal(await page.locator("[data-item]").count(),1);
      assert.equal(await page.locator("[data-item]").getAttribute("data-item"),"EB-P1");
      const centers = await page.locator("[data-row-actions] :is([data-action=disable],[data-action=remove])").evaluateAll(
        buttons=>buttons.map(b=>b.getBoundingClientRect().x + b.getBoundingClientRect().width/2));
      if (width===1440 || width<=390) assert.equal(centers[0],centers[1]);
      assert.equal(await page.locator("[data-action=activate]").isVisible(),true);
      assert.equal(await page.locator("[data-filter]").isVisible(),false);
      assert.equal(await page.locator(".eb-views button").evaluateAll(tabs=>tabs.every(t=>t.scrollWidth<=t.clientWidth+1)),true);
      const duplicates = page.locator("[data-action=duplicates]");
      const review = page.locator("[data-action=edit]").first();
      const checkReady = async () => {
        assert.equal(await readyTab.isEnabled(),true);
        await readyTab.click();
        assert.equal(await page.locator('.eb-views [aria-pressed=true]').getAttribute("data-action"),"ready");
        assert.equal(await page.locator("[data-item]").getAttribute("data-item"),"EB-P1");
        assert.equal(await page.locator("[data-edit-form]").count(),0);
        assert.equal(await page.locator("[data-action=remove-duplicates]").isVisible(),false);
        assert.equal(await page.locator("[data-action=select-all]").isEnabled(),true);
        assert.equal(await page.locator("[data-action=select-all]").isVisible(),true);
        assert.equal(await page.locator("[data-search]").inputValue(),"");
      };
      await duplicates.click();
      await page.locator("[data-filter]").selectOption("code");
      await page.locator("[data-search]").fill("EB-M2");
      await checkReady();
      await duplicates.click();
      await review.click();
      await checkReady();
      await duplicates.click();
      await page.evaluate(()=>window.delayReview=true);
      await review.click();
      await checkReady();
      await page.evaluate(()=>{window.delayReview=false; window.finishReview();});
      assert.equal(await page.locator("[data-edit-form]").count(),0);
      await duplicates.click();
      await review.click();
      const title = page.locator("[data-edit-form] [name=title]");
      await title.fill("Sin guardar");
      await page.evaluate(()=>window.allowRemoval=false);
      await readyTab.click();
      assert.equal(await duplicates.getAttribute("aria-pressed"),"true");
      assert.equal(await title.inputValue(),"Sin guardar");
      await page.evaluate(()=>window.allowRemoval=true);
      await checkReady();
      await page.locator("[data-offer]").selectOption("rent");
      await page.locator("[data-action=activate]").click();
      assert.match(await readyTab.innerText(),/\(0\)$/);
      assert.equal(await page.locator("[data-item]").count(),0);
      await page.locator("[data-action=active]").click();
      assert.equal(await page.locator("[data-item]").getAttribute("data-item"),"EB-P1");
      assert.equal(await page.locator("[data-action=activate]").count(),0);
      await page.locator("[data-search]").fill("azul");
      await page.locator("[data-action=duplicates]").click();
      assert.equal(await page.locator("[data-item]").count(),4);
      assert.equal(await page.locator("[data-action=edit]").count(),4);
      await page.locator("[data-filter]").selectOption("title");
      assert.equal(await page.locator("[data-item]").count(),1);
      assert.equal(await page.locator("[data-action=remove-duplicates]").isVisible(),false);
      assert.match(await page.locator("[data-rows]").innerText(),/MLS 1713 · 301 m²/);
      assert.doesNotMatch(await page.locator("[data-rows]").innerText(),/prop-long-id/);
      await page.locator("[data-filter]").selectOption("code");
      assert.equal(await page.locator("[data-item]").count(),3);
      await page.locator("[data-filter]").selectOption("");
      await page.locator("[data-search]").fill("EB-M2");
      assert.equal(await page.locator("[data-item]").count(),1);
      assert.equal(await page.locator("[data-action=activate]").count(),0);
      assert.ok((await page.locator("[data-rows]").innerText()).includes("Casa original"));
      await page.locator("[data-action=remove]").click();
      assert.equal(await page.locator("[data-item]").count(),0);
      await page.locator("[data-search]").fill("");
      const bulk=page.locator("[data-action=remove-duplicates]");
      await page.evaluate(()=>window.allowRemoval=false);
      await bulk.click();
      assert.equal(await page.locator("[data-item]").count(),3);
      await page.evaluate(()=>window.allowRemoval=true);
      await bulk.click();
      assert.deepEqual(await page.evaluate(()=>window.removedIds),["EB-M4","EB-M5"]);
      assert.equal(await page.locator("[data-item]").count(),1);
      assert.equal(await page.locator("[data-item]").getAttribute("data-item"),"EB-AMB");
      await page.locator("[data-action=unavailable]").click();
      await page.locator("[data-filter]").selectOption("sold");
      assert.equal(await page.locator("[data-item]").count(),1);
      assert.equal(await page.locator("[data-action=activate]").count(),0);
      await page.locator("[data-action=removed]").click();
      const removed = page.locator('[data-item="EB-M3"]');
      const reason = removed.locator(".eb-reason");
      assert.match(await reason.innerText(),lang==="es"?/Motivo del retiro/:/Reason for removal/);
      assert.match(await reason.innerText(),/REF-973/);
      assert.match(await reason.innerText(),/Área y precio coincidentes/);
      assert.match(await page.locator('[data-item="EB-M2"] .eb-reason').innerText(),/Código y precio coincidentes/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > document.documentElement.clientWidth),false);
      await removed.locator("[data-action=restore]").click();
      await removed.waitFor({state:"detached"});
      await page.locator("[data-action=list]").click();
      await page.locator("[data-filter]").selectOption("pending");
      const row = page.locator('[data-item="EB-M1"]');
      await row.locator("[data-action=disable]").click();
      await row.waitFor({state:"detached"});
      await page.locator("[data-filter]").selectOption("");
      await row.locator("[data-action=edit]").click();
      assert.equal(await row.locator("[name=description]").inputValue(),"Vista desde la terraza");
      assert.equal(await row.locator("[data-photo]").count(),3);
      await row.locator("[name=description]").fill("Vista desde la sala");
      await row.locator('[data-photo="b"] [data-photo-action=cover]').click();
      await row.locator('[data-photo="c"] [data-include]').uncheck();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > document.documentElement.clientWidth),false);
      await row.locator("[name=title]").fill("Casa Azul modificada");
      await row.locator('[type="submit"]').click();
      assert.deepEqual(await page.evaluate(()=>window.patch),{revision:"v1",title:"Casa Azul modificada",description:"Vista desde la sala",photoKeys:["b","a"]});
      assert.ok((await row.innerText()).includes("Casa Azul modificada"));
      await row.locator("[data-action=activate]").click();
      assert.equal(await row.locator("[data-offer]").evaluate(el => el.validity.valueMissing),true);
      await row.locator("[data-offer]").selectOption("rent");
      await row.locator("[data-action=activate]").click();
      await page.locator("[data-action=active]").click();
      await row.locator("[data-action=editor]").click();
      await row.locator("[data-action=disable]").click();
      await page.locator("[data-action=list]").click();
      await page.locator("[data-filter]").selectOption("disabled");
      assert.equal(await row.isVisible(),true);
      assert.match(await readyTab.innerText(),/\(0\)$/);
      const calls = await page.evaluate(()=>window.actions);
      assert.deepEqual(calls,[["PUT","/config"],["POST","/sync"],["POST","/items/EB-P1/activate"],["DELETE","/items/EB-M2"],["POST","/duplicates/remove"],["POST","/items/EB-M3/restore"],["POST","/items/EB-M1/disable"],["PATCH","/items/EB-M1"],["POST","/items/EB-M1/activate"],["edit","local-unit"],["POST","/items/EB-M1/disable"]]);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > document.documentElement.clientWidth),false);
      await page.close();
    }
  } finally { await browser.close(); }
});
