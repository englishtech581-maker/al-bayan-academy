import { T, LANGS } from "./i18n.js";
import { TRACKS, COURSES as SEED } from "./data/courses.js";
import { formatFee, guessCountry } from "./data/currencies.js";

// ── state ─────────────────────────────────────────
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const qsLang = new URLSearchParams(location.search).get("lang");
const S = { lang: ["en", "ar", "ur"].includes(qsLang) ? qsLang : store.get("ab_lang", "en"), token: store.get("ab_token", null), user: store.get("ab_user", null), live: false, courses: [] };
const t = (k) => T[S.lang][k] ?? T.en[k] ?? k;
const L = (obj) => (obj && (obj[S.lang] || obj.en)) || "";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (sel, el = document) => el.querySelector(sel);
const AB = window.AB || { root: "../", preview: false };
// link to a page of the public site, in the current language
const site = (p, en = false) => AB.root + (S.lang !== "en" && !en ? S.lang + "/" : "") + p.replace(/^\//, "") + (AB.preview && (p === "/" || p.endsWith("/")) ? "index.html" : "");
const trackOf = (id) => TRACKS.find((x) => x.id === id) || TRACKS[0];

// ── API: live server (/api) or in-browser preview mode ──
async function detectLive() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 2500);
    const r = await fetch("/api/health", { signal: ctl.signal });
    S.live = r.ok && (await r.json()).ok === true;
  } catch { S.live = false; }
}
async function api(path, opts = {}) {
  if (!S.live) return demoApi(path, opts);
  const r = await fetch("/api" + path, {
    method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(S.token ? { authorization: "Bearer " + S.token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Preview mode keeps everything in this browser so the whole site can be tried before going live.
const DEMO_ADMIN = { email: "admin@albayan.academy", password: "admin123" };
function demoDb() {
  const d = store.get("ab_demo", null) || { users: [{ id: "admin", name: "Academy Admin", email: DEMO_ADMIN.email, password: DEMO_ADMIN.password, role: "admin", createdAt: new Date().toISOString() }], enrollments: [], messages: [], courses: [] };
  if (!d.users.some((u) => u.email === DEMO_ADMIN.email)) d.users.unshift({ id: "admin", name: "Academy Admin", email: DEMO_ADMIN.email, password: DEMO_ADMIN.password, role: "admin", createdAt: new Date().toISOString() });
  d.teachers ||= [];
  return d;
}
async function demoApi(path, { method = "GET", body = {} } = {}) {
  const d = demoDb(); const save = () => store.set("ab_demo", d);
  const nid = () => Math.random().toString(36).slice(2, 11);
  const me = d.users.find((u) => u.id === S.token);
  const pub = (u) => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, country: u.country, role: u.role, createdAt: u.createdAt };
  const courses = () => { const m = new Map(SEED.map((c) => [c.id, c])); d.courses.forEach((c) => c.deleted ? m.delete(c.id) : m.set(c.id, c)); return [...m.values()]; };
  const err = (m) => { throw new Error(m); };
  if (path === "/courses") return courses();
  if (path === "/auth/signup") {
    const email = String(body.email || "").trim().toLowerCase();
    if (!body.name || !/^\S+@\S+\.\S+$/.test(email)) err("Please enter your name and a valid email.");
    if (String(body.password || "").length < 6) err("Password must be at least 6 characters.");
    if (d.users.some((u) => u.email === email)) err("An account with this email already exists.");
    const u = { id: nid(), name: body.name, email, phone: body.phone, country: body.country, password: body.password, role: "student", createdAt: new Date().toISOString() };
    d.users.push(u); save(); return { token: u.id, user: pub(u) };
  }
  if (path === "/auth/login") {
    const u = d.users.find((x) => x.email === String(body.email || "").trim().toLowerCase() && x.password === body.password);
    if (!u) err("Wrong email or password."); return { token: u.id, user: pub(u) };
  }
  if (path === "/contact") { if (!body.name || !body.message) err("Please enter your name and message."); d.messages.push({ id: nid(), ...body, createdAt: new Date().toISOString() }); save(); return { ok: true }; }
  if (!me) err("Please log in first.");
  if (path === "/enroll") {
    const c = courses().find((x) => x.id === body.courseId);
    if (d.enrollments.some((e) => e.userId === me.id && e.courseId === c.id && e.status !== "cancelled")) err("You are already enrolled in this course.");
    const e = { id: nid(), userId: me.id, studentName: me.name, studentEmail: me.email, studentPhone: me.phone, courseId: c.id, courseTitle: c.title.en, preferredTime: body.preferredTime, note: body.note, status: "pending", classLink: "", createdAt: new Date().toISOString() };
    d.enrollments.push(e); save(); return e;
  }
  if (path === "/my/enrollments") return d.enrollments.filter((e) => e.userId === me.id);
  if (me.role !== "admin") err("Admins only.");
  let m;
  if (path === "/admin/overview") return { students: d.users.map(pub), enrollments: d.enrollments, messages: d.messages, teachers: d.teachers || [] };
  if ((m = path.match(/^\/admin\/teachers\/(.+)$/))) { const a = (d.teachers || []).find((x) => x.id === m[1]); Object.assign(a, body); save(); return a; }
  if ((m = path.match(/^\/admin\/enrollments\/(.+)$/))) { const e = d.enrollments.find((x) => x.id === m[1]); Object.assign(e, body); save(); return e; }
  if ((m = path.match(/^\/admin\/messages\/(.+)$/))) { d.messages = d.messages.filter((x) => x.id !== m[1]); save(); return { ok: true }; }
  if (path === "/admin/courses") { d.courses = d.courses.filter((c) => c.id !== body.id).concat(body); save(); return body; }
  if ((m = path.match(/^\/admin\/courses\/(.+)$/))) { d.courses = d.courses.filter((c) => c.id !== m[1]).concat({ id: m[1], deleted: true }); save(); return { ok: true }; }
  err("Not found");
}

// ── layout ────────────────────────────────────────
const LOGO = `<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e3b5"/><stop offset=".5" stop-color="#c6a15b"/><stop offset="1" stop-color="#9c7a3c"/></linearGradient></defs><g fill="none" stroke="url(#lg)" stroke-width="1.6"><rect x="12" y="12" width="24" height="24"/><rect x="12" y="12" width="24" height="24" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="22.5" stroke-width="1"/></g><circle cx="24" cy="24" r="2.6" fill="#e8d3a0"/></svg>`;
const BRAND = { en: ["Al-Bayan", "Global Academy"], ar: ["البيان", "الأكاديمية العالمية"], ur: ["البیان", "گلوبل اکیڈمی"] };
const ICONS = {
  cambridge: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
  english: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  islamic: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z"/><path d="M12 6v13"/>',
  tech: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  business: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  teacher: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M3 20h18"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.globe}</svg>`;
const brandMark = () => `${LOGO}<span class="nm"><b>${BRAND[S.lang][0]}</b><small>${BRAND[S.lang][1]}</small></span>`;

function renderChrome() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = LANGS[S.lang].dir;
  document.title = `${t("brand")} — ${t("nav_dashboard")}`;
  const h = location.hash || "#/";
  const sl = (p, k, en) => `<a href="${site(p, en)}">${t(k)}</a>`;
  $("#nav").innerHTML = `
    <a class="logo" href="${site("/")}">${brandMark()}</a>
    <nav class="links" id="links">${sl("/", "nav_home")}${sl("/courses/", "nav_courses")}${sl("/teachers/", "nav_teachers")}${sl("/resources/", "nav_resources", true)}${sl("/contact/", "nav_contact")}
      ${S.user ? `<a href="#/dashboard" class="${h.startsWith("#/dashboard") ? "on" : ""}">${t("nav_dashboard")}</a>` : ""}${S.user?.role === "admin" ? `<a href="#/admin" class="${h.startsWith("#/admin") ? "on" : ""}">${t("nav_admin")}</a>` : ""}</nav>
    <button class="menu-btn" id="menuBtn" aria-label="Menu">☰</button>
    <div class="actions">
      <select class="lang" id="langSel" aria-label="Language">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === S.lang ? "selected" : ""}>${v.label}</option>`).join("")}</select>
      ${S.user ? `<button class="btn line sm" id="logout">${t("nav_logout")}</button>`
               : `<a class="btn line sm hide-sm" href="#/login">${t("nav_login")}</a><a class="btn gold sm" href="#/signup">${t("nav_signup")}</a>`}
    </div>`;
  $("#langSel").onchange = (e) => { S.lang = e.target.value; store.set("ab_lang", S.lang); route(); };
  $("#menuBtn").onclick = () => $("#links").classList.toggle("open");
  if ($("#logout")) $("#logout").onclick = () => { S.token = S.user = null; store.set("ab_token", null); store.set("ab_user", null); location.hash = "#/login"; route(); };
  $("#banner").innerHTML = S.live ? "" : `<div class="banner">${t("demo_note")}</div>`;
  $("#foot").innerHTML = `<div class="wrap"><div class="cols">
      <div><a class="logo" href="${site("/")}">${brandMark()}</a><p style="margin-top:16px;max-width:360px">${t("tagline")}</p></div>
      <div><h4>${t("nav_courses")}</h4>${TRACKS.map((x) => `<a href="${site(`/courses/${x.id}/`)}">${L(x.name)}</a>`).join("")}</div>
      <div><h4>${t("nav_contact")}</h4><a href="${site("/contact/")}">${t("hero_cta2")}</a><a href="${site("/about/")}">${t("nav_about")}</a><a href="${site("/teachers/")}">${t("nav_teachers")}</a></div>
    </div><div class="copy"><span>© ${new Date().getFullYear()} ${t("brand")}. ${t("footer_rights")}</span></div></div>`;
}

function modal(html) {
  $("#modal").innerHTML = `<div class="modal" id="mbg"><div class="card">${html}</div></div>`;
  $("#mbg").onclick = (e) => { if (e.target.id === "mbg") closeModal(); };
}
const closeModal = () => ($("#modal").innerHTML = "");
const msg = (el, text, kind = "err") => (el.innerHTML = `<div class="msg ${kind}">${esc(text)}</div>`);

// ── pages ─────────────────────────────────────────
function openEnroll(c) {
  if (!S.user) { sessionStorage.setItem("ab_after", "#/enroll/" + c.id); modal(`<h2>${t("enroll_title")}</h2><div class="msg info">${t("login_needed")}</div>
    <div style="display:flex;gap:10px;margin-top:16px"><a class="btn primary" href="#/signup" onclick="document.getElementById('modal').innerHTML=''">${t("nav_signup")}</a><a class="btn ghost" href="#/login" onclick="document.getElementById('modal').innerHTML=''">${t("nav_login")}</a></div>`); return; }
  modal(`<h2>${t("enroll_title")}: ${esc(L(c.title))}</h2>
    <form class="form" id="ef"><label>${t("preferred_time")}<input name="preferredTime" required placeholder="Mon/Wed/Fri 7pm PKT"></label>
    <label>${t("note")}<textarea name="note" rows="3"></textarea></label><div id="em"></div>
    <div style="display:flex;gap:10px"><button class="btn gold">${t("submit")}</button><button type="button" class="btn ghost" id="ec">${t("cancel")}</button></div></form>`);
  $("#ec").onclick = closeModal;
  $("#ef").onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { await api("/enroll", { method: "POST", body: { courseId: c.id, ...f } }); msg($("#em"), t("enroll_ok"), "ok"); setTimeout(() => { closeModal(); location.hash = "#/dashboard"; }, 1400); }
    catch (er) { msg($("#em"), er.message); }
  };
}

function authPage(kind) {
  const signup = kind === "signup";
  setTimeout(() => ($("#af").onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try {
      const r = await api(signup ? "/auth/signup" : "/auth/login", { method: "POST", body: f });
      S.token = r.token; S.user = r.user; store.set("ab_token", r.token); store.set("ab_user", r.user);
      location.hash = sessionStorage.getItem("ab_after") || (r.user.role === "admin" ? "#/admin" : "#/dashboard");
      sessionStorage.removeItem("ab_after");
    } catch (er) { msg($("#am"), er.message); }
  }));
  return `<div class="wrap"><div class="card auth"><h1>${t(signup ? "signup_title" : "login_title")}</h1>
    <form class="form" id="af">
      ${signup ? `<label>${t("name")}<input name="name" required></label>` : ""}
      <label>${t("email")}<input name="email" type="email" required class="ltr"></label>
      <label>${t("password")}<input name="password" type="password" required minlength="6" class="ltr"></label>
      ${signup ? `<div class="grid g2" style="gap:12px"><label>${t("phone")}<input name="phone" class="ltr" placeholder="+92 3xx xxxxxxx"></label><label>${t("country")}<input name="country"></label></div>` : ""}
      <div id="am"></div>
      <button class="btn primary">${t(signup ? "nav_signup" : "nav_login")}</button>
    </form>
    <p class="hint">${signup ? `${t("have_account")} <a href="#/login">${t("nav_login")}</a>` : `${t("no_account")} <a href="#/signup">${t("nav_signup")}</a>`}</p>
    ${!S.live && !signup ? `<p class="hint ltr">Preview admin: ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}</p>` : ""}
  </div></div>`;
}

