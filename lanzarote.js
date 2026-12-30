// ============ Lanzarote: Kaktusgarten, Passatwind, der Aufstieg an der Famara, Gleitschirmflug, Lavabrücken ============
const FAMARA = 780, FLUGWEITE = 5600;      // Höhe der Steilklippe über dem Strand, Länge des Strandes unter dem Flug
MAT.famara = { tex: 'famara', deep: '#6b3a35', sh: '70,30,58', wand: 1, mal(S, each, c, P) { // sonnige Felskante
  c.fillStyle = 'rgba(96,52,92,.26)'; c.fill(P); S('rgba(74,34,58,.30)', 46); S('#c9792f', 20); S('#f4b04a', 11); S('#ffe09a', 4, 1);
  each(47, (x, y, h, h2) => { c.fillStyle = h > .5 ? 'rgba(92,44,58,.55)' : 'rgba(255,224,150,.6)'; c.fill(el(x, y + 9 + h2 * 16, 5 + h * 6, 2.4)); });
} };
MAT.spiegel = { tex: 'sand', deep: '#5d4a6b', sh: '70,48,96', mal(S, each, c) { // nasser Sand: Himmel und goldene Wand spiegeln sich darin
  S('rgba(84,74,128,.42)', 96); S('rgba(120,120,176,.55)', 58); S('#c79a78', 30); S('#e8c49a', 15); S('#cfe4f6', 6, 2);
  each(133, (x, y, h, h2) => { const w = 46 + h * 44; c.fillStyle = h2 > .45 ? 'rgba(255,190,92,.42)' : 'rgba(170,214,246,.5)'; c.fill(el(x, y + 20 + h2 * 12, w, 5 + h * 3)); });
  each(61, (x, y, h, h2) => { c.fillStyle = `rgba(255,255,255,${.25 + h * .4})`; c.fill(el(x + h2 * 30, y + 10 + h2 * 26, 10 + h * 22, 1.6)); });
} };
Object.assign(RAND, { sims: 9, simsb: 9, bruecke: 10 }); Object.assign(PLWOGE, { sims: 'stein', simsb: 'stein', bruecke: 'asche' });
BG.lan4 = { grade: ['#ffe9c4', .07] };

