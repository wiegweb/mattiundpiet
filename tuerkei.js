// ============ Türkei: Bistrogasse, Buffet, Turm, Seehäuser, Hamam und Sauna, Rutschenpark, Strand und Lichterabend ============
Object.assign(MAT, {
  tplatz: { tex: 'sand', deep: '#7a4f2a', sh: '96,54,24', mal(S, each, c) { platten(S, each, c, ['#8f6238', '#d9b27a', '#f3dcae', '#fff4d6'], 86); } },
  tmarmor: { tex: 'grau', deep: '#4b3a44', sh: '60,38,54', mal(S, each, c) { platten(S, each, c, ['#8d6f72', '#d3b9b4', '#efdfd8', '#fff8f2'], 122); } }
});
// Plattenbelag: Unterkante, Kante, Fläche, Licht
function platten(S, each, c, [tief, kante, flaeche, licht], b) {
  S('rgba(40,18,10,.36)', 78); S(tief, 56); S(kante, 50); S(flaeche, 38); S(licht, 9, 1);
  each(b, (x, y, h) => { ln(c, tief, 2.6, x, y + 4, x, y + 20); c.fillStyle = h > .5 ? 'rgba(255,255,255,.22)' : 'rgba(120,70,30,.1)'; c.fill(el(x + 20 + h * 30, y + 11, 13, 3)); });
}
Object.assign(BG, { tur1: { grade: ['#cfeaff', .06] }, tur2: { near: 1, grade: ['#cfeaff', .06] }, tur9: { near: 1, grade: ['#cfeaff', .06] }, tur10: { near: 1, grade: ['#cfeaff', .06] }, tur3: { grade: ['#ffe2a8', .10] }, tur4: { grade: ['#3a1c78', .12] }, tur5: { grade: ['#1b1560', .10] }, tur6: { grade: ['#cfeaff', .06] }, tur7: { grade: ['#cfeaff', .06] }, tur8: { grade: ['#ffb27a', .12] } });
Object.assign(DUNST, { tur1: 'rgba(225,240,255,.16)', tur2: 'rgba(214,240,240,.16)', tur9: 'rgba(214,236,244,.16)', tur10: 'rgba(214,236,244,.16)', tur7: 'rgba(225,244,255,.12)', tur8: 'rgba(255,214,190,.14)', tur3: 'rgba(255,240,210,.12)' });
// Zum Durchrutschen: Teppichstange, Torte, Handtücher, Liegenwagen, Flügel
Object.assign(WAND, { tur: [270, 190], tur1: [320, 126], tur2: [270, 190], tur9: [270, 190], tur10: [270, 190], tur3: [290, 180], tur8: [290, 180], tur4: [290, 146] });

const TSTG = { dach: 2042, decks: [301, 652, 1003], halb: 268 };      // Höhe des Turmdachs; Decks und halbe Breite der Rutschentürme
const TRICHTER = { x: 1420, h: 860, rx: 292, ry: 128, tief: 72, aus: 351, runden: 2.5 };      // Mitte, Randhöhe, Halbachsen, Loch und Auslauf unter dem Rand
const TFARBE = { gruen: ['#3fb81f', '#1c8a24', '#b6f04a'], creme: ['#f8e6bd', '#c9a873', '#fffdf0'], mint: ['#4fc9b4', '#22877c', '#c2f7ea'], blau: ['#3d8fe0', '#1c559c', '#b8e2ff'] };
// Was auf den Tischen steht: Trittfläche über dem Fuß, halbe Breite
const SPEISE = { tpfann: [150, 82], tbaklava: [112, 60], tkaese: [132, 88], tbrot: [112, 78], tobst: [92, 82], thaube: [96, 46], ttoaster: [122, 82] }, ESSEN = .56;

Object.assign(Bau.prototype, {
  // Bahn zum Mitfahren. P: [dx, Höhe, hinten] ab Cursor; die Kinder folgen der geglätteten Linie
  bahn(o) {
    this.tur ||= { bahnen: [] }; const Q = o.P.map(([x, h, z = 0]) => [this.x + x, this.y - h, z]), X = [], Y = [], Z = [], S = [0], n = Q.length, N = 12;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < N + (i === n - 2); k++) { const t = k / N, a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(n - 1, i + 2)], f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); X.push(f(0)); Y.push(f(1)); Z.push(b[2]); }
    for (let i = 1; i < X.length; i++) S.push(S[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]));
    const b = { art: 'rutsche', farbe: 'gruen', min: 330, max: 900, reib: .55, zug: 1900, ...o, X, Y, Z, S, len: S.at(-1), von: Math.min(...X), bis: Math.max(...X), oben: Math.min(...Y), nr: this.tur.bahnen.length }; if (b.rutsche && !b.welle) { b.min *= 1.45; b.max *= 1.45; b.reib *= .7; } b.huckel = b.rutsche && b.art !== 'rohr' && !Z.some(z => z);
    { const I = X.map((_, i) => i).filter(i => Z[i]); if (I.length) { b.mx = I.reduce((s, i) => s + X[i], 0) / I.length; b.unten = Math.max(...I.map(i => Y[i])); } }      // Mitte der Spirale für die Kamera
    this.tur.bahnen.push(b); this.ents.push({ type: 'tbahn', x: (b.von + b.bis) / 2, y: Y[0], bw: b.bis - b.von + 700, b });
    // Sterne reiten auf der Linie mit, Ringe hängen auf Hüpfhöhe darüber
    if (o.sterne) for (let i = 0; i < o.sterne; i++) { const q = Tuerkei.lage(b, b.len * (.1 + .8 * i / (o.sterne - 1))); const oben = o.rutsche && !o.welle && o.art !== 'rohr' && q.z < 2 && i % 3 === 1; this.stars.push({ x: q.x, y: q.y - (oben ? 146 : 54), arc: 1, bahn: 1, hoch: oben ? 1 : 0, bn: b.nr }); }
    for (const [u, h] of o.ringe || []) { const q = Tuerkei.lage(b, b.len * u); this.ents.push({ type: 'ring', x: q.x, y: q.y - h }); }
    if (o.schatz) { const q = Tuerkei.lage(b, b.len * o.schatz); this.item(q.x - this.x, this.y - q.y + 150); }
    // Ab Schwer liegt Schaum in der Rinne: drüberspringen, sonst bremst er
    if (o.rutsche && !o.welle && o.art !== 'rohr' && stufe() > 1) b.schaum = (stufe() > 2 ? [.3, .48, .84] : [.3, .84]).map(u => ({ s: b.len * u })).filter(q => Tuerkei.lage(b, q.s).z < 3);
    return this;
  },
  rutschsteg(w) { return this.plat(-w - 4, 0, w + 8, 'tab', { bild: 'tsteg' }); },
  raum(dx, bild, n, dach) { const bw = n * 1229; return this.ent('traum', dx + bw / 2, 0, { bild, n, bw: bw + 2 * Math.max(...(dach || [0])) + 100, br: bw, dach, ox: this.x + dx }); },
  front(dx, v, f = 0) { return this.ent('ttor2', dx, 0, { v, f, bw: 760 }); },      // Tor, durch das man ins Haus (f = -1) oder hinaus (f = 1) geht; 0 = Pfeiler im Saal
  speise(n, dx, h = 0, o = {}) { const [top, b] = SPEISE[n].map(v => v * ESSEN); this.ent('tding', dx, h, { n, ...o }); return this.plat(dx - b, h + top, 2 * b, 'unsichtbar', o.p || {}); },
  theke(dx, v) { const h = [126, 92, 126][v]; this.d('ttheke', dx + 390, v, { lang: 700, fy: this.y + 2 }); return this.plat(dx + 4, h, 772, 'unsichtbar'); },
  // Haus der Bistrogasse: Balkon und Dachfirst tragen
  haus(dx, v) { this.d('tgasse', dx + 565, v, { lang: 950 }); return this.plat(dx + 8, 274, 1114, 'unsichtbar').plat(dx + 4, 540, 1122, 'unsichtbar'); },
  // Strohdach aus zwei Schrägen, First über dx
  strohdach(dx) { return this.plat(dx - 158, 211, 158, 'unsichtbar', { sl: -.6 }).plat(dx, 306, 158, 'unsichtbar', { sl: .6 }).star(dx - 90, 312).star(dx, 366).star(dx + 90, 312); },
  // Wal im Landebecken: pustet zurück vor die zweite Rutsche. turm: Turmmitte, dx: Platz des Wals ab Cursor
  wal(dx, tx, ty) {
    const nr = this.tur.bahnen.length, x = dx, h = 128, X = tx - this.x, H = this.y - ty; const P = H => [[x, h], [x - 50, 620], [x - 420, 1330], [lerp(x, X, .5), 1760], [X + 760, 1560], [X + 440, H + 340], [X + 200, H + 112], [X + 60, H]]; this.bahn({ art: 'wal', sterne: 5, P: P(H) }); const ren = this.tur.bahnen[nr - 2].rennen; if (ren) this.bahn({ art: 'wal', P: P(H - TSTG.decks[2] + TSTG.decks[1]) });
    return this.ent('twal', dx, 0, { bw: 320, bahn: nr, zuerst: nr - 2, dann: nr - 1, nochmal: ren ? nr + 1 : 0 });
  },
  markise(dx, h, o = {}) { return this.ent('tmarkise', dx, h, o); },
  // Rutschenturm mit drei Decks und Treppen; dx ist die Mitte
  rutschenturm(dx, nur) { // nur: eine einzige Rutsche ganz oben
    const D = TSTG.decks, b = TSTG.halb; this.ent('tturm', dx, 0, { bw: 640, nur }); this.tur.gitter = [...(this.tur.gitter || []), { x: this.x + dx + b - 22, l: this.x + dx - b + 22, y: this.y, o: nur ? 990 : 640 }];
    for (const h of D) this.plat(dx - b, h, 2 * b, 'unsichtbar', { deck: 1 });
    // f: Laufrichtung hinauf; am Fuß steigt man von selbst ein. Zur zweiten Rutsche erst, wenn die erste geschafft ist (wahl)
    const nr = this.tur.bahnen.length, treppe = (x0, h0, x1, h1, wahl) => { const l = Math.min(x0, x1), w = Math.abs(x1 - x0), y = x0 < x1 ? h0 : h1, e = x0 < x1 ? h1 : h0; this.plat(dx + l, y, w, 'unsichtbar', { sl: (y - e) / w, treppe: { f: Math.sign(x1 - x0), x: this.x + dx + x0, y: this.y - h0, wahl } }); for (const u of [.3, .7]) this.star(dx + lerp(x0, x1, u), lerp(h0, h1, u) + 58); };
    treppe(-140, 2, 178, D[0] + 3); treppe(130, D[0], -176, D[1] + 3); treppe(-140, D[1], 178, D[2] + 3, nur ? null : [nr, nr + 1]);
    return this;
  }
});

