// ============ Geheime Bonuslevel: ein verstecktes Tor (versteck.js), dann ohne Gegner und ohne Herzverlust ============
const FARBEN = ['#ff4a5e', '#ff9a3c', '#ffe14a', '#4fd37a', '#3fb8ff', '#a67bff'];

Object.assign(Bau.prototype, {
  // gleichmäßig bergab, mit n Buckeln der Höhe amp
  roll(w, drop, amp = 0, n = 1) { const y = this.y; this._p(w, t => y + drop * t - amp * (1 - Math.cos(TAU * n * t)) / 2); this.y = y + drop; return this; },
  mulde(w, d) { const y = this.y; return this._p(w, t => y + d * (1 - (2 * t - 1) ** 2)); },                  // Halfpipe: am Rand hebt man ab
  tief(d) { this.y += d; return this; },                                                                     // Absatz nach unten
  flug(n) { this.bahnen.push({ x: this.x, n }); return this; },                                              // n Sterne auf der Flugbahn hinter einer Schanze (probefahrt)
  // n Sterne auf den nächsten w Einheiten. Das letzte Drittel schwebt als Bogen in Sprunghöhe: Mitfahren allein genügt nicht
  spur(w, n = 8, h = 50) {
    const g = (w - 160) / Math.max(1, n - 1), hoch = this.knapp ? Math.round(n * .35) : n > 4 ? Math.round(n / 3) : 0, unten = this.knapp ? Math.max(1, n - 2 * hoch) : n - hoch; this.hug(80, h, unten, g);
    for (let i = 0; i < hoch; i++) this.hug(80 + unten * g + (g * (hoch - 1) - 95 * (hoch - 1)) / 2 + i * 95, 185 + 45 * Math.sin(Math.PI * (i + .5) / hoch), 1).hell(1); return this;
  },
  // Der Pfeil steckt im Boden. Die Sterne und der Ring liegen auf einer
  // festen Sprungbahn, unabhängig von der automatischen Fahrt darunter.
  sprungspur(dx,weite,doppelt=false) {
    return this.ent('sprungpfeil',dx,undefined,{weite,doppelt});
  },
  // Sterne über einer Stange: erst auf Grindhöhe, dann als Bogen, für den man abspringen muss
  railspur(dx, h, n, g) { const u = Math.ceil(n * (this.knapp ? .3 : .55)), w = (n - u) * g; return this.row(dx, h, u, g).arc(dx + u * g + 40, h + 95, w - 60, 70, Math.max(3, Math.round(w / 250) + 1)).hell(Math.max(3, Math.round(w / 250) + 1)); },
  hell(n) { for (const s of this.stars.slice(-n)) s.hoch = 1; return this; },      // Sterne in Sprunghöhe zählen doppelt und leuchten blau
  turbo(dx) { return this.ent('turbo', dx); },
  looping(dx, R = 165) { this.ent('looping', dx, undefined, { R }); for (let i = 1; i < 6; i++) { const a = i * TAU / 6; this.star(dx + Math.sin(a) * (R - 52), R + Math.cos(a) * -(R - 52)); } return this; },
  wurf(dx, up = 1250, v = 0) { this.bahnen.push({ x: this.x + dx, n: 8 }); return this.ent('katapult', dx, undefined, { up, v }); },
  spritzer(up) { this.tief(150).bahnen.push({ x: this.x + 190, n: 9 }); return this.ent('katapult', 190, undefined, { up, v: 5 }); },      // hinter einer Schanze steht tiefer ein Elefant; sein Strahl trägt einen hoch über ihn hinweg
  uprail(dx, w, sl, h = 34) { return this.plat(dx, h, w, 'rail', { sl: -sl }); },               // Stange, die in Fahrtrichtung ansteigt und oben einfach aufhört
  treppe(n, b, h) { // Stufenset mit Handlauf: n Stufen, b breit, h hoch
const v = x => 74 - (x / b - 1) * h; this.plat(b - 60, v(b - 60), (n - 1) * b + 50, 'rail', { sl: h / b }); for (let x = b - 20; x < n * b - 40; x += 2 * b) this.star(x, v(x) + 38); for (let i = 0; i < n; i++) this.flat(b).tief(h); return this; },
  gelaender(dx, w, sl, h = 74) { return this.plat(dx, h - sl * dx, w, 'rail', { sl }); }      // sl = Gefälle des Bodens darunter, h = Höhe über dem Boden
});

