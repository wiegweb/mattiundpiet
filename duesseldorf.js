// ============ Düsseldorf: Wäscheleinen in der Altstadt, Radschläger, das Riesenrad der Rheinkirmes und der Skatepark ============
Object.assign(RAND, { rgondel: 12 }); PLWOGE.rgondel = 'holz';
const RAD = { r: 300, ab: 118, fuss: 21, n: 8 };      // Radius bis zum Bolzen der Gondel, tiefste Dachhöhe über dem Boden, Bolzen bis Dachkante, Zahl der Gondeln
const radWinkel = () => G.t * TAU / [22, 18, 15, 12.5][stufe()];      // im Uhrzeigersinn: links geht es hinauf
const WAESCHE = { leine: 1110, matt: 700 };           // Absprung von der Leine mit gehaltener Sprungtaste und ohne

Object.assign(Bau.prototype, {
  // Wäscheleine zwischen zwei Hausfassaden: federt, mit gehaltener Sprungtaste viel höher
  leine(dx, h, w = 270, v = 0) { this.row(dx - w * .3, h + 74, 3, w * .3); return this.ent('leine', dx, h, { w, v, gross: 1, bw: w }); },
  // Kinder schlagen Rad: draufspringen katapultiert hoch, Anlaufen reißt mit. a = Weg nach beiden Seiten
  radschlaeger(dx, a = 150, o = {}) { return this.ent('radler', dx, undefined, { a, v: 0, ph: 0, ...o }); },
  // Riesenrad auf der Rheinkirmes. dx = Nabe; darunter führt der Weg einfach hindurch
  riesenrad(dx) {
    const X = this.x + dx, Y = this.y - RAD.ab - RAD.r - RAD.fuss, w = [166, 152, 136, 124][stufe()];      // Y = Nabe
    this.ent('riesenrad', dx, 0, { nabe: Y, gross: 1, bw: 2 * RAD.r + 260 });
    for (let i = 0; i < RAD.n; i++) { const o = i * TAU / RAD.n; this.plats.push({ kind: 'rgondel', nr: i, w, x: X + Math.cos(o) * RAD.r - w / 2, y: Y + RAD.fuss + Math.sin(o) * RAD.r, rot: { x: X, y: Y + RAD.fuss, r: RAD.r, get a() { return radWinkel() + o - G.millA; } } }); }
    // Kassenhäuschen als Stufe zur ersten Gondel
    this.d('kkasse', dx - 402).plat(dx - 490, 158, 176, 'unsichtbar').row(dx - 450, 226, 2, 80);
    for (const g of [205, 230, 256, 282, 308, 334]) { const a = g * Math.PI / 180; this.star(dx + Math.cos(a) * RAD.r, RAD.ab + RAD.r - Math.sin(a) * RAD.r + 70); }
    return this.item(dx + 30, RAD.ab + 2 * RAD.r + 205);
  },
  // Wer hinter dem Riesenrad hoch genug ankommt, startet mit Schwung aufs Brett
  flugstart(dx) { return this.ent('flugstart', dx, 0, { hat: {}, gross: 1, bw: 500 }); },
  // Skaten: Kante einer Halfpipe, misst den Sprung
  hochflug(dx = 0) { return this.ent('hochflug', dx, undefined, { fl: {}, gross: 1, bw: 1500 }); },
  // Eine Folge von Stangen, die man ohne Boden dazwischen schaffen soll
  superlinie(teile, wert = 15) { const x0 = teile[0].x, q = teile.at(-1), x1 = q.x + q.w; this.ents.push({ type: 'superlinie', x: (x0 + x1) / 2, y: this.y, teile, wert, da: [], gross: 1, bw: x1 - x0 + 600 }); return this; }
});

