"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {fromProvider, editTerms, keywordState, itemFields:tracking}=require("../easybroker-tracking");
const {fullSummary}=require("../easybroker-client");
const {group,matchingRows}=require("../admin-easybroker");
const {areaOf,choices}=require("../listing-development-location");
const portal=require("../portal-directory");
const inventory=require("../inventory-contract");

test("normalize compound private terms, keeping source, local edits and explicit approvals distinct",()=>{
  const data={title:"A",description:"Venta",private_description:" Camila; riva\nRIVA,  puerto   cancun , ,Paul ;camila"};
  const source=fromProvider(data);
  assert.deepEqual(source.imported,["Camila","riva","puerto cancun","Paul"]);
  assert.equal(fromProvider({title:"A"}).imported,undefined);
  assert.equal(fromProvider({title:"A",private_description:null}).imported,undefined);
  assert.deepEqual(fromProvider({title:"A",private_description:""}).imported,[]);
  assert.doesNotMatch(JSON.stringify(fullSummary(data)),/camila|private_description/i);
  const row={imported_terms:source.imported};
  function change(action,word,value){
    const {edits,approved}=editTerms(row,{action,word,value});
    row.keyword_edits=edits;row.approved_terms=approved;
  }
  assert.deepEqual(keywordState(row).approved,[]);
  change("approve","riva");
  change("remove","Paul");
  change("rename","Camila","Editada");
  change("add",null,"Manual");
  assert.throws(()=>change("add",null,"MANUAL"),{status:409});
  assert.throws(()=>change("approve","ausente"),{status:409});
  row.imported_terms=["camila","riva","PAUL","Otra","manual"];
  assert.deepEqual(keywordState(row),{manual:["Editada","Manual"],words:["Editada","Manual","riva","Otra"],approved:["riva"]});
  row.imported_terms=["Otra"];
  assert.deepEqual(keywordState(row).approved,[]);
});

test("first arrival is an overlay, historical and reviewed records cannot be new",()=>{
  const row={decision:"pending",source_available:true,first_imported_at:new Date(),new_candidate:true};
  assert.equal(tracking(row).isNew,true);
  for(const patch of [{first_imported_at:null},{decision:"removed"},{source_available:false},{new_candidate:false},{reviewed_at:new Date()},{decision:"active"}])
    assert.equal(tracking({...row,...patch}).isNew,false);
  assert.equal(tracking(row,{kind:"code"}).isNew,false);
  assert.equal(tracking(row,null,true).isNew,false);
});
test("new and private search filter before paging, preserving ready status and order on other tabs",()=>{
  const rows=Array.from({length:51},(_,i)=>({id:"EB-"+i,sourceAvailable:true,status:"pending",isNew:i%2===0,
    firstImportedAt:new Date(1700000000000+i*1000).toISOString(),updatedAt:new Date(1700000100000-i*1000).toISOString(),
    title:"Unit",type:"Casa",location:"Cancún",descriptionPreview:"Casa",photoCount:2,operationOptions:[{compatible:true}],
    privateKeywords:{words:i===50?["Puerto Cancún"]:[]}}));
  assert.equal(group(rows[0]),"ready");
  assert.equal(matchingRows(rows,"new","","",{order:"oldest"})[0].id,"EB-50");
  assert.equal(matchingRows(rows,"ready","","",{order:"updated"})[0].id,"EB-0");
  assert.equal(matchingRows(rows,"ready","","",{order:"oldest"})[0].id,"EB-0");
  assert.equal(matchingRows(rows,"ready","","",{onlyNew:true}).length,26);
  assert.deepEqual(matchingRows(rows,"new","","puerto cancun").map(r=>r.id),["EB-50"]);
  assert.equal(rows[0].id,"EB-0");
});
test("parent choices follow effective directory areas and corridor aliases, sorted, independent and deduplicated",()=>{
  const records=["Zona Hotelera","Puerto Cancún","Huayacán","Corredor Colosio","Cumbres","Ciudad de Cancún","Tulum"].map((zone,i)=>({
    id:"dev"+i,publicationSection:"developments",type:"Desarrollo",titleEs:["Mar","Faro","B","A","Z","B","Sur"][i],zone,city:i===6?"Tulum":"Cancún",
    developmentData:{id:"d"+i},status:"active",isPublic:true
  }));
  const unit={id:"unit",type:"Casa",publicationSection:"properties",titleEs:"Unidad",developmentId:"d2",catalogData:{locationId:"cancun-city"},status:"active",isPublic:true};
  const all=[...records,unit];
  const admin=portal.adminInventory(null,all);
  assert.deepEqual(choices(admin.properties,""),[]);
  assert.deepEqual(choices(admin.properties,"zona-hotelera").map(x=>x.title),["Mar"]);
  assert.deepEqual(choices(admin.properties,"puerto-cancun").map(x=>x.title),["Faro"]);
  assert.deepEqual(choices(admin.properties,"cancun-city","d5").map(x=>x.id),["d3","d5","d4"]);
  assert.deepEqual(choices(admin.properties,"puerto-cancun","","fÁro").map(x=>x.title),["Faro"]);
  assert.equal(areaOf(admin.properties[6]),"fuera-de-cancun");
  const directory=portal.publicDirectory(null,all);
  const published=portal.enrichProperties(all,directory).at(-1);
  assert.equal(inventory.resolveLocation(published).id,"cancun-city");
  assert.equal(published.portalSubareaId,"huayacan-colosio");
  assert.equal(published.portalDevelopmentId,"dev2");
});
