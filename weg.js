// ============ Hohe Wege: Aufzüge, Schwingseile, Klippen; dazu der Strand am Ende der Atlantikküste und das Jetski ============
Object.assign(Bau.prototype, {
  // Später eingefügtes Stück: die festen Fahnen aus levels.js dahinter rücken von selbst mit
  kuerzer(w) { this.ein.push([this.x - this.einSumme, -w]); this.einSumme -= w; return this; },      // hier fehlt gegenüber dem ursprünglichen Plan ein Stück: Fahnen rücken nach
  neu(f) { const a = this.x; f(this); this.ein.push([a - this.einSumme, this.x - a]); this.einSumme += this.x - a; return this; },
  fahne(dx, immer = 0) { this.fah.push([this.x + dx, immer]); return this; },      // immer: auch in der schwersten Stufe
  // Festes Widerlager für beide Seile des Aufzugs, unabhängig von seiner Hubhöhe.
  hebe(dx, h0, h1, T = 5.4, ph = -.25) {
    this.mov(dx, h0, 200, 'hebe', 0, h1 - h0, T, ph);
    const p = this.plats.at(-1), h = h1 + 205;
    p.halt = { x: p.x + 100, y: this.y - h, h, f: 1, lift: true };
    if (this.id === 'atl' || this.id === 'lan') p.halt.pinie = { f: 1, h };
    return this;
  },
  // Eine Palme bringt den Ast schon als Teil der Kulisse mit.
  schwing(dx, h, r = 240, o = {}) {
    this.schaukel(dx, h + r, r, { a: .6, T: takt(3.3), w: 110, ...o });
    const p = this.plats.at(-1);
    p.kind = 'teller';
    if (!o.frei) {
      const f = o.ph ? -1 : 1;
      p.halt = { x: p.pend.x, y: p.pend.y, h: h + r, f };
      if (this.id === 'atl') p.pend.pinie = p.halt.pinie = { f, h: h + r };
    }
    return this;
  },
  // Wahlweg nach oben über ebenem Boden: Aufzug, Schwingseil, fahrende Plattform, Schwingseil, Stufen hinunter. F feste, M fahrende Plattform [Art, Breite]
  hochweg([f, w], [m, mw], o = {}) {
    let x = 300; const q = 240 * Math.sin(.6) + 55, fest = h => { this.plat(x, h, w, f).row(x + 30, h + 62, 3, (w - 60) / 2); x += w; }, seil = (h, ph) => { x += 42 + q; this.schwing(x, h, 240, { ph }).arc(x - 130, h + 90, 260, -40, 5); x += q + 42; };
    this.hebe(60, 12, 362); fest(370); x -= 26; seil(385, 0); fest(395); x += 45; this.mov(x + 105, 440, mw, m, 105, 0, 4.4).arc(x + 20, 520, 170 + mw, 50, 5); x += 210 + mw + 45; fest(470); if (o.schatz) this.item(x - w / 2, 560); seil(440, .5); fest(400);
    for (const h of [280, 150]) { x += 55; this.plat(x, h, w, f).row(x + 40, h + 62, 2, w - 80); x += w; } this.hw = x; return this; },
  // Klippe: nur der Aufzug führt hinauf, oben geht es über einen tiefen Graben, danach wieder hinunter
  klippe([m, mw], o = {}) {
    const up = o.up || 430, q = 240 * Math.sin(.6) + 55, G = Math.ceil((42 + q) * 4 + 90 + 210 + mw) - 82; this.hebe(270, 12, up + 4).arc(300, 200, 140, 160, 4).flat(530).step(up).ent(o.wer || 'wisp', 330).row(80, 60, 5).flat(560);
    let x = 0; const seil = ph => { x += (x ? 42 : 20) + q; this.schwing(x, 20, 240, { ph, frei: o.palme }).arc(x - 130, 110, 260, -40, 5); x += q + 42; }; if (o.palme) this.d('spalme', 20 + q - 350, 0, { fy: this.y - 20 - 240 + 390 }); seil(0); x += 3; this.mov(x + 105, 60, mw, m, 105, 0, 4.4).arc(x + 20, 140, 170 + mw, 60, 5); x += 210 + mw + 45; seil(.5); if (o.palme) this.d('spalme', x + 118, 0, { f: -1, fy: this.y - 20 - 240 + 390 });
    return this.gap(G, o.graben || 'void').row(60, 60, 6).ent(o.wer2 || 'knuff', 430).flat(700).slope(800, -up); },
  // Zwei Surfbrett-Schaukeln hintereinander über einer sehr breiten Lücke: von der einen auf die andere springen
  doppelschaukel(o = {}) {
    const w = 1290, s = w / 2 + 78, n = 5, q = 2 * s / (n * 264), fy = this.y + 3; for (let i = 0; i < n; i++) this.d('sbalken', w / 2 - s + i * 264 * q, 0, { s: q, fy: fy - 389 }); this.d('sbl', w / 2 - s, 0, { fy }).d('sbr', w / 2 + s, 0, { fy });
    for (const [x, ph] of [[320, 0], [970, .5]]) this.schaukel(x, 386, 312, { a: .8, T: takt(3.7), w: 150, ph, ...o }).arc(x - 180, 150, 360, -50, 6); return this.gap(w); },
  liegpalme(dx) { this.d('liegpalme', dx, 0, { fy: this.y + 6 }); const X = this.x + dx, Y = this.y + 6; for (const [x, w, h, sl] of [[-10, 90, 24, -.5], [80, 150, 65, -.08], [230, 230, 77, -.05], [460, 90, 92, -.42], [505, 130, 252, 0]]) this.plats.push({ x: X + x, w, y: Y - h, sl, kind: 'unsichtbar' }); return this; }
});
// Lastenkran am Rhein, Balken im Wald und ein Ausleger an der Burg.
function tragwerk(c, e) {
  if (e.pinie) return windpinie(c, e);
  const burg = G.id === 'boss', stahl = G.id === 'dus', bambus = G.id === 'tha';
  const [rand, mitte, licht] = burg ? ['#423363','#725590','#ba9ace'] : stahl ?
    ['#41496b','#677fa0','#b3ccdf'] : bambus ? ['#795321','#c79731','#ffdf77'] :
    ['#603422','#af6333','#ecae62'];
  const X = e.lift ? -144 : -183, w = e.lift ? 122 : 36;
  c.save(); c.translate(e.x, e.y); c.scale(e.f, 1);
  function balken(x, y, x1, y1, b) {
    ln(c, INK,b+6,x,y,x1,y1); ln(c,rand,b,x,y,x1,y1);
    ln(c,mitte,b*.76,x-1,y-2,x1-1,y1-2); ln(c,licht,b*.16,x-4,y-5,x1-4,y1-5);
  }
  balken(X, 150, e.lift ? -32 : -47, -11, 14);
  balken(X, e.h + 6, X, -41, 28);
  if (burg) {
    toon(c, [[pl(X-28,-40,X,-106,X+28,-40),'#633c92'],[pl(X-25,-43,X,-98,X-8,-43),'#bb84df']],4);
    toon(c, [[el(X,-105,8),'#ffce60']],3);
  }
  balken(X-21, -13, w, -13, 26);
  for (const [x,y] of [[X,-13],[X,150],[e.lift?-32:-47,-13]]) {
    if (stahl || burg) toon(c, [[el(x,y,7),'#f4b948'],[el(x-1,y-2,3),'#fff2b0']], 2.8);
    else for (let i=-1;i<=1;i++) ln(c,'#f8d078',4,x-12,y+6*i+3,x+12,y+6*i-3);
  }
  for(const y of [e.h-16,e.h-30]) toon(c,[[rr(X-18,y,36,9,3),rand]],2);
  if (!e.lift) {
    toon(c,[[rr(-10,-24,20,29,6),rand],[el(0,-12,6),'#ffcf55']],3);
    c.strokeStyle=INK;c.lineWidth=8;c.stroke(el(0,4,8,9));
    c.strokeStyle='#edb24d';c.lineWidth=3.5;c.stroke(el(0,4,8,9));
  }
  c.restore();
}
function hebeBild(c, p) {
  const x = p.x + 100, o = p.halt.y;
  put(c, 'hebk', x, o + 22);
  c.save(); c.beginPath(); c.rect(p.x - 20, o + 21, 240, p.y - o - 37); c.clip();
  const h = prop('hebs').p.h - 1.6;
  for (let y = p.y - 22; y > o; y -= h) put(c, 'hebs', x, y - h);
  c.restore(); put(c, 'hebe', x, p.y);
}

