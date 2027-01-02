"use strict";
const {randomUUID} = require("node:crypto");
const sharp = require("sharp");
const data = require("./portal-data");
const {editorialProfile} = require("./portal-editorial");
const {safe,groups} = data;
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const network = async (url,options)=>{
  const r=await fetch(url,{method:"POST",...options,signal:AbortSignal.timeout(18000)});
  if(!r.ok) throw Error(String(r.status));
  return r.json();
};
function settings(env=process.env) {
  return {ga:/^G-[A-Z0-9]{4,20}$/.test(env.GA4_MEASUREMENT_ID)?env.GA4_MEASUREMENT_ID:"",
    google:env.GOOGLE_SITE_VERIFICATION||"",bing:env.BING_SITE_VERIFICATION||"",
    console:!!(env.GSC_CLIENT_ID&&env.GSC_CLIENT_SECRET&&env.GSC_REFRESH_TOKEN)};
}
async function monitor(siteUrl,path,env=process.env) {
  const site=env.GSC_SITE_URL||new URL("/",siteUrl).href;
  const auth=await network("https://oauth2.googleapis.com/token",{body:new URLSearchParams({
    client_id:env.GSC_CLIENT_ID,client_secret:env.GSC_CLIENT_SECRET,refresh_token:env.GSC_REFRESH_TOKEN,grant_type:"refresh_token"})});
  const headers={Authorization:`Bearer ${auth.access_token}`,"Content-Type":"application/json"};
  if (path) {
    const url=new URL(path,siteUrl);
    if (url.origin!==new URL(siteUrl).origin || url.search || url.hash || url.username || url.password || /^\/(panel|api|crm|seller|admin)\b/.test(url.pathname)) throw Error("path");
    const result=await network("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",{headers,
      body:JSON.stringify({siteUrl:site,inspectionUrl:url.href})});
    return {inspection:result.inspectionResult?.indexStatusResult||{}};
  }
  const date=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10);
  const search=dimensions=>network(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,{
    headers,body:JSON.stringify({startDate:date(30),endDate:date(3),dimensions,rowLimit:50})});
  const [total,queries]=await Promise.all([search([]),search(["query"])]);
  return {total:total.rows?.[0],rows:queries.rows||[]};
}
function createPortal(app,{query,pool,getPublicProperties,requireRole,createRateLimiter,siteUrl}) {
  const admin=requireRole("admin");
  const portal="/api/admin/community";
  const limited=createRateLimiter({windowMs:30*60*1000,max:7,message:"Inténtalo más tarde. Please try again later."});
  const invalid=res=>res.status(400).json({error:"Revisa los datos y permisos. Check the fields and permissions."});
  const run=fn=>async(req,res,next)=>{try {res.set("Cache-Control","private, no-store");await fn(req,res);}catch(error){next(error);}};
  const rp=(route,fn)=>app.post(portal+route,admin,run(fn));
  app.post("/api/community",limited,run(async(req,res)=>{
    const entry=data.validate(req.body||{});
    if(!entry) return invalid(res);
    await query(`INSERT INTO portal_entries(id,kind,body,contact) VALUES ($1,$2,$3,$4)`,[randomUUID(),entry.kind,entry.body,entry.contact]);
    res.status(201).json({ok:true});
  }));
  async function preferences() {
    const {rows}=await query("SELECT data FROM portal_settings WHERE name='offers'");
    return rows[0]?.data || [];
  }
  async function gallery(admin=false) {return data.media(query,await getPublicProperties(),admin);}
  app.get("/api/community/affiliations",run(async(req,res)=>{
    const {rows}=await query("SELECT DISTINCT ON(category) id,es,member_name FROM portal_media WHERE category IN ('ampi','realtor') AND visible ORDER BY category,created_at DESC");
    res.json(rows.map(x=>({label:x.es,member:x.member_name,src:`/media/portal/${x.id}/${data.slug(x.es)}.webp`})));
  }));
  app.get(portal+"/media/:id",admin,run(async(req,res)=>{
    if(!uuid.test(req.params.id)) return res.sendStatus(404);
    const {rows}=await query("SELECT bytes FROM portal_media WHERE id=$1 AND category<>'excluded'",[req.params.id]);
    if(!rows.length) return res.sendStatus(404);
    res.type("image/webp").send(rows[0].bytes);
  }));
  app.get("/media/portal/:id/:filename",run(async(req,res)=>{
    if(!uuid.test(req.params.id)) return res.sendStatus(404);
    const {rows}=await query("SELECT bytes,es FROM portal_media WHERE id=$1 AND visible AND category<>'excluded'",[req.params.id]);
    if(!rows.length||req.params.filename!==data.slug(rows[0].es)+".webp") return res.sendStatus(404);
    res.type("image/webp").set("Cache-Control","public, max-age=300, must-revalidate").send(rows[0].bytes);
  }));
  app.get(portal,admin,run(async(req,res)=>{
    const page=Math.min(Math.max(0,parseInt(req.query.page,10)||0),100000);
    const [entries,media,offers]=await Promise.all([query(`SELECT id,kind,body,status,contact,created_at,expires_at,
      count(*) OVER() AS total FROM portal_entries ORDER BY (status='pending') DESC,created_at DESC LIMIT 40 OFFSET $1`,[page*40]),
      gallery(true),preferences()]);
    res.json({entries:entries.rows,media,offers,groups,operations:data.operations,types:data.types,messages:data.messages,settings:settings(),page});
  }));
  rp("/review",async(req,res)=>{
    const {id,visible,translation,confirmed}=req.body;
    if(!uuid.test(id)||typeof visible!=="boolean"||(visible&&confirmed!==true)) return invalid(res);
    const result=await data.moderate(query,id,visible,req.session.user.id,translation);
    if(!result.rowCount) return invalid(res);
    res.json({ok:true});
  });
  rp("/offers",async(req,res)=>{
    const {offers}=req.body;
    if (!Array.isArray(offers)||offers.some(i=>!Number.isInteger(i)||i<1||i>=data.messages.length)) return invalid(res);
    await query(`INSERT INTO portal_settings(name,data) VALUES ('offers',$1) ON CONFLICT(name) DO UPDATE SET data=excluded.data`,[JSON.stringify([...new Set(offers)])]);
    res.json({ok:true});
  });
  rp("/media",async(req,res)=>{
    const {category,file,permission}=req.body, logo=["ampi","realtor"].includes(category);
    const es=logo?(category==="ampi"?"AMPI Cancún":"REALTOR®"):safe(req.body.es),en=logo?es:safe(req.body.en);
    const member=logo?safe(req.body.member):"";
    if(logo&&(!member||member.length>120)) return invalid(res);
    if (permission!==true||typeof category!=="string"||(!logo&&!Object.hasOwn(groups,category))||!es||!en||Math.max(es.length,en.length)>160||
      typeof file!=="string"||!/^data:image\/(jpeg|webp|png);base64,/.test(file)||file.length>14000000) return invalid(res);
    let bytes;
    try {
      const img=sharp(Buffer.from(file.split(",")[1],"base64"),{limitInputPixels:40000000});
      const meta=await img.metadata();
      if(!["jpeg","png","webp"].includes(meta.format)||meta.pages>1) return invalid(res);
      bytes=await img.rotate().resize({width:logo?600:1920,height:logo?300:1600,fit:"inside",withoutEnlargement:true}).webp({quality:86,lossless:logo}).toBuffer();
    } catch { return invalid(res); }
    await query(`WITH previous AS (UPDATE portal_media SET visible=false WHERE category=$2 AND $2 IN ('ampi','realtor'))
      INSERT INTO portal_media(id,category,es,en,bytes,member_name) VALUES($1,$2,$3,$4,$5,$6)`,[randomUUID(),category,es,en,bytes,member]);
    res.json({ok:true});
  });
  rp("/visibility",async(req,res)=>{
    const {id,visible}=req.body;
    if(typeof visible!=="boolean") return invalid(res);
    if(uuid.test(id)) {
      const member=safe(req.body.member);
      if(visible){
        const {rows}=await query("SELECT category FROM portal_media WHERE id=$1",[id]);
        if(!rows.length||(["ampi","realtor"].includes(rows[0].category)&&
            (!member||member.length>120||req.body.permission!==true))) return invalid(res);
      }
      await query(`WITH previous AS (UPDATE portal_media SET visible=false WHERE $2 AND id<>$1 AND category IN ('ampi','realtor')
        AND category=(SELECT category FROM portal_media WHERE id=$1)) UPDATE portal_media SET visible=$2,
        member_name=CASE WHEN $2 AND category IN ('ampi','realtor') THEN $3 ELSE member_name END
        WHERE id=$1 AND category<>'excluded'`,[id,visible,member]);
    } else {
      if(!data.curatedViews(await getPublicProperties()).some(p=>p.id===id)) return invalid(res);
      if(visible) await query("DELETE FROM portal_media WHERE category='excluded' AND es=$1",[id]);
      else await query("INSERT INTO portal_media(id,category,es,en,bytes) VALUES($1,'excluded',$2,'','')",[randomUUID(),id]);
    }
    res.json({ok:true});
  });
  rp("/search",async(req,res)=>{
    if(!settings().console) return res.status(503).json({error:"Conecta Search Console. Connect Search Console."});
    try{res.json(await monitor(siteUrl,safe(req.body.path)));}
    catch {res.status(502).json({error:"Revisa la URL y el acceso a Search Console. Check the URL and Search Console permissions."});}
  });
  let active=false,timer;
  async function tick() {
    if(active) return;
    active=true;
    let client,locked=false;
    const key="puerto-cancun:daily-promo";
    try{
      // A single-connection pool must stay free for the inventory read.
      if(pool.options.max===1) return await data.dailyPromo(query,getPublicProperties,editorialProfile);
      client=await pool.connect();
      locked=(await client.query("SELECT pg_try_advisory_lock(hashtext($1)) AS ok",[key])).rows[0].ok;
      if(locked) await data.dailyPromo(client.query.bind(client),getPublicProperties,editorialProfile);
    }finally{
      try{
        if(locked) await client.query("SELECT pg_advisory_unlock(hashtext($1))",[key]);
      }catch{client.release(true);client=null;}
      client?.release();
      active=false;
    }
  }
  rp("/daily",async(_req,res)=>{await tick();res.json({ok:true});});
  function start() {
    if(timer || process.env.PORTAL_DAILY==="false" || (process.env.NODE_ENV!=="production" && process.env.PORTAL_DAILY!=="true")) return;
    const check=()=>tick().catch(()=>console.warn("Portal daily edition unavailable. Will retry."));
    void check();
    timer=setInterval(check,15*60000).unref();
  }
  return {start,gallery,preferences,published:reviews=>data.published(query,reviews)};
}
module.exports={createPortal,settings,monitor};
