// Generates a branded cover picture (SVG, 1200×675) for every course.
// To use a real photo instead, put it in src/assets/images/ and set `image: "/assets/images/<file>.jpg"`
// on that course in src/assets/data/courses.js — the photo then replaces the generated cover everywhere.

const W = 1200, H = 675;
const BG = {
  cambridge: ["#6b1a28", "#240710"], english: ["#173d6e", "#071a2c"], islamic: ["#11594c", "#04201b"],
  languages: ["#1f4f8f", "#0a1a33"], tech: ["#40237a", "#0c1230"], business: ["#844016", "#2a1205"],
};
const SERIF = "Georgia,'Times New Roman',serif";
const ARABIC = "Amiri,'Noto Naskh Arabic','Geeza Pro','Traditional Arabic','Arial',sans-serif";
const SANS = "'Helvetica Neue',Arial,sans-serif";
const MONO = "'SF Mono',Menlo,Consolas,monospace";

const t = (x, y, s, txt, o = {}) => `<text x="${x}" y="${y}" font-size="${s}" font-family="${o.f || SERIF}" fill="${o.fill || "url(#gold)"}" ${o.anchor ? `text-anchor="${o.anchor}"` : ""} ${o.op ? `opacity="${o.op}"` : ""} ${o.w ? `font-weight="${o.w}"` : ""} ${o.style ? `font-style="${o.style}"` : ""}>${txt}</text>`;
const c = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill || "none"}" stroke="${o.stroke || "url(#gold)"}" stroke-width="${o.sw ?? 3}" ${o.op ? `opacity="${o.op}"` : ""}/>`;
const r = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 10}" fill="${o.fill || "none"}" stroke="${o.stroke || "none"}" stroke-width="${o.sw ?? 3}" ${o.op ? `opacity="${o.op}"` : ""}/>`;
const p = (d, o = {}) => `<path d="${d}" fill="${o.fill || "none"}" stroke="${o.stroke || "url(#gold)"}" stroke-width="${o.sw ?? 4}" stroke-linecap="round" stroke-linejoin="round" ${o.op ? `opacity="${o.op}"` : ""}/>`;
const soft = "rgba(255,248,230,.85)";

// bar chart helper
const bars = (x, y, vals, w = 46, gap = 22, max = 300) => vals.map((v, i) => r(x + i * (w + gap), y - v / 100 * max, w, v / 100 * max, { rx: 8, fill: i === vals.length - 1 ? "url(#gold)" : "rgba(231,207,143,.35)" })).join("");
const nodes = (pts, links) => links.map(([a, b]) => p(`M${pts[a][0]} ${pts[a][1]} L${pts[b][0]} ${pts[b][1]}`, { sw: 2.5, op: .6 })).join("") + pts.map(([x, y], i) => c(x, y, i % 3 ? 14 : 22, { fill: i % 3 ? "rgba(231,207,143,.25)" : "url(#gold)", sw: 2.5 })).join("");
const book = (cx, cy, s = 1) => p(`M${cx} ${cy - 90 * s} C${cx - 60 * s} ${cy - 120 * s} ${cx - 150 * s} ${cy - 115 * s} ${cx - 210 * s} ${cy - 95 * s} L${cx - 210 * s} ${cy + 110 * s} C${cx - 150 * s} ${cy + 90 * s} ${cx - 60 * s} ${cy + 95 * s} ${cx} ${cy + 125 * s} C${cx + 60 * s} ${cy + 95 * s} ${cx + 150 * s} ${cy + 90 * s} ${cx + 210 * s} ${cy + 110 * s} L${cx + 210 * s} ${cy - 95 * s} C${cx + 150 * s} ${cy - 115 * s} ${cx + 60 * s} ${cy - 120 * s} ${cx} ${cy - 90 * s} Z M${cx} ${cy - 90 * s} L${cx} ${cy + 125 * s}`, { sw: 5 });
const bubble = (x, y, w, h, txt, s = 40) => p(`M${x + 20} ${y} H${x + w - 20} Q${x + w} ${y} ${x + w} ${y + 20} V${y + h - 20} Q${x + w} ${y + h} ${x + w - 20} ${y + h} H${x + 70} L${x + 30} ${y + h + 40} L${x + 40} ${y + h} H${x + 20} Q${x} ${y + h} ${x} ${y + h - 20} V${y + 20} Q${x} ${y} ${x + 20} ${y} Z`, { sw: 4, fill: "rgba(255,255,255,.06)" }) + t(x + w / 2, y + h / 2 + s * .35, s, txt, { anchor: "middle", fill: soft });

