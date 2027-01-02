// ============ Gewitterburg: der Erinnerungssturm. Grummel flieht durch sechs Urlaubserinnerungen und staunt ============
// Diese Bildbögen anderer Orte lädt die Burg zusätzlich.
const STURMBILDER = ['ost', 'dus_2', 'atl_5', 'dus_haus', 'kor_fels', 'lan_3', 'tha_3'];
const ANDENKEN = [['oturm', 0, .42], ['haus', 1, .42], ['sch', 0, .85], ['kflach', 1, .6], ['casa', 0, .62], ['kopalme', 0, .5]];
Object.assign(Bau.prototype, {
  erinnerung(farbe, ruf, breite = 1000) { (this.sturm ||= []).push({ x: this.x, farbe, ruf, breite, y: this.y }); return this; },
  findling(dx, h, v, s = 1) { // flacher Bachstein auf einer kleinen Wolke
    const X = this.x + dx, fy = this.y - h + 131 * s; this.deco.push({ n: 'kflach', x: X, v, s, f: 1, fy }, { n: platName('wolke', 200), x: X, v: 0, s: 1.25 * s, f: 1, fy: fy - 22 * s });
    this.plats.push({ x: X - 128 * s, w: 256 * s, y: this.y - h, kind: 'unsichtbar' }); return this;
  },
  // Hinter der letzten Arena schweben die Urlaubsorte blass im Dunst. Jeder Treffer holt einen davon zurück.
  andenken() { ANDENKEN.forEach(([n, v, s], i) => this.ent('andenken', 130 + i * 208, [250, 380, 300][i % 3], { i, n, v, s, bw: 260 })); return this; },
  erinnerungssturm() {
    const s = stufe(), weit = [0, 0, 20, 45][s];
    this.flat(260);
    // Ostfriesland: durch die Mühle hinauf
    this.erinnerung('150,220,255', 'Schafe?!').d('oturm', 640, 0, { s: 1.3 }).mill(300, .95).plat(150, 150, 210, 'holz').plat(395, 285, 210, 'holz').row(175, 212, 4, 50).row(420, 347, 4, 50).ent('sheep', 40).ent('wisp', 520).flat(760);
    this.gap(200 + weit, 'void').arc(-200, 150, 220, 60, 5);
    // Düsseldorf: von Balkon zu Balkon, darunter ist nichts
    this.erinnerung('255,196,120', 'Oh! Ein Turm!').d('laterne', 60).flat(150).gap(790 + weit * 2, 'void')
      .plat(-700 - weit * 2, 95, 170, 'balkon').plat(-435 - weit, 185, 160, 'balkon').plat(-180, 95, 160, 'balkon')
      .row(-680 - weit * 2, 160, 3, 60).row(-415 - weit, 250, 3, 60).row(-160, 160, 3, 60); if (s > 1) this.ent('hover', -350, 420);
    this.d('laterne', 90).flat(300);
    // Atlantik: Stranddächer federn über den Abgrund
    this.erinnerung('255,236,150', 'So viel Meer …').stranddach(170, 'sch', 0).arc(200, 420, 190, 60, 4).stranddach(500, 'sch', 2).arc(560, 430, 330, 70, 6).flat(640).gap(300 + weit, 'void').flat(230);
    // Korsika: runde Bachsteine
    this.erinnerung('120,235,215', 'Ist das schön …').gap(960 + weit * 3, 'void'); { const w = 960 + weit * 3, q = (w - 60) / 3; for (let i = 0; i < 3; i++) this.findling(-w + 30 + q * (i + .5), [40, 105, 40][i], i, .82 - s * .06).row(-w + 30 + q * (i + .5) - 55, [105, 170, 105][i], 3, 55); }
    // Lanzarote: mit dem Dampf auf die Basaltplatten
    this.flat(120); if (s < 3) this.fahne(-60, 1); this.erinnerung('255,150,110', 'Uff, ist das heiß!').ent('geyser', 170, undefined, { up: 950 }).plat(290, 345, 160, 'basalt').plat(530, 300, 160, 'basalt').row(310, 410, 3, 55).row(550, 365, 3, 55).d('casa', 520, 0, { s: 1.25 }).ent(s > 1 ? 'knuff' : 'wisp', 470).flat(780).gap(210 + weit, 'void').arc(-210, 150, 230, 60, 5);
    // Thailand: Bambus unter Palmen, und Grummel wird ganz still
    this.erinnerung('255,140,200', 'Ich war noch nie im Urlaub …').d('kopalme', 130, 0).plat(230, 130, 200, 'bambus').plat(470, 250, 170, 'bambus').row(250, 195, 4, 50).row(490, 315, 3, 50).d('huette', 740, 0, { s: .75 }).ent('spuck', 700).flat(900);
    return this;
  }
});
// Jede Erinnerung leuchtet in der Farbe ihres Ortes aus dem Gewitter heraus.
function sturmLicht(c, L) {
  if (!L.sturm) return; const { x, y } = G.cam;
  for (const e of L.sturm) {
    const m = e.x + e.breite / 2, r = e.breite * .62; if (m + r < x || m - r > x + VW) continue;
    const hell = .5 + .08 * Math.sin(G.t * 1.7 + e.x), Y = e.y - 210;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(m, Y); c.scale(1, .78); c.globalAlpha = hell;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${e.farbe},.62)`); g.addColorStop(.55, `rgba(${e.farbe},.3)`); g.addColorStop(1, `rgba(${e.farbe},0)`);
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
  }
}
// Kommt das erste Kind in eine neue Erinnerung, hält Grummel kurz inne und staunt.
function staunen(b, vorn) {
  for (const e of G.L.sturm || []) if (!e.weg && vorn > e.x - 40) { e.weg = 1; b.staunt = 1.5; b.still = e === G.L.sturm.at(-1); pop(b.x, b.y + 62, e.ruf, '#fff', 30, 1.6); Sound.tone({ f: 330, f2: 520, t: .4, v: .07, type: 'triangle' }); }
}
E.andenken = {
  u(e, dt) {
    const b = G.boss; if (!b?.finale) { e.an = 0; e.k = 0; return; }
    if (!e.an && (b.max - b.hp) * ANDENKEN.length / b.max > e.i) { e.an = 1; burst(e.x, e.y - 50, 26, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 340 }); Sound.play('trick'); }
    e.k = lerp(e.k || 0, e.an, 1 - Math.exp(-4 * dt));
  },
  d(c, e, t) {
    const k = e.k || 0, y = e.y + Math.sin(t * 1.3 + e.i * 1.7) * 9; c.save(); c.globalAlpha *= .2 + .8 * k; if (k > .3) glow(c, e.x, y - 60, 150, '#ffe9a0', .55 * k);
    put(c, platName('wolke', 200), e.x, y - 6, 0, 1.05); put(c, e.n, e.x, y + 4, e.v, e.s * (1 + .25 * Math.sin(k * Math.PI))); c.restore();
  }
};
HINTEN.andenken = 1;
