// Al-Bayan Global Academy — static site generator.
// Builds every page (3 languages, every course, teachers, resources, landing pages) into /public
// with its own URL, title, description, canonical, hreflang and schema.org structured data.
//
//   node build.mjs                 → production build (clean URLs like /courses/ielts-prep/)
//   PREVIEW=1 node build.mjs       → preview build (relative links ending in index.html)
//
// ►► Set your real domain here (or as SITE_URL in Netlify environment variables):
const SITE_URL = (process.env.SITE_URL || "https://www.albayanacademy.com").replace(/\/$/, "");
const PREVIEW = !!process.env.PREVIEW;
// Google Search Console ownership tag (from search.google.com/search-console → HTML tag)
const GOOGLE_VERIFY = ["Ku2XksMuwdRjTEWAaBKssoK_dBUYSaBQ15JyRddHu-Y", "KzLiYbneGvU96YoqZrl1ZS0nEgCxNCViRxoPYIqp3RQ"];

import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { T, LANGS } from "./src/assets/i18n.js";
import { TRACKS, COURSES } from "./src/assets/data/courses.js";
import { TEACHERS } from "./src/assets/data/teachers.js";
import { ARTICLES } from "./src/assets/data/resources.js";
import { LANDINGS } from "./src/assets/data/landings.js";
import { COUNTRIES } from "./src/assets/data/currencies.js";
import { coverSVG } from "./covers.mjs";
import { PHOTOS } from "./src/assets/data/photos.js";