const Tuerkei = (() => {
  // Ort, Richtung und Seite (vorn oder hinten) nach s Einheiten Weg
  function lage(b, s) {
    s = clamp(s, 0, b.len); let l = 0, r = b.S.length - 1; while (r - l > 1) { const m = (l + r) >> 1; b.S[m] <= s ? l = m : r = m; }
    const u = (s - b.S[l]) / Math.max(.001, b.S[r] - b.S[l]), dx = b.X[r] - b.X[l], dy = b.Y[r] - b.Y[l];
    return { x: lerp(b.X[l], b.X[r], u), y: lerp(b.Y[l], b.Y[r], u), w: Math.atan2(dy, dx), z: b.Z[l] };
  }
  function start(p, b) {
    p.bahn = { b, s: 0, v: clamp(Math.abs(p.vx), b.min, 520), h: 0, vh: 0, d: 0, t: 0 }; if ((b.rutsche || b.art === 'seil') && b.Y[0] - p.y > 14) { p.bahn.h = b.Y[0] - p.y; p.bahn.vh = -p.vy; } p.on = null; p.gr = false; p.st = p.dash = p.br = p.wir = p.flug = p.schirm = p.duck = p.slide = 0; p.fs = p.fd = null; p.rot = p.rv = 0;
    if (b.art !== 'wal') p.bahn.ox = clamp(p.x - b.X[0], -60, 60);
    Sound.play(b.art === 'rutsche' || b.art === 'rohr' ? 'splash' : 'trick'); if (b.name && !b.gesagt) { b.gesagt = 1; pop(p.x, p.y - 170, b.name, '#fff', 40); }
    if (b.rutsche) G.L.tur.zuletzt = b; if (b.rennen && !b.lauf) b.lauf = { t: 0, s: [60, 120], v: [b.min, b.min], aus: 0 };
  }
  function ende(p) {
    const f = p.bahn, b = f.b, q = lage(b, b.len); p.bahn = null; p.bach = false; p.bahnz = G.t + .6; p.x = q.x; p.y = q.y - 2; p.tilt = 0; p.gr = false; p.dj = true; p.cut = false; p.schwung = 1; p.pad.jp = 9;
    if (b.art === 'seil') { p.vx = 260; p.vy = 0; const x = b.X.at(-1) + 90, y = G.L.raw(x); if (y < 1e8) p.safe = { x, y }; return; }      // wer danach ins Wasser fällt, muss nicht noch einmal auf den Turm
    if (b.art === 'wal') { p.vx = 240; p.vy = 0; p.f = 1; p.rot = 0; p.bahnz = 0; Sound.play('land'); burst(p.x, p.y, 16, ['#fff', '#8fe6f5'], { k: 'spray', v: 240, up: 200, g: 900 }); return; }
    p.vx = Math.cos(q.w) * f.v; p.vy = Math.sin(q.w) * f.v; p.nachrutsch = 1.3;
    if (b.welle) { const x = b.X.at(-1) + 60, y = G.L.raw(x); if (y < 1e8) p.safe = { x, y }; p.vx = 250; p.vy = -620; p.schwebt = 1.5; p.wellenflug = 4; p.rv = TAU / .9; Sound.play('trick'); pop(p.x, p.y - 150, 'Schwerelos!', '#8ff0ff', 50); burst(p.x, p.y, 30, ['#fff', '#8fe6f5'], { k: 'spray', v: 420, up: 200, g: 700 }); }
    if (b.rennen && b.lauf && !b.lauf.aus) { b.lauf.aus = 1; const platz = b.platz = 1 + b.lauf.s.filter(s => s >= b.len).length; pop(p.x, p.y - 170, platz === 1 ? 'Erster! +10' : `Platz ${platz}!`, '#ffe14a', 52); if (platz === 1) { addStars(p, 10); Sound.play('win'); } }
    let gold = 0; if (b.rutsche) { const S = G.L.stars.filter(s => s.bn === b.nr), n = S.filter(s => s.got).length; gold = !b.gold && n === S.length; if (gold) { b.gold = 1; addStars(p, 5); Sound.play('win'); } if (S.length && !b.rennen) pop(p.x, p.y - 100, gold ? 'Alle Sterne! +5' : `${n} von ${S.length}`, gold ? '#ffe14a' : '#8ff0ff', gold ? 50 : 40); if (gold && b.fertig) Pass.stempeln(b, G.L.tur.bahnen.filter(q => q.rutsche)); }
    if (b.rutsche && !b.fertig) { // jede neue Rutsche macht ihre Lampe grün
      b.fertig = 1; const A = G.L.tur.bahnen.filter(q => q.rutsche), n = A.filter(q => q.fertig).length; addStars(p, 3); Sound.play('item');
      if (n === A.length) { addStars(p, 25); const L = G.L; setTimeout(() => G.st === 'play' && G.L === L && pop(p.x, p.y - 200, 'Rutschenkönig! +25', '#ffe14a', 56), 1500); G.L.tur.gold = G.t; } Pass.stempeln(b, A);
    }
  }
  // Der Wal holt Luft und pustet das Kind im hohen Bogen zurück auf den Turm, genau vor die zweite Rutsche
  function walflug(p, f, dt) {
    if (f.t >= .75) { if (!f.los) { f.los = 1; Sound.play('geyser'); Sound.play('trick'); shake(7); burst(p.x, p.y, 34, ['#fff', '#8fe6f5', '#4fc0e8'], { k: 'spray', v: 420, up: 520, g: 1000 }); pop(p.x, p.y - 150, 'Hui!', '#8ff0ff', 56); } p.rot = -TAU * 2 * ease(sat(f.s / f.b.len * 1.05)); part({ x: p.x + rand(-14, 14), y: p.y - 40, vx: rand(-60, 60), vy: rand(-40, 120), g: 700, l: rand(.4, .8), r: rand(4, 8), c: pick(['#fff', '#8fe6f5', '#5fd9f0']), k: 'spray' }); return false; }
    if (f.x0 === undefined) { f.x0 = p.x; f.y0 = p.y; Sound.tone({ f: 180, f2: 420, t: .7, v: .12, type: 'sine' }); } const u = sat(f.t / .46), B = f.b, z = f.t > .46 ? 3 * Math.sin(f.t * 60) : 0;
    p.x = lerp(f.x0, B.X[0], u) + z; p.y = lerp(f.y0, B.Y[0], u) - 90 * Math.sin(u * Math.PI); p.vx = p.vy = 0; p.gr = false; p.on = null; p.hurt = 0; p.bach = false; p.tilt = 0; p.f = -1; return true;
  }
  function fahren(p, dt) {
    const f = p.bahn, b = f.b, pad = p.pad, Q = lage(b, f.s), vor = Math.cos(Q.w) >= 0 ? 1 : -1; f.t += dt;
    if (b.art === 'wal' && walflug(p, f, dt)) return true;
    if (b.art === 'seil') { f.v = lerp(f.v, b.tempo || 560, 1 - Math.exp(-3 * dt)); if (f.h > 0) { f.vh -= 2000 * dt; f.h = Math.max(0, f.h + f.vh * dt); } }
    else if (b.art === 'wal') f.v = lerp(2300, 900, sat((f.s / b.len - .55) / .4));
    else {
      f.v += (Math.sin(Q.w) * b.zug - f.v * b.reib + (pad.r - pad.l) * 130 + (pad.d ? 210 : 0)) * dt; f.v = clamp(f.v, b.welle && f.s > b.len * .62 ? 700 : b.min, b.max);
      if (pad.sp < .14 && !(f.turbo > G.t)) { pad.sp = 9; f.turbo = G.t + 1.6; f.v = Math.min(b.max + 160, f.v + 260); Sound.play('dash'); burst(p.x, p.y - 30, 12, ['#fff', '#8ff0ff', '#ffe14a'], { k: 'star', v: 260 }); }
      if (pad.jp < .14) { if (f.h <= 0) { f.vh = 640 * hoch(p); f.h = .1; f.d = 1; pad.jp = 9; Sound.play('jump'); } else if (f.d) { f.vh = 520 * hoch(p); f.d = 0; pad.jp = 9; p.rot = 0; p.rv = TAU / .42 * vor; Sound.play('salto'); } }
      // Über die Kuppen hebt man ab
      if (b.huckel && f.h <= 0 && f.v > 640 && f.t > .5) { const k = lage(b, f.s + 70).w - Q.w; if (k > .2 && !f.kup) { f.kup = 1; f.vh = Math.min(500, f.v * k * 1.9); f.h = .1; f.d = 1; Sound.play('jump'); burst(p.x, p.y, 10, ['#fff', '#8fe6f5'], { k: 'spray', v: 220, up: 160, g: 900 }); } else if (k < 0) f.kup = 0; }
      if (f.h > 0) { f.vh -= 2000 * dt; f.h += f.vh * dt; if (f.h <= 0) { f.h = f.vh = 0; p.rot = p.rv = 0; Sound.play('splash'); burst(p.x, p.y, 7, ['#fff', '#8fe6f5'], { k: 'spray', v: 170, up: 150, g: 900 }); } }
      if (f.h <= 0 && Q.z !== 4 && Math.random() < dt * (b.art === 'rohr' ? 10 : 34)) part({ x: p.x - vor * 22, y: p.y - 4, vx: -Math.cos(Q.w) * rand(20, 170), vy: rand(-230, -60), g: 900, l: rand(.25, .5), r: rand(3, 7), c: pick(['#fff', '#bdf3ff', '#8fe6f5']), k: 'spray' });
    }
    for (const q of b.schaum || []) if (f.s < q.s && f.s + f.v * dt >= q.s && f.h < 26) { f.v = Math.max(b.min * .7, f.v * .5); q.ab = G.t; Sound.play('splash'); burst(p.x, p.y - 20, 16, ['#fff', '#e6f6ff'], { k: 'puff', v: 260, up: 160, g: 300 }); }
    const voll = G.P.find(q => q !== p && q.bahn?.b === b && q.bahn.s >= f.s && q.bahn.s - f.s < 112 && (q.bahn.s > f.s || q.i < p.i));      // zu zweit: hintereinander, nie ineinander
    f.s += f.v * (voll ? .6 : 1) * dt; if (f.s >= b.len) { ende(p); return true; }
    const q = lage(b, f.s), s = Math.cos(q.w) >= 0 ? 1 : -1; p.x = q.x + Math.sin(q.w) * s * f.h; p.y = q.y - Math.abs(Math.cos(q.w)) * f.h; p.vx = Math.cos(q.w) * f.v; p.vy = Math.sin(q.w) * f.v; p.f = s; p.gr = false; if (b.art === 'seil') { const z = SIZE[p.who], C = Math.cos(p.tilt), S = Math.sin(p.tilt); p.x = q.x - z * (16 * C + 146 * S); p.y = q.y - f.h - 146 + z * (146 * C - 16 * S); } p.x += (f.ox || 0) * Math.exp(-12 * f.t); p.on = null; p.hinten = q.z; p.hurt = 0;
    const hang = b.art === 'seil' || b.art === 'wal'; p.bach = !hang; p.croc = null; p.tilt = b.art === 'wal' ? 0 : hang ? clamp((f.v - 560) / 900, 0, .2) + Math.sin(G.t * 3 + p.i) * .09 : lerp(p.tilt, s > 0 ? q.w : Math.atan2(-Math.sin(q.w), -Math.cos(q.w)), .5); p.ph += dt * f.v / 300;
    if (q.z > 2) { p.rot = 0; p.tilt = lerp(p.tilt, s * (q.z === 4 ? .5 : .18), .2); }
    return true;
  }
  // ---------- Treppentürme: eine Richtung halten genügt. Am Eckpfosten schwingt man herum und läuft die nächste Treppe hinauf ----------
  function treppenhaus(p, dt) {
    const roh = p.pad.r - p.pad.l, B = G.L.tur.bahnen; if (!roh || roh !== p.kehrR || p.bub || p.hurt > 0) p.kehr = 1; p.kehrR = roh;
    let drin = false; for (const q of G.L.tur.gitter || []) {
      if (p.x < q.l - 60 || p.x > q.x + 60 || p.y < q.y - 1010) continue; const h = q.y - p.y; drin = p.x > q.l - 6 && p.x < q.x + 6 && h > -30;
      const um = f => { p.vx = Math.min(0, p.vx * f) * f; if (!p.gr || roh * p.kehr !== f || G.t < (p.kehrT || 0)) return; p.kehr = -p.kehr; p.kehrT = G.t + .25; p.kehrS = .22; p.vx = -f * 250; p.f = -f; Sound.play('trick'); dust(p.x, p.y, 4); burst(p.x + f * 16, p.y - 62, 5, ['#fff', '#ffe14a', '#8ff0ff'], { k: 'star', v: 150 }); };
      // rechts ist bis zur ersten Rutsche Schluss, links ab dem ersten Deck
      if (p.x > q.x - 2 && p.x < q.x + 40 && (p.px ?? p.x) <= q.x + 1 && h < q.o && h > -30) { p.x = q.x - 2; um(1); } else if (p.x < q.l + 2 && p.x > q.l - 40 && (p.px ?? p.x) >= q.l - 1 && h > 290) { p.x = q.l + 2; um(-1); }
      if (h < 60 && p.gr && roh > 0 && p.kehr < 0 && p.x < q.l + 76) { p.kehr = 1; p.vx = Math.abs(p.vx); }      // unten wieder zum Fuß der Treppe
    }
    p.px = p.x; if (!drin) p.kehr = 1; p.kehrS = Math.max(0, (p.kehrS || 0) - dt);
    const mv = roh * p.kehr, T = p.on?.treppe;
    if (p.gr && mv && !p.pad.d) for (const q of G.near) { const s = q.treppe; if (!s || s.f !== mv || p.on === q || Math.abs(p.x - s.x) >= 20 || Math.abs(p.y - s.y) >= 16 || s.wahl && !(B[s.wahl[0]]?.fertig && (!B[s.wahl[1]]?.fertig || G.L.tur.zuletzt === B[s.wahl[0]]))) continue; p.on = q; p.y = oben(q, p.x); break; }
    // Wer über den Fuß der Treppe hüpft, landet auf den Stufen statt darunter hindurchzufliegen
    if (!p.gr && mv && !p.pad.d && !p.bub && !p.bahn && !(p.hurt > 0)) for (const q of G.near) { const s = q.treppe, d = s ? (p.x - s.x) * mv : 0; if (!s || s.f !== mv || d <= 0 || d > 130 || s.wahl && !(B[s.wahl[0]]?.fertig && (!B[s.wahl[1]]?.fertig || G.L.tur.zuletzt === B[s.wahl[0]]))) continue; const u = p.y - oben(q, p.x); if (u > 0 && u < 40) { p.y -= u + 1; p.vy = Math.max(60, p.vy); break; } }
    // Die Stufen klingen: hinauf wird die Melodie höher
    if (T && p.gr) { if (mv === T.f && p.hurt <= 0) schrittX(p, p.vx * dt * .3); const n = clamp(Math.floor(Math.abs(p.x - T.x) / 29), 0, 10); if (p.stufe !== n) { p.stufe = n; p.on.klang = { n, t: G.t }; Sound.tone({ f: 392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][n] / 12), t: .16, v: .045, type: 'triangle' }); } } else p.stufe = -1;
  }
  // Je schneller die Landung, desto höher die Fontäne; die Welle läuft durchs ganze Becken
  function plumps(p) {
    const k = clamp(Math.hypot(p.vx, p.vy) / 900, .5, 1.3), e = G.act.find(e => e.type === 'tbecken' && Math.abs(p.x - e.x) < e.bw / 2); Sound.play('splash'); if (!e) return;
    const y = e.y - (e.h || 24); platsch(p.x, y, 'gischt', .8 + .7 * k); burst(p.x, y, Math.round(18 + 22 * k), ['#fff', '#8fe6f5', '#4fc0e8'], { up: 260 + 330 * k, v: 260, g: 1000, k: 'spray' }); (e.ringe ||= []).push([p.x, G.t, k]); if (e.ringe.length > 4) e.ringe.shift();
  }
  // ---------- Der nasse Marmor: mit Schwung drauf, sitzend drüber, am Rand abspringen ----------
  function marmor(p, dt) {
    const g = p.on?.glatt ? p.on : null; if (!g && p.gr && p.hurt <= 0 && !p.pad.d && Math.abs(p.vx) > 190) { const f = Math.sign(p.vx), q = G.near.find(q => { const d = f > 0 ? q.x - p.x : p.x - q.x - q.w; return q.glatt && d > 20 && d < 30 + Math.abs(p.vx) * .2 && p.y - q.y > 30 && p.y - q.y < 130; }); if (q) { p.vy = -Math.sqrt(2 * 2300 * (p.y - q.y + 34)); p.gr = false; p.on = null; p.dj = true; p.cut = false; jumpFx(p); } }
    if (p.weite && p.gr && p.on !== p.weite.g) { const w = p.weite; p.weite = null; const d = (p.x - w.x) / 40; if (d > 1) { const z = w.g.ziel, neu = d > (G.L.tur.weit || 0); if (neu) G.L.tur.weit = d; pop(p.x, p.y - 160, `${d.toFixed(1).replace('.', ',')} m!`, d >= z ? '#ffe14a' : '#fff', 50); burst(p.x, p.y, 22, ['#fff', '#e6f6ff', '#cfe9ff'], { v: 320, up: 180, g: 420, k: 'puff' }); if (d >= z && !w.g.da) { w.g.da = 1; addStars(p, 10); Sound.play('win'); setTimeout(() => G.st === 'play' && pop(p.x, p.y - 210, 'Meisterrutscher! +10', '#ffe14a', 46), 500); } } p.vx *= .55; }
    if (!g || p.hurt > 0) { if (p.glitt) { p.glitt = null; p.bach = false; } return false; }
    if (p.glitt !== g) { if (Math.abs(p.vx) < 170) return false; p.glitt = g; p.vx = Math.sign(p.vx) * clamp(Math.abs(p.vx) * 1.5 + 90, 420, 880); p.dash = p.br = 0; Sound.play('splash'); pop(p.x, p.y - 140, 'Huiii!', '#8ff0ff', 38); }
    const f = Math.sign(p.vx) || 1, pad = p.pad; p.f = f; p.bach = true; p.slide = .3; p.duck = false; p.vx -= f * 70 * dt; if (pad.d) p.vx += f * 190 * dt; p.vx = clamp(p.vx, -900, 900); if (Math.abs(p.vx) < 130 || (pad.l && f > 0) || (pad.r && f < 0)) { p.bach = false; p.glitt = null; p.vx *= .8; return false; }
    if (Math.random() < dt * 30) part({ x: p.x - f * 26, y: p.y - 3, vx: -f * rand(20, 120), vy: rand(-130, -30), g: 500, l: .5, r: rand(4, 8), c: '#fff', k: 'puff' });
    const springt = pad.jp < .14; if (springt) { p.vy = -760 * hoch(p); p.gr = false; p.on = null; p.dj = false; p.tj = false; p.cut = false; pad.jp = 9; jumpFx(p); } else p.vy = 0;
    schrittX(p, p.vx * dt); vertical(p, dt, true); if (p.on !== g) { p.weite = { x: g.x + g.w, g }; p.schwung = 1; p.glitt = null; p.bach = false; if (!p.gr) p.dj = false; } return true;
  }
  return {
    lage, start, plumps,
    imRohr: o => G.L.tur.bahnen.some(b => b.trichter && Math.abs(o.x - b.trichter[0]) < 110 && o.y > b.trichter[1] + 260 && o.y < b.trichter[1] + 440),      // im Abflussrohr des Trichters sieht man niemanden
    raeume(c, t) { for (const e of G.act || []) if (e.type === 'traum') E.traum.hinten(c, e, t); Tuerkei.stuetzenAlle(c); },
    karte(c, Q) { // Motiv der Postkarte
      c.save(); c.translate(0, 0); Q({ who: 'matti', x: 560, y: 330, an: 'slide', tilt: .42 }, 1.25); Q({ who: 'piet', x: 400, y: 262, an: 'slide', tilt: .42 }, 1.25); c.restore();
    },
    zoom: () => G.P.some(p => p.bahn) ? 1.24 : G.P.some(p => p.schwebt > 0) ? 1.3 : 1,
    stuetzenAlle(c) { for (const b of G.L.tur.bahnen) if (['rutsche', 'rohr'].includes(b.art) && b.bis > G.cam.x - 60 && b.von < G.cam.x + VW + 60) Tuerkei.stuetzen(c, b); },
    // Nachts liegt ein blauer Schleier auf Boden und Wasser, Figuren und Lichter bleiben hell
    abend(c) {
      const L = G.L, A = G.rng.tur4 || G.rng.tur5; if (!A || !L.tur && !L.zones.some(z => z.teppich)) return; const a = A[0] - (G.rng.tur4 ? 500 : 9999), x0 = Math.max(a, G.cam.x - 20), x1 = G.cam.x + VW + 20, u = G.cam.y + VH + 20; if (x1 <= x0) return;
      const P = new Path2D(); P.moveTo(x0, u); for (let x = x0; x <= x1 + 8; x += 8) { const g = L.raw(x), q = g < 1e8 ? null : L.gaps.find(q => x > q.x0 - 9 && x < q.x1 + 9); P.lineTo(x, q ? q.yb + q.sp + lueckeWelle(x, G.t) : Math.min(g, u)); } P.lineTo(x1 + 8, u); P.closePath();
      const k = v => `rgba(38,20,120,${v})`; c.fillStyle = G.rng.tur4 ? lg(c, a, 0, a + 900, 0, k(0), k(.4)) : k(.5); c.fill(P);
    },
    blick: (p, ref, py) => p.bahn ? p.bahn.b.art === 'wal' && !p.bahn.los ? p.bahn.b.Y[0] : py + clamp(p.vy * .16, -60, 150) : ref,
    schritt(p, dt) { // true: die Figur ist schon bewegt
      if (p.bahn) return fahren(p, dt); if (p.on?.rett) p.rett = p.on;
      if (p.bach && !p.glitt && !(p.nachrutsch > 0)) p.bach = false;      // gesessen wird nur beim Rutschen
      // nach der grünen Welle trägt der Schwung immer bis ins Becken, auch beim Gegensteuern
      if (!p.hopp && !p.gr && p.vy > 0 && p.pad.r > p.pad.l) { const e = G.act.find(e => e.hilf && e.x > p.x - 20 && e.x - p.x < 230 && p.y < e.y - 236 * (e.k || 1) - 10); if (e) { p.hopp = e.x; p.hoppy = e.y - 236 * (e.k || 1); } }
      if (p.hopp) { if (p.gr || p.bub || p.bahn || p.pad.l > p.pad.r || p.x > p.hopp + 125) p.hopp = 0; else { const g = p.pad.j ? 1750 : 2300, v = Math.min(0, p.vy), d = Math.max(0, p.hoppy - p.y + v * v / 2 / g), w = Math.max(0, p.vy); p.vx = clamp((p.hopp - p.x) / Math.max(.1, -v / g + (Math.sqrt(w * w + 4600 * d) - w) / 2300), 0, 560); } } // wer rechts hält, landet auf dem nächsten Schirm
      if (p.wellenflug > 0) { p.wellenflug -= dt; p.pad.l = 0; if (p.bub || p.gr && p.schwebt <= 0) p.wellenflug = 0; else p.vx = Math.max(p.vx, 290); }
      if (p.schwebt > 0) { p.schwebt -= dt; p.bach = false; p.gr = false; p.on = null; p.vy += 560 * dt; p.x += (p.vx + (p.pad.r - p.pad.l) * 120) * dt; p.y += p.vy * dt; if (Math.random() < .5) part({ x: p.x + rand(-50, 50), y: p.y - rand(0, 100), vx: rand(-60, 60), vy: rand(-90, 60), l: .8, r: rand(4, 8), c: pick(['#fff', '#8ff0ff', '#ffe14a']), k: 'star' }); if (G.L.ground(p.x, G.t) < p.y) p.schwebt = 0; return true; }
      if (p.nachrutsch > 0) { p.nachrutsch -= dt; if (p.gr && Math.abs(p.vx) > 120 && !p.pad.l) { if (!p.platscht) { p.platscht = 1; plumps(p); } const f = Math.sign(p.vx); p.bach = true; p.vx -= f * 700 * dt; if (Math.random() < dt * 40) part({ x: p.x - f * 20, y: p.y - 6, vx: rand(-80, 80), vy: rand(-260, -90), g: 900, l: .5, r: rand(4, 8), c: pick(['#fff', '#8fe6f5']), k: 'spray' }); if (p.pad.jp < .14) { p.bach = false; p.nachrutsch = 0; } else { schrittX(p, p.vx * dt); vertical(p, dt, true); return true; } } else if (p.gr) p.nachrutsch = 0; else p.bach = !p.platscht; if (p.nachrutsch <= 0) p.bach = false; } else p.platscht = 0;
      treppenhaus(p, dt);
      if (G.t > (p.bahnz || 0) && p.hurt <= 0 && !p.st) for (const b of G.L.tur.bahnen) {
        if (b.art === 'wal' || p.x > b.X[0] + 30 || p.x < b.X[0] - (b.klappe ? 68 : 30) || p.y < b.Y[0] - 330 || p.y > b.Y[0] + 26) continue;      // auch wer hineinspringt, landet in der Rinne
        const r = Math.sign(b.X[1] - b.X[0]) || 1; if (b.klappe) { if (p.pad.l > p.pad.r) continue; const W = b.X[0] - 60; if (!p.gr) { p.vx = 0; p.pad.r = p.pad.j = 0; p.pad.jp = 9; p.x = lerp(p.x, W, 1 - Math.exp(-14 * dt)); continue; } if (b.los) { if (p.x < b.X[0] - 10) { p.vx = 620; p.pad.jp = 9; schrittX(p, p.vx * dt); vertical(p, dt, true); return true; } start(p, b); return true; } if (b.zt !== G.t) { b.zt = G.t; b.zahl = (b.zahl || 0) + dt; } const n = 3 - Math.floor(b.zahl / .55); if (n !== b.zn && n > 0) { b.zn = n; pop(W, p.y - 150, String(n), '#ffe14a', 70, .5); Sound.tone({ f: 400 + 120 * (3 - n), t: .12, v: .1, type: 'square' }); } p.vx = 0; p.f = 1; p.pad.jp = 9; p.x = lerp(p.x, W, 1 - Math.exp(-12 * dt)); vertical(p, dt, true); if (n <= 0) { b.zahl = 0; b.zn = 0; b.los = G.t; shake(7); Sound.play('boing'); pop(W, p.y - 150, 'Los!', '#7dff9a', 70, .6); } return true; }
        if (p.vx * r > 20 || (p.pad.r - p.pad.l) * r > 0) { start(p, b); return true; }
      }
      return marmor(p, dt);
    },
    // ---------- Zeichnen ----------
    linie(b, d, z, normal = b.normal) { // Linie um d nach unten versetzt; z: nur vordere (0) oder hintere (1) Stücke
      // In den Kehren der Spirale wandert die Kante nach außen herum, statt mitten in der Rinne zu enden
      if (!normal && b.mx) { const P = spurpfad(), n = b.X.length, O = i => { const j = clamp(i, 1, n - 2), dx = b.X[j + 1] - b.X[j - 1], l = Math.hypot(dx, b.Y[j + 1] - b.Y[j - 1]) || 1, q = Math.abs(dx) / l, w = b.X[i] - b.mx, r = clamp(w / 120, -1, 1) * sat((290 - Math.abs(w)) / 60) * Math.sqrt(1 - q * q); return d < 0 && q < .8 && Math.abs(w) < 290 ? null : [b.X[i] + r * d, b.Y[i] + d * Math.max(.16, q)]; }; let an = 0; for (let i = 0; i < n; i++) { if (z !== undefined && b.Z[i] !== z) { an = 0; continue; } const o = O(i); if (!o) { an = 0; continue; } const [x, y] = o; an ? P.lineTo(x, y) : P.moveTo(x, y); an = 1; if (i + 1 < n && z !== undefined && b.Z[i + 1] !== z && O(i + 1)) P.lineTo(...O(i + 1)); } return P; }
      const P = spurpfad(); let an = 0; for (let i = 0; i < b.X.length; i++) { if (z !== undefined && b.Z[i] !== z) { an = 0; continue; } const j = Math.min(i, b.X.length - 2), dx = b.X[j + 1] - b.X[j], dy = b.Y[j + 1] - b.Y[j], l = Math.hypot(dx, dy) || 1; let x = b.X[i], y = b.Y[i]; if (normal === 'lot') y += d; else if (normal) { x -= dy / l * d; y += dx / l * d; } else y += d * Math.max(.3, Math.abs(dx) / l); an ? P.lineTo(x, y) : P.moveTo(x, y); if (z !== undefined && b.Z[i + 1] !== undefined && b.Z[i + 1] !== z) P.lineTo(b.X[i + 1], b.Y[i + 1] + (normal ? 0 : d * .6)); an = 1; } return P;
    },
    // Gemaltes Band entlang der Linie: kurze Scheiben aus bg/tur_rutsche.webp, W Einheiten breit; off schiebt das Muster weiter
    band(c, P, name, W, T = 486, off = 0) {
      const im = IMG.raum_rutsche; if (!im) return; const [Y, H] = TBAND[name], k = H / W, D = P.B ||= scheiben(P.T), a = G.cam.x - 50, e = G.cam.x + VW + 50, o = G.cam.y - 90, u = G.cam.y + VH + 90;
      for (const [x, y, w, l, s, f] of D) { if (x < a || x > e || y < o || y > u) continue; const C = Math.cos(w), Q = Math.sin(w), q = (((s + off) * k) % T + T) % T; c.save(); c.transform(C, Q, -Q * f, C * f, x, y); c.drawImage(im, q, Y, (l + 1) * k, H, -l / 2 - .5, -W / 2, l + 1, W); c.restore(); }
    },
    strich(c, P, col, w, dash, off = 0) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []); c.lineDashOffset = off; c.stroke(P); if (dash) c.setLineDash([]); },
    // Der Freie Fall kreuzt das Entenrennen davor; wer auf ihm fährt, hat die Entenbahn ganz hinter sich
    aufFall() { return G.P.some(p => p.bahn?.b.klappe); },
    schaumBild(c, b) { for (const q of b.schaum || []) { const o = Tuerkei.lage(b, q.s), a = G.t - (q.ab ?? -9); c.save(); c.translate(o.x, o.y); c.rotate(o.w); put(c, 'tschaum', 0, 12, 0, .8 * (a < 2 ? .5 + a / 4 : 1)); c.restore(); } },
    stuetzen(c, b) { // Stahlrohre bis in den Pool
      if (b.trichter) { const [x, y] = b.trichter; for (const s of [-154, 147]) { const u = y + 760; ln(c, INK, 24, x + s, y + 330, x + s, u); ln(c, '#8d9ab8', 17, x + s, y + 330, x + s, u); ln(c, '#d4dcec', 5, x + s - 4, y + 334, x + s - 4, u); } }
      const L = G.L; for (let x = Math.ceil((b.von + 150) / 330) * 330; x < b.bis - 60; x += 330) { if (x < G.cam.x - 40 || x > G.cam.x + VW + 40) continue; let y = -1e9, z = 0; for (let i = 1; i < b.X.length; i++) if ((b.X[i - 1] - x) * (b.X[i] - x) <= 0) if (b.Y[i] > y) { y = b.Y[i]; z = b.Z[i]; } if (y < -1e8 || z > 2) continue; const g = L.raw(x), u = g === Infinity ? y + Math.max(200, (L.gaps.find(q => x >= q.x0 - 2 && x <= q.x1 + 2)?.yb ?? y) - y + 150) : g + 4; if (u < y + 50) continue; ln(c, INK, 20, x, y + 16, x, u); ln(c, '#8d9ab8', 14, x, y + 16, x, u); ln(c, '#d4dcec', 4, x - 3, y + 20, x - 3, u); toon(c, [[rr(x - 20, y + 20, 40, 16, 5), '#8d9ab8']], 3); const f = g === Infinity ? L.gaps.find(q => x >= q.x0 - 2 && x <= q.x1 + 2)?.y : g; if (f - y > 70) toon(c, [[rr(x - 23, f - 13, 46, 15, 4), '#aab5cf']], 3.4); }
      if (b.welle) { const x = b.bis - 120, g = L.raw(x), X = [b.bis - 26, b.Y.at(-1) + 190]; if (g < 1e8 && x > G.cam.x - 300 && x < G.cam.x + VW + 300) for (const [w, q] of [[26, INK], [18, '#8d9ab8']]) for (const d of [-70, 70]) ln(c, q, w, x + d, g + 4, X[0], X[1]); for (let i = 1; i < 4; i++) { const k = i / 4, y = lerp(g, X[1], k), a = lerp(x - 70, X[0], k), e = lerp(x + 70, X[0], k); ln(c, INK, 13, a, y, e, y); ln(c, '#d4dcec', 7, a, y, e, y); } }
    },
    // Anfang und Ende sind offene Schnittkanten: alles jenseits davon wird abgeschnitten
    schnitt(c, b) { const P = b.sn ||= (() => { const P = new Path2D(); P.rect(b.von - 900, b.oben - 900, b.bis - b.von + 1800, 3800); for (const [q, r] of [[Tuerkei.lage(b, 0), -1], [Tuerkei.lage(b, b.len), 1]]) { const C = Math.cos(q.w), S = Math.sin(q.w); [[0, -104], [80, -104], [80, 66], [0, 66]].forEach(([u, v], i) => { const x = q.x + C * u * r - S * v, y = q.y + S * u * r + C * v; i ? P.lineTo(x, y) : P.moveTo(x, y); }); P.closePath(); } return P; })(); c.clip(P, 'evenodd'); },
    auslauf(c, b, t) { // Lippe an beiden Enden; unten schießt Wasser ins Becken
      const F = TFARBE[b.farbe], q = Tuerkei.lage(b, b.len), B = G.act.find(e => e.type === 'tbecken' && Math.abs(q.x + 60 - e.x) < e.bw / 2), y1 = B && B.y - (B.h || 24), o = b.art === 'rohr' ? 4 : 6;
      if (B && y1 - q.y > 20 && b.X.at(-1) > G.cam.x - 200 && b.X.at(-1) < G.cam.x + VW + 60) { const h = y1 - q.y - o, z = Math.sqrt(2 * h / 1500), v = 300, w = 15, P = (d, e) => { const P = new Path2D(); for (let i = 0; i <= 8; i++) { const u = z * i / 8; P.lineTo(q.x + 10 + (v + d) * u * Math.cos(q.w), q.y + o + e + v * Math.sin(q.w) * u * .4 + 750 * u * u); } return P; }, M = P(0, 0); c.save(); c.beginPath(); c.rect(q.x - 60, q.y - 40, 700, y1 - q.y + 41); c.clip(); Tuerkei.strich(c, M, INK, w * 2 + 9); Tuerkei.strich(c, M, '#58cdec', w * 2); Tuerkei.strich(c, P(8, -7), '#c6f3ff', 7); Tuerkei.strich(c, M, 'rgba(255,255,255,.85)', 8, [26, 40, 12, 30], -t * 520); c.restore(); const X = q.x + 10 + v * z * Math.cos(q.w); for (let i = 0; i < 6; i++) { const u = (t * 1.9 + i / 6) % 1, a = i * 2.4; c.globalAlpha = 1 - u; c.fillStyle = '#fff'; c.fill(el(X + Math.cos(a) * 46 * u, y1 - 5 - Math.sin(u * Math.PI) * (12 + i * 3), 12 - 6 * u, 10 - 5 * u)); } c.globalAlpha = 1; }
      if (b.art === 'rohr') return; for (const s of [0, b.len]) { const q = Tuerkei.lage(b, s); c.save(); c.translate(q.x, q.y); c.rotate(q.w); toon(c, [[rr(-8, -36, 16, 79, 7), F[2]]], 4.6); c.fillStyle = F[0]; c.fill(rr(1, -31, 5, 69, 2)); c.restore(); }
    },
    rutscheHinten(c, b, t) {
      const F = TFARBE[b.farbe], K = b.pf ||= {}, M = Tuerkei, S = M.strich, rohr = b.art === 'rohr', zs = b.Z.some(z => z) ? [1, 0] : [undefined]; 
      for (const z of zs) {
        const k = z ?? 9, P = K[k] ||= rohr ? [M.linie(b, -38, z)] : [M.linie(b, 2, z), M.linie(b, 8, z), M.linie(b, -25, z)];
        if (rohr) { S(c, P[0], INK, 117); S(c, P[0], '#19a9cc', 108); M.band(c, P[0], 'rohrh', 131); continue; }
        wanne(c, b, P, F, t);
        if (z === 1) { const V = K.hv ||= M.linie(b, 24, 1); S(c, V, INK, 30); S(c, V, F[1], 24); M.band(c, V, 'v' + b.farbe, 32); }
      }
      if (rohr && b.sternig) for (let s = 90, i = 0; s < b.len; s += 46, i++) { const q = M.lage(b, s), h = 6 + 74 * hash(i * 3); c.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * 2.4 + i * 1.7)); c.fillStyle = ['#fff', '#a9f3ff', '#ffe9a0'][i % 3]; dot(c, q.x + Math.sin(q.w) * h, q.y - Math.cos(q.w) * h, 2.6 + 3 * hash(i)); } c.globalAlpha = 1;
      if (b.trichter) {
        const [x, y] = b.trichter, T = TRICHTER;
        put(c, 'ttrichter', x, y); c.save(); c.beginPath(); c.ellipse(x, y, T.rx + 6, T.ry + 4, 0, 0, TAU); c.clip();
        for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, a = t * 3.4 * -1 + k * TAU / 4 - u * 4.2, q = 1 - u * .94; c.lineTo(x + T.rx * q * Math.cos(a), y + T.ry * q * Math.sin(a) + T.tief * (1 - q)); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = k & 1 ? 4 : 8; c.lineCap = 'round'; c.setLineDash(k & 1 ? [30, 40] : [70, 46, 20, 40]); c.stroke(); } c.setLineDash([]); c.restore();
      }
      if (b.lauf && !b.lauf.fort) b.lauf.s.forEach((s, i) => { if (s >= b.len) return; const q = M.lage(b, s); put(c, 'tente', q.x + Math.sin(q.w) * 17, q.y - Math.cos(q.w) * 17 + 6 + Math.sin(t * 9 + i * 2) * 3, i, .84, 1, q.w * .8); });
    },
    rutscheVorn(c, b, t) {
      const F = TFARBE[b.farbe], K = b.pf ||= {}, M = Tuerkei, S = M.strich, z = b.Z.some(z => z) ? 0 : undefined;
      if (b.art === 'rohr') { const P = K.r ||= [M.linie(b, -38), M.linie(b, -72), M.linie(b, 6)]; M.band(c, P[0], 'rohrv', 131); return; }
      if (z === 0 && G.P.some(p => p.bahn?.b === b && p.hinten === 1)) { const Q = K[0]; if (Q) { wanne(c, b, Q, F, t); } }
      const P = K.v ||= [M.linie(b, 24, z), M.linie(b, 19, z)]; S(c, P[0], INK, 31); S(c, P[0], F[0], 25); M.band(c, P[0], 'v' + b.farbe, 32);
      if (b.trichter && G.P.some(p => p.bahn?.b === b && p.hinten > 2)) {
        const [x, y] = b.trichter, T = TRICHTER; c.save(); c.beginPath(); if (!G.P.some(p => p.bahn?.b === b && p.hinten === 4)) { c.ellipse(x, y, T.rx + 6, T.ry + 4, 0, Math.PI, 0, true); c.lineTo(x + 400, y + 420); c.lineTo(x - 400, y + 420); c.closePath(); c.clip(); } put(c, 'ttrichter', x, y); c.restore();
      }
      if (b.trichter) { const P = K.fall ||= (() => { const P = new Path2D(), i0 = b.Z.indexOf(4); let an = 0; for (let i = i0; i < b.X.length && b.X[i] < b.trichter[0] + 74; i++) { if (b.Y[i] < b.trichter[1] + 300) continue; an ? P.lineTo(b.X[i] + 2, b.Y[i] - 30) : P.moveTo(b.X[i] + 2, b.Y[i] - 30); an = 1; K.muend = i; } return P; })(); c.save(); c.beginPath(); c.rect(b.trichter[0] - 200, b.trichter[1] + TRICHTER.aus - 27, 500, 600); c.clip(); const D = [9999]; S(c, P, INK, 108, D); S(c, P, F[1], 99, D); S(c, P, F[0], 80, D); c.translate(-22, 0); S(c, P, F[2], 8, D); c.restore(); const i = K.muend, w = Math.atan2(b.Y[i] - b.Y[i - 1], b.X[i] - b.X[i - 1]); c.save(); c.translate(b.X[i] + 2, b.Y[i] - 30); c.rotate(w); toon(c, [[rr(-12, -60, 22, 120, 8), F[2]]], 4.6); c.fillStyle = F[0]; c.fill(rr(0, -54, 7, 108, 3)); c.restore(); }
    },
    muendung(c, b) { const F = TFARBE[b.farbe]; for (const s of [0, b.len]) { const q = Tuerkei.lage(b, s); c.save(); c.translate(q.x + Math.sin(q.w) * 38, q.y - Math.cos(q.w) * 38); c.rotate(q.w); toon(c, [[rr(-11, -64, 22, 128, 9), F[2]]], 5); c.fillStyle = F[0]; c.fill(rr(2, -58, 6, 116, 3)); c.restore(); } },
    vorn(c, t) { // alles, was vor den Kindern liegt: Rinnenkanten, Türrahmen, flaches Wasser
      for (const p of [...G.P, G.buddy?.o && !G.P[1] ? G.buddy.o : null]) { if (!p || p.bub) continue; const q = p.on || G.near.find(q => (q.bild === 'tkorb' || q.bild === 'tbalkon') && p.x > q.x && p.x < q.x + q.w && Math.abs(p.y - q.y) < 30); if (q?.bild === 'tkorb') { const X = q.x + q.w / 2; c.save(); c.beginPath(); c.rect(X - 110, q.y - 48, 220, 180); c.clip(); put(c, 'tkorbw', X, q.y + 108, 0, q.w / 150); c.restore(); } else if (q?.bild === 'tbalkon' && p.y <= q.y + 2) put(c, 'tbalkon', q.x + q.w / 2, q.y + 40, 0, q.w / 236); }
      const x0 = G.cam.x - 80, x1 = G.cam.x + VW + 80; for (const b of G.L.tur.bahnen) if (['rutsche', 'rohr'].includes(b.art) && b.bis > x0 - 200 && b.von < x1 + 200) { c.save(); Tuerkei.schnitt(c, b); if (!(b.rennen && Tuerkei.aufFall())) { if (b.klappe && !Tuerkei.aufFall()) { Tuerkei.rutscheHinten(c, b, t); Tuerkei.schaumBild(c, b); } Tuerkei.rutscheVorn(c, b, t); } c.restore(); if (b.art === 'rohr') Tuerkei.muendung(c, b); Tuerkei.auslauf(c, b, t); if (b.klappe) E.tbahn.schranke(c, b, t); }
      // wer gerade hinten um die Spirale saust, blitzt nur kurz durch
      for (const e of G.act) { if (e.type === 'traum') E.traum.dach(c, e); else if (e.type === 'ttor2') E.ttor2.vorn(c, e); else if (e.type === 'tturm') { E.tturm.tore(c, e, t); E.tturm.pfosten(c, e); } else if (e.type === 'tguss') E.tguss.vorn(c, e, t); else if (e.type === 'tbecken') E.tbecken.vorn(c, e, t); }
      const d = G.P.find(p => p.bahn?.b.sternig && !p.bub), L = G.L.tur; L.dunkel = lerp(L.dunkel || 0, d && d.bahn.s > 60 && d.bahn.s < d.bahn.b.len - 90 ? 1 : 0, .07);
      if (L.dunkel > .02) { const p = d || L.dp || G.P[0]; L.dp = p; const X = p.x, Y = p.y - 50; c.fillStyle = rg(c, X, Y, 520, `rgba(14,10,52,0)`, `rgba(30,40,130,${.12 * L.dunkel})`, `rgba(30,40,130,${.34 * L.dunkel})`); c.fillRect(G.cam.x - 40, G.cam.y - 40, VW + 80, VH + 80); }
      if (G.t - (L.gold ?? -9) < 3.2 && Math.random() < .7) part({ x: G.cam.x + rand(0, VW), y: G.cam.y - 10, vx: rand(-30, 30), vy: rand(160, 320), g: 40, l: 3, r: rand(5, 9), k: 'star', c: pick(['#ffe14a', '#fff', '#8ff0ff']) });
    }
  };
})();

