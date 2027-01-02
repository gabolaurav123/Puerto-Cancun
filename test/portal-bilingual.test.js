"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {englishPropertyTitle}=require("../property-translations");
const data=require("../portal-data");
const views=require("../portal-pages");
const {editorialProfile,summary}=require("../portal-editorial");
const {renderSeoHead,sitemapXml}=require("../seo-pages");
const {settings}=require("../portal");

test("development research can work before photos and only with matching web citations",async()=>{
  const {analyzePhotos}=require("../photo-analysis");
  const options={apiKey:"test",stored:[],model:"gpt-5-mini",userError:e=>e.message,
    property:{titleEs:"Bay View Grand",city:"Cancún",zone:"Zona Hotelera",analysisMode:"description",publicationSection:"developments",research:true},
    fetchImpl:async(_url,init)=>{
      const body=JSON.parse(init.body);
      assert.equal(body.tool_choice,"required");
      assert.ok(body.text.format.schema.required.includes("verifiedUrls"));
      return {ok:true,json:async()=>({output:[{type:"web_search_call",action:{sources:[{url:"https://example.org/project"}]}}]})};
    }};
  const run=url=>analyzePhotos({...options,responseOutputText:()=>JSON.stringify({items:[],descriptionEs:"Texto de prueba",verifiedUrls:[url]})});
  const allowed=await run("https://example.org/project");
  assert.equal(allowed.descriptionEs,"Texto de prueba");
  assert.equal(allowed.sources[0].url,"https://example.org/project");
  const other=await run("https://example.org/unverified");
  assert.equal(other.descriptionEs,"");
  assert.equal(other.fallback,true);
  await assert.rejects(analyzePhotos({...options,property:{...options.property,publicationSection:"properties"}}),{status:400});
});

test("licensed photos, project information and active units do not cross development records",()=>{
  const project={id:"prop-xlsx-acb3b2db5b3ad18d0c539c05",titleEs:"Bay View Grand Cancún (original)",publicationSection:"developments"};
  assert.match(views.relatedDevelopment(project,[],true),/Dameon Hudson/);
  assert.equal(views.relatedDevelopment({...project,titleEs:"Bay View Grand at Grand Island"},[],false),"");
  assert.equal(views.relatedDevelopment({...project,portalHiddenBlocks:["gallery"]},[],true),"");
  assert.match(views.relatedDevelopment({...project,id:"prop-6a8823d5-14eb-4c48-9017-62db866d9bbd",titleEs:"Shark Tower"},[],true),/sharktowercancun/);
  const unit={publicationSection:"properties",developmentId:"dev-"+project.id,images:["a","b"],urlEn:"/en",urlEs:"/"};
  assert.match(views.relatedDevelopment(project,[{...unit,isPublic:true}],false),/unidades anunciadas/);
  assert.doesNotMatch(views.relatedDevelopment(project,[unit],false),/unidades anunciadas/);
});

test("title translations use only the exact Spanish source and preserve the property",()=>{
  const row={title_es:"Departamento amueblado de 180 m² en St. Regis · Paseo de la Reforma.",title_en:"Condo for sale in Condesa · MLS# DR111650356",zone:"Condesa"};
  assert.equal(englishPropertyTitle(row),"Furnished 180 m² apartment at St. Regis · Paseo de la Reforma");
  const revision=englishPropertyTitle({...row,title_es:"Departamento amueblado de 184 m² en St. Regis · Paseo de la Reforma"});
  assert.match(revision,/184 m²/);
  assert.doesNotMatch(revision,/180|MLS|Condesa/);
  assert.equal(englishPropertyTitle({publication_section:"developments",title_es:"Zona Hotelera",title_en:"Pok Ta Pok"}),"Zona Hotelera");
  assert.equal(englishPropertyTitle({title_es:"Casa en renta en Akumal",title_en:"House for sale in Cancún"}),"House for rent in Akumal");
  assert.equal(englishPropertyTitle({title_es:"Casa con terraza",title_en:"House with terrace in Condesa"}),"House with terrace");
  assert.equal(englishPropertyTitle({title_es:"Casa con terraza",title_en:"House for rent with terrace"}),"House with terrace");
  assert.equal(revision,"Furnished 184 m² apartment at St. Regis · Paseo de la Reforma");
  for(const [title_es,title] of Object.entries(require("../data/listing-titles.en.json"))){
    assert.equal(englishPropertyTitle({title_es,title_en:"Property · MLS# 1234"}),title);
  }
});

test("gallery matches current public revisions and both language URLs",async()=>{
  const inventory=new Map();
  for(const {id,i,src} of require("../data/gallery.json")){
    if(!inventory.has(id))inventory.set(id,{id,isPublic:true,images:[]});
    inventory.get(id).images[i]=src;
  }
  const records=[...inventory.values()];
  const photos=data.curatedViews(records);
  assert.ok(photos.length>=25);
  assert.equal(new Set(photos.map(p=>p.id)).size,photos.length);
  assert.equal(new Set(photos.map(p=>p.category)).size,4);
  const sitemap=sitemapXml("https://example.org",[],{gallery:photos});
  for(const photo of photos)for(const i of [0,1]){
    const path=views.photoPath(photo,i);
    const result=await views.render(path,{gallery:async()=>photos},renderSeoHead,"https://example.org");
    assert.equal(result.seo.alternate,views.photoPath(photo,1-i));
    assert.equal(result.seo.image,new URL(photo.src,"https://example.org").href);
    assert.ok(sitemap.includes(path));
  }
  records[0].isPublic=false;
  assert.ok(!data.curatedViews(records).find(x=>x.id===photos[0].id));
  records[0].isPublic=true;records[0].portalHiddenBlocks=["gallery"];
  assert.ok(!data.curatedViews(records).find(x=>x.id===photos[0].id));
  assert.equal(data.curatedViews(records.map(x=>({...x,images:["/replacement"]}))).length,8);
});