const OUT = process.env.OUT || "public";
const LANG_LIST = ["en", "ar", "ur"];
const BRAND = { en: ["Al-Bayan", "Global Academy"], ar: ["البيان", "الأكاديمية العالمية"], ur: ["البیان", "گلوبل اکیڈمی"] };
const OG_LOCALE = { en: "en_GB", ar: "ar_AE", ur: "ur_PK" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const trackOf = (id) => TRACKS.find((x) => x.id === id);
const courseById = (id) => COURSES.find((c) => c.id === id);
const lp = (lang, path) => (lang === "en" ? "" : "/" + lang) + path; // language-prefixed path
const pages = []; // for sitemap
const coverOf = (c) => PHOTOS.courses[c.id] || c.image || `/assets/covers/${c.id}.svg`;
const money = (usd) => `<span class="money" data-usd="${usd}">$${usd}</span>`;
// Home-page slides: one per programme group. `track` sets the "View courses" link and starting fee.
const SLIDES = [
  { key: "islamic", track: "islamic", n: 1, fallback: "quran-tajweed", tracks: ["islamic"] },
  { key: "english", track: "english", n: 2, fallback: "spoken-english", tracks: ["english"] },
  { key: "tech", track: "tech", n: 3, fallback: "kids-coding-robotics", tracks: ["tech"] },
];
const slideImg = (sl) => PHOTOS.slides[sl.key]?.src || coverOf(courseById(sl.fallback));
const posOf = (src) => (PHOTOS.pos || {})[String(src).split("/").pop()] || "75% center";
const TAG_SPOTS = ["t1", "t2", "t3", "t4", "t5"];
const minFee = (tracks) => Math.min(...COURSES.filter((c) => tracks.includes(c.track)).map((c) => c.fee));

// ── icons & art ───────────────────────────────────
const ICONS = {
  cambridge: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
  english: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  islamic: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z"/><path d="M12 6v13"/>',
  languages: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  tech: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  business: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  teacher: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M3 20h18"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.globe}</svg>`;
const LOGO = `<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e3b5"/><stop offset=".5" stop-color="#c6a15b"/><stop offset="1" stop-color="#9c7a3c"/></linearGradient></defs><g fill="none" stroke="url(#lg)" stroke-width="1.6"><rect x="12" y="12" width="24" height="24"/><rect x="12" y="12" width="24" height="24" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="22.5" stroke-width="1"/></g><circle cx="24" cy="24" r="2.6" fill="#e8d3a0"/></svg>`;
const MEDALLION = `<svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7bd"/><stop offset=".5" stop-color="#c6a15b"/><stop offset="1" stop-color="#8a6a30"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#c6a15b" stop-opacity=".35"/><stop offset="1" stop-color="#c6a15b" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="200" r="198" fill="url(#glow)"/><g class="spin" fill="none" stroke="url(#mg)"><circle cx="200" cy="200" r="186" stroke-width="1"/><circle cx="200" cy="200" r="176" stroke-width=".6" stroke-dasharray="2 6"/>${Array.from({ length: 16 }, (_, i) => `<rect x="120" y="120" width="160" height="160" stroke-width=".7" opacity=".55" transform="rotate(${i * 11.25} 200 200)"/>`).join("")}</g><g fill="none" stroke="url(#mg)" stroke-width="1.6"><rect x="135" y="135" width="130" height="130"/><rect x="135" y="135" width="130" height="130" transform="rotate(45 200 200)"/><circle cx="200" cy="200" r="58"/><circle cx="200" cy="200" r="50" stroke-width=".8"/></g><text x="200" y="214" font-size="44" fill="#e8d3a0" font-family="Amiri,serif" text-anchor="middle">البيان</text></svg>`;

// ── page writer ───────────────────────────────────
// opts: { path, lang, title, description, body, alternates: {en,ar,ur}|null, schema: [] , noindex }
function page(opts) {
  const { path, lang, title, description, body, schema = [], noindex = false } = opts;
  const alternates = opts.alternates === undefined ? null : opts.alternates;
  const t = (k) => T[lang][k] ?? T.en[k] ?? k;
  // link resolver: absolute in production, relative + index.html in preview
  const u = (to) => {
    if (/^https?:|^#|^mailto:/.test(to)) return to;
    if (!PREVIEW) return to;
    const fromDir = path.endsWith("/") ? path : posix.dirname(path) + "/";
    let rel = posix.relative(fromDir, to.endsWith("/") ? to : to) || ".";
    if (to.endsWith("/")) rel = (rel === "." ? "" : rel + "/") + "index.html";
    return rel.split("#")[0] + (to.includes("#") ? "#" + to.split("#")[1] : "");
  };
  const L = (o) => (o && (o[lang] || o.en)) || "";
  const canonical = SITE_URL + path;
  const altLinks = alternates
    ? Object.entries(alternates).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL + p}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE_URL + alternates.en}">`
    : "";
  const langSwitch = (alternates ? LANG_LIST : ["en"]).map((l) => {
    const href = alternates ? alternates[l] : path;
    return `<a href="${u(href)}" hreflang="${l}" lang="${l}" class="${l === lang ? "on" : ""}">${LANGS[l].label}</a>`;
  }).join("");
  const portal = (hash) => u("/portal/") + (PREVIEW ? "" : "") + `?lang=${lang}#${hash}`;
  const nav = [["/", "nav_home"], ["/courses/", "nav_courses"], ["/teachers/", "nav_teachers"], ["/resources/", "nav_resources"], ["/teach-with-us/", "nav_teach"], ["/contact/", "nav_contact"]]
    .map(([p, k]) => {
      const target = p === "/resources/" ? "/resources/" : lp(lang, p);
      const on = p === "/" ? path === lp(lang, "/") : path.startsWith(target);
      return `<a href="${u(target)}" class="${on ? "on" : ""}">${t(k)}</a>`;
    }).join("");
  const brand = `${LOGO}<span class="nm"><b>${BRAND[lang][0]}</b><small>${BRAND[lang][1]}</small></span>`;
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${LANGS[lang].dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${GOOGLE_VERIFY.map((v) => `<meta name="google-site-verification" content="${v}">`).join("\n")}
${noindex ? '<meta name="robots" content="noindex">' : ""}${PREVIEW && path === "/" ? '<meta name="claude:search" content="Multi-page luxury website for a private online academy: Cambridge O Level, IGCSE and A Level tutoring, Quran, Arabic, IELTS, world languages and tech courses. Visitors browse courses by track, read teacher profiles and free study articles, and enroll through a student portal with an admin panel. Midnight emerald and champagne-gold design in English, Arabic and Urdu.">' : ""}
<link rel="canonical" href="${canonical}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(T[lang].brand)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}"><meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#06201c">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%2306201c'/%3E%3Cg fill='none' stroke='%23c6a15b' stroke-width='2'%3E%3Crect x='11' y='11' width='18' height='18'/%3E%3Crect x='11' y='11' width='18' height='18' transform='rotate(45 20 20)'/%3E%3C/g%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500;600&family=Noto+Nastaliq+Urdu:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${u("/assets/styles.css")}">
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...s })}</script>`).join("\n")}
</head>
<body>
<header class="top"><div class="wrap nav">
  <a class="logo" href="${u(lp(lang, "/"))}" aria-label="${esc(T[lang].brand)}">${brand}</a>
  <nav class="links" id="links">${nav}</nav>
  <button class="menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">☰</button>
  <div class="actions">
    <details class="langs ctry"><summary aria-label="${t("country_label")}"><span id="ctryNow">🌍 USD</span></summary><div class="ctry-list"><b>${t("country_label")}</b>${COUNTRIES.map((c) => `<button type="button" data-country="${c.code}">${c.flag} ${esc(L(c.name))}</button>`).join("")}</div></details>
    <details class="langs"><summary aria-label="Language">${LANGS[lang].label}</summary><div>${langSwitch}</div></details>
    <a class="btn line sm hide-sm" data-auth="out" href="${portal("/login")}">${t("nav_login")}</a>
    <a class="btn gold sm" data-auth="out" href="${portal("/signup")}">${t("nav_signup")}</a>
    <a class="btn gold sm" data-auth="in" hidden href="${portal("/dashboard")}">${t("nav_dashboard")}</a>
  </div>
</div></header>
<main>${body({ t, u, L, portal })}</main>
<footer><div class="wrap"><div class="cols">
  <div><a class="logo" href="${u(lp(lang, "/"))}">${brand}</a><p style="margin-top:16px;max-width:360px">${t("tagline")}</p></div>
  <div><h4>${t("nav_courses")}</h4>${TRACKS.map((x) => `<a href="${u(lp(lang, `/courses/${x.id}/`))}">${esc(L(x.name))}</a>`).join("")}</div>
  <div><h4>${t("brand")}</h4><a href="${u(lp(lang, "/about/"))}">${t("nav_about")}</a><a href="${u(lp(lang, "/teachers/"))}">${t("nav_teachers")}</a><a href="${u(lp(lang, "/teach-with-us/"))}">${t("nav_teach")}</a><a href="${u(lp(lang, "/contact/"))}?type=trial">${t("book_trial")}</a></div>
  <div><h4>${t("nav_resources")}</h4>${LANDINGS.map((l) => `<a href="${u(`/${l.slug}/`)}">${esc(l.keyword)}</a>`).join("")}<a href="${u("/resources/")}">${t("resources_title")}</a></div>
</div><div class="copy"><span>© ${new Date().getFullYear()} ${esc(T[lang].brand)}. ${t("footer_rights")}</span><span>${t("cam_note")}</span></div></div></footer>
<script>window.AB_API="${PREVIEW ? "" : "/api"}";</script>
<script type="module" src="${u("/assets/site.js")}"></script>
</body></html>`;
  const file = join(OUT, path.endsWith("/") ? path + "index.html" : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (!noindex) pages.push({ path, alternates });
}

