// ============ Thailand: Requisiten, Elefanten, Kokosnüsse, Schaukeln ============
const BLATT = ['#2f8f45', '#49b356', '#8fdc6a'];
// Palmwedel: gebogene Blattfläche mit Mittelrippe und Einschnitten
function wedel(c, x, y, a, l, b = l * .3) {
  c.save(); c.translate(x, y); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); const n = 7, o = [], u = []; for (let i = 0; i <= n; i++) { const t = i / n, X = l * t, Y = -b * 1.25 * Math.sin(t * 2.3) + b * 1.5 * t * t, w = b * .62 * Math.sin(Math.PI * Math.min(1, .12 + t * .88)) + 1; o.push([X, Y, w]); }
  const P = new Path2D(); P.moveTo(0, 0); for (let i = 1; i <= n; i++) P.lineTo(o[i][0], o[i][1] - o[i][2] * .55); for (let i = n; i > 0; i--) { P.lineTo(o[i][0] - l * .02, o[i][1] + o[i][2]); P.lineTo(o[i][0] - l * .075, o[i][1] + o[i][2] * .35); } P.closePath();
  toon(c, [[P, BLATT[0]]], 2.6); c.save(); c.clip(P); c.strokeStyle = BLATT[1]; c.lineWidth = b * .5; c.beginPath(); o.forEach(([X, Y], i) => i ? c.lineTo(X, Y - b * .16) : c.moveTo(X, Y)); c.stroke(); c.restore(); ln(c, BLATT[2], 2.2, ...o.flatMap(([X, Y]) => [X, Y])); c.restore();
}
const krone = (c, x, y, s = 1, nuss = 3) => { for (const [a, l] of [[2.75, 96], [.4, 96], [-2.75, 104], [-.35, 104], [-2.2, 88], [-.95, 88], [-1.57, 66]]) wedel(c, x, y, a, l * s); for (let i = 0; i < nuss; i++) nussB(c, x - 13 + i * 13, y + 11 + (i % 2) * 6, 9 * s); };
const nussB = (c, x, y, r) => { toon(c, [[el(x, y, r, r * 1.04), '#7a4a26']], 2.4); c.fillStyle = '#a36a3a'; c.fill(el(x - r * .3, y - r * .35, r * .5, r * .38, -.5)); };
const stamm = (c, P, w, q = 1) => { // Palmstamm entlang einer Punktliste, mit Ringen
  const a = P.flat(); ln(c, INK, w + 6, ...a); ln(c, '#a9743f', w, ...a); c.save(); c.translate(-w * .16, -w * .16); ln(c, '#cf9a5c', w * .4, ...a); c.restore();
  for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d, ny = (x1 - x0) / d; for (let s = 8; s < d; s += 17 * q) { const X = x0 + (x1 - x0) * s / d, Y = y0 + (y1 - y0) * s / d; ln(c, '#7a4e28', 2.2, X - nx * w * .42, Y - ny * w * .42, X + nx * w * .42, Y + ny * w * .42); } }
};
def('kopalme', 260, 450, 130, 438, (c, v) => { const l = [34, -30, 12][v % 3], h = [330, 300, 350][v % 3]; stamm(c, [[0, 0], [l * .1, -h * .35], [l * .45, -h * .7], [l, -h]], 20); krone(c, l, -h, 1.08); toon(c, [[pa('M-26 6 C-20 -12 20 -12 26 6Z'), '#a9743f']], 2.6); });
// schiefe Palme zum Hinaufklettern: Laufflächen stehen in Bau.schiefpalme
def('schiefp', 600, 480, 40, 466, c => { const P = []; for (let i = 0; i <= 18; i++) { const t = i / 18; P.push([430 * t, t < .72 ? -t / .72 * 176 : -176 - (t - .72) / .28 * 150 * (1 + (t - .72) * .4)]); } toon(c, [[pa('M-34 8 C-26 -20 20 -26 42 8Z'), '#a9743f']], 3); stamm(c, P, 30, 1.1); krone(c, 432, -336, 1.2, 4); });
def('huette', 440, 330, 220, 314, c => { // Bambushütte mit spitzem Strohdach
  toon(c, [[pa('M-116 0 V-128 C-90 -160 -40 -196 0 -226 C40 -196 90 -160 116 -128 V0Z'), '#6a4526']], 3.4); c.fillStyle = '#4a2f1c'; c.fill(pa('M-84 0 V-104 C-66 -140 -30 -164 0 -184 C30 -164 66 -140 84 -104 V0Z'));
  toon(c, [[rr(-46, -58, 92, 11, 4), '#d99b55'], [rr(-6, -50, 12, 50, 3), '#a9743f'], [rr(-78, -40, 30, 8, 3), '#c98544'], [rr(-78, -72, 7, 72, 3), '#c98544'], [rr(48, -40, 30, 8, 3), '#c98544'], [rr(71, -72, 7, 72, 3), '#c98544']], 2.6); nussB(c, -14, -68, 9); toon(c, [[rr(8, -78, 13, 20, 4), '#ff8ad0']], 2.2); ln(c, '#fff', 2.6, 15, -78, 22, -94);
  for (const x of [-128, 116]) { toon(c, [[rr(x, -140, 13, 144, 5), '#d8b45a']], 3); for (let y = -112; y < 0; y += 34) ln(c, '#8f7030', 2.4, x + 1, y, x + 12, y); }
  const D = pa('M-34 -262 H34 C76 -214 134 -164 200 -128 C196 -112 184 -108 172 -112 C120 -132 60 -176 0 -218 C-60 -176 -120 -132 -172 -112 C-184 -108 -196 -112 -200 -128 C-134 -164 -76 -214 -34 -262Z'); toon(c, [[D, '#d9a548']], 3.8); c.save(); c.clip(D); for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, t = (i >> 1) / 21, x = s * (10 + t * 190), y = -258 + t * 126; ln(c, i % 4 < 2 ? '#f0c76c' : '#a87628', 3, x, y, x + s * 12, y + 34); } c.restore(); toon(c, [[rr(-44, -270, 88, 13, 6), '#b9863a']], 3); });