// Was schwimmt, neigt sich unter dem Kind und schlägt beim Aufkommen Ringe
function wippe(q, t) {
  const p = G.P.find(p => p.on === q && !p.bub), u = p ? (p.x - q.x - q.w / 2) / (q.w / 2) * .075 : 0; if (p && !q.da) { q.da = 1; q.stoss = t; for (const s of [-1, 1]) platsch(q.x + q.w / 2 + s * q.w * .42, q.y + 22, 'gischt', .5); } if (!p) q.da = 0;
  q.neig = lerp(q.neig || 0, u, .14); const a = t - (q.stoss ?? -9); return q.neig + (a < 1.4 ? Math.sin(a * 15) * .05 * (1 - a / 1.4) : 0);
}
// Einzelstücke aus bg/tur_extra.webp, doppelt so groß gemalt; (x, y) ist die Mitte unten
const TBAND = { hgruen: [0, 127], hcreme: [131, 127], hblau: [262, 127], vgruen: [393, 102], vcreme: [499, 102], vblau: [605, 102], wasser: [711, 66], rohrh: [781, 148], rohrv: [933, 148] };
// Path2D, der seine Punkte mitschreibt, damit gemalte Bänder ihm folgen können
function spurpfad() { const P = new Path2D(), T = P.T = []; P.moveTo = (x, y) => { T.push([[x, y]]); Path2D.prototype.moveTo.call(P, x, y); }; P.lineTo = (x, y) => { if (T.length) T.at(-1).push([x, y]); else T.push([[x, y]]); Path2D.prototype.lineTo.call(P, x, y); }; return P; }
function scheiben(T) { // [x, y, Winkel, Länge, Weg, oben/unten]: fast gerade Stücke bis 44 Einheiten in einer Scheibe
  const R = []; for (const L of T) { let s = 0, A = null, B = null, w0 = 0; const ab = () => { if (!A) return; const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy); if (d > .5) { R.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.atan2(dy, dx), d, s + d / 2, dx < -.01 ? -1 : 1]); s += d; } A = null; };
    for (let i = 1; i < L.length; i++) { const w = Math.atan2(L[i][1] - L[i - 1][1], L[i][0] - L[i - 1][0]); if (A && (Math.abs(Math.atan2(Math.sin(w - w0), Math.cos(w - w0))) > .07 || Math.hypot(L[i][0] - A[0], L[i][1] - A[1]) > 44)) ab(); if (!A) { A = L[i - 1]; w0 = w; } B = L[i]; } ab(); } return R;
}
function wanne(c, b, P, F, t) { Tuerkei.strich(c, P[0], INK, 66); Tuerkei.strich(c, P[0], F[1], 60); Tuerkei.band(c, P[0], 'h' + b.farbe, 66); Tuerkei.band(c, P[1], 'wasser', 27, 269, -t * 420); }
const TEXTRA = { wagen: [0, 0, 440, 114], rahmen: [0, 118, 400, 415], glocke: [404, 160, 209, 285], tee: [450, 0, 430, 152], kater: [640, 170, 236, 230], stufen: [404, 450, 230, 201], sockel: [0, 560, 424, 72] };
function textra(c, n, x, y, f = 1) { const im = IMG.raum_extra, [X, Y, W, H] = TEXTRA[n]; if (!im) return; c.save(); c.translate(x, y); c.scale(f, 1); c.drawImage(im, X, Y, W, H, -W / 4, -H / 2, W / 2, H / 2); c.restore(); }
// Besondere Trittflächen: q.bild nennt das Aussehen
const TPLATT = {
  tladen(c, q) { const zu = q.sol === false, z = q.warn && Math.sin(G.t * 40) > 0 ? 2 : 0; q.zu = lerp(q.zu ?? 0, zu ? 1 : 0, .35); const X = q.x + q.w / 2, k = q.w / 160; if (q.zu > .5) { c.save(); c.translate(X, q.y); c.scale(k, .35 + .65 * (q.zu - .5) * 2); put(c, 'tklappe', 0, 0, 1); c.restore(); } else { c.save(); c.translate(X, q.y + z); c.scale(k, 1 - q.zu * 1.2); put(c, 'tklappe', 0, 32, 0); c.restore(); } if (q.warn) glow(c, X, q.y, 90, '#ff9a3c', .5); },
  // Korb am Flaschenzug: Der Ausleger sitzt an der Turmwand, oben auf dem Dach auf einem Pfosten
  tkorb(c, q) { const X = q.x + q.w / 2, o = (q.y0 - (q.ay || 0)) - (q.hoch || 300); if (q.pfosten) { ln(c, INK, 24, X + 184, o - 50, X + 184, o + 300); ln(c, '#b8702c', 16, X + 184, o - 50, X + 184, o + 300); } if (q.arm) { c.save(); c.beginPath(); c.rect(X - 200, o - 200, 308, 400); c.clip(); put(c, 'tausleger', X, o - 12); c.restore(); c.save(); c.beginPath(); c.rect(X + 108, o - 200, 400, 400); c.clip(); put(c, 'tausleger', X + q.arm, o - 12); c.restore(); } else put(c, 'tausleger', X, o - 12); for (const s of [-20, 0]) { if (s && q.y - o < 150) continue; ln(c, INK, 6, X + s, o + (s ? 0 : 12), X + s * .1, q.y - 84); ln(c, '#e8c98a', 3, X + s, o + (s ? 0 : 12), X + s * .1, q.y - 84); } put(c, 'tkorbw', X, q.y + 108, 0, q.w / 150); },
  tgurt(c, q) { toon(c, [[rr(q.x, q.y, q.w, 24, 5), '#f6d98f']], 4.4); ln(c, '#fff2c8', 5, q.x + 10, q.y + 5, q.x + q.w - 10, q.y + 5); for (let x = q.x + 40; x < q.x + q.w - 12; x += 62) ln(c, '#c9974a', 2.6, x, q.y + 10, x, q.y + 21); },
  tbrett(c, q) { for (const x of [q.x + 20, q.x + q.w - 20]) toon(c, [[pl(x - 5, q.y + 12, x + 5, q.y + 12, x + 5, q.y + 44, x - 5, q.y + 30), '#8f4a1a']], 3.4); toon(c, [[rr(q.x, q.y, q.w, 19, 6), '#e08a2e']], 4.4); ln(c, '#ffc46a', 4, q.x + 10, q.y + 5, q.x + q.w - 10, q.y + 5); },
  tsteg(c, q) { const a = Math.max(q.x, G.cam.x - 40), e = Math.min(q.x + q.w, G.cam.x + VW + 40); if (e < a) return; for (let x = q.x + 60; x < q.x + q.w - 20; x += 190) if (x > a - 20 && x < e + 20) { c.fillStyle = lg(c, 0, q.y + 40, 0, q.y + 210, INK, 'rgba(20,40,90,0)'); c.fillRect(x - 8.5, q.y + 10, 17, 200); c.fillStyle = lg(c, 0, q.y + 30, 0, q.y + 190, '#9a5f2e', 'rgba(60,110,150,0)'); c.fillRect(x - 5.5, q.y + 10, 11, 190); } toon(c, [[rr(a, q.y, e - a, 20, 3), '#c98a44']], 4.4); ln(c, '#f0c27c', 5, a, q.y + 5, e, q.y + 5); for (let x = q.x + Math.ceil((a - q.x) / 46) * 46; x < e; x += 46) ln(c, '#8a5524', 2.6, x, q.y + 2, x, q.y + 18); },
  tsims(c, q) { if (q.wand) { const X = q.x + q.w - 34, Y = q.y + 20; ln(c, INK, 17, X, Y, q.wand - 6, Y + 96); ln(c, '#b8702c', 10, X, Y, q.wand - 6, Y + 96); ln(c, '#e0a05a', 3, X - 2, Y - 2, q.wand - 8, Y + 93); } put(c, 'tsims', q.x + q.w / 2, q.y - 1, 0, q.w / 170); },
  tbalkon(c, q) { if (q.tuer) put(c, 'tbtuer', q.x + q.w / 2 + (q.tuer > 1 ? 0 : 20), q.y + 3, 0, q.tuer > 1 ? 1.26 : 1.02); put(c, 'tbalkon', q.x + q.w / 2, q.y + 40, 0, q.w / 236); },
  ttray(c, q, t) { const y = q.y + Math.sin(t * 2.4 + q.x0) * 1.5; for (const s of [0, 1]) { const x = s ? q.x + q.w - 4 : q.x + 4, f = s ? 1 : -1; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(x, y + 4, 12, -Math.PI / 2, Math.PI / 2, f < 0); c.stroke(); c.strokeStyle = '#dfe6f0'; c.lineWidth = 4; c.stroke(); } toon(c, [[pl(q.x, y, q.x + q.w, y, q.x + q.w - 16, y + 22, q.x + 16, y + 22), '#aebace']], 4.4); ln(c, '#fff', 5, q.x + 10, y + 5, q.x + q.w - 10, y + 5); },
  ttablett(c, q) { const X = q.x + q.w / 2; for (const s of [-1, 1]) { ln(c, INK, 6, X + s * (q.w / 2 - 14), q.y, X + s * 4, -44); ln(c, '#cfd6e4', 2.6, X + s * (q.w / 2 - 14), q.y, X + s * 4, -44); } put(c, 'thaken', X, -74, 0, 1.15); toon(c, [[rr(q.x, q.y, q.w, 15, 7), '#c3cddd']], 4); ln(c, '#fff', 4, q.x + 12, q.y + 4, q.x + q.w - 12, q.y + 4); },
  tmatte(c, q, t) { const v = Math.round(q.x0 / 250) % 3; put(c, 'tmatte', q.x + q.w / 2, q.y + [21, 33, 25][v] * q.w / 180 + Math.sin(t * 2 + q.x0) * 1.4, v, q.w / 180, 1, wippe(q, t) + Math.sin(t * 1.6 + q.x0) * .015); },
  tkroko(c, q, t) { put(c, 'tkroko', q.x + q.w / 2, q.y + 32 + Math.sin(t * 2 + q.x0) * 1.4, 0, q.w / 180, 1, wippe(q, t)); },
  tschaukel(c, q) { put(c, 'tschaukel', q.x + q.w / 2, q.y + 26, 0, q.w / 180); for (const s of [-1, 1]) { const x = q.x + q.w / 2 + s * q.w * .44; const y = G.L.tur.seil ? G.L.tur.seil(x) : q.y - 900; ln(c, INK, 8, x, q.y - 10, x, y); ln(c, '#e8c98a', 4, x, q.y - 10, x, y); toon(c, [[el(x, y, 8), '#ffc93c']], 3.4); } },
  treifen(c, q, t) { put(c, 'treifen', q.x + q.w / 2, q.y + 40 + Math.sin(t * 2.4 + q.x0) * 2, 0, q.w / 142, 1, wippe(q, t) + Math.sin(t * 1.9 + q.x0) * .03); },
  // Runde Badeinsel: dicker Schwimmring in Türkis und Weiß, oben Holzdielen, seitlich ein Halteseil
  tinselchen(c, q, t) {
    const b = q.w / 2, n = wippe(q, t) * .5; c.save(); c.translate(q.x + b, q.y + Math.sin(t * 1.9 + q.x0) * 1.2); c.rotate(n);
    c.save(); const R = rr(-b - 6, 6, 2 * b + 12, 32, 16); c.clip(R); c.fillStyle = '#fbfdff'; c.fill(R); for (let i = -4; i < 5; i += 2) { c.fillStyle = '#19b9c9'; c.fillRect(i * b / 4.5 - b / 9, 0, b / 4.5, 44); } c.fillStyle = 'rgba(12,70,110,.28)'; c.fillRect(-b - 8, 26, 2 * b + 16, 14); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(rr(-b + 8, 11, 2 * b - 16, 4, 2)); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(R);
    toon(c, [[rr(-b, -1, 2 * b, 13, 5), '#dba05a']], 3.6); ln(c, '#ffdfa4', 3, -b + 7, 2.5, b - 7, 2.5); for (let x = -b + 22; x < b - 8; x += 24) ln(c, '#99602c', 2.2, x, 2, x, 10);
    c.restore();
  },
  tfloss(c, q, t) { const X = q.x + q.w / 2; for (const s of [-1, 1]) glow(c, X + s * q.w * .42, q.y - 26, 74 + 8 * Math.sin(t * 5 + s + q.x0), '#ffc24a', .75); put(c, 'tfloss', X, q.y + 27 + Math.sin(t * 2 + q.x0) * 1.5, Math.round(q.x0 / 250) & 1, q.w / 190, 1, wippe(q, t) + Math.sin(t * 1.5 + q.x0) * .012); if (q.kater) { const n = Math.floor(t * 2.5), d = Math.abs(G.P[0].x - X); textra(c, 'kater', X + q.w * .2, q.y + 5 - Math.abs(Math.sin(t * 7.85)) * 3); if (n !== q.ton && d < 620) { q.ton = n; const i = [0, 2, 4, 7, 4, 2, 5, 9][n % 8]; Sound.tone({ f: 330 * 2 ** (i / 12), t: .3, v: .045 * (1 - d / 700), type: 'triangle' }); part({ x: X + q.w * .2 - 40, y: q.y - 90, vx: rand(-50, 10), vy: rand(-110, -70), g: -10, l: 1.2, r: 6, k: 'star', c: pick(['#ffe14a', '#8ff0ff', '#ff9ac0']) }); } } }
};

