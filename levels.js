// ============ Levelbau ============
// Boden = Höhenprofil (alle 10 Einheiten ein Wert). Alles wird mit einem wandernden Cursor gebaut.
const ST = 10;
class Bau {
  constructor() { this.H = [600]; this.M = ['grass']; this.A = [0]; this.x = 0; this.y = 600; this.mat = 'grass'; this.gaps = []; this.plats = []; this.ents = []; this.stars = []; this.deco = []; this.zones = []; this.items = []; this.S = {}; this.verst = []; this.bahnen = []; this.ein = []; this.einSumme = 0; this.fah = []; }
  _p(w, f, a = () => 0) { const n = Math.round(w / ST); for (let i = 1; i <= n; i++) { this.H.push(f(i / n)); this.M.push(this.mat); this.A.push(a(i / n)); } this.x += n * ST; return this; }
  flat(w) { return this._p(w, () => this.y); }
  slope(w, up) { const y = this.y; this._p(w, t => y - up * ease(t)); this.y = y - up; return this; }
  bumps(w, amp, n = 1) { const y = this.y; return this._p(w, t => y - amp * (1 - Math.cos(TAU * n * t)) / 2); }
  kick(w = 170, up = 66) { const y = this.y; this.kante = [y - up, up / w]; return this._p(w, t => y - up * t ** 1.7); }
  step(up) { this.y -= up; return this; }
  gap(w, kind = 'water') { this.gaps.push({ x0: this.x, x1: this.x + w, y: this.y, kind }); const m = this.mat; this._p(w, () => NaN); this.H[this.H.length - 1] = this.y; return this; }
  sea(w, amp) { // schließt ein Wasserstück direkt an, gehen die Wellenhöhen weich ineinander über
    const y = this.y, v = this.M[this.M.length - 1] === 'sea' ? this.sw : null; if (v) for (let i = v.i; i < this.A.length; i++) this.A[i] = v.amp;
    this.mat = 'sea'; this.sw = { amp, i: this.A.length + Math.floor(Math.round(w / ST) * .8) }; return this._p(w, () => y, t => (v ? lerp(v.amp, amp, ease(sat(t * 4))) : amp * ease(sat(t * 6))) * ease(sat((1 - t) * 6)));
  }
  // --- Dinge: dx ab Cursor, h über aktuellem Boden; ohne h → auf den Boden gesetzt
  star(dx, h) { this.stars.push({ x: this.x + dx, y: this.y - h }); return this; }
  // Richtabstand je Strecke. Kurze Hinweise bleiben erhalten, längere Spuren
  // behalten beide Enden und Sprungbögen mindestens einen Stern dazwischen.
  sternzahl(n, breite, bogen = false) {
    if (n < 4) return n;
    if (!this.sternAbstand) return Math.round(n * .82);
    const ziel = 1 + Math.round(breite / this.sternAbstand);
    const max = this.sternPlus ? Math.min(Math.round(n * 1.15), 1 + Math.floor(breite / 42)) : n;
    return Math.max(bogen ? 3 : 2, Math.min(max, ziel));
  }
  reihe(n, g) {
    const m = this.sternzahl(n, (n - 1) * Math.abs(g));
    return [m, m > 1 ? g * (n - 1) / (m - 1) : g];
  }
  row(dx, h, n, g = 46, sl = 0) { [n, g] = this.reihe(n, g); for (let i = 0; i < n; i++) this.star(dx + i * g, h + i * g * sl); return this; }
  arc(dx, h, w, rise, n) { n = this.sternzahl(n, w, true); for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; this.star(dx + w * t, h + rise * 4 * t * (1 - t)); this.stars[this.stars.length - 1].arc = 1; } return this; }      // Bogen über einem Sprung; bei der Fahrt gleitet er auf die geflogene Bahn (flugsterne)
  hug(dx, h, n, g = 52) { [n, g] = this.reihe(n, g); for (let i = 0; i < n; i++) this.stars.push({ x: this.x + dx + i * g, hug: h }); return this; }   // folgt dem Boden
  wave(dx, w, h, amp, cyc, n) { n = this.sternzahl(n, w, true); for (let i = 0; i < n; i++) { const t = i / (n - 1); this.star(dx + w * t, h + amp * Math.sin(t * TAU * cyc)); } return this; }
  plat(dx, h, w, kind = 'holz', o = {}) { this.plats.push({ x: this.x + dx, y: this.y - h, w, kind, ...o }); return this; }
  mov(dx, h, w, kind, ax, ay, T, ph = 0) { return this.plat(dx, h, w, kind, { ax, ay, T: takt(T), ph }); }
  ent(type, dx, h, o = {}) { this.ents.push({ type, x: this.x + dx, y: h === undefined ? undefined : this.y - h, ...o }); return this; }
  crate(dx, h = 0, n = 1) { for (let i = 0; i < n; i++) this.ent('crate', dx, h + i * 56 + .01, { solid: 1 }); return this; }
  // Der Umweg lohnt sich immer. Auch ohne gekauftes Extra mit einem Sprung von unten zu öffnen.
  fundkiste(dx, h) { return this.ent('crate', dx, h + .01, { solid: 1, gut: 1, korb: this.tur ? 1 : 0 }); }
  d(n, dx, v = 0, o = {}) { this.deco.push({ n, x: this.x + dx, v, s: 1, f: 1, ...o }); return this; }
  // bemalter Bunker: Dach begehbar (auch schräg), mit Raum darin, grau = erst per Spraydose bunt
  bunker(dx, n, o = {}) {
    if (GROSS[n]) return this.gross(dx, n, o);
    const [w, h, rot, e, raum] = BUNKER[n], X = this.x + dx, Y = this.y + (o.tief ?? (rot > 0 ? Math.sin(rot * Math.PI / 180) * w + 8 : rot < 0 ? 0 : 6)), a = rot * Math.PI / 180, P = (u, v) => [X + u * Math.cos(a) + v * Math.sin(a), Y - u * Math.sin(a) + v * Math.cos(a)];
    const b = { type: 'bunker', n, x: X + w / 2, y: Y, ox: X, oy: Y, bw: w, bh: h, rot: a, ecke: e, raum, mal: o.grau ? 0 : 1, a: 1, ...o }; this.ents.push(b);
    const dach = (p, q, k = {}) => this.plats.push({ x: p[0], w: q[0] - p[0], y: p[1], sl: (q[1] - p[1]) / (q[0] - p[0]), kind: 'unsichtbar', bunker: b, ...k }); dach(P(-22, -h - 7), P(w - e - (e ? 6 : 0), -h - 7), o.rampe ? { rampe: 1 } : {}); if (e) dach(P(w - e - 4, -h - 4), P(w - 4, -h + e * .62 - 2));
    return this.spraydose(b);
  }
  // großer Bunker mit zwei Etagen: this.y ist der untere Boden; Mauern und Absätze im Inneren baut das Level selbst
  gross(dx, n, o = {}) {
    const B = GROSS[n], X = this.x + dx, Y = this.y + 6, b = { type: 'bunker', n, x: X + B.w / 2, y: Y, ox: X, oy: Y, bw: B.w, bh: 383, rot: 0, ecke: 0, raum: 1, gross: B, mal: o.grau ? 0 : 1, a: 1, ...o }; this.ents.push(b, { type: 'innen', x: b.x, y: Y, bw: b.bw, b });
    for (const [u0, u1, v0, v1 = v0] of B.platten) this.plats.push({ x: X + u0, w: u1 - u0, y: Y - v0, sl: (v0 - v1) / (u1 - u0), kind: 'unsichtbar', bunker: b });
    return this.spraydose(b);
  }
  // Außen vor dem Gebäude. Der Boden ist hier oft höher als der Bunkerfuß.
  spraydose(b) {
    if (b.dose) this.ents.push({ type: 'dose', x: b.ox + b.dose, b });
    return this;
  }
  turm(dx, o = {}) { const X = this.x + dx, Y = this.y; this.ent('turm', dx, 0, o); this.plats.push({ x: X - 114, w: 228, y: Y - 151, kind: 'unsichtbar' }, { x: X - 78, w: 156, y: Y - 293, kind: 'unsichtbar' }); if (o.wache) this.ent('wache', dx - 88, 151, { tx: X }); return this; }
  badeturm(dx, o = {}) { const q = { x: this.x + dx - 96, w: 192, y: this.y - 119, kind: 'unsichtbar' }; this.plats.push(q); return this.ent('badeturm', dx, undefined, { q, ...o }); }
  tipp(dx, txt) { return this.ent('tipp', dx, 0, { txt }); }
  camp(dx, v = 0) { this.plats.push({ x: this.x + dx - 102, w: 200, y: this.y - 132, kind: 'unsichtbar' }); return this.ent('camp', dx, undefined, { v, sperrig: 98, hoch2: 132 }); }      // 0 Wohnwagen, 1 Campervan
  sperre(dx, v = 0) { const sp = ['foot', 'boss'].includes(this.zones[this.zones.length - 1].mode) ? 62 : 104, [w, h0, dach = 0] = WAND[this.id + (v || '')], h = h0 + sp - 62, k = w / 2 + 12; if (dach) this.plat(dx - k, h - dach * k, k, 'unsichtbar', { sl: -dach }).plat(dx, h, k, 'unsichtbar', { sl: dach }); else this.plat(dx - w / 2, h, w, 'unsichtbar'); return this.ent('sperre', dx, undefined, { hb: w / 2, hh: h, dach, sp, v }).row(dx - 46, 28, 3); }      // großes Hindernis mit niedrigem Durchschlupf
  spuck(dx, h, o = {}) { return this.ent('spuck', dx, h, o); }
  item(dx, h) { this.items.push({ x: this.x + dx, y: this.y - h, i: this.items.length }); return this; }
  zone(o) { this.zones.push({ x: this.x, ...o }); return this; }
  mill(dx, s = 1.12) { this.d('omuehle', dx, 0, { s: s / 1.12 }).plat(dx - 140 * s / 1.12, 214 * s / 1.12, 280 * s / 1.12, 'unsichtbar'); return this.ent('mill', dx, 406 * s, { s }); }
  // Über den Dächern der Altstadt. Auf der mittleren Wolke nach rechts mitfahren,
  // dann über die kleine, sich auflösende Wolke zurück zum Tor.
  himmel() {
    return this.plat(530,530,150,'wolke').star(605,596)
      .plat(340,655,150,'puff',{T:3.6,ph:.17}).plat(530,775,160,'wolke')
      .mov(805,875,160,'wolke',90,0,4.6).arc(755,943,300,42,5)
      .plat(1080,980,180,'wolke').row(1110,1042,3)
      .plat(870,1100,150,'puff',{T:3.6,ph:.62})
      .plat(647,1220,190,'wolke').ent('portal',742,1220);
  }
  halteFrei(von, bis) { this.frei = [...(this.frei || []), [this.x + von, this.x + bis]]; return this; }      // hier setzt das Spiel keine Gegner dazu
  goal(dx) { this.goalX = this.x + dx; return this; }
}

// Bunker: Breite, Höhe, Schräglage in Grad, abgeschrägte Ecke, begehbarer Raum
const BUNKER = { matti: [540, 186, 0, 70, 1], piet: [400, 166, 5, 56, 0], krake: [236, 176, -9, 0, 0], grummel: [390, 196, 0, 64, 1], salut: [440, 164, 0, 60, 0], yeah: [390, 158, 0, 52, 0], surf: [420, 150, 15, 0, 0] };

// Große Bunker: platten [von, bis, Höhe, Höhe am Ende], decken [von, bis, Höhe], raeume [von, bis, unten, oben], teile der Fassade [x, Höhe, Breite, Höhe, Ecke]
const GROSS = {
  doppel: { w: 930, platten: [[-22, 360, 197], [360, 470, 197], [520, 535, 197], [655, 866, 197], [862, 926, 196, 154], [264, 606, 383], [602, 654, 382, 350]], decken: [[0, 345, 190], [668, 930, 190], [270, 655, 376]], raeume: [[0, 930, 0, 190], [270, 655, 190, 376]], teile: [[0, 0, 540, 190, 70], [540, 0, 390, 190, 62], [270, 194, 390, 182, 60]] },
  hang: { w: 1000, platten: [[88, 300, 197], [420, 1006, 197], [-22, 438, 383], [434, 486, 382, 350]], decken: [[95, 285, 190], [435, 1000, 190], [0, 490, 376]], raeume: [[0, 490, 190, 376], [60, 1000, 0, 190]], teile: [[0, 0, 470, 190, 60], [470, 0, 440, 190, 70], [905, 0, 95, 190, 0], [0, 194, 100, 182, 0], [100, 194, 390, 182, 60]] }
};

