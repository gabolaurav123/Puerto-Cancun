"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const base = process.env.PCC_TEST_BASE;

test("external properties require staff access and an exact keyword or MLS to surface in site search", { skip: !base }, async () => {
  assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
  let cookie = "", csrf = "";
  async function call(path, method = "GET", body) {
    const response = await fetch(base + path, { method,
      headers: { Origin: base, Cookie: cookie, "X-CSRF-Token": csrf, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}) });
    if (response.headers.getSetCookie().length) cookie = response.headers.getSetCookie()[0].split(";")[0];
    return response;
  }
  const title = "Casa QA reservada " + Date.now();
  const reference = "MLS-" + Date.now();
  const keyword = "Cartera privada " + Date.now();
  const endpoint = "/api/admin/external-properties";
  const lookup = term => call(endpoint + "/lookup?" + new URLSearchParams({ q: term }));
  assert.equal((await lookup(keyword)).status, 401);
  csrf = (await (await call("/api/session")).json()).csrfToken;
  const account = await (await call("/api/auth/login", "POST", {
    username: process.env.PCC_TEST_ADMIN || "qa-admin",
    password: process.env.PCC_TEST_PASSWORD || "qa-admin-password-only-local"
  })).json();
  csrf = account.csrfToken;
  const created = await call(endpoint, "POST", { title, referenceCode: reference, keywords: [keyword],
    type: "Casa", zone: "Marina", externalCompany: "Origen privado de prueba", internalNotes: "Nota confidencial" });
  assert.equal(created.status, 201);
  const { externalProperty: property } = await created.json();
  try {
    for (const term of [reference.toLowerCase(), keyword.toUpperCase()]) {
      const response = await lookup(term);
      assert.match(response.headers.get("cache-control"), /no-store/);
      const { matches } = await response.json();
      assert.deepEqual(matches.map(row => row.id), [property.id]);
      assert.doesNotMatch(JSON.stringify(matches), /Origen privado|Nota confidencial|Cartera privada/i);
    }
    for (const term of ["", "%", title, reference.slice(0, -1), keyword.slice(0, -1)]) {
      assert.deepEqual((await (await lookup(term)).json()).matches, []);
    }
    const previewPath = endpoint + "/" + property.id + "/preview";
    const preview = await call(previewPath);
    assert.match(preview.headers.get("x-robots-tag"), /noindex/);
    assert.match(await preview.text(), new RegExp(title));
    const link = await (await call(endpoint + "/" + property.id + "/share","POST",{includeContact:true})).json();
    assert.equal(link.includeContact,false);
    const shared = await fetch(base + new URL(link.shareUrl).pathname);
    assert.equal(shared.status,200);
    const page=await shared.text();
    assert.match(page,/Propiedad compartida/);
    for(const internal of [reference,keyword,"Nota confidencial","Origen privado de prueba"]) {
      assert.ok(!page.includes(internal));
      assert.ok(!link.message.includes(internal));
    }
    const pdf = await fetch(base + new URL(link.pdfUrl).pathname);
    assert.equal(pdf.status,200);
    assert.match(pdf.headers.get("cache-control"),/no-store/);
    assert.match(pdf.headers.get("x-robots-tag"),/noindex/);
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,4).toString(),"%PDF");
    assert.equal((await fetch(base + "/ext/invalidqa0000001/pdf")).status,410);
    assert.equal((await fetch(base + previewPath)).status, 401);
    for (const path of ["/api/catalog?q=" + reference, "/sitemap.xml", "/propiedades?q=" + reference]) {
      const publicResponse = await fetch(base + path);
      assert.ok(publicResponse.ok, path);
      assert.ok(!(await publicResponse.text()).includes(title), path);
    }
    assert.equal((await call(endpoint + "/" + property.id + "/status", "PATCH", { status: "unavailable" })).status, 200);
    assert.deepEqual((await (await lookup(reference)).json()).matches, []);
  } finally {
    assert.equal((await call(endpoint + "/" + property.id, "DELETE")).status, 200);
  }
});
