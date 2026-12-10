"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const base = process.env.PCC_TEST_BASE;

test("publicación editorial, metadatos y traducciones en el archivo, la ficha y el sitemap", { skip: !base }, async () => {
  assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
  let cookie = "", csrf = "";
  async function admin(path, method = "GET", body) {
    const response = await fetch(base + path, {
      method, headers: { Origin: base, Cookie: cookie, "X-CSRF-Token": csrf, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (response.headers.getSetCookie().length) cookie = response.headers.getSetCookie()[0].split(";")[0];
    return response;
  }
  csrf = (await (await admin("/api/session")).json()).csrfToken;
  const account = await admin("/api/auth/login", "POST", {
    username: process.env.PCC_TEST_ADMIN || "qa-admin", password: process.env.PCC_TEST_PASSWORD || "qa-admin-password-only-local"
  });
  assert.equal(account.status, 200);
  csrf = (await account.json()).csrfToken;
  const slug = "qa-editorial-" + randomUUID();
  const post = { slug, titleEs: "Edición de prueba", contentEs: "Contenido de prueba en español.", status: "published" };
  const create = await admin("/api/admin/blog", "POST", {
    ...post, authorName: "Redacción de prueba", seoTitle: "Título editorial específico", seoDescription: "Descripción editorial conservada."
  });
  assert.equal(create.status, 201);
  const created = (await create.json()).post;
  const endpoint = "/api/admin/blog/" + created.id;
  const spanish = "/blog/" + slug, english = "/en/blog/" + slug;
  try {
    assert.equal(created.contentEn, "");
    assert.equal((await fetch(base + english)).status, 404);
    // Records created by older versions could contain a full copy of the Spanish body.
    assert.equal((await admin(endpoint, "PUT", { ...post, titleEn: post.titleEs, contentEn: post.contentEs })).status, 200);
    assert.equal((await fetch(base + english)).status, 404);
    const sitemap = await (await fetch(base + "/sitemap.xml")).text();
    assert.ok(sitemap.includes(spanish + "</loc>"));
    assert.ok(!sitemap.includes(english + "</loc>"));
    const archive = await (await fetch(base + "/api/blog?lang=en&limit=60")).json();
    assert.ok(!archive.posts.some(item => item.slug === slug));
    const edit = await admin(endpoint, "PUT", { ...post, titleEn: "Test edition", contentEn: "Article body in English." });
    assert.equal(edit.status, 200);
    const edited = (await edit.json()).post;
    assert.equal(edited.authorName, "Redacción de prueba");
    assert.equal(edited.seoDescription, "Descripción editorial conservada.");
    const esPage = await (await fetch(base + spanish)).text();
    assert.match(esPage, /<title>Título editorial específico<\/title>/);
    assert.match(esPage, /<meta name="description" content="Descripción editorial conservada\."\s*\/>/);
    assert.match(esPage, /<meta property="og:type" content="article"/);
    const response = await fetch(base + english + "?topic=news");
    assert.equal(response.status, 200);
    const enPage = await response.text();
    assert.match(enPage, /<title>Test edition/);
    assert.match(enPage, /Article body in English/);
    assert.ok(enPage.includes('href="/en/blog?topic=news"'));
    assert.ok((await (await fetch(base + "/sitemap.xml")).text()).includes(english + "</loc>"));
  } finally {
    assert.equal((await admin(endpoint, "DELETE")).status, 200);
  }
});