// Namensschild einer Rutsche: hängt an einem Ausleger über dem Einstieg, nach der Fahrt leuchtet es grün
function tafel(c, b, x, y, t, f = 1) {
  const w = 40 + b.name.length * 14.5, X = x + f * (w + 20); ln(c, INK, 16, x - f * 14, y, X, y); ln(c, '#fff6ea', 9, x - f * 14, y, X, y); toon(c, [[el(X, y, 10), '#2cc4d8']], 4);
  c.save(); c.translate(x + f * (14 + w / 2), y + 48); c.rotate(Math.sin(t * 1.3 + b.nr) * .014); if (b.fertig) glow(c, 0, 0, 120, '#7dff6a', .5); c.save(); c.scale(w / 220, 1.15); put(c, 'ttschild', 0, 0); c.restore(); const m = G.L.tur?.bahnen.filter(q => q.rutsche).indexOf(b); if (m >= 0) { c.save(); if (!b.fertig) c.globalAlpha = .55; put(c, 'tmarke', f * (w / 2 + 4), 4, m, b.fertig ? 1 + .05 * Math.sin(t * 4) : .84); c.restore(); }
  c.font = 'italic 800 32px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(b.name, 0, 1); c.fillStyle = b.fertig ? '#c9ff9a' : '#fff'; c.fillText(b.name, 0, 1); c.restore();
}

// Kleine Saftbar unter der Markise: Theke aus Holz, Karaffe und bunte Gläser mit Strohhalm
function saftbar(c, x, y, b) {
  const h = 50; toon(c, [[rr(x - b + 8, y - h, 2 * b - 16, h + 1, 4), '#c9793a']], 4); for (let i = 1; i < 5; i++) ln(c, '#8f4f20', 2.4, x - b + 8 + i * (2 * b - 16) / 5, y - h + 8, x - b + 8 + i * (2 * b - 16) / 5, y - 3);
  toon(c, [[rr(x - b + 2, y - h - 7, 2 * b - 4, 12, 5), '#fff1d6']], 3.6);
  const glas = (gx, f) => { ln(c, '#fff', 2.6, gx + 2, y - h - 16, gx + 7, y - h - 32); toon(c, [[pl(gx - 7, y - h - 25, gx + 7, y - h - 25, gx + 5, y - h - 7, gx - 5, y - h - 7), f]], 2.8); ln(c, 'rgba(255,255,255,.7)', 2, gx - 3.4, y - h - 21, gx - 2.6, y - h - 11); };
  glas(x - b * .56, '#ff9a2e'); glas(x - b * .22, '#ff5d7c'); glas(x + b * .62, '#8fd94a');
  toon(c, [[pl(x + b * .1, y - h - 34, x + b * .36, y - h - 34, x + b * .4, y - h - 7, x + b * .06, y - h - 7), '#ffd23e']], 3); ln(c, 'rgba(255,255,255,.8)', 2.4, x + b * .15, y - h - 28, x + b * .13, y - h - 12);
}
// Jeder Turm hat ein eigenes Dach: Terrakotta, Türkis, Blau, Grün
const DACHTON = [null, '#14b8c8', '#2f74e6', '#52b836'];
function dachbunt(c, x, y, n, t) {
  const f = DACHTON[n]; if (!f) return put(c, 'ttdach', x, y); const B = dachbunt.b ||= {};
  if (!B[n] && SPR.ttdach0) { const m = mk(760, 360), q = m.getContext('2d'); put(q, 'ttdach', 380, 300); q.globalCompositeOperation = 'hue'; q.fillStyle = f; q.fillRect(0, 0, 760, 292); q.globalCompositeOperation = 'destination-in'; put(q, 'ttdach', 380, 300); B[n] = m; }
  if (B[n]) c.drawImage(B[n], x - 380, y - 300);
}

