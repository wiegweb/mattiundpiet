// ============ Atlantikküste: Leuchtturm, Dünenrutsche, Rettungsstation mit Pickup und der Rettungseinsatz ============
// Maße des Turms und der Pinien im Spiel; die Trittflächen liegen auf den gemalten Kanten (geprüft in tests/atlantik.py)
const LEUCHT = { galerie: 716, sims: [[-86, 120], [66, 238], [-62, 356], [56, 474], [-50, 594]], wipfel: [[-86, 640, 210], [28, 486, 170], [140, 338, 136]] };
const JEEP = .7;                    // Größe des Pickups
// Höhe der Räder über dem Boden: Rampe hinauf (a bis b, h hoch), dann ein Bogen bis L hinter der Kante
const rampenBahn = (R, x) => { if (!R || x < R.a) return 0; const s = R.h / (R.b - R.a), u = x - R.b; return u < 0 ? s * (x - R.a) : u < R.L ? R.h + s * u - (R.h + s * R.L) * (u / R.L) ** 2 : 0; };
Object.assign(Bau.prototype, {
  // Außen über Dach und Simse zur roten Galerie, drüben über drei Pinienkronen wieder hinunter. Unten geht der Weg einfach weiter.
  kletterturm(dx) {
    const s = stufe(), w = [156, 138, 112, 100][s], T = dx + 560, X = this.x + T, Y = this.y;
    this.d('waerter', T - 330, 0).plat(T - 478, 198, 300, 'unsichtbar').row(T - 455, 262, 3, 70);
    LEUCHT.sims.forEach(([u, h], i) => {
      this.plats.push({ x: X + u - w / 2, w, y: Y - h, kind: 'unsichtbar', sims: 1, ...(s > 1 && (i % 2 || s > 2 && i === 2) ? { morsch: [.8, .6][s - 2] } : {}) });
      this.star(T + u, h + 62);
    });
    this.plats.push({ x: X - 102, w: 204, y: Y - LEUCHT.galerie, kind: 'unsichtbar' });
    this.ent('leuchtturm2', T, 0, { bw: 1100 }).item(T, LEUCHT.galerie + 96);
    const K = T + 430; this.ent('wipfel', K, 0, { bw: 700 });
    for (const [u, h, b] of LEUCHT.wipfel) this.plats.push({ x: X + 430 + u - b / 2, w: b, y: Y - h, kind: 'unsichtbar' });
    LEUCHT.wipfel.forEach(([u, h], i) => this.row(K + u - 34, h + 66, 2, 68));
    if (s > 1) this.ent('hover', T + 190, 520, { amp: 70 });
    return this;
  },
  // Die lange Düne: mit ↓ auf dem Bauch hinunter, unten trägt die Kante im hohen Bogen auf den Bunker
  rutsche(w, tief) {
    const x0 = this.x; this.slope(w, -tief).kick(160, 46);
    this.ent('schanze', -14, 46, { von: x0 + 60, bw: w }); return this;
  },
  // Grüner Pickup mit Rettungsbrett: aufs Dach springen, dann fährt er los. weit: so weit trägt er
  jeep(dx, weit) {
    const x = this.x + dx, q = { x: x - 200 * JEEP, w: 254 * JEEP, y: this.y - 232 * JEEP, sl: 0, kind: 'unsichtbar', jeep: 1 }, h = { x: x + 96 * JEEP, w: 118 * JEEP, y: this.y - 146 * JEEP, sl: 0, kind: 'unsichtbar', jeep: 1 };
    this.plats.push(q, h); return this.ent('jeep', dx, undefined, { q, h, ziel: x + weit, bw: 460 * JEEP });
  },
  // Auf der Bahn des Pickups, dx ab hier zurück: genau auf Dachhöhe, zum Überspringen oder Draufhüpfen
  dachgegner(dx) { const g = this.H[Math.round((this.x + dx) / ST)]; this.ents.push({ type: 'hover', x: this.x + dx, y: g - 48 - 232 * JEEP, amp: 9 }); return this; },
  // n: 0 Opa auf der Luftmatratze, 1 Frau im Schwimmring, 2 Mann auf dem Einhorn (wal: auf der Fontäne). nochmal: zweite Chance weiter vorn
  badender(dx, n, o = {}) { return this.ent('badender', dx, undefined, { n, bw: 4600, ...o, ...(o.nochmal ? { nochmal: this.x + o.nochmal } : {}) }); }
});