def('kajak', 420, 330, 210, 314, c => { // zwei aufgestellte Kajaks mit Querbalken, dazwischen hängt die Schaukel
  const K = (x, q) => { const P = pa(`M${x} -290 C${x + 34} -240 ${x + 34} -60 ${x} -2 C${x - 34} -60 ${x - 34} -240 ${x} -290Z`); toon(c, [[P, q[0]]], 3.6); c.save(); c.clip(P); c.fillStyle = q[1]; c.fillRect(x - 40, -300, 80, 92); c.fillStyle = q[2]; c.fillRect(x - 40, -96, 80, 100); ln(c, 'rgba(255,255,255,.55)', 5, x - 13, -250, x - 17, -60); c.restore(); toon(c, [[el(x, -150, 13, 30), '#27304f']], 2.6); };
  ln(c, INK, 17, -160, -262, 160, -262); ln(c, '#c98544', 11, -160, -262, 160, -262); K(-166, ['#c8dc3c', '#4fb84a', '#4fb84a']); K(166, ['#ffffff', '#e0303a', '#2f6fd0']); toon(c, [[pa('M-206 8 C-196 -12 -136 -12 -126 8Z'), '#f0d49a'], [pa('M126 8 C136 -12 196 -12 206 8Z'), '#f0d49a']], 2.6); });
