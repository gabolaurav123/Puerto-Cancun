"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { Pool } = require("pg");
const sharp = require("sharp");
const { randomUUID } = require("node:crypto");
const { migration, registerRoutes, assemble } = require("../easybroker-store");
const {
  summaryOf,
  fullSummary,
  reviewDetails,
  listingInput,
  readPages,
  encrypt,
  decrypt,
  imageUrl,
  findDuplicate,
} = require("../easybroker-client");
const { internalRoleAllows } = require("../auth-utils");

test("An identified condominium can only be used for a matching apartment with a visible map", async () => {
  const {applyDecisions}=require("../easybroker-review");
  const building=require("../verified-development-location-data").find(d=>d.title==="Isola Cancún");
  const source={id:"EB-UNIT1",title:"Departamento Isola Cancún",sourceTitle:"Departamento Isola Cancún",type:"Departamento",
    precision:"exact",revision:"1",review:true,status:"pending"};
  const decision={id:source.id,building:building.id,buildingRevision:"2",revision:"1",name:"Isola",
    state:"ready",note:"Ubicación del condominio.",scope:"condominium"};
  let applied;
  const db={query:async(sql,params)=>{if(sql.startsWith("UPDATE"))applied=JSON.parse(params[0])[0].patch;}};
  const inventory=async (_db,full)=>full ? {items:[source],inventory:[{...building,section:"developments",public:true,revision:"2"}]} :
    [{id:source.id,readyForPublication:true}];
  const save=()=>applyDecisions(db,[decision],inventory,{bulk:true});
  await save();
  assert.equal(applied._building.scope,"condominium");
  assert.equal(applied._building.latitude,building.latitude);
  for (const invalid of [{precision:"hidden"},{type:"Terreno"},{title:"Casa en otra colonia"}]) {
    const original={...source};
    Object.assign(source,invalid);
    await assert.rejects(save(),error=>[409,422].includes(error.status));
    Object.assign(source,original);
  }
});

const detail = {
  public_id: "EB-AX242",
  internal_id: "MLS-12",
  title: "Apartamento Marina 203",
  description: "Con terraza y vista al canal.",
  bedrooms: 3,
  bathrooms: 2,
  parking_spaces: 2,
  construction_size: 186,
  updated_at: "2026-12-17T00:00:00Z",
  property_type: "Apartment",
  title_image_full: "https://assets.easybroker.com/property_images/2/x.jpg?s=signed",
  operations: [{ type: "sale", currency: "MXN", amount: 6400000, unit: "total" }],
  location: {
    name: "Puerto Cancún, Cancún",
    show_exact_location: false,
    street: "privada",
    latitude: 21,
    longitude: -86,
  },
  images: [
    { url: "https://assets.easybroker.com/property_images/2/x.jpg?s=signed" },
    { url: "https://assets.easybroker.com/property_images/2/y.jpg?s=signed&version=1", title:"Terraza" },
    { url: "https://assets.easybroker.com/property_images/2/z.jpg?s=signed" },
  ],
  features: [{ name_es: "Alberca" }],
  private_description: "NOTA INTERNA",
  agent: { email: "private@example.test" },
  show_prices: true,
};
test("la revisión conserva los campos públicos y la firma de cada foto, sin mezclar datos privados", () => {
  const source = fullSummary({...detail, collaboration_notes:"NOTA INTERNA", images:[...detail.images,
    {url:"https://example.org/property_images/bad"},detail.images[0]]});
  assert.doesNotMatch(JSON.stringify(source), /NOTA INTERNA|private@example|privada|example.org/);
  assert.deepEqual(source.detail.photos.map(p=>p.url),detail.images.map(i=>i.url));
  assert.equal(source.detail.latitude,null);
  assert.deepEqual(source.detail.amenities,["Alberca"]);
  const keys = source.detail.photos.map(p=>p.key);
  const newer = fullSummary({...detail,images:detail.images.map(p=>({...p,url:p.url.replace("signed","renewed")}))});
  const selection = {photoKeys:[keys[1],keys[0]],title:"Terraza",description:"Cambio local",area:125};
  assert.deepEqual(reviewDetails(newer,selection).photoKeys,selection.photoKeys);
  const projected = listingInput(detail,selection,[]);
  assert.equal(projected.description,"Cambio local");
  assert.equal(projected.area,125);
  assert.equal(projected.baths,2);
  assert.equal(projected.parking,2);
  assert.equal(projected.imageMetadata[0].descriptionEs,"Terraza");
  assert.throws(()=>listingInput({...detail,images:detail.images.slice(0,1)},selection,[]),{status:409});
  const hidden = listingInput({...detail,show_prices:false},{offer:{key:source.operationOptions[0].key,price:987}},[]);
  assert.equal(hidden.price,null);
});
test("import projection honors source visibility, original currency and allowed image origins", () => {
  const projected = listingInput(detail, {}, ["own"]);
  assert.equal(projected.price, 6400000);
  assert.equal(projected.currency, "MXN");
  assert.equal(projected.type, "Departamento");
  assert.equal(projected.address, "");
  assert.equal(projected.latitude, null);
  assert.equal(projected.locationPrecision, "hidden");
  assert.deepEqual(projected.amenities, ["Alberca"]);
  assert.doesNotMatch(JSON.stringify(projected), /NOTA INTERNA|private@example|privada/);
  assert.equal(listingInput({ ...detail, show_prices: false }, {}, []).catalogData.priceOnRequest, true);
  assert.equal(listingInput({ ...detail, show_prices: false }, {}, []).price, null);
  assert.equal(imageUrl(detail.images[0].url), detail.images[0].url);
  assert.equal(imageUrl("https://example.org/property_images/a.jpg"), "");
});
test("duplicates use internal MLS, provider ID or both title and location; dismissals survive sync", () => {
  const s = summaryOf(detail);
  assert.equal(findDuplicate(s, [{ id: "possible", title: s.title, places: ["Puerto Cancun"] },
    { id: "p", mls: "MLS 12", title: "Diferente" }]).kind, "code");
  assert.equal(findDuplicate(s, [{ id: "p", title: s.title, places: ["Oaxaca"] }]), null);
  const snapshot = assemble(
    [{ source_id: s.id, summary: s, property_id: null, decision: "pending", source_available: true }],
    [{ id: "p", mls: "1713", title_es: s.title, zone: "Puerto Cancun", status: "active", area:"301",
      price_currency:"MXN",price_amount:"17110359" }]
  );
  assert.equal(snapshot[0].status, "duplicate");
  assert.equal(snapshot[0].duplicate.id, "p");
  assert.equal(snapshot[0].duplicate.kind, "title");
  assert.equal(snapshot[0].duplicate.mls, "1713");
  assert.equal(snapshot[0].duplicate.area, 301);
  assert.equal(snapshot[0].duplicate.price, 17110359);
  assert.equal(
    assemble([{ source_id: s.id, summary: s, decision: "removed", source_available: true }], [])[0].status,
    "removed"
  );
});
test("choosing an operation preserves its price, basis, currency and period", () => {
  const raw = {
    ...detail,
    operations: [
      ...detail.operations,
      { type: "temporary_rental", period: "daily", amount: 545, currency: "USD" },
      { type: "temporary_rental", period: "weekly", amount: 6000, currency: "USD" },
    ],
  };
  const options = summaryOf(raw).operationOptions;
  assert.equal(summaryOf(raw).price, null);
  assert.throws(() => listingInput(raw, {}, []), { status: 422 });
  const rent = listingInput(raw, {}, [], options[1].key);
  assert.deepEqual(
    [rent.price, rent.currency, rent.operation, rent.catalogData.rentPeriod],
    [545, "USD", "rent", "day"]
  );
  assert.equal(options[2].compatible, false);
  assert.throws(() => listingInput(raw, {}, [], options[2].key), { status: 422 });
  assert.throws(
    () =>
      listingInput({ ...detail, operations: [{ type: "sale", currency: "EUR", amount: 150000 }] }, {}, []),
    { status: 422 }
  );
  const land = listingInput(
    { ...detail, operations: [{ type: "sale", currency: "MXN", amount: 2000000, unit: "hectare" }] },
    {},
    []
  );
  assert.deepEqual([land.price, land.priceUnit], [200, "sqm"]);
});

