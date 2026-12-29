const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const source = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("el pin elegido tiene prioridad sobre la ubicación sugerida para un externo", () => {
  const setCoords = source("app.js").match(/function setMapCoordinates\([^]*?\n}/)[0];
  // The hidden named control shadows HTMLFormElement.id in a real browser.
  const form = { id: { name:"id", value:"external-1" }, matches:selector=>selector==="#externalPropertyForm",
    dataset: { developmentPrecision:"exact" }, querySelector: () => null };
  const picker = { closest: () => form }, fields = { latitude: {}, longitude: {} };
  const controller = new AbortController(), cleared = [];
  const update = vm.runInNewContext("(" + setCoords + ")", {
    window: { clearTimeout: timer => cleared.push(timer) },
    mapGeocodeControllers: new Map([[picker, controller]]), mapGeocodeTimers: new Map([[picker, 12]]),
    formField: (_, name) => fields[name], updateMapPicker() {}
  });
  update(picker, 21.19, -86.84);
  assert.deepEqual(cleared, [12]);
  assert.ok(controller.signal.aborted);
  assert.equal(form.dataset.dirty, "true");
  assert.equal(form.dataset.developmentPrecision, undefined);
  assert.equal(fields.latitude.value, "21.190000");
  assert.equal(fields.longitude.value, "-86.840000");
});

test("una ficha externa guardada vuelve al inventario con los cambios confirmados", async () => {
  const save = source("app.js").match(/async function externalPropertySubmit\([^]*?\n}/)[0];
  const form = { dataset: { dirty: "true" }, reportValidity: () => true };
  const fields = { title: "Casa de muestra", externalCompany: "Colaborador", zone: "Marina" };
  const calls = [];
  const submit = vm.runInNewContext("(" + save + ")", {
    formField: (_, name) => ({ value: fields[name] || "", setCustomValidity() {} }),
    $: () => null, formImagesReady: () => true, safeParseImages: () => [], normalizedImageMetadata: () => [],
    mapQueryFromForm: () => "", googleMapsSearchUrl: () => "", setFormMessage() {}, setButtonLoading() {},
    state: { lang: "es" }, updateExternalEditorHeading() {}, showToast() {},
    api: async (url, options) => calls.push([url, options.method]),
    refreshExternalPropertyInventory: async () => {},
    setAdminSection: section => calls.push([section, form.dataset.saving, form.dataset.dirty])
  });
  await submit({ preventDefault() {}, currentTarget: form });
  assert.deepEqual(calls, [["/api/admin/external-properties", "POST"], ["external-properties", "false", "false"]]);
});
const {
  externalPropertyWhatsappText,
  normalizeExternalPropertyInput,
  renderExternalPropertyShareHtml,
  toExternalProperty,
} = require("../external-property-utils");

const sourceRow = {
  id: "external-property-test-1",
  reference_code: "EXT-TEST01",
  title_es: "Departamento frente al mar",
  title_en: "Oceanfront apartment",
  type: "Departamento",
  operation: "sale",
  state: "Quintana Roo",
  city: "Cancun",
  zone: "Zona Hotelera",
  neighborhood: "Punta Cancun",
  address: "Boulevard Kukulcan",
  latitude: "21.134",
  longitude: "-86.747",
  price_currency: "USD",
  price_amount: "1250000",
  price_unit: "total",
  beds: 3,
  baths: "3.5",
  parking: 2,
  area: "245",
  lot: "0",
  features: ["Vista al mar"],
  amenities: ["Alberca"],
  keywords: ["playa"],
  images: ["data:image/webp;base64,AAAA", "data:image/webp;base64,BBBB"],
  image_metadata: [{ descriptionEs: "Sala con vista al mar", descriptionEn: "Ocean-view living room" }],
  image_count: 2,
  description_es: "Propiedad confirmada para colaboración inmobiliaria.",
  description_en: "Confirmed property for real-estate collaboration.",
  additional_information: "Disponibilidad sujeta a confirmación.",
  status: "available",
  external_contact_name: "Agente Privado",
  external_company: "Inmobiliaria Confidencial",
  external_phone: "+52 998 000 0000",
  external_whatsapp: "+52 998 111 1111",
  external_email: "privado@example.com",
  internal_notes: "Comisión interna reservada.",
  external_additional_info: "No compartir sin autorización.",
  created_at: "2026-09-08T10:00:00.000Z",
  updated_at: "2026-09-08T10:00:00.000Z",
};