def('astbaum', 620, 640, 150, 620, (c, v) => { // Urwaldbaum mit ausladendem Ast für die Schaukel
  toon(c, [[pa('M-58 6 C-34 -40 -40 -180 -34 -300 C-32 -380 -20 -430 0 -470 H40 C40 -440 46 -430 60 -426 C180 -424 300 -436 420 -424 C430 -416 428 -404 418 -402 C300 -396 180 -378 78 -366 C44 -340 40 -240 44 -150 C46 -80 54 -30 80 6Z'), '#8a5a34']], 4); c.fillStyle = '#b07c48'; c.fill(pa('M-26 -20 C-16 -120 -20 -300 -10 -420 C2 -300 -4 -120 -6 -20Z')); ln(c, '#5c3a20', 3.4, 20, -40, 18, -180, 24, -300); ln(c, '#5c3a20', 3.4, 120, -398, 240, -408, 340, -412);
  const B = (x, y, r) => [el(x, y, r, r * .74), BLATT[0]]; toon(c, [B(-60, -470, 78), B(30, -530, 104), B(130, -480, 84), B(-10, -440, 70), B(410, -430, 52), B(250, -448, 48)], 3.8); for (const [x, y, r] of [[-70, -490, 46], [20, -560, 62], [130, -502, 46], [404, -442, 28], [246, -458, 26]]) { c.fillStyle = BLATT[1]; c.fill(el(x, y, r, r * .62)); c.fillStyle = BLATT[2]; c.fill(el(x - r * .25, y - r * .22, r * .42, r * .2)); } });
