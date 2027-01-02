// ============ Verstecke: in jedem Level liegt das Tor zum Bonuslevel woanders ============
// Keller, Höhle und Vulkan sind Hohlräume unter der Oberfläche: L.H ist der wirkliche Boden (tief unten), L.S der sichtbare. Obendrüber führt der normale Weg über unsichtbare Plattformen.
// Leuchtturm und Riesenwolke stehen vor dem Himmel; ihre Absätze (nur: v) tragen nur, wer drinnen ist (p.innen).
const TURMFOLGE = [[2, 4, 1, 5, 3], [2, 4, 1, 5, 3], [3, 1, 5, 2, 4], [5, 2, 4, 1, 3]];
Object.assign(Bau.prototype, {
  hohl(art, w, boden, top, o = {}) { const X = this.x, i0 = this.H.length, v = { art, x0: X, x1: X + w, yu: boden, top: x => top(clamp(x - X, 0, w)), decken: [], a: 1, ...o }; this._p(w, () => boden); for (let i = i0; i < this.H.length; i++) this.S[i] = top((i - i0 + 1) * ST); this.y = this.H[this.H.length - 1] = top(w); this.verst.push(v); return v; },
  rein(v, dx, y, w, kind, o) { this.plats.push({ x: v.x0 + dx, y, w, kind, nur: v, ...o }); return this; },
  // Wegweiser: nur ein einziger gewöhnlicher Stern dort, wo es ins Versteck geht
  wink(...P) { for (const [x, y] of P.slice(0, 1)) this.stars.push({ x, y }); return this; },
  drinsterne(v, ...P) { for (const [x, y] of P) this.stars.push({ x: v.x0 + x, y, nur: v }); return this; },
  tor(v, dx, y, raus) { this.ents.push({ type: 'portal', x: v.x0 + dx, y, nur: v, raus }); return this; },
  // Bunkerkeller: Luke im Boden, darunter drei Etagen; das Tor steht ganz unten
  keller() {
    const X = this.x, y = this.y, v = this.hohl('keller', 600, y + 886, () => y), O = y + 24, L = [430, 124]; Object.assign(v, { yo: y, haus: this.ents.filter(e => e.type === 'bunker').pop(), luke: { x: X + L[0], w: L[1] }, }); const o = (x0, x1) => this.plats.push({ x: X + x0, y, w: x1 - x0, kind: 'unsichtbar', haut: v });
    // Die obere Ebene ist durchgängig. Über der abgenutzten Bohle kann man hinuntersteigen.
    this.plats.push(v.schacht={ x:X+292, y:y-191, w:194, kind:'unsichtbar' });
    o(-22, L[0]); o(L[0] + L[1], 622); this.plats.push(v.klappe = { x: X + L[0] - 6, y, w: L[1] + 12, kind: 'unsichtbar', haut: v });
    for (const [q, a, b] of [[295, 248, 350], [583, 478, 588]]) { this.rein(v, -10, O + q, a + 10, 'unsichtbar').rein(v, b, O + q, 610 - b, 'unsichtbar'); v.decken.push([X, X + a, O + q + 18], [X + b, X + 600, O + q + 18]); }
    v.decken.push([X, X + L[0], y + 26], [X + L[0] + L[1], X + 600, y + 26]);
    this.rein(v, 392, O + 145, 190, 'holz').rein(v, 204, O + 440, 190, 'holz').rein(v, 392, O + 730, 190, 'holz');
    return this.drinsterne(v, [492, y + 70], [492, y + 120], [410, O + 245], [330, O + 245], [299, O + 330], [299, O + 385], [380, O + 535], [450, O + 535], [533, O + 620], [533, O + 675], [440, O + 815], [370, O + 815], [300, O + 815]).tor(v, 130, y + 886, [X + 660, y-191]);
  },
  // Lagune mit Wasserfall: Felsen stehen im Becken, oben geht es von Säule zu Säule, unten watet man durch das Wasser in die Höhle
  wasserfall() {
    const y = this.y, T = 300, W = 710, G0 = this.x; this.y = y + T; this._p(W - 10, () => this.y); const v = this.hohl('hoehle', 800, y + T, () => y, { yo: y }), X = v.x0; Object.assign(v, { fall: X - 84, g0: G0, yw: y + T - 42 }); v.decken.push([X, X + 800, y + 26]); this.plats.push({ x: X - 4, y, w: 826, kind: 'unsichtbar', haut: v });
    v.felsen = [[82, 146, 2, 0], [226, -4, 0, 0], [474, -4, 1, 0], [350, 226, 3, .4]].map(([x, h, n, ph]) => ({ x: G0 + x, y: y + h, n, ph }));      // Mitte, Oberkante, Bild, Takt der Schaumringe
    for (const f of v.felsen) { const w = [140, 140, 112, 92][f.n]; this.plats.push({ x: f.x - w / 2, y: f.y, w, kind: 'unsichtbar' }); }
    // Zwei Glühwürmchen unter der Höhlendecke, hoch genug für einen Sprung.
    v.lichter = [195, 484].map((dx,i) => ({x:X+dx,y:v.yu-182,phase:i*Math.PI}));
    this.ents.push({ type: 'lotse', x: G0 + 82, y, von: G0 - 40, bis: X - 30, tief: y + 60, weg: [[G0 + 600, y + 200], [G0 + 350, y + 150], [G0 + 82, y + 60], [G0 + 226, y - 90], [G0 + 474, y - 90], [G0 + 760, y - 80]] });
    this.wink([G0 + 82, y + 78], [G0 + 350, y + 156], [G0 + 520, y + 214]);
    return this.drinsterne(v, [60, y + 240], [130, y + 240], [200, y + 240], [270, y + 240], [340, y + 215], [410, y + 200], [480, y + 215], [550, y + 240]).tor(v, 690, y + T, [X + 860, y]);
  },
  // Vulkan: der Weg führt über den Berg, das Tor liegt unten in der Magmakammer
  vulkan() {
    const y = this.y, R = y - 300, k = 104 / 160, Q = u => u < 160 ? R + (160 - u) * k : u < 300 ? R : u <= 490 ? R + 84 : u < 630 ? R : R + (u - 630) * k; const an = t => 196 * Math.pow(t, 1.35); this._p(400, t => y - an(t)); const v = this.hohl('vulkan', 790, R + 640, Q, { rand: R }), X = v.x0; v.decken.push([X, X + 300, R + 26], [X + 490, X + 790, R + 26]); this._p(400, t => y - an(1 - t)); this.y = y;
    for (const [x, n, s, f] of [[-520, 3, 1, 1], [-440, 1, .8, 1], [-366, 0, .62, 1], [1140, 0, .7, -1], [1215, 1, .9, -1], [1310, 2, .8, 1], [1390, 3, 1, -1]]) this.deco.push({ n: 'geroell', x: X + x, v: n, s, f });
    const o = (x, w, y0, sl) => this.plats.push({ x: X + x, y: y0, w, kind: 'unsichtbar', haut: v, sl }); o(-4, 164, R + 164 * k, -k); o(160, 142, R); o(488, 142, R); o(630, 166, R, k);
    for (const [x, h, w] of [[150, 140, 160], [470, 270, 160], [170, 395, 160], [420, 510, 130]]) h === 270 || h === 510 ? this.rein(v, x + (w - 120) / 2, v.yu - h, 120, 'broesel') : this.rein(v, x, v.yu - h, w, 'basalt');
    this.wink([X + 395, R - 96], [X + 395, R + 10], [X + 395, R + 116], [X + 395, R + 210]);
    // Die tiefste Stelle bleibt begehbar. Der Sternbogen weist zurück zur Grotte im linken Sims.
    return this.drinsterne(v, [395, R + 280], [395, R + 346], [395, R + 412], [395, R + 478],
      [395, R + 544], [470, v.yu - 60], [540, v.yu - 60], [600, v.yu - 60],
      [524, R + 321], [445, R + 290], [365, R + 316], [330, R + 375])
      .tor(v, 230, v.yu - 140, [X + 1230, y]);
  },
  // Leuchtturm: durch die offene Tür springen, innen auf fünf Etagen die nummerierten Laternen der Reihe nach anspringen, dann ins Lampenzimmer.
  // Die Zahlen stehen kreuz und quer: TURMFOLGE nennt je Schwierigkeit die Etage von Laterne 1, 2, 3, 4, 5.
  leuchtturm(dx) {
    const c = this.x + dx, y = this.y, v = { art: 'turm', x0: c - 340, x1: c + 340, c, yu: y, yo: y - 1100, a: 1, decken: [] }; this.verst.push(v);
    const etagen = [[60, 134, 230, 245], [-280, 264, 230, -235], [34, 394, 210, 192, { ax: 24, ay: 0, T: 5.2 }], [-244, 524, 210, -199], [10, 654, 214, 177]].map(([x, h, w, l, o]) => {
      this.rein(v, 340 + x, y - h, w, 'holz', o); const brett = this.plats.at(-1);
      this.rein(v, 340 + l - 33, y - h - 92, 66, 'unsichtbar', o); return { brett, kopf: this.plats.at(-1) };
    });
    this.rein(v, 118, y - 784, 356, 'unsichtbar'); v.oben = this.plats.at(-1);      // rechts bleibt über der obersten Laterne eine Luke frei: dort geht es wieder hinunter
    v.etagen = etagen; v.lichter = TURMFOLGE[stufe()].map((e, i) => Object.assign(etagen[e - 1], { nr: i + 1 })); v.soll = 0;
    // Beim Vorbeilaufen bleibt der Stern über der Tür als Sprunghinweis stehen.
    this.wink([c, y - 170]);
    return this.drinsterne(v, [340, y - 200], [340, y - 330], [340, y - 460], [340, y - 590], [340, y - 720], [210, y - 850]).tor(v, 326, y - 784, [c + 400, y]);
  },
  // Riesenwolke: von unten durch die kleine Öffnung hineinspringen
  riesenwolke(dx, h) {
    const c = this.x + dx, u = this.y - h, v = { art: 'wolke', x0: c - 380, x1: c + 380, c, yu: u, yo: u - 697, a: 1, decken: [] }; this.verst.push(v);
    this.rein(v, 70, u - 34, 620, 'unsichtbar'); for (const [x, q, w] of [[190, 160, 150], [430, 285, 140], [285, 410, 200]]) this.rein(v, x, u - q, w, 'wolke');
    this.plat(dx - 90, h - 110, 180, 'wolke').wink([c, this.y - 300], [c, u - 20]);
    return this.drinsterne(v, [380, u - 90], [265, u - 215], [500, u - 340]).tor(v, 385, u - 410, [c + 60, this.y]);
  }
});

