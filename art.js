// ============ Grafik: Figuren, Requisiten, Hintergründe ============
const INK = '#191e3f';                // ein Dunkelblau für alle Konturen
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rr = (x, y, w, h, r = 8) => { const p = new Path2D(); r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
const el = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
const pl = (...a) => { const p = new Path2D(); p.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath(); return p; };
const pa = s => new Path2D(s);
// Comic-Look wie bei den Figuren: erst gemeinsame dicke Kontur, dann Flächen
function toon(c, parts, lw = 3.2) {
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 1.4;
  for (const p of parts) if (!p[2]) c.stroke(p[0]);
  for (const p of parts) { c.fillStyle = p[1]; c.fill(p[0]); }
}
const dot = (c, x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); };   // schnell, ohne Path2D
const ln = (c, col, w, ...a) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.stroke(); };
const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
const rg = (c, x, y, r, ...st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };

// ---------- Requisiten: gerenderte Sprites (SPR) oder einmalig gezeichnet und dann nur noch kopiert ----------
let RS = 1.5;                       // Pixel je Welteinheit
const IMG = {}; let SPR = {};       // SPR[name] = [bild, x, y, w, h, breite, höhe, ankerX, ankerY]
const VERSION = new URL(document.currentScript.src).search;      // Versionsnummer aus index.html, damit alte und neue Dateien nie gemischt werden
const loadImg = (k, src) => IMG[k] ? Promise.resolve() : new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(Error('Bild fehlt: ' + src)); i.src = src + VERSION; });
const loadSet = s => PROPSETS[s] ? loadImg('p_' + s, `fig/p_${s}.webp`).then(() => { for (const n in PROPSETS[s]) SPR[n] = ['p_' + s, ...PROPSETS[s][n]]; }) : Promise.resolve();
const PROP = {}, propCache = new Map();
const def = (n, w, h, ox, oy, fn, flat) => PROP[n] = { w, h, ox, oy, fn, flat };   // ox/oy: Ankerpunkt
// Gezeichnete Teile bekommen automatisch Volumen: Licht von oben links, je Farbfläche gewölbt
function volumen(cv) {
  const w = cv.width, h = cv.height; if (w * h > 900000 || w < 4 || h < 4) return; const c = cv.getContext('2d'), im = c.getImageData(0, 0, w, h), d = im.data, n = w * h, m = new Float32Array(n), a = new Float32Array(n), r = Math.max(2, Math.round(4.2 * RS));
  for (let i = 0; i < n; i++) m[i] = d[i * 4 + 3] > 120 && d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] > 130 ? 1 : 0;
  const blur = (s, o, step, len, cnt) => { for (let q = 0; q < cnt; q++) { const b = step === 1 ? q * w : q; let sum = 0; for (let i = -r; i <= r; i++) sum += s[b + clamp(i, 0, len - 1) * step]; for (let i = 0; i < len; i++) { o[b + i * step] = sum / (2 * r + 1); sum += s[b + Math.min(len - 1, i + r + 1) * step] - s[b + Math.max(0, i - r) * step]; } } };
  blur(m, a, 1, w, h); blur(a, m, w, h, w); blur(m, a, 1, w, h); blur(a, m, w, h, w);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x, k = i * 4; if (d[k + 3] < 40 || d[k] + d[k + 1] + d[k + 2] < 110) continue; const l = ((m[i + 2] - m[i - 2]) * .6 + (m[i + 2 * w] - m[i - 2 * w]) * .85) * r * 1.6; const f = l > .5 ? 1 : l > .16 ? .5 : l < -.5 ? -1 : l < -.16 ? -.5 : 0; if (f > 0) { d[k] += (255 - d[k]) * .30 * f; d[k + 1] += (250 - d[k + 1]) * .28 * f; d[k + 2] += (225 - d[k + 2]) * .22 * f; } else if (f < 0) { d[k] *= 1 + .34 * f; d[k + 1] *= 1 + .32 * f; d[k + 2] *= 1 + .20 * f; } }
  c.putImageData(im, 0, 0);
}
function prop(n, v = 0) {
  const k = n + v; let q = propCache.get(k); if (q) return q;
  const s = SPR[k] || (SPR[n + '0'] && !PROP[n]?.eigen ? SPR[k] || SPR[n + v % 3] || SPR[n + '0'] : null);
  if (s) q = { im: IMG[s[0]], s, p: { w: s[5], h: s[6], ox: s[7], oy: s[8] } };
  else { const p = PROP[n]; if (!p) throw Error('Requisite fehlt: ' + k); const cv = mk(p.w * RS, p.h * RS), c = cv.getContext('2d', { willReadFrequently: true }); c.scale(RS, RS); c.translate(p.ox, p.oy); p.fn(c, v, RNG(v * 97 + 13)); if (!p.flat) volumen(cv); q = { cv, p }; }
  propCache.set(k, q); return q;
}
const blit = (c, q, x, y) => { const p = q.p; q.im ? c.drawImage(q.im, q.s[1], q.s[2], q.s[3], q.s[4], x - p.ox, y - p.oy, p.w, p.h) : c.drawImage(q.cv, x - p.ox, y - p.oy, p.w, p.h); };
function put(c, n, x, y, v = 0, s = 1, f = 1, rot = 0) {
  const q = prop(n, v); if (s === 1 && f === 1 && !rot) { blit(c, q, x, y); return; }
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * f, s); blit(c, q, 0, 0); c.restore();
}
const glowC = {};
function glow(c, x, y, r, col, a = 1) {
  let g = glowC[col]; if (!g) { g = glowC[col] = mk(128, 128); const q = g.getContext('2d'); const [R, G, B] = hex(col); q.fillStyle = rg(q, 64, 64, 64, `rgba(${R},${G},${B},1)`, `rgba(${R},${G},${B},.42)`, `rgba(${R},${G},${B},.12)`, `rgba(${R},${G},${B},0)`); q.fillRect(0, 0, 128, 128); }
  const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * a; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = ga;
}