def('sack', 190, 130, 95, 118, c => { toon(c, [[pa('M-76 -8 C-86 -44 -58 -92 -10 -98 C14 -110 30 -98 34 -88 C74 -70 86 -34 76 -8 C50 6 -50 6 -76 -8Z'), '#ff5aa6']], 3.4); c.fillStyle = '#ff9ccb'; c.fill(el(-22, -66, 34, 17, -.35)); ln(c, '#c92f7c', 3, 12, -92, 20, -50, 8, -14); ln(c, '#c92f7c', 3, -44, -30, -20, -24, 14, -34); });
def('liege', 170, 110, 85, 98, (c, v) => { const q = v ? '#35b6c4' : '#ff9a3c'; ln(c, INK, 11, -50, 0, 10, -44); ln(c, INK, 11, 50, 0, -20, -40); ln(c, '#c98544', 6, -50, 0, 10, -44); ln(c, '#c98544', 6, 50, 0, -20, -40); toon(c, [[pa('M-72 -86 L-30 -42 H58 V-30 H-38 L-82 -78Z'), q]], 3); ln(c, '#fff', 4, -62, -72, -38, -45); ln(c, '#fff', 4, -4, -36, 46, -36); });
def('strohhut', 90, 50, 45, 42, c => { toon(c, [[el(0, -8, 38, 10), '#f0cf7c'], [pa('M-20 -10 C-20 -36 20 -36 20 -10Z'), '#f0cf7c'], [pa('M-21 -14 C-8 -9 8 -9 21 -14 V-8 C8 -3 -8 -3 -21 -8Z'), '#e0303a']], 2.8); });
def('treibholz', 220, 80, 110, 68, c => { toon(c, [[pa('M-96 0 C-70 -26 10 -22 50 -24 C62 -40 78 -52 90 -50 C84 -38 82 -28 98 -16 C80 2 -40 6 -96 0Z'), '#c9b08a']], 3); ln(c, '#8a7152', 2.6, -70, -5, -10, -12, 60, -12); ln(c, '#8a7152', 2.6, -40, -2, 20, -5); });
def('farn', 190, 130, 95, 118, (c, v) => { for (const [a, l] of [[-2.7, 74], [-.45, 74], [-2.2, 80], [-.95, 80], [-1.57, 70]]) wedel(c, 0, 0, a, l * (v ? .8 : 1), 26); if (v) for (const [x, y] of [[-16, -34], [14, -44], [2, -20]]) { toon(c, [[el(x, y, 9), '#ff5a8c']], 2.2); c.fillStyle = '#ffd23e'; c.fill(el(x, y, 3.4)); } });
def('banane', 230, 260, 115, 246, c => { toon(c, [[pa('M-14 4 C-10 -60 -8 -110 -4 -150 H10 C12 -100 12 -50 16 4Z'), '#7da348']], 3); for (const [a, l] of [[-2.8, 88], [-.3, 90], [-2.1, 94], [-1, 94], [-1.55, 80]]) { c.save(); c.translate(2, -146); c.rotate(a); const P = pa(`M0 0 C${l * .3} -26 ${l * .8} -24 ${l} 4 C${l * .75} 22 ${l * .3} 18 0 0Z`); toon(c, [[P, BLATT[1]]], 2.6); ln(c, BLATT[2], 3, 4, 0, l * .9, 2); c.restore(); } for (let i = 0; i < 4; i++) toon(c, [[pa(`M${12 + i * 7} -134 C${26 + i * 7} -120 ${24 + i * 7} -106 ${16 + i * 7} -100 C${14 + i * 7} -112 ${10 + i * 7} -122 ${12 + i * 7} -134Z`), '#ffd23e']], 1.8); });
const fels = (c, w, h) => { const P = pl(-w, 4, -w * .92, -h * .5, -w * .52, -h * .92, w * .08, -h, w * .6, -h * .78, w * .96, -h * .36, w, 4); toon(c, [[P, '#454a5e']], 3.6); c.fillStyle = '#666d86'; c.fill(pl(-w * .84, -h * .48, -w * .5, -h * .88, w * .04, -h * .95, -w * .16, -h * .56)); c.fillStyle = '#333749'; c.fill(pl(w * .1, -h * .5, w * .56, -h * .74, w * .92, -h * .34, w * .95, 2, w * .3, 2)); };
def('brocken', 240, 140, 120, 128, (c, v) => { v ? (fels(c, 92, 74)) : (c.save(), c.translate(-34, 0), fels(c, 62, 104), c.restore(), c.save(), c.translate(48, 0), fels(c, 50, 62), c.restore()); });
def('felsen', 130, 90, 65, 78, c => { fels(c, 46, 58); c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, r] of [[-42, 9], [-24, 11], [-2, 9], [20, 11], [40, 9]]) c.fill(el(x, 2, r, 6)); });
def('seeigel', 120, 100, 60, 84, c => { for (let i = 0; i < 17; i++) { const a = Math.PI + (i + .5) / 17 * Math.PI, X = Math.cos(a), Y = Math.sin(a), L = 50 + (i % 2) * 8; toon(c, [[pl(X * 20 - Y * 4.6, -18 + Y * 18 + X * 4.6, X * L, -18 + Y * L, X * 20 + Y * 4.6, -18 + Y * 18 - X * 4.6), '#5b2a8c']], 2); c.fillStyle = '#ff4a6e'; c.fill(pl(X * (L - 17) - Y * 2.2, -18 + Y * (L - 17) + X * 2.2, X * L, -18 + Y * L, X * (L - 17) + Y * 2.2, -18 + Y * (L - 17) - X * 2.2)); }
  toon(c, [[pa('M-32 2 C-38 -48 38 -48 32 2Z'), '#6f38a8']], 3); c.fillStyle = '#9a63d6'; c.fill(el(-10, -30, 12, 5, -.3)); c.fillStyle = '#fff'; c.fill(el(-10, -18, 6, 7)); c.fill(el(10, -18, 6, 7)); c.fillStyle = INK; c.fill(el(-8.500, -16, 2.700, 3.300)); c.fill(el(8.500, -16, 2.700, 3.300)); ln(c, INK, 3.4, -18, -28, -5, -22); ln(c, INK, 3.4, 18, -28, 5, -22); });