async function dashboard() {
  if (!S.user) { location.hash = "#/login"; return ""; }
  const list = await api("/my/enrollments").catch(() => []);
  return `<div class="wrap dash">
    <h1>${t("dash_title")}</h1><p style="color:var(--muted)">${esc(S.user.name)} · <span class="ltr">${esc(S.user.email)}</span></p>
    <div class="grid g2" style="margin-top:24px">
      ${list.length ? list.map((e) => {
        const c = S.courses.find((x) => x.id === e.courseId);
        return `<div class="card"><span class="badge ${e.status}">${t("st_" + e.status)}</span>
          <h3>${esc(c ? L(c.title) : e.courseTitle)}</h3>
          ${e.schedule ? `<p>🗓 <span class="ltr">${esc(e.schedule)}</span></p>` : `<p style="color:var(--muted)">🕒 <span class="ltr">${esc(e.preferredTime || "")}</span></p>`}
          ${e.classLink && e.status === "active" ? `<a class="btn gold sm" style="margin-top:12px" target="_blank" rel="noopener" href="${esc(e.classLink)}">${t("class_link")} ↗</a>` : ""}
        </div>`;
      }).join("") : `<div class="card"><p>${t("dash_empty")}</p><a class="btn primary" style="margin-top:14px" href="${site("/courses/")}">${t("hero_cta")}</a></div>`}
    </div></div>`;
}

