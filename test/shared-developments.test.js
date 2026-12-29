"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { developmentLinks, registerSharedDevelopments } = require("../shared-developments");
const { renderExternalPropertyShareHtml } = require("../external-property-utils");
const { renderExternalPdf } = require("../external-property-pdf");
const { drawPropertyPdf } = require("../pdf-property-sheet");
const PDFDocument = require("pdfkit");
const sharp = require("sharp");

const siteUrl = "https://branded.example.org";
const shareOrigin = "https://neutral.example.org";
const project = {
  id:"project-one", titleEs:"Bahía Norte (original)", status:"active", isPublic:true,
  publicationSection:"developments", slug:"bahia-norte", zone:"Zona Hotelera",
  locationPrecision:"exact", latitude:21.14, longitude:-86.77, amenities:["Piscina"],
  images:["/media/properties/project-one/0"], internalNotes:"PRIVATE",
};
const unit = {
  id:"unit-one", titleEs:"Departamento en venta", publicationSection:"properties",
  status:"active", isPublic:true, price:1200000, currency:"USD", type:"Departamento",
  developmentId:"dev-project-one", operation:"sale", locationPrecision:"approximate",
};
const external = {...unit, id:"external",developmentId:project.id,latitude:21.111111,longitude:-86.777777};
const directory = [unit,project];
const neutral = {siteUrl,shareOrigin,neutral:true};

test("external shares link only to the selected public project and its location",()=>{
  const links=developmentLinks(external,directory,{...neutral,external:true});
  const html=renderExternalPropertyShareHtml(external,{links});
  assert.match(html,/Bahía Norte/);
  assert.match(html,/Ver desarrollo/);
  assert.match(html,/Todos los desarrollos/);
  assert.match(html,/data-location-latitude="21.14"/);
  assert.doesNotMatch(html,/21\.111111|PRIVATE|branded\.example|project-one|original\)/);
  const url=new URL(links.url);
  assert.equal(url.origin,shareOrigin);
  assert.match(url.pathname,/^\/d\/[\w-]{16}$/);
  const params=new URL(links.satellite).searchParams;
  assert.equal(params.get("center"),"21.14,-86.77");
  assert.equal(params.get("basemap"),"satellite");
  const other = {...project,id:"other",titleEs:"Bahía Norte"};
  for (const item of [other,{...project,isPublic:false},{...project,status:"draft"}]) {
    assert.deepEqual(developmentLinks(external,[item],{...neutral,external:true}),{all:shareOrigin+"/d"});
  }
  for(const changed of [{locationPrecision:"hidden"},{locationPrecision:"approximate"},{portalHiddenBlocks:["location"]}]) {
    const result=developmentLinks(external,[{...project,...changed}],{...neutral,external:true});
    assert.ok(result.url);
    assert.equal(result.mapHtml,undefined);
    assert.equal(result.satellite,undefined);
  }
});

test("editorial links, legacy IDs and explicitly unlinked units resolve consistently",()=>{
  const branded=developmentLinks(unit,directory,{siteUrl,shareOrigin});
  assert.equal(branded.url,siteUrl+"/propiedades/bahia-norte");
  assert.equal(branded.all,siteUrl+"/propiedades/desarrollos-cancun");
  const own=developmentLinks(project,directory,neutral);
  assert.equal(own.isProject,true);
  assert.equal(own.name,"Bahía Norte");
  assert.equal(developmentLinks({...unit,portalDevelopmentId:""},directory,neutral).url,undefined);
  assert.equal(developmentLinks({...unit,portalDevelopmentId:project.id},directory,neutral).url,own.url);
  assert.equal(developmentLinks({...unit,locationPrecision:"hidden"},directory,neutral).satellite,undefined);
});

test("the clickable areas in both PDF styles and the external PDF keep their own domains",async()=>{
  for (const isNeutral of [true,false]) {
    const links=developmentLinks(unit,directory,{siteUrl,shareOrigin,neutral:isNeutral});
    const doc=new PDFDocument({size:"A4",margin:0});
    const chunks=[];
    const result=new Promise((resolve,reject)=>{
      doc.on("data",chunk=>chunks.push(chunk)).on("end",()=>resolve(Buffer.concat(chunks))).on("error",reject);
    });
    drawPropertyPdf(doc,{property:unit,propertyUrl:siteUrl+"/propiedades/unit",options:{brandMode:isNeutral?"neutral":"branded"},links});
    doc.end();
    const pdf=(await result).toString("latin1");
    for(const url of [links.url,links.all,links.satellite]) assert.ok(pdf.includes(url));
    assert.ok(!pdf.includes(isNeutral ? siteUrl : shareOrigin));
  }
  const links=developmentLinks(external,directory,{...neutral,external:true});
  const pdf=await renderExternalPdf(external,[],()=>null,links);
  for(const url of [links.url,links.all,links.satellite]) assert.ok(pdf.includes(url));
  assert.ok(!pdf.includes(siteUrl));
});