const BONUS = {
  ost: {
    name: 'Inselflug', sub: 'Mit dem Drachen über Watt und Inseln', tempo: 1.88,
    build(b) {
      let nr = 0, reihe = 0; const ringe = (x, ...h) => { h.forEach((q, i) => b.ent('ring', x + i * 430, q, { wert: 2, reihe: ++reihe })); return b; };
      const watt = w => { b.mat = 'mud'; return b.flat(w); }, see = w => b.sea(w, 16);
      const insel = (name, w, h, fn) => { nr++; b.mat = 'sand'; b.slope(320, h * .55); b.mat = 'grass'; b.slope(260, h * .45); b.ent('insel', 90, undefined, { name, nr }); fn(w); b.flat(w); b.slope(260, -h * .45); b.mat = 'sand'; b.slope(340, -h * .55); };
      b.mat = 'grass'; b.zone({ mode: 'kite', bg: 'ost2', hot: 1 });
      b.d('oturm', 330, 0).d('fence', 560).d('sf', 120, 0).d('sf', 620, 1).flat(700).slope(400, -130);
      b.y = 730; ringe(500, 330, 420, 510); b.wave(300, 1500, 380, 80, 1, 12).d('kutter', 700, 1).d('seal', 1300).d('seal', 1370); watt(1900);
      b.ent('ballon', 900, 520); see(1100);
      insel('Borkum', 1300, 90, w => { b.d('oturm', 420, 0).d('sf', 700, 0).d('ghaus', 950, 1); ringe(300, 300, 180, 300); b.arc(600, 420, 500, 160, 7); });
      ringe(200, 420, 240, 120, 240, 420); b.d('kutter', 700, 0, { dy: 26 }); see(1500); b.ent('thermik', 600).arc(560, 260, 40, 0, 1).row(560, 380, 1).row(560, 500, 1).row(560, 620, 1).d('seal', 200); watt(900);
      insel('Juist', 1700, 80, w => { ringe(-100, 640, 700, 640, 480); b.wave(100, 1500, 200, 90, 1.5, 12).d('ghaus', 300, 0).d('fence', 560).d('ghaus', 900, 2).d('sf', 1250, 1); });
      ringe(260, 200, 360, 520, 680); b.d('kutter', 1000, 2, { dy: 26 }); see(1700);
      b.zone({ mode: 'kite', bg: 'ost1', hot: 1 }); insel('Norderney', 1500, 110, w => { b.mill(480); ringe(900, 330, 460); b.d('ghaus', 1000, 1).d('ghaus', 1240, 0).arc(300, 560, 600, 120, 8); });
      b.wave(100, 1700, 330, 130, 2, 16); ringe(520, 220, 420, 220); watt(1000); see(900);
      insel('Baltrum', 900, 70, w => { ringe(250, 210, 210); b.d('ghaus', 470, 2).d('sf', 780, 0).d('sf', 880, 1).ent('ballon', 900, 330); });
      b.ent('thermik', 500).row(460, 400, 1).row(460, 520, 1).row(460, 640, 1); ringe(900, 720, 720, 560, 400, 240); b.d('seal', 700).d('seal', 1500); watt(1300); see(1500);
      b.zone({ mode: 'kite', bg: 'ost2', hot: 1 }); insel('Langeoog', 1700, 130, w => { ringe(100, 220, 360, 500, 360); b.d('oturm', 850, 0).d('ghaus', 400, 0).d('fence', 1200).d('sf', 1400, 0).arc(900, 260, 600, 120, 8); });
      b.wave(0, 1800, 380, 170, 1.5, 18); ringe(700, 500, 290, 500); b.d('kutter', 800, 1, { dy: 26 }); see(2000);
      insel('Spiekeroog', 1200, 100, w => { ringe(0, 300, 200, 300); b.d('baum', 300, 1).d('baum', 480, 0).d('ghaus', 720, 1).d('baum', 960, 2); });
      ringe(200, 300, 300, 300, 300, 300); b.d('seal', 500).d('seal', 900).d('seal', 960).row(330, 300, 3, 60).row(760, 300, 3, 60).row(1190, 300, 3, 60); watt(1400); see(900);
      insel('Wangerooge', 700, 90, w => { ringe(-200, 420, 300); b.d('sf', 260, 1).arc(200, 200, 420, 90, 6); });
      // auch ganz oben gibt es etwas zu holen
      for (let x = 1500; x < b.x - 1200; x += 2500) for (let i = 0; i < 4; i++) b.stars.push({ x: x + i * 62, hug: 690 + 18 * Math.sin(i * 1.05) });
      b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'ost2', hot: 1 }); b.ent('landeplatz', 420, undefined, { art: 'decke' }).goal(900).d('oturm', 1160, 0).d('ghaus', 1450, 0).flat(2100);
    }
  },
  dus: {
    name: 'Skatepark am Rhein', sub: 'Halfpipes, Loopings und Downhill', tempo: 1.22, zug: .6,
    build(b) {
      // Bei hohem Tempo zeigen einzelne Sterne jeden Handlauf und jede Flugbahn.
      b.sternAbstand = 250;
      b.knapp = 1;      // weniger Sterne am Boden, mehr in Sprunghöhe: Nichtstun lohnt sich nicht
      b.mat = 'promenade'; b.zone({ mode: 'skate', bg: 'dus1', hot: 1 });
      b.d('laterne', 120).d('baum', 330, 0).turbo(420).flat(640).spur(520, 6).slope(520, -330).turbo(120).flat(420);
      for (let i = 0; i < 3; i++) b.spur(900, 4).mulde(900, 170).flat(130);                                   // Halfpipes
      b.d('laterne', 100).kick(200, 90).flug(5).flat(900).gelaender(60, 1700, 0).railspur(90, 112, 25, 66).d('baum', 500, 1).d('laterne', 1100).flat(2100);
      b.turbo(140).looping(620).d('laterne', 1000).flat(1250);
      b.turbo(60).uprail(330, 1000, .27).row(370, 84, 16, 58, .27).arc(1400, 330, 520, 60, 7).d('laterne', 200).d('baum', 1500, 0).flat(2150);      // Uprail: bergauf grinden, oben fliegt man ab
      b.slope(260, 110).flat(260).slope(260, -110).flat(200).spur(800, 3).mulde(1000, 210).flat(620).kick(220, 110).flug(5).gap(420, 'void').flat(500);
      b.turbo(80).looping(520).looping(1080).flat(1400);                                                    // Doppel-Looping
      b.plat(0, 74, 1500, 'rail').plat(1580, 150, 1500, 'rail').plat(3160, 226, 1700, 'rail').railspur(30, 112, 22, 66).railspur(1610, 188, 22, 66).railspur(3190, 264, 25, 66).ent('ballon', 5200, 180).flat(5400);
      b.turbo(100).spur(460, 4).flat(460).treppe(18, 118, 48).turbo(120).sprungspur(420, 480).flat(1500);                          // riesiges Stufenset mit Handlauf
      for (let i = 0; i < 2; i++) b.spur(800, 3).mulde(800, 190).flat(90);
      b.kick(220, 110).flug(5).flat(700);
      // Downhill durch die Altstadt
      b.mat = 'pflaster'; b.zone({ mode: 'skate', bg: 'dus1', hot: 1 });
      const gasse = (w, v) => { for (let x = 0, i = v; x < w - 200; i++) { const k = i % 8; b.d('haus', x + HAUSB[k] / 2, k, { gasse: 1 }); x += HAUSB[k] - 3; } };
      b.turbo(100).flat(300); gasse(2600, 0); b.sprungspur(900, 600).roll(2600, 780, 60, 3);
      b.kick(200, 100).tief(120).flug(5).roll(1500, 420).turbo(100); b.gelaender(120, 1500, .28).row(140, 90, 22, 62, -.28).roll(2000, 560); gasse(1900, 5); b.roll(1900, 800, 70, 2);
      b.kick(240, 130).tief(260).flug(5).gap(420, 'void').roll(1400, 420).flat(300).turbo(60).looping(520, 190).flat(1000);
      gasse(3000, 3); b.sprungspur(1100, 800, true).roll(3000, 1080, 110, 4).kick(240, 120).tief(200).flug(5).roll(1600, 520).flat(500);
      // Medienhafen
      b.mat = 'promenade'; b.zone({ mode: 'skate', bg: 'dus2', hot: 1 });
      b.d('baum', 200, 0).d('laterne', 420).turbo(500).flat(700).kick(200, 100).flug(5).gap(2130).plat(-1360, 0, 400, 'schiff', { ax: 0, ay: 10, T: 3 }).plat(-550, 10, 400, 'schiff', { ax: 0, ay: 10, T: 3, ph: .4 }).row(-1290, 56, 4, 80).arc(-910, 92, 495, 98, 5).row(-350, 66, 3, 70).flat(400);
      b.wurf(300, 1300, 0).ent('ring', 760, 330).flat(1700).mulde(900, 180).flat(120).turbo(200).looping(700).looping(1220, 190).flat(1700).kick(240, 130).flug(5).flat(900);
      b.zone({ mode: 'foot', bg: 'dus2', hot: 1 }); b.goal(90).d('baum', 400, 0).d('laterne', 640).d('baum', 980, 1).flat(1500);
    }
  },
  atl: {
    name: 'Dune du Pilat', sub: 'Mit dem Sandboard die Riesendüne hinunter', tempo: 1.69,
    build(b) {
      b.sternAbstand = 175;
      b.mat = 'sand'; b.zone({ mode: 'sand', bg: 'atl1', hot: 1 });
      b.d('ganiv', 130, 0).d('sign', 470).d('ganiv', 330, 1).flat(560).spur(1500, 7).slope(1500, -520).turbo(120).sprungspur(1080,620).spur(2400, 8).roll(2400, 620, 90, 3);
      b.kick(240, 110).tief(170).flug(8).slope(1700, -560).flat(160).turbo(60).slope(520, 170).kick(200, 90).tief(280).flug(9).gap(760, 'void').slope(1500, -480);
      // durch den Kiefernwald
      for (let x = 160; x < 2900; x += 230) b.d('kiefer', x, Math.round(x / 230), { dy: 40, s: 1 + (x % 5) * .08 }); b.sprungspur(500,475).spur(3000, 9).roll(3000, 760, 130, 3).ent('ballon', 420, 150);
      for (let i = 0; i < 3; i++) b.spur(900, 5).mulde(900, 180).tief(90).turbo(60).flat(140);
      b.wurf(120, 1350, 1).ent('ring', 640, 420).ent('ring', 1060, 300).tief(0).flat(400).roll(1700, 420).kick(220, 100).tief(140).flug(8).roll(900, 260);
      // der Steilhang
      b.zone({ mode: 'sand', bg: 'atl3', hot: 1 }); b.d('ganiv', 60, 0).turbo(200).flat(360).ent('fahrziel',2350,undefined,{art:'tempo',min:220}).spur(3400, 16).turbo(500).turbo(1700).slope(3400, -2300).turbo(100).flat(500).kick(280, 150).tief(300).flug(11).gap(1000, 'void').roll(1800, 520);
      b.spur(3000, 9).roll(3000, 700, 150, 4).kick(240, 120).tief(200).flug(9).slope(1500, -520).wurf(150, 1300, 1).ent('ring', 640, 400).flat(900).roll(1700, 330, 60, 2);
      // ausgleiten über das Wasser
      b.zone({ mode: 'sand', bg: 'atl2', hot: 1 }); b.sprungspur(80,930,true).turbo(60).slope(700, -110).spur(2400, 9).ent('whale', 900, undefined, { sea: 1 }).sea(2400, 16); b.mat = 'sand'; b.kick(260, 110).flug(8).d('ganiv', 550, 0).ent('parasol', 860, undefined, { v: 0 }).flat(1100);
      b.zone({ mode: 'foot', bg: 'atl2', hot: 1 }); b.goal(90).d('ganiv', 560, 1).flat(1500);
    }
  },
  lan: {
    name: 'Lavasurfen', sub: 'Auf dem Lavastrom den Vulkan hinunter', tempo: 1.81, lava: 1,
    build(b) {
      const strom = (w, drop, amp, n = 8) => { b.spur(w, n, 60); b.mat = 'sea'; const y = b.y; b._p(w, t => y + drop * t, t => amp * sat(t * 10) * sat((1 - t) * 10)); b.y = y + drop; b.mat = 'asche'; return b; };
      b.mat = 'asche'; b.zone({ mode: 'surf', bg: 'lan2', hot: 1 });
      b.d('lavastein', 220, 0).d('sign', 420).flat(560).slope(500, -160); b.sprungspur(1330,500); strom(2600, 420, 40);
      b.kick(240, 110).tief(120).flug(8).slope(700, -160).turbo(80); strom(2300, 640, 50); b.flat(120).wurf(80, 1300, 2).ent('ring', 620, 390).tief(60).flat(500).slope(600, -140);
      strom(3000, 700, 80, 9); b.kick(260, 130).tief(260).flug(9).gap(720, 'lava').slope(900, -240).turbo(100).flat(300);
      b.sprungspur(50,600); strom(2200, 900, 40); for (let i = 0; i < 3; i++) {
        b.flat(100).wurf(60,1000,2).tief(120);
        if (i===1) b.ent('fahrziel',960,520,{art:'feuer'});
        b.flat(700).slope(700,-160);
      }
      b.ent('ballon', 900, 240); strom(3400, 760, 95, 10); b.kick(240, 120).tief(200).flug(9).slope(1100, -420).turbo(80);
      b.zone({ mode: 'surf', bg: 'lan2', hot: 1 }); strom(3200, 1900, 30, 11); b.flat(160).kick(280, 150).tief(320).flug(11).gap(700, 'lava').slope(900, -300).ent('ring', -300, 300);
      strom(3000, 520, 90, 9); b.flat(120).wurf(80, 1350, 2).ent('ring', 560, 420).ent('ring', 980, 340).flat(1300).slope(700, -200); b.sprungspur(-30,875,true); strom(3200, 620, 60, 9);
      b.zone({ mode: 'surf', bg: 'lan3', hot: 1 }); b.kick(260, 130).tief(120).flug(9).slope(1000, -260).d('palme', 500, 0).d('casa', 900, 1).flat(1100);
      b.zone({ mode: 'foot', bg: 'lan3', hot: 1 }); b.goal(90).d('palme', 640, 0).d('palme', 820, 1).d('casa', 1080, 0).flat(1500);
    }
  },
  tur: {
    name: 'Fliegender Teppich', sub: 'Über Kuppeln und Lichter der Nacht', tempo: 1.72,
    build(b) {
      let reihe = 0; const Z = { mode: 'kite', bg: 'tur5', hot: 1, teppich: 1 }, see = w => b.sea(w, 12);
      const ringe = (x, ...h) => { h.forEach((q, i) => b.ent('ring', x + i * 430, q, { wert: 4, reihe: ++reihe })); return b; }, lampe = (x, h, v = 0) => b.ent('tmosaik', x, h, { v, seil: 60, r: 110, ballon: 1 });
      const insel = (w, h, fn) => { b.mat = 'sand'; b.slope(300, h * .6); b.mat = 'tplatz'; b.slope(220, h * .4); fn(w); b.flat(w); b.slope(220, -h * .4); b.mat = 'sand'; b.slope(300, -h * .6); };
      b.mat = 'tplatz'; b.zone(Z); b.d('tnpalme', 260, 0).ent('tpergola', 700, 0, { bw: 900 }).flat(1000); b.mat = 'sand'; b.slope(300, -90);
      ringe(200, 330, 430, 330); b.wave(200, 1500, 360, 90, 1, 12); lampe(1500, 300, 0); lampe(1660, 400, 1); lampe(1820, 500, 2); see(2100);
      insel(1700, 90, () => { b.d('tnhaus', 520, 0, { lang: 800 }).d('tnpalme', 1180, 0).d('tnpinie', 1500, 0); ringe(200, 460, 460, 300); lampe(1320, 220, 1); });
      ringe(300, 260, 420, 580, 420); lampe(520, 480, 2); lampe(960, 260, 0); lampe(1390, 720, 1); b.ent('thermik', 2000).row(1960, 420, 1).row(1960, 560, 1).row(1960, 700, 1); see(2600);
      insel(2100, 80, () => { b.ent('tturm', 600, 0, { bw: 640, deko: 1 }).d('tnpalme', 120, 0).d('tnpinie', 1080, 0).d('tnhaus', 1650, 0, { lang: 800 }); ringe(700, 620, 480, 620); lampe(1050, 300, 2); lampe(1050, 800, 0); b.arc(200, 500, 700, 260, 8); });
      b.wave(100, 2000, 420, 190, 2, 18); ringe(600, 560, 260, 560, 260); lampe(820, 410, 1); lampe(1250, 410, 2); lampe(1680, 410, 0); see(2700);
      insel(1900, 100, () => { b.d('tnhaus', 420, 0, { lang: 800 }).d('tnpinie', 980, 0).ent('tpergola', 1450, 0, { bw: 900 }); ringe(250, 430, 560, 430); lampe(460, 560, 1); lampe(890, 690, 2); b.row(1150, 300, 8, 70); });
      // Die Lichterflotte: jede Jacht schießt eine Rakete ab, mit Schwung über die Masten und unter den Funken durch
      for (const [i, x] of [500, 1350, 2200, 3050, 3900].entries()) b.ent('tyacht', x, 0, { z: i & 1 ? 1.15 : .9, nr: i }); ringe(500, 470, 300, 520, 300, 560, 300, 520, 300); lampe(715, 410, 1); lampe(1575, 410, 0); lampe(2435, 410, 2); lampe(3295, 410, 1); b.arc(500, 420, 850, 200, 6).arc(2200, 420, 850, 200, 6).arc(3900, 420, 500, 160, 5); see(4700);
      lampe(500, 300, 0); lampe(700, 380, 1); lampe(900, 460, 2); lampe(1100, 540, 0); lampe(1300, 620, 1); ringe(1500, 700, 560, 420); b.arc(1500, 620, 900, 60, 9); see(2800);
      b.mat = 'sand'; b.slope(300, 90); b.mat = 'tplatz'; b.zone({ mode: 'foot', bg: 'tur5', hot: 1 }); b.ent('landeplatz', 420, undefined, { art: 'decke' }).goal(900).d('tnpalme', 1180, 0).ent('tpergola', 1620, 0, { bw: 900 }).flat(2100);
    }
  },
  tha: {
    name: 'Dschungelrutsche', sub: 'Vom Wasserfall bis hinunter ans Meer', tempo: 1.75,
    build(b) {
      const bach = (w, drop, amp, n = 8) => { b.spur(w, n, 60); const m = b.mat; b.mat = 'sea'; const y = b.y; b._p(w, t => y + drop * t, t => amp * sat(t * 10) * sat((1 - t) * 10)); b.y = y + drop; b.mat = m; return b; };
      const wald = w => { for (let x = 120; x < w - 80; x += 330) b.d(['banane', 'kopalme', 'farn', 'brocken'][Math.round(x / 330) % 4], x, Math.round(x / 330) % 2, { dy: 14 }); return b.affe(190, 290); };
      b.mat = 'grass'; b.zone({ mode: 'surf', bg: 'tha2', hot: 1 });
      b.ent('wasserfall', 140, 0, { w: 220, h: 480 }).d('farn', 420, 1).flat(600).slope(500, -160); b.ent('fahrziel',1840,undefined,{art:'lotus'}); bach(2500, 460, 36);
      b.kick(240, 110).tief(140).flug(8); wald(500).slope(500, -120).turbo(80); b.sprungspur(1040,580); bach(2300, 700, 45); b.flat(140).kick(280, 150).spritzer(1300).ent('ring', 830, 765).flat(560).slope(400, -90);
      b.ent('fahrziel',2150,undefined,{art:'lotus'}); bach(3000, 720, 70, 9); b.kick(260, 130).tief(260).flug(9).gap(720).ent('wasserfall', -360, -60, { w: 260, h: 420 }); wald(500).slope(500, -140).turbo(100);
      b.zone({ mode: 'surf', bg: 'tha2', hot: 1 }); b.sprungspur(330,630); bach(3200, 1900, 30, 11); b.flat(120).kick(280, 150).tief(320).flug(11).gap(700).slope(500, -160).ent('ring', -300, 300);
      for (let i = 0; i < 3; i++) { if (i === 1) b.flat(80).kick(260, 140).spritzer(1150).flat(560).slope(360, -70); else b.flat(120).wurf(220, 1050, 4).tief(0).flat(260).slope(360, -70); bach(1150, 260, 30, 5); }
      b.ent('ballon', 900, 240); b.sprungspur(1610,845,true); bach(3200, 640, 85, 10); b.kick(240, 120).tief(200).flug(9); wald(500).slope(500, -170).turbo(80); b.ent('fahrziel',2130,undefined,{art:'lotus'}); bach(2400, 820, 40);
      b.mat = 'sand'; b.zone({ mode: 'surf', bg: 'tha3', hot: 1 }); b.kick(260, 130).tief(160).flug(9).slope(900, -200).turbo(100).flat(200); b.ent('ring', 700, 320).ent('ring', 1100, 240).ent('ballon', 1700, 260); bach(3000, 60, 100, 10); b.kick(260, 120).flug(8).d('kopalme', 520, 0).d('huette', 820).flat(1200);
      b.zone({ mode: 'foot', bg: 'tha3', hot: 1 }); b.goal(90).d('kopalme', 620, 1).flat(760).brettschaukel(360, { land: 1 }).d('kopalme', 240, 2).flat(500);
    }
  },
  boss: {
    name: 'Regenbogenbahn', sub: 'Die Rutsche über den Gewitterwolken', tempo: 1.69,
    build(b) {
      b.mat = 'bogen'; b.zone({ mode: 'sand', bg: 'boss2', hot: 1 });
      b.flat(500).spur(1500, 7).slope(1500, -480).turbo(100).spur(2400, 8).roll(2400, 560, 110, 3).turbo(160).looping(640, 180).flat(1150);
      b.kick(240, 120).tief(200).flug(9).gap(800, 'void').roll(1500, 380); for (let i = 0; i < 3; i++) b.spur(900, 5).mulde(900, 190).flat(120);
      b.mat = 'cloud'; b.flat(200).wurf(100, 1300, 3).ent('ring', 560, 420).ent('ring', 960, 330).flat(700).wurf(700, 1300, 3).flat(1300).slope(900, -260);
      b.mat = 'bogen'; b.turbo(100).looping(560).looping(1120, 190).looping(1720, 220).flat(2300).spur(3000, 9).roll(3000, 900, 120, 4).kick(260, 130).tief(300).flug(10).gap(650, 'void').slope(1400, -400).flat(200);
      // Sternenflug
      b.mat = 'cloud'; b.zone({ mode: 'kite', bg: 'boss2', hot: 1 }); for (const [x, h] of [[400, 260], [830, 400], [1260, 540], [1690, 400], [2120, 260], [2900, 200], [3330, 420], [3760, 640], [4190, 420], [4620, 200]]) b.ent('ring', x, h);
      b.wave(500, 1600, 330, 150, 1, 16).ent('thermik', 2560).row(2520, 420, 1).row(2520, 540, 1).row(2520, 660, 1).wave(2900, 1800, 400, 230, 1, 18).bumps(5000, 60, 5).flat(200);
      b.mat = 'bogen'; b.zone({ mode: 'sand', bg: 'boss2', hot: 1 }); b.turbo(300).flat(500).spur(3000, 11).slope(3000, -1800).turbo(100).flat(500).looping(200, 200).flat(300).kick(280, 150).tief(260).flug(11).gap(900, 'void').roll(1800, 420, 80, 2).kick(260, 130).flug(9).flat(900);
      b.mat = 'cloud'; b.zone({ mode: 'foot', bg: 'boss2', hot: 1 }); b.goal(90).flat(1500);
    }
  }
};
for (const k in BONUS) Object.assign(BONUS[k], { bonus: 1, id: k, gem: LEVELS[k].gem, song: 'bonus', item: LEVELS[k].item, itemName: LEVELS[k].itemName });
const bonusStoffe = id => ({ ost: ['sand'], dus: ['promenade'], atl: [], kor: [], lan: ['asche'], tha: [], tur: ['sand', 'tplatz'], boss: ['bogen'] })[id];      // Bodentexturen, die das Hauptlevel nicht hat

