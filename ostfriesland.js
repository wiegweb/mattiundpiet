// ============ Ostfriesland: Lämmchen, Klappbrücke, Schleuse und die Schafstampede am Leuchtturm ============
Object.assign(Bau.prototype, {
  // Das Lämmchen läuft voraus und macht es vor: unter der Wand durchkriechen, vor der Brücke warten, hinüberhüpfen
  laemmchen(dx, wege) { return this.ent('lamm', dx, undefined, { wege: wege.map(w => this.x + w), gross: 1, bw: 2600 }); },
  // Hochgeklappte Brücke über dem Kanal. Der gelbe Poller davor lässt sie herunter
  klappbruecke() {
    const w = 440, x = this.x, y = this.y; this.frei = [...(this.frei || []), [x - 420, x + w + 260]];
    const q = { x: x - 10, y, w: w + 20, kind: 'unsichtbar', gone: 1 }; this.plats.push(q);
    this.ent('klapp', w / 2, 0, { x0b: x, w, q, knopf: x - 82, a: 1, gross: 1, bw: w + 700 });
    return this.arc(30, 70, w - 60, 90, 5).gap(w);
  },
  // Schleusenkammer: Jeder Hüpfer auf den Poller im Kahn lässt einen Schwall Wasser herein, bis man oben ist
  schleuse(h = 300) {
    const w = 360, x = this.x, y = this.y; this.frei = [...(this.frei || []), [x - 420, x + w + 300]];
    const q = { x: x + 15, y: y - 4, w: w - 30, kind: 'unsichtbar', rot: { x: x + w / 2, y: y - 4, r: 0, a: 0 } }; this.plats.push(q);
    const o = { x0b: x, w, h, q, yb: y, gross: 1, bw: w + 700 }; this.ent('wehr', w / 2, 0, o).ent('schleuse', w / 2, 0, o);
    for (const [u, k] of [[80, 150], [280, 215], [80, 285], [280, 345], [180, 405]]) this.star(u, k);
    return this.gap(w).step(h);
  },
  // Schafstampede: graben = Stücke [Weite der Wiese, Weite des Grabens]; danach geht es den Deich hinauf bis vor den Leuchtturm
  stampede() {
    const s = stufe(), X = this.x, zahl = [7, 7, 6, 5][s], ab = [165, 180, 215, 245][s], G = [170, 190, 210, 225][s], zaun = []; this.frei = [...(this.frei || []), [X - 200, X + 3300]];
    this.ent('herde', 1500, undefined, { von: X + 480, zahl, ab, bq: [104, 96, 88, 80][s], zaun, gross: 1, bw: 7200 }); const e = this.ents.at(-1);
    const Z = dx => { this.d('fence', dx, 0); zaun.push(this.x + dx); }, hoch = (dx, n) => this.row(dx, 262, n, 62);
    // Windringe 7–9: über jedem Sprung der Herde einer, beim mittleren hilft ein Hüpfer
    this.ent('ring', 905, 300).ent('ring', 1345, 380).ent('ring', 1785, 300);
    this.d('ohof', 250, 0).d('oschilf', 610, 0).flat(820);
    this.arc(-20, 110, G + 40, 130, 4).gap(G); Z(330); this.ent('wisp', 470, undefined, { scheu: 1 }); hoch(140, 6); this.flat(870 - G);
    this.arc(-20, 110, G + 40, 130, 4).gap(G); this.d('oschilf', 60, 0); this.ent('wisp', 260, undefined, { scheu: 1 }); hoch(110, 5); Z(520); if (s > 1) this.ent('flitz', 760, 210); this.flat(770 - G);
    hoch(120, 5); this.hug(120, 60, 4, 150).slope(700, 230); e.bis = this.x + 330;
    this.d('oturm', 440, 0).row(120, 262, 6, 56);
    return this;
  },
});

