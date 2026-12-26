// ============ Verstecke: in jedem Level liegt das Tor zum Bonuslevel woanders ============
// Keller, Höhle und Vulkan sind Hohlräume unter der Oberfläche: L.H ist der wirkliche Boden (tief unten), L.S der sichtbare. Obendrüber führt der normale Weg über unsichtbare Plattformen.
// Leuchtturm und Riesenwolke stehen vor dem Himmel; ihre Absätze (nur: v) tragen nur, wer drinnen ist (p.innen).
Object.assign(Bau.prototype, {
  hohl(art, w, boden, top, o = {}) { const X = this.x, i0 = this.H.length, v = { art, x0: X, x1: X + w, yu: boden, top: x => top(clamp(x - X, 0, w)), decken: [], a: 1, ...o }; this._p(w, () => boden); for (let i = i0; i < this.H.length; i++) this.S[i] = top((i - i0 + 1) * ST); this.y = this.H[this.H.length - 1] = top(w); this.verst.push(v); return v; },
  rein(v, dx, y, w, kind, o) { this.plats.push({ x: v.x0 + dx, y, w, kind, nur: v, ...o }); return this; },
  // Sternspur: Sterne in gleichem Abstand entlang der Punkte [x, y]; eine Lichtwelle läuft in ihre Richtung (sternWelle)
  sternweg(...P) { let rest = 0; const S = (x, y) => this.stars.push({ x, y, weg: this.wn = (this.wn || 0) + 1 }); S(...P[0]); for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay); let d = 66 - rest; for (; d <= l; d += 66) S(lerp(ax, bx, d / l), lerp(ay, by, d / l)); rest = l - d + 66; } return this; },
  drinsterne(v, ...P) { for (const [x, y] of P) this.stars.push({ x: v.x0 + x, y, nur: v, weg: this.wn = (this.wn || 0) + 1 }); return this; },
  tor(v, dx, y, raus) { this.ents.push({ type: 'portal', x: v.x0 + dx, y, nur: v, raus }); return this; },
  // Bunkerkeller: Luke im Boden, darunter drei Etagen; das Tor steht ganz unten
  keller() {
    const X = this.x, y = this.y, v = this.hohl('keller', 600, y + 886, () => y), O = y + 24, L = [430, 124]; Object.assign(v, { yo: y, haus: this.ents.filter(e => e.type === 'bunker').pop(), luke: { x: X + L[0], w: L[1] }, }); const o = (x0, x1) => this.plats.push({ x: X + x0, y, w: x1 - x0, kind: 'unsichtbar', haut: v });
    o(-22, L[0]); o(L[0] + L[1], 622); this.plats.push(v.klappe = { x: X + L[0] - 6, y, w: L[1] + 12, kind: 'unsichtbar', haut: v });
    for (const [q, a, b] of [[295, 248, 350], [583, 478, 588]]) { this.rein(v, -10, O + q, a + 10, 'unsichtbar').rein(v, b, O + q, 610 - b, 'unsichtbar'); v.decken.push([X, X + a, O + q + 18], [X + b, X + 600, O + q + 18]); }
    v.decken.push([X, X + L[0], y + 26], [X + L[0] + L[1], X + 600, y + 26]);
    this.rein(v, 392, O + 145, 190, 'holz').rein(v, 204, O + 440, 190, 'holz').rein(v, 392, O + 730, 190, 'holz');
    this.sternweg([X - 110, y - 60], [X + 400, y - 60], [X + 470, y - 175]).sternweg([X + 492, y - 200], [X + 492, y - 60]);
    return this.drinsterne(v, [492, y + 70], [492, y + 120], [410, O + 245], [330, O + 245], [299, O + 330], [299, O + 385], [380, O + 535], [450, O + 535], [533, O + 620], [533, O + 675], [440, O + 815], [370, O + 815], [300, O + 815]).tor(v, 130, y + 886, [X + 660, y]);
  },
  // Lagune mit Wasserfall: Felsen stehen im Becken, oben geht es von Säule zu Säule, unten watet man durch das Wasser in die Höhle
  wasserfall() {
    const y = this.y, T = 300, W = 710, G0 = this.x; this.y = y + T; this._p(W - 10, () => this.y); const v = this.hohl('hoehle', 800, y + T, () => y, { yo: y }), X = v.x0; Object.assign(v, { fall: X - 84, g0: G0, yw: y + T - 42 }); v.decken.push([X, X + 800, y + 26]); this.plats.push({ x: X - 4, y, w: 826, kind: 'unsichtbar', haut: v });
    v.felsen = [[82, 146, 2, 0], [226, -4, 0, 0], [474, -4, 1, 0], [350, 226, 3, .4]].map(([x, h, n, ph]) => ({ x: G0 + x, y: y + h, n, ph }));      // Mitte, Oberkante, Bild, Takt der Schaumringe
    for (const f of v.felsen) { const w = [140, 140, 112, 92][f.n]; this.plats.push({ x: f.x - w / 2, y: f.y, w, kind: 'unsichtbar' }); }
    this.sternweg([G0 - 190, y - 62], [G0 - 50, y - 74], [G0 + 30, y - 40], [G0 + 82, y + 66], [G0 + 210, y + 120], [G0 + 354, y + 160], [G0 + 470, y + 196], [G0 + 640, y + 230]);
    return this.drinsterne(v, [60, y + 240], [130, y + 240], [200, y + 240], [270, y + 240], [340, y + 215], [410, y + 200], [480, y + 215], [550, y + 240]).tor(v, 690, y + T, [X + 860, y]);
  },
  // Vulkan: der Weg führt über den Berg, das Tor liegt unten in der Magmakammer
  vulkan() {
    const y = this.y, R = y - 300, k = 104 / 160, Q = u => u < 160 ? R + (160 - u) * k : u < 300 ? R : u <= 490 ? R + 84 : u < 630 ? R : R + (u - 630) * k; const an = t => 196 * Math.pow(t, 1.35); this._p(400, t => y - an(t)); const v = this.hohl('vulkan', 790, R + 640, Q, { rand: R }), X = v.x0; v.decken.push([X, X + 300, R + 26], [X + 490, X + 790, R + 26]); this._p(400, t => y - an(1 - t)); this.y = y;
    for (const [x, n, s, f] of [[-520, 3, 1, 1], [-440, 1, .8, 1], [-366, 0, .62, 1], [1140, 0, .7, -1], [1215, 1, .9, -1], [1310, 2, .8, 1], [1390, 3, 1, -1]]) this.deco.push({ n: 'geroell', x: X + x, v: n, s, f });
    const o = (x, w, y0, sl) => this.plats.push({ x: X + x, y: y0, w, kind: 'unsichtbar', haut: v, sl }); o(-4, 164, R + 164 * k, -k); o(160, 142, R); o(488, 142, R); o(630, 166, R, k);
    for (const [x, h, w] of [[150, 140, 160], [470, 270, 160], [170, 395, 160], [420, 510, 130]]) this.rein(v, x, v.yu - h, w, 'basalt');
    this.sternweg([X - 400, y - 62], [X - 250, y - an(.375) - 62], [X - 120, y - an(.7) - 62], [X, R + 104 - 62], [X + 160, R - 62], [X + 262, R - 70], [X + 340, R - 120], [X + 385, R - 90], [X + 395, R - 40], [X + 395, R + 215]);
    return this.drinsterne(v, [395, R + 280], [395, R + 346], [395, R + 412], [395, R + 478], [400, R + 544], [470, v.yu - 60], [540, v.yu - 60], [600, v.yu - 60]).tor(v, 660, v.yu, [X + 1230, y]);
  },
  // Leuchtturm: durch die offene Tür springen, dann innen Absatz für Absatz hinauf ins Lampenzimmer
  leuchtturm(dx) {
    const c = this.x + dx, y = this.y, v = { art: 'turm', x0: c - 200, x1: c + 200, c, yu: y, yo: y - 960, a: 1, decken: [] }; this.verst.push(v);
    for (const [x, h] of [[45, 134], [220, 264], [58, 394], [205, 524]]) this.rein(v, x, y - h, 130, 'holz'); this.rein(v, 84, y - 654, 232, 'unsichtbar');
    this.sternweg([c - 400, y - 62], [c - 70, y - 62], [c, y - 110], [c, y - 180]);
    return this.drinsterne(v, [110, y - 190], [285, y - 320], [122, y - 450], [270, y - 580]).tor(v, 200, y - 654, [c + 260, y]);
  },
  // Riesenwolke: von unten durch die kleine Öffnung hineinspringen
  riesenwolke(dx, h) {
    const c = this.x + dx, u = this.y - h, v = { art: 'wolke', x0: c - 380, x1: c + 380, c, yu: u, yo: u - 697, a: 1, decken: [] }; this.verst.push(v);
    this.rein(v, 70, u - 34, 620, 'unsichtbar'); for (const [x, q, w] of [[190, 160, 150], [430, 285, 140], [285, 410, 200]]) this.rein(v, x, u - q, w, 'wolke');
    this.plat(dx - 90, h - 110, 180, 'wolke').sternweg([c - 480, this.y - 62], [c - 300, this.y - 80], [c - 150, this.y - 230], [c - 70, this.y - 300], [c, this.y - 306], [c, u - 10]);
    return this.drinsterne(v, [380, u - 90], [265, u - 215], [500, u - 340]).tor(v, 385, u - 410, [c + 60, this.y]);
  }
});

