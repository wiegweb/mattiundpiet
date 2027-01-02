// ============ Welt zeichnen: Boden, Plattformen, Hintergrund, Kreaturen ============
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- Boden in Kacheln vorrendern ----------
const CW = 640; let chunks = new Map();
// tex: Texturbild, deep: Farbe ganz unten, sh: Schichtschatten
const MAT = {
  grass: { tex: 'erde', deep: '#2a1409', sh: '34,14,6' }, mud: { tex: 'watt', deep: '#3a2f24', sh: '40,30,20' }, pflaster: { tex: 'kai', deep: '#25211e', sh: '20,18,22' }, promenade: { tex: 'kai', deep: '#25211e', sh: '20,18,22' },
  sand: { tex: 'sand', deep: '#8a5a2c', sh: '110,62,22' }, asche: { tex: 'asche', deep: '#121315', sh: '6,7,10' }, lava: { tex: 'lava', deep: '#140c0b', sh: '10,6,8' }, steg: { tex: 'sand', deep: '#5a3a1c', sh: '50,28,10' }, cloud: { tex: 'wolke', deep: '#5d489e', sh: '92,72,170' }, bogen: { tex: 'wolke', deep: '#8f7bd2', sh: '120,96,200' }, sea: { tex: 'sand', deep: '#0b3a58', sh: '0,0,0' },
  granit: { tex: 'granit' }, grau: { tex: 'grau' }, kalk: { tex: 'kalk' }, ksand: { tex: 'ksand' }, kwand: { tex: 'kwand' }      // Korsika: Fels und Meeresboden
};
const patC = {}; function pattern(c, m) { const n = MAT[m].tex, im = IMG['t_' + n]; if (!im) return MAT[m].deep; const p = patC[n] || (patC[n] = c.createPattern(im, 'repeat')); return p; }
const loadTex = m => loadImg('t_' + MAT[m].tex, `bg/t_${MAT[m].tex}.webp`);
const GRAS = ['#1f5e22', '#2c7a28', '#3b9630', '#57b23a', '#7ccb45', '#a6e25c'], HALM = ['#7d8a4a', '#9fae62', '#c2cb86', '#dfe0a8'];
function chunk(L, k) {
  let q = chunks.get(k); if (q) return q;
  const x0 = k * CW, i0 = Math.floor((x0 - 210) / ST), i1 = Math.ceil((x0 + CW + 210) / ST); const runs = []; let run = null, mn = 1e9, mx = -1e9;
  for (let i = i0; i <= i1; i++) {
    const y = i < 0 ? L.S[0] : L.S[i], m = i <= 0 ? L.M[1] : L.M[Math.min(i, L.M.length - 1)];
    if (i >= L.H.length || y !== y || m === 'sea') { run = null; continue; }
    if (!run || run.m !== m) { const prev = run; run = { m, p: [] }; runs.push(run); if (prev) {
      run.p.push(prev.p[prev.p.length - 2], prev.p[prev.p.length - 1]);
      if (Math.abs(run.p[1]-y)<24) run.links=prev;
    } }
    const n = run.p.length; if (n && Math.abs(run.p[n - 1] - y) > 24) run.p.push(i * ST - 5, run.p[n - 1], i * ST - 5, y); run.p.push(i * ST, y); mn = Math.min(mn, y); mx = Math.max(mx, y);
  }
  if (!runs.length) { q = { cv: null, runs: [] }; chunks.set(k, q); if (chunks.size > 7) chunks.delete(chunks.keys().next().value); return q; }
  // geglättete Höhe: Bezug für die dunkler werdenden Erdschichten
  const sm = []; for (let x = x0 - 200; x <= x0 + CW + 200; x += 40) { let s = 0, n = 0; const h0 = L.S[clamp(Math.round(x / ST), 0, L.H.length - 1)]; for (let d = -260; d <= 260; d += 40) { const h = L.S[clamp(Math.round((x + d) / ST), 0, L.H.length - 1)]; if (h === h && !(Math.abs(h - h0) > 600)) { s += h; n++; } } sm.push(x, n ? s / n : (sm[sm.length - 1] ?? mx)); mx = Math.max(mx, sm[sm.length - 1] - 60); }
  // Die Wolkentextur muss im gemeinsamen Hochformat bis unter die Arena reichen.
  const tiefe = runs.some(r=>r.m==='cloud') ? 1570 : 470;
  const top = mn - 80, bot = Math.max(mx + 60, ...sm.filter((_, i) => i & 1)) + tiefe, cv = mk((CW + 2) * RS, (bot - top) * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(-(x0 - 1), -top);
  // Gleiche Höhenkurve für beide Materialien, auch an Kachelgrenzen.
  const gy = x => L.sicht(x);
  for (const r of runs) if (r.links) {
    const p = r.links.p, a = r.p, X = a[0], links = p.slice(-24,-2);
    r.naht = { x:X, y:a[1], m:r.links.m };
    p.push(...a.slice(2,24));
    a.unshift(...links);
  }
  for (const r of runs) {
    if (r.p.length < 4) continue;
    const P = new Path2D(), T = new Path2D(), a = r.p, n = a.length;
    P.moveTo(a[0], bot + 40); T.moveTo(a[0], a[1]);
    for (let i=0; i<n; i+=2) { P.lineTo(a[i], a[i+1]); T.lineTo(a[i], a[i+1]); }
    P.lineTo(a[n-2], bot+40); P.closePath();
    const u = r.naht, ctx = u ? mk(cv.width,cv.height).getContext('2d') : c;
    if (u) ctx.setTransform(c.getTransform());
    ground(ctx,r.m,P,T,a,bot,x0,CW,x=>Number.isFinite(gy(x))?gy(x):null,sm,L.id==='atl' && !L.D.bonus);
    if(u) {
      if (G.id === 'tha' || u.m !== 'steg' && r.m !== 'steg') Ufer.mischen(ctx,u.x,u.y,1,62,MAT[u.m]?.tex === MAT[r.m]?.tex); else if (r.m === 'steg') { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(u.x - 2000, top - 50, 2000, bot - top + 200); ctx.restore(); }
      c.save(); c.resetTransform(); c.drawImage(ctx.canvas,0,0); c.restore();
      Ufer.streuen(c,u.x,gy,u.m,r.m);
      if (u.m === 'steg' && G.id !== 'tha') { const X = u.x - 11 * ST, Y = (gy(X) ?? u.y) + 13; for (const [f, w, d] of [[INK, 32, 0], ['#8a5c3a', 24, 0], ['#a87650', 7, -6]]) { c.fillStyle = f; c.fillRect(X - w / 2 + d, Y, w, bot - Y); } }      // Steg endet an einem Pfosten
    }
  }
  q = { cv, top, h: bot - top, bot }; chunks.set(k, q); if (chunks.size > 7) chunks.delete(chunks.keys().next().value); return q;
}
const halm = (p, x, y, h, w, b) => { p.moveTo(x - w, y); p.quadraticCurveTo(x - w * .4 + b * .25, y - h * .55, x + b, y - h); p.quadraticCurveTo(x + w * .5 + b * .35, y - h * .45, x + w, y); p.closePath(); };
function ground(c, m, P, T, a, bot, x0, wid, gy, sm, ohneHafer = false) {
  const M = MAT[m], xa = a[0], xb = a[a.length - 2], S = (col, w, dy = 0) => { c.save(); c.translate(0, dy); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'butt'; c.stroke(T); c.restore(); }, each = (d, fn) => { for (let j = Math.floor((x0 - 60) / d); j * d < x0 + wid + 60; j++) { const X = j * d; if (X < xa || X > xb) continue; const y = gy(X); if (y !== null) fn(X, y, hash(j * 1.7 + d), hash(j * 3.1 + 7 + d), j); } };
  // Kontur (seitlich nur an echten Kanten, nicht wo bloß der Belag wechselt), Textur, dunkler werdende Schichten
  if (m === 'cloud') { c.save(); c.translate(0, 34); c.fillStyle = pattern(c, m); c.fill(P); c.restore(); wolken(c, a, x0, wid, gy, each); return; }
  c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(T); c.fillStyle = M.deep; c.fill(P); c.fillStyle = pattern(c, m); c.fill(P); c.save(); c.clip(P);
  if (!M.wand) for (const [d, al] of [[64, .20], [128, .22], [196, .26], [264, .36]]) { c.beginPath(); c.moveTo(sm[0], bot + 50); for (let i = 0; i < sm.length; i += 2) c.lineTo(sm[i], sm[i + 1] + d + Math.sin(sm[i] * .013 + d) * 11 + Math.sin(sm[i] * .031 + d * 2) * 6); c.lineTo(sm[sm.length-2], bot + 50); c.closePath(); c.fillStyle = `rgba(${M.sh},${al})`; c.fill(); }
  if (!M.wand) for (const [d, al] of [[300, .3], [340, .45], [380, .6], [420, 1]]) { c.beginPath(); c.moveTo(sm[0], bot + 50); for (let i = 0; i < sm.length; i += 2) c.lineTo(sm[i], sm[i + 1] + d + Math.sin(sm[i] * .011 + d) * 9); c.lineTo(sm[sm.length-2], bot + 50); c.closePath(); c.fillStyle = al < 1 ? `rgba(${hex(M.deep)},${al})` : M.deep; c.fill(); }
  if (M.mal) M.mal(S, each, c, P);
  else if (m === 'grass') {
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
    if (G.id === 'tha' || G.id === 'tur') {      // dasselbe Wasser wie in den Lücken daneben
      const y = (gy(clamp(x0 + wid / 2, xa, xb)) ?? 550) + 20, W = (o, k) => { const p = new Path2D(); p.moveTo(x0 - 4, bot + 40); for (let x = x0 - 4; x <= x0 + wid + 14; x += 10) p.lineTo(x, y + o + lueckeWelle(x, 0, k)); p.lineTo(x0 + wid + 14, bot + 40); p.closePath(); return p; };
      c.save(); c.clip(P); c.fillStyle = '#123f5c'; c.fillRect(x0 - 4, y - 30, wid + 20, 60); c.fillStyle = lg(c, 0, y, 0, y + 260, ...TIEF); c.fill(W(0, 0)); for (let k = 1; k < 9; k++) { const q = W(k * 30, k * 1.9); c.fillStyle = 'rgba(8,40,66,.16)'; c.fill(q); c.strokeStyle = 'rgba(230,250,255,.3)'; c.lineWidth = 2.4; c.stroke(q); } c.restore(); S('rgba(14,24,48,.35)', 46, 24);
    } else { { const y = gy(x0 + wid / 2) ?? 600; c.fillStyle = lg(c, 0, y + 30, 0, y + 430, ...(G.id === 'tur' || G.id === 'tha' ? ['#1d6f93', '#1a86a8', '#0f5f86', '#0b3f62'] : ['#2b6d86', '#1b5876', '#0f4666', '#0b3450'])); c.fill(P); } S('rgba(14,24,48,.5)', 46, 24); S('rgba(8,46,74,.45)', 40, 92); S('rgba(8,40,70,.4)', 36, 150); S('rgba(230,252,255,.85)', 4, 62); S('rgba(200,244,250,.35)', 3, 112); }
    each(88, (x, y) => { c.fillStyle = INK; c.fillRect(x - 11.4, y + 10, 22.8, 340); c.fillStyle = '#b07c49'; c.fillRect(x - 9, y + 10, 18, 340); c.fillStyle = '#d3a068'; c.fillRect(x - 9, y + 10, 6, 340); c.fillStyle = '#8a5a34'; c.fillRect(x + 4, y + 10, 5, 340); }); S('#8a6238', 9, 27); S('rgba(30,16,6,.8)', 2.4, 32);
    each(27, (x, y, h) => { const y2 = gy(x + 24) ?? y; c.fillStyle = ['#c79a66', '#b98a57', '#d3a975'][Math.floor(h * 3)]; c.fill(pl(x, y, x + 25, y2, x + 25, y2 + 15, x, y + 15)); c.fillStyle = 'rgba(255,240,205,.5)'; c.fill(pl(x, y, x + 25, y2, x + 25, y2 + 4, x, y + 4)); ln(c, '#6e4a28', 2, x, y, x, y + 15); }); S('rgba(60,30,10,.8)', 3, 17); S('rgba(40,22,14,.4)', 18, 27); S('rgba(40,22,14,.25)', 18, 44);
  }
  c.restore();
  if (m === 'grass') { const U = GRAS.map(() => new Path2D()), I = new Path2D(); each(6, (x, y, h, h2, j) => { const H = 6 + h * 9, b = (h2 - .4) * 8; halm(I, x, y + 4, H + 2.6, 3.8, b); halm(U[2 + Math.abs(j) % 4], x, y + 4, H, 2.5, b); }); c.fillStyle = '#143a14'; c.fill(I); for (let i = 2; i < 6; i++) { c.fillStyle = GRAS[i]; c.fill(U[i]); } }
  else if ((m === 'sand' && !ohneHafer) || m === 'asche') each(m === 'sand' ? 118 : 210, (x, y, h, h2, j) => { // Strandhafer bzw. karge Büschel
    if (h < (m === 'sand' ? .42 : .55) || Math.abs(x + 12 - (G.L?.kor?.zeug?.x ?? 1e9)) < 105 || (G.L?.raum || []).some(e => x > e.ox - 60 && x < e.ox + e.bw) || (G.L?.verst || []).some(v => v.art === 'vulkan' && x > v.x0 - 430 && x < v.x1 + 430)) return; const n = 9 + Math.floor(h2 * 8), U = HALM.map(() => new Path2D()), I = new Path2D(); for (let i = 0; i < n; i++) { const r = hash(j * 13 + i), H = (m === 'sand' ? 24 : 12) + r * (m === 'sand' ? 32 : 14), b = (i / n - .38) * 34 + r * 10; halm(I, x + i * 2.6, y + 4, H + 3, 3.2, b); halm(U[i % 4], x + i * 2.6, y + 4, H, 2, b); } c.fillStyle = m === 'sand' ? '#4a4a26' : '#1c2a12'; c.fill(I); U.forEach((u, i) => { c.fillStyle = m === 'sand' ? HALM[i] : GRAS[i + 1]; c.fill(u); }); });
}
function wolken(c, a, x0, wid, gy, each) { // Wolkenkante im Strich der gemalten Wolken: Kontur, Schattensichel, weiße Fläche
  const B = [], U = [], n = a.length; each(74, (x, y, h, h2) => U.push([x + h * 24, y + 66 + h2 * 18, 36 + h * 14])); each(44, (x, y, h, h2) => B.push([x, y + 25 + h2 * 6, 29 + h * 13]));
  for (const [on, ex, ey, d] of [[a[0] > x0 - 60, a[0], a[1], 1], [a[n - 2] < x0 + wid + 60, a[n - 2], a[n - 1], -1]]) if (on) for (let k = 22; k >= 0; k--) U.push([ex + d * (14 + hash(k+ex)*16), ey + 96 + k * 42, 33+hash(k+ex+37)*12]);
  if (a[0] > x0 - 60) B.unshift([a[0] + 13, a[1] + 40, 27]); if (a[n - 2] < x0 + wid + 60) B.push([a[n - 2] - 13, a[n - 1] + 40, 27]);
  for (const [x, y, r] of U) { c.fillStyle = '#8f7dd0'; c.fill(el(x, y, r + 2)); } for (const [x, y, r] of U) { c.fillStyle = '#b5a4ea'; c.fill(el(x, y, r)); c.fillStyle = '#c9bbf4'; c.fill(el(x - r * .1, y - r * .16, r * .84)); }
  c.fillStyle = INK; for (const [x, y, r] of B) c.fill(el(x, y, r + 2.4)); for (const [x, y, r] of B) { c.fillStyle = '#d2c5f6'; c.fill(el(x, y, r)); c.fillStyle = '#fff'; c.fill(el(x - r * .09, y - r * .15, r * .86)); }
}

// ---------- Plattformen ----------
const platName = (kind, w) => 'pl_' + (kind === 'puff' && w !== 130 ? 'wolke' : kind) + w;
const platProp = (kind, w) => platName(kind, bildbreite(kind, w));
// Jeder Ort lädt nur eigene Bildbögen. Fehlt eine Breite, das nächstpassende
// Bild am Mittelpunkt auf die volle Trittfläche ziehen, ohne die Höhe zu ändern.
function bildbreite(kind, w) {
  // Die kleinen Atlasvarianten verschieben nur den Anker. Das zentrierte
  // Original auf die tatsächliche Breite skalieren, auch beim Vorladen.
  if (kind === 'bambus' && w <= 200) return 200;
  if (kind === 'fels') return 150;
  if (SPR[platName(kind,w) + '0']) return w;
  const basis = kind === 'puff' ? 'wolke' : kind, name = 'pl_' + basis;
  let beste = w, abstand = Infinity;
  for (const k in SPR) if (k.startsWith(name) && k.endsWith('0')) {
    const b = Number(k.slice(name.length,-1)), d = Math.abs(b-w);
    if (b > 0 && d < abstand) { beste = b; abstand = d; }
  }
  return beste;
}
function felsFuss(c, p) { // hohe Inseln ruhen auf einem Felsen im Wasser
  const x = p.x + p.w / 2, g = G.L.gaps.find(q => q.kind === 'water' && x > q.x0 && x < q.x1), y = g ? g.yb + g.sp + 4 : 0; if (y > p.y + 105) put(c, 'felsen', x, y + 2, 0, clamp((y - p.y - 50) / 59, 1, 1.7));
}
// Morsche Trittfläche: Risse und eine ausgebrochene Ecke zeigen vorher, dass sie nicht lange hält
function risse(c, p, sx) {
  const n = Math.max(2, Math.round(p.w / 55)), Y = p.y + (p.fall || 0);
  for (let i = 0; i < n; i++) {
    const x = p.x + sx + p.w * (i + .5) / n + (hash(p.x + i) - .5) * 18, d = hash(p.x + i * 7) < .5 ? -1 : 1, P = pl(x - 9, Y - 1, x + 9, Y - 1, x + 3 + d * 3, Y + 9, x + d * 8, Y + 15, x + d * 2, Y + 25, x + d * 1, Y + 15, x - 4 + d * 2, Y + 9);
    c.fillStyle = INK; c.fill(P);
  }
}
function drawPlat(c, p, t) {
  if (p.kind === 'unsichtbar' || p.gone) return; if (p.bild) return TPLATT[p.bild](c, p, t); let a = p.nur ? 1 - p.nur.a : 1, sx = 0; if (a < .02) return;
  if (p.kind === 'puff') { a = p.sol ? 1 : .22; if (p.warn) sx = Math.sin(t * 50) * 2; } if ((p.morsch || p.kind === 'broesel') && p.br > 0 || p.kalt < 1.3) sx = Math.sin(t * 60) * 3;
  if (p.kind === 'vorsprung') return Korsika.vorsprung(c, p, sx); if (p.kind === 'laterne') return laterneBild(c, p, t); if (p.kind === 'hebe') return hebeBild(c, p); if (p.kind === 'teller') return tellerBild(c, p); if (p.kind === 'rgondel') return gondelBild(c, p, t); if (p.kind === 'gondel' && p.w > 220) return breiteGondel(c, p);
  if (G.id === 'boss' && ['balkon', 'basalt', 'bambus'].includes(p.kind)) put(c, platName('wolke', 180), p.x + p.w / 2, p.y + (p.kind === 'balkon' ? 22 : 12), 0, 1, (p.w + 20) / 180);      // Erinnerungen ruhen auf Wolken
  if (p.kind === 'fels') felsFuss(c, p); if (p.kind === 'holz' && !p.nur) for (const x of [p.x + 16, p.x + p.w - 16]) { const g = G.L.raw(x); if (g < 1e8 && g - p.y < 520) for (const [col, d, w, u] of [[INK, 9.5, 19, 4], ['#b9702f', 6.5, 13, 1], ['#dd9549', 6.5, 6, 1]]) { c.fillStyle = col; c.fillRect(x - d, p.y + 30, w, g - p.y - 30 + u); } }
  if (p.kind === 'holz' && G.id === 'ost' && !p.nur) { const X = p.x + p.w / 2, g = G.L.raw(X), k = Math.min(46, p.w * .26); if (g < 1e8 && g - p.y > 130 && g - p.y < 520) for (const f of [-1, 1]) for (const [col, w] of [[INK, 15], ['#b9702f', 9], ['#dd9549', 3.5]]) ln(c, col, w, X + f * (p.w / 2 - 16), p.y + 34 + k, X + f * (p.w / 2 - 16 - k), p.y + 28); }      // Kopfbänder wie am Fachwerk
  c.globalAlpha = a; if (p.kind === 'rail') { drawRail(c, p); return; } const see = p.kind === 'schiff' && G.L.gaps.find(g => p.x + p.w / 2 > g.x0 && p.x + p.w / 2 < g.x1); if (see) { schiffBild(c, p, see, t); return; }
  const w = p.bildW ??= bildbreite(p.kind, p.w), n = platName(p.kind, w), boot = p.kind === 'longtail'; if (boot) { const mx = p.x + p.w / 2, my = p.y + (p.fall || 0), f = (p.x0 ?? p.x) * .013 + (p.ph || 0) * 6; c.save(); c.translate(mx, my + Math.sin(t * 2.3 + f) * 2.4); c.rotate(Math.sin(t * 1.7 + f) * .034); c.translate(-mx, -my); } put(c, n, p.x + sx + p.w / 2, p.y + (p.fall || 0), boot ? Math.round((p.ph || 0) * 3) % 3 : 0, boot ? (p.w + 50) / 248 : 1, p.w / w); if (p.morsch) risse(c, p, sx); c.globalAlpha = 1; if (boot) c.restore(); if (boot) welleVorn(c, p.x + p.w / 2, (p.y0 ?? p.y) + 19, p.w / 2 + 14, t);    // gerenderte Bilder sind mittig verankert
  if (p.kind === 'floss') { const Y = p.y + (p.fall || 0); toon(c, [[rr(p.x + 2, Y - 2, p.w - 4, 10, 4), '#d9924e'], [rr(p.x + 7, Y - .5, p.w - 14, 3, 1.5), '#f0b878', 1]], 2.6); for (const X of [p.x + 20, p.x + p.w - 20]) for (const d of [-4, 4]) toon(c, [[rr(X + d - 3.4, Y - 4, 6.8, 27, 3.4), '#f1dca8']], 2.2); }      // Deckbrett und Seile halten die Stämme zusammen
  if (p.kind === 'schaukel') { const e = p.pend, abstand = p.w * .38; for (const s of [-1, 1]) { const X = e.x + s * abstand; for (const [w, q] of [[7, INK], [3.4, '#e8c98a']]) ln(c, q, w, X, e.y, p.x + p.w / 2 + s * abstand, p.y + 2); for (const d of [-7, 0, 7]) toon(c, [[rr(X + d - 4, e.y - 19, 8, 30, 4), d ? '#d9b274' : '#e8c98a']], 2.6); } }      // oben ist das Seil dreimal um den Balken gewickelt
  if (p.kind === 'lift') { const y = p.y0 - (p.ay || 0) - 216; for (const x of [p.x + 13, p.x + p.w - 13]) { ln(c, INK, 6, x, p.y, x, y); ln(c, '#e8c98a', 2.8, x, p.y, x, y); } put(c, 'winde', p.x + p.w / 2, y); }
}

// ---------- Hintergründe: Panorama hinten, durchlaufende Kulisse vorn ----------
const BG = { // near: vordere Kulisse, low: etwas tiefer setzen, grade: Tönung oben, top: Himmelsfarbe ganz oben
  atl3: { grade: ['#ffda88', .07] },
  ost1: { near: 1, grade: ['#bfe6ff', .10] }, ost2: { grade: ['#dfeaf2', .10] }, dus1: { near: 1, low: 20, grade: ['#bfd8ff', .10] }, dus2: { near: 1, low: 20, grade: ['#bfd8ff', .10] }, atl1: { near: 1, grade: ['#cfeaff', .10] }, atl2: { grade: ['#fff2dc', .08] },
  lan1: { near: 1, grade: ['#cfe0f2', .08] }, lan2: { near: 1, grade: ['#5a4a4a', .16] }, lan3: { near: 1, grade: ['#e8e2d6', .08] }, tha1: { near: 1, grade: ['#c8f0ff', .06] }, tha2: { near: 1, grade: ['#d8f5d0', .06] }, tha3: { near: 1, grade: ['#ffd0a8', .10] }, kor1: { grade: ['#cfeaff', .06] }, kor2: { tief: '#a9c9cf', near: 1, low: 60, grade: ['#cfeaff', .06] }, kor3: { tief: '#7fb0ac', low: 20, grade: ['#cfeaff', .06] }, kor5: { grade: ['#cfeaff', .06] }, boss1: { grade: ['#4a3a9a', .16] }, boss2: { grade: ['#fff4e4', .10] }
};
// Dunstschleier über der Kulisse: Sterne, Gegner und Figuren heben sich klar vom Hintergrund ab
const DUNST = { atl3: 'rgba(255,244,204,.14)', ost1: 'rgba(214,234,255,.26)', ost2: 'rgba(230,238,255,.10)', dus1: 'rgba(214,230,255,.22)', dus2: 'rgba(214,230,255,.18)', atl1: 'rgba(225,240,255,.18)', atl2: 'rgba(255,240,225,.08)', lan1: 'rgba(222,232,245,.18)', lan2: 'rgba(36,18,36,.20)', lan3: 'rgba(240,236,228,.14)', tha1: 'rgba(214,242,255,.24)', tha2: 'rgba(208,240,236,.30)', tha3: 'rgba(255,224,204,.16)', kor1: 'rgba(225,240,255,.12)', kor2: 'rgba(214,234,255,.24)', kor3: 'rgba(214,234,255,.24)', boss1: 'rgba(34,24,80,.14)' };
const loadBG = th => Promise.all([loadImg('b_' + th, `bg/${th}_0.webp`), BG[th].near ? loadImg('n_' + th, `bg/${th}_1.webp`) : 0]);
let raysC;
function rays(c, x, y, R, t, a) { // langsam drehender Strahlenkranz für Schätze
  if (!raysC) { raysC = mk(512, 512); const q = raysC.getContext('2d'); q.translate(256, 256); for (let i = 0; i < 14; i++) { q.save(); q.rotate(i * TAU / 14 + hash(i) * .2); q.fillStyle = rg(q, 0, 0, 256, 'rgba(255,255,255,.5)', 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)'); const w = .05 + hash(i + 9) * .07; q.beginPath(); q.moveTo(0, 0); q.lineTo(256, -256 * w); q.lineTo(256, 256 * w); q.fill(); q.restore(); } }
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); for (const [d, s] of [[1, 1], [-.6, .8]]) { c.save(); c.rotate(t * .035 * d); c.globalAlpha = a * s; c.drawImage(raysC, -R, -R, R * 2, R * 2); c.restore(); } c.restore();
}
const topC = {};
// Himmelsfarbe am oberen Bildrand: das Blau zwischen Wolken und Baumkronen, nicht der Mittelwert
function topCol(th) {
  if (!topC[th]) {
    const q = mk(64, 1).getContext('2d'), im = IMG['b_' + th]; q.drawImage(im, 0, 2, im.width, 3, 0, 0, 64, 1);
    const d = q.getImageData(0, 0, 64, 1).data, f = [...Array(64)].map((_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]).sort((a, b) => a[2] - a[0] - b[2] + b[0])[48];
    topC[th] = `rgb(${f})`;
  }
  return topC[th];
}
// Über dem Bild weiterlaufender Himmel: deckt die Bildkante ganz ab und läuft lang und weich aus
function himmelssaum(c, th, top, z) {
  const f = topCol(th).slice(4, -1), a = n => `rgba(${f},${n})`, h = 210 * z;
  c.fillStyle = lg(c, 0, top - 2, 0, top + h, a(1), a(.86), a(.5), a(.16), a(0)); c.fillRect(0, top - 2, VW, h + 2);
}
// Reicht ein Hintergrundbild nicht bis unten, geht sein Boden gespiegelt weiter: keine senkrechten Streifen, keine Naht
function spiegeln(c, im, sx, sw, x, w, y, VH, k, a) {
  const h = Math.min(VH - y + 2, im.height / k * .5); c.save(); c.globalAlpha = a; c.translate(0, 2 * y - 1.5); c.scale(1, -1); c.drawImage(im, sx, im.height - h * k, sw, h * k, x, y - h, w, h); c.restore();
}
const KRATER = { x: 1245, y: 424 };   // Krater im Lava-Panorama: Abstand von links, Höhe über der Bodenlinie
function drawBG(c, th, VW, VH, GY, cx, u, dy, t, a) { // u: Fortschritt 0..1 im Panorama
  if (th === 'lan4') return Lanzarote.hintergrund(c, VW, VH, GY, cx, dy, t, a);
  const F = IMG['b_' + th]; if (!F) return; const B = BG[th], z = Math.max(1, (GY + 46) / 600, VW / 2260), links = th === 'atl2' ? .352 : 0, rechts = th === 'kor1' ? .662 : 1, W = Math.max(VW, 2300 * z * (rechts - links)), ox = sat(u) * (W - VW), y0_ = GY - dy * .075 - Math.min(0, dy + 420) * .3, y = y0_ + (th === 'tur1' ? clamp((-dy - 40) * .9, 0, Math.max(0, VH - y0_ + 8)) : 0), top = y - 600 * z, bot = top + 760 * z; c.globalAlpha = a;
  if (top > 0) { c.fillStyle = topCol(th); c.fillRect(0, 0, VW, top + 1); } // Nur die offene See im Panorama zeigen. Das Streiflicht der Bucht bleibt erhalten.
  const s = F.width * (rechts-links) / W, start=F.width*links+ox*s;
  if(th==='atl1') {
    // Himmel über dem Dünenwald, dahinter der freie Horizont.
    const y0=top+347*z;
    c.drawImage(F,start,0,VW*s,F.height*.465,0,top,VW,354*z);
    c.fillStyle=lg(c,0,y0-56*z,0,y0+8*z,'#aad4ff00','#b6ddff');
    c.fillRect(0,y0-56*z,VW,65*z);
    c.fillStyle=lg(c,0,y0+5*z,0,y0+94*z,'#b6ddff','#e1f4ff');
    c.fillRect(0,y0+6*z,VW,89*z);
    c.fillStyle=lg(c,0,y0+93*z,0,y0+205*z,'#3885ca','#63c3ef','#a1e2f0','#ffe4a8');
    c.fillRect(0,y0+93*z,VW,VH);
    for(let i=0;i<60;i++){
      const x=hash(i+44)*W-ox+Math.sin(t+i)*8, Y=y0+(94+84*hash(53+i))*z;
      if(x>-80 && x<VW) ln(c,'#ffffff90',2,x,Y,x+15+hash(i)*65,Y);
    }
  } else c.drawImage(F,start,0,VW*s,F.height,0,top,VW,760*z); if (top > 0) himmelssaum(c, th, top, z); if (bot < VH && th!=='atl1') spiegeln(c, F, start, VW * s, 0, VW, bot, VH, F.height / (760 * z), a);
  if (th === 'tur7') { c.fillStyle = lg(c, 0, bot - 150, 0, bot + 60, 'rgba(38,205,214,0)', '#26cdd6', '#22c4d2', '#1fb4c6', '#1795b0'); c.fillRect(0, bot - 150, VW, VH - bot + 152); }      // Lagune: unter dem Bild geht das Wasser weiter
  if (B.tief && bot - 150 < VH) { const q = `rgba(${hex(B.tief)},`; c.fillStyle = lg(c, 0, bot - 150, 0, bot + 40, q + '0)', q + '.9)', q + '1)'); c.fillRect(0, bot - 150, VW, VH - bot + 152); }      // unter dem Bild: Dunst im Tal
  if (th === 'ost1') for (const [mx, my, k, sp] of [[808, 222, .41, .5], [1052, 220, .395, -.42]]) { const X = mx * z - ox, Y = y - my * z; if (X > -120 && X < VW + 120) for (let w = 0; w < 4; w++) put(c, 'wing', X, Y, 0, k * z, 1, t * sp + w * TAU / 4); }
  if (th === 'lan2') vulkan(c, KRATER.x * z - ox, y - KRATER.y * z, z, t, a, VW);
  if (th === 'boss2') { const X = VW * .5, Y = GY - 120, R = Math.max(VW, 900) * .5; c.save(); c.beginPath(); c.rect(0, 0, VW, Math.max(0, y - 112 * z)); c.clip(); ['#ff5a5f', '#ff9a3c', '#ffe14a', '#4fd37a', '#3fb8ff', '#9a7bff'].forEach((q, i) => { c.globalAlpha = a * .42; const e = y - 112 * z, k = `rgba(${hex(q)},`; c.strokeStyle = lg(c, 0, e - 430, 0, e - 20, q, k + '.75)', k + '.35)', k + '0)'); c.lineWidth = 15; c.beginPath(); c.arc(X, Y, R - i * 15, Math.PI, TAU); c.stroke(); }); c.restore(); }
  if (th === 'boss1') { const f = Math.floor(t / 2.7), v = t / 2.7 - f; if (hash(f) > .3 && v < .16) { const X = VW * hash(f + 3); c.globalAlpha = a * (1 - v * 6); bolt(c, X, -20, y - 190 * z, 4, f + Math.floor(v * 20)); c.globalAlpha = a * (.4 - v * 2.4); c.fillStyle = '#cfc4ff'; c.fillRect(0, 0, VW, VH); } }
  c.globalAlpha = a; const N = IMG['n_' + th]; if (N) { const k = .34, y1 = GY - dy * .3 + (B.low || 0) + (/^tur(2|9|10)$/.test(th) ? Math.max(0, -dy - 40) * .6 : 0), x0 = -((cx * k) % 2000 + 2000) % 2000, sc = N.width / 2000; for (let x = x0; x < VW; x += 2000) { const l = Math.max(0, -x), w = Math.min(2000 - l, VW - x - l); if (w <= 0) continue; const e = y1 + 219; c.drawImage(N, l * sc, 0, w * sc, N.height, x + l, y1 - 420, w + .6, 640); if (e < VH) spiegeln(c, N, l * sc, w * sc, x + l, w + .6, e, VH, N.height / 640, a); } if (th === 'kor2' && y1 + 60 < VH) { c.fillStyle = lg(c, 0, y1 + 60, 0, y1 + 300, 'rgba(169,201,207,0)', 'rgba(169,201,207,.85)', '#a9c9cf'); c.fillRect(0, y1 + 60, VW, VH - y1 - 60); }      // Wald versinkt im Nebel
  if (th.startsWith('dus') && y1 + 40 < VH) { c.fillStyle = lg(c, 0, y1 + 40, 0, y1 + 220, ...(th === 'dus2' ? ['rgba(70,128,160,0)', 'rgba(52,108,142,.85)', 'rgba(32,78,112,.97)'] : ['rgba(30,24,58,0)', 'rgba(30,24,58,.6)', 'rgba(22,16,44,.9)'])); c.fillRect(0, y1 + 40, VW, VH - y1 - 40); }      // Ufer: nach unten ins Dunkle, damit Absprünge tief aussehen
 } if (DUNST[th]) { c.fillStyle = DUNST[th]; c.fillRect(0, 0, VW, VH); } c.globalAlpha = 1;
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
const TIEF = ['#2f94b4', '#15678a', '#0b4568', '#082c47'];      // Lücken in Thailand: tiefes, dunkles Wasser, in dem man versinkt
const NACHTSEE = ['#4f7fe0', '#2450b8', '#152f86', '#0d1c58'];
const THASEE = ['#a4f3df', '#35cfc8', '#1290b4', '#0b4f7a'];
function drawSea(c, L, cam, VW, VH, t) {
  const lava = L.lavasee, farben = lava ? LAVASEE : L.zones.some(z => z.teppich) ? NACHTSEE : ['tha', 'tur'].includes(G.id) ? THASEE : SEE;
  const atl = L.id === 'atl' && !L.D.bonus;
  const x0 = Math.max(0, Math.floor(cam.x / 14) * 14 - 14), x1 = cam.x + VW + (atl ? 112 : 28), pts = [];
  const flush = () => { if (pts.length < 4) { pts.length = 0; return; } const n = pts.length, B = cam.y + VH + 50; let mn = 1e9; for (let i = 1; i < n; i += 2) mn = Math.min(mn, pts[i]);
    const wave = (o, k) => { const p = new Path2D(); p.moveTo(pts[0], B); for (let i = 0; i < n; i += 2) p.lineTo(pts[i], pts[i + 1] + o + (k ? Math.sin(pts[i] / (70 + k * 22) + t * (1.4 + k * .3) + k * 2) * (6 + k * 3) : 0)); p.lineTo(pts[n - 2], B); p.closePath(); return p; };
    const p = wave(0, 0); c.fillStyle = lg(c, 0, mn, 0, mn + 430, ...farben); c.globalAlpha = atl ? 1 : .97; c.fill(p); c.globalAlpha = 1; c.save(); c.clip(p);
    for (let k = 1; k < 9; k++) { c.fillStyle = lava ? `rgba(150,20,10,${.15 + k * .02})` : `rgba(8,52,84,${.13 + k * .01})`; const q = wave(k * 40, k); c.fill(q); c.strokeStyle = lava ? `rgba(255,225,130,${.5 / k})` : `rgba(210,250,246,${.38 / k})`; c.lineWidth = Math.max(1.6, 5 - k); c.stroke(q); }
    // Lichtflecken und Gischtstreifen
    for (let j = Math.floor(cam.x / 58); j * 58 < x1; j++) { const X = j * 58 + hash(j) * 40, g = L.ground(X, t); if (g > 1e5) continue; const Y = g + 18 + hash(j + 4) * 120, w = 12 + 20 * Math.abs(Math.sin(t * 1.6 + j)); c.fillStyle = `rgba(255,250,225,${.5 - hash(j + 4) * .34})`; dot(c, X, Y, w, 1.8); }
    c.restore(); c.lineJoin = 'round'; const L2 = (col, w, dy) => { c.beginPath(); for (let i = 0; i < n; i += 2) i ? c.lineTo(pts[i], pts[i + 1] + dy) : c.moveTo(pts[i], pts[i + 1] + dy); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; L2(INK, 5, 0); L2(lava ? 'rgba(255,170,70,.85)' : 'rgba(190,245,240,.8)', 13, 9); L2(lava ? '#fff3b0' : '#fff', 7, 6);
    // Schaumkronen: wo die Dünung am höchsten steht, wird das Wasser selbst weiß
    if (!lava) { c.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i + 2 < n; ) { const kr = q => L.seaAmp(pts[q]) > 55 ? sat((L.wave(pts[q], t) / -L.seaAmp(pts[q]) - .42) / .3) : 0; if (!kr(i)) { i += 2; continue; } const a = i, u = new Path2D(); while (i < n && kr(i)) { u.lineTo(pts[i], pts[i + 1] + 4); i += 2; } for (let q = i - 2; q >= a; q -= 2) u.lineTo(pts[q], pts[q + 1] + 6 + kr(q) * (17 + 7 * Math.sin(pts[q] / 13) + 4 * Math.sin(pts[q] / 5.3))); u.closePath(); c.fill(u); } }
    pts.length = 0; };
  const rand = (x, d) => {
    let q = x;
    while (Math.abs(q - x) < 16 && L.isSea(q + d)) q += d;
    const y = L.ground(x, t);
    pts.push(q + d * (ST / 2 + 3), y);
  };
  for (let x = x0; x <= x1; x += 14) { if (L.isSea(x)) { if (!pts.length) rand(x, -1); pts.push(x, L.ground(x, t)); } else { if (pts.length) rand(x - 14, 1); flush(); } } flush();
  Ufer.kueste(c,L,cam.x,cam.x+VW,t);
}
function grube(c,g,bot) {
  // Freie Sicht zwischen den Lippen, darunter versetzte, im Dunst verschwindende Felsrücken.
  const w=g.x1-g.x0, y=g.yb, wolke=G.id==='boss';
  c.fillStyle=lg(c,0,y,0,y+380,'#20153700',wolke?'#36256277':'#28213ce6',wolke?'#281860cc':'#100e22');
  c.fillRect(g.x0-1,y,w+2,Math.max(0,bot-y));
  if (wolke) return;
  for(let j=0;j<2;j++) {
    const a=y+75+j*76;
    c.fillStyle=lg(c,0,a-40,0,a+150,'#33254077','#100e22cc');
    c.beginPath(); c.moveTo(g.x0-1,bot);
    for(let i=0;i<=12;i++) c.lineTo(g.x0-1+(w+2)*i/12,a+Math.sin(i*.37+j)*26+hash(g.x0+i+j*4)*17);
    c.lineTo(g.x1+1,bot); c.closePath(); c.fill();
  }
}
const lueckeWelle = (x, t, k = 0, la = 0) => Math.sin(x / 38 + t * (la ? 1.6 : 2.6) + k) * (la ? 5 : 4) + Math.sin(x / 17 - t * 2 + k) * 2;
// Schiff auf dem Rhein: was unter der Wasserlinie liegt, wird nicht gezeichnet, davor läuft Gischt am Rumpf entlang
function schiffBild(c, p, g, t) {
  const y = x => g.yb + g.sp + 6 + lueckeWelle(x, t), a = p.x - 30, b = p.x + p.w + 30, mx = p.x + p.w / 2, f = (p.x0 ?? p.x) * .013 + (p.ph || 0) * 6, q = new Path2D(); q.moveTo(a, p.y - 400); for (let x = a; x <= b; x += 10) q.lineTo(x, y(x)); q.lineTo(b, p.y - 400); q.closePath();
  c.save(); c.clip(q); c.translate(mx, p.y + Math.sin(t * 2.3 + f) * 1.6); c.rotate(Math.sin(t * 1.7 + f) * .014); c.scale(Math.min(1, p.w / 340), 1); put(c, platProp(p.kind, p.w), 0, 0); c.restore();
  for (const [col, w, d] of [['rgba(18,31,44,.35)', 9, 5], ['rgba(190,226,240,.95)', 8, 1], ['#fff', 4, -1]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let x = p.x + 6; x <= p.x + p.w - 6; x += 10) c.lineTo(x, y(x) + d); c.stroke(); }
}
function drawGap(c, g, cam, VH, t) { // Wasser, Lava oder Abgrund in Lücken
  const y = g.yb + g.sp, bot = cam.y + VH + 40;
  if (g.kind === 'void') return grube(c,g,bot);
  if (g.kind === 'lava' && IMG.lavasee && !G.L.lavasee) { const im = IMG.lavasee, W = 480, H = W * im.height / im.width, o = (t * 26) % W, Y = y - 24 + Math.sin(t * 1.8 + g.x0) * 2; glow(c, (g.x0 + g.x1) / 2, y + 10, (g.x1 - g.x0) * .8 + 120, '#ff6a1e', .7); c.save(); c.beginPath(); c.rect(g.x0 - 2, Y - 10, g.x1 - g.x0 + 4, bot - Y + 10); c.clip(); c.fillStyle = '#b00812'; c.fillRect(g.x0 - 2, Y + H - 4, g.x1 - g.x0 + 4, Math.max(0, bot - Y - H + 4)); for (let X = Math.floor((g.x0 - o) / W) * W + o; X < g.x1; X += W) c.drawImage(im, X, Y, W + 1, H); c.restore(); return; }
  const la = g.kind === 'lava', x0 = g.x0 - 3, x1 = g.x1 + 3, w = (x, k) => lueckeWelle(x, t, k, la); if (la) glow(c, (x0 + x1) / 2, y + 10, (x1 - x0) * .8 + 120, '#ff6a1e', .8);
  const W = (o, k) => { const p = new Path2D(); p.moveTo(x0, bot); for (let x = x0; x < x1; x += 10) p.lineTo(x, y + o + w(x, k)); p.lineTo(x1, y + o + w(x1, k)); p.lineTo(x1, bot); p.closePath(); return p; }, fl = G.id === 'dus' ? ['#7fa9c4', '#3f7396', '#1f4460', '#12293c'] : G.id === 'ost' ? ['#8fc6d6', '#4a93ac', '#255a74', '#16384a'] : G.id === 'tha' ? TIEF : g.schoko ? ['#a8622e', '#8a4a20', '#6b3616', '#43200c'] : G.id === 'tur' ? ['#8ff2e6', '#3cc9d8', '#1a93bd', '#0f5f92'] : SEE;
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
const walNeigung = (e, t) => Math.atan((G.L.ground(e.x + 90, t) - G.L.ground(e.x - 90, t)) / 180) * .8 + Math.sin(t * 1.6 + 1) * .03, walLoch = (e, t) => { const a = walNeigung(e, t), y = e.y + 12 + Math.sin(t * 1.6) * 8; return [e.x - 31 * Math.cos(a) + 62 * Math.sin(a), y - 31 * Math.sin(a) - 62 * Math.cos(a)]; };      // Lage des Blaslochs im Bild
function drawWhale(c, e, t) { c.save(); c.translate(e.x, e.y + 12 + Math.sin(t * 1.6) * 8); c.rotate(walNeigung(e, t)); put(c, 'whale', 0, 0); c.restore(); }
function froh(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); gmid(c, 'froh', 0, 0, 1.15); c.restore(); }   // besiegte Bandenmitglieder: weiße, lachende Wolke
function bolt(c, x, y0, y1, w, seed, col = '#fff') { const p = [x, y0]; for (let y = y0 + 40; y < y1; y += 40) p.push(x + (hash(y + seed) - .5) * 60, y); p.push(x, y1); ln(c, 'rgba(80,190,255,.45)', w * 3.4, ...p); ln(c, '#5fd0ff', w * 1.7, ...p); ln(c, col, w * .8, ...p); }
