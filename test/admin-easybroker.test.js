"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const {matchingRows, group} = require("../admin-easybroker");
const items = [
  {id:"EB-M1",title:"Casa Azul",location:"Puerto Cancún",status:"pending",sourceAvailable:true,
    operationOptions:[{key:"sale",type:"sale",price:100000,currency:"USD",compatible:true},{key:"rent",type:"rental",period:"monthly",price:1500,currency:"USD",compatible:true}]},
  {id:"EB-M2",title:"Otra casa",location:"Centro",status:"duplicate",duplicate:{id:"existing",title:"Casa original",kind:"code",mls:"1284"}},
  {id:"EB-M3",title:"Unidad retirada",location:"Puerto Cancún",status:"removed",sourceAvailable:false},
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
  assert.deepEqual(matchingRows(items,"unavailable","sold",""),[items[3]]);
  assert.deepEqual(matchingRows(items,"list","","ebm1",{operation:"rent"}),[items[0]]);
  assert.deepEqual(matchingRows(items,"list","",""),[items[0]]);
  assert.equal(group({...items[1],sourceAvailable:false}),"unavailable");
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
          confirmAction:async()=>window.allowRemoval !== false, invalidateInventory:()=>{},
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
            if (opts.method === "DELETE") item.status = "removed";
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
      assert.equal(await page.locator("[data-action=activate]").isVisible(),true);
      assert.equal(await page.locator("[data-filter]").isVisible(),false);
      assert.equal(await page.locator(".eb-views button").evaluateAll(tabs=>tabs.every(t=>t.scrollWidth<=t.clientWidth+1)),true);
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
