"use strict";

function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]); }

const topics = { buy: ["Guías para comprar", "Buying guides"], sell: ["Guías para vender", "Selling guides"], areas: ["Conocer las zonas", "Zone guides"], news: ["Novedades locales", "Local news"] };
// Older records copied the Spanish body into an empty English field on save.
const blogHasEnglishSql = "(NULLIF(BTRIM(title_en), '') IS NOT NULL AND NULLIF(BTRIM(content_en), '') IS NOT NULL AND BTRIM(content_en) IS DISTINCT FROM BTRIM(content_es))";
function blogTopic(post) {
  if (post.automationDate) return "news";
  if (/zona|barrio|comunidad|area-guide/i.test(post.slug)) return "areas";
  if (/vend|sell/i.test(post.slug)) return "sell";
  if (/compr|buy/i.test(post.slug)) return "buy";
  return "news";
}
const airport = "/assets/blog-aeropuerto.webp";
const aerial = "/assets/blog-cancun-aerea.webp";
const coast = "/assets/cancun-hotel-zone-hero-1280.webp";
const avenue = "/assets/blog-avenida-tulum.webp";
const boulevard = "/assets/blog-kukulcan.webp";

function editorialCover(post, width = 720) {
  if (/^\/media\/blog\//.test(post.coverImage || "")) return post.coverImage + "?w=" + width;
  const title = post.titleEs || post.titleEn;
  if (!title) return "/assets/editorial-" + blogTopic(post) + ".svg";
  if (/tajamar/i.test(title)) return "/assets/blog-laguna-nichupte.webp";
  if (/gran cenote/i.test(title)) return "/assets/gran-cenote.webp";
  if (/parque xcaret|xcaret park/i.test(title)) return "/assets/playa-xcaret.webp";
  if (/marina puerto canc[uú]n/i.test(title)) return "/assets/marina-puerto-cancun-2021.webp";
  if (/vuelos?|aeropuert|aérea|airports?|flights?/i.test(title)) return airport;
  if (/semáforos|movilidad|infraestructura/i.test(title)) return avenue;
  if (/kukulcán|mobi|tramo elevado/i.test(title)) return boulevard;
  if (/playa|sargazo|ruta mar|aguas abiertas|beach/i.test(title)) return coast;
  if (blogTopic(post) === "sell") return "/assets/type-houses-cancun-720.webp";
  if (blogTopic(post) === "buy") return "/assets/type-apartments-cancun-720.webp";
  return /movilidad|inversión|obras|semáforos|distribuidor|zona|centro/i.test(title) ? aerial : coast;
}

const creditsByCover = new Map([
  ["/assets/blog-laguna-nichupte.webp", ["LagunaCancun1906.jpg", "Laguna Nichupté", "Carlos Valenzuela", 2019]],
  ["/assets/gran-cenote.webp", ["Gran_cenote_Tulum_(21379178572).jpg", "Gran Cenote", "dronepicr", 2015]],
  ["/assets/plaza-la-isla-cancun.webp", ["LaIslaCancun201905p2.jpg", "La Isla", "Cvmontuy", 2019]],
  ["/assets/playa-xcaret.webp", ["The_Beach_at_Xcaret_Park.jpg", "Xcaret", "FeldBum", 2016]],
  ["/assets/marina-puerto-cancun-2021.webp", ["Puerto_Canc%C3%BAn_entrance.jpg", "Marina Puerto Cancún", "LittleT889", 2021]],
  [airport, ["Canc%C3%BAn_International_Airport_2024a.jpg", "Terminal 3, Cancún", "Antony-22", 2024]],
  [aerial, ["Canc%C3%BAn_aerial_2024.jpg", "Cancún", "Antony-22", 2024]],
  [boulevard, ["Entre_dos_bellezas._Bulevar_Kukulc%C3%A1n%2C_Canc%C3%BAn_Quintana_Roo.jpg", "Bulevar Kukulcán", "Boshito rohe", 2009]],
  [avenue, ["Avenida_Tulum%2C_Cancun%2C_Quintana_Roo%2C_Mexico_2021.jpg", "Avenida Tulum", "Sharon Hahn Darlin", 2021]],
]);

function editorialCredit(image, lang) {
  if (!creditsByCover.has(image)) return "";
  const [file, label, author, year] = creditsByCover.get(image);
  const by2 = image === avenue || image === "/assets/gran-cenote.webp";
  const license = by2 ? "by/2.0" : "by-sa/4.0";
  const labelLicense = by2 ? "CC BY 2.0" : "CC BY-SA 4.0";
  return `<span class="editorial-credit"><a href="https://commons.wikimedia.org/wiki/File:${file}">${label}</a> · ${author}, ${year} · <a href="https://creativecommons.org/licenses/${license}/">${labelLicense}</a> · ${lang === "en" ? "Resized WebP" : "WebP reducido"}</span>`;
}

function normalizeBlogPagination({ page = 1, limit = 24 } = {}) {
  const pageNumber = /^\d+$/.test(String(page)) ? Number(page) : 1;
  const pageSize = /^\d+$/.test(String(limit)) ? Number(limit) : 24;
  const safePage = Math.min(100000, Math.max(1, Number.isSafeInteger(pageNumber) ? pageNumber : 1));
  const safeLimit = Math.min(60, Math.max(1, Number.isSafeInteger(pageSize) ? pageSize : 24));
  return { page: safePage, limit: safeLimit, offset: (safePage - 1) * safeLimit };
}

function normalizeTopic(topic) {
  return typeof topic === "string" && Object.hasOwn(topics, topic) ? topic : "";
}

function blogArchiveHref(lang, options = {}) {
  const base = lang === "en" ? "/en/blog" : "/blog";
  const params = new URLSearchParams();
  const topic = normalizeTopic(options.topic);
  if (topic) params.set("topic", topic);
  const { page } = normalizeBlogPagination(options);
  if (page > 1) params.set("page", page);
  return base + (params.size ? `?${params}` : "");
}

function blogListQuery({ lang = "es", ...options } = {}, withFeatures = false) {
  const pagination = normalizeBlogPagination(options);
  const topic = normalizeTopic(options.topic);
  const topicFilter = topic ? "AND (CASE WHEN automation_date IS NOT NULL THEN 'news' WHEN slug ~* 'zona|barrio|comunidad|area-guide' THEN 'areas' WHEN slug ~* 'vend|sell' THEN 'sell' WHEN slug ~* 'compr|buy' THEN 'buy' ELSE 'news' END) = $4" : "";
  const values = [pagination.limit + 1, lang === "en" ? "en" : "es", pagination.offset, ...(topic ? [topic] : [])];
  const archive = withFeatures ? require("./local-news").publicBlogSource(values) : "blog_posts";
  return {
    text: `SELECT id, slug, title_es, title_en, excerpt_es, excerpt_en, cover_image, status,
      author_name, seo_title, seo_description, source_links, automation_date, published_at, created_at, updated_at
      FROM ${archive} WHERE status = 'published'
      AND ($2::text = 'es' OR ${blogHasEnglishSql})
      ${topicFilter}
      ORDER BY published_at DESC NULLS LAST, updated_at DESC, id DESC LIMIT $1 OFFSET $3`,
    values,
    pagination: { ...pagination, topic },
  };
}

function paginateBlogRows(rows, pagination) {
  return { rows: rows.slice(0, pagination.limit), pagination: { page: pagination.page, limit: pagination.limit, topic: pagination.topic || "", hasNext: rows.length > pagination.limit } };
}

function renderBlogList(posts, lang = "es", pagination = {}) {
  const english = lang === "en";
  const base = english ? "/en/blog" : "/blog";
  const { page } = normalizeBlogPagination(pagination);
  const topic = normalizeTopic(pagination.topic);
  function url(nextPage, selected = topic) {
    return blogArchiveHref(lang, { page: nextPage, topic: selected });
  }
  const archiveContext = url(page).slice(base.length);
  const filters = [["", english ? "All articles" : "Todos"], ...Object.entries(topics).map(([key,labels]) => [key,labels[Number(english)]])];
  const tabs = `<nav class="editorial-topics" aria-label="${english ? "Article categories" : "Categorías de artículos"}">${filters.map(([key,label]) => `<a href="${escapeHtml(url(1,key))}" ${key === topic ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;
  const credits = new Set();
  const cards = posts.map(post => {
    const credit = editorialCredit(editorialCover(post), lang);
    if (credit) credits.add(credit);
    const title = english ? post.titleEn : post.titleEs;
    const excerpt = english ? post.excerptEn : post.excerptEs;
    const href = escapeHtml(`${base}/${encodeURIComponent(post.slug)}${archiveContext}`);
    const date = new Date(post.publishedAt || post.updatedAt);
    const dateLabel = Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(english ? "en-US" : "es-MX", { dateStyle: "medium", timeZone: "America/Cancun" }).format(date) : "";
    const cover = `<a href="${href}" tabindex="-1" aria-hidden="true"><img src="${escapeHtml(editorialCover(post))}" alt="" loading="lazy" width="720" height="450" /></a>`;
    return `<article class="public-blog-card">${cover}<div>${dateLabel ? `<time class="seo-eyebrow" datetime="${date.toISOString()}">${escapeHtml(dateLabel)}</time>` : ""}<h2><a href="${href}">${escapeHtml(title)}</a></h2><p>${escapeHtml(excerpt)}</p><a class="text-link" href="${href}">${english ? "Read article" : "Leer artículo"}</a></div></article>`;
  }).join("");
  const empty = `<p class="empty-state">${english ? "There are no articles on this page." : "No hay artículos en esta página."}</p>`;
  const previous = page > 1 ? `<a class="ghost-button" rel="prev" href="${escapeHtml(url(page - 1))}">${english ? "Newer articles" : "Artículos más recientes"}</a>` : "";
  const next = pagination.hasNext ? `<a class="ghost-button" rel="next" href="${escapeHtml(url(page + 1))}">${english ? "Older articles" : "Artículos anteriores"}</a>` : "";
  const navigation = previous || next ? `<nav class="blog-pagination" aria-label="${english ? "Article archive" : "Archivo de artículos"}">${previous}<span>${english ? "Page" : "Página"} ${page}</span>${next}</nav>` : "";
  return `${tabs}<section class="public-blog-grid" id="publicBlogList" data-server-rendered="true">${cards || empty}</section>${navigation}${credits.size ? `<footer class="blog-credits">${[...credits].join("")}</footer>` : ""}`;
}

module.exports = { editorialCover, editorialCredit, blogArchiveHref, blogHasEnglishSql, blogListQuery, normalizeBlogPagination, paginateBlogRows, renderBlogList };