// Speicherfahnen je Level: viele (leicht), mittlere (mittel und schwer), wenige (superschwer) (feste Stellen: eben, ohne Gegner und Loch daneben)
const FAHNEN = {
  ost: [[], [], []], dus: [[], [], []], atl: [[12250, 22380, 29140], [12250, 29140], [22380]],
  lan: [[], [], []], tha: [[12830, 24355, 40430], [12830, 24355, 40430], [24355]], tur: [[], [], []], boss: [[4180, 6300, 9740], [6300, 9740], [9740]]
};

const HAUSB = [243, 221, 224, 246, 239, 232, 251, 176];      // Breite der acht Altstadthäuser
const LEVELS = {
  ost: {
    name: 'Ostfriesland', sub: 'Deich, Mühlen und Watt', gem: 0, song: 'ost', item: 'tee', itemName: 'Teetassen',
    build(b) {
      b.sternAbstand = 55; const s = stufe(), schwer = s > 1;      // ab Schwer gibt es vier Taktstellen
      b.zone({ mode: 'foot', bg: 'ost1', karte: 'salto' });
      b.d('ghaus', 150, 0).d('hof', 470, 0).d('ghaus', 860, 1).d('fence', 700).d('sign', 1012).d('reed', 60, 1).row(430, 50, 5).flat(1000);
      b.tipp(-130, 'kraft').arc(0, 60, 260, 60, 6).slope(260, 70).ent('wisp', 170).flat(420).d('fence', -140);
      // Windringe 1–3: eine Treppe vom Graben über die Kisten aufs Holzdach
      b.ent('ring', 80, 190).ent('ring', 456, 290).ent('ring', 1120, 365);
      b.arc(-20, 90, 200, 70, 5).gap(160).flat(120).crate(120).crate(176, 0, 2).row(110, 150, 3, 52).flat(360);
      b.d('ghaus', 645, 2).d('baum', 40, 1).ent('sheep', 180).plat(330, 235, 230, 'holz').row(350, 285, 4).ent('wisp', 520).d('reed', 60, 2).flat(700);
      b.item(-330, 470).plat(-400, 420, 150, 'wolke');
      b.slope(240, 60).d('baum', 120).ent('flitz', 260, 170).row(60, 60, 5).flat(460);
      b.gap(130).flat(110).gap(130).arc(-420, 90, 520, 60, 9).flat(260);
      // Das Lämmchen macht vor, wie man sich duckt, und wartet dann an der hochgeklappten Brücke
      b.tipp(40, 'ducken').laemmchen(255, [255, 645, 985, 1720]).sperre(470).d('ohof', 60, 0).plat(680, 206, 200, 'holz').row(700, 270, 2).fundkiste(838, 206).d('oschilf', 920, 0).flat(1160).klappbruecke().d('oschilf', 60, 0).flat(100);
      // Mühle: auf den Flügeln nach oben fahren
      b.flat(200).d('ghaus', 560, 0).d('baum', 880, 2).mill(330).plat(700, 560, 190, 'wolke').row(720, 610, 4, 42).item(792, 690).arc(900, 480, 330, 40, 7).ent('sheep', 60).d('fence', 620).ent('wisp', 760).flat(1000);
      // Pilsumer Leuchtturm: durch die Tür hinauf zum Bonuslevel
      b.d('fence', 40).leuchtturm(520).d('reed', 920, 1).flat(1020);
      // über den Dächern: Aufzug, Schwingseile und Wolken
      b.neu(b => { b.ent('hochkette', 1650, 0, { von: b.x, bis: b.x + 3300, gross: 1, bw: 3600 }); b.d('ghaus', 730, 0).d('baum', 980, 1).d('hof', 1500, 0).d('ghaus', 2050, 2).d('fence', 2400).ent('sheep', 700).ent('wisp', 1150).ent('flitz', 1700, 200).ent('hover', 2350, 205, { amp: 35 }).hug(500, 50, 10, 60).hochweg(['holz', 230], ['wolke', 150]);
        // Windringe 4–6: am Schwingseil, über der Wolke, am höchsten Dach
        b.ent('ring', 736, 490).ent('ring', 1310, 590).ent('ring', 1764, 640).flat(3300); });
      // Schleuse: im Kahn auf den Poller hüpfen, mit dem Wasser hinauf
      if (s < 3) b.fahne(150); b.d('oschilf', 60, 0).flat(320).schleuse(300).row(90, 62, 5, 60).d('fence', 318).ent('wisp', 500).flat(640).slope(420, -300).flat(60);
      // Takt 1 ab Schwer: von Wisp zu Wisp hüpfen
      b.d('ghaus', 90, 2).ent('wisp', 260).plat(250, 240, 210, 'holz').row(270, 290, 4).spuck(390, 240).ent('sheep', 700).d('hof', 706, 1); if (schwer) b.ent('wisp', 535); b.flat(1000);
      // Takt 2 ab Schwer: breitere Gräben, dazwischen nur ein schmaler Damm
      const gr = schwer ? 195 : 150; b.gap(gr).flat(570 - 2 * gr).gap(gr).arc(-590, 100, 190, 70, 5).arc(-170, 100, 190, 70, 5);
      b.d('baum', 560, 0).ent('sheep', 60).ent('sheep', 330).plat(150, 250, 170, 'holz').row(170, 300, 3).plat(420, 330, 170, 'wolke').row(440, 380, 3).ent('flitz', 540, 200).flat(700).row(-102, 445, 3).plat(-120, 395, 130, 'wolke');
      b.neu(b => { b.gap(150).arc(-170, 100, 190, 70, 5).d('ghaus', 180, 1).d('reed', 60, 1).ent('sheep', 420).plat(560, 230, 230, 'holz').row(590, 292, 4).plat(860, 350, 170, 'wolke').row(880, 412, 3).ent('wisp', 685).ent('hover', 1080, 240, { amp: 32 }).d('fence', 1180).plat(1160, 370, 190, 'wolke').fundkiste(1250, 370).flat(1500).ent('knuff', 300).flat(600); });
      // Takt 3 ab Schwer: die Flöße treiben schmaler und gegenläufig
      const fl = schwer ? 104 : 130; b.gap(760).mov(-680, -4, fl, 'floss', 50, 0, 4).mov(-445, -4, fl, 'floss', schwer ? 75 : 60, 0, 3.6, schwer ? .5 : .3).mov(-210, -4, fl, 'floss', 55, 0, 3.4, .1).arc(-700, 100, 640, 60, 11).fahne(80, 1).flat(200);
      // Höhepunkt: auf den Schafen den Deich hinauf bis zum Leuchtturm. Takt 4 ab Schwer: Flitz im Gegenverkehr
      b.stampede().flat(700).d('sign', -50).d('fence', 40);
      b.zone({ mode: 'kite', bg: 'ost2', hot: 1, karte: 'drachen' });
      b.slope(560, -210); b.mat = 'mud';
      // unten Watt, oben eine zweite Route durch die Wolken
      // Halten bis zum Scheitel, dann loslassen. Die Spur liegt zwischen
      // den Flugbahnen mit und ohne Vorwärtsschub und führt zum ersten Ring.
      const flug = [615, 725, 820, 882, 906, 910, 902, 884, 856, 822, 784, 744, 703, 662, 621, 580, 538];
      flug.forEach((h, i) => b.star(-280 + 90 * i, h));
      b.ent('flitz', 1150, 330).flat(1200);
      b.ent('ring', 60, 508).ent('ring', 420, 635).ent('ring', 780, 590).arc(840, 590, 420, 75, 9).row(120, 180, 4).row(480, 180, 5).d('kutter', 760, 2).ent('flitz', 1000, 240).flat(1200);
      // Wer über den Ringen bleibt, kann von oben zur Teetasse gleiten.
      [872, 901, 910, 902, 880, 842, 793].forEach((h, i) => b.star(200 + 130 * i, h));
      b.ent('hover', 420, 250).wave(420, 760, 420, 170, 1, 16).ent('hover', 860, 610).ent('ballon', 1180, 640).item(1130, 760).flat(1250);
      if (!s) b.fahne(60); b.row(100, 90, 8).ent('hover', 330, 330, { amp: 90 }).arc(700, 180, 480, 330, 12).ent('hover', 960, 250).ent('flitz', 1100, 620).d('seal', 200, 0, { dy: -12 }).d('seal', 270, 0, { dy: -12 }).d('kutter', 900, 0).flat(1250);
      b.neu(b => { b.ent('schwarm', 950, 400, { w: 1500, gross: 1, bw: 5000 }).d('seal', 1200, 0, { dy: -12 }).d('kutter', 1900, 1).row(0, 90, 6).spuck(2100, 380, { luft: 1 }).ent('ballon', 2350, 420).flat(2500); });
      // Ab Schwer wird der Himmel eng. Neun der 23 Sterne zeigen den
      // Sinkflug unter der hohen Wolke, die tiefe Route bleibt offen.
      const eng = stufe() >= 2;
      if (eng) {
        [910, 902, 880, 850, 814, 773, 730, 685, 640].forEach((h, i) => b.star(50 + 100 * i, h));
        b.wave(60, 1200, 285, 120, 1.5, 14);
      } else b.wave(60, 1200, 330, 200, 1.5, 24);
      b.spuck(620, 420, { luft: 1 }).ent('hover', 900, 180).ent('hover', 940, eng ? 880 : 730, { amp: eng ? 20 : 44 }).spuck(1300, 250, { luft: 1, erst: 1 }).d('seal', 400, 0, { dy: -12 }).flat(1400);
      b.ent('ballon', 60, 300).wave(0, 1300, 420, 230, 1.5, 28).ent('hover', 500, 640).ent('hover', 830, 120, { amp: 50 }).ent('flitz', 1250, 680).flat(1400);
      b.mat = 'grass'; b.zone({ mode: 'foot', bg: 'ost2', hot: 1 }); b.slope(260, 50).halteFrei(-300, 700).ent('landeplatz', 150, undefined, { art: 'decke' }).d('sf', 40, 0).d('oturm', 430, 0).d('sf', 640, 1).row(700, 50, 4).d('fence', 940).goal(1350).flat(2100);
    }
  },
  dus: {
    name: 'Düsseldorf', sub: 'Altstadt, Rhein und Skateboard', gem: 1, song: 'dus', item: 'senf', itemName: 'Senftöpfchen',
    build(b) {
      b.mat = 'pflaster'; const s = stufe(), H = (a, n, v = 0) => { for (let i = 0, x = a - 116; i < n; i++) { const k = (v + i) % 8, w = HAUSB[k]; b.d('haus', x + w / 2, k); x += w - 3; } };
      b.zone({ mode: 'foot', bg: 'dus1' }); H(130, 4); b.d('laterne', 246).d('laterne', 710).d('baum', 20, 0).ent('dove', 420).ent('dove', 480).row(380, 50, 5).crate(640).ent('wisp', 820).flat(960);
      b.ent('markise', 134, 120, { v: 0 }).plat(287, 280, 150, 'balkon').row(316, 342, 3).plat(509, 380, 170, 'balkon').row(548, 442, 3).item(594, 530); H(130, 3, 4); b.ent('wisp', 460).d('laterne', 40).flat(760);
      b.gap(170).arc(-190, 110, 210, 70, 6).flat(380).ent('wisp', -25);
      H(96, 4, 6); b.d('haus', 982, 3); b.mov(258, 120, 140, 'lift', 0, 130, 5).plat(435, 330, 200, 'balkon').row(466, 392, 4).ent('wisp', 535, 330.1).plat(690, 250, 160, 'balkon').fundkiste(765, 250).ent('markise', 982, 110, { v: 1 }).ent('dove', 600).flat(1100);
      b.star(-76, 470).arc(-176, 380, 220, 60, 5);
      b.ent('geyser', 170, undefined, { v: 1, up: 1000 }).plat(300, 400, 190, 'balkon').row(332, 466, 3, 63).himmel().d('laterne', 60).ent('knuff', 420, undefined, { v: 1 }).ent('wirbel', 640, 150); H(395, 2, 2); b.flat(760);
      H(99, 5, 4); b.d('laterne', 215).d('baum', 1000, 1).row(420, 60, 6).plat(463, 207, 200, 'balkon').crate(535, 207).fundkiste(591, 207).flat(1150);
      // hoch über der Altstadt
      b.neu(b => { // Wäscheleinen: von Fassade zu Fassade federn, unten geht es gemütlich durch die Gasse
        H(100, 12, 1); b.d('laterne', 215).d('laterne', 1376).d('baum', 2780, 1).ent('dove', 620).hug(560, 50, 8, 60).hug(1500, 50, 9, 60);
        const w = [290, 280, 250, 232][s];
        // Windringe 1–3: von Leine zu Leine auf den Balkon
        b.ent('ring', 830, 570).ent('ring', 1015, 665).ent('ring', 1175, 480);
        b.ent('markise', 330, 110, { v: 0 }).leine(680, 262, w).leine(985, 366, w, 1).arc(745, 470, 170, 60, 3);
        b.plat(1176, 470, 190, 'balkon').row(1200, 540, 2, 58).crate(1334, 470).ent('hover', 1270, 210, { amp: 30 });
        b.leine(1630, 400, w, 2).leine(2005, 300, w, 3).arc(1735, 470, 170, 60, 3).ent('markise', 1723, 110, { v: 1 }).leine(2390, 220, w, 1);
        b.ent('wisp', 900).ent('wisp', 2350); if (s > 1) b.ent('wisp', 1180).ent('hover', 1915, 300, { amp: 44 });
        b.flat(2950);
      });
      // Burgplatz: der Ballwagen der Rheinkirmes hat seine Hüpfbälle verloren
      H(109, 2, 3); H(1283, 2, 5); b.d('laterne', 225).d('laterne', 1010).d('baum', 1120, 0).huepfball(700, 170).arc(620, 330, 160, 40, 3).ent('dove', 320).tipp(790, 'spuck').spuck(1200).ent('markise', 1283, 110, { v: 1 }).plat(1430, 330, 170, 'balkon').row(1450, 400, 2).fundkiste(1560, 330).flat(1650);
      b.gap(170).arc(-190, 110, 210, 70, 6); H(130, 2, 6); H(1058, 2, 8); b.d('laterne', 246);
      { const takt = { T: [5, 4.4, 3.8, 3.4][s], a: [70, 90, 110, 120][s] }; for (let i = 0; i < 4; i++) b.huepfball(420 + i * 270, takt.a, { v: i & 1, T: takt.T, ph: 0 }).star(555 + i * 270, 300 + (i & 1) * 40); b.d('hballst', 1400); }
      if (s > 1) for (const x of [555, 825, 1095]) b.ent('wisp', x, undefined, { eng: 1 });
      b.frei = [...(b.frei || []), [b.x - 60, b.x + 1550]]; b.flat(1550);
      { const m = [330, 330, 270, 240][s]; b.gap(150).flat(m).gap(150).arc(-310 - m, 100, 320 + m, 70, 9).flat(260); } H(-135, 1, 9);
      b.step(64).flat(130).step(64).flat(130).step(64).row(-330, 180, 8, 60).d('haus', 132, 2).d('laterne', 330).ent('dove', 300); if (s < 3) b.fahne(225); b.flat(420);
      // Rheinkirmes: das Riesenrad, dahinter fliegt man hinunter aufs Skateboard
      b.frei.push([b.x - 480, b.x + 1300]); b.d('kwimpel', 72, 0, { dy: -190 }).riesenrad(690).row(560, 60, 5, 60).d('laterne', 1080).star(1060, 560).star(1210, 300);
      // Windringe 4–6: links hinauf, oben hinüber, rechts im Flug hinunter aufs Brett
      b.ent('ring', 395, 500).ent('ring', 690, 770).ent('ring', 1170, 470).flat(1250).flugstart(-10);
      // Rheinuferpromenade: aufs Brett!
      b.mat = 'promenade'; b.zone({ mode: 'skate', bg: 'dus1', hot: 1, karte: 'skate' });
      b.hug(100, 60, 14).slope(700, -190).flat(400).ent('cone', 300).arc(200, 60, 220, 80, 6).ent('cone', 860); if (s === 0 || s === 3) b.fahne(-160, 1);
      b.hug(60, 60, 18, 46).flat(900).kick().flat(340).arc(-310, 124, 350, 63, 7);
      b.plat(120, 74, 820, 'rail').row(150, 110, 15, 52).ent('barrier', 300).ent('cone', 480).ent('barrier', 680).flat(1160);
      b.kick(180, 80).gap(330).arc(-310, 138, 380, 72, 8).flat(500);
      b.tipp(140, 'ducken').hug(60, 40, 8).sperre(620).ent('cone', 860).sperre(1800).flat(2050);
      // Skatepark: zwei Halfpipes. Am Rand springen trägt bis zu den oberen Sternen, durchrollen geht immer
      // Windringe 7–9: oben, unten in der Pipe, wieder oben
      for (let i = 0; i < 2; i++) { if (i) b.ent('ring', 410, -130); b.hug(120, 50, 6, 130).mulde(820, 200).hochflug(-5).tief(14).row(120, 236 + i * 10, 3, 84).ent('ring', 162, 230).flat(560); }
      if (s < 3) b.fahne(-60);
      { const l = s > 1 ? 80 : 0, q = b.plats.length; b.plat(60, 74, 580 - l, 'rail').plat(700, 150, 580 - l, 'rail').plat(1340, 226, 620, 'rail').row(80, 112, 11, 52).row(720, 188, 11, 52).row(1360, 264, 12, 52).item(1930, 330).ent('cone', 300).ent('barrier', 640).ent('cone', 980).ent('barrier', 1320).ent('cone', 1660); b.superlinie(b.plats.slice(q), 10).flat(2100); }
      // Rheintreppe: Anlauf, Uprail auf die obere Linie, dann das große Stufenset mit Handlauf hinunter zum Fluss
      b.flat(160).slope(420, 90).flat(160); { const q = b.plats.length, l = s > 1 ? 60 : 0; b.uprail(120, 560, .26, 40).plat(760, 190, 520 - l, 'rail').row(150, 88, 9, 58, .26).row(790, 228, 8, 56).ent('barrier', 420).ent('cone', 820).ent('barrier', 1140).plat(1390, 222, 430, 'rail').row(1420, 260, 6, 60); b.superlinie(b.plats.slice(q), 15).flat(2050); }
      b.hug(-300, 50, 3).treppe(10, 118, 40).hug(80, 50, 6).flat(420); b.kick(180, 90).flat(560).arc(-530, 145, 395, 80, 8);
      // Medienhafen: Schiffe auf dem Rhein
      b.zone({ mode: 'skate', bg: 'dus2', hot: 1 });
      { const w = [340, 340, 290, 250][s], r = (340 - w) / 2; b.kick(180, 80).gap(1330).plat(-1080 + r, 0, w, 'schiff', { ax: 0, ay: 10, T: 3, ph: 0 }).plat(-440 + r, 20, w, 'schiff', { ax: 0, ay: 10, T: 3, ph: .4 }).arc(-1310, 138, 385, 70, 6).row(-906, 52, 4, 45).arc(-695, 132, 440, 122, 6).row(-172, 68, 3, 47).arc(44, 128, 300, 102, 5).flat(500); }
      // Die große Halfpipe am Hafen, danach die letzte Linie
      b.ent('ballon', 500, 300).hug(100, 50, 7, 130).flat(120).mulde(960, 235).hochflug(-5).tief(14).row(130, 260, 3, 90).flat(760).kick(190, 90).flat(420).arc(-395, 154, 445, 83, 10);
      // Der Hafenkran schwingt über das Hafenbecken
      b.neu(b => {
        b.halteFrei(0, 3300).hug(120, 56, 6, 70).flat(1080); b.gap(700).ent('kran', -280, 0, { boden: b.y, gross: 1, bw: 2600 }).flat(200);
        [[400, 330], [565, 350], [750, 270]].forEach(([dx, h]) => b.ent('ring', dx - 480, h)); b.flat(1500);      // Windringe 10–12
      });
      { const q = b.plats.length; b.uprail(140, 460, .24, 40).plat(700, 200, 640, 'rail').row(170, 86, 7, 60, .24).row(730, 238, 10, 58).ent('barrier', 420).ent('barrier', 760).ent('cone', 1050).ent('ballon', 1440, 190); b.superlinie(b.plats.slice(q), 10).flat(1500); }
      // Letzter Sprung: von der Hafenrampe im weiten Bogen zur Landematte vor dem Kristall
      b.hug(60, 56, 5, 60).flat(420).ent('schwung', -150, undefined, { kante: b.x + 300 }).kick(300, 170).tief(260);
      b.arc(100, 540, 800, 130, 9);
      b.halteFrei(0, 1700).ent('landeplatz', 1255, undefined, { art: 'matte', koenig: 1 }).d('laterne', 310).d('baum', 570, 1).d('laterne', 910).flat(1500);
      b.zone({ mode: 'foot', bg: 'dus2', hot: 1 }); for (const [x, v] of [[60, 0], [480, 1], [1080, 0]]) b.d('baumgit', x, 0, { dy: 1 }).d('baum', x, v); b.d('laterne', 220).d('laterne', 860).row(60, 50, 6).arc(440, 110, 760, 120, 17).goal(1350).flat(2100);
    }
  },
  atl: {
    name: 'Atlantikküste', sub: 'Dünen, Pinien und Riesenwellen', gem: 2, song: 'atl', item: 'muschel', itemName: 'Muscheln',
    build(b) {
      b.sternAbstand = 170;
      b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'atl1' });
      b.bunker(330, 'krake', { grau: 1, dose: 337 }).hug(350, 216, 4).d('ganiv', 90, 0).d('ganiv', 640, 1).tipp(250, 'dose');
      b.bunker(840, 'doppel', { grau: 1, dose: 1125, gruss: 'Geheimbunker!' }).row(900, 60, 5, 52).row(1215, 245, 5, 48).crate(1160, 191).row(1520, 60, 4, 52).ent('wisp', 1620).crate(1830).d('zelt', 1890, 0).d('ganiv', 2030, 0).d('zelt', 1980, 1).ent('wisp', 2090);
      b.flat(1310).step(191).flat(40).step(-191).flat(840);                                       // Mauer in der Mitte: oben drüber
      b.zone({ x: 1580, mode: 'foot', bg: 'atl3' });
      b.ent('parasol', 130, undefined, { v: 0 }).plat(280, 300, 190, 'holz').row(300, 350, 4).ent('parasol', 560, undefined, { v: 1 }).arc(520, 260, 90, 120, 5).ent('knuff', 400).ent('wisp', 700).flat(860).item(-150, 520).plat(-230, 470, 160, 'wolke');
      b.turm(230).row(130, 200, 2, 200).row(182, 385, 3).crate(228, 293).bunker(560, 'piet', { grau: 1, dose: -134 }).d('ganiv', 470, 0).ent('wisp', 1080).flat(1400);
      b.kuerzer(1900);      // ein zweiter Campingplatz folgt gleich danach
      b.neu(b => {
        b.pinienwald();
        // Oberhalb der Zelte über eine Hängebrücke aus beweglichen Brettern und Seilen.
        b.d('zelt', -40, 2).ent('iglu', 380, 0, {v:2}).camp(880, 0).d('zelt', 1320, 3)
          .camp(1610, 1).d('zelt', 2400, 1).d('ganiv', 2640, 1);
        b.plat(50,130,190).plat(310,255,190).row(330,320,3)
          .schwing(720,260,235).arc(602,365,236,-40,5)
          .mov(1060,295,190,'wolke',105,0,4.5).row(1070,365,4)
          .schwing(1510,270,240,{ph:.5}).arc(1380,370,260,-35,5)
          .plat(1740,292,190).row(1760,355,2).fundkiste(1880,292)
          .schwing(2150,265,230).arc(2035,350,230,-36,5)
          .mov(2450,160,190,'wolke',90,0,4).row(2480,228,3).flat(2820);
        // Auf dem Wohnwagendach hinter Louis' Trecker durch den Kiefernwald: über die Wäscheleine springen, unter dem Ast ducken, dann fliegt das ganze Gespann über die Zelte
        const st = stufe(), R = { a: b.x + 4150, b: b.x + 4480, h: 160, L: 900 };
        b.halteFrei(0, 6800); if (st < 2) b.fahne(230); b.ent('trecker', 620, 0, { von: b.x + 620, weit: 5280, sprung: R, gross: 1, bw: 12500 }).plat(280, 63, 104, 'unsichtbar');
        b.ent('quer', 1700, 0, { bw: 700 }).arc(1530, 330, 340, 90, 5);
        b.ent('quer', 2600, 0, { tief: 1, bw: 1200 }).row(2510, 256, 4, 60);
        // Auf Leicht eine zweite Wäscheleine, sonst eine Wolke; ab Schwer folgt eine zum Ducken
        if (st) { b.ent('hover', 3210, 265, { amp: 6 }).arc(3040, 295, 340, 100, 5); if (st > 1) b.ent('hover', 3620, 320, { amp: 1, pfeil: 1 }).row(3530, 256, 4, 60); } else b.ent('quer', 3210, 0, { bw: 700 }).arc(3040, 330, 340, 90, 5);
        b.d('zelt', 4740, 2).d('zelt', 5080, 0);
        for (let i = 1; i < 8; i++) b.star(4510 + i * 95, 265 + rampenBahn(R, R.b + 30 + i * 95));
        // Windringe auf der Flugbahn: beim Abheben, hoch im Sprung vom Dach und bei der Landung. Dahinter räumt der Windrausch die Wolken ab
        for (const [u, h, wert] of [[30, 290, 3], [400, 440, 5], [780, 290, 3]]) b.ent('ring', R.b + u - b.x, h + rampenBahn(R, R.b + u), { wert }); b.row(5450, 265, 5, 95);
        for (const x of [5650, 5740, 5830]) b.ent('wisp', x, undefined); b.flat(6850);
        b.pinienwald();
      });
      // Anne und Martin winken vor ihrem Wagen, daneben die erste Fahne
      b.neu(b => { b.ent('paar', 520, 0).d('ganiv', 60, 1).fahne(725, 1).row(200, 60, 5).flat(1200); });
      b.zone({ mode: 'foot', bg: 'atl1' });
      b.gap(190).arc(-210, 100, 220, 70, 6).flat(300);
      b.d('ganiv', -146, 0).d('pinie', 150, 2, { s: .82 }).d('bush', -38, 0, { s: .74 }).hug(20, 50, 14).slope(760, 210).turm(210, { wache: 1 }).row(150, 345, 3).d('pinie', 420, 0, { s: .8 }).flat(520);
      b.plat(120, 150, 150, 'ast').plat(350, 270, 150, 'ast').row(365, 320, 3).plat(580, 390, 150, 'ast').star(655, 452).arc(740, 380, 300, 40, 7).d('pinie', 200, 1, { s: .84 }).d('ganiv', 330, 1).d('pinie', 430, 2, { s: .92 }).d('ganiv', 560, 0).d('pinie', 660, 0, { s: 1.04 }).d('bush', 860).ent('flitz', 500, 200).ent('knuff', 780).flat(1050);
      // Ab Schwer statt der Insel zwei Wolken im Wechsel: abwarten, dann ohne Pause hinüber
      if (stufe() > 1) b.gap(550, 'void').plat(-430, 26, 120, 'puff', { T: 3.4 }).plat(-215, 26, 170, 'puff', { T: 3.4, ph: .8 }); else b.gap(160, 'void').flat(230).gap(160, 'void');
      b.arc(-560, 100, 570, 70, 10);
      // Über die obere Etage geht es weiter. Nur wer durch den Schacht ins Untergeschoss
      // steigt, findet dort die Geheimklappe. Die Dose steht vor dem Eingang.
      b.d('ganiv', 108, 1).flat(150);
      b.neu(b => b.flat(340));
      b.step(-191).bunker(-175, 'doppel', { grau: 1, dose: -116, bild: 'keller' })
        .row(135,445,5,58).keller().step(191).flat(180);
      // Dünenklippe mit Aufzug
      b.neu(b => { b.d('ganiv', 60, 1).klippe(['wolke', 160]); });
      // Weiß-roter Leuchtturm mit Wärterhaus zwischen Pinien; daneben die Fahne
      // Drei Windringe: außen an den Simsen hinauf, von der Galerie ins Freie und über die Pinienkronen hinunter
      for (const [dx, h] of [[560, 500], [785, 860], [1100, 580]]) b.ent('ring', dx, h);
      b.kletterturm(0).fundkiste(346, 198).ent('wisp', 790).d('ganiv', 1330, 1).flat(1720);
      b.hug(20, 50, 16).slope(860, 320).turm(200, { wache: 1 }).row(140, 345, 3).d('rschild', 425).flat(460);                      // Gipfel der Düne
      b.hug(60, 44, 20, 60).rutsche(1240, 360).arc(10, 150, 520, 170, 7).flat(200);
      b.step(-190).bunker(0, 'hang', { grau: 1, dose: -290, gruss: 'Im Haifischbauch!' }).row(130, 242, 4).crate(235).row(470, 52, 8, 42).ent('wisp', 740).crate(870).ent('knuff', 1190).step(190).flat(90).step(-190).flat(1310);          // oben hinein, unten hinaus
      b.gap(190).arc(-210, 100, 220, 70, 6).flat(270).gap(190).arc(-200, 100, 210, 70, 6).tipp(60, 'ducken').tipp(700, 'spuck').d('ganiv', 120, 1).ent('hover', 330, 242, { amp: 30 }).sperre(520).turm(960).spuck(1040, 151).row(890, 345, 3).ent('knuff', 1200).flat(1350);
      b.d('ganiv', 60, 1).ent('sbrett', 200, undefined, { v: 2 }).arc(120, 90, 170, 80, 5).plat(350,132,190).crate(406,132).fundkiste(462,132).ent('knuff', 660);
      if (stufe() > 1) b.ent('hover', 930, 150, { amp: 20 });
      b.flat(800);
      b.ent('parasol', 150, undefined, { v: 2 }).arc(110, 280, 90, 120, 5).bunker(360, 'salut', { grau: 1, dose: 553 }).d('sign', 1120).d('ganiv', 1050, 1).flat(1200);
      b.hug(80, 50, 12).flat(420).slope(200, -30);
      b.sternAbstand = 260;
      b.zone({ mode: 'surf', bg: 'atl2', hot: 1, karte: 'surf' }).ent('wellenkamm', 0);
      b.bunker(330, 'surf', { rampe: 1, tief: 174, grau: 1, dose: -115 }).arc(350, 90, 300, 60, 6).arc(820, 200, 510, 155, 12).sea(900, 26);
      b.tipp(380, 'ducken').badeturm(1020).row(960, 170, 3).ent('buoy', 1420, undefined, { sea: 1 }).sea(1600, 60);
      b.hug(40, 60, 20, 56).ent('buoy', 420, undefined, { sea: 1 }).ent('hover', 860, 215).ent('hover', 1240, 235).sea(1500, 95);
      b.ent('ballon', 180, 170).ent('whale', 420, undefined, { sea: 1 }).arc(500, 420, 480, 120, 11).item(830, 540).badeturm(1250).row(1190, 170, 3).sea(1600, 70);
      // Von der Rampe durch drei Windringe über die Wellen, dahinter warten Boje, Spuckwolke und Flitz
      b.bunker(330, 'surf', { rampe: 1, tief: 174, grau: 1, dose: -125, bild: 'welle' }).arc(350, 90, 300, 60, 6).arc(820, 200, 510, 155, 12).ent('ring', 1080, 400).sea(900, 26);
      b.ent('ring', 560, 300).ent('ring', 1020, 280).hug(40, 60, 14, 80).sea(1300, 135);
      b.arc(110, 110, 380, 120, 5).hug(920, 60, 5, 90).ent('buoy', 300, undefined, { sea: 1 }).badeturm(780).spuck(1300, undefined, { sea: 1, erst: 1 }).ent('flitz', 1900, 230).badeturm(2250).hug(1400, 60, 12, 56).sea(2700, 80);
      b.sternAbstand = 170;
      b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'atl2', hot: 1 }); b.slope(300, 40).bunker(170, 'yeah', { grau: 1, dose: -108 }).hug(60, 215, 10, 46).d('ganiv', 640, 1).flat(1000);
      // lange Düne: Holzsteg hinauf zur Rettungswache mit grünem Wagen und wieder hinunter
      b.sandsteg(40, 2050).hug(60, 60, 26, 60).ent('wisp', 700, undefined).ent('wisp', 1500, undefined).slope(2050, 580);
      // Dachkante 252 über der Bildbasis, Bild 3 im Sand. Die Sohlen enden 2,5 über dem Fußpunkt.
      const station = .82, dach = 252 * station - 3 - 2.5;
      // Rettungsstation: unter der gelben Fahne wartet der Retter. Eine Wolke hat ihren Turm besetzt und rollt Rettungsringe herunter.
      b.ent('strandfahne', 170).ent('retter', 400, undefined, { wer: 'retter', rolle: 'basis' })
        .d('rstation', 810, 0, { s: station }).plat(706, dach, 226, 'unsichtbar').row(732, dach + 66, 4, 52)
        .turm(1470, { wache: 1 }).row(1410, 355, 3).plat(1630, 116, 120, 'holz', { fest: 1 });
      b.flat(2250).sandsteg(0, 1660);
      // Der Pickup fährt die Kinder auf dem Dach die Düne hinunter bis an den Badestrand
      b.jeep(-290, 3560).hug(-230, 230, 3, 170).ent('wisp', 520).ent('wisp', 1240).ent('wisp', 2100);
      for (const [w, h] of [[700, -90], [560, -170], [620, -50], [700, -190], [820, -90]]) b.slope(w, h);
      for (const u of [[-2150], [-2150, -900], [-2500, -1500, -700], [-2700, -2050, -1300, -600]][stufe()]) b.dachgegner(u);
      for (const [u, h] of [[-3200, 230], [-2960, 360], [-2700, 370], [-2380, 230], [-2150, 360], [-1840, 360], [-1500, 370], [-1180, 230], [-900, 360], [-620, 360], [-330, 230]]) b.star(u, h + b.y - b.H[Math.round((b.x + u) / ST)]);
      // Vom niedrigen Windzelt aus reicht ein Sprung und dann Rechts halten.
      b.star(-45, 62);
      const daecher = [['smuschel'], ['sch', 0], ['sch', 2], ['ssegel'], ['sch', 3], ['smuschel'],
        ['sch', 1], ['swind'], ['sch', 2], ['sch', 0], ['ssegel', 1], ['sch', 3]];
      daecher.forEach(([n, v], i) => {
        const x = 220 + i * 350;
        b.stranddach(x, n, v);
        if (i % 3 === 0) b.arc(x + 95, 445, 160, 70, 3);
      });
      // Die Bilder haben unterschiedlich viel Sand unter den Füßen.
      for (const [n, x, dy] of [['stuch', 395, 49], ['sburg', 1095, 9], ['sliege', 1445, 7],
        ['sbox', 2145, 12], ['stuch', 2845, 49], ['sliege', 3895, 7], ['sburg', 4245, 9]]) b.d(n, x, 0, { dy });
      b.ent('chichi', 1795).ent('wisp', 745).ent('knuff', 3195);
      b.ent('sbrett', 2495, undefined, { v: 1 }).arc(2405, 100, 180, 80, 5);
      b.ent('sbrett', 3545, undefined, { v: 0 }).arc(3455, 100, 180, 80, 5);
      // Am Jetski wartet die Retterin: draußen brauchen drei Leute Hilfe
      b.ent('retter', 4350, undefined, { wer: 'retterin', rolle: 'strand' });
      b.flat(4600).slope(300, -40).flat(100);
      // mit dem roten Jetski über die hohe Dünung: das Wasser selbst ist die Welle
      b.sternAbstand = 260;
      b.zone({ mode: 'surf', jet: 1, bg: 'atl2', hot: 1 }).ent('jetstart', 0);
      // Drei Badende brauchen Hilfe: Opa auf der Luftmatratze, die Frau im Rettungsring, beide im Wasser, und der Mann auf dem Einhorn oben auf der Walfontäne. Verpasste winken später noch einmal.
      const w = (...x) => { for (const q of x) b.arc(q - 330, 130, 500, 140, 7); return b; }, sg = stufe(), boje = (ab, ...x) => { if (sg >= ab) for (const q of x) b.ent('buoy', q, undefined, { sea: 1 }); return b; };
      w(1050).hug(120, 60, 8, 56).badender(1500, 0, { nochmal: 3450 }).sea(1700, 110);
      w(420, 1250); boje(0, 1250).sea(2000, 150);
      // zwischen den Bojen landen und gleich wieder abspringen
      w(500); boje(1, 480); boje(2, 1530).badender(1140, 1, { nochmal: 3950 }).ent('ballon', 2020, 260).sea(2300, 165);
      // Kurze ruhige Bucht mit Speicherboje. Drei Windringe zum Einspringen, dann beginnt die hohe Dünung
      b.hug(100, 58, 12, 65).fahne(700,1).hug(900, 64, 8, 65).ent('ring', 1040, 75).ent('ring', 1620, 270).ent('ring', 2190, 115).sea(2200, 45);
      w(520, 1580); boje(0, 1580); boje(3, 700).ent('ballon', 2000, 275).sea(2250, 165);
      // das Einhorn auf der Fontäne: vorher über die Boje, dann vom Wal hochtragen lassen
      b.hug(90, 60, 7, 60); boje(1, 640).ent('whale', 1340, undefined, { sea: 1, sprung: 1 }).badender(1340, 2, { wal: 1, nochmal: 3650 }).arc(1420, 420, 480, 120, 9); boje(2, 2130).sea(2400, 110);
      b.hug(90, 60, 7, 60).arc(780, 130, 840, 240, 11); boje(2, 780).sea(1700, 150);
      // Heimfahrt: die höchsten Wellen, Sternbögen über den Kämmen und ein Satz auf den Strand
      w(520, 1090, 1660).sea(2000, 190);
      b.sternAbstand = 170;
      b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'atl2', hot: 1 }); b.slope(300, 40)
        .ent('ankunft', 110).ent('retter', 440, undefined, { wer: 'retter', rolle: 'ankunft', f: -1 }).ent('retter', 530, undefined, { wer: 'retterin', rolle: 'ankunft', f: -1 }).flat(600);
      b.d('ganiv', 260, 0).stranddach(520, 'sch', 1).row(60, 50, 6).goal(1350).flat(2100);
    }
  },
  lan: {
    name: 'Lanzarote', sub: 'Famara, Feuerberge und Dromedare', gem: 3, song: 'lan', item: 'echse', itemName: 'Eidechsen',
    build(b) {
      b.sternAbstand = 68; b.sternPlus = true;
      const s = stufe(), mehr = (art, dx, d = 46) => { b.ent(art, dx); if (s > 1) b.ent(art, dx + d); return b; };
      // Kaktusgarten mit Kirche und weißer Mühle, dahinter schon die Famara
      b.mat = 'asche'; b.zone({ mode: 'foot', bg: 'lan4' });
      b.d('kandel', 70, 0, { s: .8 }).d('kirche', 400, 0).d('wallv', 640, 0).d('kandel', 700, 0, { s: .9, f: -1 }).row(330, 50, 6).crate(800).ent('wisp', 1010).d('wallv', 900, 1).d('kandel', 1120, 0, { s: .62 }).flat(1220);
      b.muehle(560).row(170, 160, 2, 60).row(290, 250, 3, 60).arc(410, 340, 300, 60, 6).row(840, 250, 2, 60);
      // Drei Windringe im Bogen über die Mühlenterrasse
      for (const [dx, h] of [[245, 330], [560, 510], [945, 330]]) b.ent('ring', dx, h, { wert: 1 });
      b.ent('wisp', 1130).ent('cactus', 1290).arc(1200, 70, 180, 90, 5).flat(1430);
      b.tipp(-330, 'geyser').ent('geyser', 100, undefined, { up: 1050 }).plat(230, 420, 200, 'basalt').row(250, 470, 4).plat(520, 330, 180, 'basalt').row(542, 395, 2).fundkiste(650, 330).ent('wisp', 520).star(100, 165).star(107, 244).star(123, 326).star(148, 403).star(190, 464).item(200, 600).flat(860);
      // Passatwind über die Weinmauern
      b.passat(1620, [420, 900, 1380]).d('windsack', 60).hug(200, 56, 3, 56).row(500, 56, 5, 60).ent('cactus', 690).arc(600, 70, 180, 90, 5).row(990, 56, 4, 60).ent('cactus', 1150).arc(1060, 70, 180, 90, 5).row(1450, 56, 4, 56).flat(1720);
      // Der Vulkan erwacht
      if (s === 0) b.fahne(-40);
      b.zone({ mode: 'foot', bg: 'lan1', hot: 1 }); b.ent('grollen', 60).d('lavastein', 260, 1).d('wallv', 420, 0).flat(560);
      b.neu(b => b.d('lavastein', 150, 0).d('wallv', 380, 1).flat(560));      // freie Bühne für die Lavabrocken
      b.vulkan().halteFrei(-2350, -1100).ent('steinroller', -1190, 300, { gross: 1, bw: 3900 }).kruste().flat(160).d('casa', 190, 0, { s: 2.1 }).d('kandel', 540, 0, { s: .7 }).sperre(760).ent('spuck', 1250).ent('geyser', 1050, undefined, { up: 950 }).arc(1090, 365, 380, 103, 7).flat(1620);
      b.gap(200, 'lava').arc(-215, 130, 230, 110, 5).ent('fire', -100, undefined, { up: 260, T: 2.4 }).flat(260).ent('cactus', -130);
      b.gap(620, 'lava').plat(-590, 20, 120, 'broesel').plat(-420, 60, 120, 'broesel').plat(-250, 40, 120, 'broesel').ent('fire', -340, undefined, { up: 300, T: 2.6, ph: .5 }).row(-560, 90, 2).row(-390, 130, 2).row(-220, 110, 2).flat(320).crate(-120).crate(-64);
      b.hug(0, 50, 6, 56).flat(260);
      // Geysirtreppe: über jedem Strahl ein Windring, der dritte oben hinter der Kante
      b.ent('ring', 110, 340, { wert: 1 }).ent('ring', 570, 610, { wert: 1 }).ent('ring', 750, 660, { wert: 1 });
      b.ent('geyser', 90, undefined, { up: 1000, ph: .3 }).flat(180).step(250).flat(300).ent('cactus', -60).ent('geyser', 60, undefined, { up: 1000 }).flat(160).step(240).row(20, 50, 6).ent('wisp', 260).flat(420).hug(110, 60, 4, 110).slope(600, -300);
      b.gap(520, 'lava').mov(-480, 30, 130, 'basalt', 40, 0, 4).mov(-260, 60, 130, 'basalt', 0, 70, 4, .3).ent('fire', -370, undefined, { up: 300, T: 2.2 }).ent('fire', -130, undefined, { up: 300, T: 2.2, ph: .5 }).arc(-500, 140, 480, 60, 9).flat(260);
      // erste Platte bröckelt, die zweite ist fest; das Feuer steht zwischen beiden und lässt lange Pausen
      b.ent('bombs', 100, undefined, { w: 700 }).ent('wisp', 420).flat(640).gap(380, 'lava').plat(-320, 40, 120, 'broesel').plat(-150, 60, 130, 'basalt', { fest: 1 }).ent('fire', -175, undefined, { up: 240, T: 3.4 }).row(-290, 104, 2, 60).row(-120, 124, 2, 60).flat(260);
      b.d('wallv', 60, 1).ent('wirbel', 720, 170).ent('geyser', 330, undefined, { up: 950, ph: .5 }).plat(430, 380, 200, 'basalt').row(450, 445, 2).fundkiste(577, 380).arc(230, 107, 130, 225, 5).flat(900).d('sign', -120).d('kandel', -270, 0, { s: .9 });
      if (s < 3) b.fahne(-60);
      // Ausbruch: auf dem Dromedar vor der Lavawelle fliehen. Erstens: über die Aschefelder
      b.nah = [385, 360, 345, 328][s]; b.mat = 'lava'; b.zone({ mode: 'camel', bg: 'lan2', hot: 1, chase: 1, karte: 'reiten' });
      b.hug(100, 60, 12).flat(400).slope(500, -90).ent('lavastein', 260).arc(150, 70, 230, 90, 6).flat(520);
      b.ent('ballon', 410, 90); mehr('cactus', 200); mehr('cactus', 720); b.arc(100, 70, 240, 90, 6).arc(620, 70, 240, 90, 6).flat(920);
      b.kick(170, 60).gap(300, 'lava').arc(-300, 130, 300, 80, 7).flat(360).hug(0, 60, 20, 54).bumps(1100, -110, 2);
      // Zweitens: über Basaltbrücken, die hinter einem in die Glut brechen
      b.lavabruecke([0, 24, 0]).flat(560).hug(-480, 60, 8, 54).lavabruecke([10, 46, 82, 30], { feuer: 1 }).flat(420).hug(-340, 60, 6, 54);
      // Drittens: Geysire schleudern hinauf auf die Felsbahn, unten geht es durch Kakteen und Glut
      // Windringe: einer in der Geysirbahn, zwei über den Brüchen der Felsbahn
      b.dampf(260).arc(330, 190, 560, 170, 9).ent('ring', 550, 370, { wert: 1 }).flat(900).plat(260, 230, 420, 'bruecke', { fest: 1 }).plat(820, 270, 420, 'bruecke', { fest: 1 }).plat(1380, 230, 420, 'bruecke', { fest: 1 }).row(300, 292, 6, 62).ent('ring', 750, 400, { wert: 1 }).ent('ring', 1310, 400, { wert: 1 }).row(860, 332, 6, 62).item(1590, 335).row(1410, 292, 3, 50); mehr('lavastein', 330); mehr('cactus', 860); b.ent('lavastein', 1250).flat(1880);
      b.hug(-200, 60, 3, 90).flat(300).dampf(-160).gap(520, 'lava').arc(-560, 260, 560, 200, 10).flat(520).hug(-360, 60, 6, 54);
      b.ent('bombs', 0, undefined, { w: 1300, fast: 1 }).hug(0, 60, 24, 56).bumps(1400, -140, 2).kick(190, 80).gap(360, 'lava').ent('fire', -180, undefined, { up: 300, T: 2 }).arc(-360, 160, 360, 110, 9); b.mat = 'sand'; b.flat(300);
      // Rettung nach oben: durch die Wand der Famara über die Wolken, dann mit dem Gleitschirm hinunter zum Strand
      b.zone({ mode: 'foot', bg: 'lan4', hot: 1, safe: 1 }); b.fahne(380, 1).row(80, 56, 5, 60).flat(560);
      b.aufstieg().step(FAMARA).famaraflug();
      b.mat = 'sand'; b.halteFrei(-500, 1100).ent('landeplatz', 300, undefined, { art: 'matte', glocke: 1, wandert: [0, 150, 220, 280][stufe()] }).row(610, 56, 3, 60).d('kandel', 780, 0, { s: .8 }).d('kirche', 1010, 0).goal(1720).d('casa', 2430, 1, { s: 2.1 }).flat(2480);
    }
  },
  tha: {
    name: 'Thailand', sub: 'Palmen, Dschungel und Elefanten', gem: 5, song: 'tha', item: 'mango', itemName: 'Mangos',
    build(b) {
      b.sternAbstand = 94;
      b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'tha1' });
      b.d('kopalme', 60, 0).d('liege', 290, 0).d('strohhut', 385).row(300, 50, 5).affe(500, 430, 350).schiefpalme(620).row(650, 150, 5, 48).row(890, 440, 3).ent('wisp', 1060).crate(1230).d('farn', 1380, 1).flat(1450);
      b.ent('sack', 150).arc(100, 210, 100, 110, 4).huette(480).row(424, 368, 2).fundkiste(532,304).ent('wisp', 700).affe(640, 470).ent('seeigel', 900).arc(800, 80, 200, 90, 6).d('kopalme', 1080, 1).d('liege', 1180, 1).ent('knuff', 1230).flat(1340);
      b.tipp(20, 'kokos').d('kopalme', 250, 0).ent('kokos', 224, undefined, { h: 254 }).d('kopalme', 490, 1).ent('kokos', 517, undefined, { h: 226 }).ent('seeigel', 370).d('kopalme', 760, 2).ent('kokos', 793, undefined, { h: 226 }).ent('seeigel', 650).hug(150, 50, 4, 50).arc(320, 90, 100, 60, 3).hug(450, 50, 3, 50).arc(600, 90, 100, 60, 3).hug(740, 50, 4, 50).ent('wisp', 960).flat(1080);
      // Riesenschaukel aus Surfbrettern über dem ersten Wasser
      b.flat(200).arc(60, 230, 160, 60, 3).arc(240, 150, 160, 0, 4).arc(420, 230, 160, 60, 3).brettschaukel(640).flat(420).crate(-150).crate(-94, 0, 2).ent('seeigel', 130).ent('seeigel', 230).arc(60, 80, 240, 100, 6).ent('wisp', 520).d('farn', 620, 0).flat(720);
      b.neu(b => { b.liegpalme(120).row(260, 150, 6, 52).row(660, 320, 3).ent('seeigel', 420).ent('wisp', 900).d('farn', 1080, 0).flat(1250); });
      b.tipp(10, 'geyser').elefant(500).ent('ring', 500, 420).ent('ring', 590, 660).ent('ring', 865, 540).row(220, 230, 4).plat(620, 500, 200, 'bambus').row(640, 550, 4).plat(890, 370, 200, 'bambus').row(910, 433, 2).fundkiste(1035,370).item(770, 700).ent('wisp', 940).d('kopalme', 1000, 0).d('brocken', 1080, 0).flat(1180);
      b.flat(80).wasserfall().flat(160);                                                           // hinter dem Wasser liegt die Höhle mit dem Bonuslevel
      b.tipp(20, 'ducken').d('farn', 130, 0).sperre(470).ent('seeigel', 760).tipp(700, 'spuck').spuck(1240).huette(1000).row(956, 356, 3).sperre(1520).ent('knuff', 1760).flat(1900);
      // schiefe Palme über dem Graben, dann weiter mit der Gondel
      b.flat(420).seilbahn(-170, 1530, 600, 1230, { h: 165, T: takt(6.4), breit: 330 }).schiefpalme(-60).row(20, 160, 4, 48).row(200, 440, 3).arc(600, 230, 560, 40, 8).gap(1400).flat(860).ent('wisp', -200);
      // langer Holzsteg über dem Wasser, Boote treiben darin
      b.slope(260, 50); b.mat = 'steg'; b.hug(-200, 50, 10).flat(520).gap(300).mov(-215, -12, 130, 'longtail', 0, 4, 3.4).arc(-290, 130, 290, 60, 6).flat(420).gap(780).mov(-690, -12, 130, 'longtail', 0, 4, 3.4).mov(-455, -12, 130, 'longtail', 34, 4, 5.2, .33).mov(-225, -12, 130, 'longtail', 0, 4, 3.4, .66).arc(-740, 130, 700, 80, 13).ent('hover', -350, 330).flat(700).crate(-560).ent('knuff', -190);
      b.mat = 'sand'; b.slope(260, -50).d('liege', 80, 0).ent('sack', 260).arc(220, 210, 80, 110, 4).d('kopalme', 420, 2).ent('kokos', 453, undefined, { h: 226 }).ent('seeigel', 580).ent('wisp', 760).flat(900);
      // Dschungel mit Wasserfall
      b.mat = 'grass'; b.zone({ mode: 'foot', bg: 'tha2', hot: 1 });
      b.d('banane', 120).d('farn', 260, 0).hug(40, 50, 14).affe(330, 580, 480).affe(410, 510, 460).ent('wisp', 480).slope(500, 120).flat(300);
      b.astschaukel(90, { T: takt(3.6), zur: 85 }).flat(200).gap(540).arc(-520, 150, 500, -60, 9).flat(260).d('farn', -160, 1).crate(-90);
      b.ent('knuff', 300).d('banane', 180).d('brocken', 560, 1).ent('felsen', 760).arc(680, 80, 170, 80, 5).step(0).ent('flitz', 900, 210).flat(980);
      // Dschungelklippe: Schwingseile an langen Palmen
      b.neu(b => { b.d('banane', 80).d('farn', 200, 0).klippe(['bambus', 130], { palme: 1, graben: 'water' }).flat(200); });
      b.step(110).flat(330).row(-280, 50, 4).step(110).ent('spuck', 420).d('farn', 120, 1).flat(700).step(-220).flat(460).ent('wisp', -200);
      b.gap(1240).ent('wasserfall', -620, -18, { w: 300, h: 560 }).plat(-1170, 30, 150, 'fels').plat(-950, 90, 130, 'fels').plat(-685, 150, 130, 'fels').plat(-420, 90, 130, 'fels').plat(-200, 30, 150, 'fels').arc(-1160, 90, 1080, 130, 16).plat(-995, 330, 200, 'bambus').plat(-720, 470, 200, 'bambus').item(-620, 560).plat(-445, 330, 200, 'bambus').row(-940, 380, 2).row(-390, 380, 2).ent('hover', -330, 260).flat(420);
      b.kuerzer(750); b.d('banane', 90).affe(200, 430, 420).affe(300, 520, 440).plat(420, 247, 200, 'bambus').fundkiste(518, 247).ent('knuff', 640).d('brocken', 800, 1).flat(950);
      b.neu(b => { b.d('farn', 90, 1).row(60, 60, 6).flat(420).doppelschaukel().flat(500).ent('wisp', -140); });
      b.kuerzer(1840); b.neu(b => { b.d('farn', 60, 0).row(120, 60, 5).d('banane', 330, 0).flat(520).lianen(4).halteFrei(0, 900).row(300, 60, 5).ent('wisp', 470).ent('wisp', 850).d('farn', 420, 1).plat(560, 180, 200, 'bambus').crate(610, 180).crate(666, 180).fundkiste(722, 180).flat(900); });
      b.elefant(490, { ph: .4 }).row(210, 230, 4).plat(610, 500, 200, 'bambus').row(630, 550, 4).ent('wirbel', 930, 196, { r: 82 }).d('farn', 960, 1).affe(1010, 440, 480).affe(1085, 370, 460).flat(1100);
      // vom Schaukelbaum auf die Gondel und über die breite Schlucht
      b.flat(460).seilbahn(-330, 1640, 670, 1250, { ph: .5 }).astschaukel(-130, { T: takt(3.5), zur: 70 }).arc(30, 150, 360, -60, 7).arc(680, 150, 580, 40, 9).gap(1500).flat(600).affe(-430, 370, 200).d('banane', -60).ent('knuff', -200).slope(500, -120).flat(420).d('brocken', -300, 0).ent('flitz', -320, 210).row(-400, 130, 5);
      // auf dem Elefanten durchs flache Wasser in den Sonnenuntergang
      b.mat = 'sand'; b.zone({ mode: 'camel', bg: 'tha3', hot: 1, karte: 'reiten' });
      const flach = w => { b.sea(w, 13); b.mat = 'sand'; return b; };
      b.hug(100, 60, 12).d('kopalme', 260, 1).flat(500).slope(400, -50).hug(40, 60, 20, 56); b.ent('lotus', 300, undefined, { sea: 1 }).ent('felsen', 640, undefined, { sea: 1 }).arc(540, 80, 220, 90, 6).ent('ballon', 1040, 110); flach(1300);
      b.ent('buoy', 360, undefined, { sea: 1 }).ent('lotus', 560, undefined, { sea: 1 }).ent('felsen', 760, undefined, { sea: 1 }).arc(660, 80, 220, 90, 6).ent('buoy', 1180, undefined, { sea: 1 }).arc(1080, 80, 220, 90, 6); flach(1500);
      b.kick(170, 60).gap(400, 'void').arc(-400, 130, 400, 90, 8).flat(420).d('kopalme', -300, 0).ent('felsen', 340, undefined, { sea: 1 }).spuck(860, undefined, { sea: 1 }).hug(60, 60, 3, 56).ent('lotus', 1120, undefined, { sea: 1 }).ent('buoy', 1330, undefined, { sea: 1 }).arc(1230, 80, 220, 90, 6); flach(1500);
      b.hug(80, 60, 13).bumps(900, 80, 2).ent('seeigel', 260).arc(160, 80, 220, 90, 6).ent('seeigel', 700).arc(600, 80, 220, 90, 6).d('kopalme', 510, 0).ent('kokos', 480, undefined, { h: 292 }).flat(940).kick(170, 60).gap(420, 'void').arc(-420, 140, 420, 100, 8).flat(360);
      b.ent('felsen', 420, undefined, { sea: 1 }).ent('felsen', 1180, undefined, { sea: 1 }).ent('ring', 420, 180).ent('ring', 800, 235).ent('ring', 1180, 180).ent('hover', 1800, 260).plat(620, 150, 420, 'bambus').row(650, 200, 7, 52).item(830, 330).ent('buoy', 1560, undefined, { sea: 1 }).arc(1460, 80, 220, 90, 6); flach(2000);
      b.flat(200).gap(300, 'void').flat(480).gap(320, 'void').flat(480).gap(340, 'void').arc(-1920, 90, 300, 90, 6).arc(-1140, 90, 320, 90, 6).arc(-340, 90, 340, 90, 6).flat(340);
      b.neu(b => { b.hug(40, 60, 12, 56).ent('buoy', 520, undefined, { sea: 1 }).arc(420, 80, 220, 90, 6).ent('felsen', 1250, undefined, { sea: 1 }).arc(1150, 80, 220, 90, 6).ent('ballon', 1640, 110); flach(2000); b.kick(170, 60).gap(400, 'void').arc(-400, 130, 400, 90, 8).flat(420).ent('seeigel', 260); });
      b.hug(40, 60, 24, 56).ent('lotus', 700, undefined, { sea: 1 }).ent('lotus', 1080, undefined, { sea: 1 }).ent('lotus', 1400, undefined, { sea: 1 }).ent('felsen', 480, undefined, { sea: 1 }).ent('buoy', 900, undefined, { sea: 1 }).lotussteg(1760, 650).spuck(2060, undefined, { sea: 1, erst: 1 }).ent('ballon', 1240, 110); flach(4100);
      b.ent('seeigel', 120).flat(420).kick(190, 80).gap(430, 'void').arc(-430, 160, 430, 120, 9).flat(420);
      // zum Schluss wird es Nacht: über die Himmelslaternen zum Kristall (himmel.js)
      b.d('kopalme', 130, 1).d('liege', 420, 1).row(60, 50, 8).flat(620).laternenfest();
    }
  },
  boss: {
    name: 'Gewitterburg', sub: 'Captain Grummel wartet', gem: 4, song: 'boss', item: 'blitz', itemName: 'Blitze',
    build(b) {
      b.mat = 'cloud'; b.zone({ mode: 'foot', bg: 'boss1' });
      b.row(300, 50, 6).ent('wisp', 700).flat(860).gap(180, 'void').arc(-190, 110, 200, 70, 6).flat(260);
      b.tipp(-240, 'blitz').ent('bolt', 160, undefined, { T: 2.6 }).ent('bolt', 380, undefined, { T: 2.6, ph: .5 }).row(80, 50, 7, 60).flat(600);
      b.gap(900, 'void').plat(-860, 20, 150, 'wolke').plat(-650, 90, 130, 'puff', { T: 3 }).plat(-450, 150, 130, 'puff', { T: 3, ph: .5 }).plat(-250, 90, 150, 'wolke').row(-830, 70, 3).row(-625, 140, 2).row(-425, 200, 2).row(-220, 140, 3).flat(320).item(-1090, 380).plat(-1160, 330, 140, 'wolke');
      b.ent('geyser', 150, undefined, { v: 2, up: 1050 }).plat(215, 430, 150, 'wolke').item(290, 530).riesenwolke(800, 350).ent('bolt', 440, undefined, { T: 2.2 }).ent('bolt', 600, undefined, { T: 2.2, ph: .33 }).ent('bolt', 960, undefined, { T: 2.2, ph: .66 }).flat(980);
      b.tipp(20, 'ducken').sperre(420).tipp(620, 'spuck').spuck(1060).ent('bolt', 740, undefined, { T: 2.6 }).flat(1450);
      b.gap(170, 'void').arc(-180, 110, 190, 60, 5).ent('knuff', 390).sperre(655).spuck(1090, undefined, { erst: 1 }).flat(1300);
      b.arc(360, 70, 460, 90, 8).flat(1250);
      // Die erste Arena öffnet sich nach der Flucht zum Wolkenparcours.
      b.neu(b => {
        b.zone({ mode: 'boss', bg: 'boss1', hot: 1, karte: 'boss' });
        const [zahl, bewegt] = GR().wolken; if (!bewegt) b.plat(120, 215, 200, 'wolke').plat(980, 215, 200, 'wolke'); else if (zahl > 1) b.mov(170, 200, 180, 'wolke', 110, 30, 6).mov(930, 200, 180, 'wolke', 110, 30, 6, .5); else b.mov(565, 200, 180, 'wolke', 370, 30, 9);
        b.flat(1300).zone({ mode: 'foot', bg: 'boss1', hot: 1 });
      });
      b.neu(b => { b.erinnerungssturm(); });      // gewitter.js
      b.gap(760, 'void').mov(-720, 30, 140, 'wolke', 70, 0, 4).mov(-460, 90, 140, 'wolke', 0, 80, 4, .25).mov(-220, 40, 140, 'wolke', 60, 0, 4, .5).arc(-700, 150, 660, 90, 12).ent('hover', -330, 300).flat(300);
      b.plat(270,317,200,'wolke').fundkiste(368,317).row(-160, 50, 4).ent('wirbel', 360, 185, { r: 75 }).item(760, 260).ent('markise', 640, 60, { v: 2, cloud: 1 }).flat(900);
      b.gap(170, 'void').arc(-180, 110, 190, 60, 5).flat(200);
      b.zone({ mode: 'boss', bg: 'boss1', hot: 1 });
      b.bossX = b.x; b.andenken();
      b.flat(1300); b.goalX = 1e9; b.flat(900);
    }
  }
};
// Duck-Hindernisse je Level: Breite des Rumpfs und Höhe, auf der man oben stehen kann
const WAND = { ost: [130, 397, .92], dus: [163, 486], atl: [186, 420, .72], lan: [190, 424], tha: [186, 385, 1.05], boss: [180, 372] };      // Breite, Höhe, Dachneigung
const ORDER = ['ost', 'dus', 'atl', 'kor', 'tur', 'lan', 'tha', 'boss'];