const RENNEN = [[-40, 10], [10, 60], [60, 110], [90, 150]];      // Antrieb der beiden Enten je Stufe; rechts halten sind 130, der Turbo entscheidet
const TSPRUNG = (e, rx, top, v, fn) => { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-7 * 1 / 60)); bounceOn(e, rx, top, v, fn); };
Object.assign(E, {
  tbahn: {
    schranke(c, b, t) { // rot-weißer Balken vor der Brust, schnellt bei „Los!“ hoch
      const a = b.los ? 1 - Math.exp(-(t - b.los) * 14) : 0, k = b.zahl ? Math.sin(t * 50) * .02 : 0; c.save(); c.translate(b.X[0] - 6, b.Y[0] - 50); c.rotate(a * 1.45 + k); put(c, 'tschranke', 0, 0); c.restore();
    },
    u(e, dt) {
      const b = e.b; for (const p of G.P) if (p.bahn?.b === b && (p.bub || p.ko || G.st !== 'play')) { p.bahn = null; p.bach = false; p.tilt = 0; }
      if (b.lauf) { const l = b.lauf, da = G.P.some(p => p.bahn?.b === b); l.t += dt; if (!l.fort) { const k = Math.max(...G.P.map(p => p.bahn?.b === b ? p.bahn.s : -1)); l.s = l.s.map((s, i) => { const q = Tuerkei.lage(b, s), v = l.v[i] = clamp(l.v[i] + (Math.sin(q.w) * b.zug - l.v[i] * b.reib + RENNEN[stufe()][i] - (b.revanche ? 34 : 0)) * dt, b.min, b.max); return Math.min(b.len, s + v * (1 + .05 * Math.sin(l.t * 2.3 + i * 2.4)) * (k < 0 ? 1 : 1 + clamp((k - s) / 2200, -.12, .12)) * dt); }); } if (!da && l.t > 1 && l.s.every(s => s >= b.len)) b.lauf = null; }
      if (b.klappe && !G.P.some(p => p.gr && p.x > b.X[0] - 110 && p.x < b.X[0] + 34 && Math.abs(p.y - b.Y[0]) < 60) && !(G.t - b.los < .8)) b.zahl = b.zn = b.los = 0;
    },
    d(c, e, t) {
      const b = e.b; if (b.art === 'wal') return;
      if (b.art === 'seil') { const P = b.pl ||= Tuerkei.linie(b, -182, undefined, 'lot'); Tuerkei.strich(c, P, INK, 9); Tuerkei.strich(c, P, '#e8c98a', 4); { const x = b.X.at(-1), y = b.Y.at(-1) - 182; for (const [w, k] of [[9, INK], [4, '#e8c98a']]) ln(c, k, w, x, y, x + 90, y + 22); } for (const i of [0, b.X.length - 1]) { const x = b.X[i] + (i ? 90 : 0), y = b.Y[i] + (i ? 22 : 0), g = G.L.raw(x); toon(c, [[rr(x - 9, y - 204, 18, i && g < 1e8 ? g - y + 206 : 206, 4), '#9a5f2e']], 4); } const O = G.P.filter(p => p.bahn?.b === b).map(p => { const q = Tuerkei.lage(b, p.bahn.s); return [q.x, q.y - 182, q.w, p.bahn.h]; }), o = G.buddy?.o; if (o?.an === 'gleit' && !G.P[1]) { const ox = o.x + SIZE[G.buddy.who] * (16 * Math.cos(o.tilt) + 146 * Math.sin(o.tilt)), i = b.X.findIndex(x => x >= ox); if (i > 0) { const u = (ox - b.X[i - 1]) / (b.X[i] - b.X[i - 1]); O.push([ox, lerp(b.Y[i - 1], b.Y[i], u) - 182, Math.atan2(b.Y[i] - b.Y[i - 1], b.X[i] - b.X[i - 1]), 0]); } } for (const [x, y, w, h] of O) { if (h > 40) continue; c.save(); c.translate(x, y); ln(c, INK, 7, 0, 4, 0, 34); ln(c, '#aebace', 3, 0, 4, 0, 34); toon(c, [[rr(-25, 30, 50, 10, 5), '#8a4b1c']], 3.4); c.rotate(w); toon(c, [[rr(-26, -14, 52, 18, 7), '#e8483c']], 3.4); for (const s of [-13, 13]) { toon(c, [[el(s, -2, 7), '#ffe14a']], 3); c.save(); c.translate(s, -2); c.rotate(t * 30); ln(c, INK, 2, -5, 0, 5, 0); c.restore(); } c.restore(); } return; }
      c.save(); Tuerkei.schnitt(c, b); Tuerkei.rutscheHinten(c, b, t); if (b.rennen && Tuerkei.aufFall()) Tuerkei.rutscheVorn(c, b, t); c.restore();
      Tuerkei.schaumBild(c, b);
      if (b.klappe) 
      if (b.ringboot) for (const p of G.P) if (p.bahn?.b === b) { c.save(); c.translate(p.x, p.y); c.rotate(p.tilt || 0); put(c, 'treifen', 0, 20, 0, 1.06); c.restore(); }
    }
  },
  // Treppenturm aus Holz: hinten Treppen, Decks und Geländer, die weißen Eckpfosten stehen vor den Kindern
  tturm: {
    u() { },
    tore(c, e, t) { for (const [i, d] of TSTG.decks.entries()) { if (e.deko || (e.nur ? i < 2 : i < 1)) continue; const X = e.x + 194, Y = e.y - d + 4; if (![...G.P, G.buddy?.o].some(p => p && Math.abs(p.x - X) < 130 && Math.abs(p.y - Y) < 150)) continue; c.save(); c.beginPath(); c.rect(X, Y - 185, 110, 185); c.clip(); E.tturm.tor(c, e, i + 1); c.restore(); } },
    tor(c, e, i) { const Y = e.y - TSTG.decks[i - 1], b = e.deko ? null : G.L.tur.bahnen.find(b => b.rutsche && Math.abs(b.X[0] - e.x - 250) < 4 && Math.abs(b.Y[0] - Y) < 12); put(c, 'ttgate', e.x + 194, Y + 4, b ? { gruen: 0, creme: 1, mint: 2, blau: 3 }[b.farbe] : 0); },
    pfosten(c, e) { const D = [0, ...TSTG.decks, TSTG.decks[2] + 262]; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { c.save(); c.translate(e.x + s * 251, e.y + 4 - D[i]); c.scale(1, (D[i + 1] - D[i]) / 300); put(c, 'ttpost', 0, 0); c.restore(); } toon(c, [[rr(e.x + s * 251 - 27, e.y - 16, 54, 20, 5), '#e9dccb']], 4); } },
    d(c, e, t) {
      if (e.deko && !e.roh) { // im Nachtflug: einmal gemalt, blau getönt, mit Lichtern
        if (!e.cv) { e.cv = mk(700, 1380); const q = e.cv.getContext('2d'); q.translate(350 - e.x, 1350 - e.y); e.roh = 1; this.d(q, e, t); e.roh = 0; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(40,34,140,.52)'; q.fillRect(0, 0, 700, 1380); }
        c.drawImage(e.cv, e.x - 350, e.y - 1350); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = e.y - [60, ...TSTG.decks.map(d => d + 130)][i]; glow(c, e.x + s * 205, y, 90 + 10 * Math.sin(t * 3 + i + s), '#ffc24a', .8); c.fillStyle = '#ffe9a0'; dot(c, e.x + s * 205, y, 9); } return;
      }
      const D = [0, ...TSTG.decks], X = e.x, Y = e.y, mitte = e.deko ? null : G.L.tur.bahnen.filter(b => b.rutsche && Math.abs(b.X[0] - X - 250) < 4);
      // Rückseite: dünne Streben geben dem Turm Tiefe
      for (const s of [-1, 1]) { ln(c, INK, 15, X + s * 205, Y + 2, X + s * 205, Y - 1240); ln(c, '#d8c4ac', 9, X + s * 205, Y + 2, X + s * 205, Y - 1240); }
      for (let i = 0; i < 3; i++) { const f = i & 1 ? -1 : 1, g = D[i + 1] - D[i], q = (e.stiege ||= (G.L.plats || []).filter(q => q.treppe && Math.abs(q.treppe.x - X) < 200 && Math.abs(Y - q.treppe.y) < 1010).sort((a, b) => b.treppe.y - a.treppe.y))[i]; c.save(); c.translate(X + (i & 1 ? -30 : 49), Y - D[i] + 2); c.scale(f * (i & 1 ? .963 : 1), (g + 3) / 276.3); put(c, 'ttstufe', 0, 0); c.restore();
        // Handlauf
        const a = i & 1 ? 118 : -128, b = i & 1 ? -168 : 170; for (let k = 0; k < 4; k++) { const x = X + lerp(a, b, k / 4.2), y = Y - D[i] - g * k / 4.2 - 6; ln(c, INK, 11, x, y, x, y - 66); ln(c, '#fff6ea', 5.5, x, y, x, y - 66); } for (const [w, z] of [[15, INK], [8, '#fff6ea']]) ln(c, z, w, X + a, Y - D[i] - 72, X + lerp(a, b, .72), Y - D[i] - g * .72 - 72);
        if (q?.klang && G.t - q.klang.t < .35) { const n = q.klang.n, x = q.treppe.x + f * (n + .5) * 29, y = q.treppe.y - (n + .6) * g / 11, k = 1 - (G.t - q.klang.t) / .35; glow(c, x, y, 54, '#ffe14a', .8 * k); } }
      for (let i = 1; i < 4; i++) { const raus = e.nur ? i === 3 : i > 1; c.save(); c.translate(X - (raus ? 62 : 0), Y - D[i] + 3); c.scale(raus ? .745 : 1, 1); put(c, 'ttgel', 0, 0); c.restore(); put(c, 'ttdeck', X, Y - D[i]);
        if (raus) { const b = mitte?.find(b => Math.abs(b.Y[0] - Y + D[i]) < 12); put(c, 'ttgate', X + 194, Y - D[i] + 4, b ? { gruen: 0, creme: 1, mint: 2, blau: 3 }[b.farbe] : 0); if (b) tafel(c, b, X + (b.links ? -266 : 266), Y - D[i] - 186, t, b.links ? -1 : 1); } }
      dachbunt(c, X, Y - D[3] - 256, e.deko ? 0 : e.nr ??= G.L.ents.filter(q => q.type === 'tturm').sort((a, b) => a.x - b.x).indexOf(e), t); if (e.deko) this.pfosten(c, e);
      // Wegweiser: wo die nächste Treppe beginnt
      if (!e.deko) for (const [i, f] of e.nur ? [[0, -1], [1, 1]] : [[0, -1], [1, 1]]) for (let k = 0; k < 2; k++) { const o = 4 * Math.sin(t * 5 - k), x = X + f * (64 + (k - .5) * 30 + o) - (i ? 60 : 0), y = Y - D[i + 1] - 44; c.save(); c.translate(x, y); c.scale(f, 1); for (const [w, q] of [[15, INK], [8, '#ffc928']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-8, -15); c.lineTo(8, 0); c.lineTo(-8, 15); c.stroke(); } c.restore(); }
    }
  },
  tding: { u() { }, d(c, e) { put(c, e.n, e.x, e.y + 3, 0, ESSEN); } },
  // Zimmer im Querschnitt: gemalte Rückwand, Dachkante; die Böden malt das Level
  traum: {
    u() { }, d() { },
    hinten(c, e, t) {
      const A = IMG['raum_' + e.bild], B = IMG['raum_' + e.bild + '2'] || A, z = .8, Y = e.y - 840 * z, H = 850 * z; if (A) for (let i = 0; i < e.n; i++) { const x = e.ox + i * 1229; if (x > G.cam.x + VW + 40 || x + 1229 < G.cam.x - 40) continue; const im = i & 1 ? B : A; c.save(); if (i & 1 && B === A) { c.translate(x + 1229, 0); c.scale(-1, 1); } else c.translate(x, 0); c.drawImage(im, 0, 0, im.width, 850, 0, Y, 1230, H); if (e.bild === 'hamam' && i === 2) { const k = im.width / 1230; c.drawImage(im, 340 * k, 478, 180 * k, 372, 862, Y + 478 * z, 190, 372 * z); } c.restore(); }
      const [L, R] = e.dach || [0, 0], a = e.ox - L, b = e.ox + e.br + R, x0 = Math.max(a, G.cam.x - 60), x1 = Math.min(b, G.cam.x + VW + 60); if (x1 < x0) return;
      c.fillStyle = { halle: '#5b3320', hamam: '#8f8296', sauna: '#7a4319' }[e.bild]; c.fillRect(Math.max(x0, e.ox), Y + H - 3, Math.min(x1, e.ox + e.br) - Math.max(x0, e.ox), 170);
    },
    dach(c, e) { if (!e.dach) return; const [L, R] = e.dach, Y = e.y - 672, a = e.ox - L, b = e.ox + e.br + R, n = Math.round((b - a) / 560), w = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * w; if (x > G.cam.x + VW + 40 || x + w < G.cam.x - 40) continue; c.save(); c.beginPath(); c.rect(x - (i ? 0 : 20), Y - 90, w + (i ? 0 : 20) + (i < n - 1 ? .6 : 20), 120); c.clip(); c.translate(x + w / 2, Y + 6); c.scale((w + 12) / 566, 1.1); put(c, 'tziegel', 0, 0); c.restore(); } }
  },
  // Tor quer zum Weg, schräg von außen gesehen. f = -1 Eingang (das Haus liegt rechts von e.x), 1 Ausgang (Haus links), 0 nur ein Pfeiler.
  // Die nahe Mauerhälfte kommt in vorn() noch einmal vor die Kinder: So gehen sie wirklich hindurch.
  ttor2: {
    K: .7025, MITTE: 157, LICHT: [80, 226], BLICK: { halle: [345, 136], hamam: [345, 146], sauna: [92, 146] },      // Maßstab, Mitte und Öffnung ab der nahen Mauerkante; ruhiger Ausschnitt der Saalwand, den man durchs Tor sieht
    u() { },
    bild(c, e) { const im = IMG.raum_tore, k = E.ttor2.K; if (!im) return; c.save(); c.translate(e.x, e.y + 3); c.scale(e.f * k, k); c.drawImage(im, e.v * 410, 0, 410, 970, -4, -961, 410, 970); c.restore(); },
    d(c, e) {
      if (e.f) { // durch die Öffnung sieht man die Wand des Saals, in den es geht
        const r = e.raum ||= G.L.ents.find(q => q.type === 'traum' && Math.abs((e.f < 0 ? q.ox : q.ox + q.br) - e.x) < 4), im = r && IMG['raum_' + r.bild], [a, b] = E.ttor2.LICHT; if (im) { const [q, w] = E.ttor2.BLICK[r.bild], k = im.width / 1229; c.save(); c.translate(e.x, 0); c.scale(e.f, 1); c.drawImage(im, q * k, 315, w * k, 535, a, e.y - 420, b - a, 428); c.fillStyle = lg(c, a, 0, b, 0, 'rgba(50,20,40,.5)', 'rgba(50,20,40,.14)'); c.fillRect(a, e.y - 420, b - a, 423); c.fillStyle = lg(c, 0, e.y - 420, 0, e.y - 230, 'rgba(50,20,40,.45)', 'rgba(50,20,40,0)'); c.fillRect(a, e.y - 420, b - a, 190); c.restore(); }
        E.ttor2.bild(c, e); return;
      }
      const [a, b, l] = [['#f0dfc4', '#c9a06a', '#fff6e4'], ['#d9d2d6', '#a79aa6', '#f6f2f4'], ['#c07a34', '#8a4b1c', '#eaa75c']][e.v], h = 672, y = e.y - h, x = e.x;
      toon(c, [[rr(x - 27, y, 54, h + 2, 3), a]], 4.4); c.fillStyle = b; c.fillRect(x + 8, y + 4, 16, h - 4); c.fillStyle = l; c.fillRect(x - 20, y + 4, 7, h - 4);
      for (let i = 0; i < 4; i++) ln(c, 'rgba(120,105,120,.35)', 3, x - 9 + i * 5, y + 30 + i * 9, x - 9 + i * 5, y + h - 20 - i * 14);
      for (const [Y, H] of [[y, 30], [e.y - 34, 36]]) toon(c, [[rr(x - 37, Y, 74, H, 5), a]], 4.4);
    },
    vorn(c, e) { if (!e.f) return; const m = E.ttor2.MITTE; c.save(); c.beginPath(); c.rect(e.f > 0 ? e.x - 12 : e.x - m, e.y - 700, m + 12, 708); c.clip(); E.ttor2.bild(c, e); c.restore(); }
  },
  tbecken: { u() { }, d() { }, vorn(c, e, t) { const R = (e.ringe || []).filter(r => G.t - r[1] < 2.2), W = x => R.reduce((s, [X, T, k]) => { const a = G.t - T, d = (Math.abs(x - X) - 430 * a) / 46; return s - 17 * k * Math.exp(-d * d) * (1 - a / 2.2); }, Math.sin(x / 31 + t * 2.6) * 2.6 + Math.sin(x / 13 - t * 2) * 1.2); const x0 = e.x - e.bw / 2, x1 = e.x + e.bw / 2, y = e.y - (e.h || 24), P = new Path2D(); P.moveTo(x0, y); for (let x = x0; x <= x1; x += 12) P.lineTo(x, y + W(x)); for (let x = x1; x >= x0; x -= 12) { const g = G.L.raw(x); P.lineTo(x, Math.max(y - 2, (g < 1e8 ? g : e.y) + 1)); } P.closePath(); c.fillStyle = 'rgba(70,208,222,.8)'; c.fill(P); c.beginPath(); for (let x = x0; x <= x1; x += 12) c.lineTo(x, y + W(x)); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; c.stroke(); } },
  // ---------- Wasserspiele in den Landebecken ----------
  tduese: { u(e, dt) { e.v = 1; e.top = 250; e.up = 980; if (G.P.some(p => p.nachrutsch > 0 && Math.abs(p.x - e.x) < 700)) { e.hh = lerp(e.hh || 0, 0, 1 - Math.exp(-10 * dt)); e.act = e.warn = false; return; } E.geyser.u(e, dt); }, d(c, e, t) { if (e.hh > 8) saeule(c, e.x, e.y - 20, e.hh, 0, t); else if (e.warn) saeule(c, e.x, e.y - 20, 40 + 14 * Math.sin(t * 20), 0, t); put(c, 'tduese', e.x, e.y - 14); } },
  tpilz: { u(e) { TSPRUNG(e, 142, p => 274 - 56 * ((p.x - e.x) / 142) ** 2, 1060); }, d(c, e, t) { const q = e.sq || 0; c.save(); c.translate(e.x, e.y); c.scale(1 + q * .06, 1 - q * .14); put(c, 'tpilz', 0, 0); c.lineCap = 'round'; c.setLineDash([16, 44]); for (let i = -6; i <= 6; i++) if (i) { c.lineDashOffset = -t * 430 + i * 23; ln(c, '#fff', i & 1 ? 5 : 3.4, i * 20, -182 + Math.abs(i) * 2, i * 20.6, -24); } c.setLineDash([]); c.restore(); } },
  triesenente: { u(e) { TSPRUNG(e, 92, p => p.x < e.x + 22 ? 150 : 104, 940, () => Sound.tone({ f: 900, f2: 1500, t: .12, v: .09, type: 'square' })); }, d(c, e, t) { const q = e.sq || 0; c.save(); c.translate(e.x, e.y - 12 + Math.sin(t * 2.2 + e.x0) * 3); c.rotate(Math.sin(t * 1.5 + e.x0) * .03); c.scale(1 + q * .12, 1 - q * .22); put(c, 'triesenente', 0, 0); c.restore(); } },
  tblume: { // Dusche: wer drunter steht, wird nass, und aus dem Becken wachsen Sterne
    u(e, dt) { for (const p of G.P) { if (p.bub || p.x < e.x + 40 || p.x > e.x + 230 || p.y < e.y - 90) continue; if (Math.random() < dt * 34) part({ x: p.x + rand(-26, 26), y: p.y - 104, vx: rand(-150, 150), vy: rand(-170, -40), g: 800, l: .5, r: rand(3, 6), c: pick(['#fff', '#8fe6f5']), k: 'spray' }); e.zeit = (e.zeit || 0) + dt; if (e.zeit > .55) p.dusch = Math.max(p.dusch || 0, G.t - .7); if (e.zeit > .55 && !e.voll) { e.voll = 1; addStars(p, 5); Sound.play('item'); burst(p.x, p.y - 90, 20, ['#ff9ac0', '#ffe14a', '#8ff0ff'], { k: 'star', v: 320 }); pop(p.x, p.y - 180, 'Blumendusche! +5', '#ff9ac0', 44); } } e.bl = lerp(e.bl || 0, e.voll ? 1 : 0, 1 - Math.exp(-4 * dt)); },
    d(c, e, t) { put(c, 'tblume', e.x, e.y + 2, 0, 1 + .06 * (e.bl || 0), 1, Math.sin(t * (1.6 + 3 * (e.bl || 0))) * (.02 + .04 * (e.bl || 0))); for (let k = 0; k < 4; k++) { const v = 60 + k * 46; c.beginPath(); for (let i = 0; i <= 8; i++) { const z = i / 8 * .58; c.lineTo(e.x + 26 + k * 6 + v * z, e.y - 148 + k * 5 + 330 * z * z); } c.lineCap = 'round'; for (const [q, w, D] of [[INK, 13], ['#58cdec', 8], ['#fff', 4, [14, 22]]]) { c.strokeStyle = q; c.lineWidth = w; c.setLineDash(D || []); c.lineDashOffset = -t * 300 - k * 9; c.stroke(); } const X = e.x + 26 + k * 6 + v * .58, u = (t * 1.6 + k * .27) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(el(X, e.y - 26, 8 + 20 * u, 3 + 5 * u)); c.globalAlpha = 1; } c.setLineDash([]);  } },
  // ---------- Gasse ----------
  // Wal im Landebecken: nach der ersten Rutsche pustet er zurück auf den Turm, sonst federt er
  twal: {
    u(e, dt) {
      const B = G.L.tur.bahnen, R = B[e.zuerst], rev = e.nochmal && R.platz > 1 && !R.revanche && !R.lauf, b = B[rev || B[e.nochmal]?.art === 'wal' && e.nochmal && G.P.some(p => p.bahn?.b === B[e.nochmal]) ? e.nochmal : e.bahn], m = R.fertig && !B[e.dann].fertig; e.rev = rev; e.ruft = m && !G.P.some(p => p.bahn); e.lacht = Math.max(0, (e.lacht || 0) - dt); const f = G.P.find(p => p.bahn?.b === b); e.voll = f && !f.bahn.los ? 1 : 0; if (f?.bahn.los && f.bahn.s < 300) { e.lacht = 1.6; e.jet = G.t; }
      if (m) { for (const p of G.P) if (!p.bahn && !p.bub && !p.ko && Math.abs(p.x - e.x) < 104 && p.y > e.y - 760) { Tuerkei.start(p, b); if (rev) e.revN = 1; } if (e.revN && !G.P.some(p => p.bahn?.b === b && !p.bahn.los)) { R.revanche = 1; e.revN = 0; } } else TSPRUNG(e, 118, p => 104 + 34 * sat(1 - Math.abs(p.x - e.x) / 118), 900, () => { e.lacht = 1; Sound.tone({ f: 240, f2: 520, t: .3, v: .1, type: 'sine' }); });
    },
    d(c, e, t) {
      const v = e.voll ? 1 : e.lacht > 0 ? 2 : Math.sin(t * .9 + e.x0) > .93 ? 3 : 0, q = e.sq || 0, a = t - (e.jet ?? -9), z = e.voll ? Math.sin(t * 55) * .015 : Math.sin(t * 2) * .012;
      if (a < .9) { c.save(); c.globalAlpha = Math.min(1, (.9 - a) * 4); c.translate(e.x + 8, e.y - 112); c.scale(.62, 1.5 * Math.min(1, a * 7) * (1 - .3 * a)); put(c, 'twalstr', 0, 0); c.restore(); }
      c.save(); c.translate(e.x, e.y + 6); c.scale(1 + q * .1 - z + (e.voll ? .05 : 0), 1 - q * .18 + z * 2 + (a < .5 ? .12 * (1 - a * 2) : 0)); put(c, 'twal', 0, 0, v); c.restore();
      if (!e.ruft) return; const y = e.y - 262 + 7 * Math.sin(t * 4); glow(c, e.x, y, 110, '#ffe14a', .5); toon(c, [[el(e.x, y, 50), '#fff']], 5); const m = G.L.tur.bahnen.filter(b => b.rutsche).indexOf(G.L.tur.bahnen[e.dann]); put(c, 'tmarke', e.x, y, e.rev ? m - 1 : m, 1); if (e.rev) { c.font = 'italic 800 40px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText('Noch mal?', e.x, y - 66); c.fillStyle = '#ffe14a'; c.fillText('Noch mal?', e.x, y - 66); } gpfeil(c, 'unten', e.x, y + 84, t);
    }
  },
  tmarkise: { u(e) { TSPRUNG(e, 84 * (e.s || 1), 34, e.v || 960); }, d(c, e) { const q = e.sq || 0; if (e.wand) { const f = Math.sign(e.x - e.wand), X = e.x + f * 80; for (const [w, k] of [[8, INK], [4, '#e8c98a']]) { ln(c, k, w, X, e.y, e.wand, e.y - 170); } for (const [w, k] of [[17, INK], [10, '#b8702c']]) { ln(c, k, w, X - f * 6, e.y - 4, e.wand, e.y - 4); ln(c, k, w, e.x + f * 20, e.y, e.wand, e.y + 84); } toon(c, [[el(e.wand, e.y - 170, 10), '#9fb2cf']], 4); } else if (e.pf) for (const s of [-1, 1]) { const x = e.x + s * 70 * (e.s || 1), g = G.L.raw(x); ln(c, INK, 15, x, e.y - 6, x, g); ln(c, '#e2552f', 9, x, e.y - 6, x, g - 2); } if (e.pf && !e.wand) saftbar(c, e.x, G.L.raw(e.x), (e.s || 1) * 70); const w = q * Math.cos(G.t * 26) * .5 + q * .5; c.save(); c.translate(e.x, e.y + (e.pf ? 2 : -46)); c.scale((e.s || 1) * (1 + Math.max(0, w) * .05), e.pf ? 1 - w * .42 : 1 - w * .2); put(c, e.pf ? 'tmarkise' : 'tmarkisew', 0, 0); c.restore(); } },
  // Der Eismann zieht die Waffel zweimal weg, beim dritten Griff darf man zupacken. Arm hoch, gerade oder tief, die Stange sitzt immer in der Faust
  teis: {
    faust: e => e.a > .5 ? [0, e.x - 47, e.y - 169] : e.a < -.12 ? [1, e.x - 83, e.y - 79] : [2, e.x - 66, e.y - 126],
    u(e, dt) {
      const A = [0, .78, 1.1, -.3]; e.a ??= 0; e.zi ??= 0; e.zt = (e.zt || 0) + dt; e.froh = Math.max(0, (e.froh || 0) - dt);
      if (e.fertig) return; const nah = G.P.some(p => !p.bub && Math.abs(p.x - e.x) < 520); if (!nah) return;
      const halt = [1.5, 1.25, 1.05, .9][stufe()]; if (e.zt > halt) { e.zt = 0; e.zi = (e.zi + 1) % 4; Sound.tone({ f: 620 + e.zi * 90, f2: 820, t: .09, v: .05, type: 'triangle' }); } e.a = lerp(e.a, A[e.zi], 1 - Math.exp(-16 * dt));
      const [, hx, hy] = this.faust(e), X = hx - Math.cos(e.a) * 232, Y = hy - Math.sin(e.a) * 232; e.kx = X; e.ky = Y; for (const p of G.P) { if (p.bub || p.ko || Math.hypot(p.x - X, p.y - 56 - Y) > 66 || e.zt < .12) continue; if ((e.n = (e.n || 0) + 1) < 3) { e.zi = (e.zi + 1 + (e.n & 1)) % 4; e.zt = -.35; e.froh = .8; Sound.play('affe'); pop(X, Y - 50, pick(['Hoppla!', 'Hihi!', 'Zu langsam!']), '#fff', 34); } else { e.fertig = 1; e.froh = 9; addStars(p, 10); Sound.play('item'); burst(X, Y, 24, ['#ff9ac0', '#fff', '#ffe14a'], { k: 'star', v: 340 }); pop(X, Y - 60, 'Erwischt! +10', '#ffe14a', 46); } break; }
    },
    d(c, e, t) { const [v, x, y] = this.faust(e), h = e.froh > 0 ? Math.abs(Math.sin(t * 9)) * 7 : 0; shadow(c, e.x, e.y - 2, 74); if (e.fertig) return put(c, 'teis', e.x, e.y + 4 - h, 3, 1, 1, 0); c.save(); c.translate(x, y - h); c.rotate(e.a); put(c, 'tstab', -125, 45); c.restore(); put(c, 'teis', e.x, e.y + 4 - h, v); }
  },
  // Die Katze läuft voraus, wartet und miaut. W: Haltepunkte [x, y]
  kater: {
    u(e, dt) {
      e.i ??= 0; const p = G.P[0], z = e.W[e.i + 1]; e.t = (e.t || 0) + dt; if (e.lauf) { const a = e.W[e.i], b = z, d = Math.hypot(b[0] - a[0], b[1] - a[1]); e.u = Math.min(1, e.u + 470 * dt / d); e.x = lerp(a[0], b[0], e.u); const hop = Math.abs(a[1] - b[1]) > 20; e.hop = hop; e.y = hop ? lerp(a[1], b[1], e.u) - Math.sin(e.u * Math.PI) * (70 + Math.max(0, a[1] - b[1]) * .25) : (G.L.raw(e.x) < 1e8 && Math.abs(G.L.raw(e.x) - a[1]) < 60 ? G.L.raw(e.x) : a[1]); e.f = b[0] >= a[0] ? 1 : -1; if (e.u >= 1) { e.lauf = 0; e.i++; e.t = 0; e.y = b[1]; } return; }
      if (z && (Math.abs(p.x - e.x) < 300 && Math.abs(p.y - e.y) < 330 || p.x > e.x + 300 && z[1] > e.y - 60)) { e.lauf = 1; e.u = 0; return; } e.f = p.x < e.x ? -1 : 1; if (e.t > 2.6 && Math.abs(p.x - e.x) < 620) { e.t = 0; e.mi = .7; Sound.tone({ f: 760, f2: 520, t: .28, v: .05, type: 'triangle' }); } e.mi = Math.max(0, (e.mi || 0) - dt);
    },
    d(c, e, t) { const v = e.jubel || (!e.W[(e.i || 0) + 1] && e.ende) ? 7 : e.lauf ? e.hop ? 6 : Math.floor(t * 12) % 4 : e.mi > 0 ? 5 : 4; if (!e.hop || !e.lauf) shadow(c, e.x, e.y - 2, 26); put(c, 'tkatz', e.x, e.y + 3 - (v === 7 ? Math.abs(Math.sin(t * 7)) * 12 : 0), v, 1, e.f || 1); }
  },
  // ---------- Buffet ----------
  tpudding: { u(e) { if ((e.sq || 0) < .12 && G.P.some(p => !p.bub && Math.abs(p.x - e.x) < 60 && Math.abs(p.vx) > 90 && p.y > e.y - 90 && p.y < e.y + 70)) e.sq = .45; TSPRUNG(e, 46, 108 * .6, e.v || 1120); }, d(c, e, t) { const q = e.sq || 0, w = Math.sin(t * 11) * q; shadow(c, e.x, e.y - 2, 56); c.save(); c.translate(e.x, e.y + 4); c.scale(.6, .6); c.transform(1, 0, w * .22, 1, 0, 0); c.scale(1 + q * .22, 1 - q * .3 + Math.sin(t * 2.6 + e.x0) * .012); put(c, 'tpudding', 0, 0); c.restore(); } },
  ttoaster: { // drauf stellen, tick tick tick, pling
    u(e, dt) { const q = e.q ||= G.L.plats.find(p => p.toaster === e.nr); const da = G.P.filter(p => p.on === q && !p.bub); e.z = da.length ? (e.z || 0) + dt : 0; e.hu = lerp(e.hu || 0, 0, 1 - Math.exp(-4 * dt)); if (da.length && Math.floor(e.z * 5) !== Math.floor((e.z - dt) * 5)) Sound.tone({ f: 900, t: .03, v: .05, type: 'square' }); if (e.z > .6) { e.z = 0; e.hu = 1; for (const p of da) { p.vy = -(e.v || 1330); p.gr = false; p.on = null; p.dj = true; p.cut = false; p.sq = -.35; } Sound.play('boing'); shake(5); burst(e.x, e.y - 74, 18, ['#c98a44', '#8a5524', '#f0c27c'], { up: 420, v: 190, g: 1000, r: 3 }); pop(e.x, e.y - 300, 'Pling!', '#ffe14a', 44); } },
    d(c, e) { const z = e.z > 0 ? Math.sin(e.z * 70) * 2.4 : 0, h = e.hu || 0; if (h > .03) for (const s of [-1, 1]) { const u = 1 - h; put(c, 'ttoast', e.x + s * (14 + u * 60), e.y - 70 - Math.sin(Math.min(1, u * 1.08) * Math.PI) * 230, s > 0 ? 1 : 0, 1, 1, s * u * 9); } put(c, 'ttoaster', e.x + z, e.y + 3, 0, ESSEN); if (e.z > 0) glow(c, e.x, e.y - 72, 60, '#ff8a2a', .6); }
  },
  tmelone: { // rollt immer wieder durch die Küche; draufspringen zerplatzt sie
    u(e, dt) {
      if (e.platt > 0) { e.platt -= dt; if (e.platt <= 0) { e.x = e.x0; e.vy = 0; e.y = e.y0; } return; } const nah = G.P.some(p => p.x > e.x0 - e.weit - 500 && p.x < e.x0 + 200); if (!nah) { e.x = e.x0; e.y = e.y0; e.vy = 0; return; }
      // über den Toaster hüpft sie, an der Kante platscht sie in die Schokolade
      const v = e.v || 250, k = e.x0 - e.weit; e.x -= v * dt; e.r = (e.r || 0) - v * dt / 29; if (e.x < k - 24) { e.vy = (e.vy || 0) + 1900 * dt; e.y += e.vy * dt; if (e.y > e.y0 + 46) { e.platt = 1.1; if (Math.abs(G.P[0].x - e.x) < 1100) Sound.play('splash'); platsch(e.x, e.y0 + 14, 'gischt', .9); burst(e.x, e.y0, 18, ['#8a4b1c', '#5b2c10', '#c98a44'], { up: 420, v: 240, g: 1000, r: 7 }); } return; }
      const d = Math.abs(e.x - e.tx); e.y = e.y0 - (d < 170 ? 182 * (1 - (d / 170) ** 2) : 0);
      const auf = p => { e.platt = 2.6; Sound.play('splash'); addStars(p, 2); burst(e.x, e.y - 28, 26, ['#ff4a5e', '#ff8a96', '#3b9630', '#fff'], { v: 360, up: 240, g: 1100, k: 'crate' }); pop(e.x, e.y - 120, 'Matsch! +2', '#ff8a96', 38); }; bounceOn(e, 32, 56, 760, auf); if (e.platt > 0) return; for (const p of G.P) if (near(p, e, 20, 42)) { if (p.dash > 0 || p.stark > 0) auf(p); else hurt(p, -1, KLEIN); } },
    d(c, e) { if (e.platt > 0) return; if (!e.vy) shadow(c, e.x, e.y0 - 2, 30); c.save(); c.translate(e.x, e.y - 28); c.rotate(e.r || 0); c.scale(.66, .66); put(c, 'tmelone', 0, 44); c.restore(); }
  },
  // ---------- Hamam und Sauna ----------
  tschaum: { u(e) { for (const p of G.P) if (!p.bub && p.gr && Math.abs(p.x - e.x) < 62 && Math.abs(p.y - e.y) < 20 && Math.abs(p.vx) > 90 && Math.random() < .3) part({ x: p.x + rand(-40, 40), y: p.y - rand(0, 50), vx: rand(-60, 60), vy: rand(-130, -30), g: -20, l: 1.1, r: rand(6, 12), c: '#fff', k: 'blase' }); }, d(c, e, t) { put(c, 'tschaum', e.x, e.y + 6, 0, (e.s || 1) * (1 + Math.sin(t * 1.5 + e.x0) * .012)); } },
  tseife: { u(e, dt) { e.weg = Math.max(0, (e.weg || 0) - dt); if (e.weg > 0) return; for (const p of G.P) if (near(p, e, 20, 34) && p.glitt) { e.weg = 4; p.vx = Math.sign(p.vx) * Math.min(900, Math.abs(p.vx) + 170); Sound.play('dash'); burst(e.x, e.y - 10, 14, ['#fff', '#d8f59a', '#bdf3ff'], { v: 240, k: 'star' }); pop(e.x, e.y - 130, 'Flutsch!', '#d8f59a', 36); } }, d(c, e, t) { if (e.weg > 0) return; glow(c, e.x, e.y - 14, 56, '#d8ff8a', .4); put(c, 'tseife', e.x, e.y + 4 + Math.sin(t * 4 + e.x0) * 1.5); } },
  twagen: { u() { }, d(c, e) { shadow(c, e.x, e.y - 1, 100); textra(c, 'wagen', e.x, e.y + 4); } },
  ttee: { u() { }, d(c, e, t) { glow(c, e.x - 56, e.y - 44, 60 + 5 * Math.sin(t * 5), '#ffc24a', .5); textra(c, 'tee', e.x, e.y + 4); } },
  // Gipfelglocke: Wer oben ankommt, läutet sie einmal für alle
  tglocke: {
    u(e, dt) {
      e.a = (e.a || 0) * Math.exp(-.9 * dt); const p = G.P.find(p => !p.bub && Math.abs(p.x - e.x) < 46 && Math.abs(p.y - e.y) < 130); if (!p) { e.nah = 0; return; } if (e.nah) return; e.nah = 1; e.a = .5; e.t0 = G.t;
      for (let i = 0; i < (e.an ? 2 : 5); i++) { Sound.tone({ f: i & 1 ? 392 : 523, t: .9, v: .07, type: 'sine', d: i * .34 }); Sound.tone({ f: i & 1 ? 1046 : 1396, t: .5, v: .025, type: 'sine', d: i * .34 }); }
      if (!e.an) { e.an = 1; addStars(p, 10); pop(e.x, e.y - 250, 'Ganz oben! +10', '#ffe14a', 50); burst(e.x, e.y - 130, 40, ['#ffe14a', '#fff', '#8ff0ff', '#ff9ac0'], { k: 'star', v: 480, up: 260, g: 500 }); }
    },
    d(c, e, t) { if (!e.an) glow(c, e.x, e.y - 100, 120 + 10 * Math.sin(t * 4), '#ffe14a', .55); const y = e.y + 4 - 145; c.save(); c.translate(e.x, y); c.rotate((e.a || 0) * Math.sin((t - (e.t0 || 0)) * 9.2)); textra(c, 'glocke', 0, 142); c.restore(); textra(c, 'rahmen', e.x, e.y + 4); }
  },
  ttritt: { u() { }, d(c, e) { textra(c, 'stufen', e.x + 51, e.y + 2); } },
  tguss: {
    H: [290, 420, 500],
    u(e, dt) {
      e.n ??= 0; e.st ??= []; const bx = e.x - 128; e.auf = Math.max(0, (e.auf || 0) - dt);
      if (!e.g && e.auf < 1 && G.P.some(p => !p.bub && Math.abs(p.x - bx) < 44 && e.y - p.y < 90 && e.y - p.y > -10 && (e.wer = p))) { e.g = .001; Sound.tone({ f: 420, f2: 640, t: .2, v: .08, type: 'triangle' }); }
      if (e.g) {
        e.g += dt; if (e.g > .5 && !e.z) {
          e.z = 1; e.auf = 3; const neu = e.n < 3; e.n = Math.min(3, e.n + 1); Sound.play('splash'); Sound.hiss({ f: 2600, f2: 500, t: 1.5, v: .3 }); shake(5); burst(e.x, e.y - 130, 30, ['#fff', '#e4f3fa'], { k: 'puff', v: 330, up: 220, g: -60, l: 1.1 });
          if (neu) { const h = E.tguss.H[e.n - 1]; for (let i = 0; i < 6; i++) e.st.push([e.x + Math.sin(i * 1.25 + e.n) * 62, e.y - 170 - (h - 120) * i / 5]); pop(e.x, e.y - 230, ['1. Aufguss!', '2. Aufguss!', 'Volle Hitze!'][e.n - 1], '#ffe14a', 46); }
        } if (e.g > 1) { e.g = 0; e.z = 0; }
      }
      const h = E.tguss.H[Math.max(0, e.n - 1)]; e.hh = lerp(e.hh || 0, e.auf > 0 ? h : 0, 1 - Math.exp(-(e.auf > 0 ? 7 : 4) * dt));
      for (const p of G.P) {
        if (p.bub || p.ko) continue; if (e.auf > .2 && Math.abs(p.x - e.x) < 92 && p.y > e.y - e.hh && p.y < e.y + 10) { p.vy = lerp(p.vy, -560, 1 - Math.exp(-14 * dt)); p.gr = false; p.on = null; p.dj = true; p.cut = false; }
        e.st = e.st.filter(([x, y]) => { if (Math.abs(p.x - x) > 58 || p.y < y - 24 || p.y - 120 > y + 24) return true; addStars(p, 1); Sound.play('star'); burst(x, y, 6, ['#ffe14a', '#fff'], { k: 'star', v: 160 }); if (e.n === 3 && e.st.length === 1) { addStars(p, 10); Sound.play('win'); pop(e.x, e.y - 330, 'Saunameister! +10', '#ffe14a', 50); } return false; });
      }
    },
    wolken(c, e, t, n, a) { const k = sat((e.hh || 0) / 200), H = 50 + (e.hh || 0); for (let i = 0; i < n; i++) { const u = (t * (.3 + .55 * k) + i / n) % 1; c.globalAlpha = a * Math.sin(u * Math.PI) ** .7 * (.4 + .6 * k); put(c, 'tdampf', e.x + Math.sin(t * 1.6 + i * 2.1) * (12 + 34 * k) * u, e.y - 120 - u * H, i & 1, (.4 + .75 * u) * (.45 + .8 * k), i % 3 ? 1 : -1, Math.sin(t + i) * .2); } c.globalAlpha = 1; },
    d(c, e, t) {
      const g = e.g || 0, u = ease(sat(g / .42)) * (1 - ease(sat((g - .72) / .28))), bx = e.x - 128; if (e.n) glow(c, e.x, e.y - 120, 90 + 30 * e.n, '#ff7a28', .25 + .2 * e.n + .1 * Math.sin(t * 6));
      E.tguss.wolken(c, e, t, 5, .9); textra(c, 'sockel', e.x, e.y + 4); put(c, 'tofen', e.x, e.y - 24, 0, .92);
      if (!g) { c.save(); c.translate(bx - 14, e.y - 74); c.rotate(1.05); put(c, 'tkelle', 0, 0); c.restore(); } put(c, 'tkuebel', bx, e.y + 4);
      if (g > .36 && g < .86) { c.save(); c.globalAlpha = Math.min(1, (.86 - g) * 6); put(c, 'tschwall', e.x + 6, e.y - 186, 0, .8 + .3 * sat((g - .36) * 4)); c.restore(); }
      if (!g && e.auf < 1) { const y = e.y - 128 + Math.sin(t * 5) * 7; toon(c, [[pl(bx - 9, y - 22, bx + 9, y - 22, bx + 9, y - 2, bx + 21, y - 2, bx, y + 20, bx - 21, y - 2, bx - 9, y - 2), '#ffe14a']], 5); }
      for (const [i, [x, y]] of (e.st || []).entries()) put(c, 'star', x, y + Math.sin(t * 3 + i) * 4, Math.floor(t * 11 + i) % 12, 1);
    },
    // Das Kind greift die Kelle im Vorbeigehen, schwingt sie zum Ofen und gießt; danach fliegt sie in den Kübel zurück
    vorn(c, e, t) {
      if (e.g && e.wer) { const p = e.wer, g = e.g, u = ease(sat(g / .45)), z = ease(sat((g - .7) / .3)), bx = e.x - 128, hx = clamp(p.x + 26 * p.f, bx - 60, e.x + 20), hy = Math.min(p.y, e.y) - 62 - 46 * Math.sin(u * Math.PI * .8); if (z > 0 && e.hs) { c.save(); c.translate(lerp(e.hs[0], bx - 14, z), lerp(e.hs[1], e.y - 74, z) - Math.sin(z * Math.PI) * 60); c.rotate(lerp(.5, 1.05, z)); put(c, 'tkelle', 0, 0); c.restore(); } else { e.hs = [hx, hy]; c.save(); c.translate(hx, hy); c.rotate(lerp(1.25, .42, u)); put(c, 'tkelle', 0, 0); c.restore(); } }
      if ((e.hh || 0) > 20) E.tguss.wolken(c, e, t + 9, 2, .35);
    }
  },
  // ---------- Lagune, Strand ----------
  tschirm: { u(e) { TSPRUNG(e, 118 * (e.k || 1), 236 * (e.k || 1), e.v || 1080, p => { p.hopp = e.ziel; p.hoppy = p.y; }); }, d(c, e, t) { const q = e.sq || 0; if (!e.an && !e.insel) { const k = e.k || 1; c.fillStyle = lg(c, 0, e.y - 4, 0, e.y + 150, INK, 'rgba(20,40,80,0)'); c.fillRect(e.x - 7.6 * k, e.y - 4, 15.2 * k, 154); c.fillStyle = lg(c, 0, e.y - 4, 0, e.y + 140, '#eda23a', 'rgba(40,130,160,0)'); c.fillRect(e.x - 4.4 * k, e.y - 4, 8.8 * k, 146); } c.save(); if (e.insel) { c.beginPath(); c.rect(e.x - 300, e.y - 600, 600, e.insel + 4 - e.y + 600); c.clip(); } c.translate(e.x, e.y + 4); c.scale(e.k || 1, e.k || 1); c.rotate(Math.sin(t * 1.4 + e.x0) * .012); c.scale(1 + q * .08, 1 - q * .2); put(c, 'tschirm', 0, 0); c.restore(); } },
  tkrebs: { u(e, dt) { const a = G.ft * (e.v || .9) + e.x0; e.x = e.x0 + Math.sin(a) * (e.w || 130); e.y = G.L.raw(e.x); foe(e, 30, 46); }, d(c, e, t) { const nah = G.P.some(p => Math.abs(p.x - e.x) < 150 && Math.abs(p.y - e.y) < 200); shadow(c, e.x, e.y - 2, 34); put(c, 'tkrebs', e.x, e.y + 3 - Math.abs(Math.sin(t * 9 + e.x0)) * 4, nah && Math.sin(t * 16) > 0 ? 2 : Math.floor(t * 9 + e.x0) & 1); } },
  // ---------- Abend und Teppich ----------
  tmosaik: { // hängende Mosaiklampe, geht beim Berühren an
    u(e) { for (const p of G.P) if (!e.an && !p.bub && Math.hypot(p.x - e.x, p.y - 52 - e.y) < (e.r || 78)) { e.an = G.t; addStars(p, 1); const T = G.L.ents.filter(q => q.type === 'tmosaik'), n = T.filter(q => q.an).length; Sound.tone({ f: 392 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12), t: .4, v: .08, type: 'sine' }); burst(e.x, e.y, 14, ['#ffe14a', '#ff9a3c', '#8ff0ff', '#fff'], { k: 'star', v: 240 }); if (n === T.length) { addStars(p, 15); Sound.play('win'); pop(p.x, p.y - 190, 'Lichtermeer! +15', '#ffe14a', 52); } } },
    d(c, e, t) { const a = e.an ? sat((G.t - e.an) * 3) : 0, w = Math.sin(t * 1.3 + e.x0) * .07; { const y = e.seil > 800 && G.L.tur?.seil ? G.L.tur.seil(e.x) : e.y - (e.seil || 150); if (e.ballon) put(c, 'tballon', e.x, e.y - 52 + Math.sin(t * 1.6 + e.x0) * 3, e.v || 0); else { if (e.seil > 800) ln(c, INK, 5, e.x, e.y - 46, e.x, y); ln(c, e.seil > 800 ? '#ffe2a0' : 'rgba(255,230,170,.55)', 2.4, e.x, e.y - 46, e.x, y); } } if (a) glow(c, e.x, e.y, 170 * a, ['#ff9a3c', '#5fd0ff', '#ffd25e'][e.v || 0], .9); else glow(c, e.x, e.y, 70, '#ffffff', .14); c.save(); c.translate(e.x, e.y - 60); c.rotate(w); if (!a) c.globalAlpha *= .8; put(c, 'tmosaik', 0, 130, e.v || 0, 1 + a * .08 * Math.sin(t * 5)); c.restore(); }
  }
});
E.tlichtseil = { // zwei Masten, dazwischen das Tragseil: jede angetippte Lampe schaltet ein Stück Lichterkette an
  u(e) { G.L.tur.seil ||= x => { const u = sat((x - e.x1) / (e.x2 - e.x1)); return e.y - e.h + 44 + 150 * 4 * u * (1 - u); }; },
  d(c, e, t) {
    this.u(e); const S = G.L.tur.seil, T = e.lampen ||= G.L.ents.filter(q => q.type === 'tmosaik'), n = T.filter(q => q.an).length / T.length; e.an = lerp(e.an ?? n, n, .06);
    for (const x of [e.x1, e.x2]) { const q = prop('tmast'), m = q.s; if (!q.im) continue; const h = e.h - q.p.h - 60, f = m[4] / q.p.h; c.drawImage(q.im, m[1], m[2] + m[4] - 20 * f, m[3], 18 * f, x - q.p.w / 2, e.y - 70 - h, q.p.w, h + 20); put(c, 'tmast', x, e.y - 68 - h); put(c, 'tmastfuss', x, e.y + 2); }
    const a = Math.max(e.x1, G.cam.x - 30), z = Math.min(e.x2, G.cam.x + VW + 30); if (z <= a) return; const P = new Path2D(); for (let x = a; x < z + 24; x += 24) P.lineTo(Math.min(x, z), S(Math.min(x, z))); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.stroke(P); c.strokeStyle = '#e8c98a'; c.lineWidth = 4.4; c.stroke(P);
    const N = Math.floor((e.x2 - e.x1) / 62); for (let i = 1; i < N; i++) { const x = e.x1 + i * 62; if (x < a || x > z) continue; const y = S(x) + 20, an = i / N < e.an + .01, f = ['#ffd25e', '#ff8ab0', '#8ff0ff', '#a8ff8a'][i & 3]; ln(c, INK, 3, x, y - 16, x, y - 8); if (an) glow(c, x, y, 54 + 7 * Math.sin(t * 4 + i), f, .85); toon(c, [[el(x, y, 8, 11), an ? f : '#8f86b8']], 3.4); if (an) { c.fillStyle = '#fff'; dot(c, x - 2, y - 3, 2.6); } }
  }
};
HINTEN.tlichtseil = 1;
E.tbrunn = { // drei Stufen, die Schokolade läuft in Vorhängen
  u(e, dt) { if (Math.random() < dt * 9 && Math.abs(G.P[0].x - e.x) < 900) part({ x: e.x + rand(-72, 72), y: e.y - 46, vx: rand(-40, 40), vy: rand(-120, -40), g: 700, l: .4, r: rand(2, 4), c: pick(['#8a4b1c', '#c98a44']) }); },
  d(c, e, t) { { const x = e.x - 134, y = e.y; toon(c, [[pl(x - 4, y - 11, e.x - 58, y - 15, e.x - 58, y + 3, x - 4, y + 3), '#7a3f1d'], [rr(x - 10, y - 11, 15, 34, 7), '#7a3f1d']], 4); ln(c, '#a9633a', 5, x + 2, y - 6, e.x - 66, y - 9); c.save(); c.setLineDash([14, 22]); c.lineDashOffset = t * 60; ln(c, 'rgba(255,214,176,.75)', 3.4, x + 4, y - 5, e.x - 66, y - 8); c.restore(); } const z = .72 * 240 / 264; c.save(); c.translate(e.x, e.y + 4); put(c, 'tbrunnen', 0, 0, 0, .72); c.translate(0, -285 * z); c.scale(z, z); c.lineCap = 'round'; for (const [x0, x1, y0, y1, n] of [[-28, 28, 34, 76, 3], [-52, 52, 92, 142, 5], [-92, 92, 150, 212, 7]]) for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n), u = (t * .9 + i * .37) % 1, h = y1 - y0; for (const [w, q, d] of [[9, 'rgba(70,30,10,.55)', 0], [5, 'rgba(255,205,160,.8)', .22]]) { const a = y0 + h * sat(u * 1.3 - d), b = y0 + h * sat(u * 1.3 - d + .28); if (b > a + 3) ln(c, q, w, x, a, x, b); } } c.restore(); }
};
E.tyacht = { // Lichterflotte im Nachtflug
  u(e, dt) { const p = G.P[0]; if (!e.los && p.x > e.x - 620) { e.los = G.t; Sound.tone({ f: 300, f2: 1500, t: .55, v: .05, type: 'sine' }); } if (e.los && !e.auf) { const a = G.t - e.los; if (a < .6) for (let i = 0; i < 2; i++) part({ x: e.x + 120 * a + rand(-6, 6), y: e.y - 290 - 520 * a, vx: rand(-40, 40), vy: rand(90, 220), l: .55, r: rand(4, 9), k: i ? 'star' : 'glow', c: pick(['#ffe14a', '#ff9a3c', '#fff']) }); else { e.auf = 1; Sound.play('pop'); const C = [['#ffe14a', '#fff'], ['#ff7d92', '#ffd0ea'], ['#8ff0ff', '#fff'], ['#7dff9a', '#fff']][e.nr % 4]; e.farbe = C[0]; for (const v of [260, 460, 700]) burst(e.x + 72, e.y - 610, 30, C, { k: 'star', v, l: 1.7, g: 130 }); } } },
  d(c, e, t) { c.save(); c.translate(e.x, G.L.ground(e.x, t) + 34 + Math.sin(t * 1.7 + e.nr) * 5); c.rotate(Math.sin(t * 1.3 + e.nr * 2) * .035); glow(c, 0, -60, 240, '#ffc24a', .35); put(c, 'tnyacht', 0, 0, 0, e.z); c.restore(); if (e.los) { const a = t - e.los; if (a < .6) { glow(c, e.x + 120 * a, e.y - 300 - 520 * a, 90, '#ffb03c', .9); put(c, 'trakete', e.x + 120 * a, e.y - 300 - 520 * a, 0, 1, 1, .2); } else if (a < 1.9) { const k = (1.9 - a) / 1.3; glow(c, e.x + 72, e.y - 610, 620, e.farbe || '#ffe14a', .75 * k); glow(c, e.x + 30, e.y - 60, 420, e.farbe || '#ffe14a', .4 * k); } } }
};
for (const k of ['tyacht', 'tbrunn', 'twal', 'tbahn', 'tturm', 'traum', 'ttor2', 'tding', 'tschaum', 'ttritt', 'twagen', 'ttee', 'tglocke']) HINTEN[k] = 1;
// Auf dem fliegenden Teppich: das Kind sitzt, der Teppich wellt sich
function teppichFigur(c, o, h) { c.rotate((o.tilt || 0) * .55); const y = Math.sin(o.t * 3) * 4; glow(c, 0, y, 120, '#ffd25e', .35); drawHero(c, o.who, { ...h, an: 'ride', tilt: 0, rot: 0, y: y - 8 }); put(c, 'tteppich', 0, y + 22 + Math.sin(o.t * 5) * 2, 0, 1, 1, Math.sin(o.t * 4) * .035); }