test("the unbranded directory excludes listings and private projects, including direct image requests",async t=>{
  const app=express();
  const records=[project,unit,{...project,id:"do-not-share",titleEs:"PRIVATE",isPublic:false}];
  const buffer=await sharp({create:{width:20,height:10,channels:3,background:"white"}}).png().toBuffer();
  registerSharedDevelopments(app,{
    getPublicProperties:async()=>records,
    query:async(sql,args)=>{
      assert.match(sql,/is_public/);
      assert.deepEqual(args,[project.id,0]);
      return {rows:[{photo:"photo-data"}]};
    },
    decodeDataImage:photo=>photo==="photo-data"?{buffer}:null,sharp,
  });
  const server=app.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await new Promise(resolve=>server.once("listening",resolve));
  const base="http://127.0.0.1:"+server.address().port;
  const url=new URL(developmentLinks(project,records,neutral).url).pathname;
  const response=await fetch(base+"/d");
  assert.match(response.headers.get("x-robots-tag"),/noindex/);
  const html=await response.text();
  assert.ok(html.includes(url));
  assert.doesNotMatch(html,/Departamento en venta|PRIVATE|project-one/);
  const detail=await (await fetch(base+url)).text();
  assert.match(detail,/Piscina/);
  assert.doesNotMatch(detail,/PRIVATE|project-one|Puerto Cancún Center/);
  const photo=await fetch(base+url+"/foto/0?w=640");
  assert.equal(photo.headers.get("content-type"),"image/webp");
  assert.equal((await fetch(base+url+"/foto/1")).status,404);
  records[0]={...project,status:"draft"};
  for (const path of [url,url+"/foto/0"]) assert.equal((await fetch(base+path)).status,404);
});

test("browser: linked sheets return to the source without exposing the private link", {
  skip: process.env.PCC_LAYOUT_BROWSER !== "1", timeout: 45000,
}, async t => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({ headless:true, executablePath:process.env.PCC_LAYOUT_CHROMIUM || undefined });
  t.after(() => browser.close());
  const context = await browser.newContext();
  const links = developmentLinks(external, directory, { ...neutral, external:true });
  const source = shareOrigin + "/ext/privateToken1234";
  const html = renderExternalPropertyShareHtml({ ...external, images:["/first","/second"] }, { links });
  const detail = renderExternalPropertyShareHtml(project, {project:true, mapHtml:links.mapHtml});
  await context.route("**/*", route => {
    const url = route.request().url();
    if (url === source || url === links.url) return route.fulfill({contentType:"text/html",body:url === source ? html : detail});
    return route.abort();
  });
  for (const width of [360,768,1440]) {
    const page = await context.newPage();
    await page.setViewportSize({ width,height:844 });
    await page.goto(source);
    await page.locator("a.view-project").click();
    await page.waitForURL(links.url);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator("button.sheet-back").innerText(), "← Volver a la propiedad");
    assert.doesNotMatch(await page.content(), /privateToken1234/);
    assert.equal(await page.locator("header .directory").isVisible(), true);
    await page.locator("a.jump").click();
    await page.reload();
    await page.locator("button.sheet-back").click();
    await page.waitForURL(source);
    await page.close();
  }
  const direct = await context.newPage();
  await direct.goto(links.url);
  assert.equal(await direct.locator("a.sheet-back").getAttribute("href"),"/d");
  assert.equal(await direct.locator("header .directory").isVisible(),false);
  await direct.locator("a.jump").click();
  assert.equal(direct.url(), links.url);
  await direct.locator("iframe.pcc-satellite").waitFor();
  assert.equal(await direct.locator('script[src*="catalog-map"]').count(),0);
});

test("browser: navigate branded listings before the app loads, then reuse the same satellite frame", {
  skip: process.env.PCC_LAYOUT_BROWSER !== "1", timeout: 45000,
}, async t => {
  const { renderPropertyPage } = require("../seo-pages");
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({ headless:true, executablePath:process.env.PCC_LAYOUT_CHROMIUM || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const url = siteUrl + "/propiedades/unidad";
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const lang of ["es", "en"]) {
    await page.route("**/*", route => {
      if (!route.request().url().startsWith(siteUrl)) return route.abort();
      const data = route.request().url() === url ? unit : project;
      const { html } = renderPropertyPage(data,lang,[],{},directory);
      return route.fulfill({contentType:"text/html",body:`<!doctype html><html lang="${lang}"><body>${html}</body></html>`});
    });
    await page.goto(url);
    await page.locator(".listing-development a").first().click();
    const button = page.locator("button.sheet-back");
    assert.match(await button.innerText(), lang === "en" ? /Back to property/ : /Volver a la propiedad/);
    await page.locator("[data-location-canvas]").scrollIntoViewIfNeeded();
    const frame = await page.locator("iframe.pcc-satellite").elementHandle();
    await page.addScriptTag({path:require.resolve("../catalog-map")});
    assert.equal(await frame.evaluate(element => window.PccCatalogMap.mountListingLocationMaps(document)[0].map === element),true);
    await button.click();
    await page.waitForURL(url);
    await page.unrouteAll();
  }
  assert.deepEqual(errors, []);
});

test("a linked property with eight photos and a full list of amenities fits on two sheets",async()=>{
  const links=developmentLinks(external,directory,{...neutral,external:true});
  const image=await sharp({create:{width:160,height:110,channels:3,background:"#224455"}}).jpeg().toBuffer();
  const listing={
    ...external, area:150,beds:2,baths:2,parking:1,
    descriptionEs:"Habitaciones amplias, sala, comedor, cocina y área de servicio. ".repeat(4),
    additionalInformation:"Se entrega sin muebles. Se admite una oferta.",
    features:["Terraza","Sin muebles","Vista al mar"],
    amenities:["Piscina","Cancha","Parque infantil","Jardín","Gimnasio","Salón de usos múltiples para los residentes","Seguridad","Elevador","Spa","Terraza"],
  };
  const pdf=await renderExternalPdf(listing,Array(8).fill(image),buffer=>({buffer}),links);
  const content=pdf.toString("latin1");
  assert.equal(content.match(/\/Type \/Page\b/g)?.length,2);
  assert.equal(content.match(/\/Subtype \/Image\b/g)?.length,8);
  assert.ok(content.includes(links.url));
});