// ---------- Matti & Piet ----------
const CS = .556;                    // Sprite-Pixel → Welteinheiten
const OUTFITS = [
  { id: 'none', n: 'Alltag', cost: 0 }, { id: 'pirate', n: 'Pirat', cost: 360 },
  { id: 'knight', n: 'Ritter', cost: 500 }, { id: 'hero', n: 'Superheld', cost: 720 }, { id: 'ninja', n: 'Ninja', cost: 1080 }, { id: 'batman', n: 'Batman', cost: 1080 }
];
const SPEZ = [   // Extras aus dem Kleiderschrank, zusätzlich zu Turbo-Sprint und Croc-Wurf; nach Preis sortiert
  { id: 'gleit', n: 'Gleitschirm', t: 'Springen halten und sanft gleiten', cost: 180 }, { id: 'drei', n: 'Dreifachsprung', t: 'Dreimal springen drücken: der dritte geht richtig hoch', cost: 220 },
  { id: 'stampf', n: 'Donnerstampfer', t: 'In der Luft ▼ drücken: rums, und alles ringsum fliegt!', cost: 290 }, { id: 'magnet', n: 'Sternenmagnet', t: 'Sterne fliegen dir zu', cost: 330 },
  { id: 'schild', n: 'Schutzblase', t: 'Fängt einen Treffer ab und lädt sich wieder auf', cost: 430 }
];
// Beinfarben: a Hose, ad Hose hinten, h Hose Licht, b Bein, bd Bein hinten
const LEG = {
  matti: { a: '#3a5f98', ad: '#27426c', h: '#5b86c4', b: '#ffb86c', bd: '#d98848', wa: 30, wb: 17, short: 1 }, piet: { a: '#48454f', ad: '#302e38', h: '#6b6878', b: '#48454f', bd: '#302e38', wa: 27, wb: 23, short: 0 }
};
const figKey = w => w.includes('_') ? w : w + '_' + ((Save.d.hat[w] && IMG['f_' + w + '_' + Save.d.hat[w]]) ? Save.d.hat[w] : 'none');
const bogen = (w, o) => (o === 'batman' ? 'matti' : w) + '_' + o;      // Batman: beide teilen sich die Bilder, Piet wird ohnehin kleiner gezeichnet
const brettV = w => w === 'piet' && Save.d.hat[w] !== 'batman' ? 1 : 0; // Brettfarbe
const loadFig = (w, o = Save.d.hat[w] || 'none') => loadImg(`f_${w}_${o}`, `fig/${bogen(w, o)}.webp`);
const fr = (who, n) => ATLAS[figKey(who)][n];
function spr(c, who, n, x = 0, y = 0) { const k = figKey(who), f = ATLAS[k][n]; if (!f) return; const s = f[6]; c.drawImage(IMG['f_' + k], f[0], f[1], f[2], f[3], x - f[4] * s, y - f[5] * s, f[2] * s, f[3] * s); }
// ---------- Beine, Umhänge und Bänder im Pixelraster der Figuren ----------
const PX = 2.4;                      // so viele Sprite-Pixel ist ein Kunst-Pixel groß
const HAUT = ['#ffd9a0', '#ffb86c', '#e2914e', '#b5652f'], dunkler = (h, k = .72) => mix(h, '#0c0c1c', 1 - k);
const beinC = new Map();
function beinBild(who, dx, dy, len, far) { // dx/dy: Hüfte → Knöchel. Ergebnis wird je Haltung einmal gerechnet und gemerkt
  dx = Math.round(dx / 1.6) * 1.6; dy = Math.round(dy / 1.6) * 1.6; const key = `${who}|${dx.toFixed(0)}|${dy.toFixed(0)}|${len}|${far ? 1 : 0}`; let q = beinC.get(key); if (q) return q;
  const B = LEG[who.split('_')[0]], pn = [B.h, B.a, B.ad, dunkler(B.ad, .7)], F = a => far ? a.map(h => dunkler(h, .78)) : a, H = F(pn), S = far ? ['#e89a55', '#d98848', '#b5652f', '#8a4a22'] : HAUT, W = F(['#ffffff', '#e8ecf4', '#b4bed0', '#8a94aa']);
  const d = Math.min(Math.hypot(dx, dy), len * 2 - .5), an = Math.atan2(dy, dx), k = Math.acos(clamp(d / (2 * len), -1, 1)), kx = Math.cos(an - k) * len, ky = Math.sin(an - k) * len, ex = Math.cos(an) * d, ey = Math.sin(an) * d, ux = kx / len, uy = ky / len, vx = (ex - kx) / len, vy = (ey - ky) / len;
  const M = 30, x0 = Math.min(0, kx, ex) - M, y0 = Math.min(0, ky, ey) - M, bw = Math.ceil((Math.max(0, kx, ex) + M - x0) / PX), bh = Math.ceil((Math.max(0, ky, ey) + M - y0) / PX), cv = mk(bw, bh), c = cv.getContext('2d', { willReadFrequently: true }); c.scale(1 / PX, 1 / PX); c.translate(-x0, -y0);
  // Punkt auf einem Knochen: s = Anteil, o = seitlicher Abstand nach vorn
  const T = (s, o) => [ux * len * s + uy * o, uy * len * s - ux * o], U = (s, o) => [kx + vx * len * s + vy * o, ky + vy * len * s - vx * o], A = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); }, O = (col, x, y, r) => { c.fillStyle = col; dot(c, x, y, r); };
  if (B.short) {
    A(S[1], U(-.12, -10.5), U(-.12, 10.5), U(.3, 9.6), U(.62, 8), U(1.02, 6.6), U(1.02, -6.6), U(.62, -9.6), U(.3, -11)); O(S[1], kx, ky, 10.6); A(S[2], U(-.1, -11), U(-.1, -5), U(.35, -4.6), U(1.02, -2.4), U(1.02, -7), U(.6, -10), U(.3, -12)); A(S[0], U(.02, 4), U(.02, 9.5), U(.5, 7.6), U(.5, 4)); A(S[2], U(.9, -8), U(.9, 8), U(1.04, 8), U(1.04, -8)); A(W[1], U(.95, -7.6), U(.95, 7.6), U(1.1, 7.6), U(1.1, -7.6));
    O(H[1], 0, 0, 15); A(H[1], T(0, -15), T(0, 15), T(.5, 15.4), T(.93, 16.6), T(.93, -16.6), T(.5, -15.6)); A(H[2], T(-.1, -15), T(-.1, -6), T(.45, -5), T(.93, -8), T(.93, -17), T(.5, -16)); A(H[0], T(.1, 9), T(.1, 14), T(.8, 15.4), T(.8, 10.6)); A(H[2], T(.8, -17), T(.8, 17), T(.95, 17), T(.95, -17)); A(H[3], T(.86, -17), T(.86, 17), T(.95, 17), T(.95, -17)); A(H[3], T(.28, -4), T(.30, 5), T(.35, 5), T(.33, -4)); A(H[2], T(.35, -3.4), T(.35, 4.4), T(.66, 4.8), T(.66, -3));
  } else {
    A(S[2], U(.8, -6), U(.8, 6), U(1.05, 6), U(1.05, -6)); A(H[1], U(-.1, -13), U(-.1, 12.6), U(.35, 11.6), U(.7, 11), U(.93, 12.4), U(.93, -12), U(.7, -11.6), U(.35, -12.6)); O(H[1], kx, ky, 12.8); A(H[2], U(0, -13), U(0, -4), U(.5, -3.4), U(.93, -4), U(.93, -12.6), U(.5, -12.6)); A(H[0], U(.12, 6), U(.12, 11), U(.62, 10), U(.62, 6.4)); A(H[3], U(.80, -12.6), U(.76, 3), U(.80, 11.6), U(.85, 12), U(.82, 3), U(.86, -12.8)); A(H[2], U(.86, -12), U(.86, 12.6), U(.94, 12.6), U(.94, -12.4));
    O(H[1], 0, 0, 13.6); A(H[1], T(0, -13.6), T(0, 13.6), T(.5, 13), T(1, 12.6), T(1, -12.6), T(.5, -13)); A(H[2], T(-.1, -14), T(-.1, -5), T(.5, -4), T(1.02, -5), T(1.02, -13), T(.5, -13.4)); A(H[0], T(.12, 7), T(.12, 12), T(.86, 11.4), T(.86, 7)); A(H[3], T(.94, -11), T(.98, 0), T(1.03, 0), T(1, -12)); A(H[3], T(.8, -11), T(.86, -2), T(.9, -2), T(.86, -12));
  }
  // auf wenige Farben und harte Kanten bringen, dann Tuschekante
  const im = c.getImageData(0, 0, bw, bh), D = im.data, pal = [...H, ...S, ...W].map(hex), out = c.createImageData(bw, bh), Q = out.data, on = (x, y) => x >= 0 && y >= 0 && x < bw && y < bh && D[(y * bw + x) * 4 + 3] > 127;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = (y * bw + x) * 4; if (on(x, y)) { let b = 0, m = 1e9; for (let n = 0; n < pal.length; n++) { const p = pal[n], e = (p[0] - D[i]) ** 2 + (p[1] - D[i + 1]) ** 2 + (p[2] - D[i + 2]) ** 2; if (e < m) { m = e; b = n; } } Q[i] = pal[b][0]; Q[i + 1] = pal[b][1]; Q[i + 2] = pal[b][2]; Q[i + 3] = 255; } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) || on(x - 2, y) || on(x + 2, y) || on(x, y - 2) || on(x, y + 2) || on(x - 1, y - 1) || on(x + 1, y - 1) || on(x - 1, y + 1) || on(x + 1, y + 1)) { Q[i] = 12; Q[i + 1] = 12; Q[i + 2] = 18; Q[i + 3] = 255; } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(out, 0, 0); const g3 = mk(bw * 3, bh * 3), z = g3.getContext('2d'); z.imageSmoothingEnabled = false; z.drawImage(cv, 0, 0, bw * 3, bh * 3);
  q = { cv: g3, x: x0, y: y0, w: bw * PX, h: bh * PX, ex, ey }; beinC.set(key, q); if (beinC.size > 500) beinC.delete(beinC.keys().next().value); return q;
}
function leg(c, who, hx, hy, ax, ay, rot, far, len = 42, noShoe) {
  const k0 = figKey(who), q = beinBild(k0, ax - hx, ay - hy, len, far), ex = hx + q.ex, ey = hy + q.ey; c.drawImage(q.cv, hx + q.x, hy + q.y, q.w, q.h);
  const f = ATLAS[k0].shoe; c.save(); c.translate(ex, ey); c.rotate(rot); if (noShoe) toon(c, [[el(6, 5, 15, 9), '#fff']], 3); else { c.drawImage(IMG['f_' + k0], f[0], f[1], f[2], f[3], -f[2] * .33, 17 - f[3], f[2], f[3]); if (far) { c.globalAlpha *= .22; c.fillStyle = '#0b1030'; c.fill(el(6, 4, 22, 12)); } } c.restore();
}
const runLeg = p => { // Fußbahn eines Laufzyklus
  p -= Math.floor(p); if (p < .38) { const u = p / .38; return [lerp(46, -46, u), 0, lerp(-.25, .5, u * u)]; }
  const u = (p - .38) / .62, e = ease(u); return [lerp(-46, 46, e), -Math.sin(Math.PI * Math.pow(u, .75)) * 50, lerp(1.15, -.35, Math.pow(u, .8))];
};
const walkLeg = p => { p -= Math.floor(p); if (p < .55) { const u = p / .55; return [lerp(30, -30, u), 0, lerp(-.2, .35, u * u)]; } const u = (p - .55) / .45; return [lerp(-30, 30, ease(u)), -Math.sin(Math.PI * u) * 16, lerp(.6, -.25, u)]; };
const UP = { matti: ['u_run0', 'u_run0', 'u_run1', 'u_run2', 'u_run3', 'u_run3', 'u_run2', 'u_run1'], piet: ['u_run0', 'u_run2', 'u_run1', 'u_run3', 'u_run3', 'u_run3', 'u_run1', 'u_run2'] };
// Oberkörper-Sprite + berechnete Beine. feet: Funktion(nah) → [x, y, Drehung] relativ zum Boden
function rig(c, who, up, hipH, len, foot, o = {}) {
  const f = fr(who, up), hx = f[7], hy = f[8], ox = o.x || 0, oy = -hipH - hy + (o.bob || 0), H = [ox + hx, oy + hy];
  const a = foot(0), b = foot(1);
   leg(c, who, H[0] - 5, H[1], H[0] + b[0], b[1] - 16, b[2], 1, len);
  leg(c, who, H[0] + 3, H[1], H[0] + a[0], a[1] - 16, a[2], 0, len, o.noShoe);
  if (o.lean) { c.save(); c.translate(H[0], H[1]); c.rotate(o.lean); c.translate(-H[0], -H[1]); }
  spr(c, who, up, ox, oy);
  if (o.lean) c.restore();
}
// Hand an der Lenkstange, wenn sich der Oberkörper um le zurücklehnt (in Welteinheiten)
const KITE_LE = -.62, KITE_P = [-14, -92];   // so weit ist das gezeichnete Drachenbild schon geneigt; Drehpunkt
const kiteHand = (who, le) => {
  const A = ATLAS[figKey(who)]; if (A.hand) { const c = Math.cos(le - KITE_LE), s = Math.sin(le - KITE_LE), x = A.hand[0] - KITE_P[0], y = A.hand[1] - KITE_P[1]; return [(KITE_P[0] + x * c - y * s) * CS, (KITE_P[1] + x * s + y * c) * CS]; }
  const f = A.u_run1, x = f[2] - f[4] - 10 - f[7], y = f[3] * .8 - f[5] - f[8], c = Math.cos(le), s = Math.sin(le); return [(f[7] + x * c - y * s) * CS, (-104 + x * s + y * c) * CS];
};
// Kostüme: jede Haltung ist ein fertig gezeichnetes Bild
const GEHEN = ['walk1', 'run5', 'walk2', 'run1'];
function kostuem(c, who, p, h, t) {
  const T = ATLAS[figKey(who)], S = (n, y = 0) => spr(c, who, n, 0, y), dreh = (x, y, a) => { c.translate(x, y); c.rotate(a); c.translate(-x, -y); }, u = h - Math.floor(h);
  switch (p.an) {
    case 'run': S('run' + Math.floor(u * 8)); break;
    case 'walk': S(T.walk4 ? 'walk' + (1 + Math.floor(u * 4)) : GEHEN[Math.floor(u * 4)]); break;
    case 'dash': if (T.turbo) { dreh(0, -90, .08); S(u < .5 ? 'turbo' : 'run3', -4); break; } dreh(0, -90, .16); S('run3', -6); break;
    case 'throw': S('dash'); break;
    case 'up': S('up'); break;
    case 'top': case 'win': S(T.luft ? 'luft' : 'salto'); break;
    case 'salto': S('salto'); break;
    case 'down': case 'land': case 'duck': case 'slide': case 'hurt': case 'ko': S(p.an); break;
    case 'ride': S('ride', Math.sin(h * TAU * 2) * 3); break;
    case 'kite': dreh(KITE_P[0], KITE_P[1], (p.lean ?? KITE_LE) - KITE_LE + Math.sin(t * 4.4) * .02); S('kite'); break;
    case 'board': case 'skate': c.rotate(.085); c.scale(1, 1 - (p.k || 0) * .06 + Math.sin(t * 9) * .008); S('skate'); break;
    case 'surf': S('surf', Math.sin(t * 5) * 1.6); break;
    default: { const br = Math.sin(t * 2.6) * .012; c.scale(1 - br * .6, 1 + br); S(t % 3.4 < .14 ? 'idle3' : 'idle'); }
  }
}
function drawHero(c, who, p) {
  c.save(); c.translate(p.x, p.y);
  if (p.tilt) c.rotate(p.tilt);
  if (p.rot) { c.translate(0, -52); c.rotate(p.rot); c.translate(0, 52); }
  c.scale((p.f || 1) * CS * (p.sx || 1), CS * (p.sy || 1)); if (p.a !== undefined) c.globalAlpha = p.a;
  const h = p.ph || 0, o = { noShoe: p.noShoe }, t = p.t || 0;
  if (ATLAS[figKey(who)].run0) { kostuem(c, who, p, h, t); c.restore(); return; }
  switch (p.an) {
    case 'run': { const i = Math.floor((h - Math.floor(h)) * 8), b = -Math.abs(Math.sin(h * TAU)) * 9; rig(c, who, UP[who][i], 100, 45, n => { const q = runLeg(h + n * .5); return [q[0] + 6, q[1], q[2]]; }, { ...o, bob: b, lean: Math.sin(h * TAU) * .025 }); break; }
    case 'walk': rig(c, who, 'u_walk0', 90, 38, n => walkLeg(h + n * .5), { ...o, bob: -Math.abs(Math.sin(h * TAU)) * 3, lean: Math.sin(h * TAU) * .03 }); break;
    case 'dash': rig(c, who, 'u_run0', 96, 45, n => n ? [-58, -26, 1] : [52, -34, -.4], { ...o, lean: .12 }); break;
    case 'up': spr(c, who, 'jump2', 0, -14); break;
    case 'top': case 'salto': spr(c, who, 'jump3', 0, -14); break;
    case 'down': spr(c, who, 'jump4', 0, -10); break;
    case 'land': spr(c, who, 'jump0', 0, 0); break;
    case 'duck': spr(c, who, 'duck1', 0, 0); break;
    case 'slide': spr(c, who, 'fall2', 0, 0); break;
    case 'hurt': spr(c, who, 'fall1', 0, 0); break;
    case 'ko': spr(c, who, 'fall4', 0, 0); break;
    case 'win': spr(c, who, 'jump3', 0, -14); break;
    case 'board': { // Skateboard/Surfbrett: k = Kniebeuge 0..1
      const k = p.k || 0; rig(c, who, k > .5 ? 'u_run1' : (Math.sin(t * 2.2) > .6 ? 'u_run2' : 'u_run0'), 84 - k * 26, 44, n => n ? [40, 0, 0] : [-34, 0, 0], { ...o, lean: .06 + k * .12, bob: Math.sin(t * 9) * 1.5, x: 14 }); break; }
    case 'ride': rig(c, who, 'u_run1', 26, 34, n => n ? [30, 34, .1] : [26, 40, .15], { ...o, lean: -.12, bob: Math.sin(h * TAU * 2) * 3 }); break;
    case 'kite': { const s = Math.sin(t * 4.4) * 7; rig(c, who, 'u_run1', 104, 42, n => n ? [26 + s, -12, -.35] : [52 - s, -30, -.6], { ...o, lean: p.lean ?? -.6 }); break; }
    case 'skate': { c.rotate(.085); c.scale(1, 1 - (p.k || 0) * .06 + Math.sin(t * 9) * .008); spr(c, who, 'skate', 0, 0); break; }
    case 'surf': { c.translate(0, Math.sin(t * 5) * 1.6); spr(c, who, 'surf', 0, 0); break; }
    case 'throw': rig(c, who, 'u_run3', 98, 45, n => n ? [-40, 0, .2] : [34, 0, 0], { ...o, lean: .1 }); break;
    default: { const br = Math.sin(t * 2.6) * .012; c.scale(1 - br * .6, 1 + br); spr(c, who, (t % 3.4) < .14 ? 'idle3' : 'idle0', 0, 0); }
  }
  c.restore();
}
// Kickflip und 360: eigene Bilderfolge je Figur und Kostüm; solange sie noch lädt, bewegen sich Figur und Brett getrennt
const loadTrick = (w, o = Save.d.hat[w] || 'none') => { const k = `tr_${w}_${o}`; for (const i in IMG) if (i.startsWith(`tr_${w}_`) && i !== k && i !== k + '_g') delete IMG[i]; return Promise.all([loadImg(k, `fig/tricks_${bogen(w, o)}.webp`), loadImg(k + '_g', `fig/grind_${bogen(w, o)}.webp`)]); };
// Grinds auf der Stange und der Nosegrab in der Luft: je zwei Bilder, i = Nummer des Bildes in GRIND
const GRINDS = { g50: 1, nose: 3, smith: 5, grab: 7 };
function grindBild(c, who, i) { const fk = figKey(who), im = IMG[`tr_${fk}_g`], T = GRIND[fk]; if (!im || !T) return false; const s = T[0], q = T[i]; c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * s, -q[5] * s, q[2] * s, q[3] * s); return true; }
// Batman hat eigene Bilder samt Rollbrett: anschieben, rollen, Hocke, Ollie, landen
function brettBild(c, who, o) {
  if (!ATLAS[figKey(who)].sk0) return false; if (o.an === 'hurt') { c.save(); c.translate(0, 3); c.scale(CS, CS); spr(c, who, 'brett', 0, 0); c.restore(); drawHero(c, who, { ...o, x: 0, y: -17, tilt: 0, rot: 0 }); return true; } const v = (o.cvy || 0) * 900, n = o.an === 'salto' ? 2 : o.lu ? (v < -260 ? 3 : v < 160 ? 4 : 5) : o.du ? 2 : o.la ? 6 : (o.t % 3.2) < .36 ? 0 : (o.t % 1.6) < .8 ? 1 : 7;
  c.save(); c.translate(0, 3); if (o.an === 'salto') { c.translate(0, -58); c.rotate(o.rot || 0); c.translate(0, 58); } c.scale(CS, CS * (1 + (o.sq || 0))); if (o.a !== undefined) c.globalAlpha *= o.a; spr(c, who, 'sk' + n, 0, 0); c.restore(); return true;
}
function trickBild(c, who, tr, t) {
  const fk = figKey(who), im = IMG['tr_' + fk], v = brettV(who), u = sat(tr.u);
  if (tr.a === 'grab') { if (u > .08 && u < .93 && grindBild(c, who, GRINDS.grab + (u > .26 && u < .78 ? 1 : 0))) return; if (brettBild(c, who, { an: 'board', du: 1, t })) return; put(c, 'board', 0, -4, v); drawHero(c, who, { x: 0, y: -17, f: 1, t, an: 'skate', k: .8 }); return; }
  if (im && TRICK[fk]) { const T = TRICK[fk][tr.a], s = T[0], n = T.length - 1, q = T[1 + Math.min(n - 1, Math.floor(u * n))]; c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * s, 3 - q[5] * s, q[2] * s, q[3] * s); return; }
  if (tr.a === 'dreh') { const k = Math.cos(ease(u) * TAU); c.scale(Math.abs(k) < .28 ? .28 * (Math.sign(k) || 1) : k, 1); put(c, 'board', 0, -4, v); drawHero(c, who, { x: 0, y: -17, f: 1, t, an: 'skate', k: .7 }); return; }
  const w = sat((u - .18) / .6), hoch = Math.sin(w * Math.PI) * 16; c.save(); c.translate(0, -12); c.scale(1, Math.cos(w * TAU) || .01); put(c, 'board', 0, 8, v); c.restore(); drawHero(c, who, { x: 0, y: -17 - hoch + (hoch > 5 ? 10 : 0), f: 1, t, an: hoch > 5 ? 'up' : 'skate', k: .8 });
}
let hatT = 0;