test("normaliza publicaciones externas y exige identificar su origen", () => {
  assert.throws(
    () => normalizeExternalPropertyInput({ title: "Casa", type: "Casa", zone: "Cancun" }, { id: "external-1" }),
    /nombre del colega o la empresa/i
  );
  const property = normalizeExternalPropertyInput({
    title: "Casa de colaboración",
    type: "Casa",
    zone: "Puerto Cancun",
    externalCompany: "Socio inmobiliario",
    features: "Terraza, Vista al canal, terraza",
    status: "available",
    price: "850000",
  }, { id: "external-2", images: ["data:image/webp;base64,AAAA"] });
  assert.equal(property.referenceCode.startsWith("EXT-"), true);
  assert.deepEqual(property.features, ["Terraza", "Vista al canal"]);
  assert.equal(property.price, 850000);
  assert.equal(property.images.length, 1);
  assert.equal(property.beds, 0);
  assert.equal(property.baths, 0);
  assert.equal(property.parking, 0);
  assert.equal(property.area, 0);
  assert.equal(property.lot, 0);
});

test("la vista sin contacto elimina todos los campos privados desde el origen", () => {
  const privateView = toExternalProperty(sourceRow, { includePrivate: true, mediaBase: "/ext/TestCode123/media" });
  const neutralView = toExternalProperty(sourceRow, { includePrivate: false, mediaBase: "/ext/TestCode123/media" });
  assert.equal(privateView.externalContact.email, "privado@example.com");
  assert.equal(Object.hasOwn(neutralView, "externalContact"), false);
  assert.deepEqual(neutralView.images, ["/ext/TestCode123/media/0", "/ext/TestCode123/media/1"]);

  const neutralMessage = externalPropertyWhatsappText(neutralView, "https://pic.estate/ext/TestCode123", { includeContact: false });
  assert.doesNotMatch(neutralMessage, /EXT|PICK\.STATE|MLS/u);
  assert.match(neutralMessage, /245 m² · 3 recámaras · 3.5 baños/);
  assert.match(neutralMessage, /https:\/\/pic\.estate\/ext\/TestCode123/);
  assert.doesNotMatch(neutralMessage, /Agente Privado|Inmobiliaria Confidencial|privado@example\.com|998 111 1111/);

  const contactMessage = externalPropertyWhatsappText(privateView, "https://pic.estate/ext/TestCode123", { includeContact: true });
  assert.match(contactMessage, /Agente Privado/);
  assert.match(contactMessage, /privado@example\.com/);
});

test("la presentación privada es neutra y usa directivas estrictas de no indexación", () => {
  const neutralView = toExternalProperty(sourceRow, { includePrivate: false, mediaBase: "/ext/TestCode123/media" });
  const neutralHtml = renderExternalPropertyShareHtml(neutralView, {
    shareUrl: "https://pic.estate/ext/TestCode123",
    includeContact: false,
  });
  assert.doesNotMatch(neutralHtml, /PICK\.STATE|EXT · COLABORACIÓN|EXT-TEST01|Comisión interna/i);
  assert.match(neutralHtml, /Propiedad compartida/);
  assert.match(neutralHtml, /TestCode123\/pdf/);
  assert.match(neutralHtml, /noindex,nofollow,noarchive,nosnippet,noimageindex/);
  assert.doesNotMatch(neutralHtml, /Puerto Canc[uú]n Center/i);
  assert.doesNotMatch(neutralHtml, /Agente Privado|Inmobiliaria Confidencial|privado@example\.com|Comisión interna/);

  const privateView = toExternalProperty(sourceRow, { includePrivate: true, mediaBase: "/ext/TestCode123/media" });
  const contactHtml = renderExternalPropertyShareHtml(privateView, {
    shareUrl: "https://pic.estate/ext/TestCode123",
    includeContact: true,
  });
  assert.match(contactHtml, /CONTACTO AUTORIZADO/);
  assert.match(contactHtml, /Agente Privado/);
  assert.match(contactHtml, /privado@example\.com/);
  assert.doesNotMatch(contactHtml, /Comisión interna reservada|No compartir sin autorización/);
});