Object.assign(Bau.prototype, {
  // Weiße Mühle auf der runden Lavaterrasse, drei begehbare Ringe
  muehle(dx) {
    this.d('lterr', dx, 0, { lang: 560 }); for (const [w, h] of [[916, 99], [724, 189], [542, 275]]) this.plat(dx - w / 2, h, w, 'unsichtbar');
    for (const [x, h, s, f] of [[-416, 99, .42, 1], [404, 99, .5, -1], [-318, 189, .36, -1], [326, 189, .4, 1]]) this.d('kandel', dx + x, 0, { s, f, fy: this.y - h + 3 });
    return this.ent('lmuehle', dx, 275);
  },
  // Böen vom Meer: im Windschatten der Lavamauer oder geduckt bleibt man stehen
  passat(w, mauern) { const e = { w, zoco: mauern.map(x => this.x + x), gross: 1, bw: w }; this.frei = [...(this.frei || []), [this.x - 200, this.x + w + 200]]; for (const x of mauern) this.d('zoco', x, 0, { s: 1.04 }); return this.ent('passat', w / 2, undefined, e); },
  // Zickzack über Simse durch die Rippen der Wand; der Sockel ist 1400 breit, dahinter liegt die Kante
  aufstieg() {
    const s = stufe(), w = [215, 184, 156, 134][s], X = 1400, S = (u, h, morsch, b = w) => this.plat(X + u - b / 2, h, b, morsch && s > 1 ? 'simsb' : 'sims', { fest: 1, ...(morsch && s > 1 ? { morsch: [.95, .75][s - 2] } : {}) }); this.frei = [...(this.frei || []), [this.x - 100, this.x + X + 700]];
    this.ent('fwand', X / 2 - 20, 0, { gross: 1, bw: X + 160, X: this.x + X });
    S(-1130, 112).row(X - 1160, 176, 2); S(-890, 224).row(X - 920, 290, 2); S(-640, 338, 1).star(X - 640, 402); S(-385, 452).row(X - 415, 518, 2); S(-640, 566).star(X - 640, 630); S(-262, 676, 1).star(X - 262, 742);
    S(-905, 640, 0, Math.max(150, w * .8)); for (const [u, h] of [[-955, 704], [-905, 704], [-855, 704], [-930, 752], [-880, 752], [-905, 800]]) this.star(X + u, h);      // links oben in den Wolken liegt ein Sternenhaufen
    if (s > 0) this.ent('hover', X - 1010, 420, { amp: 30 });
    this.ent('wolkband', X - 760, 610, { gross: 1, bw: 1000, s: 1 }).ent('wolkband', X - 250, 735, { gross: 1, bw: 1000, s: .8, f: -1 });
    return this.flat(X);
  },
  // Oben anlaufen, abheben und über den Spiegelstrand segeln. Alle Höhen über dem Strand.
  famaraflug() {
    const s = stufe(), P = this.y; this.frei = [...(this.frei || []), [this.x - 100, this.x + 900 + FLUGWEITE]]; this.mat = 'famara'; this.ent('wolkband', 120, -70, { gross: 1, bw: 1000, s: .95, f: -1 }).d('windsack', 130).row(110, 56, 3, 60).ent('startschirm', 455).row(520, 56, 5, 62).flat(440);
    this.zone({ mode: 'kite', bg: 'lan4', hot: 1, schirm: 1, oben: P - 235 }); this.flat(360); const Z = this.zones[this.zones.length - 1]; this.mat = 'spiegel'; this.step(-FAMARA); Z.land = this.x + FLUGWEITE; Z.strand = this.y;
    const T = s > 2 ? { T: 3.4 } : {}, auf = (x, ph = 0, h = 880) => { this.ent('aufwind', x, 0, { hoch: h, gross: 1, bw: 340, ...T, ph }); for (let i = 0; i < 4; i++) this.star(x + (i & 1 ? 26 : -26), 210 + i * 150); }, k = [.72, 1, 1.05, 1.1][s];
    // Sturzflug zum Strand, knapp über die Spiegelung, mit dem Schwung in den ersten Aufwind
    [[90, 800], [190, 700], [290, 575], [390, 440], [490, 310], [590, 200], [700, 130]].forEach(q => this.star(...q)); this.row(790, 96, 3, 62); auf(1050);
    // die hohe Bahn über den Wolken, unten geht es flach zwischen den Nadeln weiter
    [[1180, 860], [1280, 935], [1390, 975], [1510, 985], [1630, 960]].forEach(q => this.star(...q)); this.ent('ring', 1760, 900).ent('nadel', 1560, 0, { v: 0, s: .9 * k }).row(1860, 92, 4, 66);
    this.ent('nadel', 2370, 0, { v: 1, s: 1.05 * k }).arc(2170, 330, 420, 110, 5); auf(2790, .35, 960);
    // Eidechse ganz oben: im Aufwind weiter Springen halten
    [[2920, 940], [3020, 1010]].forEach(q => this.star(...q)); this.item(3150, 1030); [[3290, 980], [3400, 880], [3500, 760]].forEach(q => this.star(...q)); this.ent('ring', 3620, 610).ent('wolkband', 3150, 830, { gross: 1, bw: 1000, s: .8 });
    this.ent('nadel', 3480, 0, { v: 0, s: 1 * k }); if (s > 0) this.ent('nadel', 3990, 0, { v: 1, s: 1.25 * k }); this.row(3700, 110, 3, 62); if (s > 0) auf(3790, .7, 700);
    [[4120, 640], [4260, 700], [4400, 700], [4540, 640]].forEach(q => this.star(...q)); this.row(4300, 96, 4, 64); if (s > 1) this.ent('nadel', 4640, 0, { v: 0, s: .8 });
    [[4790, 500], [4900, 420], [5010, 340], [5120, 270], [5230, 205], [5340, 155], [5450, 118], [5550, 100]].forEach(q => this.star(...q));
    // Wolken in der Flughöhe: drüber hinweg, darunter durch oder von oben anspringen
    for (const [ab, x, h, a] of [[0, 2080, 1060, 30], [1, 3780, 1050, 30], [0, 1500, 720, 40], [1, 2300, 620, 70], [2, 2560, 860, 60], [0, 3300, 640, 80], [1, 4000, 860, 70], [0, 4420, 500, 70], [2, 4720, 700, 60], [3, 5000, 560, 50]]) if (s >= ab) this.ent('hover', x, h, { amp: a });
    this.flat(FLUGWEITE).zone({ mode: 'foot', bg: 'lan4', hot: 1 }); return this;
  },
  // Lavabrücke: Basaltplatten, die hinter den Dromedaren in die Glut brechen. H: Höhen über dem Ufer
  lavabruecke(H, o = {}) {
    const lo = [110, 135, 155, 170][stufe()] + (o.weit || 0), w = 420, B = H.length * (w + lo), q = []; this.gap(B, 'lava');
    H.forEach((h, i) => { const x = -B + i * (w + lo); this.plat(x, h, w, 'bruecke', { fest: 1 }); q.push(this.plats[this.plats.length - 1]); this.hugs(x + 60, h + 62, 5, 62); this.arc(x + w - 30, h + 120, lo + 60, 60, 3); if (o.feuer && i < H.length - 1 && (stufe() > 0 || i & 1)) this.ent('fire', x + w + lo / 2, 0, { up: 170 + h, T: 2.1, ph: i * .37 }); });
    return this.ent('lavabruecke', -B / 2, 0, { q, gross: 1, bw: B + 200 });
  },
  hugs(dx, h, n, g) { return this.row(dx, h, n, g); },
  // Der Kraterdeckel trägt, bis man ihn mit Sprüngen aufbricht
  kruste() { const v = this.verst.at(-1), q = { x: v.x0 + 296, y: v.rand, w: 198, kind: 'unsichtbar', haut: v }; this.plats.push(q); v.kruste = q; this.ents.push({ type: 'kruste', x: v.x0 + 395, y: v.rand, q }); return this; },
  dampf(dx, up = 1120) { return this.ent('katapult', dx, undefined, { v: 2, up }); }
});