// Auf dem Dach wird man mitgenommen: auch im Sprung bleibt der Wagen unter den Füßen
function mitnehmen(e, d) {
  for (const p of G.P) {
    if (p.bub || p.ko || !zuFuss(p)) { if (p.mit === e) p.mit = null; continue; }
    const q = p.on === e.q || p.on === e.h ? p.on : null;
    if (q) p.mit = e; else if (p.mit === e && (p.gr || p.drop > 0)) p.mit = null;
    else if (!p.mit && !p.gr && p.y < e.q.y + 16 && p.x > e.q.x - 24 && p.x < e.q.x + e.q.w + 24) p.mit = e;
    if (p.mit !== e) continue;
    schrittX(p, d);
    if (p.hurt > 0 && p.vx < 0 && p.x < e.q.x + 26) p.x = e.q.x + 26;      // ein Treffer kostet ein Herz, stößt aber niemanden vom Dach
    if (e.v > 60) { const r = p.on === e.h ? e.h : e.q, max = r.x + d + r.w - 20; if (p.x > max && p.x < max + 60) { p.x = max; p.vx = Math.min(p.vx, 0); } }
  }
}
const seilfest = e => G.L.ents.some(q => q.type === 'wache' && !q.dead && Math.abs(q.x - e.x) < 1900);
Object.assign(E, {
  leuchtturm2: {
    u(e, dt) {
      if (!e.an && G.P.some(p => p.gr && !p.bub && !p.ko && Math.abs(p.x - e.x) < 110 && Math.abs(p.y - e.y + LEUCHT.galerie) < 12)) {
        e.an = .001; addStars(G.P[0], 5); pop(e.x, e.y - LEUCHT.galerie - 230, '+5', '#ffe14a', 40); Sound.play('check'); Sound.play('trick'); shake(4);
        for (let i = 0; i < 3; i++) burst(e.x + (i - 1) * 60, e.y - LEUCHT.galerie - 120, 16, ['#ffe14a', '#fff', '#ff5a4a'], { k: 'star', v: 420 });
      }
      if (e.an) e.an = Math.min(1, e.an + dt * .7);
      // Weiter Blick über Düne und Meer, solange jemand oben steht
      if (G.P.some(p => !p.bub && !p.ko && Math.abs(p.x - e.x) < 130 && p.y < e.y - LEUCHT.galerie + 12)) G.zoom = lerp(G.zoom, 1.5, 1 - Math.exp(-4 * dt));
    },
    d(c, e, t) { put(c, 'lturm', e.x, e.y + 5);
      for (const q of G.near) if (q.sims && !q.gone) put(c, 'sims', q.x + q.w / 2 + (q.br > 0 ? Math.sin(t * 60) * 3 : 0), q.y + (q.fall || 0), q.morsch ? 1 : 0, q.w / 136);
      if (!e.an) return; const y = e.y - LEUCHT.galerie - 82; glow(c, e.x, y, 150 * e.an, '#ffe9a0', .95);
      // Das Leuchtfeuer dreht sich: zwei gegenüberliegende Strahlen
      const k = Math.cos(t * 1.1); for (const f of [-1, 1]) { const l = f * k * 760 * e.an, h = 26 + 74 * Math.abs(k); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * e.an; c.fillStyle = lg(c, e.x, 0, e.x + l, 0, 'rgba(255,240,170,.9)', 'rgba(255,240,170,0)'); c.fill(pl(e.x, y - 12, e.x + l, y - h, e.x + l, y + h, e.x, y + 12)); c.restore(); }
    }
  },
  wipfel: { u() { }, d(c, e) { put(c, 'kiefern', e.x, e.y + 14); } },
  schanze: {
    u(e, dt) {
      for (const p of G.P) {
        if (p.bub || p.ko) { if (p.flieg === e) p.flieg = null; continue; }
        if (!e.hin && p.gr && p.x > e.von && p.x < e.von + 260) { e.hin = 1; UI.hint('↓ Rutschen!'); }
        const rutscht = p.gr && !p.on && p.duck && p.vx > 330 && p.x > e.von - 40 && p.x < e.x;
        if (rutscht) { if (Math.random() < dt * 50) { const x = p.x - rand(10, 50); part({ x, y: G.L.ground(x, G.t) - 4, vx: p.vx * rand(.1, .4), vy: rand(-260, -80), g: 900, l: .5, r: rand(6, 13), c: pick(['#ffe9b0', '#f2cf86', '#fff6dc']), k: 'puff' }); } }
        if (p.gr && !p.on && Math.abs(p.x - e.x) < 30 && p.vx > 470) {
          p.vy = -1010; p.vx = 700; p.gr = false; p.dj = true; p.cut = false; p.duck = p.slide = 0; p.flieg = e; p.rot = 0; p.rv = TAU / .62; p.y -= 4;
          Sound.play('boing'); Sound.play('trick'); shake(5); burst(p.x, p.y, 16, ['#ffe9b0', '#ffe14a', '#fff'], { k: 'star', v: 320 });
        } else if (p.flieg === e) { if (p.gr || p.hurt > 0 || p.st || p.dash > 0 || p.pad.l) p.flieg = null; else p.vx = 660; }
      }
    },
    d() { }
  },
  jeep: {
    u(e, dt) {
      const an = G.P.filter(p => !p.bub && !p.ko && (p.on === e.q || p.on === e.h || p.mit === e)), da = G.P.filter(p => !p.bub && !p.ko);
      // Leer zurückgelassen und außer Sicht: er steht wieder am Anfang
      if (e.x > e.x0 && G.P.every(p => p.x < e.x0 - 900)) { e.x = e.x0; e.los = e.v = e.wart = 0; }
      if (!e.los) { e.wart = an.some(p => p.on === e.q) ? (e.wart || 0) + dt : 0; if (e.wart > .3 && (an.length === da.length || e.wart > 1.7)) { e.los = 1; Sound.play('dash'); for (const [f, d] of [[330, 0], [440, .16]]) Sound.tone({ f, t: .14, v: .1, type: 'square', lp: 1500, d }); } }
      const allein = da.some(p => p.mit !== e && !an.includes(p) && p.x < e.x - 560);      // zu zweit wartet er auf das Kind am Boden
      const soll = e.los && an.length && !allein ? Math.min(440, Math.sqrt(Math.max(0, e.ziel - e.x) * 900)) : 0; e.v = e.v || 0; e.v += clamp(soll - e.v, -900 * dt, 480 * dt); if (e.v < 4) e.v = 0;
      const d = e.v * dt; if (d || G.P.some(p => p.mit === e)) mitnehmen(e, d); e.x += d; e.weg = (e.weg || 0) + d;
      const L = G.L, a = L.raw(e.x - 121 * JEEP), b = L.raw(e.x + 136 * JEEP); e.y = (a + b) / 2; e.k = Math.atan2(b - a, 257 * JEEP); const s = Math.sin(e.k), k = Math.cos(e.k), P = (u, h) => [e.x + u * k + h * s, e.y + u * s - h * k];
      for (const [q, u0, u1, h] of [[e.q, -200, 54, 232], [e.h, 96, 214, 146]]) { const [x0, y0] = P(u0 * JEEP, h * JEEP), [x1, y1] = P(u1 * JEEP, h * JEEP); q.x = x0; q.w = x1 - x0; q.y = y0; q.sl = (y1 - y0) / q.w; for (const p of G.P) if (p.on === q) p.y = oben(q, p.x); }
      // Während der Fahrt schaut die Kamera voraus und zeigt den ganzen Wagen samt Boden
      if (e.los && !e.v && an.includes(G.P[0])) { const c = G.cam; if (c.gy < e.y) c.gy += Math.min(e.y - c.gy, 4.5 * dt * 230); }
      if (!e.los && !e.hup && G.P[0].gr && Math.abs(G.P[0].x - e.x) < 430) { e.hup = 1; for (const d of [0, .22]) Sound.tone({ f: 392, t: .15, v: .11, type: 'square', lp: 1300, d }); pop(e.x, e.y - 250, 'Tuut! Rauf aufs Dach!', '#ffe14a', 38); }
      if (e.v > 60 && an.includes(G.P[0])) { const c = G.cam, u = sat(e.v / 300); G.zoom = lerp(G.zoom, 1.3, 1 - Math.exp(-3 * dt)); c.x += 5 * dt * 210 * u; if (c.gy < e.y) c.gy += Math.min(e.y - c.gy, 4.5 * dt * 230 * u); }
      if (e.v > 150) {
        if (Math.random() < dt * 40) part({ x: e.x - rand(90, 135), y: e.y - 6 - Math.sin(e.k) * 105, vx: rand(-120, 40), vy: rand(-220, -60), g: 700, l: .55, r: rand(7, 15), c: pick(['#ffe9b0', '#f2cf86', '#fff6dc']), k: 'puff' });
        for (const q of G.act) if (['wisp', 'knuff', 'hopsi', 'hover', 'flitz'].includes(q.type) && !q.dead && !(q.frei > 0) && Math.abs(q.x - e.x - 190 * JEEP) < 70 && q.y > e.y - 330) { q.hp = 1; treffer(q, an[0] || G.P[0], 9); }
      }
      if (e.v < 40 && e.x > e.ziel - 30 && !e.fertig) { e.fertig = 1; Sound.play('check'); }
    },
    d(c, e, t) {
      shadow(c, e.x, e.y - 2, 190 * JEEP); const v = sat((e.v || 0) / 300); c.save(); c.translate(e.x, e.y + 4); c.rotate(e.k || 0); c.scale(JEEP, JEEP); if (v < 1 && e.v > 20 && e.x < e.ziel - 400) c.rotate(-.035); 
      const w = Math.sin(t * 27) * 1.6 * v; put(c, 'jeep', 0, w);
      for (const x of [-121, 136]) { c.save(); c.translate(x, -46); c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.clip(); c.rotate((e.weg || 0) / 46 / JEEP); c.translate(-x, 46); put(c, 'jeep', 0, 0); c.restore(); }
      if ((e.v > 20 || !e.los) && Math.sin(t * (e.los ? 16 : 7)) > 0) glow(c, 26, -214, 90, '#5fb8ff', .95); c.restore();
      if (!e.los && !e.wart) { const y = e.q.y - 74 + Math.sin(t * 5) * 7, x = e.x - 70 * JEEP; toon(c, [[pl(x - 9, y - 22, x + 9, y - 22, x + 9, y - 2, x + 21, y - 2, x, y + 20, x - 21, y - 2, x - 9, y - 2), '#ffe14a']], 3.4); }
    }
  },
  // Rettungsschwimmer im gelben Shirt mit roter Hose. rolle: basis, strand (zeigt aufs Meer), ankunft
  retter: {
    u(e, dt) {
      const d = e.x - G.P[0].x, nah = d < 640 && d > -420, L = G.L; e.nt = nah ? (e.nt || 0) + dt : 0;
      if (nah && !e.pfiff && e.rolle !== 'ankunft') { e.pfiff = 1; for (const z of [0, .26]) Sound.tone({ f: 2300, f2: 2600, t: .2, v: .06, type: 'triangle', d: z }); }
      if (e.rolle === 'basis' && !e.froh && nah && !seilfest(e)) { e.froh = 1; e.ft = G.t; Sound.play('trick'); }
      e.z = e.rolle === 'ankunft' ? (L.gerettet?.da ? 4 : e.wer === 'retter' ? 1 : 0) : e.froh ? (G.t - e.ft < 2.2 ? 4 : 5) : !nah ? (e.wer === 'retterin' ? 1 : 0) : d < -60 ? 5 : e.wer === 'retter' && e.nt < 1 ? 3 : 2;
    },
    d(c, e, t) {
      const z = e.z || 0, hopp = z === 4 ? Math.abs(Math.sin(t * 7 + e.x0)) * 16 : 0, a = Math.sin(t * 3 + e.x0) * .012, g = 1.24; shadow(c, e.x, e.y - 2, 42);
      c.save(); c.translate(e.x, e.y + 4 - hopp); c.scale((e.f || 1) * g, (1 + a) * g); if (z === 1 && e.wer === 'retter') c.rotate(Math.sin(t * 6) * .03); put(c, e.wer, 0, 0, z); c.restore();
      if (e.rolle === 'strand' && e.nt > 0) { // Gedankenblase ohne Worte: diese drei treiben draußen
        const k = Math.min(1, e.nt * 4), X = e.x - 6, Y = e.y - 270; c.save(); c.translate(X, Y); c.scale(k, k); toon(c, [[rr(-150, -106, 300, 112, 34), '#fff'], [pl(-16, 2, 20, 2, 8, 34), '#fff']], 4); c.fillStyle = '#fff'; c.fillRect(-13, -6, 28, 10);
        for (let i = 0; i < 3; i++) put(c, 'bad', (i - 1) * 92, -10 + Math.sin(t * 5 + i * 1.6) * 5, i, .5); c.restore();
      }
    }
  },
  // Nur an der Rettungsstation: der hohe Mast mit kleinem gelbem Tuch und Wellentafel: Vorsicht, hohe Wellen
  strandfahne: { u() { }, d(c, e, t) {
    const x = e.x, y = e.y + 6, H = 520, o = y - H, f = i => Math.sin(t * 7 - i * .8) * i * .75, T = new Path2D();
    T.moveTo(x + 4, o + 12); for (let i = 1; i <= 8; i++) T.lineTo(x + 4 + i * 9, o + 12 + f(i)); for (let i = 8; i >= 0; i--) T.lineTo(x + 4 + i * 9, o + 58 + f(i)); T.closePath();
    toon(c, [[T, '#ffd91f']], 3.4); toon(c, [[rr(x - 5, o, 10, H, 4), '#f4f6fb'], [el(x, o - 4, 9, 9), '#fff'], [el(x, y - 2, 40, 11), '#f2cf86']], 3.6);
    c.fillStyle = '#c9d2e4'; c.fillRect(x + 1.5, o + 10, 2.5, H - 26);
    const Y = y - 150; toon(c, [[pl(x, Y - 50, x + 54, Y + 40, x - 54, Y + 40), '#ffd91f']], 5); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
    for (const d of [0, 17]) { c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; c.lineTo(x + u * (d ? 32 : 20), Y + 10 + d - Math.sin(u * 6.6 + t * 3) * 5); } c.stroke(); }
  } },
  // Treibt im Wasser und winkt. Berühren genügt, dann sitzt er hinten auf dem Jetski.
  badender: {
    u(e) {
      const L = G.L, R = L.gerettet ||= { n: 0, sitz: {}, namen: [] }; if (e.auf) return; const w = e.wal && L.ents.find(q => q.type === 'whale' && Math.abs(q.x0 - e.x0) < 5);      // nur der Mann auf dem Einhorn reitet auf der Walfontäne
      e.wy = L.ground(e.x, G.t); e.hoch = w ? 285 + Math.sin(G.t * 2.4) * 16 : 0; e.y = e.wy - e.hoch; if (w) e.wx = walLoch(w, G.t);
      if (e.nochmal && G.P.every(p => p.x > e.x + 520)) { e.x = e.nochmal; e.nochmal = 0; e.wal = 0; return; }      // die zweite Chance treibt im Wasser
      const weit = [96, 84, 76, 70][stufe()];
      for (const p of G.P) if (!p.bub && !p.ko && p.mode === 'surf' && Math.abs(p.x - e.x) < weit && p.y > e.y - (e.hoch ? 130 : 104) && p.y < e.y + 110) {
        e.auf = 1; e.dead = 1; R.n++; R.namen.push(e.n);
        if (e.nochmal) addStars(p, 3);      // gleich beim ersten Mal erwischt
        // Zwei Plätze je Jetski; allein fährt der Bruder mit und nimmt den zweiten
        const o = G.P.length > 1 ? G.P.find(q => q !== p).who : G.buddy?.who, S = w => R.sitz[w] ||= []; (o && S(p.who).length > S(o).length ? S(o) : S(p.who)).push(e.n);
        Sound.play('trick'); Sound.play('item'); burst(e.x, e.y - 60, 22, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 340 }); pop(e.x + 60, e.y - 190, R.n + '/3', '#ffe14a', 46); return;
      }
    },
    d(c, e, t) {
      if (e.auf) return; const w = Math.sin(t * 2.2 + e.x0) * .06;
      if (e.hoch && e.wx) saeule(c, e.wx[0], e.wx[1] + 10, Math.max(30, e.wx[1] - e.y + 6), 0, t);
      const k = clamp((G.L.ground(e.x + 40, t) - G.L.ground(e.x - 40, t)) / 80, -.3, .3), x = e.hoch && e.wx ? e.wx[0] : e.x; glow(c, x, e.y - 50, 130, '#fff2b0', .55 + .2 * Math.sin(t * 5)); put(c, 'bad', x, e.y + (e.hoch ? 4 : [18, 62, 26][e.n]), e.n, 1, 1, w + (e.hoch ? 0 : Math.atan(k) * .8));      // im Wasser die Wellen decken Beine und Reifen halb zu
      // Noch außerhalb des Bildes: ein Gesicht am rechten Rand zeigt, wer als Nächstes wartet
      const X = G.cam.x + VW, d = e.x - X; if (d > 20 && d < 2300 && zoneAt(G.P[0].x).jet) { const x = X - 62, y = G.cam.y + VH * .33, r = 44 + 3 * Math.sin(t * 7); toon(c, [[pl(x + r - 6, y - 20, x + r + 20, y, x + r - 6, y + 20), '#ffd23e'], [el(x, y, r, r), '#fff']], 4); c.save(); c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.clip(); put(c, 'bad', x + [10, 6, 14][e.n], y + [62, 88, 78][e.n], e.n, .92); c.restore(); }
    }
  },
  // Louis zieht mit seinem Trecker einen Wohnwagen über den Campingplatz: aufs Dach springen, dann fährt er los.
  // Vor jedem Hindernis zeigt er, was kommt: Arm hoch heißt springen, Kopf einziehen heißt ducken, weit zurücklehnen heißt: jetzt fliegen wir!
  trecker: {
    start(e) { e.q = { kind: 'unsichtbar', w: 417, x: 0, y: 0, x0: 0, y0: 0, dx: 0, dy: 0, sl: 0 }; G.L.plats.push(e.q); E.trecker.neu(e); },
    neu(e) { Object.assign(e, { px: e.x0, v: 0, st: 'da', z: 0, pose: 0, hose: 0, flug: 0, weich: 1 }); for (const w of G.L.ents) if (w.type === 'quer') w.weg = 0; E.trecker.lage(e); },
    hupe() { for (const d of [0, .19]) for (const f of [392, 494]) Sound.tone({ f, t: .14, v: .06, type: 'square', lp: 1500, d }); },
    // Beide Wagen folgen derselben Bahn über Boden, Rampe und Luft. Der Wohnwagen hängt am Haken des Treckers.
    lage(e) {
      const h = x => rampenBahn(e.sprung, x), T = e.px + 296, hr = h(T + 78), hf = h(T + 251); e.th = (hr + hf) / 2; e.ta = Math.atan((hf - hr) / 173) * e.weich;
      const HX = e.px + 461 - 160 * Math.cos(e.ta) - 57 * Math.sin(e.ta), HY = e.th - 160 * Math.sin(e.ta) + 57 * Math.cos(e.ta), r = Math.atan2(57, 349), l = Math.hypot(57, 349);      // Haken in der Welt, Deichsel ab der Achse
      e.wh = h(e.px - 48); const b = Math.asin(clamp((HY - e.wh) / l, -.9, .9)), A = e.ax = HX - l * Math.cos(b); e.wa = b - r;
      const s = Math.sin(e.wa), k = Math.cos(e.wa), P = (u, v) => [A + u * k - v * s, e.y0 - e.wh - u * s - v * k], [x0, y0] = P(-155, 203), [x1, y1] = P(262, 203); Object.assign(e.q, { x: x0, y: y0, w: x1 - x0, sl: (y1 - y0) / (x1 - x0) });
    },
    u(e, dt) {
      if (!e.q) E.trecker.start(e); const q = e.q, R = e.sprung, W = wachP(), drauf = W.filter(p => p.on === q); e.z += dt; e.hose = Math.max(0, e.hose - dt);
      for (const p of G.P) { if (p.on === q) p.ritt = e; else if (p.gr || p.bub || p.ko || p.on) p.ritt = 0; }
      const an = W.filter(p => p.on === q || p.ritt === e), vorn = e.von + e.weit, vorher = e.px;
      if (e.st === 'da') {
        if (!drauf.length) e.z = 0; if (!e.gruss && W.some(p => Math.abs(p.x - e.x0) < 520)) { e.gruss = 1; E.trecker.hupe(); pop(e.x0 + 420, e.y0 - 290, 'Hüpft aufs Dach!', '#ffe14a', 38); }
        if (drauf.length && (drauf.length === W.length && e.z > .4 || e.z > 3)) { e.st = 'los'; E.trecker.hupe(); }
        e.pose = e.gruss && G.t % 2.6 < 1.5 ? 1 : 0;
      } else if (e.st === 'los') {
        const allein = W.some(p => !an.includes(p) && p.x < e.px - 480), mitte = e.px + 461, luft = mitte > R.b && e.px - 48 < R.b + R.L, anlauf = mitte > R.a - 620 && e.px - 48 < R.b + R.L, voll = anlauf ? 640 : 430;
        const soll = luft ? 640 : an.length && !allein ? Math.min(voll, (vorn - e.px) * 3 + 20) : 0; e.v = Math.max(0, e.v + clamp(soll - e.v, -1100 * dt, 460 * dt)); e.px = Math.min(vorn, e.px + e.v * dt);
        // Flug: ein Jauchzer beim Abheben, ein Rums bei jeder Landung
        e.weich = lerp(e.weich, mitte > R.b && mitte < R.b + R.L ? .5 : 1, 1 - Math.exp(-7 * dt));
        if (!e.flug && mitte > R.b) { e.flug = 1; Sound.play('boing'); Sound.play('trick'); pop(e.px + 300, e.y0 - 520, 'Juhuuu!', '#ffe14a', 54); }
        for (const [n, x] of [[1, mitte], [2, e.px - 48]]) if (e.flug === n && x > R.b + R.L) { e.flug++; Sound.play('boom'); shake(n === 1 ? 12 : 9); for (let i = 0; i < 16; i++) part({ x: x + rand(-130, 130), y: e.y0 - 6, vx: rand(-320, 320), vy: rand(-240, -40), g: 420, l: .8, r: rand(9, 19), c: pick(['#e6c79a', '#f2dfc0', '#c79a68']), k: 'puff' }); }
        // Nach der Landung räumt der Trecker die Wolken aus dem Weg
        if (mitte > R.b + R.L && e.v > 150) for (const w of G.act) if (['wisp', 'knuff', 'hopsi'].includes(w.type) && !w.dead && !(w.frei > 0) && Math.abs(w.x - e.px - 610) < 80 && w.y > e.y0 - 120) { w.hp = 1; treffer(w, an[0] || G.P[0], 9); }
        // Die Wäsche erwischt zuerst Louis
        for (const w of G.L.ents) if (w.type === 'quer' && !w.tief && !w.weg && w.x < e.px + 430) { w.weg = 1; e.hose = 1.1; Sound.play('pop'); }
        const hinten = Math.min(e.px, ...an.map(p => p.x)) - 50, w = G.L.ents.filter(w => (w.type === 'hover' || w.type === 'quer') && !w.dead && !w.gone && w.x > hinten && w.x < e.px + 900).sort((a, b) => a.x - b.x)[0];
        const pose = anlauf && !w ? 4 : e.hose ? 5 : w ? w.pfeil || w.tief ? 2 : 1 : 0; if (pose !== e.pose) { e.pose = pose; if (pose && pose < 5) E.trecker.hupe(); if (pose === 4 && !e.flug) pop(e.px + 420, e.y0 - 300, 'Festhalten!', '#ffe14a', 44); }
        if (e.v > 60 && !luft && Math.random() < dt * 12) part({ x: e.px + pick([-60, 350]), y: e.y0 - 8, vx: rand(-160, -60), vy: rand(-90, -30), l: .6, r: rand(7, 13), c: '#e6c79a', k: 'puff' });
        if (e.v > 60) { e.takt = (e.takt || 0) + e.v * dt; if (e.takt > 62) { e.takt = 0; Sound.tone({ f: luft ? 98 : 74, f2: 58, t: .07, v: .05, type: 'square', lp: 320 }); } }
        // Das ganze Gespann im Bild: Louis' Zeichen müssen zu sehen sein, auch über den Tasten
        if (e.v > 60 && an.includes(G.P[0])) { const c = G.cam, u = sat(e.v / 300); G.zoom = lerp(G.zoom, luft ? 1.38 : 1.2, 1 - Math.exp(-3 * dt)); c.x += 5 * dt * (luft ? 190 : 150) * u; if (c.gy < e.y0) c.gy += Math.min(e.y0 - c.gy, 4.5 * dt * 200 * u); }
        if (vorn - e.px < 2) { e.st = 'ziel'; e.v = 0; e.pose = 3; E.trecker.hupe(); for (const p of an) addStars(p, 3); if (an.length) pop(e.px + 220, e.y0 - 330, 'Danke, Louis! +3', '#ffe14a', 42); }
      }
      if (e.st !== 'da' && W.length && !an.length && W.every(p => p.x < e.x0 - 900 || p.x < e.x0 && p.x < e.px - 700)) E.trecker.neu(e);      // zurück an der Fahne: Louis wartet wieder
      E.trecker.lage(e);
      // Die Kinder fahren mit, auch im Sprung, und landen mit gehaltener Taste wieder auf dem Dach, nicht vor den Rädern
      const d = e.px - vorher; if (d >= 0) for (const p of an) { p.x += d; if (e.st === 'los') p.x = Math.min(p.x, q.x + q.w - 20); if (p.on === q) p.y = oben(q, p.x); }
    },
    d(c, e, t) {
      if (!e.q) return; const y = e.y0 + 3, R = e.sprung, a = Math.max(e.von - 200, G.cam.x - 60), z = Math.min(e.von + e.weit + 700, G.cam.x + VW + 60);
      // Reifenspur im Waldboden
      c.save(); c.globalAlpha = .32; c.strokeStyle = '#5b3a22'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let x = Math.ceil(a / 24) * 24; x < z; x += 24) if (x < R.a || x > R.b + R.L - 60) { c.moveTo(x, y + 8); c.lineTo(x + 9, y + 14); } c.stroke(); c.restore();
      put(c, 'tritt', e.von - 288, y, 0); c.save(); c.translate(R.a, y + 3); c.scale(1, 1.26); put(c, 'rampe', 0, 0, 0); c.restore();
      const k = sat(e.v / 200), w = Math.sin(t * 24) * 1.1 * k + (e.st === 'ziel' ? 0 : Math.sin(t * 38) * .5), C = e.px + 461, A = e.ax;
      const rad = (n, X, u, h, r) => { c.save(); c.translate(X + u, -h); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.rotate((e.px - e.x0) / r); c.translate(-X - u, h); put(c, n, X, 0, 0); c.restore(); };
      shadow(c, e.px, y, 215 - e.wh * .3); shadow(c, C, y, 160 - e.th * .25);
      c.save(); c.translate(C, y - e.th); c.rotate(-e.ta); put(c, 'trecker', -165, w, e.pose); rad('trecker', -165, 78.3, 59.4, 57); rad('trecker', -165, 250.9, 40.6, 39.5); c.restore();
      c.save(); c.translate(A, y - e.wh); c.rotate(-e.wa); put(c, 'wohnanh', 48, -w); rad('wohnanh', 48, -48, 32.3, 31.5); c.restore();
      if (e.st === 'da' && !G.P.some(p => p.on === e.q)) gpfeil(c, 'unten', e.px, y - 262, t);
    }
  },
  // Hängt quer über dem Fahrweg in Höhe des Wohnwagendachs. tief: Pinienast mit Zapfen, darunter ducken. Sonst die Wäscheleine zum Überspringen. Zu Fuß läuft man darunter durch.
  quer: {
    u(e) {
      const [hw, lo, hi] = e.tief ? [128, 276, 372] : [84, 196, 274];
      for (const p of G.P) { const h = e.y - p.y; if (!p.bub && !p.ko && !(p.dash > 0) && !(p.stark > 0) && Math.abs(p.x - e.x) < hw && h < hi && h + (p.duck ? 60 : 100) > lo) hurt(p, -1); }
    },
    d(c, e, t) {
      if (e.tief) { put(c, 'pinast', e.x, e.y + 10); if (G.P.some(p => p.ritt && e.x - p.x < 760 && e.x - p.x > -60)) gpfeil(c, 'runter', e.x - 210, e.y - 330, t); }
      else { c.save(); c.translate(e.x, e.y + 4); c.transform(1, 0, Math.sin(t * 2 + e.x) * .012, 1, 0, 0); put(c, 'waesche', 0, 0, e.weg ? 1 : 0); c.restore(); }
    }
  },
  // Genau vom Wellenkamm abspringen gibt eine Kette: +2, +4, +6
  wellenkamm: {
    start(e) { e.bis = G.L.zones.find(z => z.x > e.x0 + 50 && z.mode !== 'surf')?.x || e.x0; }, u(e) {
      if (!e.bis) E.wellenkamm.start(e); e.x = clamp(G.P[0].x, e.x0, e.bis);
      for (const p of G.P) {
        if (p.mode !== 'surf' || p.bub || p.ko) { p.kammAb = false; continue; }
        if (p.kammAb && !p.gr && p.vy < -300 && !p.on) {
          const L = G.L, y = L.ground(p.x, G.t), a = y - L.ground(p.x - 150, G.t), b = y - L.ground(p.x + 150, G.t);
          if (a < -14 && b < -14) { p.kammN = Math.min(3, (p.kammN || 0) + 1); addStars(p, p.kammN * 2); pop(p.x, p.y - 150, 'Wellenkamm! +' + p.kammN * 2, '#8ff0ff', 30 + p.kammN * 3); Sound.play('star'); burst(p.x, p.y, 12, ['#fff', '#8ff0ff'], { k: 'star', v: 300 }); } else p.kammN = 0;
        }
        p.kammAb = p.gr && !p.on;
      }
    }, d() { }
  },
  // Am Strand steigen alle ab, jubeln und werfen Sterne in Laufrichtung voraus
  ankunft: {
    u(e, dt) {
      const R = G.L.gerettet; if (!R || !R.n) return;
      if (!R.da) { const p = G.P.find(p => p.mode === 'foot' && !p.bub && !p.ko && p.x > e.x - 210); if (!p) return; R.da = R.namen.map((n, i) => ({ n, x0: p.x - 60 - i * 34, y0: p.y - 30, x: e.x + i * 104, t: -i * .22, st: 0 })); R.sitz = {}; Sound.play('win'); e.p = p; }
      R.da.forEach((q, i) => {
        q.t += dt; q.y = G.L.raw(q.x); const wann = [.75, 1, 1.25, 1.5]; if (q.st < 4 && q.t > wann[q.st]) { q.st++; Sound.play('star'); G.L.ents.push({ type: 'fund', was: 'stern', p: e.p, fahrt: false, x: q.x, y: q.y - 120, x0: q.x, y0: q.y, vx: 170 + q.st * 95 + i * 20, vy: -480 - q.st * 40, spur: 0, vor: q.st * 60, t: 0 }); }
        if (!q.gut && q.t > .6) { q.gut = 1; dust(q.x, q.y, 6); burst(q.x, q.y - 130, 16, BUNT, { k: 'star', v: 320 }); }
      });
      const l = R.da[R.da.length - 1]; if (R.n === 3 && !R.voll && l.t > 1.7) { R.voll = 1; addStars(e.p, 10); Sound.play('check'); shake(5); pop(e.x + 104, e.y - 260, '+10', '#ffe14a', 54); for (let i = 0; i < 4; i++) burst(e.x - 40 + i * 100, e.y - 200, 18, BUNT, { k: 'star', v: 460 }); }
    },
    d(c, e, t) {
      const R = G.L.gerettet; for (const q of R?.da || []) { if (q.t < 0) continue; const u = sat(q.t / .6), x = lerp(q.x0, q.x, u), y = lerp(q.y0, q.y ?? e.y, u) - 150 * 4 * u * (1 - u) - (u === 1 ? Math.abs(Math.sin(t * 6.5 + q.n * 1.3)) * 20 : 0); if (u === 1) shadow(c, q.x, q.y - 2, 32); put(c, 'badjub', x, y + 4, q.n); }
    }
  }
});
HINTEN.leuchtturm2 = HINTEN.wipfel = HINTEN.strandfahne = HINTEN.retter = HINTEN.ankunft = HINTEN.quer = 1;
// Gerettete sitzen hinten auf dem Jetski (jetBild in weg.js)
function mitfahrer(c, o) { const s = G.L.gerettet?.sitz[o.who]; if (s) for (let i = s.length - 1; i >= 0; i--) put(c, 'badsitz', -52 - i * 38, -2 + Math.sin(o.t * 8 + i) * 1.2, s[i]); }