def('nuss', 60, 60, 30, 30, c => { toon(c, [[el(0, 0, 20, 21), '#7a4a26']], 3.2); c.fillStyle = '#a36a3a'; c.fill(el(-6, -8, 10, 7, -.5)); for (const [x, y] of [[4, 2], [12, 0], [8, 9]]) { c.fillStyle = '#3a2010'; c.fill(el(x, y, 2.6)); } });
def('mango', 70, 66, 35, 35, c => { toon(c, [[pa('M-4 -18 C18 -24 30 -4 22 12 C12 30 -18 28 -25 10 C-30 -6 -20 -16 -4 -18Z'), '#ffb01f'], [pa('M-2 -19 C6 -34 22 -32 26 -26 C20 -16 8 -14 -2 -19Z'), '#4fb84a']], 3); c.fillStyle = '#ff6a4a'; c.fill(pa('M20 -4 C26 6 18 22 2 22 C14 14 20 8 20 -4Z')); c.fillStyle = '#ffe08a'; c.fill(el(-11, -3, 7, 4, -.7)); });
def('wand_tha', 170, 470, 85, 442, c => { // Trockenmauer aus dunklen Steinen, unten ein Durchschlupf, oben Dschungelgrün
  const r = RNG(41), P = rr(-56, -430, 112, 368, 10); toon(c, [[P, '#2b2f40']], 4); c.save(); c.clip(P); for (let y = -430, z = 0; y < -62; z++) { const h = 30 + r() * 14; for (let x = -58 - r() * 20; x < 58;) { const w = 30 + r() * 26; c.fillStyle = ['#5a6078', '#4a5066', '#6b7290', '#535972'][Math.floor(r() * 4)]; c.fill(rr(x + 1.500, y + 1.500, w - 3, h - 3, 9)); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(rr(x + 5, y + 4, w - 12, 5, 2.500)); x += w; } y += h; } c.restore();
  for (const [x, y, a] of [[-40, -430, -2.5], [40, -430, -.6], [0, -432, -1.57], [-50, -300, 2.6], [50, -190, .5]]) wedel(c, x, y, a, 52, 20); });