// ---------- Tor, Schilder, Turbo, Looping, Katapult, Aufwind ----------
Object.assign(E, {
  sprungpfeil: {
    u() {},
    d(c,e,t) {
      // Gleicher Pfeil wie auf der Sprungtaste, zweimal für den Salto.
      const y=G.L.ground(e.x,t);
      c.save(); c.translate(e.x,y);
      const p=new Path2D();
      p.moveTo(-26,-25);p.lineTo(0,-50);p.lineTo(26,-25);
      p.lineTo(11,-25);p.lineTo(11,-10);p.lineTo(-11,-10);p.lineTo(-11,-25);p.closePath();
      c.lineJoin='round';
      for(let i=0;i<(e.doppelt?2:1);i++){
        c.lineWidth=9;c.strokeStyle=INK;c.stroke(p);
        c.lineWidth=4;c.strokeStyle='#ffae22';c.stroke(p);
        c.fillStyle='#fffade';c.fill(p);c.translate(0,-43);
      }
      c.restore();
    }
  },
  portal: {
    u(e) {
      if (e.zu || G.blende || G.st !== 'play') return;
      if (e.nur?.lichter && !lichtProbe(e)) return;
      if (e.nur && e.nur.a > .5) return;
      for (const p of G.P) if (!p.bub && !p.ko && (!e.nur || p.innen===e.nur)
        && Math.abs(p.x - e.x) < 46 && p.y > e.y - 90 && p.y < e.y + 14) {
        e.zu = 1;
        blende(e.x, e.y - 74, () => bonusRein(e)); return;
      }
      if (Math.random() < .3) part({ x: e.x + rand(-60, 60), y: e.y - rand(10, 150), vy: rand(-70, -20), l: .8, r: rand(3, 6), c: pick(FARBEN), k: 'star' });
    },
    d(c, e, t) {
      if (e.nur?.lichter && !lichtBild(c,e,t)) return;
      const y = e.y - 76; if (e.zu) { c.globalAlpha = .75; froh(c, e.x, e.y - 40 + Math.sin(t * 2) * 4, .8); c.globalAlpha = 1; return; }
      glow(c, e.x, y, 210, '#fff2b0', .8); rays(c, e.x, y, 170, t * 14, .9); toon(c, [[el(e.x, y, 62, 74), '#fff']], 5);
      c.save(); c.translate(e.x, y); c.scale(1, 1.2); for (let i = 0; i < 6; i++) { c.fillStyle = FARBEN[i]; const r = 60 - i * 9; c.beginPath(); for (let a = 0; a <= TAU + .01; a += TAU / 84) c.lineTo(Math.cos(a) * r * (1 + .05 * Math.sin(a * 5 + t * 4 + i)), Math.sin(a) * r * (1 + .05 * Math.sin(a * 5 + t * 4 + i))); c.fill(); } c.restore();
      put(c, 'star', e.x, y, Math.floor(t * 9) % 12, 1.1);
    }
  },
  insel: {
    u(e) { if (!e.da && G.P[0].x > e.x) { e.da = 1; pop(e.x + 120, G.P[0].y - 150, `${e.name}!`, '#ffe14a', 46); Sound.play('check'); } },
    d(c, e) { const w = 34 + e.name.length * 17; toon(c, [[rr(e.x - w / 2 + 10, e.y - 96, 9, 98, 3), '#8a5a30'], [rr(e.x + w / 2 - 19, e.y - 96, 9, 98, 3), '#8a5a30'], [rr(e.x - w / 2, e.y - 126, w, 50, 9), '#fffdf4']], 3.6); c.fillStyle = '#1f6fb8'; c.font = 'italic 800 34px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(e.name, e.x, e.y - 90); }
  },
  turbo: {
    u(e) { for (const p of G.P) if (p.gr && Math.abs(p.x - e.x) < 70 && Math.abs(p.y - e.y) < 60 && !((p.boost || 0) > .9)) { p.boost = 1.15; p.vx = Math.max(p.vx, G.bonus?.zug ? 700 : 820); Sound.play('dash'); burst(p.x - 30, p.y - 14, 10, ['#ffe14a', '#fff', '#ff9a3c'], { k: 'star', v: 260 }); } },
    d(c, e, t) { const s = clamp((G.L.raw(e.x + 40) - G.L.raw(e.x - 40)) / 80, -1.5, 1.5) || 0; c.save(); c.transform(1, s, 0, 1, e.x, e.y); toon(c, [[pl(-76, 3, -66, -9, 66, -9, 76, 3), '#27304f']], 3.4); for (let i = 0; i < 4; i++) { const an = Math.floor(t * 12) % 4 === i, x = -52 + i * 30; c.fillStyle = an ? '#fff' : '#ffc928'; c.fill(pl(x - 8, 0, x + 4, 0, x + 14, -3.5, x + 6, -7, x - 6, -7, x + 4, -3.5)); } c.restore(); glow(c, e.x, e.y - 14, 90, '#ffc928', .45); }
  },
  looping: {
    u(e) { e.n = e.n || []; for (const p of G.P) if (!e.n[p.i] && p.x >= e.x - 4 && p.x < e.x + 80 && !p.bub) { e.n[p.i] = 1; if ((p.gr || p.y > e.y - 150) && !p.on && !p.loop && ['skate', 'sand'].includes(p.mode)) { p.loop = { x: e.x, y: e.y, R: e.R, a: 0 }; p.dash = 0; p.gr = false; p.tr = null; p.rot = p.rv = 0; Sound.play('trick'); } } },
    d(c, e, t, vorn) {
      const R = e.R, y = e.y - R, bunt = G.id === 'boss'; if (!vorn) for (const s of [-1, 1]) { ln(c, INK, 13, e.x + s * (R + 8), y + 20, e.x + s * (R + 46), e.y + 6); ln(c, '#8f9bb8', 7, e.x + s * (R + 8), y + 20, e.x + s * (R + 46), e.y + 6); ln(c, '#c9d2e6', 2.4, e.x + s * (R + 7), y + 20, e.x + s * (R + 45), e.y + 4); toon(c, [[rr(e.x + s * (R + 46) - 16, e.y - 1, 32, 11, 4), '#ffc928']], 3); }
      const k = (w, r, q) => { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.arc(e.x, y, r, 0, TAU); c.stroke(); }; if (bunt) { k(44, R + 21, INK); FARBEN.forEach((q, i) => k(6.6, R + 4 + i * 6.4, q)); k(3, R + 2, '#fff'); } else { const bg = (w, r, q, a0, a1) => { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.arc(e.x, y, r, a0, a1); c.stroke(); }; k(31, R + 13, INK); k(23, R + 13, '#c9d2e6'); bg(9, R + 7, '#97a3c4', -.35, 2.5); bg(5, R + 7, '#fff', 3.3, 4.6); k(7, R + 20, '#fff'); c.setLineDash([24, 24]); k(7, R + 20, '#ff5a5f'); c.setLineDash([]); c.lineCap = 'butt'; k(1.6, R + 16, INK);
        for (let i = 0; i < 16; i++) { const a = (i + .5) * TAU / 16, X = e.x + Math.cos(a) * (R + 9), Y = y + Math.sin(a) * (R + 9); c.fillStyle = INK; dot(c, X, Y, 4.6); c.fillStyle = '#e8edf8'; dot(c, X, Y, 2.8); } }
    }
  },
  katapult: { // v: 0 Sprungfeder, 1 Windstoß, 2 Geysir, 3 Wolke, 4 Sprungblume, 5 Elefant mit Dauerstrahl
    u(e, dt) {
      e.n = e.n || []; e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-5 * dt));
      for (const p of G.P) if (!e.n[p.i] && !p.bub && Math.abs(p.x - e.x) < 60 && p.y > e.y - [70, 260, 230, 90, 70, 900][e.v || 0]) { e.n[p.i] = 1; e.sq = 1; p.vy = -e.up; p.gvy = 0; p.gr = false; p.on = null; p.dj = true; p.air = 0; p.boost = 1; p.rot = 0; p.tr = null; if (p.mode !== 'surf') { p.rv = TAU / .8; p.trick = 1; } shake(6); Sound.play('boing'); Sound.play('geyser'); if (e.v === 5) burst(p.x, p.y, 22, ['#fff', '#bdefff', '#7cd4f5'], { v: 420, up: 260, g: 900, k: 'spray' }); burst(p.x, p.y, e.v === 5 ? 8 : 20, e.v === 2 ? ['#fff', '#dfe8f2'] : ['#fff', '#ffe14a', '#8ff0ff'], { v: 380, k: 'star' });  }
      if (e.v === 1) part({ x: e.x + rand(-60, 40), y: e.y - rand(0, 30), vx: rand(60, 220), vy: rand(-620, -260), l: .7, r: rand(6, 13), c: pick(['#ffeec2', '#fff']), k: 'puff' });
    },
    d(c, e, t) {
      const q = e.sq || 0; if (e.v === 3) { froh(c, e.x, e.y - 24 + q * 14, 1.25 - q * .1); return; } if (e.v === 2) { saeule(c, e.x, e.y, 200 + q * 110 + Math.sin(t * 7) * 12, 0, t, 'dampf'); if (SPR.dampfloch0) put(c, 'dampfloch', e.x, e.y + 4, 0, 1.2); return; }
      if (e.v === 1) { c.save(); c.translate(e.x, e.y + 6); c.scale(Math.floor(t * 7) & 1 ? -1 : 1, 1 + Math.sin(t * 9) * .05 + q * .25); put(c, 'boee', 0, 0); c.restore(); return; }
      c.save(); c.translate(e.x, e.y + 5); c.scale(1 - q * .08, 1 + q * .55); put(c, 'feder', 0, 0); c.restore();
    }
  },
  thermik: {
    u(e, dt) { for (const p of G.P) if (!p.bub && p.mode === 'kite' && Math.abs(p.x - e.x) < 120) { p.vy = lerp(p.vy, -820, 1 - Math.exp(-9 * dt)); if (!e.an) { e.an = 1; Sound.play('geyser');  } } if (Math.random() < .5) part({ x: e.x + rand(-110, 110), y: e.y - rand(0, 620), vy: rand(-460, -260), l: .8, r: rand(4, 9), c: '#fff', k: 'puff' }); },
    d(c, e, t) { for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1, a = Math.min(1, Math.sin(u * Math.PI) * 1.6); c.save(); c.globalAlpha *= a; c.translate(e.x + (i - 1) * 46, e.y + 40 - u * 520); c.scale(Math.floor(t * 7 + i) & 1 ? -1 : 1, 1); put(c, 'boee', 0, 0); c.restore(); } }
  }
});
E.katapult.d = (alt => function (c, e, t) { if (e.v === 5) { elefantBild(c, e, t, 203 * ELE + 225 + Math.sin(t * 9) * 12 + (e.sq || 0) * 60); return; } if (e.v !== 4) { alt.call(this, c, e, t); return; } const q = e.sq || 0; shadow(c, e.x, e.y - 2, 100); c.save(); c.translate(e.x, e.y + 5); c.rotate(Math.sin(t * 2 + e.x) * .012); put(c, 'blume', 0, 0, q > .55 ? 1 : 0, 1, 1 + (q > .55 ? 0 : Math.sin(q * 18) * q * .5)); c.restore(); })(E.katapult.d);      // v 4: Sprungblume
// Der Bahnteil, auf dem man links wieder herunterkommt, liegt näher am Auge: man fährt hinter ihm in den Looping hinein
function loopingVorn(c) { for (const e of G.act) if (e.type === 'looping') { c.save(); c.beginPath(); c.rect(e.x - e.R - 70, e.y - e.R, e.R + 64, e.R - 2); c.clip(); c.beginPath(); c.arc(e.x, e.y - e.R, e.R + 60, 0, TAU); c.clip(); E.looping.d(c, e, 0, 1); c.restore(); } }
HINTEN.looping = HINTEN.turbo = HINTEN.thermik = HINTEN.insel = 1;