// Höhe der Leine an der Stelle x; e.sq drückt sie dort ein, wo jemand gelandet ist
function leineY(e, x, t = G.t) {
  const u = clamp((x - e.x) / (e.w / 2), -1, 1), k = clamp((e.lx ?? e.x) - e.x, -e.w * .42, e.w * .42) / (e.w / 2), d = u < k ? (u + 1) / (k + 1) : (1 - u) / (1 - k);
  return e.y + 13 * (1 - u * u) + d * 44 * (e.sq || 0) * Math.cos((1 - (e.sq || 0)) * 13) + Math.sin(t * 1.6 + e.x0 + u * 2) * 1.6 * (1 - u * u);
}
const RADTIPS = [[-62, -58], [62, -58], [-61, 57], [61, 57]].map(([x, y]) => [Math.hypot(x, y), Math.atan2(y, x)]);      // Hände und Füße, von der Körpermitte aus
const radHoehe = a => Math.max(...RADTIPS.map(([r, w]) => r * Math.sin(w + a)));      // so hoch schwebt die Mitte, damit immer Hand oder Fuß den Boden berührt

Object.assign(E, {
  leine: {
    u(e, dt) {
      e.sq = Math.max(0, (e.sq || 0) - dt * 1.7); if (e.zu > 0) e.zu -= dt;
      for (const p of G.P) {
        // Auf Leicht und Mittel bremst der Flug über der nächsten Leine sanft ab, damit man sie auch mit gedrückter Taste trifft.
        if (stufe() < 2 && p.leine && p.leine !== e && G.t - p.lt < 1.8 && !p.gr && p.y < e.y && Math.abs(p.x - e.x) < e.w * .3) p.vx *= Math.exp(-9 * dt);
        if (p.bub || p.ko || p.vy <= 0 || Math.abs(p.x - e.x) > e.w / 2 + 12 || p.mode !== 'foot') continue; const y = e.y + 10; if (p.y < y - 4 || p.y > y + 36 || p.pad.d) continue;
        const h = p.pad.j; p.y = y; p.vy = -(h ? WAESCHE.leine : WAESCHE.matt) * (p.st ? 1.15 : 1); p.st = 0; p.gr = false; p.on = null; p.dj = true; p.cut = false; p.rot = p.rv = 0; p.sq = -.28; p.pad.jp = 9; e.sq = 1; e.lx = p.x;
        Sound.play('boing'); burst(p.x, p.y, h ? 9 : 4, ['#fff', '#ffe14a'], { k: 'star', v: 200 });
        if (p.leine !== e) { p.lk = p.leine && G.t - p.lt < 1.7 ? (p.lk || 0) + 1 : 0; if (p.lk) { addStars(p, 1); pop(p.x, p.y - 150, p.lk > 1 ? `${p.lk + 1} Leinen!` : '+1', '#ffe14a', 30); } p.leine = e; } p.lt = G.t;
      }
    },
    d(c, e, t) {
      const n = 22, a = e.x - e.w / 2, P = new Path2D(); for (let i = 0; i <= n; i++) { const x = a + i * e.w / n; i ? P.lineTo(x, leineY(e, x, t)) : P.moveTo(x, leineY(e, x, t)); }
      const k = e.w > 250 ? 4 : 3; for (let i = 0; i < k; i++) { const x = a + e.w * (i + .5) / k, s = (leineY(e, x + 8, t) - leineY(e, x - 8, t)) / 16; put(c, 'waesche', x, leineY(e, x, t) + 2, (i + e.v) % 4, .92, 1, Math.atan(s) * .6 + Math.sin(t * 2.1 + i * 1.7 + e.x0) * .05 + (e.sq || 0) * Math.sin(t * 15 + i) * .2); }
      c.lineCap = c.lineJoin = 'round'; for (const [f, w] of [[INK, 8], ['#f3e3bd', 4]]) { c.strokeStyle = f; c.lineWidth = w; c.stroke(P); }
      for (const x of [a, a + e.w]) toon(c, [[el(x, e.y, 10), '#7f8cad'], [el(x - 2, e.y - 2, 4.5), '#d5def0']], 3.4);
    }
  },
  radler: {
    u(e, dt) {
      const T = e.T || 4.4, s = Math.sin(TAU * (G.t / T + e.ph)), x = e.x0 + e.a * s; e.vx = (x - e.x) / Math.max(dt, .001); e.w = (e.w || 0) + (x - e.x) / 62; e.x = x; e.y = G.L.raw(e.x); e.sq = Math.max(0, (e.sq || 0) - dt * 3.4);
      bounceOn(e, 48, 108, 1190, p => { // gehaltene Sprungtaste: ganz hoch. Von Rad zu Rad ohne Boden zählt als Kette
        if (!p.pad.j) p.vy = -960; p.pad.jp = 9; p.rot = p.rv = 0;
        if (p.rad !== e) { p.rk = G.t - (p.rt ?? -9) < 1.9 ? (p.rk || 0) + 1 : 0; if (p.rk) { const n = Math.min(8, p.rk * 2); addStars(p, n); pop(e.x, e.y - 190, '+' + n, '#ffe14a', 34); } p.rad = e; } p.rt = G.t;
      });
      for (const p of G.P) {
        if (p.bub || p.ko || p.mode !== 'foot') continue; if (p.gr) p.rad = null;
        if (p.gr && !p.on && Math.abs(p.x - e.x) < 46 && Math.abs(p.y - e.y) < 30 && !(p.rmit > G.t) && Math.abs(p.vx) > 120 && p.dash <= 0) { p.rmit = G.t + 1.2; p.vx = p.f * 560; p.vy = -470; p.gr = false; p.cut = false; p.dj = true; p.schwung = 1; p.rot = 0; p.rv = TAU / .42 * p.f; e.sq = .6; Sound.play('salto'); burst(p.x, p.y - 50, 8, ['#fff', '#ffe14a'], { k: 'star', v: 220 }); }
      }
    },
    d(c, e) { shadow(c, e.x, e.y - 2, 40); const q = e.sq || 0, y = e.y - radHoehe(e.w || 0); c.save(); c.translate(e.x, y); c.scale(1 + q * .1, 1 - q * .16); put(c, 'radschl', 0, 0, e.v, 1, 1, e.w || 0); c.restore(); }
  },
  riesenrad: {
    u(e) { // Lichter funkeln, wenn jemand mitfährt
      for (const p of G.P) if (p.on?.kind === 'rgondel') { if (!e.hin) { e.hin = 1; Sound.play('trick'); } if (!e.oben && p.y < e.nabe - RAD.r + 60) { e.oben = 1; Sound.play('check'); burst(p.x, p.y - 60, 26, BUNT, { k: 'star', v: 420 }); } }
    },
    d(c, e, t) {
      e.bild ||= radBild(); const b = e.bild; glow(c, e.x, e.nabe, 330, '#ffe9a0', .22 + .06 * Math.sin(t * 2.6));
      c.save(); c.translate(e.x, e.nabe); c.rotate(radWinkel()); c.drawImage(b, -b.width / 2 / b.q, -b.height / 2 / b.q, b.width / b.q, b.height / b.q); c.restore();
      put(c, 'kbock', e.x, e.nabe); put(c, 'knabe', e.x, e.nabe, 0, .82, 1, Math.sin(t * .8) * .12);
    }
  },
  flugstart: {
    u(e) { for (const p of G.P) if (!e.hat[p.i] && p.x > e.x && p.x < e.x + 220 && p.mode === 'skate' && !p.bub) { e.hat[p.i] = 1; const h = G.L.raw(p.x) - p.y; if (h > 170) { const n = h > 420 ? 8 : 5; p.boost = .7; p.vx = Math.max(p.vx, 740); addStars(p, n); Sound.play('trick'); pop(p.x + 60, p.y - 120, `Flugstart! +${n}`, '#8ff0ff', 44); burst(p.x, p.y - 40, 22, BUNT, { k: 'star', v: 420 }); } } }, d() { }
  },
  hochflug: {
    u(e) {
      for (const p of G.P) {
        const f = e.fl[p.i]; if (p.bub || p.ko || p.hurt > 0) { e.fl[p.i] = 0; continue; }
        if (!f) { if (!p.gr && !p.on && Math.abs(p.x - e.x) < 90) e.fl[p.i] = { y: p.y }; continue; }
        if (!p.gr) { f.y = Math.min(f.y, p.y); continue; }
        const h = e.y - f.y; e.fl[p.i] = 0; if (h < 190) continue; const n = h > 290 ? 6 : 3; addStars(p, n); Sound.play('trick'); pop(p.x + 40, p.y - 190, n > 3 ? `Riesenflug! +${n}` : `Hoch! +${n}`, '#8ff0ff', n > 3 ? 44 : 36);
      }
    }, d() { }
  },
  superlinie: {
    u(e) {
      if (e.fertig) return; for (const p of G.P) {
        if (p.gr && !p.on && e.da.length && p.i === e.wer) { e.da = []; continue; } const i = e.teile.indexOf(p.on); if (i < 0 || e.da.includes(i)) continue; if (!e.da.length) e.wer = p.i; else if (e.wer !== p.i) continue;
        e.da.push(i); if (e.da.length < 2) continue; if (e.da.length < e.teile.length) { pop(p.x + 60, p.y - 150, `${e.da.length} / ${e.teile.length}`, '#ffe14a', 38); Sound.tone({ f: 520 + 130 * e.da.length, f2: 700 + 130 * e.da.length, t: .16, v: .08, type: 'triangle' }); continue; }
        e.fertig = 1; addStars(p, e.wert); Sound.play('check'); shake(5); pop(p.x + 80, p.y - 170, `Superlinie! +${e.wert}`, '#ffe14a', 54); burst(p.x, p.y - 60, 34, BUNT, { k: 'star', v: 460, l: 1.2 });
      }
    }, d() { }
  }
});
HINTEN.leine = HINTEN.riesenrad = 1;