test("organic submissions separate consent and private email from public text",async()=>{
  const sample={kind:"request",operation:"buy",type:"Casa",contact:"client@example.org",currency:"USD",budget:1234,zone:"Puerto Cancún",text:"<script>test</script>",permission:"yes"};
  assert.equal(data.validate({...sample,permission:"no"}),undefined);
  for(const key of ["zone","budget","text","type","contact","operation","currency"])assert.equal(data.validate({...sample,[key]:""}),undefined);
  assert.equal(data.validate({...sample,type:"toString"}),undefined);
  for(const operation of Object.keys(data.operations)){
    const entry=data.validate({...sample,operation});
    assert.ok(entry&&!entry.body.contact);
    const rendered=await views.render("/busquedas-clientes",{published:async()=>[{...entry,published_at:new Date()}]},renderSeoHead,"https://example.org");
    assert.doesNotMatch(rendered.pageContent,/client@example|<script>test/);
    assert.match(rendered.pageContent,/&lt;script&gt;/);
  }
});

test("editorial recommendations separate currencies, never copy model content or use hidden examples",async()=>{
  const r={id:"public",zone:"Zona Hotelera",type:"Departamento",beds:2,area:90,currency:"USD",operation:"sale",price:400000};
  const fake=async()=>({ok:true,json:async()=>({output:[{content:[{type:"output_text",text:"claim: a real buyer"}]}]})});
  const offer=await editorialProfile("2027-01-02",[r],{OPENAI_API_KEY:"test"},fake);
  assert.equal(offer.budget,r.price);assert.equal(offer.zone,r.zone);
  assert.equal(offer.es,"2 recámaras · 90 m²");assert.equal(offer.en,"2 bedrooms · 90 m²");
  assert.equal(await editorialProfile("2027-01-02",[],{}),undefined);
  const text="Frente al mar, el departamento tiene terraza y dos recámaras. ".repeat(8);
  const description=summary(text,"Departamento frente al mar");
  assert.ok(description.length<=158&&text.includes(description));
  assert.equal(settings({GA4_MEASUREMENT_ID:"bad value"}).ga,"");
  assert.equal(settings({GSC_CLIENT_ID:"id",GSC_CLIENT_SECRET:"secret"}).console,false);
});

test("PostgreSQL limits daily examples, expires requests, never publishes a referral",{
  skip:!process.env.PCC_TEST_DATABASE_URL
},async()=>{
  const c=new(require("pg").Client)(process.env.PCC_TEST_DATABASE_URL);
  await c.connect();
  try{
    await c.query("BEGIN");
    await c.query("CREATE SCHEMA portal_test_"+process.pid);
    await c.query("SET LOCAL search_path=portal_test_"+process.pid);
    await data.schema(c);await data.schema(c);
    const query=c.query.bind(c);
    const logos=(await data.media(query,[],true)).filter(x=>["ampi","realtor"].includes(x.category));
    assert.equal(logos.length,2);
    assert.ok(logos.every(x=>!x.visible&&x.src.startsWith("/api/admin/community/media/")));
    assert.ok(!(await data.media(query,[])).some(x=>["ampi","realtor"].includes(x.category)));
    await query("UPDATE portal_media SET visible=true,member_name='Test' WHERE category='ampi'");
    await data.schema(c);
    assert.equal((await data.media(query,[])).find(x=>x.category==="ampi").member_name,"Test");
    await query(`INSERT INTO portal_entries(id,kind,status,body,edition,published_at,expires_at)
      SELECT gen_random_uuid(),'promo','live','{}',(now() AT TIME ZONE 'America/Cancun')::date-i,now()-i*interval '1 day',now()+(30-i)*interval '1 day' FROM generate_series(1,30) AS i`);
    const record={id:"p",isPublic:true,publicationSection:"properties",operation:"sale",zone:"Akumal",currency:"MXN",type:"Casa",area:150,price:2000000};
    let count=0;
    for(let n=0;n<2;n++)await data.dailyPromo(query,async()=>[record],async()=>{count++;return {zone:record.zone};});
    assert.equal(count,1);
    assert.equal((await data.published(query,false)).length,20);
    const {rows}=await query(`INSERT INTO portal_entries(id,kind,body) VALUES(gen_random_uuid(),'request','{}'),(gen_random_uuid(),'referral','{}') RETURNING id,kind`);
    for(const r of rows)assert.equal((await data.moderate(query,r.id,true,"admin","")).rowCount,r.kind==="request"?1:0);
    assert.equal((await query("SELECT (expires_at-published_at) as days FROM portal_entries WHERE kind='request'")).rows[0].days.days,90);
    await query("UPDATE portal_entries SET expires_at=now() WHERE kind='request'");
    assert.equal((await data.published(query,false)).length,20);
    const request=rows.find(r=>r.kind==="request");
    assert.equal((await data.moderate(query,request.id,true,"admin","")).rowCount,0);
  }finally{await c.query("ROLLBACK");await c.end();}
});