function tellerBild(c, p) {
  const e = p.pend, x = p.x + p.w/2;
  const a = Math.atan2(x - e.x, p.y - e.y);
  // Den Sitz um sein Seilloch drehen. Der Knoten unter dem Brett gehört zum Bild.
  c.save(); c.translate(x, p.y); c.rotate(-a*.14);
  put(c, 'teller', 0, 0, 0, 1, p.w / p.bildW);
  c.restore();

  // Das letzte Stück Seil und die Wicklungen laufen in Seilrichtung direkt in die Bohrung.
  c.save(); c.translate(e.x, e.y); c.rotate(-a);
  c.save(); c.beginPath(); c.rect(-14, 0, 28, e.r - 10); c.clip();
  for(let y=e.r-165; y>-161; y-=158) put(c,'tseil',0,y);
  c.restore();
  c.translate(0,e.r);
  // Die Befestigung bleibt auch bei maximalem Ausschlag über dem kurzen Seilstummel.
  c.rotate(a*.55);
  const bund = pa('M-7 -26 Q1 -30 8 -25 Q13 -20 9 -15 Q11 -8 5 -5 Q-2 -2 -8 -7 Q-13 -10 -10 -16 Q-13 -21 -7 -26Z');
  toon(c, [[bund, '#a35119']], 2.6);
  for (const y of [-23,-17,-11]) {
    const wicklung=pa(`M-8 ${y+2} Q-2 ${y-1} 7 ${y-2}`);
    c.strokeStyle='#ffae19';c.lineWidth=5;c.stroke(wicklung);
    c.strokeStyle='#ffeb80';c.lineWidth=2;c.stroke(wicklung);
  }
  c.restore();
}
// Holzsteg, der auf dem Sand liegt und dem Boden folgt (dx0, dx1: von bis)
Bau.prototype.sandsteg = function (von, bis) { return this.ent('sandsteg', (von + bis) / 2, undefined, { a: this.x + von, z: this.x + bis, gross: 1, bw: bis - von }); };
// Oberkante der gespannten Stoffe relativ zum Boden, Mitte und Abfall zum Rand.
const STRANDDACH = {
  sch: { r: 82, h: 187, ab: 35 }, smuschel: { r: 80, h: 114, ab: 54 },
  ssegel: { r: 99, h: 134, ab: -14 }, swind: { r: 89, h: 90, ab: -5 }
};
Bau.prototype.stranddach = function (x, n, v = 0) {
  const dach = STRANDDACH[n], h = dach.h + (n === 'sch' && v === 3 ? 5 : 0);
  return this.ent('stranddach', x, undefined, { n, v, h }).star(x, h + 62);
};
Object.assign(E, {
  stranddach: {
    u(e, dt) {
      e.sq = Math.max(0, (e.sq || 0) - dt * 3);
      const { r, ab } = STRANDDACH[e.n];
      // Bei Lauftempo 345 trägt der Schwung rund 350 Einheiten. Auch mit Turbo-Kostüm das nächste Dach treffen.
      bounceOn(e, r, p => e.h - ab * Math.min(1, ((p.x - e.x) / r) ** 2), 1215, p => {
        // Am vorderen Rand etwas mehr Schwung geben, am hinteren abfangen.
        const versatz = (e.x - p.x) * (p.pad.r - p.pad.l);
        p.vy = (p.vy - versatz * 1.6) / flott(p);
      });
    },
    d(c, e) {
      const feder = e.sq ? Math.sin((1 - e.sq) * TAU) * e.sq : 0;
      c.save(); c.translate(e.x, e.y); c.scale(1 + feder * .12, 1 - feder * .23);
      put(c, e.n, 0, 10, e.v); c.restore();
    }
  },
  jetstart: {
    u() {},
    d(c, e) {
      if (G.P.some(p => p.x >= e.x && p.mode === 'surf')) return;
      const s = SIZE[G.P[0].who];
      put(c, 'jetski', e.x + 4 * s, e.y + 14 * s, 0, 1.05 * s);
    }
  },
  sandsteg: { u() { }, d(c, e) { const n = Math.round((e.z - e.a) / 236), w = (e.z - e.a) / n; for (let i = 0; i < n; i++) { const x0 = e.a + i * w, x1 = x0 + w; if (x1 < G.cam.x - 60 || x0 > G.cam.x + VW + 60) continue; const y0 = G.L.raw(x0), y1 = G.L.raw(x1), l = Math.hypot(w, y1 - y0), s = l / 322, a = Math.atan2(y1 - y0, w), t = 86 * s * .47; put(c, 'seilsteg', (x0 + x1) / 2 - Math.sin(a) * t, G.L.raw((x0 + x1) / 2) + Math.cos(a) * t - 3, 0, s, 1, a); } } },
  // Verkäufer mit Bauchladen: dreimal draufspringen, dann fliegt ein Herz heraus
  chichi: {
    u(e, dt) {
      e.sq = Math.max(0, (e.sq || 0) - dt); e.f = e.f || -1; e.n = e.n || 0; const p = G.P[0], nah = Math.abs(p.x - e.x); if (nah < 620 && !(e.ruf > G.t)) { e.ruf = G.t + 5; pop(e.x, e.y - 215, 'Chichis!', '#fff', 32); }
      e.steht = nah < 190; if (!e.sq && !e.steht) { e.x += e.f * 46 * dt; e.gang = (e.gang || 0) + dt; if (Math.abs(e.x - e.x0) > 80) e.f = e.x > e.x0 ? -1 : 1; e.y = G.L.ground(e.x, G.t); }
      bounceOn(e, 46, 150, 1000, q => { e.sq = .42; e.n++; Sound.play('boing'); burst(e.x, e.y - 90, 8, ['#e9a24a', '#ffd07a'], { v: 240, up: 160 }); if (e.n === 3) G.L.ents.push({ type: 'fund', was: 'herz', p: q, fahrt: false, x: e.x, y: e.y - 120, x0: e.x, y0: e.y, vx: 130, vy: -560, spur: 0, vor: .27, t: 0 }); });
    },
    d(c, e) { shadow(c, e.x, e.y - 2, 44); put(c, 'chichi', e.x, e.y + 4, e.sq ? 3 : e.steht || !e.gang ? 0 : 1 + (Math.floor(e.gang * 5) & 1), 1, e.f < 0 ? 1 : -1); }
  },
  // Anne und Martin vor ihrem Wagen: beim Vorbeilaufen fliegen Herzen
  paar: {
    u(e) {
      if (e.gr || !G.P.some(p => p.x > e.x - 185)) return;
      e.gr = 1; Sound.play('heart');
      burst(e.x - 55, e.y - 308, 12, ['#ff7d92', '#ffe14a', '#fff'], { k: 'star', v: 190 });
    },
    d(c, e) {
      // Der Wagen und die beiden sind ein gemeinsames Bild. Das Heck bleibt vor dem Mast.
      shadow(c, e.x - 114, e.y - 2, 274);
      put(c, 'paar', e.x - 114, e.y + 6, 0, .986);
    }
  }
});
HINTEN.paar = HINTEN.chichi = HINTEN.stranddach = HINTEN.jetstart = 1;
// Jetski statt Surfbrett (Zone mit jet: 1)
function jetBild(c, o, h) {
  c.rotate((o.tilt || 0) * .9); if (o.an === 'salto') { c.translate(0, -60); c.rotate(o.rot); c.translate(0, 60); } const v = (o.cvy || 0) * 900, n = o.lu ? v < -120 ? 1 : v > 160 ? 2 : 0 : 0, bat = Save.d.hat[o.who] === 'batman';
  if (o.gr) put(c, 'jspray', -74, 14, Math.floor(o.t * 9) % 3, .8); put(c, 'jetski', 4, 14, n, 1.05); mitfahrer(c, o); drawHero(c, o.who, { ...h, an: o.an === 'hurt' ? 'hurt' : 'ride', tilt: 0, rot: 0, x: -12 - (bat ? 10 : 0), y: -40 + (bat ? 27 : 0), sx: 1, sy: 1 });
}
