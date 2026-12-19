// Script for the static pages: menus, country & currency, hero slider, logged-in state, search, contact form.
import { COUNTRIES, guessCountry, formatFee } from "./data/currencies.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ── menus ─────────────────────────────────────────
const btn = $("#menuBtn"), links = $("#links");
if (btn && links) btn.addEventListener("click", () => btn.setAttribute("aria-expanded", links.classList.toggle("open")));
document.addEventListener("click", (e) => $$("details.langs[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
$$(".langs a[hreflang]").forEach((a) => a.addEventListener("click", () => set("ab_lang", a.hreflang)));
set("ab_lang", document.documentElement.lang);

// ── country & currency ────────────────────────────
let country = get("ab_country");
if (!COUNTRIES.some((c) => c.code === country)) { country = guessCountry(); set("ab_country", country); }
function applyCountry() {
  const c = COUNTRIES.find((x) => x.code === country);
  const now = $("#ctryNow");
  if (now && c) now.textContent = `${c.flag} ${c.cur}`;
  $$(".money").forEach((el) => (el.textContent = formatFee(+el.dataset.usd, country)));
  $$("[data-country]").forEach((b) => b.classList.toggle("on", b.dataset.country === country));
  const sel = $("#fCountry"); if (sel && !sel.dataset.touched) sel.value = country;
}
$$("[data-country]").forEach((b) => b.addEventListener("click", () => {
  country = b.dataset.country; set("ab_country", country); applyCountry();
  b.closest("details").open = false;
}));
applyCountry();

// ── logged-in state ───────────────────────────────
if (get("ab_user")) {
  $$('[data-auth="out"]').forEach((el) => (el.hidden = true));
  $$('[data-auth="in"]').forEach((el) => (el.hidden = false));
}

// ── hero slider (native scroll-snap + buttons, dots, autoplay) ──
const track = $("#slides");
if (track) {
  const slides = [...track.children], dots = $$("#dots button");
  let i = 0, timer = null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // scroll only the slider sideways (never the page); works for left-to-right and right-to-left pages
  const go = (n) => { i = (n + slides.length) % slides.length; track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduce ? "auto" : "smooth" }); };
  const mark = () => dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > .6) { i = slides.indexOf(e.target); mark(); } }), { root: track, threshold: [.6] });
  slides.forEach((s) => io.observe(s));
  $("#slPrev").addEventListener("click", () => { go(i - 1); restart(); });
  $("#slNext").addEventListener("click", () => { go(i + 1); restart(); });
  dots.forEach((d, k) => d.addEventListener("click", () => { go(k); restart(); }));
  track.addEventListener("keydown", (e) => {
    const rtl = document.dir === "rtl";
    if (e.key === "ArrowRight") { go(i + (rtl ? -1 : 1)); restart(); }
    if (e.key === "ArrowLeft") { go(i + (rtl ? 1 : -1)); restart(); }
  });
  const stop = () => { clearInterval(timer); timer = null; };
  const restart = () => { stop(); if (!reduce) timer = setInterval(() => go(i + 1), 3000); };
  track.parentElement.addEventListener("mouseenter", stop);
  track.parentElement.addEventListener("mouseleave", restart);
  track.addEventListener("focusin", stop);
  // pause autoplay while the slider is off screen or the tab is hidden
  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? restart() : stop(); }).observe(track);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : onScreen && restart()));
  mark(); restart();
}

// ── course search ─────────────────────────────────
const q = $("#q");
if (q) q.addEventListener("input", () => {
  const v = q.value.trim().toLowerCase();
  $$("#list .course").forEach((card) => (card.hidden = v && !card.textContent.toLowerCase().includes(v)));
});

// ── contact / trial form ──────────────────────────
const form = $("#contactForm");
if (form) {
  const params = new URLSearchParams(location.search);
  if (params.get("type") && $("#fType")) $("#fType").value = params.get("type");
  if (params.get("course") && $("#fCourse")) $("#fCourse").value = params.get("course");
  const fc = $("#fCountry"); if (fc) fc.addEventListener("change", () => (fc.dataset.touched = 1));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const box = $("#formMsg");
    const data = Object.fromEntries(new FormData(form));
    const show = (text, kind) => { box.innerHTML = ""; const d = document.createElement("div"); d.className = "msg " + kind; d.textContent = text; box.append(d); };
    try {
      if (window.AB_API) {
        const r = await fetch(window.AB_API + "/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Something went wrong. Please try again.");
      } else {
        const db = get("ab_demo") || { users: [], enrollments: [], messages: [], courses: [] };
        db.messages.push({ id: Math.random().toString(36).slice(2), ...data, createdAt: new Date().toISOString() });
        set("ab_demo", db);
      }
      form.reset(); applyCountry();
      show(data.type === "trial" ? form.dataset.okTrial : form.dataset.ok, "ok");
    } catch (err) { show(err.message, "err"); }
  });
}

// ── teacher application form ──────────────────────
const tform = $("#teacherForm");
if (tform) tform.addEventListener("submit", async (e) => {
  e.preventDefault();
  const box = $("#teacherMsg");
  const fd = new FormData(tform);
  const data = Object.fromEntries(fd);
  data.subjects = fd.getAll("subjects"); data.languages = fd.getAll("languages");
  const show = (text, kind) => { box.innerHTML = ""; const d = document.createElement("div"); d.className = "msg " + kind; d.textContent = text; box.append(d); };
  const btn = tform.querySelector("button"); btn.disabled = true;
  try {
    if (window.AB_API) {
      const r = await fetch(window.AB_API + "/teachers/apply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Something went wrong. Please try again.");
    } else {
      const db = get("ab_demo") || { users: [], enrollments: [], messages: [], courses: [] };
      (db.teachers ||= []).push({ id: Math.random().toString(36).slice(2), ...data, status: "new", createdAt: new Date().toISOString() });
      set("ab_demo", db);
    }
    tform.reset(); applyCountry(); show(tform.dataset.ok, "ok");
  } catch (err) { show(err.message, "err"); }
  btn.disabled = false;
});