// Ring und Speichen einmal vorzeichnen: der gerade Gitterträger wird Streifen für Streifen um das Rad gelegt
function radBild() {
  const q = 1.3, R = RAD.r, B = 2 * R + 90, cv = mk(B * q, B * q), k = cv.getContext('2d'); cv.q = q; k.scale(q, q); k.translate(B / 2, B / 2);
  const { s, p } = prop('kspeiche'), sp = IMG[s[0]]; for (let i = 0; i < RAD.n; i++) { k.save(); k.rotate(i * TAU / RAD.n); k.drawImage(sp, s[1], s[2], s[3], s[4], 6, -p.h / 2, R + 8, p.h); k.restore(); }
  const u = prop('kring'), v = u.s, im = IMG[v[0]], L = TAU * R / 8, n = Math.ceil(L); for (const [r, h] of [[R, u.p.h], [R * .52, u.p.h * .7]]) for (let j = 0; j < 8; j++) for (let i = 0; i < n; i++) { k.save(); k.rotate((j + i / n) * TAU / 8); k.translate(0, -r); k.drawImage(im, v[1] + 3 + (v[3] - 6) * i / n, v[2], (v[3] - 6) / n, v[4], -.2, -h / 2, L * (r + h / 2) / R / n + 1, h); k.restore(); }
  return cv;
}
function gondelBild(c, p, t) {
  const m = p.x + p.w / 2, a = clamp((p.dx || 0) * -.012, -.06, .06) + Math.sin(t * 1.7 + p.nr) * .02, auf = G.P.some(q => q.on === p) ? 2 : 0;
  c.save(); c.translate(m, p.y - RAD.fuss); c.rotate(a); c.translate(0, RAD.fuss + auf); c.scale(p.w / 150, 1); put(c, 'kgondel', 0, 0, p.nr & 1); c.restore();
}