// Leicht und Mittel dünnen jede Art aus. Zusätzliche Begegnungen erst ab Schwer.
// Ab welchem Level (Reihenfolge ORDER) eine Gegnerart mitspielt; vorher steht dort der leichtere Ersatz
const staffel = id => ORDER.indexOf(id) - ['kor', 'tur'].filter(k => ORDER.indexOf(id) > ORDER.indexOf(k)).length;
const AB = { wisp: 0, hover: 0, flitz: 0, hopsi: 1, spuck: 1, knuff: 2, wache: 2, rumpel: 3, wirbel: 3, kuller: 4 }, darf = (id, art) => staffel(id) >= (AB[art] ?? 0);
function gegnerStaffeln(L) {
  L.ents = L.ents.filter(e => e.type !== 'tipp' || !(e.txt in AB) || darf(L.id, e.txt)); for (const e of L.ents) if (!darf(L.id, e.type)) { if (e.type === 'wirbel' || e.luft || e.sea) { if (e.type !== 'wirbel') e.y = e.y0 = e.y - 60; e.type = 'hover'; } else e.type = 'wisp'; e.v = undefined; }
}
const GEGNER = ['wisp', 'knuff', 'spuck', 'hover', 'flitz', 'wirbel', 'wache'];
function freihalten(L,x) {
  // Eigene Begegnungen an der Empore, freie Rückkehr aus Bonuswegen und Ruhe nach der Landung.
  if (x > L.goalX - 1850 || L.frei.some(([a, z]) => x > a && x < z) || L.ents.some(e => e.type === 'portal' && Math.abs((e.raus?.[0] ?? e.x) - x) < 720)) return true;
  if (L.pinien && L.ents.some(e => e.type === 'zapfi' && x > e.gebiet.von && x < e.gebiet.bis)) return true;
  if (!L.kor) return false;
  const k = L.kor;
  return L.ents.some(e => e.type === 'federast' && Math.abs(e.x - x) < 640) || x > k.steilwand.x - 200 && x < k.steilwand.x + k.steilwand.w || Math.abs(x - k.loch.x) < 880 || x >= k.fluss && x < k.meer + 440
    || k.teile.some(t => t.art === 'watt' && x > t.x - 330 && x < t.x + t.w + 330)
    || L.ents.some(e => e.type === 'rotte' ? x > e.x - 520 && x < e.busch + 380 :
      (e.type === 'kiesel' || e.type === 'spalte') && Math.abs(e.x - x) < 730);
}
// Aufeinander folgende kleine Wolken sehen verschieden aus
// Windringe: zwölf je Level, auf jeder Stufe dieselben, von links nach rechts nummeriert. Je drei gehören zusammen und bringen den Windrausch
const RINGE = 12, RINGLEVEL = ['ost', 'dus', 'atl', 'kor', 'tur', 'lan', 'tha'], RINGVOLL = (1 << RINGE) - 1;
function ringeOrdnen(L) { L.ringe = L.ents.filter(e => e.type === 'ring').sort((a, b) => a.x - b.x || b.y - a.y); L.ringe.forEach((e, i) => { e.rnr = i; e.trio = Math.floor(i / 3); }); }
const ringZahl = n => { let k = 0; for (n = n || 0; n; n &= n - 1) k++; return k; }, ringMaske = L => (L.ringe || []).reduce((m, e) => e.done ? m | 1 << e.rnr : m, 0), ringAlle = () => RINGLEVEL.reduce((n, id) => n + ringZahl(Save.d.ringe[id]), 0);
function wolkenSorten(L) { const S = WART[L.id] || WART._t; L.ents.filter(e => ['wisp', 'hover', 'flitz', 'wache'].includes(e.type)).sort((a, b) => a.x - b.x).forEach((e, i) => { e.wa = S[i % S.length]; }); }
function gegnerAnpassen(L, anteil, fahnen) {
  const alle = L.ents.filter(e => GEGNER.includes(e.type)); if (anteil === 1) return;
  if (anteil < 1) { const n = {}; L.ents = L.ents.filter(e => !GEGNER.includes(e.type) || (n[e.type] = (n[e.type] || 0) + 1, Math.floor(n[e.type] * anteil + .5) > Math.floor((n[e.type] - 1) * anteil + .5))); return; }
  const zone = x => L.zones.reduce((a, z) => x >= z.x ? z : a);
  const ende = Math.min(L.goalX, L.bossX ?? 1e9) - 700, frei = [], eng = anteil > 1.4;      // Superschwer: dichter besetzt
  const breit = { bunker: 330, turm: 260, badeturm: 360, sperre: 335, camp: 340, whale: 610 };
  for (let x = 1500; x < ende; x += 40) {
    const z = zone(x), m = z.mode, fuss = m === 'foot', flug = m === 'kite';
    // Jet und Lavaverfolgung haben ihre eigene Hindernisfolge. Keine Zufallsgegner auf den Absprüngen.
    if (z.jet || z.chase || m === 'boss' || zone(x - 780) !== z || zone(x + 560) !== z) continue;
    if (frei.length && x - frei.at(-1).x < (fuss ? eng ? 600 : 820 : eng ? 900 : 1200)) continue;
    const g = L.raw(x);
    if (!Number.isFinite(g) || freihalten(L, x) || L.verst.some(v => x > v.x0 - 320 && x < v.x1 + 320)) continue;
    if ([-200, -120, -40, 40, 120, 200].some(d => Math.abs(L.raw(x + d) - g) > 14)) continue;
    if (L.gaps.some(q => x > q.x0 - 350 && x < q.x1 + (fuss ? 460 : 720)) || fahnen.some(f => Math.abs(f - x) < 540)) continue;
    if (L.ents.some(e => !['tipp', 'dove', 'affe', 'mill', 'sheep'].includes(e.type) &&
      Math.abs(e.x - x) < (WESEN[e.type] ? 760 : GEGNER.includes(e.type) ? (fuss ? eng ? 380 : 500 : eng ? 560 : 740) :
        e.gross ? e.bw / 2 + 220 : Math.max(fuss ? 270 : 490, breit[e.type] || 0)))) continue;
    if (L.plats.some(p => p.x < x + 140 && p.x + p.w > x - 140 && p.y > g - 340)) continue;
    // Unter den Fluggegnern bleibt ein freier Fahrweg, auch auf einem Wellenkamm.
    const n = frei.length;
    if (!fuss || n % 3 === 1) {
      const h = flug ? [230, 535, 370][n % 3] : fuss ? 205 : 225 + L.seaAmp(x) * .75 + (n % 2) * 55;
      frei.push({ type: 'hover', x, y: g - h, amp: flug ? 68 : 32 });
    } else frei.push({ type: n % 3 === 2 && darf(L.id, 'knuff') ? 'knuff' : 'wisp', x, y: g, g: 1 });
  }
  const soll = Math.min(frei.length, Math.round(alle.length * (anteil - 1))); for (let i = 0; i < soll; i++) { const e = frei[Math.floor((i + .5) * frei.length / soll)]; e.x0 = e.x; e.y0 = e.y; e.neu = 1; L.ents.push(e); }
}