// ── shared components ─────────────────────────────
const courseCard = (c, { t, u, L }, lang) => {
  const tr = trackOf(c.track);
  return `<article class="card course">
    <a class="thumb" href="${u(lp(lang, `/courses/${c.id}/`))}" tabindex="-1" aria-hidden="true"><img src="${u(coverOf(c))}" alt="" loading="lazy" width="1200" height="675" style="object-position:${posOf(coverOf(c))}"></a>
    <div class="top"><span class="tag" style="color:${tr.color}"><i></i>${esc(L(tr.name))}</span></div>
    <div class="body"><h3><a href="${u(lp(lang, `/courses/${c.id}/`))}">${esc(L(c.title))}</a></h3><p>${esc(L(c.summary))}</p>
      <div class="meta"><span class="chip ltr">${esc(c.level)}</span><span class="chip"><span class="ltr">${c.weeks}</span>&nbsp;${t("weeks")}</span></div></div>
    <div class="foot"><span class="price"><span class="ltr">${money(c.fee)}</span> <small>${t("per_month")}</small></span>
      <a class="btn primary sm" href="${u(lp(lang, `/courses/${c.id}/`))}">${t("details")}</a></div>
  </article>`;
};
const crumbs = (items, u) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([name, href], i) => i < items.length - 1 ? `<a href="${u(href)}">${esc(name)}</a><span>›</span>` : `<span aria-current="page">${esc(name)}</span>`).join("")}</nav>`;
const crumbSchema = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + href })) });
const ORG = (lang) => ({
  "@type": "EducationalOrganization", "@id": SITE_URL + "/#org", name: "Al-Bayan Global Academy", alternateName: [T.ar.brand, T.ur.brand],
  url: SITE_URL + "/", description: T[lang].hero_sub,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  areaServed: "Worldwide", knowsLanguage: ["en", "ar", "ur"],
});
const providerRef = { "@type": "EducationalOrganization", name: "Al-Bayan Global Academy", sameAs: SITE_URL + "/" };
const courseSchema = (c, lang) => ({
  "@type": "Course", name: c.title[lang] || c.title.en, description: c.summary[lang] || c.summary.en,
  url: SITE_URL + lp(lang, `/courses/${c.id}/`), provider: providerRef, inLanguage: lang, educationalLevel: c.level,
  teaches: c.outcomes,
  offers: { "@type": "Offer", category: "Paid", price: c.fee, priceCurrency: "USD" },
  hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseSchedule: { "@type": "Schedule", repeatFrequency: "P1W", duration: `P${c.weeks}W` } },
});
const alt = (p) => Object.fromEntries(LANG_LIST.map((l) => [l, lp(l, p)]));

// ── build ─────────────────────────────────────────
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
cpSync("src/assets", join(OUT, "assets"), { recursive: true });
// Photos may be stored as base64 text (*.jpg.b64) so the repo stays text-only: decode them.
for (const f of readdirSync(join(OUT, "assets", "images"))) {
  if (!f.endsWith(".b64")) continue;
  const target = join(OUT, "assets", "images", f.slice(0, -4));
  if (!existsSync(target)) writeFileSync(target, Buffer.from(readFileSync(join(OUT, "assets", "images", f), "utf8"), "base64"));
  rmSync(join(OUT, "assets", "images", f));
}
mkdirSync(join(OUT, "assets", "covers"), { recursive: true });
for (const c of COURSES) writeFileSync(join(OUT, "assets", "covers", `${c.id}.svg`), coverSVG(c));

for (const lang of LANG_LIST) {
  const t = (k) => T[lang][k] ?? T.en[k];
  const L = (o) => (o && (o[lang] || o.en)) || "";
  const cam = COURSES.filter((c) => c.track === "cambridge");

  // Home
  page({
    path: lp(lang, "/"), lang, alternates: alt("/"),
    title: `${t("brand")} — ${lang === "en" ? "Private Online Tutoring, Cambridge O/A Level, Quran & IELTS" : t("tagline")}`,
    description: t("hero_sub"),
    schema: [ORG(lang), { "@type": "WebSite", name: T[lang].brand, url: SITE_URL + lp(lang, "/"), inLanguage: lang }],
    body: (ctx) => {
      const { u } = ctx;
            const subjects = ["Mathematics", "Physics", "Chemistry", "Biology", "English Language", "Economics", "Business", "Accounting", "Computer Science", "Islamiyat", "Pakistan Studies", "Urdu", "IELTS", "Tajweed", "Hifz", "Arabic", "French", "German", "Excel & Power BI", "AI"];
      const tier = (n, hot) => `<div class="card tier ${hot ? "hot" : ""}">${hot ? `<span class="ribbon-tag">${t("tier_popular")}</span>` : ""}<span class="from">${t("tier_from")}</span><h3>${t(`tier${n}_n`)}</h3><p class="p">${t(`tier${n}_p`)}</p><ul>${t(`tier${n}_f`).split("|").map((f) => `<li>${f}</li>`).join("")}</ul><a class="btn ${hot ? "gold" : "primary"}" href="${u(lp(lang, "/contact/"))}">${t("tier_cta")}</a></div>`;
      return `
<section class="slider" aria-roledescription="carousel" aria-label="${t("featured_title")}">
  <div class="slides" id="slides" tabindex="0">${SLIDES.map((sl, i) => `<article class="slide slide-${sl.key}" aria-roledescription="slide" aria-label="${i + 1} / ${SLIDES.length}">
    <div class="slide-in wrap slide-grid"><div class="slide-copy">
      <span class="eyebrow">${COURSES.filter((c) => sl.tracks.includes(c.track)).length} ${t("stat_courses")}</span>
      ${i === 0 ? `<h1>${t(`slide${sl.n}_t`)}</h1>` : `<h2>${t(`slide${sl.n}_t`)}</h2>`}
      <p>${t(`slide${sl.n}_d`)}</p>
      <p class="slide-fee">${t("from")} <b class="ltr">${money(minFee(sl.tracks))}</b> ${t("per_month")}</p>
      <div class="ctas"><a class="btn gold" href="${u(lp(lang, "/contact/"))}?type=trial">${t("book_trial")}</a><a class="btn line" href="${u(lp(lang, `/courses/${sl.track}/`))}">${t("view_courses")}</a><a class="btn line hide-xs" href="${u(lp(lang, "/contact/"))}?type=consult">${t("talk_advisor")}</a></div>
    </div>
    <div class="stage" aria-hidden="true">
      <div class="ring"></div>
      <div class="frame"><img src="${u(slideImg(sl))}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} style="object-position:${posOf(slideImg(sl))}"></div>
      ${(PHOTOS.slides[sl.key]?.tags || []).map((tag, k) => `<span class="ftag ${TAG_SPOTS[k]}">${esc(tag)}</span>`).join("")}
      <span class="fbadge"><b class="ltr">1:1</b>${t("stat_live")}</span>
    </div></div></article>`).join("")}</div>
  <div class="slider-ui wrap"><button class="sl-btn" id="slPrev" aria-label="${t("prev")}">‹</button><div class="dots" id="dots">${SLIDES.map((_, i) => `<button aria-label="${i + 1}" data-i="${i}"></button>`).join("")}</div><button class="sl-btn" id="slNext" aria-label="${t("next")}">›</button></div>