test("una ficha vinculada pendiente no desplaza la copia ya publicada cuando coinciden después de sincronizar", () => {
  const rows = ["EB-A", "EB-Z"].map((id, i) => ({
    source_id: id, property_id: "local-" + i, summary: { ...summaryOf(detail), id },
    decision: i === 1 ? "active" : "pending", source_available: true
  }));
  const locals = rows.map((row, i) => ({
    id: row.property_id, mls: detail.internal_id, title_es: detail.title, zone: detail.location.name,
    status: i === 1 ? "featured" : "disabled", is_public: i === 1
  }));
  for (const order of [rows, [...rows].reverse()]) {
    const items = assemble(order, locals);
    assert.equal(items.find(i => i.id === "EB-Z").status, "active");
    assert.equal(items.find(i => i.id === "EB-A").duplicate.id, "local-1");
  }
});
test("linked rows show the locally published amount and identify an upstream revision", () => {
  const source = { ...summaryOf(detail), updatedAt: "later" };
  const [item] = assemble(
    [
      {
        source_id: source.id,
        summary: source,
        overrides: { _sourceRevision: "first" },
        source_available: true,
        decision: "active",
        property_id: "unit",
      },
    ],
    [
      {
        id: "unit",
        title_es: "Título editado",
        mls: "LOCAL",
        zone: "Centro",
        type: "Casa",
        status: "active",
        is_public: true,
        operation: "sale",
        price_amount: "129000",
        price_currency: "USD",
        price_unit: "total",
      },
    ]
  );
  assert.deepEqual(
    [item.title, item.location, item.price, item.currency, item.type, item.sourceChanged],
    ["Título editado", "Centro", 129000, "USD", "Casa", true]
  );
});
test("pagination uses fixed EasyBroker destination and rejects a truncated snapshot", async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push({ url, options });
    return Response.json({
      content: [{ public_id: "EB-T" + calls.length }],
      pagination: {
        page: calls.length,
        next_page: calls.length === 1 ? "https://other.invalid/page" : null,
        total: 2,
      },
    });
  };
  assert.equal((await readPages("properties", "secret", fetcher)).size, 2);
  assert.ok(
    calls.every(
      (v) =>
        v.url.startsWith("https://api.easybroker.com/v1/") &&
        v.options.redirect === "error" &&
        v.options.headers["X-Authorization"] === "secret"
    )
  );
  await assert.rejects(
    () =>
      readPages("properties", "secret", async () =>
        Response.json({ content: [], pagination: { page: 1, total: 2, next_page: null } })
      ),
    /No se recibieron/
  );
});
test("EasyBroker credentials require an admin and survive only encrypted at rest", () => {
  const secret = "z".repeat(48);
  const encrypted = encrypt("some-test-key", secret);
  assert.ok(!encrypted.includes("some-test-key"));
  assert.equal(decrypt(encrypted, secret), "some-test-key");
  assert.throws(() => decrypt(encrypted, "a".repeat(48)));
  assert.throws(() => encrypt("x", "dev"));
  for (const role of ["editor", "advisor", "viewer"])
    assert.equal(
      internalRoleAllows(
        { method: "PUT", path: "/api/admin/easybroker/config" },
        { internalRole: role, permissions: ["properties:write"] }
      ),
      false
    );
  assert.equal(
    internalRoleAllows({ method: "POST", path: "/api/admin/easybroker/sync" }, { internalRole: "editor" }),
    true
  );
});