// Elefant: 0–7 Galopp, 8 steht und hält den Rüssel zum Spritzen bereit. Anker: Boden unter der Körpermitte
def('ele', 380, 260, 168, 238, (c, v) => {
  const H = '#8ea6cc', D = '#6c84ad', L = '#b5c8e6', steh = v === 8, f = v / 8 * TAU, hub = steh ? 0 : Math.sin(f * 2) * 4;
  const bein = (x, p, q) => { const a = steh ? 0 : Math.sin(f + p) * .5, k = steh ? 0 : Math.max(0, Math.cos(f + p)) * 12; c.save(); c.translate(x, -62); c.rotate(a); toon(c, [[rr(-17, -14, 34, 74 - k, 12), q]], 3.4); c.fillStyle = '#fff3e0'; for (const i of [-9, 0, 9]) c.fill(el(i + 2, 56 - k, 3.600, 3.200)); c.restore(); };
  c.save(); c.translate(0, hub); ln(c, INK, 11, -88, -98, -108, -80, -112, -56); ln(c, D, 6, -88, -98, -108, -80, -112, -56); toon(c, [[el(-113, -50, 6, 8), '#4a5e86']], 2.4); c.restore(); bein(-40, 2.2, D); bein(50, -1, D); c.save(); c.translate(0, hub);
  const R = steh ? [104, -96, 126, -62, 134, -30, 148, -12, 164, -16, 170, -34] : [104, -98, 134, -74, 152, -78, 164, -98, 166, -118]; const W = i => 30 - i * (steh ? 2.200 : 2.900); const seg = (add, q) => { for (let i = 0; i < R.length / 2 - 1; i++) { for (let k = 0; k <= 8; k++) { const t = k / 8; c.fillStyle = q; dot(c, lerp(R[i * 2], R[i * 2 + 2], t), lerp(R[i * 2 + 1], R[i * 2 + 3], t), (lerp(W(i), W(i + 1), t) + add) / 2); } } };
  toon(c, [[pa('M-96 -84 C-98 -128 -56 -142 0 -140 C54 -138 88 -124 86 -80 C84 -44 44 -34 -6 -34 C-60 -34 -92 -48 -96 -84Z'), H]], 3.8); c.fillStyle = L; c.fill(el(-30, -126, 40, 8, -.06)); c.fillStyle = D; c.fill(pa('M-88 -64 C-50 -46 40 -44 80 -62 C66 -42 34 -35 -6 -35 C-56 -35 -80 -46 -88 -64Z'));
  toon(c, [[pa('M-40 -142 C-14 -148 22 -148 44 -140 C46 -112 44 -88 40 -70 C14 -64 -18 -64 -40 -70 C-44 -90 -44 -120 -40 -142Z'), '#e0303a']], 3.2); ln(c, '#ffc928', 5, -38, -80, 0, -76, 38, -80); c.fillStyle = '#ffc928'; for (const x of [-22, 0, 22]) c.fill(starPath(8, 4, 5, x, -104)); for (let x = -36; x < 40; x += 12) c.fill(el(x, -65, 3.400, 5));
  seg(7, INK); toon(c, [[el(94, -112, 39, 37), H]], 3.8); seg(0, H); c.fillStyle = L; c.fill(el(94, -138, 20, 6, .1)); for (let i = 1; i < R.length / 2 - 1; i++) { const x = R[i * 2], y = R[i * 2 + 1], w = W(i) * .3; ln(c, D, 2.4, x - w, y - 2, x + w, y + 3); }
  toon(c, [[pa('M106 -90 C118 -80 128 -78 138 -84 C128 -70 112 -70 100 -80Z'), '#fffaf0']], 2.6); c.fillStyle = '#fff'; c.fill(el(110, -118, 7.500, 9)); c.fillStyle = INK; c.fill(el(112, -117, 4.200, 5.600)); c.fillStyle = '#fff'; c.fill(el(113.500, -119.500, 1.700)); ln(c, INK, 3, 102, -131, 112, -133); c.fillStyle = 'rgba(255,120,140,.5)'; c.fill(el(100, -100, 8, 5));
  const s = steh ? .06 : Math.sin(f) * .16; c.save(); c.translate(76, -126); c.rotate(s); toon(c, [[pa('M4 -14 C-34 -30 -58 0 -46 36 C-38 60 -14 58 0 38 C10 24 14 4 4 -14Z'), H]], 3.6); c.fillStyle = '#f2a8b8'; c.fill(pa('M-4 -4 C-28 -14 -44 8 -36 32 C-30 48 -14 44 -6 30 C2 18 4 6 -4 -4Z')); c.restore(); c.restore(); bein(-62, 0, H); bein(28, 2.9, H);
});

