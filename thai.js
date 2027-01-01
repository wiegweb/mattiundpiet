// ============ Thailand: Elefanten, Kokosnüsse, Schaukeln ============

// Das fallende Wasser über dem gemalten Wasserfall: helle Bahnen und weiße Streifen, die nach unten ziehen und hinter der Gischt verschwinden (Maße in Bildpunkten der Malerei)
const FALLRAND = [39, 0, 28, 150, 18, 300, 16, 450, 16, 556, 50, 566, 65, 588, 92, 583, 115, 600, 122, 614, 145, 624, 156, 642, 176, 622, 193, 625, 205, 602, 230, 584, 258, 596, 272, 574, 300, 560, 328, 570, 344, 588, 345, 450, 341, 300, 329, 150, 317, 0];
const STREIFEN = Array.from({ length: 24 }, (_, i) => ({ x: ((i * 7) % 24 + .5 + (hash(i) - .5) * .5) / 24, y: hash(i + 40), l: 110 + 120 * hash(i + 80), b: 7 + 5 * hash(i + 120) }));
function fallend(c, x, y, sy, f, t) {
  c.save(); c.translate(x, y); c.scale(sy * f * .6023, sy * .6023); c.translate(-179.5, -777); c.clip(pl(...FALLRAND));
  const g = r => lg(c, 0, 0, 0, 46, r + '0)', r + '1)');
  c.fillStyle = g('rgba(0,200,216,'); c.fillRect(0, 0, 360, 660); c.fillStyle = g('rgba(80,226,252,'); for (const b of [[30, 0, 84, 0, 74, 200, 46, 290, 26, 560, 26, 660, 0, 660, 0, 300], [160, 0, 217, 0, 198, 170, 175, 400, 157, 660, 119, 660, 128, 380, 144, 165], [290, 0, 330, 0, 360, 300, 360, 660, 275, 660, 276, 450, 286, 280, 300, 130]]) c.fill(pl(...b));
  c.fillStyle = g('rgba(255,255,255,'); for (const s of STREIFEN) { const Y = (s.y * 900 + t * 760) % 900 - 170, m = Y + s.l / 2, X = lerp(32, 326, s.x) + (s.x - .5) * m * .06, b = s.b * (1 + m / 5200); c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + b * .5, Y + s.l * .3, X + b, Y + s.l * .98, X, Y + s.l); c.bezierCurveTo(X - b, Y + s.l * .98, X - b * .5, Y + s.l * .3, X, Y); c.fill(); }
  c.restore();
}
// ---------- Bauteile fürs Level ----------
const takt = T => T * [1.12, 1, .9, .82][stufe()];      // Schaukeln und Gondeln werden mit der Schwierigkeit schneller
function seil(c, d) { // Tragseil von Mast zu Mast, am Rad der Gondel leicht nach unten gezogen
  const y = d.fy - 264, q = d.q, x = q.x + q.w / 2, Y = q.y - 126; ln(c, INK, 7, d.a, y, x, Y, d.z, y); ln(c, '#e8c98a', 3.4, d.a, y, x, Y, d.z, y);
}
// Laufkanten der schiefen Palme, am Bild abgenommen: [weiter als die Wurzel, Höhe]. Der Stamm trägt immer, die Blätter ab Mittel. Beide Blätter tragen, in der Mitte geht es eben hinüber
const STAMM = [[-12, 56], [12, 78], [36, 96], [60, 110], [96, 125], [144, 138], [180, 150], [204, 161], [228, 178], [252, 201], [270, 222], [284, 243]];
const BLATT = [[[122, 397], [135, 415], [155, 431], [180, 441], [205, 443], [230, 440], [255, 431], [280, 411], [300, 387], [314, 362]], [[342, 357], [360, 380], [385, 402], [410, 415], [440, 420], [465, 418], [490, 408], [510, 392], [527, 368]]];
const PALMWEG = [...BLATT[0].slice(0, -1), ...BLATT[1].slice(1)];
function palmweg(c, d) { // der gemalte Rand der Laufflächen, nur etwas kräftiger; an den Enden läuft er dünn aus
  for (const B of d.weg) { c.fillStyle = B === STAMM ? '#3a1d12' : '#16341f'; const n = B.length - 1, kante = (Q, dick) => { for (let i = 1; i < n; i++) { const a = Q[i], b = Q[i + 1]; c.quadraticCurveTo(d.x + a[0], d.y - a[1] + dick, d.x + (a[0] + b[0]) / 2, d.y - (a[1] + b[1]) / 2 + (i < n - 1 ? dick : dick / 2)); } c.lineTo(d.x + Q[n][0], d.y - Q[n][1]); };
    c.beginPath(); c.moveTo(d.x + B[0][0], d.y - B[0][1]); kante(B, -1); kante([...B].reverse(), 5); c.closePath(); c.fill(); }
}
// Breite Gondel: Rad unverzerrt, Seile neu gespannt, nur die Stange wird länger
function breiteGondel(c, p) {
  const m = p.x + p.w / 2, n = platName('gondel', 220); for (const s of [-1, 1]) for (const [w, col] of [[10, INK], [5, '#e8b56a']]) ln(c, col, w, m + s * 14, p.y - 112, m + s * (p.w / 2 - 12), p.y + 4);
  c.save(); c.beginPath(); c.rect(m - 34, p.y - 175, 68, 82); c.clip(); put(c, n, m, p.y); c.restore();
  c.save(); c.beginPath(); c.rect(p.x - 20, p.y - 7, p.w + 40, 50); c.clip(); put(c, n, m, p.y, 0, 1, p.w / 220); c.restore();
}
const ELE = 1.12, TREPPE = { w: 468, w1: 152, h1: 111, h2: 190 };      // Größe der spritzenden Elefanten; Treppe: ganze Breite bis zum Strahl, Stufe, Höhen
Object.assign(Bau.prototype, {
  // Spritzelefant mit Bambustreppe davor: über die Stufe aufs Podest, am Rand in den Strahl. dx: Strahl
  elefant(dx, o = {}) { this.d('treppe', dx - 18); return this.plat(dx - TREPPE.w, TREPPE.h1, TREPPE.w1, 'unsichtbar').plat(dx - TREPPE.w + TREPPE.w1, TREPPE.h2, TREPPE.w - TREPPE.w1 - 18, 'unsichtbar').ent('elefant', dx, undefined, { up: 1050, ...o }); },
  affe(dx, z, h = 300) { return this.ent('affe', dx, undefined, { z, h }); },      // z: so weit rechts steht die Palme
  schiefpalme(dx) { // Laufflächen: Stamm in drei Stücken, oben auf Leicht ein Bambussteg, sonst der umrandete Blattrücken
    const leicht = stufe() === 0; this.d('schiefp', dx, 0, { weg: leicht ? [STAMM] : [STAMM, ...BLATT] }); const X = this.x + dx, Y = this.y; const lauf = (L, o) => { for (let i = 1; i < L.length; i++) { const [x, h] = L[i - 1], [z, g] = L[i]; this.plats.push({ x: X + x, w: z - x, y: Y - h, sl: (h - g) / (z - x), kind: 'unsichtbar', ...o }); } }; lauf(STAMM);
    if (!leicht) { lauf(PALMWEG, { sicht: 130 }); return this; }
    this.plats.push({ x: X + 250, w: 310, y: Y - 370, kind: 'bambus', fest: 1, sicht: 130 }); return this; },
  huette(dx) { this.d('huette', dx); return this.plat(dx - 90, 304, 180, 'unsichtbar').plat(dx - 176, 186, 60, 'unsichtbar').plat(dx + 116, 186, 60, 'unsichtbar'); },
  // Schaukel: Aufhängung bei [dx, h], Seillänge r, Ausschlag a
  schaukel(dx, h, r, o = {}) {
    const bildW = o.w || 110, w = Math.round(bildW * 1.3);
    this.plats.push({ x: this.x + dx - w / 2, y: this.y - h + r, w, bildW, kind: 'schaukel',
      pend: { x: this.x + dx, y: this.y - h, r, a: .66, T: 3.4, ph: 0, ...o } });
    return this;
  },
  // Riesenschaukel: Bambusstange zwischen zwei Surfbrettern, genau über der nächsten Strecke der Breite w (Lücke oder mit o.land Boden)
  brettschaukel(w, o = {}) {
    const s = w / 2 + 78, n = Math.max(1, Math.round(2 * s / 264)), q = 2 * s / (n * 264), X = this.x + w / 2, fy = this.y + 3;
    for (let i = 0; i < n; i++) this.d('sbalken', w / 2 - s + i * 264 * q, 0, { s: q, fy: fy - 389 }); this.d('sbl', w / 2 - s, 0, { fy }).d('sbr', w / 2 + s, 0, { fy });
    this.schaukel(w / 2, 386, 312, { a: .8, T: takt(3.5), w: 150, ...o }); return o.land ? this.flat(w) : this.gap(w); },
  // Seilbahn: Masten bei a und z, die Gondel (220 breit, ab Mittel mit o.breit mehr) fährt mit ihrer Mitte zwischen von und bis hin und her
  seilbahn(a, z, von, bis, o = {}) {
    const fy = this.y + 3, w = o.breit && stufe() > 0 ? o.breit : 220, q = { x: this.x + (von + bis) / 2 - w / 2, y: this.y - (o.h || 90), w, kind: 'gondel', ax: (bis - von) / 2, ay: 0, T: takt(5.4), ph: 0, ...o }; this.plats.push(q);
    this.d('seil', (a + z) / 2, 0, { fy, a: this.x + a, z: this.x + z, q, lang: (z - a) / 2 + 60 }); return this.d('seilmast', a, 0, { fy }).d('seilmast', z, 0, { fy, f: -1 }); },
  // Schwingseil an einer langen, schiefen Palme; zur: so weit steht der Stamm von der Kante zurück
  astschaukel(dx, o) { return this.d('spalme', dx - 10).schwing(dx + 340, 114, 270, { ...o, frei: 1 }); }
});