function loopFahrt(p, dt) { // einmal innen im Kreis herum
  const l = p.loop, v = Math.max(p.vx, 860); l.a += v * dt / l.R; p.ph += dt * v / 230; if (p.pad.jp < 1) p.pad.jp = 9; if (Math.random() < .5) part({ x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-60, 60), l: .4, r: 4, c: pick(FARBEN), k: 'star' });
  if (l.a >= TAU) { p.loop = null; p.x = l.x + 2; p.y = G.L.ground(p.x, G.t); p.gr = true; p.gvy = 0; p.tilt = 0; p.vx = Math.max(v, 960); p.boost = 1; addStars(p, 3); pop(p.x + 60, p.y - 170, '+3', '#ffe14a', 40); Sound.play('trick'); return; }
  p.x = l.x + Math.sin(l.a) * l.R; p.y = l.y - l.R + Math.cos(l.a) * l.R; p.tilt = -l.a; p.vy = 0; p.gr = false; p.on = null;
  const bx = l.x + Math.sin(l.a) * (l.R - 52), by = l.y - l.R + Math.cos(l.a) * (l.R - 52); for (const s of G.nstars) if (!s.got && Math.hypot(s.x - bx, s.y - by) < 60) takeStar(s, p);      // der Körper zeigt im Kreis nach innen
}