// Von oben auf den Poller: federt ab und löst aus. e.kn merkt sich das Eindrücken fürs Bild
function pollerSprung(e, x, y, v, fn) {
  e.kn = lerp(e.kn || 0, 0, 1 - Math.exp(-7 * G.dtO)); const b = { x, y };
  bounceOn(b, 40, 92, v, p => { const neu = e.kn < .2; e.kn = 1; Sound.tone({ f: 200, f2: 110, t: .16, v: .16, type: 'square' }); if (neu) part({ x, y: y - 92, k: 'ring', r: 18, w: 8, l: .3, vy: -60, c: '#ffe14a' }); fn(p); });
}
function pollerBild(c, e, x, y, zeig, t) {
  const k = e.kn || 0; c.save(); c.translate(x, y); c.scale(1 + k * .12, 1 - k * .26); put(c, 'poller', 0, 4, 0); c.restore();
  if (zeig) { const Y = y - 146 + Math.sin(t * 5) * 8; toon(c, [[pl(x - 11, Y - 26, x + 11, Y - 26, x + 11, Y - 2, x + 25, Y - 2, x, Y + 24, x - 25, Y - 2, x - 11, Y - 2), '#ffe14a']], 4); }
}
const wachP = () => G.P.filter(p => !p.bub && !p.ko);