</section>
<section class="intro"><div class="wrap intro-in">
  <div><span class="eyebrow">${t("hero_kicker")}</span><h2>${t("hero_title")}</h2><p>${t("hero_sub")}</p>
    <div class="ctas"><a class="btn gold" href="${u(lp(lang, "/contact/"))}?type=trial">${t("book_trial")}</a><a class="btn ghost" href="${u(lp(lang, "/contact/"))}?type=consult">${t("hero_cta2")}</a></div>
    <div class="trust light"><div><b class="ltr">${TRACKS.length}</b><span>${t("stat_tracks")}</span></div><div><b class="ltr">${COURSES.length}</b><span>${t("stat_courses")}</span></div><div><b class="ltr">3</b><span>${t("stat_langs")}</span></div><div><b class="ltr">1:1</b><span>${t("stat_live")}</span></div></div></div>
  ${PHOTOS.intro?.length ? `<div class="collage" aria-hidden="true">
    <div class="ph ph1"><img src="${u(PHOTOS.intro[0])}" alt="" loading="lazy" style="object-position:${posOf(PHOTOS.intro[0])}"></div>
    <div class="ph ph2"><img src="${u(PHOTOS.intro[1])}" alt="" loading="lazy" style="object-position:${posOf(PHOTOS.intro[1])}"></div>
    <span class="ftag c1">#LearnFromHome</span><span class="ftag c2">#Quran</span><span class="ftag c3">English · العربية · اردو</span><span class="ftag c4">#LiveClasses</span>
  </div>` : ""}
</div></section>
<div class="ribbon" aria-hidden="true"><div class="track-in ltr">${[...subjects, ...subjects].map((x) => `<span>${x}</span>`).join("")}</div></div>
<section class="block wine"><div class="wrap cam"><div><span class="eyebrow">${t("cam_kicker")}</span>
  <div class="head" style="margin-bottom:18px"><h2>${t("cam_title")}</h2><p>${t("cam_sub")}</p></div>
  <ul>${[1, 2, 3, 4].map((i) => `<li>${t("cp" + i)}</li>`).join("")}</ul>
  <a class="btn gold" href="${u(lp(lang, "/courses/cambridge/"))}">${t("cam_cta")}</a><p class="fine">${t("cam_note")}</p></div>
  <div class="subj">${cam.map((c) => `<a href="${u(lp(lang, `/courses/${c.id}/`))}"><small class="ltr">${esc(c.level)}</small><b>${esc(L(c.title))}</b></a>`).join("")}</div>
</div></section>
<section class="block"><div class="wrap"><div class="head"><span class="eyebrow">${t("nav_courses")}</span><h2>${t("tracks_title")}</h2><p>${t("tracks_sub")}</p></div>
  <div class="grid g3">${TRACKS.map((x) => `<a class="card track ${x.id === "cambridge" ? "feature" : ""}" href="${u(lp(lang, `/courses/${x.id}/`))}"><div class="ico">${icon(x.id)}</div><h3>${esc(L(x.name))}</h3><p><span class="ltr">${COURSES.filter((c) => c.track === x.id).length}</span> ${t("stat_courses")} →</p></a>`).join("")}</div>
</div></section>
<section class="block" style="background:#f4eee0"><div class="wrap"><div class="head center"><h2>${t("tiers_title")}</h2><p>${t("tiers_sub")}</p></div><div class="tiers">${tier(1)}${tier(2, true)}${tier(3)}</div></div></section>
<section class="block" id="all-courses"><div class="wrap"><div class="head"><span class="eyebrow">${t("nav_courses")}</span><h2>${t("all_courses_title")}</h2><p>${t("all_courses_sub")}</p></div>
  ${TRACKS.map((x) => `<div class="track-row"><div class="track-head"><h3><span class="ico sm">${icon(x.id)}</span>${esc(L(x.name))}</h3><a href="${u(lp(lang, `/courses/${x.id}/`))}">${t("view_all")} →</a></div>
    <div class="grid g3">${COURSES.filter((c) => c.track === x.id).map((c) => courseCard(c, ctx, lang)).join("")}</div></div>`).join("")}
  <p class="note">${t("fee_note")}</p></div></section>
<section class="block dark why"><div class="wrap"><div class="head"><span class="eyebrow">${t("brand")}</span><h2>${t("why_title")}</h2></div>
  <div class="grid g4">${[["teacher", 1], ["globe", 2], ["shield", 3], ["chart", 4]].map(([ic, i]) => `<div class="card"><div class="ico">${icon(ic)}</div><h3>${t(`why${i}_t`)}</h3><p>${t(`why${i}_d`)}</p></div>`).join("")}</div>
  <p style="margin-top:36px"><a class="btn line" href="${u(lp(lang, "/teachers/"))}">${t("teachers_title")} →</a></p></div></section>
<section class="block"><div class="wrap"><div class="head row-head"><div><span class="eyebrow">${t("nav_resources")}</span><h2>${t("resources_title")}</h2><p>${t("resources_sub")}</p></div><a class="btn ghost" href="${u("/resources/")}">${t("nav_resources")} →</a></div>
  <div class="grid g3">${ARTICLES.slice(0, 3).map((a) => articleCard(a, ctx)).join("")}</div></div></section>