function elefantBild(c, e, t, hh) { // hh: Höhe des Strahls über dem Boden
  const T = 203 * ELE, X = e.x + 147 * ELE, h = hh - T, nass = h > 8 || e.act;
  shadow(c, X, e.y - 2, 110 * ELE); c.save(); c.translate(X + (e.warn ? Math.sin(t * 60) * 1.5 : 0), e.y + 3); c.scale(-ELE, ELE * (1 + (e.warn ? .03 * Math.sin(t * 20) : Math.sin(t * 2) * .008))); put(c, 'ele', 0, 0, nass ? 8 : e.warn ? 7 : 6); c.restore();
  if (h > 4) { const hoch = h >= 120, v = h < 55 ? 0 : h < 120 ? 1 : [2, 3][Math.floor(t * 8) & 1], q = hoch ? clamp(h / 155, .85, 1.5) : clamp(h / (v ? 138 : 124), .1, 1); c.save(); c.translate(e.x, e.y - T + 4); c.scale(hoch ? Math.max(1.15, q * .95) : Math.max(.5, q), q); put(c, 'ejet', 0, 0, v); c.restore(); }
}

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
      else if (e.st === 2) { e.v += 1500 * dt; e.y += e.v * dt; for (const p of G.P) if (near(p, { x: e.x, y: e.y + 18 }, 18, 38)) { if (p.dash > 0 || p.stark > 0) { e.st = 3; e.t = 0; addStars(p, 1); } else hurt(p, Math.sign(p.x - e.x) || 1, KLEIN); } if (e.y > g - 16) { e.st = 3; e.t = 0; } if (e.st === 3) { Sound.play('crate'); burst(e.x, e.y, 14, ['#7a4a26', '#fff', '#fff6e0'], { k: 'crate', v: 260, g: 1300, up: 160 }); if (G.L.isSea(e.x)) { platsch(e.x, g, 'gischt', .8); burst(e.x, g, 6, ['#fff'], { v: 200, up: 200, g: 900, k: 'spray' }); } } }
      else if (e.t > 3 && !fahrt) { e.st = 0; e.t = 0; }
    },
    d(c, e, t) { const g = e.g0 ?? e.y; if (e.st === 3) return; if (e.st) { c.globalAlpha = .3 + .35 * Math.abs(Math.sin(t * 14)); c.strokeStyle = '#ff3a2a'; c.lineWidth = 5; c.stroke(el(e.x, g, 36, 9)); c.globalAlpha = 1; } put(c, 'nuss', e.x + (e.st === 1 ? Math.sin(t * 50) * 4 : 0), e.y, 0, 1, 1, e.st === 2 ? t * 9 : Math.sin(t * 2 + e.x0) * .1); }
  },
  // Elefant neben der Bambustreppe (Bau.elefant): schaut nach links und spritzt aus dem Rüssel eine Fontäne, die hochträgt (wie der Geysir, aber erst ab der Rüsselspitze)
  // Rüsselspitze beim Spritzen: 147 vor und 203 über der Körpermitte; ele6 steht, ele7 holt Luft, ele8 spritzt
  elefant: {
    u(e, dt) { e.v = 1; e.top = 203 * ELE + 175; e.fuss = 130; E.geyser.u(e, dt); },
    d(c, e, t) { elefantBild(c, e, t, e.hh); }
  },
  // Äffchen: sitzt und mampft; kommt jemand näher, erschrickt es, rennt weg und verschwindet in der nächsten Palme. z: Weg bis zur Palme, h: Höhe der Krone
  affe: {
    u(e, dt) {
      const L = G.L; e.st = e.st || 0; e.t = (e.t || 0) + dt; const flott = !['foot', 'boss'].includes(G.P[0].mode), S = e.s = 1.14 + ((e.x0 * 7) % 10) / 45;
      if (!e.hops) e.hops = L.ents.filter(q => ['crate', 'seeigel', 'felsen', 'sack', 'affe'].includes(q.type) && q !== e && q.x0 > e.x0 + 40 && q.x0 < e.x0 + e.z).map(q => q.x0);
      if (e.st < 3) { const g = L.ground(e.x, G.t); if (g < 1e8) e.y = g; else if (e.st === 2) { e.st = 3; e.t = 0; e.x1 = e.x; } }
      if (!e.st) { if (G.P.some(p => !p.bub && p.x > e.x - (flott ? 760 : 300 + (e.x0 * 3) % 90) && p.x < e.x + 60 && Math.abs(p.y - e.y) < 420)) { e.st = 1; e.t = 0; Sound.play('affe'); } }
      else if (e.st === 1) { if (e.t > .3) { e.st = 2; e.t = 0; e.vx = 0; } }
      else if (e.st === 2) { e.vx = lerp(e.vx, flott ? 620 : 470, 1 - Math.exp(-7 * dt)); e.x += e.vx * dt; e.ph = (e.ph || 0) + e.vx * dt / (118 * S); if (Math.random() < dt * 9) dust(e.x - 20, e.y, 1); if (e.x > e.x0 + e.z - 130) { e.st = 3; e.t = 0; e.x1 = e.x; } }
      else { const u = Math.min(1, e.t / (.35 + e.h / 1500)); e.x = lerp(e.x1, e.x0 + e.z, u); if (u >= 1) { e.dead = 1; burst(e.x, e.y - e.h, 10, ['#3f9a35', '#6cc644', '#2f7d3a'], { v: 190, g: 420, up: 60, k: 'gras' }); } }
    },
    d(c, e, t) {
      const S = e.s || 1, m = ((t * .55 + e.x0 * .37) % 1 + 1) % 1; let y = e.y + 3; if (e.st < 3) shadow(c, e.x, e.y - 2, 40 * S);
      if (!e.st) { put(c, 'affe', e.x, y, m > .72 ? 1 : 0, S, G.P[0].x < e.x - 500 ? -1 : 1); return; }
      if (e.st === 1) { put(c, 'affe', e.x, y - Math.sin(Math.min(1, e.t / .3) * Math.PI) * 34, 2, S); return; }
      if (e.st === 2) { for (const x of e.hops) { const u = Math.abs(e.x - x) / 120; if (u < 1) y -= 92 * Math.cos(u * Math.PI / 2) ** 2; } put(c, 'affe', e.x, y, 4 + Math.floor(e.ph * 4) % 4, S); return; }
      const u = Math.min(1, e.t / (.35 + e.h / 1500)); put(c, 'affe', e.x, y - e.h * u - Math.sin(u * Math.PI) * 60, 3, S);
    }
  },
  wasserfall: { // h Höhe, w Breite; nur Kulisse: Standbild, darüber das bewegte Wasser
    u() { },
    d(c, e, t) { const x = e.x, y = e.y + 12, sy = e.h / 560, f = e.w / 300 / sy; put(c, 'fall', x, y, 0, sy, f); fallend(c, x, y, sy, f, t); }
  }
});
HINTEN.wasserfall = 1;
// ---------- Rüsselspritze: auf dem Elefanten spritzt ↓ einen Wasserstrahl nach vorn. Er vertreibt Gegner und öffnet Lotusblüten ----------
const RUESSEL = [147, -196];      // Rüsselspitze neben dem Fußpunkt
function ruesselStep(p, dt) {
  const s = p.ruessel ||= { t: 0, z: 0, ab: true }; s.z = Math.max(0, s.z - dt); p.duck = false;
  if (p.pad.d && s.ab && s.z <= 0 && !p.bub && !p.ko && p.hurt <= 0) { s.t = .5; s.z = .85; Sound.play('geyser'); } s.ab = !p.pad.d;
  if (s.t <= 0) return; s.t -= dt; const x = p.x + RUESSEL[0], y = p.y + (p.wade || 0) + RUESSEL[1], weit = 380 * Math.min(1, (.5 - s.t) / .16);
  for (let i = 0; i < 2; i++) part({ x, y: y + rand(-6, 6), vx: p.vx + rand(640, 860), vy: rand(-190, -20), g: 900, l: rand(.4, .62), k: 'spray', c: '#bfeaff', r: rand(6, 10) });
  for (const e of G.act) { if (e.dead || e.x < x - 60 || e.x > x + weit) continue; if (e.type === 'lotus') { if (!e.auf) { e.auf = .001; Sound.play('pop'); addStars(p, 3); pop(e.x, e.y - 150, '+3', '#ffe14a', 40, 0, 'star'); burst(e.x, e.y - 60, 16, ['#ffd23e', '#ff9ccf', '#fff'], { k: 'star', v: 360 }); } } else if (GEGNER.includes(e.type) && Math.abs(e.y - 118 - y) < 200) kill(e, p); }
}
// Alle drei Blüten bespritzt: ein Steg aus Riesenblüten steigt aus dem Wasser und führt über den Spucker hinweg
// Lianenschwung: von Liane zu Liane über den Dschungelfluss. Man greift von selbst zu und springt nach vorn ab, am weitesten Punkt gibt es Extrasterne.
const LIANE = { r: 340, h: 540, D: 620, A: .85, w: 2.15 };
Bau.prototype.lianen = function (n) {
  const { h, r, D } = LIANE, k = [];
  for (let i = 0; i < n; i++) { const dx = 130 + i * D; this.d('spalme', dx - 492, 0, { s: 1.406, fy: this.y + 126 }); k.push(this.ent('liane', dx, 0, { boden: this.y, nr: i, gross: 1, bw: 1500 }) && this.ents.at(-1)); if (i) this.ent('ring', dx - D + 335, 300, { wert: 1 }).star(dx - D + 430, 300); }
  k.forEach((e, i) => { e.naechste = k[i + 1]; e.land = this.x + 130 + (n - 1) * D + 540; e.anzahl = n; });
  return this.gap(130 + (n - 1) * D + 340);
};
E.liane = {
  hand(e, a = e.a) { return [e.x0 + Math.sin(a) * LIANE.r, e.boden - LIANE.h + Math.cos(a) * LIANE.r]; },
  u(e, dt) {
    const { A, w } = LIANE; e.z = (e.z || 0) + dt; e.a ??= 0; const W = wachP(), an = W.filter(p => p.kran === e);
    // Frei schwingt sie sacht; kommt jemand, pendelt sie ihm entgegen
    if (!an.length) { const kommt = W.some(p => p.lflug?.zu === e || !e.nr && !p.kran && !p.lflug && p.x > e.x0 - 520 && p.x < e.x0 + 40); e.a = lerp(e.a, kommt ? -.5 : Math.sin(e.z * 1.3) * .14, 1 - Math.exp(-(kommt ? 6 : 2) * dt)); }
    for (const p of G.P) {
      if (p.bub || p.ko) { p.lflug = null; if (p.kran === e) p.kran = null; p.lian = 0; continue; }
      const s = SIZE[p.who]; if (p.lflug?.von === e) {      // Flug zur nächsten Liane oder ans Ufer
        const f = p.lflug; f.t += dt; const u = sat(f.t / f.T), z = f.zu ? E.liane.hand(f.zu) : 0, x1 = f.zu ? z[0] - 16 * s : e.land, y1 = f.zu ? z[1] + 146 * s : e.boden - 6; p.x = lerp(f.x, x1, u); p.y = lerp(f.y, y1, u) - 4 * f.h * u * (1 - u); p.gr = false; p.on = null; p.vx = 420; p.vy = -190; p.f = 1; p.pad.jp = 9; p.air = 0;
        if (u >= 1) { p.lflug = null; p.rot = p.rv = 0; if (f.zu) E.liane.greif(f.zu, p); else { p.vy = 120; if (p.lian >= e.anzahl) { addStars(p, 10); pop(p.x, p.y - 220, 'Lianenkönig! +10', '#8ff0ff', 52); Sound.play('win'); burst(p.x, p.y - 80, 34, ['#ffe14a', '#fff', '#8bff9a'], { k: 'star', v: 440 }); } p.lian = 0; } }
        continue;
      }
      const [hx, hy] = E.liane.hand(e); if (!p.kran && !p.lflug && p.x < e.x0 + 60 && (Math.abs(p.x + 16 - hx) < 95 && Math.abs(p.y - 146 * s - hy) < 170 || an.length && p.x > e.x0 - 170 && p.y > e.boden - 330) && !(p.lsperr > 0)) { if (!e.nr) p.lian = 0; E.liane.greif(e, p); }
      if (e.nr === 0) p.lsperr = Math.max(0, (p.lsperr || 0) - dt);
      if (p.kran !== e) continue;
      p.lz += dt; const a = A * Math.sin(p.lz * w - .63), vor = Math.cos(p.lz * w - .63) > 0; e.a = a; const [X, Y] = E.liane.hand(e), k = sat(p.lz / .16), druck = p.pad.j && !p.kj; p.kj = p.pad.j;
      p.x = lerp(p.lx, X - 16 * s - p.i * 26, k); p.y = lerp(p.ly, Y + 146 * s + p.i * 30, k); p.vx = p.vy = p.gvy = 0; p.gr = false; p.on = null; p.rot = p.rv = 0; p.f = 1; p.dj = p.tj = false; p.coy = 0; p.air = 0; p.tilt = 0; p.pad.jp = 9;
      if (p.lz > (e.nr ? 5 : 2.6) && !e.rat && a > .5) { e.rat = 1; pop(p.x, p.y - 210, 'Jetzt springen!', '#ffe14a', 40); }
      const reif = a > .12 && (vor || a > .45);
      if (druck && reif) {
        const q = 1 - Math.abs(a - .72) / .3, gut = q > .45; p.kran = null; p.lflug = { von: e, zu: e.naechste, t: 0, T: gut ? .82 : .72, h: gut ? 150 : 90, x: p.x, y: p.y }; p.rv = gut ? TAU / .6 : 0; p.lian = gut ? (p.lian || 0) + 1 : 0; Sound.play('jump'); Sound.tone({ f: 392 * 2 ** ((p.lian || 0) * 2 / 12), t: .3, v: .08, type: 'triangle' });
        if (gut) { addStars(p, 3); pop(p.x, p.y - 190, 'Weit geschwungen! +3', '#8bff9a', 38); burst(p.x, p.y - 80, 14, ['#8bff9a', '#fff', '#ffe14a'], { k: 'star', v: 320 }); }
      } else if (druck) { if (stufe() > 1 && p.lwarn) { p.kran = null; p.lian = 0; p.lsperr = 1.2; p.lwarn = 0; p.vx = 160 * (vor ? 1 : -1); p.vy = -160; } else { if (stufe() > 1) { p.lwarn = 1; pop(p.x, p.y - 200, 'Erst nach vorn schwingen!', '#ffe0a0', 34); } Sound.tone({ f: 200, t: .08, v: .05, type: 'square', lp: 600 }); } }      // ab Schwer lässt zu frühes Springen beim zweiten Mal los
    }
  },
  greif(e, p) { p.kran = e; p.lwarn = 0; p.lz = 0; p.lx = p.x; p.ly = p.y; p.kj = p.pad.j; Sound.play('land'); if (!e.nr && !e.gruss) { e.gruss = 1; pop(e.x0 - 120, e.boden - 420, 'Festhalten und schwingen!', '#ffe14a', 38); } },
  d(c, e, t) {
    const { r, h } = LIANE; c.save(); c.translate(e.x0, e.boden - h); c.rotate(-(e.a || 0)); c.save(); c.beginPath(); c.rect(-14, -8, 28, r + 34); c.clip(); for (let y = r - 130; y > -165; y -= 158) put(c, 'tseil', 0, y); c.restore();
    for (let y = 34, i = 0; y < r - 40; y += 46, i++) { const f = i & 1 ? -1 : 1; toon(c, [[pa(`M0 ${y} Q${20 * f} ${y - 20} ${40 * f} ${y + 4} Q${20 * f} ${y + 14} 0 ${y}Z`), i % 3 ? '#4fae4a' : '#86cf52']], 3); }
    toon(c, [[el(0, r + 24, 12, 15), '#c98a3c']], 3.6); const da = G.P.find(p => p.kran === e); if (da && e.a > .44) glow(c, 0, r + 30, 130, '#8bff9a', .8); c.restore();
  }
};
Bau.prototype.lotussteg = function (dx, von) {
  const q = [0, 1, 2, 3, 4].map(i => { const h = [96, 140, 190, 150, 100][i]; this.plat(dx + [0, 490, 970, 1410, 1850][i], -900, [300, 300, 310, 320, 330][i], 'unsichtbar'); const p = this.plats.at(-1); p.ziel = this.y - h; p.tief = p.y; return p; });
  return this.ent('lotussteg', dx + 1070, undefined, { q, von: this.x + von, bis: this.x + dx - 60, gross: 1, bw: 2800 });
};
E.lotussteg = {
  u(e, dt) {
    e.b ||= G.L.ents.filter(l => l.type === 'lotus' && l.x > e.von && l.x < e.bis); const n = e.b.filter(l => l.auf).length;
    if (n !== e.n) { if (n && n < e.b.length) { const l = e.b.findLast(l => l.auf); pop(l.x, l.y - 210, `${n}/${e.b.length} Blüten`, '#ffd0ea', 36); } if (n === e.b.length && !e.offen) { e.offen = 1; addStars(G.P[0], 5); pop(G.P[0].x + 160, G.P[0].y - 230, 'Blütenweg! +5', '#ffe14a', 44); Sound.play('win'); } e.n = n; }
    // In der Luft über der nächsten Blüte bremst der Elefant sanft: So trägt ein langer Sprung nicht über sie hinweg
    if (e.offen) for (const r of G.P) if (!r.gr && !r.bub && !r.ko) { const q = e.q.find(q => !q.war && r.x > q.x + q.w * .3 && r.x < q.x + q.w + 40); if (q && r.y < q.y && r.vx > 0) r.vx = Math.min(r.vx, Math.max(150, (q.x + q.w * .6 - r.x) * 5)); }
    if (!e.offen) return; e.k = Math.min(2, (e.k || 0) + dt * 1.5);
    e.q.forEach((p, i) => {
      const k = ease(sat(e.k - i * .2)); p.y = k > .02 ? p.ziel + (1 - k) * 330 : p.tief;
      for (const r of G.P) if (r.on === p && !p.war) { p.war = 1; addStars(r, 3); if (e.q.every(z => z.war)) { addStars(r, 10); pop(p.x + 150, p.y - 250, 'Blütentänzer! +10', '#8ff0ff', 52); Sound.play('win'); burst(p.x + 150, p.y - 120, 40, ['#ff9ccf', '#fff', '#ffd23e', '#8ff0ff'], { k: 'star', v: 460 }); } pop(p.x + p.w / 2, p.y - 170, '+3', '#ffe14a', 34, 0, 'star'); Sound.tone({ f: 392 * 2 ** (i * 2 / 12), t: .35, v: .08, type: 'sine' }); burst(p.x + 150, p.y, 12, ['#ff9ccf', '#fff', '#ffd23e'], { k: 'star', v: 280 }); }
    });
  },
  d(c, e, t) {
    if (!e.offen) return; for (const p of e.q) { if (p.y === p.tief) continue; const x = p.x + p.w / 2, g = G.L.ground(x, t) + 10; toon(c, [[pl(x - 9, p.y + 40, x + 9, p.y + 40, x + 13, g, x - 13, g), '#4fae5a']], 4); put(c, 'lotus', x, p.y + 92, 2, 1.75); }
  }
};
E.lotus = {
  u(e, dt) { if (e.auf) e.auf = Math.min(1, e.auf + dt * 2.6); else if (!G.lotusHinweis && G.P.some(p => p.mode === 'camel' && e.x - p.x < 620 && e.x > p.x)) { G.lotusHinweis = 1; UI.hint('↓ Wasser marsch!'); } },
  d(c, e, t) { const a = e.auf || 0, n = Math.sin(t * 1.6 + e.x0) * .04; if (a > .9) glow(c, e.x, e.y - 50, 95, '#ffc2e2', .5); c.save(); c.translate(e.x, G.L.ground(e.x, t) + 8); c.rotate(n); put(c, 'lotus', 0, 0, a ? a < .45 ? 1 : 2 : 0, 1 + Math.sin(a * Math.PI) * .18); c.restore(); }
};