// Ab Schwer sind freie Trittflächen schmaler, einzelne sind morsch und brechen nach dem Betreten. Beides betrifft nur
// sichtbare Plattformen, auf denen nichts steht. Korsika setzt seine Felsen selbst nach Grad.
const TRITT = ['holz', 'bambus', 'basalt', 'wolke', 'ast', 'fels'], MORSCH = ['holz', 'bambus', 'basalt', 'ast'];
function trittAnpassen(L) {
  const s = stufe(); if (s < 2 || L.kor) return; const k = [.85, .72][s - 2], jede = [3, 2][s - 2]; let n = 0;
  const voll = q => L.ents.some(e => e.type !== 'tipp' && e.y !== undefined && e.x > q.x - 40 && e.x < q.x + q.w + 40 && e.y < q.y + 12 && e.y > q.y - 150);
  const stoesst = q => L.plats.some(p => p !== q && Math.abs(p.y - q.y) < 60 && p.x < q.x + q.w + 12 && p.x + p.w > q.x - 12);
  for (const q of [...L.plats].sort((a, b) => a.x - b.x)) {
    if (!TRITT.includes(q.kind) || q.fest || q.nur || q.rot || q.pend || q.halt || q.sl || q.bunker || L.verst.some(v => q.x > v.x0 - 40 && q.x < v.x1) || voll(q) || stoesst(q)) continue;
    const w = Math.max(Math.min(105, q.w), Math.round(q.w * k)); q.x += (q.w - w) / 2; q.w = w;
    if (!q.T && !q.sicht && MORSCH.includes(q.kind) && ++n % jede === 0) q.morsch = [.8, .6][s - 2];
  }
}

