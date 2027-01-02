const IMAGE_MAX_BYTES = 240 * 1024;
const IMAGE_ORIGINAL_MAX_BYTES = 12 * 1024 * 1024;
const IMAGE_MAX_COUNT = 60;
const VIDEO_MAX_BYTES = 45 * 1024 * 1024;
const DESCRIPTION_MAX_LENGTH = 50000;
const LISTING_DRAFT_KEY = "pcc.admin.listingDraft.v2";
const SELLER_DRAFT_KEY = "pcc.seller.requestDraft.v1";
const DRAFT_DB_NAME = "puertoCancunDrafts";
const IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const LOCATION_FIELD_ORDER = ["state", "city", "zone", "neighborhood"];

const keys = {
  lang: "pcc.lang",
  favorites: "pcc.favorites",
  compare: "pcc.compare",
};

const fallbackImage = "/assets/photo-unavailable.svg";

const fallbackIcons = {
  save: '<path d="M4 3h12l5 5v13H3V4Z M8 3v6h8V3M7 21v-8h10v8"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
  files: '<path d="M8 3h9l4 4v10H8ZM4 7v14h13M16 3v5h5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m21 15-5-5L5 21"/>',
  "layout-template": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M12 9v12"/>',
  languages: '<path d="M3 5h12M9 3v2M5 9l7 7M13 5c-1 6-5 10-10 13M12 21l5-11 5 11M14 17h6"/>',
  "refresh-cw": '<path d="M21 4v6h-6M3 20v-6h6M21 10a9 9 0 0 0-17-2M3 14a9 9 0 0 0 17 2"/>',
  send: '<path d="M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3"/>',
  "clipboard-check": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 13l3 3 5-6"/>',
  "log-in": '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h13m-5-5 5 5-5 5"/>',
  images: '<rect x="6" y="3" width="16" height="15" rx="2"/><path d="M2 7v12a2 2 0 0 0 2 2h14M6 15l4-4 4 4 4-5 4 4"/><circle cx="11" cy="7" r="1"/>',
  download: '<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',
  star: '<path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  "message-circle-more": '<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4.1-.9L3 21l1.4-4.7A9 9 0 1 1 21 11.5Z"/><path d="M8 11.5h.01m4 0h.01m4 0h.01"/>',
  pencil: '<path d="m4 15 11-11 5 5L9 20l-6 1zM13 6l5 5"/>',
  eye: '<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>',
  "eye-off": '<path d="M2 3l20 18M3 10l-1 2c3 5 6 7 10 7 1 0 3 0 4-1m-5-13h1c4 0 7 2 10 7l-2 3"/>',
  "trash-2": '<path d="M3 6h18M9 6V3h6v3M6 8l1 13h10l1-13m-8 3v6m4-6v6"/>',
  "corner-down-right": '<path d="M5 3v9a3 3 0 0 0 3 3h12m-5-5 5 5-5 5"/>',
  "messages-square": '<path d="M3 3h14v11H8l-5 4zM19 8h2v13l-5-3h-6v-2"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  bell: '<path d="M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20c1 2 3 2 4 0"/>',
  "list-checks": '<path d="m3 7 2 2 3-4m3 2h10M3 16l2 2 3-4m3 2h10"/>',
  sparkles: '<path d="m10 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 2v4m-2-2h4"/>',
  "file-warning": '<path d="M14 2H5v20h14V7zM14 2v5h5M12 10v5m0 3h.01"/>',
  "building-2": '<path d="M2 21h20M5 21V4h9v17m0-12h5v12M8 8h3m-3 4h3m-3 4h3"/>',
  handshake: '<path d="m2 9 4-4 4 1 3-2 8 6-3 7-4 3-7-4zM10 6 7 10l2 2 4-3 5 4"/>',
  "hand-coins": '<path d="M2 16h4l3-3h4a2 2 0 0 1 0 4h-3m-5 1 6 3 10-6M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>',
  "user-search": '<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 11-6"/><circle cx="17" cy="16" r="3"/><path d="m19 18 3 3"/>',
  "user-plus": '<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m2-11h5m-2.5-2.5v5"/>',
  "user-cog": '<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 10-6"/><circle cx="18" cy="17" r="3"/><path d="M18 12v2m0 6v2m-5-5h2m6 0h2"/>',
  "file-down": '<path d="M14 2H5v20h14V7zM14 2v5h5m-7 3v8m-3-3 3 3 3-3"/>',
  "folder-open": '<path d="M3 18V5h6l2 3h9v3M2 20h17l3-9H5z"/>',
  "file-text": '<path d="M14 2H5v20h14V7zM14 2v5h5M8 12h8m-8 4h6"/>',
  megaphone: '<path d="m3 9 8-1 9-5v16l-9-5-8-1zm4 5 2 7h3l-2-6"/>',
  newspaper: '<path d="M3 4h15v16H5a2 2 0 0 1-2-2zm15 5h3v9a2 2 0 0 1-3 2M6 8h8m-8 4h4m-4 4h8"/>',
  "chart-column": '<path d="M3 3v18h19M7 17v-5m5 5V6m5 11V9"/>',
  "plug-zap": '<path d="m12 5 4 4m1-9 4 4M7 9l8 8m-7-6-2 2a4 4 0 0 0 6 6l2-2m-7 2-4 4"/>',
  settings: '<circle cx="12" cy="12" r="4"/><path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/>',
  "shield-check": '<path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5zM8 11l3 3 5-6"/>',
  "arrow-left": '<path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path>',
  "arrow-right": '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>',
  "badge-dollar-sign":
    '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.77 4 4 0 0 1 0 6.76 4 4 0 0 1-4.78 4.77 4 4 0 0 1-6.74 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"></path><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path><path d="M12 18V6"></path>',
  "book-open": '<path d="M12 7v14"></path><path d="M3 18a1 1 0 0 1 1-1h5a3 3 0 0 1 3 3 3 3 0 0 1 3-3h5a1 1 0 0 1 1 1V5a1 1 0 0 0-1-1h-5a3 3 0 0 0-3 3 3 3 0 0 0-3-3H4a1 1 0 0 0-1 1Z"></path>',
  calculator:
    '<rect width="16" height="20" x="4" y="2" rx="2"></rect><line x1="8" x2="16" y1="6" y2="6"></line><line x1="16" x2="16" y1="14" y2="18"></line><path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01"></path>',
  "circle-help": '<circle cx="12" cy="12" r="10"></circle><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2-3 4"></path><path d="M12 17h.01"></path>',
  crosshair: '<circle cx="12" cy="12" r="10"></circle><line x1="22" x2="18" y1="12" y2="12"></line><line x1="6" x2="2" y1="12" y2="12"></line><line x1="12" x2="12" y1="6" y2="2"></line><line x1="12" x2="12" y1="22" y2="18"></line>',
  home: '<path d="m3 11 9-8 9 8"></path><path d="M5 10v10h14V10"></path><path d="M9 20v-6h6v6"></path>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"></path>',
  "layout-dashboard": '<rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect>',
  "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="M16 17l5-5-5-5"></path><path d="M21 12H9"></path>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a2 2 0 0 1-2.06 0L2 7"></path>',
  "map-pin": '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle>',
  map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" x2="9" y1="3" y2="18"></line><line x1="15" x2="15" y1="6" y2="21"></line>',
  menu: '<path d="M4 6h16"></path><path d="M4 12h16"></path><path d="M4 18h16"></path>',
  "message-circle":
    '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"></path>',
  plus: '<path d="M5 12h14"></path><path d="M12 5v14"></path>',
  search: '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>',
  "share-2": '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"></line><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"></line>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
  x: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
};

const translations = window.PccSiteLanguage;

const storedLanguage = localStorage.getItem(keys.lang);
const urlLanguage = window.location.pathname === "/en" || window.location.pathname.startsWith("/en/") ? "en" : "";
const languageCookie = document.cookie.match(/(?:^|;\s*)pcc_lang=(es|en)(?:;|$)/)?.[1];
const initialLanguage = urlLanguage || (window.location.pathname === "/panel" ? storedLanguage || languageCookie : "") || document.body.dataset.lang || "es";

const state = {
  lang: initialLanguage,
  csrfToken: "",
  session: null,
  properties: [],
  publicInventoryStatus: "loading",
  externalProperties: [],
  externalPropertyFacets: { types: [], zones: [], total: 0, archived: 0 },
  externalPropertyPagination: { total: 0, limit: 60, offset: 0 },
  externalPropertyFilters: { search: "", type: "", zone: "", operation: "", status: "", minPrice: "", maxPrice: "", sort: "updated_desc" },
  requests: [],
  guestSaleRequests: [],
  leads: [],
  contacts: [],
  valuations: [],
  tasks: [],
  matches: [],
  buyers: [],
  serviceRequests: [],
  notifications: [],
  favoriteProperties: [],
  savedSearches: [],
  alertCapabilities: { internal: { available: true }, email: { available: false }, whatsapp: { available: false } },
  tours: [],
  internalUsers: [],
  listingDrafts: [],
  adminListingSort: "created_desc",
  files: [],
  fileFolders: [],
  scopedLibrary: { scope: "property", folderId: "all" },
  documents: [],
  campaigns: [],
  blogPosts: [],
  blogContentImageFiles: [],
  blogPreviewObjectUrls: [],
  campaignRecipientEmails: new Set(),
  instagramStatus: { connected: false, oauthUrl: "", profileUrl: "https://www.instagram.com/", aiConfigured: false },
  settings: {},
  platform: { version: "", release: "", shortRelease: "", environment: "", databaseReady: false },
  systemHealth: { ok: false, databaseReady: false },
  activity: [],
  messages: [],
  whatsapp: {
    overview: null,
    chats: [],
    leads: [],
    messages: [],
    activeTab: "connection",
    selectedJid: "",
  },
  analytics: { eventsByType: [], propertyEvents: [], searchZones: [], leadSources: [] },
  visitorLeads: {
    summary: {},
    visitors: [],
    topCountries: [],
    topPages: [],
    sources: [],
    devices: [],
    daily: [],
    countryOptions: [],
    pagination: { total: 0, limit: 50, offset: 0 },
    retentionDays: 365,
  },
  integrations: [],
  dataQuality: { summary: {}, incomplete: [], duplicateContacts: [], duplicateProperties: [] },
  copilotFeatures: [],
  intelligentSearch: { active: false, ids: [], interpreted: null, exactMatch: true, message: "" },
  adminPrompts: [],
  locationOptions: [],
  adminSection: "dashboard",
  sellerSection: "sale",
  leadFilter: "all",
  adminLeadStatusFilter: "all",
  adminLeadPriorityFilter: "all",
  adminRequestFilter: "all",
  adminGuestRequestFilter: "all",
  taskFilter: "all",
  adminListingFilters: { search: "", type: "", zone: "", operation: "", status: "", quality: "", missingCover: false },
  catalogFilters: { search: "", type: "" },
  sidebarCollapsed: false,
  config: { googleClientId: "", googleMapsApiKey: "", exchangeRate: null, currencyExchange: null },
  googleReady: false,
  stats: {
    properties: 0,
    activeProperties: 0,
    disabledProperties: 0,
    featuredProperties: 0,
    pendingRequests: 0,
    newLeads: 0,
    contacts: 0,
    users: 0,
    visits: 0,
    searches: 0,
  },
  filters: {
    text: "",
    type: "",
    zone: "",
    operation: "",
    featured: false,
  },
  detailPropertyId: null,
  favorites: safeParseStoredIds(keys.favorites),
  compare: safeParseStoredIds(keys.compare).slice(0, 4),
  guided: { budget: 0, beds: 0 },
  brochureImport: null,
  imageAnalysis: null,
  copilotFeedbackSummary: { rates: [], errors: [], topics: [] },
  pendingCopilotAction: null,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const formField = (form, name) => form?.elements?.namedItem(name) || form?.querySelector?.(`[name="${name}"]`) || null;

function listingFormRecordId(form = $("#listingForm")) {
  return String(form?.dataset.editingId || formField(form, "id")?.value || "");
}

function listingFormIsDevelopment(form = $("#listingForm")) {
  const mode = form?.dataset.listingMode;
  if (mode === "development" || mode === "property") return mode === "development";
  return formField(form, "publicationSection")?.value === "developments";
}

function setListingFormRecordId(form, id = "") {
  if (!form) return "";
  const value = String(id || "");
  const idField = formField(form, "id");
  if (idField) idField.value = value;
  if (value) form.dataset.editingId = value;
  else delete form.dataset.editingId;
  return value;
}

function selectedDevelopmentPropertyIds(form = $("#listingForm")) {
  try {
    const parsed = JSON.parse(form?.dataset.linkedPropertyIds || "[]");
    return Array.isArray(parsed) ? [...new Set(parsed.map((id) => String(id || "").trim()).filter(Boolean))] : [];
  } catch (_error) {
    return [];
  }
}

function setSelectedDevelopmentPropertyIds(ids, form = $("#listingForm")) {
  if (!form) return [];
  const values = [...new Set((Array.isArray(ids) ? ids : []).map((id) => String(id || "").trim()).filter(Boolean))];
  form.dataset.linkedPropertyIds = JSON.stringify(values);
  return values;
}

function listingParentOptions(form, selected, area, original) {
  const field = name => formField(form,name);
  const link = form.querySelector("[data-property-development-link]");
  if (!link) return;
  const dev = listingFormIsDevelopment(form), en = state.lang === "en";
  const zone = field("commercialLocationId"), select = field("developmentId");
  const label = $("#listingAreaField"), slot = $("#developmentAreaSlot");
  if (dev) slot.append(label);
  else link.before(label);
  slot.hidden = !dev;
  label.querySelector("span").textContent = dev ? en ? "Commercial zone" : "Ubicación comercial" : en ? "Main zone" : "Zona principal";
  const names = en ? ["Select a zone","Hotel Zone","Puerto Cancun","Cancun City","Outside Cancun"] :
    ["Selecciona una zona","Zona Hotelera","Puerto Cancún","Ciudad de Cancún","Fuera de Cancún"];
  Array.from(zone.options).forEach((o,i)=>{o.textContent = names[i];});
  zone.value = area || "";
  link.hidden = dev;
  const search = $("#listingParentSearch"), toggle=$("#listingParentToggle");
  search.value="";
  search.placeholder = en ? "Name, area or MLS" : "Nombre, zona o MLS";
  search.setAttribute("aria-label",search.placeholder);
  $("#listingParentOptions").hidden=true;
  toggle.setAttribute("aria-expanded","false");
  toggle.disabled = !area || dev;
  select.disabled = !area || dev;
  const independent = en ? "Independent property" : "Propiedad independiente";
  select.replaceChildren(new Option(independent,""));
  const list = window.PccListingDevelopmentLocation.choices(state.properties,area,selected);
  for (const row of list) select.append(new Option(row.title.replace(/\s*\(original\)$/i,""),row.id));
  if (selected && !list.some(row=>row.id===selected)) {
    const parent = state.properties.find(p=>developmentRecordId(p)===selected);
    select.append(new Option(parent?.titleEs || original?.parentDevelopment?.nameEs || (en ? "Linked development" : "Desarrollo vinculado"),selected));
  }
  select.value = selected || "";
  toggle.textContent = area || selected ? select.selectedOptions[0].textContent : en ? "Select a zone first" : "Selecciona primero una zona";
  $("#listingParentResults").replaceChildren();
  refreshLinkedPlace(form);
}

function refreshLinkedPlace(form) {
  const hint=$("#listingLinkedPlace"), input=formField(form,"neighborhood");
  const select=$("#listingDevelopmentSelect"), area=$("#listingMainArea").value;
  const en=state.lang==="en", development=listingFormIsDevelopment(form);
  input.placeholder=!development && area ? en?"Neighborhood, development or MLS":"Colonia, desarrollo o MLS"
    : en?"Neighborhood or district":"Colonia o fraccionamiento";
  hint.hidden=development;
  hint.textContent=development ? "" : select.value
    ? (en?"Linked to ":"Vinculado a ")+select.selectedOptions[0].textContent
    : area ? en?"Choose a development from the list to link it.":"Elige un desarrollo de la lista para vincularlo."
    : en?"Select a main zone first to link a development.":"Elige primero la zona principal para vincular un desarrollo.";
}

function paintListingParents() {
  const select=$("#listingDevelopmentSelect"), text=$("#listingParentSearch").value.trim();
  const locations=window.PccListingDevelopmentLocation, english=state.lang==="en";
  const records=new Map(state.properties.filter(p=>p.publicationSection==="developments").map(p=>[developmentRecordId(p),p]));
  const rows=Array.from(select.options).filter(o=>o.value).map(o=>{
    const p=records.get(o.value);
    const detail=p ? locations.projectDetail(p) : "";
    return {name:o.textContent,detail,p,option:o};
  });
  const matches=locations.searchRows(rows,text);
  if (!text) matches.unshift({option:select.options[0],name:select.options[0].textContent});
  const results=$("#listingParentResults");
  results.replaceChildren(...matches.map(({option:o,name,detail})=>{
    const button=document.createElement("button");
    button.type="button";
    button.dataset.parentId=o.value;
    button.setAttribute("aria-pressed",String(o.selected));
    button.textContent=name;
    if(detail){
      const sub=document.createElement("small");
      sub.textContent=detail;
      button.append(sub);
    }
    return button;
  }));
  results.scrollTop=0;
  if(!matches.some(row=>row.option.value)){
    const note=document.createElement("small");
    note.textContent=text ? english ? "No match. Try a different name or MLS." : "Sin coincidencias. Prueba otro nombre o MLS."
      : english ? "No developments in this area. You can save without linking one." : "No hay desarrollos en esta zona. Puedes guardar sin vincular uno.";
    results.append(note);
  }
}
function initListingParentPicker() {
  const form=$("#listingForm"), link=form.querySelector("[data-property-development-link]");
  const toggle=$("#listingParentToggle"), search=$("#listingParentSearch"), options=$("#listingParentOptions");
  const select=$("#listingDevelopmentSelect"), zone=$("#listingMainArea");
  function close(focus=false) {
    options.hidden=true;
    toggle.setAttribute("aria-expanded","false");
    if (focus) toggle.focus();
  }
  toggle.addEventListener("click",()=>{
    if(!options.hidden) return close(true);
    options.hidden=false;
    toggle.setAttribute("aria-expanded","true");
    search.value="";
    paintListingParents();
    search.focus();
  });
  search.addEventListener("input",paintListingParents);
  link.addEventListener("keydown",event=>{
    if(options.hidden) return;
    if(event.key==="Escape"){event.preventDefault();event.stopPropagation();close(true);}
    if(event.key==="Enter" && event.target===search){
      event.preventDefault();
      $("#listingParentResults button:not([data-parent-id=''])")?.click();
    }
    if(["ArrowDown","ArrowUp"].includes(event.key)){
      event.preventDefault();
      const buttons=Array.from(options.querySelectorAll("button")), i=buttons.indexOf(event.target);
      (buttons[i+(event.key==="ArrowDown"?1:-1)] || search).focus();
    }
  });
  link.addEventListener("focusout",event=>{if(event.relatedTarget && !link.contains(event.relatedTarget)) close();});
  form.addEventListener("reset",()=>close());
  document.addEventListener("click",event=>{if(!link.contains(event.target)) close();});
  $("#listingParentResults").addEventListener("click",event=>{
    const button=event.target.closest("[data-parent-id]");
    if (!button) return;
    select.value=button.dataset.parentId;
    select.dispatchEvent(new Event("change",{bubbles:true}));
    close(true);
  });
  zone.addEventListener("change",()=>{
    if(listingFormIsDevelopment(form)) return;
    const parent=state.properties.find(p=>developmentRecordId(p)===select.value && select.value);
    const keep=parent && window.PccListingDevelopmentLocation.areaOf(parent)===zone.value;
    const clear=select.value && !keep;
    form.dataset.classificationDirty="true";
    listingParentOptions(form,keep?select.value:"",zone.value);
    if(clear) select.dispatchEvent(new Event("change",{bubbles:true}));
    saveListingDraft();
  });
}

// Only roll back values supplied by the parent, never a user's unit-specific edits.
function resetInheritedLocation(form) {
  const initial=form.independentLocation;
  if(!initial) return;
  const previous=JSON.parse(form.dataset.inheritedDevelopmentLocation || "{}");
  for(const [key,value] of Object.entries(initial)){
    const control=formField(form,key);
    if(!control || !(key in previous) || String(control.value)!==String(previous[key]??"")) continue;
    if(LOCATION_FIELD_ORDER.includes(key)) fillLocationSelect(control,value);
    control.value=value;
  }
  delete form.dataset.inheritedDevelopmentLocation;
  updateMapPickerForForm(form);
}

function developmentRecordId(property) {
  return property?.developmentData?.id || (property?.publicationSection === "developments" ? `dev-${property.id}` : "");
}

function applyListingDevelopmentLocation(form = $("#listingForm"), { onlyMissing = false } = {}) {
  if (!form || listingFormIsDevelopment(form)) return;
  const selected = formField(form, "developmentId")?.value;
  const development = state.properties.find(item => item.publicationSection === "developments" && developmentRecordId(item) === selected);
  const status = $("#listingDevelopmentLocationStatus");
  if (!development) { if (status) { status.textContent = ""; delete status.dataset.i18n; } return; }
  const location = window.PccListingDevelopmentLocation.fromDevelopment(development);
  let previous = {};
  try { previous = JSON.parse(form.dataset.inheritedDevelopmentLocation || "{}"); } catch { /* Fresh form. */ }
  const inherited = {};
  const same = (value, source) => String(value ?? "") === String(source ?? "");
  for (const name of ["state", "city", "zone", "neighborhood", "address", "mapPlace", "commercialLocationId"]) {
    const control = formField(form, name);
    if (!control) continue;
    const replace = !control.value.trim() || (!onlyMissing && (same(control.value, previous[name]) || ["state", "city", "zone", "commercialLocationId"].includes(name)));
    if (replace) { control.value = location[name] || ""; inherited[name] = control.value; }
  }
  const lat = formField(form, "latitude"), lng = formField(form, "longitude");
  const blankPoint = !lat?.value && !lng?.value;
  const inheritedPoint = !onlyMissing && same(lat?.value, previous.latitude) && same(lng?.value, previous.longitude);
  if (lat && lng && (blankPoint || inheritedPoint)) {
    lat.value = location.latitude ?? "";
    lng.value = location.longitude ?? "";
    inherited.latitude = lat.value;
    inherited.longitude = lng.value;
    const precision = formField(form, "publicLocationPrecision");
    if (precision && precision.value !== "hidden") {
      precision.value = location.locationPrecision;
      inherited.publicLocationPrecision = precision.value;
    }
  }
  if (onlyMissing && form.independentLocation) {
    for (const name of Object.keys(form.independentLocation)) {
      const value = formField(form,name)?.value;
      if (same(value,location[name === "publicLocationPrecision" ? "locationPrecision" : name])) inherited[name]=value;
    }
  }
  form.dataset.inheritedDevelopmentLocation = JSON.stringify(inherited);
  for (const name of LOCATION_FIELD_ORDER) fillLocationSelect(formField(form, name));
  updateMapPickerForForm(form);
  if (status) { status.dataset.i18n = "listingDevelopmentLocationFilled"; status.textContent = t("listingDevelopmentLocationFilled"); }
}

function renderDevelopmentPropertyLinker() {
  const form = $("#listingForm");
  const results = $("#developmentPropertyResults");
  const selection = $("#developmentLinkedSelection");
  const count = $("#developmentLinkedPropertyCount");
  if (!form || !results || !selection || !count) return;
  const selected = selectedDevelopmentPropertyIds(form);
  const selectedSet = new Set(selected);
  const query = normalizeSearchText($("#developmentPropertySearch")?.value || "");
  const currentRecordId = listingFormRecordId(form);
  const currentDevelopmentId = currentRecordId
    ? developmentRecordId(state.properties.find((property) => property.id === currentRecordId))
    : "";
  const available = state.properties
    .filter((property) => property.publicationSection !== "developments" && property.status !== "archived")
    .filter((property) => {
      if (!query) return true;
      return normalizeSearchText([
        property.titleEs, property.titleEn, property.mls, property.zone, property.city, property.address,
        property.parentDevelopment?.nameEs, property.parentDevelopment?.nameEn,
      ].filter(Boolean).join(" ")).includes(query);
    })
    .sort((a, b) => Number(selectedSet.has(b.id)) - Number(selectedSet.has(a.id)) || String(a.titleEs || "").localeCompare(String(b.titleEs || ""), "es"))
    .slice(0, 80);
  const selectedProperties = selected
    .map((id) => state.properties.find((property) => property.id === id))
    .filter(Boolean);
  const en = state.lang === "en";
  count.textContent = en ? `${selectedProperties.length} linked` : `${selectedProperties.length} vinculada${selectedProperties.length === 1 ? "" : "s"}`;
  selection.innerHTML = selectedProperties.length
    ? selectedProperties.map((property) => `<button type="button" data-unlink-development-property="${escapeHtml(property.id)}"><span>${escapeHtml(property.titleEs)}</span><i data-lucide="x"></i></button>`).join("")
    : `<p class="empty-state compact">${en ? "No properties linked yet." : "Todavía no hay propiedades vinculadas."}</p>`;
  results.innerHTML = available.length
    ? available.map((property) => {
        const linkedElsewhere = property.developmentId && property.developmentId !== currentDevelopmentId;
        const parentName = (en && property.parentDevelopment?.nameEn) || property.parentDevelopment?.nameEs || "";
        return `<label class="development-property-option ${selectedSet.has(property.id) ? "is-selected" : ""}">
          <input type="checkbox" data-link-development-property="${escapeHtml(property.id)}" ${selectedSet.has(property.id) ? "checked" : ""} />
          <span><strong>${escapeHtml(property.titleEs)}</strong><small>${escapeHtml([property.mls ? `MLS# ${property.mls}` : "", displayLocation(property)].filter(Boolean).join(" · "))}</small>${linkedElsewhere ? `<em>${en ? "Saving moves this unit from " : "Al guardar, esta unidad se trasladará desde "}${escapeHtml(parentName || (en ? "another development" : "otro desarrollo"))}.</em>` : ""}</span>
        </label>`;
      }).join("")
    : `<p class="empty-state">${en ? "No matching properties." : "No se encontraron propiedades con esa búsqueda."}</p>`;
  refreshIcons();
}

const googleMapInstances = new WeakMap();
let lastScrollY = 0;
let mobileNavScrollState = null;
let mobileNavRestoreVersion = 0;
let adminListingSearchTimer = 0;
let externalPropertySearchTimer = 0;
let listingDraftTimer = 0;
const listingCloudTimers = new Map();
let listingCloudQueue = Promise.resolve();
let listingAiProposal = null;
let listingAiRequestId = 0;
let listingPhotoRequest = null;
let listingCaptionJob = null;
let sellerDraftTimer = 0;
let whatsappPollTimer = 0;
let whatsappSearchTimer = 0;
let adminGlobalSearchTimer = 0;
let visitorLeadSearchTimer = 0;
let draftDbPromise = null;
let draftWriteQueue = Promise.resolve();
const mapGeocodeTimers = new WeakMap();
const mapGeocodeControllers = new WeakMap();
const mapSuggestionTimers = new WeakMap();
const mapSuggestionControllers = new WeakMap();
const formImageJobs = new WeakMap();
const DEFAULT_MAP_CENTER = { lat: 21.1619, lng: -86.8515 };

function safeParseStoredIds(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function openDraftDatabase() {
  if (!("indexedDB" in window)) return Promise.resolve(null);
  if (draftDbPromise) return draftDbPromise;
  draftDbPromise = new Promise((resolve) => {
    const request = indexedDB.open(DRAFT_DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("drafts")) request.result.createObjectStore("drafts", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return draftDbPromise;
}

async function writePersistentDraft(key, value) {
  try {
    const database = await openDraftDatabase();
    if (!database) return false;
    return await new Promise((resolve) => {
      const transaction = database.transaction("drafts", "readwrite");
      transaction.objectStore("drafts").put({ key, value });
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => resolve(false);
      transaction.onabort = () => resolve(false);
    });
  } catch { return false; }
}

function cancelFormImageProcessing(form) {
  const job = formImageJobs.get(form);
  if (job) {
    job.input.disabled = job.disabled;
    job.input.value = "";
    formImageJobs.delete(form);
  }
  form.dataset.processingImages = "false";
}

async function processFormImages(input, apply, onError) {
  const form = input.form;
  const files = Array.from(input.files || []);
  if (!files.length || form.dataset.saving === "true") return;
  cancelFormImageProcessing(form);
  const job = { input, disabled: input.disabled };
  formImageJobs.set(form, job);
  form.dataset.processingImages = "true";
  input.disabled = true;
  const operation = beginOperation(`Cargando ${files.length} imágenes`, "Optimizando las fotografías. Espera antes de guardar.");
  try {
    const payload = await readImageFiles(files);
    // Resetting or switching records cancels the result, even if compression is still running.
    if (formImageJobs.get(form) === job) apply(payload, form);
  } catch (error) {
    if (formImageJobs.get(form) === job) onError(error);
  } finally {
    operation.remove();
    if (formImageJobs.get(form) === job) cancelFormImageProcessing(form);
  }
}

function formImagesReady(form, message) {
  if (form.dataset.processingImages === "true") {
    setFormMessage(message, "Espera a que termine la carga de las fotos antes de guardar.", true);
    return false;
  }
  if (form.dataset.missingDraftMedia === "true") {
    setFormMessage(message, "No se recuperaron todas las fotos del borrador. No se ha eliminado ninguna foto publicada. Abre el borrador en el dispositivo original o vuelve a cargar la galería antes de guardar.", true);
    return false;
  }
  return true;
}

async function readPersistentDraft(key) {
  try {
    const database = await openDraftDatabase();
    if (!database) return null;
    return await new Promise((resolve) => {
      const request = database.transaction("drafts", "readonly").objectStore("drafts").get(key);
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function deletePersistentDraft(key) {
  const database = await openDraftDatabase();
  if (!database) return;
  await new Promise((resolve) => {
    const transaction = database.transaction("drafts", "readwrite");
    transaction.objectStore("drafts").delete(key);
    transaction.oncomplete = resolve;
    transaction.onerror = resolve;
    transaction.onabort = resolve;
  });
}

function queueDraftOperation(operation) {
  draftWriteQueue = draftWriteQueue.then(operation, operation);
  return draftWriteQueue;
}

function t(key) {
  return translations[state.lang][key] || translations.es[key] || key;
}

function storedImages(item) {
  const images = Array.isArray(item?.images) ? item.images.filter(Boolean) : [];
  if (item?.image && !images.includes(item.image)) images.unshift(item.image);
  return images;
}

function safeParseImages(value) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function primaryImage(item) {
  return storedImages(item)[0] || fallbackImage;
}

function optimizedMediaUrl(value, width) {
  const image = String(value || "");
  if (!image.startsWith("/media/properties/")) return image;
  return `${image}${image.includes("?") ? "&" : "?"}w=${width}`;
}

function displayLocation(item) {
  const parts = [item.neighborhood, item.zone, item.city, item.state].filter(Boolean);
  return parts.filter((part, index) => parts.indexOf(part) === index).join(", ");
}

function parentFieldForLocation(type) {
  if (type === "city") return "state";
  if (type === "zone") return "city";
  if (type === "neighborhood") return "zone";
  return "";
}

function locationOptionsByType(type, form = null) {
  const parentField = parentFieldForLocation(type);
  let options = state.locationOptions.filter((option) => option.type === type);
  if (form && parentField && formField(form, parentField)?.value) {
    const parentValue = formField(form, parentField).value;
    const parentIds = state.locationOptions
      .filter((option) => option.type === parentField && option.name === parentValue)
      .map((option) => option.id);
    if (parentIds.length) {
      options = options.filter((option) => parentIds.includes(option.parentId));
    }
  }
  return options.sort((a, b) => a.name.localeCompare(b.name));
}

function ensureSelectOption(select, value) {
  if (!select || !value) return;
  if (!Array.from(select.options).some((option) => option.value === value)) {
    select.append(new Option(value, value));
  }
}

// Use the same accessible, field-width menu in every address editor. The top
// layer keeps the menu clear of accordion clipping, maps and mobile dialogs.
const locationPickers=new WeakMap();
let nextLocationMenu=0;
function bindLocationPicker(input,{rows,choose,placeholder,edit,commit,empty}) {
  input.placeholder=placeholder;
  if(locationPickers.has(input)) return;
  const form=input.form;
  const list=document.getElementById(input.getAttribute("aria-controls")) || document.createElement("div");
  list.id ||= "place-options-"+(++nextLocationMenu);
  list.classList.add("place-options");
  list.setAttribute("role","listbox");
  list.hidden=true;
  const floating=typeof list.showPopover==="function";
  if(floating) list.setAttribute("popover","manual");
  if(!list.isConnected) {
    if(floating) form.append(list);
    else input.after(list);
  }
  input.classList.add("place-search");
  input.autocomplete="off";
  input.setAttribute("role","combobox");
  input.setAttribute("aria-controls",list.id);
  input.setAttribute("aria-autocomplete","list");
  input.setAttribute("aria-expanded","false");
  let options=[],active=-1,watch,applying=false,originalValue=input.value;
  function close(){
    watch?.abort();
    watch=null;
    if(floating && list.matches(":popover-open")) list.hidePopover();
    list.hidden=true;
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
    active=-1;
  }
  function position(){
    if(!floating || list.hidden) return;
    const rect=input.getBoundingClientRect(), view=window.visualViewport;
    const top=view?.offsetTop || 0,left=view?.offsetLeft || 0;
    const edge=top+(view?.height || window.innerHeight);
    const width=view?.width || document.documentElement.clientWidth;
    if(!rect.width || rect.bottom<top || rect.top>edge) return close();
    const above=rect.top-top-10,below=edge-rect.bottom-10;
    const up=below<Math.min(220,list.scrollHeight+4) && above>below;
    const w=Math.min(width-16,rect.width);
    list.style.width=w+"px";
    list.style.left=Math.max(left+8,Math.min(rect.left,left+width-w-8))+"px";
    list.style.maxHeight=Math.max(48,Math.min(267,up?above:below))+"px";
    list.style.top=(up?rect.top-list.offsetHeight-5:rect.bottom+5)+"px";
  }
  function select(i){
    const row=options[i];
    if (!row) return;
    close();
    if(!row.p && row.name===input.value) return;
    applying=true;
    try {
      choose(row,originalValue);
      originalValue=input.value;
      input.dispatchEvent(new Event("input",{bubbles:true}));
      input.dispatchEvent(new Event("change",{bubbles:true}));
    } finally {applying=false;}
  }
  function open(query=""){
    active=-1;
    input.removeAttribute("aria-activedescendant");
    const lang=state.lang==="en";
    list.setAttribute("aria-label",input.placeholder);
    options=window.PccListingDevelopmentLocation.searchRows(rows(),query);
    list.replaceChildren(...options.map((row,i)=>{
      const option=document.createElement("div");
      option.setAttribute("role","option");
      option.id=list.id+"-"+i;
      option.setAttribute("aria-selected","false");
      option.dataset.index=i;
      option.textContent=row.name;
      if(row.detail || row.p){
        const sub=document.createElement("small");
        sub.textContent=[row.p && (lang?"Link development":"Vincular desarrollo"),row.detail].filter(Boolean).join(" · ");
        option.append(sub);
      }
      return option;
    }));
    if(!options.length){
      const note=document.createElement("small");
      note.textContent=empty?.() || (lang?"No matches. You can type the name.":"Sin coincidencias. Puedes escribir el nombre.");
      list.append(note);
    }
    if(list.hidden){
      list.hidden=false;
      if(floating) list.showPopover();
      input.setAttribute("aria-expanded","true");
      watch=new AbortController();
      const signal=watch.signal;
      window.addEventListener("scroll",event=>{if(event.target!==list) position();},{capture:true,passive:true,signal});
      window.addEventListener("resize",position,{signal});
      window.visualViewport?.addEventListener("resize",position,{signal});
      window.visualViewport?.addEventListener("scroll",position,{signal});
      document.addEventListener("pointerdown",event=>{
        if(event.target!==input && !list.contains(event.target)) close();
      },{capture:true,signal});
    }
    list.scrollTop=0;
    position();
  }
  list.addEventListener("mousedown",e=>e.preventDefault());
  list.addEventListener("click",event=>{
    event.preventDefault();
    const option=event.target.closest("[role=option]");
    if(option) select(Number(option.dataset.index));
  });
  input.addEventListener("focus",()=>{originalValue=input.value;open();input.select();});
  input.addEventListener("click",()=>{if(list.hidden) open();});
  input.addEventListener("input",()=>{
    if(applying) return;
    edit?.();
    if(document.activeElement===input) open(input.value);
  });
  input.addEventListener("blur",()=>{close();commit?.();});
  input.addEventListener("keydown",event=>{
    if(event.isComposing) return;
    if(!list.hidden && ["Escape","Enter"].includes(event.key)){
      event.preventDefault();
      event.stopPropagation();
      if(event.key==="Enter" && (active>=0 || (options.length===1 && input.value.trim()))) select(Math.max(0,active));
      else close();
      return;
    }
    if(!["ArrowUp","ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    if(list.hidden) open();
    if(!options.length) return;
    list.children[active]?.setAttribute("aria-selected","false");
    const down=event.key==="ArrowDown";
    active=active<0 ? (down ? 0 : options.length-1) : (active+(down?1:-1)+options.length)%options.length;
    const item=list.children[active];
    item.setAttribute("aria-selected","true");
    input.setAttribute("aria-activedescendant",item.id);
    item.scrollIntoView({block:"nearest"});
  });
  form?.addEventListener("reset",close);
  locationPickers.set(input,close);
}

function placeContext(form){
  return Object.fromEntries(LOCATION_FIELD_ORDER.map(key=>[key,formField(form,key)?.value.trim() || ""]));
}

function bindAddressField(input,type){
  const form=input.form,listing=form?.matches("#listingForm"),isExternal=form?.matches("#externalPropertyForm");
  const locations=window.PccListingDevelopmentLocation;
  const en=state.lang==="en";
  const parentSearch=()=>listing && type==="neighborhood" && !listingFormIsDevelopment(form) && $("#listingMainArea").value;
  const hints=en ? {state:"Find or enter a state",city:"City or municipality",zone:"Find or enter an area",neighborhood:"Neighborhood or district"}
    : {state:"Busca o escribe un estado",city:"Ciudad o municipio",zone:"Busca o escribe una zona",neighborhood:"Colonia o fraccionamiento"};
  function rows(){
    const context=placeContext(form);
    const data=listing || isExternal ? state.properties.filter(p=>p.publicationSection==="developments") : [];
    const area=parentSearch();
    const places=locations.placeRows(type,context,state.locationOptions,data,area);
    if(!area) return places;
    const select=$("#listingDevelopmentSelect");
    const available=new Set(Array.from(select.options,o=>o.value));
    const parents=locations.projectRows(data,context,area,select.value).filter(row=>available.has(row.id));
    return locations.withNeighborhoods(parents,places);
  }
  bindLocationPicker(input,{
    placeholder:parentSearch() ? en?"Neighborhood, development or MLS":"Colonia, desarrollo o MLS" : hints[type],
    rows,
    choose:(row,originalValue)=>{
      if(row.p){
        const select=$("#listingDevelopmentSelect");
        input.value=originalValue;
        select.value=row.id;
        select.dispatchEvent(new Event("change",{bubbles:true}));
        const inherited=JSON.parse(form.dataset.inheritedDevelopmentLocation || "{}");
        form.dataset.inheritedDevelopmentLocation=JSON.stringify({...inherited,neighborhood:row.name});
      }
      input.value=row.name;
    },
  });
}

function fillLocationSelect(select, selectedValue = select?.value || "", optionsConfig = {}) {
  if (!select) return;
  const type = select.dataset.locationSelect;
  if (!type) return;
  const required = select.required;
  const current = selectedValue || select.value;
  const preserveUnknown = optionsConfig.preserveUnknown !== false;
  if (select.tagName === "INPUT") {
    bindAddressField(select,type);
    if (current) select.value = current;
    return;
  }
  const options = locationOptionsByType(type, select.form);
  select.innerHTML = required ? "" : `<option value="">${escapeHtml(t("optionalLocation"))}</option>`;
  options.forEach((option) => {
    select.append(new Option(option.name, option.name));
  });
  if (preserveUnknown) ensureSelectOption(select, current);
  if (current) select.value = current;
  if (!select.value && required && options[0]) select.value = options[0].name;
}

function refreshLocationSelects() {
  const refreshed = new Set();
  const forms = [...new Set($$("[data-location-select]").map((select) => select.form).filter(Boolean))];
  forms.forEach((form) => {
    LOCATION_FIELD_ORDER.forEach((name) => {
      const field = formField(form, name);
      if (!field) return;
      fillLocationSelect(field);
      refreshed.add(field);
    });
  });
  $$("[data-location-select]")
    .filter((select) => !refreshed.has(select))
    .forEach((select) => fillLocationSelect(select));
}

function setLocationFormValues(form, source = {}) {
  LOCATION_FIELD_ORDER.forEach((name) => {
    const select = formField(form, name);
    if (!select) return;
    fillLocationSelect(select, source[name] || select.value || "");
    if (source[name]) select.value = source[name];
  });
}

function handleLocationSelectChange(select) {
  const form = select.form;
  if (!form) return;
  const currentIndex = LOCATION_FIELD_ORDER.indexOf(select.name);
  if (currentIndex < 0) return;
  if (select.tagName === "INPUT") {
    LOCATION_FIELD_ORDER.slice(currentIndex + 1).forEach((name) => {
      const field = formField(form, name);
      fillLocationSelect(field, field?.value || "");
    });
    updateMapPickerForForm(form);
    return;
  }
  LOCATION_FIELD_ORDER.slice(currentIndex + 1).forEach((name) => {
    fillLocationSelect(formField(form, name), "", { preserveUnknown: false });
  });
  updateMapPickerForForm(form);
}

function scriptOnce(src, id) {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id);
    if (existing) {
      if (existing.dataset.loaded === "true") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(t("apiError")));
    document.head.append(script);
  });
}

function mapQueryFromForm(form) {
  if (!form) return "Cancun, Quintana Roo";
  const latitude = formField(form, "latitude")?.value;
  const longitude = formField(form, "longitude")?.value;
  if (latitude && longitude) return `${latitude},${longitude}`;
  return mapAddressQueryFromForm(form) || "Cancun, Quintana Roo";
}

function mapAddressQueryFromForm(form) {
  if (!form) return "";
  const parts = ["address", "location", "neighborhood", "zone", "city", "state"]
    .map(name => formField(form, name)?.value?.trim()).filter(Boolean);
  return [...new Set(parts)].join(", ");
}

function setMapStatus(picker, message, isError = false) {
  const status = picker?.querySelector(".map-help");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function applyGeocodedLocation(form, result) {
  if (!form || !result) return;
  const components = result.components || {};
  for (const [name, value] of Object.entries({
    state: components.state || "",
    city: components.city || "",
    zone: components.zone || "",
    neighborhood: components.neighborhood || "",
  })) {
    const field = formField(form, name);
    if (!field || !value) continue;
    field.value = value;
    if (field.dataset.locationSelect) fillLocationSelect(field, value);
  }
  const formattedAddress = String(result.formattedAddress || "").trim();
  if (!formattedAddress) return;
  const addressField = formField(form, "address");
  if (addressField && !addressField.dataset.locked) addressField.value = formattedAddress;
  if (formField(form, "location")) formField(form, "location").value = formattedAddress;
  if (formField(form, "mapPlace")) formField(form, "mapPlace").value = formattedAddress;
}

async function reverseGeocodeMapPosition(picker, latitude, longitude) {
  const form = picker?.closest("form");
  if (!form) return;
  mapGeocodeControllers.get(picker)?.abort();
  const controller = new AbortController();
  mapGeocodeControllers.set(picker, controller);
  setMapStatus(picker, state.lang === "en" ? "Identifying the selected location…" : "Identificando la ubicación seleccionada…");
  try {
    const response = await fetch(`/api/reverse-geocode?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Ubicación no identificada");
    if (controller.signal.aborted) return;
    applyGeocodedLocation(form, result);
    rememberListingLocation(form);
    updateMapPicker(picker);
    setMapStatus(picker, state.lang === "en" ? "Location and address updated." : "Ubicación y dirección actualizadas.");
  } catch (error) {
    if (error.name === "AbortError") return;
    setMapStatus(picker, state.lang === "en" ? "The point was saved, but its address could not be identified." : "El punto quedó guardado, pero no se pudo identificar su dirección.", true);
  }
}

async function geocodeMapAddress(picker, explicitQuery = "") {
  const form = picker?.closest("form");
  const query = String(explicitQuery || mapAddressQueryFromForm(form)).trim();
  if (!form || !query) return;
  mapGeocodeControllers.get(picker)?.abort();
  const controller = new AbortController();
  mapGeocodeControllers.set(picker, controller);
  setMapStatus(picker, t("mapSearching"));
  try {
    const response = await fetch(`/api/geocode?address=${encodeURIComponent(query)}`, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Dirección no encontrada");
    if (controller.signal.aborted) return;
    setMapCoordinates(picker, result.latitude, result.longitude);
    applyGeocodedLocation(form, result);
    rememberListingLocation(form);
    updateMapPicker(picker);
    setMapStatus(picker, t("mapAddressFound"));
  } catch (error) {
    if (error.name === "AbortError") return;
    setMapStatus(picker, t("mapAddressNotFound"), true);
  }
}

function hideMapAddressSuggestions(picker) {
  const suggestions = picker?.querySelector("[data-map-search-suggestions]");
  if (!suggestions) return;
  suggestions.hidden = true;
  suggestions.innerHTML = "";
  picker.querySelector("[data-map-search]")?.setAttribute("aria-expanded", "false");
}

function selectMapAddressSuggestion(picker, suggestion) {
  const form = picker?.closest("form");
  if (!form || !suggestion) return;
  const searchInput = picker.querySelector("[data-map-search]");
  if (searchInput) searchInput.value = suggestion.formattedAddress || "";
  setMapCoordinates(picker, suggestion.latitude, suggestion.longitude);
  applyGeocodedLocation(form, suggestion);
  rememberListingLocation(form);
  updateMapPicker(picker);
  hideMapAddressSuggestions(picker);
  setMapStatus(picker, t("mapAddressFound"));
}

function renderMapAddressSuggestions(picker, items = []) {
  const container = picker?.querySelector("[data-map-search-suggestions]");
  if (!container) return;
  container.innerHTML = "";
  if (!items.length) {
    hideMapAddressSuggestions(picker);
    return;
  }
  items.forEach((suggestion) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "map-address-suggestion";
    option.setAttribute("role", "option");
    option.innerHTML = `
      <i data-lucide="map-pin"></i>
      <span>
        <strong>${escapeHtml(suggestion.formattedAddress || "")}</strong>
        <small>${escapeHtml([suggestion.components?.city, suggestion.components?.state].filter(Boolean).join(", "))}</small>
      </span>`;
    option.addEventListener("mousedown", (event) => event.preventDefault());
    option.addEventListener("click", () => selectMapAddressSuggestion(picker, suggestion));
    container.append(option);
  });
  container.hidden = false;
  picker.querySelector("[data-map-search]")?.setAttribute("aria-expanded", "true");
  refreshIcons();
}

async function loadMapAddressSuggestions(picker) {
  const searchInput = picker?.querySelector("[data-map-search]");
  const query = String(searchInput?.value || "").trim();
  if (query.length < 3) {
    mapSuggestionControllers.get(picker)?.abort();
    hideMapAddressSuggestions(picker);
    return;
  }
  mapSuggestionControllers.get(picker)?.abort();
  const controller = new AbortController();
  mapSuggestionControllers.set(picker, controller);
  try {
    const response = await fetch(`/api/geocode/suggestions?query=${encodeURIComponent(query)}`, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No fue posible buscar ubicaciones");
    if (controller.signal.aborted || String(searchInput?.value || "").trim() !== query) return;
    renderMapAddressSuggestions(picker, result.suggestions || []);
  } catch (error) {
    if (error.name !== "AbortError") hideMapAddressSuggestions(picker);
  }
}

function scheduleMapAddressSuggestions(picker) {
  window.clearTimeout(mapSuggestionTimers.get(picker));
  mapSuggestionTimers.set(picker, window.setTimeout(() => void loadMapAddressSuggestions(picker), 280));
}

function scheduleMapAddressGeocode(picker) {
  window.clearTimeout(mapGeocodeTimers.get(picker));
  mapGeocodeControllers.get(picker)?.abort();
  const form = picker?.closest("form");
  if (!form) return;
  if (formField(form, "latitude")) formField(form, "latitude").value = "";
  if (formField(form, "longitude")) formField(form, "longitude").value = "";
  updateMapPicker(picker);
  setMapStatus(picker, t("mapAddressChanged"));
  mapGeocodeTimers.set(picker, window.setTimeout(() => void geocodeMapAddress(picker), 700));
}

function setMapMarkerVisible(instance, visible) {
  if (!instance) return;
  if (instance.type === "google") instance.marker.setVisible(visible);
  else instance.marker.setOpacity(visible ? 1 : 0);
}

function centerMapInstance(instance, center, zoom = 13) {
  if (!instance) return;
  if (instance.type === "google") {
    instance.map.setCenter(center);
    instance.map.setZoom(zoom);
  } else {
    instance.map.setView([center.lat, center.lng], zoom, { animate: false });
  }
}

function canOpenAdminMap() {
  return isFullAdministrator();
}

function isFullAdministrator() {
  const user = state.session;
  return user?.role === "admin" && (user.id === "admin-prueba" || ["admin", "super_admin"].includes(user.internalRole));
}

function googleMapsSearchUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function updateMapPicker(picker) {
  if (!picker) return;
  if (picker.closest("#guestSaleModal[hidden]")) return;
  const form = picker.closest("form");
  const query = mapQueryFromForm(form);
  const frame = picker.querySelector("[data-map-frame]");
  const openLink = picker.querySelector("[data-open-map]");
  const placeInput = picker.querySelector("[data-map-place]");
  const instance = googleMapInstances.get(picker);
  if (frame && !instance) {
    const lat = formField(form, "latitude")?.value;
    const lon = formField(form, "longitude")?.value;
    const source = window.PccCatalogMap.openStreetMapEmbed(lat, lon)
      || window.PccCatalogMap.openStreetMapEmbed(DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng, false);
    if (frame.getAttribute("src") !== source) frame.src = source;
  }
  if (openLink) {
    openLink.hidden = !canOpenAdminMap();
    if (openLink.hidden) openLink.removeAttribute("href");
    else openLink.href = googleMapsSearchUrl(query);
  }
  if (placeInput) placeInput.value = mapAddressQueryFromForm(form) || query;

  if (instance && formField(form, "latitude")?.value && formField(form, "longitude")?.value) {
    const center = {
      lat: Number(formField(form, "latitude").value),
      lng: Number(formField(form, "longitude").value),
    };
    setMapMarkerVisible(instance, true);
    if (instance.type === "google") {
      instance.map.setCenter(center);
      instance.marker.setPosition(center);
    } else {
      instance.marker.setLatLng([center.lat, center.lng]);
      instance.map.panTo([center.lat, center.lng], { animate: false });
    }
  } else if (instance) {
    setMapMarkerVisible(instance, true);
    centerMapInstance(instance, DEFAULT_MAP_CENTER);
    if (instance.type === "google") instance.marker.setPosition(DEFAULT_MAP_CENTER);
    else instance.marker.setLatLng([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng]);
  }
}

function updateMapPickerForForm(form) {
  const picker = form?.querySelector("[data-map-picker]");
  if (picker) updateMapPicker(picker);
}

function rememberListingLocation(form) {
  if (form !== $("#listingForm") || form.dataset.saving === "true" || form.closest("[hidden]")) return;
  form.dataset.contentDirty = "true";
  saveListingDraft();
}

function setMapCoordinates(picker, latitude, longitude, messageKey = "") {
  const form = picker.closest("form");
  if (!form) return;
  window.clearTimeout(mapGeocodeTimers.get(picker));
  mapGeocodeControllers.get(picker)?.abort();
  formField(form, "latitude").value = Number(latitude).toFixed(6);
  formField(form, "longitude").value = Number(longitude).toFixed(6);
  if (form.matches("#externalPropertyForm")) {
    form.dataset.dirty = "true";
    delete form.dataset.developmentPrecision;
  }
  else rememberListingLocation(form);
  updateMapPicker(picker);
  const message = form.querySelector(".form-message");
  if (message && messageKey) setFormMessage(message, t(messageKey));
}

function resetMapPickerForForm(form) {
  const picker = form?.querySelector("[data-map-picker]");
  if (!picker) return;
  window.clearTimeout(mapGeocodeTimers.get(picker));
  mapGeocodeControllers.get(picker)?.abort();
  mapGeocodeTimers.delete(picker);
  mapGeocodeControllers.delete(picker);
  window.clearTimeout(mapSuggestionTimers.get(picker));
  mapSuggestionControllers.get(picker)?.abort();
  mapSuggestionTimers.delete(picker);
  mapSuggestionControllers.delete(picker);
  hideMapAddressSuggestions(picker);
  if (formField(form, "latitude")) formField(form, "latitude").value = "";
  if (formField(form, "longitude")) formField(form, "longitude").value = "";
  if (formField(form, "mapPlace")) formField(form, "mapPlace").value = "";
  updateMapPicker(picker);
  setMapStatus(picker, t("mapPickerHelp"));
}

async function initializeGoogleMaps() {
  if (!state.config.googleMapsApiKey || window.google?.maps) return;
  await scriptOnce(
    `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(state.config.googleMapsApiKey)}`,
    "googleMapsScript"
  );
}

async function initializeLeaflet() {
  await window.PccCatalogMap.loadLeaflet(document);
}

async function enhanceLeafletMapPicker(picker) {
  await initializeLeaflet();
  if (!window.L || googleMapInstances.has(picker)) return;
  const form = picker.closest("form");
  const latitude = Number(formField(form, "latitude")?.value || 21.1619);
  const longitude = Number(formField(form, "longitude")?.value || -86.8515);
  const canvas = picker.querySelector("[data-map-canvas]");
  if (!canvas) return;
  canvas.hidden = false;
  picker.classList.add("is-loading-map");
  const map = L.map(canvas, { zoomControl: true, attributionControl: true }).setView([latitude, longitude], 13);
  const tileSources = [
    {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      options: {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    },
    {
      url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      options: {
        subdomains: "abcd",
        maxZoom: 20,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
      },
    },
  ];
  let tileLayer = null;
  let tileSourceIndex = 0;
  let tileErrors = 0;
  let tilesReady = false;
  let switchingTiles = false;
  let mapFallbackTimer = null;

  const revealInteractiveMap = () => {
    if (tilesReady) return;
    tilesReady = true;
    window.clearTimeout(mapFallbackTimer);
    canvas.hidden = false;
    picker.classList.remove("is-loading-map", "map-load-failed");
    picker.classList.add("has-interactive-map");
    window.requestAnimationFrame(() => map.invalidateSize({ animate: false }));
  };

  const showEmbeddedFallback = () => {
    if (tilesReady) return;
    picker.classList.remove("is-loading-map", "has-interactive-map");
    picker.classList.add("map-load-failed");
    canvas.hidden = true;
    const help = picker.querySelector(".map-help");
    if (help) help.textContent = t("mapLoadUnavailable");
  };

  const addTileLayer = () => {
    const source = tileSources[tileSourceIndex];
    tileErrors = 0;
    switchingTiles = false;
    if (tileLayer) map.removeLayer(tileLayer);
    tileLayer = L.tileLayer(source.url, source.options)
      .on("tileload", revealInteractiveMap)
      .on("tileerror", () => {
        tileErrors += 1;
        if (tileErrors < 3 || switchingTiles) return;
        if (tileSourceIndex < tileSources.length - 1) {
          switchingTiles = true;
          tileSourceIndex += 1;
          addTileLayer();
        } else if (tileErrors >= 6) {
          showEmbeddedFallback();
        }
      })
      .addTo(map);
  };
  addTileLayer();
  window.PccCatalogMap?.installSatelliteControl?.(L,map,()=>tileLayer,(es,en)=>state.lang==="en" ? en : es);
  const icon = L.divIcon({
    className: "draggable-map-pin",
    html: '<span aria-hidden="true"></span>',
    iconSize: [30, 40],
    iconAnchor: [15, 38],
  });
  const marker = L.marker([latitude, longitude], { draggable: true, icon }).addTo(map);
  const update = (latlng) => {
    setMapCoordinates(picker, latlng.lat, latlng.lng, "locationDetected");
    void reverseGeocodeMapPosition(picker, latlng.lat, latlng.lng);
  };
  marker.on("dragend", (event) => update(event.target.getLatLng()));
  map.on("click", (event) => {
    marker.setLatLng(event.latlng);
    update(event.latlng);
  });
  const resizeMap = () => {
    if (!canvas.hidden && canvas.offsetWidth > 0 && canvas.offsetHeight > 0) {
      map.invalidateSize({ animate: false });
    }
  };
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resizeMap) : null;
  resizeObserver?.observe(canvas);
  googleMapInstances.set(picker, { type: "leaflet", map, marker, resizeObserver });
  marker.setOpacity(1);
  window.requestAnimationFrame(() => window.requestAnimationFrame(resizeMap));
  window.setTimeout(resizeMap, 250);
  window.setTimeout(resizeMap, 900);
  mapFallbackTimer = window.setTimeout(showEmbeddedFallback, 12000);
}

async function enhanceMapPicker(picker) {
  if (googleMapInstances.has(picker)) return;
  if (!state.config.googleMapsApiKey || !canOpenAdminMap()) {
    await enhanceLeafletMapPicker(picker);
    return;
  }
  await initializeGoogleMaps();
  if (!window.google?.maps) return;
  const form = picker.closest("form");
  const latitude = Number(formField(form, "latitude")?.value || 21.1619);
  const longitude = Number(formField(form, "longitude")?.value || -86.8515);
  const center = { lat: latitude, lng: longitude };
  const canvas = document.createElement("div");
  canvas.className = "google-map-canvas";
  picker.querySelector("[data-map-frame]")?.before(canvas);
  const map = new google.maps.Map(canvas, {
    center,
    zoom: 13,
    mapTypeControl: true,
    streetViewControl: false,
    fullscreenControl: false,
  });
  const marker = new google.maps.Marker({ map, position: center, draggable: true });
  const updateFromLatLng = (latLng) => {
    marker.setPosition(latLng);
    setMapCoordinates(picker, latLng.lat(), latLng.lng());
    void reverseGeocodeMapPosition(picker, latLng.lat(), latLng.lng());
  };
  map.addListener("click", (event) => {
    updateFromLatLng(event.latLng);
  });
  marker.addListener("dragend", (event) => updateFromLatLng(event.latLng));
  googleMapInstances.set(picker, { type: "google", map, marker });
  marker.setVisible(true);
  picker.classList.add("has-google-map");
}

function bindMapPickers() {
  $$("[data-map-picker]").forEach((picker) => {
    if (picker.closest("#guestSaleModal[hidden]")) return;
    if (picker.closest("[data-guest-optional-map]:not([open])")) return;
    if (!picker.querySelector("[data-map-search]")) {
      const search = document.createElement("div");
      search.className = "map-location-search";
      const searchId = picker.closest("form").getAttribute("id") + "-map-search";
      search.innerHTML = `
        <div class="map-search-field">
          <label for="${searchId}" data-i18n="mapSearchLabel">${escapeHtml(t("mapSearchLabel"))}</label>
          <div class="search-input-with-icon">
            <i data-lucide="search"></i>
            <input id="${searchId}" data-map-search type="search" role="combobox" aria-controls="${searchId}-options" aria-autocomplete="list" aria-expanded="false" autocomplete="off" placeholder="${escapeHtml(t("mapSearchPlaceholder"))}" />
          </div>
          <div class="map-address-suggestions" id="${searchId}-options" data-map-search-suggestions role="listbox" hidden></div>
        </div>
        <button class="ghost-button" type="button" data-map-search-submit>
          <i data-lucide="map-pin"></i>
          <span data-i18n="mapSearchAction">${escapeHtml(t("mapSearchAction"))}</span>
        </button>`;
      picker.querySelector("[data-map-frame]")?.before(search);
    }
    if (picker.dataset.bound === "true") {
      updateMapPicker(picker);
      return;
    }
    picker.dataset.bound = "true";
    const form = picker.closest("form");
    ["address", "location", "state", "city", "zone", "neighborhood"].forEach((name) => {
      const field = form?.elements[name];
      const schedule = (event) => {
        if (name === "location" && formField(form, "address")?.type === "hidden") formField(form, "address").value = field.value;
        // A named "id" control masks form.id. Never geocode a partial
        // development search or overwrite the pin supplied by a selection.
        if (form.matches("#externalPropertyForm") && name!=="address") return;
        if (name==="neighborhood" && form.matches("#listingForm") &&
            (event.type==="input" || formField(form,"developmentId")?.value)) return;
        if (!picker.closest("[data-guest-optional-map]:not([open])")) scheduleMapAddressGeocode(picker);
      };
      field?.addEventListener("input", schedule);
      field?.addEventListener("change", schedule);
    });
    ["latitude", "longitude"].forEach((name) => {
      form?.elements[name]?.addEventListener("input", () => {
        window.clearTimeout(mapGeocodeTimers.get(picker));
        mapGeocodeControllers.get(picker)?.abort();
        updateMapPicker(picker);
      });
      form?.elements[name]?.addEventListener("change", () => updateMapPicker(picker));
    });
    picker.querySelector("[data-use-current-location]")?.addEventListener("click", () => {
      if (!navigator.geolocation) {
        setFormMessage(form.querySelector(".form-message"), t("locationUnavailable"), true);
        return;
      }
      const generation = form.dataset.draftGeneration;
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (generation !== form.dataset.draftGeneration || form.closest("[hidden]")) return;
          setMapCoordinates(picker, position.coords.latitude, position.coords.longitude, "locationDetected");
          void reverseGeocodeMapPosition(picker, position.coords.latitude, position.coords.longitude);
        },
        () => setFormMessage(form.querySelector(".form-message"), t("locationUnavailable"), true),
        { enableHighAccuracy: true, timeout: 9000 }
      );
    });
    picker.querySelector("[data-apply-map-pin]")?.addEventListener("click", () => {
      const input = picker.querySelector("[data-map-pin-input]");
      const point = window.PccPublicListingDetails.parsePlacePin(input.value);
      if (!point) { setMapStatus(picker, "Pega las coordenadas del pin o un enlace completo al lugar.", true); return; }
      setMapCoordinates(picker, point.latitude, point.longitude);
      if (form !== $("#listingForm")) formField(form, "latitude").dispatchEvent(new Event("input", { bubbles: true }));
      input.value = "";
      setMapStatus(picker, "Pin actualizado. Revisa su posición y la visibilidad antes de guardar.");
    });
    picker.querySelector("[data-map-pin-input]")?.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      picker.querySelector("[data-apply-map-pin]")?.click();
    });
    picker.querySelector("[data-geocode-address]")?.addEventListener("click", () => {
      window.clearTimeout(mapGeocodeTimers.get(picker));
      void geocodeMapAddress(picker);
    });
    const mapSearch = picker.querySelector("[data-map-search]");
    const suggestionContainer = picker.querySelector("[data-map-search-suggestions]");
    const submitMapSearch = () => {
      const query = String(mapSearch?.value || "").trim();
      if (query) {
        hideMapAddressSuggestions(picker);
        void geocodeMapAddress(picker, query);
      }
    };
    picker.querySelector("[data-map-search-submit]")?.addEventListener("click", submitMapSearch);
    mapSearch?.addEventListener("input", () => scheduleMapAddressSuggestions(picker));
    mapSearch?.addEventListener("focus", () => {
      if (String(mapSearch.value || "").trim().length >= 3 && !suggestionContainer?.children.length) {
        scheduleMapAddressSuggestions(picker);
      } else if (suggestionContainer?.children.length) {
        suggestionContainer.hidden = false;
        mapSearch.setAttribute("aria-expanded", "true");
      }
    });
    mapSearch?.addEventListener("blur", () => {
      window.setTimeout(() => hideMapAddressSuggestions(picker), 140);
    });
    mapSearch?.addEventListener("keydown", (event) => {
      const options = [...(suggestionContainer?.querySelectorAll(".map-address-suggestion") || [])];
      const activeIndex = options.findIndex((option) => option.classList.contains("is-active"));
      if (["ArrowDown", "ArrowUp"].includes(event.key) && options.length) {
        event.preventDefault();
        options.forEach((option) => option.classList.remove("is-active"));
        const nextIndex = event.key === "ArrowDown"
          ? (activeIndex + 1) % options.length
          : (activeIndex <= 0 ? options.length - 1 : activeIndex - 1);
        options[nextIndex].classList.add("is-active");
        options[nextIndex].scrollIntoView({ block: "nearest" });
        return;
      }
      if (event.key === "Escape") {
        hideMapAddressSuggestions(picker);
        return;
      }
      if (event.key !== "Enter") return;
      event.preventDefault();
      if (activeIndex >= 0) options[activeIndex].click();
      else if (options.length === 1) options[0].click();
      else submitMapSearch();
    });
    updateMapPicker(picker);
    void enhanceMapPicker(picker).catch(() => {
      picker.classList.remove("is-loading-map", "has-interactive-map");
      picker.classList.add("map-load-failed");
      const canvas = picker.querySelector("[data-map-canvas]");
      if (canvas) canvas.hidden = true;
      const help = picker.querySelector(".map-help");
      if (help) help.textContent = t("mapLoadUnavailable");
    });
  });
}

function bindPublicAreaMap() {
  window.PccCatalogMap?.mountListingLocationMaps(document, { request: path => api(path) });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function api(path, options = {}) {
  const { timeoutMs = 45000, body, headers = {}, retry = true, csrfRetried = false, ...fetchOptions } = options;
  const method = String(fetchOptions.method || "GET").toUpperCase();
  if (method !== "GET" && !state.csrfToken) {
    const sessionResponse = await fetch("/api/session", { credentials: "same-origin", cache: "no-store" });
    const sessionPayload = await sessionResponse.json().catch(() => ({}));
    state.csrfToken = sessionPayload.csrfToken || "";
    if (sessionPayload.user !== undefined) state.session = sessionPayload.user;
  }
  const securityHeaders = method === "GET" ? {} : { "X-CSRF-Token": state.csrfToken };
  const attempts = retry && method === "GET" ? 2 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetch(path, {
        credentials: "same-origin",
        cache: path === "/api/session" ? "no-store" : "default",
        headers: { "Content-Type": "application/json", ...securityHeaders, ...headers },
        ...fetchOptions,
        signal: controller.signal,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      window.clearTimeout(timeout);
      if (attempt + 1 < attempts) {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        continue;
      }
      if (error.name === "AbortError") {
        const timeoutError = new Error("No se recibió confirmación del servidor. La información permanece en pantalla para reintentar.");
        timeoutError.status = 504;
        throw timeoutError;
      }
      throw new Error("No fue posible conectar con el servidor. Revisa tu conexión y vuelve a intentar.", { cause: error });
    } finally {
      window.clearTimeout(timeout);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (data.code === "CSRF_INVALID" && !csrfRetried) {
        const refreshed = await api("/api/session", { retry: false });
        state.csrfToken = refreshed.csrfToken || "";
        if (state.csrfToken) return api(path, { ...options, csrfRetried: true });
      }
      if (response.status === 401 && /^\/api\/(admin|seller)\//.test(path)) {
        if ($("#listingForm")?.dataset.dirty === "true") saveListingDraft({ sync: false });
        openAuth("login");
        setFormMessage($("#loginMessage"), "Vuelve a iniciar sesión para continuar. Tu formulario sigue guardado.", true);
      }
      if (attempt + 1 < attempts && [502, 503, 504].includes(response.status)) {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        continue;
      }
      const error = new Error(data.error || "Request failed");
      error.status = response.status;
      error.code = data.code || "";
      error.retryable = data.retryable === true;
      error.requestId = data.requestId || response.headers.get("X-Request-Id") || "";
      if (error.requestId && error.status >= 500) error.message += ` · Referencia ${error.requestId}`;
      throw error;
    }
    return data;
  }
  throw new Error("No fue posible completar la solicitud.");
}

function invitationVisit() {
  if (!analyticsConsentGranted()) return null;
  const { visitorId, sessionId } = analyticsIdentity();
  const fromLink = new URLSearchParams(location.search).get("inv");
  try {
    if (/^[a-f0-9]{32}$/.test(fromLink || "")) sessionStorage.setItem("pcc.invitation",JSON.stringify({token:fromLink,sessionId}));
    const saved = JSON.parse(sessionStorage.getItem("pcc.invitation") || "null");
    return saved?.sessionId === sessionId ? { token:saved.token, visitorId, sessionId, analyticsConsent:true } : null;
  } catch { return fromLink && /^[a-f0-9]{32}$/.test(fromLink) ? {token:fromLink,visitorId,sessionId,analyticsConsent:true} : null; }
}
window.PccInvitationVisit = invitationVisit;
window.PccMountInvitationContact = function(form,countryOptions,valuesForMessage,started) {
  const details = document.createElement("details");
  details.className = "inquiry-optional invitation-callback";
  details.innerHTML = '<summary>' + visitorLeadCopy("Quiero que me contacte un asesor","Ask an advisor to contact me") + '</summary><form class="stacked-form">' +
    '<label>' + visitorLeadCopy("Nombre","Name") + '<input name="name" required autocomplete="name" maxlength="110"></label>' +
    '<label>' + visitorLeadCopy("Responder por","Reply by") + '<select name="channel"><option value="email">' + visitorLeadCopy("Correo","Email") + '</option><option value="whatsapp">WhatsApp</option></select></label>' +
    '<label>' + visitorLeadCopy("Correo","Email") + '<input type="email" name="email" autocomplete="email" required></label>' +
    '<label hidden>' + visitorLeadCopy("País del teléfono","Phone country") + '<select name="country" disabled>' + countryOptions + '</select></label>' +
    '<label hidden>WhatsApp<input type="tel" name="phone" autocomplete="tel" disabled></label>' +
    '<label><input type="checkbox" name="consent" required> ' + visitorLeadCopy("Acepto que me contacten por esta invitación.","I agree to be contacted about this invitation.") + '</label>' +
    '<button class="primary-button" type="submit">' + visitorLeadCopy("Enviar mis datos","Send my details") + '</button><p role="status"></p></form>';
  form.after(details);
  const callback = details.querySelector("form"), fields = callback.elements;
  const contactRequest = crypto.randomUUID();
  fields.name.value = form.elements.name?.value || "";
  fields.channel.onchange = () => {
    for (const name of ["email","country","phone"]) {
      const active = (name === "email") === (fields.channel.value === "email");
      fields[name].disabled = !active; fields[name].required = active; fields[name].closest("label").hidden = !active;
    }
  };
  callback.onsubmit = async event => {
    event.preventDefault();
    const status = callback.querySelector('[role="status"]'), button = callback.querySelector("button");
    if (button.disabled) return;
    const data = valuesForMessage();
    if (!data.intent) {
      form.elements.intent.reportValidity(); return;
    }
    button.disabled = true;
    try {
      await window.PccInquiryRequest("/api/inquiries", {...data, name:fields.name.value, phone:fields.phone.value,
        country:fields.country.value, email:fields.email.value, contactChannel:fields.channel.value,
        consent:fields.consent.checked, requestId:contactRequest, formStartedAt:started});
      status.textContent = visitorLeadCopy("Tu solicitud de contacto se envió.","Your contact request was sent.");
      callback.reset(); fields.channel.onchange();
    } catch(error) { status.textContent = error.message; button.disabled = false; }
  };
};
window.PccPublicSharing = {
  allowed: analyticsConsentGranted,
  canSign: () => !state.session,
  prepare: path => api("/api/invitations/prepare", {
    method:"POST", body:{path, analyticsConsent:true}, retry:false, timeoutMs:3000
  }),
  async record(ticket, channel, senderName) {
    if (!analyticsConsentGranted()) return;
    const body = {token:ticket.token, proof:ticket.proof, channel, senderName, ...analyticsIdentity(), analyticsConsent:true};
    const send = () => api("/api/invitations/activate", {method:"POST", body, keepalive:true, retry:false});
    try { await send(); }
    catch (error) {
      if (analyticsConsentGranted() && (!error.status || error.status >= 500)) await send().catch(() => {});
    }
  }
};
window.PccInquiryRequest = (path, body) => api(path, { method:"POST", body:path === "/api/inquiries" ? {...body,invitationVisit:invitationVisit()} : body, keepalive:path.endsWith("/whatsapp-click") });

function safeParseImageMetadata(value) {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value || "[]") : value;
    return Array.isArray(parsed)
      ? parsed.map((item) => ({
          descriptionEs: String(item?.descriptionEs || "").slice(0, 500),
          descriptionEn: String(item?.descriptionEn || "").slice(0, 500),
        }))
      : [];
  } catch {
    return [];
  }
}

function normalizedImageMetadata(metadata, count) {
  const list = safeParseImageMetadata(metadata).slice(0, count);
  while (list.length < count) list.push({ descriptionEs: "", descriptionEn: "" });
  return list;
}

function analyticsConsentGranted() {
  try {
    return localStorage.getItem("pcc-cookie-consent") === "all";
  } catch {
    return false;
  }
}

function newTrackingId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
}

function analyticsIdentity() {
  let visitorId = "";
  let sessionId = "";
  try {
    visitorId = localStorage.getItem("pcc.analyticsVisitor") || "";
    if (!visitorId) {
      visitorId = newTrackingId("visitor");
      localStorage.setItem("pcc.analyticsVisitor", visitorId);
    }
    const now = Date.now();
    const storedSession = JSON.parse(sessionStorage.getItem("pcc.analyticsSession") || "null");
    const expired = !storedSession?.id || now - Number(storedSession.lastActivityAt || 0) > 30 * 60 * 1000;
    sessionId = expired ? newTrackingId("session") : storedSession.id;
    sessionStorage.setItem("pcc.analyticsSession", JSON.stringify({ id: sessionId, lastActivityAt: now }));
  } catch {
    visitorId = newTrackingId("visitor");
    sessionId = newTrackingId("session");
  }
  return { visitorId, sessionId };
}

function analyticsMetadata(extra = {}) {
  const { visitorId, sessionId } = analyticsIdentity();
  const params = new URLSearchParams(window.location.search);
  return {
    visitorId,
    sessionId,
    path: window.location.pathname,
    lang: state.lang,
    referrer: document.referrer || "",
    utmSource: params.get("utm_source") || "",
    utmMedium: params.get("utm_medium") || "",
    utmCampaign: params.get("utm_campaign") || "",
    ...extra,
  };
}

function trackAnalyticsEvent(eventType, property = null, extra = {}) {
  if (!analyticsConsentGranted() || state.session?.role === "admin") return Promise.resolve(null);
  return api("/api/analytics/events", {
    method: "POST",
    body: {
      analyticsConsent: true,
      eventType,
      propertyId: property?.id || "",
      metadata: analyticsMetadata({
        title: property ? localizedTitle(property) : "",
        zone: property?.zone || "",
        ...extra,
      }),
    },
  }).catch(() => null);
}

let pageVisitTracked = false;

function trackPageVisit() {
  if (pageVisitTracked || !analyticsConsentGranted() || state.session?.role === "admin") return Promise.resolve(null);
  if (document.body.dataset.page === "panel" && !state.session) return Promise.resolve(null);
  pageVisitTracked = true;
  const metadata = analyticsMetadata();
  let timezone = "";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    timezone = "";
  }
  return api("/api/analytics/visit", {
    method: "POST",
    timeoutMs: 12000,
    retry: false,
    body: {
      analyticsConsent: true,
      visitorId: metadata.visitorId,
      sessionId: metadata.sessionId,
      pageViewId: newTrackingId("page"),
      invitation: new URLSearchParams(location.search).has("inv") ? invitationVisit()?.token : undefined,
      inviteChannel: new URLSearchParams(location.search).get("via"),
      inviteProject: new URLSearchParams(location.search).get("project"),
      path: metadata.path,
      title: document.title,
      referrer: metadata.referrer,
      language: navigator.language || state.lang,
      timezone,
      utmSource: metadata.utmSource,
      utmMedium: metadata.utmMedium,
      utmCampaign: metadata.utmCampaign,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    },
  }).catch(() => {
    pageVisitTracked = false;
    return null;
  });
}

function downloadFileName(response, fallbackName) {
  const disposition = response.headers.get("content-disposition") || "";
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const plain = disposition.match(/filename="?([^";]+)"?/i)?.[1];
  try {
    return decodeURIComponent(encoded || plain || fallbackName);
  } catch {
    return plain || fallbackName;
  }
}

async function downloadFile(url, fallbackName = "archivo.pdf") {
  const response = await fetch(url, { credentials: "same-origin" });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "No se pudo descargar el archivo.");
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = downloadFileName(response, fallbackName);
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function showToast(message, type = "success") {
  const stack = $("#toastStack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = `app-toast ${type === "error" ? "error" : ""}`;
  toast.innerHTML = `<i data-lucide="${type === "error" ? "circle-alert" : "circle-check"}"></i><span>${escapeHtml(message)}</span>`;
  stack.append(toast);
  refreshIcons();
  window.setTimeout(() => toast.remove(), 4200);
}

const formProgressTimers = new WeakMap();

function beginOperation(title, detail = "") {
  const stack = $("#operationStack");
  const notice = document.createElement("div");
  notice.className = "operation-notice";
  notice.setAttribute("role", "status");
  notice.innerHTML = '<span class="operation-spinner" aria-hidden="true"></span><div><strong>' + escapeHtml(title) + '</strong><p>' + escapeHtml(detail) + '</p></div>';
  stack?.append(notice);
  return notice;
}

function setFormProgress(button, loading, label) {
  const form = button?.closest("form");
  if (!form) return;
  let indicator = form.querySelector(".form-progress[data-form-progress]");
  if (loading) {
    if (!indicator) {
      indicator = document.createElement("div");
      indicator.className = "form-progress";
      indicator.dataset.formProgress = "true";
      indicator.setAttribute("role", "status");
      indicator.setAttribute("aria-live", "polite");
      indicator.innerHTML = `
        <div class="form-progress-copy">
          <span>${escapeHtml(label)}</span>
          <strong></strong>
        </div>
        <div class="form-progress-track is-indeterminate" role="progressbar" aria-label="${escapeHtml(label)}"><span></span></div>
        <small>${state.lang === "en" ? "Do not close this window while the information is being saved." : "No cierres esta ventana mientras se guarda la información."}</small>
      `;
      button.closest(".form-actions")?.insertAdjacentElement("afterend", indicator) || form.append(indicator);
    }
    indicator.querySelector(".form-progress-copy span").textContent = label;
    return;
  }
  const timer = formProgressTimers.get(form);
  if (timer) window.clearInterval(timer);
  formProgressTimers.delete(form);
  if (!indicator) return;
  indicator.remove();
}

function updateFormProgress(button, progress, label, detail = "") {
  const form = button?.closest("form");
  const indicator = form?.querySelector(".form-progress[data-form-progress]");
  if (!indicator) return;
  const track = indicator.querySelector(".form-progress-track");
  indicator.querySelector(".form-progress-copy span").textContent = label;
  track.setAttribute("aria-label", label);
  if (detail) indicator.querySelector("small").textContent = detail;
}

function setButtonLoading(button, loading, label = "Procesando...") {
  if (!button) return;
  if (loading) {
    button.dataset.originalText = button.textContent;
    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.textContent = label;
    button.setAttribute("aria-busy", "true");
    setFormProgress(button, true, label);
    return;
  }
  button.disabled = false;
  if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
  else button.textContent = button.dataset.originalText || button.textContent;
  button.removeAttribute("aria-busy");
  setFormProgress(button, false);
  delete button.dataset.originalText;
  delete button.dataset.originalHtml;
  refreshIcons();
}

function confirmAction(message, title = "Confirmar acción", options = {}) {
  const modal = $("#confirmModal");
  if (!modal || !modal.hidden) return Promise.resolve(false);
  const origin = document.activeElement;
  $("#confirmModalTitle").textContent = title;
  $("#confirmModalMessage").textContent = message;
  let field, label;
  if (options?.inputLabel) {
    label = document.createElement("label");
    label.textContent = options.inputLabel;
    field = document.createElement("textarea");
    field.rows = 3;
    field.maxLength = 320;
    field.required = true;
    field.value = options.initialValue || "";
    label.append(field);
    $("#confirmModalMessage").after(label);
  }
  modal.hidden = false;
  document.body.classList.add("modal-open");
  return new Promise((resolve) => {
    const accept = $("#confirmModalAccept");
    const cancel = $("#confirmModalCancel");
    const finish = (result) => {
      label?.remove();
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      accept.onclick = null;
      cancel.onclick = null;
      modal.onkeydown = null;
      if (origin?.isConnected) origin.focus({ preventScroll: true });
      resolve(result);
    };
    accept.onclick = () => {
      if (field && !field.value.trim()) {
        field.value = "";
        field.reportValidity();
        return;
      }
      finish(field ? field.value.trim() : true);
    };
    cancel.onclick = () => finish(false);
    modal.onkeydown = (event) => {
      if (!["Escape", "Tab"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") finish(false);
      else {
        const controls = [field,accept,cancel].filter(Boolean);
        const index = controls.indexOf(document.activeElement);
        controls[(index+(event.shiftKey ? -1 : 1)+controls.length)%controls.length].focus();
      }
    };
    (field || cancel).focus({ preventScroll: true });
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function localizedTitle(property) {
  return state.lang === "en" ? property.titleEn || property.titleEs || property.title : property.titleEs || property.title;
}

function localizedDescription(property) {
  if (state.lang === "en") {
    return String(property.descriptionEn || "").trim()
      || "Request the full English property description and current availability.";
  }
  return property.descriptionEs || property.description || "";
}

function displayType(type) {
  const map = {
    Casa: t("typeHouses"),
    Departamento: t("typeCondos"),
    Terreno: t("typeLand"),
    Comercial: t("typeCommercial"),
    Preventa: t("typePresales"),
    Desarrollo: t("typeDevelopments"),
  };
  return map[type] || type;
}

function formatCurrencyLine(code, amount, operation = null, period = "unclassified") {
  if (!["USD", "MXN"].includes(code) || !["number", "string"].includes(typeof amount) || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return "";
  const locale = state.lang === "en" ? "en-US" : "es-MX";
  const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Number(amount));
  const periods = state.lang === "en"
    ? { month: " / month", day: " / day", year: " / year" }
    : { month: " / mes", day: " / día", year: " / año" };
  const suffix = operation === "rent" ? periods[period] || (state.lang === "en" ? " / period to be confirmed" : " / periodo por confirmar") : "";
  return `${code} ${formatted}${suffix}`;
}

function propertyPriceUnitLabel(property) {
  if (property?.priceUnit !== "sqm") return "";
  return state.lang === "en" ? " / m²" : " por m²";
}

function localizedPropertyPrice(property) {
  const internal = ["panel", "admin", "seller"].includes(document.body.dataset.page);
  const price = internal ? window.PccInventory?.priceOf(property) : window.PccInventory?.publicPriceOf(property, state.config?.currencyExchange);
  return price && price.amount !== null && ["USD", "MXN"].includes(price.currency) && ["total", "sqm"].includes(price.basis)
    ? [price.currency, price.amount]
    : null;
}

function formatPriceLines(property) {
  if (!["panel", "admin", "seller"].includes(document.body.dataset.page)) {
    return [window.PccInventory?.publicPriceText(property, state.config?.currencyExchange, state.lang, { includeRateDate: true }) || (state.lang === "en" ? "USD price to be confirmed" : "Precio en USD por confirmar")];
  }
  const selected = localizedPropertyPrice(property);
  if (!selected) return [];
  const price = window.PccInventory.priceOf(property);
  return [`${formatCurrencyLine(selected[0], selected[1], price.operation, price.period)}${propertyPriceUnitLabel({ priceUnit: price.basis })}`];
}

function formatPriceSummary(property) {
  const lines = formatPriceLines(property);
  if (lines.length) return lines.join(" / ");
  const onRequest = (property.catalogData || property.catalog_data)?.priceOnRequest === true;
  return state.lang === "en" ? onRequest ? "Price on request" : "Price to be confirmed" : onRequest ? "Consultar precio" : "Precio por confirmar";
}

function selectedPrice(property) {
  return localizedPropertyPrice(property);
}

function comparablePrice(property) {
  return localizedPropertyPrice(property)?.[1] ?? null;
}

function truncateText(text, maxLength = 145) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trim()}...`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "es-MX", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(date);
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "es-MX", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function countBy(items, key) {
  return items.reduce((counts, item) => {
    const value = item[key] || "N/A";
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

function formatUsd(value) {
  return `USD ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Number(value || 0))}`;
}

function resetFilters() {
  state.filters = { text: "", type: "", zone: "", operation: "", featured: false };
  state.guided = { budget: 0, beds: 0 };
  state.intelligentSearch = { active: false, ids: [], interpreted: null, exactMatch: true, message: "" };
  const intelligentStatus = $("#intelligentSearchStatus");
  if (intelligentStatus) intelligentStatus.hidden = true;
  const searchInput = $("#searchInput");
  if (searchInput) searchInput.value = "";
  const keywordSearch = $("#propertyKeywordSearch");
  if (keywordSearch) keywordSearch.value = "";
  syncFilterControls();
}

function syncFilterControls() {
  const type = $("#filterType");
  const zone = $("#filterZone");
  const operation = $("#filterOperation");
  if (type) type.value = state.filters.type || "";
  if (zone) zone.value = state.filters.zone || "";
  if (operation) operation.value = state.filters.operation || "";
  const keywordSearch = $("#propertyKeywordSearch");
  if (keywordSearch && keywordSearch.value !== (state.filters.text || "")) keywordSearch.value = state.filters.text || "";
}

function applyKeywordFilter(value) {
  state.filters.text = String(value || "").trim();
  state.intelligentSearch = { active: false, ids: [], interpreted: null, exactMatch: true, message: "" };
  const intelligentStatus = $("#intelligentSearchStatus");
  if (intelligentStatus) intelligentStatus.hidden = true;
  renderProperties();
}

function filterServerRenderedCategory() {
  const input = $("#categoryKeywordSearch");
  if (!input) return;
  const query = normalizeSearchText(input.value);
  const cards = $$("[data-category-property]");
  let count = 0;
  cards.forEach((card) => {
    const matches = !query || normalizeSearchText(card.dataset.categorySearch || "").includes(query);
    card.hidden = !matches;
    if (matches) count += 1;
  });
  const status = $("#categorySearchStatus");
  const countLabel = state.lang === "en"
    ? `${count} available ${count === 1 ? "listing" : "listings"}`
    : `${count} ${count === 1 ? "propiedad disponible" : "propiedades disponibles"}`;
  if (status) status.textContent = countLabel;
  const heading = $("#categoryInventoryCount");
  if (heading) heading.textContent = countLabel;
  const empty = $("#categorySearchEmpty");
  if (empty) empty.hidden = count > 0;
}

function activeFilterLabels() {
  const labels = [];
  if (state.filters.featured) labels.push(t("navFeatured"));
  if (state.filters.operation) labels.push(state.filters.operation === "rent" ? t("rent") : t("sale"));
  if (state.filters.type) labels.push(displayType(state.filters.type));
  if (state.filters.zone) labels.push(state.filters.zone);
  if (state.filters.text) labels.push(`"${state.filters.text}"`);
  return labels;
}

function updateActiveFilterSummary() {
  const summary = $("#activeFilterSummary");
  if (!summary) return;
  const labels = activeFilterLabels();
  summary.textContent = labels.length ? `${t("activeFilters")}: ${labels.join(" · ")}` : "";
}

function hasCategoryFilter() {
  return Boolean(state.filters.type || state.filters.zone || state.filters.operation || state.filters.featured);
}

function categoryTitle() {
  if (state.filters.featured) return t("featuredProperties");
  if (state.filters.type === "Casa") return state.lang === "en" ? "Homes" : "Casas";
  if (state.filters.type === "Departamento") return state.lang === "en" ? "Condos" : "Departamentos";
  if (state.filters.type === "Terreno") return state.lang === "en" ? "Land" : "Terrenos";
  if (state.filters.type === "Comercial") return state.lang === "en" ? "Commercial properties" : "Propiedades comerciales";
  if (state.filters.type === "Preventa") return state.lang === "en" ? "Presales" : "Preventas";
  if (state.filters.type === "Desarrollo") return state.lang === "en" ? "Gated communities" : "Desarrollos";
  if (state.filters.operation === "rent") return state.lang === "en" ? "Rentals" : "Propiedades en renta";
  if (state.filters.operation === "sale") return state.lang === "en" ? "Properties for sale" : "Propiedades en venta";
  if (state.filters.zone) return state.lang === "en" ? `Properties in ${state.filters.zone}` : `Propiedades en ${state.filters.zone}`;
  return t("allProperties");
}

function categoryIntro() {
  if (state.filters.operation === "rent") {
    return state.lang === "en"
      ? "Review condos and homes for rent in Puerto Cancun, the Hotel Zone, Riviera Maya, and Playa Mujeres."
      : "Revisa departamentos y casas en renta en Puerto Cancún, Zona Hotelera, Riviera Maya y Playa Mujeres.";
  }
  if (state.filters.type === "Preventa") {
    return state.lang === "en"
      ? "Presale developments with payment plans and delivery information."
      : "Consulta los planes de pago y las fechas de entrega de los desarrollos en preventa.";
  }
  if (state.filters.type) {
    return state.lang === "en"
      ? `Available ${displayType(state.filters.type).toLowerCase()} with current prices, zone details, images, and direct contact.`
      : "Consulta el precio, la superficie y las fotos de cada inmueble, o contacta a un asesor.";
  }
  if (state.filters.zone) {
    return state.lang === "en"
      ? `Explore selected inventory in ${state.filters.zone}, including sale and rental opportunities.`
      : `Explora inventario seleccionado en ${state.filters.zone}, incluyendo oportunidades en venta y renta.`;
  }
  if (state.filters.featured) {
    return state.lang === "en"
      ? "Selected listings from the current inventory. Review each property's location, views and details."
      : "Propiedades destacadas por su ubicación, sus vistas o sus características.";
  }
  return "";
}

function renderCategoryPage() {
  const section = $("#categoryPage");
  if (!section) return;
  if (!hasCategoryFilter()) {
    section.hidden = true;
    return;
  }
  $("#categoryBreadcrumb").textContent = state.lang === "en" ? "Home / Properties" : "Home / Propiedades";
  $("#categoryTitle").textContent = categoryTitle();
  $("#categoryIntro").textContent = categoryIntro();
  section.hidden = false;
}

function propertyMatches(property, parsed = null, guided = null) {
  const contract = window.PccInventory;
  if (!contract) return false;
  if (!parsed) {
    const filters = state.filters;
    const location = !filters.location && !filters.locations?.length ? contract.locationId(filters.zone) : "";
    parsed = contract.parseQuery({
      ...filters, entity: filters.entity || (filters.type === "Desarrollo" ? "developments" : "properties"),
      ...(location ? { location, zone: "" } : {}),
    });
  }
  if (!guided) {
    const budget = state.guided.budget;
    const hasBudget = budget !== undefined && budget !== null && budget !== "" && budget !== 0;
    guided = contract.parseQuery({
      entity: parsed.query.entity, operation: hasBudget ? parsed.query.operation : "",
      currency: hasBudget ? "USD" : "", priceMode: hasBudget ? "public-usd" : "", max: hasBudget ? budget : null,
      priceBasis: parsed.query.priceBasis, priceBasisExplicit: parsed.query.priceBasisExplicit,
      rentPeriod: hasBudget ? parsed.query.rentPeriod : "", beds: state.guided.beds === 0 ? null : state.guided.beds,
    });
  }
  const pricing = { exchangeRate: state.config?.currencyExchange };
  if (parsed.errors.length || guided.errors.length || !contract.matches(property, parsed.query, pricing) || !contract.matches(property, guided.query, pricing)) return false;
  if (state.intelligentSearch.active && !state.intelligentSearch.ids.includes(property.id)) return false;
  return true;
}

function sortedProperties(properties) {
  const sort = $("#sortSelect")?.value || "high";
  const sorted = [...properties];
  if (["high", "low"].includes(sort)) sorted.sort((a, b) => {
    const left = comparablePrice(a), right = comparablePrice(b);
    if (left === null || right === null) return Number(left === null) - Number(right === null);
    const group = property => { const price = window.PccInventory.priceOf(property); return [price.operation, price.basis, price.period].join("|"); };
    return group(a).localeCompare(group(b)) || (left - right) * (sort === "high" ? -1 : 1);
  });
  if (sort === "new") sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return sorted;
}

function restoreCatalogBackLink() {
  if (window.PccPublicListingDetails?.bindSheetReturn?.()) return;
  const back = document.querySelector("[data-return-catalog]");
  if (!back || !document.referrer) return;
  const previous = new URL(document.referrer);
  if (previous.origin !== location.origin) return;
  const path = previous.pathname.replace(/\/$/, "");
  const isCatalog = /^(?:\/en\/properties|\/propiedades)(?:\/|$)/.test(path)
    && (Object.hasOwn(localizedRoutes, path) || Object.values(localizedRoutes).includes(path));
  if (!isCatalog && !["/en/cancun-presales","/preventas-cancun","/en/cancun-areas","/zonas-cancun"].includes(path)) return;
  back.href = previous.pathname + previous.search + previous.hash;
  back.dataset.routeBase = localizedRoute(back.getAttribute("href"), "es");
  back.textContent = state.lang === "en" ? "← Back to results" : "← Volver a los resultados";
}

function bindHomeSuggestions() {
  const input = document.getElementById("searchInput");
  const list = document.getElementById("homeSearchSuggestions");
  if (document.body.dataset.page !== "home" || !input || !list) return;
  let awaitingInventory = false;
  const close = () => { awaitingInventory = false; list.hidden = true; input.setAttribute("aria-expanded", "false"); };
  const suggest = () => {
    const contract = window.PccInventory;
    if (!contract) return;
    const term = contract.fold(input.value.trim());
    if (term.length < 2) return close();
    awaitingInventory = state.publicInventoryStatus === "loading";
    const en = state.lang === "en";
    const base = en ? "/en/properties" : "/propiedades";
    const areas = (state.portalDirectory?.areas || []).map(area => ({
      label: en ? area.nameEn || area.nameEs : area.nameEs, kind: en ? "Zone" : "Zona",
      href: base + "?location=" + encodeURIComponent(area.id), words: [area.nameEs,area.nameEn],
    }));
    const items = state.properties.filter(contract.isPublic).map(item => ({
      label: localizedTitle(item), kind: contract.entityOf(item) === "developments" ? (en ? "Gated community" : "Desarrollo") : (en ? "Property" : "Propiedad"),
      href: base + "/" + encodeURIComponent(item.slug || item.id), words: [item.titleEs,item.titleEn,item.mls],
    }));
    const byKind = new Map();
    for (const option of [...areas, ...items]) {
      if (!option.words.some(word => word && contract.fold(word).includes(term))) continue;
      const group = byKind.get(option.kind) || [];
      if (group.length < 3) group.push(option);
      byKind.set(option.kind, group);
    }
    const results = [...byKind.values()].flat();
    list.replaceChildren(...results.map(option => {
      const link = document.createElement("a");
      const kind = document.createElement("small");
      kind.textContent = option.kind;
      link.href = option.href; link.append(kind, document.createTextNode(option.label));
      return link;
    }));
    list.hidden = !results.length;
    input.setAttribute("aria-expanded", String(Boolean(results.length)));
  };
  input.setAttribute("aria-controls", list.id);
  input.addEventListener("input", suggest);
  input.addEventListener("focus", suggest);
  document.addEventListener("pcc:inventory-ready", () => {
    if (awaitingInventory && document.activeElement === input) suggest();
  });
  document.addEventListener("pointerdown", event => { if (!input.closest("form")?.contains(event.target)) close(); });
  input.closest("form")?.addEventListener("focusout", event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); });
  input.closest("form")?.addEventListener("keydown", event => {
    if (event.key === "Escape") { close(); input.focus(); close(); return; }
    if (list.hidden || !["ArrowDown","ArrowUp"].includes(event.key)) return;
    const links = Array.from(list.querySelectorAll("a"));
    const next = links.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
    event.preventDefault();
    if (next < 0) input.focus(); else links[Math.min(next,links.length-1)]?.focus();
  });
}

function updateHomeEditorialImages() {
  if (document.body.dataset.page !== "home" || state.publicInventoryStatus !== "ready") return;
  const areas = state.portalDirectory?.areas || window.PccInventory.LOCATIONS;
  const covers = window.PccPublicListingDetails.homeEditorialCovers(state.properties, areas, state.lang);
  document.querySelectorAll("img[data-home-cover]").forEach(image => {
    const card = image.closest(".zone-card, .type-tile, .presale-feature");
    if (!card || card.dataset.editorialCover) return;
    const cover = covers.get(image.dataset.homeCover);
    const sameSource = cover && image.getAttribute("src") === cover.src;
    const failed = sameSource && image.complete && image.naturalWidth === 0;
    image.hidden = !cover || Boolean(failed);
    card.classList.toggle("has-home-cover", !image.hidden);
    image.removeAttribute("srcset");
    delete image.dataset.fallbackApplied;
    if (cover) {
      if (!sameSource) image.src = cover.src;
      image.alt = cover.alt;
    } else {
      image.removeAttribute("src");
      image.alt = "";
    }
  });
}

function renderPublicInventoryStatus(grid) {
  const pending = state.publicInventoryStatus === "loading";
  grid.setAttribute("aria-busy", String(pending));
  if (state.properties.length || !["loading", "error"].includes(state.publicInventoryStatus)) return false;
  const message = pending
    ? state.lang === "en" ? "Loading available properties..." : "Cargando propiedades disponibles..."
    : state.lang === "en" ? "The inventory could not be loaded. Please try again." : "No se pudo cargar el inventario. Intenta nuevamente.";
  grid.innerHTML = `<div class="inventory-status" role="status"><i data-lucide="${pending ? "loader-circle" : "wifi-off"}" aria-hidden="true"></i><p>${escapeHtml(message)}</p>${pending ? "" : `<button class="outline-button" type="button" data-retry-inventory>${state.lang === "en" ? "Try again" : "Volver a intentar"}</button>`}</div>`;
  if ($("#resultCount")) $("#resultCount").textContent = "";
  if ($("#homeCatalogCta")) $("#homeCatalogCta").hidden = true;
  refreshIcons();
  return true;
}

async function retryPublicInventory() {
  if (state.publicInventoryStatus === "loading") return;
  state.publicInventoryStatus = "loading";
  renderProperties();
  try {
    const data = await api("/api/properties");
    state.properties = data.properties || [];
    state.portalDirectory = data.directory || state.portalDirectory;
    state.publicInventoryStatus = "ready";
    document.dispatchEvent(new Event("pcc:inventory-ready"));
  } catch {
    state.publicInventoryStatus = "error";
  }
  mountPublicComparison(state.properties);
  renderProperties();
}

function renderProperties() {
  const grid = $("#propertyGrid");
  if (!grid) return;
  const isHome = document.body.dataset.page === "home";
  const section = $("#properties");
  if (section) section.hidden = isHome;
  if (isHome) {
    grid.innerHTML = "";
    if ($("#homeCatalogCta")) $("#homeCatalogCta").hidden = true;
    updateHomeEditorialImages();
    refreshIcons();
    return;
  }
  syncFilterControls();
  updateActiveFilterSummary();
  renderCategoryPage();
  const contract = window.PccInventory;
  if (!contract) {
    grid.innerHTML = `<p class="inventory-status" role="alert">${state.lang === "en" ? "Inventory search is unavailable. Reload the page to retry." : "La búsqueda de inventario no está disponible. Recarga la página para reintentar."}</p>`;
    $("#resultCount").textContent = "";
    if ($("#homeCatalogCta")) $("#homeCatalogCta").hidden = true;
    return;
  }
  const filters = state.filters;
  const location = !filters.location && !filters.locations?.length ? contract.locationId(filters.zone) : "";
  const selectedSort = $("#sortSelect")?.value || filters.sort || "high";
  const parsed = contract.parseQuery({
    ...filters, entity: filters.entity || (filters.type === "Desarrollo" ? "developments" : "properties"),
    ...(location ? { location, zone: "" } : {}),
    sort: ({ high: "price-desc", low: "price-asc", new: "recent" })[selectedSort] || selectedSort,
  });
  const budget = state.guided.budget;
  const hasBudget = budget !== undefined && budget !== null && budget !== "" && budget !== 0;
  const guided = contract.parseQuery({
    entity: parsed.query.entity, operation: hasBudget ? parsed.query.operation : "",
    currency: hasBudget ? "USD" : "", priceMode: hasBudget ? "public-usd" : "", max: hasBudget ? budget : null,
    priceBasis: parsed.query.priceBasis, priceBasisExplicit: parsed.query.priceBasisExplicit,
    rentPeriod: hasBudget ? parsed.query.rentPeriod : "", beds: state.guided.beds === 0 ? null : state.guided.beds,
  });
  const errors = [...new Set([...parsed.errors, ...guided.errors])];
  const properties = errors.length ? [] : contract.queryInventory(
    state.properties.filter((property) => propertyMatches(property, parsed, guided)), parsed.query,
    { publicPricing: true, exchangeRate: state.config?.currencyExchange }
  ).all;
  const propertyToolbar = $(".properties-section .property-toolbar");
  const propertyAlert = $("#propertyAlertForm");
  if (propertyToolbar) propertyToolbar.hidden = false;
  if (propertyAlert) propertyAlert.hidden = false;
  const propertiesTitle = $("#propertiesTitle");
  const catalogCta = $("#homeCatalogCta");
  if (propertiesTitle) propertiesTitle.textContent = t("allProperties");
  $("#resultCount").textContent = `${properties.length} ${t("resultText")}`;
  if (catalogCta) catalogCta.hidden = true;

  if (renderPublicInventoryStatus(grid)) return;
  if (errors.length) {
    grid.innerHTML = `<p class="inventory-status" role="alert">${escapeHtml(errors.join(". "))}</p>`;
    $("#resultCount").textContent = "";
    if (catalogCta) catalogCta.hidden = true;
    refreshIcons();
    return;
  }
  if (!properties.length) {
    grid.innerHTML = `<p class="empty-state">${escapeHtml(t("noResults"))}</p>`;
    refreshIcons();
    return;
  }

  grid.innerHTML = properties
    .map((property) => {
      const createdDays = (Date.now() - Date.parse(property.createdAt)) / 86400000;
      const badges = [...(property.badges || [])].filter((badge) => !["premium", "verified"].includes(badge) && (badge !== "new" || (createdDays >= 0 && createdDays <= 30)));
      if (property.operation === "rent") badges.unshift("rent");
      const badgeHtml = badges
        .map((badge) => {
          const label = badge === "rent" ? t("typeRentals") : t(badge);
          return `<span class="badge ${badge === "reduced" ? "gold" : ""}">${escapeHtml(label)}</span>`;
        })
        .join("");
      const meta = [
        property.beds ? `${property.beds} ${t("bedShort")}` : "",
        property.baths ? `${property.baths} ${t("bathShort")}` : "",
        property.area
          ? `${new Intl.NumberFormat(state.lang === "en" ? "en-US" : "es-MX").format(property.area)} ${t("sqmBuild")}`
          : "",
        property.lot
          ? `${new Intl.NumberFormat(state.lang === "en" ? "en-US" : "es-MX").format(property.lot)} ${t("sqmLot")}`
          : "",
        property.type ? displayType(property.type) : "",
        property.mls ? `${t("mls")} ${property.mls}` : "",
      ].filter(Boolean);
      const propertyUrl = state.lang === "en" ? property.urlEn : property.urlEs;
      const cover = primaryImage(property);
      const thumbnail = optimizedMediaUrl(cover, 640);
      const images = Array.isArray(property.images) ? property.images : [];
      const alternatives = [cover, ...images.filter(src => src && src !== cover).slice(0, 3).map(src => optimizedMediaUrl(src, 640))]
        .filter(src => src && src !== thumbnail);
      const descriptionSummary = truncateText(localizedDescription(property), 190);
      const isFavorite = state.favorites.includes(property.id);
      const isCompared = state.compare.includes(property.id);
      const favoriteLabel = isFavorite ? t("removeFavorite") : t("saveFavorite");
      const compareLabel = isCompared ? t("removeComparison") : t("addComparison");

      return `
        <article class="property-card" id="property-${escapeHtml(property.id)}">
          <div class="property-image">
            <a href="${escapeHtml(propertyUrl || `/propiedades/${property.slug || property.id}`)}" aria-label="${escapeHtml(localizedTitle(property))}"><img src="${escapeHtml(thumbnail)}" data-photo-alternatives="${escapeHtml(JSON.stringify(alternatives))}" alt="${escapeHtml(localizedTitle(property))}" width="640" height="420" loading="lazy" decoding="async" /></a>
            <div class="badge-row">${badgeHtml}</div>
            <div class="property-save-actions">
              <button class="${isFavorite ? "active" : ""}" type="button" data-favorite="${escapeHtml(property.id)}" title="${escapeHtml(favoriteLabel)}" aria-label="${escapeHtml(favoriteLabel)}"><i data-lucide="heart"></i></button>
            </div>
          </div>
          <div class="property-body">
            <p class="property-price">${escapeHtml(formatPriceSummary(property))}</p>
            <h3 class="property-title">${escapeHtml(localizedTitle(property))}</h3>
            <p class="property-location">${escapeHtml(window.PccPublicListingDetails?.resolvePublicLocation(property, { lang: state.lang, directory: state.portalDirectory || {} }).compact || displayLocation(property))}</p>
            <p class="property-meta">${escapeHtml(meta.join(" • "))}</p>
            <p class="property-description">${escapeHtml(descriptionSummary)}</p>
            <div class="property-actions">
              <a class="mini-button primary" href="${escapeHtml(propertyUrl || `/propiedades/${property.slug || property.id}`)}">${escapeHtml(state.lang === "en" ? "View property" : "Ver propiedad")}</a>
              <button class="mini-button" type="button" data-detail="${escapeHtml(property.id)}"><i data-lucide="search"></i><span>${escapeHtml(state.lang === "en" ? "Quick view" : "Vista rápida")}</span></button>
              <button class="mini-button" type="button" hidden data-compare-id="${escapeHtml(property.id)}" aria-pressed="${isCompared}" aria-label="${escapeHtml(compareLabel)}"><i data-lucide="git-compare-arrows" aria-hidden="true"></i><span>${state.lang === "en" ? "Compare" : "Comparar"}</span></button>
              <button class="mini-button" type="button" data-tour="${escapeHtml(property.id)}"><i data-lucide="calendar-days"></i><span>${escapeHtml(state.lang === "en" ? "Request a tour" : "Solicitar visita")}</span></button>
              <button class="mini-button whatsapp-card-button" type="button" data-contact="${escapeHtml(property.id)}"><i data-lucide="message-circle"></i><span>${escapeHtml(t("contactWhatsApp"))}</span></button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
  renderCompareTray();
  refreshIcons();
  updatePropertyJsonLd();
}

async function toggleFavorite(id) {
  const wasSaved = state.favorites.includes(id);
  const property = state.properties.find((item) => item.id === id);
  state.favorites = wasSaved
    ? state.favorites.filter((item) => item !== id)
    : [...state.favorites, id];
  localStorage.setItem(keys.favorites, JSON.stringify(state.favorites));
  renderProperties();
  void trackAnalyticsEvent(wasSaved ? "favorite_removed" : "favorite_added", property);
  if (state.session?.role !== "seller") {
    showToast(state.lang === "en"
      ? (wasSaved ? "Property removed from favorites." : "Favorite saved on this device. Sign in to keep it in your account.")
      : (wasSaved ? "Propiedad eliminada de favoritos." : "Favorito guardado en este dispositivo. Inicia sesión para conservarlo en tu cuenta."));
    return;
  }
  try {
    await api(`/api/seller/favorites/${encodeURIComponent(id)}`, { method: wasSaved ? "DELETE" : "PUT" });
    state.favoriteProperties = wasSaved
      ? state.favoriteProperties.filter((item) => item.id !== id)
      : property && !state.favoriteProperties.some((item) => item.id === id)
        ? [property, ...state.favoriteProperties]
        : state.favoriteProperties;
    renderSellerFavorites();
    showToast(state.lang === "en"
      ? (wasSaved ? "Property removed from your account." : "Property saved to your account.")
      : (wasSaved ? "Propiedad eliminada de tu cuenta." : "Propiedad guardada en tu cuenta."));
  } catch (error) {
    state.favorites = wasSaved
      ? [...state.favorites, id]
      : state.favorites.filter((item) => item !== id);
    localStorage.setItem(keys.favorites, JSON.stringify(state.favorites));
    renderProperties();
    showToast(error.message, "error");
  }
}

function toggleCompare(id) {
  if (window.pccComparison) { window.pccComparison.toggle(id); return; }
  if (state.compare.includes(id)) {
    state.compare = state.compare.filter((item) => item !== id);
  } else {
    if (state.compare.length >= 4) {
      showToast("Puedes comparar hasta cuatro propiedades.", "error");
      return;
    }
    state.compare.push(id);
  }
  localStorage.setItem(keys.compare, JSON.stringify(state.compare));
  renderProperties();
}

function renderCompareTray() {
  const tray = $("#compareTray");
  if (window.pccComparison) {
    if (tray) tray.hidden = true;
    window.pccComparison.syncControls();
    window.pccComparison.refreshFavorites();
    return;
  }
  if (!tray) return;
  if (!new URLSearchParams(window.location.search).has("compare")) { tray.hidden = true; return; }
  const properties = state.compare
    .map((id) => state.properties.find((property) => property.id === id))
    .filter(Boolean);
  tray.hidden = properties.length === 0;
  $("#compareCount").textContent = `${properties.length} ${properties.length === 1 ? "propiedad" : "propiedades"}`;
  $("#compareItems").innerHTML = properties
    .map(
      (property) => `
        <button type="button" data-compare="${escapeHtml(property.id)}" title="Quitar">
          <img src="${escapeHtml(primaryImage(property))}" alt="" />
          <span>${escapeHtml(property.titleEs)}</span>
          <i data-lucide="x"></i>
        </button>
      `
    )
    .join("");
}

function openCompareModal() {
  if (window.pccComparison) { window.pccComparison.open(); return; }
  const properties = state.compare
    .map((id) => state.properties.find((property) => property.id === id))
    .filter(Boolean);
  if (properties.length < 2) {
    showToast("Selecciona al menos dos propiedades para comparar.", "error");
    return;
  }
  const rows = [
    ["Precio", (property) => formatPriceSummary(property)],
    ["Zona", (property) => displayLocation(property)],
    ["Tipo", (property) => property.type],
    ["Operación", (property) => (property.operation === "rent" ? "Renta" : "Venta")],
    ["Recámaras", (property) => property.beds || 0],
    ["Baños", (property) => property.baths || 0],
    ["Construcción", (property) => `${property.area || 0} m²`],
    ["MLS", (property) => property.mls || "-"],
  ];
  $("#compareContent").innerHTML = `
    <table class="data-table compare-table">
      <thead><tr><th>Característica</th>${properties.map((property) => `<th><img src="${escapeHtml(primaryImage(property))}" alt="" /><strong>${escapeHtml(property.titleEs)}</strong></th>`).join("")}</tr></thead>
      <tbody>${rows.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th>${properties.map((property) => `<td>${escapeHtml(value(property))}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  `;
  $("#compareModal").hidden = false;
  document.body.classList.add("modal-open");
}

function propertySchemaType(property) {
  if (property.type === "Casa") return "House";
  if (property.type === "Departamento") return "Apartment";
  return "Residence";
}

function updatePropertyJsonLd() {
  const existing = document.getElementById("property-jsonld");
  if (existing) existing.remove();
  if (document.body.dataset.page !== "home") return;
  const publicProperties = state.properties.filter((property) => property.isPublic !== false && ["active", "featured", undefined, null, ""].includes(property.status));
  if (!publicProperties.length) return;

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Propiedades en venta y renta en Cancun",
    itemListElement: publicProperties.slice(0, 24).map((property, index) => {
      const price = selectedPrice(property);
      const path = state.lang === "en" ? property.urlEn : property.urlEs;
      const url = `${window.location.origin}${path || `/propiedades/${encodeURIComponent(property.id)}`}`;
      const image = storedImages(property).find((source) => !String(source).startsWith("data:image"));
      return {
        "@type": "ListItem",
        position: index + 1,
        name: localizedTitle(property),
        url,
        ...(image ? { image: new URL(image, window.location.origin).href } : {}),
        ...(price ? { offers: { "@type": "Offer", price: Number(price[1]), priceCurrency: price[0] } } : {}),
      };
    }),
  };

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "property-jsonld";
  script.textContent = JSON.stringify(itemList);
  document.head.appendChild(script);
}

function renderRequestItem(request) {
  const statusClass = request.status || "pending";
  const preferred = request.preferredContact === "phone" ? t("contactPhone") : t("contactEmail");
  const price =
    request.currency === "MXN"
      ? `MXN $${new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(request.price)}`
      : `USD $${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(request.price)}`;
  return `
    <div class="request-item detailed-request">
      <div class="request-item-header">
        <div>
          <span class="status ${escapeHtml(statusClass)}">${escapeHtml(t(statusClass))}</span>
          <h3>${escapeHtml(request.title)}</h3>
        </div>
        <strong>${escapeHtml(price)}</strong>
      </div>
      ${
        storedImages(request).length
          ? `<img class="request-thumb" src="${escapeHtml(primaryImage(request))}" alt="${escapeHtml(request.title)}" loading="lazy" />`
          : ""
      }
      <div class="detail-grid compact">
        <div>
          <span>${escapeHtml(t("adminSellerContact"))}</span>
          <strong>${escapeHtml(request.sellerName || "")}</strong>
          <small>${escapeHtml(request.email || "")}</small>
          <small>${escapeHtml(request.phone || "")}</small>
        </div>
        <div>
          <span>${escapeHtml(t("adminPropertyFacts"))}</span>
          <strong>${escapeHtml(displayType(request.type))}</strong>
          <small>${escapeHtml(displayLocation(request))} · ${escapeHtml(request.beds || 0)} ${escapeHtml(t("bedShort"))} · ${escapeHtml(request.baths || 0)} ${escapeHtml(t("bathShort"))}</small>
          <small>${escapeHtml(t("preferred"))}: ${escapeHtml(preferred)}</small>
        </div>
      </div>
      <p class="request-description">${escapeHtml(request.description || "")}</p>
      ${request.adminResponse ? `<p class="request-response"><strong>${escapeHtml(t("adminRespond"))}:</strong> ${escapeHtml(request.adminResponse)}</p>` : ""}
      <p class="request-date">${escapeHtml(t("adminRequestMeta"))}: ${escapeHtml(formatDate(request.createdAt))}</p>
    </div>
  `;
}

function renderSellerRequests() {
  const list = $("#sellerRequests");
  if (!list) return;
  if (!state.requests.length) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(t("noRequests"))}</p>`;
    return;
  }
  list.innerHTML = state.requests
    .map((request) => {
      const messages = state.messages.filter(
        (message) => message.request_table === "seller_request" && message.request_id === request.id
      );
      const files = Array.isArray(request.responseFiles) ? request.responseFiles : [];
      return `
        <article class="seller-request-entry">
          ${renderRequestItem(request)}
          <div class="seller-request-next">
            <strong>${state.lang === "en" ? "Next step" : "Próximo paso"}</strong> ${escapeHtml(request.nextAction || (request.status === "missing_data" ? (state.lang === "en" ? "Complete the requested details" : "Completar los datos solicitados") : (state.lang === "en" ? "Awaiting review" : "Esperar revisión del asesor")))}
          </div>
          ${
            messages.length
              ? `<div class="message-timeline">${messages
                  .map(
                    (message) => `
                      <article class="timeline-message ${escapeHtml(message.sender_type)}">
                        <small>${escapeHtml(message.sender_name || message.sender_type)} · ${escapeHtml(formatDate(message.created_at))}</small>
                        <p>${escapeHtml(message.message)}</p>
                      </article>
                    `
                  )
                  .join("")}</div>`
              : ""
          }
          <div class="item-actions">
            <button class="mini-button" type="button" data-seller-reply="${escapeHtml(request.id)}" data-request-table="seller_request">${state.lang === "en" ? "Reply to the team" : "Responder al asesor"}</button>
            ${files
              .map((file, index) => {
                const value = String(file);
                return value.startsWith("document:")
                  ? `<a class="mini-button" href="/api/seller/documents/${encodeURIComponent(value.slice(9))}/download">${state.lang === "en" ? "Download PDF" : "Descargar PDF"} ${index + 1}</a>`
                  : `<span class="status">${state.lang === "en" ? "Attachment" : "Adjunto"} ${index + 1}: ${escapeHtml(value)}</span>`;
              })
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSellerServiceRequests() {
  const list = $("#sellerServiceRequests");
  if (!list) return;
  const requests = Array.isArray(state.serviceRequests) ? state.serviceRequests : [];
  if (!requests.length) {
    list.innerHTML = "";
    return;
  }
  list.innerHTML = `
    <div class="table-heading"><h3>Valoraciones y validaciones</h3><span>${requests.length}</span></div>
    ${requests
      .map((request) => {
        const messages = state.messages.filter(
          (message) => message.request_table === "lead_request" && message.request_id === request.id
        );
        const response = request.lastResponse
          ? `<p class="request-response"><strong>Respuesta del asesor:</strong> ${escapeHtml(request.lastResponse)}</p>`
          : `<p class="empty-state compact">Aún no hay respuesta. El equipo la tiene en revisión.</p>`;
        return `
          <article class="wide-row">
            <div class="wide-row-main">
              <span class="status ${escapeHtml(request.status || "new")}">${escapeHtml(leadStatusLabel(request.status))}</span>
              <h3>${escapeHtml(leadTypeLabel(request.leadType))}</h3>
              <p>${escapeHtml(request.payload?.zone || "-")} · ${escapeHtml(request.payload?.propertyType || "-")} · ${escapeHtml(formatDate(request.createdAt))}</p>
            </div>
            ${response}
            ${
              messages.length
                ? `<div class="message-timeline">${messages
                    .map(
                      (message) => `
                        <article class="timeline-message ${escapeHtml(message.sender_type)}">
                          <small>${escapeHtml(message.sender_name || message.sender_type)} · ${escapeHtml(formatDate(message.created_at))}</small>
                          <p>${escapeHtml(message.message)}</p>
                          ${(message.attachments || [])
                            .map((attachment) =>
                              String(attachment).startsWith("document:")
                                ? `<a class="mini-button" href="/api/seller/documents/${encodeURIComponent(String(attachment).slice(9))}/download">Descargar PDF</a>`
                                : ""
                            )
                            .join("")}
                        </article>
                      `
                    )
                    .join("")}</div>`
                : ""
            }
            <div class="item-actions">
              <button class="mini-button" type="button" data-seller-reply="${escapeHtml(request.id)}" data-request-table="lead_request">Responder al asesor</button>
            </div>
          </article>
        `;
      })
      .join("")}
  `;
}

function renderSellerNotifications() {
  const list = $("#sellerNotifications");
  const button = $("#sellerNotificationButton");
  if (!list || !button) return;
  const notifications = state.notifications || [];
  const unread = notifications.filter((notification) => !notification.is_read && !notification.isRead).length;
  $("#sellerNotificationCount").textContent = String(unread);
  $("#sellerNotificationCount").hidden = unread === 0;
  list.innerHTML = notifications.length
    ? notifications
        .map(
          (notification) => `
            <button class="notification-item ${notification.is_read || notification.isRead ? "" : "unread"}" type="button" data-read-seller-notification="${escapeHtml(notification.id)}">
              <i data-lucide="bell-ring"></i>
              <span>
                <h3>${escapeHtml(notification.title || "Actualización")}</h3>
                <p>${escapeHtml(notification.message || "")}</p>
                <time>${escapeHtml(formatDate(notification.created_at || notification.createdAt))}</time>
              </span>
            </button>
          `
        )
        .join("")
    : `<p class="empty-state">${state.lang === "en" ? "You have no new notifications." : "No tienes notificaciones nuevas."}</p>`;
}

function renderSellerFavorites() {
  const list = $("#sellerFavorites");
  if (!list) return;
  const properties = Array.isArray(state.favoriteProperties) ? state.favoriteProperties : [];
  list.innerHTML = properties.length
    ? properties.map((property) => `
        <article class="seller-property-row">
          <img src="${escapeHtml(optimizedMediaUrl(primaryImage(property), 320))}" alt="${escapeHtml(localizedTitle(property))}" loading="lazy" />
          <div>
            <span>${escapeHtml(formatPriceSummary(property))}</span>
            <h3>${escapeHtml(localizedTitle(property))}</h3>
            <p>${escapeHtml(displayLocation(property))}</p>
            <div class="item-actions">
              <a class="mini-button primary" href="${escapeHtml(state.lang === "en" ? property.urlEn : property.urlEs)}">${state.lang === "en" ? "View property" : "Ver propiedad"}</a>
              <button class="mini-button" type="button" data-favorite="${escapeHtml(property.id)}"><i data-lucide="heart-off"></i><span>${state.lang === "en" ? "Remove" : "Quitar"}</span></button>
            </div>
          </div>
        </article>`).join("")
    : `<div class="empty-state action-empty"><i data-lucide="heart"></i><p>${state.lang === "en" ? "You have no saved properties yet." : "Aún no tienes propiedades favoritas."}</p><a class="mini-button primary" href="${localizedRoute("/propiedades")}">${state.lang === "en" ? "Browse properties" : "Explorar propiedades"}</a></div>`;
}

function savedSearchSummary(search) {
  const filters = search.filters || {};
  const en = state.lang === "en";
  return [
    (filters.propertyType || filters.type) && displayType(filters.propertyType || filters.type),
    filters.location || filters.zone,
    filters.maxPrice ? `${en ? "Up to" : "Hasta"} ${new Intl.NumberFormat(en ? "en-US" : "es-MX").format(filters.maxPrice)} ${filters.currency || ""}` : "",
    filters.bedrooms ? `${filters.bedrooms}+ ${en ? "bedrooms" : "recámaras"}` : "",
  ].filter(Boolean).join(" · ") || search.query || (en ? "Any property" : "Cualquier inmueble");
}

function renderSellerSavedSearches() {
  const list = $("#sellerSavedSearches");
  if (!list) return;
  const en = state.lang === "en";
  const searches = Array.isArray(state.savedSearches) ? state.savedSearches : [];
  list.innerHTML = searches.length
    ? searches.map((search) => `
        <article class="saved-search-row">
          <div>
            <span class="status ${search.alertsEnabled ? "active" : "draft"}">${search.alertsEnabled ? (en ? "Alerts on" : "Alertas activas") : (en ? "Alerts off" : "Sin alertas")}</span>
            <h3>${escapeHtml(search.name)}</h3>
            <p>${escapeHtml(savedSearchSummary(search))}</p>
            <div class="saved-search-channels">
              <span class="status active">${en ? "In account" : "Panel"}</span>
              <span class="status ${search.emailEnabled ? "active" : "draft"}">${en ? "Email" : "Correo"} · ${search.emailEnabled ? (en ? "On" : "Activo") : (en ? "Off" : "Inactivo")}</span>
              <span class="status ${search.whatsappEnabled ? "active" : "draft"}">WhatsApp · ${search.whatsappEnabled ? (en ? "On" : "Activo") : (en ? "Off" : "Inactivo")}</span>
            </div>
            <small>${search.lastRunAt ? `${en ? "Last searched" : "Última búsqueda"} · ${escapeHtml(formatDate(search.lastRunAt))}` : (en ? "You haven't run this search yet." : "Aún no has realizado esta búsqueda.")}</small>
          </div>
          <div class="item-actions">
            <button class="mini-button primary" type="button" data-run-saved-search="${escapeHtml(search.id)}"><i data-lucide="search"></i><span>${en ? "Search now" : "Buscar ahora"}</span></button>
            <button class="mini-button" type="button" data-toggle-saved-alert="${escapeHtml(search.id)}" data-alert-value="${search.alertsEnabled ? "false" : "true"}"><i data-lucide="${search.alertsEnabled ? "bell-off" : "bell-ring"}"></i><span>${search.alertsEnabled ? (en ? "Pause alerts" : "Pausar alertas") : (en ? "Enable alerts" : "Activar alertas")}</span></button>
            <button class="mini-button" type="button" data-rename-saved-search="${escapeHtml(search.id)}"><i data-lucide="pencil"></i><span>${en ? "Rename" : "Renombrar"}</span></button>
            <button class="mini-button" type="button" data-toggle-saved-channel="email" data-saved-search-id="${escapeHtml(search.id)}" data-channel-value="${search.emailEnabled ? "false" : "true"}"><i data-lucide="mail"></i><span>${search.emailEnabled ? (en ? "Turn off email" : "Quitar correo") : (en ? "Use email" : "Usar correo")}</span></button>
            <button class="mini-button" type="button" data-toggle-saved-channel="whatsapp" data-saved-search-id="${escapeHtml(search.id)}" data-channel-value="${search.whatsappEnabled ? "false" : "true"}"><i data-lucide="message-circle"></i><span>${search.whatsappEnabled ? (en ? "Turn off WhatsApp" : "Quitar WhatsApp") : (en ? "Use WhatsApp" : "Usar WhatsApp")}</span></button>
            <button class="mini-button danger" type="button" data-delete-saved-search="${escapeHtml(search.id)}"><i data-lucide="trash-2"></i><span>${en ? "Delete" : "Eliminar"}</span></button>
          </div>
        </article>`).join("")
    : `<div class="empty-state action-empty"><i data-lucide="search"></i><p>${en ? "Save a search to run it again and see new matches." : "Guarda una búsqueda para repetirla y recibir nuevas coincidencias."}</p></div>`;
}

function renderSellerAlertCapabilities() {
  const target = $("#sellerAlertCapabilities");
  if (!target) return;
  const email = state.alertCapabilities.email || {};
  const whatsapp = state.alertCapabilities.whatsapp || {};
  const en = state.lang === "en";
  const available = [en ? "your account" : "tu panel"];
  if (email.available) available.push(en ? "email" : "correo");
  if (whatsapp.available) available.push("WhatsApp");
  target.textContent = (en ? "Available alert channels: " : "Canales disponibles para avisos: ") + available.join(", ") + ".";
}

function tourStatusLabel(status) {
  if (state.lang === "en") return ({ requested: "Requested", contacted: "Contacted", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" })[status] || "Requested";
  return ({ requested: "Solicitada", contacted: "Contactada", confirmed: "Confirmada", completed: "Realizada", cancelled: "Cancelada" })[status] || "Solicitada";
}

function renderSellerTours() {
  const list = $("#sellerTours");
  if (!list) return;
  const tours = Array.isArray(state.tours) ? state.tours : [];
  list.innerHTML = tours.length
    ? tours.map((tour) => `
        <article class="seller-tour-row">
          <div>
            <span class="status ${escapeHtml(tour.status || "requested")}">${escapeHtml(tourStatusLabel(tour.status))}</span>
            <h3>${escapeHtml(tour.property_title || (state.lang === "en" ? "Property" : "Propiedad"))}</h3>
            <p>${tour.preferred_date ? `${state.lang === "en" ? "Requested date" : "Fecha solicitada"} · ${escapeHtml(formatDate(tour.preferred_date))}` : (state.lang === "en" ? "Date to be arranged" : "Fecha por coordinar")}${tour.preferred_time ? ` · ${escapeHtml(tour.preferred_time)}` : ""}</p>
            ${tour.comments ? `<small>${escapeHtml(tour.comments)}</small>` : ""}
          </div>
        </article>`).join("")
    : `<div class="empty-state action-empty"><i data-lucide="calendar-days"></i><p>${state.lang === "en" ? "You haven't requested any viewings yet." : "Aún no has solicitado visitas."}</p><a class="mini-button primary" href="${localizedRoute("/propiedades")}">${state.lang === "en" ? "Find a property" : "Buscar una propiedad"}</a></div>`;
}

function renderAdminTours() {
  const list = $("#adminTours");
  if (!list) return;
  const tours = Array.isArray(state.tours) ? state.tours : [];
  list.innerHTML = tours.length
    ? tours.map((tour) => `
        <article class="admin-tour-row">
          <div><span class="status ${escapeHtml(tour.status || "requested")}">${escapeHtml(tourStatusLabel(tour.status))}</span><h3>${escapeHtml(tour.property_title || "Propiedad")} ${tour.mls ? `· MLS# ${escapeHtml(tour.mls)}` : ""}</h3><p>${escapeHtml(tour.name || "")} · ${escapeHtml(tour.phone || "")}${tour.email ? ` · ${escapeHtml(tour.email)}` : ""}</p><small>${tour.preferred_date ? escapeHtml(formatDate(tour.preferred_date)) : "Fecha por coordinar"}${tour.preferred_time ? ` · ${escapeHtml(tour.preferred_time)}` : ""}</small></div>
          <label><span>Estado</span><select data-admin-tour-status="${escapeHtml(tour.id)}"><option value="requested" ${tour.status === "requested" ? "selected" : ""}>Solicitada</option><option value="contacted" ${tour.status === "contacted" ? "selected" : ""}>Contactada</option><option value="confirmed" ${tour.status === "confirmed" ? "selected" : ""}>Confirmada</option><option value="completed" ${tour.status === "completed" ? "selected" : ""}>Realizada</option><option value="cancelled" ${tour.status === "cancelled" ? "selected" : ""}>Cancelada</option></select></label>
        </article>`).join("")
    : `<p class="empty-state">No hay solicitudes de visita.</p>`;
}

async function updateAdminTourStatus(id, status) {
  try {
    const data = await api(`/api/admin/tours/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
    state.tours = state.tours.map((tour) => tour.id === id ? { ...tour, ...data.tour } : tour);
    renderAdminTours();
    showToast("Estado de visita actualizado.");
  } catch (error) {
    showToast(error.message, "error");
    renderAdminTours();
  }
}

document.addEventListener("pcc:commercial-updated", async () => {
  if (state.session?.role !== "admin") return;
  try {
    await Promise.all([readAdminResource("leads", undefined, true), readAdminResource("tours", undefined, true)]);
    renderAdminLeads(); renderAdminTours();
  } catch { showToast("El seguimiento se guardó. Actualiza la sección para ver la agenda reciente.", "error"); }
});

function updateSavedSearchBudget(form) {
  const hasBudget = form.elements.maxPrice.valueAsNumber > 0;
  form.elements.currency.required = hasBudget;
  form.elements.operation.required = hasBudget;
  form.elements.rentPeriod.required = hasBudget && form.elements.operation.value === "rent";
  $("#savedSearchBudgetHelp").hidden = !hasBudget;
}

async function savedSearchSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const message = $("#savedSearchMessage");
  const values = Object.fromEntries(new FormData(form).entries());
  const filters = {
    propertyType: values.propertyType || "",
    location: values.location || "",
    operation: values.operation || "",
    rentPeriod: values.rentPeriod || "",
    maxPrice: Number(values.maxPrice || 0) || null,
    currency: values.currency || "",
  };
  setButtonLoading(button, true, "Guardando…");
  setFormMessage(message, "");
  try {
    const data = await api("/api/seller/saved-searches", {
      method: "POST",
      body: {
        name: values.name,
        query: values.query,
        filters,
        alertsEnabled: form.alertsEnabled.checked,
        emailEnabled: form.emailEnabled.checked,
        whatsappEnabled: form.whatsappEnabled.checked,
        consent: form.consent.checked,
      },
    });
    state.savedSearches = [data.savedSearch, ...state.savedSearches];
    form.reset();
    renderSellerSavedSearches();
    setFormMessage(message, "Búsqueda guardada en tu cuenta.");
    showToast("Búsqueda guardada.");
    refreshIcons();
  } catch (error) {
    setFormMessage(message, error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function runSavedSearch(id) {
  try {
    const data = await api(`/api/seller/saved-searches/${encodeURIComponent(id)}/run`, { method: "POST", body: { createAlerts: true } });
    if (data.url) { window.location.assign(localizedRoute(data.url)); return; }
    state.intelligentSearch = { active: true, ids: (data.matches || []).map((property) => property.id), interpreted: null, exactMatch: true, message: "" };
    const search = state.savedSearches.find((item) => item.id === id);
    if (search) search.lastRunAt = new Date().toISOString();
    renderSellerSavedSearches();
    hidePanel();
    renderProperties();
    $("#properties")?.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`${(data.matches || []).length} coincidencia${(data.matches || []).length === 1 ? "" : "s"} encontrada${(data.matches || []).length === 1 ? "" : "s"}.`);
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function toggleSavedSearchAlert(id, value) {
  try {
    const data = await api(`/api/seller/saved-searches/${encodeURIComponent(id)}`, { method: "PATCH", body: { alertsEnabled: value, consent: value } });
    state.savedSearches = state.savedSearches.map((item) => item.id === id ? data.savedSearch : item);
    renderSellerSavedSearches();
    refreshIcons();
    showToast(value ? "Alertas internas activadas." : "Alertas pausadas.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function renameSavedSearch(id) {
  const search = state.savedSearches.find((item) => item.id === id);
  if (!search) return;
  const name = window.prompt("Nuevo nombre de la búsqueda", search.name);
  if (!name || name.trim() === search.name) return;
  try {
    const data = await api(`/api/seller/saved-searches/${encodeURIComponent(id)}`, { method: "PATCH", body: { name: name.trim() } });
    state.savedSearches = state.savedSearches.map((item) => item.id === id ? data.savedSearch : item);
    renderSellerSavedSearches();
    refreshIcons();
    showToast("Búsqueda renombrada.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function toggleSavedSearchChannel(id, channel, value) {
  const capability = state.alertCapabilities[channel] || {};
  if (value && !capability.available) {
    showToast(capability.reason || "El canal todavía no está disponible; guardaremos la preferencia.", "error");
  }
  try {
    const body = { alertsEnabled: true, consent: true };
    body[channel === "email" ? "emailEnabled" : "whatsappEnabled"] = value;
    const data = await api(`/api/seller/saved-searches/${encodeURIComponent(id)}`, { method: "PATCH", body });
    state.savedSearches = state.savedSearches.map((item) => item.id === id ? data.savedSearch : item);
    renderSellerSavedSearches();
    refreshIcons();
    showToast(value ? `Preferencia de ${channel === "email" ? "correo" : "WhatsApp"} guardada.` : "Canal desactivado.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function deleteSavedSearch(id) {
  if (!window.confirm("¿Eliminar esta búsqueda guardada?")) return;
  try {
    await api(`/api/seller/saved-searches/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.savedSearches = state.savedSearches.filter((item) => item.id !== id);
    renderSellerSavedSearches();
    refreshIcons();
    showToast("Búsqueda eliminada.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function openTourRequest(propertyId) {
  const property = state.properties.find(item => item.id === propertyId);
  if (!property) return;
  window.PccInquiry?.open({ service:"visit", propertyId:property.publicationSection === "developments" ? "" : property.id, developmentId:property.publicationSection === "developments" ? property.id : "", intent:property.operation === "rent" ? "rent" : "buy", origin:"property-visit" }, document.activeElement);
}

function closeTourRequest() {
  const modal = $("#tourRequestModal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("modal-open");
}

function parseSellerContext(search = window.location.search, pathname = window.location.pathname) {
  const params = new URLSearchParams(search);
  if (params.get("intent") !== "sell" && !["/vender-casa-cancun", "/en/sell-property-cancun"].includes(pathname.replace(/\/$/, ""))) return null;
  const contract = window.PccInventory;
  const locations = [...new Set(params.getAll("location").flatMap((value) => value.split(",")).map((value) => contract?.locationId(value)).filter(Boolean))];
  const type = contract?.TYPES.includes(params.get("type")) ? params.get("type") : "";
  return { locations, type, zone: String(params.get("zone") || "").replace(/[\x00-\x1f\x7f]/g, "").trim().slice(0, 160) };
}

function rememberSellerContext(force = false) {
  const key = "pcc.seller-context.v1";
  let saved = state.sellerIntentContext || null;
  try { saved ||= JSON.parse(sessionStorage.getItem(key) || "null"); } catch { /* URL and memory remain available without storage. */ }
  if (saved && (!Number.isFinite(saved.savedAt) || Date.now() - saved.savedAt > 86400000 || saved.savedAt > Date.now() || (saved.userId && state.session?.id && saved.userId !== state.session.id))) saved = null;
  const fromUrl = parseSellerContext();
  const context = fromUrl || saved || (force ? { locations: [], type: "", zone: "" } : null);
  if (!context) return null;
  // Revalidate persisted public criteria; never restore an arbitrary redirect or geography.
  const params = new URLSearchParams({ intent: "sell", location: Array.isArray(context.locations) ? context.locations.join(",") : "", type: context.type || "", zone: context.zone || "" });
  const normalized = { ...parseSellerContext(params.toString(), "/panel"), savedAt: fromUrl || !saved ? Date.now() : saved.savedAt, userId: state.session?.role === "seller" ? state.session.id : context.userId || "" };
  state.sellerIntentContext = normalized;
  try { sessionStorage.setItem(key, JSON.stringify(normalized)); } catch { /* Only non-sensitive public criteria are carried in the URL. */ }
  return normalized;
}

function sellerPanelUrl(user = state.session) {
  if (user?.role !== "seller") return "/panel";
  const context = rememberSellerContext();
  if (!context) return "/panel";
  const params = new URLSearchParams({ intent: "sell" });
  if (context.locations.length) params.set("location", context.locations.join(","));
  if (context.type) params.set("type", context.type);
  if (context.zone) params.set("zone", context.zone);
  return `/panel?${params}`;
}

async function openSellerAccess(tab = "register") {
  if (!$("#sellerOptionsModal") || $("#sellerOptionsModal").hidden) sellerOptionsReturnFocus = document.activeElement?.closest("[hidden]") ? guestSaleReturnFocus : document.activeElement;
  rememberSellerContext(true);
  closeSellerOptions();
  if (!state.session) { openAuth(tab, true); return; }
  await showPanel();
  if (state.session?.role === "seller") setSellerSection("sale");
}

function applySellerContext(form) {
  const context = rememberSellerContext();
  const summary = $("#sellerContextSummary");
  const locationsField = formField(form, "contextLocations");
  if (!locationsField) return;
  const hasDraftContext = Boolean(locationsField.value || formField(form, "contextType")?.value || formField(form, "contextZone")?.value);
  if (context && !hasDraftContext) {
    locationsField.value = context.locations.join(",");
    formField(form, "contextType").value = context.type;
    formField(form, "contextZone").value = context.zone;
    const type = formField(form, "type");
    if (type && !type.value && form.dataset.dirty !== "true") type.value = context.type;
  }
  const labels = locationsField.value.split(",").map((id) => window.PccInventory?.LOCATIONS.find((item) => item.id === id)?.name).filter(Boolean);
  const details = [...labels, formField(form, "contextType")?.value, formField(form, "contextZone")?.value].filter(Boolean);
  if (summary) {
    summary.hidden = !details.length;
    summary.textContent = details.length ? `${state.lang === "en" ? "Original inquiry" : "Consulta de origen"}: ${details.join(" · ")}. ${state.lang === "en" ? "Commercial reference only. Confirm the property's actual address below; existing draft details are retained." : "Referencia comercial. Confirma abajo la ubicación física del inmueble; se conservan los datos del borrador existente."}` : "";
  }
  if (context && !hasDraftContext && details.length) saveSellerDraft();
}

let sellerOptionsReturnFocus = null;
let resumeGuestSale = false;

async function backToSellerOptions() {
  const guest = !$("#guestSaleModal").hidden;
  if (guest) {
    if ($("#guestSaleForm").dataset.submitting === "true") return;
    resumeGuestSale = !$("#guestSaleForm").dataset.submitted;
    closeGuestSale();
  } else {
    const fromDraft = $("#authModal").dataset.guestDraft;
    closeAuth();
    if (fromDraft) {
      delete $("#authModal").dataset.guestDraft;
      const draft = await readPersistentDraft("pcc.guest-publishing-draft.v1");
      if (draft?.savedAt === fromDraft) await deletePersistentDraft("pcc.guest-publishing-draft.v1");
      resumeGuestSale = true;
    }
  }
  openSellerOptions(null, true);
  if (guest) $("#sellerOptionsModal [data-open-guest-sale]")?.focus({ preventScroll:true });
}

function openSellerOptions(event, returning = false) {
  event?.preventDefault?.();
  if (!returning) {
    resumeGuestSale = false;
    sellerOptionsReturnFocus = $("#mainNav")?.classList.contains("open") ? $("#menuToggle") : event?.currentTarget || document.activeElement;
  }
  rememberSellerContext(true);
  closeMobileNav();
  if (state.session?.role === "seller") { void showPanel().then(() => setSellerSection("sale")); return; }
  const modal = $("#sellerOptionsModal");
  if (!modal) return;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector('[data-open-detailed-sale]')?.focus({ preventScroll: true });
  refreshIcons();
}

function closeSellerOptions() {
  const modal = $("#sellerOptionsModal");
  if (modal && !modal.hidden) {
    modal.hidden = true;
    if (sellerOptionsReturnFocus?.getClientRects().length) sellerOptionsReturnFocus.focus({ preventScroll: true });
  }
  if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.classList.remove("modal-open");
}

function resetGuestSaleForm() {
  const form = $("#guestSaleForm");
  if (!form) return;
  cancelFormImageProcessing(form);
  form.reset();
  form.dataset.images = "[]";
  delete form.dataset.idempotencyKey;
  delete form.dataset.submitting;
  delete form.dataset.submitted;
  delete form.dataset.whatsappUrl;
  const submit = form.querySelector('[type="submit"]');
  if (submit) { submit.disabled = false; submit.innerHTML = `<i data-lucide="arrow-right"></i><span>${state.lang === "en" ? "Continue" : "Continuar"}</span>`; }
  form.querySelectorAll("details").forEach(details => { details.open = false; });
  const picker = form.querySelector("[data-map-picker]");
  if (picker) {
    window.clearTimeout(mapGeocodeTimers.get(picker)); mapGeocodeControllers.get(picker)?.abort();
    window.clearTimeout(mapSuggestionTimers.get(picker)); mapSuggestionControllers.get(picker)?.abort();
    picker.querySelector("iframe")?.removeAttribute("src");
  }
  formField(form, "formStartedAt").value = String(Date.now());
  $("#guestSaleImagePreview").hidden = true;
  $("#guestSaleImagePreview .image-preview-grid").innerHTML = "";
  setFormMessage($("#guestSaleMessage"), "");
  updateGuestContactFields();
}

let guestSaleReturnFocus = null;
function openGuestSale(trigger = document.activeElement) {
  guestSaleReturnFocus = trigger?.closest("#sellerOptionsModal") ? sellerOptionsReturnFocus : trigger;
  closeSellerOptions();
  if (!trigger?.closest("#sellerOptionsModal") || !resumeGuestSale) resetGuestSaleForm();
  sellerOptionsReturnFocus = guestSaleReturnFocus;
  resumeGuestSale = false;
  $("#guestSaleModal").hidden = false;
  $("#guestSaleModal .guest-sale-modal").scrollTop = 0;
  document.body.classList.add("modal-open");
  $("#guestSaleForm [name=operation]")?.focus({ preventScroll: true });
  refreshIcons();
}

function closeGuestSale() {
  closeGuestRegistrationPrompt(false);
  $("#guestSaleModal").hidden = true;
  if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.classList.remove("modal-open");
  if (guestSaleReturnFocus?.isConnected && !guestSaleReturnFocus.closest("[hidden]")) guestSaleReturnFocus.focus({ preventScroll: true });
}

function updateGuestContactFields() {
  const form = $("#guestSaleForm");
  if (!form) return;
  const method = form.querySelector('[name="preferredContact"]:checked')?.value || "whatsapp";
  const emailField = form.querySelector('[data-guest-contact-field="email"]');
  const whatsappField = form.querySelector('[data-guest-contact-field="whatsapp"]');
  emailField.hidden = method !== "email";
  if (whatsappField) whatsappField.hidden = method !== "whatsapp";
  const email = formField(form, "email");
  email.required = method === "email";
  email.disabled = method !== "email";
}

function guestSaleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.submitting === "true" || form.dataset.submitted === "true" || !form.reportValidity()) return;
  if (!formImagesReady(form, $("#guestSaleMessage"))) return;
  if (form.dataset.idempotencyKey) { void submitGuestProperty(); return; }
  const prompt = $("#guestRegisterPromptModal");
  prompt.hidden = false;
  $("#guestSaleModal").hidden = true;
  prompt.querySelector('[data-guest-register]')?.focus({ preventScroll: true });
  refreshIcons();
}

function closeGuestRegistrationPrompt(returnToForm = true) {
  const prompt = $("#guestRegisterPromptModal");
  if (prompt) prompt.hidden = true;
  if (returnToForm) {
    $("#guestSaleModal").hidden = false;
    $("#guestSaleForm [type=submit]")?.focus({ preventScroll: true });
  }
}

async function registerGuestProperty() {
  const form = $("#guestSaleForm");
  const fields = Object.fromEntries(new FormData(form).entries());
  delete fields.imageFile; delete fields.website; delete fields.formStartedAt; delete fields.consent;
  const draft = { fields, images: safeParseImages(form.dataset.images), savedAt: new Date().toISOString() };
  await writePersistentDraft("pcc.guest-publishing-draft.v1", draft);
  closeGuestSale();
  await openSellerAccess("register");
  $("#authModal").dataset.guestDraft = draft.savedAt;
  if (fields.email && $("#registerForm") && !$("#registerForm").email.value) $("#registerForm").email.value = fields.email;
}

async function restoreGuestPropertyDraft(form) {
  const userId = state.session?.id;
  const draft = await readPersistentDraft("pcc.guest-publishing-draft.v1");
  if (!userId || state.session?.id !== userId || state.session?.role !== "seller" || !draft?.fields || !Number.isFinite(Date.parse(draft.savedAt)) || Date.now() - Date.parse(draft.savedAt) > 86400000 || form.dataset.dirty === "true") return;
  const fields = { ...draft.fields, title: draft.fields.title || `${draft.fields.type} · ${draft.fields.location}`, zone: draft.fields.zone || draft.fields.location, address: draft.fields.address || draft.fields.location };
  for (const [name, value] of Object.entries(fields)) {
    const field = formField(form, name);
    if (field && name !== "preferredContact" && value !== "" && value != null) field.value = value;
  }
  if (Array.isArray(draft.images) && draft.images.length) {
    form.dataset.currentImages = JSON.stringify(draft.images);
    form.dataset.mediaDirty = "true";
    updateSellerImagePreview(draft.images.map(image => image.imageDataUrl || image));
  }
  saveSellerDraft();
  await deletePersistentDraft("pcc.guest-publishing-draft.v1");
  setFormMessage($("#sellerFormMessage"), state.lang === "en" ? "Your property details and photos are ready. Complete the remaining details to request publication." : "Recuperamos los datos y fotos de tu propiedad. Completa lo que falta para solicitar la publicación.");
}

async function submitGuestProperty() {
  const form = $("#guestSaleForm");
  if (form.dataset.submitting === "true" || form.dataset.submitted === "true" || !form.reportValidity()) return;
  if (!formImagesReady(form, $("#guestSaleMessage"))) return;
  closeGuestRegistrationPrompt();
  const button = form.querySelector('[type="submit"]');
  const message = $("#guestSaleMessage");
  const method = form.querySelector('[name="preferredContact"]:checked')?.value || "whatsapp";
  form.dataset.submitting = "true";
  if (!form.dataset.idempotencyKey) form.dataset.idempotencyKey = crypto.randomUUID();
  const submissionKey = form.dataset.idempotencyKey;
  setButtonLoading(button, true, state.lang === "en" ? "Sending..." : "Enviando...");
  setFormMessage(message, "");
  try {
    const body = Object.fromEntries(new FormData(form).entries());
    body.images = safeParseImages(form.dataset.images);
    body.preferredContact = method;
    body.lang = state.lang;
    body.sourcePath = location.pathname + location.search;
    body.consent = true;
    delete body.imageFile;
    const data = await api("/api/guest-sale-requests", {
      method: "POST",
      headers: { "Idempotency-Key": submissionKey },
      body,
      timeoutMs: 90000,
    });
    if (form.dataset.idempotencyKey !== submissionKey) return;
    if (!data.request?.id) throw new Error(state.lang === "en" ? "We could not confirm your request. Please try again." : "No pudimos confirmar tu solicitud. Intenta nuevamente.");
    form.dataset.submitted = "true";
    setFormMessage(message, state.lang === "en" ? "Your property details were saved. Continue in WhatsApp to send your message." : "Guardamos los datos de tu propiedad. Continúa en WhatsApp para enviar tu mensaje.");
    const destination = new URL(data.action?.whatsappUrl || "");
    if (destination.protocol !== "https:" || destination.hostname !== "wa.me") throw new Error(state.lang === "en" ? "Your request was saved, but WhatsApp could not be opened. Contact our office to continue." : "Tu solicitud se guardó, pero no se pudo abrir WhatsApp. Contacta a nuestra oficina para continuar.");
    form.dataset.whatsappUrl = destination.href;
    const link = document.createElement("a");
    link.href = destination.href;
    link.className = "primary-button inquiry-saved-link";
    link.textContent = state.lang === "en" ? "Continue in WhatsApp" : "Continuar en WhatsApp";
    message.append(document.createElement("br"), link);
    openGuestWhatsApp(destination.href);
  } catch (error) {
    if (form.dataset.idempotencyKey === submissionKey) setFormMessage(message, error.message, true);
  } finally {
    if (form.dataset.idempotencyKey === submissionKey) {
      setButtonLoading(button, false);
      delete form.dataset.submitting;
      if (form.dataset.submitted === "true") { button.disabled = true; button.textContent = state.lang === "en" ? "Details saved" : "Datos guardados"; }
    }
  }
}

function openGuestWhatsApp(url) {
  window.location.assign(url);
}

async function openDetailedSale() {
  if (resumeGuestSale && !state.session && $("#guestSaleForm [name=location]")?.value.trim()) {
    await registerGuestProperty();
    return;
  }
  closeSellerOptions();
  rememberSellerContext(true);
  if (state.session?.role === "seller") {
    await showPanel();
    setSellerSection("sale");
    return;
  }
  if (state.session?.role === "admin") {
    showToast(state.lang === "en" ? "Seller accounts use the guided listing form." : "El formulario acompañado está disponible para cuentas de vendedor.");
    return;
  }
  openAuth("register", true);
}

function tourRequestSubmit(event) {
  event.preventDefault();
  const propertyId = event.currentTarget.elements.propertyId.value;
  closeTourRequest();
  openTourRequest(propertyId);
}

function setSellerSection(section = "sale") {
  const available = new Set(["sale", "requests", "favorites", "searches", "tours", "services", "service-form"]);
  state.sellerSection = available.has(section) ? section : "sale";
  $$('[data-seller-section]').forEach((button) => {
    const active = button.dataset.sellerSection === (state.sellerSection === "service-form" ? "services" : state.sellerSection);
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $$('[data-seller-panel-section]').forEach((panel) => {
    panel.hidden = panel.dataset.sellerPanelSection !== state.sellerSection;
  });
  refreshIcons();
}

function openSellerFlow(flow) {
  if (flow === "sale") {
    $("#sellerServiceCard").hidden = true;
    setSellerSection("sale");
    $("#sellerSaleWorkspace").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const form = $("#sellerServiceForm");
  const card = $("#sellerServiceCard");
  if (!form || !card) return;
  form.reset();
  form.flow.value = flow;
  const optionalDetails = form.querySelector(".valuation-options");
  const optionalFields = optionalDetails.querySelector(".valuation-options-body");
  const priceFields = form.querySelector("[data-service-price]");
  const comment = form.querySelector("[data-service-comment]");
  optionalDetails.open = false;
  if (flow === "price_validation") optionalDetails.before(priceFields);
  else optionalFields.append(priceFields);
  if (flow === "advice") optionalDetails.before(comment);
  else optionalFields.append(comment);
  priceFields.hidden = flow === "advice";
  form.elements.expectedPrice.disabled = priceFields.hidden;
  form.elements.expectedPrice.required = flow === "price_validation";
  form.elements.currency.disabled = priceFields.hidden;
  form.elements.zone.required = flow !== "advice";
  form.elements.comments.required = flow === "advice";
  const config = (state.lang === "en" ? {
    valuation: ["Request a valuation", "Tell us the neighbourhood. We will reply using the contact details in your account.", "Your estimated price"],
    price_validation: ["Review my price", "We will compare your estimate with similar listings.", "Your estimated price"],
    advice: ["Ask a question", "Tell us your question and include any relevant property details.", ""],
  } : {
    valuation: ["Solicitar valoración", "Indica la zona. Un asesor te responderá por el medio de contacto de tu cuenta.", "Tu precio estimado"],
    price_validation: ["Validar precio con asesor", "Revisaremos si tu precio parece bajo, competitivo o alto frente al inventario interno.", "Precio que quieres validar"],
    advice: ["Consultar a un asesor", "Escribe tu pregunta y comparte los datos de la propiedad que ayuden a entender tu caso.", ""],
  })[flow];
  $("#sellerServiceTitle").textContent = config[0];
  $("#sellerServiceHint").textContent = config[1];
  $("#sellerServicePriceLabel").textContent = config[2];
  $("#sellerServiceCommentLabel").textContent = flow === "advice"
    ? (state.lang === "en" ? "Your question" : "Tu pregunta")
    : (state.lang === "en" ? "Comments" : "Comentarios");
  setFormMessage($("#sellerServiceMessage"), "");
  setSellerSection("service-form");
  card.hidden = false;
  refreshLocationSelects();
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function sellerServiceSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, state.lang === "en" ? "Sending..." : "Enviando...");
  try {
    const body = Object.fromEntries(new FormData(form).entries());
    await api("/api/seller/service-requests", { method: "POST", body });
    form.reset();
    $("#sellerServiceCard").hidden = true;
    await renderPanel();
    showToast(state.lang === "en" ? "Your request was sent to the advisory team." : "Solicitud enviada al equipo de asesores.");
  } catch (error) {
    setFormMessage($("#sellerServiceMessage"), error.message, true);
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function readSellerNotification(id) {
  await api(`/api/seller/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
  const notification = state.notifications.find((item) => item.id === id);
  if (notification) notification.is_read = true;
  renderSellerNotifications();
}

function sellerReplyToAdvisor(requestTable, requestId) {
  const form = $("#sellerReplyForm");
  form.reset();
  form.requestTable.value = requestTable;
  form.requestId.value = requestId;
  $("#sellerReplyModal").hidden = false;
  document.body.classList.add("modal-open");
}

function closeSellerReply() {
  $("#sellerReplyModal").hidden = true;
  document.body.classList.remove("modal-open");
}

async function sellerReplySubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Enviando...");
  try {
    await api("/api/seller/messages", {
      method: "POST",
      body: {
        requestTable: form.requestTable.value,
        requestId: form.requestId.value,
        message: form.message.value.trim(),
      },
    });
    closeSellerReply();
    await renderPanel();
    showToast("Respuesta enviada al asesor.");
  } catch (error) {
    setFormMessage($("#sellerReplyMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function renderAdminRequests() {
  const list = $("#adminRequests");
  if (!list) return;
  const summary = $("#adminRequestSummary");
  if (summary) {
    const pending = state.requests.filter((request) => request.status === "pending").length;
    summary.textContent = `${state.requests.length} ${t("adminRequestSummary")} · ${pending ? `${pending} ${t("pending")}` : t("adminNoPending")}`;
  }
  const requests = state.adminRequestFilter === "pending"
    ? state.requests.filter((request) => request.status === "pending")
    : state.requests;
  const en = state.lang === "en";
  const activeFilter = state.adminRequestFilter !== "all"
    ? `<div class="active-admin-filter"><span>${en ? "Pending requests" : "Solicitudes pendientes"}</span><button type="button" data-clear-admin-drilldown="requests">${en ? "View all" : "Ver todas"}</button></div>`
    : "";
  if (!requests.length) {
    list.innerHTML = activeFilter + `<p class="empty-state">${escapeHtml(t(activeFilter ? "adminNoPending" : "noRequests"))}</p>`;
    return;
  }
  list.innerHTML = activeFilter + requests
    .map((request) => {
      const remove = saleRemovalButton("requests", request.id);
      const actions =
        request.status === "pending"
          ? `<div class="item-actions">
              <button class="mini-button primary" type="button" data-approve="${escapeHtml(request.id)}">${escapeHtml(t("approve"))}</button>
              <button class="mini-button" type="button" data-reject="${escapeHtml(request.id)}">${escapeHtml(t("reject"))}</button>
              <button class="mini-button" type="button" data-respond-request="${escapeHtml(request.id)}">${escapeHtml(t("adminRespond"))}</button>${remove}
            </div>`
          : `<div class="item-actions"><button class="mini-button" type="button" data-respond-request="${escapeHtml(request.id)}">${escapeHtml(t("adminRespond"))}</button>${remove}</div>`;
      return `<div class="request-admin-entry">${renderRequestItem(request)}${actions}</div>`;
    })
    .join("");
}

function leadStatusLabel(status) {
  if (status === "contacted") return t("leadStatusContacted");
  if (status === "in_review") return state.lang === "en" ? "In review" : "En revision";
  if (status === "waiting_client") return state.lang === "en" ? "Waiting client" : "Esperando cliente";
  if (status === "missing_data") return state.lang === "en" ? "Missing data" : "Faltan datos";
  if (status === "valuation_process") return state.lang === "en" ? "Valuation" : "Valoracion";
  if (status === "valuation_sent") return state.lang === "en" ? "Valuation sent" : "Valoracion enviada";
  if (status === "negotiation") return state.lang === "en" ? "Negotiation" : "Negociacion";
  if (status === "lost") return state.lang === "en" ? "Lost" : "Perdido";
  if (status === "archived") return state.lang === "en" ? "Archived" : "Archivado";
  if (status === "closed") return t("leadStatusClosed");
  return t("leadStatusNew");
}

function leadTypeLabel(type) {
  const value = String(type || "").toLowerCase();
  const intentKey = { "comprador-compra": "inquiryBuy", "comprador-busca-renta": "inquiryRent", "vendedor-venta": "inquirySell", "vendedor-ofrece-renta": "inquiryLet" }[value];
  if (intentKey) return t(intentKey);
  if (["validar-precio", "price_validation", "ai_validation"].includes(value) || value.includes("validacion")) return t("leadTypeAiValidation");
  if (value === "advice") return state.lang === "en" ? "Advisor inquiry" : "Consulta a un asesor";
  if (value === "valuation" || value.includes("valuacion")) return t("leadTypeValuation");
  if (value.includes("comprador") || value.includes("buyer")) return t("leadTypeBuyer");
  if (value.includes("vendedor") || value.includes("seller")) return t("leadTypeSeller");
  return t("leadTypeGeneral");
}

function leadCategory(type) {
  const value = String(type || "").toLowerCase();
  if (value === "valuation" || value.includes("valuacion")) return "valuation";
  if (["validar-precio", "price_validation", "ai_validation"].includes(value) || value.includes("validacion")) return "ai_validation";
  if (value.includes("comprador") || value.includes("buyer")) return "buyer";
  if (value.includes("vendedor") || value.includes("seller") || value.includes("venta")) return "seller";
  if (value.includes("propiedad") || value.includes("contacto")) return "property_contact";
  if (value.includes("whatsapp") || value.includes("ayuda") || value.includes("guia")) return "whatsapp_help";
  if (value.includes("busqueda")) return "search";
  return "general";
}

function scoreLabel(score) {
  if (score === "premium") return t("leadScorePremium");
  if (score === "hot") return t("leadScoreHot");
  if (score === "warm") return t("leadScoreWarm");
  return t("leadScoreCold");
}

function contactTypeLabel(type) {
  if (type === "buyer") return t("contactTypeBuyer");
  if (type === "seller") return t("contactTypeSeller");
  return t("contactTypeUnclassified");
}

function propertyStatusLabel(status) {
  const labels = {
    draft: t("statusDraft"),
    pending: t("statusPending"),
    active: t("statusActive"),
    disabled: t("statusDisabled"),
    sold: t("statusSold"),
    rented: t("statusRented"),
    archived: t("statusArchived"),
    rejected: t("statusRejected"),
  };
  return labels[status] || labels.active;
}

function leadPayloadLabel(key) {
  const labels = {
    operationType: t("operationType"),
    zone: t("zone"),
    propertyType: t("propertyType"),
    aiResponse: t("aiResponseField"),
    aiMessage: t("aiResponseField"),
    budgetOrPrice: "Precio / presupuesto",
    budget: "Presupuesto",
    landSize: "m2 terreno",
    builtSize: "m2 construccion",
    bedrooms: t("bedrooms"),
    bathrooms: t("bathrooms"),
    amenities: "Amenidades",
    age: "Antiguedad",
    legalStatus: "Estado legal",
    ownerEstimate: t("ownerEstimateLabel"),
    currency: t("currency"),
    usedAi: "Uso de IA",
    goal: "Objetivo",
    purchaseDate: "Fecha estimada",
    developmentName: state.lang === "en" ? "Development" : "Desarrollo",
    developmentIntent: state.lang === "en" ? "Request" : "Solicitud",
    comments: state.lang === "en" ? "Comments" : "Comentarios",
    lang: state.lang === "en" ? "Language" : "Idioma", intent: t("inquiryIntent"), country: state.lang === "en" ? "Phone country" : "País del teléfono",
    prefix: state.lang === "en" ? "Dialing code" : "Prefijo", preferences: state.lang === "en" ? "Preferences" : "Preferencias",
    propertyTitle: state.lang === "en" ? "Listing" : "Publicación", project: state.lang === "en" ? "Presale project" : "Proyecto de preventa",
    development: state.lang === "en" ? "Development" : "Desarrollo", subzone: state.lang === "en" ? "Subzone" : "Subzona",
    origin: state.lang === "en" ? "Source button" : "Botón de origen", reference: state.lang === "en" ? "Project reference" : "Referencia de proyecto",
    viewedPropertyTitle: state.lang === "en" ? "Originally viewed listing" : "Publicación de origen",
    viewedProject: state.lang === "en" ? "Originally viewed project" : "Proyecto de origen",
    viewedReference: state.lang === "en" ? "Original project reference" : "Referencia de origen",
    viewedZone: state.lang === "en" ? "Original zone" : "Zona de origen",
    viewedDevelopment: state.lang === "en" ? "Original development" : "Desarrollo de origen",
  };
  return labels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function renderLeadPayload(lead) {
  const payload = lead.payload && typeof lead.payload === "object" ? lead.payload : {};
  const privateKeys = new Set(["inquiryFingerprint", "valuationKey", "requestId", "whatsappRef", "destination", "whatsappClickedAt", "whatsappReceivedAt"]);
  const entries = Object.entries(payload).filter(([key, value]) => !privateKeys.has(key) && value !== undefined && value !== null && String(value).trim() !== "");
  if (!entries.length) return "";
  const rows = entries.map(([key, value]) => {
    const intentLabels = state.lang === "en" ? { buy: "Buy", rent: "Rent", sell: "Sell", let: "List for rent" } : { buy: "Comprar", rent: "Rentar", sell: "Vender", let: "Poner en renta" };
    const text = ["developmentIntent", "intent"].includes(key) && intentLabels[value] ? intentLabels[value] : Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : String(value);
    const isLong = text.length > 160;
    return `
      <div>
        <span>${escapeHtml(leadPayloadLabel(key))}</span>
        <strong>${escapeHtml(isLong ? truncateText(text, 160) : text)}</strong>
      </div>
    `;
  });
  const visible = rows.slice(0, 6).join("");
  const hidden = rows.slice(6).join("");
  return `
    <div class="lead-payload">${visible}</div>
    ${hidden ? `<details class="lead-more"><summary>${escapeHtml(t("showMore"))}</summary><div class="lead-payload">${hidden}</div></details>` : ""}
  `;
}

function leadPhoneForWhatsApp(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function leadWhatsAppUrl(lead) {
  const phone = lead.payload?.country ? String(lead.phone || "").replace(/\D/g, "") : leadPhoneForWhatsApp(lead.phone);
  if (lead.payload?.intent) {
    const en = lead.payload.lang === "en";
    const interest = lead.payload.project || lead.payload.propertyTitle || lead.payload.development || lead.payload.zone;
    const message = en ? "Hello, I am an advisor at Puerto Cancún Center. We received your inquiry" : "Hola, soy asesor de Puerto Cancún Center. Recibimos tu consulta";
    return `https://wa.me/${phone}?text=${encodeURIComponent(message + (interest ? (en ? " about " : " sobre ") + interest : "") + ".")}`;
  }
  const message = [
    `Hola ${lead.name || ""}, soy asesor de Puerto Cancun Center.`,
    "Recibimos tu solicitud y quiero apoyarte con la informacion que enviaste.",
    "",
    `Tipo: ${leadTypeLabel(lead.leadType)}`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

let inquiryFilterTimer, inquiryFilterRevision = 0, inquiryFilterResults = null;
function clearInquiryContactFilters() {
  clearTimeout(inquiryFilterTimer);
  inquiryFilterRevision++;
  inquiryFilterResults = null;
  $$("#inquiryInterestFilter, #inquiryIntentFilter").forEach(input => { input.value = ""; });
}

async function refreshInquiryFilters() {
  const revision = ++inquiryFilterRevision;
  const params = new URLSearchParams();
  const intent = $("#inquiryIntentFilter")?.value, interest = $("#inquiryInterestFilter")?.value.trim();
  if (intent) params.set("intent", intent);
  if (interest) params.set("interest", interest);
  try {
    const results = params.size ? (await api("/api/admin/leads?" + params)).leads : null;
    if (revision !== inquiryFilterRevision) return;
    inquiryFilterResults = results;
    renderAdminLeads();
  } catch (error) { if (revision === inquiryFilterRevision) showToast(error.message, "error"); }
}

async function saveInquiryNote(button) {
  const note = button.closest(".lead-admin-entry").querySelector("textarea[data-inquiry-note]");
  button.disabled = true;
  try {
    const { lead } = await api("/api/admin/leads/" + encodeURIComponent(button.dataset.saveInquiryNote), { method: "PATCH", body: { internalNotes: note.value } });
    for (const list of [state.leads, inquiryFilterResults]) {
      const saved = list?.find(item => item.id === lead.id);
      if (saved) Object.assign(saved, lead);
    }
    showToast(state.lang === "en" ? "Note saved." : "Nota guardada.");
  } catch (error) { showToast(error.message, "error"); }
  finally { button.disabled = false; }
}

function renderAdminLeads() {
  const list = $("#adminLeads");
  if (!list) return;
  $$("[data-lead-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.leadFilter === state.leadFilter);
  });
  const summary = $("#adminLeadSummary");
  const removeAll = $("#deleteAllLeads");
  if (removeAll) removeAll.hidden = !state.leads.length || !isFullAdministrator();
  const sourceLeads = inquiryFilterResults || state.leads;
  const newCount = sourceLeads.filter((lead) => lead.status === "new").length;
  let leads =
    state.leadFilter === "all" ? sourceLeads : sourceLeads.filter((lead) => leadCategory(lead.leadType) === state.leadFilter);
  if (state.adminLeadStatusFilter !== "all") leads = leads.filter((lead) => lead.status === state.adminLeadStatusFilter);
  if (state.adminLeadPriorityFilter !== "all") leads = leads.filter((lead) => lead.priority === state.adminLeadPriorityFilter || lead.leadScore === state.adminLeadPriorityFilter);
  if (summary) {
    summary.textContent = `${leads.length} ${t("adminLeadSummary")} · ${newCount ? `${newCount} ${t("leadStatusNew")}` : t("adminNoPending")}`;
  }
  const en = state.lang === "en";
  const drilldownCopy = state.adminLeadPriorityFilter !== "all"
    ? `${en ? "Priority" : "Prioridad"} · ${scoreLabel(state.adminLeadPriorityFilter)}`
    : state.adminLeadStatusFilter !== "all"
      ? `${en ? "Status" : "Estado"} · ${leadStatusLabel(state.adminLeadStatusFilter)}`
      : "";
  const activeFilter = drilldownCopy
    ? `<div class="active-admin-filter"><span>${escapeHtml(drilldownCopy)}</span><button type="button" data-clear-admin-drilldown="leads">${en ? "View all" : "Ver todas"}</button></div>`
    : "";
  if (!leads.length) {
    list.innerHTML = activeFilter + `<p class="empty-state">${escapeHtml(t("adminNoLeads"))}</p>`;
    return;
  }
  list.innerHTML = activeFilter + leads
    .map((lead) => {
      const phoneUrl = leadPhoneForWhatsApp(lead.phone) ? leadWhatsAppUrl(lead) : "";
      const source = lead.sourcePath ? `<small>${escapeHtml(lead.sourcePath)}</small>` : "";
      return `
        <article class="lead-admin-entry">
          <div class="lead-header">
            <div>
              <span class="status ${escapeHtml(lead.status || "new")}">${escapeHtml(leadStatusLabel(lead.status))}</span>
              <span class="status priority-${escapeHtml(lead.priority || "medium")}">${escapeHtml(lead.priority || "medium")}</span>
              <span class="status score-${escapeHtml(lead.leadScore || "cold")}">${escapeHtml(scoreLabel(lead.leadScore))}</span>
              <h3>${escapeHtml(lead.name || "")}</h3>
              <p>${escapeHtml(leadTypeLabel(lead.leadType))} · ${escapeHtml(formatDate(lead.createdAt))}</p>
              ${source}
            </div>
            <strong>${escapeHtml(lead.phone || "")}</strong>
          </div>
          <div class="lead-contact-grid">
            <div>
              <span>WhatsApp</span>
              <strong>${escapeHtml(lead.phone || "")}</strong>
            </div>
            <div>
              <span>${escapeHtml(t("email"))}</span>
              <strong>${escapeHtml(lead.email || t("noEmail"))}</strong>
            </div>
            <div>
              <span>${escapeHtml(t("nextAction"))}</span>
              <strong>${escapeHtml(nextActionForLead(lead))}</strong>
            </div>
            <div>
              <span>Score</span>
              <strong>${escapeHtml(scoreLabel(lead.leadScore))} · ${escapeHtml(lead.priority || "medium")}</strong>
            </div>
          </div>
          ${renderLeadPayload(lead)}
          ${lead.payload?.intent ? `<p>${state.lang === "en" ? "Inquiry saved" : "Consulta guardada"} · ${lead.payload.whatsappClickedAt ? (state.lang === "en" ? "WhatsApp link clicked" : "Clic en WhatsApp") : (state.lang === "en" ? "No WhatsApp click recorded" : "Sin clic registrado en WhatsApp")}${lead.payload.whatsappReceivedAt ? " · " + (state.lang === "en" ? "Message received" : "Mensaje recibido") : ""}</p>` : ""}
          <details class="inquiry-admin-note"><summary>${state.lang === "en" ? "Internal notes" : "Notas internas"}</summary><textarea data-inquiry-note ${panelAllows("leads", "write") ? "" : "readonly"} maxlength="4000" aria-label="${state.lang === "en" ? "Internal notes" : "Notas internas"}">${escapeHtml(lead.internalNotes || "")}</textarea><button class="mini-button" type="button" data-save-inquiry-note="${escapeHtml(lead.id)}">${state.lang === "en" ? "Save note" : "Guardar nota"}</button></details>
          <div class="item-actions lead-actions">
            ${lead.contactId ? `<button class="mini-button" type="button" data-contact-intelligence="${escapeHtml(lead.contactId)}">${state.lang === "en" ? "Contact history" : "Historial del contacto"}</button>` : ""}
            ${
              phoneUrl
                ? `<a class="mini-button primary" href="${escapeHtml(phoneUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("respondWhatsApp"))}</a>`
                : ""
            }
            ${
              lead.email
                ? `<button class="mini-button" type="button" data-compose-email data-email="${escapeHtml(lead.email)}" data-email-name="${escapeHtml(lead.name || "")}" data-email-context="${escapeHtml(leadTypeLabel(lead.leadType))}">${escapeHtml(t("respondEmail"))}</button>`
                : ""
            }
            <button class="mini-button" type="button" data-respond-lead="${escapeHtml(lead.id)}">${escapeHtml(t("adminRespond"))}</button>
            <button class="mini-button" type="button" data-lead-id="${escapeHtml(lead.id)}" data-lead-status="contacted">${escapeHtml(t("markContacted"))}</button>
            <button class="mini-button" type="button" data-lead-id="${escapeHtml(lead.id)}" data-lead-status="closed">${escapeHtml(t("markClosed"))}</button>
            <button class="mini-button danger" type="button" data-delete-lead="${escapeHtml(lead.id)}">${escapeHtml(t("delete"))}</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAdminContacts() {
  const list = $("#adminContacts");
  if (!list) return;
  const search = ($("#contactSearch")?.value || "").trim().toLowerCase();
  const typeFilter = $("#contactTypeFilter")?.value || "";
  const contacts = state.contacts.filter((contact) => {
    const matchesSearch =
      !search || `${contact.name} ${contact.email} ${contact.phone}`.toLowerCase().includes(search);
    const matchesType = !typeFilter || contact.contactType === typeFilter;
    return matchesSearch && matchesType;
  });
  const summary = $("#adminContactSummary");
  if (summary) summary.textContent = `${contacts.length} de ${state.contacts.length} contactos`;
  if (!contacts.length) {
    list.innerHTML = `<p class="empty-state">Aquí aparecerán los contactos generados desde formularios, solicitudes de venta, valoraciones, compradores interesados y WhatsApp.</p>`;
    return;
  }
  list.innerHTML = contacts
    .map((contact) => {
      const zones = Array.isArray(contact.preferredZones) ? contact.preferredZones.join(", ") : "";
      const phoneUrl = leadPhoneForWhatsApp(contact.phone)
        ? `https://wa.me/${leadPhoneForWhatsApp(contact.phone)}?text=${encodeURIComponent("Hola, soy asesor de Puerto Cancun Center. Quiero dar seguimiento a tu solicitud.")}`
        : "";
      return `
        <article class="contact-entry">
          <div class="contact-main">
            <div>
              <span class="status score-${escapeHtml(contact.smartScore?.level || contact.leadScore || "cold")}">${escapeHtml(contact.smartScore ? `${contact.smartScore.value}/100 · ${scoreLabel(contact.smartScore.level)}` : scoreLabel(contact.leadScore))}</span>
              <h3>${escapeHtml(contact.name || "")}</h3>
              <p>${escapeHtml(contactTypeLabel(contact.contactType))} · ${escapeHtml(contact.source || "")}</p>
            </div>
            <strong>${escapeHtml(contact.phone || contact.email || "")}</strong>
          </div>
          <div class="lead-contact-grid">
            <div><span>WhatsApp</span><strong>${escapeHtml(contact.phone || "")}</strong></div>
            <div><span>${escapeHtml(t("email"))}</span><strong>${escapeHtml(contact.email || t("noEmail"))}</strong></div>
            <div><span>${escapeHtml(t("zone"))}</span><strong>${escapeHtml(zones || "-")}</strong></div>
            <div><span>${escapeHtml(t("propertyType"))}</span><strong>${escapeHtml(contact.propertyType || "-")}</strong></div>
          </div>
          ${contact.smartSummary ? `<div class="contact-intelligence"><p><b>Resumen inteligente:</b> ${escapeHtml(contact.smartSummary)}</p><p><b>Siguiente acción:</b> ${escapeHtml(contact.recommendedAction || "")}</p><small>Los datos del perfil son confirmados; intención y score son inferencias operativas.</small></div>` : ""}
          <div class="item-actions">
            <button class="mini-button primary" type="button" data-contact-intelligence="${escapeHtml(contact.id)}"><i data-lucide="activity"></i> Ver historial</button>
            <button class="mini-button" type="button" data-edit-contact="${escapeHtml(contact.id)}">${escapeHtml(t("edit"))}</button>
            ${phoneUrl ? `<a class="mini-button primary" href="${escapeHtml(phoneUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("respondWhatsApp"))}</a>` : ""}
            ${contact.email ? `<button class="mini-button" type="button" data-compose-email data-email="${escapeHtml(contact.email)}" data-email-name="${escapeHtml(contact.name || "")}" data-email-context="${escapeHtml(contactTypeLabel(contact.contactType))}">${escapeHtml(t("respondEmail"))}</button>` : ""}
            <button class="mini-button danger" type="button" data-delete-contact="${escapeHtml(contact.id)}">Eliminar</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function guestSaleStatusLabel(status) {
  if (status === "contacted") return state.lang === "en" ? "Contacted" : "Contactada";
  if (status === "approved") return state.lang === "en" ? "Approved as draft" : "Aprobada como borrador";
  if (status === "archived") return state.lang === "en" ? "Archived" : "Archivada";
  return state.lang === "en" ? "Pending" : "Pendiente";
}

function guestSaleContactActions(request) {
  const whatsappNumber = request.country ? String(request.phone || "").replace(/\D/g, "") : leadPhoneForWhatsApp(request.phone);
  const reply = request.inquiry?.lang === "en" ? "Hello, this is Puerto Cancún Center regarding " + request.title + "." : "Hola, te contactamos de Puerto Cancún Center acerca de " + request.title + ".";
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(reply)}`
    : "";
  return `
    ${request.country ? `<span>${escapeHtml(request.country)} (${escapeHtml(request.countryCode)}) · ${escapeHtml(request.inquiry?.lang?.toUpperCase() || "")}</span>` : ""}
    ${request.inquiry?.whatsappClickedAt ? `<span>${state.lang === "en" ? "WhatsApp link clicked" : "Clic en WhatsApp"}</span>` : ""}
    ${request.inquiry?.whatsappReceivedAt ? `<span>${state.lang === "en" ? "Message received" : "Mensaje recibido"}</span>` : ""}
    ${request.contactId ? `<button class="mini-button" type="button" data-contact-intelligence="${escapeHtml(request.contactId)}">${state.lang === "en" ? "Contact history" : "Historial del contacto"}</button>` : ""}
    ${request.email ? `<button class="mini-button" type="button" data-compose-email data-email="${escapeHtml(request.email)}" data-email-name="Propietario" data-email-context="Venta sin registro · ${escapeHtml(request.title)}"><i data-lucide="mail"></i> Contactar por correo</button>` : ""}
    ${whatsappUrl ? `<a class="mini-button whatsapp-action" href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle"></i> Contactar por WhatsApp</a>` : ""}
  `;
}

function renderAdminGuestRequests() {
  const list = $("#adminGuestRequests");
  if (!list) return;
  const all = state.guestSaleRequests || [];
  const pending = all.filter(request => request.status === "pending");
  const filtered = state.adminGuestRequestFilter === "pending";
  const requests = filtered ? pending : all;
  const en = state.lang === "en";
  const activeFilter = filtered
    ? `<div class="active-admin-filter"><span>${en ? "Pending requests" : "Solicitudes pendientes"}</span><button type="button" data-clear-admin-drilldown="guest-requests">${en ? "View all" : "Ver todas"}</button></div>`
    : "";
  if ($("#adminGuestRequestSummary")) $("#adminGuestRequestSummary").textContent = en
    ? `${all.length} requests · ${pending.length} pending` : `${all.length} solicitudes · ${pending.length} pendientes`;
  list.innerHTML = activeFilter + (requests.length
    ? requests.map((request) => `
      <article class="request-admin-entry guest-sale-request">
        <div class="request-item detailed-request">
          <div class="request-item-header"><div><span class="status ${escapeHtml(request.status)}">${escapeHtml(guestSaleStatusLabel(request.status))}</span><h3>${escapeHtml(request.title)}</h3></div><strong>${escapeHtml(displayType(request.type))}</strong></div>
          ${request.image ? `<img class="request-thumb" src="${escapeHtml(request.image)}" alt="${escapeHtml(request.title)}" loading="lazy" />` : ""}
          <div class="detail-grid compact"><div><span>Ubicación indicada</span><strong>${escapeHtml(request.location)}</strong><small>${escapeHtml(request.images.length)} imagen${request.images.length === 1 ? "" : "es"}</small></div><div><span>Contacto preferido</span><strong>${escapeHtml(request.preferredContact === "whatsapp" ? "WhatsApp" : "Correo")}</strong><small>${escapeHtml(request.email || request.phone || "")}</small></div></div>
          ${request.description ? `<p class="request-description">${escapeHtml(request.description)}</p>` : `<p class="request-description muted">Sin descripción; solicitar datos solo si son necesarios.</p>`}
          <p class="request-date">Recibida: ${escapeHtml(formatDate(request.createdAt))}</p>
        </div>
        <div class="item-actions">${guestSaleContactActions(request)}<button class="mini-button" type="button" data-respond-guest="${escapeHtml(request.id)}"><i data-lucide="messages-square"></i> Registrar seguimiento</button>${request.status !== "approved" ? `<button class="mini-button primary" type="button" data-approve-guest-request="${escapeHtml(request.id)}"><i data-lucide="file-plus-2"></i> Aprobar como borrador</button>` : ""}<button class="mini-button" type="button" data-guest-request-status="${escapeHtml(request.id)}" data-status-value="contacted">Marcar contactada</button><button class="mini-button" type="button" data-guest-request-status="${escapeHtml(request.id)}" data-status-value="archived">Archivar</button>${saleRemovalButton("guest-sale-requests", request.id)}</div>
      </article>`).join("")
    : `<p class="empty-state">${escapeHtml(filtered ? t("adminNoPending") : en ? "No guest sale requests yet." : "Todavía no hay solicitudes de venta sin registro.")}</p>`);
  refreshIcons();
}

function renderAdminGuestContacts() {
  const list = $("#adminGuestContacts");
  if (!list) return;
  const search = normalizeSearchText($("#guestContactSearch")?.value || "");
  const unique = new Map();
  (state.guestSaleRequests || []).forEach((request) => {
    const key = request.email ? `email:${request.email.toLowerCase()}` : `phone:${request.phone}`;
    if (!unique.has(key)) unique.set(key, request);
  });
  const contacts = [...unique.values()].filter((request) => !search || normalizeSearchText(`${request.email} ${request.phone} ${request.title} ${request.location}`).includes(search));
  if ($("#adminGuestContactSummary")) $("#adminGuestContactSummary").textContent = `${contacts.length} contactos sin cuenta`;
  list.innerHTML = contacts.length
    ? contacts.map((request) => `
      <article class="contact-entry guest-contact-entry"><div class="contact-main"><div><span class="status">SIN REGISTRO</span><h3>${escapeHtml(request.email || request.phone || "Contacto")}</h3><p>Propietario · ${escapeHtml(request.type)}</p></div><strong>${escapeHtml(formatDate(request.createdAt))}</strong></div><div class="lead-contact-grid"><div><span>Propiedad</span><strong>${escapeHtml(request.title)}</strong></div><div><span>Ubicación</span><strong>${escapeHtml(request.location)}</strong></div><div><span>Correo</span><strong>${escapeHtml(request.email || "-")}</strong></div><div><span>WhatsApp</span><strong>${escapeHtml(request.phone || "-")}</strong></div></div><div class="item-actions">${guestSaleContactActions(request)}</div></article>`).join("")
    : `<p class="empty-state">No se encontraron contactos sin registro.</p>`;
  refreshIcons();
}

async function updateGuestSaleRequestStatus(id, status, button) {
  setButtonLoading(button, true, "Guardando...");
  try {
    const data = await api(`/api/admin/guest-sale-requests/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
    state.guestSaleRequests = state.guestSaleRequests.map((request) => request.id === id ? data.request : request);
    renderAdminGuestRequests();
    renderAdminGuestContacts();
    updateAdminShell();
    showToast("Solicitud actualizada.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function approveGuestSaleRequest(id, button) {
  if (!id || button?.disabled) return;
  setButtonLoading(button, true, "Creando borrador...");
  try {
    const data = await api(`/api/admin/guest-sale-requests/${encodeURIComponent(id)}/approve`, {
      method: "POST",
    });
    state.guestSaleRequests = state.guestSaleRequests.map((request) => request.id === id ? data.request : request);
    if (data.property) {
      const existingIndex = state.properties.findIndex((property) => property.id === data.property.id);
      if (existingIndex >= 0) state.properties.splice(existingIndex, 1, data.property);
      else state.properties.unshift(data.property);
    }
    renderAdminGuestRequests();
    renderAdminGuestContacts();
    renderAdminListings();
    renderProperties();
    updateAdminShell();
    showToast("Solicitud aprobada. Se creó un borrador privado para completar y revisar antes de publicarlo.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

function closeContactIntelligenceModal() {
  const modal = $("#contactIntelligenceModal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("modal-open");
}

function contactTimelineIcon(type) {
  return ({
    lead: "inbox",
    message: "message-square-text",
    valuation: "badge-dollar-sign",
    tour: "calendar-check",
    task: "list-checks",
    match: "git-compare-arrows",
    whatsapp: "message-circle",
    analytics: "mouse-pointer-click",
    saved_search: "search-check",
    favorite: "heart",
    audit: "shield-check",
    contact_created: "user-round-plus",
  })[type] || "circle-dot";
}

async function openContactIntelligence(id) {
  const modal = $("#contactIntelligenceModal");
  const content = $("#contactIntelligenceContent");
  if (!modal || !content) return;
  const knownContact = state.contacts.find((item) => item.id === id);
  $("#contactIntelligenceTitle").textContent = knownContact?.name || "Detalle del contacto";
  content.innerHTML = `<div class="loading-inline"><span class="loading-spinner"></span><span>Reconstruyendo historial desde registros reales...</span></div>`;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  try {
    const data = await api(`/api/admin/contacts/${encodeURIComponent(id)}/intelligence`);
    const contact = data.contact || {};
    const confirmed = data.confirmed || {};
    const inferred = data.inferred || {};
    const score = inferred.score || {};
    const summary = data.summary || {};
    const timeline = Array.isArray(data.timeline) ? data.timeline : [];
    const facts = [
      ["Correo", confirmed.email || "No registrado"],
      ["WhatsApp", confirmed.phone || "No registrado"],
      ["Tipo", contactTypeLabel(confirmed.contactType || "unclassified")],
      ["Zonas", Array.isArray(confirmed.preferredZones) && confirmed.preferredZones.length ? confirmed.preferredZones.join(", ") : "No registradas"],
      ["Tipo de propiedad", confirmed.propertyType || "No registrado"],
      ["Presupuesto", confirmed.budgetMax ? formatMaybePrice(confirmed.budgetMax) : "No registrado"],
      ["Consentimiento", confirmed.consentContact ? "Registrado" : "No confirmado"],
      ["Responsable", contact.assignedTo || "Sin asignar"],
    ];
    content.innerHTML = `
      <div class="contact-intelligence-hero">
        <div>
          <span class="status score-${escapeHtml(score.level || "cold")}">${escapeHtml(`${Number(score.value || 0)}/100 · ${scoreLabel(score.level || "cold")}`)}</span>
          <h3>${escapeHtml(contact.name || "Contacto")}</h3>
          <p>${escapeHtml(inferred.intent || "Intención por confirmar")}</p>
        </div>
        <div class="contact-intelligence-actions">
          ${contact.phone ? `<a class="mini-button whatsapp-action" href="https://wa.me/${leadPhoneForWhatsApp(contact.phone)}?text=${encodeURIComponent("Hola, soy asesor de Puerto Cancun Center. Quiero dar seguimiento a tu solicitud.")}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle"></i> WhatsApp</a>` : ""}
          ${contact.email ? `<button class="mini-button" type="button" data-compose-email data-email="${escapeHtml(contact.email)}" data-email-name="${escapeHtml(contact.name || "")}" data-email-context="Seguimiento CRM"><i data-lucide="mail"></i> Correo</button>` : ""}
          <button class="mini-button" type="button" data-task-from="contact" data-task-title="${escapeHtml(`Seguimiento ${contact.name || "contacto"}`)}" data-related-id="${escapeHtml(contact.id)}"><i data-lucide="list-plus"></i> Crear tarea</button>
        </div>
      </div>
      <div class="contact-intelligence-layout">
        <section>
          <div class="contact-intelligence-heading"><span>DATOS CONFIRMADOS</span><small>Proceden del perfil o formularios guardados.</small></div>
          <dl class="contact-facts">${facts.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>
        </section>
        <section>
          <div class="contact-intelligence-heading"><span>INFERENCIAS OPERATIVAS</span><small>No sustituyen la revisión de un asesor.</small></div>
          <div class="inference-panel"><strong>${escapeHtml(inferred.nextAction || "Completar datos del perfil.")}</strong><p>${score.factors?.length ? score.factors.map((factor) => escapeHtml(`${factor.label} (${factor.points > 0 ? "+" : ""}${factor.points})`)).join(" · ") : "Aún no hay señales suficientes para priorizar."}</p></div>
        </section>
      </div>
      <div class="contact-activity-kpis">
        ${[["Solicitudes", summary.leads], ["Valoraciones", summary.valuations], ["Visitas", summary.tours], ["Tareas", summary.tasks], ["WhatsApp", summary.whatsappChats], ["Búsquedas", summary.savedSearches], ["Favoritos", summary.favorites]].map(([label, value]) => `<div><strong>${Number(value || 0)}</strong><span>${escapeHtml(label)}</span></div>`).join("")}
      </div>
      <section class="contact-timeline-section">
        <div class="contact-intelligence-heading"><span>HISTORIAL REAL</span><small>${timeline.length} eventos vinculados por contacto, correo o teléfono.</small></div>
        ${timeline.length ? `<ol class="contact-timeline">${timeline.map((item) => `<li><i data-lucide="${contactTimelineIcon(item.type)}"></i><div><div><strong>${escapeHtml(item.title || "Actividad")}</strong><time>${escapeHtml(formatDate(item.date))}</time></div><p>${escapeHtml(item.detail || "")}</p>${item.status ? `<span class="status">${escapeHtml(item.status)}</span>` : ""}</div></li>`).join("")}</ol>` : `<p class="empty-state">Este contacto aún no tiene actividad vinculada.</p>`}
      </section>`;
    refreshIcons();
  } catch (error) {
    content.innerHTML = `<p class="form-message error">${escapeHtml(error.message)}</p>`;
  }
}

function mountAdminInventory() {
  if (typeof window === "undefined") return;
  window.PccAdminInventory?.mount(state, { openListing: editListing, focusListing: focusAdminListing,
    setSection: setAdminSection, renderListings: renderAdminListings, refreshIcons, canManageListings });
}

function renderStats() {
  const records = typeof window !== "undefined" && window.PccAdminInventory
    ? window.PccAdminInventory.currentSnapshot(state.properties, state.adminPortalAreas).records : null;
  const en = state.lang === "en";
  const grid = $("#statsGrid");
  if (grid) grid.innerHTML = ["properties", "developments"].map(entity => {
    const rows = records?.filter(record => record.entity === entity);
    const label = entity === "properties" ? (en ? "Properties" : "Propiedades") : (en ? "Developments" : "Desarrollos");
    const metrics = [
      [rows?.length, "Total", entity],
      [rows?.filter(record => record.quality.complete).length, en ? "Complete" : entity === "properties" ? "Completas" : "Completos", `complete-${entity}`],
      [rows?.filter(record => !record.quality.complete).length, en ? "To complete" : "Por completar", `incomplete-${entity}`],
    ];
    return `<section class="inventory-snapshot" aria-label="${label}">
      <h4><i data-lucide="${entity === "properties" ? "home" : "building-2"}" aria-hidden="true"></i>${label}</h4>
      ${metrics.map(([count, text, metric]) => `<button type="button" data-admin-metric="${metric}"><strong>${count ?? "—"}</strong><span>${text}</span></button>`).join("")}
    </section>`;
  }).join("");
  const metricMarkup = ([value, label, target, scope]) => {
    const shown = value === null || value === undefined ? "Sin datos" : value;
    return `<button class="stat-card" type="button" data-admin-metric="${escapeHtml(target)}" aria-label="${escapeHtml(`${label}: ${shown}. ${scope}. Abrir detalle`)}"><strong>${escapeHtml(shown)}</strong><span>${escapeHtml(label)}</span><small>${escapeHtml(scope)}</small></button>`;
  };
  const operations = $("#adminOperationalStats");
  if (operations) operations.innerHTML = [
    [state.stats.pendingRequests, "Solicitudes pendientes", "pending-requests", "Estado pendiente; sin filtro temporal"],
    [state.stats.newLeads, "Leads nuevos", "new-leads", "Estado nuevo; sin filtro temporal"],
    [state.stats.valuationLeads, "Valoraciones abiertas", "valuations", "Nuevas, contactadas o en revisión"],
    [state.stats.pendingTasks, "Tareas abiertas", "tasks", "Pendientes, en progreso o vencidas"],
    [state.stats.contacts, "Contactos", "contacts", "Total de registros; no ventas confirmadas"],
    [state.stats.searches, "Búsquedas", "analytics", "Contador acumulado; no usuarios únicos"],
    [state.stats.whatsappClicks, "Eventos WhatsApp", "analytics", "Eventos registrados; no mensajes recibidos"],
    [state.stats.generatedDocuments, "Fichas PDF", "pdf", "Documentos generados en las últimas 72 h"],
  ].map(metricMarkup).join("");
  mountAdminInventory();
}

function openAdminMetric(metric) {
  const emptyFilters = { search: "", type: "", zone: "", operation: "", status: "", quality: "" };
  if (["properties", "active-properties", "incomplete-properties", "properties-without-cover"].includes(metric)) {
    state.adminListingFilters = { ...emptyFilters };
    if (metric === "active-properties") state.adminListingFilters.status = "active";
    if (metric === "incomplete-properties") state.adminListingFilters.quality = "incomplete";
    if (metric === "properties-without-cover") state.adminListingFilters.missingCover = true;
    setAdminSection("properties");
    renderAdminListingFilters();
    renderAdminListings();
    $("#adminListingsCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (metric === "pending-requests") {
    state.adminRequestFilter = "pending";
    setAdminSection("requests");
    renderAdminRequests();
    return;
  }
  if (metric === "pending-guest-requests") {
    state.adminGuestRequestFilter = "pending";
    setAdminSection("guest-requests");
    renderAdminGuestRequests();
    return;
  }
  if (["new-leads", "premium-leads"].includes(metric)) {
    clearInquiryContactFilters();
    state.leadFilter = "all";
    state.adminLeadStatusFilter = metric === "new-leads" ? "new" : "all";
    state.adminLeadPriorityFilter = metric === "premium-leads" ? "premium" : "all";
    setAdminSection("leads");
    renderAdminLeads();
    return;
  }
  if (["tasks", "overdue-tasks"].includes(metric)) {
    state.taskFilter = metric === "tasks" ? "open" : "overdue";
    setAdminSection("tasks");
    renderAdminTasks();
    return;
  }
  const section = ["requests", "leads", "valuations", "contacts", "analytics", "pdf"].includes(metric) ? metric : "dashboard";
  setAdminSection(section);
}

function renderAdminInsights() {
  const container = $("#adminInsights");
  if (!container) return;
  const pending = state.requests.filter((request) => request.status === "pending").length;
  const guestPending = (state.guestSaleRequests || []).filter(request => request.status === "pending").length;
  const newLeads = state.leads.filter((lead) => lead.status === "new").length;
  const openTasks = state.tasks.filter(task => taskMatchesDueFilter(task, "open")).length;
  const overdueTasks = state.tasks.filter(task => taskMatchesDueFilter(task, "overdue")).length;
  const en = state.lang === "en";
  const priorityActions = [
    [pending, en ? "Seller requests" : "Solicitudes de vendedores", "pending-requests", "message-circle"],
    ...(guestPending ? [[guestPending, en ? "Guest requests" : "Solicitudes sin registro", "pending-guest-requests", "message-circle"]] : []),
    [newLeads, en ? "New client inquiries" : "Asesorías sin atender", "new-leads", "inbox"],
    [openTasks, en ? "Open tasks" : "Tareas abiertas", "tasks", "list-checks"],
  ].sort((a, b) => b[0] - a[0]);
  container.innerHTML = `
    <section class="dashboard-operations" aria-labelledby="dashboardOperationsTitle">
      <div class="dashboard-operations-heading">
        <div><h3 id="dashboardOperationsTitle">${en ? "Needs your attention" : "Pendientes de atención"}</h3></div>
        ${overdueTasks ? `<button type="button" data-admin-metric="overdue-tasks" class="dashboard-health warning">${overdueTasks} ${en ? "overdue" : "vencidas"} →</button>` : (!state.session?.panelAccess || panelAllows("tasks")) ? `<span class="dashboard-health healthy">${en ? "No overdue tasks" : "Sin tareas vencidas"}</span>` : ""}
      </div>
      <div class="dashboard-priority-list">
        ${priorityActions.map(([value, label, metric, icon], index) => `<button type="button" data-admin-metric="${metric}" class="dashboard-priority-item ${index === 0 && value ? "urgent" : ""}"><i data-lucide="${icon}" aria-hidden="true"></i><span><b>${escapeHtml(label)}</b><small>${value ? (en ? "View list" : "Ver lista") : (en ? "Up to date" : "Al día")}</small></span><strong>${value}</strong></button>`).join("")}
      </div>
    </section>
  `;
  mountAdminInventory();
}

function renderAdminIntegrations() {
  const container = $("#adminIntegrations");
  if (!container) return;
  const labels = { connected: "Conectado", configured: "Configurado", action_required: "Requiere acción", disconnected: "Desconectado", pending: "Pendiente", fallback: "Respaldo activo", disabled: "Desactivado", error: "Error" };
  const icons = { database: "database", whatsapp: "message-circle", email: "mail", maps: "map", openai: "sparkles", storage: "hard-drive", translation: "languages", jobs: "workflow" };
  container.innerHTML = state.integrations.length
    ? state.integrations.map((item) => `<article class="integration-health-item status-${escapeHtml(item.status)}"><div class="integration-health-heading"><i data-lucide="${escapeHtml(icons[item.id] || "activity")}"></i><span><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.detail)}</small></span><strong>${escapeHtml(labels[item.status] || item.status)}</strong></div>${item.id === "email" ? `<label class="integration-test-recipient"><span>Destinatario de prueba</span><input type="email" data-integration-recipient="email" placeholder="correo@dominio.com" autocomplete="email" /></label>` : ""}<div class="integration-test-footer"><span>${item.lastTest ? `<b>Última prueba:</b> ${escapeHtml(item.lastTest.message)}<small>${escapeHtml(formatDate(item.lastTest.testedAt))} · ${escapeHtml(item.lastTest.durationMs || 0)} ms</small>` : "Sin prueba manual registrada."}</span><button class="mini-button" type="button" data-test-integration="${escapeHtml(item.id)}"><i data-lucide="activity"></i>${item.id === "whatsapp" ? "Verificar estado" : "Probar"}</button></div></article>`).join("")
    : `<p class="empty-state">No hay diagnóstico disponible.</p>`;
}

async function testAdminIntegration(id, button) {
  const body = {};
  if (id === "email") body.recipient = $("[data-integration-recipient='email']")?.value.trim() || "";
  setButtonLoading(button, true, "Probando…");
  try {
    const data = await api(`/api/admin/integrations/${encodeURIComponent(id)}/test`, { method: "POST", body, timeoutMs: 30000, retry: false });
    const diagnostic = data.diagnostic;
    const success = diagnostic?.status === "success";
    showToast(diagnostic?.message || (success ? "Prueba completada." : "No se pudo verificar la conexión."), success ? "success" : "error");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
    await refreshAdminIntegrations().catch(() => null);
  }
}

function setupCaptionReview() {
  const panel = $("#captionReview");
  if (!panel) return;
  const path = "/api/admin/data-quality/captions/review";
  const text = $("#reviewText");
  const help = $("#reviewHelp");
  const save = $("#reviewSave");
  const next = $("#reviewNext");
  const open = $("#reviewCaptions");
  const close = $("#reviewClose");
  const photos = $("#reviewPhotos");
  let batch;
  function busy(value) {
    open.disabled = next.disabled = close.disabled = text.disabled = value;
    if (value) save.disabled = true;
  }
  function clear() {
    text.value = "";
    batch = null;
    photos.replaceChildren();
    $("#reviewBody").hidden = true;
    panel.hidden = true;
    save.disabled = true;
  }
  function validate() {
    save.disabled = true;
    const items = [];
    for (const [line, raw] of text.value.split(/\r?\n/).entries()) {
      if (!raw.trim()) continue;
      const photo = batch?.photos[line];
      const [descriptionEs, descriptionEn, extra] = raw.split(/[|\t]/).map(s => s.trim());
      if (!photo || extra !== undefined || descriptionEn === undefined || /[<>]/.test(raw) ||
          (photo.needsEs && !descriptionEs) || (photo.needsEn && !descriptionEn) ||
          descriptionEs.length > 240 || descriptionEn.length > 240) {
        help.textContent = !photo ? "Hay más líneas que fotos." :
          "Revisa la línea " + (line + 1) + ". Usa Español | English, con un máximo de 240 caracteres por idioma.";
        return [];
      }
      const { section, id, index, revision } = photo;
      items.push({ section, id, index, revision, descriptionEs, descriptionEn });
    }
    save.disabled = !items.length;
    help.textContent = items.length ? items.length + " de " + batch.photos.length + " fotos con texto para guardar." :
      "Pulsa una foto para ampliarla. Se conservan los textos que ya existen.";
    return items;
  }
  async function load(offset = 0) {
    busy(true);
    panel.hidden = false;
    $("#reviewHeading").textContent = "Fotos sin pie";
    help.textContent = "Buscando fotos pendientes…";
    try {
      batch = await api(path + "?offset=" + offset, { retry: false });
      const count = batch.pending;
      $("#reviewHeading").textContent = count ? "Fotos sin pie · " + count + (count === 1 ? " pendiente" : " pendientes") : "Pies de foto completos";
      text.value = "";
      photos.innerHTML = batch.photos.map(({ src, needsEs, needsEn }, i) => {
        const label = (i + 1) + (needsEs && needsEn ? "" : needsEs ? " ES" : " EN");
        return `<a href="${escapeHtml(src.replace("w=240", "w=1200"))}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar foto ${i + 1}"><img alt="Foto ${i + 1}" src="${escapeHtml(src)}"><span>${label}</span></a>`;
      }).join("");
      $("#reviewBody").hidden = !count;
      next.hidden = count <= batch.photos.length;
      if (count) validate();
      else help.textContent = "Todas las fotos de propiedades, desarrollos y externas tienen pie en español e inglés.";
      panel.scrollIntoView({ block: "center", behavior: "instant" });
    } catch (error) {
      help.textContent = error.message;
    } finally { busy(false); }
  }
  async function discard() {
    return !text.value.trim() || await confirmAction("Se perderán los textos que aún no guardaste.", "Descartar cambios");
  }
  text.addEventListener("input", validate);
  open.addEventListener("click", async () => { if (await discard()) await load(); });
  close.addEventListener("click", async () => { if (await discard()) clear(); });
  next.addEventListener("click", async () => { if (await discard()) await load(batch.start + batch.photos.length); });
  save.addEventListener("click", async () => {
    const items = validate();
    if (!items.length) return;
    busy(true);
    help.textContent = "Guardando pies de foto…";
    try {
      const { count } = await api(path, { method: "POST", body: { items } });
      $("#inventoryCaptionStatus").textContent = count === 1 ? "Se completó una foto." : "Se completaron " + count + " fotos.";
      clear();
      await load();
    } catch (error) {
      busy(false);
      save.disabled = false;
      help.textContent = error.message;
    }
  });
  $("#logoutButton")?.addEventListener("click", clear);
}

let captionProgressTimer;
async function inventoryCaptionProgress(action) {
  const button = $("#completeInventoryCaptions");
  const output = $("#inventoryCaptionStatus");
  if (!button || !output) return;
  window.clearTimeout(captionProgressTimer);
  button.disabled = true;
  try {
    const progress = await api("/api/admin/data-quality/captions", action
      ? { method: "POST", body: { action } } : { retry: false });
    const labels = { properties: "Propiedades", developments: "Desarrollos", external: "Externas" };
    const counts = Object.entries(progress.groups || {}).map(([key, group]) =>
      `${labels[key]} · ${group.filled} fotos actualizadas · ${group.pending} pendientes de ${group.total}`);
    const running = progress.stopping ? "Deteniendo el análisis…" : "Analizando fotos. Puedes salir de esta página.";
    output.textContent = [progress.running ? running : progress.message, progress.error, ...counts,
      progress.conflicts ? `${progress.conflicts} fichas cambiaron durante el análisis y se omitieron.` : ""].filter(Boolean).join("\n");
    button.dataset.action = progress.running ? "stop" : "start";
    button.textContent = progress.running ? "Detener análisis" : "Completar pies de foto";
    button.disabled = Boolean(progress.running && progress.stopping);
    if (progress.running) captionProgressTimer = window.setTimeout(() => void inventoryCaptionProgress(), 8000);
  } catch (error) {
    output.textContent = error.message;
    button.textContent = "Consultar estado";
    button.dataset.action = "";
    button.disabled = false;
  }
}

function renderAdminDataQuality() {
  const container = $("#adminDataQuality");
  if (!container) return;
  const report = state.dataQuality || {};
  const summary = report.summary || {};
  container.innerHTML = `
    <div class="quality-summary-grid">
      <article><span>Propiedades revisadas</span><strong>${escapeHtml(summary.propertiesReviewed || 0)}</strong></article>
      <article><span>Fichas por mejorar</span><strong>${escapeHtml(summary.incompleteProperties || 0)}</strong></article>
      <article><span>Grupos de contactos posibles duplicados</span><strong>${escapeHtml(summary.duplicateContactGroups || 0)}</strong></article>
      <article><span>Grupos de propiedades posibles duplicadas</span><strong>${escapeHtml(summary.duplicatePropertyGroups || 0)}</strong></article>
    </div>
    <div class="data-quality-columns">
      <section><h3>Publicaciones incompletas</h3>${(report.incomplete || []).slice(0, 20).map((item) => `<button type="button" data-quality-property="${escapeHtml(item.id)}"><span><b>${escapeHtml(item.title)}</b><small>MLS# ${escapeHtml(item.mls || "-")} · ${escapeHtml((item.missing || []).join(", "))}</small></span><strong>${escapeHtml(item.score)}%</strong></button>`).join("") || `<p class="empty-state">No se detectaron fichas incompletas.</p>`}</section>
      <section><h3>Candidatos duplicados</h3>${[...(report.duplicateContacts || []), ...(report.duplicateProperties || [])].slice(0, 16).map((group) => `<article><b>${escapeHtml(group.key)}</b><span>${escapeHtml(group.candidates?.map((item) => item.name || item.title).join(" · ") || "")}</span><small>Revisión humana requerida; no se fusionó ni eliminó nada.</small></article>`).join("") || `<p class="empty-state">No se detectaron grupos duplicados.</p>`}</section>
    </div>`;
}

function renderCopilotContext() {
  const label = $("#copilotContextLabel");
  if (!label) return;
  const feature = state.copilotFeatures.find((item) => item.section === state.adminSection);
  label.textContent = `Contexto: ${feature?.name || state.adminSection || "Dashboard"}`;
}

function addCopilotMessage(role, content, meta = {}) {
  const conversation = $("#copilotConversation");
  if (!conversation) return;
  const article = document.createElement("div");
  article.className = `copilot-message ${role}`;
  article.innerHTML = `<strong>${role === "user" ? "Tú" : "Copilot"}</strong><p>${escapeHtml(content).replace(/\n/g, "<br>")}</p>${meta.suggestedSection ? `<button type="button" data-copilot-open-section="${escapeHtml(meta.suggestedSection)}">Abrir ${escapeHtml(meta.suggestedLabel || meta.suggestedSection)}</button>` : ""}${role === "assistant" && meta.responseId ? `<div class="copilot-feedback" data-copilot-feedback-group="${escapeHtml(meta.responseId)}"><span>¿Fue útil?</span><button type="button" data-copilot-feedback="positive" data-response-id="${escapeHtml(meta.responseId)}" title="Respuesta útil" aria-label="Respuesta útil"><i data-lucide="thumbs-up"></i></button><button type="button" data-copilot-feedback="negative" data-response-id="${escapeHtml(meta.responseId)}" title="Respuesta no útil" aria-label="Respuesta no útil"><i data-lucide="thumbs-down"></i></button></div>` : ""}`;
  conversation.append(article);
  conversation.scrollTop = conversation.scrollHeight;
}

function renderCopilotFeedbackSummary() {
  const container = $("#copilotFeedbackSummary");
  if (!container) return;
  const rates = state.copilotFeedbackSummary?.rates || [];
  const positive = Number(rates.find((item) => item.feedback === "positive")?.count || 0);
  const negative = Number(rates.find((item) => item.feedback === "negative")?.count || 0);
  const total = positive + negative;
  container.innerHTML = total
    ? `<span>Calidad del Copilot</span><strong>${Math.round((positive / total) * 100)}% útil</strong><small>${positive} positivas · ${negative} negativas</small>`
    : `<span>Calidad del Copilot</span><small>Aún no hay valoraciones.</small>`;
}

async function submitCopilotFeedback(responseId, feedback, button) {
  try {
    await api("/api/admin/copilot/feedback", { method: "POST", body: { responseId, feedback } });
    button.closest("[data-copilot-feedback-group]")?.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
    const data = await api("/api/admin/copilot/feedback-summary", { timeoutMs: 15000, retry: false });
    state.copilotFeedbackSummary = data;
    renderCopilotFeedbackSummary();
    showToast("Valoración guardada.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function copilotActionPayload(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  const base = { title: values.title, description: values.note, note: values.note, entityType: values.entityType, entityId: values.entityId, assignedTo: values.assignedTo, dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null, status: values.status };
  if (values.actionType === "create_crm_note") base.contactId = values.entityId;
  if (values.actionType === "complete_task") base.taskId = values.entityId;
  if (values.actionType === "update_request_status") {
    base.requestId = values.entityId;
    base.requestTable = values.entityType === "lead" ? "lead_request" : "seller_request";
  }
  return { actionType: values.actionType, payload: base };
}

async function copilotActionPreviewSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Preparando…");
  setFormMessage($("#copilotActionMessage"), "");
  try {
    const data = await api("/api/admin/copilot/actions/preview", { method: "POST", body: copilotActionPayload(form) });
    state.pendingCopilotAction = data;
    $("#copilotActionChanges").innerHTML = `<strong>${escapeHtml(data.preview?.title || data.actionType)}</strong>${(data.preview?.changes || []).map((change) => `<div class="copilot-change"><span>${escapeHtml(change.field)}</span><del>${escapeHtml(change.from ?? "Sin valor")}</del><i data-lucide="arrow-right"></i><ins>${escapeHtml(change.to ?? "Sin valor")}</ins></div>`).join("")}`;
    $("#copilotActionPreview").hidden = false;
    refreshIcons();
  } catch (error) {
    setFormMessage($("#copilotActionMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function confirmCopilotAction() {
  const action = state.pendingCopilotAction;
  if (!action?.actionId) return;
  const button = $("#confirmCopilotAction");
  setButtonLoading(button, true, "Ejecutando…");
  try {
    await api(`/api/admin/copilot/actions/${encodeURIComponent(action.actionId)}/confirm`, { method: "POST" });
    state.pendingCopilotAction = null;
    $("#copilotActionPreview").hidden = true;
    $("#copilotActionForm").reset();
    setFormMessage($("#copilotActionMessage"), "Acción confirmada y registrada en auditoría.");
    adminResourceReads.clear();
    showToast("Acción completada.");
  } catch (error) {
    setFormMessage($("#copilotActionMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function cancelCopilotAction() {
  const action = state.pendingCopilotAction;
  if (action?.actionId) await api(`/api/admin/copilot/actions/${encodeURIComponent(action.actionId)}/cancel`, { method: "POST" }).catch(() => null);
  state.pendingCopilotAction = null;
  $("#copilotActionPreview").hidden = true;
  setFormMessage($("#copilotActionMessage"), "Acción cancelada. No se modificó información.");
}

async function refreshAdminIntegrations() {
  const data = await api("/api/admin/integrations", { timeoutMs: 25000, retry: false });
  state.integrations = data.integrations || [];
  renderAdminIntegrations();
  refreshIcons();
}

async function refreshAdminDataQuality() {
  state.dataQuality = await api("/api/admin/data-quality", { timeoutMs: 25000, retry: false });
  renderAdminDataQuality();
}

function toggleAdminGlobalSearch(open = true) {
  const panel = $("#adminGlobalSearch");
  if (!panel) return;
  panel.hidden = !open;
  $("#openAdminGlobalSearch")?.setAttribute("aria-expanded", String(open));
  if (open) {
    renderAdminCommandPalette();
    $("#adminGlobalSearchInput")?.focus();
  } else {
    $("#adminGlobalSearchInput").value = "";
    $("#adminGlobalSearchResults").innerHTML = "";
    $("#openAdminGlobalSearch")?.focus({preventScroll: true});
  }
}

function adminCommandMarkup(query = "") {
  const en = state.lang === "en";
  const commands = [
    ...(canManageListings() ? [
      ["new-property", "home", t("adminJumpNew"), t("panelCreatePropertyHint")],
      ["new-development", "building-2", t("panelCreateDevelopment"), t("panelCreateDevelopmentHint")],
      ["new-external-property", "handshake", t("panelCreateExternal"), t("panelCreateExternalHint")],
    ] : []),
    ["contacts", "users", panelAllows("contacts", "write") ? (en ? "New contact" : "Nuevo contacto") : (en ? "Contacts" : "Contactos"), en ? "Open the contact directory" : "Abrir el directorio de contactos"],
    ["tasks", "list-checks", panelAllows("tasks", "write") ? (en ? "New task" : "Nueva tarea") : (en ? "Tasks" : "Tareas"), en ? "Open tasks and follow-up" : "Abrir seguimiento y tareas"],
    ["blog", "newspaper", panelAllows("blog", "write") ? (en ? "New article" : "Nuevo artículo") : (en ? "Blog articles" : "Artículos del blog"), en ? "View articles" : "Ver artículos"],
    ["properties", "home", en ? "Inventory" : "Inventario", en ? "Find listings" : "Buscar publicaciones"],
    ["property-map", "map", t("propertyMapTitle"), en ? "Locate a property" : "Ubicar una propiedad"],
    ["development-map", "map", t("developmentMapTitle"), en ? "Locate a development" : "Ubicar un desarrollo"],
    ["external-property-map", "map", t("externalMapTitle"), en ? "Private inventory" : "Inventario privado"],
    ["mailing", "mail", en ? "Email" : "Correo", en ? "Prepare and send an email" : "Preparar y enviar un correo"],
    ["copilot", "sparkles", en ? "Open Copilot" : "Abrir Copilot", en ? "Get help using the panel" : "Consultar la guía del panel"],
  ];
  const normalized = String(query || "").toLocaleLowerCase("es-MX").trim();
  const visible = commands.filter(([section, , title, detail]) => panelSectionAllowed(section)
    && (!normalized || `${title} ${detail}`.toLocaleLowerCase("es-MX").includes(normalized)));
  return visible.length
    ? `<div class="command-palette-label">${en ? "Actions" : "Acciones"}</div>${visible.map(([section, icon, title, detail]) => `<button type="button" data-global-result-section="${section}" data-global-result-id=""><i data-lucide="${icon}" aria-hidden="true"></i><span><b>${escapeHtml(title)}</b><small>${escapeHtml(detail)}</small></span></button>`).join("")}`
    : "";
}

function renderAdminCommandPalette(query = "") {
  const results = $("#adminGlobalSearchResults");
  if (!results) return;
  results.innerHTML = adminCommandMarkup(query);
  refreshIcons();
}

async function runAdminGlobalSearch() {
  const input = $("#adminGlobalSearchInput");
  const results = $("#adminGlobalSearchResults");
  if (!input || !results) return;
  const text = input.value.trim();
  if (text.length < 2) {
    renderAdminCommandPalette(text);
    return;
  }
  const en = state.lang === "en";
  const commands = adminCommandMarkup(text);
  if (!panelAllows("global-search")) {
    results.innerHTML = commands || `<p>${en ? "No matching panel actions." : "No hay acciones del panel que coincidan."}</p>`;
    refreshIcons();
    return;
  }
  results.innerHTML = commands + `<p class="is-loading">${en ? "Searching…" : "Buscando…"}</p>`;
  const stillCurrent = () => !$("#adminGlobalSearch")?.hidden && input.value.trim() === text;
  try {
    const data = await api(`/api/admin/global-search?q=${encodeURIComponent(text)}`, { timeoutMs: 15000, retry: false });
    if (!stillCurrent()) return;
    const records = data.results?.length
      ? data.results.map((item) => `<button type="button" data-global-result-section="${escapeHtml(item.section)}" data-global-result-id="${escapeHtml(item.id)}"><span><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.type)} · ${escapeHtml(item.detail || "")}</small></span><i data-lucide="arrow-right"></i></button>`).join("")
      : "";
    results.innerHTML = commands + records || `<p>${en ? "No results found." : "No se encontraron resultados."}</p>`;
    refreshIcons();
  } catch (error) {
    if (stillCurrent()) results.innerHTML = commands + `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

async function copilotSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const question = form.question.value.trim();
  const submit = form.querySelector('button[type="submit"]');
  if (!question) return;
  addCopilotMessage("user", question);
  form.question.value = "";
  setButtonLoading(submit, true, "Consultando…");
  setFormMessage($("#copilotMessage"), "Consultando documentación y herramientas seguras…");
  try {
    const data = await api("/api/admin/copilot/query", {
      method: "POST",
      body: { question, context: { module: state.adminSection, section: state.adminSection, entityType: state.detailPropertyId ? "property" : "", entityId: state.detailPropertyId || "" } },
      timeoutMs: 30000,
      retry: false,
    });
    const feature = state.copilotFeatures.find((item) => item.section === data.suggestedSection);
    addCopilotMessage("assistant", data.answer, { suggestedSection: data.suggestedSection, suggestedLabel: feature?.name, responseId: data.responseId });
    if (data.selection) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ghost-button";
      button.textContent = `Abrir los ${data.selection.ids.length} registros`;
      button.addEventListener("click", () => {
        setAdminSection(data.selection.entity);
        state.adminListingFilters = { search: "", type: "", zone: "", operation: "", status: "all", quality: "", ...data.selection.filters, ids: data.selection.ids };
        renderAdminListings();
      });
      $("#copilotConversation").lastElementChild?.append(button);
    }
    setFormMessage($("#copilotMessage"), data.fallback ? "Respuesta generada con el registro interno porque el proveedor de IA no estuvo disponible." : `Fuente: ${data.tool || "documentación interna"}.`);
  } catch (error) {
    addCopilotMessage("assistant", "Puerto Cancún Copilot no está disponible temporalmente. El resto del panel continúa funcionando.");
    setFormMessage($("#copilotMessage"), error.message, true);
  } finally {
    setButtonLoading(submit, false);
  }
}

function renderAdminPrompts() {
  const list = $("#adminPromptList");
  if (!list) return;
  const prompts = Array.isArray(state.adminPrompts) ? state.adminPrompts : [];
  if (!prompts.length) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(t("adminPromptsEmpty"))}</p>`;
    return;
  }
  list.innerHTML = prompts
    .map(
      (prompt) => `
        <details>
          <summary>${escapeHtml(prompt.title)}</summary>
          <p>${escapeHtml(prompt.body)}</p>
        </details>
      `
    )
    .join("");
}

let catalogIndex;

function renderLocationCatalogs() {
  const list = $("#locationCatalogList");
  if (!list) return;
  const filters = state.catalogFilters || { search: "", type: "" };
  const search = normalizeSearchText(filters.search);
  if (catalogIndex?.source !== state.locationOptions) {
    const source = state.locationOptions;
    const byId = new Map(source.map((item) => [item.id, item]));
    const counts = { state: 0, city: 0, zone: 0, neighborhood: 0 };
    const children = new Map();
    const paths = new Map();
    const terms = new Map();
    for (const item of source) {
      const path = locationOptionPath(item, byId);
      paths.set(item.id, path);
      terms.set(item.id, normalizeSearchText(`${path} ${catalogTypeMeta(item.type).label}`));
      if (Object.hasOwn(counts, item.type)) counts[item.type]++;
      children.set(item.parentId, (children.get(item.parentId) || 0) + 1);
    }
    const order = Object.keys(counts);
    const collator = new Intl.Collator("es", { sensitivity: "base" });
    const options = [...source].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || collator.compare(paths.get(a.id), paths.get(b.id)));
    catalogIndex = { source, options, counts, children, paths, terms };
  }
  const { options: allOptions, counts, children, paths, terms } = catalogIndex;
  const summary = $("#catalogSummary");
  if (summary) {
    summary.innerHTML = [
      ["map-pinned", "Total de lugares", allOptions.length],
      ["map", "Estados", counts.state],
      ["building-2", "Municipios", counts.city],
      ["route", "Zonas", counts.zone],
      ["home", "Colonias", counts.neighborhood],
    ]
      .map(([icon, label, value]) => `<article><i data-lucide="${icon}"></i><div><strong>${value}</strong><span>${label}</span></div></article>`)
      .join("");
  }
  const tabs = $("#catalogLevelTabs");
  if (tabs) {
    const tabOptions = [
      ["", "Todos", allOptions.length],
      ["state", "Estados", counts.state],
      ["city", "Municipios", counts.city],
      ["zone", "Zonas", counts.zone],
      ["neighborhood", "Colonias", counts.neighborhood],
    ];
    tabs.innerHTML = tabOptions
      .map(
        ([value, label, count]) =>
          `<button type="button" class="${filters.type === value ? "is-active" : ""}" data-catalog-level="${value}"><span>${label}</span><b>${count}</b></button>`
      )
      .join("");
  }
  const options = allOptions.filter((option) => {
    if (filters.type && option.type !== filters.type) return false;
    if (!search) return true;
    return terms.get(option.id).includes(search);
  });
  const pageSize = 25;
  const scope = JSON.stringify([search, filters.type]);
  if (state.catalogPageScope !== scope) state.catalogPage = 1;
  state.catalogPageScope = scope;
  const pages = Math.max(1, Math.ceil(options.length / pageSize));
  const page = Math.min(state.catalogPage || 1, pages);
  state.catalogPage = page;
  const resultCount = $("#catalogResultCount");
  if (resultCount) resultCount.textContent = `${options.length} ${options.length === 1 ? "ubicación" : "ubicaciones"}`;
  list.innerHTML = options.length
    ? options.slice((page - 1) * pageSize, page * pageSize)
        .map((option) => {
          const meta = catalogTypeMeta(option.type);
          const nextType = nextCatalogType(option.type);
          const childCount = children.get(option.id) || 0;
          const properties = Number(option.propertyCount || 0);
          return `
            <article class="catalog-entry ${option.isActive === false ? "is-inactive" : ""} ${$("#locationCatalogForm")?.elements.id.value === option.id ? "is-editing" : ""}">
              <div class="catalog-entry-icon"><i data-lucide="${meta.icon}"></i></div>
              <div class="catalog-entry-copy">
                <div class="catalog-entry-name">
                  <strong>${escapeHtml(option.name)}</strong>
                  <span class="catalog-type-badge">${escapeHtml(meta.label)}</span>
                  ${option.isActive === false ? `<span class="catalog-status-badge">Inactivo</span>` : ""}
                </div>
                <small>${escapeHtml(paths.get(option.id))}</small>
              </div>
              <div class="catalog-entry-metrics">
                <span><b>${properties}</b> propiedad${properties === 1 ? "" : "es"}</span>
                ${nextType ? `<span><b>${childCount}</b> subnivel${childCount === 1 ? "" : "es"}</span>` : ""}
              </div>
              <div class="catalog-actions">
                ${nextType ? `<button class="catalog-child-button" type="button" data-add-location-child="${escapeHtml(option.id)}"><i data-lucide="corner-down-right"></i> Agregar debajo</button>` : ""}
                <button class="catalog-icon-button" type="button" data-edit-location="${escapeHtml(option.id)}" aria-label="Editar ${escapeHtml(option.name)}" title="Editar"><i data-lucide="pencil"></i></button>
                <button class="catalog-icon-button" type="button" data-toggle-location="${escapeHtml(option.id)}" aria-label="${option.isActive ? "Desactivar" : "Activar"} ${escapeHtml(option.name)}" title="${option.isActive ? "Desactivar" : "Activar"}"><i data-lucide="${option.isActive ? "eye-off" : "eye"}"></i></button>
                <button class="catalog-icon-button danger" type="button" data-delete-location="${escapeHtml(option.id)}" aria-label="Eliminar ${escapeHtml(option.name)}" title="Eliminar"><i data-lucide="trash-2"></i></button>
              </div>
            </article>
          `;
        })
        .join("")
    : `<div class="catalog-empty-state"><i data-lucide="search-x"></i><h3>No encontramos ubicaciones</h3><p>Prueba otro término o limpia los filtros. También puedes agregar este lugar al catálogo.</p><button class="primary-button" type="button" data-new-location>Agregar ubicación</button></div>`;
  if (pages > 1) list.insertAdjacentHTML("afterbegin", `<nav class="pcc-pagination" aria-label="Páginas de ubicaciones"><button type="button" class="mini-button" data-catalog-page="-1" ${page === 1 ? "disabled" : ""}>Anterior</button><span>Página ${page} de ${pages}</span><button type="button" class="mini-button" data-catalog-page="1" ${page === pages ? "disabled" : ""}>Siguiente</button></nav>`);
  refreshIcons();
}

function catalogTypeMeta(type) {
  return {
    state: { label: "Estado", icon: "map" },
    city: { label: "Municipio", icon: "building-2" },
    zone: { label: "Zona", icon: "route" },
    neighborhood: { label: "Colonia", icon: "home" },
  }[type] || { label: "Ubicación", icon: "map-pin" };
}

function nextCatalogType(type) {
  return { state: "city", city: "zone", zone: "neighborhood" }[type] || "";
}

function locationOptionPath(option, byId) {
  const parts = [];
  const visited = new Set();
  let current = option;
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    parts.unshift(current.name);
    if (!current.parentId) break;
    current = byId ? byId.get(current.parentId) : state.locationOptions.find((item) => item.id === current.parentId);
  }
  return parts.join(" › ");
}

function renderCatalogParentOptions() {
  const form = $("#locationCatalogForm");
  if (!form) return;
  const type = form.elements.type.value;
  const parentSelect = form.elements.parentId;
  const parentType = type === "city" ? "state" : type === "zone" ? "city" : type === "neighborhood" ? "zone" : "";
  parentSelect.innerHTML = `<option value="">${escapeHtml(t("noParent"))}</option>`;
  if (!parentType) {
    parentSelect.disabled = true;
    return;
  }
  parentSelect.disabled = false;
  locationOptionsByType(parentType).forEach((option) => {
    parentSelect.append(new Option(locationOptionPath(option), option.id));
  });
}

async function refreshLocationOptions() {
  const data = await api("/api/location-options");
  state.locationOptions = data.options || [];
  refreshLocationSelects();
  renderCatalogParentOptions();
  renderLocationCatalogs();
}

async function locationCatalogSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#catalogFormMessage");
  setFormMessage(message, "");
  try {
    const id = form.elements.id.value;
    await api(id ? `/api/admin/location-options/${encodeURIComponent(id)}` : "/api/admin/location-options", {
      method: id ? "PUT" : "POST",
      body: {
        type: form.type.value,
        parentId: form.parentId.value,
        name: form.name.value.trim(),
        sortOrder: Number(form.sortOrder.value || 0),
        isActive: form.isActive.checked,
      },
    });
    resetCatalogForm();
    await refreshLocationOptions();
    setFormMessage(message, t("catalogSaved"));
  } catch (error) {
    setFormMessage(message, error.message, true);
  }
}

function editLocationOption(id) {
  const option = state.locationOptions.find((item) => item.id === id);
  const form = $("#locationCatalogForm");
  if (!option || !form) return;
  form.elements.id.value = option.id;
  form.elements.type.value = option.type;
  renderCatalogParentOptions();
  form.elements.parentId.value = option.parentId || "";
  form.elements.name.value = option.name;
  form.elements.sortOrder.value = option.sortOrder || 0;
  form.elements.isActive.checked = option.isActive !== false;
  $("#catalogFormTitle").textContent = `Editar ${option.name}`;
  $("#catalogFormContext").textContent = `Ruta actual: ${locationOptionPath(option)}`;
  $("#catalogEditor")?.classList.add("is-editing");
  renderLocationCatalogs();
  form.elements.name.focus({ preventScroll: true });
  $("#catalogEditor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function prepareChildLocation(parentId) {
  const parent = state.locationOptions.find((item) => item.id === parentId);
  const childType = parent ? nextCatalogType(parent.type) : "";
  const form = $("#locationCatalogForm");
  if (!parent || !childType || !form) return;
  resetCatalogForm();
  form.elements.type.value = childType;
  renderCatalogParentOptions();
  form.elements.parentId.value = parent.id;
  const childLabel = catalogTypeMeta(childType).label.toLowerCase();
  $("#catalogFormTitle").textContent = `Agregar ${childLabel}`;
  $("#catalogFormContext").textContent = `Se guardará dentro de ${locationOptionPath(parent)}.`;
  form.elements.name.focus({ preventScroll: true });
  $("#catalogEditor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function toggleLocationOption(id) {
  const option = state.locationOptions.find((item) => item.id === id);
  if (!option) return;
  const operation = beginOperation(option.isActive ? "Desactivando ubicación" : "Activando ubicación", option.name || option.label || "");
  try {
    await api(`/api/admin/location-options/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { isActive: !option.isActive },
    });
    await refreshLocationOptions();
    setFormMessage($("#catalogFormMessage"), t("catalogSaved"));
  } catch (error) {
    setFormMessage($("#catalogFormMessage"), error.message, true);
  } finally { operation.remove(); }
}

function resetCatalogForm() {
  const form = $("#locationCatalogForm");
  if (!form) return;
  form.reset();
  form.elements.id.value = "";
  form.elements.isActive.checked = true;
  form.elements.sortOrder.value = "0";
  renderCatalogParentOptions();
  $("#catalogFormTitle").textContent = "Agregar ubicación";
  $("#catalogFormContext").textContent = "Selecciona el nivel y su ubicación superior. Los campos se adaptan automáticamente.";
  $("#catalogEditor")?.classList.remove("is-editing");
  setFormMessage($("#catalogFormMessage"), "");
  renderLocationCatalogs();
}

async function deleteLocationOption(id) {
  try {
    await api(`/api/admin/location-options/${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshLocationOptions();
    setFormMessage($("#catalogFormMessage"), t("catalogDeleted"));
  } catch (error) {
    setFormMessage($("#catalogFormMessage"), error.message, true);
  }
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function populateAdminListingFilter(select, values, current, emptyLabel) {
  if (!select) return;
  select.innerHTML = "";
  select.append(new Option(emptyLabel, ""));
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b)).forEach((value) => select.append(new Option(value, value)));
  select.value = current || "";
}

function renderAdminListingFilters() {
  const filters = state.adminListingFilters;
  const inventory = state.properties.filter((property) =>
    state.adminSection === "developments"
      ? property.publicationSection === "developments"
      : property.publicationSection !== "developments"
  );
  const search = $("#adminListingSearch");
  if (search && search.value !== filters.search) search.value = filters.search;
  populateAdminListingFilter($("#adminListingTypeFilter"), inventory.map((item) => item.type), filters.type, "Todos");
  populateAdminListingFilter($("#adminListingZoneFilter"), inventory.map((item) => item.zone), filters.zone, "Todas");
  if ($("#adminListingOperationFilter")) $("#adminListingOperationFilter").value = filters.operation;
  if ($("#adminListingStatusFilter")) $("#adminListingStatusFilter").value = filters.status;
  if ($("#adminListingQualityFilter")) $("#adminListingQualityFilter").value = filters.quality;
  if ($("#adminListingSort")) $("#adminListingSort").value = state.adminListingSort;
}

function renderAdminListings() {
  const list = $("#adminListings");
  if (!list || !["properties", "developments"].includes(state.adminSection)) return;
  renderListingDraftShelf();
  const developmentInventory = state.adminSection === "developments";
  const inventoryModule = typeof window !== "undefined" ? window.PccAdminInventory : null;
  const contract = typeof window !== "undefined" ? window.PccInventory : null;
  const priceSort = ["price_asc", "price_desc"].includes(state.adminListingSort);
  const records = inventoryModule?.currentSnapshot(state.properties, state.adminPortalAreas).records;
  const source = records ? records.map((record) => record.property) : state.properties;
  const sorted = priceSort && inventoryModule
    ? inventoryModule.sortListingsByPrice(source, state.adminListingSort === "price_desc" ? "desc" : "asc")
    : [...source].sort((a, b) => {
    const time = (item, key) => new Date(item[key] || item.createdAt || 0).getTime() || 0;
    switch (state.adminListingSort) {
      case "title_asc": return localizedTitle(a).localeCompare(localizedTitle(b), state.lang);
      case "created_asc": return time(a, "createdAt") - time(b, "createdAt");
      case "updated_desc": return time(b, "updatedAt") - time(a, "updatedAt");
      default: return time(b, "createdAt") - time(a, "createdAt");
    }
  });
  const inventory = sorted.filter((property) => {
    const entity = contract?.entityOf(property) || (property.publicationSection === "developments" ? "developments" : "properties");
    return entity === (developmentInventory ? "developments" : "properties");
  });
  const filters = state.adminListingFilters;
  const filterSummary = $("#adminListingFiltersSummary");
  if (filterSummary) {
    const active = [filters.type, filters.zone, filters.operation, filters.status].filter(Boolean).length;
    const sorted = state.adminListingSort && state.adminListingSort !== "created_desc";
    const count = active + Number(Boolean(sorted));
    const label = state.lang === "en" ? "Filters and sorting" : "Filtros y orden";
    filterSummary.textContent = `${label}${count ? ` · ${count} ${state.lang === "en" ? "active" : count === 1 ? "activo" : "activos"}` : ""}`;
  }
  const search = normalizeSearchText(filters.search);
  const matchingIds = records && new Set(inventoryModule.selectRecords(records, filters, developmentInventory ? "developments" : "properties").map((record) => record.id));
  const properties = matchingIds
    ? inventory.filter((property) => matchingIds.has(property.id))
    : inventory.filter((property) => {
    if (!filters.status && ["draft", "archived"].includes(property.status)) return false;
    if (filters.type && property.type !== filters.type) return false;
    if (filters.zone && property.zone !== filters.zone) return false;
    if (filters.operation && property.operation !== filters.operation) return false;
    if (filters.status && filters.status !== "all" && property.status !== filters.status) return false;
    if (Array.isArray(filters.ids) && !filters.ids.map(String).includes(String(property.id))) return false;
    const completeness = contract?.quality(property) || property.completeness || { complete: false };
    if (filters.quality === "incomplete" && completeness.complete) return false;
    if (filters.quality === "ready" && !completeness.complete) return false;
    if (filters.location && typeof window !== "undefined" && (window.PccInventory.resolveLocation(property).id || "pending") !== filters.location) return false;
    if (filters.featured && !property.featured) return false;
    if (filters.missingCover && storedImages(property).length > 0) return false;
    if (!search) return true;
    const haystack = normalizeSearchText(
      [
        property.id, localizedTitle(property), property.titleEs, property.titleEn, property.zone, property.city, property.state,
        property.neighborhood, property.address, property.mapPlace, property.type, property.operation, property.status,
        property.mls, localizedDescription(property), ...(Array.isArray(property.keywords) ? property.keywords : []),
      ].join(" ")
    );
    return haystack.includes(search);
  });
  const summary = $("#adminListingSummary");
  if (summary) {
    const featured = inventory.filter((property) => property.featured && !["draft", "archived"].includes(property.status)).length;
    const archived = inventory.filter((property) => property.status === "archived").length;
    const drafts = inventory.filter((property) => property.status === "draft").length;
    const current = inventory.length - archived - drafts;
    summary.textContent = state.lang === "en"
      ? `${properties.length} shown · ${current} in general inventory · ${drafts} drafts · ${archived} removed · ${featured} featured`
      : `${properties.length} mostrados · ${current} en inventario general · ${drafts} borradores · ${archived} eliminados · ${featured} destacados`;
  }
  if (!properties.length) {
    const filtered = search || filters.type || filters.zone || filters.operation || filters.status || filters.quality || filters.missingCover || filters.location || filters.featured || Array.isArray(filters.ids);
    list.innerHTML = `<p class="empty-state">${escapeHtml(filtered ? t("noListingMatches") : t("listingsEmpty"))}</p>`;
    mountAdminInventory();
    return;
  }
  const pageSize = 20;
  const pages = Math.ceil(properties.length / pageSize);
  const scope = JSON.stringify([developmentInventory, filters, state.adminListingSort]);
  if (state.adminListingPageScope && state.adminListingPageScope !== scope) state.adminListingPage = 1;
  state.adminListingPageScope = scope;
  const page = Math.min(pages, Math.max(1, state.adminListingPage || 1));
  state.adminListingPage = page;
  const offset = (page - 1) * pageSize;
  let previousPriceGroup = null;
  list.innerHTML = properties.slice(offset, offset + pageSize)
    .map((property) => {
      const group = priceSort && inventoryModule ? inventoryModule.priceGroupOf(property) : null;
      const groupHeading = group && previousPriceGroup !== group.key
        ? `<h3 class="pcc-price-group-heading">${escapeHtml(group.label)}<small>${group.comparable ? "Orden por importe original dentro de este grupo; sin conversión. Precios ausentes al final." : "Criterios pendientes de confirmar; sin orden numérico."}</small></h3>` : "";
      if (group) previousPriceGroup = group.key;
      const developmentMode = property.publicationSection === "developments";
      const description = localizedDescription(property);
      const excerpt = truncateText(description, 180);
      const hasMore = description.length > excerpt.length;
      const freshnessDays = property.lastVerifiedAt
        ? Math.floor((Date.now() - new Date(property.lastVerifiedAt).getTime()) / 86400000)
        : null;
      const freshnessLabel = freshnessDays === null
        ? t("unverifiedInventory")
        : freshnessDays <= 30
          ? freshnessDays === 1 ? t("verifiedDayAgo") : t("verifiedDaysAgo").replace("{days}", freshnessDays)
          : t("reviewAvailabilityDays").replace("{days}", freshnessDays);
      return `
        ${groupHeading}<div class="listing-item detailed-listing" data-pcc-listing-id="${escapeHtml(property.id)}">
          <img src="${escapeHtml(primaryImage(property))}" alt="${escapeHtml(localizedTitle(property))}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(fallbackImage)}';" />
          <div class="listing-content">
            <div class="listing-heading">
              <div>
                <span class="status ${property.featured ? "approved" : ""}">${escapeHtml(property.featured ? t("navFeatured") : displayType(property.type))}</span>
                <span class="status status-${escapeHtml(property.status || "active")}">${escapeHtml(propertyStatusLabel(property.status))}</span>
                <h3>${escapeHtml(localizedTitle(property))}</h3>
              </div>
              <strong>${escapeHtml(developmentMode ? t("developmentEntity") : formatPriceSummary(property))}</strong>
            </div>
            <p>${escapeHtml([displayLocation(property), displayType(property.type), property.mls ? `${t("mls")} ${property.mls}` : ""].filter(Boolean).join(" · "))}</p>
            ${
              Array.isArray(property.keywords) && property.keywords.length
                ? `<div class="listing-keywords">${property.keywords.slice(0, 10).map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("")}</div>`
                : ""
            }
            <div class="listing-facts" ${developmentMode ? "hidden" : ""}>
              <span>${escapeHtml(property.beds || 0)} ${escapeHtml(t("bedShort"))}</span>
              <span>${escapeHtml(property.baths || 0)} ${escapeHtml(t("bathShort"))}</span>
              <span>${escapeHtml(property.area || 0)} ${escapeHtml(t("sqmBuild"))}</span>
              <span>${escapeHtml(property.operation === "rent" ? t("rent") : t("sale"))}</span>
              <span class="inventory-freshness ${freshnessDays === null || freshnessDays > 90 ? "needs-review" : ""}">${escapeHtml(freshnessLabel)}</span>
            </div>
            ${
              Array.isArray(property.qualityMissing) && property.qualityMissing.length
                ? `<p class="quality-missing">${escapeHtml(t("propertyQualityMissing"))}: ${escapeHtml(property.qualityMissing.slice(0, 5).join(", "))}</p>`
                : ""
            }
            <p class="listing-excerpt">${escapeHtml(excerpt)}</p>
            ${
              hasMore
                ? `<details class="listing-more"><summary>${escapeHtml(t("showMore"))}</summary><p>${escapeHtml(description)}</p></details>`
                : ""
            }
            <label class="checkbox-row inventory-visibility"><input type="checkbox" data-listing-visibility="${escapeHtml(property.id)}" ${property.isPublic && property.status === "active" ? "checked" : ""} ${property.status === "archived" ? "disabled" : ""} /><span>${state.lang === "en" ? "Visible on website" : "Visible en la web"}</span></label>
            <div class="item-actions">
              <button class="mini-button primary" type="button" data-edit-listing="${escapeHtml(property.id)}">${escapeHtml(t("edit"))}</button>
              <button class="mini-button" type="button" data-status-listing="${escapeHtml(property.id)}" data-status-value="active">${escapeHtml(property.status === "archived" ? t("restoreListing") : t("markActive"))}</button>
              <button class="mini-button" type="button" data-status-listing="${escapeHtml(property.id)}" data-status-value="disabled">${escapeHtml(t("markDisabled"))}</button>
              <button class="mini-button" type="button" data-status-listing="${escapeHtml(property.id)}" data-status-value="sold">${escapeHtml(t("markSold"))}</button>
              <button class="mini-button" type="button" data-feature-listing="${escapeHtml(property.id)}" data-feature-value="${property.featured ? "false" : "true"}">${escapeHtml(property.featured ? t("removeFeatured") : t("featureListing"))}</button>
              <button class="mini-button" type="button" data-duplicate-listing="${escapeHtml(property.id)}">${escapeHtml(t("duplicateListing"))}</button>
              <button class="mini-button pdf-institutional-button" type="button" data-generate-property-pdf="${escapeHtml(property.id)}" data-pdf-mode="branded">${escapeHtml(t("institutionalPdf"))}</button>
              <button class="mini-button pdf-neutral-button" type="button" data-generate-property-pdf="${escapeHtml(property.id)}" data-pdf-mode="neutral">${escapeHtml(t("neutralPdf"))}</button>
              <button class="pdf-share-trigger mini" type="button" data-open-pdf-share="property" data-share-property="${escapeHtml(property.id)}" aria-label="Compartir ficha PDF de ${escapeHtml(localizedTitle(property))}" title="Compartir ficha PDF"><i data-lucide="share-2"></i></button>
              <button class="mini-button" type="button" data-pdf-property="${escapeHtml(property.id)}">${escapeHtml(t("configurePdf"))}</button>
              <button class="mini-button" type="button" data-detail="${escapeHtml(property.id)}">${escapeHtml(t("publicDetail"))}</button>
              <button class="mini-button" type="button" data-review-property-quality="${escapeHtml(property.id)}">${escapeHtml(t("reviewQuality"))}</button>
              <button class="mini-button" type="button" data-verify-property="${escapeHtml(property.id)}">${escapeHtml(t("confirmAvailability"))}</button>
              <button class="mini-button" type="button" data-property-history="${escapeHtml(property.id)}">${escapeHtml(t("listingHistory"))}</button>
              ${property.status === "archived" ? "" : `<button class="mini-button danger" type="button" data-delete-listing="${escapeHtml(property.id)}">${escapeHtml(developmentMode ? state.lang === "en" ? "Delete development" : "Eliminar desarrollo" : state.lang === "en" ? "Delete property" : "Eliminar propiedad")}</button>`}
            </div>
          </div>
        </div>
      `;
    })
    .join("");
  if (pages > 1) {
    list.insertAdjacentHTML("afterbegin", `<nav aria-label="Páginas de inventario" class="pcc-pagination pcc-list-pages"><button class="mini-button" type="button" data-list-page="-1" aria-label="Página anterior" ${page === 1 ? "disabled" : ""}>Anterior</button><span aria-live="polite">Página ${page} de ${pages} · ${offset + 1}–${Math.min(offset + pageSize, properties.length)} de ${properties.length}</span><button class="mini-button" type="button" data-list-page="1" aria-label="Página siguiente" ${page === pages ? "disabled" : ""}>Siguiente</button></nav>`);
  }
  if (!canManageListings()) {
    list.querySelectorAll("[data-edit-listing], [data-status-listing], [data-feature-listing], [data-duplicate-listing], [data-delete-listing], [data-verify-property], [data-listing-visibility]").forEach(control => { control.disabled = true; });
  }
  mountAdminInventory();
  refreshIcons();
}

function focusAdminListing(id) {
  const property = state.properties.find((item) => item.id === id);
  if (!property) return;
  setAdminSection(property.publicationSection === "developments" ? "developments" : "properties");
  state.adminListingFilters.search = id;
  state.adminListingFilters.status = ["draft", "archived"].includes(property.status) ? property.status : "";
  renderAdminListingFilters();
  renderAdminListings();
}

function externalPropertyStatusLabel(status) {
  if (state.lang === "en") return ({ draft: "Draft", available: "Available", reserved: "Reserved", unavailable: "Unavailable", sold: "Sold", rented: "Rented", archived: "Archived" })[status] || "Draft";
  return ({
    draft: "Borrador",
    available: "Disponible",
    reserved: "Reservada",
    unavailable: "No disponible",
    sold: "Vendida",
    rented: "Rentada",
    archived: "Archivada",
  })[status] || "Borrador";
}

function formatExternalPropertyPrice(property) {
  const amount = Number(property?.price);
  if (!Number.isFinite(amount) || amount <= 0) return state.lang === "en" ? "Price on request" : "Precio a consultar";
  return `${property.currency || "USD"} $${new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(amount)}${property.priceUnit === "sqm" ? " / m²" : ""}`;
}

function renderExternalPropertyFilters() {
  const filters = state.externalPropertyFilters;
  const facets = state.externalPropertyFacets || {};
  populateAdminListingFilter($("#externalPropertyTypeFilter"), facets.types || [], filters.type, state.lang === "en" ? "All" : "Todos");
  populateAdminListingFilter($("#externalPropertyZoneFilter"), facets.zones || [], filters.zone, state.lang === "en" ? "All" : "Todas");
  const values = {
    externalPropertySearch: filters.search,
    externalPropertyOperationFilter: filters.operation,
    externalPropertyStatusFilter: filters.status,
    externalPropertyMinPrice: filters.minPrice,
    externalPropertyMaxPrice: filters.maxPrice,
    externalPropertySort: filters.sort,
  };
  Object.entries(values).forEach(([id, value]) => {
    const field = $(`#${id}`);
    if (field && field.value !== String(value ?? "")) field.value = value ?? "";
  });
}

function externalPropertySearchParams() {
  const filters = state.externalPropertyFilters;
  const pagination = state.externalPropertyPagination;
  const params = new URLSearchParams({
    limit: String(pagination.limit || 60),
    offset: String(pagination.offset || 0),
    sort: filters.sort || "updated_desc",
  });
  ["search", "type", "zone", "operation", "status", "minPrice", "maxPrice"].forEach((key) => {
    if (filters[key] !== "" && filters[key] !== null && filters[key] !== undefined) params.set(key, String(filters[key]));
  });
  return params;
}

async function refreshExternalPropertyInventory({ resetPage = false } = {}) {
  if (resetPage) state.externalPropertyPagination.offset = 0;
  const list = $("#externalPropertyList");
  if (list) list.innerHTML = '<div class="loading-inline"><span class="loading-spinner"></span><span>Actualizando inventario externo...</span></div>';
  try {
    if (!await readAdminResource("external", `external-properties?${externalPropertySearchParams()}`, true)) return;
    renderExternalPropertyFilters();
    renderExternalProperties();
  } catch (error) {
    if (list) list.innerHTML = `<p class="form-message error">${escapeHtml(error.message)}</p>`;
  }
}

function renderExternalProperties() {
  const list = $("#externalPropertyList");
  if (!list) return;
  const en = state.lang === "en";
  const editable = canManageListings();
  const pagination = state.externalPropertyPagination || { total: 0, limit: 60, offset: 0 };
  const facets = state.externalPropertyFacets || { total: 0, archived: 0 };
  const properties = state.externalProperties || [];
  const summary = $("#externalPropertySummary");
  if (summary) summary.textContent = en ? `${pagination.total || 0} results · ${facets.total || 0} records · ${facets.archived || 0} archived` : `${pagination.total || 0} resultados · ${facets.total || 0} registros · ${facets.archived || 0} archivados`;
  list.innerHTML = properties.length
    ? properties.map((property) => {
        const contact = property.externalContact || {};
        const location = [property.neighborhood, property.zone, property.city, property.state].filter(Boolean).filter((value, index, values) => values.indexOf(value) === index).join(", ");
        const title = (en && property.titleEn) || property.titleEs;
        const details = [
          property.beds ? `${property.beds} ${en ? "beds" : "rec."}` : "",
          property.baths ? `${property.baths} ${en ? "baths" : "baños"}` : "",
          property.area ? `${property.area} ${en ? "m² built" : "m² construcción"}` : "",
          property.lot ? `${property.lot} ${en ? "m² land" : "m² terreno"}` : "",
        ].filter(Boolean);
        return `<article class="listing-item detailed-listing external-property-item">
          <div class="external-property-media"><span class="external-badge">EXT</span>${property.image ? `<img src="${escapeHtml(property.image)}?w=640" alt="${escapeHtml(title)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(fallbackImage)}';" />` : `<div class="external-image-placeholder"><i data-lucide="image-off"></i><span>${en ? "No photos" : "Sin fotografías"}</span></div>`}</div>
          <div class="listing-content">
            <div class="listing-heading"><div><span class="status status-${escapeHtml(property.status)}">${escapeHtml(externalPropertyStatusLabel(property.status))}</span><span class="external-reference">${escapeHtml(property.referenceCode)}</span><h3>${escapeHtml(title)}</h3></div><strong>${escapeHtml(formatExternalPropertyPrice(property))}</strong></div>
            <p>${escapeHtml([property.type, property.operation === "rent" ? (en ? "Rent" : "Renta") : (en ? "Sale" : "Venta"), location].filter(Boolean).join(" · "))}</p>
            ${details.length ? `<div class="listing-facts">${details.map((detail) => `<span>${escapeHtml(detail)}</span>`).join("")}</div>` : ""}
            ${property.features?.length || property.amenities?.length ? `<div class="listing-keywords">${[...(property.features || []), ...(property.amenities || [])].slice(0, 10).map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : ""}
            <div class="external-contact-summary"><i data-lucide="lock-keyhole"></i><div><span>${en ? "Private source" : "Origen privado"}</span><strong>${escapeHtml([contact.name, contact.company].filter(Boolean).join(" · ") || (en ? "Unspecified" : "Sin identificar"))}</strong><small>${escapeHtml([contact.whatsapp || contact.phone, contact.email].filter(Boolean).join(" · ") || (en ? "No contact details" : "Sin contacto registrado"))}</small></div></div>
            <p class="listing-excerpt">${escapeHtml(truncateText((en && property.descriptionEn) || property.descriptionEs || property.additionalInformation || "", 190))}</p>
            <div class="item-actions external-property-actions">
              ${editable ? `<button class="mini-button primary" type="button" data-edit-external-property="${escapeHtml(property.id)}"><i data-lucide="pencil"></i><span>${en ? "Edit" : "Editar"}</span></button>` : ""}
              <button class="mini-button" type="button" data-preview-external-property="${escapeHtml(property.id)}"><i data-lucide="eye"></i><span>${en ? "Preview" : "Vista previa"}</span></button>
              ${editable ? `<button class="mini-button external-share-action" type="button" data-share-external-property="${escapeHtml(property.id)}"><i data-lucide="share-2"></i><span>${en ? "Share listing" : "Compartir ficha"}</span></button>
              <details class="external-manage"><summary>${en ? "More actions" : "Más acciones"}</summary><div class="item-actions">
              <button class="mini-button" type="button" data-duplicate-external-property="${escapeHtml(property.id)}"><i data-lucide="copy"></i><span>${en ? "Duplicate" : "Duplicar"}</span></button>
              <label class="external-inline-status"><span>${en ? "Status" : "Estado"}</span><select data-external-property-status="${escapeHtml(property.id)}">${["available", "draft", "reserved", "unavailable", "sold", "rented", "archived"].map((status) => `<option value="${status}" ${property.status === status ? "selected" : ""}>${escapeHtml(externalPropertyStatusLabel(status))}</option>`).join("")}</select></label>
              ${property.status === "archived" ? "" : `<button class="mini-button danger" type="button" data-delete-external-property="${escapeHtml(property.id)}"><i data-lucide="trash-2"></i><span>${en ? "Remove" : "Eliminar"}</span></button>`}
              </div></details>` : ""}
            </div>
          </div>
        </article>`;
      }).join("")
    : `<p class="empty-state">${en ? "No external listings match this view." : "No hay fichas externas en esta vista."}</p>`;
  const paginationNode = $("#externalPropertyPagination");
  const pageLabel = $("#externalPropertyPageLabel");
  const total = Number(pagination.total || 0);
  const limit = Number(pagination.limit || 60);
  const offset = Number(pagination.offset || 0);
  if (paginationNode) {
    paginationNode.hidden = total <= limit;
    const previous = paginationNode.querySelector('[data-external-page="previous"]');
    const next = paginationNode.querySelector('[data-external-page="next"]');
    if (previous) previous.disabled = offset <= 0;
    if (next) next.disabled = offset + limit >= total;
  }
  if (pageLabel) pageLabel.textContent = total ? `${offset + 1}-${Math.min(total, offset + limit)} ${en ? "of" : "de"} ${total}` : (en ? "0 results" : "0 resultados");
  refreshIcons();
}

function renderExternalPropertyImagePreview() {
  const form = $("#externalPropertyForm");
  const preview = $("#externalPropertyImagePreview");
  if (!form || !preview) return;
  const images = safeParseImages(form.dataset.currentImages);
  const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
  const grid = preview.querySelector(".image-preview-grid");
  grid.innerHTML = images.map((src, index) => `<article class="image-preview-item" data-external-image-index="${index}">
    <span class="image-order">${index === 0 ? "PORTADA" : index + 1}</span>
    <img src="${escapeHtml(src)}" alt="Vista previa ${index + 1}" loading="lazy" />
    <label class="image-caption-field"><span>Descripción en español</span><textarea rows="2" maxlength="500" data-external-image-description="es" data-image-index="${index}">${escapeHtml(metadata[index].descriptionEs)}</textarea></label>
    <label class="image-caption-field"><span>Description in English</span><textarea rows="2" maxlength="500" data-external-image-description="en" data-image-index="${index}">${escapeHtml(metadata[index].descriptionEn)}</textarea></label>
    <div class="image-preview-actions"><button type="button" data-move-external-image="up" data-image-index="${index}" aria-label="Mover a la izquierda" ${index === 0 ? "disabled" : ""}><i data-lucide="arrow-left"></i></button><button type="button" data-move-external-image="down" data-image-index="${index}" aria-label="Mover a la derecha" ${index === images.length - 1 ? "disabled" : ""}><i data-lucide="arrow-right"></i></button><button type="button" class="danger" data-remove-external-image="${index}" aria-label="Eliminar imagen"><i data-lucide="trash-2"></i></button></div>
  </article>`).join("");
  preview.hidden = images.length === 0;
  refreshIcons();
}

function setExternalPropertyImages(images, metadata = null) {
  const form = $("#externalPropertyForm");
  if (!form) return;
  const list = (Array.isArray(images) ? images : []).filter(Boolean).slice(0, IMAGE_MAX_COUNT);
  form.dataset.currentImages = JSON.stringify(list);
  form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(metadata ?? form.dataset.imageMetadata, list.length));
  form.dataset.mediaDirty = "true";
  renderExternalPropertyImagePreview();
}

function moveExternalPropertyImage(from, to) {
  const form = $("#externalPropertyForm");
  const images = safeParseImages(form?.dataset.currentImages);
  const metadata = normalizedImageMetadata(form?.dataset.imageMetadata, images.length);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= images.length || to >= images.length || from === to) return;
  const [image] = images.splice(from, 1);
  const [caption] = metadata.splice(from, 1);
  images.splice(to, 0, image);
  metadata.splice(to, 0, caption);
  setExternalPropertyImages(images, metadata);
}

function updateExternalEditorHeading() {
  const title = $("#externalPropertiesTitle"), form = $("#externalPropertyForm");
  if (!title || !form) return;
  const en = state.lang === "en";
  const editing = Boolean(formField(form, "id")?.value);
  title.textContent = state.adminSection !== "new-external-property" ? t("externalPropertiesLabel")
    : editing ? (en ? "Edit external property" : "Editar propiedad externa") : (en ? "Add external property" : "Agregar propiedad externa");
  const label = $("#externalPropertySubmit span");
  if (label) label.textContent = editing ? (en ? "Save changes" : "Guardar cambios") : (en ? "Save external listing" : "Guardar ficha externa");
  refreshExternalLinkedPlace(form);
}

function refreshExternalLinkedPlace(form) {
  const hint=$("#externalLinkedPlace"), id=formField(form,"developmentId")?.value;
  const project=id && state.properties.find(p=>p.id===id && p.publicationSection==="developments");
  const name=project && (project.titleEs || project.titleEn || "").replace(/\s*\(original\)$/i,"");
  hint.hidden=!id;
  hint.textContent=!id ? "" : name ? (state.lang==="en"?"Linked to ":"Vinculado a ")+name
    : state.lang==="en"?"Development linked":"Desarrollo vinculado";
}

function confirmDiscardExternalChanges() {
  return confirmAction(state.lang === "en" ? "Discard the unsaved changes to this external listing?" : "¿Descartar los cambios sin guardar en esta ficha externa?",
    state.lang === "en" ? "Discard changes" : "Descartar cambios");
}

function bindExternalLocationSearch(form) {
  if (!form) return;
  const field=name=>formField(form,name);
  const locations=window.PccListingDevelopmentLocation;
  const fold=window.PccInventory.fold;
  const normalizeZone=raw=>locations.placeName("zone",raw,placeContext(form));
  function zones(){
    const data=[...state.properties.filter(p=>p.publicationSection==="developments"),...state.externalProperties];
    return locations.placeRows("zone",placeContext(form),state.locationOptions,data);
  }
  function developments(){
    return locations.projectRows(state.properties,placeContext(form),"",field("developmentId").value);
  }
  function detach(){
    resetMapPickerForForm(form);
    if (!field("developmentId").value) return;
    field("developmentId").value="";
    refreshExternalLinkedPlace(form);
    for(const key of ["address","mapPlace","latitude","longitude"]) field(key).value="";
    delete form.dataset.developmentPrecision;
    updateMapPickerForForm(form);
  }
  function clearZone(){
    detach();
    field("neighborhood").value="";
  }
  for(const key of ["state","city"]) field(key).addEventListener("input",()=>{
    clearZone();
    field("zone").value="";
  });
  for(const key of ["latitude","longitude"]) field(key).addEventListener("input",()=>delete form.dataset.developmentPrecision);
  const english=state.lang==="en";
  bindLocationPicker(field("zone"),{
    placeholder:english?"Find or enter an area":"Busca o escribe una zona",
    rows:zones,
    edit:clearZone,
    commit:()=>{field("zone").value=normalizeZone(field("zone").value);},
    choose:row=>{
      if(fold(row.name)!==fold(normalizeZone(field("zone").value))) clearZone();
      field("zone").value=row.name;
      updateMapPickerForForm(form);
    },
  });
  bindLocationPicker(field("neighborhood"),{
    placeholder:english?"Development, MLS or neighborhood":"Desarrollo, MLS o colonia",
    rows:developments,
    edit:detach,
    empty:()=>state.lang==="en"?"No linked projects here. You can enter a neighborhood.":"Sin desarrollos coincidentes. Puedes escribir una colonia.",
    choose:row=>{
      resetMapPickerForForm(form);
      const location=locations.fromDevelopment(row.p);
      field("developmentId").value=row.p.id;
      refreshExternalLinkedPlace(form);
      field("neighborhood").value=row.name;
      for(const name of ["state","city"]) if(location[name]) field(name).value=locations.placeName(name,location[name],location);
      field("zone").value=normalizeZone(location.zone) || field("zone").value;
      for(const name of ["address","mapPlace","latitude","longitude"]) field(name).value=location[name] ?? "";
      form.dataset.developmentPrecision=location.locationPrecision;
      updateMapPickerForForm(form);
    },
  });
}

function resetExternalPropertyForm() {
  const form = $("#externalPropertyForm");
  if (!form) return;
  delete form.dataset.expectedUpdatedAt;
  delete form.dataset.fromMap;
  delete form.dataset.developmentPrecision;
  formField(form, "developmentId").value = "";
  cancelFormImageProcessing(form);
  form.reset();
  formField(form, "id").value = "";
  formField(form, "state").value = "Quintana Roo";
  formField(form, "city").value = "Cancún";
  formField(form, "status").value = "available";
  form.dataset.currentImages = "[]";
  form.dataset.imageMetadata = "[]";
  form.dataset.mediaDirty = "false";
  form.dataset.dirty = "false";
  delete form.dataset.idempotencyKey;
  form.querySelectorAll(".external-form-group").forEach(group => { group.open = false; });
  formField(form, "externalContactName").setCustomValidity("");
  updateExternalEditorHeading();
  const deleteButton = $("#deleteExternalPropertyFromForm");
  if (deleteButton) {
    deleteButton.hidden = true;
    deleteButton.dataset.externalPropertyId = "";
  }
  formField(form, "imageFile").value = "";
  refreshLocationSelects();
  resetMapPickerForForm(form);
  renderExternalPropertyImagePreview();
  setFormMessage($("#externalPropertyFormMessage"), "");
}

function editExternalProperty(id, fromMap = null) {
  const property = fromMap || state.externalProperties.find((item) => item.id === id);
  if (!property) return;
  setAdminSection("new-external-property");
  if (state.adminSection !== "new-external-property") return;
  const form = $("#externalPropertyForm");
  form.dataset.expectedUpdatedAt = property.updatedAt || "";
  if (fromMap) {
    form.dataset.fromMap = "true";
    updateInventoryBackLinks();
  }
  const contact = property.externalContact || {};
  resetMapPickerForForm(form);
  form.dataset.developmentPrecision = property.locationPrecision || "";
  formField(form, "originPending").checked = !contact.name && !contact.company;
  const values = {
    developmentId: property.developmentId,
    id: property.id, title: property.titleEs, titleEn: property.titleEn, type: property.type,
    operation: property.operation, status: property.status, currency: property.currency, price: property.price ?? "",
    priceUnit: property.priceUnit, state: property.state, city: property.city, zone: property.zone,
    neighborhood: property.neighborhood, address: property.address, latitude: property.latitude ?? "",
    longitude: property.longitude ?? "", mapPlace: property.mapPlace, beds: property.beds || "",
    baths: property.baths || "", parking: property.parking || "", area: property.area || "", lot: property.lot || "",
    features: (property.features || []).join(", "), amenities: (property.amenities || []).join(", "),
    keywords: (property.keywords || []).join(", "), description: property.descriptionEs,
    descriptionEn: property.descriptionEn, additionalInformation: property.additionalInformation,
    externalContactName: contact.name, externalCompany: contact.company, referenceCode: property.referenceCode,
    externalPhone: contact.phone, externalWhatsapp: contact.whatsapp, externalEmail: contact.email,
    internalNotes: contact.internalNotes, externalAdditionalInfo: contact.additionalInfo,
  };
  Object.entries(values).forEach(([name, value]) => {
    const field = formField(form, name);
    if (field) field.value = value ?? "";
  });
  form.dataset.currentImages = JSON.stringify(property.images || []);
  form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(property.imageMetadata, property.images?.length || 0));
  form.dataset.mediaDirty = "false";
  form.dataset.dirty = "false";
  formField(form, "imageFile").value = "";
  updateExternalEditorHeading();
  const deleteButton = $("#deleteExternalPropertyFromForm");
  if (deleteButton) {
    deleteButton.hidden = property.status === "archived";
    deleteButton.dataset.externalPropertyId = property.id;
  }
  refreshLocationSelects();
  updateMapPickerForForm(form);
  renderExternalPropertyImagePreview();
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function externalPropertySubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const agent = formField(form, "externalContactName");
  const originPending = formField(form, "originPending")?.checked === true;
  agent.setCustomValidity(originPending || agent.value.trim() || formField(form, "externalCompany").value.trim() ? "" :
    state.lang === "en" ? "Enter the agent’s name or the company name." : "Indica el nombre del agente o de su empresa.");
  if (!formImagesReady(form, $("#externalPropertyFormMessage"))) return;
  if (form.dataset.saving === "true" || !form.reportValidity()) return;
  const field = (name) => formField(form, name);
  const id = field("id").value;
  const images = safeParseImages(form.dataset.currentImages);
  const payload = {
    title: field("title").value.trim(), titleEn: field("titleEn").value.trim(), type: field("type").value,
    operation: field("operation").value, status: field("status").value, currency: field("currency").value,
    price: field("price").value, priceUnit: field("priceUnit").value, state: field("state").value,
    city: field("city").value, zone: field("zone").value, neighborhood: field("neighborhood").value,
    developmentId: field("developmentId").value, originPending,
    address: field("address").value.trim(), latitude: field("latitude").value, longitude: field("longitude").value,
    mapPlace: field("mapPlace").value, locationPrecision: field("latitude").value && field("longitude").value ? form.dataset.developmentPrecision || "exact" : "approximate",
    googleMapsUrl: googleMapsSearchUrl(mapQueryFromForm(form)), beds: field("beds").value,
    baths: field("baths").value, parking: field("parking").value, area: field("area").value, lot: field("lot").value,
    features: field("features").value, amenities: field("amenities").value, keywords: field("keywords").value,
    description: field("description").value, descriptionEn: field("descriptionEn").value,
    additionalInformation: field("additionalInformation").value, externalContactName: field("externalContactName").value,
    externalCompany: field("externalCompany").value, referenceCode: field("referenceCode").value,
    externalPhone: field("externalPhone").value, externalWhatsapp: field("externalWhatsapp").value,
    externalEmail: field("externalEmail").value, internalNotes: field("internalNotes").value,
    externalAdditionalInfo: field("externalAdditionalInfo").value,
    imageMetadata: normalizedImageMetadata(form.dataset.imageMetadata, images.length),
    expectedUpdatedAt: id ? form.dataset.expectedUpdatedAt || state.externalProperties.find((property) => property.id === id)?.updatedAt || null : null,
  };
  if (id && form.dataset.mediaDirty !== "true") payload.preserveImages = true;
  else if (images.length) payload.images = images;
  else payload.removeImage = true;
  const idempotencyKey = id ? "" : form.dataset.idempotencyKey || globalThis.crypto?.randomUUID?.() || `external-${Date.now()}`;
  if (!id) form.dataset.idempotencyKey = idempotencyKey;
  const button = $("#externalPropertySubmit");
  form.dataset.saving = "true";
  setButtonLoading(button, true, "Guardando...");
  setFormMessage($("#externalPropertyFormMessage"), "Guardando la publicación externa y su galería privada...");
  try {
    await api(id ? `/api/admin/external-properties/${encodeURIComponent(id)}` : "/api/admin/external-properties", {
      method: id ? "PUT" : "POST",
      body: payload,
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
      timeoutMs: 60000,
    });
    await refreshExternalPropertyInventory({ resetPage: true });
    form.dataset.saving = "false";
    form.dataset.dirty = "false";
    setAdminSection(form.dataset.fromMap === "true" ? "external-property-map" : "external-properties");
    showToast(id ? (state.lang === "en" ? "External listing updated." : "Ficha externa actualizada.") :
      (state.lang === "en" ? "Listing saved to private inventory." : "Ficha guardada en el inventario privado."));
  } catch (error) {
    setFormMessage($("#externalPropertyFormMessage"), error.message, true);
    showToast(error.message, "error");
  } finally {
    form.dataset.saving = "false";
    setButtonLoading(button, false);
    updateExternalEditorHeading();
  }
}

async function deleteExternalProperty(id) {
  if (!(await confirmAction("La publicación dejará de estar disponible y sus enlaces privados se desactivarán. Podrás verla con el filtro Archivada.", "Eliminar publicación externa"))) return;
  try {
    await api(`/api/admin/external-properties/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (formField($("#externalPropertyForm"), "id")?.value === id) resetExternalPropertyForm();
    await refreshExternalPropertyInventory({ resetPage: true });
    setAdminSection("external-properties");
    showToast("Publicación externa eliminada del inventario activo.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function updateExternalPropertyStatus(id, status) {
  try {
    await api(`/api/admin/external-properties/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status } });
    await refreshExternalPropertyInventory();
    showToast("Estado de la publicación externa actualizado.");
  } catch (error) {
    showToast(error.message, "error");
    await refreshExternalPropertyInventory();
  }
}

async function duplicateExternalProperty(id) {
  try {
    await api(`/api/admin/external-properties/${encodeURIComponent(id)}/duplicate`, { method: "POST" });
    await refreshExternalPropertyInventory({ resetPage: true });
    showToast("Se creó una copia privada en estado borrador.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function closeExternalShareModal() {
  const modal = $("#externalShareModal");
  if (modal) modal.hidden = true;
  if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.classList.remove("modal-open");
}

function openExternalShareModal(id) {
  const property = state.externalProperties.find((item) => item.id === id);
  const modal = $("#externalShareModal");
  const form = $("#externalShareForm");
  if (!property || !modal || !form) return;
  form.reset();
  formField(form, "propertyId").value = property.id;
  $("#externalSharePropertyTitle").textContent = `${property.referenceCode} · ${property.titleEs}`;
  modal.hidden = false;
  form.requestSubmit();
  document.body.classList.add("modal-open");
  refreshIcons();
}

function privateExternalPreviewUrl(id) {
  return `/api/admin/external-properties/${encodeURIComponent(id)}/preview`;
}

function previewExternalProperty(id) {
  window.open(privateExternalPreviewUrl(id), "_blank", "noopener");
}

function canSearchExternalProperties() {
  return state.session?.role === "admin" && (canManageListings() || state.session.internalRole === "viewer");
}

async function matchExternalProperties(text) {
  if (!canSearchExternalProperties() || !text || text.length > 120) return [];
  const data = await api(`/api/admin/external-properties/lookup?${new URLSearchParams({ q: text })}`, {
    cache: "no-store", retry: false, timeoutMs: 8000
  });
  return data.matches;
}

function externalMatchesPanel(matches) {
  const panel = document.createElement("section");
  panel.className = "external-search-matches";
  const heading = document.createElement("h3");
  heading.textContent = state.lang === "en" ? "External properties · Staff only" : "Propiedades externas · Solo equipo";
  const list = document.createElement("ul");
  for (const property of matches) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = privateExternalPreviewUrl(property.id);
    link.textContent = (state.lang === "en" && property.titleEn) || property.titleEs;
    item.append(link, document.createTextNode([property.zone, property.reference].filter(Boolean).map(value => " · " + value).join("")));
    list.append(item);
  }
  panel.append(heading, list);
  return panel;
}

async function updateCatalogExternalMatches() {
  const container = document.querySelector("[data-catalog-root]");
  const search = container?.querySelector('input[name="q"]');
  const term = search?.value.trim();
  if (!canSearchExternalProperties() || !term) return;
  try {
    const matches = await matchExternalProperties(term);
    if (matches.length && container.isConnected && search.value.trim() === term && canSearchExternalProperties()) {
      container.querySelector(".external-search-matches")?.remove();
      container.querySelector(".public-catalog-toolbar")?.after(externalMatchesPanel(matches));
    }
  } catch {
    if (container.isConnected && search.value.trim() === term) showToast(state.lang === "en" ? "External inventory could not be checked." : "No se pudo consultar el inventario externo.");
  }
}

async function externalShareSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const id = formField(form, "propertyId").value;
  const current = () => !$("#externalShareModal").hidden && formField(form,"propertyId").value === id;
  const en = state.lang === "en";
  const result = $("#externalShareResult");
  result.hidden = button.hidden = true;
  $("#externalShareUrl").value = "";
  for (const a of result.querySelectorAll("a")) a.removeAttribute("href");
  setFormMessage($("#externalShareMessage"), en ? "Preparing private link…" : "Preparando enlace privado…");
  try {
    const data = await api("/api/admin/external-properties/"+encodeURIComponent(id)+"/share", {method:"POST",body:{includeContact:false}});
    if (!current()) return;
    $("#externalShareSummary").textContent = data.message.split("\n").slice(0,-1).join("\n").replace(/\*/g,"");
    $("#externalShareUrl").value = data.shareUrl;
    $("#externalShareWhatsapp").href = data.whatsappUrl;
    $("#externalSharePdf").href = data.pdfUrl;
    result.hidden = false;
    const expires = new Date(data.expiresAt).toLocaleString(en?"en-US":"es-MX",{dateStyle:"medium",timeStyle:"short"});
    setFormMessage($("#externalShareMessage"),(en?"Expires ":"Vence el ")+expires);
  } catch (error) {
    if (!current()) return;
    button.hidden = false;
    setFormMessage($("#externalShareMessage"), error.message, true);
  }
}

function qualityLevelLabel(level) {
  if (level === "premium") return t("qualityPremium");
  if (level === "ready") return t("qualityReady");
  if (level === "needs_work") return t("qualityNeedsWork");
  return t("qualityIncomplete");
}

function nextActionForLead(lead) {
  const payload = lead.payload || {};
  if (!lead.phone && !lead.email) return state.lang === "en" ? "Request contact details" : "Pedir datos de contacto";
  if (leadCategory(lead.leadType) === "valuation") return state.lang === "en" ? "Prepare valuation range" : "Preparar rango de valoracion";
  if (leadCategory(lead.leadType) === "property_contact") return state.lang === "en" ? "Send property details" : "Enviar detalles de propiedad";
  if (payload.zone && payload.propertyType) return state.lang === "en" ? "Match with active listings" : "Cruzar con propiedades activas";
  return state.lang === "en" ? "Contact and qualify" : "Contactar y calificar";
}

function formatMaybePrice(value, currency = "USD", maximumFractionDigits = 0) {
  const number = Number(value || 0);
  if (!number) return "-";
  if (!currency) {
    return `${new Intl.NumberFormat(state.lang === "en" ? "en-US" : "es-MX").format(number)} (${state.lang === "en" ? "currency unspecified" : "moneda sin indicar"})`;
  }
  const locale = currency === "MXN" ? "es-MX" : "en-US";
  return `${currency} $${new Intl.NumberFormat(locale, { maximumFractionDigits }).format(number)}`;
}

function valuationStatusLabel(status) {
  if (status === "in_review" || status === "in_analysis") return state.lang === "en" ? "In analysis" : "En analisis";
  if (status === "valuation_sent") return t("leadStatusContacted");
  if (status === "closed") return t("leadStatusClosed");
  return t("leadStatusNew");
}

function renderAdminValuations() {
  const list = $("#adminValuations");
  if (!list) return;
  const valuations = [...state.valuations].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  if (!valuations.length) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(t("noValuations"))}</p>`;
    return;
  }
  list.innerHTML = valuations
    .map((valuation) => {
      const range =
        valuation.lowRange || valuation.highRange
          ? `${formatMaybePrice(valuation.lowRange)} - ${formatMaybePrice(valuation.highRange)}`
          : "-";
      return `
        <article class="wide-row valuation-row">
          <div class="wide-row-main">
            <span class="status ${escapeHtml(valuation.status || "new")}">${escapeHtml(valuationStatusLabel(valuation.status))}</span>
            <h3>${escapeHtml(valuation.ownerName || "-")}</h3>
            <p>${escapeHtml(valuation.zone || "-")} · ${escapeHtml(valuation.propertyType || "-")} · ${escapeHtml(formatDate(valuation.createdAt))}</p>
          </div>
          <div class="wide-row-metrics">
            <div><span>${escapeHtml(t("price"))}</span><strong>${escapeHtml(formatMaybePrice(valuation.expectedPrice, valuation.expectedCurrency || null, 2))}</strong></div>
            <div><span>${escapeHtml(t("suggestedPrice"))}</span><strong>${escapeHtml(formatMaybePrice(valuation.suggestedPrice))}</strong></div>
            <div><span>${escapeHtml(t("lowRange"))} / ${escapeHtml(t("highRange"))}</span><strong>${escapeHtml(range)}</strong></div>
            <div><span>${escapeHtml(t("confidenceLevel"))}</span><strong>${escapeHtml(valuation.confidenceLevel || "manual")}</strong></div>
          </div>
          <p>${escapeHtml(truncateText(valuation.comments || "", 220))}</p>
          <div class="item-actions">
            ${valuation.country ? `<span>${escapeHtml(valuation.country)} (${escapeHtml(valuation.prefix)})</span>` : ""}
            ${valuation.phone ? `<a class="mini-button primary" href="https://wa.me/${valuation.country ? String(valuation.phone).replace(/\D/g, "") : leadPhoneForWhatsApp(valuation.phone)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("respondWhatsApp"))}</a>` : ""}
            ${valuation.email ? `<button class="mini-button" type="button" data-compose-email data-email="${escapeHtml(valuation.email)}" data-email-name="${escapeHtml(valuation.ownerName || "")}" data-email-context="Valoracion inmobiliaria">${escapeHtml(t("respondEmail"))}</button>` : ""}
            <button class="mini-button" type="button" data-task-from="valuation" data-task-title="${escapeHtml(`Seguimiento valoracion ${valuation.ownerName || ""}`)}" data-related-id="${escapeHtml(valuation.requestId || valuation.id)}">${escapeHtml(t("createTask"))}</button>
            ${!String(valuation.id).startsWith("lead-") ? `<button class="mini-button" type="button" data-pdf-valuation="${escapeHtml(valuation.id)}">Generar PDF</button>` : ""}
            ${valuation.requestId ? `<button class="mini-button" type="button" data-respond-lead="${escapeHtml(valuation.requestId)}">Responder</button>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

async function valuationSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#valuationFormMessage");
  setFormMessage(message, "");
  try {
    await api("/api/admin/valuations", {
      method: "POST",
      body: {
        ownerName: form.ownerName.value.trim(),
        phone: form.phone.value.trim(),
        zone: form.zone.value.trim(),
        propertyType: form.propertyType.value.trim(),
        expectedPrice: form.expectedPrice.value,
        suggestedPrice: form.suggestedPrice.value,
        lowRange: form.lowRange.value,
        highRange: form.highRange.value,
        confidenceLevel: form.confidenceLevel.value,
        comments: form.comments.value.trim(),
        status: form.status.value,
      },
    });
    form.reset();
    await renderPanel();
    setFormMessage(message, t("requestSent"));
  } catch (error) {
    setFormMessage(message, error.message, true);
  }
}

function taskDueTime(value) {
  if (!value) return null;
  // Date-only form submissions historically returned as midnight UTC from PostgreSQL.
  const day = String(value).match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.000)?Z)?$/);
  const date = day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 23, 59, 59, 999) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function taskMatchesDueFilter(task, filter, now = new Date()) {
  const due = taskDueTime(task.dueDate);
  const done = task.status === "completed";
  if (filter === "open") return !done;
  if (filter === "completed") return done;
  if (filter === "overdue") return !done && (task.status === "overdue" || Boolean(due && due < now));
  if (filter === "today") return Boolean(due && due.toDateString() === now.toDateString());
  if (filter === "week") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return !done && Boolean(due && due >= start && due < end);
  }
  return true;
}

function renderAdminTasks() {
  const list = $("#adminTasks");
  if (!list) return;
  const now = new Date();
  const tasks = state.tasks.filter(task => taskMatchesDueFilter(task, state.taskFilter, now));
  $$("[data-task-filter]").forEach((button) => button.classList.toggle("active", button.dataset.taskFilter === state.taskFilter));
  if (!tasks.length) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(t("noTasks"))}</p>`;
    return;
  }
  list.innerHTML = tasks
    .map(
      (task) => `
        <article class="wide-row task-row">
          <div class="wide-row-main">
            <span class="status priority-${escapeHtml(task.priority || "medium")}">${escapeHtml(task.priority || "medium")}</span>
            <span class="status ${escapeHtml(task.status || "pending")}">${escapeHtml(task.status === "completed" ? t("taskCompleted") : task.status === "in_progress" ? t("taskInProgress") : task.status === "overdue" ? (state.lang === "en" ? "Overdue" : "Vencida") : t("pending"))}</span>
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(task.assignedTo || "Puerto Cancun Center")} · ${escapeHtml(formatDate(taskDueTime(task.dueDate) || NaN) || "-")}</p>
            ${task.reminderAt ? `<p class="task-reminder"><i data-lucide="bell-ring"></i> ${escapeHtml(formatDateTime(task.reminderAt))} · ${escapeHtml(task.reminderChannel || "panel")}</p>` : ""}
          </div>
          <p>${escapeHtml(task.description || "")}</p>
          <div class="item-actions">
            <button class="mini-button" type="button" data-task-status="${escapeHtml(task.id)}" data-task-status-value="in_progress">${escapeHtml(t("taskInProgress"))}</button>
            <button class="mini-button primary" type="button" data-task-status="${escapeHtml(task.id)}" data-task-status-value="completed">${escapeHtml(t("taskCompleted"))}</button>
          </div>
        </article>
      `
    )
    .join("");
}

async function taskSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#taskFormMessage");
  setFormMessage(message, "");
  try {
    await api("/api/admin/tasks", {
      method: "POST",
      body: {
        title: form.title.value.trim(),
        description: form.description.value.trim(),
        dueDate: form.dueDate.value,
        reminderAt: form.reminderAt.value ? new Date(form.reminderAt.value).toISOString() : null,
        reminderChannel: form.reminderChannel.value,
        priority: form.priority.value,
        assignedTo: form.assignedTo.value,
        relatedEntityType: form.relatedEntityType.value,
        relatedEntityId: form.relatedEntityId.value.trim(),
        status: "pending",
      },
    });
    form.reset();
    await renderPanel();
    setFormMessage(message, t("requestSent"));
  } catch (error) {
    setFormMessage(message, error.message, true);
  }
}

async function updateTaskStatus(id, status) {
  await api(`/api/admin/tasks/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
  await renderPanel();
}

async function createTaskFromButton(button) {
  const title = button.dataset.taskTitle || t("createTask");
  await api("/api/admin/tasks", {
    method: "POST",
    body: {
      title,
      priority: "high",
      relatedEntityType: button.dataset.taskFrom || "",
      relatedEntityId: button.dataset.relatedId || "",
    },
  });
  await renderPanel();
  setAdminSection("tasks");
}

function renderAdminMatches() {
  const list = $("#adminMatches");
  const summary = $("#matchLiveSummary");
  if (!list) return;
  if (summary) {
    const high = state.matches.filter((match) => match.score >= 85).length;
    const contacts = new Set(state.matches.map((match) => match.contactId || match.contactName)).size;
    const properties = new Set(state.matches.map((match) => match.propertyId || match.propertyTitle)).size;
    summary.textContent = `${state.matches.length} coincidencias · ${high} de prioridad alta · ${contacts} compradores · ${properties} propiedades`;
  }
  if (!state.matches.length) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(t("noMatches"))}</p>`;
    return;
  }
  list.innerHTML = state.matches
    .map(
      (match) => `
        <article class="wide-row match-row">
          <div class="wide-row-main">
            <span class="status score-${match.score >= 85 ? "premium" : match.score >= 70 ? "hot" : "warm"}">${escapeHtml(match.score)}% ${escapeHtml(t("matchScore"))}</span>
            <h3>${escapeHtml(match.contactName)} → ${escapeHtml(match.propertyTitle)}</h3>
            <p>${escapeHtml(match.propertyZone)} · ${escapeHtml(match.propertyType)} · ${escapeHtml(formatMaybePrice(match.priceUsd))}</p>
          </div>
          <p>${escapeHtml(match.reason)}</p>
          <div class="item-actions">
            ${match.contactPhone ? `<a class="mini-button primary" href="https://wa.me/${leadPhoneForWhatsApp(match.contactPhone)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("prepareMessage"))}</a>` : ""}
            <button class="mini-button" type="button" data-task-from="match" data-task-title="${escapeHtml(`Seguimiento match ${match.contactName}`)}" data-related-id="${escapeHtml(match.id)}">${escapeHtml(t("createTask"))}</button>
          </div>
        </article>
      `
    )
    .join("");
}

function visitorLeadCopy(spanish, english) {
  return state.lang === "en" ? english : spanish;
}

function visitorLeadSourceLabel(visitor) {
  if (visitor.utmSource) return visitor.utmSource;
  if (!visitor.referrer) return visitorLeadCopy("Acceso directo", "Direct access");
  try {
    return new URL(visitor.referrer).hostname.replace(/^www\./i, "") || visitor.referrer;
  } catch {
    return truncateText(visitor.referrer, 55);
  }
}

function visitorLeadLocationLabel(visitor) {
  const parts = [visitor.city, visitor.region, visitor.countryName || visitor.countryCode].filter(Boolean);
  return parts.join(", ") || visitorLeadCopy("Sin ubicación fiable", "No reliable location");
}

function visitorLeadFilterParams({ offset = 0, limit = null } = {}) {
  const params = new URLSearchParams({
    period: $("#visitorLeadPeriod")?.value || "30",
    identity: $("#visitorLeadIdentity")?.value || "all",
    country: $("#visitorLeadCountry")?.value || "",
    device: $("#visitorLeadDevice")?.value || "",
    search: $("#visitorLeadSearch")?.value.trim() || "",
    includeBots: String(Boolean($("#visitorLeadBots")?.checked)),
    offset: String(Math.max(0, Number(offset) || 0)),
  });
  params.set("limit", String(limit || state.visitorLeads.pagination?.limit || 50));
  return params;
}

function renderVisitorLeadRank(title, rows, valueKey, emptyText) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const maximum = Math.max(1, ...safeRows.map((row) => Number(row[valueKey] || 0)));
  return `
    <section class="visitor-insight-section">
      <h3>${escapeHtml(title)}</h3>
      <div class="visitor-rank-list">
        ${safeRows.length ? safeRows.slice(0, 8).map((row) => {
          const value = Number(row[valueKey] || 0);
          const label = row.title || row.label || row.path || visitorLeadCopy("Sin identificar", "Unidentified");
          return `<div class="visitor-rank-row" title="${escapeHtml(label)}">
            <span>${escapeHtml(truncateText(label, 58))}</span>
            <i aria-hidden="true"><b style="width:${Math.max(4, (value / maximum) * 100)}%"></b></i>
            <strong>${escapeHtml(value)}</strong>
          </div>`;
        }).join("") : `<p class="empty-state">${escapeHtml(emptyText)}</p>`}
      </div>
    </section>`;
}

function syncVisitorLeadControls() {
  const data = state.visitorLeads || {};
  const filters = data.filters || {};
  const period = $("#visitorLeadPeriod");
  const identity = $("#visitorLeadIdentity");
  const country = $("#visitorLeadCountry");
  const device = $("#visitorLeadDevice");
  const search = $("#visitorLeadSearch");
  const bots = $("#visitorLeadBots");
  if (period) {
    period.options[0].textContent = visitorLeadCopy("Hoy", "Today");
    period.options[1].textContent = visitorLeadCopy("Últimos 7 días", "Last 7 days");
    period.options[2].textContent = visitorLeadCopy("Últimos 30 días", "Last 30 days");
    period.options[3].textContent = visitorLeadCopy("Últimos 90 días", "Last 90 days");
    period.options[4].textContent = visitorLeadCopy("Todo el historial", "All history");
    period.value = filters.period || period.value || "30";
  }
  if (identity) {
    identity.options[0].textContent = visitorLeadCopy("Todos", "All");
    identity.options[1].textContent = visitorLeadCopy("Registrados", "Registered");
    identity.options[2].textContent = visitorLeadCopy("Anónimos", "Anonymous");
    identity.options[3].textContent = visitorLeadCopy("Recurrentes", "Returning");
    identity.value = filters.identity || identity.value || "all";
  }
  if (device) {
    device.options[0].textContent = visitorLeadCopy("Todos", "All");
    device.options[1].textContent = visitorLeadCopy("Escritorio", "Desktop");
    device.options[2].textContent = visitorLeadCopy("Móvil", "Mobile");
    device.options[3].textContent = visitorLeadCopy("Tableta", "Tablet");
    device.value = filters.device ?? device.value;
  }
  if (country) {
    const selected = filters.country ?? country.value;
    country.innerHTML = `<option value="">${escapeHtml(visitorLeadCopy("Todos los países", "All countries"))}</option>${(data.countryOptions || []).map((item) => {
      const value = item.country_code || item.country_name || "";
      const label = item.country_name || item.country_code || visitorLeadCopy("Sin identificar", "Unidentified");
      return `<option value="${escapeHtml(value)}">${escapeHtml(label)} (${escapeHtml(item.visitors || 0)})</option>`;
    }).join("")}`;
    country.value = selected || "";
  }
  if (search && document.activeElement !== search) search.value = filters.search ?? search.value;
  if (bots) bots.checked = filters.includeBots ?? bots.checked;
}

function bindPublicSharesPanel() {
  const panel = $("#publicSharesPanel");
  if (!panel) return;
  const rows = $("#publicShareRows"), notice = $("#publicShareNotice");
  const previous = $("#publicSharesPrevious"), next = $("#publicSharesNext");
  const endpoint = "/api/admin/visitor-leads/public-shares";
  const copy = visitorLeadCopy;
  const date = value => escapeHtml(new Date(value).toLocaleString(state.lang, {dateStyle:"short",timeStyle:"short"}));
  let offset = 0, generation = 0;
  function person(name, registered, named, alias) {
    if (name) return escapeHtml(name);
    let label = copy("Visitante anónimo","Anonymous visitor");
    if (registered) label = copy("Cuenta registrada","Registered account");
    else if (named) label = copy("Visitante identificado","Identified visitor");
    return label + (alias ? " · " + escapeHtml(alias.toUpperCase()) : "");
  }
  function shareCard(item) {
    const channels = {
      whatsapp: copy("Eligió WhatsApp","Selected WhatsApp"),
      facebook: copy("Eligió Facebook","Selected Facebook"),
      instagram: copy("Copió para Instagram","Copied for Instagram"),
      copy: copy("Copió el enlace","Copied the link")
    };
    const name = person(item.sender_name, item.sender_registered, item.sender_named, item.sender_alias);
    const declared = item.sender_name && !item.sender_registered ? " (" + copy("nombre indicado","self-reported name") + ")" : "";
    return `<article><h3><a href="${escapeHtml(item.source_path)}" target="_blank" rel="noopener">${escapeHtml(item.title)}</a></h3>
      <p class="share-byline"><strong>${copy("Compartido por","Shared by")} ${name}${declared}</strong>${item.sender_place ? " · " + escapeHtml(item.sender_place) : ""}</p>
      <p>${channels[item.public_channel]} · <time datetime="${escapeHtml(item.shared_at)}">${date(item.shared_at)}</time></p>
      ${item.visitors ? `<details data-share-audience="${escapeHtml(item.token)}"><summary>${copy("Ver quién abrió","See who opened")} (${Number(item.visitors)})</summary>
        <div class="share-audience-body"></div></details>` : `<p class="form-note">${copy("Aún sin aperturas registradas.","No recorded opens yet.")}</p>`}
      ${item.inquiries ? `<p class="share-inquiries">${copy("Consultas recibidas","Inquiries received")} · ${Number(item.inquiries)}</p>` : ""}
      </article>`;
  }
  function visitorRow(item) {
    const contacts = item.contacts || [];
    const name = item.account_name || contacts.find(contact => contact.name)?.name;
    const contactRows = contacts.map(contact => {
      const fields = [contact.name && contact.name !== name && contact.name, contact.phone && String(contact.phone).replace(/^\+?/, "+"), contact.email];
      return fields.filter(Boolean).map(escapeHtml).join(" · ");
    }).filter(Boolean);
    return `<li><strong>${person(name, item.registered, Boolean(item.inquiries), item.alias)}</strong>
      <span>${(item.places || []).map(escapeHtml).join(" · ") || copy("Ubicación sin determinar","Location unknown")}</span>
      <span>${date(item.first_open)}${item.sessions > 1 ? " – " + date(item.last_open) + " · " + Number(item.sessions) + " " + copy("sesiones","sessions") : ""}</span>
      ${contactRows.length ? `<span>${[...new Set(contactRows)].join("<br>")}</span>` : ""}
      </li>`;
  }
  async function loadVisitors(details, start = 0) {
    const body = details.querySelector(".share-audience-body");
    const request = Symbol();
    body.request = request;
    body.setAttribute("aria-busy","true");
    try {
      const data = await api(endpoint + "/" + details.dataset.shareAudience + "/visitors?offset=" + start);
      if (!details.open || !details.isConnected || body.request !== request) return;
      body.innerHTML = `<ul>${data.items.map(visitorRow).join("")}</ul><div class="portal-actions">
        ${start ? `<button class="ghost-button" type="button" data-audience-offset="${Math.max(0,start-20)}">${copy("Anteriores","Previous")}</button>` : ""}
        ${data.more ? `<button class="ghost-button" type="button" data-audience-offset="${start+20}">${copy("Siguientes","Next")}</button>` : ""}</div>`;
    } catch (error) { if (body.request === request) body.textContent = error.message; }
    finally { if (body.request === request) body.removeAttribute("aria-busy"); }
  }
  async function load(start = 0) {
    const current = ++generation;
    notice.textContent = "";
    rows.setAttribute("aria-busy","true");
    try {
      const data = await api(endpoint + "?offset=" + start);
      if (current !== generation || !panel.open) return;
      offset = data.offset;
      rows.innerHTML = data.items.map(shareCard).join("");
      if (!data.items.length) notice.textContent = copy("Aquí aparecerán las fichas compartidas desde la web.","Listings shared from the website will appear here.");
      previous.hidden = !offset;
      next.hidden = !data.more;
      for (const details of rows.querySelectorAll("[data-share-audience]")) details.addEventListener("toggle", () => {
        if (details.open) void loadVisitors(details);
        else details.querySelector(".share-audience-body").replaceChildren();
      });
    } catch (error) { if (current === generation) notice.textContent = error.message; }
    finally { if (current === generation) rows.removeAttribute("aria-busy"); }
  }
  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-audience-offset]");
    if (button) void loadVisitors(button.closest("details"), Number(button.dataset.audienceOffset));
  });
  panel.addEventListener("toggle", () => {
    if (panel.open) void load();
    else { ++generation; rows.replaceChildren(); notice.textContent = ""; }
  });
  previous.addEventListener("click", () => void load(Math.max(0,offset-20)));
  next.addEventListener("click", () => void load(offset+20));
  $("#refreshPublicShares").addEventListener("click", () => void load(offset));
  new MutationObserver(() => { if (panel.open) void load(offset); }).observe(document.documentElement, {attributes:true,attributeFilter:["lang"]});
}

function bindInvitationPanel() {
  const panel = $("#visitorInvitations");
  if (!panel) return;
  const form = $("#invitationForm"), notice = $("#invitationNotice"), rows = $("#invitationRows");
  const endpoint = "/api/admin/visitor-leads/invitations";
  const copy = visitorLeadCopy;
  let offset = 0, generation = 0;
  async function load(start = 0) {
    const current = ++generation;
    try {
      const data = await api(endpoint + "?offset=" + start);
      if (current !== generation || !panel.open) return;
      offset = data.offset;
      form.querySelector(".form-row").hidden = !data.canCreate;
      form.querySelector("[type=submit]").hidden = !data.canCreate;
      rows.innerHTML = data.items.length ? data.items.map(item => {
        const details = (item.details || []).map(lead => [lead.name,lead.phone && "+"+lead.phone,lead.email].filter(Boolean).map(escapeHtml).join(" · "));
        const places = (item.places || []).map(escapeHtml).join(" · ");
        const entry = (label,value) => `<div><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`;
        return `<article><h3>${escapeHtml(item.title)}</h3><small>${escapeHtml(new Date(item.created_at).toLocaleString(state.lang))}</small><dl>
          ${entry(copy("Creado por","Created by"), escapeHtml(item.creator_name || copy("Visitante anónimo","Anonymous visitor")))}
          ${item.intended_for ? entry(copy("Destinatario previsto","Intended recipient"),escapeHtml(item.intended_for)) : ""}
          ${entry(copy("Sesiones con apertura","Sessions that opened"),String(Number(item.opens)) + (item.channels?.length ? " · " + item.channels.map(escapeHtml).join(", ") : ""))}
          ${places ? entry(copy("Procedencia aproximada","Approximate location"),places) : ""}
          ${entry(copy("Consultas recibidas","Inquiries received"),details.length ? details.join("<br>") : String(Number(item.inquiries)))}</dl>
          <button class="ghost-button" type="button" data-copy-invitation="${escapeHtml(item.token)}">${copy("Copiar enlace","Copy link")}</button></article>`;
      }).join("") : `<p>${copy("Todavía no hay invitaciones.","No invitations yet.")}</p>`;
      $("#invitationsPrevious").hidden = offset === 0;
      $("#invitationsNext").hidden = !data.more;
    } catch (error) { if (current === generation) notice.textContent = error.message; }
  }
  panel.addEventListener("toggle", () => {
    if (panel.open) { notice.textContent = ""; void load(); }
    else { ++generation; rows.replaceChildren(); }
  });
  $("#invitationsPrevious").addEventListener("click", () => void load(Math.max(0,offset-20)));
  $("#invitationsNext").addEventListener("click", () => void load(offset+20));
  $("#refreshInvitations").addEventListener("click", () => void load(offset));
  rows.addEventListener("click", async event => {
    const button = event.target.closest("[data-copy-invitation]");
    if (!button) return;
    const url = new URL("/i/"+button.dataset.copyInvitation, location.origin).href;
    try { await navigator.clipboard.writeText(url); notice.textContent = copy("Enlace copiado.","Link copied."); }
    catch { notice.textContent = url; }
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = form.querySelector("[type=submit]");
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      const result = await api(endpoint,{method:"POST",body:{path:form.elements.path.value.trim(),recipient:form.elements.recipient.value.trim(),lang:state.lang}});
      notice.textContent = copy("Enlace creado. ","Link created. ") + new URL(result.path,location.origin).href;
      form.reset(); await load();
    } catch(error) { notice.textContent = error.message; }
    finally { submit.disabled = false; }
  });
}
function renderVisitorLeads() {
  const summaryContainer = $("#visitorLeadSummary");
  const insightsContainer = $("#visitorLeadInsights");
  const rowsContainer = $("#visitorLeadRows");
  const paginationContainer = $("#visitorLeadPagination");
  if (!summaryContainer || !insightsContainer || !rowsContainer || !paginationContainer) return;

  const data = state.visitorLeads || {};
  const summary = data.summary || {};
  const visitors = data.visitors || [];
  const pagination = data.pagination || { total: visitors.length, limit: 50, offset: 0 };
  syncVisitorLeadControls();

  const kpis = [
    [visitorLeadCopy("Visitantes", "Visitors"), summary.visitors || 0, "users"],
    [visitorLeadCopy("Sesiones", "Sessions"), summary.sessions || 0, "panel-top"],
    [visitorLeadCopy("Páginas vistas", "Page views"), summary.pageViews || 0, "mouse-pointer-click"],
    [visitorLeadCopy("Recurrentes", "Returning"), summary.returning || 0, "repeat-2"],
    [visitorLeadCopy("Registrados", "Registered"), summary.registered || 0, "user-check"],
    [visitorLeadCopy("Anónimos", "Anonymous"), summary.anonymous || 0, "user-round"],
    [visitorLeadCopy("Países", "Countries"), summary.countries || 0, "globe-2"],
    [visitorLeadCopy("Páginas / sesión", "Pages / session"), summary.pagesPerSession || 0, "chart-no-axes-combined"],
  ];
  summaryContainer.innerHTML = kpis.map(([label, value, icon]) => `
    <div class="visitor-kpi">
      <i data-lucide="${icon}" aria-hidden="true"></i>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>`).join("");

  const daily = Array.isArray(data.daily) ? data.daily.slice(-14) : [];
  const dailyMax = Math.max(1, ...daily.map((item) => Number(item.views || 0)));
  const trend = `<section class="visitor-insight-section visitor-trend-section">
    <h3>${escapeHtml(visitorLeadCopy("Actividad diaria", "Daily activity"))}</h3>
    ${daily.length ? `<div class="visitor-trend" role="img" aria-label="${escapeHtml(visitorLeadCopy("Páginas vistas durante el periodo", "Page views during the period"))}">${daily.map((item) => {
      const views = Number(item.views || 0);
      const date = formatDate(item.day);
      return `<div class="visitor-trend-day" title="${escapeHtml(`${date}: ${views}`)}"><i style="height:${Math.max(5, (views / dailyMax) * 100)}%"></i><span>${escapeHtml(date)}</span><strong>${escapeHtml(views)}</strong></div>`;
    }).join("")}</div>` : `<p class="empty-state">${escapeHtml(visitorLeadCopy("Todavía no hay actividad para este periodo.", "There is no activity for this period yet."))}</p>`}
  </section>`;
  insightsContainer.innerHTML = `${trend}${renderVisitorLeadRank(
    visitorLeadCopy("Países con mayor interés", "Countries with most interest"),
    data.topCountries,
    "visitors",
    visitorLeadCopy("Sin ubicación disponible.", "No location data available.")
  )}${renderVisitorLeadRank(
    visitorLeadCopy("Páginas más visitadas", "Most visited pages"),
    data.topPages,
    "views",
    visitorLeadCopy("Todavía no hay páginas registradas.", "No pages have been recorded yet.")
  )}${renderVisitorLeadRank(
    visitorLeadCopy("Fuentes de tráfico", "Traffic sources"),
    data.sources,
    "sessions",
    visitorLeadCopy("Todavía no hay fuentes registradas.", "No sources have been recorded yet.")
  )}`;

  rowsContainer.innerHTML = visitors.length ? visitors.map((visitor) => {
    const identity = visitor.registered
      ? `<span class="visitor-identity-badge registered">${escapeHtml(visitorLeadCopy("Registrado", "Registered"))}</span><strong>${escapeHtml(visitor.userName || visitor.userEmail || visitorLeadCopy("Cuenta vinculada", "Linked account"))}</strong>${visitor.userEmail ? `<small>${escapeHtml(visitor.userEmail)}</small>` : ""}`
      : `<span class="visitor-identity-badge anonymous">${escapeHtml(visitorLeadCopy("Anónimo", "Anonymous"))}</span><strong>${escapeHtml(visitorLeadCopy("Visitante", "Visitor"))} ${escapeHtml(String(visitor.id || "").slice(-8).toUpperCase())}</strong>`;
    const recentPages = (visitor.recentPages || []).map((page) => `<li><a href="${escapeHtml(page.path || "/")}" target="_blank" rel="noopener noreferrer">${escapeHtml(page.title || page.path || "/")}</a><time>${escapeHtml(formatDateTime(page.visitedAt))}</time></li>`).join("");
    const recentSessions = (visitor.recentSessions || []).map((session) => `<li><span>${escapeHtml(formatDateTime(session.startedAt))}</span><strong>${escapeHtml(session.pageViews || 0)} ${escapeHtml(visitorLeadCopy("páginas", "pages"))}</strong><small>${escapeHtml(session.entryPath || "/")} → ${escapeHtml(session.exitPath || "/")}</small></li>`).join("");
    const deviceLabel = [visitor.deviceType, visitor.browserName, visitor.operatingSystem].filter(Boolean).join(" · ");
    const campaign = [visitor.utmSource, visitor.utmMedium, visitor.utmCampaign].filter(Boolean).join(" / ");
    return `<tr>
      <td><div class="visitor-identity">${identity}${visitor.isBot ? `<span class="visitor-identity-badge bot">Bot</span>` : ""}</div></td>
      <td><strong>${escapeHtml(visitorLeadLocationLabel(visitor))}</strong><small>IP ${escapeHtml(visitor.ipAddress || visitorLeadCopy("no disponible", "unavailable"))}</small></td>
      <td><strong>${escapeHtml(visitor.visitCount || 0)} ${escapeHtml(visitorLeadCopy("vistas", "views"))}</strong><small>${escapeHtml(visitor.sessionCount || 0)} ${escapeHtml(visitorLeadCopy("sesiones", "sessions"))}${deviceLabel ? ` · ${escapeHtml(deviceLabel)}` : ""}</small></td>
      <td><time datetime="${escapeHtml(visitor.firstSeenAt || "")}">${escapeHtml(formatDateTime(visitor.firstSeenAt) || "-")}</time></td>
      <td><time datetime="${escapeHtml(visitor.lastSeenAt || "")}">${escapeHtml(formatDateTime(visitor.lastSeenAt) || "-")}</time></td>
      <td><a class="visitor-last-page" href="${escapeHtml(visitor.lastPath || "/")}" target="_blank" rel="noopener noreferrer">${escapeHtml(visitor.lastPath || "/")}</a><small>${escapeHtml(visitorLeadSourceLabel(visitor))}</small></td>
      <td><details class="visitor-detail"><summary>${escapeHtml(visitorLeadCopy("Ver recorrido", "View journey"))}</summary><div class="visitor-detail-content">
        <dl><div><dt>${escapeHtml(visitorLeadCopy("Idioma", "Language"))}</dt><dd>${escapeHtml(visitor.language || "-")}</dd></div><div><dt>${escapeHtml(visitorLeadCopy("Zona horaria", "Timezone"))}</dt><dd>${escapeHtml(visitor.timezone || "-")}</dd></div><div><dt>${escapeHtml(visitorLeadCopy("Origen", "Source"))}</dt><dd>${escapeHtml(visitorLeadSourceLabel(visitor))}</dd></div><div><dt>${escapeHtml(visitorLeadCopy("Campaña", "Campaign"))}</dt><dd>${escapeHtml(campaign || "-")}</dd></div></dl>
        <h4>${escapeHtml(visitorLeadCopy("Páginas recientes", "Recent pages"))}</h4><ul class="visitor-page-history">${recentPages || `<li>${escapeHtml(visitorLeadCopy("Sin páginas detalladas", "No detailed pages"))}</li>`}</ul>
        <h4>${escapeHtml(visitorLeadCopy("Sesiones recientes", "Recent sessions"))}</h4><ul class="visitor-session-history">${recentSessions || `<li>${escapeHtml(visitorLeadCopy("Sin sesiones detalladas", "No detailed sessions"))}</li>`}</ul>
      </div></details></td>
    </tr>`;
  }).join("") : `<tr><td colspan="7" class="empty-state">${escapeHtml(visitorLeadCopy("No hay visitantes que coincidan con los filtros.", "No visitors match these filters."))}</td></tr>`;

  const total = Number(pagination.total || 0);
  const limit = Number(pagination.limit || 50);
  const offset = Number(pagination.offset || 0);
  const currentPage = total ? Math.floor(offset / limit) + 1 : 0;
  const pageCount = total ? Math.ceil(total / limit) : 0;
  if ($("#visitorLeadResultCount")) $("#visitorLeadResultCount").textContent = `${total.toLocaleString(state.lang === "en" ? "en-US" : "es-MX")} ${visitorLeadCopy("visitantes agrupados", "grouped visitors")}`;
  if ($("#visitorLeadRetention")) $("#visitorLeadRetention").textContent = visitorLeadCopy(
    `El detalle de páginas se conserva ${data.retentionDays || 365} días.`,
    `Page-level detail is retained for ${data.retentionDays || 365} days.`
  );
  paginationContainer.innerHTML = `<button class="ghost-button" type="button" data-visitor-offset="${Math.max(0, offset - limit)}" ${offset <= 0 ? "disabled" : ""}>${escapeHtml(visitorLeadCopy("Anterior", "Previous"))}</button><span>${escapeHtml(visitorLeadCopy("Página", "Page"))} ${currentPage} / ${pageCount}</span><button class="ghost-button" type="button" data-visitor-offset="${offset + limit}" ${offset + limit >= total ? "disabled" : ""}>${escapeHtml(visitorLeadCopy("Siguiente", "Next"))}</button>`;
}

async function refreshVisitorLeads({ offset = 0, silent = false } = {}) {
  const button = $("#refreshVisitorLeads");
  if (!silent) setButtonLoading(button, true, visitorLeadCopy("Actualizando...", "Refreshing..."));
  try {
    if (!await readAdminResource("visitors", `visitor-leads?${visitorLeadFilterParams({ offset })}`, true)) return;
    renderVisitorLeads();
    refreshIcons();
  } finally {
    if (!silent) setButtonLoading(button, false);
  }
}

function visitorLeadCsvRows(visitors) {
  const header = ["Tipo", "Nombre", "Email", "IP", "Pais", "Region", "Ciudad", "Dispositivo", "Navegador", "Sistema", "Vistas", "Sesiones", "Primera visita", "Ultima visita", "Primera pagina", "Ultima pagina", "Origen", "UTM medio", "Campana", "Idioma", "Zona horaria"];
  return [header, ...visitors.map((visitor) => [
    visitor.registered ? "Registrado" : "Anonimo",
    visitor.userName || "",
    visitor.userEmail || "",
    visitor.ipAddress || "",
    visitor.countryName || visitor.countryCode || "",
    visitor.region || "",
    visitor.city || "",
    visitor.deviceType || "",
    visitor.browserName || "",
    visitor.operatingSystem || "",
    visitor.visitCount || 0,
    visitor.sessionCount || 0,
    visitor.firstSeenAt || "",
    visitor.lastSeenAt || "",
    visitor.firstPath || "",
    visitor.lastPath || "",
    visitorLeadSourceLabel(visitor),
    visitor.utmMedium || "",
    visitor.utmCampaign || "",
    visitor.language || "",
    visitor.timezone || "",
  ])];
}

async function exportVisitorLeadsCsv() {
  const button = $("#exportVisitorLeads");
  setButtonLoading(button, true, visitorLeadCopy("Preparando...", "Preparing..."));
  try {
    const visitors = [];
    let offset = 0;
    let total = 0;
    do {
      const data = await api(`/api/admin/visitor-leads?${visitorLeadFilterParams({ offset, limit: 100 }).toString()}`, { timeoutMs: 30000, retry: false });
      visitors.push(...(data.visitors || []));
      total = Math.min(Number(data.pagination?.total || 0), 5000);
      offset += Number(data.pagination?.limit || 100);
    } while (offset < total);
    const csv = window.PccCsv.stringify(visitorLeadCsvRows(visitors));
    const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `puerto-cancun-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`${visitors.length} ${visitorLeadCopy("visitantes exportados.", "visitors exported.")}`);
  } finally {
    setButtonLoading(button, false);
  }
}

function renderAdminAnalytics() {
  const container = $("#adminAnalytics");
  if (!container) return;
  const summary = state.analytics.summary || {};
  const funnel = state.analytics.funnel || [];
  const funnelMax = Math.max(1, ...funnel.map((item) => Number(item.count || 0)));
  const propertyRows = state.analytics.propertyEvents || [];
  const blocks = [
    [t("adminTopZones"), state.analytics.searchZones || [], "zone"],
    [t("tableSource"), state.analytics.leadSources || [], "source"],
    ["Propiedades por estado", state.analytics.propertyStatus || [], "status"],
    ["Inventario por zona", state.analytics.zoneInventory || [], "zone"],
    ["Tareas por estado", state.analytics.taskStatus || [], "status"],
    ["Campañas por estado", state.analytics.campaignStatus || [], "status"],
    ["Solicitudes por tipo", state.analytics.leadTypes || [], "lead_type"],
  ];
  const summaryCards = [
    ["Vistas", summary.views || 0, "eye"],
    ["Favoritos", summary.favorites || 0, "heart"],
    ["WhatsApp", summary.contacts || 0, "message-circle"],
    ["Visitas", summary.tours || 0, "calendar-days"],
    ["Formularios", summary.leads || 0, "inbox"],
    ["Conversión", `${summary.conversionRate || 0}%`, "trending-up"],
  ].map(([label, value, icon]) => `<article class="analytics-summary-card"><i data-lucide="${icon}"></i><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");
  const funnelMarkup = `<article class="analytics-card analytics-funnel-card"><h3>Embudo de conversión</h3><p class="analytics-note">Acciones registradas en el periodo seleccionado. No se estiman eventos ausentes.</p><div class="analytics-funnel">${funnel.length ? funnel.map((item) => `<div class="analytics-funnel-row"><span>${escapeHtml(item.label)}</span><div><i style="width:${Math.max(4, (Number(item.count || 0) / funnelMax) * 100)}%"></i></div><strong>${escapeHtml(item.count || 0)}</strong></div>`).join("") : `<p class="empty-state">Todavía no hay eventos para este periodo.</p>`}</div></article>`;
  const propertyTable = `<article class="analytics-card analytics-property-card"><h3>Rendimiento por propiedad</h3><div class="analytics-table-wrap"><table class="data-table"><thead><tr><th>Propiedad</th><th>Vistas</th><th>Visitantes</th><th>Favoritos</th><th>WhatsApp</th><th>Visitas</th><th>Leads</th></tr></thead><tbody>${propertyRows.length ? propertyRows.map((row) => `<tr><td><strong>${escapeHtml(row.title_es || "-")}</strong><small>${escapeHtml(row.zone || "")}</small></td><td>${escapeHtml(row.views || 0)}</td><td>${escapeHtml(row.unique_visitors || 0)}</td><td>${escapeHtml(row.favorites || 0)}</td><td>${escapeHtml(row.contacts || 0)}</td><td>${escapeHtml(row.tours || 0)}</td><td>${escapeHtml(row.leads || 0)}</td></tr>`).join("") : `<tr><td colspan="7" class="empty-state">No hay actividad atribuida a propiedades en este periodo.</td></tr>`}</tbody></table></div></article>`;
  const detailBlocks = blocks
    .map(
      ([title, rows, key]) => `
        <article class="analytics-card">
          <h3>${escapeHtml(title)}</h3>
          ${
            rows.length
              ? rows
                  .map((row) => `<div><span>${escapeHtml(row[key] || "-")}</span><strong>${escapeHtml(row.count || 0)}</strong></div>`)
                  .join("")
              : `<p class="empty-state">${escapeHtml(t("listingsEmpty"))}</p>`
          }
        </article>
      `
    )
    .join("");
  container.innerHTML = `<div class="analytics-summary-grid">${summaryCards}</div>${funnelMarkup}${propertyTable}<div class="analytics-breakdown-grid">${detailBlocks}</div>`;
}

function adminAnalyticsRoute() {
  const period = $("#analyticsPeriod")?.value || "30";
  const zone = $("#analyticsZone")?.value || "";
  const params = new URLSearchParams({ period });
  if (zone) params.set("zone", zone);
  return `analytics?${params}`;
}

async function refreshAdminAnalytics() {
  if (!await readAdminResource("analytics", adminAnalyticsRoute(), true)) return;
  renderAdminAnalytics();
  refreshIcons();
}

function renderAdminMap() {
  const list = $("#adminMapSummary");
  const propertyList = $("#adminMapPropertyList");
  if (!list || !propertyList) return;
  const selectedZone = $("#smartMapZone")?.value || "";
  const selectedStatus = $("#smartMapStatus")?.value || "";
  const selectedType = $("#smartMapType")?.value || "";
  const layer = $("#smartMapLayer")?.value || "properties";
  const zones = Object.entries(countBy(state.properties, "zone"))
    .sort((a, b) => b[1] - a[1])
    .map(([zone, inventory]) => {
      const leads = state.leads.filter((lead) => (lead.payload?.zone || "") === zone).length;
      return { zone, inventory, leads };
    });
  list.innerHTML = zones.length
    ? zones
        .map(
          (item) => `
            <article class="wide-row compact-row">
              <div class="wide-row-main">
                <h3>${escapeHtml(item.zone)}</h3>
                <p>${escapeHtml(item.inventory)} ${escapeHtml(t("adminInventory"))} · ${escapeHtml(item.leads)} leads</p>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">${escapeHtml(t("listingsEmpty"))}</p>`;
  const properties = state.properties.filter(
    (property) =>
      (!selectedZone || property.zone === selectedZone) &&
      (!selectedStatus || property.status === selectedStatus) &&
      (!selectedType || property.type === selectedType)
  );
  const layerRecords = layer === "properties"
    ? properties
    : layer === "valuations"
      ? state.valuations.filter((item) => !selectedZone || item.zone === selectedZone)
      : state.leads.filter((item) => !selectedZone || item.payload?.zone === selectedZone);
  const liveSummary = $("#smartMapLiveSummary");
  if (liveSummary) {
    const layerLabel = layer === "properties" ? "propiedades" : layer === "valuations" ? "valoraciones" : "leads";
    liveSummary.textContent = `${layerRecords.length} ${layerLabel} en la vista actual${selectedZone ? ` · ${selectedZone}` : " · todas las zonas"}. Selecciona un resultado para centrar el mapa.`;
  }
  if (layer === "properties") {
    propertyList.innerHTML = properties.length
      ? properties
          .slice(0, 30)
          .map(
            (property) => `
              <button class="wide-row compact-row map-result-button" type="button" data-map-property="${escapeHtml(property.id)}">
                <div class="wide-row-main">
                  <h3>${escapeHtml(property.titleEs)}</h3>
                  <p>${escapeHtml(displayLocation(property))} · ${escapeHtml(formatPriceSummary(property))}</p>
                </div>
                <span class="status ${escapeHtml(property.status)}">${escapeHtml(property.status)}</span>
              </button>
            `
          )
          .join("")
      : `<p class="empty-state">No hay propiedades con estos filtros.</p>`;
  } else {
    const records = layerRecords;
    propertyList.innerHTML = records.length
      ? records
          .slice(0, 30)
          .map(
            (item) => `
              <article class="wide-row compact-row">
                <div class="wide-row-main"><h3>${escapeHtml(item.ownerName || item.name || "Contacto")}</h3><p>${escapeHtml(item.zone || item.payload?.zone || "Sin zona")} · ${escapeHtml(item.propertyType || item.payload?.propertyType || "")}</p></div>
              </article>
            `
          )
          .join("")
      : `<p class="empty-state">No hay registros para esta capa.</p>`;
  }
}

function focusMapProperty(id) {
  const property = state.properties.find((item) => item.id === id);
  if (!property) return;
  const query = property.latitude && property.longitude ? `${property.latitude},${property.longitude}` : displayLocation(property);
  $("#adminMapFrame").src = `https://www.google.com/maps?q=${encodeURIComponent(query || "Cancun, Quintana Roo")}&output=embed`;
}

function renderAdminSegments() {
  const buyers = $("#adminBuyers");
  const sellers = $("#adminSellers");
  const sellerContacts = state.contacts.filter((contact) => contact.contactType === "seller");
  if (buyers) {
    buyers.innerHTML = state.buyers.length
      ? state.buyers
          .map((buyer) => `
              <article class="wide-row">
                <div class="wide-row-main">
                  <span class="status score-${escapeHtml(buyer.leadScore || "warm")}">${escapeHtml(scoreLabel(buyer.leadScore))}</span>
                  <h3>${escapeHtml(buyer.contactName)}</h3>
                  <p>${escapeHtml(buyer.phone || buyer.email || "-")} · ${escapeHtml((buyer.preferredZones || []).join(", ") || "Sin zona")}</p>
                </div>
                <div class="wide-row-metrics">
                  <div><span>Presupuesto</span><strong>${escapeHtml(formatMaybePrice(buyer.budgetMax))}</strong></div>
                  <div><span>Operación</span><strong>${escapeHtml(buyer.operation === "rent" ? "Renta" : "Compra")}</strong></div>
                  <div><span>Urgencia</span><strong>${escapeHtml(buyer.urgency || "media")}</strong></div>
                </div>
                <p>Revisa sus preferencias confirmadas antes de preparar una selección de propiedades.</p>
                <div class="item-actions">
                  ${buyer.phone ? `<a class="mini-button primary" href="https://wa.me/${leadPhoneForWhatsApp(buyer.phone)}" target="_blank" rel="noopener">Preparar WhatsApp</a>` : ""}
                  <button class="mini-button" type="button" data-task-from="buyer" data-task-title="${escapeHtml(`Seguimiento comprador ${buyer.contactName}`)}" data-related-id="${escapeHtml(buyer.contactId)}">Crear tarea</button>
                </div>
              </article>
            `)
          .join("")
      : `<p class="empty-state">Crea un perfil comprador para registrar presupuesto, zonas y objetivo de búsqueda.</p>`;
  }
  if (sellers) {
    sellers.innerHTML = sellerContacts.length
      ? sellerContacts
          .map((contact) => {
            const requests = state.requests.filter((request) => request.email === contact.email || request.phone === contact.phone);
            const valuations = state.valuations.filter((valuation) => valuation.contactId === contact.id);
            const bestRequest = requests[0];
            let readiness = 20;
            if (bestRequest?.price) readiness += 15;
            if (bestRequest?.zone) readiness += 15;
            if ((bestRequest?.images || []).length >= 5) readiness += 20;
            if (bestRequest?.description?.length > 120) readiness += 15;
            if (bestRequest?.latitude) readiness += 15;
            const readinessLabel = readiness >= 80 ? "Lista para publicar" : readiness >= 50 ? "Necesita datos" : valuations.length ? "Necesita completar expediente" : "Necesita valoración";
            return `
              <article class="wide-row">
                <div class="wide-row-main">
                  <span class="status score-${escapeHtml(contact.leadScore || "warm")}">${escapeHtml(scoreLabel(contact.leadScore))}</span>
                  <h3>${escapeHtml(contact.name)}</h3>
                  <p>${escapeHtml(contact.phone || contact.email || "-")} · ${requests.length} solicitudes · ${valuations.length} valoraciones</p>
                </div>
                <div class="wide-row-metrics">
                  <div><span>Preparación</span><strong>${readiness}%</strong></div>
                  <div><span>Resultado</span><strong>${escapeHtml(readinessLabel)}</strong></div>
                  <div><span>Responsable</span><strong>${escapeHtml(contact.assignedTo || "Sin asignar")}</strong></div>
                </div>
                <div class="item-actions">
                  ${contact.phone ? `<a class="mini-button primary" href="https://wa.me/${leadPhoneForWhatsApp(contact.phone)}" target="_blank" rel="noopener">Pedir datos</a>` : ""}
                  <button class="mini-button" type="button" data-task-from="seller" data-task-title="${escapeHtml(`Seguimiento propietario ${contact.name}`)}" data-related-id="${escapeHtml(contact.id)}">Crear seguimiento</button>
                  ${bestRequest ? `<button class="mini-button" type="button" data-respond-request="${escapeHtml(bestRequest.id)}">Abrir solicitud</button>` : ""}
                </div>
              </article>
            `;
          })
          .join("")
      : `<p class="empty-state">Aquí aparecerán propietarios captados desde solicitudes de venta, valoraciones y registros manuales del CRM.</p>`;
  }
}

function renderContactSegment(contacts, emptyLabel) {
  if (!contacts.length) return `<p class="empty-state">${escapeHtml(emptyLabel)}: ${escapeHtml(t("noContacts"))}</p>`;
  return contacts
    .map(
      (contact) => `
        <article class="wide-row compact-row">
          <div class="wide-row-main">
            <span class="status score-${escapeHtml(contact.leadScore || "cold")}">${escapeHtml(scoreLabel(contact.leadScore))}</span>
            <h3>${escapeHtml(contact.name)}</h3>
            <p>${escapeHtml(contact.phone || contact.email || "-")} · ${escapeHtml((contact.preferredZones || []).join(", ") || "-")}</p>
          </div>
          <div class="item-actions">
            ${contact.phone ? `<a class="mini-button primary" href="https://wa.me/${leadPhoneForWhatsApp(contact.phone)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("respondWhatsApp"))}</a>` : ""}
            <button class="mini-button" type="button" data-task-from="contact" data-task-title="${escapeHtml(`Seguimiento ${contact.name}`)}" data-related-id="${escapeHtml(contact.id)}">${escapeHtml(t("createTask"))}</button>
          </div>
        </article>
      `
    )
    .join("");
}

function operationCard(title, value, copy) {
  return `<article class="operation-card"><span>${escapeHtml(title)}</span><strong>${escapeHtml(value)}</strong><p>${escapeHtml(copy)}</p></article>`;
}

function closePropertyQualityModal() {
  const modal = $("#propertyQualityModal");
  if (modal) modal.hidden = true;
  document.body.classList.remove("modal-open");
}

function openPropertyQualityModal(title, html) {
  $("#propertyQualityTitle").textContent = title;
  $("#propertyQualityContent").innerHTML = html;
  $("#propertyQualityModal").hidden = false;
  document.body.classList.add("modal-open");
  refreshIcons();
}

async function reviewPropertyQuality(id) {
  const property = state.properties.find((item) => item.id === id);
  try {
    const data = await api(`/api/admin/properties/${encodeURIComponent(id)}/readiness`);
    const readiness = data.readiness || {};
    openPropertyQualityModal(`Calidad · ${property?.titleEs || "Publicación"}`, `
      <div class="quality-score-display"><strong>${Number(readiness.score || 0)}%</strong><span>${readiness.publishable ? "Lista para publicar" : "Requiere atención"}</span></div>
      <section><h3>Errores bloqueantes</h3>${readiness.blocking?.length ? `<ul>${readiness.blocking.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p class="quality-ok"><i data-lucide="circle-check"></i> No hay errores bloqueantes.</p>`}</section>
      <section><h3>Mejoras recomendadas</h3>${readiness.improvements?.length ? `<ul>${readiness.improvements.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p class="quality-ok"><i data-lucide="circle-check"></i> No hay mejoras pendientes.</p>`}</section>
      <p class="quality-review-note">La publicación no necesita 100% para publicarse; los bloqueos sí deben corregirse.</p>`);
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function verifyPropertyFreshness(id) {
  const property = state.properties.find((item) => item.id === id);
  if (!property || !canManageListings()) return;
  if (["draft", "archived"].includes(property.status)) {
    showToast("Los borradores y las publicaciones archivadas no se verifican como inventario disponible.", "error");
    return;
  }
  state.availabilityVerifying ||= new Set();
  if (state.availabilityVerifying.has(id)) return;
  const userId = state.session?.id;
  state.availabilityVerifying.add(id);
  try {
    if (!await confirmAction(`¿Confirmas que revisaste la disponibilidad de “${property.titleEs || id}” con una fuente actual? Se registrarán la fecha real y tu usuario. No se cambiarán el precio, el estado comercial ni la fecha de edición.`, "Registrar revisión de disponibilidad")) return;
    if (state.session?.id !== userId) return;
    const data = await api(`/api/admin/properties/${encodeURIComponent(id)}/verify`, { method: "POST", body: { confirmAvailability: true }, retry: false });
    if (state.session?.id !== userId) return;
    state.properties = state.properties.map((property) => property.id === id ? { ...property, ...data.property } : property);
    renderAdminListings();
    showToast("Revisión registrada con fecha y responsable. El estado comercial no cambió.");
  } catch (error) {
    if (state.session?.id === userId) showToast(error.message, "error");
  } finally { state.availabilityVerifying.delete(id); }
}

async function showPropertyHistory(id) {
  const property = state.properties.find((item) => item.id === id);
  try {
    const data = await api(`/api/admin/properties/${encodeURIComponent(id)}/versions`);
    const versions = data.versions || [];
    openPropertyQualityModal(`Historial · ${property?.titleEs || "Publicación"}`, versions.length
      ? `<div class="property-version-list">${versions.map((version) => `<article><span>${escapeHtml(formatDate(version.created_at))}</span><strong>${escapeHtml(version.change_type || "actualización")}</strong><p>${escapeHtml(Object.keys(version.changed_fields || {}).join(", ") || "Cambio registrado")}</p><small>${escapeHtml(version.changed_by || "Sistema")}</small></article>`).join("")}</div>`
      : `<p class="empty-state">Todavía no hay versiones registradas para esta publicación.</p>`);
  } catch (error) {
    showToast(error.message, "error");
  }
}

function campaignContactsWithEmail() {
  const byEmail = new Map();
  state.contacts.forEach((contact) => {
    const email = String(contact.email || "").trim().toLowerCase();
    if (email && !byEmail.has(email)) byEmail.set(email, { ...contact, email });
  });
  return [...byEmail.values()].sort((a, b) => String(a.name || a.email).localeCompare(String(b.name || b.email), state.lang));
}

function renderCampaignRecipientPicker() {
  const form = $("#campaignForm");
  const picker = $("#campaignContactPicker");
  const list = $("#campaignRecipientList");
  const count = $("#campaignRecipientCount");
  if (!form || !picker || !list || !count) return;
  const mode = form.elements.recipientMode?.value || "segment";
  picker.hidden = mode !== "selected";
  const search = String($("#campaignRecipientSearch")?.value || "").trim().toLowerCase();
  const contacts = campaignContactsWithEmail().filter((contact) =>
    !search || `${contact.name || ""} ${contact.email}`.toLowerCase().includes(search)
  );
  list.innerHTML = contacts.length
    ? contacts.map((contact) => `
        <label class="mailing-contact-option">
          <input
            type="checkbox"
            name="recipientEmails"
            value="${escapeHtml(contact.email)}"
            ${state.campaignRecipientEmails.has(contact.email) ? "checked" : ""}
          />
          <span>
            <strong>${escapeHtml(contact.name || "Sin nombre")}</strong>
            <small>${escapeHtml(contact.email)} · ${escapeHtml(contactTypeLabel(contact.contactType))}</small>
          </span>
        </label>
      `).join("")
    : `<p class="empty-state">No hay correos registrados que coincidan con la busqueda.</p>`;
  count.textContent = `${state.campaignRecipientEmails.size} ${state.campaignRecipientEmails.size === 1 ? "correo seleccionado" : "correos seleccionados"}`;
  renderCampaignEmailPreview();
}

const campaignTemplateCopy = {
  property_spotlight: {
    subject: "Una propiedad seleccionada para ti en Cancún",
    message: "Hola,\n\nSeleccionamos una propiedad que puede coincidir con tu búsqueda en Cancún. Encontrarás su ubicación, características y precio vigente en la ficha vinculada.\n\nPodemos confirmar disponibilidad, resolver dudas y coordinar una visita.\n\nSaludos,\nEquipo Puerto Cancún Center",
  },
  personal_followup: {
    subject: "Seguimiento a tu proceso inmobiliario",
    message: "Hola,\n\nQueremos dar seguimiento a tu solicitud y confirmar si todavía podemos ayudarte con tu compra, venta o valoración inmobiliaria.\n\nResponde a este correo con el horario y medio de contacto que prefieres.\n\nSaludos,\nEquipo Puerto Cancún Center",
  },
  valuation: {
    subject: "Siguiente paso para valorar tu propiedad",
    message: "Hola,\n\nRecibimos la información de tu propiedad. Para preparar una valoración útil necesitamos confirmar ubicación, superficie, estado de conservación y condiciones de venta.\n\nUn asesor puede revisar contigo los datos pendientes y explicar el siguiente paso.\n\nSaludos,\nEquipo Puerto Cancún Center",
  },
  newsletter: {
    subject: "Actualización inmobiliaria de Cancún",
    message: "Hola,\n\nCompartimos una actualización breve con oportunidades, desarrollos y movimientos relevantes del mercado inmobiliario de Cancún.\n\nConsulta las propiedades vinculadas y solicita información al equipo para validar disponibilidad y condiciones vigentes.\n\nSaludos,\nEquipo Puerto Cancún Center",
  },
};

function applyCampaignTemplate() {
  const form = $("#campaignForm");
  if (!form) return;
  const preset = campaignTemplateCopy[form.elements.template?.value];
  if (!preset) {
    renderCampaignEmailPreview();
    return;
  }
  form.elements.name.value = preset.subject;
  form.elements.message.value = preset.message;
  renderCampaignEmailPreview();
}

function renderCampaignEmailPreview() {
  const form = $("#campaignForm");
  const subject = $("#campaignSubjectPreview");
  const body = $("#campaignBodyPreview");
  const audience = $("#campaignAudiencePreview");
  const count = $("#campaignCharacterCount");
  if (!form || !subject || !body || !audience || !count) return;
  const message = String(form.elements.message?.value || "").trim();
  subject.textContent = String(form.elements.name?.value || "").trim() || "Escribe un asunto";
  body.innerHTML = message
    ? message.split(/\n{2,}/).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("")
    : `<p>El contenido aparecerá aquí con el estilo institucional antes de enviarlo.</p>`;
  const selectedMode = form.elements.recipientMode?.value === "selected";
  audience.textContent = selectedMode
    ? `${state.campaignRecipientEmails.size} correos elegidos directamente`
    : `Segmento: ${form.elements.segment?.selectedOptions?.[0]?.textContent || "Todos los contactos"}`;
  count.textContent = `${message.length.toLocaleString("es-MX")} caracteres`;
}

function openEmailComposer(button) {
  const email = String(button.dataset.email || "").trim().toLowerCase();
  if (!email) return;
  const name = String(button.dataset.emailName || "").trim();
  const context = String(button.dataset.emailContext || "Seguimiento").trim();
  state.campaignRecipientEmails = new Set([email]);
  setAdminSection("mailing");
  const form = $("#campaignForm");
  if (!form) return;
  const selectedMode = form.querySelector('[name="recipientMode"][value="selected"]');
  if (selectedMode) selectedMode.checked = true;
  form.elements.name.value = `Seguimiento Puerto Cancun Center - ${context}`;
  form.elements.message.value = [
    `Hola ${name || ""},`,
    "",
    "Gracias por contactar a Puerto Cancun Center. Recibimos tu informacion y queremos ayudarte a continuar con tu proceso inmobiliario.",
    "",
    `Motivo del seguimiento: ${context}.`,
    "",
    "Quedamos atentos para resolver tus dudas y coordinar el siguiente paso.",
  ].join("\n");
  renderCampaignRecipientPicker();
  renderCampaignEmailPreview();
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  form.elements.name.focus({ preventScroll: true });
  showToast(`Correo preparado para ${email}. Revisa el contenido y presiona Enviar correo ahora.`);
}

let networkStatusTimer = 0;
function updateNetworkStatus(online = navigator.onLine, announceRecovery = false) {
  const banner = $("#networkStatus");
  if (!banner) return;
  window.clearTimeout(networkStatusTimer);
  banner.classList.toggle("is-online", online);
  const icon = banner.querySelector("i");
  const copy = banner.querySelector("span");
  if (icon) icon.setAttribute("data-lucide", online ? "wifi" : "wifi-off");
  if (copy) copy.textContent = online
    ? "La conexión se restableció. Ya puedes reintentar la operación."
    : "Sin conexión. Conservaremos los datos del formulario para que puedas reintentar.";
  banner.hidden = online && !announceRecovery;
  if (online && announceRecovery) networkStatusTimer = window.setTimeout(() => { banner.hidden = true; }, 3500);
  refreshIcons();
}

function healthItem(label, value, detail, ok = true) {
  return `<article class="system-health-item ${ok ? "is-ok" : "is-warning"}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small></article>`;
}

function renderReleaseInfo() {
  const element = $("#appRelease");
  if (!element) return;
  if (document.body.dataset.page !== "panel") { element.hidden = true; return; }
  const version = state.platform?.version || "";
  const release = state.platform?.shortRelease || state.platform?.release || document.body.dataset.release || "";
  element.textContent = version || release ? `v${version || "?"} · ${release || "sin commit"}` : "";
  element.title = "Versión actualmente desplegada";
}

function renderSystemHealth() {
  const container = $("#systemHealthGrid");
  if (!container) return;
  const databaseReady = state.systemHealth?.databaseReady === true;
  const mapsReady = Boolean(state.config?.googleMapsApiKey);
  const aiReady = state.instagramStatus?.aiConfigured === true;
  const instagramReady = state.instagramStatus?.connected === true;
  const whatsappStatus = state.whatsapp?.overview?.status?.state || state.whatsapp?.overview?.status?.status || "disconnected";
  const whatsappReady = whatsappStatus === "connected";
  container.innerHTML = [
    healthItem("Versión", state.platform?.version || "No informada", state.platform?.shortRelease || state.platform?.release || "Commit no disponible", Boolean(state.platform?.version)),
    healthItem("PostgreSQL", databaseReady ? "Disponible" : "Revisar conexión", databaseReady ? "Consultas y sesiones operativas" : "La base no confirmó disponibilidad", databaseReady),
    healthItem("Google Maps", mapsReady ? "Configurado" : "Modo OpenStreetMap", mapsReady ? "Geocodificación de Google activa" : "Se utiliza el proveedor de respaldo", true),
    healthItem("OpenAI", aiReady ? "Configurado" : "Borrador local", aiReady ? "Generación asistida disponible" : "La IA usa contenido de respaldo", true),
    healthItem("Instagram", instagramReady ? "Conectado" : "Pendiente", instagramReady ? "Cuenta vinculada" : "Se puede copiar y abrir Instagram manualmente", instagramReady),
    healthItem("WhatsApp", whatsappReady ? "Conectado" : whatsappStatusLabels[whatsappStatus] || "Pendiente", "Estado de la integración operativa", whatsappReady),
  ].join("");
}

function activityActionLabel(activity) {
  const method = String(activity.metadata?.method || "").toUpperCase();
  const labels = { POST: "Creó", PUT: "Actualizó", PATCH: "Modificó", DELETE: "Eliminó" };
  return `${labels[method] || "Gestionó"} ${activity.entityType || "registro"}`;
}

function renderAdminActivity() {
  const container = $("#adminActivityList");
  if (!container) return;
  container.innerHTML = state.activity.length
    ? state.activity.map((activity) => `<article class="activity-row"><div><strong>${escapeHtml(activityActionLabel(activity))}</strong><p>${escapeHtml(activity.entityId || "colección")}</p></div><div><span>${escapeHtml(activity.userId || "sistema")}</span><small>${escapeHtml(activity.metadata?.requestId ? `Referencia ${activity.metadata.requestId}` : "Cambio registrado")}</small></div><time datetime="${escapeHtml(activity.createdAt || "")}">${escapeHtml(formatDate(activity.createdAt))}</time></article>`).join("")
    : `<p class="empty-state">Todavía no hay cambios administrativos registrados con el nuevo sistema de auditoría.</p>`;
}

async function refreshSystemHealth(button) {
  setButtonLoading(button, true, "Actualizando...");
  try {
    const [health, activity] = await Promise.all([
      api("/api/health", { retry: false }),
      api("/api/admin/activity?limit=80", { retry: false }),
    ]);
    state.systemHealth = health;
    state.activity = activity.activity || [];
    renderSystemHealth();
    renderAdminActivity();
    showToast("Estado operativo actualizado.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

function populateSelect(select, items, label, value = "id", emptyLabel = "Seleccionar") {
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">${escapeHtml(emptyLabel)}</option>`;
  items.forEach((item) => select.append(new Option(label(item), item[value])));
  if (current && Array.from(select.options).some((option) => option.value === current)) select.value = current;
}

function renderAdminBlogPosts() {
  const list = $("#adminBlogPosts");
  if (!list) return;
  if (!$("#dailyBlogStatus")?.dataset.loaded) void loadDailyBlogStatus();
  const search = normalizeSearchText($("#blogAdminSearch")?.value || "");
  const posts = state.blogPosts.filter((post) =>
    !search || normalizeSearchText(`${post.titleEs} ${post.titleEn} ${post.slug}`).includes(search)
  );
  list.innerHTML = posts.length
    ? posts.map((post) => `
        <article class="blog-admin-row">
          ${post.coverImage ? `<img src="${escapeHtml(post.coverImage)}" alt="" loading="lazy" />` : `<div class="blog-cover-placeholder"><i data-lucide="newspaper"></i></div>`}
          <div>
            <span class="status status-${escapeHtml(post.status)}">${escapeHtml(post.status === "published" ? "Publicado" : post.status === "archived" ? "Archivado" : "Borrador")}</span>
            <h3>${escapeHtml(post.titleEs)}</h3>
            <p>/${escapeHtml(post.slug)} · ${escapeHtml(formatDate(post.updatedAt))}</p>
            <div class="item-actions">
              <button class="mini-button primary" type="button" data-edit-blog="${escapeHtml(post.id)}">Editar</button>
              ${post.status === "published" ? `<a class="mini-button" href="/blog/${encodeURIComponent(post.slug)}" target="_blank" rel="noopener">Ver público</a>` : ""}
              <button class="mini-button danger" type="button" data-delete-blog="${escapeHtml(post.id)}">Archivar</button>
            </div>
          </div>
        </article>
      `).join("")
    : `<p class="empty-state">No hay artículos que coincidan con la búsqueda.</p>`;
  refreshIcons();
}

async function previewDevelopmentCovers() {
  const file = $("#developmentCoverFile")?.files?.[0];
  const button = $("#applyDevelopmentCovers");
  state.developmentCoverBatch = [];
  button.disabled = true;
  $("#developmentCoverPreview").replaceChildren();
  try {
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) throw new Error("El archivo debe ser menor a 16 MB.");
    const { items } = JSON.parse(await file.text());
    if (!Array.isArray(items) || !items.length || items.length > 10 || items.some(item => !/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(item.imageDataUrl || "") || typeof item.publish !== "boolean")) throw new Error("Selecciona un lote válido de 1 a 10 portadas WebP revisadas.");
    $("#developmentCoverPreview").innerHTML = items.map(item => {
      const record = state.properties.find(property => property.id === item.id);
      if (!record || record.publicationSection !== "developments") throw new Error("El lote contiene un desarrollo que no está en este inventario.");
      return `<article><img src="${item.imageDataUrl}" alt="${escapeHtml(record.titleEs)}" /><strong>${escapeHtml(record.titleEs)}</strong><span>${item.publish ? "Se publicará con esta portada" : "Sólo se agregará la portada"}</span></article>`;
    }).join("");
    state.developmentCoverBatch = items;
    button.disabled = false;
    setFormMessage($("#developmentCoverMessage"), `${items.length} portadas listas para revisar.`);
  } catch (error) { setFormMessage($("#developmentCoverMessage"), error.message, true); }
}

async function applyDevelopmentCovers() {
  const button = $("#applyDevelopmentCovers");
  if (!state.developmentCoverBatch?.length) return;
  try {
    setButtonLoading(button, true, "Guardando portadas…");
    const data = await api("/api/admin/development-recovery/apply", { method: "POST", body: { items: state.developmentCoverBatch }, timeoutMs: 60000, retry: false });
    state.developmentCoverBatch = [];
    $("#developmentCoverFile").value = "";
    $("#developmentCoverPreview").replaceChildren();
    setFormMessage($("#developmentCoverMessage"), `${data.results.length} portadas guardadas correctamente.`);
    await readAdminResource("properties", undefined, true);
    renderAdminListings();
  } catch (error) { setFormMessage($("#developmentCoverMessage"), error.message, true); }
  finally { setButtonLoading(button, false); button.disabled = !state.developmentCoverBatch?.length; }
}

async function loadDailyBlogStatus() {
  const status = $("#dailyBlogStatus");
  if (!status || status.dataset.loading || !panelAllows("blog-automation")) return;
  status.dataset.loading = "true";
  try {
    const data = await api("/api/admin/blog-automation");
    const labels = { published: "Publicado", running: "Preparando la nota", skipped: "No se encontraron novedades verificadas suficientes", failed: "No se pudo completar la nota" };
    const latest = data.runs?.[0];
    const today = data.today || new Intl.DateTimeFormat("en-CA", { timeZone: data.timeZone || "America/Cancun", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const todayRun = data.runs?.find((run) => String(run.run_date).slice(0, 10) === today);
    const runButton = $("#runDailyBlog");
    const attemptLimit = Number(data.manualAttemptLimit || 3);
    const attemptsExhausted = Number(todayRun?.attempts || 0) >= attemptLimit;
    if (runButton) runButton.disabled = !data.configured || !data.enabled || data.running || todayRun?.status === "published" || attemptsExhausted;
    status.textContent = !data.configured ? "Falta configurar la conexión editorial en Integraciones." : !data.enabled ? "Publicación automática desactivada." : `Programado diariamente a las ${String(data.hour).padStart(2, "0")}:00 (hora de Cancún).${latest ? ` Último resultado: ${labels[latest.status] || latest.status} · ${String(latest.run_date).slice(0, 10)}.` : " La primera publicación está pendiente."}`;
    if (data.configured && data.enabled && attemptsExhausted && todayRun?.status !== "published") status.textContent += " Se alcanzó el límite de intentos de hoy; se volverá a consultar mañana.";
    status.dataset.loaded = "true";
  } catch { status.textContent = "No se pudo consultar la programación. Pulsa Actualizar estado."; }
  finally { delete status.dataset.loading; }
}

async function runDailyBlog() {
  const button = $("#runDailyBlog");
  if (!button || button.disabled) return;
  setButtonLoading(button, true, "Preparando edición…");
  try {
    await api("/api/admin/blog-automation/run", { method: "POST", body: {} });
    $("#dailyBlogStatus").textContent = "La edición de hoy se está preparando. Pulsa Actualizar estado en unos minutos para consultar el resultado.";
  } catch (error) { $("#dailyBlogStatus").textContent = error.message; }
  finally { setButtonLoading(button, false); button.disabled = true; }
}

function clearBlogPreviewObjectUrls() {
  state.blogPreviewObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  state.blogPreviewObjectUrls = [];
}

function blogPreviewUrl(file) {
  const url = URL.createObjectURL(file);
  state.blogPreviewObjectUrls.push(url);
  return url;
}

function renderBlogMediaPreviews(post = null) {
  const form = $("#blogForm");
  const coverPreview = $("#blogCoverPreview");
  const contentPreview = $("#blogContentImagePreview");
  if (!form || !coverPreview || !contentPreview) return;
  clearBlogPreviewObjectUrls();
  const coverFile = formField(form, "coverFile").files?.[0];
  const coverSource = coverFile ? blogPreviewUrl(coverFile) : post?.coverImage || "";
  coverPreview.innerHTML = coverSource
    ? `<img src="${escapeHtml(coverSource)}" alt="Vista previa de la portada" />`
    : `<span>Sin portada seleccionada</span>`;
  const sources = state.blogContentImageFiles.length
    ? state.blogContentImageFiles.map((file) => ({ src: blogPreviewUrl(file), removable: true }))
    : (post?.contentImages || []).map((src) => ({ src, removable: false }));
  contentPreview.innerHTML = sources.length
    ? sources.map((item, index) => `<figure><img src="${escapeHtml(item.src)}" alt="Imagen interna ${index + 1}" />${item.removable ? `<button type="button" data-remove-blog-image="${index}" aria-label="Quitar imagen ${index + 1}"><i data-lucide="x"></i></button>` : ""}<figcaption>${item.removable ? `Nueva ${index + 1}` : `Actual ${index + 1}`}</figcaption></figure>`).join("")
    : `<p>Las imágenes internas aparecerán aquí antes de guardar.</p>`;
  refreshIcons();
}

function resetBlogForm() {
  const form = $("#blogForm");
  if (!form) return;
  form.reset();
  formField(form, "id").value = "";
  state.blogContentImageFiles = [];
  renderBlogMediaPreviews();
  setFormMessage($("#blogFormMessage"), "");
}

function editBlogPost(id) {
  const post = state.blogPosts.find((item) => item.id === id);
  const form = $("#blogForm");
  if (!post || !form) return;
  ["id", "slug", "titleEs", "titleEn", "excerptEs", "excerptEn", "contentEs", "contentEn", "status"].forEach((name) => {
    formField(form, name).value = post[name] || "";
  });
  state.blogContentImageFiles = [];
  renderBlogMediaPreviews(post);
  setAdminSection("blog");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function blogSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const id = formField(form, "id").value;
  setButtonLoading(button, true, "Guardando artículo...");
  try {
    let coverImage;
    const coverFile = formField(form, "coverFile").files?.[0];
    if (coverFile) coverImage = (await readImageFile(coverFile)).imageDataUrl;
    let contentImages;
    if (state.blogContentImageFiles.length) {
      contentImages = await Promise.all(
        state.blogContentImageFiles.map(async (file) => (await readImageFile(file)).imageDataUrl)
      );
    } else if (formField(form, "clearContentImages").checked) {
      contentImages = [];
    }
    const payload = {
      titleEs: formField(form, "titleEs").value.trim(),
      titleEn: formField(form, "titleEn").value.trim(),
      slug: formField(form, "slug").value.trim(),
      excerptEs: formField(form, "excerptEs").value.trim(),
      excerptEn: formField(form, "excerptEn").value.trim(),
      contentEs: formField(form, "contentEs").value.trim(),
      contentEn: formField(form, "contentEn").value.trim(),
      status: formField(form, "status").value,
    };
    if (coverImage !== undefined) payload.coverImage = coverImage;
    if (contentImages !== undefined) payload.contentImages = contentImages;
    const data = await api(id ? `/api/admin/blog/${encodeURIComponent(id)}` : "/api/admin/blog", {
      method: id ? "PUT" : "POST",
      body: payload,
      timeoutMs: 60000,
    });
    const index = state.blogPosts.findIndex((post) => post.id === data.post.id);
    if (index >= 0) state.blogPosts.splice(index, 1, data.post);
    else state.blogPosts.unshift(data.post);
    resetBlogForm();
    renderAdminBlogPosts();
    showToast("Artículo guardado correctamente.");
  } catch (error) {
    setFormMessage($("#blogFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function translateBlogPost() {
  const form = $("#blogForm");
  const button = $("#translateBlogPost");
  const title = formField(form, "titleEs").value.trim();
  const description = formField(form, "contentEs").value.trim();
  if (!title || !description) {
    setFormMessage($("#blogFormMessage"), "Completa el título y contenido en español.", true);
    return;
  }
  setButtonLoading(button, true, "Traduciendo...");
  try {
    const translated = await api("/api/admin/ai/translate-property", { method: "POST", body: { title, description, entityType: "blog", entityId: formField(form, "id")?.value || "" }, timeoutMs: 60000 });
    formField(form, "titleEn").value = translated.titleEn;
    formField(form, "contentEn").value = translated.descriptionEn;
    if (!formField(form, "excerptEn").value) formField(form, "excerptEn").value = translated.descriptionEn.slice(0, 360);
    setFormMessage($("#blogFormMessage"), "Traducción generada. Revísala antes de publicar.");
  } catch (error) {
    setFormMessage($("#blogFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function deleteBlogPost(id) {
  try {
    await api(`/api/admin/blog/${encodeURIComponent(id)}`, { method: "DELETE" });
    const post = state.blogPosts.find((item) => item.id === id);
    if (post) post.status = "archived";
    renderAdminBlogPosts();
    showToast("Artículo archivado.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function propertySearchLabel(property) {
  const mls = property.mls ? `MLS# ${property.mls} · ` : "";
  return `${mls}${property.titleEs || property.title || "Sin título"} · ${displayLocation(property)}`;
}

function populatePropertyPicker(searchSelector, datalistSelector, selectSelector, matchesSelector, emptyLabel = "Sin propiedad") {
  const searchInput = $(searchSelector);
  const datalist = datalistSelector ? $(datalistSelector) : null;
  const select = $(selectSelector);
  const matchesPanel = $(matchesSelector);
  if (!searchInput || !select) return;
  const promotion = Boolean(select.closest("#adminMarketingCard"));
  const currentId = select.value;
  populateSelect(select, state.properties, propertySearchLabel, "id", emptyLabel);
  if (currentId) select.value = currentId;
  const labels = new Map();
  if (datalist) datalist.innerHTML = "";
  state.properties.forEach((property) => {
    const label = propertySearchLabel(property);
    labels.set(normalizeSearchText(label), property.id);
    if (datalist) {
      const option = document.createElement("option");
      option.value = label;
      datalist.append(option);
    }
  });
  if (select.value) {
    const selected = state.properties.find((property) => property.id === select.value);
    if (selected && !searchInput.matches(":focus")) searchInput.value = propertySearchLabel(selected);
  }
  const matchingProperties = () => {
    const normalized = normalizeSearchText(searchInput.value);
    if (!normalized) return promotion ? state.properties.slice(0, 5) : [];
    return state.properties
      .filter((property) => {
        const mls = normalizeSearchText(property.mls);
        const title = normalizeSearchText(property.titleEs || property.title);
        return mls.startsWith(normalized) || title.includes(normalized) || normalizeSearchText(propertySearchLabel(property)).includes(normalized);
      })
      .slice(0, 8);
  };
  const renderMatches = () => {
    if (!matchesPanel) return;
    const matches = matchingProperties();
    matchesPanel.innerHTML = matches
      .map((property) => `<button type="button" data-property-picker-id="${escapeHtml(property.id)}"><strong>${escapeHtml(property.mls ? `MLS# ${property.mls}` : "Sin MLS")}</strong><span>${escapeHtml(property.titleEs || property.title || "Sin título")}</span><small>${escapeHtml(displayLocation(property))}</small></button>`)
      .join("");
    matchesPanel.hidden = !searchInput.value.trim() && (!promotion || !matches.length);
    if (!matches.length && searchInput.value.trim()) {
      matchesPanel.innerHTML = state.lang === "en" ? "<p>No matching listings.</p>" : "<p>No se encontraron fichas.</p>";
    }
  };
  searchInput.oninput = () => {
    const normalized = normalizeSearchText(searchInput.value);
    let id = labels.get(normalized) || "";
    if (!id && normalized) {
      const exact = state.properties.find((property) =>
        normalizeSearchText(property.mls) === normalized || normalizeSearchText(property.titleEs || property.title) === normalized
      );
      id = exact?.id || "";
    }
    select.value = id;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    renderMatches();
  };
  searchInput.onfocus = renderMatches;
  if (promotion && matchesPanel) {
    searchInput.onkeydown = event => {
      if (event.key === "Escape") matchesPanel.hidden = true;
      if (event.key === "ArrowDown" && !matchesPanel.hidden) {
        event.preventDefault();
        matchesPanel.querySelector("button")?.focus();
      }
    };
    matchesPanel.onkeydown = event => {
      if (!["ArrowDown", "ArrowUp", "Escape"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Escape") { searchInput.focus(); matchesPanel.hidden = true; return; }
      (event.key === "ArrowDown" ? event.target.nextElementSibling : event.target.previousElementSibling)?.focus();
    };
    matchesPanel.onfocusout = () => setTimeout(() => {
      if (!matchesPanel.contains(document.activeElement) && document.activeElement !== searchInput) matchesPanel.hidden = true;
    });
  }
  searchInput.onblur = () => window.setTimeout(() => {
    if (matchesPanel && !matchesPanel.contains(document.activeElement) && document.activeElement !== searchInput) matchesPanel.hidden = true;
  }, 160);
  if (matchesPanel) {
    matchesPanel.onclick = (event) => {
      const button = event.target.closest("[data-property-picker-id]");
      if (!button) return;
      select.value = button.dataset.propertyPickerId;
      const selected = state.properties.find((property) => property.id === select.value);
      searchInput.value = selected ? propertySearchLabel(selected) : "";
      select.dispatchEvent(new Event("change", { bubbles: true }));
      searchInput.focus({ preventScroll: true });
      matchesPanel.hidden = true;
    };
  }
  select.onchange = () => {
    const selected = state.properties.find((property) => property.id === select.value);
    if (selected) searchInput.value = propertySearchLabel(selected);
    else if (!searchInput.matches(":focus")) searchInput.value = "";
    if (promotion) syncMarketingListing(select, selected);
  };
}

// Each listing keeps its own working copy while switching between the two tools.
const marketingDrafts = new WeakMap();
function syncMarketingListing(select, property) {
  const card = $("#adminMarketingCard");
  const id = property?.id || "";
  const previousId = card.dataset.listing || "";
  const sessionKey = state.session;
  if (sessionKey && previousId !== id) {
    let drafts = marketingDrafts.get(sessionKey);
    if (!drafts) { drafts = new Map(); marketingDrafts.set(sessionKey, drafts); }
    const caption = $("#instagramCaption"), prompt = $("#marketingCreativeForm [name=prompt]");
    if (previousId) drafts.set(previousId, { caption: caption.value, prompt: prompt.value });
    if (previousId || drafts.has(id)) {
      caption.value = drafts.get(id)?.caption || "";
      prompt.value = drafts.get(id)?.prompt || "";
    }
    card.dataset.listing = id;
    $("#marketingCopyOutput").hidden = true;
    $("#marketingCreativeOutput").hidden = true;
    for (const el of card.querySelectorAll(".form-message")) el.textContent = "";
  }
  const other = select.id === "marketingPropertySelect" ? "instagram" : "marketing";
  $("#" + other + "PropertySelect").value = id;
  $("#" + other + "PropertySearch").value = property ? propertySearchLabel(property) : "";
  renderMarketingSelectionPreviews();
}

function renderMarketingPropertyPreview(selectSelector, previewSelector) {
  const select = $(selectSelector);
  const preview = $(previewSelector);
  if (!preview) return;
  const property = state.properties.find((item) => item.id === select?.value);
  preview.hidden = !property;
  if (!property) {
    preview.innerHTML = "";
    return;
  }
  const photo = primaryImage(property);
  preview.innerHTML = `
    ${photo ? `<img src="${escapeHtml(optimizedMediaUrl(photo, 640))}" alt="" />` : ""}
    <div>
      <span class="eyebrow">${escapeHtml(property.mls ? `MLS# ${property.mls}` : (state.lang === "en" ? "SELECTED LISTING" : "FICHA SELECCIONADA"))}</span>
      <strong>${escapeHtml(localizedTitle(property))}</strong>
      <p>${escapeHtml(displayLocation(property))}</p>
      <b>${escapeHtml(formatPriceSummary(property))}</b>
    </div>`;
}

function renderMarketingSelectionPreviews() {
  renderMarketingPropertyPreview("#instagramPropertySelect", "#instagramPropertyPreview");
  renderMarketingPropertyPreview("#marketingPropertySelect", "#marketingPropertyPreview");
}

function setMarketingView(view) {
  const selected = ["content", "images", "networks"].includes(view) ? view : "content";
  $$('[data-marketing-view]').forEach((button) => {
    const active = button.dataset.marketingView === selected;
    button.tabIndex = active ? 0 : -1;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  $$('[data-marketing-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.marketingPanel !== selected;
  });
  if (selected === "content" || selected === "images") renderMarketingSelectionPreviews();
  window.requestAnimationFrame(() => window.lucide?.createIcons());
}

function populateAdminStaff() {
  $$("[data-staff-select]").forEach((select) => {
    const current = select.value;
    select.innerHTML = `<option value="">Sin asignar</option>`;
    state.internalUsers.filter((user) => user.status === "active").forEach((user) => select.append(new Option(`${user.name} · ${user.role}`, user.id)));
    if (current) ensureSelectOption(select, current);
    if (current) select.value = current;
  });
}

function populatePdfOptions() {
  populatePropertyPicker("#pdfPropertySearch", null, "#pdfPropertySelect", "#pdfPropertyMatches", "Selecciona una propiedad");
  populateSelect($("#pdfValuationSelect"), state.valuations, (item) => `${item.ownerName} · ${item.zone || "Sin zona"}`, "id", "Selecciona una valoración");
}

function renderMarketing() {
  const en = state.lang === "en";
  const mailingKpis = $("#adminMailing");
  const list = $("#campaignList");
  const emailCampaigns = state.campaigns.filter((campaign) => campaign.channel === "email");
  const instagramStatus = $("#instagramConnectionStatus");
  const connectInstagram = $("#connectInstagram");
  const openInstagramProfile = $("#openInstagramProfile");
  if (instagramStatus) {
    const connected = state.instagramStatus?.connected === true;
    instagramStatus.querySelector(".status").className = `status ${connected ? "approved" : "pending"}`;
    instagramStatus.querySelector(".status").textContent = connected
      ? (en ? "Connected" : "Conectado")
      : state.instagramStatus?.accountConfigured
        ? (en ? "Authorization pending" : "Falta autorización")
        : (en ? "Not configured" : "Sin configurar");
    if (connectInstagram) {
      connectInstagram.hidden = connected || !state.instagramStatus?.oauthUrl;
      connectInstagram.href = state.instagramStatus?.oauthUrl || "#";
    }
    if (openInstagramProfile) openInstagramProfile.href = state.instagramStatus?.profileUrl || "https://www.instagram.com/";
  }
  if (mailingKpis) {
    mailingKpis.innerHTML = [
      operationCard("Contactos con correo", state.contacts.filter((contact) => contact.email).length, "Destinatarios disponibles"),
      operationCard("Correos preparados", state.campaigns.filter((campaign) => campaign.channel === "email" && campaign.status !== "sent").length, "Borradores y programados"),
      operationCard("Correos enviados", state.campaigns.filter((campaign) => campaign.channel === "email" && campaign.status === "sent").length, "Historial completado"),
      operationCard("Envios parciales", state.campaigns.filter((campaign) => campaign.channel === "email" && campaign.status === "partial").length, "Requieren revision"),
    ].join("");
  }
  renderCampaignRecipientPicker();
  if (!list) return;
  list.innerHTML = emailCampaigns.length
    ? emailCampaigns
        .map(
          (campaign) => `
            <article class="wide-row compact-row">
              <div class="wide-row-main">
                <span class="status ${escapeHtml(campaign.status)}">${escapeHtml(campaign.status)}</span>
                <h3>${escapeHtml(campaign.name)}</h3>
                <p>${escapeHtml(campaign.recipientMode === "selected" ? `${(campaign.recipientEmails || []).length} destinatarios elegidos` : `Segmento: ${campaign.segment}`)} · ${escapeHtml(campaign.scheduledAt ? formatDate(campaign.scheduledAt) : "Sin programar")}</p>
              </div>
              <p>${escapeHtml(truncateText(campaign.message, 180))}</p>
              <div class="item-actions">
                <a class="mini-button" href="/api/admin/campaigns/${encodeURIComponent(campaign.id)}/export">Exportar CSV</a>
                ${campaign.channel === "email" && campaign.status !== "sent" ? `<button class="mini-button primary" type="button" data-send-campaign-email="${escapeHtml(campaign.id)}">Enviar mailing</button>` : ""}
                <button class="mini-button danger" type="button" data-delete-campaign="${escapeHtml(campaign.id)}">Eliminar</button>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">No hay correos preparados. Crea el primero, selecciona el segmento y guardalo antes de enviarlo.</p>`;
}

function renderDocuments() {
  const list = $("#pdfHistory");
  if (!list) return;
  $("#pdfHistoryCount").textContent = `${state.documents.length} fichas`;
  list.innerHTML = state.documents.length
    ? state.documents
        .map(
          (document) => `
            <article class="wide-row compact-row">
              <div class="wide-row-main">
                <span class="status">${escapeHtml(document.documentType === "valuation" ? "VALORACIÓN" : "PROPIEDAD")}</span>
                <h3>${escapeHtml(document.title)}</h3>
                <p>${escapeHtml(formatDate(document.createdAt))} · ${escapeHtml(document.fileName)}</p>
                <small>Vence: ${escapeHtml(new Date(document.expiresAt || new Date(document.createdAt).getTime() + 72 * 60 * 60 * 1000).toLocaleString())}</small>
              </div>
              <div class="item-actions">
                <a class="mini-button primary" href="/api/admin/documents/${encodeURIComponent(document.id)}/download">Descargar</a>
                ${document.documentType === "property" ? `<button class="pdf-share-trigger mini" type="button" data-open-pdf-share="history" data-share-document="${escapeHtml(document.id)}" data-share-property="${escapeHtml(document.propertyId || "")}" aria-label="Compartir ficha PDF" title="Compartir ficha PDF"><i data-lucide="share-2"></i></button>` : ""}
                <button class="mini-button danger" type="button" data-delete-document="${escapeHtml(document.id)}">Eliminar</button>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">Aún no hay fichas. Selecciona una propiedad o valoración y genera el primer PDF.</p>`;
  refreshIcons();
}

function pdfSharePropertyCandidates(query = "") {
  const normalized = normalizeSearchText(query);
  return state.properties
    .filter((property) => !normalized || normalizeSearchText(`${property.mls || ""} ${localizedTitle(property)} ${displayLocation(property)}`).includes(normalized))
    .slice(0, 12);
}

function selectPdfShareProperty(propertyId) {
  const form = $("#pdfShareForm");
  const select = formField(form, "propertyId");
  const search = $("#pdfSharePropertySearch");
  const matches = $("#pdfSharePropertyMatches");
  const property = state.properties.find((item) => item.id === propertyId);
  if (!select || !property) return;
  select.value = property.id;
  if (search) search.value = propertySearchLabel(property);
  if (matches) matches.hidden = true;
  resetPdfShareFallback();
  setFormMessage($("#pdfShareMessage"), "");
}

function renderPdfSharePropertyMatches(query = "") {
  const matches = $("#pdfSharePropertyMatches");
  if (!matches) return;
  const properties = pdfSharePropertyCandidates(query);
  matches.innerHTML = properties.length
    ? properties.map((property) => `<button type="button" data-select-pdf-share-property="${escapeHtml(property.id)}"><strong>${escapeHtml(property.mls ? `MLS# ${property.mls}` : "SIN MLS")}</strong><span>${escapeHtml(localizedTitle(property))}</span><small>${escapeHtml(displayLocation(property))}</small></button>`).join("")
    : `<p>No hay coincidencias por MLS, título o zona.</p>`;
  matches.hidden = false;
}

function closePdfShareModal() {
  const modal = $("#pdfShareModal");
  if (modal) modal.hidden = true;
  if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.classList.remove("modal-open");
}

function resetPdfShareFallback() {
  const fallback = $("#pdfShareFallback");
  if (!fallback) return;
  fallback.hidden = true;
  fallback.removeAttribute("href");
  fallback.textContent = "Abrir canal de nuevo";
}

function pdfShareHandoffUrl(channel, data) {
  const parameters = new URLSearchParams({
    channel,
    shareUrl: data.shareUrl,
    message: data.message || data.shareUrl,
  });
  return `/compartiendo-ficha#${parameters.toString()}`;
}

function showPdfShareFallback(channel, url) {
  const fallback = $("#pdfShareFallback");
  if (!fallback) return;
  const labels = {
    whatsapp: "Abrir WhatsApp de nuevo",
    facebook: "Abrir Facebook de nuevo",
    instagram: "Copiar y abrir Instagram",
  };
  fallback.href = url;
  fallback.textContent = labels[channel] || "Abrir canal de nuevo";
  fallback.hidden = false;
}

function openPdfShareModal(trigger) {
  const modal = $("#pdfShareModal");
  const form = $("#pdfShareForm");
  if (!modal || !form) return;
  form.reset();
  resetPdfShareFallback();
  setFormMessage($("#pdfShareMessage"), "");
  const source = trigger?.dataset.openPdfShare || "selected";
  const documentId = trigger?.dataset.shareDocument || "";
  const existingDocument = state.documents.find((document) => document.id === documentId);
  const selectedPropertyId = trigger?.dataset.shareProperty
    || existingDocument?.propertyId
    || $("#pdfPropertySelect")?.value
    || "";
  const select = formField(form, "propertyId");
  const locked = source === "property" || source === "history";
  select.innerHTML = `<option value="">Selecciona una propiedad o desarrollo</option>`;
  state.properties
    .filter((property) => !locked || property.id === selectedPropertyId)
    .forEach((property) => select.append(new Option(propertySearchLabel(property), property.id)));
  formField(form, "documentId").value = documentId;
  formField(form, "neutral").checked = existingDocument?.options?.brandMode === "neutral";
  const propertyField = form.querySelector("[data-pdf-share-property-field]");
  if (propertyField) propertyField.hidden = locked;
  if (selectedPropertyId) selectPdfShareProperty(selectedPropertyId);
  else renderPdfSharePropertyMatches("");
  modal.hidden = false;
  document.body.classList.add("modal-open");
  refreshIcons();
  if (!locked) $("#pdfSharePropertySearch")?.focus();
}

async function preparePdfShareDocument() {
  const form = $("#pdfShareForm");
  const propertyId = formField(form, "propertyId")?.value || "";
  const brandMode = formField(form, "neutral")?.checked ? "neutral" : "branded";
  const requestedDocumentId = formField(form, "documentId")?.value || "";
  const existingDocument = state.documents.find((document) => document.id === requestedDocumentId);
  if (!propertyId || !state.properties.some((property) => property.id === propertyId)) {
    throw new Error("Selecciona la propiedad o el desarrollo que deseas compartir.");
  }
  if (existingDocument?.propertyId === propertyId && (existingDocument.options?.brandMode || "branded") === brandMode) {
    return existingDocument;
  }
  const data = await api("/api/admin/documents/generate", {
    method: "POST",
    body: {
      documentType: "property",
      propertyId,
      valuationId: "",
      options: pdfOptionsFromForm($("#pdfForm"), brandMode),
    },
    timeoutMs: 90000,
  });
  if (!data.document) throw new Error("No se pudo generar la ficha para compartir.");
  state.documents = [data.document, ...state.documents.filter((item) => item.id !== data.document.id)];
  formField(form, "documentId").value = data.document.id;
  renderDocuments();
  return data.document;
}

async function sharePdfThroughChannel(channel, button) {
  if (button?.dataset.loading === "true") return;
  if (!["whatsapp", "facebook", "instagram"].includes(channel)) return;
  const popup = window.open("/compartiendo-ficha", "_blank");
  if (popup) popup.opener = null;
  resetPdfShareFallback();
  setButtonLoading(button, true, "Preparando...");
  setFormMessage($("#pdfShareMessage"), "Generando el enlace temporal y preparando la ficha...");
  try {
    const document = await preparePdfShareDocument();
    const data = await api(`/api/admin/documents/${encodeURIComponent(document.id)}/share`, { method: "POST" });
    const handoffUrl = pdfShareHandoffUrl(channel, data);
    showPdfShareFallback(channel, handoffUrl);
    if (popup && !popup.closed) popup.location.replace(handoffUrl);
    else showToast("El navegador bloqueó la ventana. Pulsa el botón para abrir el canal de nuevo.");
    setFormMessage($("#pdfShareMessage"), "Ficha preparada. La ficha y su enlace vencen a las 72 horas de generar el PDF. Si el canal no se abrió, usa el botón inferior.");
  } catch (error) {
    popup?.close();
    setFormMessage($("#pdfShareMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function renderMediaLibrary() {
  const library = $("#adminFiles");
  if (!library) return;
  const search = ($("#mediaSearch")?.value || "").toLowerCase();
  const filter = $("#mediaTypeFilter")?.value || "";
  const files = state.files.filter((file) => {
    if ((file.libraryScope || "general") !== "general") return false;
    const matchesSearch = !search || `${file.name} ${file.category}`.toLowerCase().includes(search);
    const matchesType =
      !filter ||
      (filter === "image" && file.mimeType.startsWith("image/")) ||
      (filter === "pdf" && file.mimeType === "application/pdf") ||
      (filter === "document" && !file.mimeType.startsWith("image/") && file.mimeType !== "application/pdf");
    return matchesSearch && matchesType;
  });
  library.innerHTML = files.length
    ? files
        .map(
          (file) => `
            <article class="media-card">
              <div class="media-card-preview">
                ${file.mimeType.startsWith("image/") ? `<img src="/api/admin/files/${encodeURIComponent(file.id)}/download" alt="${escapeHtml(file.name)}" loading="lazy" />` : `<i data-lucide="${file.mimeType === "application/pdf" ? "file-text" : "file"}"></i>`}
              </div>
              <div class="media-card-body">
                <strong title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</strong>
                <span>${escapeHtml(file.category)} · ${escapeHtml(Math.max(1, Math.round(file.sizeBytes / 1024)))} KB</span>
                <span>${escapeHtml(file.relatedEntityType || "Sin asociación")}</span>
                <div class="item-actions">
                  <a class="mini-button" href="/api/admin/files/${encodeURIComponent(file.id)}/download">Descargar</a>
                  ${file.mimeType.startsWith("image/") ? `<button class="mini-button" type="button" data-use-media="${escapeHtml(file.id)}">Usar en publicación</button>` : ""}
                  <button class="mini-button danger" type="button" data-delete-media="${escapeHtml(file.id)}">Eliminar</button>
                </div>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">No hay archivos con estos filtros. Sube imágenes, PDF o documentos para reutilizarlos.</p>`;
  refreshIcons();
}

function renderInternalUsers() {
  const list = $("#adminRoles");
  if (!list) return;
  const search = normalizeSearchText($("#adminUserSearch")?.value);
  const source = $("#adminUserSource")?.value;
  const roles = { seller: "Usuario registrado", admin: "Administrador", super_admin: "Super administrador", advisor: "Asesor", editor: "Editor", marketing: "Marketing", viewer: "Solo lectura" };
  const users = state.internalUsers.filter(u => (!source || u.source === source) && (!search || normalizeSearchText(`${u.name} ${u.email}`).includes(search)));
  list.innerHTML = users.length
    ? `
      <table class="data-table">
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th>Acciones</th></tr></thead>
        <tbody>
          ${users
            .map(
              (user) => `
                <tr>
                  <td><strong>${escapeHtml(user.name)}</strong><small>${user.source === "registered" ? "Cuenta registrada" : "Equipo interno"}</small></td>
                  <td>${escapeHtml(user.email)}</td>
                  <td>${escapeHtml(roles[user.role] || user.role)}</td>
                  <td><span class="status ${escapeHtml(user.status)}">${user.status === "active" ? "Activo" : "Inactivo"}</span></td>
                  <td>${escapeHtml(user.lastLoginAt ? formatDate(user.lastLoginAt) : "Nunca")}</td>
                  <td><div class="item-actions"><button class="mini-button" type="button" data-edit-user="${escapeHtml(user.id)}">Editar / contraseña</button><button class="mini-button" type="button" data-toggle-user="${escapeHtml(user.id)}" ${user.id === state.session?.id ? "disabled" : ""}>${user.status === "active" ? "Desactivar" : "Activar"}</button></div></td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    `
    : `<p class="empty-state">No hay cuentas que coincidan con estos filtros.</p>`;
}

function renderAdminNotifications() {
  const list = $("#adminNotifications");
  if (!list) return;
  const unread = state.notifications.filter((notification) => !notification.is_read && !notification.isRead).length;
  $("#adminNotificationCount").textContent = String(unread);
  $("#adminNotificationCount").hidden = unread === 0;
  list.innerHTML = state.notifications.length
    ? state.notifications
        .map(
          (notification) => `
            <button class="notification-item ${notification.is_read ? "" : "unread"}" type="button" data-read-admin-notification="${escapeHtml(notification.id)}">
              <i data-lucide="bell-ring"></i>
              <span><h3>${escapeHtml(notification.title)}</h3><p>${escapeHtml(notification.message)}</p><time>${escapeHtml(formatDate(notification.created_at))}</time></span>
            </button>
          `
        )
        .join("")
    : `<p class="empty-state">No hay alertas administrativas.</p>`;
}

async function contactSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const id = formField(form, "id")?.value || "";
  setButtonLoading(button, true);
  try {
    await api(id ? `/api/admin/contacts/${encodeURIComponent(id)}` : "/api/admin/contacts", {
      method: id ? "PATCH" : "POST",
      body: {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        contactType: form.contactType.value,
        preferredZones: form.zone.value ? [form.zone.value] : [],
        budgetMax: form.budgetMax.value,
        assignedTo: form.assignedTo.value,
        leadScore: form.leadScore.value,
        notes: form.notes.value.trim(),
      },
    });
    resetContactForm();
    await renderPanel();
    showToast(id ? "Contacto actualizado en el CRM." : "Contacto creado en el CRM.");
  } catch (error) {
    setFormMessage($("#contactFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function buyerSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true);
  try {
    await api("/api/admin/buyers", {
      method: "POST",
      body: {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        budgetMin: form.budgetMin.value,
        budgetMax: form.budgetMax.value,
        preferredZones: form.zone.value ? [form.zone.value] : [],
        propertyTypes: form.propertyType.value ? [form.propertyType.value] : [],
        operation: form.operation.value,
        bedrooms: form.bedrooms.value,
        bathrooms: form.bathrooms.value,
        objective: form.objective.value,
        urgency: form.urgency.value,
        notes: form.notes.value.trim(),
      },
    });
    form.reset();
    form.hidden = true;
    await renderPanel();
    showToast("Perfil comprador creado y agregado al radar.");
  } catch (error) {
    setFormMessage($("#buyerFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function campaignSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || form.querySelector('[type="submit"]');
  const action = event.submitter?.value === "draft" ? "draft" : "send";
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  payload.recipientEmails = [...state.campaignRecipientEmails];
  payload.status = "draft";
  setButtonLoading(button, true, action === "send" ? "Enviando..." : "Guardando...");
  let campaign = null;
  try {
    const created = await api("/api/admin/campaigns", {
      method: "POST",
      body: payload,
    });
    campaign = created.campaign;
    let delivery = null;
    if (action === "send") {
      delivery = await api(`/api/admin/campaigns/${encodeURIComponent(campaign.id)}/send-email`, {
        method: "POST",
        timeoutMs: 120000,
      });
    }
    form.reset();
    state.campaignRecipientEmails = new Set();
    renderCampaignEmailPreview();
    await renderPanel();
    if (delivery) {
      showToast(`Correo enviado desde la plataforma: ${delivery.sent} entregas${delivery.failed ? `, ${delivery.failed} fallidas` : ""}.`);
    } else {
      showToast("Borrador guardado con sus destinatarios. Puedes enviarlo cuando este listo.");
    }
  } catch (error) {
    if (campaign) {
      await renderPanel();
      const message = `El correo quedo guardado, pero no se pudo enviar: ${error.message}`;
      setFormMessage($("#campaignFormMessage"), message, true);
      showToast(message, "error");
    } else {
      setFormMessage($("#campaignFormMessage"), error.message, true);
    }
  } finally {
    setButtonLoading(button, false);
  }
}

function resetContactForm() {
  const form = $("#contactForm");
  if (!form) return;
  form.reset();
  formField(form, "id").value = "";
  if ($("#contactFormTitle")) $("#contactFormTitle").textContent = "Crear contacto";
  if ($("#saveContactButton")) $("#saveContactButton").textContent = "Crear contacto";
  if ($("#cancelContactEdit")) $("#cancelContactEdit").hidden = true;
  setFormMessage($("#contactFormMessage"), "");
}

function editContact(id) {
  const contact = state.contacts.find((item) => item.id === id);
  const form = $("#contactForm");
  if (!contact || !form) return;
  formField(form, "id").value = contact.id;
  formField(form, "name").value = contact.name || "";
  formField(form, "email").value = contact.email || "";
  formField(form, "phone").value = contact.phone || "";
  formField(form, "contactType").value = contact.contactType || "unclassified";
  formField(form, "zone").value = contact.preferredZones?.[0] || "";
  formField(form, "budgetMax").value = contact.budgetMax || "";
  formField(form, "assignedTo").value = contact.assignedTo || "";
  formField(form, "leadScore").value = contact.leadScore || "warm";
  formField(form, "notes").value = contact.notes || "";
  if ($("#contactFormTitle")) $("#contactFormTitle").textContent = "Editar contacto";
  if ($("#saveContactButton")) $("#saveContactButton").textContent = "Guardar cambios";
  if ($("#cancelContactEdit")) $("#cancelContactEdit").hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteContact(id) {
  const contact = state.contacts.find((item) => item.id === id);
  if (!contact) return;
  if (!(await confirmAction(
    `Se quitara a ${contact.name || "este contacto"} del CRM. La cuenta de acceso, si existe, no se eliminara.`,
    "Eliminar contacto"
  ))) return;
  await api(`/api/admin/contacts/${encodeURIComponent(id)}`, { method: "DELETE" });
  await renderPanel();
  showToast("Contacto eliminado del CRM.");
}

async function markCampaignSent(id) {
  await api(`/api/admin/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", body: { status: "sent" } });
  await renderPanel();
  showToast("Campaña registrada como enviada.");
}

async function sendCampaignEmail(id, button) {
  const campaign = state.campaigns.find((item) => item.id === id);
  const target = campaign?.recipientMode === "selected"
    ? `${(campaign.recipientEmails || []).length} correos seleccionados`
    : `el segmento ${campaign?.segment || "seleccionado"}`;
  if (!(await confirmAction(`Se enviara este correo a ${target}.`, "Enviar correo"))) return;
  setButtonLoading(button, true, "Enviando...");
  try {
    const result = await api(`/api/admin/campaigns/${encodeURIComponent(id)}/send-email`, { method: "POST" });
    await renderPanel();
    showToast(`Mailing completado: ${result.sent} enviados${result.failed ? `, ${result.failed} fallidos` : ""}.`);
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function deleteCampaign(id) {
  if (!(await confirmAction("La campaña se eliminará del calendario e historial.", "Eliminar campaña"))) return;
  await api(`/api/admin/campaigns/${encodeURIComponent(id)}`, { method: "DELETE" });
  await renderPanel();
  showToast("Campaña eliminada.");
}

async function generateCampaignCopy() {
  const form = $("#campaignForm");
  const data = await api("/api/admin/ai/generate", {
    method: "POST",
    body: { tool: "campaign", propertyId: form.propertyId.value, input: form.message.value },
  });
  form.message.value = data.result.emailBody || data.result.whatsapp || JSON.stringify(data.result, null, 2);
  showToast("Borrador generado. Revísalo antes de guardarlo.");
}

async function generateMarketingKit() {
  const form = $("#instagramPostForm");
  const button = $("#generateMarketingKit");
  if (!form?.propertyId.value) {
    $("#instagramPropertySearch").focus();
    setFormMessage($("#instagramPostMessage"), state.lang === "en" ? "Choose a listing first." : "Elige una ficha para continuar.", true);
    return;
  }
  const listingId = form.propertyId.value;
  setButtonLoading(button, true, "Generando paquete...");
  try {
    const data = await api("/api/admin/ai/generate", {
      method: "POST",
      body: {
        tool: "campaign",
        propertyId: form.propertyId.value,
        input: [
          `Objetivo: ${form.objective.value}.`,
          `Tono: ${form.tone.value}.`,
          `Hashtags: ${form.hashtags.value}.`,
          form.caption.value ? `Borrador actual: ${form.caption.value}` : "",
        ].filter(Boolean).join(" "),
      },
      timeoutMs: 60000,
    });
    if (form.propertyId.value !== listingId) return;
    $("#marketingGeneratedCopy").value = typeof data.result === "string" ? data.result : [
      data.result.emailSubject ? `ASUNTO\n${data.result.emailSubject}` : "",
      data.result.emailBody ? `CORREO\n${data.result.emailBody}` : "",
      data.result.social ? `REDES\n${data.result.social}` : "",
      data.result.whatsapp ? `WHATSAPP\n${data.result.whatsapp}` : "",
    ].filter(Boolean).join("\n\n");
    $("#marketingCopyOutput").hidden = false;
    setFormMessage($("#instagramPostMessage"), data.warning || "Paquete generado con IA. Revisa cada texto antes de publicarlo.", Boolean(data.warning));
  } catch (error) {
    setFormMessage($("#instagramPostMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function marketingCreativeSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || form.querySelector('[type="submit"]');
  if (!form.propertyId.value) {
    $("#marketingPropertySearch").focus();
    setFormMessage($("#marketingCreativeMessage"), state.lang === "en" ? "Choose a listing first." : "Elige una ficha para continuar.", true);
    return;
  }
  const listingId = form.propertyId.value;
  setButtonLoading(button, true, "Componiendo pieza...");
  try {
    const data = await api("/api/admin/ai/generate-image", {
      method: "POST",
      body: Object.fromEntries(new FormData(form).entries()),
      timeoutMs: 120000,
    });
    if (form.propertyId.value !== listingId) return;
    const imageUrl = data.dataUrl || data.url;
    if (!imageUrl) throw new Error("No se recibió una imagen.");
    $("#marketingGeneratedImage").src = imageUrl;
    $("#marketingCreativeOutput").hidden = false;
    const download = $("#downloadMarketingImage");
    download.href = imageUrl;
    download.download = data.filename || "puerto-cancun-marketing.png";
    download.hidden = false;
    setFormMessage($("#marketingCreativeMessage"), "Pieza creada con la fotografía original de la propiedad. Revísala antes de descargarla o publicarla.");
  } catch (error) {
    setFormMessage($("#marketingCreativeMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function aiToolSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Generando...");
  try {
    const data = await api("/api/admin/ai/generate", {
      method: "POST",
      body: Object.fromEntries(new FormData(form).entries()),
    });
    $("#aiResult").value = typeof data.result === "string" ? data.result : JSON.stringify(data.result, null, 2);
    setFormMessage($("#aiToolMessage"), data.provider === "openai"
      ? "Borrador generado con IA. Requiere revisión humana."
      : data.warning || "Borrador generado con reglas internas. Requiere revisión humana.", Boolean(data.warning));
  } catch (error) {
    setFormMessage($("#aiToolMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function previewPdf() {
  const form = $("#pdfForm");
  const preview = $("#pdfPreview");
  const isValuation = form.documentType.value === "valuation";
  const entity = isValuation
    ? state.valuations.find((item) => item.id === form.valuationId.value)
    : state.properties.find((item) => item.id === form.propertyId.value);
  if (!entity) {
    preview.innerHTML = `<span class="eyebrow">VISTA PREVIA</span><h3>Selecciona un registro</h3><p>Elige una propiedad o valoración válida.</p>`;
    return;
  }
  const propertyMetrics = !isValuation
    ? [
        entity.beds ? `${new Intl.NumberFormat("es-MX").format(entity.beds)} recámaras` : "",
        entity.baths ? `${new Intl.NumberFormat("es-MX").format(entity.baths)} baños` : "",
        entity.area ? `${new Intl.NumberFormat("es-MX").format(entity.area)} m² construcción` : "",
        entity.lot ? `${new Intl.NumberFormat("es-MX").format(entity.lot)} m² terreno` : "",
      ].filter(Boolean).join(" · ")
    : "";
  const neutralAmenities = !isValuation && Array.isArray(entity.amenities)
    ? entity.amenities.filter(Boolean).join(" · ")
    : "";
  preview.innerHTML = isValuation
    ? `
      <span class="eyebrow">VALORACIÓN INMOBILIARIA</span>
      <h3>${escapeHtml(entity.ownerName)}</h3>
      <p>${escapeHtml(entity.zone || "-")} · ${escapeHtml(entity.propertyType || "-")}</p>
      <div class="preview-price">${escapeHtml(entity.suggestedPrice ? formatMaybePrice(entity.suggestedPrice) : formatMaybePrice(entity.expectedPrice, entity.expectedCurrency || null, 2))}</div>
      <p>Rango: ${escapeHtml(formatMaybePrice(entity.lowRange))} - ${escapeHtml(formatMaybePrice(entity.highRange))}</p>
      <p>${escapeHtml(entity.comments || "Requiere revisión del asesor.")}</p>
    `
    : `
      <span class="eyebrow">${form.brandMode.value === "neutral" ? "FICHA NEUTRA · UNA PÁGINA" : "FICHA COMERCIAL · PUERTO CANCÚN CENTER"}</span>
      <h3>${escapeHtml(entity.titleEs)}</h3>
      <p>${escapeHtml(displayLocation(entity))} · ${escapeHtml(entity.type)}</p>
      ${form.showPrice.checked ? `<div class="preview-price">${escapeHtml(formatPriceSummary(entity))}</div>` : ""}
      <p>${escapeHtml(propertyMetrics || "Sin características registradas")}</p>
      ${form.brandMode.value === "neutral" && neutralAmenities ? `<p><strong>Amenidades:</strong> ${escapeHtml(neutralAmenities)}</p>` : ""}
      <p>${escapeHtml(truncateText(entity.descriptionEs || "", form.brandMode.value === "neutral" ? 900 : 460))}</p>
    `;
}

async function pdfSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Generando PDF...");
  try {
    await generatePdfDocument({
      documentType: form.documentType.value,
      propertyId: form.propertyId.value,
      valuationId: form.valuationId.value,
      options: pdfOptionsFromForm(form, form.brandMode.value),
    });
    showToast("PDF generado y guardado en el historial.");
  } catch (error) {
    setFormMessage($("#pdfFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function pdfOptionsFromForm(form, brandMode = "branded") {
  return {
    currency: form?.currency?.value || "USD",
    brandMode: brandMode === "neutral" ? "neutral" : "branded",
    showPrice: form?.showPrice?.checked !== false,
    showAddress: form?.showAddress?.checked === true,
    disclaimer: String(form?.disclaimer?.value || "Información sujeta a disponibilidad y cambios sin previo aviso.").trim(),
  };
}

async function generatePdfDocument(payload) {
  const data = await api("/api/admin/documents/generate", { method: "POST", body: payload });
  await downloadFile(data.downloadUrl, data.document?.fileName || "ficha-propiedad.pdf");
  if (data.document) {
    state.documents = [data.document, ...state.documents.filter((item) => item.id !== data.document.id)];
    renderDocuments();
  }
  return data;
}

async function generatePropertyPdf(propertyId, brandMode, button) {
  const property = state.properties.find((item) => item.id === propertyId);
  if (!property) {
    showToast("Selecciona una propiedad válida para generar la ficha.", "error");
    return;
  }
  const mode = brandMode === "neutral" ? "neutral" : "branded";
  const form = $("#pdfForm");
  if (form) {
    form.propertyId.value = property.id;
    if ($("#pdfPropertySearch")) $("#pdfPropertySearch").value = propertySearchLabel(property);
    form.brandMode.value = mode;
    if (state.adminSection === "pdf") previewPdf();
  }
  setButtonLoading(button, true, mode === "neutral" ? "Generando PDF neutro..." : "Generando PDF institucional...");
  try {
    await generatePdfDocument({
      documentType: "property",
      propertyId: property.id,
      valuationId: "",
      options: pdfOptionsFromForm(form, mode),
    });
    setFormMessage($("#pdfFormMessage"), "");
    showToast(`${mode === "neutral" ? "PDF neutro" : "PDF institucional"} generado para ${property.titleEs}.`);
  } catch (error) {
    setFormMessage($("#pdfFormMessage"), error.message, true);
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function deleteDocument(id) {
  if (!(await confirmAction("La ficha se eliminará del historial.", "Eliminar ficha PDF"))) return;
  await api(`/api/admin/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
  await renderPanel();
  showToast("Ficha eliminada.");
}

function setAiToolCategory(category) {
  $$('[data-ai-category]').forEach((button) => {
    const active = button.dataset.aiCategory === category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  $$('[data-ai-tool-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.aiToolPanel !== category;
  });
}

function selectAiTool(button) {
  const form = $("#aiToolForm");
  if (!form || !button?.dataset.aiTool) return;
  formField(form, "tool").value = button.dataset.aiTool;
  $$('[data-ai-tool]').forEach((item) => item.classList.toggle("active", item === button));
  const label = button.querySelector("strong")?.textContent || button.dataset.aiTool;
  $("#aiSelectedTool").innerHTML = `<b>Seleccionada:</b> ${escapeHtml(label)}`;
}

async function deleteAllDocuments() {
  if (!state.documents.length) return;
  if (!(await confirmAction("Se eliminarán todas las fichas PDF del historial. Esta acción no elimina propiedades.", "Eliminar todas las fichas"))) return;
  const button = $("#deleteAllDocuments");
  setButtonLoading(button, true, "Eliminando...");
  try {
    await api("/api/admin/documents", { method: "DELETE" });
    state.documents = [];
    renderDocuments();
    showToast("Se eliminaron todas las fichas PDF.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function mediaUploadSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const file = form.file.files[0];
  if (!file) return;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Subiendo...");
  try {
    const content = await fileToDataUrl(file);
    await api("/api/admin/files", {
      method: "POST",
      body: {
        name: file.name,
        content,
        category: form.category.value,
        relatedEntityType: form.relatedEntityType.value,
        relatedEntityId: form.relatedEntityId.value.trim(),
      },
    });
    form.reset();
    await renderPanel();
    showToast("Archivo agregado a la biblioteca.");
  } catch (error) {
    setFormMessage($("#mediaFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function scopedMediaUploadSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const file = form.file.files[0];
  if (!file) return;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Subiendo...");
  setFormMessage($("#scopedMediaFormMessage"), "");
  try {
    const content = await fileToDataUrl(file);
    const scope = currentScopedLibraryScope();
    const data = await api("/api/admin/files", {
      method: "POST",
      body: {
        name: file.name,
        content,
        category: file.type.startsWith("image/") ? "reference_image" : "document",
        libraryScope: scope,
        folderId: form.folderId.value,
        relatedEntityId: form.relatedEntityId.value,
      },
    });
    state.files = [data.file, ...state.files.filter((item) => item.id !== data.file.id)];
    const folder = state.fileFolders.find((item) => item.id === data.file.folderId);
    if (folder) folder.fileCount += 1;
    form.file.value = "";
    renderScopedMediaLibrary();
    showToast("Archivo guardado en la biblioteca privada.");
  } catch (error) {
    setFormMessage($("#scopedMediaFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function scopedFolderSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  setButtonLoading(button, true, "Creando...");
  try {
    const data = await api("/api/admin/file-folders", {
      method: "POST",
      body: { name: form.name.value.trim(), scope: currentScopedLibraryScope() },
    });
    state.fileFolders.push(data.folder);
    state.scopedLibrary.folderId = data.folder.id;
    form.reset();
    renderScopedMediaLibrary();
    $("#scopedUploadFolder").value = data.folder.id;
    showToast("Carpeta creada.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

function selectScopedFolder(folderId) {
  state.scopedLibrary.folderId = folderId || "all";
  renderScopedMediaLibrary();
  if (folderId && !["all", "root"].includes(folderId) && $("#scopedUploadFolder")) {
    $("#scopedUploadFolder").value = folderId;
  }
}

async function renameScopedFolder(id) {
  const folder = state.fileFolders.find((item) => item.id === id);
  if (!folder) return;
  const name = window.prompt("Nuevo nombre de la carpeta", folder.name)?.trim();
  if (!name || name === folder.name) return;
  try {
    const data = await api(`/api/admin/file-folders/${encodeURIComponent(id)}`, { method: "PATCH", body: { name } });
    Object.assign(folder, data.folder);
    renderScopedMediaLibrary();
    showToast("Carpeta renombrada.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function deleteScopedFolder(id) {
  const folder = state.fileFolders.find((item) => item.id === id);
  if (!folder) return;
  if (!(await confirmAction(`Se eliminará la carpeta “${folder.name}”.`, "Eliminar carpeta"))) return;
  try {
    await api(`/api/admin/file-folders/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.fileFolders = state.fileFolders.filter((item) => item.id !== id);
    if (state.scopedLibrary.folderId === id) state.scopedLibrary.folderId = "all";
    renderScopedMediaLibrary();
    showToast("Carpeta eliminada.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function moveScopedFile(id, folderId) {
  const file = state.files.find((item) => item.id === id);
  if (!file || file.folderId === folderId) return;
  const previousFolderId = file.folderId;
  try {
    const data = await api(`/api/admin/files/${encodeURIComponent(id)}`, { method: "PATCH", body: { folderId } });
    Object.assign(file, data.file);
    const previousFolder = state.fileFolders.find((item) => item.id === previousFolderId);
    const nextFolder = state.fileFolders.find((item) => item.id === file.folderId);
    if (previousFolder) previousFolder.fileCount = Math.max(0, previousFolder.fileCount - 1);
    if (nextFolder) nextFolder.fileCount += 1;
    renderScopedMediaLibrary();
    showToast("Archivo movido.");
  } catch (error) {
    renderScopedMediaLibrary();
    showToast(error.message, "error");
  }
}

async function deleteMedia(id) {
  if (!(await confirmAction("El archivo dejará de estar disponible para reutilizarse.", "Eliminar archivo"))) return;
  await api(`/api/admin/files/${encodeURIComponent(id)}`, { method: "DELETE" });
  await renderPanel();
  showToast("Archivo eliminado.");
}

async function useMediaInListing(id) {
  const response = await fetch(`/api/admin/files/${encodeURIComponent(id)}/download`, { credentials: "same-origin" });
  const blob = await response.blob();
  const content = await fileToDataUrl(blob);
  const form = $("#listingForm");
  const images = safeParseImages(form.dataset.currentImages);
  if (!images.includes(content)) images.push(content);
  form.dataset.currentImages = JSON.stringify(images);
  form.dataset.removeImage = "false";
  form.dataset.mediaDirty = "true";
  form.dataset.persistentMediaDirty = "true";
  saveListingDraft();
  updateListingImagePreview(images);
  setAdminSection("properties");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  showToast("Imagen agregada al formulario. Guarda la publicación para persistirla.");
}

async function internalUserSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  if (submit.disabled) return;
  const id = form.elements.id.value;
  const permissions = Array.from(form.querySelectorAll('[name="permissions"]:checked')).map((item) => item.value);
  const body = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    role: form.role.value,
    status: form.status.value,
    permissions,
  };
  if (form.password.value) body.password = form.password.value;
  setButtonLoading(submit, true, "Guardando...");
  try {
    const result = await api(id ? `/api/admin/users/${encodeURIComponent(id)}` : "/api/admin/users", {
      method: id ? "PATCH" : "POST",
      body,
    });
    if (result.csrfToken) state.csrfToken = result.csrfToken;
    if (id === state.session?.id) Object.assign(state.session, { name: result.user.name, email: result.user.email, permissions: result.user.permissions });
    form.reset();
    form.hidden = true;
    await renderPanel();
    showToast(id ? "Usuario actualizado." : "Usuario interno creado.");
  } catch (error) {
    setFormMessage($("#internalUserFormMessage"), error.message, true);
  } finally { setButtonLoading(submit, false); }
}

function editInternalUser(id) {
  const user = state.internalUsers.find((item) => item.id === id);
  const form = $("#internalUserForm");
  if (!user || !form) return;
  form.hidden = false;
  form.elements.id.value = user.id;
  form.name.value = user.name;
  form.email.value = user.email;
  form.password.value = "";
  form.password.required = false;
  form.querySelector('option[value="seller"]').disabled = user.source !== "registered";
  form.role.value = user.role;
  form.status.value = user.status;
  form.querySelectorAll('[name="permissions"]').forEach((input) => {
    input.checked = user.permissions.includes(input.value);
  });
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function toggleInternalUser(id) {
  const user = state.internalUsers.find((item) => item.id === id);
  if (!user) return;
  const operation = beginOperation(user.status === "active" ? "Desactivando cuenta" : "Activando cuenta", user.name || user.email || "");
  try {
    await api(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { status: user.status === "active" ? "inactive" : "active" },
    });
    await renderPanel();
    showToast(user.status === "active" ? "Cuenta desactivada." : "Cuenta activada.");
  } catch (error) { showToast(error.message, "error"); }
  finally { operation.remove(); }
}

const settingsFieldConfig = {
  contact_routing: [
    ["mx", "WhatsApp comercial de México (con prefijo)", "tel"],
    ["us", "WhatsApp comercial de Estados Unidos (con prefijo)", "tel"],
    ["rule", "Destino de las solicitudes", "select", { country: "Por país: EE. UU. y Canadá → EE. UU., los demás → México", mx: "Siempre México", us: "Siempre Estados Unidos" }],
    ["fallback", "Destino de respaldo", "select", { mx: "México", us: "Estados Unidos" }],
    ["featuredCountry", "Cuarto país destacado (código de dos letras, por ejemplo ES)", "text"],
  ],
  site: [
    ["siteName", "Nombre del sitio", "text"],
    ["phone", "Teléfono principal", "text"],
    ["email", "Correo principal", "email"],
    ["address", "Dirección comercial", "text"],
    ["publicSiteUrl", "Dominio público", "url"],
    ["currencyPrimary", "Moneda principal", "text"],
    ["currencySecondary", "Moneda secundaria", "text"],
    ["exchangeRate", "Tipo de cambio manual", "number"],
    ["language", "Idioma predeterminado", "text"],
  ],
  maps: [
    ["apiKey", "API key", "password"],
    ["centerLat", "Latitud centro", "number"],
    ["centerLng", "Longitud centro", "number"],
    ["zoom", "Zoom inicial", "number"],
    ["restriction", "Restricción geográfica", "text"],
  ],
  seo: [
    ["metaTitle", "Meta title global", "text"],
    ["metaDescription", "Meta description global", "textarea"],
    ["openGraphImage", "Open Graph por defecto", "text"],
    ["structuredData", "Datos estructurados activos", "checkbox"],
    ["sitemap", "Sitemap activo", "checkbox"],
    ["robots", "Robots activo", "checkbox"],
  ],
  forms: [
    ["requiredPhone", "Teléfono obligatorio", "checkbox"],
    ["requiredEmail", "Correo obligatorio", "checkbox"],
    ["successMessage", "Mensaje de éxito", "textarea"],
    ["autoAssignment", "Asignación automática", "checkbox"],
  ],
  pdf: [
    ["showPrice", "Mostrar precio", "checkbox"],
    ["showExactAddress", "Mostrar dirección exacta", "checkbox"],
    ["disclaimer", "Disclaimer", "textarea"],
    ["advisorName", "Nombre del asesor", "text"],
  ],
  ai: [
    ["brandTone", "Tono de marca", "textarea"],
    ["maxLength", "Límite de respuesta", "number"],
    ["approvalRequired", "Aprobación humana obligatoria", "checkbox"],
  ],
};

function renderSettingsFields(section = $("#settingsForm")?.elements.section.value || "site") {
  const container = $("#settingsFields");
  const form = $("#settingsForm");
  if (!container || !form) return;
  form.elements.section.value = section;
  const values = state.settings[section] || {};
  container.innerHTML = (settingsFieldConfig[section] || [])
    .map(([key, label, type, choices]) => {
      if (type === "select") return `<label><span>${escapeHtml(label)}</span><select name="${escapeHtml(key)}">${Object.entries(choices).map(([value, copy]) => `<option value="${escapeHtml(value)}" ${value === values[key] ? "selected" : ""}>${escapeHtml(copy)}</option>`).join("")}</select></label>`;
      if (type === "checkbox") {
        return `<label class="checkbox-row"><input name="${escapeHtml(key)}" type="checkbox" ${values[key] ? "checked" : ""} /><span>${escapeHtml(label)}</span></label>`;
      }
      if (type === "textarea") {
        return `<label><span>${escapeHtml(label)}</span><textarea name="${escapeHtml(key)}" rows="4">${escapeHtml(values[key] || "")}</textarea></label>`;
      }
      return `<label><span>${escapeHtml(label)}</span><input name="${escapeHtml(key)}" type="${escapeHtml(type)}" value="${escapeHtml(values[key] ?? "")}" ${type === "number" ? 'step="any"' : ""} /></label>`;
    })
    .join("");
}

async function settingsSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const section = form.elements.section.value;
  const body = {};
  (settingsFieldConfig[section] || []).forEach(([key, , type]) => {
    const field = form.elements[key];
    body[key] = type === "checkbox" ? field.checked : type === "number" ? Number(field.value || 0) : field.value.trim();
  });
  try {
    const data = await api(`/api/admin/settings/${encodeURIComponent(section)}`, { method: "PUT", body });
    state.settings[section] = data.value || body;
    setFormMessage($("#settingsFormMessage"), "");
  } catch (error) { setFormMessage($("#settingsFormMessage"), error.message, true); return; }
  form.dataset.edited = "false";
  showToast("Configuración guardada.");
}

async function readAdminNotification(id) {
  await api(`/api/admin/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
  const item = state.notifications.find((notification) => notification.id === id);
  if (item) item.is_read = true;
  renderAdminNotifications();
}

function exportContactsCsv() {
  const rows = [["Nombre", "Email", "Telefono", "Tipo", "Score", "Zonas"]];
  state.contacts.forEach((contact) => {
    rows.push([
      contact.name || "",
      contact.email || "",
      contact.phone || "",
      contact.contactType || "",
      contact.leadScore || "",
      Array.isArray(contact.preferredZones) ? contact.preferredZones.join(" | ") : "",
    ]);
  });
  const csv = window.PccCsv.stringify(rows, "\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "puerto-cancun-contactos.csv";
  link.click();
  URL.revokeObjectURL(url);
}

const whatsappStatusLabels = {
  disconnected: "Sin conectar",
  connecting: "Conectando",
  qr: "QR listo",
  qr_expired: "QR vencido",
  connected: "Conectado",
  reconnecting: "Reconectando",
  standby: "Activo en otra instancia",
  error: "Error de conexion",
};

function formatWhatsappTime(value, includeDate = false) {
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return new Intl.DateTimeFormat("es-MX", includeDate
    ? { dateStyle: "medium", timeStyle: "short" }
    : { hour: "2-digit", minute: "2-digit" }).format(date);
}

function whatsappInitials(name) {
  return String(name || "WA")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function setWhatsappTab(tab) {
  state.whatsapp.activeTab = tab || "connection";
  $$('[data-whatsapp-tab]').forEach((button) => button.classList.toggle("active", button.dataset.whatsappTab === state.whatsapp.activeTab));
  $$('[data-whatsapp-tab-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.whatsappTabPanel !== state.whatsapp.activeTab;
  });
}

async function refreshWhatsappData({ includeLists = true, silent = false } = {}) {
  if (state.session?.role !== "admin") return;
  try {
    const requests = [api("/api/admin/whatsapp/overview")];
    if (includeLists) requests.push(api("/api/admin/whatsapp/chats"), api("/api/admin/whatsapp/leads"));
    const [overview, chatsData, leadsData] = await Promise.all(requests);
    state.whatsapp.overview = overview;
    if (chatsData) state.whatsapp.chats = chatsData.chats || [];
    if (leadsData) state.whatsapp.leads = leadsData.leads || [];
    renderWhatsappModule();
    updateAdminShell();
  } catch (error) {
    if (!silent) setFormMessage($("#whatsappConnectionFormMessage"), error.message, true);
  }
}

function startWhatsappPolling() {
  stopWhatsappPolling();
  if (state.session?.role !== "admin") return;
  void refreshWhatsappData({ includeLists: true, silent: true });
  whatsappPollTimer = window.setInterval(() => {
    if (state.adminSection === "whatsapp" && !document.hidden) void refreshWhatsappData({ includeLists: true, silent: true });
  }, 5000);
}

function stopWhatsappPolling() {
  window.clearInterval(whatsappPollTimer);
  whatsappPollTimer = 0;
}

function renderWhatsappOverview() {
  const overview = state.whatsapp.overview || {};
  const status = overview.status || {};
  const connection = status.connection || "disconnected";
  const label = whatsappStatusLabels[connection] || connection;
  const counts = overview.counts || {};
  const dot = $("#whatsappConnectionDot");
  if (!dot) return;
  dot.className = `whatsapp-connection-dot ${connection === "connected" ? "connected" : ["qr", "connecting", "reconnecting", "standby"].includes(connection) ? "pending" : ["error", "qr_expired"].includes(connection) ? "error" : ""}`;
  $("#whatsappConnectionLabel").textContent = label;
  $("#whatsappKpiStatus").textContent = label;
  $("#whatsappKpiChats").textContent = String(counts.chats || 0);
  $("#whatsappKpiUnread").textContent = String(counts.unread || 0);
  $("#whatsappKpiLeads").textContent = String(counts.leads || 0);

  const qrImage = $("#whatsappQrImage");
  const qrPlaceholder = $("#whatsappQrPlaceholder");
  const hasQr = connection === "qr" && Boolean(status.qrDataUrl);
  qrImage.hidden = !hasQr;
  qrPlaceholder.hidden = hasQr;
  if (hasQr && qrImage.src !== status.qrDataUrl) qrImage.src = status.qrDataUrl;

  const copy = {
    connected: ["WhatsApp comercial conectado", "La cuenta esta lista para recibir y responder conversaciones desde este CRM."],
    qr: ["Escanea el codigo QR", "En tu celular abre WhatsApp > Dispositivos vinculados > Vincular dispositivo."],
    qr_expired: ["El codigo QR vencio", "Genera un codigo nuevo. El QR anterior ya no se muestra ni puede reutilizarse."],
    connecting: ["Preparando la conexion", "Estamos generando una sesion segura. El codigo QR aparecera en unos segundos."],
    reconnecting: ["Restableciendo la conexion", "La sesion se reconectara automaticamente sin volver a escanear el QR."],
    standby: ["Sesion activa en otra instancia", "Este servidor queda en espera para evitar conexiones duplicadas."],
    error: ["No se pudo conectar", status.lastError || "Revisa la configuracion y genera un QR nuevo."],
    disconnected: ["Conecta el WhatsApp comercial", "La sesion se guarda cifrada y se restaura despues de reinicios del servidor."],
  }[connection] || [label, status.lastError || ""];
  $("#whatsappConnectionTitle").textContent = copy[0];
  $("#whatsappConnectionMessage").textContent = copy[1];
  $("#whatsappAccountName").textContent = status.accountName || (connection === "connected" ? "Cuenta comercial" : "No vinculada");
  $("#whatsappAccountPhone").textContent = status.phone ? `+${status.phone}` : "Sin numero";
  $("#whatsappUpdatedAt").textContent = formatWhatsappTime(status.updatedAt, true);
  $("#whatsappDiagnostic").textContent = status.lastDiagnostic || status.lastError || "Sin diagnostico disponible.";
  const expiresAt = status.qrExpiresAt ? new Date(status.qrExpiresAt).getTime() : 0;
  const remainingSeconds = expiresAt ? Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)) : 0;
  $("#whatsappQrExpiry").textContent = connection === "qr" ? `${remainingSeconds} segundos` : connection === "qr_expired" ? "Vencido" : "No aplica";
  $("#connectWhatsapp").disabled = ["connecting", "qr", "connected"].includes(connection);
  $("#resetWhatsapp").disabled = connection === "connecting";
  $("#disconnectWhatsapp").disabled = connection === "disconnected";

  const form = $("#whatsappChatbotForm");
  const chatbot = overview.chatbot || {};
  if (form && form.dataset.loaded !== "true") {
    form.enabled.checked = chatbot.enabled === true;
    form.model.value = chatbot.model || "gpt-5-mini";
    form.prompt.value = chatbot.prompt || "";
    form.welcomeMessage.value = chatbot.welcomeMessage || "";
    form.handoffKeywords.value = chatbot.handoffKeywords || "";
    form.dataset.loaded = "true";
  }
  const aiConfigured = status.aiConfigured === true;
  $("#whatsappAiState").innerHTML = aiConfigured
    ? '<strong>Motor de IA configurado</strong><span>Las respuestas automaticas pueden activarse con el interruptor.</span>'
    : '<strong>Configuracion pendiente</strong><span>El prompt se guardara, pero se necesita OPENAI_API_KEY para responder automaticamente.</span>';
}

function renderWhatsappChats() {
  const list = $("#whatsappChatList");
  if (!list) return;
  const query = $("#whatsappChatSearch")?.value.trim().toLowerCase() || "";
  const chats = state.whatsapp.chats.filter((chat) => !query || [chat.name, chat.phone, chat.lastMessage].some((value) => String(value || "").toLowerCase().includes(query)));
  list.innerHTML = chats.length
    ? chats.map((chat) => `
      <button class="whatsapp-chat-item ${chat.jid === state.whatsapp.selectedJid ? "active" : ""}" type="button" data-whatsapp-chat="${escapeHtml(chat.jid)}">
        <span class="whatsapp-chat-avatar">${escapeHtml(whatsappInitials(chat.name))}</span>
        <span class="whatsapp-chat-copy"><strong>${escapeHtml(chat.name || chat.phone)}</strong><span>${escapeHtml(chat.lastMessage || "Sin mensajes")}</span></span>
        <span class="whatsapp-chat-meta"><time>${escapeHtml(formatWhatsappTime(chat.lastMessageAt))}</time>${chat.unreadCount ? `<b class="whatsapp-unread-badge">${Number(chat.unreadCount)}</b>` : ""}</span>
      </button>`).join("")
    : '<p class="empty-state">No hay conversaciones que coincidan.</p>';
}

function renderWhatsappMessages() {
  const list = $("#whatsappMessageList");
  const header = $("#whatsappConversationHeader");
  const form = $("#whatsappMessageForm");
  if (!list || !header || !form) return;
  const chat = state.whatsapp.chats.find((item) => item.jid === state.whatsapp.selectedJid);
  if (!chat) {
    header.innerHTML = "<div><strong>Selecciona una conversacion</strong><span>Los mensajes apareceran aqui.</span></div>";
    list.innerHTML = '<p class="empty-state">No hay una conversacion seleccionada.</p>';
    form.text.disabled = true;
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }
  header.innerHTML = `
    <div><strong>${escapeHtml(chat.name || chat.phone)}</strong><span>${escapeHtml(chat.phone ? `+${chat.phone}` : chat.jid)}</span></div>
    <button class="ghost-button mini-button" type="button" data-whatsapp-bot-toggle="${escapeHtml(chat.jid)}" data-bot-paused="${chat.botPaused}">
      ${chat.botPaused ? "Reactivar chatbot" : "Pausar chatbot"}
    </button>`;
  list.innerHTML = state.whatsapp.messages.length
    ? state.whatsapp.messages.map((message) => `
      <article class="whatsapp-message ${message.direction === "outgoing" ? "outgoing" : "incoming"}">
        <p>${escapeHtml(message.text || `[${message.type || "mensaje"}]`)}</p>
        <small>${escapeHtml(formatWhatsappTime(message.sentAt))}${message.status === "automated" ? " · chatbot" : ""}</small>
      </article>`).join("")
    : '<p class="empty-state">Esta conversacion todavia no tiene mensajes de texto.</p>';
  form.text.disabled = false;
  form.querySelector('button[type="submit"]').disabled = false;
  window.requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
}

async function openWhatsappChat(jid, { preserveList = false } = {}) {
  if (!jid) return;
  state.whatsapp.selectedJid = jid;
  if (!preserveList) renderWhatsappChats();
  try {
    const data = await api(`/api/admin/whatsapp/chats/${encodeURIComponent(jid)}/messages`);
    state.whatsapp.messages = data.messages || [];
    const chat = state.whatsapp.chats.find((item) => item.jid === jid);
    if (chat) chat.unreadCount = 0;
    renderWhatsappChats();
    renderWhatsappMessages();
    updateAdminShell();
  } catch (error) {
    setFormMessage($("#whatsappMessageFormMessage"), error.message, true);
  }
}

function renderWhatsappLeads() {
  const list = $("#whatsappLeadList");
  if (!list) return;
  const stageFilter = $("#whatsappLeadStageFilter")?.value || "";
  const leads = state.whatsapp.leads.filter((lead) => !stageFilter || lead.stage === stageFilter);
  const stageOptions = [["new", "Nuevo"], ["qualified", "Calificado"], ["contacted", "Contactado"], ["appointment", "Cita"], ["won", "Ganado"], ["lost", "Perdido"], ["archived", "Archivado"]];
  const scoreOptions = [["cold", "Bajo"], ["warm", "Medio"], ["hot", "Alto"], ["premium", "Premium"]];
  list.innerHTML = leads.length ? leads.map((lead) => `
    <article class="whatsapp-lead-row" data-whatsapp-lead-row="${escapeHtml(lead.id)}">
      <div class="whatsapp-lead-identity"><strong>${escapeHtml(lead.name || lead.phone)}</strong><span>${escapeHtml(lead.phone ? `+${lead.phone}` : lead.jid)}</span><span>${escapeHtml(lead.lastMessage || "Sin resumen")}</span></div>
      <label><span>Estado</span><select data-whatsapp-lead-field="stage">${stageOptions.map(([value, label]) => `<option value="${value}" ${lead.stage === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <label><span>Prioridad</span><select data-whatsapp-lead-field="score">${scoreOptions.map(([value, label]) => `<option value="${value}" ${lead.score === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <label><span>Interes</span><input data-whatsapp-lead-field="interest" value="${escapeHtml(lead.interest || "")}" placeholder="Comprar, vender..." /></label>
      <label><span>Zona</span><input data-whatsapp-lead-field="zone" value="${escapeHtml(lead.zone || "")}" placeholder="Puerto Cancun" /></label>
      <button class="mini-button" type="button" data-save-whatsapp-lead="${escapeHtml(lead.id)}">Guardar</button>
    </article>`).join("") : '<p class="empty-state">No hay leads de WhatsApp en este estado.</p>';
}

function renderWhatsappModule() {
  if (!$("#adminWhatsappCard")) return;
  renderWhatsappOverview();
  setWhatsappTab(state.whatsapp.activeTab);
  renderWhatsappChats();
  renderWhatsappMessages();
  renderWhatsappLeads();
  refreshIcons();
}

async function connectWhatsapp(reset = false) {
  const button = reset ? $("#resetWhatsapp") : $("#connectWhatsapp");
  setButtonLoading(button, true, reset ? "Generando..." : "Conectando...");
  setFormMessage($("#whatsappConnectionFormMessage"), "Preparando conexion segura...");
  try {
    await api("/api/admin/whatsapp/connect", { method: "POST", body: { reset }, timeoutMs: 60000 });
    setFormMessage($("#whatsappConnectionFormMessage"), "Solicitando el codigo QR a WhatsApp...");
    for (let attempt = 0; attempt < 20; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, attempt === 0 ? 400 : 1500));
      await refreshWhatsappData({ includeLists: false, silent: true });
      const status = state.whatsapp.overview?.status || {};
      if (["qr", "connected", "error", "qr_expired", "standby"].includes(status.connection)) break;
    }
    const status = state.whatsapp.overview?.status || {};
    if (status.connection === "qr") {
      setFormMessage($("#whatsappConnectionFormMessage"), "Codigo QR listo. Escanealo desde Dispositivos vinculados en WhatsApp.");
    } else if (status.connection === "connected") {
      setFormMessage($("#whatsappConnectionFormMessage"), "WhatsApp se conecto correctamente.");
    } else if (status.connection === "error") {
      throw new Error(status.lastError || "WhatsApp no pudo generar el codigo QR.");
    } else {
      setFormMessage($("#whatsappConnectionFormMessage"), "La solicitud sigue en curso. Usa Actualizar para consultar el estado.");
    }
  } catch (error) {
    setFormMessage($("#whatsappConnectionFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
    renderWhatsappOverview();
  }
}

async function disconnectWhatsapp() {
  if (!window.confirm("Desconectar esta cuenta de WhatsApp y eliminar la sesion vinculada?")) return;
  const button = $("#disconnectWhatsapp");
  setButtonLoading(button, true, "Desconectando...");
  try {
    await api("/api/admin/whatsapp/connection", { method: "DELETE", timeoutMs: 60000 });
    setFormMessage($("#whatsappConnectionFormMessage"), "Cuenta desconectada correctamente.");
    await refreshWhatsappData({ includeLists: false });
  } catch (error) {
    setFormMessage($("#whatsappConnectionFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
    renderWhatsappOverview();
  }
}

async function whatsappChatbotSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  setButtonLoading(button, true, "Guardando...");
  try {
    const data = await api("/api/admin/whatsapp/chatbot", {
      method: "PUT",
      body: {
        enabled: form.enabled.checked,
        model: form.model.value,
        prompt: form.prompt.value,
        welcomeMessage: form.welcomeMessage.value,
        handoffKeywords: form.handoffKeywords.value,
      },
    });
    state.whatsapp.overview.chatbot = data.chatbot;
    form.dataset.loaded = "true";
    setFormMessage($("#whatsappChatbotMessage"), data.aiConfigured || !form.enabled.checked
      ? "Configuracion del chatbot guardada."
      : "Prompt guardado. Falta configurar OPENAI_API_KEY para activar respuestas.");
  } catch (error) {
    setFormMessage($("#whatsappChatbotMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function whatsappMessageSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const text = form.text.value.trim();
  if (!text || !state.whatsapp.selectedJid) return;
  const button = form.querySelector('button[type="submit"]');
  setButtonLoading(button, true, "Enviando...");
  try {
    await api(`/api/admin/whatsapp/chats/${encodeURIComponent(state.whatsapp.selectedJid)}/messages`, { method: "POST", body: { text }, timeoutMs: 60000 });
    form.reset();
    setFormMessage($("#whatsappMessageFormMessage"), "");
    await Promise.all([openWhatsappChat(state.whatsapp.selectedJid, { preserveList: true }), refreshWhatsappData({ includeLists: true, silent: true })]);
  } catch (error) {
    setFormMessage($("#whatsappMessageFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function toggleWhatsappChatbot(button) {
  const jid = button.dataset.whatsappBotToggle;
  const botPaused = button.dataset.botPaused !== "true";
  setButtonLoading(button, true, "Guardando...");
  const operation = beginOperation(botPaused ? "Pausando chatbot" : "Activando chatbot", "Aplicando el cambio a esta conversación.");
  try {
    await api(`/api/admin/whatsapp/chats/${encodeURIComponent(jid)}`, { method: "PATCH", body: { botPaused } });
    const chat = state.whatsapp.chats.find((item) => item.jid === jid);
    if (chat) chat.botPaused = botPaused;
    renderWhatsappMessages();
    showToast(botPaused ? "Chatbot pausado para esta conversacion." : "Chatbot reactivado para esta conversacion.");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    operation.remove();
    setButtonLoading(button, false);
  }
}

async function saveWhatsappLead(button) {
  const row = button.closest("[data-whatsapp-lead-row]");
  if (!row) return;
  const value = (name) => row.querySelector(`[data-whatsapp-lead-field="${name}"]`)?.value || "";
  setButtonLoading(button, true, "Guardando...");
  try {
    await api(`/api/admin/whatsapp/leads/${encodeURIComponent(button.dataset.saveWhatsappLead)}`, {
      method: "PATCH",
      body: { stage: value("stage"), score: value("score"), interest: value("interest"), zone: value("zone") },
    });
    showToast("Lead de WhatsApp actualizado.");
    await refreshWhatsappData({ includeLists: true, silent: true });
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setButtonLoading(button, false);
  }
}

async function loadPublicData() {
  const panelPage = document.body.dataset.page === "panel";
  const session = api("/api/session");
  // The admin panel uses its own inventory. Sellers still use the public list for favorites and tours.
  const inventory = panelPage
    ? session.then(({ user }) => user && user.role !== "admin" ? api("/api/properties") : null)
    : api("/api/properties");
  const results = await Promise.allSettled([
    inventory,
    session,
    api("/api/location-options"),
    api("/api/config"),
  ]);
  const value = (index, fallback) => results[index].status === "fulfilled" ? results[index].value : fallback;
  const propertiesData = value(0, { properties: [] });
  const sessionData = value(1, { user: null });
  const locationData = value(2, { options: [] });
  const configData = value(3, state.config);
  state.properties = propertiesData?.properties || [];
  state.portalDirectory = propertiesData?.directory || null;
  state.publicInventoryStatus = results[0].status === "fulfilled" ? "ready" : "error";
  state.session = sessionData.user;
  state.csrfToken = sessionData.csrfToken || state.csrfToken;
  state.locationOptions = locationData.options || [];
  state.config = configData || state.config;
  renderCurrencyExchange();
  state.platform = configData?.platform || state.platform;
  if (!panelPage) {
    mountPublicComparison(state.properties);
    updateHomeEditorialImages();
    if (state.publicInventoryStatus === "ready") document.dispatchEvent(new Event("pcc:inventory-ready"));
  }
  if (results.every((result) => result.status === "rejected")) throw results[0].reason;
  if (results.some((result) => result.status === "rejected")) {
    showToast(t("partialLoadError"), "error");
  }
}

function mountPublicComparison(publicProperties, requested = false) {
  if (!window.PccComparison || window.location.pathname === "/panel") return;
  const ready = state.publicInventoryStatus === "ready";
  document.documentElement.classList.toggle("pcc-comparison-ready", ready);
  if (!ready) return;
  if (window.pccComparison) {
    window.pccComparison.updateProperties(publicProperties);
    return;
  }
  const hasLink = new URLSearchParams(location.search).has("compare");
  if (!hasLink && !requested) return;
  window.pccComparison = window.PccComparison.mount({
    properties: publicProperties,
    getExchangeRate: () => state.config?.currencyExchange,
    ...(!hasLink ? { ids: state.compare } : {}),
    getFavoriteIds: () => state.favorites,
    onFavorite: (id) => toggleFavorite(id),
    onContact: (id) => contactAdvisor(id),
    onTour: (id) => openTourRequest(id),
    onChange: (ids) => {
      state.compare = ids;
      localStorage.setItem(keys.compare, JSON.stringify(ids));
    },
  });
  if ($("#compareTray")) $("#compareTray").hidden = true;
}

// Each resource updates only its own data. Sections share fresh reads without waiting for unrelated modules.
const adminResources = {
  portalDirectory: ["portal-directory", null, "adminPortalDirectory"],
  stats: ["stats"], properties: ["properties", "properties"],
  requests: ["requests", "requests"], guests: ["guest-sale-requests", "requests", "guestSaleRequests"],
  leads: ["leads", "leads"], contacts: ["contacts", "contacts"], valuations: ["valuations", "valuations"],
  tasks: ["tasks", "tasks"], buyers: ["buyers", "buyers"], tours: ["tours", "tours"],
  users: ["users", "users", "internalUsers"], blog: ["blog", "posts", "blogPosts"],
  documents: ["documents", "documents"], campaigns: ["campaigns", "campaigns"],
  instagram: ["instagram/status", null, "instagramStatus"], analytics: ["analytics"],
  settings: ["settings", "settings"], activity: ["activity?limit=80", "activity"], health: ["/api/health", null, "systemHealth"],
  integrations: ["integrations", "integrations"], quality: ["data-quality", null, "dataQuality"],
  notifications: ["notifications", "notifications"], whatsapp: ["whatsapp/overview"],
  features: ["copilot/features", "features", "copilotFeatures"], feedback: ["copilot/feedback-summary", null, "copilotFeedbackSummary"],
  visitors: ["visitor-leads?period=30", null, "visitorLeads"], external: ["external-properties?limit=60&offset=0&sort=updated_desc"],
  generalFiles: ["files?scope=general", "files", "files", "general"], propertyFiles: ["files?scope=property", "files", "files", "property"],
  developmentFiles: ["files?scope=development", "files", "files", "development"],
  propertyFolders: ["file-folders?scope=property", "folders", "fileFolders", "property"],
  developmentFolders: ["file-folders?scope=development", "folders", "fileFolders", "development"],
};
const adminSectionResources = {
  community: [],
  "portal-areas":["portalDirectory"], "portal-presales":["portalDirectory"], "portal-featured":["portalDirectory"],
  dashboard: ["stats", "properties", "requests", "guests", "leads", "tasks", "valuations", "whatsapp", "notifications"],
  statistics: ["stats", "properties"], analytics: ["analytics"], "data-quality": ["quality", "properties"],
  properties: ["properties"], developments: ["properties"], "new-property": ["properties"], "new-development": ["properties"],
  "property-files": ["properties", "propertyFiles", "propertyFolders"], "development-files": ["properties", "developmentFiles", "developmentFolders"],
  "external-properties": ["external"], "new-external-property": ["properties"], catalogs: [], files: ["generalFiles"],
  requests: ["requests"], "guest-requests": ["guests"], "guest-contacts": ["guests"], leads: ["leads", "tours"],
  contacts: ["contacts", "users"], buyers: ["buyers", "contacts", "requests", "valuations"], sellers: ["buyers", "contacts", "requests", "valuations"],
  valuations: ["valuations"], tasks: ["tasks", "users"], "visitor-leads": ["visitors"],
  pdf: ["properties", "valuations", "documents"], mailing: ["campaigns", "contacts", "properties", "buyers"],
  marketing: ["properties", "instagram", "campaigns"], blog: ["blog"], copilot: ["features", "feedback"],
  integrations: ["integrations"], roles: ["users"], settings: ["settings", "health", "activity", "instagram", "whatsapp"],
};
const adminResourceReads = new Map();
let adminNavigation = 0;

function panelAllows(resource, mode = "read") {
  const access = state.session?.panelAccess;
  if (!access || resource === "/api/health") return true;
  const route = String(resource).split("?")[0];
  return access[mode].some(prefix => route === prefix || route.startsWith(prefix + "/"));
}

function panelSectionAllowed(section) {
  if (!state.session?.panelAccess || section === "dashboard") return true;
  if (["new-property", "new-development", "new-external-property"].includes(section)) return canManageListings();
  if (section === "copilot") return panelAllows("copilot/query", "write");
  const routes = {
    easybroker: "easybroker", "property-search": "property-search", catalogs: "location-options",
    "property-map": "properties", "development-map": "properties", "external-property-map": "external-properties",
    "property-files": "files", "development-files": "files", pdf: "documents", marketing: "instagram"
  };
  const route = routes[section] || adminResources[adminSectionResources[section]?.[0]]?.[0];
  return Boolean(route && panelAllows(route));
}

function readAdminResource(key, routeOverride, force = false) {
  const [defaultRoute, field, target = key, scope] = adminResources[key];
  let route = routeOverride || defaultRoute;
  if (!routeOverride && key === "external") route = `external-properties?${externalPropertySearchParams()}`;
  if (!routeOverride && key === "visitors") route = `visitor-leads?${visitorLeadFilterParams({ offset: state.visitorLeads?.pagination?.offset || 0 })}`;
  if (!routeOverride && key === "analytics") route = adminAnalyticsRoute();
  const user = state.session;
  if (!panelAllows(route)) return Promise.resolve(false);
  const existing = adminResourceReads.get(key);
  if (!force && existing?.userId === user.id && existing.route === route && Date.now() < existing.expiresAt) return existing.promise;
  const entry = { userId: user.id, route, expiresAt: Infinity };
  adminResourceReads.set(key, entry);
  entry.promise = api(route.startsWith("/") ? route : `/api/admin/${route}`, { timeoutMs: 25000, retry: false }).then((data) => {
    if (state.session?.id !== user.id || state.session?.role !== "admin" || adminResourceReads.get(key) !== entry) return;
    if (key === "properties" && Array.isArray(data.areas)) state.adminPortalAreas = data.areas;
    if (key === "external") {
      state.externalProperties = data.externalProperties || [];
      state.externalPropertyFacets = data.facets || state.externalPropertyFacets;
      state.externalPropertyPagination = data.pagination || state.externalPropertyPagination;
    } else if (key === "whatsapp") {
      state.whatsapp.overview = data;
    } else if (scope) {
      if (Array.isArray(data[field])) state[target] = [...state[target].filter((item) => (item.libraryScope || "general") !== scope), ...data[field]];
    } else if (!field || data[field] !== undefined) {
      state[target] = field ? data[field] : data;
    }
    entry.expiresAt = Date.now() + 30000;
    return true;
  }).catch((error) => {
    if (adminResourceReads.get(key) === entry) adminResourceReads.delete(key);
    throw error;
  });
  return entry.promise;
}

async function loadAdminResources(keys, section) {
  const userId = state.session?.id;
  const inbox = { leads: "leads", requests: "requests", "guest-requests": "guests" }[section];
  const results = await Promise.allSettled(keys.map((key) => readAdminResource(key, undefined, key === inbox)));
  const failedModules = results.filter(result => result.status === "rejected" && result.reason?.status !== 403).length;
  if (failedModules && state.session?.id === userId && state.adminSection === section) showToast("Parte de esta sección no respondió. Vuelve a abrirla para reintentar.", "error");
}

async function loadPanelData() {
  if (!state.session) return;
  const panelApi = (path) => api(path, { timeoutMs: 25000, retry: false });
  if (state.session.role === "admin") {
    const section = state.adminSection || "dashboard";
    await loadAdminResources(adminSectionResources[section] || [], section);
  } else {
    const sellerResults = await Promise.allSettled([
      panelApi("/api/seller/requests"),
      panelApi("/api/seller/service-requests"),
      panelApi("/api/seller/notifications"),
      panelApi("/api/seller/messages"),
      panelApi("/api/seller/favorites"),
      panelApi("/api/seller/saved-searches"),
      panelApi("/api/seller/tours"),
      panelApi("/api/seller/alert-capabilities"),
    ]);
    const sellerValue = (index, fallback = {}) => sellerResults[index].status === "fulfilled" ? sellerResults[index].value : fallback;
    state.requests = sellerValue(0).requests || state.requests;
    state.serviceRequests = sellerValue(1).requests || state.serviceRequests;
    state.notifications = sellerValue(2).notifications || state.notifications;
    state.messages = sellerValue(3).messages || state.messages;
    state.favoriteProperties = sellerValue(4).favorites || state.favoriteProperties;
    state.favorites = state.favoriteProperties.map((property) => property.id);
    localStorage.setItem(keys.favorites, JSON.stringify(state.favorites));
    state.savedSearches = sellerValue(5).savedSearches || state.savedSearches;
    state.tours = sellerValue(6).tours || state.tours;
    state.alertCapabilities = sellerValue(7, state.alertCapabilities);
    const failedModules = sellerResults.filter((result) => result.status === "rejected").length;
    if (failedModules) showToast("Parte de tu panel tardó en responder. Conservamos la información disponible para que puedas reintentar.", "error");
    state.adminPrompts = [];
    state.leads = [];
    state.contacts = [];
    state.guestSaleRequests = [];
    state.valuations = [];
    state.tasks = [];
    state.matches = [];
    state.buyers = [];
    state.internalUsers = [];
    state.files = [];
    state.documents = [];
    state.campaigns = [];
    state.blogPosts = [];
    state.instagramStatus = { connected: false, oauthUrl: "", profileUrl: "https://www.instagram.com/", aiConfigured: false };
    state.settings = {};
    state.activity = [];
    state.whatsapp = {
      overview: null,
      chats: [],
      leads: [],
      messages: [],
      activeTab: "connection",
      selectedJid: "",
    };
    state.analytics = { eventsByType: [], propertyEvents: [], searchZones: [], leadSources: [] };
    state.visitorLeads = {
      summary: {}, visitors: [], topCountries: [], topPages: [], sources: [], devices: [], daily: [],
      countryOptions: [], pagination: { total: 0, limit: 50, offset: 0 }, retentionDays: 365,
    };
  }
}

function sellerDraftSnapshot(form) {
  const fields = {};
  Array.from(form.elements).forEach((field) => {
    if (!field.name || field.type === "file" || field.type === "submit" || field.type === "button") return;
    fields[field.name] = field.type === "checkbox" ? field.checked : field.value;
  });
  return {
    fields,
    images: safeParseImages(form.dataset.currentImages),
    imageCount: safeParseImages(form.dataset.currentImages).length,
    galleryRevision: form.dataset.galleryRevision || "",
    missingDraftMedia: form.dataset.missingDraftMedia === "true",
    mediaDirty: form.dataset.mediaDirty === "true",
    idempotencyKey: form.dataset.idempotencyKey || "",
    savedAt: new Date().toISOString(),
  };
}

function currentSellerDraftKey() {
  return `${SELLER_DRAFT_KEY}.${state.session?.id || "anonymous"}`;
}

function saveSellerDraft() {
  const form = $("#sellerRequestForm");
  if (!form || state.session?.role !== "seller") return;
  const draftKey = currentSellerDraftKey();
  const snapshot = sellerDraftSnapshot(form);
  try { localStorage.setItem(draftKey, JSON.stringify({ ...snapshot, images: [] })); } catch { /* Try IndexedDB as a fallback. */ }
  void queueDraftOperation(() => writePersistentDraft(draftKey, snapshot)).then((saved) => {
    if (!saved && snapshot.images.length) setFormMessage($("#sellerFormMessage"), "Las fotos están listas, pero el navegador no pudo guardar su borrador. No cierres esta página antes de enviar la solicitud.", true);
  });
  form.dataset.dirty = "true";
}

function clearSellerDraft() {
  window.clearTimeout(sellerDraftTimer);
  const draftKey = currentSellerDraftKey();
  try { localStorage.removeItem(draftKey); } catch { /* Storage may be unavailable. */ }
  void queueDraftOperation(() => deletePersistentDraft(draftKey));
  const form = $("#sellerRequestForm");
  if (form) {
    cancelFormImageProcessing(form);
    form.dataset.dirty = "false";
    form.dataset.currentImages = "[]";
    form.dataset.mediaDirty = "false";
    form.dataset.persistentMediaDirty = "false";
    delete form.dataset.missingDraftMedia;
    delete form.dataset.galleryRevision;
    delete form.dataset.idempotencyKey;
  }
}

async function restoreSellerDraft() {
  const form = $("#sellerRequestForm");
  if (!form || form.dataset.draftRestored === "true") return;
  form.dataset.draftRestored = "true";
  try {
    const draftKey = currentSellerDraftKey();
    const original = JSON.stringify(sellerDraftSnapshot(form).fields);
    let localDraft = null;
    try { localDraft = JSON.parse(localStorage.getItem(draftKey) || "null"); } catch { /* Try the persistent copy. */ }
    const richDraft = await readPersistentDraft(draftKey);
    if (currentSellerDraftKey() !== draftKey || JSON.stringify(sellerDraftSnapshot(form).fields) !== original || form.dataset.dirty === "true" || form.dataset.processingImages === "true") return;
    const draft = [localDraft, richDraft].filter(Boolean).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))[0];
    const sameRichDraft = richDraft && richDraft.idempotencyKey === draft?.idempotencyKey && (richDraft.galleryRevision || "") === (draft?.galleryRevision || "") && (!Number.isInteger(draft?.imageCount) || richDraft.images?.length === draft.imageCount);
    if (draft && sameRichDraft && Array.isArray(richDraft.images)) draft.images = richDraft.images;
    if (!draft?.fields || !Object.values(draft.fields).some((value) => value !== "" && value !== false)) return;
    Object.entries(draft.fields).forEach(([name, value]) => {
      const field = formField(form, name);
      if (!field) return;
      if (field.type === "checkbox") field.checked = Boolean(value);
      else field.value = value ?? "";
    });
    if (draft.idempotencyKey) form.dataset.idempotencyKey = draft.idempotencyKey;
    form.dataset.galleryRevision = draft.galleryRevision || "";
    if (Array.isArray(draft.images) && (draft.images.length || draft.mediaDirty)) {
      form.dataset.currentImages = JSON.stringify(draft.images);
      updateSellerImagePreview(draft.images.map((image) => image.imageDataUrl || image));
    }
    form.dataset.mediaDirty = draft.mediaDirty ? "true" : "false";
    form.dataset.missingDraftMedia = String(Boolean(draft.missingDraftMedia || (draft.imageCount > (draft.images?.length || 0))));
    form.dataset.dirty = "true";
    updateMapPickerForForm(form);
    setFormMessage($("#sellerFormMessage"), form.dataset.missingDraftMedia === "true" ? "Texto recuperado. Vuelve a seleccionar las fotos: el navegador no pudo recuperarlas." : "Borrador recuperado. Revisa la información antes de enviarla.");
  } catch {
    setFormMessage($("#sellerFormMessage"), "No se pudo recuperar el borrador. La copia guardada no se ha eliminado.", true);
  }
}

async function prepareSellerForm() {
  const form = $("#sellerRequestForm");
  if (!form || !state.session || state.session.role !== "seller") return;
  if (!form.email.value) form.email.value = state.session.email || "";
  if (!form.phone.value) form.phone.value = state.session.phone || "";
  if (!form.preferredContact.value) form.preferredContact.value = state.session.preferredContact || "email";
  const userId = state.session.id;
  await restoreSellerDraft();
  if (state.session?.id === userId && state.session?.role === "seller") await restoreGuestPropertyDraft(form);
  if (state.session?.id === userId && state.session?.role === "seller") applySellerContext(form);
}

function canManageListings() {
  const user = state.session;
  if (user?.role !== "admin" || user.internalRole === "viewer") return false;
  return user.id === "admin-prueba" || ["super_admin", "admin", "editor"].includes(user.internalRole) || user.permissions?.includes("properties:write");
}

function updateInventoryBackLinks() {
  const externalBack = document.querySelector('[data-external-view="new-external-property"][data-admin-section-link]');
  const internalBack = $("#listingReturnButton");
  function setLabel(button, key) {
    const label = button?.querySelector("span");
    if (label) { label.dataset.i18n = key; label.textContent = t(key); }
  }
  if (externalBack) {
    const fromMap = $("#externalPropertyForm")?.dataset.fromMap === "true";
    externalBack.dataset.adminSectionLink = fromMap ? "external-property-map" : "external-properties";
    setLabel(externalBack, fromMap ? "inventoryBackToMap" : "externalBack");
  }
  setLabel(internalBack, state.listingReturnContext?.section === "easybroker" ? "editorBackToEasyBroker" :
    ["property-map","development-map"].includes(state.listingReturnContext?.section)
    ? "inventoryBackToMap" : "editorBackToInventory");
}

function updateAdminShell() {
  if (!$("#adminPanel")) return;
  updateInventoryBackLinks();
  $$("[data-role-hidden]").forEach(control => { control.hidden = false; delete control.dataset.roleHidden; });
  const section = state.adminSection || "dashboard";
  const manageAccess = state.session?.id === "admin-prueba" || ["admin", "super_admin"].includes(state.session?.internalRole);
  const createListings = $("#adminCreateListings");
  if (createListings) createListings.hidden = !canManageListings();
  $$('[data-admin-section-link="roles"], [data-admin-jump="adminRolesCard"]').forEach(button => { button.hidden = !manageAccess; });
  $$("[data-admin-section-link]").filter(button => ["new-property", "new-development", "new-external-property"].includes(button.dataset.adminSectionLink)).forEach(button => { button.hidden = !canManageListings(); });
  const navSection = section === "new-property" && $("#listingForm")?.dataset.importPropertyId &&
    state.listingReturnContext?.section === "easybroker" ? "easybroker" : section;
  $$("[data-admin-section]").forEach((button) => {
    const isCurrent = button.dataset.adminSection === navSection;
    if (button.dataset.adminSection === "easybroker") button.hidden = !canManageListings();
    if (button.dataset.adminSection.startsWith("portal-")) button.hidden = !canManageListings() && state.session?.internalRole !== "viewer";
    const subnav = button.nextElementSibling;
    const active = isCurrent || (subnav?.matches(".admin-sidebar-subnav") && Array.from(subnav.querySelectorAll("[data-admin-section-link]")).some(item => !item.hidden && item.dataset.adminSectionLink === navSection));
    button.classList.toggle("active", active);
    const label = button.querySelector("span")?.textContent.trim();
    if (label) {
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    }
    const badge = button.querySelector("b[id]");
    if (badge) button.setAttribute("aria-describedby", badge.id);
    if (isCurrent) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
    if (["roles", "settings", "integrations", "community"].includes(button.dataset.adminSection)) {
      button.hidden = !manageAccess;
    }
  });
  $$("[data-admin-section-panel]").forEach((panel) => {
    panel.hidden = !String(panel.dataset.adminSectionPanel || "").split(/\s+/).includes(section);
  });
  $$("[data-admin-listing-view]").forEach((view) => {
    view.hidden = !String(view.dataset.adminListingView || "").split(/\s+/).includes(section)
      || (view.dataset.adminSectionLink && !canManageListings())
      || (view.id === "listingDraftShelf" && state.adminListingFilters.status !== "draft");
  });
  $$("[data-external-view]").forEach((view) => {
    view.hidden = !String(view.dataset.externalView || "").split(/\s+/).includes(section)
      || (view.dataset.adminSectionLink === "new-external-property" && !canManageListings());
  });
  const listingsTitle = $("#adminListingsTitle");
  if (listingsTitle) {
    const editing = Boolean(listingFormRecordId($("#listingForm")));
    const labels = {
      properties: state.lang === "en" ? "Property inventory" : "Inventario de propiedades",
      "new-property": listingEditorTitle(false, editing),
      developments: state.lang === "en" ? "Development inventory" : "Inventario de desarrollos",
      "new-development": listingEditorTitle(true, editing),
    };
    listingsTitle.textContent = labels[section] || (state.lang === "en" ? "Listing inventory" : "Inventario de publicaciones");
  }
  updateExternalEditorHeading();
  const panel = $("#adminPanel");
  if (state.session?.panelAccess) panel.dataset.writeScopes = state.session.panelAccess.write.join(" ");
  else delete panel.dataset.writeScopes;
  if (state.session?.panelAccess) {
    function hideUnavailable(button) {
      if (!button.hidden) { button.dataset.roleHidden = "true"; button.hidden = true; }
    }
    $$("[data-admin-section], [data-admin-section-link]").forEach(button => {
      if (!panelSectionAllowed(button.dataset.adminSection || button.dataset.adminSectionLink)) hideUnavailable(button);
    });
    $$("#adminMenu .admin-nav-label").forEach(label => {
      for (let item = label.nextElementSibling; item && !item.classList.contains("admin-nav-label"); item = item.nextElementSibling) {
        if (item.dataset.adminSection && !item.hidden) return;
      }
      hideUnavailable(label);
    });
    $$("[data-admin-jump]").forEach(button => {
      const target = document.getElementById(button.dataset.adminJump);
      const targetSection = target?.closest("[data-admin-section-panel]")?.dataset.adminSectionPanel.split(" ")[0];
      if (targetSection && !panelSectionAllowed(targetSection)) hideUnavailable(button);
    });
    const metricSections = { "pending-requests": "requests", "pending-guest-requests": "guest-requests", "new-leads": "leads", "premium-leads": "leads", "overdue-tasks": "tasks" };
    $$("[data-admin-metric]").forEach(button => {
      const metric = button.dataset.adminMetric;
      const targetSection = metricSections[metric] || (adminSectionResources[metric] && metric);
      if (targetSection && !panelSectionAllowed(targetSection)) hideUnavailable(button);
    });
  }
  const operationsGrid = $("#adminOperationsGrid");
  if (operationsGrid) operationsGrid.hidden = !["requests", "guest-requests", "properties", "new-property", "developments", "new-development"].includes(section);
  $$(".admin-sidebar-subnav").forEach((subnav) => {
    const parent = subnav.previousElementSibling;
    const childSections = Array.from(subnav.querySelectorAll("[data-admin-section-link]")).map((item) => item.dataset.adminSectionLink);
    const belongsToSection = parent?.dataset.adminSection === navSection
      || childSections.includes(navSection)
      || (parent?.dataset.adminSection === "properties" && navSection === "new-property")
      || (parent?.dataset.adminSection === "developments" && navSection === "new-development");
    const menu = subnav.parentElement;
    const mobile = window.innerWidth <= 980;
    const choices = [...subnav.children].filter(item => !item.hidden);
    const direct = mobile && choices.every(item => item.dataset.adminSectionLink === parent?.dataset.adminSection);
    const expanded = mobile && menu.dataset.mobileGroup !== undefined
      ? menu.dataset.mobileGroup === parent?.dataset.adminSection
      : belongsToSection && subnav.dataset.userCollapsed !== "true";
    const open = !direct && !state.sidebarCollapsed && expanded;
    subnav.classList.toggle("is-open", open);
    subnav.inert = !open;
    subnav.querySelectorAll("[data-admin-section-link]").forEach(item => {
      if (item.dataset.adminSectionLink === navSection) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    if (parent?.matches("[data-admin-section]")) {
      parent.classList.toggle("admin-direct-section", direct);
      if (direct) parent.removeAttribute("aria-expanded");
      else parent.setAttribute("aria-expanded", String(open));
    }
  });
  const leadBadge = $("#sidebarLeadBadge");
  const requestBadge = $("#sidebarRequestBadge");
  const valuationBadge = $("#sidebarValuationBadge");
  const taskBadge = $("#sidebarTaskBadge");
  const whatsappBadge = $("#sidebarWhatsappBadge");
  if (leadBadge) leadBadge.textContent = String(state.leads.filter((lead) => lead.status === "new").length);
  if (requestBadge) requestBadge.textContent = String(
    state.requests.filter((request) => request.status === "pending").length
    + state.guestSaleRequests.filter((request) => request.status === "pending").length
  );
  if (valuationBadge) valuationBadge.textContent = String(state.valuations.filter((valuation) => ["new", "in_review", "in_analysis"].includes(valuation.status)).length);
  if (taskBadge) taskBadge.textContent = String(state.tasks.filter((task) => ["pending", "in_progress"].includes(task.status)).length);
  if (whatsappBadge) whatsappBadge.textContent = String(state.whatsapp.overview?.counts?.unread || 0);
  for (const badge of [leadBadge, requestBadge, valuationBadge, taskBadge, whatsappBadge]) {
    if (badge) badge.hidden = badge.textContent === "0";
  }
  $("#adminPanel")?.classList.toggle("sidebar-collapsed", state.sidebarCollapsed);
  $("#adminSidebarToggle")?.setAttribute("aria-expanded", String(!state.sidebarCollapsed));
  const sidebarLabel = state.lang === "en"
    ? state.sidebarCollapsed ? "Expand menu" : "Collapse menu"
    : state.sidebarCollapsed ? "Expandir menú" : "Contraer menú";
  $("#adminSidebarToggle")?.setAttribute("aria-label", sidebarLabel);
  $("#adminSidebarToggle")?.setAttribute("title", sidebarLabel);
}

function listingEditorTitle(developmentMode, editing) {
  if (developmentMode) return state.lang === "en"
    ? editing ? "Edit development" : "New development"
    : editing ? "Editar desarrollo" : "Nuevo desarrollo";
  return state.lang === "en"
    ? editing ? "Edit property" : "New property"
    : editing ? "Editar propiedad" : "Nueva propiedad";
}

function configureListingFormMode(section = state.adminSection) {
  const form = $("#listingForm");
  if (!form) return;
  const developmentMode = section === "new-development";
  const recordId = listingFormRecordId(form);
  const editing = Boolean(recordId);
  if ($("#listingResearchOption")) $("#listingResearchOption").hidden = !developmentMode;
  form.dataset.listingMode = developmentMode ? "development" : "property";
  formField(form, "publicationSection").value = developmentMode ? "developments" : "properties";
  const developmentLink = form.querySelector("[data-property-development-link]");
  const plannedAmenities = form.querySelector("[data-amenities-planned]");
  if (plannedAmenities) plannedAmenities.hidden = !developmentMode;
  const developmentPropertyLinker = form.querySelector("[data-development-property-linker]");
  const brochureImporter = form.querySelector("[data-development-brochure]");
  if (developmentLink) developmentLink.hidden = developmentMode;
  if (developmentPropertyLinker) developmentPropertyLinker.hidden = !developmentMode;
  if (brochureImporter) brochureImporter.hidden = true;
  form.querySelectorAll("[data-property-only]").forEach((container) => {
    container.hidden = developmentMode;
    container.querySelectorAll("input, select, textarea, button").forEach((control) => {
      control.disabled = developmentMode;
    });
  });
  const price = formField(form, "price");
  const original = editing ? state.properties.find(property => property.id === recordId) : null;
  if (price) price.required = !developmentMode && !formField(form, "priceOnRequest")?.checked && (!original || original.price != null);
  if (price) price.step = original ? "any" : "0.01";
  for (const name of ["currency", "priceUnit"]) {
    const control = formField(form, name);
    if (!control) continue;
    if (original && original[name] == null && control.options && !Array.from(control.options).some(option => option.value === "")) {
      control.append(new Option(state.lang === "en" ? "To be confirmed" : "Por confirmar", ""));
    }
    control.required = !developmentMode && (!original || original[name] != null);
  }

  const type = formField(form, "type");
  if (type) {
    const previous = type.value;
    const choices = developmentMode
      ? ["Desarrollo"]
      : ["Casa", "Departamento", "Terreno", "Comercial", "Preventa"];
    type.innerHTML = choices.map((choice) => `<option value="${choice}">${state.lang === "en" ? displayType(choice) : choice}</option>`).join("");
    type.value = choices.includes(previous) ? previous : choices[0];
  }

  if (developmentLink) listingParentOptions(form, formField(form,"developmentId").value,formField(form,"commercialLocationId").value,original);

  const heading = listingEditorTitle(developmentMode, editing);
  if ($("#adminListingsTitle")) $("#adminListingsTitle").textContent = heading;
  const titleCaption = $("#listingTitleCaption");
  if (titleCaption) {
    titleCaption.dataset.i18n = developmentMode ? "editorDevelopmentName" : "propertyTitleEs";
    titleCaption.textContent = t(titleCaption.dataset.i18n);
  }
  const units = form.querySelector("[data-development-units]");
  if (units) units.hidden = !developmentMode;
  const rentPeriod = form.querySelector("[data-rent-period]");
  if (rentPeriod) rentPeriod.hidden = developmentMode || formField(form, "operation").value !== "rent";
  const saleMode = form.querySelector("[data-sale-modality]");
  if (saleMode) saleMode.hidden = !developmentMode && formField(form,"operation").value === "rent";
  const imageLabel = formField(form, "imageFile")?.closest("label")?.querySelector("span");
  if (imageLabel) imageLabel.textContent = state.lang === "en" ? (developmentMode ? "Development photos" : "Unit photos") : (developmentMode ? "Fotos del desarrollo" : "Fotos de la unidad");
  const submitButton = $("#listingSubmitButton");
  const resetButton = $("#resetListingForm");
  const deleteButton = $("#deleteListingFromForm");
  const savedPdf = $("#editorSharePdf");
  if (savedPdf) {
    savedPdf.hidden = !editing;
    savedPdf.dataset.shareProperty = recordId || "";
  }
  if (submitButton) {
    const live = editing && original?.isPublic && ["active", "featured"].includes(original.status);
    const inactive = !["draft", "active", ""].includes(formField(form, "status").value);
    const privateEdit = Boolean(original && !live && !inactive);
    if ($("#savePrivateChanges")) $("#savePrivateChanges").hidden = !privateEdit;
    if ($("#saveListingProgress")) $("#saveListingProgress").hidden = privateEdit;
    const key = live || inactive ? "editorUpdatePublic" : developmentMode ? "editorPublishDevelopment" : "editorPublishProperty";
    submitButton.dataset.intent = live || inactive ? "update" : "publish";
    submitButton.dataset.i18n = key;
    submitButton.textContent = t(key);
    const note = $("#listingVisibilityNote");
    if (note) note.textContent = privateEdit
      ? (state.lang === "en" ? "Save without publishing." : "Puedes guardar sin publicar.")
      : live
      ? (state.lang === "en" ? "Published · drafts stay private" : "Publicada · los borradores son privados")
      : (state.lang === "en" ? "Private until you publish" : "Privada hasta que publiques");
  }
  if (resetButton) {
    if (form.dataset.importPropertyId) resetButton.hidden = true;
    else resetButton.hidden = false;
    resetButton.disabled = false;
    resetButton.dataset.i18n = editing ? (developmentMode ? "newDevelopment" : "newListing") : "editorClear";
    resetButton.textContent = editing ? listingEditorTitle(developmentMode, false) : t("editorClear");
  }
  if (deleteButton) {
    deleteButton.hidden = !editing;
    deleteButton.dataset.deleteListing = editing ? recordId : "";
    const label = deleteButton.querySelector("span");
    if (label) {
      label.textContent = developmentMode
        ? state.lang === "en" ? "Delete development" : "Eliminar desarrollo"
        : state.lang === "en" ? "Delete property" : "Eliminar propiedad";
    }
  }
  if (developmentMode) renderDevelopmentPropertyLinker();
}

function captureListingReturnContext(section) {
  const fromList = ["properties", "developments"].includes(state.adminSection);
  const list = $("#adminListings");
  state.listingReturnContext = {
    userId: state.session?.id,
    section: fromList || ["property-map","development-map","easybroker"].includes(state.adminSection) ? state.adminSection : section === "new-development" ? "developments" : "properties",
    filters: fromList ? structuredClone(state.adminListingFilters || {}) : {},
    sort: state.adminListingSort,
    page: state.adminListingPage,
    pagination: state.adminListingPagination ? structuredClone(state.adminListingPagination) : undefined,
    scrollX: window.scrollX || 0, scrollY: window.scrollY || 0,
    listScrollTop: list?.scrollTop || 0, listScrollLeft: list?.scrollLeft || 0,
    focusId: document.activeElement?.dataset?.editListing || "",
  };
  window.history.pushState({ ...window.history.state, pccListingEditor: true }, "");
}

function restoreListingReturnContext(fallback = "properties", listingFilters) {
  const saved = state.listingReturnContext;
  const context = !listingFilters && saved?.userId === state.session?.id ? saved : null;
  const section = context?.section || fallback;
  if (section === "easybroker") state.easyBrokerReturn = { userId: context.userId, propertyId: context.focusId };
  setAdminSection(section, listingFilters);
  if (state.adminSection !== section) return false;
  if (context && !["property-map","development-map","easybroker"].includes(section)) {
    state.adminListingFilters = structuredClone(context.filters);
    state.adminListingSort = context.sort;
    if (context.page !== undefined) state.adminListingPage = context.page;
    state.adminListingPageScope = null;
    if (context.pagination !== undefined) state.adminListingPagination = structuredClone(context.pagination);
    renderAdminListingFilters();
    renderAdminListings();
    window.requestAnimationFrame(() => {
      if (state.adminSection !== section || state.session?.id !== context.userId) return;
      const list = $("#adminListings");
      const focus = Array.from(list?.querySelectorAll("[data-edit-listing]") || []).find((button) => button.dataset.editListing === context.focusId);
      focus?.focus({ preventScroll: true });
      if (list) { list.scrollTop = context.listScrollTop; list.scrollLeft = context.listScrollLeft; }
      window.scrollTo({ top: context.scrollY, left: context.scrollX, behavior: "instant" });
    });
  }
  if (listingFilters?.quality === "incomplete") $("#pccInventoryFilters [data-pcc-quality='incomplete']")?.focus({ preventScroll: true });
  state.listingReturnContext = null;
  if (window.history.state?.pccListingEditor) window.history.replaceState({ ...window.history.state, pccListingEditor: false }, "");
  return true;
}

async function returnToAdminListings(showIncomplete = false) {
  const form = $("#listingForm");
  if (!form || form.dataset.returning === "true") return false;
  if (form.dataset.saving === "true" || form.dataset.savingDraft === "true" || form.dataset.processingImages === "true" || $("#listingPublishDialog")?.open) {
    showToast("Espera a que termine la operación del editor."); return false;
  }
  form.dataset.returning = "true";
  const generation = form.dataset.draftGeneration;
  const userId = state.session?.id;
  try {
    if (form.dataset.dirty === "true") {
      if (!await confirmAction("Se guardará un borrador privado antes de volver al listado. La publicación no cambiará. ¿Continuar?", "Guardar borrador y volver")) return false;
      if (formField(form, "videoFile")?.files?.length) {
        showToast("El video seleccionado no puede conservarse en un borrador. Guárdalo con la publicación o retíralo antes de volver.", "error"); return false;
      }
      if (!await saveListingProgress($("#listingReturnButton"))) return false;
    }
    if (state.session?.id !== userId || form.dataset.draftGeneration !== generation) return false;
    form.dataset.dirty = "false";
    const section = listingFormIsDevelopment(form) ? "developments" : "properties";
    const inventory = showIncomplete && window.PccAdminInventory;
    const filters = inventory ? inventory.qualitySelection(inventory.currentSnapshot(state.properties, state.adminPortalAreas).records, section, "incomplete") : undefined;
    return restoreListingReturnContext(section, filters);
  } finally { form.dataset.returning = "false"; }
}

function preventImplicitListingSubmit(event) {
  if (event.key !== "Enter" || event.isComposing || event.defaultPrevented) return;
  const target = event.target;
  if (!target || target.tagName === "TEXTAREA" || target.isContentEditable || target.closest?.("button") || ["submit", "button", "file"].includes(target.type)) return;
  event.preventDefault();
}

function navigateAdminSection(section) {
  setAdminSection(section);
  if (state.adminSection !== section) return;
  const panels = Array.from(document.querySelectorAll('[data-admin-section-panel]:not([hidden])'));
  const heading = panels.flatMap(panel => [...panel.querySelectorAll('h2, h3')])
    .find(node => node.getClientRects().length);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function setAdminSection(section, listingFilters, preparedEditor = false) {
  if (section === "prompts") section = "new-property";
  const requestedSection = /^[a-z0-9-]+$/i.test(String(section || "")) ? String(section) : "dashboard";
  const available = requestedSection === "dashboard" || $$(`[data-admin-section-panel~="${requestedSection}"]`).length > 0;
  section = available ? requestedSection : "dashboard";
  if (state.session?.panelAccess && !panelSectionAllowed(section)) {
    showToast(state.lang === "en" ? "This section is unavailable for your role." : "Tu rol no tiene acceso a este apartado.", "error");
    return;
  }
  if (["new-property", "new-development", "new-external-property", "easybroker"].includes(section) && !canManageListings()) {
    showToast("Tu rol no permite editar publicaciones.", "error"); return;
  }
  if (["roles", "settings", "integrations"].includes(section) && state.session?.id !== "admin-prueba" && !["admin", "super_admin"].includes(state.session?.internalRole)) {
    showToast("Esta sección requiere un rol de administrador.", "error"); return;
  }
  const previousSection = state.adminSection;
  const listingForm = $("#listingForm");
  const externalForm = $("#externalPropertyForm");
  const wasListingForm = ["new-property", "new-development"].includes(previousSection);
  const opensListingForm = ["new-property", "new-development"].includes(section);
  const editingImport = preparedEditor && previousSection === "easybroker" && opensListingForm;
  const wasExternalForm = previousSection === "new-external-property";
  const opensExternalForm = section === "new-external-property";
  if (wasListingForm && (listingForm?.dataset.saving === "true" || listingForm?.dataset.savingDraft === "true" || listingForm?.dataset.processingImages === "true" || $("#listingPublishDialog")?.open)) {
    showToast("Espera a que termine de guardarse la publicación.");
    return;
  }
  if (wasListingForm && formField(listingForm, "videoFile")?.files?.length) {
    showToast(state.lang === "en" ? "Save the listing with the video or remove the selected video before leaving." : "Guarda la ficha con el video o retira el video seleccionado antes de salir.", "error");
    return;
  }
  if (wasListingForm && listingForm?.dataset.dirty === "true") saveListingDraft();
  if (wasExternalForm && !opensExternalForm && externalForm?.dataset.saving === "true") {
    showToast("Espera a que termine de guardarse la publicación externa.");
    return;
  }
  if (wasExternalForm && !opensExternalForm && externalForm?.dataset.dirty === "true") {
    void confirmDiscardExternalChanges().then(discard => {
      if (!discard || state.adminSection !== previousSection) return;
      externalForm.dataset.dirty = "false";
      setAdminSection(section, listingFilters);
    });
    return;
  }
  if (wasExternalForm && !opensExternalForm) resetExternalPropertyForm();
  if (opensListingForm && !wasListingForm) captureListingReturnContext(section);
  if (globalThis.PccAdminMap?.isMap(previousSection)) globalThis.PccAdminMap.unmount(opensListingForm || opensExternalForm);
  else if ((wasListingForm || wasExternalForm) && !globalThis.PccAdminMap?.isMap(section)) globalThis.PccAdminMap?.unmount();
  state.adminSection = section || "dashboard";
  if (opensListingForm && listingForm) {
    if (window.innerWidth <= 980) state.sidebarCollapsed = true;
    // New means empty. Only the explicit Continue action reopens an unfinished listing.
    if (!editingImport) {
      resetListingForm(false);
      listingForm.dataset.draftSection = section;
      configureListingFormMode(section);
    }
  }
  if ((opensListingForm && !wasListingForm) || (opensExternalForm && !wasExternalForm)) {
    if (!editingImport) refreshLocationSelects();
    bindMapPickers();
  }
  if (opensExternalForm && !wasExternalForm) resetExternalPropertyForm();
  if (["property-files", "development-files"].includes(state.adminSection)) {
    configureScopedLibrary(state.adminSection);
  }
  if (state.adminSection === "whatsapp") startWhatsappPolling();
  else stopWhatsappPolling();
  updateAdminShell();
  renderCopilotContext();
  if (editingImport) {
    // The inbox has loaded the directory and editListing will populate this
    // form once. A second properties request could overwrite the new draft.
    ++adminNavigation;
    return;
  }
  if (["properties", "developments"].includes(state.adminSection)) {
    state.adminListingPage = 1;
    state.adminListingFilters = listingFilters || { search: "", type: "", zone: "", operation: "", status: "", quality: "", missingCover: false };
    renderAdminListingFilters();
    renderAdminListings();
    void loadListingDraftShelf();
  } else if (["dashboard", "statistics", "catalogs", "new-property", "new-development"].includes(state.adminSection)) {
    mountAdminInventory();
  }
  if (state.adminSection === "external-properties") {
    renderExternalPropertyFilters();
    renderExternalProperties();
  }
  if (typeof loadActiveAdminSection === "function" && state.session?.role === "admin") void loadActiveAdminSection(state.adminSection);
  $("#adminPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const panelStaticEnglish = {
  "Panel administrativo": "Admin panel",
  "Panel de vendedor": "Seller panel",
  "Centro de control": "Control center",
  "Publicaciones": "Listings",
  "Nueva publicación": "New listing",
  "Inventario": "Inventory",
  "Desarrollos": "Developments",
  "Nueva propiedad": "New property",
  "Nuevo desarrollo": "New development",
  "Inventario de propiedades": "Property inventory",
  "Inventario de desarrollos": "Development inventory",
  "Archivos de propiedades": "Property files",
  "Archivos de desarrollos": "Development files",
  "Volver al listado": "Back to inventory",
  "Buscar propiedades": "Search properties",
  "Propiedades dentro de este desarrollo": "Properties in this development",
  "Desarrollos públicos": "Public developments",
  "Contactos y cuentas": "Contacts and accounts",
  "Crear y enviar correos": "Create and send emails",
  "Instagram y contenido": "Instagram and content",
  "Conexión, chatbot y chats": "Connection, chatbot and chats",
  "Generar e historial": "Generate and history",
  "Crear contacto": "Create contact",
  "Crear correo": "Create email",
  "Asunto del correo": "Email subject",
  "Contenido del correo": "Email content",
  "Guardar correo": "Save email",
  "Crear usuario": "Create user",
  "Generar PDF": "Generate PDF",
  "Solicitudes": "Requests",
  "Asesorías": "Advisory",
  "Catálogos": "Catalogs",
  "Herramientas IA": "AI tools",
  "Correos preparados": "Prepared emails",
  "Destinatarios": "Recipients",
  "Usar el segmento seleccionado": "Use selected segment",
  "Elegir correos específicos": "Choose specific emails",
  "Buscar correos registrados": "Search registered emails",
  "Seleccionar visibles": "Select visible",
  "Quitar selección": "Clear selection",
  "Enviar correo ahora": "Send email now",
  "Guardar borrador": "Save draft",
  "Generar borrador con IA": "Generate draft with AI",
  "Nombre": "Name",
  "Correo": "Email",
  "Objetivo": "Objective",
  "Segmento": "Segment",
  "Canal": "Channel",
  "Propiedad": "Property",
  "Programar": "Schedule",
  "Mensaje": "Message",
  "Guardar campaña": "Save campaign",
  "Generar texto con IA": "Generate copy with AI",
  "Tipo de ficha": "Sheet type",
  "Institucional": "Institutional",
  "Neutro": "Neutral",
  "Moneda": "Currency",
  "Mostrar precio": "Show price",
  "Mostrar dirección exacta": "Show exact address",
  "Vista previa": "Preview",
  "Generar institucional": "Generate institutional",
  "Generar neutro": "Generate neutral",
  "Historial de fichas": "Sheet history",
  "Eliminar todas": "Delete all",
  "Dónde se publica": "Publish in",
  "Estado de publicación": "Listing status",
  "Buscar publicaciones": "Search listings",
  "Imagenes de la propiedad": "Property images",
  "Galería y orden de publicación": "Gallery and display order",
  "Guardar publicación": "Save listing",
  "Nueva publicación": "New listing",
  "Calidad": "Quality",
  "Accesos rápidos": "Quick actions",
  "Configuración": "Settings",
  "Zonas y subzonas": "Zones and subzones",
  "Destacados": "Featured",
  "Preventas": "Presales",
  "Roles / usuarios internos": "Roles / internal users",
  "Vender mi propiedad": "Sell my property",
  "Solicitar valoración": "Request valuation",
  "Notificaciones": "Notifications",
};

function translatePanelStaticCopy() {
  if (!$("#panelView")) return;
  $$("#panelView h2, #panelView h3, #panelView label > span, #panelView legend, #panelView option, #panelView button > span, #panelView .admin-sidebar-subnav button, #panelView .admin-sidebar-subnav a, #campaignForm button").forEach((element) => {
    if (element.id === "panelTitle" || element.id === "externalPropertiesTitle" || element.closest("#externalPropertySubmit")) return;
    if (element.closest("#panelLanguageToggle, #visitorLeadsCard")) return;
    if (element.dataset.i18n || element.childElementCount) return;
    const original = element.dataset.panelOriginal || element.textContent.trim();
    if (!element.dataset.panelOriginal) element.dataset.panelOriginal = original;
    element.textContent = state.lang === "en" ? panelStaticEnglish[original] || original : original;
  });
}

function renderActiveAdminSection(section) {
  switch (section) {
    case "easybroker": {
      const user = state.session;
      if (!canManageListings()) break;
      const directoryReady = readAdminResource("properties").catch(()=>false);
      const focusProperty = state.easyBrokerReturn?.userId === user.id ? state.easyBrokerReturn.propertyId : null;
      state.easyBrokerReturn = null;
      window.PccEasyBroker?.open($("#easyBrokerPanel"), {
        lang: state.lang,
        focusProperty,
        classify: async items=>{
          await directoryReady;
          const byId=new Map(state.properties.map(p=>[p.id,p]));
          const areas=state.adminPortalAreas || window.PccInventory.LOCATIONS;
          for(const item of items) {
            const local = byId.get(item.propertyId);
            const parent = byId.get(local?.portalDevelopmentId) || byId.get(local?.parentDevelopment?.propertyId);
            const areaId=item.areaId || local?.portalAreaId || window.PccInventory.locationId(item.location?.split(",")[0]);
            const area=areas.find(a=>a.id===areaId);
            item.areaName=(state.lang==="en"?area?.nameEn:area?.nameEs) || area?.name || "";
            item.developmentName=parent?.titleEs || local?.parentDevelopment?.nameEs || "";
          }
        },
        canConfigure: user.id === "admin-prueba" || ["super_admin", "admin"].includes(user.internalRole),
        active: () => state.session?.id === user.id && state.adminSection === "easybroker" && canManageListings(),
        api, confirmAction,
        invalidateInventory: () => {
          for (const key of ["properties", "stats", "portalDirectory", "quality"]) adminResourceReads.delete(key);
        },
        editProperty: async (id, draft, sourceId) => {
          if (!await directoryReady && !await readAdminResource("properties"))
            throw new Error(state.lang === "en" ? "Could not load the directory." : "No se pudo cargar el directorio.");
          if (state.session?.id !== user.id || state.adminSection !== "easybroker") return;
          if (!id || draft.property?.id !== id) throw new Error("No se pudo abrir la ficha. Actualiza el inventario.");
          draft.property.easyBrokerId ||= sourceId;
          const index = state.properties.findIndex(p=>p.id===id);
          if (index < 0) state.properties.unshift(draft.property);
          else state.properties[index] = {...state.properties[index],...draft.property};
          editListing(id);
          if (listingFormRecordId() === id) {
            const gallery = $("#listingImagePreview")?.closest("details");
            if (gallery) gallery.open = true;
            if (draft.pendingPhotos) void loadEasyBrokerGallery(sourceId, id, draft.pendingPhotos);
          }
        },
      });
      break;
    }
    case "portal-areas": case "portal-featured": case "portal-presales":
      window.PccAdminPortal?.mount(section, state.adminPortalDirectory, {
        editable:canManageListings(), lang:state.lang, userId:state.session?.id,
        save: async config => {
          const result = await api("/api/admin/portal-directory",{method:"PUT",body:config});
          adminResourceReads.delete("portalDirectory");
          adminResourceReads.delete("properties");
          state.adminPortalDirectory = result;
          return result;
        },
        reload: async () => {
          await readAdminResource("portalDirectory", undefined, true);
          return state.adminPortalDirectory;
        },
        editRecord: async id => { adminResourceReads.delete("portalDirectory"); await loadAdminResources(["properties"],section); editListing(id); },
      });
      break;
    case "dashboard": renderStats(); renderAdminInsights(); renderAdminNotifications(); break;
    case "property-search": void window.PccAdminPropertySearch?.refreshAccess(); break;
    case "statistics": renderStats(); break;
    case "properties": case "developments":
      renderAdminListingFilters(); renderAdminListings(); break;
    case "property-files": case "development-files": configureScopedLibrary(section); break;
    case "new-property": case "new-development": {
      const form = $("#listingForm");
      if (form && form.dataset.dirty !== "true" && form.dataset.saving !== "true") configureListingFormMode(section);
      break;
    }
    case "external-properties": renderExternalPropertyFilters(); renderExternalProperties(); break;
    case "catalogs": renderCatalogParentOptions(); renderLocationCatalogs(); mountAdminInventory(); break;
    case "requests": renderAdminRequests(); break;
    case "guest-requests": renderAdminGuestRequests(); break;
    case "guest-contacts": renderAdminGuestContacts(); break;
    case "leads": renderAdminLeads(); renderAdminTours(); break;
    case "contacts": renderAdminContacts(); populateAdminStaff(); break;
    case "valuations": renderAdminValuations(); break;
    case "tasks": renderAdminTasks(); populateAdminStaff(); break;
    case "buyers": case "sellers": renderAdminSegments(); break;
    case "data-quality": renderAdminDataQuality(); void inventoryCaptionProgress(); break;
    case "community": void window.renderCommunityAdmin?.(api,state.lang); break;
    case "integrations": renderAdminIntegrations(); break;
    case "analytics": renderAdminAnalytics(); break;
    case "visitor-leads": renderVisitorLeads(); break;
    case "copilot": renderCopilotContext(); renderCopilotFeedbackSummary(); break;
    case "pdf": populatePdfOptions(); renderDocuments(); break;
    case "marketing":
      populatePropertyPicker("#instagramPropertySearch", "#instagramPropertySuggestions", "#instagramPropertySelect", "#instagramPropertyMatches", "Selecciona una propiedad");
      populatePropertyPicker("#marketingPropertySearch", "#marketingPropertySuggestions", "#marketingPropertySelect", "#marketingPropertyMatches", "Selecciona una propiedad");
      renderMarketing(); renderMarketingSelectionPreviews(); break;
    case "mailing":
      populatePropertyPicker("#campaignPropertySearch", "#campaignPropertySuggestions", "#campaignPropertySelect", "#campaignPropertyMatches", "Sin propiedad");
      renderMarketing(); break;
    case "blog": renderAdminBlogPosts(); break;
    case "files": renderMediaLibrary(); break;
    case "roles": renderInternalUsers(); break;
    case "settings":
      if ($("#settingsForm")?.dataset.edited !== "true") renderSettingsFields();
      renderSystemHealth(); renderAdminActivity(); break;
  }
  updateAdminShell();
}

function openAdminInventoryMap(section, navigation) {
  const external = section === "external-property-map";
  const user = state.session;
  const active = () => navigation === adminNavigation && state.adminSection === section &&
    state.session?.id === user.id && state.session.role === "admin" && panelSectionAllowed(section);
  if (!active()) return;
  window.PccAdminMap.mount($("#adminInventoryMap"), {
    section, user: user.id, en: state.lang === "en", active, engine: window.PccCatalogMap, escape: escapeHtml,
    developmentId: developmentRecordId, statusLabel: external ? externalPropertyStatusLabel : propertyStatusLabel,
    editable: canManageListings(),
    load: async () => {
      if (external) return (await api("/api/admin/external-properties/map", { retry: false })).points;
      if (!await readAdminResource("properties", undefined, true)) throw new Error("Inventory unavailable");
      return state.properties;
    },
    edit: async (id, missing) => {
      if (!active() || !canManageListings()) return;
      try {
        if (external) {
          const data = await api(`/api/admin/external-properties/map?editId=${encodeURIComponent(id)}`, { retry: false });
          if (!active() || data.property?.id !== id) return;
          editExternalProperty(id, data.property);
        } else editListing(id);
        if (missing) {
          const form = $(external ? "#externalPropertyForm" : "#listingForm");
          const details = form.querySelector("[data-map-picker]")?.closest("details");
          if (details && formField(form, "id").value === id) {
            details.open = true;
            details.querySelector("summary")?.focus({ preventScroll:true });
            details.scrollIntoView({block:"start",behavior:"instant"});
          }
        }
      } catch (error) { showToast(error.message, "error"); }
    },
  });
}

async function loadActiveAdminSection(section) {
  const navigation = ++adminNavigation;
  const userId = state.session?.id;
  if (globalThis.PccAdminMap?.isMap(section)) return openAdminInventoryMap(section, navigation);
  await loadAdminResources(adminSectionResources[section] || [], section);
  if (navigation !== adminNavigation || section !== state.adminSection || state.session?.id !== userId || state.session?.role !== "admin") return;
  renderActiveAdminSection(section);
  refreshIcons();
}

async function renderPanel() {
  if (!state.session) return;
  const isAdmin = state.session.role === "admin";
  $("#panelRoleBadge").textContent = isAdmin ? t("adminRole") : t("sellerRole");
  $("#panelTitle").textContent = isAdmin ? t("adminPanelTitle") : t("sellerPanelTitle");
  $("#panelSubtitle").textContent = isAdmin ? t("adminPanelSubtitle") : t("sellerPanelSubtitle");
  $("#adminPanel").hidden = !isAdmin;
  $("#sellerPanel").hidden = isAdmin;
  $("#adminNotificationButton").hidden = !isAdmin || !panelAllows("notifications");
  $("#sellerNotificationButton").hidden = isAdmin;
  document.body.classList.toggle("admin-session", isAdmin);
  if (isAdmin) {
    updateAdminShell();
  }
  translatePanelStaticCopy();
  refreshIcons();
  if (isAdmin) {
    adminResourceReads.clear();
    const section = state.adminSection || "dashboard";
    await loadActiveAdminSection(section);
  } else {
    await loadPanelData();
    refreshLocationSelects();
    await prepareSellerForm();
    renderSellerRequests();
    renderSellerServiceRequests();
    renderSellerNotifications();
    renderSellerFavorites();
    renderSellerSavedSearches();
    renderSellerAlertCapabilities();
    renderSellerTours();
    setSellerSection(state.sellerSection || "sale");
  }
  if (!isAdmin) bindMapPickers();
  translatePanelStaticCopy();
  const panelLanguageLabel = $("#panelLanguageToggle span");
  if (panelLanguageLabel) panelLanguageLabel.textContent = state.lang === "es" ? "English" : "Español";
  refreshIcons();
}

function currentScopedLibraryScope() {
  return state.adminSection === "development-files" ? "development" : "property";
}

function scopedLibraryEntities(scope = currentScopedLibraryScope()) {
  const section = scope === "development" ? "developments" : "properties";
  return state.properties
    .filter((property) => property.publicationSection === section)
    .sort((a, b) => String(a.titleEs || "").localeCompare(String(b.titleEs || ""), "es"));
}

function configureScopedLibrary(section = state.adminSection) {
  const scope = section === "development-files" ? "development" : "property";
  if (state.scopedLibrary.scope !== scope) state.scopedLibrary.folderId = "all";
  state.scopedLibrary.scope = scope;
  const developmentMode = scope === "development";
  const english = state.lang === "en";
  if ($("#scopedLibraryEyebrow")) $("#scopedLibraryEyebrow").textContent = developmentMode ? english ? "DEVELOPMENTS" : "DESARROLLOS" : english ? "LISTINGS" : "PUBLICACIONES";
  if ($("#scopedLibraryTitle")) $("#scopedLibraryTitle").textContent = developmentMode ? english ? "Development files" : "Archivos de desarrollos" : english ? "Property files" : "Archivos de propiedades";
  if ($("#scopedEntityLabel")) $("#scopedEntityLabel").textContent = developmentMode ? english ? "Link to development" : "Asociar a desarrollo" : english ? "Link to property" : "Asociar a propiedad";
  renderScopedMediaLibrary();
}

function renderScopedMediaLibrary() {
  const library = $("#adminScopedFiles");
  const folderList = $("#scopedFolderList");
  const folderSelect = $("#scopedUploadFolder");
  const entitySelect = $("#scopedRelatedEntity");
  if (!library || !folderList || !folderSelect || !entitySelect) return;
  const scope = currentScopedLibraryScope();
  state.scopedLibrary.scope = scope;
  const folders = state.fileFolders.filter((folder) => folder.libraryScope === scope);
  const scopedFiles = state.files.filter((file) => file.libraryScope === scope);
  const english = state.lang === "en";
  const selectedFolder = state.scopedLibrary.folderId || "all";
  const folderButton = (id, icon, label, count) => `
    <div class="folder-strip-item ${selectedFolder === id ? "active" : ""}">
      <button type="button" data-library-folder="${escapeHtml(id)}"><i data-lucide="${icon}"></i><span>${escapeHtml(label)}</span><b>${count}</b></button>
    </div>`;
  folderList.innerHTML = [
    folderButton("all", "folders", english ? "All" : "Todos", scopedFiles.length),
    folderButton("root", "folder", english ? "Unfiled" : "Sin carpeta", scopedFiles.filter((file) => !file.folderId).length),
    ...folders.map((folder) => `
      <div class="folder-strip-item ${selectedFolder === folder.id ? "active" : ""}">
        <button type="button" data-library-folder="${escapeHtml(folder.id)}"><i data-lucide="folder"></i><span>${escapeHtml(folder.name)}</span><b>${folder.fileCount}</b></button>
        <div class="folder-actions">
          <button type="button" data-rename-media-folder="${escapeHtml(folder.id)}" title="Renombrar carpeta" aria-label="Renombrar ${escapeHtml(folder.name)}"><i data-lucide="pencil"></i></button>
          <button type="button" data-delete-media-folder="${escapeHtml(folder.id)}" title="Eliminar carpeta" aria-label="Eliminar ${escapeHtml(folder.name)}"><i data-lucide="trash-2"></i></button>
        </div>
      </div>`),
  ].join("");
  const currentUploadFolder = folderSelect.value;
  folderSelect.innerHTML = `<option value="">${english ? "Unfiled" : "Sin carpeta"}</option>${folders.map((folder) => `<option value="${escapeHtml(folder.id)}">${escapeHtml(folder.name)}</option>`).join("")}`;
  if (folders.some((folder) => folder.id === currentUploadFolder)) folderSelect.value = currentUploadFolder;
  const currentEntity = entitySelect.value;
  const entities = scopedLibraryEntities(scope);
  entitySelect.innerHTML = `<option value="">${english ? "No link" : "Sin asociación"}</option>${entities.map((property) => `<option value="${escapeHtml(property.id)}">${escapeHtml(property.mls ? `MLS# ${property.mls} · ` : "")}${escapeHtml((english ? property.titleEn : property.titleEs) || property.titleEs || (english ? "Untitled" : "Sin título"))}</option>`).join("")}`;
  if (entities.some((property) => property.id === currentEntity)) entitySelect.value = currentEntity;
  const search = String($("#scopedMediaSearch")?.value || "").trim().toLowerCase();
  const type = $("#scopedMediaTypeFilter")?.value || "";
  const visibleFiles = scopedFiles.filter((file) => {
    const entity = state.properties.find((property) => property.id === file.relatedEntityId);
    const haystack = `${file.name} ${file.category} ${entity?.titleEs || ""} ${entity?.mls || ""}`.toLowerCase();
    const inFolder = selectedFolder === "all" || (selectedFolder === "root" ? !file.folderId : file.folderId === selectedFolder);
    const matchesType = !type
      || (type === "image" && file.mimeType.startsWith("image/"))
      || (type === "pdf" && file.mimeType === "application/pdf")
      || (type === "document" && !file.mimeType.startsWith("image/") && file.mimeType !== "application/pdf");
    return inFolder && matchesType && (!search || haystack.includes(search));
  });
  if ($("#scopedLibraryCount")) $("#scopedLibraryCount").textContent = english
    ? `${scopedFiles.length} file${scopedFiles.length === 1 ? "" : "s"}`
    : `${scopedFiles.length} archivo${scopedFiles.length === 1 ? "" : "s"}`;
  library.innerHTML = visibleFiles.length
    ? visibleFiles.map((file) => {
        const entity = state.properties.find((property) => property.id === file.relatedEntityId);
        const icon = file.mimeType === "application/pdf" ? "file-text" : "file";
        return `
          <article class="media-card scoped-media-card">
            <div class="media-card-preview">
              ${file.mimeType.startsWith("image/") ? `<img src="/api/admin/files/${encodeURIComponent(file.id)}/download?inline=1" alt="${escapeHtml(file.name)}" loading="lazy" />` : `<i data-lucide="${icon}"></i>`}
            </div>
            <div class="media-card-body">
              <strong title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</strong>
              <span>${escapeHtml(Math.max(1, Math.round(file.sizeBytes / 1024)))} KB · ${escapeHtml(formatDate(file.createdAt))}</span>
              <span title="${escapeHtml(entity?.titleEs || (english ? "No link" : "Sin asociación"))}">${escapeHtml(entity ? `${entity.mls ? `MLS# ${entity.mls} · ` : ""}${(english ? entity.titleEn : entity.titleEs) || entity.titleEs}` : english ? "No link" : "Sin asociación")}</span>
              <label class="media-folder-select"><span>${english ? "Folder" : "Carpeta"}</span><select data-move-library-file="${escapeHtml(file.id)}"><option value="">${english ? "Unfiled" : "Sin carpeta"}</option>${folders.map((folder) => `<option value="${escapeHtml(folder.id)}" ${file.folderId === folder.id ? "selected" : ""}>${escapeHtml(folder.name)}</option>`).join("")}</select></label>
              <div class="item-actions">
                <a class="mini-button" href="/api/admin/files/${encodeURIComponent(file.id)}/download?inline=1" target="_blank" rel="noopener">${english ? "Open" : "Abrir"}</a>
                <a class="mini-button" href="/api/admin/files/${encodeURIComponent(file.id)}/download">${english ? "Download" : "Descargar"}</a>
                <button class="mini-button danger" type="button" data-delete-media="${escapeHtml(file.id)}">${english ? "Delete" : "Eliminar"}</button>
              </div>
            </div>
          </article>`;
      }).join("")
    : `<p class="empty-state">${english ? "There are no files in this view." : "No hay archivos en esta vista."}</p>`;
  refreshIcons();
}

function updateAuthNav() {
  if ($("#accountPasswordButton")) $("#accountPasswordButton").hidden = !state.session || state.session.id === "admin-prueba";
  const loginButton = $("#loginOpen");
  if (!loginButton) return;
  if (!state.session) {
    loginButton.textContent = t("navLogin");
    loginButton.setAttribute("href", state.lang === "en" ? "/en/?auth=login" : "/?auth=login");
    return;
  }
  loginButton.textContent = state.session.role === "admin" ? t("adminPanelShort") : t("sellerPanelShort");
  loginButton.setAttribute("href", "/panel");
}

function observePublicHeaderHeight() {
  const header = $("#mainHeader");
  if (!header) return;
  const update = () => {
    document.documentElement.style.setProperty("--public-header-height", `${header.offsetHeight}px`);
  };
  update();
  if (window.ResizeObserver) new ResizeObserver(update).observe(header);
  else window.addEventListener("resize", update, { passive: true });
}

function updateHeaderVisibility() {
  const header = $("#mainHeader");
  if (!header || document.body.classList.contains("panel-open")) return;
  if ($("#mainNav").classList.contains("open")) {
    header.classList.remove("is-hidden");
    return;
  }
  const current = window.scrollY || 0;
  const atTop = current < 24;
  const scrollingDown = current > lastScrollY;
  header.classList.toggle("is-sticky", !atTop);
  header.classList.toggle("is-hidden", window.innerWidth > 1180 && !atTop && scrollingDown && current > 220 && !$("#mainNav").classList.contains("open") && !$("#mainNav details[open]"));
  document.body.classList.toggle("at-top", atTop);
  lastScrollY = current;
}

const localizedRoutes = {
  "/": "/en/",
  "/propiedades": "/en/properties",
  "/propiedades/en-venta": "/en/properties/for-sale",
  "/propiedades/cancun-city": "/en/properties/cancun-city",
  "/propiedades/fuera-de-cancun": "/en/properties/outside-cancun",
  "/propiedades/destacadas-cancun": "/en/properties/featured-cancun",
  "/propiedades/casas-cancun": "/en/properties/homes-cancun",
  "/propiedades/departamentos-cancun": "/en/properties/condos-cancun",
  "/propiedades/comerciales-cancun": "/en/properties/commercial-cancun",
  "/propiedades/desarrollos-cancun": "/en/properties/developments-cancun",
  "/preventas-cancun": "/en/cancun-presales",
  "/propiedades-en-renta-cancun": "/en/cancun-rentals",
  "/propiedades/puerto-cancun": "/en/properties/puerto-cancun",
  "/propiedades/puerto-cancun/casas": "/en/properties/puerto-cancun/homes",
  "/propiedades/puerto-cancun/departamentos": "/en/properties/puerto-cancun/condos",
  "/propiedades/terrenos-cancun": "/en/properties/land-cancun",
  "/propiedades/zona-hotelera": "/en/properties/hotel-zone",
  "/propiedades/cancun-centro": "/en/properties/downtown-cancun",
  "/propiedades/playa-mujeres": "/en/properties/playa-mujeres",
  "/propiedades/isla-mujeres": "/en/properties/isla-mujeres",
  "/propiedades/riviera-maya": "/en/properties/riviera-maya",
  "/zonas-cancun": "/en/cancun-areas",
  "/comprar-casa-cancun": "/en/buy-property-cancun",
  "/nosotros": "/en/about",
  "/contacto": "/en/contact",
  "/vender-casa-cancun": "/en/sell-property-cancun",
  "/valuacion-inmobiliaria-cancun": "/en/property-valuation-cancun",
  "/revisar-precio-propiedad": "/en/review-property-price",
  "/faq-inmobiliario-cancun": "/en/cancun-real-estate-faq",
  "/calculadora-hipotecaria": "/en/mortgage-calculator",
  "/blog": "/en/blog",
  "/busquedas-clientes": "/en/client-requirements",
  "/inversiones-inmobiliarias-cancun": "/en/invest-in-cancun-real-estate",
  "/opiniones": "/en/client-reviews",
  "/galeria": "/en/gallery",
};

function localizedRoute(pathname, lang = state.lang) {
  const source = String(pathname || "");
  const split = source.search(/[?#]/);
  const path = split < 0 ? source : source.slice(0, split);
  const suffix = split < 0 ? "" : source.slice(split);
  if (lang === "en") return `${localizedRoutes[path] || path}${suffix}`;
  const spanish = Object.entries(localizedRoutes).find(([, english]) => english === path)?.[0];
  return `${spanish || path}${suffix}`;
}

function updateLocalizedLinks() {
  $$("a[href^='/']").forEach((link) => {
    const original = link.dataset.routeBase || link.getAttribute("href");
    link.dataset.routeBase = localizedRoute(original, "es");
    link.href = localizedRoute(link.dataset.routeBase, state.lang);
  });
}

function applyTranslations({ renderPanelContent = true } = {}) {
  document.documentElement.lang = state.lang;
  document.body.dataset.lang = state.lang;
  $$("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });
  $$("[data-i18n-placeholder]").forEach((element) => {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  });
  $$("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  $("#languageToggle").textContent = state.lang === "es" ? "English" : "Español";
  const panelLanguageLabel = $("#panelLanguageToggle span");
  if (panelLanguageLabel) panelLanguageLabel.textContent = state.lang === "es" ? "English" : "Español";
  $$('[data-password-visibility]').forEach(updatePasswordVisibilityButton);
  updateLocalizedLinks();
  if ($("#sellNavLink")) $("#sellNavLink").href = state.lang === "en" ? "/en/sell-property-cancun" : "/vender-casa-cancun";
  if ($("#sellCtaButton")) $("#sellCtaButton").href = state.lang === "en" ? "/en/sell-property-cancun" : "/vender-casa-cancun";
  $$('[data-valuation-option]').forEach((link) => {
    link.href = (state.lang === "en" ? "/en/property-valuation-cancun" : "/valuacion-inmobiliaria-cancun") + "#valuation-form";
  });
  renderReleaseInfo();
  renderCurrencyExchange();
  const privatePage = document.body.dataset.page === "panel";
  if (!privatePage) {
    refreshLocationSelects();
    bindMapPickers();
    renderProperties();
  }
  updateAuthNav();
  if (state.detailPropertyId) {
    const property = state.properties.find((item) => item.id === state.detailPropertyId);
    if (property) renderPropertyDetail(property);
  }
  if (renderPanelContent && $("#panelView") && !$("#panelView").hidden) {
    void renderPanel();
  }
  translatePanelStaticCopy();
  refreshIcons();
}

function toggleLanguage() {
  const nextLanguage = state.lang === "es" ? "en" : "es";
  localStorage.setItem(keys.lang, nextLanguage);
  document.cookie = `pcc_lang=${nextLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
  if (window.location.pathname === "/panel" || ($("#panelView") && !$("#panelView").hidden)) {
    state.lang = nextLanguage;
    applyTranslations();
    preparePersonalDataForms();
    return;
  }
  const alternate = String(document.body.dataset.alternateUrl || "").trim();
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const target = new URL(alternate || localizedRoute(currentPath, nextLanguage), window.location.origin);
  if (window.location.search) target.search = window.location.search;
  target.hash = window.location.hash;
  window.location.assign(target.pathname + target.search + target.hash);
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
    return;
  }
  $$("i[data-lucide]").forEach((element) => {
    const icon = fallbackIcons[element.dataset.lucide];
    if (!icon || element.dataset.rendered === "true") return;
    element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`;
    element.dataset.rendered = "true";
  });
}

let authReturnFocus = null;

function containDialogFocus(event, dialog) {
  if (event.key !== "Tab") return;
  const controls = [...dialog.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex="0"]')]
    .filter(element => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
  const first = controls[0];
  const last = controls.at(-1);
  if (first && event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (last && !event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}
function openAuth(tab = "login", fromSeller = false) {
  const back = $("#authModal [data-back-seller-options]");
  if (back) back.hidden = !fromSeller;
  delete $("#authModal").dataset.guestDraft;
  rememberSellerContext();
  authReturnFocus = $("#mainNav").classList.contains("open") ? $("#menuToggle") : document.activeElement;
  closeMobileNav();
  $("#authModal").hidden = false;
  $("#authModal .auth-modal").scrollTop = 0;
  document.body.classList.add("modal-open");
  switchAuthTab(tab);
  $("#authClose").focus({ preventScroll: true });
  if (state.platform?.databaseStatus && state.platform.databaseReady !== true) {
    setFormMessage(tab === "register" ? $("#registerMessage") : $("#loginMessage"), t("loginUnavailable"), true);
  }
  void initializeGoogleAuth().catch(() => {
    setFormMessage($("#googleAuthMessage"), t("googleLoginUnavailable"), true);
  });
}

function closeAuth() {
  $("#authModal").hidden = true;
  document.body.classList.remove("modal-open");
  $("#loginMessage").textContent = "";
  $("#registerMessage").textContent = "";
  $("#googleAuthMessage").textContent = "";
  $("#passwordUpdateMessage").textContent = "";
  $("#loginMessage").classList.remove("error");
  $("#registerMessage").classList.remove("error");
  $("#googleAuthMessage").classList.remove("error");
  $("#passwordUpdateMessage").classList.remove("error");
  if (authReturnFocus?.getClientRects().length) authReturnFocus.focus({ preventScroll: true });
  authReturnFocus = null;
}

function switchAuthTab(tab) {
  if (tab === "passwordUpdate") {
    const username = $("#passwordUpdateForm").username;
    username.readOnly = Boolean(state.session);
    if (state.session) username.value = state.session.email;
  }
  $$("[data-auth-tab]").forEach((button) => {
    button.classList.toggle("active", button.dataset.authTab === tab);
  });
  $$(".auth-form").forEach((form) => {
    form.classList.toggle("active", form.id === `${tab}Form`);
  });
  const googleBox = $("#googleAuthBox");
  if (googleBox && state.config.googleClientId) googleBox.hidden = tab !== "login";
}

async function handleGoogleCredential(response) {
  const message = $("#googleAuthMessage");
  const previousUser = state.session;
  setFormMessage(message, "");
  try {
    const data = await api("/api/auth/google", {
      method: "POST",
      body: { credential: response.credential },
    });
    state.session = data.user;
    state.csrfToken = data.csrfToken || state.csrfToken;
    closeAuth();
    updateAuthNav();
    if (previousUser?.id === data.user.id && previousUser?.internalRole === data.user.internalRole && previousUser?.role === data.user.role && $("#panelView") && !$("#panelView").hidden) {
      showToast("Sesión renovada. Puedes continuar donde estabas.");
      return;
    }
    window.location.assign(sellerPanelUrl(data.user));
  } catch (error) {
    setFormMessage(message, t("googleLoginError"), true);
  }
}

async function initializeGoogleAuth() {
  const box = $("#googleAuthBox");
  const button = $("#googleSignInButton");
  if (!box || !button) return;
  if (!state.config.googleClientId) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  if (state.googleReady) return;
  await scriptOnce("https://accounts.google.com/gsi/client", "googleIdentityScript");
  if (!window.google?.accounts?.id) return;
  window.google.accounts.id.initialize({
    client_id: state.config.googleClientId,
    callback: handleGoogleCredential,
  });
  window.google.accounts.id.renderButton(button, {
    theme: "outline",
    size: "large",
    width: Math.min(360, button.clientWidth || 320),
    text: "continue_with",
  });
  state.googleReady = true;
}

async function showPanel() {
  if (!$("#panelView")) {
    window.location.assign(sellerPanelUrl());
    return;
  }
  $("#siteShell").hidden = true;
  $("#panelView").hidden = false;
  document.body.classList.add("panel-open");
  if (window.innerWidth <= 980) state.sidebarCollapsed = true;
  await renderPanel();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function hidePanel() {
  if (!$("#panelView")) {
    window.location.assign("/");
    return;
  }
  const listingForm = $("#listingForm");
  if (listingForm?.dataset.saving === "true") {
    showToast("Espera a que termine de guardarse la publicación.");
    return;
  }
  if (listingForm?.dataset.dirty === "true") saveListingDraft();
  if (document.body.dataset.page === "panel") {
    window.location.assign("/");
    return;
  }
  $("#panelView").hidden = true;
  $("#siteShell").hidden = false;
  document.body.classList.remove("panel-open");
  updateAuthNav();
  window.scrollTo({ top: 0, behavior: "auto" });
  updateHeaderVisibility();
}

function setFormMessage(element, text, error = false) {
  if (!element) return;
  element.classList.toggle("error", error);
  element.setAttribute("role", error ? "alert" : "status");
  element.setAttribute("aria-live", error ? "assertive" : "polite");
  element.textContent = text;
}

function installImageFallbacks() {
  const applyFallback = (image) => {
    if (image instanceof HTMLImageElement && image.dataset.photoAlternatives) {
      if (image.dataset.photoRetry || image.naturalWidth > 0) return;
      const remaining = safeParseImages(image.dataset.photoAlternatives);
      const next = remaining.shift();
      if (next) {
        const failed = image.getAttribute("src");
        image.dataset.photoRetry = "1";
        image.removeAttribute("srcset");
        image.removeAttribute("onerror");
        window.setTimeout(() => {
          delete image.dataset.photoRetry;
          if (image.getAttribute("src") !== failed || image.naturalWidth > 0) return;
          image.dataset.photoAlternatives = remaining.length ? JSON.stringify(remaining) : "";
          image.src = next;
        }, 220);
        return;
      }
    }
    if (image instanceof HTMLImageElement && image.matches('[data-presale-cover]')) {
      image.hidden = true;
      return;
    }
    if (image instanceof HTMLImageElement && (image.matches('[data-home-cover]') || image.matches('[data-location-cover]'))) {
      image.hidden = true;
      image.closest('.zone-card, .type-tile, .presale-feature')?.classList.remove('has-home-cover');
      return;
    }
    if (!(image instanceof HTMLImageElement) || image.matches('.leaflet-tile') || image.dataset.fallbackApplied === "true") return;
    if (!/^https?:\/\//i.test(image.currentSrc || image.src)) return;
    image.dataset.fallbackApplied = "true";
    image.removeAttribute("srcset");
    if (image.closest(".seo-property-image")) {
      const notice = document.createElement("span");
      notice.className = "catalog-no-photo";
      notice.textContent = document.documentElement.lang.startsWith("en") ? "Photo unavailable" : "Fotografía no disponible";
      image.replaceWith(notice);
      return;
    }
    if (image.alt) image.alt = document.documentElement.lang.startsWith("en") ? "Photo unavailable" : "Fotografía no disponible";
    image.src = fallbackImage;
  };
  document.addEventListener("error", (event) => applyFallback(event.target), true);
  // Eager images may fail before the deferred application script is ready.
  document.querySelectorAll("img").forEach((image) => {
    if (image.complete && image.naturalWidth === 0 && image.getAttribute("src")) applyFallback(image);
  });
}

async function loginSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#loginMessage");
  const button = form.querySelector('button[type="submit"]');
  const previousUser = state.session;
  setFormMessage(message, "");
  try {
    setButtonLoading(button, true, state.lang === "en" ? "Signing in..." : "Iniciando sesión...");
    const data = await api("/api/auth/login", {
      method: "POST",
      body: {
        username: form.username.value.trim(),
        password: form.password.value,
      },
    });
    state.session = data.user;
    state.csrfToken = data.csrfToken || state.csrfToken;
    closeAuth();
    updateAuthNav();
    if (previousUser?.id === data.user.id && previousUser?.internalRole === data.user.internalRole && previousUser?.role === data.user.role && $("#panelView") && !$("#panelView").hidden) {
      showToast("Sesión renovada. Puedes continuar donde estabas.");
      return;
    }
    window.location.assign(sellerPanelUrl(data.user));
  } catch (error) {
    if (error.code === "DATABASE_UNAVAILABLE") {
      setFormMessage(message, t("loginUnavailable"), true);
      return;
    }
    if (error.code === "EMAIL_NOT_VERIFIED") {
      setFormMessage(message, state.lang === "en"
        ? "Confirm your email before signing in. Check the verification message we sent you."
        : "Confirma tu correo antes de iniciar sesión. Revisa el mensaje de verificación que te enviamos.", true);
      return;
    }
    setFormMessage(message, error.status === 429 ? error.message : t("loginError"), true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function registerSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#registerMessage");
  const button = form.querySelector('button[type="submit"]');
  setFormMessage(message, "");
  try {
    setButtonLoading(button, true, state.lang === "en" ? "Creating account..." : "Creando cuenta...");
    const data = await api("/api/auth/register", {
      method: "POST",
      body: {
        firstName: form.firstName.value.trim(),
        lastName: form.lastName.value.trim(),
        email: form.email.value.trim(),
        phone: `${form.countryCode.value}${form.phone.value}`.replace(/[^\d+]/g, ""),
        preferredContact: form.preferredContact.value,
        password: form.password.value,
        confirmPassword: form.confirmPassword.value,
        consent: form.consent?.checked === true,
      },
    });
    const accountMessage = data.verificationRequired
      ? data.emailDeliveryPending
        ? state.lang === "en"
          ? "Account saved. Verification email delivery is pending; the team can resend it without losing your data."
          : "Cuenta guardada. El correo de verificación está pendiente; el equipo puede reenviarlo sin perder tus datos."
        : state.lang === "en"
          ? "Account created. Check your email to confirm it before signing in."
          : "Cuenta creada. Revisa tu correo y confírmalo antes de iniciar sesión."
      : state.lang === "en"
        ? "Account created. You can sign in now."
        : "Cuenta creada. Ya puedes iniciar sesión.";
    setFormMessage(message, accountMessage);
    form.reset();
    form.countryCode.value = "+52";
  } catch (error) {
    const text = error.code === "DATABASE_UNAVAILABLE"
      ? t("loginUnavailable")
      : error.status === 409
        ? t("accountExists")
        : error.message;
    setFormMessage(message, text, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function forgotPasswordSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#forgotMessage");
  const button = form.querySelector('button[type="submit"]');
  setFormMessage(message, "");
  try {
    setButtonLoading(button, true, state.lang === "en" ? "Sending..." : "Enviando...");
    const data = await api("/api/auth/forgot-password", { method: "POST", body: { email: form.email.value.trim() } });
    setFormMessage(message, data.message || (state.lang === "en" ? "Check your email." : "Revisa tu correo."));
  } catch (error) {
    setFormMessage(message, error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function resetPasswordSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#resetPasswordMessage");
  setFormMessage(message, "");
  try {
    await api("/api/auth/reset-password", {
      method: "POST",
      body: { token: form.token.value, password: form.password.value, confirmPassword: form.confirmPassword.value },
    });
    window.history.replaceState({}, "", window.location.pathname);
    switchAuthTab("login");
    setFormMessage($("#loginMessage"), state.lang === "en" ? "Password updated. You can now sign in." : "Contraseña actualizada. Ya puedes iniciar sesión.");
  } catch (error) {
    setFormMessage(message, error.message, true);
  }
}

function initializePasswordStrengthMeters() {
  $$("[data-password-meter]").forEach((meter) => {
    const input = meter.closest("label")?.querySelector('input[type="password"]');
    if (!input) return;
    const update = () => {
      const value = input.value;
      meter.value = [
        value.length >= 12,
        /[A-Z]/.test(value) && /[a-z]/.test(value),
        /\d/.test(value),
        /[^A-Za-z0-9]/.test(value),
      ].filter(Boolean).length;
    };
    input.addEventListener("input", update);
    update();
  });
}

function updatePasswordVisibilityButton(button) {
  const input = button.closest(".password-input-wrap")?.querySelector("input");
  if (!input) return;
  const visible = input.type === "text";
  const label = t(visible ? "hidePassword" : "showPassword");
  button.setAttribute("aria-label", label);
  button.setAttribute("title", label);
  button.setAttribute("aria-pressed", String(visible));
  button.innerHTML = `<i data-lucide="${visible ? "eye-off" : "eye"}"></i>`;
}

function installPasswordVisibilityToggles() {
  $$('input[type="password"]').forEach((input) => {
    if (input.dataset.passwordVisibilityReady === "true") return;
    input.dataset.passwordVisibilityReady = "true";
    const wrapper = document.createElement("span");
    wrapper.className = "password-input-wrap";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.append(input);
    const button = document.createElement("button");
    button.className = "password-visibility-button";
    button.type = "button";
    button.dataset.passwordVisibility = "true";
    button.addEventListener("click", () => {
      input.type = input.type === "password" ? "text" : "password";
      updatePasswordVisibilityButton(button);
      refreshIcons();
      input.focus({ preventScroll: true });
    });
    wrapper.append(button);
    updatePasswordVisibilityButton(button);
  });
  refreshIcons();
}

async function passwordUpdateSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#passwordUpdateMessage");
  setFormMessage(message, "");
  try {
    const result = await api("/api/auth/update-password", {
      method: "POST",
      body: {
        username: form.username.value.trim(),
        currentPassword: form.currentPassword.value,
        newPassword: form.newPassword.value,
        confirmNewPassword: form.confirmNewPassword.value,
      },
    });
    if (result.csrfToken) state.csrfToken = result.csrfToken;
    const username = form.username.value.trim();
    form.reset();
    if (state.session) {
      state.session.mustUpdatePassword = false;
      closeAuth();
      updateAuthNav();
      showToast(state.lang === "en" ? "Password updated." : "Contraseña actualizada.");
      return;
    }
    switchAuthTab("login");
    $("#loginForm").username.value = username;
    $("#loginForm").password.value = "";
    setFormMessage($("#loginMessage"), t("passwordUpdated"));
  } catch (error) {
    const text = error.code === "ADMIN_PASSWORD_ENV_MANAGED" ? t("adminPasswordManaged") : error.message;
    setFormMessage(message, text, true);
  }
}

async function sellerRequestSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (event.submitter !== $("#sellerRequestSubmitButton")) return;
  if (!formImagesReady(form, $("#sellerFormMessage"))) return;
  if (form.dataset.saving === "true") return;
  const message = $("#sellerFormMessage");
  const button = form.querySelector('[type="submit"]');
  const idempotencyKey = form.dataset.idempotencyKey || globalThis.crypto?.randomUUID?.() || `seller-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  form.dataset.idempotencyKey = idempotencyKey;
  form.dataset.saving = "true";
  form.dataset.persistentMediaDirty = "true";
  saveSellerDraft();
  setFormMessage(message, "");
  setButtonLoading(button, true, "Enviando solicitud...");
  setFormMessage(message, "Guardando la información de forma segura...");
  const slowTimer = window.setTimeout(() => {
    setFormMessage(message, "La conexión está tardando más de lo normal. Tu borrador permanece guardado; no vuelvas a enviar.");
  }, 12000);
  try {
    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.imageFile;
    Object.assign(payload, await getFormImagePayload(form));
    await api("/api/seller/requests", {
      method: "POST",
      body: payload,
      headers: { "Idempotency-Key": idempotencyKey },
      timeoutMs: 60000,
    });
    state.sellerIntentContext = null;
    try { sessionStorage.removeItem("pcc.seller-context.v1"); } catch { /* Storage may be unavailable. */ }
    const cleanUrl = new URL(window.location.href);
    if (cleanUrl.searchParams.get("intent") === "sell") {
      ["intent", "location", "zone", "type"].forEach((key) => cleanUrl.searchParams.delete(key));
      window.history.replaceState(window.history.state, "", `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`);
    }
    clearSellerDraft();
    form.reset();
    form.dataset.currentImages = "[]";
    refreshLocationSelects();
    resetMapPickerForForm(form);
    updateSellerImagePreview([]);
    await renderPanel();
    setFormMessage($("#sellerFormMessage"), t("requestSent"));
  } catch (error) {
    setFormMessage(message, `${error.message} Tu borrador sigue guardado para reintentar.`, true);
  } finally {
    window.clearTimeout(slowTimer);
    form.dataset.saving = "false";
    setButtonLoading(button, false);
  }
}

async function leadFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.saving === "true" || !form.reportValidity()) return;
  const message = form.querySelector("[data-lead-message]") || form.querySelector(".form-message");
  const button = form.querySelector('button[type="submit"]');
  if (message) setFormMessage(message, "");
  const payload = Object.fromEntries(new FormData(form).entries());
  if (payload.contactChannel === "email") { delete payload.phone; delete payload.whatsapp; delete payload.country; }
  else if (payload.contactChannel === "whatsapp") delete payload.email;
  if (form.hasAttribute?.("data-whatsapp-inquiry")) {
    if (payload.website) return;
    const service = payload.leadType === "validar-precio" ? "price-review" : "valuation";
    const url = window.PccInquiry?.whatsappUrl({ ...payload, service, lang: state.lang,
      sourcePath: `${window.location.pathname}${window.location.search}${window.location.hash || ""}` });
    if (!url) {
      if (message) setFormMessage(message, state.lang === "en" ? "WhatsApp is not ready. Please try again." : "No se pudo preparar WhatsApp. Vuelve a intentarlo.", true);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    if (message) {
      setFormMessage(message, state.lang === "en" ? "Send the prepared message in WhatsApp to complete your inquiry." : "Envía el mensaje preparado en WhatsApp para completar tu consulta.");
      const link = document.createElement("a");
      link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
      link.className = "primary-button inquiry-saved-link";
      link.textContent = state.lang === "en" ? "Open WhatsApp" : "Abrir WhatsApp";
      message.append(document.createElement("br"), link);
      message.focus?.({ preventScroll: true });
    }
    return;
  }
  try {
    form.dataset.saving = "true";
    setButtonLoading(button, true, state.lang === "en" ? "Sending..." : "Enviando...");
    const result = await api("/api/leads", {
      method: "POST",
      body: {
        ...payload,
        invitationVisit: window.PccInvitationVisit?.(),
        lang: state.lang,
        requestId: form.dataset.inquiryRequestId ||= crypto.randomUUID(),
        sourcePath: `${window.location.pathname}${window.location.search}${window.location.hash || ""}`,
      },
    });
    if (!result?.lead?.id) throw new Error(state.lang === "en" ? "We did not receive server confirmation. Your details are still here; please retry." : "No recibimos confirmación del servidor. Tus datos siguen aquí; vuelve a intentarlo.");
    form.reset();
    delete form.dataset.inquiryRequestId;
    if (form.elements.country) void window.PccInquiry?.populatePhone(form);
    if (form.elements.formStartedAt) form.elements.formStartedAt.value = String(Date.now());
    if (message) setFormMessage(message, t("leadSent"));
    if (message && result.action) window.PccInquiry?.offerAction(message, result.action);
    message?.focus?.({ preventScroll: true });
  } catch (error) {
    if (message) setFormMessage(message, error.message, true);
    else showToast(error.message, "error");
  } finally {
    form.dataset.saving = "false";
    setButtonLoading(button, false);
  }
}

function preparePersonalDataForms() {
  const english = state.lang === "en";
  $$("[data-lead-form]").forEach((form) => {
    const syncFields = () => {
      if (form.elements.contactChannel) {
        const email = form.elements.contactChannel.value === "email";
        const phoneFields = form.querySelector("[data-phone-fields]");
        const emailField = form.querySelector("[data-email-field]");
        if (phoneFields) phoneFields.hidden = email;
        if (emailField) emailField.hidden = !email;
        for (const name of ["phone", "country"]) if (form.elements[name]) { form.elements[name].disabled = email; form.elements[name].required = !email; }
        if (form.elements.email) { form.elements.email.disabled = !email; form.elements.email.required = email; }
      }
      const land = form.elements.propertyType?.value === "Terreno";
      for (const group of form.querySelectorAll("[data-valuation-building]")) {
        group.hidden = land;
        group.querySelectorAll("input, select, textarea").forEach(field => { field.disabled = land; });
      }
    };
    syncFields();
    if (form.dataset.leadFieldsBound !== "true") {
      form.addEventListener("change", syncFields);
      form.addEventListener("reset", () => queueMicrotask(syncFields));
      form.dataset.leadFieldsBound = "true";
    }
    if (!form.elements.website) {
      const honeypot = document.createElement("label");
      honeypot.className = "form-honeypot";
      honeypot.setAttribute("aria-hidden", "true");
      honeypot.innerHTML = `<span>Website</span><input name="website" tabindex="-1" autocomplete="off" />`;
      form.prepend(honeypot);
    }
    if (!form.elements.formStartedAt) {
      const started = document.createElement("input");
      started.type = "hidden";
      started.name = "formStartedAt";
      started.value = String(Date.now());
      form.prepend(started);
    }
  });
  $$("[data-lead-form], #registerForm, #sellerRequestForm, #sellerServiceForm").forEach((form) => {
    if (!form) return;
    if (form.hasAttribute("data-whatsapp-inquiry")) return;
    let consent = form.querySelector("[data-privacy-consent]");
    const checked = Boolean(consent?.querySelector('input[name="consent"]')?.checked);
    if (!consent) {
      consent = document.createElement("label");
      consent.className = "privacy-consent";
      consent.dataset.privacyConsent = "true";
      const submit = form.querySelector('button[type="submit"]');
      if (submit?.parentNode) submit.parentNode.insertBefore(consent, submit);
      else form.append(consent);
    }
    const lead = form.matches("[data-lead-form]");
    consent.innerHTML = `<input type="checkbox" name="consent" value="true" required ${checked ? "checked" : ""} /><span>${lead ? english ? "I agree to be contacted under the" : "Acepto que el equipo me contacte según el" : english ? "I have read and accept the" : "He leído y acepto el"} <a href="${english ? "/en/privacy-notice" : "/aviso-de-privacidad"}" target="_blank" rel="noopener">${english ? "privacy notice" : "aviso de privacidad"}</a> ${english ? "and the" : "y los"} <a href="${english ? "/en/terms" : "/terminos-y-condiciones"}" target="_blank" rel="noopener">${english ? "terms and conditions" : "términos y condiciones"}</a>.</span>`;
  });
}

function initializeCookiePreferences() {
  const banner = $("#cookieBanner");
  if (!banner) return;
  const stored = localStorage.getItem("pcc-cookie-consent");
  banner.hidden = Boolean(stored);
  banner.querySelectorAll("[data-cookie-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.cookieChoice === "all" ? "all" : "essential";
      localStorage.setItem("pcc-cookie-consent", choice);
      window.dispatchEvent(new CustomEvent("pcc-analytics-consent",{detail:choice}));
      banner.hidden = true;
      if (choice === "all") void trackPageVisit();
    });
  });
}

const brochureFieldLabels = {
  title: "Título",
  description: "Descripción",
  developer: "Desarrollador",
  type: "Tipo",
  zone: "Zona",
  address: "Dirección",
  amenities: "Amenidades",
  priceFrom: "Precio desde",
  currency: "Moneda",
  status: "Estado",
  estimatedDelivery: "Fecha estimada de entrega",
  units: "Unidades",
  additionalInformation: "Información adicional",
};

function brochureDisplayValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined || value === "") return "No encontrado";
  return String(value);
}

function renderBrochureReview(fields) {
  const review = $("#brochureReview");
  const list = $("#brochureFieldList");
  if (!review || !list) return;
  const entries = Object.entries(fields || {}).filter(([key]) => brochureFieldLabels[key]);
  list.innerHTML = entries.map(([key, detail]) => {
    const structured = detail && typeof detail === "object" && !Array.isArray(detail) && Object.hasOwn(detail, "value")
      ? detail
      : { value: detail, confidence: null, page: null };
    const hasValue = structured.value !== null && structured.value !== undefined && structured.value !== "" && (!Array.isArray(structured.value) || structured.value.length);
    const confidence = Number.isFinite(Number(structured.confidence)) ? `${Math.round(Number(structured.confidence) * 100)}%` : "No disponible";
    return `<label class="brochure-field-row ${hasValue ? "" : "is-empty"}">
      <input type="checkbox" data-brochure-field="${escapeHtml(key)}" ${hasValue ? "checked" : "disabled"} />
      <span><strong>${escapeHtml(brochureFieldLabels[key])}</strong><small>Confianza: ${escapeHtml(confidence)}${structured.page ? ` · página ${escapeHtml(structured.page)}` : ""}</small></span>
      <textarea rows="${key === "description" || key === "additionalInformation" ? 4 : 2}" data-brochure-value="${escapeHtml(key)}" ${hasValue ? "" : "disabled"}>${escapeHtml(brochureDisplayValue(structured.value))}</textarea>
    </label>`;
  }).join("");
  review.hidden = false;
}

async function analyzeBrochure() {
  const file = $("#brochureFile")?.files?.[0];
  const button = $("#analyzeBrochure");
  const message = $("#brochureMessage");
  if (!file || file.type !== "application/pdf" || file.size > 15 * 1024 * 1024) {
    setFormMessage(message, "Selecciona un PDF válido de máximo 15 MB.", true);
    return;
  }
  setButtonLoading(button, true, "Analizando…");
  setFormMessage(message, "Validando el PDF y extrayendo únicamente datos explícitos…");
  try {
    const content = await blobToDataUrl(file);
    const developmentPropertyId = listingFormRecordId();
    const data = await api("/api/admin/developments/brochures/analyze", {
      method: "POST",
      body: { fileName: file.name, content, developmentPropertyId },
      timeoutMs: 60000,
      retry: false,
    });
    state.brochureImport = { id: data.importId, fields: data.fields || {} };
    renderBrochureReview(data.fields || {});
    setFormMessage(message, `${data.cached ? "Extracción recuperada de caché" : "Análisis completado"}. Revisa los campos antes de aplicarlos. ${data.imageExtractionLimitation || ""}`);
    refreshIcons();
  } catch (error) {
    setFormMessage(message, error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function parseBrochureEditableValue(key, value) {
  if (key === "amenities") return value.split(",").map((item) => item.trim()).filter(Boolean);
  if (["priceFrom", "units"].includes(key)) return Number(String(value).replace(/[^0-9.]/g, "")) || null;
  return value.trim() || null;
}

async function applyBrochureFields() {
  const form = $("#listingForm");
  if (!form || !state.brochureImport?.id) return;
  const selected = {};
  $$("[data-brochure-field]:checked").forEach((checkbox) => {
    const key = checkbox.dataset.brochureField;
    const input = $(`[data-brochure-value="${CSS.escape(key)}"]`);
    selected[key] = parseBrochureEditableValue(key, input?.value || "");
  });
  const assign = (name, value) => {
    const field = formField(form, name);
    if (!field || value === null || value === undefined || value === "") return;
    field.value = Array.isArray(value) ? value.join(", ") : value;
  };
  assign("title", selected.title);
  assign("description", selected.description);
  assign("developer", selected.developer);
  assign("zone", selected.zone);
  assign("address", selected.address);
  assign("developmentAmenities", selected.amenities);
  assign("amenities", selected.amenities);
  assign("price", selected.priceFrom);
  assign("currency", selected.currency);
  assign("deliveryDate", selected.estimatedDelivery);
  assign("units", selected.units);
  assign("investmentHighlights", selected.additionalInformation);
  updateListingDescriptionCounter();
  updateMapPickerForForm(form);
  saveListingDraft();
  try {
    await api(`/api/admin/developments/brochures/${encodeURIComponent(state.brochureImport.id)}/review`, { method: "PATCH", body: { status: "applied", reviewData: selected } });
    setFormMessage($("#brochureMessage"), "Campos aplicados al formulario. Revisa la ficha y guarda manualmente el desarrollo.");
    showToast("Datos del brochure aplicados al borrador.");
  } catch (error) {
    setFormMessage($("#brochureMessage"), `Los campos están en el formulario, pero no se pudo registrar la revisión: ${error.message}`, true);
  }
}

async function rejectBrochureFields() {
  const importId = state.brochureImport?.id;
  if (importId) {
    await api(`/api/admin/developments/brochures/${encodeURIComponent(importId)}/review`, { method: "PATCH", body: { status: "rejected", reviewData: {} } }).catch(() => null);
  }
  state.brochureImport = null;
  $("#brochureReview").hidden = true;
  if ($("#brochureFile")) $("#brochureFile").value = "";
  setFormMessage($("#brochureMessage"), "Extracción descartada. No se modificó el formulario.");
}

function listingPhotoContext() {
  const form = $("#listingForm");
  return {
    slot: listingDraftSlot(form), generation: form.dataset.draftGeneration || "",
    imagesKey: form.dataset.currentImages || "[]", propertyId: listingFormRecordId(form),
    title: formField(form, "title").value, type: formField(form, "type").value,
    city: formField(form, "city")?.value || "", zone: formField(form, "zone")?.value || "",
    publicationSection: listingFormIsDevelopment(form) ? "developments" : "properties",
    expectedUpdatedAt: form.dataset.expectedUpdatedAt || "",
  };
}

function listingPhotoContextMatches(context) {
  return Boolean(context) && JSON.stringify(context) === JSON.stringify(listingPhotoContext());
}

function currentListingPhotoAnalysis() {
  return listingPhotoContextMatches(state.imageAnalysis?.context) ? state.imageAnalysis : null;
}

function updatePhotoKeywordSelection() {
  const options = $$("#listingPhotoKeywordOptions input[type='checkbox']");
  const count = options.filter((input) => input.checked).length;
  $("#applyPhotoKeywords").disabled = !count;
  $("#listingPhotoKeywordStatus").textContent = count + " de " + options.length + " seleccionadas";
}

function renderListingImageAnalysis(data) {
  const panel = $("#listingImageAnalysis");
  const summary = $("#listingImageAnalysisSummary");
  const images = safeParseImages($("#listingForm")?.dataset.currentImages);
  if (!panel || !summary) return;
  const items = Array.isArray(data?.items) ? data.items : [];
  summary.innerHTML = items.length ? '<div class="image-analysis-grid">' + items.map((item) => {
    const index = Number(item.index);
    const editable = item.visualAnalyzed && Boolean(item.suggestedAlt || item.suggestedAltEn);
    return '<article class="image-analysis-row ' + (item.duplicateOf != null ? "has-warning" : "") + '">' +
      '<img src="' + escapeHtml(images[index] || fallbackImage) + '" alt="Fotografía ' + (index + 1) + '" />' +
      '<div><strong>Foto ' + (index + 1) + ' · ' + escapeHtml(item.classification || "Sin clasificar") + '</strong>' +
      '<p><small>' + (item.width && item.height ? escapeHtml(item.width) + ' × ' + escapeHtml(item.height) + ' · ' : '') +
      (item.lowResolution ? 'Resolución baja · ' : '') + (item.duplicateOf != null ? 'Posible duplicado de la foto ' + (Number(item.duplicateOf) + 1) : 'Sin duplicados detectados') + '</small></p>' +
      (editable ? '<div class="photo-caption-review"><label><span>Descripción de imagen en español</span><textarea rows="3" maxlength="500" data-photo-caption-es="' + index + '">' + escapeHtml(item.suggestedAlt || "") +
      '</textarea></label><label><span>Descripción de imagen en inglés</span><textarea rows="3" maxlength="500" data-photo-caption-en="' + index + '">' + escapeHtml(item.suggestedAltEn || "") +
      '</textarea></label></div><button class="ghost-button" type="button" data-apply-photo-caption="' + index + '"><i data-lucide="check"></i> Aplicar descripción a esta foto</button>'
      : '<p>' + escapeHtml(item.unavailableReason || "Sin descripción visual disponible.") + '</p>') + '</div></article>';
  }).join("") + '</div>' : '<p class="empty-state">No hay fotografías analizables.</p>';
  const coverButton = $("#useRecommendedCover");
  coverButton.hidden = !Number.isInteger(data?.recommendedCoverIndex);
  $("#applySuggestedImageOrder").hidden = items.length < 2 || items.length !== images.length;
  coverButton.dataset.index = String(data?.recommendedCoverIndex ?? "");
  $("#applyAllPhotoCaptions").disabled = !items.some((item) => item.visualAnalyzed);
  panel.hidden = false;
  refreshIcons();
}

async function requestListingPhotoAnalysis(mode = "description", offset = 0) {
  const context = listingPhotoContext();
  const images = safeParseImages(context.imagesKey).slice(offset, offset + 10);
  const form = $("#listingForm");
  const research = mode === "description" && context.publicationSection === "developments" && $("#listingResearchEnabled").checked;
  if (!images.length && !research) throw new Error(state.lang==="en"?"Add photos to generate content.":"Agrega fotografías a la galería para generar contenido.");
  if (research && (!context.title.trim() || !(context.zone.trim() || context.city.trim()))) throw new Error(state.lang==="en"?"Enter the development name and its area or city.":"Indica el nombre del desarrollo y la zona o ciudad.");
  const requestKey = JSON.stringify({ context, mode, offset, research });
  if (listingPhotoRequest?.key === requestKey) return listingPhotoRequest.promise;
  const request = { context, key: requestKey };
  request.promise = (async () => {
    const data = await api("/api/admin/ai/analyze-images", {
      method: "POST", timeoutMs: 90000, retry: false,
      body: { propertyId: context.propertyId, expectedUpdatedAt: context.expectedUpdatedAt,
        title: context.title, type: context.type, publicationSection: context.publicationSection, images, mode, research,
        city: formField(form, "city")?.value || "", zone: formField(form, "zone")?.value || "" },
    });
    if (!listingPhotoContextMatches(context)) return null;
    return { ...data, context };
  })();
  listingPhotoRequest = request;
  try { return await request.promise; }
  finally { if (listingPhotoRequest === request) listingPhotoRequest = null; }
}

async function analyzeListingImages() {
  if (listingCaptionJob) return;
  const button = $("#analyzeListingImages");
  const context = listingPhotoContext();
  const total = safeParseImages(context.imagesKey).length;
  const cached = currentListingPhotoAnalysis();
  const job = { cancelled: false, context };
  listingCaptionJob = job;
  const result = { context, items: [...(cached?.items || [])], totalCount: total, provider: "openai" };
  result.items = result.items.map((item) => ({ ...item,
    suggestedAlt: $("[data-photo-caption-es='" + item.index + "']")?.value ?? item.suggestedAlt,
    suggestedAltEn: $("[data-photo-caption-en='" + item.index + "']")?.value ?? item.suggestedAltEn,
  }));
  saveListingDraft();
  setButtonLoading(button, true, "Generando descripciones…");
  $("#listingImageAnalysis").hidden = false;
  $("#listingImageAnalysisSummary").inert = true;
  $("#cancelPhotoCaptions").hidden = false;
  try {
    if (!total) throw new Error("Agrega fotografías antes de generar descripciones.");
    for (let offset = 0; offset < total; offset += 10) {
      if (job.cancelled || !listingPhotoContextMatches(context)) break;
      const length = Math.min(10, total - offset);
      if (result.items.filter((item) => item.index >= offset && item.index < offset + length && item.visualAnalyzed).length === length) continue;
      setFormMessage($("#listingImageAnalysisMessage"), `Generando descripciones: fotos ${offset + 1} a ${offset + length} de ${total}…`);
      const batch = await requestListingPhotoAnalysis("captions", offset);
      if (!batch) return;
      if (batch.provider !== "openai") throw new Error(batch.warning || "No se pudo analizar este lote.");
      const incoming = batch.items.map((item) => ({ ...item, index: item.index + offset, duplicateOf: item.duplicateOf == null ? null : item.duplicateOf + offset }));
      result.items = [...result.items.filter((item) => item.index < offset || item.index >= offset + length), ...incoming].sort((a, b) => a.index - b.index);
      result.analyzedCount = result.items.filter((item) => item.visualAnalyzed).length;
      result.suggestedOrder = [...result.items].sort((a, b) => (b.coverScore || 0) - (a.coverScore || 0)).map((item) => item.index);
      result.recommendedCoverIndex = result.items.find((item) => item.index === result.suggestedOrder[0] && item.visualAnalyzed)?.index ?? null;
      state.imageAnalysis = { ...result };
    }
    if (!listingPhotoContextMatches(context)) return;
    renderListingImageAnalysis(result);
    setFormMessage($("#listingImageAnalysisMessage"), `${job.cancelled ? "Proceso detenido. " : ""}${result.items.filter((item) => item.visualAnalyzed).length} de ${total} fotos analizadas. Revisa las propuestas antes de aplicarlas.`);
  } catch (error) {
    if (listingPhotoContextMatches(context)) {
      renderListingImageAnalysis(result);
      setFormMessage($("#listingImageAnalysisMessage"), `${error.message} Se conservan ${result.items.filter((item) => item.visualAnalyzed).length} propuestas; vuelve a pulsar para reanudar los lotes pendientes.`, true);
    }
  } finally {
    if (listingCaptionJob === job) listingCaptionJob = null;
    $("#listingImageAnalysisSummary").inert = false;
    $("#cancelPhotoCaptions").hidden = true;
    setButtonLoading(button, false);
  }
}

async function generateListingKeywords() {
  const button = $("#generateListingKeywords");
  const context = listingPhotoContext();
  setButtonLoading(button, true, "Generando keywords…");
  setFormMessage($("#listingKeywordMessage"), "Analizando hasta las primeras 10 fotos…");
  try {
    const data = await requestListingPhotoAnalysis("keywords");
    if (!data) return;
    if (data.provider !== "openai") throw new Error(data.warning || "No se pudieron generar keywords.");
    const keywords = parseKeywordInput((Array.isArray(data.keywords) ? data.keywords : []).filter((keyword) => typeof keyword === "string").join(",")).slice(0, 8);
    state.photoKeywordAnalysis = { ...data, keywords };
    $("#listingPhotoKeywords").hidden = !keywords.length;
    $("#listingPhotoKeywordOptions").innerHTML = keywords.map((keyword, index) => '<label><input type="checkbox" data-photo-keyword="' + index + '" checked /><span>' + escapeHtml(keyword) + '</span></label>').join("");
    updatePhotoKeywordSelection();
    setFormMessage($("#listingKeywordMessage"), keywords.length ? "Hasta 8 sugerencias inmobiliarias. Selecciona las que deseas agregar; las actuales se conservarán." : "No se encontraron características inmobiliarias verificables para sugerir keywords útiles.");
  } catch (error) {
    if (listingPhotoContextMatches(context)) setFormMessage($("#listingKeywordMessage"), error.message, true);
  } finally { setButtonLoading(button, false); }
}

function applyAllListingPhotoCaptions() {
  const data = currentListingPhotoAnalysis();
  if (!data || listingCaptionJob) return;
  if (!window.confirm("¿Aplicar las descripciones revisadas? Se reemplazarán los pies de foto que tengan una propuesta; las demás fotos no cambiarán.")) return;
  const form = $("#listingForm");
  const images = safeParseImages(form.dataset.currentImages);
  const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
  let count = 0;
  data.items.filter((item) => item.visualAnalyzed).forEach((item) => {
    if (!metadata[item.index]) return;
    const es = $("[data-photo-caption-es='" + item.index + "']")?.value.trim().slice(0, 500);
    const en = $("[data-photo-caption-en='" + item.index + "']")?.value.trim().slice(0, 500);
    if (es) metadata[item.index].descriptionEs = es;
    if (en) metadata[item.index].descriptionEn = en;
    if (es || en) count += 1;
  });
  form.dataset.imageMetadata = JSON.stringify(metadata);
  form.dataset.mediaDirty = "true";
  form.dataset.persistentMediaDirty = "true";
  $("#saveListingImages").hidden = !listingFormRecordId(form);
  updateListingImagePreview(images);
  saveListingDraft();
  setFormMessage($("#listingImageAnalysisMessage"), `${count} descripciones aplicadas al borrador.`);
}

function applyListingPhotoCaption(index) {
  const data = currentListingPhotoAnalysis();
  if (!data) { setFormMessage($("#listingImageAnalysisMessage"), "La galería o publicación cambió. Analiza las fotos de nuevo antes de aplicar.", true); return; }
  const item = data.items.find((candidate) => candidate.index === index && candidate.visualAnalyzed);
  if (!item) return;
  const form = $("#listingForm");
  const images = safeParseImages(form.dataset.currentImages);
  const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
  const proposed = {
    descriptionEs: $("[data-photo-caption-es='" + index + "']").value.trim().slice(0, 500),
    descriptionEn: $("[data-photo-caption-en='" + index + "']").value.trim().slice(0, 500),
  };
  if (!proposed.descriptionEs && !proposed.descriptionEn) { setFormMessage($("#listingImageAnalysisMessage"), "Escribe al menos una descripción para esta foto.", true); return; }
  const previous = metadata[index];
  if (!previous) return;
  const replace = Object.keys(proposed).some((key) => proposed[key] && previous[key] && proposed[key] !== previous[key]);
  if (replace && !window.confirm("Esta foto ya tiene una descripción. ¿Reemplazarla con la propuesta revisada?")) return;
  for (const key of Object.keys(proposed)) if (proposed[key]) previous[key] = proposed[key];
  form.dataset.imageMetadata = JSON.stringify(metadata);
  form.dataset.mediaDirty = "true";
  form.dataset.persistentMediaDirty = "true";
  $("#saveListingImages").hidden = !listingFormRecordId(form);
  updateListingImagePreview(images);
  saveListingDraft();
  setFormMessage($("#listingImageAnalysisMessage"), "Descripción de la foto " + (index + 1) + " aplicada al borrador.");
}

function applyListingPhotoKeywords() {
  const data = listingPhotoContextMatches(state.photoKeywordAnalysis?.context) ? state.photoKeywordAnalysis : null;
  if (!data) { setFormMessage($("#listingKeywordMessage"), "La galería o publicación cambió. Genera las keywords de nuevo antes de aplicarlas.", true); return; }
  const selected = $$("#listingPhotoKeywordOptions input:checked").map((input) => data.keywords[Number(input.dataset.photoKeyword)]).filter(Boolean);
  const input = $("#listingKeywords");
  const existing = parseKeywordInput(input.value);
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-MX");
  const seen = new Set(existing.map(normalize));
  const added = [];
  selected.forEach((keyword) => { if (!seen.has(normalize(keyword))) { added.push(keyword); seen.add(normalize(keyword)); } });
  if (existing.length + added.length > 40) {
    setFormMessage($("#listingKeywordMessage"), "Hay " + existing.length + " keywords guardadas en el formulario. Selecciona como máximo " + (40 - existing.length) + " nuevas.", true); return;
  }
  input.value = [...existing, ...added].join(", ");
  renderListingKeywordChips();
  $("#listingForm").dataset.contentDirty = "true";
  saveListingDraft();
  setFormMessage($("#listingKeywordMessage"), added.length + " keywords agregadas al borrador. Se conservaron las anteriores.");
}

async function generateListingDescriptionFromPhotos(fieldName, button) {
  const form = $("#listingForm");
  const field = formField(form, fieldName);
  const original = field.value;
  const context = listingPhotoContext();
  const requestId = ++listingAiRequestId;
  saveListingDraft();
  const web = context.publicationSection === "developments" && $("#listingResearchEnabled").checked;
  const english = state.lang === "en";
  setButtonLoading(button, true, web ? (english?"Checking sources…":"Consultando fuentes…") : (english?"Analyzing photos…":"Analizando fotos…"));
  setFormMessage($("#listingAiMessage"), english?"Preparing a description for review…":"Preparando una propuesta de descripción…");
  try {
    const data = await requestListingPhotoAnalysis("description");
    if (!data || !listingPhotoContextMatches(context) || requestId !== listingAiRequestId) return;
    const description = fieldName === "descriptionEn" ? data.descriptionEn : data.descriptionEs;
    if (!description) throw new Error(data.warning || "No se encontró suficiente información visual para generar una descripción. Revisa las fotografías.");
    listingAiProposal = { fieldName, original, slot: context.slot, generation: form.dataset.draftGeneration, photoContext: context };
    $("#listingAiSuggestion").value = description;
    $("#listingAiSources").innerHTML = (data.sources || []).length ? '<p>' + (english?"Check that these sources refer to this development.":"Verifica que las fuentes consultadas correspondan a este desarrollo.") + '</p><ul>' + data.sources.map((source) => '<li><a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.title) + '</a></li>').join("") + '</ul>' : "";
    $("#listingAiReview").hidden = false;
    $("#listingAiReview").scrollIntoView({ behavior: "smooth", block: "nearest" });
    setFormMessage($("#listingAiMessage"), (web ? "" : data.analyzedCount + (english?" photos analyzed. ":" fotos analizadas. ")) + (english?"Review the details before applying. Your original text is unchanged.":"Revisa los datos antes de aplicar la propuesta. Tu texto original sigue intacto."));
  } catch (error) {
    if (listingPhotoContextMatches(context) && requestId === listingAiRequestId) setFormMessage($("#listingAiMessage"), error.message, true);
  } finally { setButtonLoading(button, false); }
}

function useRecommendedCover() {
  if (!currentListingPhotoAnalysis()) { showToast("La galería cambió. Analiza las fotos de nuevo.", "error"); return; }
  const index = Number($("#useRecommendedCover")?.dataset.index || 0);
  if (!Number.isInteger(index) || index < 0) return;
  if (!window.confirm(`¿Usar la fotografía ${index + 1} como portada? El cambio se aplicará al guardar la galería.`)) return;
  moveListingImage(index, 0);
  showToast("Portada recomendada aplicada al borrador. Guarda la galería para confirmar.");
}

function applySuggestedImageOrder() {
  const form = $("#listingForm");
  const current = safeParseImages(form?.dataset.currentImages);
  const order = currentListingPhotoAnalysis()?.suggestedOrder;
  if (!Array.isArray(order) || order.length !== current.length || new Set(order).size !== current.length || !order.every((index) => Number.isInteger(index) && index >= 0 && index < current.length)) {
    showToast("La propuesta de orden no coincide con la galería actual.", "error");
    return;
  }
  if (!window.confirm("¿Aplicar el orden sugerido? Podrás revisarlo antes de guardar la galería.")) return;
  const metadata = normalizedImageMetadata(form.dataset.imageMetadata, current.length);
  setListingImages(
    order.map((index) => current[index]).filter(Boolean),
    order.map((index) => metadata[index]).filter(Boolean)
  );
  showToast("Orden sugerido aplicado al borrador.");
}

function parseKeywordInput(value) {
  const seen = new Set();
  return String(value || "")
    .split(",")
    .map((item) => item.trim().replace(/\s+/g, " "))
    .filter((item) => {
      const normalized = item.toLocaleLowerCase("es-MX");
      if (!item || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .slice(0, 40);
}

function renderListingKeywordChips() {
  const input = $("#listingKeywords");
  const container = $("[data-keyword-chips]");
  if (!input || !container) return;
  const keywords = parseKeywordInput(input.value);
  input.value = keywords.join(", ");
  container.innerHTML = keywords
    .map((keyword) => `<button type="button" data-remove-keyword="${escapeHtml(keyword)}"><span>${escapeHtml(keyword)}</span><i data-lucide="x"></i></button>`)
    .join("");
  refreshIcons();
}

function updateListingDescriptionCounter() {
  const textarea = formField($("#listingForm"), "description");
  const counter = $("#listingDescriptionCounter");
  if (textarea && counter) counter.textContent = `${textarea.value.length.toLocaleString("es-MX")} / ${DESCRIPTION_MAX_LENGTH.toLocaleString("es-MX")} caracteres`;
}

function listingDraftSnapshot(form) {
  const fields = {};
  Array.from(form.elements).forEach((field) => {
    if (!field.name || field.type === "file" || field.type === "submit" || field.type === "button") return;
    if (field.type === "radio") {
      if (field.checked) fields[field.name] = field.value;
      return;
    }
    fields[field.name] = field.type === "checkbox" ? field.checked : field.value;
  });
  fields.id = listingFormRecordId(form);
  fields.publicationSection = listingFormIsDevelopment(form) ? "developments" : "properties";
  fields.linkedPropertyIds = selectedDevelopmentPropertyIds(form);
  fields._developmentLinksDirty = form.dataset.developmentLinksDirty === "true";
  fields._developmentLinkDirty = form.dataset.developmentLinkDirty === "true";
  fields._classificationDirty = form.dataset.classificationDirty === "true";
  const unavailableGallery = form.dataset.missingDraftMedia === "true" && form.dataset.unavailableDraftGallery
    ? JSON.parse(form.dataset.unavailableDraftGallery) : null;
  return {
    fields,
    images: safeParseImages(form.dataset.currentImages),
    imageCount: safeParseImages(form.dataset.currentImages).length,
    galleryRevision: form.dataset.galleryRevision || "",
    missingDraftMedia: form.dataset.missingDraftMedia === "true",
    imageMetadata: safeParseImageMetadata(form.dataset.imageMetadata),
    ...(unavailableGallery || {}),
    mediaDirty: form.dataset.mediaDirty === "true",
    idempotencyKey: form.dataset.idempotencyKey || "",
    savedAt: new Date().toISOString(),
  };
}

function listingDraftSlot(form = $("#listingForm")) {
  return form.dataset.draftSlot || (listingFormRecordId(form) ? `edit-${listingFormRecordId(form)}` : listingFormIsDevelopment(form) ? "new-developments" : "new-properties");
}

function listingDraftStorageKey(slot) {
  return `${LISTING_DRAFT_KEY}.${state.session?.id}.${slot}`;
}

function listingDraftStatus(text, slot) {
  if (!slot || listingDraftSlot() === slot) {
    $("#listingDraftStatus").textContent = text;
  }
}

function listingDraftContentKey(snapshot) {
  const { savedAt, ...content } = snapshot;
  return JSON.stringify(content);
}

async function saveListingProgress(button = $("#saveListingProgress")) {
  const form = $("#listingForm");
  if (form.dataset.saving === "true" || form.dataset.savingDraft === "true" || !formImagesReady(form, $("#listingFormMessage"))) return false;
  if (!formField(form, "title").value.trim() && form.dataset.dirty !== "true") {
    formField(form, "title").focus();
    showToast(state.lang === "en" ? "Add details before saving a draft." : "Agrega algún dato antes de guardar un borrador.", "error");
    return false;
  }
  form.dataset.savingDraft = "true";
  const slot = listingDraftSlot(form);
  const userId = state.session?.id;
  const generation = form.dataset.draftGeneration;
  const storageKey = listingDraftStorageKey(slot);
  const en = state.lang === "en";
  setButtonLoading(button, true, en ? "Saving draft…" : "Guardando borrador…");
  const operation = beginOperation(en ? "Saving draft" : "Guardando borrador", formField(form, "title").value);
  saveListingDraft({ sync: false });
  window.clearTimeout(listingCloudTimers.get(slot));
  listingCloudTimers.delete(slot);
  const snapshot = listingDraftSnapshot(form);
  const revision = listingDraftContentKey(snapshot);
  snapshot.fields._expectedUpdatedAt = form.dataset.expectedUpdatedAt || "";
  try {
    const mediaTask = queueDraftOperation(() => writePersistentDraft(storageKey, snapshot));
    const task = listingCloudQueue.catch(() => null).then(async () => {
      if (state.session?.id !== userId) throw new Error("La sesión cambió. El borrador local sigue disponible.");
      await api(`/api/admin/listing-drafts/${encodeURIComponent(slot)}`, { method: "PUT", body: snapshot, timeoutMs: 60000 });
    });
    listingCloudQueue = task.catch(() => null);
    await Promise.all([mediaTask, task]);
    if (state.session?.id !== userId || listingDraftSlot(form) !== slot || form.dataset.draftGeneration !== generation) return false;
    if (revision !== listingDraftContentKey(listingDraftSnapshot(form))) {
      form.dataset.dirty = "true";
      listingDraftStatus("Se sincronizó una versión anterior del borrador. Hay cambios nuevos; vuelve a guardar antes de salir.", slot);
      return false;
    }
    form.dataset.cloudGalleryRevision = snapshot.galleryRevision;
    if (!formField(form, "videoFile")?.files?.length) form.dataset.dirty = "false";
    let message = en ? "Draft saved. Continue from your inventory." : "Borrador guardado. Puedes continuarlo desde el inventario.";
    if (formField(form, "videoFile")?.files?.length) message += en ? " The video uploads when saving the listing." : " El video se sube al guardar la ficha.";
    listingDraftStatus(message, slot);
    return true;
  } catch (error) {
    listingDraftStatus(`No se pudo sincronizar: ${error.message}`, slot);
    showToast("No se pudo sincronizar el borrador. Mantén abierto el formulario y vuelve a intentarlo.", "error");
    return false;
  } finally { form.dataset.savingDraft = "false"; operation.remove(); setButtonLoading(button, false); }
}

function previewListingDraft(draft, images) {
  const en = state.lang === "en";
  const fields = draft.fields;
  const location = [fields.zone, fields.city].filter(Boolean).join(" · ");
  const mediaNote = images.length
    ? (en ? `Photos in draft: ${images.length}.` : `Fotos del borrador: ${images.length}.`)
    : draft.imageCount
      ? (en ? "The saved photos could not be loaded. Try the device used to add them." : "No se pudo recuperar la galería. Abre el borrador desde el dispositivo donde se cargaron las fotos.")
      : (en ? "Photos have not been added yet." : "Aún no se agregaron fotos.");
  const title = (en && fields.titleEn) || fields.title || (en ? "Untitled listing" : "Ficha sin título");
  const description = (en && fields.descriptionEn) || fields.description || (en ? "Description pending." : "Descripción pendiente.");
  const type = fields.publicationSection === "developments" ? (en ? "Development" : "Desarrollo") : fields.type && displayType(fields.type);
  $("#draftPreviewContent").innerHTML = `<h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml([type, location].filter(Boolean).join(" · "))}</p>
    ${images[0] ? `<img class="draft-preview-image" src="${escapeHtml(images[0])}" alt="${en ? "Draft cover" : "Portada del borrador"}" />` : ""}
    <p>${escapeHtml(mediaNote)}</p><p class="draft-preview-description">${escapeHtml(description)}</p>`;
  $("#draftPreviewDialog").showModal();
}

function confirmListingPublication(form) {
  const dialog = $("#listingPublishDialog");
  const development = listingFormIsDevelopment(form);
  $("#listingPublishTitle").textContent = document.documentElement.lang === "en" ? (development ? "Save development" : "Save property") : (development ? "Guardar desarrollo" : "Guardar propiedad");
  $("#listingPublishName").textContent = formField(form, "title").value;
  const en = document.documentElement.lang === "en";
  const publish = $("#listingSubmitButton")?.dataset.intent === "publish";
  $("#listingPublishPublic").checked = publish || (formField(form, "isPublic").checked && formField(form, "status").value === "active");
  $("#listingPublishPrivate").checked = !$("#listingPublishPublic").checked;
  $("#listingPublishFeatured").checked = formField(form, "featured").checked;
  const syncConfirmation = () => {
    const button = $("#listingConfirmSave");
    const visible = $("#listingPublishPublic").checked;
    if (button) button.textContent = visible
      ? (en ? "Confirm publication" : "Confirmar publicación")
      : (en ? "Save privately" : "Guardar en privado");
  };
  dialog.onchange = syncConfirmation;
  syncConfirmation();
  const origin = document.activeElement;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise((resolve) => dialog.addEventListener("close", () => {
    if (origin?.isConnected) origin.focus({ preventScroll: true });
    if (dialog.returnValue !== "save") { resolve(false); return; }
    formField(form, "isPublic").checked = $("#listingPublishPublic").checked;
    formField(form, "featured").checked = $("#listingPublishFeatured").checked;
    if (formField(form, "isPublic").checked) formField(form, "status").value = "active";
    resolve(true);
  }, { once: true }));
}

function saveListingDraft({ sync = true } = {}) {
  const form = $("#listingForm");
  if (!form || state.session?.role !== "admin") return;
  form.dataset.dirty = "true";
  form.dataset.idempotencyKey ||= globalThis.crypto?.randomUUID?.() || `draft-${Date.now()}`;
  const snapshot = listingDraftSnapshot(form);
  snapshot.fields._expectedUpdatedAt = form.dataset.expectedUpdatedAt || "";
  const slot = listingDraftSlot(form);
  const key = listingDraftStorageKey(slot);
  let localSaved = false;
  try {
    localStorage.setItem(key, JSON.stringify({ ...snapshot, images: [] }));
    localSaved = true;
    listingDraftStatus("Borrador guardado en este dispositivo.", slot);
  } catch {
    listingDraftStatus("No se pudo guardar en este dispositivo. Comprobando copia en servidor...", slot);
  }
  if (form.dataset.persistentMediaDirty === "true" || !localSaved) {
    form.dataset.persistentMediaDirty = "false";
    const generation = form.dataset.draftGeneration;
    void queueDraftOperation(() => writePersistentDraft(key, snapshot)).then((saved) => {
      if (!saved && listingDraftSlot(form) === slot && form.dataset.draftGeneration === generation) {
        form.dataset.persistentMediaDirty = "true";
        listingDraftStatus("No se pudieron guardar las fotos en el navegador. No cierres el formulario antes de guardar la publicación.", slot);
      }
    });
  }
  form.dataset.dirty = "true";
  if (!sync) return;
  window.clearTimeout(listingCloudTimers.get(slot));
  const userId = state.session.id;
  listingCloudTimers.set(slot, window.setTimeout(() => {
    listingCloudTimers.delete(slot);
    listingCloudQueue = listingCloudQueue.catch(() => null).then(async () => {
      if (state.session?.id !== userId) return;
      try {
        const includeImages = !snapshot.missingDraftMedia && snapshot.mediaDirty &&
          (listingDraftSlot(form) !== slot || form.dataset.cloudGalleryRevision !== snapshot.galleryRevision);
        await api(`/api/admin/listing-drafts/${encodeURIComponent(slot)}`, { method: "PUT", body: { ...snapshot, images: includeImages ? snapshot.images : undefined }, timeoutMs: 60000 });
        if (includeImages && listingDraftSlot(form) === slot) form.dataset.cloudGalleryRevision = snapshot.galleryRevision;
        listingDraftStatus(snapshot.missingDraftMedia ? "Texto sincronizado. Recupera las fotos pendientes antes de guardar la ficha." : (formField(form, "videoFile")?.files?.length ? "Borrador sincronizado. El video se sube al guardar la ficha." : "Borrador privado sincronizado."), slot);
      } catch {
        listingDraftStatus(localSaved ? "Sin sincronizar. El borrador local sigue disponible; revisa tu conexión o sesión." : "No se pudo guardar el borrador. No cierres el formulario; revisa tu conexión y el almacenamiento del navegador.", slot);
      }
    });
  }, 900));
}

function clearListingDraft(slot = listingDraftSlot()) {
  window.clearTimeout(listingCloudTimers.get(slot));
  listingCloudTimers.delete(slot);
  const key = listingDraftStorageKey(slot);
  try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
  void queueDraftOperation(() => deletePersistentDraft(key));
  const userId = state.session?.id;
  listingCloudQueue = listingCloudQueue.catch(() => null).then(async () => {
    if (state.session?.id !== userId) return;
    try {
      await api(`/api/admin/listing-drafts/${encodeURIComponent(slot)}`, { method: "DELETE" });
      state.listingDrafts = state.listingDrafts.filter((draft) => draft.key !== slot);
    } catch {
      showToast("No se pudo retirar la copia del borrador del servidor. Puedes descartarla desde el inventario.", "error");
    }
  });
  const form = $("#listingForm");
  if (form && listingDraftSlot(form) === slot) {
    form.dataset.dirty = "false";
    listingDraftStatus("");
  }
  return listingCloudQueue;
}

async function loadListingDraftShelf() {
  if (!panelAllows("listing-drafts")) return;
  if (state.session?.role !== "admin") return;
  const userId = state.session.id;
  let drafts = [];
  try {
    await listingCloudQueue;
    const result = await api("/api/admin/listing-drafts");
    drafts = result.drafts.map((draft) => ({ key: draft.draft_key, ...draft.payload }));
  } catch { /* Offline drafts remain accessible locally. */ }
  if (state.session?.id !== userId) return;
  try {
    const prefix = `${LISTING_DRAFT_KEY}.${userId}.`;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key.startsWith(prefix)) continue;
      const local = { key: key.slice(prefix.length), ...JSON.parse(localStorage.getItem(key)) };
      const index = drafts.findIndex((draft) => draft.key === local.key);
      if (index < 0) drafts.push(local);
      else if (local.savedAt > drafts[index].savedAt) drafts[index] = local;
    }
  } catch { /* Ignore inaccessible browser storage. */ }
  state.listingDrafts = drafts.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  renderListingDraftShelf();
}

function renderListingDraftShelf() {
  const shelf = $("#listingDraftShelf");
  if (!shelf) return;
  const development = state.adminSection === "developments";
  const visible = (state.listingDrafts || []).filter((draft) => draft.fields && (draft.fields.publicationSection === "developments") === development);
  shelf.hidden = state.adminListingFilters.status !== "draft" || !visible.length || !["properties", "developments"].includes(state.adminSection);
  $("#listingDraftList").innerHTML = visible.map((draft) => `<div class="pending-listing-draft"><div><strong>${escapeHtml(draft.fields.title?.trim() || (state.lang === "en" ? "Untitled draft" : "Borrador sin título"))}</strong><small>${draft.fields.id ? "Cambios sin publicar" : "Nueva publicación"} · ${escapeHtml(new Date(draft.savedAt).toLocaleString())}</small></div><button type="button" class="ghost-button" data-preview-listing-draft="${escapeHtml(draft.key)}"><i data-lucide="eye"></i> Vista previa</button><button type="button" class="ghost-button" data-open-listing-draft="${escapeHtml(draft.key)}">Continuar</button><button type="button" class="ghost-button" data-discard-listing-draft="${escapeHtml(draft.key)}" aria-label="Descartar borrador"><i data-lucide="trash-2"></i></button></div>`).join("");
  refreshIcons();
}

async function restoreListingDraft(slot = listingDraftSlot()) {
  const form = $("#listingForm");
  if (!form) return;
  const key = listingDraftStorageKey(slot);
  const generation = form.dataset.draftGeneration;
  try {
    let localDraft = null;
    try { localDraft = JSON.parse(localStorage.getItem(key) || "null"); } catch { /* Fall back to the server copy. */ }
    const richDraft = await readPersistentDraft(key);
    let cloudDraft = state.listingDrafts.find((draft) => draft.key === slot);
    try {
      const result = await api(`/api/admin/listing-drafts/${encodeURIComponent(slot)}`, { retry: false });
      if (result.draft) cloudDraft = result.draft;
    } catch { /* The local copy remains usable offline. */ }
    const latest = [localDraft, richDraft, cloudDraft].filter(Boolean).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))[0];
    const draft = latest ? { ...latest } : null;
    // A late storage read must never overwrite typing or a different record.
    if (listingDraftSlot(form) !== slot || form.dataset.draftGeneration !== generation || form.dataset.dirty === "true") return;
    const mediaDraft = [richDraft, cloudDraft].find(candidate => candidate && Array.isArray(candidate.images)
      && (candidate.fields?.id || "") === (draft?.fields?.id || "")
      && candidate.idempotencyKey === draft?.idempotencyKey
      && (candidate.galleryRevision || "") === (draft?.galleryRevision || "")
      && (!Number.isInteger(draft?.imageCount) || candidate.images.length === draft.imageCount));
    if (draft && mediaDraft) {
      draft.images = mediaDraft.images;
      draft.imageMetadata ??= mediaDraft.imageMetadata;
      draft.mediaDirty ??= mediaDraft.mediaDirty;
    }
    if (!draft?.fields || !Object.values(draft.fields).some((value) => value !== "" && value !== false)) return;
    const source = draft.fields;
    form.dataset.expectedUpdatedAt = source._expectedUpdatedAt || form.dataset.expectedUpdatedAt || "";
    if (draft.idempotencyKey) form.dataset.idempotencyKey = draft.idempotencyKey;
    setLocationFormValues(form, source);
    Object.entries(source).forEach(([name, value]) => {
      const field = formField(form, name);
      if (!field || LOCATION_FIELD_ORDER.includes(name)) return;
      if (field.type === "checkbox") field.checked = Boolean(value);
      else if (field.type === "radio") {
        form.querySelectorAll(`[name="${CSS.escape(name)}"]`).forEach((option) => {
          option.checked = option.value === value;
        });
      }
      else field.value = value ?? "";
    });
    setListingFormRecordId(form, source.id || "");
    setSelectedDevelopmentPropertyIds(source.linkedPropertyIds || [], form);
    form.dataset.developmentLinksDirty = String(source._developmentLinksDirty === true);
    form.dataset.developmentLinkDirty = String(source._developmentLinkDirty === true);
    form.dataset.classificationDirty = String(source._classificationDirty === true);
    const sourceProperty = state.properties.find((property) => property.id === source.id);
    const availableImages = Array.isArray(draft.images) ? draft.images : [];
    const missingMedia = Boolean(draft.missingDraftMedia || (draft.mediaDirty && (Number.isInteger(draft.imageCount) ? availableImages.length !== draft.imageCount : !availableImages.length)));
    const restoredImages = draft.mediaDirty && !missingMedia ? availableImages : sourceProperty ? storedImages(sourceProperty) : [];
    form.dataset.currentImages = JSON.stringify(restoredImages);
    const restoreCaptions = !missingMedia && draft.imageMetadata?.length === restoredImages.length;
    form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(restoreCaptions ? draft.imageMetadata : sourceProperty?.imageMetadata, restoredImages.length));
    form.dataset.galleryRevision = draft.galleryRevision || "";
    form.dataset.missingDraftMedia = String(missingMedia);
    if (missingMedia) form.dataset.unavailableDraftGallery = JSON.stringify({ images: [], imageCount: draft.imageCount, imageMetadata: draft.imageMetadata, galleryRevision: draft.galleryRevision || "" });
    else delete form.dataset.unavailableDraftGallery;
    form.dataset.removeImage = restoredImages.length || missingMedia ? "false" : draft.mediaDirty ? "true" : "false";
    form.dataset.mediaDirty = draft.mediaDirty ? "true" : "false";
    updateListingImagePreview(restoredImages);
    if (source.status) formField(form, "status").value = source.status;
    formField(form, "isPublic").checked = Boolean(source.isPublic);
    configureListingFormMode(source.publicationSection === "developments" ? "new-development" : "new-property");
    if (formField(form,"commercialLocationId")) listingParentOptions(form,source.developmentId,source.commercialLocationId,sourceProperty);
    form.dataset.dirty = "true";
    form.dataset.contentDirty = "true";
    renderListingKeywordChips();
    updateListingDescriptionCounter();
    updateMapPickerForForm(form);
    const en = state.lang === "en";
    listingDraftStatus(missingMedia
      ? (en ? "Saving is blocked because photos are missing. Recover them on the original device or upload them again." : "Guardado bloqueado porque faltan fotos. Recupéralas desde el dispositivo original o vuelve a cargarlas.")
      : (en ? "Draft restored. Review the photos before publishing." : "Borrador recuperado. Revisa las fotos antes de publicar."));
  } catch {
    listingDraftStatus("No se pudo recuperar el borrador. La copia guardada no se ha eliminado.");
  }
}

function resetListingForm(clearDraft = true) {
  const form = $("#listingForm");
  delete form.dataset.importPropertyId;
  if ($("#listingPhotoImport")) {
    $("#listingPhotoImport").hidden = true;
    $("#listingPhotoImport button").onclick = null;
    formField(form, "imageFile").disabled = false;
    $("#listingSubmitButton").disabled = false;
  }
  cancelFormImageProcessing(form);
  if (clearDraft) clearListingDraft();
  window.clearTimeout(listingDraftTimer);
  form.dataset.draftGeneration = String(Date.now() + Math.random());
  form.dataset.dirty = "false";
  const kind = state.adminSection === "new-development" ? "developments" : "properties";
  form.dataset.draftSlot = `new-${kind}-${globalThis.crypto?.randomUUID?.() || form.dataset.draftGeneration.replace(".", "-")}`;
  delete form.dataset.expectedUpdatedAt;
  delete form.dataset.galleryRevision;
  delete form.dataset.cloudGalleryRevision;
  delete form.dataset.missingDraftMedia;
  delete form.dataset.unavailableDraftGallery;
  delete form.dataset.inheritedDevelopmentLocation;
  delete form.independentLocation;
  delete form.dataset.classificationDirty;
  if ($("#listingInternalKeywords")) { $("#listingInternalKeywords").hidden=true; $("#listingInternalKeywords").replaceChildren(); }
  const developmentLocationStatus = $("#listingDevelopmentLocationStatus");
  if (developmentLocationStatus) { developmentLocationStatus.textContent = ""; delete developmentLocationStatus.dataset.i18n; }
  if ($("#listingConflict")) $("#listingConflict").hidden = true;
  if ($("#listingConflictContent")) $("#listingConflictContent").replaceChildren();
  listingAiProposal = null;
  $("#listingAiReview").hidden = true;
  $("#listingAiSources").innerHTML = "";
  state.photoKeywordAnalysis = null;
  $("#listingPhotoKeywords").hidden = true;
  setFormMessage($("#listingKeywordMessage"), "");
  if (listingCaptionJob) listingCaptionJob.cancelled = true;
  setFormMessage($("#listingAiMessage"), "");
  listingDraftStatus("");
  form.reset();
  setListingFormRecordId(form, "");
  form.dataset.currentImages = "[]";
  form.dataset.imageMetadata = "[]";
  form.dataset.removeImage = "false";
  form.dataset.mediaDirty = "false";
  form.dataset.contentDirty = "false";
  form.dataset.persistentMediaDirty = "false";
  form.dataset.developmentLinksDirty = "false";
  form.dataset.developmentLinkDirty = "false";
  setSelectedDevelopmentPropertyIds([], form);
  clearListingVideoObjectUrl(form);
  form.dataset.removeVideo = "false";
  delete form.dataset.existingVideoUrl;
  delete form.dataset.idempotencyKey;
  const deleteButton = $("#deleteListingFromForm");
  if (deleteButton) {
    deleteButton.hidden = true;
    deleteButton.dataset.deleteListing = "";
  }
  form.querySelectorAll("details.publication-group").forEach(group => { group.open = false; });
  if (formField(form, "status")) formField(form, "status").value = "draft";
  if (formField(form, "isPublic")) formField(form, "isPublic").checked = false;
  if (formField(form, "priceUnit")) formField(form, "priceUnit").value = "total";
  configureListingFormMode(state.adminSection);
  refreshLocationSelects();
  resetMapPickerForForm(form);
  updateListingImagePreview([]);
  renderListingVideoPreview();
  if ($("#developmentPropertySearch")) $("#developmentPropertySearch").value = "";
  if (listingFormIsDevelopment(form)) renderDevelopmentPropertyLinker();
  setFormMessage($("#listingVideoMessage"), "");
  if ($("#saveListingImages")) $("#saveListingImages").hidden = true;
  if ($("#analyzeListingImages")) $("#analyzeListingImages").hidden = true;
  if ($("#listingImageAnalysis")) $("#listingImageAnalysis").hidden = true;
  if ($("#brochureReview")) $("#brochureReview").hidden = true;
  if ($("#brochureFile")) $("#brochureFile").value = "";
  state.brochureImport = null;
  state.imageAnalysis = null;
  setListingQualityPreview(null);
  setFormMessage($("#listingFormMessage"), "");
  renderListingKeywordChips();
  updateListingDescriptionCounter();
}

function setListingQualityPreview(property) {
  const score = $("#listingQualityPreview");
  const copy = $("#listingQualityExplanation");
  if (!score) return;
  const quality = property && window.PccInventory?.quality(property);
  const qualityPanel = $("#listingSavedQuality");
  if (qualityPanel) qualityPanel.hidden = !quality;
  score.textContent = quality ? `${quality.score}%` : "—";
  if (quality && !quality.complete && window.PccAdminInventory) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pcc-quality-link";
    const development = window.PccInventory.entityOf(property) === "developments";
    const label = state.lang === "en" ? (development ? "View all incomplete developments" : "View all incomplete properties")
      : development ? "Ver todos los desarrollos incompletos" : "Ver todas las propiedades incompletas";
    button.setAttribute("aria-label", `${quality.score}%. ${label}`);
    button.title = label;
    button.textContent = score.textContent;
    button.addEventListener("click", () => void returnToAdminListings(true));
    score.replaceChildren(button);
  }
  if (copy && !quality) copy.textContent = "";
  else if (copy && state.lang === "en") {
    const fields = {title:"Title", zone:"Zone", images:"Cover photo", description:"Description", commercialization:"Commercial details", type:"Property type", operation:"Transaction", price:"Price and currency", rentPeriod:"Rental period", lot:"Lot area", area:"Floor area"};
    const missing = quality.missingFields.map(item => fields[item.field] || item.label);
    copy.textContent = `${quality.fulfilled} of ${quality.required} requirements complete.${missing.length ? " Missing: " + missing.join(", ") + "." : ""}`;
  } else if (copy) {
    copy.textContent = `${quality.fulfilled} de ${quality.required} requisitos cumplidos.${quality.complete ? "" : ` Falta: ${quality.missing.join(", ")}.`}`;
  }
}

function renderImagePreview(preview, images, interactive = false, metadata = []) {
  if (!preview) return;
  const list = Array.isArray(images) ? images.filter(Boolean) : images ? [images] : [];
  const grid = preview.querySelector(".image-preview-grid");
  const captions = normalizedImageMetadata(metadata, list.length);
  if (list.length) {
    grid.innerHTML = list
      .map((src, index) => interactive
        ? `<article class="image-preview-item" draggable="true" data-image-index="${index}">
            <span class="image-order">${index === 0 ? "PORTADA" : index + 1}</span>
            <img src="${escapeHtml(src)}" alt="Vista previa ${index + 1}" loading="lazy" />
            <label class="image-caption-field"><span>Descripción de imagen en español</span><textarea rows="2" maxlength="500" data-image-description="es" data-image-index="${index}" placeholder="Ej. Terraza principal con vista al mar">${escapeHtml(captions[index].descriptionEs)}</textarea></label>
            <label class="image-caption-field"><span>Image description in English</span><textarea rows="2" maxlength="500" data-image-description="en" data-image-index="${index}" placeholder="E.g. Main terrace with ocean view">${escapeHtml(captions[index].descriptionEn)}</textarea></label>
            <div class="image-preview-actions">
              <button type="button" data-move-image="up" data-image-index="${index}" aria-label="Mover imagen a la izquierda" ${index === 0 ? "disabled" : ""}><i data-lucide="arrow-left"></i></button>
              <button type="button" data-move-image="down" data-image-index="${index}" aria-label="Mover imagen a la derecha" ${index === list.length - 1 ? "disabled" : ""}><i data-lucide="arrow-right"></i></button>
              <button type="button" class="danger" data-remove-listing-image="${index}" aria-label="Eliminar esta imagen"><i data-lucide="trash-2"></i></button>
            </div>
          </article>`
        : `<img src="${escapeHtml(src)}" alt="Property preview ${index + 1}" loading="lazy" />`)
      .join("");
    preview.hidden = false;
    if (interactive) refreshIcons();
  } else {
    grid.innerHTML = "";
    preview.hidden = true;
  }
}

function updateSellerImagePreview(images) {
  renderImagePreview($("#sellerImagePreview"), images);
}

async function loadEasyBrokerGallery(sourceId, id, count, refresh = false) {
  const form = $("#listingForm");
  const generation = form.dataset.draftGeneration;
  const userId = state.session?.id;
  const current = () => state.session?.id === userId && form.dataset.draftGeneration === generation &&
    listingFormRecordId(form) === id;
  const notice = $("#listingPhotoImport");
  const retry = notice.querySelector("button");
  const bar = notice.querySelector("progress");
  const label = notice.querySelector("span");
  const en = state.lang === "en";
  notice.hidden = false;
  bar.hidden = false;
  bar.max = count;
  bar.removeAttribute("value");
  const started = Date.now();
  function paint({completed}) {
    if (!Number.isInteger(completed) || completed < 0 || completed > count) return;
    if (completed) bar.value = completed;
    const total = en ? `${completed} of ${count} photos` : `${completed} de ${count} fotos`;
    const elapsed = (Date.now()-started)/1000;
    const remaining = completed >= 3 && completed < count && elapsed >= 3
      ? Math.ceil(elapsed * (count-completed)/completed) : 0;
    const eta = remaining ? (en ? ` · About ${remaining} s left` : ` · Faltan unos ${remaining} s`) : "";
    const status = completed === count ? (en ? "Saving gallery" : "Guardando galería") : total + eta;
    bar.setAttribute("aria-label",status);
    label.textContent = status + (en ? ". You can edit and save now." : ". Ya puedes editar y guardar.");
  }
  paint({completed:0});
  const stop = window.PccEasyBroker.watchProgress(api, sourceId, () => current() && !notice.hidden, paint);
  retry.hidden = true;
  formField(form, "imageFile").disabled = true;
  $("#listingSubmitButton").disabled = true;
  try {
    const { property } = await api("/api/admin/easybroker/items/"+encodeURIComponent(sourceId)+"/photos", {
      method:"POST", body:{propertyId:id,refresh}, timeoutMs:480000, retry:false,
    });
    if (state.session?.id !== userId) return;
    const inventoryRead = adminResourceReads.get("properties");
    // Expire the cached result without cancelling a navigation already in flight.
    if (inventoryRead) void inventoryRead.promise.then(()=>{ inventoryRead.expiresAt = 0; },()=>{});
    if (!current()) return;
    if (property.id !== id || !property.images?.length)
      throw new Error(en ? "Could not import the gallery." : "No se pudo completar la galería.");
    // The user can keep typing or restore a saved draft during the transfer.
    // Never replace the form, a manually changed gallery or another version.
    if (property.updatedAt !== form.dataset.expectedUpdatedAt && form.dataset.saving !== "true") {
      bar.hidden = true;
      notice.querySelector("span").textContent = en ? "The listing changed. Reopen it to see the latest photos." :
        "La ficha cambió. Vuelve a abrirla para ver las fotos actualizadas.";
      return;
    }
    if (form.dataset.mediaDirty !== "true") {
      const saved = state.properties.find(p=>p.id===id);
      if (saved) Object.assign(saved,{images:property.images,image:property.image,imageMetadata:property.imageMetadata});
      form.dataset.currentImages = JSON.stringify(property.images);
      form.dataset.imageMetadata = JSON.stringify(property.imageMetadata);
      form.dataset.persistentMediaDirty = "true";
      updateListingImagePreview(property.images);
    }
    notice.hidden = true;
  } catch (error) {
    if (!current()) return;
    bar.hidden = true;
    notice.querySelector("span").textContent = error.message;
    retry.textContent = en ? "Retry photos" : "Reintentar fotos";
    retry.hidden = false;
    retry.onclick = () => void loadEasyBrokerGallery(sourceId, id, count, true);
  } finally {
    stop();
    if (current()) {
      formField(form, "imageFile").disabled = false;
      $("#listingSubmitButton").disabled = false;
    }
  }
}

function updateListingImagePreview(images) {
  const form = $("#listingForm");
  renderImagePreview($("#listingImagePreview"), images, true, safeParseImageMetadata(form?.dataset.imageMetadata));
  const analyze = $("#analyzeListingImages");
  if (analyze) analyze.hidden = !Array.isArray(images) || images.length === 0;
}

function setListingImages(images, metadata = null) {
  const form = $("#listingForm");
  if ($("#listingPhotoImport")) $("#listingPhotoImport").hidden = true;
  const list = Array.isArray(images) ? images.filter(Boolean).slice(0, IMAGE_MAX_COUNT) : [];
  if (JSON.stringify(list) !== form.dataset.currentImages) form.dataset.galleryRevision = globalThis.crypto.randomUUID();
  form.dataset.currentImages = JSON.stringify(list);
  if (!currentListingPhotoAnalysis()) {
    state.imageAnalysis = null;
    $("#listingImageAnalysis").hidden = true;
  }
  form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(metadata ?? form.dataset.imageMetadata, list.length));
  form.dataset.removeImage = list.length ? "false" : "true";
  form.dataset.mediaDirty = "true";
  form.dataset.persistentMediaDirty = "true";
  const saveButton = $("#saveListingImages");
  if (saveButton) saveButton.hidden = !listingFormRecordId(form);
  updateListingImagePreview(list);
  saveListingDraft();
}

function clearListingVideoObjectUrl(form = $("#listingForm")) {
  if (!form?.dataset.videoObjectUrl) return;
  URL.revokeObjectURL(form.dataset.videoObjectUrl);
  delete form.dataset.videoObjectUrl;
}

function renderListingVideoPreview({ url = "", name = "", size = 0 } = {}) {
  const form = $("#listingForm");
  const preview = $("#listingVideoPreview");
  const video = preview?.querySelector("video");
  if (!form || !preview || !video) return;
  if (!url) {
    video.removeAttribute("src");
    video.load();
    preview.hidden = true;
    return;
  }
  video.src = url;
  video.poster = primaryImage(state.properties.find((property) => property.id === listingFormRecordId(form)) || {}) || fallbackImage;
  $("#listingVideoName").textContent = name || "Video publicado";
  $("#listingVideoSize").textContent = size ? `${(Number(size) / 1024 / 1024).toFixed(1)} MB` : "Disponible en la ficha pública";
  preview.hidden = false;
  refreshIcons();
}

async function ensureCsrfToken() {
  if (state.csrfToken) return state.csrfToken;
  const response = await fetch("/api/session", { credentials: "same-origin", cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  state.csrfToken = payload.csrfToken || "";
  if (payload.user !== undefined) state.session = payload.user;
  return state.csrfToken;
}

async function persistListingVideo(propertyId, form = $("#listingForm")) {
  const input = formField(form, "videoFile");
  const file = input?.files?.[0] || null;
  const removeVideo = form?.dataset.removeVideo === "true";
  if (!file && !removeVideo) return null;
  if (!file) {
    return api(`/api/admin/properties/${encodeURIComponent(propertyId)}/video`, { method: "DELETE" });
  }
  if (!["video/mp4", "video/webm"].includes(file.type) || file.size <= 0 || file.size > VIDEO_MAX_BYTES) {
    throw new Error("El video debe ser MP4 o WEBM y no superar 45 MB.");
  }
  const csrfToken = await ensureCsrfToken();
  const response = await fetch(`/api/admin/properties/${encodeURIComponent(propertyId)}/video`, {
    method: "PUT",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "Content-Type": file.type,
      "X-CSRF-Token": csrfToken,
      "X-File-Name": encodeURIComponent(file.name),
    },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No fue posible guardar el video.");
  return data;
}

async function instagramPostSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const property = state.properties.find((item) => item.id === form.propertyId.value);
  if (!property) {
    $("#instagramPropertySearch").focus();
    setFormMessage($("#instagramPostMessage"), state.lang === "en" ? "Choose a listing first." : "Elige una ficha para continuar.", true);
    return;
  }
  setButtonLoading(button, true, "Generando publicación...");
  try {
    const data = await api("/api/admin/ai/generate", {
      method: "POST",
      body: {
        tool: "instagram",
        propertyId: property.id,
        objective: form.objective.value,
        tone: form.tone.value,
        hashtags: form.hashtags.value,
      },
      timeoutMs: 45000,
    });
    if (form.propertyId.value !== property.id) return;
    form.caption.value = data.result?.caption || data.result?.social || String(data.result || "");
    setFormMessage(
      $("#instagramPostMessage"),
      data.provider === "openai"
        ? "Borrador generado con ChatGPT. Revísalo antes de publicarlo."
        : data.warning || "Borrador generado localmente. Configura OPENAI_API_KEY para usar ChatGPT."
    );
  } catch (error) {
    setFormMessage($("#instagramPostMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

async function copyInstagramPost() {
  const caption = $("#instagramPostForm")?.elements.caption.value.trim();
  if (!caption) {
    setFormMessage($("#instagramPostMessage"), "Genera o escribe un texto antes de copiarlo.", true);
    return;
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(caption);
  } catch {
    const helper = document.createElement("textarea");
    helper.value = caption;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    if (!copied) {
      setFormMessage($("#instagramPostMessage"), "No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.", true);
      return;
    }
  }
  showToast("Texto de Instagram copiado.");
}

function moveListingImage(fromIndex, toIndex) {
  const form = $("#listingForm");
  const images = safeParseImages(form.dataset.currentImages);
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= images.length || toIndex >= images.length || fromIndex === toIndex) return;
  const [image] = images.splice(fromIndex, 1);
  const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length + 1);
  const [caption] = metadata.splice(fromIndex, 1);
  images.splice(toIndex, 0, image);
  metadata.splice(toIndex, 0, caption);
  setListingImages(images, metadata);
}

async function saveListingImagesOnly() {
  const form = $("#listingForm");
  if (form.dataset.saving === "true" || !formImagesReady(form, $("#listingFormMessage"))) return;
  const id = listingFormRecordId(form);
  if (!id) {
    setFormMessage($("#listingFormMessage"), "Guarda primero la propiedad para crear su galería.", true);
    return;
  }
  const button = $("#saveListingImages");
  const images = safeParseImages(form.dataset.currentImages);
  const imageMetadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
  const currentProperty = state.properties.find((property) => property.id === id);
  form.dataset.saving = "true";
  form.inert = true;
  form.setAttribute("aria-busy", "true");
  setButtonLoading(button, true, "Guardando galería...");
  try {
    const data = await api(`/api/admin/properties/${encodeURIComponent(id)}/images`, {
      method: "PATCH",
      body: {
        images,
        imageMetadata,
        removeImage: images.length === 0,
        expectedUpdatedAt: form.dataset.expectedUpdatedAt || currentProperty?.updatedAt || null,
      },
      timeoutMs: 60000,
    });
    const saved = data.property;
    const index = state.properties.findIndex((property) => property.id === saved.id);
    if (index >= 0) state.properties.splice(index, 1, saved);
    form.dataset.expectedUpdatedAt = saved.updatedAt;
    form.dataset.galleryRevision = globalThis.crypto.randomUUID();
    state.imageAnalysis = null;
    $("#listingImageAnalysis").hidden = true;
    form.dataset.currentImages = JSON.stringify(storedImages(saved));
    form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(saved.imageMetadata, storedImages(saved).length));
    form.dataset.mediaDirty = "false";
    form.dataset.persistentMediaDirty = "true";
    updateListingImagePreview(storedImages(saved));
    button.hidden = true;
    if (form.dataset.contentDirty === "true") saveListingDraft();
    else clearListingDraft();
    renderAdminListings();
    renderProperties();
    setFormMessage($("#listingFormMessage"), "Galería guardada. La primera imagen es ahora la portada publicada.");
    showToast("Galería y orden actualizados.");
  } catch (error) {
    setFormMessage($("#listingFormMessage"), error.message, true);
  } finally {
    form.dataset.saving = "false";
    form.inert = false;
    form.removeAttribute("aria-busy");
    setButtonLoading(button, false);
  }
}

function validateImageFile(file) {
  if (!file) return;
  if (!IMAGE_TYPES.has(file.type)) {
    throw new Error(t("invalidImageType"));
  }
  if (file.size > IMAGE_ORIGINAL_MAX_BYTES) {
    throw new Error(t("imageTooLarge"));
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(t("apiError")));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(t("invalidImageType")));
    };
    image.src = url;
  });
}

async function compressImageFile(file) {
  validateImageFile(file);
  const image = await loadImageElement(file);
  const maxSide = 1400;
  const baseRatio = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  for (const scale of [1, 0.84, 0.7]) {
    const ratio = baseRatio * scale;
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.78, 0.66, 0.54, 0.44]) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (blob && blob.size <= IMAGE_MAX_BYTES) return blob;
    }
  }
  throw new Error(t("imageTooLarge"));
}

async function readImageFile(file) {
  const blob = await compressImageFile(file);
  return {
    imageDataUrl: await blobToDataUrl(blob),
    imageType: blob.type || "image/webp",
    imageSize: blob.size,
  };
}

async function readImageFiles(files) {
  const list = Array.from(files || []);
  if (list.length > IMAGE_MAX_COUNT) {
    throw new Error(t("tooManyImages"));
  }
  const images = new Array(list.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < list.length) {
      const index = cursor;
      cursor += 1;
      images[index] = await readImageFile(list[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, list.length) }, worker));
  return { images };
}

async function getFormImagePayload(form) {
  const cached = safeParseImages(form.dataset.currentImages);
  if (cached.length) return { images: cached };
  const files = formField(form, "imageFile")?.files || [];
  if (!files.length) return {};
  return readImageFiles(files);
}

async function getListingImagePayload(form) {
  const images = safeParseImages(form.dataset.currentImages);
  if (listingFormRecordId(form) && form.dataset.mediaDirty !== "true") return { preserveImages: true };
  return images.length
    ? { images, imageMetadata: normalizedImageMetadata(form.dataset.imageMetadata, images.length) }
    : { removeImage: true, imageMetadata: [] };
}

async function listingSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = event.submitter;
  const privateSave = Boolean(submit && submit === $("#savePrivateChanges") && !submit.hidden);
  if (!privateSave && submit !== $("#listingSubmitButton")) return;
  if (form.dataset.savingDraft === "true") return;
  if (!formImagesReady(form, $("#listingFormMessage"))) return;
  const field = (name) => formField(form, name);
  if (form.dataset.saving === "true" || $("#listingPublishDialog").open) return;
  const id = listingFormRecordId(form);
  const currentProperty = id ? state.properties.find((property) => property.id === id) : null;
  if (form.dataset.importPropertyId && (!currentProperty || form.dataset.importPropertyId !== id)) {
    setFormMessage($("#listingFormMessage"), state.lang === "en"
      ? "Reopen this listing from EasyBroker to continue." : "Vuelve a abrir esta ficha desde EasyBroker para continuar.", true);
    return;
  }
  if (privateSave && (!currentProperty || (currentProperty.isPublic && ["active","featured"].includes(currentProperty.status)))) return;
  const developmentMode = listingFormIsDevelopment(form);
  field("publicationSection").value = developmentMode ? "developments" : "properties";
  const message = $("#listingFormMessage");
  setFormMessage(message, "");
  if (!form.reportValidity()) return;
  const currency = developmentMode ? "USD" : field("currency").value || null;
  const price = developmentMode ? null : field("price").value === "" ? null : Number(field("price").value);
  const priceUnit = developmentMode ? "total" : field("priceUnit").value || null;
  // Omitted fields tell the PUT to preserve the original DB columns, including legacy nulls.
  const priceFields = { currency, price, priceUnit };
  if (currentProperty) {
    for (const name of Object.keys(priceFields)) {
      if (developmentMode || priceFields[name] === (currentProperty[name] ?? null)) delete priceFields[name];
    }
  }
  if (!developmentMode && Object.hasOwn(priceFields, "price") && price === null && !field("priceOnRequest")?.checked) {
    setFormMessage(message, t("missingPrice"), true);
    return;
  }
  if (!developmentMode && price !== null && (!Number.isFinite(price) || price < 0)) {
    setFormMessage(message, "Revisa el precio ingresado.", true);
    return;
  }
  const amountChanged = Object.hasOwn(priceFields, "price") && price !== null;
  if (!developmentMode && (
    ((amountChanged || Object.hasOwn(priceFields, "currency")) && !["USD", "MXN"].includes(currency))
    || ((amountChanged || Object.hasOwn(priceFields, "priceUnit")) && !["total", "sqm"].includes(priceUnit))
  )) {
    setFormMessage(message, "Confirma la moneda y la base del precio que estas modificando.", true);
    return;
  }
  const latitude = field("latitude").value === "" ? null : Number(field("latitude").value);
  const longitude = field("longitude").value === "" ? null : Number(field("longitude").value);
  if ((latitude === null) !== (longitude === null) || (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180))) {
    setFormMessage(message, "Ingresa una latitud y longitud válidas, o deja ambas vacías.", true);
    return;
  }
  if (field("description").value.length > DESCRIPTION_MAX_LENGTH || field("descriptionEn").value.length > DESCRIPTION_MAX_LENGTH) {
    setFormMessage(message, `La descripción no debe superar ${DESCRIPTION_MAX_LENGTH.toLocaleString("es-MX")} caracteres.`, true);
    return;
  }
  const keywords = parseKeywordInput(field("keywords").value);
  saveListingDraft();
  if (!privateSave && !await confirmListingPublication(form)) return;
  if (!privateSave && field("isPublic").checked && form.dataset.currentImages === "[]") {
    const photos = field("imageFile");
    const panel = photos.closest("details");
    if (panel) panel.open = true;
    const error = state.lang === "en" ? "Add at least one photo to publish. You can also save a private draft." : "Agrega al menos una foto para publicar. También puedes guardar un borrador privado.";
    setFormMessage(message, error, true);
    showToast(error, "error");
    photos.focus({ preventScroll: true });
    photos.scrollIntoView({ behavior: "instant", block: "center" });
    return;
  }
  const payload = {
    title: field("title").value.trim(),
    titleEn: field("titleEn").value.trim(),
    publicationSection: developmentMode ? "developments" : "properties",
    developmentId: field("developmentId")?.value || "",
    linkedPropertyIds: developmentMode ? selectedDevelopmentPropertyIds(form) : [],
    type: field("type").value,
    state: field("state").value,
    city: field("city").value,
    zone: field("zone").value,
    neighborhood: field("neighborhood").value,
    address: field("address").value.trim(),
    latitude,
    longitude,
    mapPlace: field("mapPlace").value,
    locationPrecision: field("publicLocationPrecision")?.value || "approximate",
    googleMapsUrl: googleMapsSearchUrl(mapQueryFromForm(form)),
    operation: developmentMode ? "sale" : field("operation").value,
    status: privateSave ? "draft" : field("status").value,
    isPublic: !privateSave && field("isPublic").checked,
    ...(privateSave ? { savePrivately:true } : {}),
    ...priceFields,
    beds: developmentMode ? 0 : Number(field("beds").value || 0),
    baths: developmentMode ? 0 : Number(field("baths").value || 0),
    parking: developmentMode ? 0 : Number(field("parking").value || 0),
    area: developmentMode ? 0 : Number(field("area").value || 0),
    lot: developmentMode ? 0 : Number(field("lot").value || 0),
    mls: field("mls").value.trim(),
    amenities: field("amenities").value.trim(),
    editDevelopmentAmenities: developmentMode,
    ...(developmentMode ? { developmentData:{ amenitiesPlanned:field("amenitiesPlanned").checked } } : {}),
    keywords,
    featured: field("featured").checked,
    description: field("description").value.trim(),
    descriptionEn: field("descriptionEn").value.trim(),
    badges: ["new"],
    expectedUpdatedAt: form.dataset.expectedUpdatedAt || currentProperty?.updatedAt || null,
    catalogData: {
      locationId: field("commercialLocationId")?.value || "",
      salesModality: field("salesModality")?.value || "unclassified",
      rentPeriod: field("rentPeriod")?.value || "unclassified",
      priceOnRequest: Boolean(field("priceOnRequest")?.checked),
      homeOrder: field("homeOrder")?.value || "",
    },
  };
  if (currentProperty && form.dataset.developmentLinksDirty !== "true") delete payload.linkedPropertyIds;
  if (!developmentMode && (form.dataset.classificationDirty === "true" || form.dataset.developmentLinkDirty === "true")) {
    payload.classificationChanged = true;
    payload.clearCommercialLocation = !payload.catalogData.locationId;
  } else if (!developmentMode && currentProperty && $("#listingMainArea")) {
    // Opening a reviewed directory assignment must not rewrite the original relation.
    payload.catalogData.locationId = currentProperty.catalogData?.locationId || (currentProperty.easyBrokerId && !currentProperty.portalAreaId ? payload.catalogData.locationId : "");
    delete payload.developmentId;
  }
  if (currentProperty && !developmentMode && !payload.developmentId) {
    if (form.dataset.developmentLinkDirty === "true") payload.unlinkDevelopment = true;
    else delete payload.developmentId;
  }
  const idempotencyKey = id ? "" : form.dataset.idempotencyKey || globalThis.crypto?.randomUUID?.() || `listing-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  if (!id) form.dataset.idempotencyKey = idempotencyKey;
  form.dataset.saving = "true";
  form.inert = true;
  form.setAttribute("aria-busy", "true");
  form.dataset.persistentMediaDirty = "true";
  saveListingDraft();
  const entityLabel = developmentMode ? "desarrollo" : "publicación";
  setButtonLoading(submit, true, `Guardando ${entityLabel}...`);
  const operation = beginOperation(`Guardando ${entityLabel}`, payload.title);
  updateFormProgress(submit, 18, `Preparando ${entityLabel}`, "Validando los datos y conservando el borrador local.");
  setFormMessage(message, `Guardando ${entityLabel}, por favor espera...`);
  const slowTimer = window.setTimeout(() => {
    setFormMessage(message, "El guardado está tardando más de lo normal. No cierres esta ventana.");
  }, 12000);
  let savedSuccessfully = false;
  let savedSection = payload.publicationSection;
  let savedStatus = payload.status;
  try {
    Object.assign(payload, await getListingImagePayload(form));
    updateFormProgress(submit, 42, "Preparando galería", "Las imágenes nuevas se validarán y protegerán en el servidor.");
    updateFormProgress(submit, 58, "Guardando en la base de datos", "No cierres esta ventana hasta recibir la confirmación.");
    const data = await api(id ? `/api/admin/properties/${encodeURIComponent(id)}` : "/api/admin/properties", {
      method: id ? "PUT" : "POST",
      body: payload,
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
      timeoutMs: 60000,
    });
    let saved = data.property;
    let videoWarning = "";
    if (field("videoFile")?.files?.length || form.dataset.removeVideo === "true") {
      updateFormProgress(submit, 78, "Guardando video", "El video se almacena por separado para mantener ligero el catálogo.");
      try {
        const videoResult = await persistListingVideo(saved.id, form);
        if (videoResult?.property) saved = videoResult.property;
      } catch (videoError) {
        videoWarning = `La ficha se guardó. El video sigue pendiente. ${videoError.message} Puedes volver a guardar desde este editor.`;
      }
    }
    updateFormProgress(submit, 92, "Actualizando inventario", "La publicación ya fue guardada; estamos actualizando el panel.");
    savedSection = saved.publicationSection || savedSection;
    savedStatus = saved.status;
    const existingIndex = state.properties.findIndex((property) => property.id === saved.id);
    if (existingIndex >= 0) state.properties.splice(existingIndex, 1, saved);
    else state.properties.unshift(saved);
    clearListingDraft();
    if (videoWarning) {
      setListingFormRecordId(form, saved.id);
      form.dataset.draftSlot = `edit-${saved.id}`;
      form.dataset.expectedUpdatedAt = saved.updatedAt || "";
      form.dataset.dirty = "true";
      setFormMessage(message, videoWarning, true);
      setFormMessage($("#listingVideoMessage"), videoWarning, true);
      showToast(videoWarning, "error");
      return;
    }
    if (form.dataset.importPropertyId) {
      form.dataset.expectedUpdatedAt = saved.updatedAt || "";
      if (field("videoFile")) field("videoFile").value = "";
      form.dataset.dirty = "false";
      form.dataset.contentDirty = "false";
    } else resetListingForm(false);
    delete form.dataset.idempotencyKey;
    renderAdminListingFilters();
    renderAdminListings();
    renderProperties();
    const savedMessage = state.lang === "en"
      ? (saved.isPublic && saved.status === "active" ? "Published on the website." : "Saved privately in inventory.")
      : (saved.isPublic && saved.status === "active"
        ? (developmentMode ? "Desarrollo publicado en la web." : "Propiedad publicada en la web.")
        : "Ficha guardada en privado en el inventario.");
    setFormMessage(message, savedMessage);
    showToast(savedMessage);
    savedSuccessfully = true;
    void api("/api/admin/stats").then((stats) => {
      state.stats = stats;
      renderStats();
    }).catch(() => null);
  } catch (error) {
    if (error.status === 409 && id && $("#listingConflict")) {
      $("#listingConflict").hidden = false;
      $("#listingConflictContent").textContent = "La versión guardada cambió. Tu borrador y su versión original se conservan; compara antes de continuar.";
    }
    const errorMessage = error.message || "No se pudo guardar la publicación. Revisa la información e intenta nuevamente.";
    setFormMessage(message, errorMessage, true);
    showToast(errorMessage, "error");
  } finally {
    operation.remove();
    window.clearTimeout(slowTimer);
    form.dataset.saving = "false";
    form.inert = false;
    form.removeAttribute("aria-busy");
    setButtonLoading(submit, false);
    if (savedSuccessfully) {
      const hadContext = state.listingReturnContext?.userId === state.session?.id;
      restoreListingReturnContext(savedSection === "developments" ? "developments" : "properties");
      if (!hadContext && ["draft", "archived"].includes(savedStatus)) {
        state.adminListingFilters.status = savedStatus;
        renderAdminListingFilters();
        renderAdminListings();
      }
    }
  }
}

async function compareListingConflict() {
  const form = $("#listingForm");
  const id = listingFormRecordId(form);
  const generation = form.dataset.draftGeneration;
  const userId = state.session?.id;
  if (!id || form.dataset.comparingConflict === "true") return;
  const output = $("#listingConflictContent");
  form.dataset.comparingConflict = "true";
  setButtonLoading($("#compareListingConflict"), true, "Consultando versión...");
  try {
    const data = await api("/api/admin/properties", { retry: false });
    if (state.session?.id !== userId || listingFormRecordId(form) !== id || form.dataset.draftGeneration !== generation) return;
    const latest = data.properties?.find((item) => item.id === id);
    if (!latest) { output.textContent = "El registro ya no está disponible. Tu borrador permanece intacto."; return; }
    const fields = [["title", "titleEs", "Título"], ["type", "type", "Tipo"], ["operation", "operation", "Operación"], ["price", "price", "Precio"], ["currency", "currency", "Moneda"], ["zone", "zone", "Zona física"], ["city", "city", "Ciudad"], ["address", "address", "Dirección"], ["description", "descriptionEs", "Descripción"], ["status", "status", "Estado"]];
    const changes = fields.filter(([name, key]) => String(formField(form, name)?.value ?? "") !== String(latest[key] ?? ""));
    output.innerHTML = `<p>Versión del editor: ${escapeHtml(form.dataset.expectedUpdatedAt || "No informada")} · Versión actual: ${escapeHtml(latest.updatedAt || "No informada")}</p><p>La comparación no reemplaza campos ni autoriza sobrescribir. Revisa también el historial para imágenes y otros cambios.</p>${changes.length ? `<dl>${changes.map(([name, key, label]) => `<dt><strong>${label}</strong></dt><dd><strong>Tu borrador:</strong> ${escapeHtml(formField(form, name)?.value || "Sin dato")}</dd><dd><strong>Guardado:</strong> ${escapeHtml(latest[key] ?? "Sin dato")}</dd>`).join("")}</dl>` : "<p>No hay diferencias en los campos de texto comparados. Puede haber cambios en galería, relaciones o disponibilidad.</p>"}`;
  } catch (error) {
    if (state.session?.id === userId && listingFormRecordId(form) === id && form.dataset.draftGeneration === generation) output.textContent = `No se pudo consultar la versión actual: ${error.message}. Se conserva el borrador.`;
  } finally {
    form.dataset.comparingConflict = "false";
    setButtonLoading($("#compareListingConflict"), false);
  }
}

async function improveListingDescription(fieldName, button) {
  const form = $("#listingForm");
  const field = formField(form, fieldName);
  if (!field?.value.trim()) {
    setFormMessage($("#listingAiMessage"), "Escribe primero la descripción que deseas mejorar.", true); return;
  }
  const original = field.value;
  const requestId = ++listingAiRequestId;
  const slot = listingDraftSlot(form);
  const generation = form.dataset.draftGeneration;
  saveListingDraft();
  setButtonLoading(button, true, "Mejorando...");
  setFormMessage($("#listingAiMessage"), "");
  try {
    const result = await api("/api/admin/ai/improve-description", {
      method: "POST", timeoutMs: 55000,
      body: { title: formField(form, fieldName === "descriptionEn" ? "titleEn" : "title").value, description: original, language: fieldName === "descriptionEn" ? "en" : "es" },
    });
    if (listingDraftSlot(form) !== slot || form.dataset.draftGeneration !== generation || requestId !== listingAiRequestId) return;
    listingAiProposal = { fieldName, original, slot, generation };
    $("#listingAiSources").innerHTML = "";
    $("#listingAiSuggestion").value = result.description;
    $("#listingAiReview").hidden = false;
    $("#listingAiReview").scrollIntoView({ behavior: "smooth", block: "nearest" });
    setFormMessage($("#listingAiMessage"), "Revisa la propuesta. El texto original no cambiará hasta que la apliques.");
  } catch (error) {
    if (listingDraftSlot(form) === slot && form.dataset.draftGeneration === generation && requestId === listingAiRequestId) setFormMessage($("#listingAiMessage"), error.message, true);
  } finally { setButtonLoading(button, false); }
}

async function translateListingToEnglish(descriptionOnly = false) {
  const form = $("#listingForm");
  const button = $(descriptionOnly ? "#translateListingDescription" : "#translateListingToEnglish");
  const title = formField(form, "title").value.trim();
  const description = formField(form, "description").value.trim();
  const generation = form.dataset.draftGeneration;
  const slot = listingDraftSlot(form);
  const previousTitleEn = formField(form, "titleEn").value;
  const previousDescriptionEn = formField(form, "descriptionEn").value;
  if (!title || !description) {
    setFormMessage($("#listingFormMessage"), "Completa primero el título y la descripción en español.", true);
    return;
  }
  setButtonLoading(button, true, "Traduciendo...");
  try {
    const result = await api("/api/admin/ai/translate-property", {
      method: "POST",
      body: { title, description, entityType: form.dataset.listingMode === "development" ? "development" : "property", entityId: listingFormRecordId(form) },
      timeoutMs: 60000,
    });
    if (listingDraftSlot(form) !== slot || form.dataset.draftGeneration !== generation) return;
    if (formField(form, "titleEn").value !== previousTitleEn || formField(form, "descriptionEn").value !== previousDescriptionEn || formField(form, "title").value.trim() !== title || formField(form, "description").value.trim() !== description) {
      setFormMessage($("#listingFormMessage"), "El texto cambió mientras se traducía. Se conservaron tus cambios; vuelve a traducir si lo necesitas.", true); return;
    }
    if (!descriptionOnly) formField(form, "titleEn").value = result.titleEn;
    formField(form, "descriptionEn").value = result.descriptionEn;
    form.dataset.contentDirty = "true";
    saveListingDraft();
    setFormMessage($("#listingFormMessage"), "Traducción generada. Revísala antes de guardar.");
  } catch (error) {
    if (listingDraftSlot(form) === slot && form.dataset.draftGeneration === generation) setFormMessage($("#listingFormMessage"), error.message, true);
  } finally {
    setButtonLoading(button, false);
  }
}

function editListing(id) {
  if (!canManageListings()) { showToast("Tu rol no permite editar publicaciones.", "error"); return; }
  const property = state.properties.find((item) => item.id === id);
  if (!property) return;
  if ($("#listingForm").dataset.saving === "true" || $("#listingForm").dataset.savingDraft === "true") return;
  if ($("#listingForm").dataset.dirty === "true") saveListingDraft();
  const publicationSection = property.publicationSection || (property.type === "Desarrollo" ? "developments" : "properties");
  const editSection = publicationSection === "developments" ? "new-development" : "new-property";
  const editingImport = state.adminSection === "easybroker" && !!property.easyBrokerId;
  if (state.adminSection !== editSection) setAdminSection(editSection, undefined, editingImport);
  if (state.adminSection !== editSection) return;
  if (state.listingReturnContext) state.listingReturnContext.focusId = id;
  const form = $("#listingForm");
  resetListingForm(false);
  if (property.easyBrokerId) form.dataset.importPropertyId = id;
  form.dataset.draftSlot = `edit-${id}`;
  form.dataset.draftSection = editSection;
  form.dataset.expectedUpdatedAt = property.updatedAt || "";
  form.dataset.developmentLinksDirty = "false";
  form.dataset.developmentLinkDirty = "false";
  const field = (name) => formField(form, name);
  setListingFormRecordId(form, property.id);
  field("title").value = property.titleEs || property.title || "";
  field("titleEn").value = property.titleEnStored ?? property.titleEn ?? "";
  field("publicationSection").value = publicationSection;
  field("status").value = property.status === "featured" ? "active" : property.status || "active";
  configureListingFormMode(editSection);
  if (publicationSection === "developments") {
    const targetDevelopmentId = developmentRecordId(property);
    setSelectedDevelopmentPropertyIds(
      state.properties
        .filter((candidate) => candidate.publicationSection !== "developments" && candidate.developmentId === targetDevelopmentId)
        .map((candidate) => candidate.id),
      form
    );
    renderDevelopmentPropertyLinker();
  } else {
    setSelectedDevelopmentPropertyIds([], form);
  }
  field("type").value = property.type;
  setLocationFormValues(form, property);
  field("operation").value = property.operation;
  if ($("#listingMainArea")) {
    const parent = state.properties.find(p=>p.id===property.portalDevelopmentId);
    const linked = property.portalDevelopmentId !== undefined ? (parent ? developmentRecordId(parent) : "") : property.developmentId;
    const locations=window.PccListingDevelopmentLocation;
    const sourceArea=property.easyBrokerId && window.PccInventory.locationId(property.zone?.split(",")[0]);
    listingParentOptions(form,linked,locations.areaOf(parent) || locations.areaOf(property) || sourceArea,property);
  } else if (field("commercialLocationId")) field("commercialLocationId").value = property.catalogData?.locationId || "";
  if (field("salesModality")) field("salesModality").value = property.catalogData?.salesModality || "unclassified";
  if (field("rentPeriod")) field("rentPeriod").value = property.catalogData?.rentPeriod || "unclassified";
  if (field("priceOnRequest")) field("priceOnRequest").checked = property.catalogData?.priceOnRequest === true;
  if (field("homeOrder")) field("homeOrder").value = property.catalogData?.homeOrder ?? "";
  if (field("publicLocationPrecision")) field("publicLocationPrecision").value = property.locationPrecision || "approximate";
  field("price").required = publicationSection !== "developments" && !field("priceOnRequest")?.checked && property.price != null;
  field("isPublic").checked = property.isPublic !== false;
  for (const name of ["currency", "priceUnit"]) {
    const control = field(name);
    control.value = property[name] ?? "";
    control.required = publicationSection !== "developments" && property[name] != null;
  }
  field("price").value = property.price ?? "";
  field("address").value = property.address || "";
  field("latitude").value = property.latitude ?? "";
  field("longitude").value = property.longitude ?? "";
  field("mapPlace").value = property.mapPlace || "";
  if ($("#listingMainArea")) {
    const original = property.independentLocation || property;
    form.independentLocation = Object.fromEntries([...LOCATION_FIELD_ORDER,"address","latitude","longitude","mapPlace","publicLocationPrecision"].map(name=>[name,String((name==="publicLocationPrecision"?original.locationPrecision:original[name]) ?? "")]));
  }
  applyListingDevelopmentLocation(form, { onlyMissing: true });
  updateMapPickerForForm(form);
  if (!field("latitude").value && !field("longitude").value && property.address) {
    const picker = form.querySelector("[data-map-picker]");
    if (picker) void geocodeMapAddress(picker);
  }
  field("imageFile").value = "";
  form.dataset.currentImages = JSON.stringify(storedImages(property));
  form.dataset.imageMetadata = JSON.stringify(normalizedImageMetadata(property.imageMetadata, storedImages(property).length));
  form.dataset.removeImage = "false";
  form.dataset.mediaDirty = "false";
  form.dataset.contentDirty = "false";
  form.dataset.persistentMediaDirty = "true";
  updateListingImagePreview(storedImages(property));
  clearListingVideoObjectUrl(form);
  field("videoFile").value = "";
  form.dataset.removeVideo = "false";
  form.dataset.existingVideoUrl = property.videoUrl || "";
  renderListingVideoPreview(property.videoUrl ? { url: property.videoUrl, name: "Video publicado", size: property.videoSize } : {});
  setFormMessage($("#listingVideoMessage"), property.videoUrl ? "El video está publicado y aparecerá antes de la galería." : "");
  if ($("#saveListingImages")) $("#saveListingImages").hidden = true;
  field("beds").value = property.beds || "";
  field("baths").value = property.baths || "";
  field("parking").value = property.parking || "";
  field("area").value = property.area || "";
  field("lot").value = property.lot || "";
  field("mls").value = property.mls || "";
  field("amenitiesPlanned").checked = property.developmentData?.amenitiesPlanned === true;
  field("amenities").value = [...new Set([...(property.amenities || []), ...(property.publicationSection === "developments" ? property.developmentData?.amenities || [] : [])])].join(", ");
  field("keywords").value = Array.isArray(property.keywords) ? property.keywords.join(", ") : "";
  if (property.easyBrokerId && $("#listingInternalKeywords")) window.PccEasyBroker?.editorKeywords($("#listingInternalKeywords"),property.easyBrokerId,{api,lang:state.lang,confirmAction});
  field("featured").checked = Boolean(property.featured);
  field("description").value = property.descriptionEs || property.description || "";
  field("descriptionEn").value = property.descriptionEnStored ?? property.descriptionEn ?? "";
  setListingFormRecordId(form, property.id);
  form.dataset.dirty = "false";
  renderListingKeywordChips();
  updateListingDescriptionCounter();
  setListingQualityPreview(property);
  void restoreListingDraft(`edit-${id}`);
  if (editingImport) updateAdminShell();
  form.scrollIntoView({ behavior: editingImport ? "instant" : "smooth", block: "start" });
  if (editingImport) {
    // Build the optional inventory helpers only after the editor can paint.
    const generation = form.dataset.draftGeneration;
    requestAnimationFrame(() => setTimeout(() => {
      if (state.adminSection === editSection && form.dataset.draftGeneration === generation) mountAdminInventory();
    },0));
  }
}

async function deleteListing(id) {
  const property = state.properties.find((item) => item.id === id);
  const developmentMode = property?.publicationSection === "developments";
  const title = state.lang === "en"
    ? developmentMode ? "Delete development" : "Delete property"
    : developmentMode ? "Eliminar desarrollo" : "Eliminar propiedad";
  if (!(await confirmAction(t("confirmDelete"), title))) return;
  try {
    await api(`/api/admin/properties/${encodeURIComponent(id)}`, { method: "DELETE" });
    const editingCurrent = listingFormRecordId() === id;
    if (editingCurrent) {
      resetListingForm(true);
      setAdminSection(developmentMode ? "developments" : "properties");
    }
    await renderPanel();
    showToast(t("listingDeleted"));
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function updateListingStatus(id, status) {
  const property = state.properties.find((item) => item.id === id);
  const operation = beginOperation(status === "active" ? "Activando publicación" : "Actualizando estado", property?.titleEs || property?.title || "");
  try {
    const data = await api(`/api/admin/properties/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: { status, isPublic: status === "active" },
    });
    const index = state.properties.findIndex((property) => property.id === id);
    if (index >= 0 && data.property) state.properties.splice(index, 1, data.property);
    renderProperties();
    renderAdminListingFilters();
    renderAdminListings();
    renderDevelopmentPropertyLinker();
    showToast(status === "active" ? "Publicación activada y visible en el sitio." : t("listingSaved"));
    void api("/api/admin/stats").then((stats) => {
      state.stats = stats;
      renderStats();
    }).catch(() => null);
  } catch (error) {
    showToast(error.message, "error");
  } finally { operation.remove(); }
}

async function setListingVisibility(input) {
  const property = state.properties.find((item) => item.id === input.dataset.listingVisibility);
  if (!property) return;
  const visible = input.checked;
  if (visible && property.status !== "active" && !(await confirmAction("Esta acción activará la publicación y la hará visible en el sitio. ¿Continuar?", "Publicar en la web"))) {
    input.checked = false; return;
  }
  input.disabled = true;
  const operation = beginOperation(visible ? "Publicando en la web" : "Ocultando de la web", property.titleEs || property.title || "");
  try {
    const result = await api(`/api/admin/properties/${encodeURIComponent(property.id)}/status`, {
      method: "PATCH", body: { status: visible ? "active" : property.status, isPublic: visible },
    });
    state.properties.splice(state.properties.findIndex((item) => item.id === property.id), 1, result.property);
    renderAdminListings();
    renderProperties();
    showToast(visible ? "Publicación visible en la web." : "Publicación oculta. Sigue disponible en tu inventario.");
  } catch (error) {
    input.checked = property.isPublic && property.status === "active";
    showToast(error.message, "error");
  } finally { operation.remove(); input.disabled = false; }
}

async function toggleListingFeatured(id, featured) {
  const property = state.properties.find((item) => item.id === id);
  const operation = beginOperation(featured ? "Destacando publicación" : "Retirando de destacadas", property?.titleEs || property?.title || "");
  try {
    await api(`/api/admin/properties/${encodeURIComponent(id)}/featured`, {
      method: "PATCH",
      body: { featured },
    });
    await renderPanel();
    renderProperties();
    showToast(featured ? "Propiedad destacada." : "Propiedad retirada de destacadas.");
  } catch (error) {
    showToast(error.message, "error");
  } finally { operation.remove(); }
}

async function duplicateListing(id) {
  try {
    await api(`/api/admin/properties/${encodeURIComponent(id)}/duplicate`, { method: "POST" });
    await renderPanel();
    showToast("Se creó una copia en estado borrador.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function approveRequest(id) {
  try {
    await api(`/api/admin/requests/${encodeURIComponent(id)}/approve`, { method: "POST" });
    await renderPanel();
    renderProperties();
    showToast(t("requestApproved"));
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function rejectRequest(id) {
  try {
    await api(`/api/admin/requests/${encodeURIComponent(id)}/reject`, { method: "POST" });
    await renderPanel();
    showToast(t("requestRejected"));
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function updateLeadStatus(id, status) {
  try {
    await api(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { status },
    });
    await renderPanel();
    if (inquiryFilterResults) await refreshInquiryFilters();
    showToast(t("leadUpdated"));
  } catch (error) {
    showToast(error.message, "error");
  }
}

function saleRemovalButton(source, id) {
  if (!isFullAdministrator()) return "";
  return `<button type="button" class="mini-button danger" data-remove-sale="${escapeHtml(id)}" data-sale-source="${source}">${state.lang === "en" ? "Delete request" : "Eliminar solicitud"}</button>`;
}

async function removeSaleRequest(button) {
  if (!isFullAdministrator() || button.disabled) return;
  const { saleSource, removeSale: id } = button.dataset;
  const rows = saleSource === "requests" ? state.requests : state.guestSaleRequests;
  const item = rows.find(row => row.id === id);
  if (!item || !["requests", "guest-sale-requests"].includes(saleSource)) return;
  const en = state.lang === "en";
  const name = item.title || item.sellerName || id;
  if (!await confirmAction(en
    ? `Delete the request “${name}”? The contact and any listing already created will be kept. This cannot be undone.`
    : `¿Eliminar la solicitud «${name}»? Se conservarán el contacto y la ficha que ya se haya creado. Esta acción no se puede deshacer.`,
    en ? "Delete request" : "Eliminar solicitud")) return;
  button.disabled = true;
  try {
    await api(`/api/admin/${saleSource}/${encodeURIComponent(id)}`, { method: "DELETE", retry: false });
    await renderPanel();
    showToast(en ? "Request deleted." : "Solicitud eliminada.");
  } catch (error) { showToast(error.message, "error"); }
  finally { button.disabled = false; }
}

async function deleteAllInquiries() {
  const button = $("#deleteAllLeads");
  if (!isFullAdministrator() || button.disabled) return;
  const dialog = $("#removeInquiriesDialog");
  const word = $("#removeInquiriesWord");
  const confirm = $("#confirmRemoveInquiries");
  const en = state.lang === "en";
  button.disabled = true;
  try {
    const { count, token } = await api("/api/admin/leads/deletion-preview", { cache: "no-store" });
    if (!count) { await renderPanel(); return; }
    if (!button.isConnected || state.adminSection !== "leads") return;
    $("#removeInquiriesInfo").textContent = en
      ? `This permanently deletes all ${count} inquiries, including those outside the current filters. Contacts, sale requests and listings will stay intact.`
      : `Se eliminarán definitivamente las ${count} asesorías, incluso las que no ves con los filtros actuales. Se mantienen los contactos, las solicitudes de venta y las publicaciones.`;
    word.value = "";
    confirm.disabled = true;
    word.oninput = () => { confirm.disabled = word.value.trim() !== "ELIMINAR"; };
    dialog.returnValue = "";
    dialog.showModal();
    await new Promise(resolve => dialog.addEventListener("close", resolve, { once: true }));
    if (dialog.returnValue !== "delete" || word.value.trim() !== "ELIMINAR") return;
    const result = await api("/api/admin/leads", { method: "DELETE", body: { confirm: "ELIMINAR", token }, retry: false });
    clearInquiryContactFilters();
    state.leadFilter = "all";
    state.adminLeadStatusFilter = state.adminLeadPriorityFilter = "all";
    await renderPanel();
    showToast(en ? `${result.deleted} inquiries deleted.` : `Asesorías eliminadas · ${result.deleted}`);
  } catch (error) { showToast(error.message, "error"); }
  finally { button.disabled = false; }
}

async function deleteLead(id) {
  if (!(await confirmAction(t("confirmDeleteLead"), "Eliminar solicitud"))) return;
  try {
    await api(`/api/admin/leads/${encodeURIComponent(id)}`, { method: "DELETE" });
    await renderPanel();
    if (inquiryFilterResults) await refreshInquiryFilters();
    showToast(t("leadDeleted"));
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function respondToRequest(requestTable, requestId) {
  const modal = $("#responseModal");
  const form = $("#responseForm");
  const item = requestTable === "seller_request"
    ? state.requests.find((request) => request.id === requestId)
    : requestTable === "guest_sale_request"
      ? state.guestSaleRequests.find((request) => request.id === requestId)
      : state.leads.find((lead) => lead.id === requestId);
  if (!modal || !form || !item) return;
  const section = state.adminSection;
  const userId = state.session?.id;
  await loadAdminResources(["documents", "generalFiles", "propertyFiles", "developmentFiles", "users"], section);
  if (state.adminSection !== section || state.session?.id !== userId) return;
  populateAdminStaff();
  form.reset();
  form.requestTable.value = requestTable;
  form.requestId.value = requestId;
  form.status.value = item.status === "new" || item.status === "pending" ? "contacted" : item.status;
  ensureSelectOption(form.status, form.status.value);
  form.priority.value = item.priority || "medium";
  ensureSelectOption(form.assignedTo, item.assignedTo || "");
  form.assignedTo.value = item.assignedTo || "";
  const guestRequest = requestTable === "guest_sale_request";
  const guestCanReceiveEmail = guestRequest && Boolean(String(item.email || "").trim());
  const notifyLabel = form.notifyUser.closest("label");
  form.notifyUser.checked = !guestRequest || guestCanReceiveEmail;
  form.notifyUser.disabled = guestRequest && !guestCanReceiveEmail;
  notifyLabel.hidden = guestRequest && !guestCanReceiveEmail;
  const notifyCopy = notifyLabel.querySelector("span");
  if (notifyCopy) notifyCopy.textContent = guestCanReceiveEmail ? "Enviar aviso por correo al propietario" : "Notificar al propietario";
  $("#responseModalSubtitle").textContent = requestTable === "seller_request"
    ? `${item.sellerName} · ${item.title}`
    : guestRequest
      ? `Venta sin registro · ${item.title}`
      : `${item.name} · ${leadTypeLabel(item.leadType)}`;
  $("#responseRequestContext").innerHTML = requestTable === "seller_request"
      ? `
        <span class="status ${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p><strong>${escapeHtml(item.sellerName)}</strong><br>${escapeHtml(item.email)}<br>${escapeHtml(item.phone)}</p>
        ${item.commercialContext?.locations?.length ? `<p><strong>Contexto de la búsqueda:</strong> ${escapeHtml([...item.commercialContext.locations.map(id => window.PccInventory?.LOCATIONS.find(location => location.id === id)?.name || id), item.commercialContext.type, item.commercialContext.zone].filter(Boolean).join(" · "))}</p>` : ""}
        <p>${escapeHtml(displayLocation(item))}<br>${escapeHtml(item.type)} · ${escapeHtml(item.area)} m² · ${escapeHtml(item.beds)} recámaras</p>
        <p>${escapeHtml(item.description || "")}</p>
      ` : guestRequest
      ? `
        <span class="status ${escapeHtml(item.status)}">${escapeHtml(guestSaleStatusLabel(item.status))}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.location || "")}</p>
        <p><strong>${escapeHtml(item.preferredContact === "whatsapp" ? "WhatsApp" : "Correo")}</strong><br>${escapeHtml(item.email || item.phone || "")}</p>
        <p>${item.email
          ? "Puedes guardar la respuesta y enviarla al correo indicado en la misma acción."
          : "Esta persona eligió WhatsApp. La respuesta quedará en el historial y debe enviarse desde el botón de WhatsApp de la solicitud."}</p>
      ` : `
        <span class="status ${escapeHtml(item.status)}">${escapeHtml(leadStatusLabel(item.status))}</span>
        <h3>${escapeHtml(item.name)}</h3>
        <p>${escapeHtml(item.email || "")}<br>${escapeHtml(item.phone || "")}</p>
        ${renderLeadPayload(item)}
      `;
  const attachmentSelect = $("#responseAttachmentSelect");
  attachmentSelect.innerHTML = `<option value="">Sin adjunto</option>`;
  state.documents.forEach((document) => attachmentSelect.append(new Option(`PDF · ${document.title}`, `document:${document.id}`)));
  state.files.forEach((file) => attachmentSelect.append(new Option(`${file.category} · ${file.name}`, `file:${file.id}`)));
  try {
    const data = await api(`/api/admin/messages/${encodeURIComponent(requestTable)}/${encodeURIComponent(requestId)}`);
    const history = data.messages || [];
    $("#responseMessageHistory").innerHTML = history.length
      ? history
          .map(
            (message) => `
              <article class="timeline-message ${escapeHtml(message.sender_type || "")}">
                <small>${escapeHtml(message.sender_name || message.sender_type)} · ${escapeHtml(formatDate(message.created_at))}</small>
                <p>${escapeHtml(message.message)}</p>
              </article>
            `
          )
          .join("")
      : `<p class="empty-state compact">Todavía no hay mensajes.</p>`;
  } catch (error) {
    $("#responseMessageHistory").innerHTML = `<p class="empty-state">${escapeHtml(error.message)}</p>`;
  }
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".request-context-panel")?.scrollTo({ top: 0 });
  modal.querySelector(".response-form")?.scrollTo({ top: 0 });
  window.requestAnimationFrame(() => form.message.focus({ preventScroll: true }));
  refreshIcons();
}

function closeResponseModal() {
  $("#responseModal").hidden = true;
  if ($$(".modal-backdrop:not([hidden])").length === 0) document.body.classList.remove("modal-open");
  setFormMessage($("#responseFormMessage"), "");
}

async function responseFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  setButtonLoading(submit, true, "Guardando...");
  setFormMessage($("#responseFormMessage"), "");
  try {
    const attachment = form.attachmentId.value;
    const data = await api("/api/admin/messages", {
      method: "POST",
      body: {
        requestTable: form.requestTable.value,
        requestId: form.requestId.value,
        responseType: form.responseType.value,
        message: form.message.value.trim(),
        attachments: attachment ? [attachment] : [],
        status: form.status.value,
        priority: form.priority.value,
        assignedTo: form.assignedTo.value,
        nextAction: form.nextAction.value.trim(),
        createTask: form.createTask.checked,
        dueDate: form.dueDate.value,
        notifyUser: form.notifyUser.checked,
      },
    });
    closeResponseModal();
    await renderPanel();
    showToast(data.delivery?.emailSent
      ? "Respuesta guardada y enviada por correo."
      : data.delivery?.emailStatus === "preferred_channel_whatsapp"
        ? "Respuesta guardada. Continúa por WhatsApp, el medio elegido por el contacto."
      : data.delivery?.emailStatus === "configuration_required"
        ? "Respuesta guardada y aviso interno creado. Configura el correo para enviar avisos externos."
        : form.requestTable.value === "guest_sale_request"
          ? "Seguimiento guardado. No se afirmó un envío externo; contacta por el medio elegido cuando no exista correo disponible."
          : data.delivery?.notificationCreated ? "Respuesta guardada, notificada en el panel y registrada en el historial." : "Respuesta guardada en el historial. No se ha enviado un mensaje externo.");
  } catch (error) {
    setFormMessage($("#responseFormMessage"), error.message, true);
    showToast(error.message, "error");
  } finally {
    setButtonLoading(submit, false);
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const status = $("#intelligentSearchStatus");
  if (!window.PccCatalogAssistant) {
    status.hidden = false;
    status.textContent = state.lang === "en" ? "Search is not ready. Please reload the page." : "El buscador no está listo. Recarga la página.";
    return;
  }
  const input = $("#searchInput");
  const term = input.value.trim();
  if (canSearchExternalProperties() && term) {
    const submit = event.currentTarget.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const matches = await matchExternalProperties(term);
      if (input.value.trim() !== term) return;
      if (matches.length && canSearchExternalProperties()) {
        status.replaceChildren(externalMatchesPanel(matches));
        status.hidden = false;
        input.setAttribute("aria-expanded", "false");
        if ($("#homeSearchSuggestions")) $("#homeSearchSuggestions").hidden = true;
        return;
      }
    } catch {
      showToast(state.lang === "en" ? "External inventory could not be checked." : "No se pudo consultar el inventario externo.");
    } finally { submit.disabled = false; }
  }
  void trackAnalyticsEvent("search_submitted", null, { title: $("#searchInput").value.trim().slice(0, 220) });
  return window.PccCatalogAssistant.search(input.value.trim(), status, input.form.querySelector('button[type="submit"]'));
}

function applyElementFilter(element) {
  resetFilters();
  const filter = element.dataset.filter;
  if (filter === "featured") state.filters.featured = true;
  if (filter === "sale") state.filters.operation = "sale";
  if (filter === "rent") state.filters.operation = "rent";
  if (element.dataset.type) state.filters.type = element.dataset.type;
  if (element.dataset.zone) state.filters.zone = element.dataset.zone;
  renderProperties();
  closeMobileNav();
  const target = hasCategoryFilter() ? $("#categoryPage") : $("#properties");
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function applyToolbarFilters() {
  state.filters.text = $("#propertyKeywordSearch")?.value.trim() || "";
  state.filters.type = $("#filterType")?.value || "";
  state.filters.zone = $("#filterZone")?.value || "";
  state.filters.operation = $("#filterOperation")?.value || "";
  renderProperties();
}

function viewDetails(id) {
  const property = state.properties.find((item) => item.id === id);
  if (!property) return;
  openPropertyDetail(property);
}

function contactAdvisor(id) {
  const property = state.properties.find((item) => item.id === id);
  if (!property) return;
  openPropertyWhatsApp(property);
}

function propertyFacts(property) {
  return [
    displayLocation(property),
    property.type ? displayType(property.type) : "",
    property.beds ? `${property.beds} ${t("bedShort")}` : "",
    property.baths ? `${property.baths} ${t("bathShort")}` : "",
    property.area
      ? `${new Intl.NumberFormat(state.lang === "en" ? "en-US" : "es-MX").format(property.area)} ${t("sqmBuild")}`
      : "",
    property.lot
      ? `${new Intl.NumberFormat(state.lang === "en" ? "en-US" : "es-MX").format(property.lot)} ${t("sqmLot")}`
      : "",
  ].filter(Boolean);
}

function openPropertyDetail(property) {
  state.detailPropertyId = property.id;
  void trackAnalyticsEvent("property_detail", property);
  renderPropertyDetail(property);
  $("#propertyDetailModal").hidden = false;
  document.body.classList.add("modal-open");
}

function closePropertyDetail() {
  state.detailPropertyId = null;
  $("#propertyDetailContent video")?.pause();
  $("#propertyDetailModal").hidden = true;
  document.body.classList.remove("modal-open");
}

function renderPropertyDetail(property) {
  const content = $("#propertyDetailContent");
  if (!content || !property) return;
  const policy = window.PccPresalePolicy?.inquiryPolicy(property, { directory: state.portalDirectory || {}, records: state.properties || [] });
  const isDevelopment = property.publicationSection === "developments";
  const contactActions = `<div class="property-detail-actions"><button class="primary-button" type="button" data-detail-contact="${escapeHtml(property.id)}"><i data-lucide="message-circle"></i><span>${escapeHtml(t("contactWhatsApp"))}</span></button>${!isDevelopment && !policy?.isPresale ? `<button class="ghost-button" type="button" data-tour="${escapeHtml(property.id)}"><i data-lucide="calendar-days"></i><span>${escapeHtml(state.lang === "en" ? "Request a visit" : "Solicitar visita")}</span></button>` : ""}</div>`;
  const description = localizedDescription(property) || "";
  const paragraphs = description
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
  const facts = propertyFacts(property)
    .map((fact) => `<span>${escapeHtml(fact)}</span>`)
    .join("");
  const images = storedImages(property);
  const locationOptions = { lang: state.lang, directory: state.portalDirectory || {}, properties: state.properties || [] };
  const amenitiesSection = window.PccPublicListingDetails?.renderListingAmenities(property, locationOptions, 3) || "";
  const publicLocation = window.PccPublicListingDetails?.resolvePublicLocation(property, locationOptions);
  const locationSection = window.PccPublicListingDetails?.renderPublicLocationSection(property, locationOptions) || "";
  const galleryImages = images;
  const imageMetadata = normalizedImageMetadata(property.imageMetadata, galleryImages.length);
  const gallery = galleryImages
    .map((src, index) => {
      const metadata = imageMetadata[index];
      const caption = [window.PccPresalePolicy?.imagePresentation(property, index, state.lang, src)?.label, state.lang === "en" ? metadata.descriptionEn || metadata.descriptionEs : metadata.descriptionEs].filter(Boolean).join(" · ");
      return `
        <figure class="property-detail-slide">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(caption || `${localizedTitle(property)} ${index + 1}`)}" onerror="this.onerror=null;this.src='${escapeHtml(fallbackImage)}';" />
          ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
        </figure>
      `;
    })
    .join("");
  const mapsUrl = /^https?:\/\//i.test(String(property.googleMapsUrl || ""))
    ? property.googleMapsUrl
    : property.latitude && property.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.latitude},${property.longitude}`)}`
      : "";

  content.innerHTML = `
    <div class="property-detail-layout">
      ${property.videoUrl ? `<section class="property-detail-video"><span class="eyebrow">${state.lang === "en" ? "Video tour" : "Recorrido en video"}</span><video controls playsinline preload="metadata" aria-label="${state.lang === "en" ? "Property video" : "Video de la propiedad"}" src="${escapeHtml(property.videoUrl)}"></video><a class="text-link" href="${escapeHtml(property.videoUrl)}" target="_blank" rel="noopener">${state.lang === "en" ? "Open video" : "Abrir video"}</a></section>` : ""}
      ${galleryImages.length ? `<details class="property-detail-image property-detail-gallery">
        <summary><img src="${escapeHtml(galleryImages[0])}" alt="${escapeHtml((state.lang === "en" ? imageMetadata[0].descriptionEn : "") || imageMetadata[0].descriptionEs || localizedTitle(property))}" /><span>${state.lang === "en" ? "Photo gallery" : "Galería de fotos"} (${galleryImages.length})</span></summary>
        <div class="property-detail-track">${gallery}</div>
      </details>` : ""}
      <div class="property-detail-copy">
        <p class="property-detail-price">${escapeHtml(formatPriceSummary(property))}</p>
        <h2 id="propertyDetailTitle">${escapeHtml(localizedTitle(property))}</h2>
        ${property.mls && window.PccWhatsAppMessage.titleWithMls(localizedTitle(property), property.mls) !== localizedTitle(property) ? `<p class="listing-mls">${escapeHtml(window.PccWhatsAppMessage.titleWithMls("", property.mls))}</p>` : ""}
        ${publicLocation?.compact ? `<p class="property-detail-location">${escapeHtml(publicLocation.compact)}</p>` : ""}
        ${contactActions}
        <div class="property-detail-meta">${facts}</div>
        ${canOpenAdminMap() && mapsUrl ? `<a class="property-detail-map-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener"><i data-lucide="map-pin"></i><span>${escapeHtml(state.lang === "en" ? "Open location in Google Maps" : "Abrir ubicacion en Google Maps")}</span></a>` : ""}
        ${locationSection}
        <div class="property-detail-description">${paragraphs || `<p>${escapeHtml(t("noResults"))}</p>`}</div>
      </div>
      ${amenitiesSection}
    </div>
  `;
  window.PccCatalogMap?.mountListingLocationMaps(content, { request: path => api(path) });
  refreshIcons();
}

function openPropertyWhatsApp(property) {
  const development = property.publicationSection === "developments";
  window.PccInquiry?.open({ propertyId: development ? "" : property.id, developmentId: development ? property.id : property.portalDevelopmentId || property.parentDevelopment?.propertyId || "", propertyTitle: development ? "" : localizedTitle(property), mls: property.mls, propertyType: development ? "" : property.type, zone: property.zone, development: development ? localizedTitle(property) : property.parentDevelopment?.nameEs, intent: property.operation === "rent" ? "rent" : "buy", origin: development ? "development-preview" : "property-preview" }, document.activeElement);
}

function openGeneralWhatsApp(event) {
  event?.preventDefault();
  window.PccInquiry?.open({ origin: "general-contact" }, event?.currentTarget);
}

function syncMobileNavViewport() {
  if (!$("#mainNav").classList.contains("open")) return;
  if (window.innerWidth > 1180) {
    closeMobileNav();
    return;
  }
  const viewport = window.visualViewport;
  document.documentElement.style.setProperty("--public-nav-viewport-height", `${viewport?.height || window.innerHeight}px`);
  document.documentElement.style.setProperty("--public-nav-viewport-top", `${viewport?.offsetTop || 0}px`);
}

function openMobileNav() {
  if (window.innerWidth > 1180 || $("#mainNav").classList.contains("open")) return;
  mobileNavRestoreVersion += 1;
  mobileNavScrollState = { x: window.scrollX || 0, y: window.scrollY || 0 };
  document.body.style.setProperty("--public-nav-scroll-offset", `${-mobileNavScrollState.y}px`);
  document.body.style.setProperty("--public-nav-page-width", `${document.documentElement.clientWidth || window.innerWidth}px`);
  document.documentElement.classList?.add("public-nav-scroll-lock");
  document.body.classList.add("public-nav-open");
  $("#mainHeader").classList.remove("is-hidden");
  $("#mainNav").classList.add("open");
  $("#mainNav").scrollTop = 0;
  $("#menuToggle").setAttribute("aria-expanded", "true");
  syncMobileNavViewport();
}

function closeMobileNav() {
  $("#mainNav").classList.remove("open");
  $("#mainNav").querySelectorAll?.(".public-nav-group[open]").forEach((group) => { group.open = false; });
  $("#menuToggle")?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("public-nav-open");
  document.body.style.removeProperty("--public-nav-scroll-offset");
  document.body.style.removeProperty("--public-nav-page-width");
  document.documentElement.style.removeProperty("--public-nav-viewport-height");
  document.documentElement.style.removeProperty("--public-nav-viewport-top");
  if (mobileNavScrollState) {
    const previous = mobileNavScrollState;
    mobileNavScrollState = null;
    lastScrollY = previous.y;
    const version = ++mobileNavRestoreVersion;
    const returnHref = window.location?.href;
    const restore = () => window.scrollTo({ left: previous.x, top: previous.y, behavior: "instant" });
    const unlock = () => { if (version === mobileNavRestoreVersion) document.documentElement.classList?.remove("public-nav-scroll-lock"); };
    // Reflow the unlocked body before restoring, then settle one frame later.
    // A link navigation or a newly opened menu must retain its own destination.
    void document.body.offsetHeight;
    restore();
    if (window.requestAnimationFrame) window.requestAnimationFrame(() => {
      if (version !== mobileNavRestoreVersion || $("#mainNav").classList.contains("open")) return;
      if (window.location?.href === returnHref) restore();
      window.requestAnimationFrame(unlock);
    });
    else unlock();
  }
}

async function handleSellEntry(event) {
  event.preventDefault();
  if (state.session) {
    await showPanel();
    return;
  }
  openAuth("register");
}

function initializePropertyGallery() {
  const carousel = $("[data-property-carousel]");
  const modal = $("[data-property-gallery-modal]");
  if (!carousel || !modal || carousel.dataset.ready === "true") return;
  carousel.dataset.ready = "true";
  const slides = $$('[data-gallery-slide]');
  const modalImage = modal.querySelector("[data-gallery-modal-image]");
  const mainCounter = carousel.querySelector("[data-gallery-counter]");
  const modalCounter = modal.querySelector("[data-gallery-modal-counter]");
  let activeIndex = 0;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let ignoreClickUntil = 0;
  const modalStage = modal.querySelector(".property-gallery-modal-stage");

  const normalizeIndex = (index) => (index + slides.length) % slides.length;
  const loadDeferredImage = (image) => {
    if (!image?.dataset.gallerySrc) return;
    if (image.dataset.gallerySrcset) {
      image.srcset = image.dataset.gallerySrcset;
      delete image.dataset.gallerySrcset;
    }
    image.src = image.dataset.gallerySrc;
    delete image.dataset.gallerySrc;
  };
  const ensureImage = (index) => {
    const normalized = normalizeIndex(index);
    loadDeferredImage(slides[normalized]?.querySelector("img"));
    $$(`[data-gallery-go="${normalized}"] img`).forEach(loadDeferredImage);
  };
  if ("IntersectionObserver" in window) {
    const thumbnailObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        loadDeferredImage(entry.target);
        thumbnailObserver.unobserve(entry.target);
      });
    }, { rootMargin: "160px" });
    $$('[data-gallery-go] img[data-gallery-src]').forEach((image) => thumbnailObserver.observe(image));
  }
  const applyZoom = () => {
    const ratio = modalImage.naturalWidth / modalImage.naturalHeight || 1;
    const width = Math.min(modalStage.clientWidth, modalStage.clientHeight * ratio);
    const height = width / ratio;
    const limitX = Math.max(0, (width * zoom - modalStage.clientWidth) / 2);
    const limitY = Math.max(0, (height * zoom - modalStage.clientHeight) / 2);
    panX = Math.max(-limitX, Math.min(limitX, panX));
    panY = Math.max(-limitY, Math.min(limitY, panY));
    modalImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    modalImage.dataset.zoom = String(zoom);
    modalStage.style.touchAction = zoom > 1 ? "none" : "pan-y pinch-zoom";
    modalStage.style.cursor = zoom > 1 ? "grab" : "";
  };
  const resetZoom = () => {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyZoom();
  };
  const showImage = (index) => {
    activeIndex = normalizeIndex(index);
    ensureImage(activeIndex);
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });
    $$('[data-gallery-go]').forEach((button) => {
      const selected = Number(button.dataset.galleryGo) === activeIndex;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
      if (!selected || !button.getClientRects().length) return;
      const strip = button.parentElement;
      const frame = strip.getBoundingClientRect(), thumb = button.getBoundingClientRect();
      const offset = Math.min(0, thumb.left - frame.left) + Math.max(0, thumb.right - frame.right);
      if (offset) strip.scrollBy({ left: offset, behavior: "instant" });
    });
    const current = `${activeIndex + 1} / ${slides.length}`;
    if (mainCounter) mainCounter.textContent = current;
    if (modalCounter) modalCounter.textContent = current;
    const image = slides[activeIndex]?.querySelector("img");
    if (image && modalImage && !modal.hidden) {
      delete modalImage.dataset.fallbackApplied;
      modalImage.src = image.src;
      modalImage.alt = image.alt;
    }
    const inlineCaption = carousel.querySelector("[data-active-photo-caption]");
    if (inlineCaption) inlineCaption.textContent = slides[activeIndex].dataset.photoCaption || "";
    const caption = modal.querySelector("[data-gallery-caption]");
    caption.textContent = slides[activeIndex].dataset.caption || "";
    caption.hidden = !caption.textContent;
    window.setTimeout(() => ensureImage(activeIndex + 1), 0);
    resetZoom();
  };
  const move = (direction) => showImage(activeIndex + direction);
  const openGallery = () => {
    modal.hidden = false;
    showImage(activeIndex);
    document.body.classList.add("modal-open");
    modal.querySelector("[data-close-property-gallery]")?.focus();
  };
  const closeGallery = () => {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    resetZoom();
    carousel.querySelector("[data-open-property-gallery]")?.focus();
  };
  const handleGalleryAction = (event) => {
    if (Date.now() < ignoreClickUntil) { event.preventDefault(); return; }
    const target = event.target;
    if (target.closest("[data-gallery-previous]")) move(-1);
    else if (target.closest("[data-gallery-next]")) move(1);
    else if (target.closest("[data-gallery-go]")) showImage(Number(target.closest("[data-gallery-go]").dataset.galleryGo));
    else if (target.closest("[data-open-property-gallery]") || target.closest("[data-gallery-slide] img")) openGallery();
  };
  carousel.addEventListener("click", handleGalleryAction);
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-close-property-gallery]")) {
      closeGallery();
      return;
    }
    if (event.target.closest("[data-gallery-zoom-in]")) {
      zoom = Math.min(3, zoom + 0.5);
      applyZoom();
      return;
    }
    if (event.target.closest("[data-gallery-zoom-out]")) {
      zoom = Math.max(1, zoom - 0.5);
      applyZoom();
      return;
    }
    if (event.target.closest("[data-gallery-zoom-reset]")) {
      resetZoom();
      return;
    }
    handleGalleryAction(event);
  });
  const bindSwipe = (element) => {
    if (!element) return;
    let gesture = null;
    element.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button")) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY };
      if (zoom > 1) element.setPointerCapture(event.pointerId);
    });
    element.addEventListener("pointermove", (event) => {
      if (!gesture || gesture.id !== event.pointerId || zoom === 1) return;
      panX = gesture.panX + event.clientX - gesture.x;
      panY = gesture.panY + event.clientY - gesture.y;
      applyZoom();
    });
    element.addEventListener("pointerup", (event) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = null;
      if (Math.hypot(dx, dy) > 10) ignoreClickUntil = Date.now() + 350;
      if (zoom === 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) move(dx > 0 ? -1 : 1);
    });
    element.addEventListener("pointercancel", () => { gesture = null; });
  };
  bindSwipe(carousel.querySelector(".property-gallery-stage"));
  bindSwipe(modal.querySelector(".property-gallery-modal-stage"));
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    containDialogFocus(event, modal);
    if (["Escape", "ArrowLeft", "ArrowRight", "+", "=", "-"].includes(event.key)) event.preventDefault();
    if (event.key === "Escape") closeGallery();
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
    if (event.key === "+" || event.key === "=") modal.querySelector("[data-gallery-zoom-in]")?.click();
    if (event.key === "-") modal.querySelector("[data-gallery-zoom-out]")?.click();
  });
  window.addEventListener("resize", () => { if (!modal.hidden) resetZoom(); });
  showImage(0);
}

// Existing backdrops keep their own close handlers. Use the same keyboard
// boundaries as the login dialog, including when a nested dialog is open.
function bindDialogSurfaces() {
  const dialogs = $$(".modal-backdrop");
  for (const backdrop of dialogs) {
    const close = backdrop.querySelector(".modal-close, #cancelSellerReply");
    if (!close || backdrop.querySelector(".seller-flow-controls, .auth-modal-controls")) continue;
    backdrop.addEventListener("keydown", event => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close.click();
      } else containDialogFocus(event, backdrop);
    });
  }
  const viewport = window.visualViewport;
  if (!viewport) return;
  const update = () => {
    const style = document.documentElement.style;
    style.setProperty("--dialog-height", viewport.height + "px");
    style.setProperty("--dialog-offset", viewport.offsetTop + "px");
  };
  update();
  viewport.addEventListener("resize", update, { passive: true });
  viewport.addEventListener("scroll", update, { passive: true });
}

function bindEvents() {
  bindDialogSurfaces();
  document.addEventListener("pcc:inventory-ready", updateCatalogExternalMatches);
  document.addEventListener("pcc:catalog:navigated", updateCatalogExternalMatches);
  const clearPrivateResults = () => document.querySelectorAll(".external-search-matches").forEach(panel => panel.remove());
  window.addEventListener("pagehide", clearPrivateResults);
  window.addEventListener("pageshow", event => { if (event.persisted) void updateCatalogExternalMatches(); });
  document.addEventListener("input", event => {
    if (event.target.matches('#searchInput, input[name="q"][form="catalogFilters"]')) clearPrivateResults();
  });
  bindPublicSharesPanel();
  bindInvitationPanel();
  const compactPanelDetails = [$("#adminListingAdvancedFilters"), $("#sellerPanel .seller-help-card-top")].filter(Boolean);
  if (compactPanelDetails.length) {
    const compactPanel = window.matchMedia("(max-width: 980px)");
    compactPanelDetails.forEach((details) => { details.open = !compactPanel.matches; });
    compactPanel.addEventListener("change", (event) => { compactPanelDetails.forEach((details) => { details.open = !event.matches; }); });
  }
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-start-comparison]")) return;
    mountPublicComparison(state.properties, true);
    window.pccComparison?.open();
  });
  function syncComparisonFromLocation() {
    if (window.location.pathname === "/panel") return;
    if (new URLSearchParams(location.search).has("compare")) {
      if (!window.pccComparison) mountPublicComparison(state.properties);
    } else if (window.pccComparison) {
      window.pccComparison.destroy();
      window.pccComparison = null;
    }
  }
  window.addEventListener("popstate", syncComparisonFromLocation);
  document.addEventListener("pcc:catalog:navigated", syncComparisonFromLocation);
  document.addEventListener("click", async (event) => {
    const link = event.target.closest('a[href^="/api/admin/documents/"][href$="/download"], a[href^="/api/seller/documents/"][href$="/download"]');
    if (!link) return;
    event.preventDefault();
    if (link.dataset.downloading === "true") return;
    link.dataset.downloading = "true";
    link.setAttribute("aria-busy", "true");
    try {
      await downloadFile(link.getAttribute("href"), "ficha-propiedad.pdf");
      showToast("PDF descargado correctamente.");
    } catch (error) {
      showToast(error.message || "No se pudo descargar el PDF.", "error");
    } finally {
      link.dataset.downloading = "false";
      link.removeAttribute("aria-busy");
    }
  });

  $("#languageToggle").addEventListener("click", toggleLanguage);
  $("#panelLanguageToggle")?.addEventListener("click", toggleLanguage);

  $("#menuToggle").addEventListener("click", () => {
    if ($("#mainNav").classList.contains("open")) closeMobileNav();
    else openMobileNav();
    updateHeaderVisibility();
  });
  $("#mainHeader").addEventListener("click", (event) => {
    if (event.target.closest?.("a[href]") && $("#mainNav").classList.contains("open")) closeMobileNav();
  });
  window.addEventListener("resize", syncMobileNavViewport, { passive: true });
  window.visualViewport?.addEventListener("resize", syncMobileNavViewport, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncMobileNavViewport, { passive: true });
  window.addEventListener("pagehide", closeMobileNav);
  const collapseNavGroups = () => $$("#mainNav details[open]").forEach((group) => { group.open = false; });
  for (const action of ["pointerdown", "focusin"]) {
    document.addEventListener(action, (event) => {
      if (!event.target.closest?.("#mainHeader")) collapseNavGroups();
    });
  }
  $("#mainHeader")?.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && document.body.classList.contains("public-nav-open")) {
      const controls = [...$("#mainHeader").querySelectorAll("a[href], button:not([disabled]), summary")]
        .filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first || !event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus({ preventScroll: true });
      }
      return;
    }
    if (event.key !== "Escape") return;
    const group = $("#mainNav details[open]");
    if (group) {
      collapseNavGroups();
      group.querySelector("summary").focus();
      return;
    }
    if (!$("#mainNav").classList.contains("open")) return;
    closeMobileNav();
    $("#menuToggle").focus({ preventScroll: true });
  });
  $("#propertyGrid")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-retry-inventory]")) void retryPublicInventory();
  });

  $$(".brand").forEach((brand) => {
    brand.addEventListener("click", () => {
      closeMobileNav();
    });
  });

  window.addEventListener("scroll", updateHeaderVisibility, { passive: true });
  window.addEventListener("offline", () => updateNetworkStatus(false));
  window.addEventListener("online", () => updateNetworkStatus(true, true));
  window.addEventListener("beforeunload", (event) => {
    const hasUnsavedAdminDraft = $("#listingForm")?.dataset.dirty === "true";
    const hasUnsavedSellerDraft = $("#sellerRequestForm")?.dataset.dirty === "true";
    const hasUnsavedExternalDraft = $("#externalPropertyForm")?.dataset.dirty === "true";
    if (!hasUnsavedAdminDraft && !hasUnsavedSellerDraft && !hasUnsavedExternalDraft) return;
    event.preventDefault();
    event.returnValue = "Tienes cambios sin guardar.";
  });

  $("#searchForm").addEventListener("submit", handleSearch);
  $('#listingForm [name="priceOnRequest"]')?.addEventListener("change", (event) => {
    const form = $("#listingForm");
    const original = state.properties.find(property => property.id === listingFormRecordId(form));
    const price = formField(form, "price");
    price.required = !listingFormIsDevelopment(form) && !event.target.checked && (!original || original.price != null);
    saveListingDraft();
  });
  $$("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", leadFormSubmit);
  });
  $("#sortSelect").addEventListener("change", renderProperties);
  $("#propertyKeywordSearch")?.addEventListener("input", (event) => applyKeywordFilter(event.currentTarget.value));
  $("#categoryKeywordSearch")?.addEventListener("input", filterServerRenderedCategory);
  filterServerRenderedCategory();
  ["#filterType", "#filterZone", "#filterOperation"].forEach((selector) => {
    $(selector).addEventListener("change", applyToolbarFilters);
  });
  $("#clearFilters").addEventListener("click", () => {
    resetFilters();
    renderProperties();
  });
  $("#categoryInfoButton").addEventListener("click", () => {
    $("#properties").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $$(
    "#mainNav a[data-filter], #mainNav a[data-type], #mainNav a[data-zone], .zone-card, .type-tile, .more-grid button, .footer a[data-zone], .footer a[data-filter], .footer a[data-type], .feature-copy a[data-filter], .presale-feature a[data-type]"
  ).forEach((element) => {
    element.addEventListener("click", (event) => {
      const destination = element.getAttribute("href");
      if (element.tagName === "A" && destination && !destination.startsWith("#")) {
        closeMobileNav();
        return;
      }
      event.preventDefault();
      if (document.body.dataset.page === "seo") {
        const href = element.getAttribute("href") || "#properties";
        window.location.href = href.startsWith("#") ? `/${href}` : href;
        return;
      }
      applyElementFilter(element);
    });
  });

  $("#loginOpen")?.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.session) window.location.assign("/panel");
    else openAuth("login");
  });
  $("#authClose").addEventListener("click", () => {
    closeAuth();
  });
  document.addEventListener("keydown", (event) => {
    if ($("#authModal").hidden) return;
    if (event.key === "Escape") { event.preventDefault(); closeAuth(); }
    else containDialogFocus(event, $("#authModal"));
  });
  // Only the explicit close control dismisses authentication; errors and backdrop taps keep inputs.
  $("#propertyDetailClose").addEventListener("click", closePropertyDetail);
  $("#propertyDetailModal").addEventListener("click", (event) => {
    if (event.target.id === "propertyDetailModal") closePropertyDetail();
  });
  $("#tourRequestClose")?.addEventListener("click", closeTourRequest);
  $("#tourRequestModal")?.addEventListener("click", (event) => {
    if (event.target.id === "tourRequestModal") closeTourRequest();
  });
  $("#tourRequestForm")?.addEventListener("submit", tourRequestSubmit);
  $("#openCompare")?.addEventListener("click", openCompareModal);
  $("#clearCompare")?.addEventListener("click", () => {
    state.compare = [];
    localStorage.setItem(keys.compare, "[]");
    renderProperties();
  });
  $("#compareModalClose")?.addEventListener("click", () => {
    $("#compareModal").hidden = true;
    document.body.classList.remove("modal-open");
  });
  $("#compareModal")?.addEventListener("click", (event) => {
    if (event.target.id === "compareModal") {
      $("#compareModal").hidden = true;
      document.body.classList.remove("modal-open");
    }
  });
  $$("[data-auth-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const tab = button.dataset.authTab;
      if (tab === "passwordUpdate") {
        $("#passwordUpdateForm").username.value = $("#loginForm").username.value.trim();
        $("#passwordUpdateForm").currentPassword.value = $("#loginForm").password.value;
      }
      switchAuthTab(tab);
    });
  });
  $("#loginForm").addEventListener("submit", loginSubmit);
  $("#registerForm").addEventListener("submit", registerSubmit);
  $("#passwordUpdateForm").addEventListener("submit", passwordUpdateSubmit);
  $("#accountPasswordButton")?.addEventListener("click", () => {
    $("#passwordUpdateForm").reset();
    openAuth("passwordUpdate");
  });
  $$("[data-improve-description]").forEach((button) => button.addEventListener("click", () => void improveListingDescription(button.dataset.improveDescription, button)));
  $$("[data-generate-photo-description]").forEach((button) => button.addEventListener("click", () => void generateListingDescriptionFromPhotos(button.dataset.generatePhotoDescription, button)));
  $("#discardListingAi")?.addEventListener("click", () => {
    listingAiRequestId += 1;
    listingAiProposal = null;
    $("#listingAiReview").hidden = true;
    setFormMessage($("#listingAiMessage"), "La descripción original se conservó.");
  });
  $("#applyListingAi")?.addEventListener("click", () => {
    const form = $("#listingForm");
    if (!listingAiProposal || listingAiProposal.slot !== listingDraftSlot(form) || listingAiProposal.generation !== form.dataset.draftGeneration) return;
    if (listingAiProposal.photoContext && !listingPhotoContextMatches(listingAiProposal.photoContext)) {
      setFormMessage($("#listingAiMessage"), "La galería o publicación cambió. Genera una nueva descripción antes de aplicarla.", true); return;
    }
    const field = formField(form, listingAiProposal.fieldName);
    if (field.value !== listingAiProposal.original) {
      setFormMessage($("#listingAiMessage"), "Modificaste el texto original después de generar la propuesta. No lo sobrescribimos; genera otra propuesta con tus cambios.", true); return;
    }
    const proposed = $("#listingAiSuggestion").value.trim();
    if (!proposed || proposed.length > DESCRIPTION_MAX_LENGTH) {
      setFormMessage($("#listingAiMessage"), "La propuesta debe tener entre 1 y 50.000 caracteres.", true); return;
    }
    field.value = proposed;
    form.dataset.contentDirty = "true";
    updateListingDescriptionCounter();
    saveListingDraft();
    listingAiProposal = null;
    $("#listingAiReview").hidden = true;
    setFormMessage($("#listingAiMessage"), "Propuesta aplicada al borrador. Guarda la publicación para actualizarla en la web.");
  });
  $("#adminListings")?.addEventListener("change", (event) => {
    if (event.target.matches("[data-listing-visibility]")) void setListingVisibility(event.target);
  });
  $("#listingDraftList")?.addEventListener("click", async (event) => {
    const preview = event.target.closest("[data-preview-listing-draft]");
    if (preview) {
      let draft = state.listingDrafts.find((item) => item.key === preview.dataset.previewListingDraft);
      if (!draft) return;
      const userId = state.session?.id;
      const local = await readPersistentDraft(listingDraftStorageKey(draft.key));
      let cloud = null;
      try { cloud = (await api(`/api/admin/listing-drafts/${encodeURIComponent(draft.key)}`, { retry: false })).draft; } catch { /* Show a recoverable local preview while offline. */ }
      if (state.session?.id !== userId) return;
      draft = [draft, local, cloud].filter(Boolean).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))[0];
      const matchingMedia = [local, cloud].find(candidate => Array.isArray(candidate?.images)
        && candidate.idempotencyKey === draft.idempotencyKey
        && candidate.galleryRevision === draft.galleryRevision
        && (!Number.isInteger(draft.imageCount) || candidate.images.length === draft.imageCount));
      const original = state.properties.find(property => property.id === draft.fields.id);
      const images = matchingMedia?.images || (!draft.mediaDirty && original ? storedImages(original) : []);
      previewListingDraft(draft, images);
    }
    const open = event.target.closest("[data-open-listing-draft]");
    const discard = event.target.closest("[data-discard-listing-draft]");
    if (open) {
      const draft = state.listingDrafts.find((item) => item.key === open.dataset.openListingDraft);
      if (!draft) return;
      if (draft.fields.id) {
        if (!state.properties.some((item) => item.id === draft.fields.id)) { showToast("Esta publicación ya no está en el inventario.", "error"); return; }
        editListing(draft.fields.id);
      } else {
        setAdminSection(draft.fields.publicationSection === "developments" ? "new-development" : "new-property");
        resetListingForm(false);
        $("#listingForm").dataset.draftSlot = draft.key;
        $("#listingForm").dataset.draftSection = state.adminSection;
        await restoreListingDraft(draft.key);
      }
    }
    if (discard && await confirmAction("¿Descartar este borrador? La publicación guardada no se modificará.", "Descartar borrador")) {
      const slot = discard.dataset.discardListingDraft;
      await clearListingDraft(slot);
      if (listingDraftSlot() === slot) resetListingForm(false);
      await loadListingDraftShelf();
    }
  });
  $("#forgotForm")?.addEventListener("submit", forgotPasswordSubmit);
  $("#resetPasswordForm")?.addEventListener("submit", resetPasswordSubmit);

  $$('[data-back-seller-options]').forEach(element => element.addEventListener("click", backToSellerOptions));
  $$('[data-open-seller-options]').forEach((element) => element.addEventListener("click", openSellerOptions));
  $$('[data-open-guest-sale]').forEach((element) => element.addEventListener("click", (event) => {
    event.preventDefault();
    openGuestSale(event.currentTarget);
  }));
  $$('[data-open-detailed-sale]').forEach((element) => element.addEventListener("click", (event) => {
    event.preventDefault();
    void openDetailedSale();
  }));
  $$('[data-close-seller-options]').forEach((element) => element.addEventListener("click", closeSellerOptions));
  $("#sellerOptionsModal")?.addEventListener("click", (event) => {
    if (event.target.id === "sellerOptionsModal") closeSellerOptions();
  });
  $$('[data-close-guest-sale]').forEach((element) => element.addEventListener("click", closeGuestSale));
  $("#guestSaleModal")?.addEventListener("click", (event) => {
    if (event.target.id === "guestSaleModal") closeGuestSale();
  });
  $("#guestSaleModal")?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { event.preventDefault(); closeGuestSale(); return; }
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, a[href]')]
      .filter(element => element.getClientRects().length && element.tabIndex !== -1 && !element.closest('[hidden], [aria-hidden="true"]'));
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
  $("#guestSaleForm [data-guest-optional-map]")?.addEventListener("toggle", event => { if (event.currentTarget.open) bindMapPickers(); });
  $("#guestSaleForm")?.addEventListener("submit", guestSaleSubmit);
  $$('[data-guest-register]').forEach(button => button.addEventListener("click", () => void registerGuestProperty()));
  $$('[data-guest-skip-register]').forEach(button => button.addEventListener("click", () => void submitGuestProperty()));
  $$('[data-close-guest-register]').forEach(button => button.addEventListener("click", () => closeGuestRegistrationPrompt()));
  $("#guestRegisterPromptModal")?.addEventListener("click", event => { if (event.target.id === "guestRegisterPromptModal") closeGuestRegistrationPrompt(); });
  for (const id of ["sellerOptionsModal", "guestRegisterPromptModal"]) $("#" + id)?.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); id === "sellerOptionsModal" ? closeSellerOptions() : closeGuestRegistrationPrompt(); return; }
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll('button:not([disabled]), a[href]')].filter(element => element.getClientRects().length && !element.closest('[hidden]'));
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
  $("#guestSaleForm")?.querySelectorAll('[name="preferredContact"]').forEach((input) => input.addEventListener("change", updateGuestContactFields));
  formField($("#guestSaleForm"), "imageFile")?.addEventListener("change", async (event) => {
    if (event.currentTarget.files.length > 3) {
      event.currentTarget.value = "";
      setFormMessage($("#guestSaleMessage"), state.lang === "en" ? "Choose up to 3 photos to get started. Register to add a larger gallery." : "Elige hasta 3 fotos para empezar. Regístrate para añadir una galería más completa.", true);
      return;
    }
    await processFormImages(event.currentTarget, (payload, form) => {
      form.dataset.images = JSON.stringify(payload.images);
      renderImagePreview($("#guestSaleImagePreview"), payload.images.map((image) => image.imageDataUrl));
    }, (error) => showToast(error.message, "error"));
  });
  $("#clearGuestSaleImages")?.addEventListener("click", () => {
    const form = $("#guestSaleForm");
    cancelFormImageProcessing(form);
    formField(form, "imageFile").value = "";
    form.dataset.images = "[]";
    renderImagePreview($("#guestSaleImagePreview"), []);
  });
  $$('[data-seller-section]').forEach((button) => button.addEventListener("click", () => setSellerSection(button.dataset.sellerSection)));
  $$('[data-close-pdf-share]').forEach((element) => element.addEventListener("click", closePdfShareModal));
  $("#pdfShareModal")?.addEventListener("click", (event) => {
    if (event.target.id === "pdfShareModal") closePdfShareModal();
  });
  $("#pdfSharePropertySearch")?.addEventListener("input", (event) => {
    formField($("#pdfShareForm"), "propertyId").value = "";
    resetPdfShareFallback();
    renderPdfSharePropertyMatches(event.currentTarget.value);
  });
  $("#pdfSharePropertySearch")?.addEventListener("focus", (event) => renderPdfSharePropertyMatches(event.currentTarget.value));
  formField($("#pdfShareForm"), "neutral")?.addEventListener("change", () => {
    resetPdfShareFallback();
    setFormMessage($("#pdfShareMessage"), "");
  });

  if (!$("#panelView")) {
    document.addEventListener("click", (event) => {
      const sellerAccess = event.target.closest("[data-seller-access]");
      if (sellerAccess) {
        event.preventDefault();
        void openSellerAccess(sellerAccess.dataset.sellerAccess === "login" ? "login" : "register");
      }
      const detail = event.target.closest("[data-detail]");
      if (detail) viewDetails(detail.dataset.detail);
      const contact = event.target.closest("[data-contact]");
      if (contact) contactAdvisor(contact.dataset.contact);
      const detailContact = event.target.closest("[data-detail-contact]");
      if (detailContact) contactAdvisor(detailContact.dataset.detailContact);
      const favorite = event.target.closest("[data-favorite]");
      if (favorite) void toggleFavorite(favorite.dataset.favorite);
      const compare = event.target.closest("[data-compare]");
      if (compare) toggleCompare(compare.dataset.compare);
      const tour = event.target.closest("[data-tour]");
      if (tour) openTourRequest(tour.dataset.tour);
    });
    $("#whatsappButton")?.addEventListener("click", openGeneralWhatsApp);
    return;
  }

  $("#openAdminGlobalSearch")?.addEventListener("click", () => toggleAdminGlobalSearch(true));
  $("#closeAdminGlobalSearch")?.addEventListener("click", () => toggleAdminGlobalSearch(false));
  $("#adminGlobalSearchInput")?.addEventListener("input", () => {
    window.clearTimeout(adminGlobalSearchTimer);
    adminGlobalSearchTimer = window.setTimeout(() => void runAdminGlobalSearch(), 220);
  });
  $("#adminGlobalSearchResults")?.addEventListener("click", (event) => {
    const result = event.target.closest("[data-global-result-section]");
    if (!result) return;
    toggleAdminGlobalSearch(false);
    if (result.dataset.globalResultId && ["properties", "developments"].includes(result.dataset.globalResultSection)) {
      focusAdminListing(result.dataset.globalResultId);
    } else navigateAdminSection(result.dataset.globalResultSection);
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      toggleAdminGlobalSearch(true);
    }
    if (event.key === "Escape" && !$("#adminGlobalSearch")?.hidden) toggleAdminGlobalSearch(false);
  });
  $("#copilotForm")?.addEventListener("submit", copilotSubmit);
  $("#copilotSuggestions")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copilot-question]");
    if (!button) return;
    const form = $("#copilotForm");
    form.question.value = button.dataset.copilotQuestion;
    form.requestSubmit();
  });
  $("#copilotConversation")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copilot-open-section]");
    if (button) setAdminSection(button.dataset.copilotOpenSection);
    const feedback = event.target.closest("[data-copilot-feedback]");
    if (feedback) void submitCopilotFeedback(feedback.dataset.responseId, feedback.dataset.copilotFeedback, feedback);
  });
  $("#copilotActionForm")?.addEventListener("submit", copilotActionPreviewSubmit);
  $("#confirmCopilotAction")?.addEventListener("click", () => void confirmCopilotAction());
  $("#cancelCopilotAction")?.addEventListener("click", () => void cancelCopilotAction());
  $("#refreshIntegrations")?.addEventListener("click", () => void refreshAdminIntegrations().catch((error) => showToast(error.message, "error")));
  $("#refreshAnalytics")?.addEventListener("click", () => void refreshAdminAnalytics().catch((error) => showToast(error.message, "error")));
  ["#analyticsPeriod", "#analyticsZone"].forEach((selector) => $(selector)?.addEventListener("change", () => void refreshAdminAnalytics().catch((error) => showToast(error.message, "error"))));
  $("#refreshVisitorLeads")?.addEventListener("click", () => void refreshVisitorLeads().catch((error) => showToast(error.message, "error")));
  ["#visitorLeadPeriod", "#visitorLeadIdentity", "#visitorLeadCountry", "#visitorLeadDevice", "#visitorLeadBots"].forEach((selector) => {
    $(selector)?.addEventListener("change", () => void refreshVisitorLeads().catch((error) => showToast(error.message, "error")));
  });
  $("#visitorLeadSearch")?.addEventListener("input", () => {
    window.clearTimeout(visitorLeadSearchTimer);
    visitorLeadSearchTimer = window.setTimeout(() => void refreshVisitorLeads({ silent: true }).catch((error) => showToast(error.message, "error")), 260);
  });
  $("#visitorLeadPagination")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-visitor-offset]");
    if (!button || button.disabled) return;
    void refreshVisitorLeads({ offset: Number(button.dataset.visitorOffset) || 0 }).catch((error) => showToast(error.message, "error"));
  });
  $("#exportVisitorLeads")?.addEventListener("click", () => void exportVisitorLeadsCsv().catch((error) => showToast(error.message, "error")));
  $("#refreshDataQuality")?.addEventListener("click", () => void refreshAdminDataQuality().catch((error) => showToast(error.message, "error")));
  setupCaptionReview();
  $("#completeInventoryCaptions")?.addEventListener("click", async event => {
    const { action } = event.currentTarget.dataset;
    if (action === "start" && !await confirmAction(
      "Se analizarán con OpenAI las fotos sin pie en uno o ambos idiomas, incluidas las externas y privadas. Esto consume saldo de IA. Los textos nuevos se guardarán en las fichas sin cambiar su visibilidad.",
      "Completar pies de foto")) return;
    await inventoryCaptionProgress(action);
  });
  $("#adminIntegrations")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-test-integration]");
    if (button) void testAdminIntegration(button.dataset.testIntegration, button);
  });
  $("#adminDataQuality")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quality-property]");
    if (!button) return;
    focusAdminListing(button.dataset.qualityProperty);
  });

  $("#backToSite").addEventListener("click", hidePanel);
  $("#logoutButton").addEventListener("click", async () => {
    if ($("#listingForm")?.dataset.dirty === "true") saveListingDraft({ sync: false });
    listingCloudTimers.forEach(timer => window.clearTimeout(timer));
    listingCloudTimers.clear();
    stopWhatsappPolling();
    await api("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.PccAdminMap?.unmount();
    state.session = null;
    state.csrfToken = "";
    state.requests = [];
    state.leads = [];
    window.location.replace("/");
  });

  $("#sellerRequestForm").addEventListener("submit", sellerRequestSubmit);
  $("#sellerRequestForm").addEventListener("keydown", preventImplicitListingSubmit);
  $("#sellerRequestForm").addEventListener("input", () => {
    $("#sellerRequestForm").dataset.dirty = "true";
    window.clearTimeout(sellerDraftTimer);
    sellerDraftTimer = window.setTimeout(saveSellerDraft, 500);
  });
  $("#sellerRequestForm").addEventListener("change", () => {
    $("#sellerRequestForm").dataset.dirty = "true";
    window.clearTimeout(sellerDraftTimer);
    sellerDraftTimer = window.setTimeout(saveSellerDraft, 300);
  });
  $("#sellerServiceForm")?.addEventListener("submit", sellerServiceSubmit);
  $("#savedSearchForm")?.addEventListener("submit", savedSearchSubmit);
  const savedSearchForm = $("#savedSearchForm");
  if (savedSearchForm) {
    savedSearchForm.addEventListener("input", () => updateSavedSearchBudget(savedSearchForm));
    savedSearchForm.addEventListener("reset", () => queueMicrotask(() => updateSavedSearchBudget(savedSearchForm)));
    updateSavedSearchBudget(savedSearchForm);
  }
  $("#sellerReplyForm")?.addEventListener("submit", sellerReplySubmit);
  $("#cancelSellerReply")?.addEventListener("click", closeSellerReply);
  $("#sellerReplyModal")?.addEventListener("click", (event) => {
    if (event.target.id === "sellerReplyModal") closeSellerReply();
  });
  $("#closeSellerService")?.addEventListener("click", () => {
    $("#sellerServiceCard").hidden = true;
  });
  $$("[data-seller-flow]").forEach((button) => {
    button.addEventListener("click", () => openSellerFlow(button.dataset.sellerFlow));
  });
  $("#sellerNotificationButton")?.addEventListener("click", () => {
    $("#sellerNotificationDrawer").hidden = false;
  });
  $("#closeSellerNotifications")?.addEventListener("click", () => {
    $("#sellerNotificationDrawer").hidden = true;
  });
  $("#sellerRequestForm").elements.imageFile.addEventListener("change", async (event) => {
    const message = $("#sellerFormMessage");
    setFormMessage(message, "");
    await processFormImages(event.currentTarget, (payload, form) => {
      form.dataset.currentImages = JSON.stringify(payload.images);
      delete form.dataset.missingDraftMedia;
      form.dataset.galleryRevision = globalThis.crypto.randomUUID();
      form.dataset.mediaDirty = "true";
      form.dataset.persistentMediaDirty = "true";
      updateSellerImagePreview(payload.images.map((image) => image.imageDataUrl));
      saveSellerDraft();
      setFormMessage(message, `${payload.images.length} imagen${payload.images.length === 1 ? "" : "es"} optimizada${payload.images.length === 1 ? "" : "s"} y protegida${payload.images.length === 1 ? "" : "s"} en el borrador.`);
    }, (error) => setFormMessage(message, error.message, true));
  });
  $("#clearSellerImage").addEventListener("click", () => {
    const form = $("#sellerRequestForm");
    cancelFormImageProcessing(form);
    delete form.dataset.missingDraftMedia;
    form.dataset.galleryRevision = globalThis.crypto.randomUUID();
    formField(form, "imageFile").value = "";
    form.dataset.currentImages = "[]";
    form.dataset.mediaDirty = "true";
    form.dataset.persistentMediaDirty = "true";
    updateSellerImagePreview([]);
    saveSellerDraft();
    setFormMessage($("#sellerFormMessage"), t("imageRemoved"));
  });
  $("#deleteAllLeads")?.addEventListener("click", deleteAllInquiries);
  $("#listingForm").addEventListener("submit", listingSubmit);
  $("#listingForm").addEventListener("keydown", preventImplicitListingSubmit);
  $("#listingPublishDialog")?.addEventListener("keydown", preventImplicitListingSubmit);
  $("#listingReturnButton")?.addEventListener("click", () => void returnToAdminListings());
  $("#compareListingConflict")?.addEventListener("click", () => void compareListingConflict());
  $("#listingConflictHistory")?.addEventListener("click", () => void showPropertyHistory(listingFormRecordId()));
  window.addEventListener("popstate", async () => {
    if (state.session?.role !== "admin" || !state.listingReturnContext || !["new-property", "new-development"].includes(state.adminSection) || window.history.state?.pccListingEditor) return;
    if (!await returnToAdminListings()) window.history.pushState({ ...window.history.state, pccListingEditor: true }, "");
  });
  $("#analyzeBrochure")?.addEventListener("click", () => void analyzeBrochure());
  $("#applyBrochureFields")?.addEventListener("click", () => void applyBrochureFields());
  $("#rejectBrochureFields")?.addEventListener("click", () => void rejectBrochureFields());
  $("#analyzeListingImages")?.addEventListener("click", () => void analyzeListingImages());
  $("#generateListingKeywords")?.addEventListener("click", () => void generateListingKeywords());
  $("#applyAllPhotoCaptions")?.addEventListener("click", applyAllListingPhotoCaptions);
  $("#cancelPhotoCaptions")?.addEventListener("click", () => { if (listingCaptionJob) listingCaptionJob.cancelled = true; });
  $("#saveListingProgress")?.addEventListener("click", () => void saveListingProgress());
  $("#previewListingEditor")?.addEventListener("click", () => {
    const draft = listingDraftSnapshot($("#listingForm"));
    previewListingDraft(draft, draft.images);
  });
  $("#translateListingDescription")?.addEventListener("click", () => void translateListingToEnglish(true));
  $("#useRecommendedCover")?.addEventListener("click", useRecommendedCover);
  $("#applySuggestedImageOrder")?.addEventListener("click", applySuggestedImageOrder);
  $("#listingImageAnalysisSummary")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-apply-photo-caption]");
    if (button) applyListingPhotoCaption(Number(button.dataset.applyPhotoCaption));
  });
  $("#listingPhotoKeywordOptions")?.addEventListener("change", updatePhotoKeywordSelection);
  $("#applyPhotoKeywords")?.addEventListener("click", applyListingPhotoKeywords);
  [["#selectAllPhotoKeywords", true], ["#clearPhotoKeywords", false]].forEach(([selector, checked]) => {
    $(selector)?.addEventListener("click", () => {
      $$("#listingPhotoKeywordOptions input").forEach((input) => { input.checked = checked; });
      updatePhotoKeywordSelection();
    });
  });
  $("#translateListingToEnglish")?.addEventListener("click", () => void translateListingToEnglish());
  $("#adminListingSearch")?.addEventListener("input", (event) => {
    state.adminListingFilters.search = event.target.value;
    window.clearTimeout(adminListingSearchTimer);
    adminListingSearchTimer = window.setTimeout(() => {
      if (["properties", "developments"].includes(state.adminSection)) renderAdminListings();
    }, 150);
  });
  [
    ["#adminListingTypeFilter", "type"],
    ["#adminListingZoneFilter", "zone"],
    ["#adminListingOperationFilter", "operation"],
    ["#adminListingStatusFilter", "status"],
    ["#adminListingQualityFilter", "quality"],
  ].forEach(([selector, key]) => {
    $(selector)?.addEventListener("change", (event) => {
      state.adminListingFilters.missingCover = false;
      state.adminListingFilters[key] = event.target.value;
      renderAdminListings();
    });
  });
  $("#adminListings")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-list-page]");
    if (!button || button.disabled) return;
    const step = Number(button.dataset.listPage);
    state.adminListingPage += step;
    renderAdminListings();
    const pager = $("#adminListings .pcc-list-pages");
    (pager?.querySelector(`[data-list-page="${step}"]:not(:disabled)`) || pager?.querySelector("button:not(:disabled)"))?.focus();
  });
  $("#adminListingSort")?.addEventListener("change", event => { state.adminListingSort = event.target.value; renderAdminListings(); });
  $("#adminUserSearch")?.addEventListener("input", renderInternalUsers);
  $("#adminUserSource")?.addEventListener("change", renderInternalUsers);
  $("#clearAdminListingSearch")?.addEventListener("click", () => {
    state.adminListingFilters = { search: "", type: "", zone: "", operation: "", status: "", quality: "", missingCover: false };
    renderAdminListingFilters();
    renderAdminListings();
  });
  bindExternalLocationSearch($("#externalPropertyForm"));
  $("#externalPropertyForm")?.addEventListener("submit", externalPropertySubmit);
  $("#externalPropertyForm")?.addEventListener("invalid", event => {
    const group = event.target.closest(".external-form-group");
    if (group) group.open = true;
  }, true);
  $("#externalPropertyForm")?.addEventListener("input", (event) => {
    if (["externalContactName", "externalCompany", "originPending"].includes(event.target.name)) {
      formField(event.currentTarget, "externalContactName").setCustomValidity("");
      if(event.target.name!=="originPending" && event.target.value) formField(event.currentTarget,"originPending").checked=false;
    }
    if (event.target?.name !== "imageFile") event.currentTarget.dataset.dirty = "true";
  });
  $("#externalPropertyForm")?.addEventListener("change", (event) => {
    if (event.target?.name !== "imageFile") event.currentTarget.dataset.dirty = "true";
  });
  $("#resetExternalPropertyForm")?.addEventListener("click", async () => {
    const form = $("#externalPropertyForm");
    if (form.dataset.saving === "true") return;
    if (form.dataset.dirty === "true" && !await confirmDiscardExternalChanges()) return;
    resetExternalPropertyForm();
    formField(form, "title").focus();
  });
  $("#deleteExternalPropertyFromForm")?.addEventListener("click", (event) => {
    const id = event.currentTarget.dataset.externalPropertyId;
    if (id) void deleteExternalProperty(id);
  });
  formField($("#externalPropertyForm"), "imageFile")?.addEventListener("change", async (event) => {
    setFormMessage($("#externalPropertyFormMessage"), "");
    await processFormImages(event.currentTarget, (payload, form) => {
      const currentImages = safeParseImages(form.dataset.currentImages);
      const currentMetadata = normalizedImageMetadata(form.dataset.imageMetadata, currentImages.length);
      const added = payload.images.map((image) => image.imageDataUrl);
      if (currentImages.length + added.length > IMAGE_MAX_COUNT) throw new Error(`Solo puedes cargar hasta ${IMAGE_MAX_COUNT} imágenes.`);
      setExternalPropertyImages(
        [...currentImages, ...added],
        [...currentMetadata, ...normalizedImageMetadata([], added.length)]
      );
      form.dataset.dirty = "true";
      setFormMessage($("#externalPropertyFormMessage"), `${added.length} fotografía${added.length === 1 ? "" : "s"} agregada${added.length === 1 ? "" : "s"}. Guarda para confirmar los cambios.`);
    }, (error) => setFormMessage($("#externalPropertyFormMessage"), error.message, true));
  });
  $("#clearExternalPropertyImages")?.addEventListener("click", () => {
    const form = $("#externalPropertyForm");
    cancelFormImageProcessing(form);
    formField(form, "imageFile").value = "";
    setExternalPropertyImages([]);
    form.dataset.dirty = "true";
    setFormMessage($("#externalPropertyFormMessage"), "La galería se eliminará cuando guardes los cambios.");
  });
  $("#externalPropertyImagePreview")?.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-external-image]");
    if (remove) {
      const form = $("#externalPropertyForm");
      const images = safeParseImages(form.dataset.currentImages);
      const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
      const index = Number(remove.dataset.removeExternalImage);
      images.splice(index, 1);
      metadata.splice(index, 1);
      setExternalPropertyImages(images, metadata);
      form.dataset.dirty = "true";
      return;
    }
    const move = event.target.closest("[data-move-external-image]");
    if (move) {
      const index = Number(move.dataset.imageIndex);
      moveExternalPropertyImage(index, move.dataset.moveExternalImage === "up" ? index - 1 : index + 1);
      const form = $("#externalPropertyForm");
      if (form) form.dataset.dirty = "true";
    }
  });
  $("#externalPropertyImagePreview")?.addEventListener("input", (event) => {
    const input = event.target.closest("[data-external-image-description]");
    if (!input) return;
    const form = $("#externalPropertyForm");
    const images = safeParseImages(form.dataset.currentImages);
    const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
    const item = metadata[Number(input.dataset.imageIndex)];
    if (!item) return;
    if (input.dataset.externalImageDescription === "en") item.descriptionEn = input.value.slice(0, 500);
    else item.descriptionEs = input.value.slice(0, 500);
    form.dataset.imageMetadata = JSON.stringify(metadata);
    form.dataset.mediaDirty = "true";
    form.dataset.dirty = "true";
  });
  $("#externalPropertySearch")?.addEventListener("input", (event) => {
    state.externalPropertyFilters.search = event.currentTarget.value;
    window.clearTimeout(externalPropertySearchTimer);
    externalPropertySearchTimer = window.setTimeout(() => void refreshExternalPropertyInventory({ resetPage: true }), 260);
  });
  [
    ["#externalPropertyTypeFilter", "type"],
    ["#externalPropertyZoneFilter", "zone"],
    ["#externalPropertyOperationFilter", "operation"],
    ["#externalPropertyStatusFilter", "status"],
    ["#externalPropertySort", "sort"],
  ].forEach(([selector, key]) => {
    $(selector)?.addEventListener("change", (event) => {
      state.externalPropertyFilters[key] = event.currentTarget.value;
      void refreshExternalPropertyInventory({ resetPage: true });
    });
  });
  [
    ["#externalPropertyMinPrice", "minPrice"],
    ["#externalPropertyMaxPrice", "maxPrice"],
  ].forEach(([selector, key]) => {
    $(selector)?.addEventListener("input", (event) => {
      state.externalPropertyFilters[key] = event.currentTarget.value;
      window.clearTimeout(externalPropertySearchTimer);
      externalPropertySearchTimer = window.setTimeout(() => void refreshExternalPropertyInventory({ resetPage: true }), 320);
    });
  });
  $("#clearExternalPropertyFilters")?.addEventListener("click", () => {
    state.externalPropertyFilters = { search: "", type: "", zone: "", operation: "", status: "", minPrice: "", maxPrice: "", sort: "updated_desc" };
    void refreshExternalPropertyInventory({ resetPage: true });
  });
  $("#externalPropertyPagination")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-external-page]");
    if (!button || button.disabled) return;
    const pagination = state.externalPropertyPagination;
    const direction = button.dataset.externalPage === "previous" ? -1 : 1;
    pagination.offset = Math.max(0, Number(pagination.offset || 0) + direction * Number(pagination.limit || 60));
    void refreshExternalPropertyInventory();
  });
  $("#externalShareForm")?.addEventListener("submit", externalShareSubmit);
  $("#externalShareCopy")?.addEventListener("click",async()=>{
    const field=$("#externalShareUrl");
    if(!field.value) return;
    try {
      await navigator.clipboard.writeText(field.value);
      showToast(state.lang==="en" ? "Link copied." : "Enlace copiado.");
    } catch {
      field.focus(); field.select();
      showToast(state.lang==="en" ? "Copy the selected link." : "Copia el enlace seleccionado.");
    }
  });
  $$('[data-close-external-share]').forEach((button) => button.addEventListener("click", closeExternalShareModal));
  $("#externalShareModal")?.addEventListener("click", (event) => {
    if (event.target.id === "externalShareModal") closeExternalShareModal();
  });
  $("#adminInsights")?.addEventListener("click", (event) => {
    if (!event.target.closest("[data-show-incomplete-listings]")) return;
    state.adminListingFilters = { search: "", type: "", zone: "", operation: "", status: "", quality: "incomplete", missingCover: false };
    setAdminSection("properties");
    renderAdminListingFilters();
    renderAdminListings();
    $("#adminListingQualityFilter")?.focus();
  });
  $("[data-add-keyword]")?.addEventListener("click", renderListingKeywordChips);
  $("#listingKeywords")?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    renderListingKeywordChips();
  });
  $("[data-keyword-chips]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-keyword]");
    if (!button) return;
    const input = $("#listingKeywords");
    input.value = parseKeywordInput(input.value).filter((keyword) => keyword !== button.dataset.removeKeyword).join(", ");
    renderListingKeywordChips();
    saveListingDraft();
  });
  $("#listingForm").addEventListener("input", (event) => {
    if (event.target?.name !== "imageFile") event.currentTarget.dataset.contentDirty = "true";
    updateListingDescriptionCounter();
    window.clearTimeout(listingDraftTimer);
    saveListingDraft();
  });
  $("#listingForm").addEventListener("invalid", event => {
    for (let group = event.target.closest("details"); group; group = group.parentElement.closest("details")) group.open = true;
  }, true);
  $("#listingForm").addEventListener("change", (event) => {
    if (event.target.name === "status") configureListingFormMode();
    if (event.target.name === "operation") {
      const group = event.currentTarget.querySelector("[data-rent-period]");
      if (group) group.hidden = event.target.value !== "rent";
      const saleMode = event.currentTarget.querySelector("[data-sale-modality]");
      if (saleMode) saleMode.hidden = event.target.value === "rent";
    }
    if (event.target?.name !== "imageFile") event.currentTarget.dataset.contentDirty = "true";
    window.clearTimeout(listingDraftTimer);
    saveListingDraft();
  });
  $("#locationCatalogForm").addEventListener("submit", locationCatalogSubmit);
  $("#catalogSearch")?.addEventListener("input", (event) => {
    state.catalogFilters.search = event.target.value;
    renderLocationCatalogs();
  });
  $("#catalogTypeFilter")?.addEventListener("change", (event) => {
    state.catalogFilters.type = event.target.value;
    renderLocationCatalogs();
  });
  $("#clearCatalogSearch")?.addEventListener("click", () => {
    state.catalogFilters = { search: "", type: "" };
    if ($("#catalogSearch")) $("#catalogSearch").value = "";
    if ($("#catalogTypeFilter")) $("#catalogTypeFilter").value = "";
    renderLocationCatalogs();
  });
  $("#locationCatalogList")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-catalog-page]");
    if (!button || button.disabled) return;
    const step = Number(button.dataset.catalogPage);
    state.catalogPage += step;
    renderLocationCatalogs();
    const pager = $("#locationCatalogList nav");
    (pager?.querySelector(`[data-catalog-page="${step}"]:not(:disabled)`) || pager?.querySelector("button:not(:disabled)"))?.focus();
  });
  $("#catalogNewLocationButton")?.addEventListener("click", () => {
    resetCatalogForm();
    $("#locationCatalogForm")?.elements.name.focus({ preventScroll: true });
    $("#catalogEditor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $$('[data-open-location-catalog]').forEach((button) => button.addEventListener("click", () => {
    saveListingDraft();
    setAdminSection("catalogs");
    $("#catalogSearch")?.focus();
  }));
  $("#valuationForm")?.addEventListener("submit", valuationSubmit);
  $("#taskForm")?.addEventListener("submit", taskSubmit);
  $("#contactForm")?.addEventListener("submit", contactSubmit);
  $("#cancelContactEdit")?.addEventListener("click", resetContactForm);
  $("#buyerForm")?.addEventListener("submit", buyerSubmit);
  $("#reviewDemand")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const target = $("#demandReviewResults");
    const userId = state.session?.id;
    setButtonLoading(button, true, "Consultando...");
    target.textContent = "Consultando búsquedas guardadas e inventario público vigente...";
    try {
      const data = await api("/api/admin/demand-gaps");
      if (state.session?.id !== userId) return;
      target.innerHTML = `<p>${data.analyzed} búsquedas revisadas · ${data.unmatched} sin coincidencias · ${data.needsReview.length} con criterios por confirmar.</p><p>Máximo ${data.scannedLimit} búsquedas recientes. No son compradores confirmados ni visitas anónimas.</p>${data.groups.length ? `<div class="pcc-table-scroll"><table class="data-table"><thead><tr><th>Ubicación / zona</th><th>Tipo / operación</th><th>Presupuesto original</th><th>Búsquedas</th></tr></thead><tbody>${data.groups.map(group => {
        const criteria = group.criteria;
        const places = [...criteria.locations.map(id => window.PccInventory.LOCATIONS.find(location => location.id === id)?.name || id), criteria.zone].filter(Boolean).join(" · ") || "Sin zona delimitada";
        const budget = `${criteria.currency || "Sin moneda"} ${criteria.min ?? "—"} a ${criteria.max ?? "—"} · ${criteria.priceBasis === "sqm" ? "por m²" : "total"}${criteria.operation === "rent" ? " · " + ({ month: "mensual", day: "diario", year: "anual" }[criteria.rentPeriod] || "periodo por confirmar") : ""}`;
        return `<tr><td>${escapeHtml(places)}</td><td>${escapeHtml(criteria.type || criteria.entity)} · ${escapeHtml({ sale: "Compra", rent: "Renta" }[criteria.operation] || "Sin operación delimitada")}</td><td>${escapeHtml(budget)}</td><td>${group.searches.length}<details><summary>Ver búsquedas</summary>${group.searches.map(search => `<p>${escapeHtml(search.name)} <small>ID ${escapeHtml(search.id)}</small></p>`).join("")}</details></td></tr>`;
      }).join("")}</tbody></table></div>` : "<p>No hay grupos sin coincidencias con criterios completos.</p>"}${data.needsReview.length ? `<details><summary>Criterios pendientes de confirmar</summary>${data.needsReview.map(search => `<p><strong>${escapeHtml(search.name)}</strong>: ${escapeHtml(search.errors.join(" "))}</p>`).join("")}</details>` : ""}`;
    } catch (error) { target.textContent = error.message; }
    finally { setButtonLoading(button, false); }
  });
  $("#campaignForm")?.addEventListener("submit", campaignSubmit);
  $("#campaignForm")?.addEventListener("input", renderCampaignEmailPreview);
  $("#campaignForm")?.addEventListener("change", renderCampaignEmailPreview);
  $("#campaignTemplate")?.addEventListener("change", applyCampaignTemplate);
  $$('[name="recipientMode"]').forEach((input) => input.addEventListener("change", renderCampaignRecipientPicker));
  $("#campaignRecipientSearch")?.addEventListener("input", renderCampaignRecipientPicker);
  $("#campaignRecipientList")?.addEventListener("change", (event) => {
    const checkbox = event.target.closest('input[name="recipientEmails"]');
    if (!checkbox) return;
    if (checkbox.checked) state.campaignRecipientEmails.add(checkbox.value);
    else state.campaignRecipientEmails.delete(checkbox.value);
    renderCampaignRecipientPicker();
  });
  $("#selectAllCampaignRecipients")?.addEventListener("click", () => {
    $$('#campaignRecipientList input[name="recipientEmails"]').forEach((checkbox) => state.campaignRecipientEmails.add(checkbox.value));
    renderCampaignRecipientPicker();
  });
  $("#clearCampaignRecipients")?.addEventListener("click", () => {
    state.campaignRecipientEmails = new Set();
    renderCampaignRecipientPicker();
  });
  $("#instagramPostForm")?.addEventListener("submit", instagramPostSubmit);
  $("#copyInstagramPost")?.addEventListener("click", () => void copyInstagramPost());
  $("#marketingCreativeForm")?.addEventListener("submit", marketingCreativeSubmit);
  $("#generateMarketingKit")?.addEventListener("click", () => void generateMarketingKit());
  $("#copyMarketingKit")?.addEventListener("click", () => navigator.clipboard.writeText($("#marketingGeneratedCopy")?.value || "").then(() => showToast("Textos copiados.")));
  $$("[data-marketing-view]").forEach((button, index, tabs) => {
    button.addEventListener("click", () => setMarketingView(button.dataset.marketingView));
    button.addEventListener("keydown", event => {
      const next = { Home: 0, End: tabs.length - 1, ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      setMarketingView(tabs[next].dataset.marketingView);
      tabs[next].focus();
    });
  });
  $("#blogForm")?.addEventListener("submit", blogSubmit);
  formField($("#blogForm"), "coverFile")?.addEventListener("change", () => {
    const post = state.blogPosts.find((item) => item.id === formField($("#blogForm"), "id")?.value) || null;
    renderBlogMediaPreviews(post);
  });
  formField($("#blogForm"), "contentFiles")?.addEventListener("change", (event) => {
    const selected = Array.from(event.currentTarget.files || []);
    state.blogContentImageFiles = selected.slice(0, 8);
    if (selected.length > 8) showToast("Solo se utilizarán las primeras 8 imágenes internas.");
    formField($("#blogForm"), "clearContentImages").checked = false;
    renderBlogMediaPreviews();
  });
  $("#blogContentImagePreview")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-blog-image]");
    if (!button) return;
    state.blogContentImageFiles.splice(Number(button.dataset.removeBlogImage), 1);
    renderBlogMediaPreviews();
  });
  formField($("#blogForm"), "clearContentImages")?.addEventListener("change", (event) => {
    if (!event.currentTarget.checked) return;
    state.blogContentImageFiles = [];
    formField($("#blogForm"), "contentFiles").value = "";
    renderBlogMediaPreviews();
  });
  $("#translateBlogPost")?.addEventListener("click", () => void translateBlogPost());
  $("#resetBlogForm")?.addEventListener("click", resetBlogForm);
  $("#blogAdminSearch")?.addEventListener("input", renderAdminBlogPosts);
  $("#refreshDailyBlog")?.addEventListener("click", loadDailyBlogStatus);
  $("#runDailyBlog")?.addEventListener("click", runDailyBlog);
  $("#developmentCoverFile")?.addEventListener("change", previewDevelopmentCovers);
  $("#applyDevelopmentCovers")?.addEventListener("click", applyDevelopmentCovers);
  $("#aiToolForm")?.addEventListener("submit", aiToolSubmit);
  $$('[data-ai-category]').forEach((button) => button.addEventListener("click", () => setAiToolCategory(button.dataset.aiCategory)));
  $$('[data-ai-tool]').forEach((button) => button.addEventListener("click", () => selectAiTool(button)));
  $("#pdfForm")?.addEventListener("submit", pdfSubmit);
  $("#mediaUploadForm")?.addEventListener("submit", mediaUploadSubmit);
  $("#scopedMediaUploadForm")?.addEventListener("submit", scopedMediaUploadSubmit);
  $("#scopedFolderForm")?.addEventListener("submit", scopedFolderSubmit);
  $("#internalUserForm")?.addEventListener("submit", internalUserSubmit);
  $("#settingsForm")?.addEventListener("input", () => { $("#settingsForm").dataset.edited = "true"; });
  $("#settingsForm")?.addEventListener("submit", settingsSubmit);
  $("#inquiryIntentFilter")?.addEventListener("change", refreshInquiryFilters);
  $("#inquiryInterestFilter")?.addEventListener("input", () => { clearTimeout(inquiryFilterTimer); inquiryFilterTimer = setTimeout(refreshInquiryFilters, 200); });
  $("#refreshSystemHealth")?.addEventListener("click", (event) => void refreshSystemHealth(event.currentTarget));
  $("#whatsappChatbotForm")?.addEventListener("submit", whatsappChatbotSubmit);
  $("#whatsappMessageForm")?.addEventListener("submit", whatsappMessageSubmit);
  $("#refreshWhatsapp")?.addEventListener("click", () => void refreshWhatsappData({ includeLists: true }));
  $("#connectWhatsapp")?.addEventListener("click", () => void connectWhatsapp(true));
  $("#resetWhatsapp")?.addEventListener("click", () => void connectWhatsapp(true));
  $("#disconnectWhatsapp")?.addEventListener("click", () => void disconnectWhatsapp());
  $("#whatsappChatSearch")?.addEventListener("input", () => {
    window.clearTimeout(whatsappSearchTimer);
    whatsappSearchTimer = window.setTimeout(renderWhatsappChats, 180);
  });
  $("#whatsappLeadStageFilter")?.addEventListener("change", renderWhatsappLeads);
  $$('[data-whatsapp-tab]').forEach((button) => {
    button.addEventListener("click", () => setWhatsappTab(button.dataset.whatsappTab));
  });
  $("#exportContactsCsv")?.addEventListener("click", exportContactsCsv);
  $("#contactSearch")?.addEventListener("input", renderAdminContacts);
  $("#contactTypeFilter")?.addEventListener("change", renderAdminContacts);
  $("#guestContactSearch")?.addEventListener("input", renderAdminGuestContacts);
  $("#mediaSearch")?.addEventListener("input", renderMediaLibrary);
  $("#mediaTypeFilter")?.addEventListener("change", renderMediaLibrary);
  $("#scopedMediaSearch")?.addEventListener("input", renderScopedMediaLibrary);
  $("#scopedMediaTypeFilter")?.addEventListener("change", renderScopedMediaLibrary);
  ["#smartMapLayer", "#smartMapZone", "#smartMapStatus", "#smartMapType"].forEach((selector) => {
    $(selector)?.addEventListener("change", renderAdminMap);
  });
  $("#toggleBuyerForm")?.addEventListener("click", () => {
    $("#buyerForm").hidden = false;
    $("#buyerForm").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#cancelBuyerForm")?.addEventListener("click", () => {
    $("#buyerForm").reset();
    $("#buyerForm").hidden = true;
  });
  $("#toggleUserForm")?.addEventListener("click", () => {
    $("#internalUserForm").reset();
    $("#internalUserForm").elements.id.value = "";
    $("#internalUserForm").hidden = false;
    $("#internalUserForm").password.required = true;
    $("#internalUserForm").querySelector('option[value="seller"]').disabled = true;
    $("#internalUserForm").role.value = "advisor";
    setFormMessage($("#internalUserFormMessage"), "");
  });
  $("#cancelUserForm")?.addEventListener("click", () => {
    $("#internalUserForm").reset();
    $("#internalUserForm").hidden = true;
  });
  $("#generateCampaignCopy")?.addEventListener("click", () => void generateCampaignCopy());
  $("#copyAiResult")?.addEventListener("click", async () => {
    await navigator.clipboard.writeText($("#aiResult").value);
    showToast("Resultado copiado.");
  });
  $("#applyAiResult")?.addEventListener("click", () => {
    if (!$("#aiResult").value.trim()) return;
    $("#listingForm").description.value = $("#aiResult").value;
    setAdminSection("properties");
    showToast("Resultado aplicado a la descripción. Revísalo antes de guardar.");
  });
  $("#saveAiNote")?.addEventListener("click", () => {
    showToast("Resultado conservado en el editor. Selecciona un contacto o solicitud para asociarlo mediante una tarea.");
  });
  $("#pdfDocumentType")?.addEventListener("change", (event) => {
    $$("[data-pdf-target]").forEach((field) => {
      field.hidden = field.dataset.pdfTarget !== event.target.value;
    });
    previewPdf();
  });
  $("#pdfPropertySelect")?.addEventListener("change", previewPdf);
  $("#pdfValuationSelect")?.addEventListener("change", previewPdf);
  $("#previewPdf")?.addEventListener("click", previewPdf);
  $("#pdfBrandMode")?.addEventListener("change", previewPdf);
  $("#deleteAllDocuments")?.addEventListener("click", () => void deleteAllDocuments());
  $$("[data-settings-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      $$("[data-settings-tab]").forEach((item) => item.classList.toggle("active", item === button));
      $("#settingsForm").dataset.edited = "false";
      renderSettingsFields(button.dataset.settingsTab);
    });
  });
  $("#responseForm")?.addEventListener("submit", responseFormSubmit);
  $("#responseModalClose")?.addEventListener("click", closeResponseModal);
  $("#cancelResponse")?.addEventListener("click", closeResponseModal);
  $("#responseModal")?.addEventListener("click", (event) => {
    if (event.target.id === "responseModal") closeResponseModal();
  });
  $("#adminNotificationButton")?.addEventListener("click", () => {
    $("#adminNotificationDrawer").hidden = false;
  });
  $("#closeAdminNotifications")?.addEventListener("click", () => {
    $("#adminNotificationDrawer").hidden = true;
  });
  $("#locationCatalogForm").elements.type.addEventListener("change", () => {
    const form = $("#locationCatalogForm");
    renderCatalogParentOptions();
    if (!form.elements.id.value) {
      const meta = catalogTypeMeta(form.elements.type.value);
      $("#catalogFormTitle").textContent = `Agregar ${meta.label.toLowerCase()}`;
      $("#catalogFormContext").textContent = form.elements.type.value === "state"
        ? "Los estados no necesitan una ubicación superior."
        : "Ahora selecciona la ubicación superior para mantener el catálogo ordenado.";
    }
  });
  $("#resetCatalogForm")?.addEventListener("click", resetCatalogForm);
  const clearEditor = async () => {
    const form = $("#listingForm");
    if (form.dataset.saving === "true" || form.dataset.savingDraft === "true") return;
    const generation = form.dataset.draftGeneration;
    const en = state.lang === "en";
    const editing = Boolean(listingFormRecordId(form));
    if (editing) {
      if (form.dataset.dirty === "true" && !await saveListingProgress()) return;
    } else if (!await confirmAction(en ? "Clear this draft, including photos, text and location? Other listings and drafts will stay intact." : "Se borrarán el texto, las fotos y la ubicación de este borrador. Las demás fichas y borradores se conservarán.", t("editorClear"))) return;
    if (form.dataset.draftGeneration !== generation || form.dataset.saving === "true" || form.dataset.savingDraft === "true") return;
    resetListingForm(!editing);
    formField(form, "title").focus();
  };
  $("#resetListingForm").addEventListener("click", clearEditor);
  $("#editorDrafts")?.addEventListener("click", async () => {
    const form = $("#listingForm");
    if (form.dataset.dirty === "true" && !await saveListingProgress()) return;
    const section = listingFormIsDevelopment(form) ? "developments" : "properties";
    if (restoreListingReturnContext(section, { search: "", type: "", zone: "", operation: "", status: "draft", quality: "", missingCover: false })) {
      await loadListingDraftShelf();
      $("#listingDraftShelf")?.scrollIntoView({ block: "nearest" });
    }
  });
  $("#deleteListingFromForm")?.addEventListener("click", (event) => {
    const id = event.currentTarget.dataset.deleteListing;
    if (id) void deleteListing(id);
  });
  $("#saveListingImages")?.addEventListener("click", saveListingImagesOnly);
  $("#clearListingImage").addEventListener("click", () => {
    const form = $("#listingForm");
    cancelFormImageProcessing(form);
    delete form.dataset.missingDraftMedia;
    formField(form, "imageFile").value = "";
    setListingImages([]);
    setFormMessage($("#listingFormMessage"), t("imageRemoved"));
  });
  $("#developmentPropertySearch")?.addEventListener("input", renderDevelopmentPropertyLinker);
  initListingParentPicker();
  formField($("#listingForm"), "developmentId")?.addEventListener("change", () => {
    const form=$("#listingForm"), select=$("#listingDevelopmentSelect"), area=$("#listingMainArea").value;
    const picker=form.querySelector("[data-map-picker]");
    window.clearTimeout(mapGeocodeTimers.get(picker));
    mapGeocodeControllers.get(picker)?.abort();
    form.dataset.developmentLinkDirty = "true";
    if (!form.independentLocation || !form.dataset.inheritedDevelopmentLocation && !listingFormRecordId(form)) {
      form.independentLocation=Object.fromEntries([...LOCATION_FIELD_ORDER,"address","latitude","longitude","mapPlace","publicLocationPrecision"].map(name=>[name,formField(form,name)?.value || ""]));
    }
    if (!select.value) resetInheritedLocation(form);
    applyListingDevelopmentLocation();
    $("#listingMainArea").value=area;
    $("#listingParentToggle").textContent=select.selectedOptions[0]?.textContent || "";
    refreshLinkedPlace(form);
    saveListingDraft();
  });
  $("#developmentPropertyResults")?.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-link-development-property]");
    if (!checkbox) return;
    $("#listingForm").dataset.developmentLinksDirty = "true";
    const selected = new Set(selectedDevelopmentPropertyIds());
    if (checkbox.checked) selected.add(checkbox.dataset.linkDevelopmentProperty);
    else selected.delete(checkbox.dataset.linkDevelopmentProperty);
    setSelectedDevelopmentPropertyIds([...selected]);
    renderDevelopmentPropertyLinker();
    saveListingDraft();
  });
  $("#developmentLinkedSelection")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-unlink-development-property]");
    if (!button) return;
    $("#listingForm").dataset.developmentLinksDirty = "true";
    setSelectedDevelopmentPropertyIds(selectedDevelopmentPropertyIds().filter((id) => id !== button.dataset.unlinkDevelopmentProperty));
    renderDevelopmentPropertyLinker();
    saveListingDraft();
  });
  formField($("#listingForm"), "videoFile")?.addEventListener("change", (event) => {
    const form = $("#listingForm");
    const file = event.currentTarget.files?.[0];
    clearListingVideoObjectUrl(form);
    if (!file) {
      renderListingVideoPreview(form.dataset.existingVideoUrl ? { url: form.dataset.existingVideoUrl, name: "Video publicado" } : {});
      return;
    }
    if (!["video/mp4", "video/webm"].includes(file.type) || file.size <= 0 || file.size > VIDEO_MAX_BYTES) {
      event.currentTarget.value = "";
      renderListingVideoPreview(form.dataset.existingVideoUrl ? { url: form.dataset.existingVideoUrl, name: "Video publicado" } : {});
      setFormMessage($("#listingVideoMessage"), "El video debe ser MP4 o WEBM y no superar 45 MB.", true);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    form.dataset.videoObjectUrl = objectUrl;
    form.dataset.removeVideo = "false";
    renderListingVideoPreview({ url: objectUrl, name: file.name, size: file.size });
    setFormMessage($("#listingVideoMessage"), "Video listo. Se guardará cuando confirmes la publicación.");
  });
  $("#removeListingVideo")?.addEventListener("click", () => {
    const form = $("#listingForm");
    clearListingVideoObjectUrl(form);
    formField(form, "videoFile").value = "";
    form.dataset.removeVideo = "true";
    renderListingVideoPreview();
    setFormMessage($("#listingVideoMessage"), "El video se eliminará cuando guardes los cambios.");
  });
  formField($("#listingForm"), "imageFile").addEventListener("change", async (event) => {
    const message = $("#listingFormMessage");
    setFormMessage(message, "");
    await processFormImages(event.currentTarget, (payload, form) => {
      const currentImages = safeParseImages(form.dataset.currentImages);
      const added = payload.images.map((image) => image.imageDataUrl);
      if (currentImages.length + added.length > IMAGE_MAX_COUNT) throw new Error(t("tooManyImages"));
      delete form.dataset.missingDraftMedia;
      setListingImages([...currentImages, ...added]);
      setFormMessage(message, `${added.length} imagen${added.length === 1 ? "" : "es"} agregada${added.length === 1 ? "" : "s"}. Guarda la publicacion para confirmar los cambios.`);
    }, (error) => setFormMessage(message, error.message, true));
  });
  $("#listingImagePreview")?.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-listing-image]");
    if (remove) {
      const form = $("#listingForm");
      const images = safeParseImages(form.dataset.currentImages);
      const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
      images.splice(Number(remove.dataset.removeListingImage), 1);
      metadata.splice(Number(remove.dataset.removeListingImage), 1);
      setListingImages(images, metadata);
      setFormMessage($("#listingFormMessage"), "Imagen eliminada de la galeria. Guarda la publicacion para confirmar el cambio.");
      return;
    }
    const move = event.target.closest("[data-move-image]");
    if (move) {
      const index = Number(move.dataset.imageIndex);
      moveListingImage(index, move.dataset.moveImage === "up" ? index - 1 : index + 1);
    }
  });
  let draggedListingImageIndex = null;
  $("#listingImagePreview")?.addEventListener("dragstart", (event) => {
    const item = event.target.closest("[data-image-index]");
    if (!item) return;
    draggedListingImageIndex = Number(item.dataset.imageIndex);
    item.classList.add("is-dragging");
  });
  $("#listingImagePreview")?.addEventListener("dragend", (event) => {
    event.target.closest("[data-image-index]")?.classList.remove("is-dragging");
    draggedListingImageIndex = null;
  });
  $("#listingImagePreview")?.addEventListener("dragover", (event) => event.preventDefault());
  $("#listingImagePreview")?.addEventListener("drop", (event) => {
    event.preventDefault();
    const target = event.target.closest("[data-image-index]");
    if (target && draggedListingImageIndex !== null) moveListingImage(draggedListingImageIndex, Number(target.dataset.imageIndex));
  });

  $$("[data-seller-help]").forEach((button) => {
    button.addEventListener("click", openGeneralWhatsApp);
  });

  $$("[data-admin-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      const sectionMap = {
        adminRequestsCard: "requests",
        adminListingsCard: "properties",
        adminCatalogsCard: "catalogs",
        adminPromptsCard: "prompts",
        adminLeadsCard: "leads",
        adminContactsCard: "contacts",
        adminPdfCard: "pdf",
        adminMailingCard: "mailing",
        adminRolesCard: "roles",
        listingForm: "new-property",
      };
      if (sectionMap[button.dataset.adminJump]) {
        setAdminSection(sectionMap[button.dataset.adminJump]);
      }
      const target = document.getElementById(button.dataset.adminJump);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  $$("[data-admin-section]").forEach((button) => {
    button.addEventListener("click", () => {
      const subnav = button.nextElementSibling?.matches(".admin-sidebar-subnav") ? button.nextElementSibling : null;
      if (subnav && window.innerWidth <= 980 && !button.classList.contains("admin-direct-section")) {
        subnav.parentElement.dataset.mobileGroup = subnav.classList.contains("is-open") ? "" : button.dataset.adminSection;
        updateAdminShell();
        return;
      }
      const revealSubmenu = subnav && state.sidebarCollapsed && window.innerWidth > 980;
      if (subnav) {
        const isOpen = subnav.classList.contains("is-open");
        subnav.dataset.userCollapsed = !revealSubmenu && state.adminSection === button.dataset.adminSection && isOpen ? "true" : "false";
      }
      if (revealSubmenu) {
        state.sidebarCollapsed = false;
        updateAdminShell();
      }
      if (window.innerWidth <= 980) state.sidebarCollapsed = true;
      if (window.innerWidth <= 980) navigateAdminSection(button.dataset.adminSection);
      else setAdminSection(button.dataset.adminSection);
    });
  });
  $("#listingImagePreview")?.addEventListener("input", (event) => {
    const input = event.target.closest("[data-image-description]");
    if (!input) return;
    const form = $("#listingForm");
    const images = safeParseImages(form.dataset.currentImages);
    const metadata = normalizedImageMetadata(form.dataset.imageMetadata, images.length);
    const item = metadata[Number(input.dataset.imageIndex)];
    if (!item) return;
    if (input.dataset.imageDescription === "en") item.descriptionEn = input.value.slice(0, 500);
    else item.descriptionEs = input.value.slice(0, 500);
    form.dataset.imageMetadata = JSON.stringify(metadata);
    form.dataset.mediaDirty = "true";
    form.dataset.persistentMediaDirty = "true";
    const saveButton = $("#saveListingImages");
    if (saveButton) saveButton.hidden = !listingFormRecordId(form);
    saveListingDraft();
  });

  window.matchMedia("(max-width: 980px)").addEventListener("change", ({ matches }) => {
    if (matches && state.session?.role === "admin") {
      state.sidebarCollapsed = true;
      updateAdminShell();
    }
  });
  $("#adminSidebarToggle")?.addEventListener("click", () => {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    delete $("#adminMenu").dataset.mobileGroup;
    updateAdminShell();
  });
  $("#adminSidebar")?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || window.innerWidth > 980 || state.sidebarCollapsed) return;
    event.preventDefault();
    state.sidebarCollapsed = true;
    updateAdminShell();
    $("#adminSidebarToggle")?.focus();
  });

  $$("[data-lead-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.leadFilter = button.dataset.leadFilter;
      state.adminLeadStatusFilter = "all";
      state.adminLeadPriorityFilter = "all";
      renderAdminLeads();
    });
  });

  $$("[data-task-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.taskFilter = button.dataset.taskFilter;
      renderAdminTasks();
    });
  });

  document.addEventListener("change", (event) => {
    const select = event.target.closest("[data-location-select]");
    if (select) handleLocationSelectChange(select);
    const externalStatus = event.target.closest("[data-external-property-status]");
    if (externalStatus) void updateExternalPropertyStatus(externalStatus.dataset.externalPropertyStatus, externalStatus.value);
    const tourStatus = event.target.closest("[data-admin-tour-status]");
    if (tourStatus) void updateAdminTourStatus(tourStatus.dataset.adminTourStatus, tourStatus.value);
    const moveLibraryFile = event.target.closest("[data-move-library-file]");
    if (moveLibraryFile) void moveScopedFile(moveLibraryFile.dataset.moveLibraryFile, moveLibraryFile.value);
  });

  document.addEventListener("click", (event) => {
    const libraryFolder = event.target.closest("[data-library-folder]");
    if (libraryFolder) selectScopedFolder(libraryFolder.dataset.libraryFolder);

    const renameMediaFolder = event.target.closest("[data-rename-media-folder]");
    if (renameMediaFolder) void renameScopedFolder(renameMediaFolder.dataset.renameMediaFolder);

    const deleteMediaFolder = event.target.closest("[data-delete-media-folder]");
    if (deleteMediaFolder) void deleteScopedFolder(deleteMediaFolder.dataset.deleteMediaFolder);

    const adminMetric = event.target.closest("[data-admin-metric]");
    if (adminMetric) openAdminMetric(adminMetric.dataset.adminMetric);

    const clearDrilldown = event.target.closest("[data-clear-admin-drilldown]");
    if (clearDrilldown?.dataset.clearAdminDrilldown === "guest-requests") {
      state.adminGuestRequestFilter = "all";
      renderAdminGuestRequests();
    }
    if (clearDrilldown?.dataset.clearAdminDrilldown === "requests") {
      state.adminRequestFilter = "all";
      renderAdminRequests();
    }
    if (clearDrilldown?.dataset.clearAdminDrilldown === "leads") {
      state.adminLeadStatusFilter = "all";
      state.adminLeadPriorityFilter = "all";
      renderAdminLeads();
    }

    const sellerAccess = event.target.closest("[data-seller-access]");
    if (sellerAccess) {
      event.preventDefault();
      void openSellerAccess(sellerAccess.dataset.sellerAccess === "login" ? "login" : "register");
    }

    const detail = event.target.closest("[data-detail]");
    if (detail) viewDetails(detail.dataset.detail);

    const contact = event.target.closest("[data-contact]");
    if (contact) contactAdvisor(contact.dataset.contact);

    const detailContact = event.target.closest("[data-detail-contact]");
    if (detailContact) contactAdvisor(detailContact.dataset.detailContact);

    const favorite = event.target.closest("[data-favorite]");
    if (favorite) void toggleFavorite(favorite.dataset.favorite);

    const compare = event.target.closest("[data-compare]");
    if (compare) toggleCompare(compare.dataset.compare);

    const tour = event.target.closest("[data-tour]");
    if (tour) openTourRequest(tour.dataset.tour);

    const runSearch = event.target.closest("[data-run-saved-search]");
    if (runSearch) void runSavedSearch(runSearch.dataset.runSavedSearch);

    const toggleAlert = event.target.closest("[data-toggle-saved-alert]");
    if (toggleAlert) void toggleSavedSearchAlert(toggleAlert.dataset.toggleSavedAlert, toggleAlert.dataset.alertValue === "true");

    const renameSaved = event.target.closest("[data-rename-saved-search]");
    if (renameSaved) void renameSavedSearch(renameSaved.dataset.renameSavedSearch);

    const toggleChannel = event.target.closest("[data-toggle-saved-channel]");
    if (toggleChannel) void toggleSavedSearchChannel(toggleChannel.dataset.savedSearchId, toggleChannel.dataset.toggleSavedChannel, toggleChannel.dataset.channelValue === "true");

    const deleteSearch = event.target.closest("[data-delete-saved-search]");
    if (deleteSearch) void deleteSavedSearch(deleteSearch.dataset.deleteSavedSearch);

    const approve = event.target.closest("[data-approve]");
    if (approve) void approveRequest(approve.dataset.approve);

    const reject = event.target.closest("[data-reject]");
    if (reject) void rejectRequest(reject.dataset.reject);

    const edit = event.target.closest("[data-edit-listing]");
    if (edit) editListing(edit.dataset.editListing);

    const editExternal = event.target.closest("[data-edit-external-property]");
    if (editExternal) editExternalProperty(editExternal.dataset.editExternalProperty);

    const previewExternal = event.target.closest("[data-preview-external-property]");
    if (previewExternal) void previewExternalProperty(previewExternal.dataset.previewExternalProperty);

    const shareExternal = event.target.closest("[data-share-external-property]");
    if (shareExternal) openExternalShareModal(shareExternal.dataset.shareExternalProperty);

    const duplicateExternal = event.target.closest("[data-duplicate-external-property]");
    if (duplicateExternal) void duplicateExternalProperty(duplicateExternal.dataset.duplicateExternalProperty);

    const deleteExternal = event.target.closest("[data-delete-external-property]");
    if (deleteExternal) void deleteExternalProperty(deleteExternal.dataset.deleteExternalProperty);

    const reviewQuality = event.target.closest("[data-review-property-quality]");
    if (reviewQuality) void reviewPropertyQuality(reviewQuality.dataset.reviewPropertyQuality);

    const verifyProperty = event.target.closest("[data-verify-property]");
    if (verifyProperty) void verifyPropertyFreshness(verifyProperty.dataset.verifyProperty);

    const propertyHistory = event.target.closest("[data-property-history]");
    if (propertyHistory) void showPropertyHistory(propertyHistory.dataset.propertyHistory);

    if (event.target.closest("[data-close-quality-review]") || event.target.id === "propertyQualityModal") closePropertyQualityModal();

    const editContactButton = event.target.closest("[data-edit-contact]");
    if (editContactButton) editContact(editContactButton.dataset.editContact);

    const contactIntelligenceButton = event.target.closest("[data-contact-intelligence]");
    const inquiryNoteButton = event.target.closest("[data-save-inquiry-note]");
    if (inquiryNoteButton) void saveInquiryNote(inquiryNoteButton);
    if (contactIntelligenceButton) void openContactIntelligence(contactIntelligenceButton.dataset.contactIntelligence);

    if (event.target.closest("[data-close-contact-intelligence]") || event.target.id === "contactIntelligenceModal") closeContactIntelligenceModal();

    const deleteContactButton = event.target.closest("[data-delete-contact]");
    if (deleteContactButton) void deleteContact(deleteContactButton.dataset.deleteContact);

    const editBlogButton = event.target.closest("[data-edit-blog]");
    if (editBlogButton) editBlogPost(editBlogButton.dataset.editBlog);

    const deleteBlogButton = event.target.closest("[data-delete-blog]");
    if (deleteBlogButton) void deleteBlogPost(deleteBlogButton.dataset.deleteBlog);

    const remove = event.target.closest("[data-delete-listing]");
    if (remove) void deleteListing(remove.dataset.deleteListing);

    const statusListing = event.target.closest("[data-status-listing]");
    if (statusListing) void updateListingStatus(statusListing.dataset.statusListing, statusListing.dataset.statusValue);

    const featureListing = event.target.closest("[data-feature-listing]");
    if (featureListing) void toggleListingFeatured(featureListing.dataset.featureListing, featureListing.dataset.featureValue === "true");

    const duplicateListingButton = event.target.closest("[data-duplicate-listing]");
    if (duplicateListingButton) void duplicateListing(duplicateListingButton.dataset.duplicateListing);

    const catalogLevel = event.target.closest("[data-catalog-level]");
    if (catalogLevel) {
      state.catalogFilters.type = catalogLevel.dataset.catalogLevel || "";
      if ($("#catalogTypeFilter")) $("#catalogTypeFilter").value = state.catalogFilters.type;
      renderLocationCatalogs();
    }

    const newLocation = event.target.closest("[data-new-location]");
    if (newLocation) {
      resetCatalogForm();
      $("#locationCatalogForm")?.elements.name.focus({ preventScroll: true });
      $("#catalogEditor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    const addLocationChild = event.target.closest("[data-add-location-child]");
    if (addLocationChild) prepareChildLocation(addLocationChild.dataset.addLocationChild);

    const deleteLocation = event.target.closest("[data-delete-location]");
    if (deleteLocation) void deleteLocationOption(deleteLocation.dataset.deleteLocation);

    const editLocation = event.target.closest("[data-edit-location]");
    if (editLocation) editLocationOption(editLocation.dataset.editLocation);

    const toggleLocation = event.target.closest("[data-toggle-location]");
    if (toggleLocation) void toggleLocationOption(toggleLocation.dataset.toggleLocation);

    const leadStatus = event.target.closest("[data-lead-status]");
    if (leadStatus) void updateLeadStatus(leadStatus.dataset.leadId, leadStatus.dataset.leadStatus);

    const removeSale = event.target.closest("[data-remove-sale]");
    if (removeSale) void removeSaleRequest(removeSale);
    const deleteLeadButton = event.target.closest("[data-delete-lead]");
    if (deleteLeadButton) void deleteLead(deleteLeadButton.dataset.deleteLead);

    const respondLead = event.target.closest("[data-respond-lead]");
    if (respondLead) void respondToRequest("lead_request", respondLead.dataset.respondLead);

    const respondRequest = event.target.closest("[data-respond-request]");
    if (respondRequest) void respondToRequest("seller_request", respondRequest.dataset.respondRequest);

    const respondGuest = event.target.closest("[data-respond-guest]");
    if (respondGuest) void respondToRequest("guest_sale_request", respondGuest.dataset.respondGuest);

    const taskStatus = event.target.closest("[data-task-status]");
    if (taskStatus) void updateTaskStatus(taskStatus.dataset.taskStatus, taskStatus.dataset.taskStatusValue);

    const taskFrom = event.target.closest("[data-task-from]");
    if (taskFrom) void createTaskFromButton(taskFrom);

    const campaignSent = event.target.closest("[data-campaign-sent]");
    if (campaignSent) void markCampaignSent(campaignSent.dataset.campaignSent);

    const deleteCampaignButton = event.target.closest("[data-delete-campaign]");
    if (deleteCampaignButton) void deleteCampaign(deleteCampaignButton.dataset.deleteCampaign);

    const deleteDocumentButton = event.target.closest("[data-delete-document]");
    if (deleteDocumentButton) void deleteDocument(deleteDocumentButton.dataset.deleteDocument);

    const openPdfShareButton = event.target.closest("[data-open-pdf-share]");
    if (openPdfShareButton) openPdfShareModal(openPdfShareButton);

    const selectPdfShareButton = event.target.closest("[data-select-pdf-share-property]");
    if (selectPdfShareButton) selectPdfShareProperty(selectPdfShareButton.dataset.selectPdfShareProperty);

    const pdfShareChannel = event.target.closest("[data-pdf-share-channel]");
    if (pdfShareChannel) void sharePdfThroughChannel(pdfShareChannel.dataset.pdfShareChannel, pdfShareChannel);

    const guestRequestStatus = event.target.closest("[data-guest-request-status]");
    if (guestRequestStatus) void updateGuestSaleRequestStatus(guestRequestStatus.dataset.guestRequestStatus, guestRequestStatus.dataset.statusValue, guestRequestStatus);

    const approveGuestRequest = event.target.closest("[data-approve-guest-request]");
    if (approveGuestRequest) void approveGuestSaleRequest(approveGuestRequest.dataset.approveGuestRequest, approveGuestRequest);

    const deleteMediaButton = event.target.closest("[data-delete-media]");
    if (deleteMediaButton) void deleteMedia(deleteMediaButton.dataset.deleteMedia);

    const useMediaButton = event.target.closest("[data-use-media]");
    if (useMediaButton) void useMediaInListing(useMediaButton.dataset.useMedia);

    const editUserButton = event.target.closest("[data-edit-user]");
    if (editUserButton) editInternalUser(editUserButton.dataset.editUser);

    const toggleUserButton = event.target.closest("[data-toggle-user]");
    if (toggleUserButton) void toggleInternalUser(toggleUserButton.dataset.toggleUser);

    const readSeller = event.target.closest("[data-read-seller-notification]");
    if (readSeller) void readSellerNotification(readSeller.dataset.readSellerNotification);

    const readAdmin = event.target.closest("[data-read-admin-notification]");
    if (readAdmin) void readAdminNotification(readAdmin.dataset.readAdminNotification);

    const adminSectionLink = event.target.closest("[data-admin-section-link]");
    if (adminSectionLink) {
      const subnav = adminSectionLink.closest(".admin-sidebar-subnav");
      if (subnav) subnav.dataset.userCollapsed = "false";
      if (window.innerWidth <= 980) state.sidebarCollapsed = true;
      navigateAdminSection(adminSectionLink.dataset.adminSectionLink);
    }

    const composeEmailButton = event.target.closest("[data-compose-email]");
    if (composeEmailButton) openEmailComposer(composeEmailButton);

    const sendCampaignEmailButton = event.target.closest("[data-send-campaign-email]");
    if (sendCampaignEmailButton) void sendCampaignEmail(sendCampaignEmailButton.dataset.sendCampaignEmail, sendCampaignEmailButton);

    const whatsappChat = event.target.closest("[data-whatsapp-chat]");
    if (whatsappChat) void openWhatsappChat(whatsappChat.dataset.whatsappChat);

    const whatsappBotToggle = event.target.closest("[data-whatsapp-bot-toggle]");
    if (whatsappBotToggle) void toggleWhatsappChatbot(whatsappBotToggle);

    const whatsappLeadSave = event.target.closest("[data-save-whatsapp-lead]");
    if (whatsappLeadSave) void saveWhatsappLead(whatsappLeadSave);

    const sellerReply = event.target.closest("[data-seller-reply]");
    if (sellerReply) {
      const requestTable = sellerReply.dataset.requestTable || "seller_request";
      void sellerReplyToAdvisor(requestTable, sellerReply.dataset.sellerReply);
    }

    const mapProperty = event.target.closest("[data-map-property]");
    if (mapProperty) focusMapProperty(mapProperty.dataset.mapProperty);

    const pdfValuation = event.target.closest("[data-pdf-valuation]");
    if (pdfValuation) {
      setAdminSection("pdf");
      populatePdfOptions();
      $("#pdfDocumentType").value = "valuation";
      $$("[data-pdf-target]").forEach((field) => {
        field.hidden = field.dataset.pdfTarget !== "valuation";
      });
      $("#pdfValuationSelect").value = pdfValuation.dataset.pdfValuation;
      previewPdf();
    }

    const pdfProperty = event.target.closest("[data-pdf-property]");
    if (pdfProperty) {
      setAdminSection("pdf");
      populatePdfOptions();
      $("#pdfDocumentType").value = "property";
      $$("[data-pdf-target]").forEach((field) => {
        field.hidden = field.dataset.pdfTarget !== "property";
      });
      $("#pdfPropertySelect").value = pdfProperty.dataset.pdfProperty;
      previewPdf();
    }

    const generatePropertyPdfButton = event.target.closest("[data-generate-property-pdf]");
    if (generatePropertyPdfButton) {
      void generatePropertyPdf(
        generatePropertyPdfButton.dataset.generatePropertyPdf,
        generatePropertyPdfButton.dataset.pdfMode,
        generatePropertyPdfButton
      );
    }

    const generateSelectedPropertyPdfButton = event.target.closest("[data-generate-selected-property-pdf]");
    if (generateSelectedPropertyPdfButton) {
      void generatePropertyPdf(
        $("#pdfPropertySelect").value,
        generateSelectedPropertyPdfButton.dataset.generateSelectedPropertyPdf,
        generateSelectedPropertyPdfButton
      );
    }
  });

  $("#whatsappButton")?.addEventListener("click", openGeneralWhatsApp);
}

// Fixed nominal rate, monthly payments. Keep full precision until display or CSV.
function projectMortgage({ price, downPayment, downMode, annualRate, years, extra, annualInsurance, notaryPercent, commissionPercent, closingCosts }) {
  const down = downMode === "amount" ? downPayment : price * downPayment / 100;
  const principal = price - down;
  const months = years * 12;
  const rate = annualRate / 1200;
  const payment = rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
  const notary = price * notaryPercent / 100;
  const commission = principal * commissionPercent / 100;
  const initial = down + notary + commission + closingCosts;
  const insurance = annualInsurance / 12;
  const schedule = [], annual = [];
  let balance = principal, interest = 0;
  for (let index = 0; index < months && balance > 0; index++) {
    const charge = rate * balance;
    const paid = payment + extra - charge;
    const capital = index === months - 1 || paid >= balance - 1e-7 ? balance : paid;
    balance -= capital;
    interest += charge;
    schedule.push({ period: index + 1, capital, interest: charge, balance, insurance, paid: capital + charge + insurance });
    if (index % 12 === 0) annual.push({ period: annual.length + 1, capital: 0, interest: 0, insurance: 0, paid: 0 });
    const row = annual.at(-1);
    row.capital += capital;
    row.interest += charge;
    row.insurance += insurance;
    row.paid += capital + charge + insurance;
    row.balance = balance;
  }
  return { down, principal, initial, notary, commission, payment, insurance, interest, annual, schedule,
    monthsSaved: months - schedule.length, saved: Math.max(0, payment * months - principal - interest),
    firstPayment: schedule[0].capital + schedule[0].interest + insurance,
    total: initial + principal + interest + insurance * schedule.length };
}

function loanBudget(payment, income, outgoings) {
  if (!(income > 0)) return null;
  return { ratio: 100 * payment / income, remaining: income - payment - outgoings };
}

function compareLoanTerms(input, current) {
  const terms = [...new Set([10, 15, 20, 30, input.years])].sort((a, b) => a - b);
  return terms.map(years => {
    const plan = years === input.years ? current : projectMortgage({ ...input, years });
    return { years, payment: plan.firstPayment, months: plan.schedule.length, interest: plan.interest, total: plan.total };
  });
}

function initializeMortgageCalculator() {
  const form = $("#mortgageCalculatorForm");
  if (!form) return;
  const t = (es, en) => state.lang === "en" ? en : es;
  const output = $("#mortgageResults");
  const amortization = $("#mortgageAmortization");
  const period = $("#loanPeriod");
  const jump = $("#loanJump");
  const comparison = $("#loanComparison");
  const terms = $("#loanTerms");
  const el = form.elements;
  const exchange = state.config.currencyExchange;
  const marketRate = Number(exchange?.rate);
  const number = new Intl.NumberFormat(t("es-MX", "en-US"), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let currency = "USD", downMode = "percent", page = 0, result;
  const money = value => `${currency} $${number.format(value)}`;
  const roundToCents = value => Number(value.toFixed(2));
  const monetaryFields = () => ["price", "annualInsurance", "closingCosts", "extra", "income", "outgoings", ...(downMode === "amount" ? ["downPayment"] : [])];
  const scenarios = {};
  const fxAvailable = () => el.fx.validity.valid && Number(el.fx.value) > 0;
  function updateCurrencyInfo() {
    form.querySelectorAll("[data-loan-unit]").forEach(item => { item.textContent = currency; });
    $("#loanExchangeNote").textContent = fxAvailable()
      ? `1 USD = ${el.fx.value} MXN · ${t("Ajustar", "Edit")}`
      : t("Indica un tipo de cambio para convertir", "Enter an exchange rate to convert");
    const fromBank = fxAvailable() && Number(el.fx.value) === marketRate && exchange?.date;
    $("#loanRateSource").textContent = fromBank
      ? `${t("Último dato disponible", "Last available rate")} · ${exchange.date} · Banco de México / Frankfurter`
      : t("Con tipo de cambio se convierten los importes al cambiar de moneda. Sin él, cada moneda se calcula por separado.", "Enter a rate to convert amounts when switching currency. Otherwise each currency is calculated separately.");
  }
  function switchCurrency() {
    const next = el.currency.value;
    if (currency === next) return;
    const fields = monetaryFields();
    scenarios[currency] = Object.fromEntries(fields.map(key => [key, el[key].value]));
    const factor = next === "MXN" ? Number(el.fx.value) : 1 / Number(el.fx.value);
    for (const key of fields) {
      el[key].value = fxAvailable()
        ? (el[key].value === "" ? "" : roundToCents(Number(el[key].value) * factor))
        : scenarios[next]?.[key] ?? (["price","income","outgoings"].includes(key) ? "" : 0);
    }
    currency = next;
    updateCurrencyInfo();
  }
  const rows = () => period.value === "month" ? result.schedule : result.annual;
  const columns = () => [
    period.value === "month" ? t("Mes","Month") : t("Año","Year"),
    t("Capital","Principal"), t("Interés","Interest"), t("Saldo","Balance")
  ];
  const pageSize = 5;
  function renderRows() {
    if (!result) return;
    const data = rows();
    const start = page * pageSize;
    const visible = data.slice(start, start + pageSize);
    const format = value => Math.round(value).toLocaleString(t("es-MX", "en-US"));
    $("#loanRows").innerHTML = `<div class="mortgage-table-wrap">
      <table class="mortgage-table"><caption>${currency} · ${t("Importes redondeados, sin seguros", "Rounded amounts, excluding insurance")}</caption>
      <thead><tr>${columns().map(col => `<th scope="col">${col}</th>`).join("")}</tr></thead>
      <tbody>${visible.map(row => `<tr><th scope="row">${row.period}</th><td>${format(row.capital)}</td><td>${format(row.interest)}</td><td>${format(row.balance)}</td></tr>`).join("")}</tbody></table></div>`;
    const pages = Math.ceil(data.length / pageSize);
    if (jump.dataset.length !== String(data.length)) {
      jump.dataset.length = String(data.length);
      jump.replaceChildren(...Array.from({ length:pages }, (_,index) =>
        new Option(`${index*pageSize+1}–${Math.min(data.length,(index+1)*pageSize)} / ${data.length}`, String(index))));
    }
    jump.value = String(page);
    jump.disabled = pages < 2;
    $("#loanPrevious").disabled = !page;
    $("#loanNext").disabled = start + visible.length >= data.length;
  }
  function renderTerms(input) {
    const plans = compareLoanTerms(input, result);
    const amount = value => `${currency} $${Math.round(value).toLocaleString(t("es-MX","en-US"))}`;
    const entry = (title, value) => `<span>${title}<b>${amount(value)}</b></span>`;
    terms.innerHTML = plans.map(plan => `<button type="button" data-term="${plan.years}" aria-pressed="${plan.years === input.years}">
      <strong>${plan.years} ${t(plan.years === 1 ? "año" : "años",plan.years === 1 ? "year" : "years")}</strong>
      ${entry(t("Mensualidad", "Monthly payment"), plan.payment)}
      ${entry(t("Intereses", "Interest"), plan.interest)}
      ${entry(t("Total con gastos", "Total incl. costs"), plan.total)}
      ${input.extra ? `<small>${plan.months} ${t("pagos", "payments")}</small>` : ""}
    </button>`).join("");
  }
  function renderBudget(input) {
    const budget = loanBudget(result.firstPayment, input.income, input.outgoings);
    if (!budget) return input.outgoings ? `<p class="loan-savings">${t("Indica tu ingreso neto para calcular cuánto te quedaría al mes.", "Enter take-home pay to estimate how much would be left each month.")}</p>` : "";
    const ratio = budget.ratio.toLocaleString(t("es-MX","en-US"), { maximumFractionDigits:1 });
    const label = budget.remaining < 0 ? t("Faltante mensual","Monthly shortfall") : t("Disponible al mes","Remaining each month");
    return `<div class="loan-budget-result">
      <strong>${label} · ${money(Math.abs(budget.remaining))}</strong>
      <span>${t("La mensualidad representa el","The monthly payment uses")} ${ratio}% ${t("de tu ingreso neto.","of take-home pay.")}</span>
      <small>${t("Saldo después de la mensualidad y los gastos indicados.", "Balance after the monthly payment and expenses entered.")}</small></div>`;
  }
  function calculate() {
    const input = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(input)) if (!["currency", "downMode"].includes(key)) input[key] = Number(input[key]);
    const badDown = input.downPayment >= (downMode === "amount" ? input.price : 100) ||
      (downMode === "percent" && input.price * input.downPayment / 100 >= input.price && input.price > 0);
    el.downPayment.setCustomValidity(badDown ? t("El enganche debe ser menor al precio.", "Down payment must be lower than the price.") : "");
    el.price.setCustomValidity(input.price > 0 ? "" : t("Introduce un precio mayor que cero.", "Enter a price above zero."));
    const invalid = form.querySelector(":invalid");
    if (invalid) {
      result = null;
      amortization.hidden = true;
      comparison.hidden = true;
      output.innerHTML = `<p class="loan-error">${escapeHtml(invalid.validationMessage)}</p>`;
      return;
    }
    result = projectMortgage(input);
    if (!result.schedule.length || !Number.isFinite(result.total)) {
      result = null;
      amortization.hidden = comparison.hidden = true;
      output.textContent = t("Revisa los importes del crédito.", "Check your loan amounts.");
      return;
    }
    const item = (label, value) => `<div><dt>${label}</dt><dd>${money(value)}</dd></div>`;
    const first = result.schedule[0];
    const parts = [[t("Capital","Principal"), first.capital], [t("Interés","Interest"), first.interest], [t("Seguro","Insurance"), first.insurance]];
    const expanded = output.querySelector("details")?.open;
    output.innerHTML = `<div class="loan-highlight">
        <span>${t("Mensualidad estimada", "Estimated monthly payment")}</span>
        <strong>${money(result.firstPayment)}</strong>
        <small>${input.extra ? t("Con seguro y abono extra", "Including insurance and extra principal") : t("Con seguro", "Including insurance")} · ${result.schedule.length} ${result.schedule.length === 1 ? t("mes","month") : t("meses","months")}</small>
      </div>
      <dl class="mortgage-table-summary">
        ${item(t("Crédito","Loan amount"),result.principal)}
        ${item(t("Desembolso inicial","Cash at closing"),result.initial)}
        ${item(t("Intereses totales","Total interest"),result.interest)}
        ${item(t("Costo total con gastos","Total incl. costs"),result.total)}
      </dl>
      ${input.extra ? `<p class="loan-savings">${t("Ahorro en intereses","Interest savings")} <b>${money(result.saved)}</b> · ${result.monthsSaved} ${t("meses menos","months sooner")}</p>` : ""}
      ${renderBudget(input)}
      <details ${expanded ? "open" : ""}><summary>${t("Desglose de pagos", "Payment breakdown")}</summary>
        <h3>${t("Primera mensualidad","First monthly payment")}</h3>
        <div class="loan-parts" aria-hidden="true">${parts.map(([,value]) => `<span style="width:${value/first.paid*100}%"></span>`).join("")}</div>
        <dl class="mortgage-table-summary loan-parts-key">${parts.map(([label,value]) => item(label,value)).join("")}</dl>
        <h3>${t("Gastos al comprar", "At closing")}</h3>
        <dl class="mortgage-table-summary">
          ${item(t("Enganche","Down payment"),result.down)}
          ${item(t("Notaría e impuestos","Notary and tax"),result.notary)}
          ${item(t("Apertura","Origination"),result.commission)}
          ${item(t("Avalúo y cierre","Appraisal and closing"),input.closingCosts)}
        </dl>
        <h3>${t("Durante el crédito", "Over the loan term")}</h3>
        <dl class="mortgage-table-summary">
          ${item(t("Mensualidad base","Base monthly payment"),result.payment)}
          ${item(t("Seguro mensual","Monthly insurance"),result.insurance)}
          ${item(t("Abono extra del primer mes","First month's extra payment"),Math.max(0,result.firstPayment-result.payment-result.insurance))}
          ${item(t("Seguro total","Total insurance"),result.insurance * result.schedule.length)}
          ${item(t("Última mensualidad","Last monthly payment"),result.schedule.at(-1).paid)}
        </dl>
      </details>`;
    comparison.hidden = false;
    renderTerms(input);
    amortization.hidden = false;
    page = 0;
    renderRows();
  }
  form.addEventListener("input", event => {
    if (event.target.name === "currency") switchCurrency();
    if (event.target === el.fx) updateCurrencyInfo();
    if (event.target === el.downMode) {
      const price = Number(el.price.value);
      downMode = el.downMode.value;
      if (price > 0 && el.downPayment.value !== "") {
        const value = Number(el.downPayment.value);
        el.downPayment.value = downMode === "amount" ? roundToCents(price * value / 100) : Number((100 * value / price).toFixed(6));
      }
    }
    calculate();
  });
  form.addEventListener("invalid", event => { const panel = event.target.closest("details"); if (panel) panel.open = true; }, true);
  form.addEventListener("submit", event => {
    event.preventDefault();
    calculate();
    output.focus({preventScroll:true});
    output.scrollIntoView({ block:"nearest" });
  });
  function reset() {
    currency = el.currency.value;
    downMode = el.downMode.value;
    period.value = "year";
    delete scenarios.USD; delete scenarios.MXN;
    el.fx.value = Number.isFinite(marketRate) && marketRate > 0 ? marketRate : "";
    updateCurrencyInfo();
    calculate();
  }
  // A form's reset event runs before the browser restores its default values.
  form.addEventListener("reset", () => setTimeout(reset, 0));
  terms.addEventListener("click", event => {
    const choice = event.target.closest("[data-term]");
    if (!choice || !result) return;
    const years = choice.dataset.term;
    el.years.value = years;
    calculate();
    terms.querySelector(`[data-term="${years}"]`)?.focus({ preventScroll:true });
    output.scrollIntoView({ block:"nearest" });
  });
  jump.addEventListener("change", () => { page = Number(jump.value); renderRows(); });
  period.addEventListener("change", () => { page = 0; renderRows(); });
  $("#loanNext").addEventListener("click", () => { page++; renderRows(); });
  $("#loanPrevious").addEventListener("click", () => { page--; renderRows(); });
  $("#loanCsv").addEventListener("click", () => {
    const header = columns().map((name,i) => i ? `${name} (${currency})` : name);
    header.push(`${t("Seguro", "Insurance")} (${currency})`, `${t("Pago con seguro", "Payment incl. insurance")} (${currency})`);
    const csv = [header, ...rows().map(r => [r.period, ...[r.capital,r.interest,r.balance,r.insurance,r.paid].map(v=>v.toFixed(2))])].map(row => row.join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF",csv], {type:"text/csv;charset=utf-8"}));
    link.download = `${t("amortizacion","amortization")}-${currency}-${period.value}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  reset();
}

function renderCurrencyExchange() {
  if (!window.PccExchangeRate || !state.config.currencyExchange) return;
  $$("[data-exchange-rate]").forEach(element => { element.innerHTML = window.PccExchangeRate.render(state.config.currencyExchange, state.lang); });
}

async function loadPublicBlog() {
  const list = $("#publicBlogList");
  if (!list || list.dataset.serverRendered === "true") return;
  try {
    const data = await api(`/api/blog?lang=${encodeURIComponent(state.lang)}`);
    list.innerHTML = data.posts?.length
      ? data.posts.map((post) => {
          const title = state.lang === "en" ? post.titleEn : post.titleEs;
          const excerpt = state.lang === "en" ? post.excerptEn : post.excerptEs;
          const href = `${state.lang === "en" ? "/en/blog" : "/blog"}/${encodeURIComponent(post.slug)}`;
          return `<article class="public-blog-card">${post.coverImage ? `<a href="${href}"><img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(title)}" loading="lazy" /></a>` : ""}<div><span class="seo-eyebrow">${escapeHtml(formatDate(post.publishedAt || post.updatedAt))}</span><h2><a href="${href}">${escapeHtml(title)}</a></h2><p>${escapeHtml(excerpt || "")}</p><a class="text-link" href="${href}">${state.lang === "en" ? "Read article" : "Leer artículo"}</a></div></article>`;
        }).join("")
      : `<p class="empty-state">${state.lang === "en" ? "No articles have been published yet." : "Aún no hay artículos publicados."}</p>`;
  } catch (error) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(error.message)}</p>`;
  }
}

async function loadPublicBuyerRequirements() {
  const list = $("#buyerRequirementsPublic");
  if (!list) return;
  try {
    const data = await api("/api/public/buyer-requirements");
    const en = state.lang === "en";
    const urgencyLabels = en
      ? { high: "High priority", medium: "Medium priority", low: "Low priority" }
      : { high: "Prioridad alta", medium: "Prioridad media", low: "Prioridad baja" };
    if(!data.requirements?.length && list.parentElement.querySelector(".pc-entry")) {list.replaceChildren();return;}
    list.innerHTML = data.requirements?.length
      ? data.requirements.map(requirement => {
        const from = formatCurrencyLine("USD", requirement.budgetMin);
        const to = formatCurrencyLine("USD", requirement.budgetMax);
        const budget = from && to ? `${from} – ${to}`
          : to ? `${en ? "Up to" : "Hasta"} ${to}`
          : from ? `${en ? "From" : "Desde"} ${from}` : (en ? "To be defined" : "Por definir");
        const operation = requirement.operation === "rent" ? t("guidedRent") : t("guidedBuy");
        const types = (requirement.propertyTypes || []).map(displayType).join(", ");
        return `<article class="buyer-requirement-card">
          <span class="status">${escapeHtml(urgencyLabels[requirement.urgency] || (en ? "Active search" : "Búsqueda activa"))}</span>
          <h2>${escapeHtml(types || (en ? "Property" : "Propiedad"))}</h2>
          <p>${escapeHtml((requirement.preferredZones || []).join(", ") || "Cancún")}</p>
          <dl><dt>${en ? "Budget" : "Presupuesto"}</dt><dd>${escapeHtml(budget)}</dd>
          <dt>${en ? "Operation" : "Operación"}</dt><dd>${escapeHtml(operation)}</dd></dl>
          <p>${[requirement.bedrooms && requirement.bedrooms+(en?" bedrooms":" recámaras"),requirement.bathrooms && requirement.bathrooms+(en?" bathrooms":" baños"),new Date(requirement.createdAt).toLocaleDateString(en?"en-US":"es-MX")].filter(Boolean).map(escapeHtml).join(" · ")}</p>
          <a class="primary-button" href="${en ? "/en/sell-property-cancun" : "/vender-casa-cancun"}">${en ? "I have a compatible property" : "Tengo una propiedad compatible"}</a>
        </article>`;
      }).join("")
      : `<p class="empty-state">${en ? "No public requirements are available right now." : "No hay búsquedas públicas activas en este momento."}</p>`;
  } catch (error) {
    list.innerHTML = `<p class="empty-state">${escapeHtml(error.message)}</p>`;
  }
}

async function init() {
  // Migrate a language chosen before the home entry started using a cookie.
  if (["en", "es"].includes(storedLanguage) && !/(?:^|;\s*)pcc_lang=/.test(document.cookie)) {
    document.cookie = `pcc_lang=${storedLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    if (storedLanguage === "es" && document.body.dataset.page === "home" && /^\/en\/?$/.test(location.pathname)) {
      window.location.replace("/" + location.search + location.hash);
      return;
    }
  }
  observePublicHeaderHeight();
  installImageFallbacks();
  installPasswordVisibilityToggles();
  initializePasswordStrengthMeters();
  preparePersonalDataForms();
  initializeCookiePreferences();
  bindEvents();
  bindPublicAreaMap();
  bindHomeSuggestions();
  restoreCatalogBackLink();
  applyTranslations({ renderPanelContent: false });
  initializePropertyGallery();
  updateNetworkStatus(navigator.onLine);
  try {
    await loadPublicData();
  } catch (error) {
    console.error(error);
    showToast(t("apiError"), "error");
  }
  void trackPageVisit();
  const authParams = new URLSearchParams(window.location.search);
  const requestedAuthTab = authParams.get("auth");
  const verificationToken = authParams.get("verifyToken");
  const resetToken = authParams.get("resetToken");
  if (verificationToken) {
    try {
      await api(`/api/auth/verify-email?token=${encodeURIComponent(verificationToken)}`);
      window.history.replaceState({}, "", window.location.pathname);
      openAuth("login");
      setFormMessage($("#loginMessage"), state.lang === "en" ? "Email confirmed. You can now sign in." : "Correo confirmado. Ya puedes iniciar sesión.");
    } catch (error) {
      openAuth("login");
      setFormMessage($("#loginMessage"), error.message, true);
    }
  } else if (resetToken) {
    $("#resetPasswordForm").token.value = resetToken;
    openAuth("resetPassword");
  } else if (requestedAuthTab === "login" || requestedAuthTab === "register") {
    openAuth(requestedAuthTab);
    window.history.replaceState({}, "", window.location.pathname);
  }
  applyTranslations({ renderPanelContent: document.body.dataset.page !== "panel" });
  if (document.body.dataset.page === "panel") {
    if (!state.session) {
      window.location.replace("/");
      return;
    }
    await showPanel();
  }
  initializeMortgageCalculator();
  void loadPublicBlog();
  void loadPublicBuyerRequirements();
  updateHeaderVisibility();
  void initializeGoogleAuth().catch(() => null);
}

init();