// ---------- Bauteile fürs Level ----------
const takt = T => T * [1.12, 1, .9, .82][stufe()];      // Schaukeln und Gondeln werden mit der Schwierigkeit schneller
function seil(c, d) { // Tragseil von Mast zu Mast, am Rad der Gondel leicht nach unten gezogen
  const y = d.fy - 264, q = d.q, x = q.x + 110, Y = q.y - 126; ln(c, INK, 7, d.a, y, x, Y, d.z, y); ln(c, '#e8c98a', 3.4, d.a, y, x, Y, d.z, y);
}
Object.assign(Bau.prototype, {
  schiefpalme(dx) { // Laufflächen: Stamm in drei Stücken, dann die Krone
    this.d('schiefp', dx); const X = this.x + dx, Y = this.y; for (const [x, w, h, sl] of [[0, 60, 55, -.66], [60, 155, 95, -.42], [215, 65, 160, -1.08], [235, 165, 385, 0]]) this.plats.push({ x: X + x, w, y: Y - h, sl, kind: 'unsichtbar' }); return this; },
  huette(dx) { this.d('huette', dx); return this.plat(dx - 90, 304, 180, 'unsichtbar').plat(dx - 176, 186, 60, 'unsichtbar').plat(dx + 116, 186, 60, 'unsichtbar'); },
  // Schaukel: Aufhängung bei [dx, h], Seillänge r, Ausschlag a
  schaukel(dx, h, r, o = {}) { const w = o.w || 110, q = { x: this.x + dx - w / 2, y: this.y - h + r, w, kind: 'schaukel', pend: { x: this.x + dx, y: this.y - h, r, a: .66, T: 3.4, ph: 0, ...o } }; this.plats.push(q); return this; },
  // Riesenschaukel: Bambusstange zwischen zwei Surfbrettern, genau über der nächsten Strecke der Breite w (Lücke oder mit o.land Boden)
  brettschaukel(w, o = {}) {
    const s = w / 2 + 78, n = Math.max(1, Math.round(2 * s / 264)), q = 2 * s / (n * 264), X = this.x + w / 2, fy = this.y + 3;
    for (let i = 0; i < n; i++) this.d('sbalken', w / 2 - s + i * 264 * q, 0, { s: q, fy: fy - 389 }); this.d('sbl', w / 2 - s, 0, { fy }).d('sbr', w / 2 + s, 0, { fy });
    this.schaukel(w / 2, 386, 312, { a: .8, T: takt(3.5), w: 150, ...o }); return o.land ? this.flat(w) : this.gap(w); },
  // Seilbahn: Masten bei a und z, die Gondel (220 breit) fährt mit ihrer Mitte zwischen von und bis hin und her
  seilbahn(a, z, von, bis, o = {}) {
    const fy = this.y + 3, q = { x: this.x + (von + bis) / 2 - 110, y: this.y - (o.h || 90), w: 220, kind: 'gondel', ax: (bis - von) / 2, ay: 0, T: takt(5.4), ph: 0, ...o }; this.plats.push(q);
    this.d('seil', (a + z) / 2, 0, { fy, a: this.x + a, z: this.x + z, q, lang: (z - a) / 2 + 60 }); return this.d('seilmast', a, 0, { fy }).d('seilmast', z, 0, { fy, f: -1 }); },
  astschaukel(dx, o) { return this.d('astbaum', dx).schaukel(dx + 340, 372, 258, o); }
});