// ---------- Sammelsachen ----------
def('sp_stark', 72, 76, 36, 38, c => { toon(c, [[pa('M0 -32 C10 -25 20 -23 29 -23 C30 2 22 22 0 33 C-22 22 -30 2 -29 -23 C-20 -23 -10 -25 0 -32Z'), '#ffb01f'], [pa('M0 -23 C8 -18 14 -16 21 -16 C21 2 16 16 0 24 C-16 16 -21 2 -21 -16 C-14 -16 -8 -18 0 -23Z'), '#a04ae0']], 3.4); c.fillStyle = '#fff6b0'; c.fill(starPath(15, 7, 5, 0, -1)); });
const starPath = (r, r2 = r * .52, n = 5, x = 0, y = 0) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r2 : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };
def('star', 44, 44, 22, 22, c => { toon(c, [[starPath(15, 8.4), '#ffc928']], 3); c.fillStyle = '#fff3a0'; c.fill(starPath(8, 4.4, 5, -1, -1)); });
def('heart', 60, 56, 30, 28, c => { toon(c, [[pa('M0 18 C-30 -2 -18 -20 0 -8 C18 -20 30 -2 0 18Z'), '#ff4560']], 3.4); c.fillStyle = '#ffb3c0'; c.fill(el(-8, -6, 4.5, 3, -.6)); });
// Sonnenkristalle: v = Farbindex
const GEM = [['#7fe83a', '#d8ffa0', '#0a8a36'], ['#ff2f3c', '#ffb4b8', '#98000f'], ['#2cbcff', '#c0f6ff', '#0a5ad8'], ['#ffc928', '#fff0a8', '#d98200'], ['#9a5cff', '#e4d2ff', '#5a1ec8'], ['#ff6ac8', '#ffd6f0', '#b81a86']];
def('gem', 90, 110, 45, 55, (c, v) => { const [a, b, d] = GEM[v]; toon(c, [[pl(0, -42, 26, -14, 18, 34, 0, 44, -18, 34, -26, -14), a]], 4); c.fillStyle = b; c.fill(pl(0, -42, -26, -14, -6, -12)); c.fillStyle = d; c.fill(pl(26, -14, 18, 34, 0, 44, 8, -10)); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(pl(-14, -8, -8, -8, -8, 22, -12, 24)); });
def('tee', 64, 60, 32, 34, c => { toon(c, [[el(0, 16, 26, 6), '#fff'], [pa('M-18 -8 H18 C18 8 10 14 0 14 C-10 14 -18 8 -18 -8Z'), '#fff'], [pa('M17 -4 C30 -6 28 10 14 8 L15 4 C21 4 21 0 17 1Z'), '#fff']], 3); c.fillStyle = '#b8562a'; c.fill(el(0, -8, 16, 4)); c.fillStyle = '#ffe9c8'; c.fill(el(-4, -8, 5, 2)); c.fillStyle = '#d63b55'; c.fill(el(-3, 3, 4)); c.fillStyle = '#2f9e58'; c.fill(el(3, 5, 4, 2, -.5)); });
def('senf', 64, 64, 32, 34, c => { toon(c, [[rr(-15, -12, 30, 32, 8), '#f2b61c'], [rr(-17, -20, 34, 10, 4), '#d8342c'], [rr(-11, -3, 22, 14, 3), '#fff3d0', 1]], 3); c.fillStyle = '#d8342c'; c.fill(starPath(6, 3, 5, 0, 4)); });
def('muschel', 64, 60, 32, 32, c => { toon(c, [[pa('M0 18 L-10 20 L-8 14 C-28 2 -22 -20 0 -22 C22 -20 28 2 8 14 L10 20Z'), '#ffb7a1']], 3); for (const a of [-16, -8, 0, 8, 16]) ln(c, '#e2775f', 2, 0, 14, a, -15 + Math.abs(a) * .5); });
def('echse', 70, 56, 35, 28, c => { toon(c, [[pa('M-26 12 C-30 -4 -14 -2 -10 -4 C0 -14 10 -12 14 -12 C28 -16 30 -2 18 0 C10 4 4 6 -4 6 C-16 6 -14 12 -26 12Z'), '#3fbf6a'], [el(0, 9, 4, 3), '#3fbf6a'], [el(10, 5, 4, 3), '#3fbf6a']], 3); c.fillStyle = INK; c.fill(el(20, -8, 2.2)); c.fillStyle = '#ffe14a'; for (const [x, y] of [[-6, 0], [2, -5], [9, -6]]) c.fill(el(x, y, 2)); });
def('blitz', 60, 64, 30, 32, c => { toon(c, [[pl(6, -26, -18, 4, -3, 4, -8, 26, 18, -6, 3, -6), '#ffe14a']], 3.4); c.fillStyle = '#fffbd0'; c.fill(pl(4, -20, -10, 1, -4, 1)); });
const ITEMS = { ost: 'tee', dus: 'senf', atl: 'muschel', lan: 'echse', tha: 'mango', boss: 'blitz' };