// Zähe Wolkenwesen (wesen.js) auf ebene, freie Strecken zu Fuß setzen; stehen dort Wisps oder Knuffs, machen sie Platz
function wesenSetzen(L, zahl, fahnen) {
  const modus = x => L.zones.reduce((a, z) => x >= z.x ? z : a).mode, ende = Math.min(L.goalX, L.bossX ?? 1e9) - 700, frei = [], breit = { bunker: 330, turm: 260, badeturm: 320, sperre: 330, camp: 340 }, egal = ['tipp', 'dove', 'affe', 'mill', 'wisp', 'knuff', 'flitz', 'ring'];
  for (let x = 2300; x < ende; x += 40) {
    if (freihalten(L,x)) continue;
    if (L.verst.some(v => x > v.x0 - 320 && x < v.x1 + 320)) continue;
    const g = L.raw(x); if (g === Infinity || modus(x) !== 'foot' || modus(x - 500) !== 'foot' || modus(x + 500) !== 'foot') continue;
    if ([-240, -200, -160, -120, -80, -40, 40, 80, 120, 160, 200, 240].some(d => Math.abs(L.raw(x + d) - g) > 14) || L.gaps.some(q => x > q.x0 - 360 && x < q.x1 + 520) || fahnen.some(f => Math.abs(f - x) < 640)) continue;
    if (L.ents.some(e => !egal.includes(e.type) && Math.abs(e.x - x) < Math.max(GEGNER.includes(e.type) || e.type === 'bolt' ? 470 : 230, e.gross ? e.bw / 2 + 240 : breit[e.type] || 0)) || L.plats.some(p => p.x < x + 130 && p.x + p.w > x - 130 && p.y > g - 260)) continue;
    frei.push({ x, y: g });
  }
  const da = [], art = ['hopsi', 'rumpel', 'kuller'].filter(a => darf(L.id, a)), n0 = staffel(L.id); if (!frei.length || !art.length) return; zahl = Math.ceil(zahl * [0, .5, .7, 1, 1, 1][n0]);
  for (let i = 0; i < zahl; i++) { const soll = lerp(frei[0].x, frei[frei.length - 1].x, zahl > 1 ? (i + .35) / (zahl - .3) : .5), q = frei.filter(f => da.every(e => Math.abs(e.x - f.x) > 1100)).sort((a, b) => Math.abs(a.x - soll) - Math.abs(b.x - soll))[0]; if (!q) break; da.push({ type: art[(da.length + n0) % art.length], x: q.x, y: q.y, x0: q.x, y0: q.y, g: 1 }); }
  L.ents = L.ents.filter(e => !['wisp', 'knuff'].includes(e.type) || da.every(q => Math.abs(q.x - e.x) > 490)); L.ents.push(...da);
}