// ---------- Belebtes ----------
Object.assign(E, {
  sack: { u(e, dt) { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-7 * dt)); bounceOn(e, 60, 88, 1120); }, d(c, e) { shadow(c, e.x, e.y - 2, 74); c.save(); c.translate(e.x, e.y + 3); c.scale(1 + (e.sq || 0) * .16, 1 - (e.sq || 0) * .36); put(c, 'sack', 0, 0); c.restore(); } },
  seeigel: { u(e) { haz(e, 28, 44); }, d(c, e, t) { glow(c, e.x, e.y - 24, 84, '#ff2f6a', .3 + .22 * Math.sin(t * 5 + e.x0)); const s = 1 + Math.sin(t * 4 + e.x0) * .03; put(c, 'seeigel', e.x, e.y + 1, 0, s); } },
  felsen: { u(e) { if (e.sea) e.y = G.L.raw(e.x) + 4; haz(e, 34, 48); }, d(c, e) { if (e.sea) put(c, 'felsen', e.x, e.y + 5); else put(c, 'brocken', e.x, e.y + 5, 1, .66); } },   // an Land ohne Gischt
  // Kokosnuss in der Palme: wackelt, fällt, zerspringt. e.x: Fallstelle, h: Höhe
  kokos: {
    u(e, dt) {
      const g = e.g0 ?? (e.g0 = G.L.ground(e.x, G.t)), fahrt = !['foot', 'boss'].includes(G.P[0].mode); e.st = e.st || 0; e.t = (e.t || 0) + dt;
      if (!e.st) { e.y = g - e.h; if (G.P.some(p => !p.bub && !p.ko && (fahrt ? p.x > e.x - 620 && p.x < e.x : Math.abs(p.x - e.x) < 190))) { e.st = 1; e.t = 0; } }
      else if (e.st === 1) { if (e.t > (fahrt ? .35 : .55)) { e.st = 2; e.v = 0; } }
      else if (e.st === 2) { e.v += 1500 * dt; e.y += e.v * dt; for (const p of G.P) if (near(p, { x: e.x, y: e.y + 18 }, 18, 38)) { if (p.dash > 0 || p.stark > 0) { e.st = 3; e.t = 0; addStars(p, 1); } else hurt(p, Math.sign(p.x - e.x) || 1); } if (e.y > g - 16) { e.st = 3; e.t = 0; } if (e.st === 3) { Sound.play('crate'); burst(e.x, e.y, 14, ['#7a4a26', '#fff', '#fff6e0'], { k: 'crate', v: 260, g: 1300, up: 160 }); if (G.L.isSea(e.x)) { platsch(e.x, g, 'gischt', .8); burst(e.x, g, 6, ['#fff'], { v: 200, up: 200, g: 900, k: 'spray' }); } } }
      else if (e.t > 3 && !fahrt) { e.st = 0; e.t = 0; }
    },
    d(c, e, t) { const g = e.g0 ?? e.y; if (e.st === 3) return; if (e.st) { c.globalAlpha = .3 + .35 * Math.abs(Math.sin(t * 14)); c.strokeStyle = '#ff3a2a'; c.lineWidth = 5; c.stroke(el(e.x, g, 36, 9)); c.globalAlpha = 1; } put(c, 'nuss', e.x + (e.st === 1 ? Math.sin(t * 50) * 4 : 0), e.y, 0, 1, 1, e.st === 2 ? t * 9 : Math.sin(t * 2 + e.x0) * .1); }
  },
  // kleiner Elefant: spritzt aus dem Rüssel eine Fontäne, die hochträgt (wie der Geysir)
  // Rüsselspitze beim Spritzen: 100 vor und 128 über der Körpermitte; ele6 steht, ele7 holt Luft, ele8 spritzt
  elefant: { u(e, dt) { e.v = 1; E.geyser.u(e, dt); }, d(c, e, t) { const S = .72, T = 146, X = e.x - 147 * S, nass = e.act || e.hh > T + 8; 
    shadow(c, X, e.y - 2, 80); c.save(); c.translate(X + (e.warn ? Math.sin(t * 60) * 1.5 : 0), e.y + 3); c.scale(S, S * (1 + (e.warn ? .03 * Math.sin(t * 20) : Math.sin(t * 2) * .008))); put(c, 'ele', 0, 0, nass ? 8 : e.warn ? 7 : 6); c.restore();
    const h = e.hh - T; if (h > 4) { const hoch = h >= 120, v = h < 55 ? 0 : h < 120 ? 1 : [2, 3][Math.floor(t * 8) & 1], q = hoch ? clamp(h / 155, .85, 1.1) : clamp(h / (v ? 138 : 124), .1, 1); c.save(); c.translate(e.x, e.y - T + 4); c.scale(hoch ? 1 : Math.max(.5, q), q); put(c, 'ejet', 0, 0, v); c.restore(); } } },
  wasserfall: { // h Höhe, w Breite; nur Kulisse. Standbild, darüber die Wasserschleife (26 Bilder, 10 je Sekunde)
    u(e) { if (Math.random() < .25) part({ x: e.x + rand(-e.w / 3, e.w / 3), y: e.y - rand(0, 16), vx: rand(-90, 90), vy: rand(-150, -40), g: 260, l: .8, r: rand(4, 8), c: '#fff', k: 'spray' }); },
    d(c, e, t) { const x = e.x, y = e.y + 12, sy = e.h / 560, f = e.w / 300 / sy; put(c, 'fall', x, y, 0, sy, f); put(c, 'wfall', x, y, Math.floor(t * 12) % 12, sy, f); }
  }
});
HINTEN.wasserfall = 1;