<section class="block" style="padding-top:0"><div class="wrap"><div class="head"><h2>${t("how_title")}</h2></div>
  <div class="grid g4 steps">${[1, 2, 3, 4].map((i) => `<div class="step"><span class="n gold-text ltr">0${i}</span><p>${t(`how${i}`)}</p></div>`).join("")}</div></div></section>
<section class="block" style="padding-top:0"><div class="wrap"><div class="cta"><div><h2>${t("cta_title")}</h2><p>${t("cta_sub")}</p></div><a class="btn gold" href="${u(lp(lang, "/contact/"))}">${t("hero_cta2")}</a></div></div></section>`;
    },
  });

  // Course catalog + one page per track
  const catalog = (trackId) => {
    const tr = trackId && trackOf(trackId);
    const list = trackId ? COURSES.filter((c) => c.track === trackId) : COURSES;
    const path = lp(lang, trackId ? `/courses/${trackId}/` : "/courses/");
    const name = tr ? L(tr.name) : t("courses_title");
    const items = [[t("nav_home"), lp(lang, "/")], [t("nav_courses"), lp(lang, "/courses/")]].concat(tr ? [[name, path]] : []);
    page({
      path, lang, alternates: alt(trackId ? `/courses/${trackId}/` : "/courses/"),
      title: `${name} — ${t("brand")}`,
      description: tr ? `${name}: ${list.map((c) => L(c.title)).join(", ")}.` : t("hero_sub"),
      schema: [crumbSchema(items.slice(0, trackId ? 3 : 2)), { "@type": "ItemList", itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: SITE_URL + lp(lang, `/courses/${c.id}/`) })) }],
      body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs(items.slice(0, trackId ? 3 : 2), ctx.u)}<h1>${esc(name)}</h1><p>${t("hero_sub")}</p></div></section>
<div class="wrap"><div class="filters">
  <a class="pill ${!trackId ? "on" : ""}" href="${ctx.u(lp(lang, "/courses/"))}">${t("all")}</a>
  ${TRACKS.map((x) => `<a class="pill ${trackId === x.id ? "on" : ""}" href="${ctx.u(lp(lang, `/courses/${x.id}/`))}">${esc(L(x.name))}</a>`).join("")}
  <input id="q" type="search" placeholder="${t("search")}" aria-label="${t("search")}">
</div><div class="grid g3" id="list" style="padding-bottom:90px">${list.map((c) => courseCard(c, ctx, lang)).join("")}</div></div>`,
    });
  };
  catalog(null);
  TRACKS.forEach((x) => catalog(x.id));

  // Course pages
  for (const c of COURSES) {
    const tr = trackOf(c.track);
    const path = lp(lang, `/courses/${c.id}/`);
    const items = [[t("nav_home"), lp(lang, "/")], [t("nav_courses"), lp(lang, "/courses/")], [L(tr.name), lp(lang, `/courses/${tr.id}/`)], [L(c.title), path]];
    const teachers = TEACHERS.filter((x) => x.courses?.includes(c.id));
    const related = COURSES.filter((x) => x.track === c.track && x.id !== c.id).slice(0, 3);
    page({
      path, lang, alternates: alt(`/courses/${c.id}/`),
      title: `${L(c.title)} — ${lang === "en" ? "Online Course" : t("brand")} | ${BRAND[lang][0]}`,
      description: L(c.summary),
      schema: [courseSchema(c, lang), crumbSchema(items)],
      body: (ctx) => `<section class="page-hero course-hero"><div class="wrap ch-in"><div>${crumbs(items, ctx.u)}<h1>${esc(L(c.title))}</h1><p>${esc(L(c.summary))}</p>
  <div class="ctas"><a class="btn gold" href="${ctx.u(lp(lang, "/contact/"))}?type=trial&course=${c.id}">${t("book_trial")}</a><a class="btn line" href="${ctx.u(lp(lang, "/contact/"))}?type=consult&course=${c.id}">${t("talk_advisor")}</a></div></div>
  <img class="ch-img" src="${ctx.u(coverOf(c))}" alt="${esc(L(c.title))}" width="1200" height="675" style="object-position:${posOf(coverOf(c))}"></div></section>
<div class="wrap detail">
  <div class="grid" style="gap:22px">
    <div class="card"><h2>${t("outcomes")}</h2><ul class="ticks ltr" style="text-align:left">${c.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div>
    <div class="card"><h2>${t("modules")}</h2><ol class="mods">${c.modules.map((m) => `<li>${esc(m)}</li>`).join("")}</ol>${lang !== "en" ? `<p class="note">${t("modules_note")}</p>` : ""}</div>
    ${teachers.length ? `<div class="card"><h2>${t("nav_teachers")}</h2><div class="grid g2">${teachers.map((x) => teacherMini(x, ctx, lang)).join("")}</div></div>` : ""}
  </div>
  <aside class="card side">
    <div class="price" style="font-size:42px"><span class="ltr">${money(c.fee)}</span> <small>${t("per_month")}</small></div><p class="note" style="margin-top:6px">${t("fee_note")}</p>
    <div class="kv"><div><span>${t("level")}</span><b class="ltr">${esc(c.level)}</b></div><div><span>${t("duration")}</span><b><span class="ltr">${c.weeks}</span> ${t("weeks")}</b></div><div><span>${t("schedule")}</span><b class="ltr">${esc(c.sessions)}</b></div></div>
    <a class="btn gold" style="width:100%" href="${ctx.portal("/enroll/" + c.id)}">${t("enroll")}</a>
    <a class="btn ghost" style="width:100%;margin-top:10px" href="${ctx.u(lp(lang, "/contact/"))}?type=trial&course=${c.id}">${t("book_trial")}</a>
  </aside>
</div>
${related.length ? `<section class="block" style="padding-top:0"><div class="wrap"><div class="head"><h2>${t("related_courses")}</h2></div><div class="grid g3">${related.map((r) => courseCard(r, ctx, lang)).join("")}</div></div></section>` : ""}`,
    });
  }

  // Teachers
  const real = TEACHERS.filter((x) => !x.placeholder);
  page({
    path: lp(lang, "/teachers/"), lang, alternates: alt("/teachers/"),
    title: `${t("teachers_title")} — ${t("brand")}`, description: t("teachers_sub"),
    schema: [crumbSchema([[t("nav_home"), lp(lang, "/")], [t("teachers_title"), lp(lang, "/teachers/")]])],
    body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs([[t("nav_home"), lp(lang, "/")], [t("teachers_title"), lp(lang, "/teachers/")]], ctx.u)}<h1>${t("teachers_title")}</h1><p>${t("teachers_sub")}</p></div></section>
<div class="wrap" style="padding:56px 24px 100px">
  <div class="grid g3">${TEACHERS.map((x) => teacherCard(x, ctx, lang)).join("")}</div>
  <p class="note" style="margin-top:24px">${t("onboarding")}</p>
</div>`,
  });
  for (const x of real) {
    const path = lp(lang, `/teachers/${x.id}/`);
    const items = [[t("nav_home"), lp(lang, "/")], [t("teachers_title"), lp(lang, "/teachers/")], [x.name, path]];
    page({
      path, lang, alternates: alt(`/teachers/${x.id}/`),
      title: `${x.name} — ${L(x.role)} | ${BRAND[lang][0]}`, description: L(x.bio),
      schema: [{ "@type": "Person", name: x.name, jobTitle: x.role.en, description: x.bio.en, worksFor: providerRef, knowsLanguage: ["en", "ar", "ur"] }, crumbSchema(items)],
      body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs(items, ctx.u)}<div class="prof-head"><div class="avatar xl">${initials(x.name)}</div><div><h1>${esc(x.name)}</h1><p>${esc(L(x.role))}</p></div></div></div></section>
<div class="wrap detail"><div class="grid" style="gap:22px">
  <div class="card"><p style="font-size:17.5px">${esc(L(x.bio))}</p></div>
  <div class="card"><h2>${t("credentials")}</h2><ul class="ticks ltr" style="text-align:left">${x.credentials.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
</div><aside class="card side"><h2 style="font-size:24px">${t("teaches")}</h2><div class="grid" style="gap:10px;margin:14px 0 20px">${x.courses.map(courseById).filter(Boolean).map((c) => `<a class="mini-link" href="${ctx.u(lp(lang, `/courses/${c.id}/`))}">${esc(L(c.title))} →</a>`).join("")}</div>
  <p class="note">${t("speaks")}: ${x.langs.join(" · ")}</p><a class="btn gold" style="width:100%;margin-top:16px" href="${ctx.u(lp(lang, "/contact/"))}">${t("hero_cta2")}</a></aside></div>`,
    });
  }

  // Teach with us (teacher job applications)
  page({
    path: lp(lang, "/teach-with-us/"), lang, alternates: alt("/teach-with-us/"),
    title: `${t("teach_title")} — ${lang === "en" ? "Online Teaching Jobs" : t("brand")}`, description: t("teach_sub"),
    schema: [crumbSchema([[t("nav_home"), lp(lang, "/")], [t("nav_teach"), lp(lang, "/teach-with-us/")]]), ORG(lang)],
    body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs([[t("nav_home"), lp(lang, "/")], [t("nav_teach"), lp(lang, "/teach-with-us/")]], ctx.u)}<h1>${t("teach_title")}</h1><p>${t("teach_sub")}</p></div></section>
<section class="block" style="padding:56px 0 20px"><div class="wrap"><div class="grid g3">${[1, 2, 3].map((i) => `<div class="card"><div class="ico">${icon(["globe", "teacher", "chart"][i - 1])}</div><h3 style="font-family:var(--f-head);font-size:24px;color:var(--night);margin:14px 0 6px">${t(`teach_b${i}_t`)}</h3><p style="color:var(--muted)">${t(`teach_b${i}_d`)}</p></div>`).join("")}</div></div></section>
<div class="wrap" style="padding-bottom:100px"><div class="card auth" style="max-width:820px;margin-top:30px"><h2 style="font-family:var(--f-head);font-size:34px;color:var(--night);margin-bottom:18px">${t("apply_title")}</h2>
<form class="form" id="teacherForm" data-ok="${esc(t("apply_ok"))}">
  <div class="grid g2" style="gap:12px"><label>${t("name")}<input name="name" required autocomplete="name"></label><label>${t("email")}<input name="email" type="email" required class="ltr" autocomplete="email"></label></div>
  <div class="grid g2" style="gap:12px"><label>${t("phone")}<input name="phone" required class="ltr" autocomplete="tel" placeholder="+92 3xx xxxxxxx"></label><label>${t("country")}<select name="country" id="fCountry">${COUNTRIES.map((c) => `<option value="${c.code}">${c.flag} ${esc(L(c.name))}</option>`).join("")}</select></label></div>
  <label>${t("f_city")}<input name="city"></label>
  <fieldset class="checks"><legend>${t("f_subjects")}</legend>${TRACKS.map((x) => `<label class="chk"><input type="checkbox" name="subjects" value="${x.id}"> ${esc(L(x.name))}</label>`).join("")}</fieldset>
  <label>${t("f_other_subject")}<input name="otherSubjects"></label>
  <div class="grid g2" style="gap:12px"><label>${t("f_qualification")}<input name="qualification" required></label><label>${t("f_experience")}<input name="experience" type="number" min="0" max="60" required class="ltr"></label></div>
  <fieldset class="checks"><legend>${t("f_teach_langs")}</legend>${["English", "العربية", "اردو", t("other_lang")].map((l) => `<label class="chk"><input type="checkbox" name="languages" value="${esc(l)}"> ${esc(l)}</label>`).join("")}</fieldset>
  <div class="grid g2" style="gap:12px"><label>${t("f_mode")}<select name="mode"><option value="both">${t("mode_both")}</option><option value="1to1">${t("mode_1to1")}</option><option value="group">${t("mode_group")}</option></select></label><label>${t("f_hours")}<input name="hours" type="number" min="1" max="60" class="ltr"></label></div>
  <label>${t("f_availability")}<input name="availability" placeholder="Mon–Fri 4–9pm PKT"></label>
  <label>${t("f_cv")}<input name="cv" type="url" required class="ltr" placeholder="https://drive.google.com/…"></label>
  <label>${t("f_demo")}<input name="demo" type="url" class="ltr" placeholder="https://youtu.be/…"></label>
  <label>${t("f_about")}<textarea name="about" rows="4"></textarea></label>
  <label class="chk"><input type="checkbox" name="consent" required> ${t("f_consent")}</label>
  <div id="teacherMsg" role="status"></div><button class="btn gold">${t("apply_btn")}</button>
</form></div></div>`,
  });

  // About
  page({
    path: lp(lang, "/about/"), lang, alternates: alt("/about/"), title: `${t("about_title")} — ${t("brand")}`, description: t("about_p1"),
    schema: [ORG(lang)],
    body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs([[t("nav_home"), lp(lang, "/")], [t("about_title"), lp(lang, "/about/")]], ctx.u)}<h1>${t("about_title")}</h1><p>${t("tagline")}</p></div></section>
<div class="wrap detail"><div class="card"><p style="font-size:17.5px">${t("about_p1")}</p><p style="font-size:17.5px;margin-top:16px">${t("about_p2")}</p><p style="margin-top:22px"><a class="btn primary" href="${ctx.u(lp(lang, "/teachers/"))}">${t("teachers_title")} →</a></p></div>
<aside class="card side" style="background:var(--night);color:var(--gold-3)"><h2 style="color:var(--gold-2)">${t("mission")}</h2><p>${t("mission_d")}</p><a class="btn gold" style="margin-top:18px" href="${ctx.u(lp(lang, "/courses/"))}">${t("hero_cta")}</a></aside></div>`,
  });

  // Contact
  page({
    path: lp(lang, "/contact/"), lang, alternates: alt("/contact/"), title: `${t("contact_title")} — ${t("brand")}`, description: t("contact_sub"),
    schema: [ORG(lang)],
    body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs([[t("nav_home"), lp(lang, "/")], [t("contact_title"), lp(lang, "/contact/")]], ctx.u)}<h1>${t("contact_title")}</h1><p>${t("contact_sub")}</p></div></section>
<div class="wrap"><div class="card auth" style="max-width:640px;margin-top:44px"><form class="form" id="contactForm" data-ok="${esc(t("sent_ok"))}" data-ok-trial="${esc(t("trial_ok"))}">
  <div class="grid g2" style="gap:12px"><label>${t("name")}<input name="name" required autocomplete="name"></label><label>${t("email")}<input name="email" type="email" class="ltr" autocomplete="email"></label></div>
  <label>${t("phone")}<input name="phone" class="ltr" placeholder="+44 7xxx xxxxxx" autocomplete="tel"></label>
  <label>${t("enquiry_type")}<select name="type" id="fType"><option value="trial">${t("type_trial")}</option><option value="consult">${t("type_consult")}</option><option value="question">${t("type_question")}</option></select></label>
  <div class="grid g2" style="gap:12px"><label>${t("course_label")}<select name="course" id="fCourse"><option value="">${t("any_course")}</option>${TRACKS.map((x) => `<optgroup label="${esc(L(x.name))}">${COURSES.filter((c) => c.track === x.id).map((c) => `<option value="${c.id}">${esc(L(c.title))}</option>`).join("")}</optgroup>`).join("")}</select></label>
  <label>${t("country")}<select name="country" id="fCountry">${COUNTRIES.map((c) => `<option value="${c.code}">${c.flag} ${esc(L(c.name))}</option>`).join("")}</select></label></div>
  <label>${t("message")}<textarea name="message" rows="4"></textarea></label>
  <div id="formMsg" role="status"></div><button class="btn gold">${t("submit")}</button></form></div></div>`,
  });
}

// ── English-only: resources & landing pages ───────
function articleCard(a, { u }) {
  return `<article class="card article"><span class="tag" style="color:var(--wine)"><i></i>${esc(a.category)}</span>
    <h3><a href="${u(`/resources/${a.slug}/`)}">${esc(a.title)}</a></h3><p>${esc(a.description)}</p>
    <div class="foot-row"><span class="note ltr" style="margin:0">${a.minutes} min read</span><a class="btn ghost sm" href="${u(`/resources/${a.slug}/`)}">Read article →</a></div></article>`;
}
function initials(name) { return esc(name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("") || "AB"); }
function teacherCard(x, { t, u, L }, lang) {
  const courses = (x.courses || []).map(courseById).filter(Boolean);
  return `<article class="card teacher ${x.placeholder ? "ph" : ""}">
    <div class="avatar">${x.placeholder ? icon("teacher") : initials(x.name)}</div>
    <h3>${esc(x.placeholder ? L(x.role) : x.name)}</h3>
    <p class="role">${esc(x.placeholder ? t("coming_soon") : L(x.role))}</p>
    ${x.placeholder ? "" : `<p>${esc(L(x.bio))}</p>`}
    <div class="meta">${courses.slice(0, 3).map((c) => `<a class="chip" href="${u(lp(lang, `/courses/${c.id}/`))}">${esc(L(c.title))}</a>`).join("")}</div>
    ${x.placeholder ? "" : `<a class="btn primary sm" style="margin-top:auto;align-self:flex-start" href="${u(lp(lang, `/teachers/${x.id}/`))}">${t("view_profile")} →</a>`}
  </article>`;
}
function teacherMini(x, { t, u, L }, lang) {
  return `<div class="tmini"><div class="avatar sm">${x.placeholder ? icon("teacher") : initials(x.name)}</div><div><b>${esc(x.placeholder ? L(x.role) : x.name)}</b><small>${esc(x.placeholder ? t("coming_soon") : L(x.role))}</small>${x.placeholder ? "" : `<a href="${u(lp(lang, `/teachers/${x.id}/`))}">${t("view_profile")} →</a>`}</div></div>`;
}

page({
  path: "/resources/", lang: "en", title: "Free Study Resources & Exam Guides — Al-Bayan Global Academy",
  description: "Free study guides and exam advice for Cambridge O Level, IGCSE and A Level, IELTS, Quran learning and choosing subjects.",
  schema: [crumbSchema([["Home", "/"], ["Resources", "/resources/"]])],
  body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs([["Home", "/"], ["Resources", "/resources/"]], ctx.u)}<h1>${T.en.resources_title}</h1><p>${T.en.resources_sub}</p></div></section>
<div class="wrap" style="padding:56px 24px 100px"><div class="grid g3">${ARTICLES.map((a) => articleCard(a, ctx)).join("")}</div></div>`,
});
for (const a of ARTICLES) {
  const items = [["Home", "/"], ["Resources", "/resources/"], [a.title, `/resources/${a.slug}/`]];
  page({
    path: `/resources/${a.slug}/`, lang: "en", title: `${a.title} | Al-Bayan`, description: a.description,
    schema: [{ "@type": "Article", headline: a.title, description: a.description, datePublished: a.date, dateModified: a.date, inLanguage: "en", author: providerRef, publisher: providerRef, mainEntityOfPage: SITE_URL + `/resources/${a.slug}/` }, crumbSchema(items)],
    body: (ctx) => `<section class="page-hero"><div class="wrap">${crumbs(items, ctx.u)}<span class="eyebrow">${esc(a.category)}</span><h1>${esc(a.title)}</h1><p>${esc(a.description)}</p><p class="note" style="color:#b4a98c">${a.minutes} min read · ${a.date}</p></div></section>
<div class="wrap detail"><article class="card prose">${a.body}</article>
<aside class="card side"><h2 style="font-size:24px">Related courses</h2><div class="grid" style="gap:10px;margin:14px 0 20px">${a.related.map(courseById).map((c) => `<a class="mini-link" href="${ctx.u(`/courses/${c.id}/`)}">${esc(c.title.en)} →</a>`).join("")}</div><a class="btn gold" style="width:100%" href="${ctx.u("/contact/")}">${T.en.hero_cta2}</a></aside></div>`,
  });
}
for (const l of LANDINGS) {
  const items = [["Home", "/"], [l.keyword, `/${l.slug}/`]];
  page({
    path: `/${l.slug}/`, lang: "en", title: `${l.title} | Al-Bayan`, description: l.description,
    schema: [{ "@type": "FAQPage", mainEntity: l.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }, crumbSchema(items), ORG("en")],
    body: (ctx) => `<section class="hero lp"><div class="wrap" style="grid-template-columns:minmax(0,1fr);min-height:0;padding-top:64px;padding-bottom:72px">
  <div>${crumbs(items, ctx.u)}<h1 style="margin-top:14px">${esc(l.h1)}</h1><p class="sub">${esc(l.intro)}</p>
  <div class="ctas"><a class="btn gold" href="${ctx.u("/contact/")}?type=trial&course=${l.courses[0]}">${T.en.book_trial}</a><a class="btn line" href="${ctx.u("/contact/")}?type=consult">${T.en.hero_cta2}</a></div></div></div></section>
<section class="block"><div class="wrap"><div class="head"><h2>Courses</h2></div><div class="grid g3">${l.courses.map(courseById).map((c) => courseCard(c, ctx, "en")).join("")}</div></div></section>
<section class="block dark why" style="padding-top:80px"><div class="wrap"><div class="head"><h2>${T.en.why_title}</h2></div><div class="grid g4">${[["teacher", 1], ["globe", 2], ["shield", 3], ["chart", 4]].map(([ic, i]) => `<div class="card"><div class="ico">${icon(ic)}</div><h3>${T.en[`why${i}_t`]}</h3><p>${T.en[`why${i}_d`]}</p></div>`).join("")}</div></div></section>
<section class="block"><div class="wrap" style="max-width:860px"><div class="head"><h2>${T.en.faq_title}</h2></div><div class="faq">${l.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
<div class="cta" style="margin-top:56px"><div><h2>${T.en.cta_title}</h2><p>${T.en.cta_sub}</p></div><a class="btn gold" href="${ctx.u("/contact/")}">${T.en.hero_cta2}</a></div></div></section>`,
  });
}