// Jeder Stern hängt auf Brusthöhe über dem, worauf man dort steht (über Stangen und im Durchschlupf tiefer). Keiner verdeckt einen Schatz, eine Farbdose oder einen anderen Stern
function sterneOrdnen(L) {
  const fahrt = x => ['skate', 'surf', 'sand', 'camel'].includes(L.zones.reduce((a, z) => x >= z.x ? z : a).mode), hart = L.ents.filter(e => ['cone', 'barrier', 'buoy', 'spuck', 'cactus', 'lavastein', 'seeigel', 'felsen'].includes(e.type) && fahrt(e.x));
  for (const s of L.stars) if (fahrt(s.x)) { if (s.arc) s.bahn = 1; else if (s.hug) for (const e of hart) { const d = Math.abs(e.x - s.x); if (d < 150) { s.hug = Math.max(s.hug, 62 + 120 * Math.cos(d / 150 * Math.PI / 2)); s.y = Math.min(s.y, L.raw(s.x) - s.hug); } } }
  const enge = L.ents.filter(e => e.type === 'sperre'), dinge = [...L.items.map(i => [i.x, i.y]), ...L.ents.filter(e => e.type === 'dose').map(e => [e.x, e.y - 18])], fest = L.plats.filter(q => !q.ax && !q.ay && !q.pend && !q.nur), da = [];
  L.stars = L.stars.filter(s => {
    if (!s.nur) {
      let y = Math.min(L.sicht(s.x), Math.abs(s.x - L.goalX) < 330 ? L.raw(s.x) : 1e9), min = 62; for (const q of fest) if (s.x > q.x - 8 && s.x < q.x + q.w + 8) { const o = oben(q, s.x); if (o > s.y - 20 && o < y) { y = o; min = q.kind === 'rail' ? 54 : 62; } } if (enge.some(e => Math.abs(e.x - s.x) < e.hb + 24)) min = 34;
      if (y < 1e8 && y - s.y < min) { s.y = y - min; if (s.hug) s.hug = min; }
    }
    if (dinge.some(([x, y]) => Math.hypot(x - s.x, y - s.y) < 60) || da.some(q => Math.hypot(q.x - s.x, q.y - s.y) < 34)) return false; da.push(s); return true;
  });
}