// ---------- Hinein und wieder heraus ----------
const MERKEN = ['L', 'rng', 't', 'ft', 'kq', 'stars', 'items', 'time', 'check', 'zone', 'bgA', 'bgB', 'bgT', 'millA', 'lava', 'malZeit'];
function umzug(o) { // Bühne leeren und neu besetzen
  Object.assign(G, { st: 'play', parts: [], pops: [], shots: [], hail: [], act: [], solid: [], sper: [], near: [], nstars: [], boss: null, wallL: 0, wallR: 0, goal: null, winT: 0, shown: 0, stop: 0, ...o }); chunks.clear(); if (G.buddy) Object.assign(G.buddy, { i: 0, o: null });
  document.body.classList.toggle('bonus', !!G.bonus); Input.clear(); UI.liegen();
}
const hinstellen = (p, x, y) => Object.assign(p, { x, y, vx: 0, vy: 0, f: 1, gr: false, on: null, croc: null, dash: 0, loop: null, tr: null, trick: 0, rot: 0, rv: 0, tilt: 0, st: 0, schirm: 0, duck: 0, bub: null, ko: 0, hurt: 0, boost: 0, spr: 0, gvy: 0, slope: 0, air: 0, mode: 'foot', trail: [], ghosts: [], innen: null, hp: Math.max(1, p.hp) });
function bonusRein(tor) { // tor: das Tor im Hauptlevel, oder null beim Start von der Levelauswahl
  if (tor) { G.haupt = { tor, P: G.P.map(p => ({ safe: p.safe, stark: p.stark, hp: p.hp, ko: p.ko || p.bub?.ko || 0,
    sz: p.sz, blase: p.blase, lade: p.lade, dcd: p.dcd, kcd: p.kcd, kn: p.kn, starkM: p.starkM })) }; for (const k of MERKEN) G.haupt[k] = G[k]; }
  const f = Save.d.bonus[G.id]; if (!f) { Save.d.bonus[G.id] = { s: 0, v: 0 }; Save.put(); } bonusNeu();
}
// Probefahrt mit halb gedrücktem Rechts über die ganze Strecke, unsichtbar beim Start: Wo sie abhebt, liegen die Sterne genau auf der Flugbahn, passend zum Tempo des Levels
function probefahrt(L) {
  // Die Probefahrt darf weder den Spieler noch die Abklingzeit seiner Kraft ändern.
  const team=G.P, p=new Player(team[0].who,0), W = [], { play, loop } = Sound, u = e => E[e.type].u(e, 1 / 60), B = L.ents.filter(e => ['turbo', 'looping', 'katapult'].includes(e.type)), x1 = Math.min(L.goalX, L.len - 200); Sound.play = Sound.loop = () => { };
  try {
    G.P=[p];
    hinstellen(p, 200, L.ground(200, 0)); p.pad.r = .5; for (let i = 0; i < 9000 && p.x < x1; i++) {
      const m = zoneAt(p.x).mode; if (m === 'kite' || m === 'foot') { p.x += 20; p.y = L.ground(p.x, 0); p.gr = true; p.vy = 0; continue; }
      p.mode = m; p.inv = 9; G.near = L.plats.filter(q => q.x < p.x + 300 && q.x + q.w > p.x - 300); stepRide(p, 1 / 60, m); if (p.bub) { p.bub = null; const g = L.gaps.find(g => g.x1 > p.x - 200 && g.x0 < p.x + 200); p.x = (g ? g.x1 : p.x) + 60; p.y = L.ground(p.x, 0); p.gr = true; }
      for (const e of B) if (Math.abs(e.x - p.x) < 200) u(e); W.push({ x: p.x, y: p.y, luft: !p.gr && !p.on && !p.loop && !p.bub });
    }
  } finally { G.P=team; p.pad.r = 0; Object.assign(Sound, { play, loop }); }
  for (const e of B) { e.n = null; e.sq = 0; }
  const bei = x => { let a = 0, b = W.length - 1; while (a < b) { const m = (a + b) >> 1; W[m].x < x ? a = m + 1 : b = m; } return a; }, hoch = x => { const i = bei(x), a = W[Math.max(0, i - 1)], b = W[i]; return b.x > a.x ? lerp(a.y, b.y, sat((x - a.x) / (b.x - a.x))) : b.y; };
  if (!W.length) return;
  if (!L.probe) { // Turbofelder unter der Flugbahn rücken hinter die Landung, Ringe hinter einer Schanze auf die Flugbahn; danach wird noch einmal gefahren
    L.probe = 1; let neu = 0; for (const e of L.ents) { const i = bei(e.x), w = W[i]; if (!w || Math.abs(w.x - e.x) > 60 || !w.luft) continue; if (e.type === 'turbo') { let j = i; while (j < W.length - 1 && W[j].luft) j++; const x = W[j].x + 110; if (x - e.x < 1500 && [-70, 0, 70].every(d => L.raw(x + d) < 1e8) && !L.ents.some(q => q !== e && ['turbo', 'looping', 'katapult'].includes(q.type) && Math.abs(q.x - x) < 260)) { e.x = e.x0 = x; e.y = e.y0 = L.raw(x); neu = 1; } } else if (e.type === 'ring' && zoneAt(e.x).mode !== 'kite') e.y = e.y0 = hoch(e.x) - 60; }
    if (neu) return probefahrt(L);
  }
  for (const s of L.stars) if (s.hug) { const w = W[bei(s.x)]; if (Math.abs(w.x - s.x) < 40 && w.luft && L.ground(s.x, 0) - w.y > 24) Object.assign(s, { y: hoch(s.x) - (L.knapp ? 190 : 52), hug: 0, fl: 0, bahn: 1 }); }
  for (const b of L.bahnen) {
    let i = bei(b.x);
    while (i < W.length && !W[i].luft && W[i].x < b.x + 200) i++;
    if (i >= W.length) continue;
    let j = i;
    while (j < W.length - 1 && W[j].luft) j++;
    const a = W[i].x + 70, z = W[j].x - 50, blau = L.knapp, n = Math.min(blau ? 3 : b.n, Math.floor((z - a) / 76) + 1);
    for (let k = 0; k < n; k++) {
      const x = blau ? lerp(a, z, .3 + k * .2) : lerp(a, z, n > 1 ? k / (n - 1) : .5), y = hoch(x) - (blau ? 190 : 52);      // im Skatepark liegt die Spur über der Flugbahn: nur mit eigenem Sprung zu holen
      // Eine bereits auf die Flugbahn gerückte Bodenspur hat Vorrang.
      if (L.raw(x) - y < 58 || L.stars.some(s => Math.hypot(s.x - x, s.y - y) < 34)) continue;
      L.stars.push({ x, y, bahn: 1, ...blau && { hoch: 1 } });
    }
  }
}
// Beim Abheben gleiten die Sterne der Flugbahn sanft auf die Bahn, die man wirklich fliegt (schneller, gebremst oder mit Absprung)
function flugsterne(p, dt) {
  if (p.gr || p.on || p.loop || p.bub) { p.fs = 0; p.fy = p.y; return; } if (G.L.knapp && !p.selbst) return; p.fs = (p.fs || 0) + dt; if (p.fs < .5 && G.nstars.some(s => s.bahn && s.x > p.x)) { let x = p.x, y = p.y, v = p.vy, T = 0; const S = G.nstars.filter(s => s.bahn && !s.got && s.x > x).sort((a, b) => a.x - b.x); while (T < 1.9 && S.length) { T += 1 / 60; v += (v < 0 && p.pad.j ? 1750 : 2300) / 60; x += p.vx / 60; y += v / 60; const g = G.L.ground(x, G.t); if (y > (g === Infinity ? p.fy + 40 : g) || (v > 0 && G.near.some(q => !q.gone && x > q.x && x < q.x + q.w && y >= oben(q, x) && y - v / 60 <= oben(q, x) + 4))) break; while (S.length && S[0].x <= x) { const s = S.shift(); if (G.bonus || Math.abs(s.y - y + 52) < 260) s.zy = y - 52; } } }
  for (const s of G.nstars) if (s.zy !== undefined && !s.mag) s.y = lerp(s.y, s.zy, 1 - Math.exp(-11 * dt));
}
function sprungsterne(L) {
  // Abstand als Anteil der Strecke zum Ring, Höhe über dem Absprung.
  // Die Lücke am Scheitel lässt den Ring frei.
  const einfach=[[.25,143],[.5,205],[.72,244],[1.27,220],[1.50,168],[1.72,96]];
  const salto=[[.18,150],[.38,225],[.57,290],[.78,370],[1.22,354],[1.40,250],[1.58,115]];
  L.sprungringe = [];
  for(const a of L.ents.filter(e=>e.type==='sprungpfeil')){
    const y=a.y-L.seaAmp(a.x)*.2;
    const x=a.x+a.weite, h=y-(a.doppelt?398:248);
    const ring = {type:'ring',x,x0:x,y:h,y0:h,sprungring:true};
    L.sprungringe.push(ring);
    L.ents.push(ring);
    // Die Bodenspur setzt hinter der Landung wieder ein.
    L.stars=L.stars.filter(s=>s.x<a.x-114||s.x>a.x+1.86*a.weite);
    for(const [f,z] of a.doppelt?salto:einfach)
      L.stars.push({x:a.x+f*a.weite,y:y-z,sprung:true});
  }
}
// Die drei kleinen Sterne über dem Reifen zeigen das gemeinsame Ziel.
// Nur diese markierten Ringe zählen, auch wenn man einen gewöhnlichen Ring trifft.
function ringKrone(c,e) {
  const ringe=G.L.sprungringe;
  c.save();
  c.lineJoin='round';
  for(let i=0;i<ringe.length;i++){
    const x=e.x+(i-1)*25, y=e.y-(i===1?101:94);
    const stern=starPath(12,6,5,x,y);
    c.lineWidth=4; c.strokeStyle=INK; c.stroke(stern);
    c.fillStyle=ringe[i].done?'#ffda26':'#cffbff'; c.fill(stern);
  }
  c.restore();
}
function sprungTreffer(e,p,wert) {
  const L=G.L, n=L.sprungringe.filter(r=>r.done).length;
  const voll=n===L.sprungringe.length;
  if(voll){
    L.jubel=G.time;
    addStars(p,30);
    Sound.play('item');
  }
  pop(e.x+90,e.y-92,n+'/3  +'+(wert+(voll?30:0)),voll?'#ffe14a':'#8ff0ff',38,1);
}
function sternenschweif(dt) {
  const farben=G.id==='lan'?['#ff6530','#ffcf33']:G.id==='tha'?['#65ffcb','#f68aff']:['#8ff0ff','#ffe14a'];
  for(const p of G.P) if(!p.bub && !p.ko && Math.random()<dt*52)
    part({x:p.x-30,y:p.y-rand(6,42),vx:p.vx*.48,vy:rand(-165,35),g:240,l:.48,
          k:'star',w:6,r:rand(3,8),c:pick(farben)});
}
// Kleine Aufgaben am Streckenrand. Im Koop können beide auslösen,
// auch wenn das erste Kind schon vorbeigefahren ist.
E.fahrziel = {
  u(e) {
    if (e.done || G.st !== 'play') return;
    const L=G.L;
    for (const p of G.P) {
      if (p.ko || p.bub) continue;
      const dx=p.x-e.x;
      let y=L.ground(e.x,G.t)-42, text;
      if (e.art==='tempo') {
        if (Math.abs(dx)>40) continue;
        const v=kmh(p.vx);
        e.messung=Math.max(e.messung||0,v);
        if (v<e.min) continue;
        text=v+' km/h';
      } else if (e.art==='feuer') {
        y=e.y;
        if (Math.hypot(dx,p.y-52-y)>86) continue;
        text='Feuerstern!';
      } else {
        if (Math.abs(dx)>90 || !p.gr || !p.duck) continue;
        text='Lotus '+(1+L.fahrziele.filter(q=>q.done).length)+'/3';
      }
      e.done=true;
      // Der hohe Salto überspringt bis zu sieben Sterne der unteren Bahn.
      const wert=e.art==='lotus'?2:e.art==='feuer'?12:6;
      addStars(p,wert);
      pop(e.x+100,y-106,text+'  +'+wert,'#ffe14a',36,1.1);
      const farben=e.art==='lotus'?['#ff82cc','#fff','#acff74']:
        e.art==='feuer'?['#ff6d2d','#ffe14a','#fff']:['#8ff0ff','#ffe14a','#fff'];
      burst(e.x,y,24,farben,{k:'star',v:410,up:150});
      Sound.play('item');
      break;
    }
  },
  d(c,e,t) {
    c.save();
    if (e.art==='tempo') {
      c.translate(e.x,G.L.ground(e.x,t));
      ln(c,INK,13,0,0,0,-184); ln(c,'#f8f2d4',7,0,0,0,-184);
      toon(c,[[rr(-75,-222,150,82,13),'#1a2e50']],4);
      for (let i=0;i<12;i++)
        for (let j=0;j<2;j++) {
          c.fillStyle=(i+j)%2?'#fdfae9':'#213655';
          c.fillRect(-66+i*11,-169+j*11,11,11);
        }
      schrift(c,String(e.messung??e.min),0,-178,44,e.done?'#87ff97':'#ffe14a');
    } else if (e.art==='feuer') {
      if (!e.done) {
        c.translate(e.x,e.y);
        glow(c,0,0,130,'#ffb531',.86);
        rays(c,0,0,85,t*30,.7);
        c.rotate(Math.sin(t*5)*.12);
        toon(c,[[starPath(52,29),'#ff6121']],4);
        toon(c,[[starPath(40,22),'#ffe447']],2);
        c.fillStyle='#fffcbd'; c.fill(starPath(27,14));
      }
    } else {
      c.translate(e.x,G.L.ground(e.x,t)-6);
      c.rotate(Math.sin(t*3)*.07);
      glow(c,0,-16,78,'#fff291',.7);
      toon(c,[[el(-18,1,31,9,.12),'#63c24b'],[el(18,1,31,9,-.12),'#85e957']],3);
      for(const i of [-2,2,-1,1,0]) {
        const a=i*(e.done ? .67 : .32);
        toon(c,[[el(22*Math.sin(a),-20*Math.cos(a)-6,11,23,a),i?'#fb75b8':'#ffd5ec']],2.4);
      }
      if(e.done) toon(c,[[el(0,-14,13,8),'#ffda57']],2);
    }
    c.restore();
  }
};
function fahrhinweis(c,L) {
  // Am Bildschirm verankert, damit auch auf dem Steilhang Zeit zum Lesen bleibt.
  const e=L.fahrziele.find(q=>!q.done && G.P.some(p=>!p.ko&&!p.bub &&
    p.x<=q.x && q.x-p.x<(q.art==='tempo'?2720:1640)));
  if (!e || G.time<1.6) return;
  const feuer=e.art==='feuer';
  const jetzt=feuer && G.P.some(p=>!p.ko&&!p.bub && e.x-p.x<=720 && p.x<=e.x);
  const text=e.art==='tempo'?'↓  Tempo '+e.min+' km/h':feuer?
    (jetzt?'↑  Jetzt!':'Salto am 2. Geysir'):'↓  Lotus öffnen';
  c.save();
  c.translate(VW*.5,VH*(feuer ? .69 : .23));
  schrift(c,text,0,0,Math.min(37,VW*.038),'#fff4a8');
  c.restore();
}
function bonusNeu() {
  // Auch ein Neustart im Pausenmenü beginnt mit der Ausrüstung vom Eingang.
  if (G.haupt) G.P.forEach((p,i) => Object.assign(p,G.haupt.P[i]));
  if (G.id === 'kor') return Tauchen.start();
  const D = BONUS[G.id], L = buildLevel(G.id, D); L.lavasee = D.lava; L.mittel = mittelHoehe(L);
  umzug({ bonus: D, L, t: 0, kq: [], rng: strecken(L), stars: 0, boden: 0, items: [0, 0, 0], time: 0, check: null, zone: null, lava: null, bgA: null, bgB: null, spitze: 0 });
  for (const e of L.ents) if (e.type === 'mill') for (let k = 0; k < 4; k++) L.plats.push({ kind: 'fluegel', w: 116, x: e.x, y: e.y, x0: e.x, y0: e.y, dx: 0, dy: 0, rot: { x: e.x, y: e.y + 62, r: 232 * e.s * .92 - 8, a: k * TAU / 4 } });
  probefahrt(L); sprungsterne(L);
  L.fahrziele=L.ents.filter(e=>e.type==='fahrziel');
  Object.assign(G, { stars: 0, boden: 0, parts: [], pops: [] }); G.cam.sh = 0; for (const p of G.P) hinstellen(p, 200 - p.i * 70, L.ground(200 - p.i * 70, 0)); for (const p of G.P) { p.mode = zoneAt(p.x).mode; p.dcd = 0; p.gr = true; p.nass = L.isSea(p.x); } if (G.buddy) Object.assign(G.buddy, { i: 0, o: null, ab: 0, a: 1 }); setBG(L.zones[0].bg); G.zone = null; camera(0); camSnap(); for (let i = 0; i < 60; i++) camera(1 / 30); G.nstars = G.near = G.solid = []; buddyStep(0); Music.play('bonus'); UI.hudInit(); UI.hud();
}
function bonusTempo() {
  let tempo=0;
  for(const p of G.P) if(!p.bub && !p.ko) tempo=Math.max(tempo,p.vx);
  return tempo;
}
function bonusZiel() { clearTimeout(UI.kt); $('kette').classList.remove('an');
  $('tipp').classList.remove('an');
  const x = G.L.goalX, y = G.L.goalY, d = Save.d, b = d.bonus[G.id], v = kmh(G.spitze), neu = G.stars > b.s && b.s > 0; G.goal = { x, y }; for (let i = 0; i < 3; i++) burst(x + (i - 1) * 90, y - 180, 26, FARBEN, { k: 'star', v: 520, l: 1.6 });
  const ringe = G.L.sprungringe;
  // Ab der zweiten Fahrt zählen Sterne am Boden halb, Flugbahnen, Ringe und Tricks weiter voll: Können lohnt mehr als bloßes Mitfahren.
  const gut = G.stars - (b.s > 0 && !G.bonus.dive ? Math.floor((G.boden || 0) / 2) : 0);
  d.bank += gut; b.s = Math.max(b.s, G.stars); b.v = Math.max(b.v, v); Save.put(); G.ende = [`${gut} Sterne dazu!`, `${neu ? 'Neuer Rekord · ' : ''}Höchsttempo ${v} km/h`];
  if (ringe.length) G.ende.push(G.L.jubel!=null ? 'Alle drei Sprungringe!  +30' : `${ringe.filter(r => r.done).length} von ${ringe.length} Sprungringen`);
  const z=G.L.fahrziele, ziel=z[0];
  const kette = G.L.bm || 0; if (kette > 4) { const n = Math.min(30, kette); G.ende.splice(1, 0, `Längste Kette: ${kette}  +${n}`); d.bank += n; Save.put(); }
  if (ziel?.art==='tempo') G.ende.push('Messpunkt · '+(ziel.messung??0)+' / '+ziel.min+' km/h');
  if (ziel?.art==='feuer') G.ende.push(ziel.done?'Feuerstern!  +12':'Feuerstern verpasst');
  if (ziel?.art==='lotus') G.ende.push(z.filter(e=>e.done).length+' von 3 Lotusblüten');
}
function bonusRaus() {
  if (!G.haupt) { UI.karte(); return; }
  blende(G.P[0].x, G.P[0].y - 60, () => { const h = G.haupt, o = {}; if (G.bonus?.dive) Tauchen.aufraeumen(); for (const k of MERKEN) o[k] = h[k]; umzug({ bonus: null, haupt: null, ende: null, ...o }); const [rx, ry] = h.tor.raus || [h.tor.x + (G.id === 'dus' || G.id === 'tur' ? 40 : -50), h.tor.y]; G.P.forEach((p, i) => { hinstellen(p, rx - i * 50, ry); Object.assign(p, h.P[i], { inv: 2 }); if (h.tor.raus) p.safe = { x: rx, y: ry }; }); camSnap(); Music.hot = G.zone?.hot ? 1 : 0; Music.play(G.L.D.song); UI.hudInit(); UI.hud(); UI.hint('Zurück!'); });
}