let adminTab = "enroll";
async function admin() {
  if (S.user?.role !== "admin") { location.hash = "#/login"; return ""; }
  const o = await api("/admin/overview");
  const tabs = ["enroll", "teachers", "students", "messages", "courses"];
  o.teachers ||= [];
  const pending = o.enrollments.filter((e) => e.status === "pending").length;
  const body = {
    enroll: () => `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Course</th><th>Preferred time</th><th>Status</th><th>Schedule</th><th>Class link</th><th></th></tr></thead><tbody>
      ${o.enrollments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((e) => `<tr data-id="${e.id}">
        <td><b>${esc(e.studentName)}</b><br><small class="ltr">${esc(e.studentEmail)}<br>${esc(e.studentPhone || "")}</small></td>
        <td>${esc(e.courseTitle)}${e.note ? `<br><small>${esc(e.note)}</small>` : ""}</td><td class="ltr">${esc(e.preferredTime)}</td>
        <td><select data-f="status">${["pending", "active", "completed", "cancelled"].map((s) => `<option ${s === e.status ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td><input data-f="schedule" value="${esc(e.schedule || "")}" placeholder="Mon/Wed 7pm PKT"></td>
        <td><input data-f="classLink" value="${esc(e.classLink || "")}" placeholder="https://meet.google.com/…"></td>
        <td><button class="btn primary sm" data-save>${t("save")}</button></td></tr>`).join("") || `<tr><td colspan="7">—</td></tr>`}</tbody></table></div>`,
    teachers: () => `<div class="grid" style="gap:12px">${o.teachers.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => `<div class="card" data-tid="${a.id}">
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><b style="font-size:18px">${esc(a.name)}</b> · <span class="ltr">${esc(a.email)} · ${esc(a.phone)}</span><br><small>${esc([a.city, a.country].filter(Boolean).join(", "))} · ${(a.createdAt || "").slice(0, 10)}</small></div>
      <div style="display:flex;gap:8px;align-items:center"><select data-tstatus>${["new", "shortlisted", "interview", "hired", "rejected"].map((x) => `<option ${x === a.status ? "selected" : ""}>${x}</option>`).join("")}</select><button class="btn primary sm" data-tsave>${t("save")}</button></div></div>
      <p style="margin-top:10px"><b>${esc((a.subjects || []).map((x) => trackOf(x)?.name.en || x).concat(a.otherSubjects || []).filter(Boolean).join(", "))}</b></p>
      <p style="color:var(--muted);font-size:14px">${esc(a.qualification)} · ${esc(a.experience)} yrs · ${esc((a.languages || []).join(", "))} · ${esc(a.mode || "")} · ${esc(a.hours || "?")} h/week · ${esc(a.availability || "")}</p>
      ${a.about ? `<p style="margin-top:6px;white-space:pre-wrap">${esc(a.about)}</p>` : ""}
      <p style="margin-top:8px">${a.cv ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(a.cv)}">CV ↗</a>` : ""} ${a.demo ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(a.demo)}">Demo ↗</a>` : ""}</p></div>`).join("") || "<p>—</p>"}</div>`,
    students: () => `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>WhatsApp</th><th>Country</th><th>Role</th><th>Joined</th></tr></thead><tbody>
      ${o.students.map((u) => `<tr><td>${esc(u.name)}</td><td class="ltr">${esc(u.email)}</td><td class="ltr">${esc(u.phone || "")}</td><td>${esc(u.country || "")}</td><td>${u.role}</td><td class="ltr">${(u.createdAt || "").slice(0, 10)}</td></tr>`).join("")}</tbody></table></div>`,
    messages: () => `<div class="grid" style="gap:12px">${o.messages.map((m) => `<div class="card"><b>${esc(m.name)}</b> · <span class="ltr">${esc(m.email || "")} ${esc(m.phone || "")}</span>${m.type ? ` <span class="badge ${m.type === "trial" ? "active" : "pending"}">${esc(m.type)}</span>` : ""}${m.course ? ` <span class="chip">${esc((S.courses.find((c) => c.id === m.course)?.title.en) || m.course)}</span>` : ""}${m.country ? ` <span class="chip">${esc(m.country)}</span>` : ""}<small style="float:inline-end;color:var(--muted)">${(m.createdAt || "").slice(0, 10)}</small>
      <p style="margin-top:8px;white-space:pre-wrap">${esc(m.message)}</p><button class="btn danger sm" style="margin-top:10px" data-delmsg="${m.id}">${t("delete")}</button></div>`).join("") || "<p>—</p>"}</div>`,
    courses: () => `<button class="btn gold" id="addC" style="margin-bottom:14px">+ ${t("add_course")}</button><div class="table-wrap"><table><thead><tr><th>Course</th><th>Track</th><th>Fee</th><th>Weeks</th><th></th></tr></thead><tbody>
      ${S.courses.map((c) => `<tr><td>${esc(c.title.en)}<br><small>${esc(c.title.ur || "")}</small></td><td>${trackOf(c.track).name.en}</td><td>$${c.fee}</td><td>${c.weeks}</td>
        <td style="white-space:nowrap"><button class="btn ghost sm" data-editc="${c.id}">${t("edit")}</button> <button class="btn danger sm" data-delc="${c.id}">${t("delete")}</button></td></tr>`).join("")}</tbody></table></div>`,
  };
  setTimeout(() => {
    document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { adminTab = b.dataset.tab; route(); }));
    document.querySelectorAll("[data-save]").forEach((b) => (b.onclick = async () => {
      const tr = b.closest("tr"); const patch = {}; tr.querySelectorAll("[data-f]").forEach((i) => (patch[i.dataset.f] = i.value));
      await api(`/admin/enrollments/${tr.dataset.id}`, { method: "PATCH", body: patch }); b.textContent = "✓"; setTimeout(() => (b.textContent = t("save")), 1200);
    }));
    document.querySelectorAll("[data-tsave]").forEach((b) => (b.onclick = async () => {
      const card = b.closest("[data-tid]");
      await api(`/admin/teachers/${card.dataset.tid}`, { method: "PATCH", body: { status: card.querySelector("[data-tstatus]").value } });
      b.textContent = "✓"; setTimeout(() => (b.textContent = t("save")), 1200);
    }));
    document.querySelectorAll("[data-delmsg]").forEach((b) => (b.onclick = async () => { await api(`/admin/messages/${b.dataset.delmsg}`, { method: "DELETE" }); route(); }));
    document.querySelectorAll("[data-delc]").forEach((b) => (b.onclick = async () => { if (!confirmInline(b)) return; await api(`/admin/courses/${b.dataset.delc}`, { method: "DELETE" }); await loadCourses(); route(); }));
    document.querySelectorAll("[data-editc]").forEach((b) => (b.onclick = () => courseEditor(S.courses.find((c) => c.id === b.dataset.editc))));
    if ($("#addC")) $("#addC").onclick = () => courseEditor(null);
  });
  return `<div class="wrap dash"><h1>${t("admin_title")}</h1>
    <div class="kpis">
      <div class="card kpi"><b>${o.students.filter((u) => u.role !== "admin").length}</b><span>${t("tab_students")}</span></div>
      <div class="card kpi"><b>${o.enrollments.length}</b><span>${t("tab_enroll")}</span></div>
      <div class="card kpi"><b>${pending}</b><span>${t("st_pending")}</span></div>
      <div class="card kpi"><b>${o.teachers.filter((a) => a.status === "new").length}</b><span>${t("tab_teachers")}</span></div>
    </div>
    <div class="tabs">${tabs.map((k) => `<button data-tab="${k}" class="${adminTab === k ? "on" : ""}">${t("tab_" + k)}</button>`).join("")}</div>
    ${body[adminTab]()}</div>`;
}
// two-click delete instead of a blocking browser dialog
function confirmInline(b) { if (b.dataset.armed) return true; b.dataset.armed = 1; b.textContent = "Sure?"; setTimeout(() => { delete b.dataset.armed; b.textContent = t("delete"); }, 3000); return false; }