// Der Kristall steht auf Grummels Wolkenschrein: fünf Stufen hinauf, dieselben hinunter. Nur die Füße merken sie (L.H), gemalt ist sie als ein Bild davor (L.S bleibt eben)
const EMPORE = [[318, 16], [288, 37], [258, 64], [221, 85], [183, 103], [131, 118]];
function emporeBauen(L) {
  const x = L.goalX, g = L.raw(x); L.empY = g; if (L.S === L.H) L.S = L.H.slice(); L.sicht = L.sicht0(L.S); for (let i = Math.ceil((x - 330) / ST); i * ST < x + 330; i++) { const d = Math.abs(i * ST - x); let h = 0; for (const [w, k] of EMPORE) if (d < w) h = k; if (h) L.H[i] = g - h; }
  // Wachen: je weiter die Reise, desto stärker
  const n = ORDER.indexOf(L.id), wer = (type, dx, o = {}) => L.ents.push({ type, x: x + dx, y: L.raw(x + dx), x0: x + dx, y0: L.raw(x + dx), g: 1, posten: 1, ...o }), hoch = (dx, h) => L.ents.push({ type: 'hover', x: x + dx, y: g - h, x0: x + dx, y0: g - h, amp: 34, posten: 1 });
  // Nie noch einen Knuff auf dem letzten Sprung der Reitstrecke oder im Landegebiet aufstellen.
  const art = ['wisp', 'hopsi', 'knuff', 'hopsi', 'rumpel', 'rumpel', 'kuller'][n] || 'knuff';
  const gelandet = L.ents.some(e => ['landeplatz', 'ankunft'].includes(e.type) && Math.abs(e.x - x) < 2600);
  if (!gelandet) wer(stufe() === 0 && WESEN[art] ? 'wisp' : art, -1120);      // nach der Landung wird gejubelt, nicht gekämpft
  if (!gelandet && n > 0 && stufe() > 0) wer('spuck', -700);
  if (!gelandet) hoch(-330, 330);
  if (!gelandet && n > 1 && stufe() >= 2) hoch(-560, 220);
}