// ---------- Gegenstände in der Spielwelt ----------
def('crate', 72, 72, 36, 66, c => { toon(c, [[rr(-28, -56, 56, 56, 5), '#c98544']], 3.4); c.fillStyle = '#e3a55f'; c.fill(rr(-24, -52, 48, 10, 2)); c.fill(rr(-24, -14, 48, 10, 2)); ln(c, '#8a5526', 5, -18, -38, 18, -18); ln(c, '#8a5526', 2.4, -25, -41, 25, -41); ln(c, '#8a5526', 2.4, -25, -15, 25, -15); c.fillStyle = '#ffd98a'; c.fill(starPath(9, 4.6, 5, 0, -28)); });
def('flag', 70, 130, 18, 124, (c, v) => { toon(c, [[rr(-4, -112, 8, 112, 4), '#e8edf6'], [el(0, -114, 7), '#ffc928'], [rr(-14, -8, 28, 10, 4), '#1d2b4f']], 3); });
def('sign', 120, 110, 60, 104, (c, v) => { toon(c, [[rr(-5, -60, 10, 62, 3), '#8a5a30'], [pa('M-48 -96 H30 L50 -76 L30 -56 H-48Z'), '#ffc928']], 3.2); ln(c, INK, 7, -26, -76, 14, -76); ln(c, INK, 7, 4, -87, 16, -76, 4, -65); });
def('sheepbody', 110, 84, 55, 66, c => { const w = '#fffaf0'; toon(c, [[el(-26, -30, 16), w], [el(-14, -42, 17), w], [el(6, -45, 17), w], [el(24, -36, 16), w], [el(26, -22, 14), w], [el(8, -16, 16), w], [el(-14, -16, 16), w], [el(0, -30, 24, 18), w]], 3.4); c.fillStyle = '#e4dccb'; c.fill(el(-10, -10, 18, 6)); c.fill(el(12, -10, 16, 6)); ln(c, '#d8cfbc', 2.4, -20, -36, -14, -40, -10, -35); ln(c, '#d8cfbc', 2.4, 0, -36, 6, -41, 11, -36); });
def('cone', 50, 60, 25, 56, c => { toon(c, [[pl(-6, -48, 6, -48, 14, -6, -14, -6), '#ff7a28'], [rr(-19, -8, 38, 9, 3), '#ff7a28']], 3); c.fillStyle = '#fff'; c.fill(pl(-9, -34, 9, -34, 11, -22, -11, -22)); });
def('barrier', 100, 74, 50, 68, c => { toon(c, [[rr(-38, -56, 9, 58, 3), '#d9dfea'], [rr(29, -56, 9, 58, 3), '#d9dfea'], [rr(-44, -54, 88, 22, 5), '#fff']], 3); c.save(); c.clip(rr(-44, -54, 88, 22, 5)); c.fillStyle = '#e0303a'; for (let i = -3; i < 4; i++) c.fill(pl(i * 28 - 6, -30, i * 28 + 8, -30, i * 28 + 20, -56, i * 28 + 6, -56)); c.restore(); });
def('stachel', 130, 150, 65, 138, (c, v) => { // gefährlicher Kaktus: dunkel, böser Blick, lange rote Stacheln
  const a = '#2f8a4c', d = '#1f6638', zack = (x, y, w, l = 17) => { const X = x + Math.cos(w) * l, Y = y + Math.sin(w) * l, q = 4.6, nx = -Math.sin(w) * q, ny = Math.cos(w) * q; toon(c, [[pl(x + nx, y + ny, X, Y, x - nx, y - ny), '#fff1d6']], 2.2); c.fillStyle = '#ff2f3c'; const m = .42; c.fill(pl(x + Math.cos(w) * l * m + nx * .58, y + Math.sin(w) * l * m + ny * .58, X, Y, x + Math.cos(w) * l * m - nx * .58, y + Math.sin(w) * l * m - ny * .58)); };
  for (const y of [-88, -66, -22]) { zack(-19, y, Math.PI + .25); zack(19, y, -.25); } for (const w of [-2.3, -1.57, -.84]) zack(Math.cos(w) * 19, -92 + Math.sin(w) * 20, w); for (const y of [-74, -56]) { zack(-47, y, Math.PI + .15, 14); zack(47, y - 10, -.15, 14); } zack(-39, -84, -1.7, 14); zack(39, -95, -1.4, 14);
  toon(c, [[pa('M-14 -30 H-34 C-44 -30 -48 -36 -48 -44 V-74 A9 9 0 0 1 -30 -74 V-48 H-14Z'), a], [pa('M14 -40 H34 C44 -40 48 -46 48 -54 V-85 A9 9 0 0 0 30 -85 V-58 H14Z'), a], [pa('M-21 2 V-90 A21 21 0 0 1 21 -90 V2Z'), a]], 2.8);
  ln(c, d, 2.6, -11, -20, -11, -4); ln(c, d, 2.6, 0, -26, 0, -4); ln(c, d, 2.6, 11, -20, 11, -4); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(rr(-16, -96, 6, 46, 3));
  c.fillStyle = '#fff'; c.fill(el(-8, -74, 6.4, 7)); c.fill(el(9, -74, 6.4, 7)); c.fillStyle = INK; c.fill(el(-6.5, -72, 2.8, 3.4)); c.fill(el(7.5, -72, 2.8, 3.4)); ln(c, INK, 4, -17, -85, -2, -78); ln(c, INK, 4, 18, -85, 3, -78); c.fillStyle = INK; c.fill(pa('M-12 -50 C-6 -60 8 -60 14 -50 C8 -46 -6 -46 -12 -50Z')); c.fillStyle = '#fff'; c.fill(pl(-7, -55.500, -3, -55.500, -5, -51)); c.fill(pl(5, -55.500, 9, -55.500, 7, -51)); });