const MOTIFS = {
  "o-level-mathematics": () => t(830, 330, 210, "π", { anchor: "middle", style: "italic" }) + t(640, 210, 70, "∑", { op: .7 }) + t(1010, 220, 64, "√x", { op: .7 }) + t(660, 520, 56, "x² + 2x", { op: .75, style: "italic" }) + t(990, 520, 64, "∫", { op: .7 }) + p("M640 590 A190 190 0 0 1 1020 590", { sw: 3, op: .6 }) + p("M830 590 L830 400", { sw: 2, op: .5 }),
  "o-level-sciences": () => c(840, 340, 34, { fill: "url(#gold)" }) + [0, 60, 120].map((a) => `<ellipse cx="840" cy="340" rx="210" ry="74" transform="rotate(${a} 840 340)" fill="none" stroke="url(#gold)" stroke-width="4"/>`).join("") + t(640, 560, 46, "H₂O", { fill: soft }) + t(960, 160, 46, "F = ma", { fill: soft, style: "italic" }),
  "o-level-english": () => t(830, 400, 300, "Aa", { anchor: "middle" }) + p("M640 500 C760 470 900 530 1040 490", { sw: 3, op: .7 }) + t(830, 570, 40, "Read · Write · Argue", { anchor: "middle", fill: soft, f: SANS }),
  "o-level-commerce": () => bars(650, 520, [35, 52, 46, 70, 92]) + t(660, 160, 72, "$ € £", { fill: soft }) + p("M650 520 H1020", { sw: 3 }),
  "o-level-computer-science": () => t(830, 360, 200, "&lt;/&gt;", { anchor: "middle", f: MONO, w: 700 }) + t(830, 470, 40, "01001000 01101001", { anchor: "middle", f: MONO, fill: soft, op: .8 }) + t(830, 530, 36, "if score &gt; 90: print(&quot;A*&quot;)", { anchor: "middle", f: MONO, fill: soft, op: .6 }),
  "o-level-national": () => t(840, 300, 120, "اسلامیات", { anchor: "middle", f: ARABIC }) + t(840, 450, 92, "اردو", { anchor: "middle", f: ARABIC, fill: soft }) + p("M1100 250 a60 60 0 1 1 -34 -107 a48 48 0 1 0 34 107z", { sw: 3, op: .7 }),
  "a-level-mathematics": () => t(830, 330, 150, "∫ eˣ dx", { anchor: "middle", style: "italic" }) + t(830, 450, 64, "dy/dx = 2x", { anchor: "middle", fill: soft, style: "italic" }) + p("M640 560 C740 560 780 420 860 420 S990 300 1040 250", { sw: 4 }) + p("M640 590 H1050 M660 600 V230", { sw: 2, op: .5 }),
  "a-level-sciences": () => Array.from({ length: 11 }, (_, i) => { const y = 140 + i * 38, x1 = 830 + Math.sin(i * .7) * 110, x2 = 830 - Math.sin(i * .7) * 110; return p(`M${x1} ${y} L${x2} ${y}`, { sw: 3, op: .55 }) + c(x1, y, 9, { fill: "url(#gold)", sw: 0 }) + c(x2, y, 9, { fill: soft, sw: 0 }); }).join("") + t(1000, 580, 40, "DNA", { fill: soft, f: SANS, w: 700 }),
  "a-level-commerce": () => p("M650 520 L740 450 L820 480 L900 360 L980 380 L1050 230", { sw: 6 }) + p("M1050 230 l-40 6 m40 -6 l-4 40", { sw: 6 }) + p("M650 560 H1060 M650 560 V200", { sw: 2, op: .5 }) + t(660, 190, 52, "A*", { fill: soft, w: 700, f: SANS }),
  "spoken-english": () => bubble(620, 150, 300, 130, "Hello!", 64) + bubble(800, 360, 340, 130, "How are you?", 46),
  "ielts-prep": () => t(830, 330, 170, "IELTS", { anchor: "middle", w: 700, f: SANS }) + t(830, 480, 110, "7+", { anchor: "middle", fill: soft }) + p("M640 560 H1020", { sw: 3, op: .6 }),
  "business-english": () => r(640, 220, 380, 250, { stroke: "url(#gold)", sw: 5, fill: "rgba(255,255,255,.05)" }) + p("M640 220 L830 360 L1020 220", { sw: 5 }) + t(830, 550, 44, "Dear Client,", { anchor: "middle", fill: soft, style: "italic" }),
  "public-speaking-debate": () => r(780, 150, 110, 200, { rx: 55, stroke: "url(#gold)", sw: 6, fill: "rgba(231,207,143,.15)" }) + p("M730 280 a105 105 0 0 0 210 0 M835 385 V480 M770 480 H900", { sw: 6 }) + p("M640 220 q-30 60 0 120 M1030 220 q30 60 0 120", { sw: 4, op: .6 }),
  "quran-tajweed": () => book(840, 370) + t(840, 220, 92, "اقْرَأْ", { anchor: "middle", f: ARABIC }) + p("M700 520 L840 600 L980 520", { sw: 5, op: .7 }),
  "hifz-programme": () => book(840, 400, .85) + t(840, 230, 88, "حِفْظ", { anchor: "middle", f: ARABIC }) + [[680, 170], [1000, 180], [720, 560], [970, 560]].map(([x, y]) => p(`M${x} ${y - 16} L${x + 5} ${y - 5} L${x + 16} ${y} L${x + 5} ${y + 5} L${x} ${y + 16} L${x - 5} ${y + 5} L${x - 16} ${y} L${x - 5} ${y - 5} Z`, { fill: "url(#gold)", sw: 0 })).join(""),
  "arabic-language": () => t(840, 360, 170, "أ ب ت", { anchor: "middle", f: ARABIC }) + t(840, 510, 70, "ث ج ح خ", { anchor: "middle", f: ARABIC, fill: soft, op: .85 }),
  "arabic-for-kids": () => [["أ", 700, 300, "#f4c95d"], ["ب", 840, 250, "#7fd1b9"], ["ت", 980, 320, "#f29e8e"]].map(([l, x, y, col]) => c(x, y, 80, { fill: col, sw: 0, op: .9 }) + t(x, y + 38, 110, l, { anchor: "middle", f: ARABIC, fill: "#1b1b1b" }) + p(`M${x} ${y + 80} q-12 60 10 150`, { sw: 2, stroke: soft, op: .6 })).join(""),
  "islamic-studies": () => p("M700 560 V420 Q700 300 840 240 Q980 300 980 420 V560 Z", { sw: 5, fill: "rgba(231,207,143,.08)" }) + p("M840 240 V170 M840 170 a16 16 0 1 0 12 -26", { sw: 4 }) + p("M640 560 V330 M1040 560 V330 M630 330 h20 M1030 330 h20", { sw: 4 }) + p("M620 560 H1060", { sw: 4 }) + p("M800 560 V480 Q840 440 880 480 V560", { sw: 4 }),
  "french-language": () => t(840, 330, 130, "Bonjour", { anchor: "middle", style: "italic" }) + t(840, 450, 56, "Merci · S'il vous plaît", { anchor: "middle", fill: soft }) + p("M800 600 L840 500 L880 600 M815 560 H865", { sw: 3, op: .6 }),
  "german-language": () => t(840, 330, 120, "Guten Tag", { anchor: "middle" }) + t(840, 450, 56, "Danke · Bitte · Hallo", { anchor: "middle", fill: soft }) + p("M680 540 H1000", { sw: 3, op: .5 }),
  "web-development": () => r(620, 160, 440, 330, { stroke: "url(#gold)", sw: 4, fill: "rgba(255,255,255,.05)" }) + p("M620 210 H1060", { sw: 3 }) + [650, 680, 710].map((x) => c(x, 185, 8, { fill: "url(#gold)", sw: 0 })).join("") + t(650, 270, 30, "&lt;section class=&quot;hero&quot;&gt;", { f: MONO, fill: soft }) + t(680, 320, 30, "&lt;h1&gt;Hello&lt;/h1&gt;", { f: MONO, fill: soft, op: .8 }) + t(650, 370, 30, "&lt;/section&gt;", { f: MONO, fill: soft }) + r(650, 400, 160, 50, { rx: 25, fill: "url(#gold)" }),
  "ai-tools": () => nodes([[700, 220], [700, 340], [700, 460], [840, 180], [840, 300], [840, 420], [840, 540], [980, 280], [980, 420]], [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 7], [4, 7], [4, 8], [5, 8], [6, 8], [0, 5], [2, 4]]),
  "python-data": () => t(640, 220, 46, "&gt;&gt;&gt; df.describe()", { f: MONO, fill: soft }) + Array.from({ length: 24 }, (_, i) => c(660 + (i * 37) % 380, 520 - ((i * 53) % 220) - i * 4, 8, { fill: i % 4 ? "rgba(231,207,143,.6)" : "url(#gold)", sw: 0 })).join("") + p("M650 560 L1040 300", { sw: 4 }),
  "excel-power-bi-sql": () => Array.from({ length: 5 }, (_, i) => p(`M640 ${180 + i * 60} H900`, { sw: 2, op: .4 })).join("") + Array.from({ length: 4 }, (_, i) => p(`M${640 + i * 86} 180 V420`, { sw: 2, op: .4 })).join("") + bars(930, 420, [40, 65, 90], 36, 14, 240) + t(640, 520, 44, "SELECT * FROM sales", { f: MONO, fill: soft }),
  "kids-coding-robotics": () => r(740, 220, 200, 170, { rx: 30, stroke: "url(#gold)", sw: 6, fill: "rgba(231,207,143,.12)" }) + c(800, 300, 22, { fill: "url(#gold)", sw: 0 }) + c(880, 300, 22, { fill: "url(#gold)", sw: 0 }) + p("M800 350 H880 M840 220 V170", { sw: 5 }) + c(840, 160, 12, { fill: "url(#gold)", sw: 0 }) + [["#f4c95d", 660], ["#7fd1b9", 770], ["#f29e8e", 880], ["#9ab8ff", 990]].map(([col, x]) => r(x, 450, 90, 60, { rx: 10, fill: col, op: .9 })).join(""),
  "freelancing": () => c(840, 330, 170) + p("M670 330 H1010 M840 160 C760 240 760 420 840 500 M840 160 C920 240 920 420 840 500", { sw: 3, op: .7 }) + r(740, 470, 200, 110, { rx: 10, stroke: "url(#gold)", sw: 4, fill: "#0b1b16" }) + p("M710 580 H970", { sw: 6 }),
  "digital-marketing": () => [190, 140, 90, 40].map((rr, i) => c(840, 340, rr, { sw: 4, op: .5 + i * .15 })).join("") + c(840, 340, 18, { fill: "url(#gold)", sw: 0 }) + p("M1060 140 L860 330 M1060 140 l-60 6 m60 -6 l-6 60", { sw: 5 }),
  "graphic-design": () => p("M660 520 C700 260 980 520 1020 220", { sw: 5 }) + [[660, 520], [1020, 220]].map(([x, y]) => r(x - 14, y - 14, 28, 28, { rx: 4, fill: "url(#gold)" })).join("") + p("M660 520 L760 330 M1020 220 L920 400", { sw: 2, op: .6 }) + ["#f4c95d", "#7fd1b9", "#f29e8e", "#9ab8ff"].map((col, i) => c(700 + i * 90, 160, 30, { fill: col, sw: 0 })).join(""),
  "ai-for-business-owners": () => nodes([[690, 250], [810, 190], [930, 250], [690, 400], [810, 340], [930, 400]], [[0, 1], [1, 2], [0, 4], [2, 4], [3, 4], [4, 5], [1, 4]]) + bars(700, 590, [30, 48, 70, 95], 40, 24, 140),
  "project-management": () => [[660, 200, 220], [760, 270, 240], [880, 340, 160], [700, 410, 280], [940, 480, 120]].map(([x, y, w], i) => r(x, y, w, 40, { rx: 20, fill: i % 2 ? "rgba(231,207,143,.35)" : "url(#gold)" })).join("") + p("M640 170 V560 M640 560 H1080", { sw: 2, op: .5 }) + p("M1000 160 l20 20 l40 -40", { sw: 6 }),
};
const TRACK_MOTIF = { cambridge: MOTIFS["o-level-mathematics"], english: MOTIFS["spoken-english"], islamic: MOTIFS["quran-tajweed"], languages: MOTIFS["french-language"], tech: MOTIFS["web-development"], business: MOTIFS["freelancing"] };

export function coverSVG(course) {
  const [a, b] = BG[course.track] || BG.cambridge;
  const motif = (MOTIFS[course.id] || TRACK_MOTIF[course.track] || (() => ""))();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7bd"/><stop offset=".5" stop-color="#d4b06a"/><stop offset="1" stop-color="#a7843f"/></linearGradient>
<radialGradient id="glow" cx=".7" cy=".45" r=".55"><stop offset="0" stop-color="#e8d3a0" stop-opacity=".28"/><stop offset="1" stop-color="#e8d3a0" stop-opacity="0"/></radialGradient>
<pattern id="pt" width="96" height="96" patternUnits="userSpaceOnUse"><g fill="none" stroke="#e8d3a0" stroke-width="1" opacity=".09"><rect x="27" y="27" width="42" height="42"/><rect x="27" y="27" width="42" height="42" transform="rotate(45 48 48)"/><circle cx="48" cy="48" r="11"/></g></pattern>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#pt)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
<g fill="none" stroke="url(#gold)" opacity=".35"><circle cx="840" cy="340" r="300" stroke-width="1.5"/><circle cx="840" cy="340" r="285" stroke-width=".8" stroke-dasharray="3 9"/></g>
${motif}
</svg>`;
}