const Lanzarote = {
  // Famara-Panorama: ungestaucht gekachelt, der Klippenfuß liegt knapp über dem Laufweg
  hintergrund(c, VW, VH, GY, cx, dy, t, a) {
    const F = IMG.b_lan4; if (!F) return; const z = Math.max(1, (GY + 46) / 600), k = .86 * z, w = F.width * k, h = F.height * k, fuss = GY - 58 * z - dy * .075 - Math.min(0, dy + 420) * .3, top = fuss - 608 * k, ox = ((cx * .11 + 60) % w + w) % w; c.globalAlpha = a;
    if (top > 0) { c.fillStyle = topCol('lan4'); c.fillRect(0, 0, VW, top + 1); }
    for (let x = -ox; x < VW; x += w) { c.drawImage(F, x, top, w + .8, h); if (top + h < VH) c.drawImage(F, 0, F.height - 3, F.width, 2, x, top + h - 1, w + .8, VH - top - h + 2); }
    if (top > 0) { const q = topCol('lan4'); c.fillStyle = lg(c, 0, top, 0, top + 90 * z, q, q.replace('rgb(', 'rgba(').replace(')', ',0)')); c.fillRect(0, top, VW, 90 * z); }
    // ferne Gleitschirme kreisen vor der Wand
    if (SPR.gschirm0) for (let i = 0; i < 4; i++) { const W = VW + 260, u = ((hash(i + 3) * W + t * (15 + i * 5) - cx * .16) % W + W) % W - 130, Y = fuss - (190 + hash(i + 8) * 230) * z + Math.sin(t * .5 + i * 2) * 22; put(c, 'gschirm', u, Y, i & 1, .15 + hash(i) * .07, 1, Math.sin(t * .6 + i) * .1); }
    c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = (Math.sin(t * 1.2 + i * 1.7) + 1) / 2, X = ((hash(i + 21) * w - ox) % w + w) % w, Y = fuss + (30 + hash(i + 51) * 240) * z; ln(c, `rgba(255,255,255,${.12 + .4 * u})`, 2, X, Y, X + 22 + hash(i) * 60, Y); }
    c.fillStyle = 'rgba(255,240,216,.12)'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1;
  },
  // ---------- Gleitschirm: sinkt sanft, Springen halten steigt, Sturzflug gibt Schwung für den nächsten Aufstieg ----------
  decke(z, x) { const u = sat((x - z.land + 1300) / 1150); return lerp(z.oben, z.strand - 150, ease(u)); },      // vor der Landung führt der Himmel sanft hinunter
  flug(p, dt) {
    const L = G.L, z = zoneAt(p.x), pad = p.pad, lead = G.P[0], basis = 355 * flott(p); let want = basis + pad.r * 95 - pad.l * 120; if (p !== lead) want += clamp((lead.x - 150 - p.x) * 1.4, -200, 220);
    special(p, dt); if (p.dash > 0) { p.dash -= dt; want = 900; p.vx = lerp(p.vx, 900, 1 - Math.exp(-12 * dt)); if (Math.random() < .5) p.ghost = 1; } p.boost = Math.max(0, (p.boost || 0) - dt); if (p.boost > 0) want += 200;
    const auf = pad.j && p.dash <= 0, ab = pad.d && !auf; if (ab) want += 240; p.vx = lerp(p.vx, want, 1 - Math.exp(-(p.vx > want ? .9 : 2.6) * dt)); const schwung = Math.max(0, p.vx - basis - 110);
    if (pad.jp < .1) { pad.jp = 9; p.vy = Math.min(p.vy, -120); Sound.tone({ f: 300, f2: 460, t: .2, v: .05, type: 'sine' }); }
    p.vy = lerp(p.vy, p.dash > 0 ? 0 : auf ? -270 - schwung * 1.2 : ab ? 600 : 150, 1 - Math.exp(-(auf ? 4.4 : ab ? 4.6 : 2) * dt)); p.x += p.vx * dt; p.y += p.vy * dt; p.f = 1; p.on = null;
    const q = G.P.find(r => r !== p && r.mode === 'kite' && !r.bub && !r.ko), h = q ? p.y - q.y : 0; if (Math.abs(h) > 240) p.y -= Math.sign(h) * (Math.abs(h) - 240) * 3 * dt;      // zu zweit bleiben beide im Bild
    const gy = L.ground(p.x, G.t), top = Math.min(this.decke(z, p.x), gy - 130); if (p.y < top + 90 && p.vy < 0) p.vy *= Math.exp(-9 * dt * (1 - sat((p.y - top) / 90))); if (p.y < top) p.y = p.y < top - 40 ? lerp(p.y, top, 1 - Math.exp(-4 * dt)) : top;
    if (p.y > gy - 2) { p.y = gy - 2; p.vy = -250; p.kuss = (p.kuss || 0) + 1; Sound.play('splash'); platsch(p.x, p.y, 'gischt', .8); burst(p.x, p.y, 7, ['#fff', '#cfe4f6'], { up: 190, v: 130, g: 800, k: 'spray' }); }
    if (gy - p.y < 60 && Math.random() < dt * 30) part({ x: p.x - 20, y: gy - 3, vx: -120, vy: rand(-170, -60), g: 800, l: .4, r: rand(3, 6), c: '#e6f3ff', k: 'spray' });
    p.gr = false; p.dj = false; p.rot = 0; p.tilt = lerp(p.tilt, clamp(p.vy / 1300, -.3, .36), 1 - Math.exp(-5 * dt)); p.kx = p.x; p.ky = p.y - 300;
  },
  figur(c, o, h) { // Schirm in der eigenen Farbe, die Leinen laufen im Ring über den Händen zusammen
    const A = ATLAS[figKey(o.who)], H = kiteHand(o.who, KITE_LE)[0], v = o.who === 'piet' ? 1 : 0, r = (o.tilt || 0) * .75 + Math.sin(o.t * 1.7) * .035;
    put(c, 'gschirm', H[0], H[1] - 3, v, 1, 1, r); drawHero(c, o.who, { ...h, an: A.haengt ? 'gleit' : 'kite', tilt: 0, lean: KITE_LE, rot: 0 });
    c.save(); c.translate(H[0], H[1]); c.rotate(r); ln(c, INK, 8, -15, 0, 15, 0); ln(c, '#ffc53a', 4, -14, 0, 14, 0); c.restore();
  },
  // Spiegelung im nassen Sand: Figuren und Felsnadeln stehen kopf, nach unten verblassend
  spiegeln(c, t) {
    const L = G.L, nass = x => L.M[clamp(Math.round(x / ST), 0, L.M.length - 1)] === 'spiegel'; if (![0, .5, 1].some(u => nass(G.cam.x + VW * u))) return;
    const um = (x, g, a, f) => { if (!nass(x) || g > 1e8) return; c.save(); c.beginPath(); c.rect(G.cam.x - 60, g + 8, VW + 120, 260); c.clip(); c.translate(0, 2 * g + 6); c.scale(1, -1); c.globalAlpha = a; f(); c.restore(); };
    for (const e of G.act) if (e.type === 'nadel') um(e.x, e.y, .26, () => E.nadel.d(c, e, t));
    const wer = G.P.filter(p => !p.bub && !p.ko).map(poseOf); if (G.buddy?.o && !G.P[0].bub) wer.push({ ...G.buddy.o, who: G.buddy.who, t: G.t + 1.7 });
    for (const o of wer) { const g = L.raw(o.x), d = g - o.y; if (d < 420 && d > -4) um(o.x, g, .34 * (1 - d / 480), () => drawActor(c, o)); }
  },
  mitte(c, t) { this.spiegeln(c, t); },
  vorn(c, t) { for (const e of G.act) if (e.type === 'wolkband') bandBild(c, e, t); else if (e.type === 'passat') windBild(c, e, t); }
};
function bandBild(c, e, t) { // Wolkenband vor der Wand; rund um die Figuren wird es durchsichtig
  const nah = Math.min(...G.P.map(p => Math.hypot((p.x - e.x) / 700, (p.y - 50 - e.y) / 330))); e.a = lerp(e.a ?? .94, nah < 1 ? .28 : .94, .12); c.save(); c.globalAlpha *= e.a; put(c, 'wband', e.x + Math.sin(t * .22 + e.x0) * 46, e.y + Math.sin(t * .5 + e.x0) * 6, 0, e.s, e.f || 1); c.restore();
}
function windBild(c, e, t) { // helle Windstreifen und fliegender Sand
  const k = e.k || 0; if (k < .03) return; c.lineCap = 'round'; for (let i = 0; i < 20; i++) { const l = 90 + hash(i + 5) * 170, W = VW + 400, x = G.cam.x + VW + 200 - ((t * (900 + hash(i) * 500) + hash(i + 40) * W) % W), y = e.y - 24 - hash(i + 77) * 330 + Math.sin(t * 3 + i) * 7; if (x < e.x0 - e.w / 2 - 100 || x > e.x0 + e.w / 2 + 100) continue; c.strokeStyle = i % 3 ? `rgba(255,255,255,${.62 * k})` : `rgba(255,224,160,${.8 * k})`; c.lineWidth = 2.5 + hash(i + 9) * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * .5, y - 9, x + l, y + 3); c.stroke(); }
}
const BOE = [120, 185, 230, 255];
Object.assign(E, {
  lmuehle: { u() { }, d(c, e, t) { put(c, 'lmuehle', e.x, e.y + 2); put(c, 'lfluegel', e.x + 2, e.y - 200, 0, 1, 1, t * .55); } },
  passat: {
    u(e, dt) {
      const T = [4.6, 4.2, 3.8, 3.5][stufe()], u = (G.t / T) % 1, da = G.P.some(p => Math.abs(p.x - e.x) < e.w / 2 + 300); e.warn = u > .44 && u < .6; const an = u >= .6 && u < .97; e.k = lerp(e.k || 0, an ? 1 : e.warn ? .28 : 0, 1 - Math.exp(-7 * dt)); if (!da) return;
      if (e.warn && !e.w1) { e.w1 = 1; Sound.hiss({ f: 400, f2: 900, t: .6, v: .1 }); } if (!e.warn) e.w1 = 0;
      if (an && !e.an) { Sound.hiss({ f: 700, f2: 2100, t: 1.3, v: .26 }); if (!e.hin) { e.hin = 1; UI.hint('Wind! Ab hinter die Mauer oder ducken!'); } const p = G.P[0], x = p.x + VW * .62; if (x < e.x + e.w / 2 && x > e.x - e.w / 2) G.L.ents.push({ type: 'busch', x, y: e.y, x0: x, y0: e.y, von: e.x - e.w / 2 - 260, m: e.zoco, vy: -300 }); } e.an = an;
      if (e.k > .3 && !e.warn) for (const p of G.P) { if (p.bub || p.ko || p.mode !== 'foot' || Math.abs(p.x - e.x) > e.w / 2) continue; const lee = e.zoco.some(z => p.x > z - 150 && p.x < z + 62 && p.y > e.y - 90); if (lee || (p.duck && p.gr) || p.dash > 0) continue; schrittX(p, -BOE[stufe()] * e.k * (p.gr ? 1 : 1.12) * dt); if (Math.random() < dt * 10) part({ x: p.x + 20, y: p.y - rand(10, 100), vx: -420, vy: rand(-30, 30), l: .4, r: rand(3, 6), c: '#ffe9c0', k: 'puff' }); }
      if (e.k > .5 && Math.random() < dt * 26) part({ x: G.cam.x + rand(VW * .3, VW + 80), y: e.y - rand(4, 30), vx: rand(-760, -420), vy: rand(-60, 10), l: .8, r: rand(.8, 1.4), k: 'korn', v: pick([0, 1]), w: -8 });
    }, d() { }
  },
  // Steppenläufer: rollt mit der Böe, hüpft über Mauern. Draufspringen federt, Anstoßen tut ab Mittel ein bisschen weh
  busch: {
    u(e, dt) {
      const g = G.L.raw(e.x); e.t = (e.t || 0) + dt; e.x -= 290 * dt; e.vy += 1500 * dt; e.y += e.vy * dt; if (g < 1e8 && e.y > g) { e.y = g; e.vy = e.m.some(z => e.x - z > 0 && e.x - z < 190) || G.L.raw(e.x - 110) === Infinity ? -760 : -250; } if (e.x < e.von || g === Infinity && e.y > e.y0 + 200 || e.t > 9) { e.dead = 1; return; }
      bounceOn(e, 36, 62, 940, p => { e.dead = 1; addStars(p, 2); pop(e.x, e.y - 90, '+2', '#ffe14a', 30); burst(e.x, e.y - 34, 12, ['#c98f4a', '#e8bd78'], { v: 260 }); }); if (e.dead) return;
      for (const p of G.P) if (!p.bub && !p.ko && Math.abs(p.x - e.x) < 34 && p.y > e.y - 52 && p.y - (p.duck ? 56 : 96) < e.y - 8) { e.dead = 1; burst(e.x, e.y - 34, 12, ['#c98f4a', '#e8bd78'], { v: 260 }); if (stufe() === 0) { p.vx = -240; p.vy = -260; p.gr = false; Sound.play('boing'); } else hurt(p, -1, KLEIN); return; }
    },
    d(c, e, t) { shadow(c, e.x, e.y - 2, 30); put(c, 'busch', e.x, e.y - 35, 0, 1, 1, -t * 8); }
  },
  // die gerippte Felswand hinter den Simsen, einmal vorgezeichnet
  fwand: {
    u() { }, d(c, e) {
      const X = e.X, B = 1530, H = FAMARA + 60, q = 1.25; if (!e.bild) {
        const cv = mk((B + 20) * q, (H + 40) * q), k = cv.getContext('2d'), P = new Path2D(), K = [[0, 8], [70, 60], [96, 170], [190, 240], [214, 352], [330, 430], [366, 540], [505, 590], [560, 668], [742, 690], [830, 742], [1040, 738], [1190, 776], [1330, 770], [B, FAMARA]]; k.scale(q, q); k.translate(4, H);
        P.moveTo(-4, 40); P.lineTo(K[0][0], -K[0][1]); for (let i = 1; i < K.length; i++) { const [x, y] = K[i], [a, b] = K[i - 1], n = 4; for (let j = 1; j <= n; j++) { const u = j / n, r = j < n ? (hash(i * 9 + j) - .5) * 26 : 0; P.lineTo(lerp(a, x, u) + r * .4, -lerp(b, y, u) + r); } } P.lineTo(B, 40); P.closePath();
        k.save(); k.clip(P); const T = IMG.t_famara; if (T) for (let x = -4; x < B; x += 620) for (let y = -H; y < 60; y += 620) k.drawImage(T, x, y, 621, 621); else { k.fillStyle = '#c98237'; k.fillRect(-4, -H, B + 8, H + 60); }
        k.fillStyle = 'rgba(96,52,92,.26)'; k.fillRect(-4, -H, B + 8, H + 60); k.fillStyle = lg(k, 0, -H, 0, 20, 'rgba(255,214,140,.22)', 'rgba(255,214,140,0)', 'rgba(70,34,70,.38)'); k.fillRect(-4, -H, B + 8, H + 60); k.restore();
        k.lineJoin = 'round'; for (const [w, f] of [[7, INK], [2.4, '#ffd98a']]) { k.save(); if (w < 5) { k.clip(P); k.translate(3, 5); } k.strokeStyle = f; k.lineWidth = w; k.stroke(P); k.restore(); } e.bild = cv;
      }
      c.drawImage(e.bild, X - B - 4 + 6, e.y - H + 4, e.bild.width / q, e.bild.height / q);
    }
  },
  wolkband: { u() { }, d() { } },
  startschirm: { // der aufgezogene Schirm wartet am Startplatz
    u(e) { if (G.P.some(p => p.x > e.x - 24)) { e.dead = 1; Sound.play('trick'); Sound.hiss({ f: 300, f2: 1500, t: .6, v: .2 }); UI.hint('Abheben! Springen halten: steigen'); } },
    d(c, e, t) { const w = G.P[0].who === 'piet' ? 1 : 0; glow(c, e.x, e.y - 60, 120, '#ffe9a0', .5 + .2 * Math.sin(t * 4)); put(c, 'gschirm', e.x, e.y - 16, w, .92, 1, -.34 + Math.sin(t * 1.8) * .07); }
  },
  aufwind: { // Thermik an den Rippen; auf Superschwer setzt sie im Takt aus
    u(e, dt) {
      const u = e.T ? ((G.t / e.T + e.ph) % 1 + 1) % 1 : 0; e.k = lerp(e.k ?? 1, u < .62 ? 1 : 0, 1 - Math.exp(-5 * dt)); if (e.k < .35) return;
      for (const p of G.P) if (!p.bub && !p.ko && p.mode === 'kite' && Math.abs(p.x - e.x) < 165 && p.y > e.y - e.hoch - 60) { p.vy = lerp(p.vy, p.pad.d ? -60 : p.pad.j ? -760 : [-420, -150, -60, -30][stufe()], 1 - Math.exp(-7 * dt)); if (!(p.wt > G.t)) Sound.hiss({ f: 500, f2: 1900, t: .5, v: .2 }); p.wt = G.t + .5; }
      if (Math.random() < dt * 26) part({ x: e.x + rand(-140, 140), y: e.y - rand(0, e.hoch * .8), vy: rand(-460, -260), l: .8, r: rand(4, 9), c: pick(['#fff', '#ffe9c0']), k: 'puff' });
    },
    d(c, e, t) { const k = e.k ?? 1; for (let i = 0; i < 5; i++) { const u = (t * .42 + i / 5) % 1, a = Math.min(1, Math.sin(u * Math.PI) * 1.5) * (.12 + .7 * k); c.save(); c.globalAlpha *= a; c.translate(e.x + (i % 3 - 1) * 62, e.y + 30 - u * (e.hoch - 160)); c.scale((Math.floor(t * 7 + i) & 1 ? -1 : 1) * 1.15, 1.1); put(c, 'boee', 0, 0); c.restore(); } }
  },
  nadel: { // Felsnadel im Spülsaum: drüber oder in der Lücke daneben hindurch
    u(e) { const h = (e.v ? 318 : 408) * e.s, b = (e.v ? 118 : 104) * e.s; for (const p of G.P) { const d = e.y - p.y, w = b * (1 - Math.max(0, d) / h) + 6; if (p.mode === 'kite' && d < h - 14 && Math.abs(p.x + 4 - e.x) < w && hurt(p, -1, KLEIN)) { p.vy = -430; p.vx *= .7; } } },
    d(c, e) { put(c, 'nadel', e.x, e.y + 4, e.v, e.s); if (!G.skip) for (const s of [-1, 1]) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(el(e.x + s * 70 * e.s, e.y + 5, 62 * e.s, 4)); } }
  },
  // Der Vulkan meldet sich: drei Stöße, Steine rieseln, danach geht es in die Feuerberge
  grollen: { u(e, dt) { if (!e.t && !G.P.some(p => p.x > e.x && !p.bub)) return; const a = e.t || 0; e.t = a + dt; if (!a) UI.hint('Der Vulkan grollt!'); for (const s of [.01, .55, 1.2]) if (a < s && e.t >= s) { Sound.play('boom'); shake(12); for (let i = 0; i < 9; i++) part({ x: G.cam.x + rand(0, VW), y: G.cam.y - 10, vx: rand(-30, 30), vy: rand(60, 200), g: 900, l: 1.1, r: rand(7, 14), k: 'lstein', w: rand(-8, 8) }); } if (e.t > 2) e.dead = 1; }, d() { } },
  // Erstarrte Kruste auf dem Krater: Landungen aus dem Sprung bringen sie zum Brechen, ein Donnerstampfer sofort
  kruste: {
    u(e, dt) {
      const q = e.q; if (q.gone) { return; } e.vv = e.vv || []; e.w = Math.max(0, (e.w || 0) - dt);
      for (const p of G.P) { const auf = p.on === q; if (auf && !e.vv[p.i + 4]) { const v = e.vv[p.i] || 0; if (v > 420) { e.n = (e.n || 0) + (e.vv[p.i + 8] ? 9 : 1); e.w = .4; shake(7); Sound.play('crate'); burst(p.x, e.y, 12, ['#ffd25e', '#ff7a28', '#4a4445'], { up: 160, v: 220, g: 900, k: 'glow' }); const soll = stufe() === 0 ? 2 : 3; if (e.n >= soll) { q.gone = 1; q.bk = 1e9; e.dead = 1; for (const r of G.P) if (r.on === q) { r.on = null; r.gr = false; r.vx *= .2; r.st = 0; } Sound.play('boom'); shake(12); burst(e.x, e.y + 10, 24, ['#ffe14a', '#fff', '#ff7a28'], { k: 'star', v: 380 }); for (let i = 0; i < 12; i++) part({ x: e.x + rand(-90, 90), y: e.y + 10, vx: rand(-220, 220), vy: rand(-360, -60), g: 1300, l: .9, r: rand(9, 17), k: 'lstein', w: rand(-9, 9) }); return; } pop(e.x, e.y - 150, soll - e.n > 1 ? 'Knack!' : 'Knack! Noch mal!', '#ffce5b', 36); } } e.vv[p.i + 4] = auf; if (!auf) { e.vv[p.i] = p.vy; e.vv[p.i + 8] = p.st; } }
      if (Math.random() < dt * 5) part({ x: e.x + rand(-80, 80), y: e.y + 4, vy: rand(-120, -60), l: 1, r: rand(5, 10), c: '#efe7ea', k: 'puff' });
    },
    d(c, e, t) { const n = e.n ? 1 : 0; glow(c, e.x, e.y + 20, 150 + 20 * Math.sin(t * 3), '#ff9a2a', .38 + n * .35); put(c, 'kruste', e.x + (e.w ? Math.sin(t * 60) * 3 : 0), e.y, n); }
  },
  // Platten brechen, sobald alle vorbei sind; ab Schwer auch, wenn man trödelt
  lavabruecke: {
    u(e, dt) {
      const da = G.P.filter(p => !p.bub && !p.ko), hin = da.length ? Math.min(...da.map(p => p.x)) : -1e9, frist = [9, 9, 1.35, 1.15][stufe()];
      for (const q of e.q) { if (q.weg) { q.bk = 1e9; continue; } if (da.some(p => p.on === q)) q.seit = (q.seit || 0) + dt; if (hin > q.x + q.w + 70 && hin < q.x + q.w + 2200 || q.seit > frist) { q.weg = 1; q.morsch = 1; q.br = .05; Sound.play('boom'); shake(6); for (let i = 0; i < 9; i++) part({ x: q.x + rand(0, q.w), y: q.y + 12, vx: rand(-120, 120), vy: rand(-320, -40), g: 1300, l: .9, r: rand(8, 16), k: 'lstein', w: rand(-9, 9) }); burst(q.x + q.w / 2, q.y + 40, 12, ['#ffd25e', '#ff7a28'], { up: 260, v: 260, g: 900, k: 'glow' }); } }
    }, d() { }
  }
});
HINTEN.lmuehle = HINTEN.fwand = HINTEN.aufwind = 1;
