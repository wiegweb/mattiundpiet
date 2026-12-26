// ============ Thailand: Elefanten, Kokosnüsse, Schaukeln ============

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