Object.assign(E, {
  lamm: {
    u(e, dt) {
      const L = G.L, p = wachP().reduce((a, q) => !a || q.x > a.x ? q : a, null); if (!p) return; e.i = e.i || 0; e.hu = Math.max(0, (e.hu || 0) - dt);
      const ziel = e.wege[e.i], br = L.ents.find(q => q.type === 'klapp'), zu = br && br.a > .05 && e.x < br.x0b && ziel > br.x0b;
      if (p.x > e.x - 330 && ziel !== undefined && e.x >= ziel - 4) { if (e.i < e.wege.length - 1) { e.i++; Sound.play('maeh', 620); } }
      let nx = e.x; const z = e.wege[e.i]; if (!zu && (e.i > 0 || p.x > e.x - 330) && e.x < z) nx = Math.min(z, e.x + 400 * dt); e.v = (nx - e.x) / dt; e.x = nx;
      const w = L.ents.find(q => q.type === 'sperre' && Math.abs(q.x - e.x) < q.hb + 60); e.tief = !!w; const g = L.gaps.find(q => e.x > q.x0 - 10 && e.x < q.x1 + 10); e.y = g ? g.y : L.ground(e.x, G.t);
      if (e.v < 1) { e.t = (e.t || 0) + dt; if (e.t > 1.5) { e.t = 0; e.hu = .45; if (Math.abs(p.x - e.x) < 500) Sound.play('maeh', 640); } }
      if (e.v > 1 && Math.random() < dt * 9) dust(e.x - 20, e.y, 1);
    },
    d(c, e, t) {
      const lauf = e.v > 1, h = e.tief ? 0 : lauf ? Math.abs(Math.sin(t * 11)) * 13 : Math.sin((e.hu || 0) / .45 * Math.PI) * 34; shadow(c, e.x, e.y - 2, 24);
      put(c, e.tief ? 'lammd' : 'lamm', e.x, e.y - h + 3, !e.tief && lauf ? Math.floor(t * 9) & 1 : e.tief ? 0 : 1);
    }
  },
  klapp: {
    u(e, dt) {
      G.dtO = dt; const s = stufe(), x = e.x0b, W = wachP(); e.auf = Math.max(0, (e.auf || 0) - dt);
      pollerSprung(e, e.knopf, e.y, 700, p => { if (!e.unten) { e.unten = 1; Sound.play('grind'); if (!e.je) { e.je = 1; addStars(p, 3); pop(e.knopf, e.y - 170, '+3', '#8ff0ff', 30); } } e.zeit = 0; });
      const drauf = W.some(p => p.x > x - 130 && p.x < x + e.w + 40) || G.L.ents.some(q => q.type === 'lamm' && q.x > x - 60 && q.x < x + e.w);
      if (e.unten && e.a > 0) { e.va = (e.va || 0) + 2.6 * dt; e.a -= e.va * dt; if (e.a <= 0) { if (e.va > .7) { shake(7); Sound.play('boom'); dust(x + e.w, e.y, 9); burst(x + e.w * .7, e.y + 16, 16, ['#fff', '#8fe6f5'], { up: 300, v: 200, g: 1000, k: 'spray' }); e.a = .05; e.va = -.34; } else { e.a = 0; e.va = 0; } } }
      // Ab Schwer klappt sie nach einer Weile wieder hoch, aber nie, solange jemand darauf steht
      if (e.unten && s > 1 && e.a === 0) { e.zeit = drauf ? Math.min(e.zeit || 0, [0, 0, 3, 2][s]) : (e.zeit || 0) + dt; if (e.zeit > [0, 0, 7, 5][s]) { e.unten = 0; e.va = 0; e.zeit = 0; Sound.play('grind'); } }
      if (!e.unten) e.a = Math.min(1, e.a + dt * .9);
      e.q.gone = e.a > .14 ? 1 : 0; e.q.bk = 9; e.q.br = 0;
      // Das hochgeklappte Blatt versperrt den Weg: niemand läuft hier ins Wasser
      if (e.a > .14) for (const p of W) if (p.x > x - 44 && p.x < x + 70 && p.y > e.y - 430) { p.x = x - 44; p.vx = Math.min(0, p.vx); p.dash = 0; }
      if (e.a > .9 && W.some(p => p.x > x - 200 && p.x < x)) { e.war = (e.war || 0) + dt; if (e.war > 1.6 && !e.sag) { e.sag = 1; UI.hint('Spring auf den gelben Poller!'); } }
    },
    d(c, e, t) {
      const x = e.x0b, y = e.y, s = 1.2, px = x + 14, dreh = -e.a * 1.32, P = [px + 38 * s, y - 254 * s], naht = e.a * 1.05;
      put(c, 'bkpier', x + e.w + 40, y + 94 * s, 0, s);
      const L = 340 * s, bx = px + Math.cos(dreh) * L + Math.sin(dreh) * 74, by = y + Math.sin(dreh) * L - Math.cos(dreh) * 74, ex = P[0] + Math.cos(-naht) * 325 * s, ey = P[1] + Math.sin(-naht) * 325 * s;
      for (const [q, w] of [[INK, 8], ['#8b93a8', 4]]) { c.setLineDash(q === INK ? [] : [9, 5]); ln(c, q, w, ex, ey, bx, by); } c.setLineDash([]);
      c.save(); c.translate(px - 4, y); c.rotate(dreh); put(c, 'bkblatt', 179 * s, -14 * s, 0, s); c.restore();
      const gx = P[0] - Math.cos(-naht) * 128 * s, gy = P[1] - Math.sin(-naht) * 128 * s; put(c, 'bkgew', gx, gy + 118 * s, 0, s);
      c.save(); c.translate(...P); c.rotate(-naht); put(c, 'bkbalken', 97 * s, 0, 0, s); c.restore();
      put(c, 'bkpost', px - 34 * s, y + 92 * s, 0, s);
      pollerBild(c, e, e.knopf, y, e.a > .5, t);
    }
  },
  wehr: { u() { }, d(c, e, t) {
    const s = 1.12, x = e.x, y = e.yb + 40; put(c, 'owehr', x, y, 0, s); const w = 275 * s, h = 205 * s, o = t * 240 % (160 * s);
    c.save(); c.beginPath(); c.rect(x - w / 2 + 6, y - 218 * s, w - 12, h); c.clip(); c.globalAlpha = .5; for (let i = -1; i < 3; i++) put(c, 'ofall', x, y - 218 * s + i * 160 * s + o, 0, s); c.restore();
  } },
  schleuse: {
    u(e, dt) {
      G.dtO = dt; const x = e.x0b, W = wachP(), q = e.q, g = e.g || (e.g = G.L.gaps.find(k => k.x0 === x)); e.lv = e.lv || 0; e.soll = e.soll || 0;
      const an = W.filter(p => p.on === q || (p.x > x && p.x < x + e.w && p.y < q.y + 20)), y = q.y;
      pollerSprung(e, e.x + 62, y, 600, p => { if (e.soll < e.h) { e.soll = Math.min(e.h, e.soll + e.h / 3); Sound.play('geyser'); shake(4); for (let i = 0; i < 18; i++) part({ x: e.x + rand(-140, 140), y: y + 20, vx: rand(-60, 60), vy: rand(-420, -120), g: 1000, l: .8, r: rand(4, 9), c: pick(['#fff', '#c9f5ff', '#8fe6f5']), k: 'spray' }); const n = Math.round(e.soll / e.h * 3); Sound.tone({ f: [330, 415, 554][n - 1], t: .3, v: .12, type: 'triangle' }); if (n === 3 && !e.je) { e.je = 1; addStars(p, 3); pop(p.x, p.y - 150, '+3', '#8ff0ff', 30); } } });
      // Wer nur dasteht, wird langsam mitgehoben. Ein leerer Kahn sinkt wieder und holt den Nächsten
      if (an.length) { e.leer = 0; e.da = (e.da || 0) + dt; if (e.da > 3.5) e.soll = Math.min(e.h, e.soll + 45 * dt); } else { e.leer = (e.leer || 0) + dt; e.da = 0; if (e.leer > 1.3) e.soll = 0; }
      e.lv += clamp(e.soll - e.lv, -170 * dt, 190 * dt); q.rot.y = e.yb - 4 - e.lv; e.steigt = e.soll > e.lv + 2;
      if (e.steigt && Math.random() < dt * 30) part({ x: e.x + rand(-150, 150), y: q.y + 24, vy: rand(-90, -20), l: .6, r: rand(4, 9), c: '#fff', k: 'spray', g: 200 });
      // Neben dem Kahn ins Wasser gefallen: gleich an der Oberfläche in die Blase, nicht erst am Grund
      if (e.lv > 30) for (const p of W) if (!p.on && p.x > x && p.x < x + e.w && p.y > q.y + 96) { const sp = g.sp; g.sp = 16 - e.lv; fellIn(p, g); g.sp = sp; }
    },
    d(c, e, t) {
      const x = e.x0b, q = e.q, X = e.x, w = e.w, top = q.y;
      const tor = sat(e.lv / 40); if (tor > 0) { c.save(); c.beginPath(); c.rect(x - 60, e.yb - 700, 120, 730); c.clip(); put(c, 'otor', x + 8, e.yb + 30 + (1 - tor) * 60 + Math.max(0, 560 - e.lv - 130), 0, 1); c.restore(); }
      put(c, 'prahm', X, top + 62, 0, 1.1);
      if (e.lv > 2) { c.save(); c.globalAlpha = .93; c.beginPath(); c.rect(x, top + 30, w, 900); c.clip(); drawGap(c, { x0: x, x1: x + w, yb: e.yb, sp: 26 - e.lv, kind: 'water' }, G.cam, VH, t); c.restore(); }
      welleVorn(c, X, top + 30, w / 2 - 4, t);
      put(c, 'kaimauer', x + w + 62, e.yb + 30, 0, (e.h + 30) / 228);
      pollerBild(c, e, X + 62, top, e.soll < e.h - 1, t);
    }
  },
  // Möwenschwarm: Wer mit dem Drachen mitten im Schwarm bleibt, sammelt eine Tonleiter aus Sternen
  schwarm: {
    hoehe(e, x) { const u = (x - e.x0) / e.w; return 400 + 210 * Math.sin(u * TAU * 1.25) * sat(u * 6); },
    u(e, dt) {
      const p = wachP()[0]; if (!p || p.mode !== 'kite') return; if (p.x < e.x0 - 1400) { e.n = 0; e.vx = 0; return; }
      e.vx = Math.max(e.vx || e.x0, Math.min(p.x + 150, e.x0 + e.w)); const u = (e.vx - e.x0) / e.w; e.weg = u >= 1 ? (e.weg || 0) + dt : 0;
      if (u <= .02 || u >= 1) { if (u >= 1 && !e.aus) { e.aus = 1; if ((e.n || 0) >= 9) { addStars(p, 5); pop(p.x, p.y - 170, 'Möwenfreund! +5', '#8ff0ff', 46); Sound.play('win'); } } return; }
      e.c = (e.c || 0) - dt; if (e.c > 0) return;
      const q = G.P.find(q => !q.bub && !q.ko && q.mode === 'kite' && Math.abs(q.y - 60 - (G.L.raw(e.vx) - E.schwarm.hoehe(e, q.x + 60))) < 118); if (!q) { e.c = .06; return; }
      e.c = .2; e.n = (e.n || 0) + 1; addStars(q, 1); const T = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24]; Sound.tone({ f: 392 * 2 ** (T[Math.min(e.n - 1, 14)] / 12), t: .22, v: .08, type: 'triangle' }); part({ x: q.x + 40, y: q.y - 80, vy: -90, l: .5, r: 8, c: '#ffe14a', k: 'star' });
    },
    d(c, e, t) {
      const X = e.vx || e.x0, ab = (e.weg || 0) * 420;
      for (const [i, [dx, dy]] of [[0, 0], [-88, -52], [-96, 48], [-190, -92], [-200, 88], [74, 34], [-150, 4]].entries()) {
        const x = X + dx + 100 + ab * .8, y = G.L.raw(X) - E.schwarm.hoehe(e, X + dx * .4) + dy + 8 * Math.sin(t * 3 + i) - ab, n = Math.floor(t * 9 + i * 1.7) % 6; if (e.weg > 2) continue;
        put(c, 'smoew', x, y, [0, 1, 2, 3, 2, 1][n], i % 3 === 2 ? .82 : 1);
      }
    }
  },
  // Die Herde: jedes Schaf trägt auf dem Rücken. Es passiert niemandem etwas, auch keinem Schaf
  herde: {
    start(e) {
      const L = G.L, H = L.ents; e.st = 'ruhe'; e.zt = 0; e.kette = 0;
      if (!e.s) e.s = Array.from({ length: e.zahl }, (_, i) => { const q = { kind: 'unsichtbar', w: e.bq, x: 0, y: 0, x0: 0, y0: 0, dx: 0, dy: 0, rot: { x: 0, y: 0, r: 0, a: 0 } }; L.plats.push(q); return { q, i }; });
      e.s.forEach((s, i) => { s.x = e.von + (i - (e.zahl - 1) / 2) * Math.min(e.ab, 116); s.v = 0; s.sq = 0; s.hat = 0; s.h = 0; s.hop = 0; s.halt = 0; });
      e.scheu = H.filter(q => q.type === 'wisp' && q.scheu);
      E.herde.setz(e);
    },
    setz(e) { for (const s of e.s) { s.q.rot.x = s.x; s.q.rot.y = E.herde.weg(e, s.x) - s.h - 66; } },
    // Bodenlinie mit Sprungbögen über Gräben und Zäune
    weg(e, x) {
      const L = G.L; let b = 0, g = L.raw(x); for (const k of L.gaps) if (x > k.x0 - 80 && x < k.x1 + 80) { const u = (x - k.x0 + 80) / (k.x1 - k.x0 + 160); b = Math.max(b, 116 * 4 * u * (1 - u)); if (g === Infinity) g = k.y; }
      for (const z of e.zaun) if (Math.abs(x - z) < 130) { const u = (x - z + 130) / 260; b = Math.max(b, 104 * 4 * u * (1 - u)); } return g - b;
    },
    u(e, dt) {
      if (!e.s) E.herde.start(e); const W = wachP(), L = G.L; if (!W.length) return; e.zt += dt; const vorn = Math.max(...W.map(p => p.x)), hint = Math.min(...W.map(p => p.x));
      if (e.st === 'ruhe') {
        for (const s of e.s) if (Math.random() < dt * .3) s.hop = .4;
        // Los geht es erst, wenn alle Kinder bei der Herde sind
        if ((vorn > e.von - 260 || W.some(p => e.s.some(s => s.q === p.on))) && vorn < e.von + 900 && (hint > e.von - 700 || e.zt > 6)) { e.st = 'ruf'; e.zt = 0; UI.hint(e.oft ? 'Und noch mal!' : 'Spring auf die Schafe!'); shake(6); [392, 330, 440].forEach((f, i) => setTimeout(() => G.st === 'play' && Sound.play('maeh', f), i * 190)); }
        if (vorn <= e.von - 700) e.zt = 0;
      } else if (e.st === 'ruf') {
        if (Math.random() < dt * 5) shake(3); for (const s of e.s) { if (s.hop <= 0 && Math.random() < dt * 3) s.hop = .4; if (Math.random() < dt * 5) dust(s.x - 30, L.ground(s.x, G.t), 1); }
        if (e.zt > [2.4, 2, 1.7, 1.5][stufe()]) { e.st = 'los'; e.zt = 0; Sound.play('maeh', 300); }
      } else if (e.st === 'los') {
        // Die Herde wartet auf den Letzten und lässt sich vom Ersten nicht abhängen
        const a = e.s[0].x, z = e.s.at(-1).x, V = [275, 295, 310, 325][stufe()], v = clamp(V - Math.max(0, a - 40 - hint) * .9 + Math.max(0, vorn - z) * 1.1, 90, 520) * sat(.3 + e.zt * .8); let alle = 1;
        for (const s of e.s) {
          const ziel = e.bis - (e.zahl - 1 - s.i) * 118; const nach = s.i ? e.s[s.i - 1].x + e.ab - s.x : 0, vor = s.i < e.zahl - 1 ? s.x + e.ab - e.s[s.i + 1].x : 0; s.v = lerp(s.v, clamp((ziel - s.x) * 3, 0, v * clamp(1 + (nach - vor) / 500, .7, 1.3)), 1 - Math.exp(-6 * dt)); if (ziel - s.x < 6) { s.v = 0; if (!s.halt) { s.halt = 1; s.sq = 1; dust(s.x + 30, L.ground(s.x, G.t), 5); Sound.play('maeh', 260 + s.i * 40); } } else alle = 0;
          const boden = L.raw(s.x); if (boden === Infinity || E.herde.weg(e, s.x) < boden - 8) s.v = Math.max(s.v, 240);      // im Sprung bleibt kein Schaf stehen
          s.x += s.v * dt;
          if (s.v > 120 && Math.random() < dt * 7) dust(s.x - 40, L.raw(s.x) === Infinity ? -9999 : L.ground(s.x, G.t), 1);
        }
        for (const w of e.scheu) if (!w.dead && w.x - z < 190 && w.x > z - 200) { w.dead = 1; aufloesen(w); part({ x: w.x, y: w.y - 30, vy: -95, l: 2.2, k: 'happy' }); pop(w.x, w.y - 110, 'Huch!', '#fff', 28); Sound.play('pop'); }
        if (Math.random() < dt * .9) Sound.play('maeh', rand(280, 460));
        if (alle) { e.st = 'da'; e.zt = 0; if (W.some(p => p.x > e.bis - 1700)) { [262, 330, 392, 523].forEach((f, i) => setTimeout(() => G.st === 'play' && Sound.play('maeh', f), 200 + i * 130)); burst(e.bis - 300, L.ground(e.bis - 300, G.t) - 190, 40, ['#ffe14a', '#fff', '#ff7d92', '#7fd7ff'], { k: 'star', v: 420 }); } }
      } else {
        for (const s of e.s) if (Math.random() < dt * .4) s.hop = .4;
        // Zurück an der Fahne: die Herde steht wieder auf der Wiese
        if (vorn < e.von - 400) { e.oft = 1; E.herde.start(e); return; }
      }
      if (e.st === 'los' && vorn < e.von - 400) { e.oft = 1; E.herde.start(e); return; }
      for (const s of e.s) {
        s.hop = Math.max(0, s.hop - dt); s.h = s.hop > 0 && s.v < 40 ? Math.sin(s.hop / .4 * Math.PI) * 16 : 0; s.sq = lerp(s.sq, 0, 1 - Math.exp(-5 * dt));
        const drauf = W.filter(p => p.on === s.q); if (!drauf.length) s.wer = null;
        else { const p = drauf[0]; if (!s.wer) { s.wer = p; s.sq = 1; if (e.st !== 'ruhe' && !s.hat) { s.hat = 1; e.kette++; addStars(p, 1); Sound.play('maeh', 300 * 2 ** ((e.kette - 1) * 2 / 12)); pop(s.x, s.q.y - 130, e.kette < e.zahl ? `${e.kette}×` : 'Alle!', '#ffe14a', 28 + e.kette * 2); if (e.kette === e.zahl) { addStars(p, 5); Sound.play('trick'); burst(s.x, s.q.y - 80, 30, ['#ffe14a', '#fff', '#ff7d92'], { k: 'star', v: 380 }); } } else Sound.play('maeh', rand(280, 420)); } }
      }
      E.herde.setz(e);
    },
    d(c, e, t) {
      if (!e.s) return; const cx = G.cam.x; for (const s of e.s) {
        const x = s.q.x + s.q.w / 2, y = s.q.y + 66; if (x < cx - 120 || x > cx + VW + 120) continue;
        const luft = E.herde.weg(e, x) < (G.L.raw(x) === Infinity ? 1e9 : G.L.raw(x)) - 12, lauf = s.v > 60; if (G.L.raw(x) !== Infinity) shadow(c, x, y - 2, 44);
        const k = s.sq * .3 * Math.abs(Math.cos(s.sq * 9)); c.save(); c.translate(x, y + 4); if (luft) c.rotate(clamp((E.herde.weg(e, x + 20) - E.herde.weg(e, x - 20)) / 60, -.28, .28)); c.scale(1 + k * .5, 1 - k);
        if (s.sq > .55 && s.wer) put(c, 'hplatt', 0, 0, 0, 1.2); else if (e.st === 'ruf') put(c, 'hstaun', Math.sin(t * 40 + s.i) * 1.5, 0); else if (lauf || luft) put(c, 'hschaf', 0, luft ? 0 : -Math.abs(Math.sin(t * 13 + s.i)) * 7, luft ? 3 : Math.floor(t * 12 + s.i * 1.7) % 4); else if (s.wer) put(c, 'hstaun', 0, 0); else put(c, 'schafl', 0, 0, 1);
        c.restore();
      }
    }
  }
});
HINTEN.wehr = 1;