function courseEditor(c) {
  const v = c || { id: "", track: "english", level: "Beginner", weeks: 8, fee: 30, sessions: "2 live classes / week", title: {}, summary: {}, outcomes: [], modules: [] };
  modal(`<h2>${c ? t("edit") : t("add_course")}</h2><form class="form" id="cf">
    <label>ID (url) <input name="id" value="${esc(v.id)}" ${c ? "readonly" : ""} required class="ltr" placeholder="e.g. kids-english"></label>
    <label>Track <select name="track">${TRACKS.map((x) => `<option value="${x.id}" ${x.id === v.track ? "selected" : ""}>${x.name.en}</option>`).join("")}</select></label>
    ${["en", "ar", "ur"].map((l) => `<label>Title (${l}) <input name="title_${l}" value="${esc(v.title[l] || "")}" ${l === "en" ? "required" : ""} dir="${l === "en" ? "ltr" : "rtl"}"></label>
      <label>Summary (${l}) <textarea name="summary_${l}" rows="2" dir="${l === "en" ? "ltr" : "rtl"}">${esc(v.summary[l] || "")}</textarea></label>`).join("")}
    <div class="grid g2" style="gap:12px"><label>Fee (USD / month)<input name="fee" type="number" value="${v.fee}"></label><label>Weeks<input name="weeks" type="number" value="${v.weeks}"></label></div>
    <label>Level<input name="level" value="${esc(v.level)}"></label><label>Schedule<input name="sessions" value="${esc(v.sessions)}"></label>
    <label>Outcomes (one per line)<textarea name="outcomes" rows="4">${esc((v.outcomes || []).join("\n"))}</textarea></label>
    <label>Course outline (one module per line)<textarea name="modules" rows="5">${esc((v.modules || []).join("\n"))}</textarea></label>
    <div id="cm"></div><div style="display:flex;gap:10px"><button class="btn gold">${t("save")}</button><button type="button" class="btn ghost" id="cc">${t("cancel")}</button></div></form>`);
  $("#cc").onclick = closeModal;
  $("#cf").onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    const lines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);
    const course = { id: f.id, track: f.track, level: f.level, weeks: +f.weeks, fee: +f.fee, sessions: f.sessions,
      title: { en: f.title_en, ar: f.title_ar, ur: f.title_ur }, summary: { en: f.summary_en, ar: f.summary_ar, ur: f.summary_ur },
      outcomes: lines(f.outcomes), modules: lines(f.modules) };
    try { await api("/admin/courses", { method: "POST", body: course }); await loadCourses(); closeModal(); route(); } catch (er) { msg($("#cm"), er.message); }
  };
}