// ---------- Überblendung: bunte Kreise, dann Weiß ----------
const kmh = v => Math.round(v * .125);
function blende(x, y, fn) { G.blende = { t: 0, x: x - G.cam.x, y: y - G.cam.y, fn }; Sound.play('item'); Sound.play('geyser'); Sound.loop(0, 500); }
// Am Kanonenloch: Eine Wolkenwand zieht von links übers Bild und gibt es links wieder frei
function windBlende(c, t) {
  const zu = t < 1, u = zu ? ease(sat(t)) : ease(sat((t - 1) / .7)), R = VH / 6, x = lerp(-R * 1.6, VW + R * 1.6, u);
  for (const [d, q] of zu ? [[R * .7, '#bfe6f7'], [0, '#fff']] : [[-R * .7, '#bfe6f7'], [0, '#fff']]) {
    c.fillStyle = q; c.beginPath(); if (zu) c.rect(-9, -9, Math.max(0, x + d + 9), VH + 18); else c.rect(x + d, -9, VW + R * 4, VH + 18);
    for (let i = 0; i < 8; i++) { const y = i * R * .9, r = R * (.72 + .3 * hash(i + 3)); c.moveTo(x + d + r, y); c.arc(x + d, y, r, 0, TAU); } c.fill();
  }
}
function blendeSchritt(dt) {
  const b = G.blende; b.t += dt / .75; if (b.t >= 1 && b.fn) { const f = b.fn; b.fn = null; f(); } G.t += dt; if (!G.skip) { render(dt); const c = ctx, R = Math.hypot(VW, VH) * 1.15; c.setTransform(S, 0, 0, S, 0, 0); if (b.wind) windBlende(c, b.t); else if (b.t < 1) [...FARBEN, '#ffffff'].forEach((q, i) => { const r = R * ease(sat(b.t * 1.75 - i * .1)); if (r > 0) { c.fillStyle = q; c.fill(el(b.x, b.y, r)); } }); else { c.globalAlpha = 1 - sat((b.t - 1) / .7); c.fillStyle = '#fff'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; } }
  if (b.t >= 1.7) G.blende = null;
}