// Ist die Figur im Versteck?
const imVersteck = {
  unten: (v, p) => p.x > v.x0 - 6 && p.x < v.x1 + 6 && p.y > v.top(p.x) + 30,
  turm: (v, p) => { const u = Math.abs(p.x - v.c), h = v.yu - p.y; return p.innen === v ? h > 60 || u < 150 : u < 60 && h > 40 && h < 170 && p.vy < 0; },
  wolke: (v, p) => { const h = (v.yu - p.y + 50) / 697, u = Math.abs(p.x - v.c) / 380; return h > .08 && h < .98 && u < 1.02 - h * .72; }
};
const versteckBreit = (v, y) => lerp(166, 112, sat((v.yu - y) / 654));      // halbe Innenbreite des Leuchtturms
function versteckSchritt(dt) {
  baden(dt);
  for (const v of G.L.verst) {
    if (v.x1 < G.cam.x - 400 || v.x0 > G.cam.x + VW + 400) { v.a = 1; continue; } let da = 0;
    for (const p of G.P) {
      if (p.bub || p.ko || !(imVersteck[v.art] || imVersteck.unten)(v, p)) { if (p.innen === v) p.innen = null; continue; } p.innen = v; da = 1;
      if (v.art === 'turm' && v.yu - p.y > 60) { const b = versteckBreit(v, p.y) - 14, x = clamp(p.x, v.c - b, v.c + b); if (x !== p.x) { p.x = x; p.vx = 0; } }
      if (p.vy < 0) for (const [a, b, y] of v.decken) if (p.x > a && p.x < b && p.y - 98 < y && p.y - 34 > y) { // Kopf an die Decke; knapp neben einem Durchstieg rutscht man hinein
        const l = v.decken.every(q => a - 8 <= q[0] || a - 8 >= q[1] || q[2] !== y) && a - 8 > v.x0 && p.x - a < 75, r = v.decken.every(q => b + 8 <= q[0] || b + 8 >= q[1] || q[2] !== y) && b + 8 < v.x1 && b - p.x < 75;
        if (l || r) { p.x = l ? a - 8 : b + 8; p.vx = 0; } else { p.y = y + 98; p.vy = 60; p.cut = false; p.sq = .14; Sound.play('land'); } break;
      }
    }
    v.a = lerp(v.a, da ? 0 : 1, 1 - Math.exp(-(da ? 11 : 6) * dt)); if (da && !v.da) { v.da = 1; Sound.play('trick'); Sound.play('item'); const p = G.P.find(q => q.innen === v); pop(p.x, p.y - 150, 'Geheimversteck!', '#8ff0ff', 34); }
    if (v.luke && !v.offen) for (const p of G.P) if (p.on === v.klappe && (p.pad.d && (Math.abs(p.vx) < 170 || p.slide < .15) || p.st)) { v.offen = 1; v.klappe.gone = 1; p.on = null; p.gr = false; p.vx *= .15; p.st = 0; p.slide = 0; Sound.play('crate'); Sound.play('check'); shake(5); burst(v.luke.x + 62, v.yo, 18, ['#ffe14a', '#fff', '#ffb01f'], { k: 'star', v: 340 }); }
    if (v.luke && !v.offen && v.haus.a < .4 && Math.random() < dt * 9) part({ x: v.luke.x + rand(6, v.luke.w - 6), y: v.yo - 8, vy: rand(-90, -30), l: .8, r: rand(3, 5), c: '#ffe14a', k: 'star' });
    if (v.art === 'vulkan' && Math.random() < dt * 16) { const X = (v.x0 + v.x1) / 2, n = Math.random() < .2; part({ x: X + rand(-70, 70), y: v.rand + rand(20, 120), vx: rand(-16, 16), vy: rand(-170, -80), l: rand(.8, 1.7), r: n ? rand(9, 15) : rand(4, 7), c: n ? '#e8dfe6' : pick(['#ffe14a', '#fff', '#8ff0ff', '#ffb0e0']), k: n ? 'puff' : 'star' }); }
    if (v.fall && Math.random() < dt * 7) { const h = rand(260, 400); part({ x: v.fall + rand(-80, 50), y: v.yw - 6, vx: rand(-150, 60), vy: -h, g: 900, l: h / 450, r: rand(3, 6), c: pick(['#fff', '#bdf3ff', '#5fd9f0']), k: 'spray' }); }
  }
}
// Sichtbarer Boden unter jemandem, der oben über einen Hohlraum läuft
const obenauf = (x, y) => { const v = G.L.verst.find(q => q.top && x > q.x0 && x < q.x1); return v && y < v.top(x) + 30 ? v.top(x) : G.L.ground(x, G.t); };

