// ============ Dino und Feuerwehrmann: Brüller, Schwanzschlag, Dickhaut, Wasserstrahl, Wasserdüse ============
// Die Krafttaste zweimal schnell löst Nacht.schritt aus (nacht.js), alles Weitere steht hier.
const DINO = { matti: ['#57b956', '#ff8a1e'], piet: ['#ee8238', '#20c8e0'] }, HINDERNIS = ['cone', 'barrier', 'cactus', 'lavastein', 'sbrett'], WASSER = ['#fff', '#8fe6ff', '#38b6f0'];
const Dino = {
  WEIT: 430,
  bruell(p) { p.dash = p.nach = 0; p.thr = 0; p.bru = .001; p.brd = 0; Sound.hiss({ f: 300, f2: 700, t: .14, v: .1 }); },
  schritt(p, dt) {
    const pad = p.pad; p.swc = Math.max(0, (p.swc || 0) - dt);
    if (p.bru) {
      p.bru += dt; if (p.bru >= .14 && !p.brd) { // erst Luft holen, dann brüllen
        p.brd = 1; shake(13); Sound.tone({ f: 190, f2: 70, t: .6, v: .3, type: 'sawtooth', lp: 900 }); Sound.tone({ f: 97, f2: 48, t: .65, v: .25, type: 'square', lp: 500 }); Sound.hiss({ f: 700, f2: 160, t: .55, v: .3 });
        for (const e of G.act) { if (e.dead || e.frei > 0 || Math.abs(e.x - p.x) > this.WEIT || Math.abs(e.y - p.y) > 270) continue; if (STAMPFBAR.includes(e.type)) treffer(e, p, 9); else if (e.type === 'crate' && Math.abs(e.x - p.x) < 170) breakCrate(e, p); }
      }
      if (p.hurt > 0 || p.bru > (Math.abs(p.vx) > 170 ? .5 : .8)) p.bru = 0;
    }
    if (pad.d && !p.dlk && (p.gr || p.on) && !p.swz && !p.bru && p.swc <= 0 && p.hurt <= 0 && kann(p, 'schwanz')) { p.swz = .001; p.swt = new Set(); Sound.hiss({ f: 500, f2: 1900, t: .22, v: .22 }); } p.dlk = pad.d;
    if (p.swz) {
      p.swz += dt; if (p.swz > .07 && p.swz < .36) for (const e of G.act) { // rundum, beide Seiten
        if (e.dead || e.frei > 0 || p.swt.has(e)) continue; const dx = Math.abs(e.x - p.x), dy = Math.abs(e.y - p.y); if (dx > 165 || dy > 125) continue;
        if (STAMPFBAR.includes(e.type)) { p.swt.add(e); treffer(e, p, 9); } else if (dx < 130 && e.type === 'crate') { p.swt.add(e); breakCrate(e, p); } else if (dx < 130 && HINDERNIS.includes(e.type)) { e.dead = 1; Sound.play('crate'); burst(e.x, e.y - 30, 12, ['#fff', '#ffb01f'], { v: 320, up: 150 }); addStars(p, 1); }
      }
      if (p.swz > .42 || p.hurt > 0 || !p.gr && !p.on) { p.swz = 0; p.swc = .35; }
    }
  },
  haut(p) { // Dickhaut: der erste Treffer prallt ab, nach einer Fahne wieder frisch
    if (p.hautweg || !kraft(p.who, 'haut')) return false; p.hautweg = 1; p.inv = 1.3; Sound.play('stomp'); shake(5); burst(p.x, p.y - 60, 16, [...DINO[p.who], '#fff'], { k: 'star', v: 320 }); pop(p.x, p.y - 160, 'Dickhaut!', '#b8f07a', 34); return true;
  },
  wellen(c, o) { // Schallwellen aus dem Maul, vorn stark, hinten schwächer
    const u = sat((o.bt - .14) / .5); if (u <= 0 || u >= 1) return; c.save(); c.lineCap = 'round';
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const v = u * 1.35 - i * .17; if (v <= 0 || v >= 1) continue; const r = 50 + v * (s > 0 ? 270 : 190), f = s * (o.f || 1), m = s > 0 ? 1 : .6; c.globalAlpha = (1 - v) * m; for (const [w, k] of [[13, INK], [7.5, i ? '#ffe14a' : '#fff']]) { c.strokeStyle = k; c.lineWidth = w * m; c.beginPath(); c.arc(12 * f, -84, r, f > 0 ? -.52 : Math.PI - .52, f > 0 ? .52 : Math.PI + .52); c.stroke(); } }
    c.restore();
  }
};
const Feuer = {
  WEIT: 470, TANK: 1.15, HOCH: 72,      // Reichweite, Sekunden in der Luft je Sprung, Höhe der Düse
  strahl(p) { p.dash = p.nach = 0; p.thr = 0; p.wsr = .001; p.wtr = new Map(); p.kuehl = 0; Sound.hiss({ f: 1500, f2: 900, t: .95, v: .3 }); },
  laenge: t => 470 * sat(t / .16),
  schritt(p, dt) {
    if (p.gr || p.on) p.tank = 0; p.dus = Math.max(0, (p.dus || 0) - dt); if (!p.wsr) return;
    p.wsr += dt; const w = this.laenge(p.wsr), z = SIZE[p.who], y = p.y - this.HOCH * z, x0 = p.x + p.f * 40;
    for (const e of G.act) {
      const dx = (e.x - p.x) * p.f; if (e.dead || dx < -10 || dx > w + 30) continue; const my = e.type === 'fire' ? e.y : MITTE(e); if (Math.abs(my - y) > 88) continue;
      if (e.type === 'fire') { if (e.a >= 0) { e.dead = 1; this.dampf(e.x, e.y); addStars(p, 1); } continue; }
      if (!STAMPFBAR.includes(e.type) || e.frei > 0 || p.wtr.get(e) === 9) continue;
      const n = (p.wtr.get(e) || 0) + dt; e.x += p.f * 300 * dt; p.wtr.set(e, n); if (Math.random() < .5) part({ x: e.x - p.f * 26, y: y + rand(-24, 24), vx: rand(-160, 60) * p.f, vy: rand(-260, -40), g: 900, l: .4, r: rand(3, 7), c: pick(WASSER), k: 'spray' });
      if (n > .2) { p.wtr.set(e, 9); treffer(e, p, 9); }
    }
    if (p.wsr > .22 && !p.kuehl) { p.kuehl = 1; this.kuehlen(p); }
    if (Math.random() < .9) part({ x: x0 + p.f * w * rand(.75, 1), y: y + 20 + rand(-12, 26), vx: p.f * rand(-40, 160), vy: rand(-220, 30), g: 1000, l: .45, r: rand(3, 8), c: pick(WASSER), k: 'spray' });
    if (p.wsr > .85 || p.hurt > 0 || p.duck) { p.wsr = 0; p.wtr = null; }
  },
  dampf(x, y) { Sound.hiss({ f: 3200, f2: 1200, t: .4, v: .2 }); for (let i = 0; i < 12; i++) part({ x: x + rand(-18, 18), y: y + rand(-14, 14), vx: rand(-60, 60), vy: rand(-190, -60), l: rand(.5, .9), r: rand(9, 18), c: pick(['#fff', '#eef4fa', '#dfe8f2']), k: 'puff' }); },
  // Lava vor den Füßen erstarrt für ein paar Sekunden zu Trittsteinen
  kuehlen(p) {
    const L = G.L, a = p.f > 0 ? p.x : p.x - this.WEIT, b = a + this.WEIT; let n = 0;
    for (const g of L.gaps) { if (g.kind !== 'lava' || g.x1 < a || g.x0 > b) continue; const breit = 128, zahl = Math.max(1, Math.floor((g.x1 - g.x0 - 10) / 158)), los = (g.x1 - g.x0 - zahl * breit) / (zahl + 1);
      for (let i = 0; i < zahl; i++) { const x = g.x0 + los + i * (breit + los); if (x + breit < a || x > b || L.plats.some(q => !q.gone && q.x < x + breit + 12 && q.x + q.w > x - 12 && Math.abs(q.y - g.y - 14) < 80)) continue; L.plats.push({ x, y: g.y + 14, w: breit, kind: 'basalt', fest: 1, kalt: 6 }); this.dampf(x + breit / 2, g.y + 10); n++; } }
    if (n) { shake(3); Sound.tone({ f: 420, f2: 140, t: .3, v: .12, type: 'triangle' }); }
  },
  welt(dt) { const P = G.L?.plats; if (!P) return; for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; if (q.kalt === undefined || (q.kalt -= dt) > 0) continue; for (const p of G.P) if (p.on === q) p.on = null; P.splice(i, 1); burst(q.x + q.w / 2, q.y + 10, 12, ['#ff7a28', '#ffd25e', '#5a3a48'], { v: 200, k: 'glow' }); } },
  // ---------- Wasserdüse: Springen halten. Trägt kurz, je Sprung eine Tankfüllung ----------
  schweben(p, dt) {
    if (!kann(p, 'duese') || p.sturz || p.wsr || p.vy < -70 || (p.tank || 0) >= this.TANK) return false; if (!p.dus) Sound.hiss({ f: 800, f2: 1500, t: .3, v: .22 }); else if (Math.random() < dt * 7) Sound.hiss({ f: 1100, f2: 900, t: .2, v: .12 });
    p.tank = (p.tank || 0) + dt; p.dus = .07; p.vy = Math.max(-80, p.vy - 4300 * dt); const u = this.tief(p);
    for (const e of G.act) { if (e.dead || Math.abs(e.x - p.x) > 58) continue; const dy = e.y - p.y; if (e.type === 'fire' ? e.a >= 0 && dy > 0 && dy < u + 30 : STAMPFBAR.includes(e.type) && !(e.frei > 0) && dy > 10 && dy < u + 50) { if (e.type === 'fire') { e.dead = 1; this.dampf(e.x, e.y); } else treffer(e, p, 9); } }
    if (Math.random() < .8) part({ x: p.x + rand(-26, 26), y: p.y + u, vx: rand(-190, 190), vy: rand(-170, -20), g: 900, l: .35, r: rand(3, 7), c: pick(WASSER), k: 'spray' });
    return true;
  },
  tief(p) { let g = G.L.ground(p.x, G.t); for (const q of G.near) if (!q.gone && p.x > q.x && p.x < q.x + q.w && oben(q, p.x) > p.y - 4) g = Math.min(g, oben(q, p.x)); return clamp(g - p.y, 10, 190); },
  // Wasser im Stil des Spiels: dunkler Rand, helles Blau, weiße laufende Streifen
  wasser(c, x, y, w, r, t) { // entlang der x-Achse ab x/y
    if (w < 8) return; const n = 12, O = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n, d = (7 + 17 * u) * (i === n ? .7 : 1), s = Math.sin(t * 26 - i * 1.5) * 3 * u; O.push([u * w, -d + s + u * u * 26 * r]); U.unshift([u * w, d + s + u * u * 26 * r]); }
    const P = new Path2D(); [...O, ...U].forEach(([a, b], i) => i ? P.lineTo(a, b) : P.moveTo(a, b)); P.closePath(); c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(P); c.fillStyle = '#52c3f5'; c.fill(P); c.clip(P);
    c.strokeStyle = '#a9ecff'; c.lineWidth = 7; c.beginPath(); O.forEach(([a, b], i) => i ? c.lineTo(a, b + 8) : c.moveTo(a, b + 8)); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; for (let i = 0; i < 6; i++) { const a = ((i / 6 + t * 2.6) % 1) * w, v = a / w, b = (i % 3 - 1) * (4 + 8 * v) + v * v * 26 * r; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 34, b + 3); c.stroke(); }
    c.restore();
    // schäumendes Ende: runde Blasen, die leicht pulsieren
    const e = 26 * r, B = [[2, -15, 13], [5, 14, 14], [15, -1, 15], [-10, 2, 13]].map(([a, b, q], i) => [x + w + a, y + b + e, q + Math.sin(t * 21 + i * 2) * 2.2]); for (const [d, k] of [[3, INK], [0, '#eafaff']]) { c.fillStyle = k; for (const [a, b, q] of B) c.fill(el(a, b, q + d)); }
  },
  bild(c, o) { // unter der Figur gezeichnet, damit die Düse davor liegt
    const f = o.f || 1; c.save(); if (o.an === 'strahl') { c.scale(f, 1); this.wasser(c, o.lu ? 36 : 46, o.lu ? -66 : -this.HOCH, this.laenge(o.wt) - 40, 1, o.t); } else { c.translate(6 * f, -42); c.rotate(Math.PI / 2); this.wasser(c, 0, 0, o.wt / SIZE[o.who] + 42, 0, o.t); } c.restore();
  }
};