// Rohbau → spielbare Daten
function buildLevel(id, D = LEVELS[id]) { // mit D aus BONUS: ein Bonuslevel, ohne Gegner und ohne Fahnen
  const b = new Bau(); b.id = id; const F = D.bonus || id === 'kor' ? [] : [...FAHNEN[id][[0, 1, 1, 2][stufe()]]]; D.build(b); if (b.kor) F.push(...b.kor.fahnen); F.forEach((x, i) => F[i] = x + b.ein.reduce((a, [p, w]) => a + (p <= x ? w : 0), 0)); for (const [x, immer] of b.fah) if (immer || stufe() < 3) F.push(x); F.sort((a, z) => a - z);
  const L = { id, D, knapp: b.knapp, kor: b.kor, tur: b.tur, sturm: b.sturm, pinien: b.pinien, H: Float32Array.from(b.H), M: b.M, A: Float32Array.from(b.A), len: b.x, gaps: b.gaps, plats: b.plats, zones: b.zones, items: b.items, goalX: b.goalX, bossX: b.bossX, stars: b.stars, ents: b.ents, deco: b.deco, verst: b.verst, bahnen: b.bahnen, frei: b.frei || [], nah: b.nah }; L.S = L.H; if (b.verst.length) { L.S = L.H.slice(); for (const i in b.S) L.S[i] = b.S[i]; }
  L.mn = 1e9; L.mx = -1e9; for (const h of L.H) if (h === h) { L.mn = Math.min(L.mn, h); L.mx = Math.max(L.mx, h); }
  const hoehe = H => x => { const i = clamp(Math.floor(x / ST), 0, H.length - 2), a = H[i], c = H[i + 1]; if (a !== a || c !== c) return Infinity; const d = c - a; if (Math.abs(d) > 24) return (x / ST - i) < .5 ? a : c; return lerp(a, c, x / ST - i); }; L.raw = hoehe(L.H); L.sicht = hoehe(L.S); L.sicht0 = hoehe;      // Boden für die Füße und Boden fürs Auge (versteck.js)
  L.seaAmp = x => L.A[clamp(Math.round(x / ST), 0, L.A.length - 1)];
  L.wave = (x, t) => { const a = L.seaAmp(x); return a ? -a * (.5 + .5 * Math.sin(x / 135 + t * .95)) - a * .14 * Math.sin(x / 47 - t * 1.7) + a * .3 : 0; };
  L.isSea = x => L.M[clamp(Math.round(x / ST), 0, L.M.length - 1)] === 'sea';
  L.ground = (x, t) => { const g = L.raw(x); return L.isSea(x) ? g + L.wave(x, t) : g; };
  const snap = x => { let g = L.raw(x); for (let k = 1; g === Infinity && k < 60; k++) g = L.raw(x - k * 10); return g; };
  for (const s of L.stars) { if (s.hug) { s.y = snap(s.x) - s.hug; s.fl = L.isSea(s.x); } }
  for (const e of L.ents) { if (e.type === 'dose') e.y = snap(e.x) - (e.b.rampe ? 51 : 6);
    if (e.y === undefined) { e.y = snap(e.x); e.g = 1; } e.x0 = e.x; e.y0 = e.y; }
  for (const d of L.deco) { d.y = d.fy ?? snap(d.x) + 3 + (d.dy || 0); if (d.gasse) { const Y = [-84, -42, 0, 42, 84].map(q => snap(d.x + q)), o = Math.min(...Y); d.y = o + 5; d.sockel = Math.max(...Y) - o + 26; } if (d.n === 'kutter' && L.M[clamp(Math.round(d.x / ST), 0, L.M.length - 1)] === 'mud') { d.watt = 1; d.y += 10; } }
  if (id === 'atl') {
    L.tuecher = L.deco.filter(d => d.n === 'stuch');
    L.deco = L.deco.filter(d => d.n !== 'stuch');
  }
  L.raum = L.ents.filter(e => e.type === 'bunker' && e.raum); L.malen = L.ents.filter(e => e.type === 'bunker' && e.grau).length;
  // Löcher: yb = Höhe der tieferen Kante, sp = so tief darunter steht Wasser oder Lava
  for (const g of L.gaps) { const r = L.raw(g.x1 + 12); g.yb = r !== Infinity && r > g.y ? r : g.y; const boot = k => L.plats.some(q => q.kind === k && q.x > g.x0 - 40 && q.x < g.x1); g.sp = g.kind !== 'water' ? 58 : boot('schiff') ? 34 : boot('longtail') ? 20 : 16; if (g.see && g.kind === 'water') g.sp = g.see - g.yb; }
  for (const g of L.gaps) if (g.kind === 'lava') { const k = Math.round(g.x1 / ST); for (let i = k - 2; i <= k; i++) if (L.M[i] === 'lava' && L.M[k + 1]) L.M[i] = L.M[k + 1]; }      // die Wand hinter der Lava gehört schon zum nächsten Belag
  if (!D.bonus) { trittAnpassen(L); gegnerStaffeln(L); }
  if (!D.bonus) wesenSetzen(L, GR().wesen, F);
  if (!D.bonus) { L.ents = L.ents.filter(e => !GEGNER.includes(e.type) || F.every(f => Math.abs(f - e.x) > 360)); gegnerAnpassen(L, GR().gegner, F); }      // rund um die Speicherfahnen ist es ruhig
  L.checks = F.map(x => ({ x, y: snap(x) }));
  if (L.goalX < 1e8) { if (!D.bonus) emporeBauen(L); if (L.kor) L.ents = L.ents.filter(e => !(e.posten && e.type === 'hopsi')); L.goalY = snap(L.goalX); }
  for (const p of L.plats) { p.x0 = p.x; p.y0 = p.y; p.dx = p.dy = 0; }
  // Kurz vor der ersten Begegnung, auch wenn Schwierigkeit oder Route die Position verschieben.
  if (!D.bonus) for (const txt of ['hopsi', 'zapfi', 'kiesel']) {
    const x = Math.min(...L.ents.filter(e => e.type === txt).map(e => e.x)) - 710;
    if (Number.isFinite(x)) L.ents.push({ type: 'tipp', txt, x, x0: x, y: snap(x), y0: snap(x) });
  }
  wolkenSorten(L); sterneOrdnen(L); if (!D.bonus && id !== 'boss') ringeOrdnen(L); return L;
}
