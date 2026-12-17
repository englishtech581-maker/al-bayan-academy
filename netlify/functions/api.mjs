// Al-Bayan Global Academy — back end (one Netlify Function serving /api/*)
// Storage: Netlify Blobs (one key per record). Auth: scrypt-hashed passwords + HMAC-signed tokens.
//
// Environment variables (set in Netlify → Project configuration → Environment variables):
//   AUTH_SECRET   long random string used to sign login tokens (required in production)
//   ADMIN_EMAIL   the email that becomes the academy admin when it signs up
//   NOTIFY_EMAIL  where alert emails go (new students, enrollments, trial requests, teacher applications)
//   RESEND_API_KEY  API key from resend.com (free plan) used to send those alert emails
//   MAIL_FROM     optional sender, e.g. "Al-Bayan Academy <alerts@yourdomain.com>" (after verifying your domain in Resend)
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { COURSES as DEFAULT_COURSES } from "../../src/assets/data/courses.js";

const SECRET = process.env.AUTH_SECRET || "change-me-in-netlify-env";
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const db = (name) => getStore({ name, consistency: "strong" });
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || "").trim();
const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Email alert to the academy (never blocks or breaks the visitor's request).
async function notify(subject, fields) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !NOTIFY_EMAIL) return;
  const rows = Object.entries(fields).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666;vertical-align:top">${escH(k)}</td><td style="padding:6px 12px"><b>${escH(Array.isArray(v) ? v.join(", ") : v)}</b></td></tr>`).join("");
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Al-Bayan Academy <onboarding@resend.dev>",
        to: NOTIFY_EMAIL.split(",").map((x) => x.trim()),
        subject: `[Al-Bayan] ${subject}`,
        html: `<div style="font-family:Arial,sans-serif"><h2 style="color:#06201c">${escH(subject)}</h2><table style="border-collapse:collapse">${rows}</table><p style="color:#888;font-size:12px">Open the Admin panel on your website to manage this.</p></div>`,
      }),
    });
  } catch (e) { console.error("notify failed", e); }
}

// ── helpers ───────────────────────────────────────
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
const fail = (msg, status = 400) => json({ error: msg }, status);
const id = () => crypto.randomBytes(9).toString("base64url");
const clean = (s, max = 500) => String(s ?? "").trim().slice(0, max);
const emailKey = (e) => crypto.createHash("sha256").update(e).digest("hex");

function hashPassword(pw, salt = crypto.randomBytes(16).toString("hex")) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString("hex") };
}
function checkPassword(pw, salt, hash) {
  const h = crypto.scryptSync(pw, salt, 64);
  return crypto.timingSafeEqual(h, Buffer.from(hash, "hex"));
}
function sign(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 30 * 864e5 })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}
function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const good = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  return p.exp > Date.now() ? p : null;
}
async function currentUser(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const p = verify(token);
  if (!p) return null;
  return db("users").get(p.uid, { type: "json" });
}
const publicUser = (u) => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, country: u.country, role: u.role, createdAt: u.createdAt };

async function listAll(store) {
  const s = db(store);
  const { blobs } = await s.list();
  const rows = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return rows.filter(Boolean);
}
async function allCourses() {
  const custom = await listAll("courses"); // admin edits/additions override defaults by id
  const map = new Map(DEFAULT_COURSES.map((c) => [c.id, c]));
  for (const c of custom) c.deleted ? map.delete(c.id) : map.set(c.id, c);
  return [...map.values()];
}

