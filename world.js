// ============ Welt zeichnen: Boden, Plattformen, Hintergrund, Kreaturen ============
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- Boden in Kacheln vorrendern ----------
const CW = 640; let chunks = new Map();
// tex: Texturbild, deep: Farbe ganz unten, sh: Schichtschatten
const MAT = {
  grass: { tex: 'erde', deep: '#2a1409', sh: '34,14,6' }, mud: { tex: 'watt', deep: '#3a2f24', sh: '40,30,20' }, pflaster: { tex: 'kai', deep: '#25211e', sh: '20,18,22' }, promenade: { tex: 'kai', deep: '#25211e', sh: '20,18,22' },
  sand: { tex: 'sand', deep: '#8a5a2c', sh: '110,62,22' }, asche: { tex: 'asche', deep: '#121315', sh: '6,7,10' }, lava: { tex: 'lava', deep: '#140c0b', sh: '10,6,8' }, steg: { tex: 'sand', deep: '#5a3a1c', sh: '50,28,10' }, cloud: { tex: 'wolke', deep: '#5d489e', sh: '92,72,170' }, bogen: { tex: 'wolke', deep: '#8f7bd2', sh: '120,96,200' }, sea: { tex: 'sand', deep: '#0b3a58', sh: '0,0,0' }
};
const patC = {}; function pattern(c, m) { const n = MAT[m].tex, im = IMG['t_' + n]; if (!im) return MAT[m].deep; const p = patC[n] || (patC[n] = c.createPattern(im, 'repeat')); return p; }
const loadTex = m => loadImg('t_' + MAT[m].tex, `bg/t_${MAT[m].tex}.webp`);
const GRAS = ['#1f5e22', '#2c7a28', '#3b9630', '#57b23a', '#7ccb45', '#a6e25c'], HALM = ['#7d8a4a', '#9fae62', '#c2cb86', '#dfe0a8'];
function chunk(L, k) {
  let q = chunks.get(k); if (q) return q;
  const x0 = k * CW, i0 = Math.floor((x0 - 70) / ST), i1 = Math.ceil((x0 + CW + 70) / ST); const runs = []; let run = null, mn = 1e9, mx = -1e9;
  for (let i = i0; i <= i1; i++) {
    const y = i < 0 ? L.S[0] : L.S[i], m = i < 0 ? L.M[1] : L.M[Math.min(i, L.M.length - 1)];
    if (i >= L.H.length || y !== y || m === 'sea') { run = null; continue; }
    if (!run || run.m !== m) { const prev = run; run = { m, p: [] }; runs.push(run); if (prev) run.p.push(prev.p[prev.p.length - 2], prev.p[prev.p.length - 1]); }
    const n = run.p.length; if (n && Math.abs(run.p[n - 1] - y) > 24) run.p.push(i * ST - 5, run.p[n - 1], i * ST - 5, y); run.p.push(i * ST, y); mn = Math.min(mn, y); mx = Math.max(mx, y);
  }
  if (!runs.length) { q = { cv: null, runs: [] }; chunks.set(k, q); return q; }
  // geglättete Höhe: Bezug für die dunkler werdenden Erdschichten
  const sm = []; for (let x = x0 - 80; x <= x0 + CW + 80; x += 40) { let s = 0, n = 0; for (let d = -260; d <= 260; d += 40) { const h = L.S[clamp(Math.round((x + d) / ST), 0, L.H.length - 1)]; if (h === h) { s += h; n++; } } sm.push(x, n ? s / n : (sm[sm.length - 1] ?? mx)); mx = Math.max(mx, sm[sm.length - 1] - 60); }
  const top = mn - 80, bot = Math.max(mx + 60, ...sm.filter((_, i) => i & 1)) + 470, cv = mk((CW + 2) * RS, (bot - top) * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(-(x0 - 1), -top);
  for (const r of runs) {
    if (r.p.length < 4) continue; const P = new Path2D(), T = new Path2D(), a = r.p, n = a.length; P.moveTo(a[0], bot + 40); T.moveTo(a[0], a[1]); for (let i = 0; i < n; i += 2) { P.lineTo(a[i], a[i + 1]); T.lineTo(a[i], a[i + 1]); } P.lineTo(a[n - 2], bot + 40); P.closePath();
    ground(c, r.m, P, T, a, bot, x0, CW, x => { const g = L.sicht(x); return g === Infinity ? null : g; }, sm);
  }
  q = { cv, top, h: bot - top, bot }; chunks.set(k, q); if (chunks.size > 7) chunks.delete(chunks.keys().next().value); return q;
}
const halm = (p, x, y, h, w, b) => { p.moveTo(x - w, y); p.quadraticCurveTo(x - w * .4 + b * .25, y - h * .55, x + b, y - h); p.quadraticCurveTo(x + w * .5 + b * .35, y - h * .45, x + w, y); p.closePath(); };
function ground(c, m, P, T, a, bot, x0, wid, gy, sm) {
  const M = MAT[m], xa = a[0], xb = a[a.length - 2], S = (col, w, dy = 0) => { c.save(); c.translate(0, dy); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt'; c.stroke(T); c.restore(); }, each = (d, fn) => { for (let j = Math.floor((x0 - 60) / d); j * d < x0 + wid + 60; j++) { const X = j * d; if (X < xa || X > xb) continue; const y = gy(X); if (y !== null) fn(X, y, hash(j * 1.7 + d), hash(j * 3.1 + 7 + d), j); } };
  // Kontur, Textur, dunkler werdende Schichten
  if (m === 'cloud') { c.save(); c.translate(0, 34); c.fillStyle = pattern(c, m); c.fill(P); c.restore(); wolken(c, a, x0, wid, gy, each); return; }
  c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(P); c.fillStyle = M.deep; c.fill(P); c.fillStyle = pattern(c, m); c.fill(P); c.save(); c.clip(P);
  for (const [d, al] of [[64, .20], [128, .22], [196, .26], [264, .36]]) { c.beginPath(); c.moveTo(x0 - 90, bot + 50); for (let i = 0; i < sm.length; i += 2) c.lineTo(sm[i], sm[i + 1] + d + Math.sin(sm[i] * .013 + d) * 11 + Math.sin(sm[i] * .031 + d * 2) * 6); c.lineTo(x0 + wid + 90, bot + 50); c.closePath(); c.fillStyle = `rgba(${M.sh},${al})`; c.fill(); }
  for (const [d, al] of [[300, .3], [340, .45], [380, .6], [420, 1]]) { c.beginPath(); c.moveTo(x0 - 90, bot + 50); for (let i = 0; i < sm.length; i += 2) c.lineTo(sm[i], sm[i + 1] + d + Math.sin(sm[i] * .011 + d) * 9); c.lineTo(x0 + wid + 90, bot + 50); c.closePath(); c.fillStyle = al < 1 ? `rgba(${hex(M.deep)},${al})` : M.deep; c.fill(); }
  if (m === 'grass') {
    S('rgba(20,8,4,.34)', 78); S('rgba(20,8,4,.3)', 56); const B = GRAS.map(() => new Path2D()); each(5, (x, y, h, h2, j) => halm(B[j & 1], x, y + 6, -(18 + h * 20), 4.5, (h2 - .5) * 12)); S(GRAS[1], 30); c.fillStyle = GRAS[0]; c.fill(B[0]); c.fillStyle = GRAS[1]; c.fill(B[1]);
    each(4, (x, y, h, h2, j) => halm(B[2 + (j & 1)], x + 1, y + 2, -(9 + h * 13), 3.4, (h2 - .5) * 9)); S(GRAS[2], 15); c.fillStyle = GRAS[2]; c.fill(B[2]); c.fillStyle = GRAS[3]; c.fill(B[3]); S(GRAS[4], 8); S(GRAS[5], 3, 1.5);
  } else if (m === 'mud') {
    S('rgba(30,20,12,.28)', 60); S('#8d7a62', 26); S('#c4b49a', 13); S('#efe6d2', 5, 2); each(34, (x, y, h, h2) => { c.fillStyle = `rgba(240,246,250,${.35 + h * .4})`; c.fill(el(x, y + 8 + h2 * 9, 12 + h * 20, 1.8)); }); each(150, (x, y, h) => { const w = 34 + h * 26; c.fillStyle = '#5f5242'; c.fill(el(x, y + 5, w + 3, 7)); c.fillStyle = '#b9d2df'; c.fill(el(x, y + 5, w, 5)); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(el(x - w * .3, y + 3.6, w * .4, 1.6)); });
  } else if (m === 'pflaster' || m === 'promenade') {
    S('rgba(12,10,16,.42)', 74); S('#57525a', 50); S('#7f7b80', 46); const sw = m === 'promenade' ? 74 : 30; each(sw, (x, y, h) => { let e = 4, y2 = y; for (; e < sw; e += 4) { const q = gy(x + e); if (q === null || Math.abs(q - y2) > 9) break; y2 = q; } e = Math.min(e, sw); c.fillStyle = m === 'promenade' ? ['#b9b6b4', '#c4c1be', '#aeabab'][Math.floor(h * 3)] : ['#8f8a8c', '#a19a98', '#837f86', '#ab9f92'][Math.floor(h * 4)]; c.fill(pl(x + 1.4, y, x + e - 1.4, y2, x + e - 1.4, y2 + 21, x + 1.4, y + 21)); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(pl(x + 1.4, y, x + e - 1.4, y2, x + e - 1.4, y2 + 5, x + 1.4, y + 5)); c.fillStyle = 'rgba(10,8,20,.2)'; c.fill(pl(x + 1.4, y + 17, x + e - 1.4, y2 + 17, x + e - 1.4, y2 + 21, x + 1.4, y + 21)); }); S('#efebe6', 5, 1);
    if (m === 'pflaster') each(97, (x, y, h, h2) => { if (h > .5) { const q = new Path2D(); for (let i = 0; i < 4; i++) halm(q, x + i * 4, y + 22, 6 + h2 * 7, 2, (i - 1.5) * 3); c.fillStyle = '#5b8a3c'; c.fill(q); } });
  } else if (m === 'sand') {
    S('rgba(150,88,34,.24)', 62); S('rgba(255,240,200,.5)', 26); S('#ffeec4', 13); S('#fffbea', 5, 1); each(17, (x, y, h, h2) => { c.fillStyle = h > .5 ? 'rgba(140,84,40,.4)' : 'rgba(255,255,245,.7)'; c.fill(el(x + h2 * 14, y + 12 + h * 44, 1.6 + h2 * 1.4, 1.3)); });
  } else if (m === 'asche') {
    S('rgba(0,0,0,.4)', 62); S('#3b3d41', 26); each(9, (x, y, h, h2) => { c.fillStyle = ['#26282b', '#4b4e54', '#61646b', '#34363a'][Math.floor(h * 4)]; c.fill(el(x, y + 6 + h2 * 11, 4 + h * 5, 3 + h2 * 3)); }); S('#74777e', 6, 1); S('#a9acb3', 2.4, 1); each(41, (x, y, h, h2) => { if (h > .8) { c.fillStyle = '#a5402a'; c.fill(el(x, y + 12 + h2 * 30, 4, 3)); } });
  } else if (m === 'lava') {
    S('rgba(0,0,0,.45)', 54); each(30, (x, y, h, h2, j) => { c.fillStyle = h > .5 ? '#4a4445' : '#393335'; c.fill(pl(x - 17, y + 2, x - 6, y - 1, x + 12, y + 1, x + 18, y + 12, x + 8, y + 19 + h2 * 6, x - 12, y + 17)); if (j % 2) { ln(c, 'rgba(255,110,30,.5)', 6, x + 17, y + 4, x + 13, y + 16, x + 18, y + 30); ln(c, '#ffb84a', 2.2, x + 17, y + 4, x + 13, y + 16, x + 18, y + 30); } }); S('#6c6467', 5, 1); S('rgba(255,170,90,.55)', 2, 0);
  } else if (m === 'bogen') { // Regenbogenbahn auf Wolken
    S('rgba(80,60,150,.3)', 236); const F = ['#ff4a5e', '#ff9a3c', '#ffe14a', '#4fd37a', '#3fb8ff', '#a67bff']; for (let i = 5; i >= 0; i--) S(F[i], 32 + i * 32); S('rgba(255,255,255,.55)', 12, 3); S('#fff', 5, 1); each(44, (x, y, h, h2) => { c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(starPath(3 + h * 4, 1.4 + h * 1.6, 4, x, y + 16 + h2 * 70)); });
  } else if (m === 'steg') { // Holzsteg auf Pfosten, darunter Schatten
    c.fillStyle = 'rgba(52,34,44,.66)'; c.fillRect(x0 - 80, a[1] - 40, wid + 160, 700); each(88, (x, y) => { c.fillStyle = INK; c.fillRect(x - 11.4, y + 10, 22.8, 340); c.fillStyle = '#b07c49'; c.fillRect(x - 9, y + 10, 18, 340); c.fillStyle = '#d3a068'; c.fillRect(x - 9, y + 10, 6, 340); c.fillStyle = '#8a5a34'; c.fillRect(x + 4, y + 10, 5, 340); }); S('#8a6238', 9, 27); S('rgba(30,16,6,.8)', 2.4, 32);
    each(27, (x, y, h) => { const y2 = gy(x + 24) ?? y; c.fillStyle = ['#c79a66', '#b98a57', '#d3a975'][Math.floor(h * 3)]; c.fill(pl(x, y, x + 25, y2, x + 25, y2 + 15, x, y + 15)); c.fillStyle = 'rgba(255,240,205,.5)'; c.fill(pl(x, y, x + 25, y2, x + 25, y2 + 4, x, y + 4)); ln(c, '#6e4a28', 2, x, y, x, y + 15); }); S('rgba(60,30,10,.8)', 3, 17); c.fillStyle = lg(c, 0, a[1] + 17, 0, a[1] + 60, 'rgba(50,28,10,.6)', 'rgba(50,28,10,0)'); c.fillRect(x0 - 60, a[1] + 17, wid + 120, 44);
  }
  c.restore();
  if (m === 'grass') { const U = GRAS.map(() => new Path2D()), I = new Path2D(); each(6, (x, y, h, h2, j) => { const H = 6 + h * 9, b = (h2 - .4) * 8; halm(I, x, y + 4, H + 2.6, 3.8, b); halm(U[2 + Math.abs(j) % 4], x, y + 4, H, 2.5, b); }); c.fillStyle = '#143a14'; c.fill(I); for (let i = 2; i < 6; i++) { c.fillStyle = GRAS[i]; c.fill(U[i]); } }
  else if (m === 'sand' || m === 'asche') each(m === 'sand' ? 118 : 210, (x, y, h, h2, j) => { // Strandhafer bzw. karge Büschel
    if (h < (m === 'sand' ? .42 : .55) || (G.L?.raum || []).some(e => x > e.ox - 60 && x < e.ox + e.bw) || (G.L?.verst || []).some(v => v.art === 'vulkan' && x > v.x0 - 430 && x < v.x1 + 430)) return; const n = 9 + Math.floor(h2 * 8), U = HALM.map(() => new Path2D()), I = new Path2D(); for (let i = 0; i < n; i++) { const r = hash(j * 13 + i), H = (m === 'sand' ? 24 : 12) + r * (m === 'sand' ? 32 : 14), b = (i / n - .38) * 34 + r * 10; halm(I, x + i * 2.6, y + 4, H + 3, 3.2, b); halm(U[i % 4], x + i * 2.6, y + 4, H, 2, b); } c.fillStyle = m === 'sand' ? '#4a4a26' : '#1c2a12'; c.fill(I); U.forEach((u, i) => { c.fillStyle = m === 'sand' ? HALM[i] : GRAS[i + 1]; c.fill(u); }); });
}
function wolken(c, a, x0, wid, gy, each) { // Wolkenkante im Strich der gemalten Wolken: Kontur, Schattensichel, weiße Fläche
  const B = [], U = [], n = a.length; each(74, (x, y, h, h2) => U.push([x + h * 24, y + 66 + h2 * 18, 36 + h * 14])); each(44, (x, y, h, h2) => B.push([x, y + 25 + h2 * 6, 29 + h * 13]));
  for (const [on, ex, ey, d] of [[a[0] > x0 - 60, a[0], a[1], 1], [a[n - 2] < x0 + wid + 60, a[n - 2], a[n - 1], -1]]) if (on) for (let k = 8; k >= 0; k--) U.push([ex + d * (22 + (k & 1) * 8), ey + 96 + k * 44, 34]);
  if (a[0] > x0 - 60) B.unshift([a[0] + 20, a[1] + 84, 25], [a[0] + 12, a[1] + 44, 28]); if (a[n - 2] < x0 + wid + 60) B.push([a[n - 2] - 20, a[n - 1] + 84, 25], [a[n - 2] - 12, a[n - 1] + 44, 28]);
  for (const [x, y, r] of U) { c.fillStyle = '#8f7dd0'; c.fill(el(x, y, r + 2)); } for (const [x, y, r] of U) { c.fillStyle = '#b5a4ea'; c.fill(el(x, y, r)); c.fillStyle = '#c9bbf4'; c.fill(el(x - r * .1, y - r * .16, r * .84)); }
  c.fillStyle = INK; for (const [x, y, r] of B) c.fill(el(x, y, r + 2.4)); for (const [x, y, r] of B) { c.fillStyle = '#d2c5f6'; c.fill(el(x, y, r)); c.fillStyle = '#fff'; c.fill(el(x - r * .09, y - r * .15, r * .86)); }
}

// Kleine Funde im Boden – vor allem hochkant gut zu sehen
function buried(c, m, x, y, h, j) {
  const k = Math.abs(j) % 4; c.save(); c.translate(x, y); c.rotate((h - .5) * .9); c.globalAlpha = .82;
  if (m === 'grass' || m === 'mud') { if (k === 0) toon(c, [[rr(-22, -5, 44, 10, 4), '#f3e7cf'], [el(-22, -6, 7), '#f3e7cf'], [el(-22, 6, 7), '#f3e7cf'], [el(22, -6, 7), '#f3e7cf'], [el(22, 6, 7), '#f3e7cf']], 2.6); else if (k === 1) { toon(c, [[pa('M-14 -24 H6 V2 C22 2 28 8 28 18 H-14Z'), '#5a7a4a'], [rr(-17, 15, 48, 7, 3), '#3a3440']], 2.6); } else if (k === 2) { toon(c, [[el(0, 0, 21), '#c9b08a']], 2.6); c.strokeStyle = '#8a7152'; c.lineWidth = 3.4; c.beginPath(); for (let a = 0; a < 15; a += .3) c.lineTo(Math.cos(a) * (19 - a * 1.2), Math.sin(a) * (19 - a * 1.2)); c.stroke(); } else toon(c, [[rr(-20, -8, 40, 24, 3), '#a8682f'], [pa('M-20 -8 C-20 -24 20 -24 20 -8Z'), '#c98544'], [rr(-5, -10, 10, 11, 2), '#ffc928']], 2.6); }
  else if (m === 'sand') { if (k === 0) toon(c, [[starPath(20, 10), '#ff8f6a']], 2.6); else if (k === 1) { c.scale(.8, .8); PROP.muschel.fn(c); } else if (k === 2) toon(c, [[pa('M-8 -22 H8 V-10 C18 -4 18 22 14 26 H-14 C-18 22 -18 -4 -8 -10Z'), '#8fdcc8'], [rr(-7, -29, 14, 9, 2), '#a8682f'], [rr(-8, 2, 16, 14, 2), '#fff6dc', 1]], 2.6); else { ln(c, INK, 9, -20, 0, 20, 0); ln(c, '#fff', 4, -20, 0, 20, 0); for (const i of [-10, -2, 6]) { ln(c, INK, 7, i, -10, i, 10); ln(c, '#fff', 3, i, -10, i, 10); } toon(c, [[pl(20, -10, 34, 0, 20, 10), '#fff'], [pl(-20, 0, -31, -9, -31, 9), '#fff']], 2.4); } }
  else if (m === 'lava') { const q = GEM[k]; toon(c, [[pl(-9, 20, -14, -8, -4, -26, 5, -8, 3, 20), q[0]], [pl(3, 20, 6, -4, 16, -15, 21, -2, 13, 20), q[2]]], 2.6); c.fillStyle = q[1]; c.fill(pl(-9, -8, -4, -20, -4, 14)); glow(c, 0, 0, 50, q[0], .5); }
  else if (k < 3) { ln(c, INK, 24, -60, 0, 60, 0); ln(c, '#8f86b8', 17, -60, 0, 60, 0); ln(c, '#c3bbe6', 4, -58, -5, 58, -5); toon(c, [[rr(-12, -15, 24, 30, 4), '#a79cd0']], 2.6); }
  c.restore();
}

// ---------- Plattformen ----------
function platProp(kind, w) {
  const k = 'pl_' + kind + w; if (PROP[k]) return k; const H = { schiff: 200, ast: 60, wolke: 80, puff: 80, basalt: 80, broesel: 80, lift: 70, balkon: 66, longtail: 90, fels: 110 }[kind] || 50, up = { schiff: 130, wolke: 26, puff: 26, balkon: 46, lift: 20, longtail: 96 }[kind] || 14;
  def(k, w + 60, H + up, 30, up, c => {
    switch (kind) {
      case 'wolke': case 'puff': { const a = kind === 'puff' ? '#cfe4ff' : '#fff', n = Math.max(4, Math.round(w / 32)), B = []; for (let i = 0; i <= n; i++) B.push([el(i * w / n, 17 + (i % 2) * 5, 19 + (i % 3) * 3), a]); B.push([rr(-6, 8, w + 12, 26, 13), a]); toon(c, B, 3.4); c.fillStyle = kind === 'puff' ? 'rgba(80,120,210,.35)' : 'rgba(130,150,210,.35)'; c.fill(rr(0, 26, w, 9, 5)); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < n; i++) c.fill(el((i + .4) * w / n, 9, 12, 6)); break; }
      case 'balkon': toon(c, [[rr(0, 0, w, 14, 3), '#f0d9b8'], [pa(`M14 14 H${w - 14} L${w - 34} 30 H34Z`), '#b58a6a']], 3.2); for (let x = 8; x < w - 4; x += 15) ln(c, '#27304f', 3.4, x, 0, x, -32); ln(c, '#27304f', 5, 3, -33, w - 3, -33); for (let x = 20; x < w - 10; x += 38) { c.fillStyle = '#3f9e5c'; c.fill(el(x, -4, 11, 7)); c.fillStyle = '#ff5a8c'; c.fill(el(x - 5, -9, 4)); c.fill(el(x + 5, -8, 4)); c.fillStyle = '#ffd23e'; c.fill(el(x, -12, 4)); } break;
      case 'lift': toon(c, [[rr(0, 0, w, 16, 4), '#ffc928'], [rr(8, 16, w - 16, 10, 3), '#27304f']], 3.2); for (let x = 6; x < w - 12; x += 24) { c.fillStyle = '#27304f'; c.fill(pl(x, 14, x + 9, 14, x + 17, 2, x + 8, 2)); } break;
      case 'schiff': toon(c, [[rr(w - 92, -78, 66, 74, 5), '#fff'], [rr(w - 98, -86, 78, 12, 4), '#e0303a'], [rr(w - 62, -118, 18, 34, 3), '#27304f'], [pa(`M-18 0 H${w + 14} C${w + 2} 34 ${w - 14} 52 ${w - 34} 62 H22 C4 48 -10 28 -18 0Z`), '#2f5fd0'], [rr(-20, -5, w + 38, 13, 4), '#ffc928']], 4); win(c, w - 84, -66, 22, 24, '#ffe29a'); win(c, w - 56, -66, 22, 24, '#ffe29a'); c.fillStyle = '#fff'; c.fillRect(6, 24, w - 34, 6); break;
      case 'basalt': case 'broesel': { const n = Math.round(w / 26), B = []; for (let i = 0; i < n; i++) B.push([rr(i * w / n, 0, w / n - 1, 24 + (i * 7 % 5) * 8, 4), i % 2 ? '#6b5062' : '#59414f']); toon(c, B, 3.4); ln(c, '#a5829a', 4, 4, 4, w - 6, 4); if (kind === 'broesel') { ln(c, '#ff8a2a', 3, w * .3, 4, w * .36, 18, w * .28, 28); ln(c, '#ff8a2a', 3, w * .66, 4, w * .6, 14, w * .7, 26); } break; }
      case 'ast': toon(c, [[pa(`M0 2 C${w * .3} -4 ${w * .7} 6 ${w} 0 V11 C${w * .7} 18 ${w * .3} 10 0 16Z`), '#a8623a'], [el(w * .82, 14, 30, 12), '#2f7d55'], [el(w * .15, 16, 24, 10), '#2f7d55']], 3.2); c.fillStyle = '#4fa56e'; c.fill(el(w * .8, 11, 18, 5)); c.fill(el(w * .14, 13, 14, 4)); break;
      case 'schaukel': toon(c, [[rr(0, 0, w, 14, 6), '#d89a56']], 3.2); ln(c, '#f4c98c', 3, 7, 4, w - 7, 4); break;
      case 'bambus': toon(c, Array.from({ length: 3 }, (_, i) => [rr(-4 + (i % 2) * 6, i * 9, w + 4, 11, 5), i % 2 ? '#c9a548' : '#e0c266']), 3); for (let x = 26; x < w - 8; x += 44) { ln(c, '#8f7030', 2.4, x, 2, x, 9); ln(c, '#8f7030', 2.4, x + 18, 11, x + 18, 18); } for (const x of [16, w - 24]) toon(c, [[rr(x, -3, 9, 34, 3), '#a9743f']], 2.2); break;
      case 'fels': toon(c, [[pl(0, 2, 12, 0, w * .5, -2, w - 12, 0, w, 3, w - 14, 46, w * .7, 86, w * .32, 92, 14, 52), '#4f566e']], 3.6); c.fillStyle = '#747c98'; c.fill(pl(4, 3, w * .5, 0, w - 4, 4, w * .62, 18, w * .2, 20)); c.fillStyle = '#5fae4a'; c.fill(pa(`M2 5 C${w * .2} -9 ${w * .8} -9 ${w - 2} 5 C${w * .8} 14 ${w * .7} 6 ${w * .5} 11 C${w * .35} 6 ${w * .2} 15 2 5Z`)); break;
      case 'longtail': toon(c, [[pa(`M-22 -8 H${w * .7} C${w * .86} -10 ${w} -30 ${w + 20} -84 L${w + 27} -80 C${w + 22} -16 ${w} 26 ${w * .8} 38 H20 C0 34 -16 16 -22 -8Z`), '#b5652f'], [pa(`M-20 -1 H${w * .72} C${w * .9} -4 ${w * .98} -20 ${w + 8} -40 L${w + 12} -30 C${w} 0 ${w * .9} 10 ${w * .74} 11 H-16Z`), '#35b6c4']], 3.6); toon(c, [[rr(0, -8, w * .72, 9, 4), '#e8b878']], 2.4); for (const [i, q] of [[0, '#ff4a6e'], [1, '#ffe14a'], [2, '#5fd86a']]) { ln(c, INK, 8, w + 10 + i * 4, -58 + i * -7, w + 24 + i * 2, -36 + i * -5); ln(c, q, 4.6, w + 10 + i * 4, -58 + i * -7, w + 24 + i * 2, -36 + i * -5); } ln(c, INK, 8, -18, -4, -28, 30); break;
      case 'floss': toon(c, Array.from({ length: Math.round(w / 22) }, (_, i) => [rr(i * 22, 0, 21, 20, 7), i % 2 ? '#c98f56' : '#b57a45']), 3.2); ln(c, '#f3e2bd', 4, 6, 10, w - 8, 10); break;
      case 'fluegel': toon(c, [[rr(0, 0, w, 13, 4), '#f6ead2'], [rr(w / 2 - 9, 10, 18, 14, 3), '#8a5a3a']], 3.2); for (let x = 12; x < w - 6; x += 18) ln(c, '#c9a878', 2.4, x, 2, x, 11); break;
      default: toon(c, [[rr(10, 10, 9, 34, 2), '#8a5526'], [rr(w - 19, 10, 9, 34, 2), '#8a5526'], [rr(0, 0, w, 18, 5), '#d89a56']], 3.2); ln(c, '#f4c98c', 3.4, 6, 5, w - 6, 5); for (let x = 36; x < w - 8; x += 38) ln(c, '#8a5526', 2.4, x, 2, x, 16);
    }
  }); return k;
}
function felsFuss(c, p) { // hohe Inseln ruhen auf einem Felsen im Wasser
  const x = p.x + p.w / 2, g = G.L.gaps.find(q => q.kind === 'water' && x > q.x0 && x < q.x1), y = g ? g.yb + g.sp + 4 : 0; if (y > p.y + 105) put(c, 'felsen', x, y + 2, 0, clamp((y - p.y - 50) / 59, 1, 1.7));
}
function drawPlat(c, p, t) {
  if (p.kind === 'unsichtbar' || p.gone) return; let a = p.nur ? 1 - p.nur.a : 1, sx = 0; if (a < .02) return;
  if (p.kind === 'puff') { a = p.sol ? 1 : .22; if (p.warn) sx = Math.sin(t * 50) * 2; } if (p.kind === 'broesel' && p.br > 0) sx = Math.sin(t * 60) * 3;
  if (p.kind === 'fels') felsFuss(c, p);
  c.globalAlpha = a; if (p.kind === 'rail') { drawRail(c, p); return; } const n = platProp(p.kind, p.w), boot = p.kind === 'longtail'; if (boot || p.kind === 'schiff') { const mx = p.x + p.w / 2, my = p.y + (p.fall || 0), f = (p.x0 ?? p.x) * .013 + (p.ph || 0) * 6; c.save(); c.translate(mx, my + Math.sin(t * 2.3 + f) * (boot ? 2.4 : 1.6)); c.rotate(Math.sin(t * 1.7 + f) * (boot ? .034 : .014)); c.translate(-mx, -my); } put(c, n, p.x + sx + (SPR[n + '0'] ? p.w / 2 : 0), p.y + (p.fall || 0), boot ? Math.round((p.ph || 0) * 3) % 3 : 0, boot && SPR[n + '0'] ? (p.w + 50) / 248 : 1); c.globalAlpha = 1; if (boot || p.kind === 'schiff') c.restore(); if (boot) welleVorn(c, p.x + p.w / 2, (p.y0 ?? p.y) + 19, p.w / 2 + 14, t);   // gerenderte Bilder sind mittig verankert
  if (p.kind === 'schaukel') { const e = p.pend; for (const s of [-1, 1]) for (const [w, q] of [[7, INK], [3.4, '#e8c98a']]) ln(c, q, w, e.x + s * (p.w / 2 - 10), e.y, p.x + p.w / 2 + s * (p.w / 2 - 10), p.y + 2); }
  if (p.kind === 'lift') { ln(c, 'rgba(18,20,31,.55)', 3, p.x + 8, p.y, p.x + 8, p.y - 900); ln(c, 'rgba(18,20,31,.55)', 3, p.x + p.w - 8, p.y, p.x + p.w - 8, p.y - 900); }
}

// ---------- Hintergründe: Panorama hinten, durchlaufende Kulisse vorn ----------
const BG = { // near: vordere Kulisse, low: etwas tiefer setzen, grade: Tönung oben, top: Himmelsfarbe ganz oben
  ost1: { near: 1, grade: ['#bfe6ff', .10] }, ost2: { grade: ['#dfeaf2', .10] }, dus1: { near: 1, low: 20, grade: ['#bfd8ff', .10] }, dus2: { near: 1, low: 20, grade: ['#bfd8ff', .10] }, atl1: { near: 1, grade: ['#cfeaff', .10] }, atl2: { grade: ['#fff2dc', .08] },
  lan1: { near: 1, grade: ['#cfe0f2', .08] }, lan2: { near: 1, grade: ['#5a4a4a', .16] }, lan3: { near: 1, grade: ['#e8e2d6', .08] }, tha1: { near: 1, grade: ['#c8f0ff', .06] }, tha2: { near: 1, grade: ['#d8f5d0', .06] }, tha3: { near: 1, grade: ['#ffd0a8', .10] }, boss1: { grade: ['#4a3a9a', .16] }, boss2: { grade: ['#fff4e4', .10] }
};
// Dunstschleier über der Kulisse: Sterne, Gegner und Figuren heben sich klar vom Hintergrund ab
const DUNST = { ost1: 'rgba(214,234,255,.26)', ost2: 'rgba(230,238,255,.10)', dus1: 'rgba(214,230,255,.22)', dus2: 'rgba(214,230,255,.18)', atl1: 'rgba(225,240,255,.18)', atl2: 'rgba(255,240,225,.08)', lan1: 'rgba(222,232,245,.18)', lan2: 'rgba(36,18,36,.20)', lan3: 'rgba(240,236,228,.14)', tha1: 'rgba(214,242,255,.24)', tha2: 'rgba(208,240,236,.30)', tha3: 'rgba(255,224,204,.16)', boss1: 'rgba(34,24,80,.14)' };
const loadBG = th => Promise.all([loadImg('b_' + th, `bg/${th}_0.webp`), BG[th].near ? loadImg('n_' + th, `bg/${th}_1.webp`) : 0]);
let raysC;
function rays(c, x, y, R, t, a) { // langsam drehender Strahlenkranz für Schätze
  if (!raysC) { raysC = mk(512, 512); const q = raysC.getContext('2d'); q.translate(256, 256); for (let i = 0; i < 14; i++) { q.save(); q.rotate(i * TAU / 14 + hash(i) * .2); q.fillStyle = rg(q, 0, 0, 256, 'rgba(255,255,255,.5)', 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)'); const w = .05 + hash(i + 9) * .07; q.beginPath(); q.moveTo(0, 0); q.lineTo(256, -256 * w); q.lineTo(256, 256 * w); q.fill(); q.restore(); } }
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); for (const [d, s] of [[1, 1], [-.6, .8]]) { c.save(); c.rotate(t * .035 * d); c.globalAlpha = a * s; c.drawImage(raysC, -R, -R, R * 2, R * 2); c.restore(); } c.restore();
}
const topC = {}; function topCol(th) { if (!topC[th]) { const q = mk(1, 1).getContext('2d'); q.drawImage(IMG['b_' + th], 0, 0, IMG['b_' + th].width, 3, 0, 0, 1, 1); const d = q.getImageData(0, 0, 1, 1).data; topC[th] = `rgb(${d[0]},${d[1]},${d[2]})`; } return topC[th]; }
const KRATER = { x: 1245, y: 424 };   // Krater im Lava-Panorama: Abstand von links, Höhe über der Bodenlinie
function drawBG(c, th, VW, VH, GY, cx, u, dy, t, a) { // u: Fortschritt 0..1 im Panorama
  const F = IMG['b_' + th]; if (!F) return; const B = BG[th], z = Math.max(1, (GY + 46) / 600, VW / 2260), W = 2300 * z, ox = sat(u) * (W - VW), y = GY - dy * .075, top = y - 600 * z, bot = top + 760 * z; c.globalAlpha = a;
  if (top > 0) { c.fillStyle = topCol(th); c.fillRect(0, 0, VW, top + 1); } const s = F.width / W; c.drawImage(F, ox * s, 0, VW * s, F.height, 0, top, VW, 760 * z); if (top > 0) { const q = topCol(th); c.fillStyle = lg(c, 0, top, 0, top + 110 * z, q, q.replace('rgb(', 'rgba(').replace(')', ',0)')); c.fillRect(0, top, VW, 110 * z); } if (bot < VH) c.drawImage(F, ox * s, F.height - 2, VW * s, 1, 0, bot - 1, VW, VH - bot + 2);
  if (th === 'ost1') for (const [mx, my, k, sp] of [[808, 222, .41, .5], [1052, 220, .395, -.42]]) { const X = mx * z - ox, Y = y - my * z; if (X > -120 && X < VW + 120) for (let w = 0; w < 4; w++) put(c, 'wing', X, Y, 0, k * z, 1, t * sp + w * TAU / 4); }
  if (th === 'lan2') vulkan(c, KRATER.x * z - ox, y - KRATER.y * z, z, t, a, VW);
  if (th === 'boss2') { const X = VW * .5, Y = GY - 120, R = Math.max(VW, 900) * .5; c.save(); c.beginPath(); c.rect(0, 0, VW, Math.max(0, y - 150 * z)); c.clip(); ['#ff5a5f', '#ff9a3c', '#ffe14a', '#4fd37a', '#3fb8ff', '#9a7bff'].forEach((q, i) => { c.globalAlpha = a * .42; c.strokeStyle = q; c.lineWidth = 15; c.beginPath(); c.arc(X, Y, R - i * 15, Math.PI, TAU); c.stroke(); }); c.restore(); }
  if (th === 'boss1') { const f = Math.floor(t / 2.7), v = t / 2.7 - f; if (hash(f) > .3 && v < .16) { const X = VW * hash(f + 3); c.globalAlpha = a * (1 - v * 6); bolt(c, X, -20, y - 190 * z, 4, f + Math.floor(v * 20)); c.globalAlpha = a * (.4 - v * 2.4); c.fillStyle = '#cfc4ff'; c.fillRect(0, 0, VW, VH); } }
  c.globalAlpha = a; const N = IMG['n_' + th]; if (N) { const k = .34, y1 = GY - dy * .3 + (B.low || 0), x0 = -((cx * k) % 2000 + 2000) % 2000, sc = N.width / 2000; for (let x = x0; x < VW; x += 2000) { const l = Math.max(0, -x), w = Math.min(2000 - l, VW - x - l); if (w <= 0) continue; const e = y1 + 219; c.drawImage(N, l * sc, 0, w * sc, N.height, x + l, y1 - 420, w + .6, 640); if (e < VH) c.drawImage(N, l * sc, N.height - 3, w * sc, 1, x + l, e - 1, w + .6, VH - e + 2); } } if (DUNST[th]) { c.fillStyle = DUNST[th]; c.fillRect(0, 0, VW, VH); } c.globalAlpha = 1;
}
// Rail zum Grinden: ein Stahlrohr, das an beiden Enden in den Boden taucht, mit Stützen bis genau auf den Boden darunter
function drawRail(c, p) {
  const L = G.L, y = x => p.y + (x - p.x) * (p.sl || 0), l = G.cam.x - 60, r = G.cam.x + VW + 60, e = p.x + p.w, tief = x => { const g = L.raw(x); return g === Infinity ? y(x) + 78 : Math.max(g, y(x) + 20); };
  if (e < l || p.x > r) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const n = Math.max(1, Math.round((p.w - 120) / 170)), hoch = [];
  for (let i = 0; i <= n; i++) { const x = p.x + 60 + i * (p.w - 120) / n; if (x > l && x < r) hoch.push(x); }
  const strich = (f, b) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(); }, stuetzen = () => { c.beginPath(); for (const x of hoch) { c.moveTo(x, y(x) + 6); c.lineTo(x, tief(x)); } };
  stuetzen(); strich(INK, 14); stuetzen(); strich('#7f8cad', 8); c.beginPath(); for (const x of hoch) { c.moveTo(x - 1.6, y(x) + 14); c.lineTo(x - 1.6, tief(x) - 8); } strich('#b9c4de', 2.6);
  for (const x of hoch) toon(c, [[rr(x - 15, tief(x) - 6, 30, 9, 3), '#ffc53a']], 2.8);
  const rohr = () => { c.beginPath(); c.moveTo(p.x - 24, tief(p.x - 24) + 2); c.lineTo(p.x - 24, y(p.x) + 26); c.quadraticCurveTo(p.x - 24, y(p.x) + 5, p.x, y(p.x) + 5); c.lineTo(e, y(e) + 5); c.quadraticCurveTo(e + 24, y(e) + 5, e + 24, y(e) + 26); c.lineTo(e + 24, tief(e + 24) + 2); };
  rohr(); strich(INK, 17); rohr(); strich('#ff6a3c', 11); c.beginPath(); c.moveTo(p.x, y(p.x) + 2); c.lineTo(e, y(e) + 2); strich('#ffd0a8', 3); c.restore();
}
function vulkan(c, x, y, z, t, a, VW) { // Lavafontäne, fliegende Brocken und Aschewolken über dem Krater, alles gemalt
  if (x < -500 || x > VW + 500 || !SPR.speier0) return; c.save(); c.translate(x, y); c.scale(z, z); glow(c, 0, -10, 300 + Math.sin(t * 5) * 20, '#ff6a2a', a * .9);
  for (let i = 6; i >= 0; i--) { const u = (t * .045 + i / 7) % 1; c.globalAlpha = a * Math.min(1, u * 9, (1 - u) * 3); put(c, 'rauch', Math.sin(i * 9 + t * .3) * 22 * u + u * u * 260, -52 - u * 330, i % 3, .62 + u * 1.5, i & 1 ? 1 : -1, Math.sin(t * .4 + i * 2) * .12); }
  c.globalAlpha = a; put(c, 'speier', 0, 14, [1, 2, 3, 2, 1, 0][Math.floor(t * 6) % 6], 1.05 + Math.sin(t * 3) * .05);
  for (let i = 0; i < 8; i++) { const T = 1.5 + hash(i) * .8, w = t / T + hash(i + 40), n = Math.floor(w), u = w - n, vx = (hash(i * 7 + n) - .5) * 460, vy = -(330 + hash(i * 5 + n + 90) * 170), py = vy * u * T * .8 + 330 * (u * T) ** 2 * .8; c.globalAlpha = a * Math.min(1, u * 12, (1 - u) * 6); put(c, 'lbombe', vx * u, py - 30, (i + n) % 6, .5 + hash(i + 20) * .35, 1, Math.atan2(vy * .8 + 528 * u * T, vx / T) - Math.PI / 4); } c.restore();
}

function welleVorn(c, x, y, b, t) { // Wasser vor dem Rumpf, damit Boote darin liegen statt darauf
  const w = k => y + Math.sin(k / 16 + t * 2.6) * 2.4, P = new Path2D(); P.moveTo(x - b, w(x - b)); for (let k = x - b; k <= x + b; k += 8) P.lineTo(k, w(k)); P.quadraticCurveTo(x, y + 30, x - b, w(x - b)); c.fillStyle = 'rgba(53,207,200,.9)'; c.fill(P);
  c.beginPath(); for (let k = x - b - 6; k <= x + b + 6; k += 8) k === x - b - 6 ? c.moveTo(k, w(k)) : c.lineTo(k, w(k)); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 3.4; c.stroke();
}

// ---------- Meer ----------
const LAVASEE = ['#ffd25e', '#ff8a2c', '#d23a18', '#6a1218'];
const SEE = ['#7fdcd2', '#2b9fae', '#0f6a86', '#0b3f5e'];
const THASEE = ['#a4f3df', '#35cfc8', '#1290b4', '#0b4f7a'];
function drawSea(c, L, cam, VW, VH, t) {
  const lava = L.lavasee, farben = lava ? LAVASEE : G.id === 'tha' ? THASEE : SEE;
  let x0 = Math.max(0, Math.floor(cam.x / 14) * 14 - 14); const x1 = cam.x + VW + 28; const pts = [];
  const flush = () => { if (pts.length < 4) { pts.length = 0; return; } const n = pts.length, B = cam.y + VH + 50; let mn = 1e9; for (let i = 1; i < n; i += 2) mn = Math.min(mn, pts[i]);
    const wave = (o, k) => { const p = new Path2D(); p.moveTo(pts[0], B); for (let i = 0; i < n; i += 2) p.lineTo(pts[i], pts[i + 1] + o + (k ? Math.sin(pts[i] / (70 + k * 22) + t * (1.4 + k * .3) + k * 2) * (6 + k * 3) : 0)); p.lineTo(pts[n - 2], B); p.closePath(); return p; };
    const p = wave(0, 0); c.fillStyle = lg(c, 0, mn, 0, mn + 430, ...farben); c.globalAlpha = .97; c.fill(p); c.globalAlpha = 1; c.save(); c.clip(p);
    for (let k = 1; k < 9; k++) { c.fillStyle = lava ? `rgba(150,20,10,${.15 + k * .02})` : `rgba(8,52,84,${.13 + k * .01})`; const q = wave(k * 40, k); c.fill(q); c.strokeStyle = lava ? `rgba(255,225,130,${.5 / k})` : `rgba(210,250,246,${.38 / k})`; c.lineWidth = Math.max(1.6, 5 - k); c.stroke(q); }
    // Lichtflecken und Gischtstreifen
    for (let j = Math.floor(cam.x / 58); j * 58 < x1; j++) { const X = j * 58 + hash(j) * 40, g = L.ground(X, t); if (g > 1e5) continue; const Y = g + 18 + hash(j + 4) * 120, w = 12 + 20 * Math.abs(Math.sin(t * 1.6 + j)); c.fillStyle = `rgba(255,250,225,${.5 - hash(j + 4) * .34})`; dot(c, X, Y, w, 1.8); }
    c.restore(); c.lineJoin = 'round'; const L2 = (col, w, dy) => { c.beginPath(); for (let i = 0; i < n; i += 2) i ? c.lineTo(pts[i], pts[i + 1] + dy) : c.moveTo(pts[i], pts[i + 1] + dy); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; L2(INK, 5, 0); L2(lava ? 'rgba(255,170,70,.85)' : 'rgba(190,245,240,.8)', 13, 9); L2(lava ? '#fff3b0' : '#fff', 7, 6);
    for (let i = 0; i < n; i += 2) { const X = pts[i], h = hash(X); if (L.seaAmp(X) && h > .72 && Math.abs(Math.sin(X / 135 + t * .95)) < .55) { c.fillStyle = 'rgba(255,255,255,.75)'; dot(c, X, pts[i + 1] + 14 + h * 20, 9 + h * 10, 2.4); } }
    for (let k = Math.ceil((pts[0] / 135 + t * .95) / TAU - .5); ; k++) { // gemalte Schaumkrone auf jedem Wellenberg
      const X = 135 * (Math.PI / 2 + k * TAU - t * .95); if (X > pts[n - 2] + 60) break; const a = L.seaAmp(X), q = clamp(.34 + a / 110, .4, 1), b = 118 * q; if (a < 10 || !L.isSea(X - b) || !L.isSea(X + b)) continue;
      const s = Math.atan((L.ground(X + 30, t) - L.ground(X - 30, t)) / 60); if (isFinite(s)) put(c, lava ? 'lschaum' : 'schaum', X, L.ground(X, t) + 14 * q, ((k % 2) + 2) % 2, q * (1 + Math.sin(t * 2.2 + k) * .04), 1, s);
    } pts.length = 0; };
  const rand = (x, d) => { let q = x; while (Math.abs(q - x) < 16 && L.isSea(q + d)) q += d; pts.push(q + d * 3, L.ground(x, t)); };      // bis genau an die Uferkante
  for (let x = x0; x <= x1; x += 14) { if (L.isSea(x)) { if (!pts.length) rand(x, -1); pts.push(x, L.ground(x, t)); } else { if (pts.length) rand(x - 14, 1); flush(); } } flush();
}
function grube(c, g, bot) { // Rückwand der Grube: derselbe Boden wie davor, nach unten immer dunkler
  const m = G.L.M[clamp(Math.floor(g.x0 / ST) - 1, 0, G.L.M.length - 1)], M = MAT[m] || MAT.grass, w = g.x1 - g.x0, H = Math.max(0, bot - g.y); c.fillStyle = pattern(c, MAT[m] ? m : 'grass'); c.fillRect(g.x0, g.y + 6, w, H);
  for (const [x, d] of [[g.x0, 1], [g.x1, -1]]) { c.fillStyle = `rgba(${M.sh},.35)`; c.beginPath(); c.moveTo(x, g.y + 6); c.lineTo(x + d * 26, g.y + 6); c.lineTo(x + d * 46, bot); c.lineTo(x, bot); c.fill(); }
  return lg(c, 0, g.y + 6, 0, g.y + 230, `rgba(${M.sh},.5)`, 'rgba(16,14,34,.96)');
}
function drawGap(c, g, cam, VH, t) { // Wasser, Lava oder Abgrund in Lücken
  const y = g.yb + g.sp, bot = cam.y + VH + 40; if (g.kind === 'void') { const l = G.L.raw(g.x0 - 12); if (g.yb - g.y > 60 || (l !== Infinity && Math.abs(l - g.y) > 60)) { const y0 = Math.min(g.y, g.yb) + 24; c.fillStyle = lg(c, 0, y0, 0, y0 + 300, 'rgba(24,18,52,0)', 'rgba(24,18,52,.55)', 'rgba(20,14,40,.82)'); c.fillRect(g.x0, y0, g.x1 - g.x0, Math.max(0, bot - y0)); return; }      // offener Absprung: nach unten dunkler, damit die Tiefe zu sehen ist
    c.fillStyle = G.id === 'boss' ? lg(c, 0, g.y + 60, 0, g.y + 460, 'rgba(40,26,96,0)', 'rgba(40,26,96,.75)') : grube(c, g, bot); c.fillRect(g.x0, g.y + 6, g.x1 - g.x0, Math.max(0, bot - g.y)); if (G.id !== 'boss') ln(c, INK, 3, g.x0, g.y + 8, g.x1, g.y + 8); return; }
  if (g.kind === 'lava' && IMG.lavasee && !G.L.lavasee) { const im = IMG.lavasee, W = 480, H = W * im.height / im.width, o = (t * 26) % W, Y = y - 24 + Math.sin(t * 1.8 + g.x0) * 2; glow(c, (g.x0 + g.x1) / 2, y + 10, (g.x1 - g.x0) * .8 + 120, '#ff6a1e', .7); c.save(); c.beginPath(); c.rect(g.x0 - 2, Y - 10, g.x1 - g.x0 + 4, bot - Y + 10); c.clip(); c.fillStyle = '#b00812'; c.fillRect(g.x0 - 2, Y + H - 4, g.x1 - g.x0 + 4, Math.max(0, bot - Y - H + 4)); for (let X = Math.floor((g.x0 - o) / W) * W + o; X < g.x1; X += W) c.drawImage(im, X, Y, W + 1, H); c.restore(); return; }
  const la = g.kind === 'lava', x0 = g.x0 - 3, x1 = g.x1 + 3, w = (x, k) => Math.sin(x / 38 + t * (la ? 1.6 : 2.6) + k) * (la ? 5 : 4) + Math.sin(x / 17 - t * 2 + k) * 2; if (la) glow(c, (x0 + x1) / 2, y + 10, (x1 - x0) * .8 + 120, '#ff6a1e', .8);
  const W = (o, k) => { const p = new Path2D(); p.moveTo(x0, bot); for (let x = x0; x < x1; x += 10) p.lineTo(x, y + o + w(x, k)); p.lineTo(x1, y + o + w(x1, k)); p.lineTo(x1, bot); p.closePath(); return p; }, fl = G.id === 'dus' ? ['#7fa9c4', '#3f7396', '#1f4460', '#12293c'] : G.id === 'ost' ? ['#8fc6d6', '#4a93ac', '#255a74', '#16384a'] : G.id === 'tha' ? THASEE : SEE;
  c.fillStyle = la ? lg(c, 0, y, 0, y + 240, '#ffd25e', '#ff8a2c', '#d23a18', '#6a1218') : lg(c, 0, y, 0, y + 260, ...fl); c.fill(W(0, 0)); c.save(); c.clip(W(0, 0)); for (let k = 1; k < 9; k++) { c.fillStyle = la ? `rgba(150,20,10,${.14 + k * .025})` : 'rgba(8,40,66,.16)'; const q = W(k * 30, k * 1.9); c.fill(q); c.strokeStyle = la ? 'rgba(255,220,120,.4)' : 'rgba(230,250,255,.3)'; c.lineWidth = 2.4; c.stroke(q); }
  if (la) for (let i = 0; i < (x1 - x0) / 70; i++) { const X = x0 + ((hash(i + g.x0) * (x1 - x0) + t * 14) % (x1 - x0)), Y = y + 16 + w(X, 0) + hash(i + 3) * 26; c.fillStyle = '#4a1c14'; c.fill(el(X, Y, 13 + hash(i) * 12, 4.5)); c.fillStyle = '#6e2c1c'; c.fill(el(X - 2, Y - 1.4, 10 + hash(i) * 9, 2.4)); } c.restore();
  c.beginPath(); for (let x = x0; x <= x1; x += 10) { const Y = y + w(x, 0) + 2; x === x0 ? c.moveTo(x, Y) : c.lineTo(x, Y); } c.strokeStyle = la ? '#fff3b0' : 'rgba(255,255,255,.92)'; c.lineWidth = 4.4; c.stroke();
  for (let i = 0; i < (x1 - x0) / 55; i++) { const u = (t * .5 + hash(i + g.x0)) % 1, X = x0 + 14 + hash(i * 3 + g.x0) * (x1 - x0 - 28); c.globalAlpha = 1 - u; c.fillStyle = la ? '#ffe08a' : '#dff8ff'; dot(c, X, y + 30 - u * 24, 2 + u * 5); } c.globalAlpha = 1;
}

// ---------- Kreaturen & Fahrzeuge (beweglich gezeichnet) ----------
function drawSheep(c, e, t) {
  const q = t * 8 + e.x0, sq = e.sq || 0, hop = e.walk ? Math.abs(Math.sin(q)) * 2.4 : 0; c.save(); c.translate(e.x, e.y); c.scale((e.f || 1) * (1 + sq * .25), 1 - sq * .4);
  c.translate(0, -hop * .6); put(c, 'schafl', 0, 0, e.walk ? Math.floor(q / TAU * 6) % 6 : 1);
  c.restore();
}
function drawCamel(c, ph, air) { // Timms Laufzyklus, 8 Bilder; im Sprung gestreckter Galopp
  put(c, 'cam', 0, 0, air ? 4 : Math.floor((ph - Math.floor(ph)) * 8));
}
function drawWhale(c, e, t) { c.save(); c.translate(e.x, e.y + 12 + Math.sin(t * 1.6) * 8); c.rotate(Math.sin(t * 1.6 + 1) * .03); put(c, 'whale', 0, 0); c.restore(); }
function froh(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); gmid(c, 'froh', 0, 0, 1.15); c.restore(); }   // besiegte Bandenmitglieder: weiße, lachende Wolke
function bolt(c, x, y0, y1, w, seed, col = '#fff') { const p = [x, y0]; for (let y = y0 + 40; y < y1; y += 40) p.push(x + (hash(y + seed) - .5) * 60, y); p.push(x, y1); ln(c, 'rgba(80,190,255,.45)', w * 3.4, ...p); ln(c, '#5fd0ff', w * 1.7, ...p); ln(c, col, w * .8, ...p); }
