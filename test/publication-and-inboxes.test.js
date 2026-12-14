"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const crypto = require("node:crypto");
const { internalRoleAllows } = require("../auth-utils");
const { renderInventoryCards } = require("../seo-pages");

function functionFrom(file, name, variables) {
  const source = fs.readFileSync(require.resolve(file), "utf8");
  const body = source.match(new RegExp("^(?:async )?function " + name + "\\([^]*?^}", "m"));
  assert.ok(body, "Missing " + name);
  return vm.runInNewContext("(" + body[0] + ")", variables);
}

test("mass deletion and sale removal require full administration even for a user who can answer requests", () => {
  for (const [method, path] of [
    ["GET", "/api/admin/leads/deletion-preview"],
    ["GET", "/api/admin/leads/deletion-preview/"],
    ["DELETE", "/api/admin/leads"],
    ["DELETE", "/api/admin/leads/"],
    ["DELETE", "/api/admin/requests/sale-1"],
    ["DELETE", "/api/admin/guest-sale-requests/sale-2"],
  ]) {
    for (const internalRole of ["advisor", "viewer", "marketing", "editor", "admin", "super_admin"]) {
      assert.equal(internalRoleAllows({ method, path }, { internalRole, permissions:["requests:reply"] }),
        ["admin", "super_admin"].includes(internalRole), internalRole + " " + path);
    }
  }
  assert.ok(internalRoleAllows({ method: "PATCH", path: "/api/admin/requests/test" }, { internalRole: "advisor" }));
});

test("approval for deleting an entire inbox is bound to every record, its revision and the administrator", async () => {
  const snapshot = functionFrom("../server.js", "leadRemovalSnapshot", { crypto, sessionSecret: "test-only" });
  const rows = Array.from({ length: 123 }, (_, n) => ({ id: "test-" + n, revision: "first" }));
  const client = { query: async () => ({ rows }) };
  const preview = await snapshot(client, "ana");
  assert.equal(preview.ids.length, 123);
  assert.equal(preview.token, (await snapshot(client, "ana", true)).token);
  assert.notEqual(preview.token, (await snapshot(client, "luis", true)).token);
  rows[122].revision = "updated";
  assert.notEqual(preview.token, (await snapshot(client, "ana", true)).token);
  rows[122].revision = "first";
  rows.push({ id: "last", revision: "first" });
  assert.notEqual(preview.token, (await snapshot(client, "ana", true)).token);
});

const unit = {
  id: "prop-test", titleEs: "Departamento", type: "Departamento", zone: "Zona Hotelera",
  beds: 1, baths: 1, images: ["/media/properties/prop-test/0", "/media/properties/prop-test/1"],
  developmentImages: ["/media/properties/different/0"]
};

test("related cards use only the unit gallery, respect unpublished photos and preserve singular counts", () => {
  const html = renderInventoryCards([unit]);
  assert.match(html, /1 recámara · 1 baño/);
  assert.match(html, /data-photo-alternatives=/);
  assert.doesNotMatch(html, /\/different\//);
  const hidden = renderInventoryCards([{...unit, portalHiddenBlocks:["gallery"]}]);
  assert.doesNotMatch(hidden, /data-photo-alternatives|\/media\/properties/);
});

test("an unavailable thumbnail retries the original and a second photo, without replacing a newer image", () => {
  let listener;
  const timers = [];
  const document = {
    documentElement: { lang: "es" },
    addEventListener: (event, fn) => { if (event === "error") listener = fn; },
    querySelectorAll: () => [],
    createElement: () => ({}),
  };
  class Photo {
    constructor() {
      this.src = "https://example.test/thumb";
      this.dataset = { photoAlternatives: JSON.stringify(["https://example.test/cover","https://example.test/next"]) };
    }
    getAttribute() { return this.src; }
    removeAttribute() {}
    matches() { return false; }
    closest() { return true; }
    replaceWith(node) { this.fallback = node; }
  }
  functionFrom("../app.js", "installImageFallbacks", {
    document, window: { setTimeout: cb => timers.push(cb) }, HTMLImageElement: Photo,
    safeParseImages: functionFrom("../app.js", "safeParseImages", {}),
  })();
  const target = new Photo();
  listener({ target });
  listener({ target });
  assert.equal(timers.length, 1);
  timers.shift()();
  assert.equal(target.src, "https://example.test/cover");
  listener({ target });
  timers.shift()();
  assert.equal(target.src, "https://example.test/next");
  assert.equal(target.fallback, undefined);
  listener({ target });
  assert.equal(target.fallback.textContent, "Fotografía no disponible");
  const changed = new Photo();
  listener({ target: changed });
  changed.src = "new.jpg";
  timers.shift()();
  assert.equal(changed.src, "new.jpg");
});

test("the editor ends with one set of draft and publish actions after all fields, outside the sidebar", () => {
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  const form = html.match(/<form id="listingForm"[^]*?<\/form>/)[0];
  const footer = form.match(/<div class="listing-editor-commit">[^]*?<\/div>\s*<\/form>$/)[0];
  const before = form.slice(0, -footer.length);
  assert.match(before, /id="listingOptionsHeading"/);
  assert.match(before, /<\/aside>/);
  for (const id of ["listingSubmitButton", "saveListingProgress"]) {
    assert.equal(form.split('id="' + id + '"').length, 2);
    assert.ok(footer.includes('id="' + id + '"'));
  }
  assert.match(footer, /type="submit" id="listingSubmitButton"/);
});

test("publish is directly available and the confirmation can still save privately or cancel", async () => {
  const fields = { title: {value: "Casa"}, status: {value: "draft"}, isPublic: {checked:false}, featured: {checked:false} };
  let closed;
  const dialog = { showModal() {}, addEventListener: (event, cb) => { if (event === "close") closed = cb; } };
  const nodes = { listingPublishDialog:dialog, listingPublishName:{}, listingPublishTitle:{}, listingPublishPublic:{}, listingPublishPrivate:{}, listingPublishFeatured:{}, listingConfirmSave:{}, listingSubmitButton:{dataset:{ intent:"publish" }} };
  const confirm = functionFrom("../app.js", "confirmListingPublication", {
    $: selector => nodes[selector.slice(1)], document:{ documentElement:{lang:"es"} },
    formField: (_, name) => fields[name], listingFormIsDevelopment:() => false,
  });
  const cancelled = confirm({});
  assert.ok(nodes.listingPublishPublic.checked);
  assert.equal(nodes.listingConfirmSave.textContent, "Confirmar publicación");
  closed();
  assert.equal(await cancelled, false);
  assert.equal(fields.status.value, "draft");
  const privateSave = confirm({});
  nodes.listingPublishPublic.checked = false;
  dialog.onchange();
  assert.equal(nodes.listingConfirmSave.textContent, "Guardar en privado");
  dialog.returnValue = "save";
  closed();
  assert.equal(await privateSave, true);
  assert.equal(fields.isPublic.checked, false);
  const publish = confirm({});
  dialog.returnValue = "save";
  closed();
  assert.equal(await publish, true);
  assert.equal(fields.isPublic.checked, true);
  assert.equal(fields.status.value, "active");
});