// ── router ────────────────────────────────────────
export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/(\.netlify\/functions\/api|api)/, "") || "/";
  const method = req.method;
  const body = ["POST", "PATCH", "PUT"].includes(method) ? await req.json().catch(() => ({})) : {};

  try {
    if (path === "/health") return json({ ok: true, mode: "live" });

    if (path === "/courses" && method === "GET") return json(await allCourses());

    // ── auth ──
    if (path === "/auth/signup" && method === "POST") {
      const email = clean(body.email, 120).toLowerCase();
      const name = clean(body.name, 80);
      const password = String(body.password || "");
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) return fail("Please enter your name and a valid email.");
      if (password.length < 6) return fail("Password must be at least 6 characters.");
      const idx = db("user-index");
      const uid = id();
      const { modified } = await idx.set(emailKey(email), uid, { onlyIfNew: true });
      if (!modified) return fail("An account with this email already exists.", 409);
      const { salt, hash } = hashPassword(password);
      const user = { id: uid, name, email, phone: clean(body.phone, 30), country: clean(body.country, 60),
        role: ADMIN_EMAIL && email === ADMIN_EMAIL ? "admin" : "student", salt, hash, createdAt: new Date().toISOString() };
      await db("users").setJSON(uid, user);
      await notify(`New student account: ${name}`, { Name: name, Email: email, WhatsApp: user.phone, Country: user.country });
      return json({ token: sign({ uid }), user: publicUser(user) }, 201);
    }

    if (path === "/auth/login" && method === "POST") {
      const email = clean(body.email, 120).toLowerCase();
      const uid = await db("user-index").get(emailKey(email));
      const user = uid && (await db("users").get(uid, { type: "json" }));
      if (!user || !checkPassword(String(body.password || ""), user.salt, user.hash)) return fail("Wrong email or password.", 401);
      return json({ token: sign({ uid: user.id }), user: publicUser(user) });
    }

    // contact form is public
    if (path === "/contact" && method === "POST") {
      const msg = { id: id(), name: clean(body.name, 80), email: clean(body.email, 120), phone: clean(body.phone, 30),
        type: ["trial", "consult", "question"].includes(body.type) ? body.type : "question",
        course: clean(body.course, 80), country: clean(body.country, 4),
        message: clean(body.message, 2000), createdAt: new Date().toISOString(), read: false };
      if (!msg.name) return fail("Please enter your name.");
      if (!msg.email && !msg.phone) return fail("Please enter your email or WhatsApp number.");
      if (msg.type === "question" && !msg.message) return fail("Please enter your message.");
      await db("messages").setJSON(msg.id, msg);
      const label = { trial: "Free trial request", consult: "Consultation request", question: "New question" }[msg.type];
      await notify(`${label}: ${msg.name}`, { Name: msg.name, Email: msg.email, WhatsApp: msg.phone, Country: msg.country, Course: msg.course || "Not sure yet", Message: msg.message });
      return json({ ok: true }, 201);
    }

    // teacher job applications are public
    if (path === "/teachers/apply" && method === "POST") {
      const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => clean(x, 60)).slice(0, 12);
      const a = { id: id(), name: clean(body.name, 80), email: clean(body.email, 120), phone: clean(body.phone, 30),
        country: clean(body.country, 4), city: clean(body.city, 60), subjects: list(body.subjects), otherSubjects: clean(body.otherSubjects, 200),
        qualification: clean(body.qualification, 200), experience: clean(body.experience, 3), languages: list(body.languages),
        mode: clean(body.mode, 10), hours: clean(body.hours, 3), availability: clean(body.availability, 200),
        cv: clean(body.cv, 300), demo: clean(body.demo, 300), about: clean(body.about, 2000), status: "new", createdAt: new Date().toISOString() };
      if (!a.name || !/^\S+@\S+\.\S+$/.test(a.email) || !a.phone) return fail("Please enter your name, a valid email and your WhatsApp number.");
      if (!a.qualification || !a.cv) return fail("Please add your qualification and a CV link.");
      await db("teacher-applications").setJSON(a.id, a);
      await notify(`Teacher application: ${a.name}`, { Name: a.name, Email: a.email, WhatsApp: a.phone, Country: a.country, City: a.city,
        Subjects: [...a.subjects, a.otherSubjects].filter(Boolean), Qualification: a.qualification, "Experience (years)": a.experience,
        Languages: a.languages, Mode: a.mode, "Hours/week": a.hours, Availability: a.availability, CV: a.cv, "Demo video": a.demo, About: a.about });
      return json({ ok: true }, 201);
    }

    // ── everything below needs login ──
    const user = await currentUser(req);
    if (!user) return fail("Please log in first.", 401);

    if (path === "/me") return json(publicUser(user));

    if (path === "/enroll" && method === "POST") {
      const course = (await allCourses()).find((c) => c.id === body.courseId);
      if (!course) return fail("Course not found.", 404);
      const mine = (await listAll("enrollments")).filter((e) => e.userId === user.id);
      if (mine.some((e) => e.courseId === course.id && e.status !== "cancelled")) return fail("You are already enrolled in this course.", 409);
      const e = { id: id(), userId: user.id, studentName: user.name, studentEmail: user.email, studentPhone: user.phone,
        courseId: course.id, courseTitle: course.title?.en || course.id, preferredTime: clean(body.preferredTime, 120),
        note: clean(body.note, 1000), status: "pending", classLink: "", createdAt: new Date().toISOString() };
      await db("enrollments").setJSON(e.id, e);
      await notify(`New enrollment: ${user.name} → ${e.courseTitle}`, { Student: user.name, Email: user.email, WhatsApp: user.phone, Country: user.country, Course: e.courseTitle, "Preferred time": e.preferredTime, Note: e.note });
      return json(e, 201);
    }

    if (path === "/my/enrollments") {
      return json((await listAll("enrollments")).filter((e) => e.userId === user.id));
    }

    // ── admin only ──
    if (path.startsWith("/admin")) {
      if (user.role !== "admin") return fail("Admins only.", 403);

      if (path === "/admin/overview") {
        const [users, enrollments, messages, teachers] = await Promise.all([listAll("users"), listAll("enrollments"), listAll("messages"), listAll("teacher-applications")]);
        return json({ students: users.map(publicUser), enrollments, messages, teachers });
      }

      let m = path.match(/^\/admin\/enrollments\/([\w-]+)$/);
      if (m && method === "PATCH") {
        const s = db("enrollments");
        const e = await s.get(m[1], { type: "json" });
        if (!e) return fail("Not found.", 404);
        if (body.status && ["pending", "active", "completed", "cancelled"].includes(body.status)) e.status = body.status;
        if (body.classLink !== undefined) e.classLink = clean(body.classLink, 300);
        if (body.schedule !== undefined) e.schedule = clean(body.schedule, 200);
        await s.setJSON(e.id, e);
        return json(e);
      }

      m = path.match(/^\/admin\/teachers\/([\w-]+)$/);
      if (m && method === "PATCH") {
        const s2 = db("teacher-applications"); const a = await s2.get(m[1], { type: "json" });
        if (!a) return fail("Not found.", 404);
        if (["new", "shortlisted", "interview", "hired", "rejected"].includes(body.status)) a.status = body.status;
        if (body.notes !== undefined) a.notes = clean(body.notes, 1000);
        await s2.setJSON(a.id, a); return json(a);
      }

      m = path.match(/^\/admin\/messages\/([\w-]+)$/);
      if (m && method === "DELETE") { await db("messages").delete(m[1]); return json({ ok: true }); }

      if (path === "/admin/courses" && method === "POST") {
        const c = body;
        if (!c.id || !c.title?.en || !c.track) return fail("Course needs an id, English title and track.");
        c.id = String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 60);
        await db("courses").setJSON(c.id, c);
        return json(c);
      }
      m = path.match(/^\/admin\/courses\/([\w-]+)$/);
      if (m && method === "DELETE") { await db("courses").setJSON(m[1], { id: m[1], deleted: true }); return json({ ok: true }); }
    }

    return fail("Not found.", 404);
  } catch (err) {
    console.error(err);
    return fail("Server error. Please try again.", 500);
  }
};

export const config = { path: "/api/*" };
