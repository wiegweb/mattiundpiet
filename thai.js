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
  const y = d.fy - 264, q = d.q, x = q.x + 110, Y = q.y - 126; ln(c, INK, 7, d.a, y, x, Y, d.z, y); ln(c, '#e8c98a', 3.4, d.a, y, x, Y, d.z, y);
}
const ELE = 1.12, TREPPE = { w: 468, w1: 152, h1: 111, h2: 190 };      // Größe der spritzenden Elefanten; Treppe: ganze Breite bis zum Strahl, Stufe, Höhen
Object.assign(Bau.prototype, {
  // Spritzelefant mit Bambustreppe davor: über die Stufe aufs Podest, am Rand in den Strahl. dx: Strahl
  elefant(dx, o = {}) { this.d('treppe', dx - 18); return this.plat(dx - TREPPE.w, TREPPE.h1, TREPPE.w1, 'unsichtbar').plat(dx - TREPPE.w + TREPPE.w1, TREPPE.h2, TREPPE.w - TREPPE.w1 - 18, 'unsichtbar').ent('elefant', dx, undefined, { up: 1050, ...o }); },
  affe(dx, z, h = 300) { return this.ent('affe', dx, undefined, { z, h }); },      // z: so weit rechts steht die Palme
  schiefpalme(dx) { // Laufflächen: Stamm in drei Stücken, dann die Krone
    this.d('schiefp', dx); const X = this.x + dx, Y = this.y; for (const [x, w, h, sl] of [[0, 60, 55, -.66], [60, 155, 95, -.42], [215, 65, 160, -1.08], [235, 165, 385, 0]]) this.plats.push({ x: X + x, w, y: Y - h, sl, kind: 'unsichtbar' }); return this; },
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
  // Seilbahn: Masten bei a und z, die Gondel (220 breit) fährt mit ihrer Mitte zwischen von und bis hin und her
  seilbahn(a, z, von, bis, o = {}) {
    const fy = this.y + 3, q = { x: this.x + (von + bis) / 2 - 110, y: this.y - (o.h || 90), w: 220, kind: 'gondel', ax: (bis - von) / 2, ay: 0, T: takt(5.4), ph: 0, ...o }; this.plats.push(q);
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
Bau.prototype.lotussteg = function (dx, von) {
  const q = [0, 1, 2, 3, 4].map(i => { const h = [96, 140, 190, 150, 100][i]; this.plat(dx + [0, 490, 970, 1410, 1850][i], -900, [300, 300, 310, 320, 330][i], 'unsichtbar'); const p = this.plats.at(-1); p.ziel = this.y - h; p.tief = p.y; return p; });
  return this.ent('lotussteg', dx + 1070, undefined, { q, von: this.x + von, bis: this.x + dx - 60, gross: 1, bw: 2800 });
};
E.lotussteg = {
  u(e, dt) {
    e.b ||= G.L.ents.filter(l => l.type === 'lotus' && l.x > e.von && l.x < e.bis); const n = e.b.filter(l => l.auf).length;
    if (n !== e.n) { if (n && n < e.b.length) { const l = e.b.findLast(l => l.auf); pop(l.x, l.y - 210, `${n}/${e.b.length} Blüten`, '#ffd0ea', 36); } if (n === e.b.length && !e.offen) { e.offen = 1; addStars(G.P[0], 5); pop(G.P[0].x + 160, G.P[0].y - 230, 'Blütenweg! +5', '#ffe14a', 44); Sound.play('win'); } e.n = n; }
    // In der Luft über der nächsten Blüte bremst der Elefant sanft: So trägt ein langer Sprung nicht über sie hinweg
    if (e.offen) for (const r of G.P) if (!r.gr && !r.bub && !r.ko) { const q = e.q.find(q => !q.war && r.x > q.x + q.w * .3 && r.x < q.x + q.w + 40); if (q && r.y < q.y && r.vx > 0) r.vx = Math.min(r.vx, Math.max(70, (q.x + q.w * .6 - r.x) * 5)); }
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