test("el inventario externo usa almacenamiento, rutas y permisos separados del catálogo público", () => {
  const server = source("server.js");
  const schema = source("db/schema.sql");
  const html = source("index.html");
  const app = source("app.js");
  const env = source(".env.example");

  assert.match(server, /id: "0009-external-properties"/);
  assert.match(server, /CREATE TABLE IF NOT EXISTS external_properties/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS external_properties/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS external_property_share_links/);
  assert.doesNotMatch(schema.match(/CREATE TABLE IF NOT EXISTS external_properties[\s\S]+?;/)?.[0] || "", /DROP|TRUNCATE/i);
  assert.match(server, /app\.get\("\/api\/admin\/external-properties", requireRole\("admin"\)/);
  assert.match(server, /app\.post\("\/api\/admin\/external-properties", requireRole\("admin"\)/);
  assert.match(server, /app\.put\("\/api\/admin\/external-properties\/:id", requireRole\("admin"\)/);
  assert.match(server, /app\.delete\("\/api\/admin\/external-properties\/:id", requireRole\("admin"\)/);
  assert.doesNotMatch(server, /app\.(?:get|post|put|patch|delete)\("\/api\/external-properties/);
  assert.match(server, /app\.get\("\/ext\/:code"/);
  assert.match(server, /app\.get\("\/ext\/:code\/media\/:index"/);
  assert.match(server, /"X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex"/);
  assert.match(server, /publicShareDomain = String\(process\.env\.PUBLIC_SHARE_DOMAIN/);
  assert.match(env, /PUBLIC_SHARE_DOMAIN=https:\/\/pic\.estate/);

  const publicProperties = server.match(/async function getPublicProperties\(\)[\s\S]+?^}/m)?.[0] || "";
  assert.match(publicProperties, /FROM properties p WHERE p\.is_public = TRUE/);
  assert.doesNotMatch(publicProperties, /external_properties/);

  assert.match(html, /data-admin-section="external-properties"/);
  assert.match(html, /id="externalPropertyForm"/);
  assert.match(html, /id="externalShareModal"/);
  assert.doesNotMatch(html, /name="includeContact" value="true"/);
  assert.match(html, /id="externalSharePdf"/);
  assert.match(app, /function renderExternalProperties/);
  assert.match(app, /function externalPropertySubmit/);
  assert.match(app, /function externalShareSubmit/);
  assert.match(app, /externalPropertySearchTimer = window\.setTimeout/);
});

test("la presentación externa distribuye el espacio según las fotos y el contacto compartidos", {
  skip: !process.env.PCC_LAYOUT_BROWSER, timeout: 45000
}, async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PCC_LAYOUT_CHROMIUM || process.env.CHROMIUM_PATH || undefined
  });
  try {
    const page = await browser.newPage();
    for (const width of [390,1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const includeContact of [false, true]) {
        const property = toExternalProperty({ ...sourceRow, image_count: 0 }, { includePrivate: includeContact });
        await page.setContent(renderExternalPropertyShareHtml(property, { shareUrl: "", includeContact }));
        const measured = await page.evaluate(() => {
          const widthOf = s => document.querySelector(s).getBoundingClientRect().width;
          return { hero:widthOf(".hero"), summary:widthOf(".summary"), content:widthOf(".content"), copy:widthOf(".copy"), overflow:document.documentElement.scrollWidth > innerWidth };
        });
        assert.equal(measured.hero, measured.summary);
        assert.equal(measured.overflow, false);
        if (width < 768 || !includeContact) assert.equal(measured.content, measured.copy);
        else assert.ok(measured.copy < measured.content);
        assert.equal(await page.locator(".gallery-note").count(), 1);
      }
    }
  } finally { await browser.close(); }
});