// Ist die Figur im Versteck?
const imVersteck = {
  unten: (v, p) => p.x > v.x0 - 6 && p.x < v.x1 + 6 && p.y > v.top(p.x) + 30,
  turm: (v, p) => { const u = Math.abs(p.x - v.c), h = v.yu - p.y; return p.innen === v ? h > 60 || u < 264 : u < 66 && h > 40 && h < 170 && p.vy < 0; },
  wolke: (v, p) => { const h = (v.yu - p.y + 50) / 697, u = Math.abs(p.x - v.c) / 380; return h > .08 && h < .98 && u < 1.02 - h * .72; }
};
const versteckBreit = (v, y) => lerp(322, 224, sat((v.yu - y) / 784));      // halbe Innenbreite des Leuchtturms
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
    v.a = lerp(v.a, da ? 0 : 1, 1 - Math.exp(-(da ? 11 : 6) * dt)); if (da && !v.da) { v.da = 1; v.seit = G.t; Sound.play('trick'); Sound.play('item'); const p = G.P.find(q => q.innen === v); pop(p.x, p.y - 150, 'Geheimversteck!', '#8ff0ff', 42); }
    if(v.oben) for(const p of G.P) if(p.on===v.oben && p.pad.d) { p.gr=false; p.on=null; p.y+=10; p.vx=0; p.drop=.22; Sound.play('land'); }
    if(v.lichter && v.art==='turm') laternen(v,dt);
    if(v.schacht) for(const p of G.P) {
      if(p.on===v.schacht && p.pad.d && p.x>v.x0+370 && p.x<v.x0+470) {
        p.gr=false; p.on=null; p.y+=10; p.vx=0; p.drop=.22;
        Sound.play('land');
      }
    }
    if (v.luke && !v.offen) for (const p of G.P) if (p.on === v.klappe && v.haus && v.haus.mal < .9 && p.pad.d) { if (!(v.zu > G.t)) { v.zu = G.t + 2; Sound.play('hurt'); pop(v.luke.x + 62, v.yo - 150, 'Erst sprühen!', '#fff', 30, 1.8, 'dose'); } } else if (p.on === v.klappe && (p.pad.d && (Math.abs(p.vx) < 170 || p.slide < .15) || p.st)) { v.offen = 1; v.klappe.gone = 1; p.on = null; p.gr = false; p.vx *= .15; p.st = 0; p.slide = 0; Sound.play('crate'); Sound.play('check'); shake(5); burst(v.luke.x + 62, v.yo, 18, ['#ffe14a', '#fff', '#ffb01f'], { k: 'star', v: 340 }); }
    if (v.art === 'vulkan' && Math.random() < dt * 16) { const X = (v.x0 + v.x1) / 2, n = Math.random() < .2; part({ x: X + rand(-70, 70), y: v.rand + rand(20, 120), vx: rand(-16, 16), vy: rand(-170, -80), l: rand(.8, 1.7), r: n ? rand(9, 15) : rand(4, 7), c: n ? '#e8dfe6' : pick(['#ffe14a', '#fff', '#8ff0ff', '#ffb0e0']), k: n ? 'puff' : 'star' }); }
    if (v.fall && Math.random() < dt * 7) { const h = rand(260, 400); part({ x: v.fall + rand(-80, 50), y: v.yw - 6, vx: rand(-150, 60), vy: -h, g: 900, l: h / 450, r: rand(3, 6), c: pick(['#fff', '#bdf3ff', '#5fd9f0']), k: 'spray' }); }
  }
}
// Sichtbarer Boden unter jemandem, der oben über einen Hohlraum läuft
const obenauf = (x, y) => { const v = G.L.verst.find(q => q.top && x > q.x0 && x < q.x1); return v && y < v.top(x) + 30 ? v.top(x) : G.L.ground(x, G.t); };

