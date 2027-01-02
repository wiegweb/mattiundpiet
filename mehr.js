// ============ Durchschlupf-Wände und Spuckwolken ============
const SPALT = 62;      // Höhe des Durchschlupfs zu Fuß; e.sp ist bei der Fahrt mehr, weil das Brett mit hindurch muss
// steckt der Kopf unter einer Wand? (x, Füße)
const unterWand = (x, y, w = 17) => G.sper && G.sper.find(q => Math.abs(x - q.x) < q.hb + w - 5 && y > q.y - q.sp + 4 && y - 100 < q.y - q.sp);
const wandStopp = (p, nx) => G.sper && (G.sper.some(q => Math.abs(nx - q.x) < q.hb + p.w - 4 && Math.abs(nx - q.x) < Math.abs(p.x - q.x) && p.y > q.y - q.hh + (q.dach || 0) * Math.abs(nx - q.x) + 4 && p.y - (p.duck ? 56 : 94) < q.y - q.sp) || G.act.some(q => q.sperrig && Math.abs(nx - q.x) < q.sperrig + p.w - 4 && Math.abs(nx - q.x) < Math.abs(p.x - q.x) && p.y > q.y - q.hoch2 + 20));
// ---- Auf dem Skateboard: Wer sich nicht duckt, knallt gegen das Haus und fliegt vom Brett. Das Brett saust allein unten durch und kommt
// zurückgerollt; das Kind springt wieder auf und nimmt ein Stück weiter hinten neuen Anlauf. Beim dritten Mal am selben Haus duckt es sich von allein.
const WURF = { zurueck: 590, flug: .62, rutsch: .95, sprung: 1.5, ende: 1.82 };
function abgeworfen(p, e) {
  if (p.stark > 0 || p.dash > 0 || G.st !== 'play') return;
  e.rums = e.rums || [0, 0]; if (e.rums[p.i] >= 2) { p.duck = p.pad.d = true; p.hilfe = e; return; }
  const blase = p.blase && hat(p, 'schild'); if (p.inv <= 0 && (blase || p.hp > .5)) { if (!hurt(p, -1, KLEIN) && blase) { p.duck = p.pad.d = true; p.hilfe = e; return; } } else { Sound.play('hurt'); shake(6); }      // das letzte halbe Herz bleibt; wer gerade erst getroffen wurde, verliert keins, fliegt aber trotzdem
  e.rums[p.i]++; e.bebt = .35; G.stop = .1; Sound.play('boom'); p.hurt = 0; p.inv = 9; p.on = null; p.rv = p.rot = p.tilt = 0; p.tr = null; p.man = p.boost = 0; p.gr = false; p.duck = false;
  p.wurf = { e, t: 0, x: p.x, y: p.y, zx: e.x - WURF.zurueck + p.i * 70, bx: p.x, bv: 750 }; p.vx = p.vy = 0;
  burst(p.x + 14, p.y - 104, 16, ['#fff', '#ffe14a', '#ff9a3c'], { k: 'star', v: 380 }); dust(p.x, p.y - 60, 6); pop(p.x, p.y - 190, pick(['Bonk!', 'Rums!', 'Autsch!']), '#ffe14a', 50);
}
function wurfSchritt(p, dt) {
  const w = p.wurf, L = G.L, vor = w.t, mal = z => vor < z && w.t >= z; w.t += dt; const t = w.t, boden = L.ground(p.x, G.t), unten = w.zx + 130; p.vx = p.vy = 0; p.f = 1;
  if (t < WURF.flug) { const u = t / WURF.flug; p.x = lerp(w.x, unten, u); p.y = lerp(w.y, L.ground(unten, G.t), u * u) - Math.sin(u * Math.PI) * 120; p.gr = false; }
  else if (t < WURF.sprung) { const u = ease(sat((t - WURF.flug) / (WURF.rutsch - WURF.flug))); p.x = lerp(unten, w.zx, u); p.y = L.ground(p.x, G.t); p.gr = true; if (u < .9 && Math.random() < .7) dust(p.x + 16, p.y, 1, -1); }
  else { const u = sat((t - WURF.sprung) / (WURF.ende - WURF.sprung)); p.gr = false; p.x = w.zx; p.y = boden - Math.sin(u * Math.PI) * 78; }
  if (mal(WURF.flug)) { Sound.play('land'); shake(5); p.sq = .3; dust(p.x, p.y, 12); }
  if (mal(WURF.sprung)) { Sound.play('jump'); p.sq = .16; }
  // das Brett: unter dem Haus hindurch, dahinter umkehren und zurück zum Kind
  if (t < .75) { w.bv *= Math.exp(-2.4 * dt); w.bx += w.bv * dt; w.bw = w.bx; } else { const u = sat((t - .75) / (WURF.ende - .12 - .75)); w.bx = lerp(w.bw, w.zx, u * u * (3 - 2 * u)); if (Math.random() < .3) part({ x: w.bx + 34, y: boden - 4, vx: rand(40, 160), vy: rand(-90, -20), g: 700, l: .3, r: rand(3, 5), c: '#fff', k: 'puff' }); }
  if (t >= WURF.ende) { p.wurf = null; p.y = boden; p.gr = true; p.vx = 440; p.gvy = 0; p.inv = .45; p.dj = true; p.sq = .2; p.trail.length = 0; Sound.play('land'); dust(p.x - 20, p.y, 8); UI.hint('↓ Ducken!'); }
}
function wurfPose(p, o) {
  const t = p.wurf.t; o.m = 'foot'; o.tr = null; o.du = false; o.tilt = 0; o.gz = '';
  if (t < WURF.flug) { const u = t / WURF.flug; if (u < .2 || u > .86) { o.an = 'hurt'; o.tilt = -.25; } else { o.an = 'salto'; o.rot = -TAU * (u - .2) / .66; } }
  else if (t < WURF.sprung) o.an = t < WURF.rutsch + .32 ? 'slide' : 'duck'; else o.an = t < WURF.sprung + .17 ? 'up' : 'down';
  return o;
}
function wurfBrett(c, p, t) {
  const w = p.wurf, y = G.L.ground(w.bx, G.t); shadow(c, w.bx, y, 30); c.save(); c.translate(w.bx, y); c.rotate(w.t < .75 ? -.12 * Math.exp(-3 * w.t) * Math.sin(w.t * 30) : Math.sin(w.t * 40) * .025); c.scale(SIZE[p.who], SIZE[p.who]);
  if (ATLAS[figKey(p.who)].sk0) { c.translate(0, 3); c.scale(CS, CS); spr(c, p.who, 'brett', 0, 0); } else put(c, 'board', 0, -4, brettV(p.who)); c.restore();
  if (w.t > WURF.flug + .1 && w.t < WURF.sprung) for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5; put(c, 'star', p.x + Math.cos(a) * 40, p.y - 108 * SIZE[p.who] + Math.sin(a) * 11, i * 2, .5 + .1 * Math.sin(a)); }
}
// Geduckt unter dem Haus hindurch: Schwung am Ausgang, und wer sich erst im letzten Augenblick duckt, bekommt mehr
function unterDurch(p, e) {
  e.ok = 1; const knapp = p.mode === 'skate' && p.duckZ < .42 && p.hilfe !== e, n = p.hilfe === e ? 1 : knapp ? 8 : 3; addStars(p, n); Sound.play('trick');
  if (p.mode === 'skate') { p.boost = Math.max(p.boost || 0, knapp ? .8 : .4); burst(e.x + e.hb, e.y - 40, knapp ? 20 : 8, ['#ffe14a', '#fff', '#ff9a3c'], { k: 'star', v: knapp ? 380 : 220 }); if (knapp) { G.stop = .07; Sound.play('dash'); } }
  pop(e.x + (p.mode === 'skate' ? e.hb + 90 : 0), e.y - 150, knapp ? 'Haarscharf! +' + n : '+' + n, knapp ? '#ffe14a' : '#8ff0ff', knapp ? 46 : 30);
}
Object.assign(E, {
  sperre: {
    u(e, dt) { e.bebt = Math.max(0, (e.bebt || 0) - dt); if (e.spiel) regung(e, dt); for (const p of G.P) { if (p.bub || p.ko || p.wurf) continue; const dx = Math.abs(p.x - e.x); if (['foot', 'boss'].includes(p.mode)) { if (!e.ok && p.duck && dx < 30) { e.ok = 1; if (Math.abs(p.vx) > 150) { addStars(p, 2); pop(e.x, e.y - 150, '+2', '#8ff0ff', 30); Sound.play('trick'); } } }
      else if (dx < e.hb + (p.mode === 'skate' && p.x < e.x ? 30 : 4) && p.y > e.y - e.hh + 10 && p.y - (p.duck ? 54 : 122) < e.y - e.sp) { if (p.mode === 'skate') abgeworfen(p, e); else hurt(p, -1, KLEIN); } else if (!e.ok && p.duck && dx < 30) unterDurch(p, e);
      // Wer eine Weile davor festhängt, bekommt den Hinweis noch einmal in Worten
      if (!e.ok && p.mode === 'foot' && p.x < e.x && dx < e.hb + 70 && p.gr) { e.vor = (e.vor || 0) + dt; if (e.vor > 2.5) { e.vor = -6; UI.hint('↓ Rutschen!'); } } } },
    d(c, e, t) { const mehr = e.sp - SPALT; if (e.spiel) e.spiel.d(c, e, t); else { if (e.bebt > 0) { c.save(); c.translate(Math.sin(e.bebt * 70) * 9 * e.bebt / .35, 0); } if (mehr) { const X = e.x - 300, y = e.y - SPALT + 14; c.save(); c.beginPath(); c.rect(X, y - 900 - mehr, 600, 900); c.clip(); put(c, 'wand_' + G.id, e.x, e.y + 6 - mehr, e.v); c.restore(); c.save(); c.beginPath(); c.rect(X, y - mehr - .5, 600, 200); c.clip(); const f = (e.y + 6 - y + mehr) / (e.y + 6 - y); c.translate(0, e.y + 6); c.scale(1, f); put(c, 'wand_' + G.id, e.x, 0, e.v); c.restore(); } else put(c, 'wand_' + G.id, e.x, e.y + 6, e.v); if (e.bebt > 0) c.restore(); } if (!e.ok) { const y = e.y - e.sp - 62 + Math.sin(t * 5) * 6; toon(c, [[pl(e.x - 9, y - 22, e.x + 9, y - 22, e.x + 9, y - 2, e.x + 21, y - 2, e.x, y + 20, e.x - 21, y - 2, e.x - 9, y - 2), '#ffe14a']], 5); } }
  },
  spuck: { // holt sichtbar Luft und spuckt dann eine langsame Kugel, abwechselnd hoch (ducken) und tief (springen)
    u(e, dt) {
      e.frei = Math.max(0, (e.frei || 0) - dt); const p = G.P.reduce((a, q) => Math.abs(q.x - e.x) < Math.abs(a.x - e.x) ? q : a), d = p.x - e.x, fahrt = !['foot', 'boss'].includes(p.mode); if (e.sea) e.y = G.L.ground(e.x, G.t) - (e.hoch || 0); else if (e.luft) e.y = e.y0 + Math.sin(G.ft * 1.6 + e.x0) * 26; else if (e.g) e.y = G.L.ground(e.x, G.t); e.f = fahrt ? -1 : Math.sign(d) || -1; const nah = G.st === 'play' && (fahrt ? e.x - G.cam.x < VW + 20 && d < -120 : Math.abs(d) < 780 && Math.abs(d) > 90 && Math.abs(p.y - e.y) < 330);
      e.rueck = Math.max(0, (e.rueck || 0) - dt); e.c = (e.c ?? (fahrt ? .7 : 1.1)) - (nah && !e.frei ? dt : 0); if (e.c > 1) e.lad = 0; else { if (!e.lad) Sound.tone({ f: 190, f2: 420, t: .55, v: .07, type: 'triangle' }); e.lad = 1; } e.wirf = Math.max(0, (e.wirf || 0) - dt);
      if (e.c <= 0) { e.c = fahrt ? 1.5 : GR().spuck; e.wirf = .25; e.rueck = .75; e.lad = 0; e.n = (e.n ?? (e.erst || 0)) + 1; const oben = e.n % 2 === 0; Sound.play('throw'); Sound.play('pop'); G.L.ents.push({ type: 'kugel', x: e.x + e.f * 50, y: e.y - 58, x0: e.x, y0: e.y, hoch: oben, frei: e.luft || Math.abs(p.y - e.y) > 70 ? 1 : 0, vx: e.f * (fahrt ? 90 : GR().kugel), vy: clamp((p.y - 50 - e.y + 58) / Math.max(1.4, Math.abs(d) / (fahrt ? 560 : 180)), -70, 90), t: 0 }); for (let i = 0; i < 6; i++) part({ x: e.x + e.f * 56, y: e.y - 60, vx: e.f * rand(40, 200), vy: rand(-60, 60), l: .4, r: rand(6, 12), c: '#fff', k: 'puff' }); }
      foe(e, 36, 82);
    },
    d(c, e, t) { // Timms Bilderfolgen: warten → aufladen → Backen voll → spucken → Rückstoß
      if (e.frei > 0 && Math.floor(t * 20) % 2) return; if (!e.luft && !e.sea) shadow(c, e.x, e.y - 2, 46);
      let n = 'wk', i = Math.floor(t * 6 + e.x0) % 6;
      if (e.rueck > .55) { n = 'ws'; i = 3; } else if (e.rueck > 0) { n = 'wr'; i = Math.min(5, Math.floor((.55 - e.rueck) / .55 * 6)); }
      else if (e.lad) { if (e.c > .32) { n = 'wl'; i = 1 + Math.min(4, Math.floor((1 - e.c) / .68 * 5)); } else { n = 'ws'; i = e.c > .16 ? 1 : 2; } }
      const s = 1 + Math.sin(t * 3 + e.x0) * .02; c.save(); c.translate(e.x - e.f * (e.wirf || 0) * 36, e.y - 10 + Math.sin(t * 2.5 + e.x0) * 4); c.scale(e.f * s, s); put(c, n, 0, 0, i); c.restore(); }
  },
  kugel: {
    u(e, dt) {
      e.t += dt; e.x += e.vx * dt; const g = G.L.ground(e.x, G.t); if (!e.frei && g < 1e8) { const z = g - (e.hoch ? 86 : 24); if (Math.abs(g - e.y) > 200) e.frei = 1; e.y = lerp(e.y, z, 1 - Math.exp(-4.5 * dt)); } else e.y += e.vy * dt; if (e.t > 7 || g < e.y + 4) { E.kugel.weg(e); return; } if (Math.random() < .35) part({ x: e.x, y: e.y, l: .4, r: rand(3, 6), c: '#8a86b8', k: 'puff' });
      if (G.solid.some(q => !q.dead && Math.abs(q.x - e.x) < 38 && e.y > q.y - 60 && e.y < q.y) || G.sper.some(q => Math.abs(q.x - e.x) < q.hb + 2 && e.y < q.y - q.sp + 10)) { E.kugel.weg(e); return; }
      for (const p of G.P) { if (p.bub || p.ko) continue; const k = p.croc; if (k && Math.hypot(k.x - e.x, k.y - e.y) < 46) { E.kugel.weg(e); addStars(p, 1); return; } if (drauf(p, e.x, e.y, 32)) { E.kugel.weg(e); return; } if (near(p, { x: e.x, y: e.y + 13 }, 9, 24)) { E.kugel.weg(e); if (p.dash > 0) addStars(p, 1); else hurt(p, Math.sign(e.vx), KLEIN); return; } }
    },
    weg(e) { e.dead = 1; Sound.play('pop'); burst(e.x, e.y, 9, ['#8a86b8', '#cfcbee', '#5b5780'], { v: 240, k: 'puff' }); },
    d(c, e, t) { glow(c, e.x, e.y, 40, '#3a8cff', .35); put(c, 'wball', e.x, e.y, 0, 1.12 + Math.sin(t * 14) * .06, Math.sign(e.vx) || 1); }
  }
});

