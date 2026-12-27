// ============ Hohe Wege: Aufzüge, Schwingseile, Klippen; dazu der Strand am Ende der Atlantikküste und das Jetski ============
Object.assign(Bau.prototype, {
  // Später eingefügtes Stück: die festen Fahnen aus levels.js dahinter rücken von selbst mit
  neu(f) { const a = this.x; f(this); this.ein.push([a - this.einSumme, this.x - a]); this.einSumme += this.x - a; return this; },
  fahne(dx, immer = 0) { this.fah.push([this.x + dx, immer]); return this; },      // immer: auch in der schwersten Stufe
  // Aufzug: 200 breit, fährt an einer Wolke hängend zwischen den Höhen h0 und h1
  hebe(dx, h0, h1, T = 5.4, ph = -.25) { return this.mov(dx, h0, 200, 'hebe', 0, h1 - h0, T, ph); },
  // Schwingseil mit Holzscheibe; ohne o.frei hängt es an einer Wolke
  schwing(dx, h, r = 240, o = {}) { this.schaukel(dx, h + r, r, { a: .6, T: takt(3.3), w: 110, ...o }); this.plats[this.plats.length - 1].kind = 'teller'; return o.frei ? this : this.d('wolkh', dx, 0, { fy: this.y - h - r - 6 }); },
  // Wahlweg nach oben über ebenem Boden: Aufzug, Schwingseil, fahrende Plattform, Schwingseil, Stufen hinunter. F feste, M fahrende Plattform [Art, Breite]
  hochweg([f, w], [m, mw], o = {}) {
    let x = 300; const q = 240 * Math.sin(.6) + 55, fest = h => { this.plat(x, h, w, f).row(x + 30, h + 62, 3, (w - 60) / 2); x += w; }, seil = (h, ph) => { x += 42 + q; this.schwing(x, h, 240, { ph }).arc(x - 130, h + 90, 260, -40, 5); x += q + 42; };
    this.hebe(60, 12, 362); fest(370); seil(385, 0); fest(395); x += 45; this.mov(x + 105, 440, mw, m, 105, 0, takt(4.4)).arc(x + 20, 520, 170 + mw, 50, 5); x += 210 + mw + 45; fest(470); if (o.schatz) this.item(x - w / 2, 560); seil(440, .5); fest(400);
    for (const h of [280, 150]) { x += 55; this.plat(x, h, w, f).row(x + 40, h + 62, 2, w - 80); x += w; } this.hw = x; return this; },
  // Klippe: nur der Aufzug führt hinauf, oben geht es über einen tiefen Graben, danach wieder hinunter
  klippe([m, mw], o = {}) {
    const up = o.up || 430, q = 240 * Math.sin(.6) + 55, G = Math.ceil((42 + q) * 4 + 90 + 210 + mw) - 82; this.hebe(270, 12, up + 4).arc(300, 200, 140, 160, 4).flat(530).step(up).ent(o.wer || 'wisp', 330).row(80, 60, 5).flat(560);
    let x = 0; const seil = ph => { x += (x ? 42 : 20) + q; this.schwing(x, 20, 240, { ph, frei: o.palme }).arc(x - 130, 110, 260, -40, 5); x += q + 42; }; if (o.palme) this.d('spalme', 20 + q - 350, 0, { fy: this.y - 20 - 240 + 390 }); seil(0); x += 3; this.mov(x + 105, 60, mw, m, 105, 0, takt(4.4)).arc(x + 20, 140, 170 + mw, 60, 5); x += 210 + mw + 45; seil(.5); if (o.palme) this.d('spalme', x + 118, 0, { f: -1, fy: this.y - 20 - 240 + 390 });
    return this.gap(G, o.graben || 'void').row(60, 60, 6).ent(o.wer2 || 'knuff', 430).flat(700).slope(800, -up); },
  // Zwei Surfbrett-Schaukeln hintereinander über einer sehr breiten Lücke: von der einen auf die andere springen
  doppelschaukel(o = {}) {
    const w = 1290, s = w / 2 + 78, n = 5, q = 2 * s / (n * 264), fy = this.y + 3; for (let i = 0; i < n; i++) this.d('sbalken', w / 2 - s + i * 264 * q, 0, { s: q, fy: fy - 389 }); this.d('sbl', w / 2 - s, 0, { fy }).d('sbr', w / 2 + s, 0, { fy });
    for (const [x, ph] of [[320, 0], [970, .5]]) this.schaukel(x, 386, 312, { a: .8, T: takt(3.7), w: 150, ph, ...o }).arc(x - 180, 150, 360, -50, 6); return this.gap(w); },
  liegpalme(dx) { this.d('liegpalme', dx, 0, { fy: this.y + 6 }); const X = this.x + dx, Y = this.y + 6; for (const [x, w, h, sl] of [[-10, 90, 24, -.5], [80, 150, 65, -.08], [230, 230, 77, -.05], [460, 90, 92, -.42], [505, 130, 252, 0]]) this.plats.push({ x: X + x, w, y: Y - h, sl, kind: 'unsichtbar' }); return this; }
});
function hebeBild(c, p) {
  const x = p.x + 100, o = p.y0 - (p.ay || 0) - 205; put(c, 'wolkh', x, o - 8, 0, 1.12); put(c, 'hebk', x, o + 24); c.save(); c.beginPath(); c.rect(p.x - 20, o + 24, 240, p.y - o - 40); c.clip(); const h = G.id === 'ost' || G.id === 'dus' || G.id === 'atl' || G.id === 'kor' ? 66 : 82; for (let y = p.y - 22; y > o - h; y -= h) put(c, 'hebs', x, y - h); c.restore(); put(c, 'hebe', x, p.y);
}
function tellerBild(c, p) {
  const e = p.pend, a = Math.atan2(p.x + p.w / 2 - e.x, p.y - e.y); c.save(); c.translate(e.x, e.y); c.rotate(-a); c.beginPath(); c.rect(-20, 0, 40, e.r - 12); c.save(); c.clip(); for (let y = e.r - 170; y > -170; y -= 157) put(c, 'tseil', 0, y); c.restore(); c.translate(0, e.r); c.rotate(a * .7); put(c, 'teller', 0, 0); c.restore();
}
// Holzsteg, der auf dem Sand liegt und dem Boden folgt (dx0, dx1: von bis)
Bau.prototype.sandsteg = function (von, bis) { return this.ent('sandsteg', (von + bis) / 2, undefined, { a: this.x + von, z: this.x + bis, gross: 1, bw: bis - von }); };
Object.assign(E, {
  sandsteg: { u() { }, d(c, e) { const n = Math.round((e.z - e.a) / 236), w = (e.z - e.a) / n; for (let i = 0; i < n; i++) { const x0 = e.a + i * w, x1 = x0 + w; if (x1 < G.cam.x - 60 || x0 > G.cam.x + VW + 60) continue; const y0 = G.L.raw(x0), y1 = G.L.raw(x1), l = Math.hypot(w, y1 - y0), s = l / 322, a = Math.atan2(y1 - y0, w), t = 86 * s * .47; put(c, 'seilsteg', (x0 + x1) / 2 - Math.sin(a) * t, G.L.raw((x0 + x1) / 2) + Math.cos(a) * t - 3, 0, s, 1, a); } } },
  // Verkäufer mit Bauchladen: dreimal draufspringen, dann fliegt ein Herz heraus
  chichi: {
    u(e, dt) {
      e.sq = Math.max(0, (e.sq || 0) - dt); e.f = e.f || -1; e.n = e.n || 0; const p = G.P[0], nah = Math.abs(p.x - e.x); if (nah < 620 && !(e.ruf > G.t)) { e.ruf = G.t + 5; pop(e.x, e.y - 215, 'Chichis!', '#fff', 32); }
      e.steht = nah < 190; if (!e.sq && !e.steht) { e.x += e.f * 46 * dt; e.gang = (e.gang || 0) + dt; if (Math.abs(e.x - e.x0) > 130) e.f = e.x > e.x0 ? -1 : 1; e.y = G.L.ground(e.x, G.t); }
      bounceOn(e, 46, 150, 1000, q => { e.sq = .42; e.n++; Sound.play('boing'); burst(e.x, e.y - 90, 8, ['#e9a24a', '#ffd07a'], { v: 240, up: 160 }); if (e.n === 3) G.L.ents.push({ type: 'fund', was: 'herz', p: q, fahrt: false, x: e.x, y: e.y - 120, x0: e.x, y0: e.y, vx: 130, vy: -560, spur: 0, vor: .27, t: 0 }); });
    },
    d(c, e) { shadow(c, e.x, e.y - 2, 44); put(c, 'chichi', e.x, e.y + 4, e.sq ? 3 : e.steht || !e.gang ? 0 : 1 + (Math.floor(e.gang * 5) & 1), 1, e.f < 0 ? 1 : -1); }
  },
  // Anne und Martin vor ihrem Wagen: beim Vorbeilaufen fliegen Herzen
  paar: { u(e) { if (!e.gr && G.P[0].x > e.x - 120) { e.gr = 1; Sound.play('heart'); burst(e.x + 20, e.y - 250, 12, ['#ff7d92', '#ffe14a', '#fff'], { k: 'star', v: 190 }); } }, d(c, e) { shadow(c, e.x, e.y - 2, 280); put(c, 'paar', e.x, e.y + 6); } },
  // Welle, die dem Jetski entgegenrollt: drüberspringen
  brecher: {
    u(e, dt) { const p = G.P[0]; if (!e.los && p.x > e.x - 1150) e.los = 1; if (e.los) { e.x -= 150 * dt; e.t = (e.t || 0) + dt; } e.y = G.L.raw(e.x) + 26; if (!G.L.isSea(e.x)) { e.dead = 1; return; }
      for (const q of G.P) { if (q.bub || q.ko) continue; const d = q.x - e.x; if (Math.abs(d) < 74 && q.y > e.y - 122) { if (q.dash > 0) { if (!e.durch) { e.durch = 1; Sound.play('splash'); burst(q.x, q.y - 40, 16, ['#fff', '#8fe6ff'], { v: 340, k: 'spray' }); } } else if (!e.durch) hurt(q, -1, KLEIN); } else if (d > 74 && d < 200 && !q.gr && !e.lob) { e.lob = 1; addStars(q, 1); } } },
    d(c, e) { put(c, 'brecher', e.x, e.y, [0, 1, 2, 3, 2, 1][Math.floor((e.t || 0) * 5) % 6]); }
  }
});
HINTEN.paar = HINTEN.chichi = 1;
// Jetski statt Surfbrett (Zone mit jet: 1)
function jetBild(c, o, h) {
  c.rotate((o.tilt || 0) * .9); if (o.an === 'salto') { c.translate(0, -60); c.rotate(o.rot); c.translate(0, 60); } const v = (o.cvy || 0) * 900, n = o.lu ? v < -120 ? 1 : v > 160 ? 2 : 0 : 0, bat = Save.d.hat[o.who] === 'batman';
  if (o.gr) put(c, 'jspray', -74, 14, Math.floor(o.t * 9) % 3, .8); put(c, 'jetski', 4, 14, n, 1.05); drawHero(c, o.who, { ...h, an: o.an === 'hurt' ? 'hurt' : 'ride', tilt: 0, rot: 0, x: -12 - (bat ? 10 : 0), y: -40 + (bat ? 27 : 0), sx: 1, sy: 1 });
}