// 404
page({ path: "/404.html", lang: "en", title: "Page not found — Al-Bayan Global Academy", description: "Page not found.", noindex: true,
  body: (ctx) => `<div class="wrap"><div class="card auth"><h1>Page not found</h1><p>The page you were looking for has moved.</p><p style="margin-top:18px"><a class="btn gold" href="${ctx.u("/")}">Home</a> <a class="btn ghost" href="${ctx.u("/courses/")}">Courses</a></p></div></div>` });

// ── portal (accounts, enrollment, admin) ──────────
mkdirSync(join(OUT, "portal"), { recursive: true });
writeFileSync(join(OUT, "portal", "index.html"), `<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Student portal — Al-Bayan Global Academy</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500;600&family=Noto+Nastaliq+Urdu:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css"></head>
<body><div id="banner"></div><header class="top"><div class="wrap nav" id="nav"></div></header><main id="app"></main><footer id="foot"></footer><div id="modal"></div>
<script>window.AB={root:"../",preview:${PREVIEW}};</script>
<script type="module" src="../assets/app.js"></script></body></html>`);

// ── sitemap & robots ──────────────────────────────
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((p) => `<url><loc>${SITE_URL + p.path}</loc><lastmod>${today}</lastmod>${p.alternates ? Object.entries(p.alternates).map(([l, a]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL + a}"/>`).join("") + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL + p.alternates.en}"/>` : ""}</url>`).join("\n")}
</urlset>`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /portal/\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Built ${pages.length} indexable pages → ${OUT}/ (${PREVIEW ? "preview" : "production"}, ${SITE_URL})`);