// Campingplatz am Atlantik
def('camp', 270, 190, 135, 176, (c, v) => {
  const rad = x => { toon(c, [[el(x, -15, 17), '#2b2f45']], 2.8); c.fillStyle = '#d9dfea'; dot(c, x, -15, 8.500); c.fillStyle = '#7b849c'; dot(c, x, -15, 3); }, glas = (x, y, w, h) => { toon(c, [[rr(x, y, w, h, 6), '#8fdcff']], 2.4); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(pl(x + 5, y + h - 4, x + w * .45, y + 4, x + w * .65, y + 4, x + 13, y + h - 4)); };
  if (v % 2) { // Campervan
    toon(c, [[rr(-74, -148, 120, 9, 4), '#ffc928'], [rr(-56, -141, 7, 10, 1), '#8a94aa'], [rr(22, -141, 7, 10, 1), '#8a94aa']], 2.6); toon(c, [[pa('M-104 -22 V-116 C-104 -128 -98 -133 -86 -133 H52 C66 -133 74 -128 81 -116 L98 -78 C106 -74 109 -68 109 -58 V-22 C109 -16 106 -14 100 -14 H-96 C-102 -14 -104 -16 -104 -22Z'), '#fff6e0']], 2.8);
    c.save(); c.clip(pa('M-104 -22 V-116 C-104 -128 -98 -133 -86 -133 H52 C66 -133 74 -128 81 -116 L98 -78 C106 -74 109 -68 109 -58 V-22 C109 -16 106 -14 100 -14 H-96 C-102 -14 -104 -16 -104 -22Z')); c.fillStyle = '#ff7a4a'; c.fill(pa('M-110 -10 V-60 C-60 -72 -10 -50 40 -62 C70 -68 90 -64 116 -56 V-10Z')); c.fillStyle = '#ffc928'; c.fill(pa('M-110 -56 C-60 -68 -10 -46 40 -58 C70 -64 90 -60 116 -52 V-62 C90 -70 70 -74 40 -68 C-10 -56 -60 -78 -110 -66Z')); c.restore();
    glas(-92, -118, 48, 32); glas(-36, -118, 48, 32); toon(c, [[pa('M24 -118 H56 C62 -118 66 -114 69 -108 L82 -80 H24Z'), '#8fdcff']], 2.4); ln(c, INK, 2.4, 18, -122, 18, -20); ln(c, INK, 2.4, -40, -78, -40, -20); toon(c, [[el(103, -46, 6, 8), '#fff3a0'], [rr(94, -26, 20, 9, 4), '#d9dfea']], 2.4); rad(-64); rad(66); }
  else { // Wohnwagen
    toon(c, [[pa('M88 -24 L128 -16 L128 -8 L88 -12Z'), '#7b849c'], [rr(118, -16, 7, 18, 2), '#5b6480'], [rr(-30, -140, 44, 9, 4), '#d9dfea']], 2.6); toon(c, [[pa('M-104 -20 V-88 C-104 -118 -86 -133 -58 -133 H66 C88 -133 100 -118 102 -92 L106 -30 C106 -20 102 -14 94 -14 H-96 C-102 -14 -104 -16 -104 -20Z'), '#fdfdf8']], 2.8);
    c.save(); c.clip(pa('M-104 -20 V-88 C-104 -118 -86 -133 -58 -133 H66 C88 -133 100 -118 102 -92 L106 -30 C106 -20 102 -14 94 -14 H-96 C-102 -14 -104 -16 -104 -20Z')); c.fillStyle = '#35b6c4'; c.fillRect(-110, -52, 230, 42); c.fillStyle = '#ff5a5f'; c.fillRect(-110, -60, 230, 8); c.restore();
    toon(c, [[rr(26, -108, 38, 90, 6), '#fff6e0']], 2.4); glas(32, -101, 26, 28); c.fillStyle = INK; dot(c, 58, -58, 2.6); glas(-86, -108, 86, 38); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff5a5f'; c.fill(pa(`M${-92 + i * 16.4} -116 h16.4 v12 a8.200 8.200 0 0 1 -16.4 0Z`)); } c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(rr(-92, -117, 98.400, 4, 1)); rad(-34); } });
def('iglu', 190, 120, 95, 108, (c, v) => { const [a, b, d] = [['#ffb01f', '#ff7a28', '#c9541a'], ['#4fc27a', '#2f9e6a', '#1d6e4a'], ['#5aa8ff', '#2f6fd0', '#1f4c98']][v % 3]; ln(c, INK, 3, -72, -4, -90, 2); ln(c, INK, 3, 72, -4, 90, 2);
  toon(c, [[pa('M-76 0 C-74 -62 -38 -92 0 -92 C38 -92 74 -62 76 0Z'), a]], 2.8); c.fillStyle = b; c.fill(pa('M-76 0 C-74 -62 -38 -92 0 -92 C-34 -76 -46 -40 -46 0Z')); c.fill(pa('M76 0 C74 -62 38 -92 0 -92 C34 -76 46 -40 46 0Z')); toon(c, [[pa('M-26 0 C-26 -36 -14 -54 0 -54 C14 -54 26 -36 26 0Z'), d]], 2.4); c.fillStyle = a; c.fill(pa('M26 0 C26 -36 14 -54 0 -54 C8 -38 10 -18 8 0Z')); ln(c, INK, 2.2, 0, -54, 8, 0); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.stroke(pa('M-32 -72 C-20 -82 -8 -85 4 -85')); });
def('sbrett', 70, 140, 35, 122, (c, v) => { const [a, b] = [['#ff5a5f', '#fff'], ['#35b6c4', '#ffe14a'], ['#ffc928', '#ff7a28']][v % 3], P = pa('M-17 0 C-24 -40 -20 -88 2 -112 C22 -86 24 -40 15 0Z'); toon(c, [[P, a]], 2.8); c.save(); c.clip(P); c.fillStyle = b; c.fill(pa('M-30 -34 L30 -58 V-38 L-30 -14Z')); c.fill(pa('M-30 -52 L30 -76 V-70 L-30 -46Z')); c.restore(); ln(c, 'rgba(18,20,31,.5)', 2, 1, -106, -1, 0); toon(c, [[pa('M-32 6 C-26 -8 -14 -6 -8 -10 C0 -14 10 -10 16 -6 C26 -6 30 0 32 6Z'), '#f0d49a']], 2.4); });
def('buoy', 100, 150, 50, 122, (c, v) => { // Seezeichen: runder Schwimmkörper, Gittermast, Lampe
  const [a, b] = v % 2 ? ['#1f9a5a', '#157a45'] : ['#e8323c', '#bb2430'], m = v % 2 ? pl(-13, -86, 13, -86, 0, -106) : rr(-11, -106, 22, 20, 3);
  for (const [w, k] of [[9.5, INK], [4.6, '#dfe5f0']]) { ln(c, k, w, -19, -20, -7, -78); ln(c, k, w, 19, -20, 7, -78); } for (const [w, k] of [[7, INK], [3, '#dfe5f0']]) { ln(c, k, w, -16, -34, 11, -58); ln(c, k, w, 16, -34, -11, -58); }
  toon(c, [[rr(-12, -88, 24, 12, 4), '#f4f6fb'], [m, a], [pa('M-38 -16 C-38 -26 38 -26 38 -16 L31 14 C20 22 -20 22 -31 14Z'), a]], 3.4); c.fillStyle = '#fff'; c.fill(pa('M-35.500 -7 C-14 0 14 0 35.500 -7 L33 4 C14 11 -14 11 -33 4Z')); c.fillStyle = b; c.fill(pa('M-31 9 C-12 16 12 16 31 9 L29.500 13 C18 20 -18 20 -29.500 13Z')); ln(c, INK, 3, -36, -17, 36, -17); });
def('boot', 170, 170, 85, 140, (c, v) => { // kleine Schiffe: Segeljolle und Fischerboot
  if (v % 2) { ln(c, INK, 7, -34, -34, -34, -84); ln(c, '#a87848', 3.4, -34, -34, -34, -84); toon(c, [[pl(-34, -84, -12, -77, -34, -69), '#ffc928'], [rr(-14, -62, 44, 40, 5), '#fff'], [rr(-20, -70, 56, 11, 4), '#e8323c'], [pa('M-66 -32 L-52 -26 H36 L70 -40 C66 -14 56 4 44 10 H-48 C-60 4 -66 -14 -66 -32Z'), '#2f6fd0']], 3.6); win(c, -6, -52, 13, 14, '#9fe0ff'); win(c, 12, -52, 13, 14, '#9fe0ff'); ln(c, '#fff', 4.4, -60, -17, 61, -21); }
  else { ln(c, INK, 8, 0, -20, 0, -126); ln(c, '#a87848', 4, 0, -20, 0, -126); toon(c, [[pa('M6 -122 C34 -92 52 -62 56 -36 H6Z'), '#fff'], [pa('M-6 -108 C-24 -84 -40 -60 -46 -38 H-6Z'), '#ffc928'], [pl(0, -134, 20, -128, 0, -121), '#e8323c'], [pa('M-60 -26 H64 C60 -8 50 6 40 10 H-40 C-52 4 -58 -10 -60 -26Z'), '#e8323c']], 3.6); c.fillStyle = '#ff8f6a'; c.fill(pa('M11 -104 C24 -88 33 -74 39 -60 H11Z')); ln(c, '#fff', 4.4, -54, -14, 57, -14); } });
def('parasol', 150, 130, 75, 122, (c, v) => { const col = ['#ff5a5f', '#2f9be0', '#ffb01f'][v % 3]; toon(c, [[rr(-4, -88, 8, 90, 3), '#f0f2f7'], [pa('M-62 -72 C-56 -128 56 -128 62 -72 C46 -82 34 -82 22 -72 C12 -82 -12 -82 -22 -72 C-34 -82 -46 -82 -62 -72Z'), col], [el(0, -114, 5), '#fff']], 3.4); c.fillStyle = '#fff'; c.fill(pa('M-22 -72 C-24 -96 -10 -112 0 -113 C10 -112 24 -96 22 -72 C12 -82 -12 -82 -22 -72Z')); });
def('markise', 150, 60, 75, 18, (c, v) => { const col = ['#e0303a', '#1f8a70', '#2f5fd0'][v % 3]; toon(c, [[pa('M-62 -10 H62 L68 20 C58 32 48 32 45 20 C36 32 26 32 22 20 C14 32 4 32 0 20 C-8 32 -18 32 -22 20 C-30 32 -40 32 -45 20 C-50 32 -62 32 -68 20Z'), '#fff']], 3.4); c.fillStyle = col; for (const x of [-68, -22, 22]) c.fill(pa(`M${x * .92} -8 H${x * .92 + 21} L${x + 23} 20 C${x + 15} 31 ${x + 6} 31 ${x} 20Z`)); });
def('board', 100, 34, 50, 26, (c, v) => { toon(c, [[pa('M-44 -18 C-38 -10 -34 -10 -28 -10 H28 C34 -10 38 -10 44 -18 L46 -14 C40 -4 34 -4 28 -4 H-28 C-34 -4 -40 -4 -46 -14Z'), v ? '#2f9be0' : '#ffc928'], [el(-24, 0, 6), '#fff'], [el(24, 0, 6), '#fff']], 2.8); });
def('surf', 150, 34, 75, 18, (c, v) => { toon(c, [[pa('M-62 -4 C-40 -12 40 -14 66 -16 C50 2 -30 8 -62 -4Z'), v ? '#3fd0c9' : '#ffc928']], 3.2); ln(c, '#fff', 3, -46, -4, 40, -8); toon(c, [[pl(-50, 0, -36, 1, -52, 12), '#ff5a5f']], 2.4); });
def('kite', 150, 130, 75, 65, (c, v) => { const q = [['#ff4d5e', '#ffc928', '#2f9be0', '#37c47a'], ['#2f9be0', '#fff', '#ff7a28', '#ffc928']][v]; toon(c, [[pl(0, -52, 52, -4, 0, 52, -52, -4), q[0]]], 3.6); c.fillStyle = q[1]; c.fill(pl(0, -52, 52, -4, 0, -4)); c.fillStyle = q[2]; c.fill(pl(0, -4, 52, -4, 0, 52)); c.fillStyle = q[3]; c.fill(pl(-52, -4, 0, -4, 0, 52)); ln(c, INK, 2.4, 0, -52, 0, 52); ln(c, INK, 2.4, -52, -4, 52, -4); c.fillStyle = '#fff'; c.fill(el(-13, -14, 7, 9)); c.fill(el(13, -14, 7, 9)); c.fillStyle = INK; c.fill(el(-11, -12, 3.4)); c.fill(el(15, -12, 3.4)); ln(c, INK, 3.4, -9, 8, 0, 14, 9, 8); });
def('croc', 40, 28, 20, 14, c => { const f = ATLAS.piet_none.shoe; c.drawImage(IMG.f_piet_none, f[0], f[1], f[2], f[3], -17, -10, 34, 34 * f[3] / f[2]); });
def('rock', 60, 60, 30, 30, c => { toon(c, [[pl(-20, -8, -6, -21, 14, -18, 22, 0, 14, 18, -8, 20, -22, 8), '#3a2430']], 3.4); ln(c, '#ff8a2a', 4, -12, -4, -2, 2, 4, -8); ln(c, '#ffd23e', 2, -2, 2, 6, 12); });
def('geyserhole', 130, 40, 65, 22, (c, v) => { toon(c, [[pa('M-50 14 C-44 -14 -30 -12 -20 -12 H20 C30 -12 44 -14 50 14Z'), v ? '#4a86b8' : '#4a2f38']], 3.4); c.fillStyle = v ? '#12385e' : '#ff7a28'; c.fill(el(0, -10, 24, 6)); });
def('dove', 60, 50, 30, 42, c => { toon(c, [[pa('M-22 -16 C-14 -30 4 -28 10 -30 C16 -42 28 -34 22 -26 C20 -8 4 -4 -8 -6 L-24 -8Z'), '#8b93b5']], 2.8); c.fillStyle = '#5fbf9a'; c.fill(el(16, -25, 5, 4)); c.fillStyle = INK; c.fill(el(20, -31, 2)); toon(c, [[pl(24, -31, 31, -28, 24, -27), '#ffb01f']], 1.8); ln(c, '#ff7a6b', 3, -2, -5, -2, 1); ln(c, '#ff7a6b', 3, 6, -5, 6, 1); });

// ---------- Kulisse: Ostfriesland ----------
const bricks = (c, x, y, w, h, a, b, r) => { c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b; for (let j = 0; j * 8 < h; j++) for (let i = -1; i * 18 < w; i++) if (r() < .55) { const X = x + i * 18 + (j % 2) * 9, x0 = Math.max(x, X + 1), x1 = Math.min(x + w, X + 17); if (x1 > x0) c.fillRect(x0, y + j * 8 + 1, x1 - x0, Math.min(6, h - j * 8 - 1)); } };
const win = (c, x, y, w, h, lit = '#ffe9a8', fr = '#fff') => { toon(c, [[rr(x, y, w, h, 2), fr]], 2); c.fillStyle = lit; const g = 2.6; c.fillRect(x + g, y + g, w / 2 - g * 1.4, h / 2 - g * 1.4); c.fillRect(x + w / 2 + g * .5, y + g, w / 2 - g * 1.4, h / 2 - g * 1.4); c.fillRect(x + g, y + h / 2 + g * .5, w / 2 - g * 1.4, h / 2 - g * 1.4); c.fillRect(x + w / 2 + g * .5, y + h / 2 + g * .5, w / 2 - g * 1.4, h / 2 - g * 1.4); };
def('millbody', 260, 420, 130, 410, (c, v, r) => {
  toon(c, [[pl(-52, -150, 52, -150, 84, 0, -84, 0), '#a8462f'], [pl(-34, -310, 34, -310, 56, -150, -56, -150), '#5b4334'], [rr(-86, -162, 172, 14, 5), '#f2f4f7'], [pa('M-44 -306 C-44 -362 44 -362 44 -306Z'), '#8a5a3a']], 4);
  c.save(); c.clip(pl(-52, -150, 52, -150, 84, 0, -84, 0)); bricks(c, -84, -148, 168, 148, '#a8462f', '#bd573b', r); c.fillStyle = 'rgba(20,10,30,.22)'; c.fillRect(20, -150, 80, 150); c.restore();
  c.save(); c.clip(pl(-34, -310, 34, -310, 56, -150, -56, -150)); c.fillStyle = '#6d5140'; for (let i = 0; i < 20; i++) c.fillRect(-60, -310 + i * 9, 120, 3); c.fillStyle = 'rgba(20,10,30,.25)'; c.fillRect(12, -310, 60, 160); c.restore();
  for (let i = -5; i < 6; i++) ln(c, '#f2f4f7', 3, i * 16, -162, i * 16, -184); ln(c, '#f2f4f7', 4, -86, -184, 86, -184); win(c, -12, -236, 24, 30); win(c, -56, -110, 28, 36); win(c, 28, -110, 28, 36); toon(c, [[pa('M-18 0 V-56 a18 16 0 0 1 36 0 V0Z'), '#1f7a5c']], 3); ln(c, '#fff', 3, 0, -66, 0, -4); toon(c, [[el(0, -322, 9), '#d9dfea']], 3);
});
def('wing', 60, 240, 30, 236, c => { toon(c, [[rr(-4, -226, 8, 226, 3), '#8a5a3a'], [rr(2, -222, 24, 180, 3), '#f6ead2']], 3); for (let i = 0; i < 9; i++) ln(c, '#c9a878', 2, 3, -214 + i * 20, 25, -214 + i * 20); });
def('hof', 520, 260, 260, 252, (c, v, r) => { toon(c, [[rr(-210, -96, 420, 98, 2), '#a8462f'], [pl(-228, -92, -150, -214, 170, -214, 232, -92), '#c4552f'], [rr(-130, -240, 26, 40, 2), '#8c3a28']], 4); bricks(c, -207, -92, 414, 92, '#a8462f', '#bf5a3d', r); c.save(); c.clip(pl(-228, -92, -150, -214, 170, -214, 232, -92)); c.fillStyle = '#d96a3e'; for (let j = 0; j < 10; j++) for (let i = 0; i < 34; i++) c.fill(el(-226 + i * 14 + (j % 2) * 7, -208 + j * 13, 5.6, 4.4)); c.fillStyle = 'rgba(30,10,30,.18)'; c.fillRect(-230, -110, 470, 20); c.restore(); for (const x of [-180, -130, 40]) win(c, x, -72, 32, 42); toon(c, [[pa('M-64 0 V-60 a36 24 0 0 1 72 0 V0Z'), '#1f7a5c']], 3); ln(c, '#fff', 3, -28, -82, -28, 0); ln(c, '#fff', 3, -60, -4, -30, -56); ln(c, '#fff', 3, 4, -4, -26, -56); toon(c, [[rr(110, -62, 60, 62, 3), '#1f7a5c']], 3); });
def('fence', 130, 60, 65, 54, c => { toon(c, [[rr(-60, -40, 120, 9, 3), '#e9dcc2'], [rr(-60, -20, 120, 9, 3), '#e9dcc2'], [rr(-48, -50, 11, 52, 3), '#e9dcc2'], [rr(38, -50, 11, 52, 3), '#e9dcc2']], 3); });
def('reed', 90, 130, 45, 124, (c, v, r) => { for (let i = 0; i < 11; i++) { const x = -34 + i * 7 + r() * 5, h = 60 + r() * 54, s = (r() - .5) * 26; ln(c, i % 2 ? '#6f8f3e' : '#8aa84c', 4, x, 0, x + s * .4, -h * .6, x + s, -h); if (i % 3 === 0) { c.save(); c.translate(x + s, -h); toon(c, [[rr(-4, -14, 8, 26, 4), '#7a4a26']], 2); c.restore(); } } });
def('pilsum', 170, 420, 85, 412, c => { // gelb-rot geringelter Leuchtturm
  const R = '#e0382e', Y = '#ffc928'; toon(c, [[pl(-40, -286, 40, -286, 54, 0, -54, 0), Y], [rr(-52, -300, 104, 14, 4), '#1d2b4f'], [rr(-28, -350, 56, 50, 4), '#fff6c8'], [pa('M-38 -348 C-30 -384 30 -384 38 -348Z'), R], [rr(-3, -404, 6, 28, 2), '#1d2b4f']], 4);
  c.save(); c.clip(pl(-40, -286, 40, -286, 54, 0, -54, 0)); c.fillStyle = R; for (const y of [-286, -172, -58]) c.fillRect(-60, y, 120, 57); c.fillStyle = 'rgba(20,10,40,.2)'; c.fillRect(14, -290, 60, 300); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-44, -290, 12, 300); c.restore(); ln(c, '#1d2b4f', 4, -9, -350, -9, -302); ln(c, '#1d2b4f', 4, 10, -350, 10, -302); toon(c, [[pa('M-15 0 V-44 a15 15 0 0 1 30 0 V0Z'), '#1d2b4f']], 3); win(c, -9, -148, 18, 24); win(c, -9, -232, 18, 24);
});
def('kutter', 330, 260, 165, 226, c => { ln(c, INK, 9, 10, -60, 10, -210); ln(c, '#a87848', 5, 10, -60, 10, -210); ln(c, INK, 7, 10, -190, -120, -110); ln(c, '#a87848', 4, 10, -190, -120, -110); ln(c, INK, 7, 10, -190, 130, -120); ln(c, '#a87848', 4, 10, -190, 130, -120); ln(c, 'rgba(18,20,31,.6)', 2, -120, -110, -110, -30); ln(c, 'rgba(18,20,31,.6)', 2, 130, -120, 120, -30); toon(c, [[rr(30, -110, 66, 62, 6), '#fff'], [rr(24, -118, 78, 12, 4), '#e0303a'], [pa('M-140 -58 L-116 -50 H96 L142 -76 C134 -30 120 4 96 14 H-104 C-128 0 -138 -30 -140 -58Z'), '#1f8a70']], 4); ln(c, '#fff', 5, -132, -34, 128, -40); c.fillStyle = '#e0303a'; c.fill(pa('M-124 -8 C-118 6 -112 12 -104 14 H96 C108 10 114 4 120 -8Z')); win(c, 40, -98, 20, 22, '#9fe0ff'); win(c, 68, -98, 20, 22, '#9fe0ff'); c.fillStyle = 'rgba(210,230,240,.35)'; c.fill(pl(-120, -110, -80, -86, -92, -34, -124, -40)); });
def('seal', 110, 60, 55, 50, c => { toon(c, [[pa('M-46 -4 L-40 -14 C-20 -26 -6 -34 14 -44 C34 -52 42 -34 32 -26 C26 -12 20 0 0 0 H-30Z'), '#8d97ad'], [pa('M4 -4 L16 -2 L10 6Z'), '#77819a']], 3); c.fillStyle = INK; c.fill(el(26, -38, 3)); c.fill(el(36, -34, 3, 2.4)); });

// ---------- Kulisse: Düsseldorf ----------
const NEON = ['#ff5fa8', '#ffd23e', '#4fe3e0', '#ff8a3c', '#8f8bff'];
const HF = [['#e8b04a', '#c98f2e'], ['#d96a5a', '#b54a40'], ['#6fae9a', '#4f8a78'], ['#8d9bd0', '#6a78b0'], ['#e7d9bf', '#c4b596'], ['#c97aa0', '#a5587e']];
def('haus', 210, 420, 105, 412, (c, v, r) => { // Altstadthaus mit Giebel, Wände im Abendlicht
  const [a, d] = HF[v % HF.length], h = 250 + (v * 37 % 4) * 28, g = v % 3; const roof = g === 0 ? pl(-84, -h, 0, -h - 92, 84, -h) : g === 1 ? pa(`M-84 ${-h} V${-h - 22} H-58 V${-h - 48} H-32 V${-h - 74} H32 V${-h - 48} H58 V${-h - 22} H84 V${-h}Z`) : pa(`M-84 ${-h} C-70 ${-h - 30} -40 ${-h - 30} -34 ${-h - 66} C-20 ${-h - 96} 20 ${-h - 96} 34 ${-h - 66} C40 ${-h - 30} 70 ${-h - 30} 84 ${-h}Z`);
  toon(c, [[rr(-80, -h, 160, h, 1), a], [roof, g === 0 ? '#8a3a3e' : a]], 4); c.fillStyle = d; c.fillRect(40, -h, 40, h); c.fillStyle = 'rgba(40,16,60,.25)'; c.fillRect(-80, -h, 160, 8); toon(c, [[el(0, -h - 34, 11), '#ffe29a']], 2.4);
  for (let y = -h + 28; y < -110; y += 62) for (const x of [-62, -14, 34]) win(c, x, y, 28, 38, r() < .72 ? '#ffd977' : '#37406e'); toon(c, [[rr(-66, -92, 62, 66, 3), '#ffe29a'], [rr(14, -88, 40, 88, 3), '#4a2f3c']], 3); ln(c, INK, 3, -35, -92, -35, -28); c.fillStyle = '#ffd977'; c.fillRect(20, -80, 28, 24);
});
def('laterne', 90, 210, 45, 204, c => { toon(c, [[rr(-4, -160, 8, 160, 3), '#27304f'], [rr(-12, -12, 24, 12, 3), '#27304f'], [pl(-14, -162, 14, -162, 19, -192, -19, -192), '#ffe9a0'], [pl(-22, -190, 22, -190, 0, -204), '#27304f']], 3); });
def('baum', 200, 260, 100, 252, (c, v, r) => { const q = [['#3e9a5a', '#5cb86a', '#2b7a4c'], ['#5a4a90', '#7a63b8', '#43366f'], ['#c96a4a', '#e88a58', '#a34e3a']][v % 3]; toon(c, [[rr(-9, -110, 18, 112, 5), '#7a5238'], [el(-40, -140, 40, 36), q[0]], [el(38, -146, 42, 38), q[0]], [el(0, -188, 50, 46), q[0]], [el(0, -132, 44, 34), q[0]]], 4); c.fillStyle = q[2]; c.fill(el(-30, -120, 34, 14)); c.fill(el(34, -122, 32, 14)); c.fillStyle = q[1]; for (let i = 0; i < 16; i++) c.fill(el(-50 + r() * 100, -216 + r() * 76, 7 + r() * 8, 5 + r() * 4)); });
def('rheinturm', 170, 640, 85, 632, c => { toon(c, [[pa('M-9 -480 H9 L20 0 H-20Z'), '#cfd6e6'], [pa('M-60 -500 C-54 -470 -26 -458 -16 -452 H16 C26 -458 54 -470 60 -500Z'), '#dfe5f2'], [rr(-64, -520, 128, 22, 8), '#aeb8d0'], [rr(-34, -546, 68, 28, 6), '#dfe5f2'], [rr(-5, -626, 10, 82, 3), '#e0303a']], 4); c.fillStyle = 'rgba(50,40,90,.28)'; c.fill(pa('M2 -480 H9 L20 0 H4Z')); c.fillStyle = '#ffe29a'; for (let i = 0; i < 9; i++) c.fillRect(-56 + i * 13, -515, 9, 10); c.fillStyle = '#4fe3e0'; for (let i = 0; i < 14; i++) c.fill(el(0, -440 + i * 24, 3.4)); });
def('gehry', 420, 340, 210, 332, (c, v, r) => { // schiefe, tanzende Türme
  const A = [['#f4f6fb', '#c9d2e4'], ['#b9c4d8', '#8d9ab6'], ['#b8593f', '#8f4031']]; const T = [pa('M-190 0 C-200 -90 -170 -150 -186 -226 L-120 -250 C-104 -170 -124 -90 -108 0Z'), pa('M-100 0 C-80 -100 -110 -190 -76 -290 L-4 -306 C-22 -210 10 -120 -10 0Z'), pa('M0 0 C24 -80 -4 -150 14 -240 L92 -226 C78 -150 108 -80 92 0Z'), pa('M100 0 C96 -70 124 -120 108 -196 L176 -210 C190 -130 170 -70 186 0Z')];
  toon(c, T.map((p, i) => [p, A[(i + v) % 3][0]]), 4); T.forEach((p, i) => { c.save(); c.clip(p); c.fillStyle = A[(i + v) % 3][1]; c.fillRect([-140, -44, 60, 150][i], -320, 80, 330); for (let y = -270; y < -10; y += 40) for (let k = 0; k < 3; k++) { const x = [-184, -92, 8, 108][i] + k * 26 + Math.sin(y * .03 + i) * 8; c.fillStyle = INK; c.fillRect(x - 2, y - 2, 18, 24); c.fillStyle = r() < .7 ? '#ffd977' : '#3d4a86'; c.fillRect(x, y, 14, 20); } c.restore(); });
});
def('bank', 130, 66, 65, 60, c => { toon(c, [[rr(-46, -30, 9, 32, 2), '#27304f'], [rr(37, -30, 9, 32, 2), '#27304f'], [rr(-56, -38, 112, 11, 4), '#c98544'], [rr(-56, -56, 112, 10, 4), '#c98544']], 3); });

// ---------- Kulisse: Atlantik ----------
def('kiefer', 220, 330, 110, 322, (c, v, r) => { const l = (v % 3 - 1) * 12; toon(c, [[pa(`M-9 0 C-6 -90 ${l - 8} -140 ${l - 5} -210 H${l + 7} C${l + 8} -140 10 -90 11 0Z`), '#b8693f'], [el(l - 42, -212, 44, 24), '#2f7d55'], [el(l + 44, -222, 44, 25), '#2f7d55'], [el(l, -258, 56, 34), '#2f7d55'], [el(l + 4, -222, 46, 26), '#2f7d55']], 4); c.fillStyle = '#23634a'; c.fill(el(l - 36, -200, 36, 10)); c.fill(el(l + 42, -208, 36, 10)); c.fillStyle = '#4fa56e'; for (let i = 0; i < 14; i++) c.fill(el(l - 52 + r() * 104, -276 + r() * 54, 10 + r() * 7, 4 + r() * 3)); ln(c, '#8d4a2a', 3, 2, -30, l + 3, -160); });
def('zelt', 130, 170, 65, 162, (c, v) => { const q = ['#2f7fd6', '#e0303a', '#1f9a80', '#ffb01f'][v % 4]; toon(c, [[pl(-44, -92, 44, -92, 50, 0, -50, 0), '#fff'], [pl(-54, -90, 0, -150, 54, -90), q]], 3.4); c.fillStyle = q; for (const x of [-38, -10, 18]) c.fill(pl(x, -90, x + 13, -90, x + 14 + x * .1, 0, x + x * .1, 0)); toon(c, [[pl(-12, -72, 12, -72, 16, 0, -16, 0), '#27304f']], 2.4); toon(c, [[pl(0, -150, 22, -158, 0, -166), '#ffc928']], 2); });
def('bunker', 300, 150, 150, 142, c => { toon(c, [[pa('M-130 0 L-120 -86 L-92 -112 H96 L128 -84 L136 0Z'), '#9aa0a6']], 4); c.fillStyle = '#7e848c'; c.fill(pa('M40 0 L46 -112 H96 L128 -84 L136 0Z')); toon(c, [[rr(-92, -80, 96, 24, 4), '#1b1d2b']], 3); c.fillStyle = '#ff62b0'; c.fill(starPath(18, 9, 5, 78, -46)); ln(c, '#3fd0c9', 6, -100, -24, -80, -36, -60, -22, -40, -36, -20, -24); });
def('cordouan', 220, 520, 110, 510, c => { toon(c, [[rr(-96, -46, 192, 48, 4), '#d8cdb8'], [rr(-60, -170, 120, 126, 3), '#fff4de'], [rr(-70, -180, 140, 14, 3), '#e6d9c0'], [rr(-44, -270, 88, 92, 3), '#fff4de'], [rr(-54, -280, 108, 13, 3), '#e6d9c0'], [pl(-26, -416, 26, -416, 36, -278, -36, -278), '#fff4de'], [rr(-34, -428, 68, 12, 3), '#e6d9c0'], [rr(-18, -466, 36, 40, 3), '#fff6b0'], [pa('M-26 -464 C-20 -496 20 -496 26 -464Z'), '#3a4a68']], 4); c.fillStyle = 'rgba(120,80,80,.18)'; c.fillRect(20, -170, 40, 124); c.fillRect(14, -268, 30, 88); c.fill(pl(8, -416, 26, -416, 36, -278, 10, -278)); for (const x of [-42, -10, 22]) win(c, x, -144, 20, 40, '#8ecbe8', '#c9b898'); for (const x of [-28, 8]) win(c, x, -250, 18, 38, '#8ecbe8', '#c9b898'); win(c, -8, -350, 16, 28, '#8ecbe8', '#c9b898'); });
// ---------- Kulisse: Lanzarote ----------
def('palme', 240, 330, 120, 322, (c, v, r) => { const l = v % 2 ? 16 : -10, F = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); toon(c, [[pa(`M0 0 C${30 * s} -22 ${66 * s} -18 ${92 * s} 16 C${70 * s} 4 ${36 * s} 6 0 8Z`), '#3f9e5c']], 3); ln(c, '#7ed08a', 2.4, 6, 0, 46 * s, -8, 78 * s, 8); c.restore(); }; toon(c, [[pa(`M-12 0 C-8 -90 ${l - 10} -160 ${l - 7} -236 H${l + 7} C${l + 8} -160 10 -90 13 0Z`), '#b57f4c']], 3.6); for (let i = 1; i < 12; i++) ln(c, '#8a5a30', 3, -10 + l * i / 14, -i * 19, 10 + l * i / 14, -i * 19 - 3); for (const [a, s] of [[-2.7, 1], [-2.1, .9], [-.9, .9], [-.3, 1], [.5, .95], [2.5, .95], [-1.5, .7]]) F(l, -238, a, s); toon(c, [[el(l - 6, -230, 6), '#ffb01f'], [el(l + 7, -228, 6), '#ffb01f']], 2.4); });
def('casa', 340, 230, 170, 222, (c, v) => { const g = v % 2 ? '#2f9e6a' : '#2f7fb8'; toon(c, [[rr(-140, -120, 170, 122, 4), '#fffdf6'], [rr(-90, -176, 96, 62, 4), '#fffdf6'], [rr(30, -92, 108, 94, 4), '#fffdf6'], [rr(-126, -206, 22, 90, 4), '#fffdf6'], [pa('M-134 -204 C-130 -224 -100 -224 -96 -204Z'), '#fffdf6']], 4); c.fillStyle = 'rgba(80,60,150,.13)'; c.fillRect(-4, -118, 34, 118); c.fillRect(104, -90, 32, 90); c.fillRect(-20, -174, 26, 54); toon(c, [[pa('M-58 0 V-58 a18 18 0 0 1 36 0 V0Z'), g], [rr(-118, -86, 30, 34, 2), g], [rr(-58, -156, 28, 26, 2), g], [rr(64, -62, 32, 34, 2), g]], 3); toon(c, [[el(12, -8, 13, 11), '#c4552f'], [el(12, -26, 15, 13), '#ff5aa0']], 2.6); });
def('lavastein', 150, 90, 75, 80, (c, v, r) => { toon(c, [[pl(-56, 0, -46, -36, -20, -58 - v * 4, 14, -48, 42, -30, 58, 0), '#382833']], 3.6); c.fillStyle = '#51394a'; c.fill(pl(-42, -34, -20, -54, 6, -46, -14, -26)); });
// ---------- Kulisse: Wolkenburg ----------