// ---------- Zeichnen in drei Schichten: hinter dem Boden, auf dem Boden, vor den Figuren ----------
const verstNah = c => G.L.verst.filter(v => v.x1 > G.cam.x - 620 && v.x0 < G.cam.x + VW + 620);
// Wasserstrahl: das Bild läuft endlos nach unten; oben und unten zeichnen dieselbe Bahn, damit keine Naht entsteht
// Das Wasser vor dem Höhleneingang, von innen gesehen: helle Bahnen ziehen über dem gemalten Vorhang nach unten (Maße in Bildpunkten der Malerei)
const HFALL = [48, 60, 96, 26, 156, 26, 172, 72, 184, 30, 204, 34, 216, 84, 248, 84, 272, 118, 264, 170, 274, 240, 240, 318, 246, 372, 244, 410, 250, 482, 40, 482, 52, 380, 16, 322, 34, 240, 38, 190, 60, 130];
function hoehlenfall(c, x, y, t) {
  c.save(); c.translate(x, y); c.scale(2 / 3, 2 / 3); c.clip(pl(...HFALL)); for (let i = 0; i < 20; i++) { const b = 5 + 8 * hash(i + 7), X = 22 + ((i * 7) % 20 + .5) * 12, l = 70 + 130 * hash(i + 31), Y = (hash(i + 60) * 760 + t * (430 + 160 * hash(i + 90))) % 760 - 210; c.fillStyle = i % 3 ? 'rgba(225,255,255,.62)' : 'rgba(10,150,190,.34)'; c.fill(rr(X, Y, b, l, b / 2)); } c.restore();
}
function wasser(c, x, y0, y1, t) { c.save(); c.beginPath(); c.rect(x - 100, y0, 200, y1 - y0); c.clip(); for (let y = Math.floor((y0 - t * 560) / 600) * 600 + t * 560; y < y1; y += 600) put(c, 'fallwasser', x, y); c.restore(); }
const imBecken = (x, y) => { const e = G.L.tur && (G.act || []).find(e => e.type === 'tbecken' && Math.abs(x - e.x) < e.bw / 2 - 8 && y > e.y - 18 && y < e.y + 40); return e ? { yw: e.y - (e.h || 24) } : (G.L.verst || []).find(v => v.fall && x > v.g0 + 6 && x < v.x0 + 4 && y > v.yw + 6); };
function baden(dt) { // Platschen beim Hineinspringen und Waten
  for (const p of G.P) {
    const v = !p.bub && imBecken(p.x, p.y); if (v && !p.bad) { if (p.vy > 150 || p.air > .15) Sound.play('splash'); platsch(p.x, v.yw, 'gischt', 1); burst(p.x, v.yw, 12, ['#fff', '#8fe6f5', '#4fc0e8'], { up: 260, v: 190, g: 1000, k: 'spray' }); } if (v && !p.ko && Math.abs(p.vx) > 70 && (p.badT = (p.badT || 0) - dt) < 0) { p.badT = .17; for (let i = 0; i < 2; i++) part({ x: p.x + rand(-16, 16), y: v.yw - 2, vx: p.vx * .35 + rand(-70, 70), vy: rand(-230, -110), g: 900, l: rand(.3, .5), r: rand(3, 6), c: '#8fe6f5', k: 'spray' }); } p.bad = !!v;
  }
}
function versteckHinten(c, t) {
  for (const v of verstNah()) {
    if (v.art === 'hoehle') { put(c, 'vlagune', v.g0 - 6, v.yo); put(c, 'fallfels', v.fall - 272.5, v.yu + 3); wasser(c, v.fall, v.yu - 640, v.yu - 20, t); put(c, 'vlippe', v.fall, v.yu - 640); }
    if (v.art === 'turm') { shadow(c, v.c, v.yu - 2, 340); put(c, 'leucht', v.c, v.yu + 2); const y = v.yu - 862; glow(c, v.c, y, (v.hell ? 230 : 150) + Math.sin(t * 2.6) * 26, '#ffe9a0', .8); if (v.a > .5) glow(c, v.c, v.yu - 60, 96, '#ffd25e', .5 + .2 * Math.sin(t * 4)); }
    if (v.art === 'wolke') { const y = v.yu; put(c, 'riese', v.c, y); if (v.a > .5) glow(c, v.c - 2, y - 40, 110, FARBEN[Math.floor(t * 3) % 6], .55); }
    if (v.a < .985 && !v.top) { c.globalAlpha = 1 - v.a; put(c, v.art === 'turm' ? 'leuchtin' : 'riesein', v.c, v.yu + (v.art === 'turm' ? 2 : 0)); if (v.art === 'turm') { for (const s of [-1, 1]) turmTuer(c, v.c + s * 262, v.yu, s); turmLuke(c, v, t); } c.globalAlpha = 1; }
  }
}
// Felsrand um das Bild der Magmakammer: Brocken mit Kontur an den Seiten und unten
function kraterRand(c, v) {
  const u = v.yu + 34, K = []; for (let y = v.rand + 190; y < u + 20; y += 34) for (const s of [0, 1]) K.push([s ? v.x1 + 8 : v.x0 - 8, y, 24 + 26 * hash(y * .37 + s * 9)]); for (let x = v.x0; x <= v.x1; x += 36) K.push([x, u + 14, 20 + 24 * hash(x * .31)]);
  const F = (x, y, r, n) => pl(...Array.from({ length: 7 }, (_, i) => { const a = i * TAU / 7 + n, q = r * (.86 + .3 * hash(n + i * 5.3)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).flat());
  for (const [x, y, r] of K) { const n = x * .7 + y * .3; toon(c, [[F(x, y, r, n), '#3b344c']], 4); c.fillStyle = '#524866'; c.fill(F(x - r * .12, y - r * .26, r * .6, n)); }
}
// Boden des Lampenzimmers, rechts die Luke mit Leiter
function turmLuke(c, v, t) {
  const x = v.c + 205, y = v.yu - 784; toon(c, [[rr(v.c + 134, y - 4, 90, 22, 4), '#1a1430']], 3); for (const d of [-13, 13]) ln(c, '#ffc247', 5, x + d, y - 34, x + d, y + 92); for (let i = 0; i < 6; i++) ln(c, '#e09a2c', 4, x - 13, y - 6 + i * 18, x + 13, y - 6 + i * 18);
  if (!v.hell && G.P.some(p => p.innen === v && p.y < y + 40)) gpfeil(c, 'unten', x, y - 74, t);
}
// Fünf Laternen: Wer obendrauf springt, schaltet sie ein, aber nur, wenn sie an der Reihe ist. Die nächste blinkt.
// Eine falsche Laterne wackelt bloß; ab Schwer geht dabei die zuletzt angezündete wieder aus.
function laternen(v, dt) {
  if (G.P.some(p => p.on === v.oben)) v.frei = G.t + 1.3;      // wer durch die Luke auf eine Laterne fällt, macht nichts falsch
  for (const l of v.lichter) { l.wackel = Math.max(0, (l.wackel || 0) - dt); l.druck = Math.max(0, (l.druck || 0) - dt);
    const p = G.P.find(p => p.innen === v && p.gr && p.on === l.kopf && !p.bub && !p.ko), neu = p && !l.drauf; l.drauf = !!p; if (!neu || l.an) continue;
    const x = l.kopf.x + l.kopf.w / 2, y = l.kopf.y; l.druck = .3;
    if (l === v.lichter[v.soll]) {
      l.an = true; v.soll++; v.hell = v.soll === v.lichter.length; [0, 4, 7].forEach((h, i) => Sound.tone({ f: 392 * 2 ** ((v.soll * 2 - 2 + h) / 12), t: .22, v: .1, type: 'triangle', d: i * .07 }));
      burst(x, y + 30, 18, ['#fff9ce', '#fecc45', '#fff'], { k: 'star', v: 260 }); pop(x, y - 130, v.hell ? 'Licht an!' : v.soll + '/5', '#ffe14a', 42);
      if (v.hell) { Sound.play('check'); shake(4); burst(v.c, v.yu - 862, 30, FARBEN, { k: 'star', v: 380 }); }
    } else if (!(v.frei > G.t)) {
      l.wackel = .5; Sound.tone({ f: 196, f2: 150, t: .22, v: .1, type: 'square', lp: 900 }); const n = v.lichter[v.soll].nr;
      if (stufe() >= 2 && v.soll) { v.lichter[--v.soll].an = false; pop(x, y - 130, 'Erst die ' + v.lichter[v.soll].nr + '!', '#ffb0a0', 38); } else pop(x, y - 130, 'Erst die ' + n + '!', '#fff', 38);
    }
  }
}
function laternenBild(c, v, t) {
  const dran = v.lichter[v.soll];
  for (const l of v.lichter) {
    const x = l.kopf.x + l.kopf.w / 2, y = l.brett.y + 2, blink = l === dran && t % .8 < .48, an = l.an || blink;
    if (l.an) glow(c, x, y - 40, 92, '#ffe27a', .75); else if (l === dran) glow(c, x, y - 40, blink ? 130 : 80, '#fff2a0', blink ? .95 : .4);
    c.save(); c.translate(x + (l.wackel ? Math.sin(t * 60) * 5 * l.wackel * 2 : 0), y); if (l.druck) c.scale(1 + l.druck * .25, 1 - l.druck * .4); put(c, 'olampe', 0, 0, an ? 1 : 0);
    c.font = '900 34px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = an ? '#fff8d0' : INK; c.fillStyle = an ? INK : '#fff'; c.strokeText(l.nr, 0, LATMITTE); c.fillText(l.nr, 0, LATMITTE); c.textBaseline = 'alphabetic'; c.restore();
    if (l === dran) gpfeil(c, 'unten', x, y - 142, t);
  }
  // Liegt die nächste Laterne außerhalb des Bildes, zeigt ein Schild mit ihrer Zahl die Richtung
  if (dran && G.P.some(p => p.innen === v)) { const y = dran.brett.y - 40, o = G.cam.y + 40, u = G.cam.y + VH - 30, hoch = y < o; if (hoch || y > u) { const Y = hoch ? G.cam.y + 150 : G.cam.y + VH - 190; gpfeil(c, hoch ? 'hoch' : 'unten', v.c, Y + (hoch ? -46 : 50), t); toon(c, [[el(v.c, Y, 27, 27), '#ffe14a']], 4); c.fillStyle = INK; c.font = '900 38px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(dran.nr, v.c, Y + 13); } }
}
const LATMITTE = -46;
// Im Leuchtturm sieht man unten auf beiden Seiten ins Freie: dort geht es hinaus
function turmTuer(c, x, y, s) {
  const T = (w, h) => pa(`M${x - w} ${y} V${y - h + w} A${w} ${w} 0 0 1 ${x + w} ${y - h + w} V${y}Z`); toon(c, [[T(42, 142), '#f1e4c8']], 5); c.fillStyle = INK; c.fill(T(31, 131)); c.save(); c.clip(T(27, 127)); c.fillStyle = lg(c, 0, y - 130, 0, y, '#7cc8ff', '#e2f6ff'); c.fillRect(x - 40, y - 140, 80, 140); c.fillStyle = '#6cbf45'; c.fill(el(x + s * 10, y + 8, 46, 34)); c.restore(); glow(c, x, y - 60, 110, '#fff6cf', .4);
}
function versteckMitte(c, t) {
  for (const v of verstNah()) {
    const a = 1 - v.a;
    if (v.art === 'keller') {
      if (a > .015) { c.globalAlpha = a; c.fillStyle = '#3f3f78'; c.fillRect(v.luke.x, v.yo + 1, v.luke.w, 30); put(c, 'vkeller', v.x0, v.yo + 24); const R = new Path2D(); R.moveTo(v.x0 - 8, v.yo + 26); R.lineTo(v.x0 - 8, v.yo + 929); R.lineTo(v.x1 + 8, v.yo + 929); R.lineTo(v.x1 + 8, v.yo + 26); c.lineJoin = 'round'; for (const [w, q] of [[28, INK], [19, '#8e8cc4'], [7, '#a9a7dc']]) { c.lineWidth = w; c.strokeStyle = q; c.stroke(R); }      // Betonwand rundum
        for (const s of [0, 1]) ln(c, INK, 4, v.luke.x + s * v.luke.w, v.yo + 2, v.luke.x + s * v.luke.w, v.yo + 26); c.globalAlpha = 1; }
      if (v.haus.a < .99) {
        // Der Hinweis im Obergeschoss ist erst beim Betreten des Bunkers sichtbar.
        c.save(); c.globalAlpha=1-v.haus.a;
        c.translate(v.x0+421,v.yo-191);
        toon(c,[[rr(-64,-4,128,14,4),'#957d70']],2.5);
        ln(c,'#f3d9a1',3,-57,0,56,0);
        ln(c,'#ffc471',4,-12,-44,0,-31,12,-44);
        c.restore();
        const X = v.luke.x + v.luke.w/2;
        c.save(); c.globalAlpha = 1-v.haus.a;
        if (v.offen) put(c,'luke',X,v.yo+6,1);
        else {
          c.globalAlpha *= .56; put(c,'luke',X,v.yo+7);
          c.globalAlpha = .9*(1-v.haus.a);
          c.translate(X-165,v.yo-90); c.rotate(-.16);
          c.font='italic 800 43px "Barlow Condensed", sans-serif';
          c.lineJoin='round'; c.lineWidth=7; c.strokeStyle=INK; c.strokeText('Psssst!',0,0);
          c.fillStyle='#ffce5b'; c.fillText('Psssst!',0,0);
          const p=pa('M96 -14 Q137 -11 145 59 M124 45 L146 62 L156 38');
          for(const [w,col] of [[11,INK],[5,'#ffce5b']]){c.lineWidth=w;c.strokeStyle=col;c.stroke(p);}
        }
        c.restore();
      }
    }
    if (v.art === 'hoehle' && a > .015) { c.globalAlpha = a; put(c, 'vhoehle', v.x0, v.yo); hoehlenfall(c, v.x0, v.yo, t); c.globalAlpha = 1; }
    if (v.fall) for (const f of v.felsen) { put(c, 'vsaeule', f.x, f.y, f.n); put(c, 'vring', f.x, v.yw + 2, Math.floor(t * 2.6 + f.ph * 4) % 4, [1, 1, .84, .7][f.n]); }
    if (v.art === 'vulkan') {
      const X = (v.x0 + v.x1) / 2; put(c, 'flanke', v.x0, v.rand); put(c, 'flanke', v.x1, v.rand, 0, 1, -1); if (a > .015) { c.globalAlpha = a; put(c, 'vmagma', v.x0, v.rand); kraterRand(c, v); put(c, 'krater', X - 88, v.rand, 0); put(c, 'krater', X + 88, v.rand, 1); } c.globalAlpha = v.a; if (v.a > .015) put(c, 'schlund', X, v.rand); c.globalAlpha = 1; glow(c, X, v.rand + 70, 150 + 14 * Math.sin(t * 2), '#ffd76a', v.a * .45);
    }
  }
}
// Das Tor schimmert ganz schwach durch die Wand
function versteckGlitzern(c, t) {
  for (const e of G.act) if (e.type === 'portal' && e.nur && e.nur.a > .1) glow(c, e.x, e.y - 74, 120 + 20 * Math.sin(t * 3), FARBEN[Math.floor(t * 2) % 6], .2 * e.nur.a);
}
// Kamera schaut an den Öffnungen ein Stück nach unten
function versteckBlick() {
  const p = G.P.find(q => !q.bub && !q.ko) || G.P[0], k = 1; for (const v of G.L.verst) { if (p.innen || !v.top || p.x < v.x0 - 560 || p.x > v.x1) continue;
    if (v.art === 'vulkan' && p.x > v.x0 + 60 && p.x < v.x1 - 200 && p.y < v.rand + 90) return 130 * k; if (v.fall && p.x > v.g0 - 120 && p.x < v.x0 + 60 && p.y < v.yo + 60) return 120 * k; if (v.offen && Math.abs(p.x - v.luke.x - 62) < 190 && p.y < v.yo + 20) return 130 * k; }
  return 0;
}
function versteckVorn(c, t) { // das Wasser fällt vor den Figuren herunter
  versteckGlitzern(c, t);
  for (const v of verstNah()) if (v.fall) {
    const drin = G.P.some(p => Math.abs(p.x - v.fall) < 96 && p.y > v.yo + 40); v.w = lerp(v.w ?? 1, drin ? .62 : 1, .15); c.globalAlpha = v.w; wasser(c, v.fall, v.yo + 6, v.yu - 20, t); c.globalAlpha = 1;
    for (const p of G.P) if (!p.bub && imBecken(p.x, p.y)) put(c, 'vring', p.x, v.yw + 2, Math.floor(t * (Math.abs(p.vx) > 60 ? 9 : 3)) % 4, .52);
    for (const oben of [1, 0]) { c.save(); c.beginPath(); c.rect(v.g0 - 20, v.yw - 60, 740, oben ? 58 : 0); if (!oben) c.rect(v.g0 - 20, v.yw - 2, 740, 200); else c.globalAlpha = v.a; c.clip(); put(c, 'vbecken', v.g0, v.yw); c.restore(); } for (const [q, b, d] of [['rgba(20,120,170,.55)', 3, 3], ['rgba(255,255,255,.9)', 3.4, 0]]) { c.strokeStyle = q; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); for (let x = 74; x <= 630; x += 8) c.lineTo(v.g0 + x, v.yw + d + Math.sin(x * .035 + t * 2.4) * 2.2 + Math.sin(x * .09 - t * 1.7) * 1.1); c.stroke(); }      // gewellte Wasserlinie; steht jemand in der Höhle, ist die Mauer nur noch eine Schwelle
  }
}

// Der Schaltzustand gehört dem Versteck und bleibt beim Verlassen erhalten.
// Im Koop kann jeder der beiden ein Licht wecken.
function lichtOrt(l,t) {
  const a=2.2*t+l.phase;
  return [l.x+Math.sin(a)*31,l.y+Math.cos(a*1.5)*22];
}
function lichtProbe(e) {
  const v=e.nur;
  if (v.hell) return true;
  const turm=v.art==='turm';      // die Laternen im Turm schaltet laternen()
  for (const p of G.P) {
    if (p.ko || p.bub || p.innen!==v) continue;
    if (!turm) for (const l of v.lichter) {
      if (l.an) continue;
      const [x,y]=lichtOrt(l,G.t);
      if (Math.hypot(p.x-x,p.y-55-y)>57) continue;
      l.an=true;
      burst(x,y,10,['#fff9ce','#fecc45','#7dffdc'],{k:'star',v:130});
      v.hell=v.lichter.every(a=>a.an);
      Sound.play(v.hell?'check':'item');
      if (v.hell) {
        burst(e.x,e.y-74,18,FARBEN,{k:'star',v:170});
        return true;
      }
    }
    if (p.y<e.y+165 && Math.abs(p.x-e.x)<120 && G.t-(v.seit||0)>2 && !(v.erinnert>G.t)) {
      v.erinnert=G.t+5;
      pop(e.x,e.y-148,turm?'Erst alle fünf Lichter!':'Fang die Glühwürmchen!','#fff2a1',40);
    }
  }
  return false;
}
function lichtBild(c,e,t) {
  const v=e.nur;
  c.save();
  if (v.art==='turm') laternenBild(c,v,t); else for (const l of v.lichter) {
    const [x,y]=lichtOrt(l,t);
    if (!l.an) {
      glow(c,x,y,82,'#e1fd6a',.6+.2*Math.cos(t*6));
      const a=.65+.5*Math.sin(20*t);
      toon(c,[[el(x-11,y-8,8,14,-a),'#9dfff3'],[el(x+11,y-8,8,14,a),'#cbfff4'],
              [el(x,y+5,11,13),'#ffdf40'],[el(x,y-7,8),'#264064']],2.4);
      c.fillStyle='#fffee3'; dot(c,x-3,y+4,4);
    }
  }
  if (!v.hell) {
    const x=e.x,y=e.y-62;
    toon(c,[[rr(x-58,y-56,116,118,53),'#44506a'],[rr(x-46,y-44,92,106,42),'#202640'],
            [rr(x-65,y+52,130,13,5),'#d09345']],3.5);
    v.lichter.forEach((l,i)=>{
      const n=v.lichter.length, w=(i-(n-1)/2)*(n>2?.62:1), X=x+40*Math.sin(w), Y=n>2?y+14-46*Math.cos(w)+20:y, R=n>2?9:17;
      toon(c,[[el(X,Y,R),'#ffc565'],[el(X,Y,R-(n>2?2.5:4)),l.an?'#74ffce':'#485479']],2.5);
      if(l.an){glow(c,X,Y,40,'#76ffc1',.8);c.fillStyle='#fff';dot(c,X-2,Y-2,R*.3);}
    });
  }
  c.restore();
  return v.hell;
}