const dbUrl = process.env.EASYBROKER_TEST_DB_URL;
test(
  "isolated SQL integration: stage, publish, hide duplicate, reject manual republication and keep local edits",
  { skip: !dbUrl },
  async () => {
    assert.ok(["localhost", "127.0.0.1"].includes(new URL(dbUrl).hostname));
    const setup = new Pool({ connectionString: dbUrl });
    const schema = "qa_eb_" + randomUUID().replace(/-/g, "");
    await setup.query("CREATE SCHEMA " + schema);
    const pool = new Pool({ connectionString: dbUrl, options: "-c search_path=" + schema });
    let server;
    try {
      await pool.query(
        `CREATE TABLE properties(id text PRIMARY KEY, title_es text,zone text,neighborhood text,mls text,status text,is_public boolean DEFAULT false,type text,operation text,area numeric,lot numeric,price_amount numeric,price_currency text,price_unit text,price_usd numeric,price_mxn numeric,catalog_data jsonb,publication_section text DEFAULT 'properties',idempotency_key text UNIQUE,updated_at timestamptz,archived_at timestamptz,published_at timestamptz,images jsonb)`
      );
      await pool.query("ALTER TABLE properties ADD COLUMN image text, ADD COLUMN image_metadata jsonb, ADD COLUMN description_es text, ADD COLUMN parent_development_id text, ADD COLUMN keywords jsonb");
      await pool.query("ALTER TABLE properties ADD COLUMN beds int, ADD COLUMN baths int, ADD COLUMN parking int, ADD COLUMN latitude numeric, ADD COLUMN longitude numeric, ADD COLUMN location_precision text, ADD COLUMN address text");
      await migration.up(pool);
      await require("../easybroker-batches").migration.up(pool);
      const photo = await sharp({ create: { width: 30, height: 30, channels: 3, background: "#123456" } })
        .jpeg()
        .toBuffer();
      let remoteStatus = "published", missingPhoto = true, holdPhoto;
      const extras = [];
      const receivedPhotos = [];
      let providerCalls = 0;
      const provider = async (url) => {
        providerCalls++;
        if (detail.images.some(i=>i.url===url)) {
          receivedPhotos.push(url);
          if (holdPhoto && url===detail.images[2].url) await holdPhoto;
          if (missingPhoto && url===detail.images[1].url) return new Response(null,{status:404});
          return new Response(photo);
        }
        const u = new URL(url);
        const listing = extras.find(i=>u.pathname.endsWith("/"+i.public_id));
        if (listing) return Response.json(listing);
        if (extras.length && u.pathname.endsWith("properties")) {
          const content=extras.map(({private_description,...item})=>item);
          return Response.json({content,pagination:{page:1,next_page:null,total:content.length}});
        }
        if (extras.length && u.pathname.endsWith("listing_statuses")) {
          const content = extras.map(i=>({public_id:i.public_id,status:i.status}));
          return Response.json({content,pagination:{page:1,next_page:null,total:content.length}});
        }
        if (u.pathname.endsWith("/" + detail.public_id)) return Response.json(detail);
        const entry = u.pathname.endsWith("listing_statuses")
          ? { public_id: detail.public_id, status: remoteStatus }
          : { ...detail, internal_id: undefined, location: detail.location.name };
        return Response.json({ content: [entry], pagination: { page: 1, next_page: null, total: 1 } });
      };
      const app = express();
      app.use(express.json());
      const editorPublication = registerRoutes(app, {
        pool,
        requireRole: () => (_req, _res, next) => next(),
        invalidate: () => {},
        env: { EASYBROKER_API_KEY: "dummy" },
        fetcher: provider,
        async readEditorProperty(id) {
          return (await pool.query('SELECT id,title_es,status,images,is_public AS "isPublic" FROM properties WHERE id=$1',[id])).rows[0];
        },
        async createListing(db, input, id) {
          if (extras.length) {
            const localId = "local-"+id;
            await db.query(
              `INSERT INTO properties(id,title_es,mls,zone,status,is_public,idempotency_key,images)
               VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
              [localId,input.title,input.mls,input.zone,input.status,input.isPublic,"easybroker:"+id,JSON.stringify(input.images)]);
            return localId;
          }
          assert.equal(input.mls, detail.internal_id);
          assert.equal(input.description, "Texto corregido");
          assert.equal(input.imageMetadata[0].descriptionEs, "Terraza");
          assert.equal(input.images.length,2);
          assert.equal(input.price,6250000);
          assert.equal(input.area,188);
          assert.deepEqual(input.amenities,["Alberca","Gimnasio"]);
          assert.ok(input.images.every(img=>img.imageDataUrl.startsWith("data:image/webp;base64,")));
          await db.query(
            `INSERT INTO properties(id,title_es,mls,zone,status,is_public,idempotency_key,images) VALUES('unit',$1,$2,$3,'active',true,$4,$5)`,
            [input.title, input.mls, input.zone, "easybroker:" + id, JSON.stringify(input.images)]
          );
          return "unit";
        },
      });
      app.use((e, _req, res, _next) => res.status(e.status || 500).json({ error: e.message }));
      server = await new Promise((resolve) => {
        const srv = app.listen(0, "127.0.0.1", () => resolve(srv));
      });
      const call = async (method, path, payload, expected = 200) => {
        const r = await fetch("http://127.0.0.1:" + server.address().port + "/api/admin/easybroker" + path, {
          method,
          headers: { "Content-Type": "application/json" },
          ...(payload ? { body: JSON.stringify(payload) } : {}),
        });
        const json = await r.json();
        assert.equal(r.status, expected, JSON.stringify(json));
        return json;
      };
      const item = "/items/" + detail.public_id;
      await pool.query("INSERT INTO easybroker_items(source_id,summary,overrides) VALUES($1,$2,$3)",
        [detail.public_id,{...summaryOf(detail),detailsChecked:true},{title:"Edición anterior"}]);
      // A pre-migration row should never inherit a fresh arrival timestamp.
      await require("../easybroker-tracking").migration.up(pool);
      await call("POST", "/sync");
      const inbox = (await call("GET","")).items[0];
      const comparison = await call("GET","/comparison");
      assert.equal(comparison.items[0].id,detail.public_id);
      assert.ok(comparison.items[0].revision);
      assert.equal(comparison.items[0].photos,inbox.photoCount);
      assert.doesNotMatch(JSON.stringify(comparison),/privateKeywords|encrypted_key|photoKeys/);
      assert.equal(internalRoleAllows({method:"GET",path:"/api/admin/easybroker/comparison"},{internalRole:"editor"}),false);
      assert.equal(inbox.status,"pending");
      assert.equal(inbox.firstImportedAt,null);
      assert.equal(inbox.isNew,false);
      assert.equal(inbox.sourceStatus,"published");
      assert.equal(inbox.photoCount,3);
      assert.equal(inbox.title,"Edición anterior");
      assert.equal(inbox.descriptionPreview,detail.description);
      assert.equal(inbox.detail,undefined);
      assert.deepEqual(inbox.missingFields,["map"]);
      await call("POST",item+"/queue",{state:"ready",revision:inbox.revision},409);
      assert.equal((await call("GET","")).items[0].revision,inbox.revision);
      await call("POST",item+"/queue",{state:"review",revision:inbox.revision});
      assert.equal((await call("GET","")).items[0].reviewRequired,true);
      await call("POST",item+"/queue",{state:"ready",revision:inbox.revision},409);
      await pool.query("UPDATE easybroker_items SET overrides=overrides-'_queue'");
      await pool.query("INSERT INTO properties(id,title_es,zone,mls,status,area) VALUES('possible',$1,'Puerto Cancún','OTHER','active',301)", [detail.title]);
      assert.equal((await call("GET","")).items[0].duplicate.kind,"title");
      await call("POST", "/duplicates/remove", {ids:[detail.public_id]}, 409);
      assert.equal((await call("GET","")).items[0].status,"duplicate");
      const sample = {...detail,public_id:"EB-QATEST",internal_id:"OTHER-204",location:{...detail.location,show_exact_location:true}};
      await pool.query("UPDATE properties SET is_public=true WHERE id='possible'");
      await pool.query("INSERT INTO easybroker_items(source_id,summary,source_available) VALUES($1,$2,true)",
        [sample.public_id,{...fullSummary(sample),sourceStatus:"published",detailsChecked:true}]);
      const findSample=async()=> (await call("GET","")).items.find(x=>x.id===sample.public_id);
      const candidate=await findSample();
      assert.equal(candidate.duplicate.kind,"title");
      const promote={id:candidate.id,revision:candidate.revision,state:"ready",match:candidate.duplicate.id,
        distinctTitle:"Departamento Marina 204 · 186 m²", note:"Unidad distinta y superficie distinta."};
      await call("POST","/comparison",{decisions:[promote]});
      assert.equal((await findSample()).readyForPublication,true);
      await call("POST","/items/EB-QATEST/queue",{state:"review",revision:(await findSample()).revision});
      assert.equal((await findSample()).readyForPublication,false);
      const corrections={id:candidate.id,state:"review",revision:(await findSample()).revision,
        fields:{description:"Unidad del primer nivel",parking:2},note:"Pendiente de ubicación."};
      await call("POST","/comparison",{decisions:[{...corrections,fields:{price:1}}]},422);
      await call("POST","/comparison",{decisions:[{...corrections,fields:{latitude:21}}]},422);
      await call("POST","/comparison",{decisions:[corrections]});
      assert.equal((await findSample()).descriptionPreview,corrections.fields.description);
      assert.equal((await findSample()).parking,2);
      await call("POST","/comparison",{decisions:[corrections]},409);
      await call("POST","/items/EB-QATEST/queue",{state:"ready",revision:(await findSample()).revision});
      assert.equal((await findSample()).readyForPublication,true);
      const ref=(await call("GET","/comparison")).inventory.find(i=>i.id==="possible");
      const remove={id:candidate.id,revision:(await findSample()).revision,state:"removed",note:"Comparación confirmada.",
        reference:ref.id, referenceRevision:ref.revision};
      await call("POST","/comparison",{decisions:[{...remove,referenceRevision:"stale"}]},409);
      await call("POST","/comparison",{decisions:[remove]});
      assert.equal((await findSample()).referenceMls,"OTHER");
      assert.equal((await findSample()).reviewNote,remove.note);
      assert.equal((await findSample()).referenceTitle,ref.title);
      assert.equal((await findSample()).status,"removed");
      const reasonPath="/items/EB-QATEST/removal-note";
      await call("PATCH",reasonPath,{revision:(await findSample()).revision,note:"Otro motivo"},409);
      await pool.query("UPDATE easybroker_items SET overrides=overrides-'_queue' WHERE source_id='EB-QATEST'");
      const preNote=(await findSample()).revision;
      await call("PATCH",reasonPath,{revision:preNote,note:"  "},422);
      await call("PATCH",reasonPath,{revision:"old",note:"Nota"},409);
      await call("PATCH",reasonPath,{revision:preNote,note:"Justificación añadida"});
      assert.equal((await findSample()).reviewNote,"Justificación añadida");
      assert.equal((await findSample()).status,"removed");
      assert.equal((await call("GET","/comparison")).inventory.find(i=>i.id===ref.id).revision,ref.revision);
      await pool.query("DELETE FROM easybroker_items WHERE source_id='EB-QATEST'");
      await pool.query("DELETE FROM properties WHERE id='possible'");
      const review=await call("GET",item);
      assert.doesNotMatch(JSON.stringify(review),/NOTA INTERNA|private@example|privada/);
      assert.equal(review.listing.description,detail.description);
      await call("PATCH",item,{photoKeys:["https://bad.invalid/images"]},422);
      await call("PATCH",item,{description:"vieja",revision:"old"},409);
      await call("PATCH",item,{description:"Texto corregido",photoKeys:[review.listing.photoKeys[1],review.listing.photoKeys[0]],
        area:188,amenities:["Alberca","Gimnasio"],offer:{key:review.listing.operationOptions[0].key,price:6250000}});
      await call("POST","/sync",{background:true});
      let progress;
      do { progress=await call("GET","/sync"); } while (progress.running);
      assert.equal(progress.synced,1);
      assert.equal((await call("GET",item)).listing.description,"Texto corregido");
      assert.equal((await call("GET","")).items[0].photoCount,2);
      await call("POST",item+"/activate",null,422);
      assert.deepEqual(receivedPhotos,[detail.images[1].url,detail.images[0].url]);
      missingPhoto=false;
      remoteStatus="reserved";
      await call("POST",item+"/activate",null,409);
      remoteStatus="published";
      assert.equal((await pool.query("SELECT count(*) FROM properties")).rows[0].count, "0");
      await call("POST", item + "/activate");
      await call("POST", item + "/activate");
      assert.equal((await call("GET", "")).items[0].status, "active");
      for (const missingOrUnknown of [undefined, "unexpected_status"]) {
        remoteStatus = missingOrUnknown;
        await call("POST", "/sync", null, 502);
        assert.equal((await call("GET", "")).items[0].status, "active");
        assert.equal((await pool.query("SELECT is_public FROM properties WHERE id='unit'")).rows[0].is_public, true);
      }
      remoteStatus = "published";
      await pool.query(
        "INSERT INTO properties(id,title_es,zone,mls,status,is_public) VALUES('nearby','Otro departamento','Otra zona','LOCAL-42','active',true)"
      );
      await assert.rejects(
        pool.query("UPDATE properties SET title_es='Otro departamento',zone='Otra zona' WHERE id='unit'"),
        (e) => e.code === "PCE01"
      );
      await call("PATCH", item, { title: "Título editado" });
      await call("POST", "/sync");
      assert.equal((await call("GET", "")).items[0].title, "Título editado");
      await call("POST", "/duplicates/remove", {ids:[detail.public_id]}, 409);
      await call("POST", "/duplicates/remove", {ids:[]}, 400);
      await pool.query(
        "INSERT INTO properties(id,title_es,mls,status,is_public) VALUES('original','Propiedad local','MLS12','active',true)"
      );
      assert.equal((await call("GET", "")).items[0].status, "duplicate");
      assert.equal(
        (await pool.query("SELECT is_public FROM properties WHERE id='unit'")).rows[0].is_public,
        false
      );
      await assert.rejects(
        pool.query("UPDATE properties SET is_public=true,status='active' WHERE id='unit'"),
        (e) => e.code === "PCE01"
      );
      await call("POST", item + "/activate", null, 409);
      await call("POST", "/duplicates/remove", {ids:[detail.public_id, "EB-UNKNOWN"]}, 409);
      assert.equal((await call("GET", "")).items[0].status, "duplicate");
      assert.deepEqual(await call("POST", "/duplicates/remove", {ids:[detail.public_id]}), {removed:1});
      assert.equal((await call("GET", "")).items[0].status, "removed");
      assert.match((await call("GET","")).items[0].reviewNote,/Coincidencia de MLS/);
      await call("POST", item + "/restore");
      assert.equal((await call("GET", "")).items[0].status, "duplicate");
      await call("DELETE",item,{note:"  "},422);
      await call("DELETE",item,{note:"Misma superficie y mismo código."});
      await call("POST", "/sync");
      assert.equal((await call("GET", "")).items[0].status, "removed");
      assert.equal((await call("GET", "")).items[0].reviewNote,"Misma superficie y mismo código.");
      assert.equal(
        (await pool.query("SELECT is_public FROM properties WHERE id='original'")).rows[0].is_public,
        true
      );
      await pool.query("UPDATE properties SET status='archived' WHERE id='original'");
      await call("POST", item + "/restore");
      await call("POST", item + "/restore");
      assert.equal((await call("GET", "")).items[0].status, "pending");
      assert.deepEqual((await pool.query("SELECT is_public, archived_at FROM properties WHERE id='unit'")).rows[0], {is_public:false, archived_at:null});
      await call("POST", item + "/activate");
      await call("POST", item + "/restore", null, 409);
      remoteStatus = "sold";
      await call("POST", "/sync");
      assert.equal((await call("GET","")).items[0].sourceStatus,"sold");
      assert.equal(
        (await pool.query("SELECT is_public FROM properties WHERE id='unit'")).rows[0].is_public,
        false
      );
      await call("POST", item + "/activate", null, 409);
      // These fixtures remain isolated from the real provider and inventory.
      for (const suffix of ["DRAFT","ONE","SOLD","TWO","OTHER","STALE","FAST"]) {
        const listing = {...detail, public_id:"EB-"+suffix,internal_id:"M-"+suffix,title:"Departamento "+suffix,
          location:{...detail.location,show_exact_location:true},
          status:suffix==="SOLD"?"sold":"published"};
        extras.push(listing);
        await pool.query("INSERT INTO easybroker_items(source_id,summary,source_available) VALUES($1,$2,true)",
          [listing.public_id,{...fullSummary(listing),sourceStatus:"published"}]);
      }
      const draft = await call("POST","/items/EB-DRAFT/prepare");
      assert.deepEqual(await call("POST","/items/EB-DRAFT/prepare"),draft);
      assert.deepEqual((await pool.query("SELECT is_public,status,jsonb_array_length(images) AS n FROM properties WHERE id=$1",[draft.propertyId])).rows[0],
        {is_public:false,status:"draft",n:3});
      extras[0].status="reserved";
      await assert.rejects(editorPublication(draft.propertyId,{isPublic:true,status:"active"}),{status:409});
      extras[0].status="published";
      const authorize = await editorPublication(draft.propertyId,{isPublic:true,status:"active"});
      const editor = await pool.connect();
      try {
        await editor.query("BEGIN");
        await authorize(editor);
        await editor.query("UPDATE properties SET is_public=true,status='active' WHERE id=$1",[draft.propertyId]);
        await editor.query("COMMIT");
      } finally { editor.release(); }
      const queue = (await call("GET","")).items;
      const selected = suffix => {
        const row = queue.find(i=>i.id==="EB-"+suffix);
        return {id:row.id,revision:row.batchRevision};
      };
      assert.equal(selected("DRAFT").revision,null);
      await call("POST","/publications",{items:[selected("ONE"),selected("ONE")]},400);
      await call("POST","/publications",{items:[{...selected("DRAFT"),revision:"old"}]},409);
      await call("POST","/publications",{items:[{...selected("ONE"),operationKey:"invalid"}]},422);
      await call("PATCH","/items/EB-STALE",{title:"Edición más reciente"});
      await call("POST","/publications",{items:[selected("STALE")]},409);
      const start = await call("POST","/publications",{items:["ONE","SOLD","TWO"].map(selected)});
      assert.equal(start.batch.total,3);
      let result;
      for (let n=0;n<100;n++) {
        result=(await call("GET","/publications")).batch;
        if (!result.running) break;
        await new Promise(resolve=>setTimeout(resolve,25));
      }
      assert.equal(result.running,false);
      assert.equal(result.published,2);
      assert.deepEqual(result.failures.map(item=>item.id),["EB-SOLD"]);
      assert.deepEqual((await pool.query("SELECT id FROM properties WHERE id LIKE 'local-%' AND is_public ORDER BY id")).rows.map(r=>r.id),
        ["local-EB-DRAFT","local-EB-ONE","local-EB-TWO"]);
      await call("POST","/publications",{items:[selected("ONE")]},409);

      const path = "/items/EB-FAST";
      const originalCalls = providerCalls;
      const fast = await call("POST",path+"/prepare",{openEditor:true});
      assert.equal(providerCalls,originalCalls,"opening the synced draft never waits for the provider or photos");
      assert.equal(fast.property.isPublic,false);
      assert.equal(fast.pendingPhotos,3);
      assert.deepEqual(fast.property.images,[]);
      assert.deepEqual(await call("GET",path+"/editor"),fast);
      const values = {propertyId:fast.propertyId};
      await call("POST",path+"/photos",{propertyId:draft.propertyId},409);
      await call("POST",path+"/activate",null,409);
      missingPhoto=true;
      await call("POST",path+"/photos",values,422);
      assert.equal((await call("GET",path+"/editor")).pendingPhotos,3);
      await pool.query("UPDATE properties SET title_es='Guardada en privado',description_es='Texto local',updated_at=now() WHERE id=$1",[fast.propertyId]);
      missingPhoto=false;
      let release;
      holdPhoto = new Promise(resolve => { release = resolve; });
      const importing = call("POST",path+"/photos",{...values,refresh:true});
      try {
        let progress;
        for (let i=0;i<50;i++) {
          progress = await call("GET",path+"/progress");
          if (progress.completed === 2) break;
          await new Promise(resolve=>setTimeout(resolve,20));
        }
        assert.deepEqual(progress,{stage:null,completed:2});
        assert.deepEqual(await call("GET","/items/EB-OTHER/progress"),{stage:null,completed:null});
        assert.deepEqual((await call("GET",path+"/editor")).property.images,[]);
      } finally { release(); }
      const filled = await importing;
      assert.deepEqual(await call("GET",path+"/progress"),{stage:null,completed:null});
      assert.equal(filled.pendingPhotos,0);
      assert.equal(filled.property.title_es,"Guardada en privado");
      assert.equal(filled.property.images.length,3);
      const savedDraft = (await call("GET","")).items.find(item=>item.id==="EB-FAST");
      assert.equal(savedDraft.descriptionPreview,"Texto local");
      assert.equal(savedDraft.photoCount,3);
      assert.match(savedDraft.imageUrl,/^\/media\/properties\/local-EB-FAST\/0/);
      assert.equal(filled.property.isPublic,false);
      assert.ok(filled.property.images.every(image=>image.startsWith("data:image/webp;base64,")));
      const after = providerCalls;
      assert.deepEqual(await call("POST",path+"/photos",values),filled);
      assert.equal(providerCalls,after);

      const fresh={...detail, public_id:"EB-ARRIVAL", title:"Casa del canal", internal_id:"TEST-NEW",
        private_description:"Riva, interno; RIVA",status:"published",created_at:"2026-11-21T12:00:00Z"};
      extras.push(fresh);
      const current=async()=> (await call("GET","")).items.find(i=>i.id===fresh.public_id);
      const summary=await call("POST","/sync");
      assert.equal(summary.report.added,1);
      const initial=await current();
      assert.equal(initial.isNew,true);
      assert.equal(initial.createdAtSource,"2026-11-21T12:00:00.000Z");
      assert.deepEqual(initial.privateKeywords.words,["Riva","interno"]);
      assert.deepEqual(initial.privateKeywords.approved,[]);
      const endpoint="/items/"+fresh.public_id;
      assert.doesNotMatch(JSON.stringify(await call("GET",endpoint)),/interno|private_description/);
      assert.equal((await current()).isNew,true);
      await call("PATCH",endpoint+"/keywords",{action:"approve",word:"Riva"});
      await call("PATCH",endpoint+"/keywords",{action:"add",value:"personal"});
      await call("PATCH",endpoint+"/keywords",{action:"remove",word:"interno"});
      await call("POST",endpoint+"/review");
      const reviewed=await current();
      assert.ok(reviewed.reviewedAt);
      assert.equal(reviewed.status,initial.status);
      assert.equal(reviewed.isNew,false);
      fresh.private_description="Riva, interno, playa";
      fresh.updated_at="2026-12-18T03:20:01Z";
      fresh.operations=[{...fresh.operations[0],amount:7999999}];
      const next=await call("POST","/sync");
      assert.equal(next.report.added,0);
      assert.equal(next.report.updated,1);
      const edited=await current();
      assert.equal(edited.firstImportedAt,initial.firstImportedAt);
      assert.equal(edited.reviewedAt,reviewed.reviewedAt);
      assert.equal(edited.isNew,false);
      assert.equal(edited.price,7999999);
      assert.deepEqual(edited.privateKeywords.words,["personal","Riva","playa"]);
      assert.deepEqual(edited.privateKeywords.approved,["Riva"]);
      delete fresh.private_description;
      await call("POST","/sync",{keywordsOnly:true});
      assert.deepEqual((await current()).privateKeywords,edited.privateKeywords);
      fresh.private_description="otro";
      await call("POST","/sync",{keywordsOnly:true});
      assert.deepEqual((await current()).privateKeywords,{words:["personal","otro"],manual:["personal"],approved:[]});
      assert.equal((await current()).status,initial.status);
      assert.equal((await call("POST","/sync")).report.updated,0);
      assert.equal((await pool.query("SELECT count(*) FROM easybroker_items WHERE source_id=$1",[fresh.public_id])).rows[0].count,"1");
      const duplicate={...fresh,public_id:"EB-AAA"};
      extras.push(duplicate);
      assert.equal((await call("POST","/sync")).report.duplicates,1);
      assert.equal((await call("GET","")).items.find(i=>i.id===duplicate.public_id).isNew,false);
      await call("POST","/items/EB-AAA/prepare",{openEditor:true},409);
      assert.equal((await pool.query("SELECT property_id FROM easybroker_items WHERE source_id='EB-AAA'")).rows[0].property_id,null);
      assert.equal((await current()).status,initial.status);
      fresh.status="sold";
      assert.equal((await call("POST","/sync")).report.withdrawn,1);
      fresh.status="published";
      assert.equal((await call("POST","/sync")).report.added,0);
      assert.equal((await current()).isNew,false);

      // An older row without synchronized detail can fetch its data, but must
      // still open without waiting for a single photograph from the provider.
      const cold = "/items/EB-OTHER";
      await pool.query("UPDATE easybroker_items SET summary=summary-'detail' WHERE source_id='EB-OTHER'");
      const before = receivedPhotos.length;
      const prepared = await call("POST",cold+"/prepare",{openEditor:true});
      assert.equal(prepared.pendingPhotos,3);
      assert.equal(prepared.property.isPublic,false);
      assert.deepEqual(prepared.property.images,[]);
      assert.equal(receivedPhotos.length,before);
      assert.deepEqual(await call("POST",cold+"/prepare",{openEditor:true}),prepared);
      assert.equal((await call("POST",cold+"/photos",{propertyId:prepared.propertyId})).property.images.length,3);
    } finally {
      if (server) await new Promise((resolve) => server.close(resolve));
      await pool.end();
      await setup.query("DROP SCHEMA " + schema + " CASCADE");
      await setup.end();
    }
  }
);

test("a matching sale only blocks the sale, including mixed offers and deferred draft checks", () => {
  const sale = {id:"sale",mls:"2015",title_es:detail.title,zone:"Puerto Cancun",status:"active",operation:"sale"};
  const rental = {...sale,id:"rental",operation:"rent"};
  const summary = summaryOf({...detail,internal_id:"2015",operations:[
    {type:"sale",amount:19000000,currency:"MXN"},{type:"rental",amount:80000,currency:"MXN"}]});
  const entry = {source_id:summary.id,summary,decision:"pending",source_available:true};
  const [mixed] = assemble([entry],[sale]);
  assert.equal(mixed.duplicate,null);
  assert.deepEqual(mixed.operationOptions.map(o=>o.compatible),[false,true]);
  assert.equal(assemble([entry],[sale],summary.id)[0].operationOptions[0].duplicate,true);
  assert.equal(assemble([entry],[rental])[0].operationOptions[0].compatible,true);
  assert.equal(assemble([entry],[sale,rental])[0].status,"duplicate");
  const single = {...entry,summary:{...summary,operation:"rent",operationOptions:summary.operationOptions.slice(1)}};
  assert.equal(assemble([single],[sale])[0].status,"pending");
  assert.equal(assemble([single],[rental])[0].duplicate.id,rental.id);
  const local = {...entry,property_id:"draft"};
  const draft = {...rental,id:"draft",mls:"PCC-9",status:"draft"};
  assert.equal(assemble([local],[sale,draft])[0].duplicate,null);
  assert.equal(assemble([local],[sale,rental,draft])[0].duplicate.id,"rental");
});

test("a native sale and an imported rental can coexist without weakening same-offer protection", {skip:!dbUrl}, async()=>{
  assert.ok(["127.0.0.1","localhost"].includes(new URL(dbUrl).hostname));
  const db=new Pool({connectionString:dbUrl,max:1});
  try {
    await db.query("BEGIN");
    // Keep these fixtures separate from any existing tables.
    const temp="ops_"+randomUUID().replace(/-/g,"");
    await db.query("CREATE SCHEMA "+temp+"; SET LOCAL search_path="+temp);
    await db.query("CREATE TABLE properties(id text PRIMARY KEY, title_es text, zone text, neighborhood text, mls text, status text, is_public boolean, operation text, publication_section text DEFAULT 'properties', idempotency_key text, updated_at timestamptz)");
    await migration.up(db);
    await db.query("INSERT INTO properties(id,mls,status,is_public,operation) VALUES ('original','2015','active',true,'sale')");
    await db.query("INSERT INTO easybroker_items(source_id,summary,decision,source_available) VALUES ('EB-X001','{\"internalId\":\"2015\"}','active',true)");
    await db.query("INSERT INTO properties(id,mls,status,is_public,operation,idempotency_key) VALUES ('second','PCC-302','active',true,'rent','easybroker:EB-X001')");
    await db.query("UPDATE easybroker_items SET property_id='second'");
    await db.query("UPDATE properties SET title_es='Actualizada' WHERE id='original'");
    assert.equal((await db.query("SELECT id FROM properties WHERE is_public")).rowCount,2);
    await db.query("UPDATE properties SET operation='rent' WHERE id='original'");
    assert.deepEqual((await db.query("SELECT id FROM properties WHERE is_public")).rows,[{id:"original"}]);
    await assert.rejects(db.query("UPDATE properties SET is_public=true,status='active' WHERE id='second'"),{code:"PCE01"});
  } finally {
    await db.query("ROLLBACK");
    await db.end();
  }
});