// ---------- Zeichnen in drei Schichten: hinter dem Boden, auf dem Boden, vor den Figuren ----------
const verstNah = c => G.L.verst.filter(v => v.x1 > G.cam.x - 620 && v.x0 < G.cam.x + VW + 620);
// Wasserstrahl: das Bild läuft endlos nach unten; oben und unten zeichnen dieselbe Bahn, damit keine Naht entsteht
function wasser(c, x, y0, y1, t) { c.save(); c.beginPath(); c.rect(x - 100, y0, 200, y1 - y0); c.clip(); for (let y = Math.floor((y0 - t * 560) / 600) * 600 + t * 560; y < y1; y += 600) put(c, 'fallwasser', x, y); c.restore(); }
const imBecken = (x, y) => (G.L.verst || []).find(v => v.fall && x > v.g0 + 6 && x < v.x0 + 4 && y > v.yw + 6);
function baden(dt) { // Platschen beim Hineinspringen und Waten
  for (const p of G.P) {
    const v = !p.bub && imBecken(p.x, p.y); if (v && !p.bad) { if (p.vy > 150 || p.air > .15) Sound.play('splash'); platsch(p.x, v.yw, 'gischt', 1); burst(p.x, v.yw, 12, ['#fff', '#8fe6f5', '#4fc0e8'], { up: 260, v: 190, g: 1000, k: 'spray' }); } if (v && !p.ko && Math.abs(p.vx) > 70 && (p.badT = (p.badT || 0) - dt) < 0) { p.badT = .17; for (let i = 0; i < 2; i++) part({ x: p.x + rand(-16, 16), y: v.yw - 2, vx: p.vx * .35 + rand(-70, 70), vy: rand(-230, -110), g: 900, l: rand(.3, .5), r: rand(3, 6), c: '#8fe6f5', k: 'spray' }); } p.bad = !!v;
  }
}
function versteckHinten(c, t) {
  for (const v of verstNah()) {
    if (v.art === 'hoehle') { put(c, 'vlagune', v.g0 - 6, v.yo); put(c, 'fallfels', v.fall - 272.5, v.yu + 3); wasser(c, v.fall, v.yu - 640, v.yu - 20, t); put(c, 'vlippe', v.fall, v.yu - 640); }
    if (v.art === 'turm') { shadow(c, v.c, v.yu - 2, 200); put(c, 'leucht', v.c, v.yu + 2); const y = v.yu - 730; glow(c, v.c, y, 150 + Math.sin(t * 2.6) * 26, '#ffe9a0', .8); if (v.a > .5) glow(c, v.c, v.yu - 60, 96, '#ffd25e', .5 + .2 * Math.sin(t * 4)); }
    if (v.art === 'wolke') { const y = v.yu; put(c, 'riese', v.c, y); if (v.a > .5) glow(c, v.c - 2, y - 40, 110, FARBEN[Math.floor(t * 3) % 6], .55); }
    if (v.a < .985 && !v.top) { c.globalAlpha = 1 - v.a; put(c, v.art === 'turm' ? 'leuchtin' : 'riesein', v.c, v.yu + (v.art === 'turm' ? 2 : 0)); c.globalAlpha = 1; }
  }
}
function versteckMitte(c, t) {
  for (const v of verstNah()) {
    const a = 1 - v.a;
    if (v.art === 'keller') {
      if (a > .015) { c.globalAlpha = a; c.fillStyle = '#3f3f78'; c.fillRect(v.luke.x, v.yo + 1, v.luke.w, 30); put(c, 'vkeller', v.x0, v.yo + 24); for (const s of [0, 1]) ln(c, INK, 4, v.luke.x + s * v.luke.w, v.yo + 2, v.luke.x + s * v.luke.w, v.yo + 26); c.globalAlpha = 1; }
      const X = v.luke.x + v.luke.w / 2; c.globalAlpha = sat(1.1 - v.haus.a * 1.1); if (v.haus.a > .97); else if (v.offen) put(c, 'luke', X, v.yo + 6, 1); else { glow(c, X, v.yo - 10, 100, '#ffd23e', .5 + .25 * Math.sin(t * 4)); put(c, 'luke', X, v.yo + 6); const y = v.yo - 62 + Math.sin(t * 5) * 7; toon(c, [[pa(`M${X - 13} ${y - 26} H${X + 13} V${y - 4} H${X + 28} L${X} ${y + 24} L${X - 28} ${y - 4} H${X - 13}Z`), '#ffc928']], 5); } c.globalAlpha = 1;
    }
    if (v.art === 'hoehle' && a > .015) { c.globalAlpha = a; put(c, 'vhoehle', v.x0, v.yo); c.globalAlpha = 1; }
    if (v.fall) for (const f of v.felsen) { put(c, 'vsaeule', f.x, f.y, f.n); put(c, 'vring', f.x, v.yw + 2, Math.floor(t * 2.6 + f.ph * 4) % 4, [1, 1, .84, .7][f.n]); }
    if (v.art === 'vulkan') {
      const X = (v.x0 + v.x1) / 2; put(c, 'flanke', v.x0, v.rand); put(c, 'flanke', v.x1, v.rand, 0, 1, -1); if (a > .015) { c.globalAlpha = a; put(c, 'vmagma', v.x0, v.rand); put(c, 'krater', X - 88, v.rand, 0); put(c, 'krater', X + 88, v.rand, 1); } c.globalAlpha = v.a; if (v.a > .015) put(c, 'schlund', X, v.rand); c.globalAlpha = 1; glow(c, X, v.rand + 70, 150 + 14 * Math.sin(t * 2), '#ffd76a', v.a * .45);
    }
  }
}
// Sternspuren: eine Lichtwelle wandert von Stern zu Stern zum Versteck; was noch verborgen ist, glitzert durch die Wand
const welle = (s, t) => Math.pow(Math.max(0, Math.sin(t * 3.4 - s.weg * .6)), 5);
function sternWelle(c, s, t) { const w = welle(s, t), y = s.yy ?? s.y; if (w > .03) glow(c, s.x, y, 40 + 34 * w, '#fff0a0', w); put(c, 'star', s.x, y, Math.floor(t * 11 + s.x * .023) % 12, 1 + .34 * w); }
function versteckGlitzern(c, t) {
  for (const s of G.nstars) if (s.nur && !s.got && s.nur.a > .1 && s.x > G.cam.x - 40 && s.x < G.cam.x + VW + 40) { const w = welle(s, t) * s.nur.a; if (w < .03) continue; glow(c, s.x, s.y, 46, '#ffe58a', w * .8); c.globalAlpha = w * .75; put(c, 'star', s.x, s.y, 0, .5 + .4 * w); c.globalAlpha = 1; }
  for (const e of G.act) if (e.type === 'portal' && e.nur && e.nur.a > .1) glow(c, e.x, e.y - 74, 120 + 20 * Math.sin(t * 3), FARBEN[Math.floor(t * 2) % 6], .42 * e.nur.a);
}
// Kamera schaut an den Öffnungen ein Stück nach unten
function versteckBlick() {
  const p = G.P.find(q => !q.bub && !q.ko) || G.P[0], k = portrait ? .6 : 1; for (const v of G.L.verst) { if (p.innen || !v.top || p.x < v.x0 - 560 || p.x > v.x1) continue;
    if (v.art === 'vulkan' && p.x > v.x0 + 60 && p.x < v.x1 - 200 && p.y < v.rand + 90) return 130 * k; if (v.fall && p.x > v.g0 - 120 && p.x < v.x0 + 60 && p.y < v.yo + 60) return 120 * k; if (v.offen && Math.abs(p.x - v.luke.x - 62) < 190 && p.y < v.yo + 20) return 130 * k; }
  return 0;
}
function versteckVorn(c, t) { // das Wasser fällt vor den Figuren herunter
  versteckGlitzern(c, t);
  for (const v of verstNah()) if (v.fall) {
    const drin = G.P.some(p => Math.abs(p.x - v.fall) < 96 && p.y > v.yo + 40); v.w = lerp(v.w ?? 1, drin ? .62 : 1, .15); c.globalAlpha = v.w; wasser(c, v.fall, v.yo + 6, v.yu - 20, t); c.globalAlpha = 1;
    for (const p of G.P) if (!p.bub && imBecken(p.x, p.y)) put(c, 'vring', p.x, v.yw + 2, Math.floor(t * (Math.abs(p.vx) > 60 ? 9 : 3)) % 4, .52);
    c.save(); c.beginPath(); c.rect(v.g0, v.yo, v.x0 - v.g0 - 6, 400); c.clip(); put(c, 'vgischt', v.fall, v.yw + 16 + Math.sin(t * 5) * 1.5, Math.floor(t * 9) % 4, 1.02); c.restore(); put(c, 'vbecken', v.g0, v.yw);
  }
}