async function loadCourses() { S.courses = await api("/courses").catch(() => SEED); }
function enrollPage(id) {
  const c = S.courses.find((x) => x.id === id);
  if (!c) return `<div class="wrap"><div class="card auth"><h1>404</h1><a class="btn primary" href="${site("/courses/")}">${t("courses_title")}</a></div></div>`;
  setTimeout(() => ($("#enrollBtn").onclick = () => openEnroll(c)));
  if (S.user) setTimeout(() => openEnroll(c));
  return `<div class="wrap"><div class="card auth" style="max-width:620px">
    <span class="eyebrow">${L(trackOf(c.track).name)}</span><h1 style="margin-top:10px">${esc(L(c.title))}</h1><p style="color:var(--muted)">${esc(L(c.summary))}</p>
    <div class="kv"><div><span>${t("fee")}</span><b><span class="ltr">${formatFee(c.fee, store.get("ab_country", null) || guessCountry())}</span> ${t("per_month")}</b></div><div><span>${t("schedule")}</span><b class="ltr">${esc(c.sessions)}</b></div></div>
    <button class="btn gold" style="width:100%" id="enrollBtn">${t("enroll")}</button>
    <a class="btn ghost" style="width:100%;margin-top:10px" href="${site(`/courses/${c.id}/`)}">${t("details")}</a></div></div>`;
}

async function route() {
  const [path] = (location.hash.slice(1) || "/").split("?");
  renderChrome(); closeModal();
  let html;
  if (path === "/login") html = authPage("login");
  else if (path === "/signup") html = authPage("signup");
  else if (path === "/dashboard") html = await dashboard();
  else if (path === "/admin") html = await admin().catch((e) => `<div class="wrap auth"><div class="msg err">${esc(e.message)}</div></div>`);
  else if (path.startsWith("/enroll/")) html = enrollPage(path.split("/")[2]);
  else { location.hash = S.user ? "#/dashboard" : "#/login"; return; }
  $("#app").innerHTML = html;
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
(async () => { await detectLive(); await loadCourses(); route(); })();
