"use strict";

// Inline these assets so that shared links need no extra public file routes.
const styles = require("node:fs").readFileSync(require.resolve("./shared-sheet.css"), "utf8");
const paths = {
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  water: "M2 14q2.5-3 5 0t5 0 5 0 5 0M2 19q2.5-3 5 0t5 0 5 0 5 0M6 12V5a2 2 0 0 1 4 0M14 12V5a2 2 0 0 1 4 0M6 8h8",
  garden: "M12 22v-9m0 4-3-3m3 1 3-3M7 18a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1-1 10",
  gym: "M7 12h10M3 8h4v8H3zM17 8h4v8h-4zM1 10v4m22-4v4M7 6v12m10-12v12",
  tennis: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M5 5a10 10 0 0 1 0 14M19 5a10 10 0 0 0 0 14",
  people: "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-1a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v1M17 5a3 3 0 0 1 0 6m2 4q3 1 3 5",
  spa: "M12 20Q2 19 2 9q6 0 10 9 4-9 10-9 0 10-10 11ZM8 11q0-4 4-8 4 4 4 8",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  shield: "m12 2 8 3v6q0 7-8 11-8-4-8-11V5l8-3ZM8 12l3 3 5-6",
  ocean: "M2 13q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0M7 10a5 5 0 0 1 10 0",
  bar: "M3 4h18l-9 10-9-10ZM12 14v6m-4 0h8M7 8h10",
  parking: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM10 17V7h3a3 3 0 0 1 0 6h-3",
  balcony: "M5 12V4h14v8M12 4v8M2 12h20M4 12v8h16v-8m-12 0v8m4-8v8m4-8v8",
  check: "m5 12 4 4L19 6",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  close: "M5 5l14 14M5 19 19 5",
  prev: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};

function icon(name) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

function featureIcon(label) {
  const match = [
    [/alberca|piscina|pool/i, "water"], [/jard[ií]n|áreas verdes/i, "garden"], [/gimnasio|gym/i, "gym"],
    [/tenis|p[aá]del/i, "tennis"], [/social|juegos|infantil/i, "people"], [/balc[oó]n|terraza/i, "balcony"],
    [/\bspa\b|jacuzzi/i, "spa"], [/asoleadero|camastros/i, "sun"], [/seguridad|vigilancia/i, "shield"],
    [/vista al mar|playa/i, "ocean"], [/\bbar\b/i, "bar"], [/estacionamiento|cochera/i, "parking"],
  ].find(([pattern]) => pattern.test(label));
  return icon(match?.[1] || "check");
}

function bindGallery() {
  const gallery = document.querySelector(".gallery");
  if (!gallery) return;
  const pictures = [...gallery.querySelectorAll("[data-gallery-image]")];
  const thumbs = [...gallery.querySelectorAll("[data-gallery-thumb]")];
  const stage = gallery.querySelector(".gallery-stage");
  const dialog = document.querySelector("#lightbox");
  const full = dialog.querySelector("img");
  let current = 0, start;
  const updateFull = () => {
    full.src = pictures[current].src;
    full.alt = pictures[current].alt;
    dialog.querySelector("[data-sheet-caption]").textContent = pictures[current].dataset.photoCaption || "";
  };
  const show = index => {
    if (!thumbs.length) return;
    current = (index + pictures.length) % pictures.length;
    pictures.forEach((image, i) => {
      image.hidden = i !== current;
      thumbs[i].setAttribute("aria-current", String(i === current));
    });
    document.querySelectorAll("[data-gallery-current]").forEach(node => {node.textContent = current + 1;});
    gallery.querySelector("[data-sheet-caption]").textContent = pictures[current].dataset.photoCaption || "";
    const thumb = thumbs[current], list = thumb.parentElement;
    list.scrollLeft = thumb.offsetLeft - (list.clientWidth - thumb.offsetWidth) / 2;
    if (dialog.open) updateFull();
  };
  stage.querySelector("[data-expand]").onclick = () => { updateFull(); dialog.showModal(); };
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  thumbs.forEach((button, i) => {button.onclick = () => show(i);});
  for (const container of [stage, dialog]) {
    container.querySelector("[data-gallery-prev]")?.addEventListener("click", () => show(current - 1));
    container.querySelector("[data-gallery-next]")?.addEventListener("click", () => show(current + 1));
    container.addEventListener("touchstart", e => {start = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
    container.addEventListener("touchend", e => {
      if (!start) return;
      const t = e.changedTouches[0], dx = start.clientX - t.clientX;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(start.clientY - t.clientY)) show(current + Math.sign(dx));
      start = null;
    });
  }
  document.addEventListener("keydown", e => {
    if (e.target.closest("[data-public-location]") || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
}

module.exports = { styles, icon, featureIcon, bindGallery };