// ---------- Bild ----------
function schrift(c, s, x, y, z, col) { c.font = `italic 800 ${z}px "Barlow Condensed", sans-serif`; const w = c.measureText(s).width; if (w > VW - 40) { z *= (VW - 40) / w; c.font = `italic 800 ${z}px "Barlow Condensed", sans-serif`; } c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = z * .2; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function bonusBild(c, t) { // Tempostreifen, Titel, Ergebnis
  const p = G.P[0], v = Math.max(0, Math.abs(p.vx) - 720) / 500;
  if (G.st === 'play') {
    if (G.L.fahrziele.length) fahrhinweis(c,G.L);
    const k=kmh(bonusTempo())+' km/h';
    if(k!==UI.lt){UI.lt=k;$('tempo').textContent=k;}
  }
  if (v > 0 && !p.loop && !p.bub && G.st === 'play') { c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const u = (t * (2 + hash(i) * 1.6) + hash(i + 7)) % 1, y = VH * hash(i * 3 + Math.floor(t * 2 + hash(i))), l = (90 + 220 * hash(i + 5)) * Math.min(1.4, .5 + v), x = VW * 1.25 - u * VW * 1.6; c.strokeStyle = `rgba(255,255,255,${Math.min(.55, v * .6) * (.4 + .6 * hash(i + 2))})`; c.lineWidth = 2 + 3 * hash(i + 9); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } }
  const z = Math.min(VW * .13, 110); if (!G.blende || !G.blende.fn) { const u = G.time, dauer = G.L.sprungringe.length ? 1.5 : 2.6; if (u < dauer && G.st === 'play') { const k = u < .3 ? ease(u / .3) * 1.1 : 1; c.save(); c.globalAlpha = sat((dauer - u) * 3); c.translate(VW / 2, VH * .46); c.scale(k, k); schrift(c, 'BONUSLEVEL', 0, 0, z, FARBEN[Math.floor(t * 7) % 6]); schrift(c, G.bonus.name, 0, z * .72, z * .6, '#fff'); c.restore(); } }
  if (G.st === 'win' && G.ende) { const k = ease(sat(G.winT * 2.5)); c.save(); c.translate(VW / 2, VH * .175); c.scale(k, k); schrift(c, G.ende[0], 0, 0, z * .72, '#ffe14a'); schrift(c, G.ende[1], 0, z * .62, z * .42, '#fff');
    if (G.ende[2]) schrift(c, G.ende[2], 0, z * 1.16, z * .39, '#90fff2');
    if (G.ende[3]) schrift(c, G.ende[3], 0, z * 1.65, z * .36, '#fff0a0');
    c.restore(); }
}
function bonusTor(c, t) { // Zielbogen
  const x = G.L.goalX, y = G.L.goalY; put(c, 'zielbogen', x, y + 4);
  glow(c, x, y - 200, 220, FARBEN[Math.floor(t * 5) % 6], .6);
}
function mittelHoehe(L) { // mittlere Bodenhöhe der weiteren Umgebung, danach richtet sich das Panorama
  const M = [], n = L.H.length; for (let i = 0; i < n; i += 40) { let s = 0, k = 0; for (let d = -280; d <= 280; d += 20) { const h = L.H[clamp(i + d, 0, n - 1)]; if (h === h) { s += h; k++; } } M.push(k ? s / k : M[M.length - 1] ?? 600); }
  return x => { const u = clamp(x / 400, 0, M.length - 1.001), i = Math.floor(u); return lerp(M[i], M[i + 1], u - i); };
}