// ---------- Das Level ----------
LEVELS.tur = {
  name: 'Türkei', sub: 'Turm, Buffet und Riesenrutschen', gem: 6, song: 'tur', item: 'simit', itemName: 'Sesamringe',
  build(b) {
    const s = stufe(), D = TSTG.decks; b.sternAbstand = 100; b.tur = { bahnen: [] }; b.mat = 'tplatz';
    const ab = () => b.x, K = (dx, h = 0) => [b.x + dx, b.y - h];
    // ===== 1. Bistrogasse: unten Tische, darüber Balkone, ganz oben die Dächer =====
    b.zone({ mode: 'foot', bg: 'tur1' }); const katz = [];
    b.d('tpalme', 110, 0).d('tleuchte', 640).row(330, 56, 4).d('tpinie', 440, 0); katz.push(K(560), K(1180)); b.flat(880);
    b.haus(0, 0).d('ttisch', 250).plat(206, 66, 88, 'unsichtbar').d('ttopf', 520).markise(640, 150).d('tkiste', 830).row(330, 336, 4, 90).row(820, 336, 3, 80).ent('wisp', 960).row(160, 602, 5, 90).ent('ring', 640, 430); b.markise(1000, 424, { s: .9, v: 900 }); katz.push(K(1060), K(1700)); b.flat(1130);
    b.d('tstand', 190).plat(62, 146, 256, 'unsichtbar').row(86, 206, 2, 208).fundkiste(190, 146).ent('ring', 560, 330).d('tleuchte', 400).d('ttopf', 700).ent('knuff', 590).flat(820); b.halteFrei(-760, 520);
    b.tipp(-240, 'ducken').haus(0, 1).sperre(250).d('ttisch', 620).plat(576, 66, 88, 'unsichtbar').markise(880, 150).row(540, 336, 5, 90).ent('hover', 560, 400).row(200, 602, 5, 90).ent('ring', 560, 690); katz.push(K(620), K(1060)); b.flat(1130);
    { const w = [150, 190, 230, 260][s]; b.gap(w); b.gaps.at(-1).pool = 2; b.arc(-w - 10, 130, w + 20, 60, 4); katz.push(K(90)); }      // der erste Graben: ein kleiner Brunnen quer über die Gasse
    b.d('tpalme', 130, 1).d('tleuchte', 250).ent('teis', 700, 0).ent('wisp', 430).row(330, 58, 3).d('ttopf', 820).flat(1000);
    b.d('tstand', 230).plat(102, 146, 256, 'unsichtbar').row(126, 206, 2, 208).fundkiste(230, 146).d('tpinie', 500).ent('spuck', 560).flat(960);
    // ===== 2. Das große Buffet =====
    b.mat = 'tmarmor'; b.fahne(-370); b.halteFrei(-260, 5000); b.raum(0, 'halle', 4, [325, 325]).front(0, 0, -1).front(4916, 0, 1); katz.push(K(1100), K(2200));
    b.theke(260, 0).speise('tbrot', 420, 126).speise('tkaese', 860, 126).row(360, 320, 3, 60).row(800, 340, 3, 60);
    b.ent('twagen', 1500).ent('tpudding', 1500, 52).arc(1400, 300, 300, 120, 5).plat(1330, 400, 170, 'tab', { bild: 'ttablett' }).row(1360, 462, 3, 52);
    b.sperre(1215, 1).plat(1640, 420, 170, 'tab', { bild: 'ttablett', ax: 130, ay: 0, T: takt(4.4) }).plat(1990, 520, 160, 'tab', { bild: 'ttablett' }).row(2040, 582, 3, 50);
    b.flat(2260);
    // Schokosee: Toast schwimmt im Takt
    const see = s > 1 ? 900 : 760; b.gap(see); b.gaps.at(-1).schoko = 1; for (let i = 0; i < 3; i++) b.plat(-see + 60 + i * (see - 150) / 2.6, -6, [176, 170, 150, 132][s], 'tab', { bild: 'ttray', ax: i === 1 ? 46 : 0, ay: 26, T: takt(3.2), ph: i * .33 }); b.arc(-see + 20, 110, see - 40, 70, 7).ent('tbrunn', 130, 0).flat(4);
    b.ent('twagen', 430).speise('ttoaster', 430, 52, { toast: 1 }); b.ents.pop(); b.plats.at(-1).toaster = 1; b.ent('ttoaster', 430, 52, { nr: 1, v: 1290 }).row(430, 300, 4, 1).plat(560, 470, 170, 'tab', { bild: 'ttablett', ax: 120, ay: 0, T: takt(4) }).row(620, 532, 3, 60);
    const rest = 4916 - 2260 - see - 4; b.theke(rest - 1070, 2).speise('tobst', rest - 880, 126).speise('thaube', rest - 480, 126).speise('tbrot', rest - 640, 126).row(rest - 900, 300, 2, 60).row(rest - 660, 320, 4, 62); b.ent('tmelone', rest - 130, 0, { weit: rest - 130, tx: b.x + 430, v: [210, 250, 290, 330][s] }); b.flat(rest);
    // ===== 3. Der Turm: im Zickzack hinauf, oben wartet die Katze =====
    b.mat = 'tplatz'; b.fahne(370, 1);  b.halteFrei(-300, 2500); b.ent('turmbau', 1000, 0, { bw: 900 }); b.d('ttopf', 400).d('tpinie', 540).d('tpinie', 1600).d('tbeet', 1420).row(330, 56, 4);
    { const T = 1000, q = (x, h, w, bild, o = {}) => b.plat(T + x - w / 2, h, w, bild === 'tladen' ? 'puff' : 'tab', { bild, ...o });
      q(-170, 150, 180, 'tsims'); q(0, 290, 236, 'tbalkon'); q(275, 430, 180, 'tsims', { wand: b.x + T + 262 }); q(180, 570, 160, 'tladen', { T: takt(3.4) }); q(-150, 690, 170, 'tsims'); q(0, 830, 640, 'tgurt');
      b.row(T - 210, 212, 3, 42).row(T - 50, 352, 3, 52).row(T - 190, 752, 3, 42); b.markise(T + 168, 860, { v: 1010 });
      q(272, 1080, 180, 'tsims', { wand: b.x + T + 262 }); q(165, 1180, 160, 'tladen', { T: takt(3.2), ph: .2 }); q(-190, 1200, 236, 'tbalkon', { tuer: 1 }); b.plat(T - 472, 1190, 150, 'tab', { bild: 'tkorb', arm: 52, ax: 0, ay: 210, T: takt(4.6) }).row(T - 444, 1460, 3, 46); q(-170, 1440, 640 - 360, 'tgurt'); q(150, 1440, 130, 'tladen', { T: takt(3), ph: .5 }); q(280, 1560, 180, 'tsims', { wand: b.x + T + 262 }); q(80, 1690, 160, 'tladen', { T: takt(3), ph: .1 }); q(-190, 1720, 236, 'tbalkon', { tuer: 2 });
      b.plat(T - 530, 1740, 150, 'tab', { bild: 'tkorb', ax: 0, ay: 300, pfosten: 1, T: takt(4.6), ph: .25 }); b.row(T + 270, 1142, 3, 42).row(T - 240, 1262, 3, 52).row(T + 280, 1622, 3, 42).row(T - 240, 1782, 3, 52);
      b.ent('ring', T + 470, 620).ent('ring', T - 20, 1340).ent('ring', T - 380, 1930); b.item(T + 340, 1632);
      b.markise(T + 352, 740, { v: 1060, pf: 1, wand: b.x + T + 262 });      // fängt auf, wer oben danebentritt
      b.plat(T - 472, 106, 150, 'tab', { bild: 'tkorb', arm: 52, hoch: 165, oma: 1, gone: true, ax: 0, ay: 654, T: takt(5.4) });
      b.ent('ttee', T - 60, TSTG.dach).ent('tglocke', T + 190, TSTG.dach).plat(T - 404, TSTG.dach, 808, 'unsichtbar').row(T - 300, TSTG.dach + 60, 8, 84);
      // hinter dem Dach: zwei Wolken und der schwebende Teppich
      b.plat(T - 640, TSTG.dach + 130, 150, 'wolke').plat(T - 850, TSTG.dach + 250, 150, 'puff', { T: 3.8 }).plat(T - 1150, TSTG.dach + 360, 200, 'wolke').ent('portal', T - 1050, TSTG.dach + 360).star(T - 470, TSTG.dach + 110).star(T - 565, TSTG.dach + 215).star(T - 745, TSTG.dach + 270).star(T - 850, TSTG.dach + 340).star(T - 960, TSTG.dach + 420);
      katz.push(K(T - 320), K(T - 170, 150), K(T, 290), K(T - 100, 830), K(T - 190, 1200), K(T - 190, 1720), K(T - 60, TSTG.dach), K(T + 70, TSTG.dach));
      // Seilrutsche über den See
      b.bahn({ art: 'seil', name: 'Festhalten!', P: [[T + 380, TSTG.dach], [T + 585, 1788], [T + 892, 1427], [T + 1302, 983], [T + 1711, 593], [T + 2121, 278], [T + 2428, 130]], tempo: 760, sterne: 8 });
    }
    b.flat(1850);
    // ===== 4. Mintgrüne Seehäuser =====
    b.zone({ mode: 'foot', bg: 'tur6', hot: 1 }); b.gap(1560); b.gaps.at(-1).pool = 2; b.halteFrei(-1560, 300);
    // Leicht und Mittel: Wer den Turm nicht schafft, hüpft unten über das Badespielzeug
    if (s < 2) { for (let i = 0; i < 6; i++) b.plat(-1560 + 70 + i * 250, i & 1 ? 22 : 4, i & 1 ? 150 : 170, 'tab', { bild: ['tmatte', 'treifen', 'tkroko', 'treifen'][i % 4], ax: i & 1 ? 20 : 0, ay: 0, T: takt(4) }); b.arc(-1490, 120, 1400, 60, 6); }
    else for (let i = 0; i < 5; i++) b.plat(-1560 + 150 + i * 288, i & 1 ? 22 : 4, s < 3 ? 140 : 124, 'tab', { bild: ['tmatte', 'treifen', 'tkroko', 'treifen', 'tmatte'][i], rett: i === 2, ax: i & 1 ? [0, 0, 30, 44][s] : 0, ay: 0, T: takt(3.6) });
    b.mat = 'steg'; b.fahne(190).flat(300); const nass = [330, 380, 430, 470][s];
    for (let i = 0; i < 2; i++) { b.d('tsee', 500, i & 1, { lang: 800 }).plat(75, 362, 850, 'unsichtbar').ent('tdach', 395 + 0, 226, { b: 300 }).ent('tdach', 700, 226, { b: 300 }).row(180, 424, i ? 5 : 7, 105); if (i) b.d('tliege', 120); if (i === 0) b.ent('wisp', 620); if (i === 1) b.ent('hover', 500, 450).ent('knuff', 620); if (i === 1) b.fundkiste(700, 362); b.flat(1000); if (i < 1) { b.gap(nass + 190); b.gaps.at(-1).pool = 1; { const q = s < 2 ? 150 : 124; b.plat(-nass - 120, -4, 180, 'tab', { bild: 'tmatte', ax: s < 2 ? 14 : 25, ay: 0, T: takt(4.2) }).plat(-nass + 190, 24, q, 'tab', { bild: 'treifen', ax: s < 2 ? 34 : 50, ay: 0, T: takt(4.2) }); } b.arc(-nass - 160, 110, nass + 130, 70, 6); } }
    b.mat = 'tplatz'; b.d('tpalme', 130, 0).row(150, 60, 4).flat(640);
    // ===== 5. Hamam: über den nassen Marmor; dahinter die kleine Sauna =====
    b.mat = 'tmarmor'; b.fahne(-370, 1); b.halteFrei(-200, 5500); b.raum(0, 'hamam', 3, [325, 1229 + 325]).front(0, 1, -1).front(1229, 1).front(2458, 1).front(3687, 2, -1).raum(3687, 'sauna', 1, null).front(3687 + 1229, 2, 1);
    const stein = (dx, k, ziel) => { const w = 860 * k, h = 94 * k - 20; b.ent('tstein', dx + w / 2, 0, { k, bw: w + 60 }).ent('tsteinv', dx + w / 2, 0, { k, bw: w + 60 }).plat(dx, h, w, 'unsichtbar', { glatt: 1, ziel }); };
    b.d('ttuch', 210).row(240, 60, 2, 60); stein(430, .8, 9); b.row(590, 136, 4, 90).ent('tschaum', 1290).ent('tschaum', 1400, 0, { s: .7 }).d('tkupfer', 1500).d('ttuch', 1590).flat(1660);
    stein(20, .88, 10); b.ent('tseife', 380, 63).row(190, 146, 5, 90).flat(1060).gap([110, 190, 260, 280][s]); b.gaps.at(-1).pool = 1; b.arc(-200, 190, 240, 40, 4).ent('tschaum', 150, 0, { s: .8 }).sperre(3687 - 1660 - 1060 - [110, 190, 260, 280][s] - 445, 2);
    const r2 = 3687 - 1660 - 1060 - [110, 190, 260, 280][s]; b.flat(r2);
    b.zone({ mode: 'foot', bg: 'tur2', hot: 1 });      // schon in der Sauna wechselt draußen das Bild
    b.ent('tguss', 300, 0, { bw: 400 }).plat(50, 400, 168, 'tab', { bild: 'tbrett' }).row(80, 462, 3, 46); b.d('tbank', 780, 0, { lang: 500 }).plat(460, 93, 309, 'unsichtbar').plat(677, 194, 271, 'unsichtbar').plat(888, 294, 212, 'unsichtbar').plat(573, 93, 104, 'unsichtbar', { sl: -101 / 104, treppe: { f: 1, x: b.x + 573, y: b.y - 93 } }).plat(784, 194, 104, 'unsichtbar', { sl: -100 / 104, treppe: { f: 1, x: b.x + 784, y: b.y - 194 } }).ent('ttritt', 573, 93).ent('ttritt', 784, 194).row(520, 156, 3, 80).row(730, 256, 3, 70).row(940, 356, 2, 70).d('ttuch', 1150).flat(1229);
    // ===== 6. Rutschenpark =====
    b.mat = 'tplatz'; b.d('tpalme', 500, 0).d('tbeet', 700).flat(900).tipp(-330, 'rutschen'); b.halteFrei(-1200, 13200);
    // Turm: links Mitte 330, dann der Pool mit den Bahnen, dahinter das Landebecken
    const spiel = [  // dx ab Beckenanfang
      () => b.ent('tduese', 560, 0).ent('tpilz', 790, 0).row(734, 420, 3, 56),
      () => b.ent('triesenente', 500, 0).ent('teimer', 810, 0),
      () => b.ent('tblume', 470, 0).ent('tduese', 620, 0, { ph: .5 }).ent('tpilz', 850, 0).row(794, 420, 3, 56)
    ];
    let parks = 0; const park = (A, B, breit, o = {}) => {
      b.fahne(-140, o.immer); b.rutschenturm(330); const turm = b.x + 330 - 120, oben_ = b.y - D[2] - 3, X = 330, k = o.lang || 1, W = (P) => P.map(([x, h, z]) => [X + (x > 400 ? 400 + (x - 400) * k : x), h, z]); breit = Math.round(breit + 1730 * (k - 1)); b.bahn({ rutsche: 1, ...A, P: W(A.P) }).bahn({ rutsche: 1, ...B, P: W(B.P) });
      b.flat(640).gap(breit); b.gaps.at(-1).pool = 1; b.rutschsteg(breit);
      b.slope(60, -26); spiel.shift()(); b.ent('tbecken', 620, 0, { bw: 1360 }).wal(1085, turm + 250, oben_).flat(1240).slope(60, 26); if (parks === 2) b.d('tbeet', 210, 0).d('tpinie', 320); else b.d('tpinie', 140);
      const nr = ++parks; if (nr === 1) { const w = [130, 170, 220, 260][s]; b.flat(300).gap(w); b.gaps.at(-1).pool = 1; b.arc(-w - 20, 120, w + 40, 70, 3); }
      else if (nr === 2) { const w = [380, 420, 480, 520][s], q = [170, 160, 140, 124][s]; b.flat(300).gap(w); b.gaps.at(-1).pool = 1; b.plat(-w / 2 - q / 2, 6, q, 'tab', { bild: 'treifen', ax: [20, 34, 50, 66][s], ay: 0, T: takt(3.6) }); b.arc(-w + 20, 110, w - 40, 60, 4); }
      else { if (s > 0) b.ent('tkrebs', 420); if (s > 1) b.ent('hopsi', 760); b.flat(700); }
      return b.flat(330);
    };
    const mitte = [[250, D[1] + 3], [400, D[1] - 6]], ganz = [[250, D[2] + 3], [400, D[2] - 8]];
    park({ name: 'Familienrutsche', ringboot: 1, normal: 1, sterne: 8, max: 760, P: [...mitte, [590, 500], [750, 400], [910, 490], [1060, 480], [1230, 290], [1400, 230], [1560, 345], [1710, 320], [1870, 130], [2010, 75], [2130, 62]] },
      { name: 'Sternenröhre', art: 'rohr', farbe: 'mint', sternig: 1, normal: 1, min: 380, max: 800, sterne: 10, P: [...ganz, [620, 850], [780, 740], [940, 800], [1100, 760], [1270, 560], [1440, 480], [1600, 585], [1760, 530], [1940, 300], [2120, 190], [2300, 170]] }, 1700, { immer: 1, lang: 1.5 });
    { const P = [[250, D[1] + 3], [360, D[1] - 2]]; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; P.push([640 + 200 * Math.sin(a), 636 - i * 21, i < 20 && Math.cos(a + Math.PI / 8) < 0 ? 1 : 0]); } P.push([990, 150], [1140, 225], [1300, 110], [1500, 130], [1680, 70], [1860, 125], [2030, 60]);
      // Der Trichter: auf der Schüsselwand kreisen, durchs Loch in der Mitte fallen, unten wieder heraus
      const M = TRICHTER, Q = [...ganz, [620, 985], [860, 1010], [1010, M.h + 46]]; for (let i = 0; i <= 26; i++) { const u = i / 26, a = -Math.PI / 2 + u * M.runden * TAU, r = (1 - u) ** .62 * .93 + .03; Q.push([M.x + M.rx * r * Math.sin(a), M.h + M.ry * r * Math.cos(a) * -1 - M.tief * (1 - r), 3]); } Q.at(-1)[2] = 4; Q.push([M.x, M.h - 160, 4], [M.x, M.h - M.aus + 30, 4], [M.x + 10, M.h - M.aus - 36, 4], [M.x + 66, 395], [M.x + 126, 338], [M.x + 200, 318], [M.x + 290, 365], [M.x + 440, 250], [1990, 180], [2120, 145]);
      b.zone({ mode: 'foot', bg: 'tur9', hot: 1 }); park({ name: 'Schneckenrutsche', farbe: 'creme', max: 640, sterne: 8, P }, { name: 'Trichter', max: 760, sterne: 9, trichter: [b.x + 330 + M.x, b.y - M.h], P: Q }, 1620); }
    b.zone({ mode: 'foot', bg: 'tur10', hot: 1 }); park({ name: 'Entenrennen', links: 1, rennen: 1, schach: 1, farbe: 'blau', normal: 1, max: 780, sterne: 8, P: [...mitte, [600, 590], [770, 460], [930, 550], [1090, 540], [1280, 400], [1440, 370], [1620, 450], [1780, 390], [1960, 170], [2100, 62]] },
      { name: 'Freier Fall!', klappe: 1, farbe: 'creme', normal: 1, max: 1100, zug: 2900, min: 420, sterne: 10, schatz: .8, P: [[250, D[2] + 3], [330, D[2] - 8], [400, 900], [450, 700], [505, 470], [590, 240], [740, 100], [930, 70], [1100, 175], [1270, 205], [1450, 90], [1620, 55], [1800, 150], [1960, 190], [2150, 140]] }, 1680, { lang: 1.4 });
    // Finale: die grüne Welle, wieder mit dem Blick vom Anfang
    b.zone({ mode: 'foot', bg: 'tur2', hot: 1 });
    b.fahne(-150); b.rutschenturm(330, 1);
    b.bahn({ rutsche: 1, welle: 1, name: 'Die grüne Welle', schach: 1, normal: 1, max: 1150, min: 260, zug: 1900, reib: .12, sterne: 12, P: [[580, D[2] + 3], [710, D[2] - 10], [840, 850], [980, 560], [1150, 240], [1340, 80], [1540, 190], [1700, 230], [1860, 90], [2060, 60], [2300, 160], [2480, 360], [2560, 600], [2580, 800]] }).flat(640).gap(1820); b.gaps.at(-1).pool = 1; b.rutschsteg(1820);
    // ===== 7. Lagune: rote Schirme =====
    b.flat(300).gap(360); b.gaps.at(-1).pool = 1; b.slope(60, -26).ent('tbecken', 420, 0, { bw: 960 }).ent('triesenente', 330, 0).d('tinsel', 640, 0).flat(840).zone({ mode: 'foot', bg: 'tur7', hot: 1 }).slope(60, 26).fahne(140, 1).flat(200);
    const schirmAn = (dx, z) => b.ent('tschirm', dx, 0, { k: .62, an: 1, v: s < 2 ? 1140 : 1060, ziel: z && b.x + dx + z });
    b.tipp(-60, 'schirm'); schirmAn(330, 350).arc(330, 380, 350, 120, 5).flat(480);
    const insel = [156, 140, 122, 104][s], schirm = (dx, z, o = {}) => b.ent('tschirm', dx, s < 2 && o.tief ? -125 : -60, { hilf: s < 3, ziel: s < 3 && z && b.x + dx + z, v: s < 2 ? 1190 : 1080, insel: b.y - 7, ...o }).plat(dx - insel / 2, 7, insel, 'tab', { bild: 'tinselchen', rett: 1 }); b.gap(1900); b.gaps.at(-1).pool = 1; const S0 = -1900; schirm(S0 + 200, 360, { k: s < 2 ? .7 : .84, tief: 1 }); schirm(S0 + 560, 308);  b.plat(S0 + 780, 16, 176, 'tab', { bild: 'tkroko', rett: 1 }); schirm(S0 + 1130, 340, { tief: 1 }); schirm(S0 + 1470, 255); b.plat(S0 + 1650, 24, 150, 'tab', { bild: 'treifen', ax: 40, ay: 0, T: takt(4) }); b.arc(S0 + 200, 330, 360, 130, 5).arc(S0 + 1130, 330, 340, 130, 5).ent('ring', S0 + 380, 470).ent('ring', S0 + 868, 290).ent('ring', S0 + 1300, 455).row(S0 + 810, 78, 3, 60);
    // ===== 8. Strand: über die Schirme =====
    b.mat = 'sand'; b.zone({ mode: 'foot', bg: 'tur3', hot: 1 }); b.fahne(200, 1); b.halteFrei(-100, 3700); b.d('tkabine', 480).strohdach(480).d('tpalme', 890, 1).d('tliege', 1000).flat(700);
    // Federnde Schirme im Sand: von Dach zu Dach über die Krebse
    b.ent('tkrebs', 380).ent('tkrebs', 1160, undefined, { v: 1.2 }); if (s > 0) b.ent('tkrebs', 800); schirmAn(300, 400).arc(300, 380, 400, 130, 5); schirmAn(700, 400).arc(700, 380, 400, 130, 5); schirmAn(1100); b.d('tliege', 500).d('tliege', 920).d('tkabine', 1520).strohdach(1520).ent('wisp', 1360).sperre(1840, 3).flat(2180);
    b.gap(620); b.plat(s < 2 ? -606 : -600, 8, [200, 190, 160, 150][s], 'tab', { bild: 'tmatte', ax: s < 2 ? 14 : 30, ay: 0, T: takt(3.6) }).plat(s < 2 ? -394 : -370, 20, s < 2 ? 176 : 150, 'tab', { bild: 'treifen', ax: s < 2 ? 12 : 50, ay: 0, T: takt(4) }).plat(-178, 8, 156, 'tab', { bild: 'tmatte', ax: 20, ay: 0, T: takt(3.4), ph: .4 }).arc(-610, 110, 600, 70, 7);
    b.zone({ mode: 'foot', bg: 'tur8', hot: 1, sanft: 1 }); b.mat = 'steg'; b.flat(200).d('tkabine', 340).strohdach(340).ent('wisp', 620).ent('tmosaik', 610, 176, { v: 1, ballon: 1 }).ent('tmosaik', 1010, 176, { v: 2, ballon: 1 }).ent('flitz', 900, 200).row(560, 58, 5).flat(1100);
    // ===== 9. Abend: Lichterdach und leuchtende Inseln =====
    b.mat = 'tplatz'; b.zone({ mode: 'foot', bg: 'tur4', hot: 1 }); b.fahne(170); b.halteFrei(0, 5200);
    b.ent('tpergola', 800, 0, { bw: 900 }).plat(372, 212, 856, 'unsichtbar').markise(290, 90, { s: .8, v: 980, pf: 1 }).row(460, 272, 7, 100).ent('tmosaik', 560, 110, { v: 0, seil: 96 }).ent('tmosaik', 800, 110, { v: 1, seil: 96 }).ent('tmosaik', 1040, 110, { v: 2, seil: 96 }).ent('wisp', 930).sperre(1410, 4).flat(1680);
    { const n = 6, L = 262, W = n * L + 130; b.ent('tlichtseil', W / 2, 0, { bw: W + 400, x1: b.x - 60, x2: b.x + W + 60, h: 930 }); for (let i = 0; i < n; i++) b.plat(60 + i * L - (i === 3 ? 20 : 0), -4 + (i % 3) * 5, i === 3 ? 234 : [200, 186, 170, 150][s], 'tab', { bild: ['tfloss', 'tkroko', 'tfloss', 'tfloss', 'tmatte', 'tfloss'][i], rett: i === 3, kater: i === 3, still: i === 3, ax: i & 1 && i !== 3 ? [0, 26, 44, 60][s] : 0, ay: 0, T: takt(3.6), ph: i * .2 }); b.ent('tmosaik', 445, 290, { v: 1, seil: 900 }).ent('tmosaik', 1330, 300, { v: 0, seil: 900 }).plat(600, 290, 170, 'tab', { bild: 'tschaukel' }).plat(840, 420, 170, 'tab', { bild: 'tschaukel', ax: 30, ay: 0, T: takt(4) }).plat(1080, 540, 170, 'tab', { bild: 'tschaukel' }).item(1165, 630).ent('ring', 190, 330).ent('ring', 685, 460).arc(60, 110, W - 120, 90, 11); b.gap(W); b.gaps.at(-1).pool = 1; }
    b.ent('ring', 260, 300).markise(260, 110, { v: 900, pf: 1 }).d('tleuchte', 420).ent('tpergola', 1000, 0, { bw: 900 }).plat(572, 212, 856, 'unsichtbar').row(640, 272, 7, 100).ent('tmosaik', 850, 110, { v: 2, seil: 96 }).ent('tmosaik', 1120, 110, { v: 0, seil: 96 }).ent('wisp', 1000);
    b.ent('kater', 1560, 0, { W: [[b.x + 1560, b.y], [b.x + 1561, b.y]], ende: 1, fest: 1 }).goal(2200).d('tnpalme', 1700, 0).d('tnpalme', 2760, 0).ent('tfest', 2200, 0).flat(3000);
    for (const e of b.ents.filter(e => e.type === 'sperre')) { e.spiel = RUTSCHUNTER[e.v]; if (e.spiel.auf) b.ents.push({ type: 'taufbau', x: e.x, y: e.y, e }); }
    b.ents.push({ type: 'kater', x: katz[0][0], y: katz[0][1], W: katz, bw: 4000 });
  }
};
Object.assign(E, {
  tdach: { u(e) { TSPRUNG(e, e.b / 2 - 14, 0, 1000); }, d(c, e) { if ((e.sq || 0) > .03) { c.fillStyle = `rgba(255,255,255,${.5 * e.sq})`; c.fill(rr(e.x - e.b / 2 + 10, e.y - 6, e.b - 20, 12, 5)); } } },
  tsteinv: { u() { }, d(c, e) { c.save(); c.beginPath(); c.rect(e.x - 460, e.y - 5, 920, 36); c.clip(); c.fillStyle = 'rgba(70,40,60,.28)'; c.fill(el(e.x, e.y - 3, 424 * e.k, 33)); put(c, 'tstein', e.x, e.y + 24, 0, e.k); c.restore(); } },      // vorderer Bogen liegt auf dem Marmor
  tstein: { u() { }, d(c, e, t) { c.save(); c.translate(0, 20); for (let i = 0; i < 5; i++) { const u = (t * .16 + i * .37) % 1; c.globalAlpha = .3 * Math.sin(u * Math.PI); put(c, 'tdampf', e.x + (i - 2) * 170 * e.k + Math.sin(t + i * 2) * 16, e.y - 92 * e.k - u * 130, i & 1, .5 + .4 * u); } c.globalAlpha = 1; put(c, 'tstein', e.x, e.y + 4, 0, e.k); for (let i = 0; i < 5; i++) { const u = (t * .25 + i * .2) % 1; c.globalAlpha = .8 * Math.sin(u * Math.PI); ln(c, '#fff', 3.4, e.x + (i - 2) * 150 * e.k + u * 40, e.y - 98 * e.k, e.x + (i - 2) * 150 * e.k + u * 40 + 44, e.y - 98 * e.k); } c.globalAlpha = 1; c.restore(); } },
  turmbau: { u(e, dt) { const O = e.korb ||= G.L.plats.find(q => q.oma); if (O?.gone) { if (!e.oben && G.P.some(p => p.on && e.y - p.y > 820 && Math.abs(p.x - e.x) < 560)) e.oben = 1; if (e.oben && G.P.some(p => (p.gr || p.on) && e.y - p.y < 700 && Math.abs(p.x - e.x) < 900)) { O.gone = false; Sound.play('item'); pop(O.x + O.w / 2, e.y - 330, 'Omas Korb!', '#ffe14a', 44); burst(O.x + O.w / 2, e.y - 200, 18, ['#ffe14a', '#fff'], { k: 'star', v: 260 }); } } for (const [i, p] of G.P.entries()) { const q = p.on; if (q?.bild === 'tkorb' && !p.bub) p.x = lerp(p.x, clamp(p.x, q.x + (i ? 46 : 78), q.x + (i ? 58 : 100)), 1 - Math.exp(-16 * dt)); } }, d(c, e) { const x = e.x, y = e.y; for (let i = 3; i >= 0; i--) { const Y = y + 92 - i * 591.5; if (i < 3) put(c, 'tmauer', x, Y + .6); } put(c, 'tdach', x, y - 1684 + 2); const O = e.oma ||= { t: 0 }, p0 = G.P[0]; for (const [dy, v] of [[336 + 591.5, 0], [60 + 591.5 * 2, 2]]) { const giesst = !v && Math.sin(G.t * .9) > 0; put(c, 'tfenster', x - 1, y + 92 - dy + 28, v || (giesst ? 1 : 0)); }
    if (p0.y > y - 120 && Math.abs(p0.x - x) < 900 && p0.gr) { e.pf = 1; } else e.pf = 0; put(c, 'ttor', x, y + 4); for (const s of [-1, 1]) toon(c, [[rr(x + s * 74 - 9, y - 116, 18, 34, 4), '#6f7688']], 4); toon(c, [[rr(x - 104, y - 110, 208, 22, 5), '#b8702c']], 4.4); ln(c, '#e0a05a', 4, x - 96, y - 104, x + 96, y - 104); toon(c, [[rr(x - 17, y - 103, 34, 30, 6), '#ffc93c']], 4.2); c.fillStyle = INK; dot(c, x, y - 90, 4.4); c.fillRect(x - 2, y - 90, 4, 10); put(c, 'ttopf', x - 128, y + 4); put(c, 'ttopf', x + 128, y + 4); put(c, 'tefeu', x - 236, y + 6, 0); if (e.pf) gpfeil(c, 'hoch', x - 170, y - 74, G.t); if (stufe() > 1 && p0.x > x + 560 && p0.x < x + 900 && p0.y > y - 200) gpfeil(c, 'links', x + 690, y - 190, G.t); put(c, 'tefeu', x + 250, y + 6, 1, 1, -1); put(c, 'tefeu', x - 236, y - 850, 2); put(c, 'tefeu', x + 250, y - 1440, 0, .9, -1); } },
  tpergola: { u() { }, d(c, e, t) { put(c, 'tpergola', e.x, e.y + 5); const T = e.lampen ||= (G.L.ents || []).filter(q => q.type === 'tmosaik' && Math.abs(q.x - e.x) < 460), n = T.length ? T.filter(q => q.an).length / T.length : 1; e.hell = lerp(e.hell ?? n, n, .05); for (let i = 0; i < 9; i++) glow(c, e.x - 380 + i * 95, e.y - 168, (30 + 34 * e.hell) + 8 * Math.sin(t * 3 + i), ['#ffc35a', '#ff8ab0', '#8ff0ff'][e.hell > .6 ? i % 3 : 0], .2 + .5 * e.hell); } },
  tfest: { u(e, dt) { if (G.P[0].x < e.x - 1500) return; e.t = (e.t || 0) + dt; if (e.t > .9) { e.t = 0; const x = G.cam.x + rand(100, VW - 100), y = G.cam.y + rand(50, 230); Sound.play('pop'); burst(x, y, 26, pick([['#ffe14a', '#fff'], ['#ff7d92', '#ffd0ea'], ['#8ff0ff', '#fff'], ['#7dff9a', '#fff']]), { k: 'star', v: 360, l: 1.3 }); } }, d(c, e, t) { } }
});
for (const k of ['tstein', 'turmbau', 'tpergola', 'tdach']) HINTEN[k] = 1;