// ============ Landeplatz: Wer nach dem letzten Flug die Mitte trifft, bekommt am meisten ============
Object.assign(E, {
  landeplatz: {
    u(e, dt) {
      e.sq = Math.max(0, (e.sq || 0) - dt * 2);
      if (e.wandert && !e.steht) { const alt = e.x; e.tz = (e.tz || 0) + dt; e.x = e.x0 + Math.sin(e.tz * 1.1) * e.wandert; e.dreh = (e.dreh || 0) + (e.x - alt) / 13; }      // das Kissen rollt hin und her
      for (const p of G.P) {
        if (p.bub || p.ko) continue;
        if (p.x < e.x - 1500) { p.landung = 0; continue; }
        if (p.landung === e) continue;
        if (p.mode === 'kite') p.segelt = 1;      // vom Drachen oder Schirm: sanft hinuntergleiten, ↓ sinkt schneller
        if (!p.gr) { p.fliegt = 1; if (p.segelt && p.mode === 'foot') { p.vy = Math.min(p.vy, p.pad.d ? 620 : 230); p.rv = p.rot = 0; if (!e.tipp) { e.tipp = 1; UI.hint('↓ schneller sinken'); } } continue; }
        if (p.segelt && p.mode === 'foot') p.segelt = 0;
        if (!p.fliegt || p.x < e.x - 700) continue;
        const d = Math.abs(p.x - e.x); p.landung = e; e.steht = 1; const n = d < 60 ? 10 : d < 150 ? 5 : d < 330 ? 2 : 1; e.sq = 1; addStars(p, n); pop(e.x, e.y - 210 - Math.max(0, G.P.indexOf(p)) * 56, n === 10 ? 'Punktlandung! +10' : n === 5 ? 'Stark! +5' : n === 2 ? 'Gelandet! +2' : 'Knapp daneben! +1', '#ffe14a', n === 10 ? 46 : 36); Sound.play(n === 10 ? 'win' : 'trick'); shake(n > 2 ? 5 : 2); burst(p.x, p.y - 40, n * 4, ['#ffe14a', '#fff', '#ff7d92'], { k: 'star', v: 420 });
        if (e.koenig && n === 10 && G.L.ents.filter(r => r.type === 'ring' && r.x > e.x - 1300 && r.x < e.x).every(r => r.done)) { addStars(p, 20); setTimeout(() => G.st === 'play' && pop(e.x, e.y - 330, 'Hafenkönig! +20', '#8ff0ff', 54), 500); Sound.tone({ f: 98, t: 1.5, v: .16, type: 'sawtooth', d: .3 }); Sound.tone({ f: 147, t: 1.5, v: .1, type: 'sawtooth', d: .3 }); }
        if (e.glocke) for (let i = 0; i < 5; i++) { Sound.tone({ f: i & 1 ? 392 : 523, t: .9, v: .07, type: 'sine', d: .2 + i * .34 }); Sound.tone({ f: i & 1 ? 1046 : 1396, t: .5, v: .025, type: 'sine', d: .2 + i * .34 }); }      // die Kirche läutet
        if (e.art === 'decke') for (let i = 0; i < 3; i++) setTimeout(() => G.st === 'play' && Sound.play('maeh', 300 + i * 70), 200 + i * 190);
      }
    },
    d(c, e, t) { // flache Scheibe in Bodenlage, von der Seite gesehen
      const s = 1 + (e.sq || 0) * .12, F = { sand: ['#fff6dc', '#ff8a3c', '#fff6dc', '#ffe14a'], decke: ['#e8344a', '#fff', '#e8344a', '#ffe14a'], matte: ['#2f6fe0', '#fff', '#2f6fe0', '#ffe14a'] }[e.art], g = G.L.ground(e.x, G.t); e.y = g;
      c.save(); c.translate(e.x, g - 3); if (e.art === 'matte') toon(c, [[rr(-152 * s, -20, 304 * s, 26, 9), '#1d3d86']], 4); if (e.wandert) for (const x of [-104, 0, 104]) { c.save(); c.translate(x, 2); c.rotate(e.dreh || 0); toon(c, [[el(0, 0, 13), '#ffb23e'], [rr(-10, -2, 20, 4, 2), '#8a4b12']], 3.4); c.restore(); } c.translate(0, e.art === 'matte' ? -19 : 0);
      [150, 104, 60, 26].forEach((r, i) => { const q = el(0, 0, r * s, r * .115); c.fillStyle = F[i]; c.fill(q); if (!i || i === 3) { c.strokeStyle = INK; c.lineWidth = 3; c.stroke(q); } }); c.restore();
      if (!G.P.some(p => p.landung === e)) { const y = g - 118 + Math.sin(t * 5) * 9; toon(c, [[pl(e.x - 11, y - 28, e.x + 11, y - 28, e.x + 11, y - 4, e.x + 26, y - 4, e.x, y + 24, e.x - 26, y - 4, e.x - 11, y - 4), '#ffe14a']], 3.6); }
    }
  },
  // Glühende Brocken rollen den Vulkan herunter; das Grollen und ein Leuchten am Rand warnen
  steinroller: {
    // Immer drei hintereinander im gleichen Takt, der dritte ist ein dicker Brocken
    u(e, dt) {
      e.s ||= []; e.c ??= .15; e.nr ??= 0; const L = G.L, p = G.P[0], g = stufe(), T = [2.5, 2.15, 1.95, 1.8][g], nah = p.x > e.x0 - 1700 && p.x < e.x0 - 90 && p.y > L.raw(e.x0) - 60;
      if (!nah) { e.c = .15; e.nr = 0; } else e.c -= dt; if (nah && e.c < .7 && !e.warn) { e.warn = 1; shake(3); Sound.play('boom'); }
      if (nah && e.c <= 0) { const dick = e.nr % 3 === 2; e.nr++; e.c = dick ? T + 1.2 : T; e.warn = 0; const k = dick ? 1.55 : 1; e.s.push({ x: e.x0, y: L.raw(e.x0) - 26 * k, r: 0, v: -160, k }); }
      for (const q of e.s) {
        q.v = Math.max(q.v - 420 * dt, -(290 + g * 20)); q.x += q.v * dt; q.r += q.v * dt / 28 / q.k; const b = L.raw(q.x); if (b === Infinity || q.x < e.x0 - 1700) { q.weg = 1; burst(q.x, q.y, 10, ['#ffd25e', '#ff7a28', '#5a3a48'], { v: 220, up: 140, g: 900 }); continue; } q.y = b - 25 * q.k;
        if (Math.random() < dt * 14) part({ x: q.x + 18, y: q.y + 12, vx: 60, vy: -60, l: .4, r: 5 * q.k, c: pick(['#ffb03a', '#ff7a28']), k: 'glow' });
        for (const k of G.P) if (!k.bub && !k.ko && Math.abs(k.x - q.x) < 14 + 24 * q.k) {
          if (k.y > q.y - 12 * q.k) { if (!q.traf) { q.traf = 1; hurt(k, -1, KLEIN); e.kette = 0; } }
          else if (!k.gr && !q.vor) { q.vor = 1; e.kette = (e.kette || 0) + 1; const n = q.k > 1 ? 5 : 2; addStars(k, n); pop(q.x, q.y - 150, n === 5 ? e.kette >= 3 ? 'Lavaspringer! +5' : 'Hoch drüber! +5' : '+2', '#ffb03a', n === 5 ? 44 : 34); Sound.tone({ f: 392 * 2 ** (Math.min(e.kette, 6) * 2 / 12), t: .3, v: .09, type: 'triangle' }); Sound.play('trick'); }
        }
      }
      e.s = e.s.filter(q => !q.weg);
    },
    d(c, e, t) {
      if (e.warn) glow(c, e.x0, G.L.raw(e.x0) - 20, 130 + 30 * Math.sin(t * 20), '#ff9a2a', .8);
      for (const q of e.s || []) { glow(c, q.x, q.y, 74 * q.k, '#ff8a2a', .7); c.save(); c.translate(q.x, q.y); c.scale(q.k, q.k); c.rotate(q.r); toon(c, [[pl(-28, -6, -17, -25, 6, -28, 26, -14, 28, 8, 13, 27, -12, 26, -27, 12), '#6b3547'], [pl(-17, -8, -5, -18, 9, -12, 3, -2, -9, 2), '#9c4d4a'], [pl(-10, 12, 4, 5, 16, 11, 5, 18), '#ff9a3a'], [pl(10, -8, 19, -5, 15, 3), '#ffcf4a']], 4); c.restore(); }
    }
  },
  // Hafenkran: Der Haken greift jeden, zieht ihn hoch und schwingt über das Wasser. Wer im richtigen Augenblick abspringt, fliegt durch die Ringe.
  kran: {
    // Winkel des Seils und seine Länge, z Sekunden nach dem Greifen
    seil(z) { const w = Math.max(0, z - .6) * 2.45, a = -.9 * Math.cos(w), r = lerp(660, 352, ease(sat(z / .95))); return { a, r, auf: Math.sin(w) > 0 }; },
    u(e, dt) {
      const py = e.boden - 560;
      for (const p of G.P) {
        if (p.bub || p.ko) { if (p.kran) p.kran = null; continue; }
        if (!p.kran) {
          if (p.x > e.x0 - 545 && p.x < e.x0 - 440 && p.kranLos !== e && e.boden - p.y < 320 && e.boden - p.y > -30) { p.kran = e; p.kz = 0; p.kj = p.pad.j; Sound.play('boing'); Sound.tone({ f: 180, f2: 420, t: .8, v: .08, type: 'square', lp: 900 }); pop(e.x0 - 470, e.boden - 330, 'Festhalten!', '#ffe14a', 40); }
          else { if (p.kranLos === e && p.gr && p.x < e.x0 - 700) p.kranLos = 0; continue; }
        }
        p.kz += dt; const { a, r, auf } = this.seil(p.kz), s = SIZE[p.who], hx = e.x0 + Math.sin(a) * r + p.i * 34, hy = py + Math.cos(a) * r, druck = p.pad.j && !p.kj; p.kj = p.pad.j;
        p.x = hx - 16 * s; p.y = hy + 146 * s; p.vx = p.vy = p.gvy = 0; p.gr = false; p.on = null; p.rot = p.rv = 0; p.tr = null; p.f = 1; p.dj = p.tj = false; p.coy = 0; p.tilt = 0; p.air = 0; p.pad.jp = 9;
        const reif = auf && a > .1, von = p.kz > 3.3 && a > .3;      // beim zweiten Schwung lässt der Haken von selbst los
        if (druck && !reif) { Sound.tone({ f: 200, t: .08, v: .05, type: 'square', lp: 600 }); }
        if (druck && reif || von) {
          const q = von && !druck ? 0 : sat(1 - Math.abs(a - .56) / .34); p.kran = null; p.kranLos = e; p.vx = 640 + 260 * q; p.vy = -620 - 300 * q; p.dj = true; p.schwung = 1; p.air = .2; Sound.play('boing');
          if (q > .6) { addStars(p, 5); pop(p.x, p.y - 210, 'Perfekter Absprung! +5', '#8ff0ff', 44); Sound.play('trick'); burst(p.x, p.y - 80, 22, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 380 }); } else if (druck) pop(p.x, p.y - 190, 'Hui! +2', '#ffe14a', 34), addStars(p, 2);
        }
      }
    },
    d(c, e, t) {
      const py = e.boden - 560; put(c, 'kran', e.x0, py); const wer = G.P.filter(p => p.kran === e);
      const seil = (a, r, dx) => { c.save(); c.translate(e.x0 + dx * .3, py + 26); const X = Math.sin(a) * r + dx * .7, Y = Math.cos(a) * r - 26, w = Math.atan2(X, Y), L = Math.hypot(X, Y); c.rotate(-w); ln(c, INK, 8, 0, 0, 0, L - 108); ln(c, '#dfe7f2', 3.4, 0, 0, 0, L - 108); c.translate(0, L); put(c, 'khaken', 0, 0); c.restore(); };
      if (wer.length) for (const p of wer) { const { a, r, auf } = E.kran.seil(p.kz); seil(a, r, p.i * 34); if (auf && a > .25 && a < .82) glow(c, p.x + 16, p.y - 90, 130, '#8ff0ff', .7); }
      else { seil(-.9 + Math.sin(t * 1.8) * .012, 660, 0); gpfeil(c, 'rechts', e.x0 - 640, e.boden - 190, t); }
    }
  },
  // Über den Dächern: Wer den ganzen Hochweg ohne Bodenkontakt schafft, bekommt eine Belohnung
  hochkette: {
    // Zähler je Brett und Seil, damit die Kette sichtbar wird
    u(e) {
      for (const p of G.P) {
        if (p.bub || p.ko) { p.hk = 0; continue; } const oben = G.L.raw(p.x) - p.y, drin = p.x > e.von + 60 && p.x < e.bis - 300;
        if (p.gr && !p.on) { if (p.hk && p.x > e.bis - 760 && !e.fertig) { e.fertig = 1; addStars(p, 10); pop(p.x, p.y - 220, 'Hochseilkünstler! +10', '#8ff0ff', 50); Sound.play('win'); burst(p.x, p.y - 90, 34, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 440 }); } else if (p.hk && p.hk.size > 2 && drin) { pop(p.x, p.y - 150, 'Nochmal!', '#ffe0a0', 30); Sound.tone({ f: 330, f2: 220, t: .25, v: .07, type: 'triangle' }); } p.hk = 0; }
        else if (!p.hk && p.x > e.von && p.x < e.von + 900 && p.on && oben > 180) { p.hk = new Set(); if (!e.fertig) pop(p.x, p.y - 190, 'Schaffst du es ohne Boden?', '#8ff0ff', 36); }
        if (p.hk && p.on && !e.fertig && drin && !p.hk.has(p.on)) { p.hk.add(p.on); const n = p.hk.size; if (n > 1) UI.kette(n, 'Bretter!'); Sound.tone({ f: 392 * 2 ** ([0, 2, 4, 7, 9][(n - 1) % 5] / 12 + Math.floor((n - 1) / 5)), t: .2, v: .07, type: 'triangle' }); }
      }
    }, d() { }
  },
  // Wer unten im Becken nicht weiterkommt, dem zeigt nach fünf Sekunden ein Glühwürmchen den Weg nach oben
  lotse: {
    u(e, dt) { const unten = e.wer = G.P.find(p => !p.bub && !p.ko && p.x > e.von && p.x < e.bis && p.y > e.tief); e.n = unten ? (e.n || 0) + dt : 0; },
    d(c, e, t) {
      if (!(e.n > 5)) return; let x, y, r, a = sat(e.n - 5), spur;
      if (e.nah) {      // bleibt beim Kind, eilt höchstens 230 voraus und wartet
        const p = e.wer || G.P[0], W = e.weg, i = W.reduce((b, w, i) => Math.hypot(w[0] - p.x, w[1] - p.y) < Math.hypot(W[b][0] - p.x, W[b][1] - p.y) ? i : b, 0), z = W[Math.min(W.length - 1, Math.hypot(W[i][0] - p.x, W[i][1] - p.y) < 150 ? i + 1 : i)], X = z[0] - p.x, Y = z[1] - p.y + 70, L = Math.hypot(X, Y) || 1, m = Math.min(230, L) * (.55 + .45 * ease(.5 - .5 * Math.cos(t * 2.6)));
        r = Math.atan2(Y, X); x = p.x + X / L * m; y = p.y - 70 + Y / L * m + Math.sin(t * 7) * 6; spur = j => [x - Math.cos(r) * j * 14, y - Math.sin(r) * j * 14];
      } else { const W = e.weg, u = (e.n - 5) * .75 % (W.length + .6), i = Math.min(W.length - 2, Math.floor(u)), k = ease(sat(u - i)), q = j => [lerp(W[i][0], W[i + 1][0], j), lerp(W[i][1], W[i + 1][1], j)]; [x, y] = q(k); y += Math.sin(t * 7) * 6; r = Math.atan2(W[i + 1][1] - W[i][1], W[i + 1][0] - W[i][0]); a *= sat((W.length + .6 - u) * 3); spur = j => q(Math.max(0, k - j * .09)); }
      c.save(); c.globalAlpha = a; for (let j = 1; j < 6; j++) { c.fillStyle = '#f4ff9a'; dot(c, ...spur(j), 7 - j); }
      glow(c, x, y, 90, '#e1fd6a', .85); toon(c, [[el(x - 11, y - 9, 8, 14, -.8), '#cbfff4'], [el(x + 11, y - 9, 8, 14, .8), '#cbfff4'], [el(x, y + 4, 12, 14), '#ffdf40'], [el(x, y - 9, 8), '#264064']], 3);
      c.translate(x + Math.cos(r) * 52, y + Math.sin(r) * 52); c.rotate(r); toon(c, [[pl(-22, -8, 2, -8, 2, -21, 24, 0, 2, 21, 2, 8, -22, 8), '#ffe14a']], 3.6); c.restore();
    }
  },
  // Anlauf für den letzten Sprung im Hafen: alle heben mit gleichem Schwung ab
  schwung: {
    // Wer genau auf der Rampenkante springt, fliegt höher und dreht sich. Im Flug regeln links und rechts die Weite.
    u(e) {
      for (const p of G.P) {
        if (p.bub || p.ko || p.x < e.x - 400) { p.anlauf = 0; continue; }
        if (p.x > e.x - 60 && p.x < e.kante && p.anlauf !== e) { p.anlauf = e; p.druck = -9; p.vx = Math.max(p.vx, 980); p.boost = Math.max(p.boost || 0, 1.1); Sound.play('dash'); burst(p.x, p.y - 20, 10, ['#8ff0ff', '#fff'], { k: 'star', v: 300 }); }
        if (p.anlauf !== e) continue;
        if (p.x < e.kante) { if (p.pad.jp < .05 && p.pad.j || p.pad.j && !p.warJ) p.druck = G.t; p.warJ = p.pad.j; const g = G.L.raw(p.x); if (p.x > e.kante - 330 && p.y < g) { p.y = g; p.vy = 0; p.gr = true; } continue; }      // die Rampe hält alle auf der Bahn
        if (p.weg !== e) {
          const gut = G.t - p.druck < .28; p.weg = e; p.gr = false; p.on = null; p.y = Math.min(p.y, G.L.raw(e.kante - 12)); p.vx = 900; p.vy = gut ? -1010 : -760; p.dj = !gut; p.gvy = 0; p.boost = 0; p.air = 0; p.rot = 0; p.tr = null;
          if (gut) { p.rv = TAU / .8; p.trick = 1; addStars(p, 3); pop(p.x, p.y - 170, 'Super Absprung! +3', '#8ff0ff', 42); Sound.play('trick'); shake(6); }
        }
        if (!p.gr && p.x < e.kante + 1500) p.vx = clamp(p.vx + (p.pad.r - p.pad.l) * 9, 560, 1080);
      }
    },
    d(c, e, t) { const y = G.L.ground(e.x, G.t) - 3; for (let i = 0; i < 3; i++) { const x = e.x - 50 + i * 40, a = .5 + .5 * Math.sin(t * 9 - i * 1.2); c.globalAlpha = .45 + .55 * a; toon(c, [[pl(x - 14, y, x + 6, y, x + 24, y - 12, x + 6, y - 24, x - 14, y - 24, x + 4, y - 12), '#ffe14a']], 3); } c.globalAlpha = 1; }
  }
});
