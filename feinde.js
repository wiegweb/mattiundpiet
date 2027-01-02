// ============ Grummels Bande und Captain Grummel ============
// Sprites von den Figurenbögen: GRA[name] = [x, y, w, h, ankerX, ankerY, mitteX, mitteY, Bildpunkte je Zeichenpunkt, Bogen]
// Welche Sorten kleiner Wolken in einem Level vorkommen. Sie wechseln sich entlang des Weges ab (wolkenSorten in levels.js) und unterscheiden sich nur im Aussehen.
const WART = { ost: ['w'], dus: ['w'], atl: ['abend', 'brise', 'stachel'], kor: ['brise', 'w', 'abend'], tur: ['w', 'brise', 'abend'], lan: ['feuer', 'stachel'], tha: ['abend', 'w', 'brise'], boss: ['blitz'], _t: ['w'] };
const wart = e => e.wa ??= (q => q[Math.floor(hash(e.x0 || 0) * q.length)])(WART[G.id] || WART._t);
const WCOL = { w: ['#ffe14a', '#c9d2ea'], stachel: ['#ffd98a', '#e8b266'], brise: ['#8ff0e0', '#ffffff'], abend: ['#ffc07a', '#c9a2ff'], feuer: ['#ff8a2a', '#ffd25e'], blitz: ['#d58bff', '#ffffff'] };
const gspr = (c, n, x, y, k) => { const f = GRA[n], s = k / f[8]; c.drawImage(IMG[f[9]], f[0], f[1], f[2], f[3], x - f[4] * s, y - f[5] * s, f[2] * s, f[3] * s); };   // Anker: Boden unter der Figur
const gmid = (c, n, x, y, k) => { const f = GRA[n], s = k / f[8]; c.drawImage(IMG[f[9]], f[0], f[1], f[2], f[3], x - f[6] * s, y - f[7] * s, f[2] * s, f[3] * s); };   // Anker: Körpermitte

function wisp(c, art, x, y, f, t, o = {}) { // Körpermitte bei x/y, schaut nach rechts (f=1)
  const s = (o.s || 1), q = Math.sin(t * 6 + (o.seed || 0)) * .035, i = Math.floor(t * (o.schnell ? 9 : 4) + (o.seed || 0)) & 1; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * f); c.scale(f * s * (1 + q), s * (1 - q)); if (o.a !== undefined) c.globalAlpha *= o.a;
  if (art === 'feuer' || art === 'blitz') glow(c, 0, 0, 78, WCOL[art][0], .34 + .1 * Math.sin(t * 9)); gmid(c, o.zap ? art + 'z' : art + (o.schnell ? 2 + i : i), 0, 0, 1.08); c.restore();
}
function funken(e, art, dt, y) { // Glut, Schnee oder kleine Blitze um den Wisp
  if (art === 'w' || art === 'abend' || Math.random() > dt * 14) return; const col = WCOL[art]; if (art === 'feuer') part({ x: e.x + rand(-34, 34), y: y - rand(0, 26), vy: rand(-90, -30), l: .7, r: rand(2, 4), c: pick(col), k: 'glow' }); else if (art === 'stachel' || art === 'brise') { if (Math.random() < .5) part({ x: e.x + rand(-38, 38), y: y + rand(0, 24), vx: rand(-20, 20), vy: rand(20, 60), g: 160, l: .8, r: rand(2, 4), c: pick(col), k: art === 'brise' ? 'spray' : 'dot' }); } else part({ x: e.x + rand(-40, 40), y: y + rand(-30, 30), l: .25, r: rand(3, 5), c: pick(col), k: 'glow' });
}
// Kontakt: draufspringen, durchsprinten, Croc-Treffer oder autsch
function foe(e, rx, ry, o = {}) {
  if (e.frei > 0) return; const b = { x: e.x, y: e.y + (o.oy || 0) };
  for (const p of G.P) {
    if (p.bub || p.ko) continue; const k = p.croc; if (k && !k.hit.has(e) && Math.abs(k.x - b.x) < rx + 30 && Math.abs(k.y - (b.y - ry * .5)) < ry * .5 + 32) { k.hit.add(e); treffer(e, p); return; }
    if (!near(p, b, rx + (p.wir && p.dash > 0 ? 44 : 0), ry)) continue; if (p.dash > 0 || p.stark > 0) { treffer(e, p, 9); return; }
    if (p.st) { treffer(e, p, 9); return; }
    if (p.vy > 30 && p.y < b.y - ry * .42) { const kt = p.mode === 'kite'; p.vy = kt ? -460 : p.pad.j ? -900 : -640; p.gr = false; p.on = null; p.dj = true; p.cut = false; if (!kt) p.y = Math.min(p.y, b.y - ry - 2); treffer(e, p); return; }
  }
  // Im selben Schritt kann der Bruder den Gegner noch von oben abfangen.
  for (const p of G.P) {
    if (p.bub || p.ko || !near(p, b, rx, ry)) continue;
    const dir = Math.sign(p.x - b.x) || -1; if (hurt(p, dir, o)) { const ride = !['foot', 'boss'].includes(p.mode); if (ride) { e.dead = 1; aufloesen(e); return; } if (o.wucht) { p.vx = dir * 470; p.vy = -560; p.hurt = .5; } }
  }
}
// Von oben auf ein Geschoss gesprungen? Dann abfedern wie bei Gegnern (Kugeln der Spucker, Grummels Steine)
function drauf(p, x, y, r) {
  if (p.gr || p.bub || p.ko || p.vy <= 30 || Math.abs(p.x - x) > r + p.w + 6 || p.y < y - r - 16 || p.y > y + r * .5) return false;
  const kt = p.mode === 'kite'; p.vy = kt ? -460 : p.pad.j ? -900 : -640; p.st = 0; p.on = null; p.dj = true; p.cut = false; p.sq = -.3; if (!kt) p.y = Math.min(p.y, y - r); addStars(p, 1); Sound.play('stomp'); pop(x, y - 70, '+1', '#ffe14a', 28); burst(x, y, 8, ['#ffe14a', '#fff'], { k: 'star', v: 260 }); return true;
}
function treffer(e, p, n = 1) { if (WESEN[e.type]) { if (e.frei > 0) return; e.hp = (e.hp ?? GR().zaeh) - (WESEN[e.type].einzeln ? 1 : p.stark > 0 ? 9 : n >= 9 && (p.dash <= 0 || p.wir || p.flug) ? 2 : 1); if (e.hp > 0) { e.frei = 1; e.getroffen = 1; if (p.dash > 0) p.inv = Math.max(p.inv, .7); Sound.play('stomp'); shake(6); G.stop = .05; burst(e.x, e.y - 50, 14, ['#ffe14a', '#fff'], { k: 'star', v: 300 }); pop(e.x, e.y - 150, `${e.hp}×`, '#ffe14a', 26); return; } kill(e, p); return; } e.hp = (e.hp ?? 1) - n; if (e.hp > 0) { e.frei = .45; e.wut = 1.3; Sound.play('stomp'); shake(5); G.stop = .05; burst(e.x, e.y - 50, 12, ['#ffe14a', '#fff'], { k: 'star', v: 280 }); pop(e.x, e.y - 118, '1×', '#ffe14a', 30); return; } kill(e, p); }
const aufloesen = e => { for (let i = 0; i < 9; i++) part({ x: e.x + rand(-30, 30), y: e.y - rand(-10, 40), vx: rand(-130, 130), vy: rand(-140, 40), l: .55, r: rand(9, 18), c: pick(['#8b90a8', '#c9d2ea', '#6a6f86']), k: 'puff' }); };
function kill(e, p) { e.dead = 1; Sound.play('stomp'); shake(5); G.stop = .045; aufloesen(e); burst(e.x, e.y - 20, 12, ['#fff', '#dfe9ff', '#ffe14a'], { v: 300 }); part({ x: e.x, y: e.y - 20, k: 'ring', r: 16, w: 7, l: .3, c: '#fff' }); const w = WESEN[e.type]; if (w) G.L.ents.push({ type: 'lieb', b: w.b, f: e.f, x: e.x, y: e.y, x0: e.x, y0: e.y }); else part({ x: e.x, y: e.y - 30, vy: -95, l: 2.2, k: 'happy' }); const k = p.kette = p.gr ? 1 : Math.min(4, (p.kette || 0) + 1), n = (w ? w.stern : e.type === 'knuff' ? 4 : 2) + (k - 1) * 2; addStars(p, n); pop(e.x, e.y - 74, '+' + n, k > 1 ? '#ffe14a' : '#fff', 30 + k * 5); if (k > 1) { pop(e.x, e.y - 128, k + 'er-Kette!', '#8ff0ff', 24 + k * 4); Sound.tone({ f: 520 * 1.26 ** k, f2: 700 * 1.26 ** k, t: .18, v: .1, type: 'triangle' }); burst(e.x, e.y - 40, 5 * k, ['#ffe14a', '#8ff0ff'], { k: 'star', v: 260 + 40 * k }); } }
const patrol = (e, v, weit, dt) => { // läuft hin und her, fällt nirgends herunter
  e.f = e.f || -1; if (e.pl === undefined) { e.pl = null; if (!e.g) for (const q of G.L.plats) if (e.x > q.x && e.x < q.x + q.w && Math.abs(q.y - e.y) < 12) e.pl = q; } const nx = e.x + e.f * v * dt; if (e.pl) { if (nx < e.pl.x + 24 || nx > e.pl.x + e.pl.w - 24) e.f *= -1; else e.x = nx; e.y = e.pl.y; } else { const g = G.L.ground(nx + e.f * 28, G.t); if (g === Infinity || Math.abs(g - e.y) > 36 || Math.abs(nx - e.x0) > weit || G.solid.some(q => !q.dead && Math.abs(q.x - nx) < 66 && Math.abs(q.y - e.y) < 50)) { e.f *= -1; if (Math.abs(nx - e.x0) > weit) e.f = Math.sign(e.x0 - e.x) || e.f; } else { e.x = nx; e.y = G.L.ground(e.x, G.t); } }
};
Object.assign(E, {
  // Wolkenwisp: schwebt knapp über dem Boden; ab und zu blitzt er kurz auf (erst Funken, dann Entladung)
  wisp: {
    u(e, dt) { e.frei = Math.max(0, (e.frei || 0) - dt); const art = wart(e), d = Math.abs(G.P[0].x - e.x); e.zt = (e.zt ?? 1.5 + hash(e.x0) * 2) - dt; if (e.zap > 0) e.zap -= dt; else { patrol(e, 66, 170, dt); if (e.zt < 0 && d < 420) { e.zap = .55; e.zt = 3.4 + hash(e.x0 + G.t) * 2; } } funken(e, art, dt, e.y - 40); foe(e, 32, 74); },
    d(c, e, t) { shadow(c, e.x, e.y - 4, 34); const b = Math.sin(t * 4 + e.x0) * 5; wisp(c, wart(e), e.x, e.y - 46 + b, e.f || -1, t, { seed: e.x0, zap: e.zap > 0, rot: e.zap > 0 ? Math.sin(t * 50) * .04 : .04 }); if (e.zap > 0) { glow(c, e.x, e.y - 44, 90, WCOL[wart(e)][0], .8); for (let i = 0; i < 2; i++) { const a = hash(Math.floor(t * 24) + i * 7) * TAU; ln(c, '#fff', 2.4, e.x + Math.cos(a) * 34, e.y - 46 + Math.sin(a) * 26, e.x + Math.cos(a + .3) * 48, e.y - 46 + Math.sin(a + .3) * 38, e.x + Math.cos(a) * 60, e.y - 46 + Math.sin(a) * 48); } } }
  },
  hover: { u(e, dt) { e.frei = Math.max(0, (e.frei || 0) - dt); e.y = e.y0 + Math.sin(G.ft * 1.7 + e.x0) * (e.amp || 44); funken(e, wart(e), dt, e.y); foe(e, 34, 62, { oy: 30 }); }, d(c, e, t) { wisp(c, wart(e), e.x, e.y, G.P[0].x > e.x ? 1 : -1, t, { seed: e.x0, s: 1.08, zap: (t * .8 + e.x0) % 3 < .5 }); if (e.pfeil && G.P.some(p => e.x - p.x < 760 && e.x - p.x > -60)) gpfeil(c, 'runter', e.x - 150, e.y - 40, t); } },
  // Flitzer: rast von rechts heran, Windstreifen kündigen ihn an
  flitz: { u(e, dt) { if (!e.on) { if (e.x - G.cam.x < VW + 60) e.on = 1; else return; } e.f = -1; e.x -= 150 * dt; e.y = e.y0 + Math.sin(G.ft * 2.6 + e.x0) * 30; if (Math.random() < dt * 24) part({ x: e.x + rand(30, 60), y: e.y + rand(-22, 22), vx: 90, l: .4, r: rand(4, 9), c: '#e6ecfa', k: 'puff' }); foe(e, 32, 54, { oy: 26 }); }, d(c, e, t) { for (let i = 0; i < 4; i++) { const y = e.y - 22 + i * 14, u = (t * 2.4 + i * .37) % 1; c.globalAlpha = .7 * (1 - u); ln(c, '#fff', 3, e.x + 44 + u * 40, y, e.x + 90 + u * 70, y); } c.globalAlpha = 1; wisp(c, wart(e), e.x, e.y, -1, t, { seed: e.x0, rot: .1, schnell: 1 }); } },
  // Donnerknuff: braucht zwei Treffer, stampft nach deutlichem Ausholen auf den Boden
  knuff: {
    u(e, dt) {
      e.hp = e.hp ?? 2; e.frei = Math.max(0, (e.frei || 0) - dt); e.wut = Math.max(0, (e.wut || 0) - dt); e.cd = Math.max(0, (e.cd ?? 1) - dt); const p = G.P.reduce((a, q) => Math.abs(q.x - e.x) < Math.abs(a.x - e.x) ? q : a), d = p.x - e.x;
      if (e.st) { e.st -= dt; if (e.st <= 0) { if (e.ph === 'aus') { e.ph = 'bumm'; e.st = .5; e.cd = 2.6; Sound.play('boom'); shake(9); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) part({ x: e.x + s * rand(20, 60), y: e.y - 5, vx: s * rand(120, 380), vy: rand(-120, 0), g: 100, l: .5, r: rand(8, 15), c: pick(['#fff', '#ffe9a0', '#b8b0a8']), k: 'puff' }); wogen(e.x, e.y, 340, 265); } else { e.st = 0; e.ph = ''; } } }
      else if (!e.frei) { patrol(e, e.wut > 0 ? 128 : 56, 150, dt); if (e.cd <= 0 && Math.abs(d) < 290 && Math.abs(p.y - e.y) < 90 && p.gr) { e.ph = 'aus'; e.st = .62; e.f = Math.sign(d) || 1; Sound.play('zap'); } } foe(e, 38, 86, { wucht: 1 });
    },
    d(c, e, t) { shadow(c, e.x, e.y - 2, 46); const aus = e.ph === 'aus', n = aus ? 'kz' : e.ph === 'bumm' ? 'k3' : ['k0', 'k1', 'k2', 'k1'][Math.floor(t * 7 + e.x0) & 3], j = aus ? Math.sin(t * 60) * 2.6 : 0, q = e.frei > 0 ? .24 : 0, s = aus ? 1.06 + .1 * (1 - e.st / .62) : 1; c.save(); c.translate(e.x + j, e.y + 3); c.scale((e.f || -1) * s * (1 + q * .6), s * (1 - q)); if (aus) glow(c, 0, -46, 110, '#ffe14a', .7); if (e.wut > 0) glow(c, 0, -46, 90, '#ff5a3a', .5); gspr(c, n, 0, 0, 1.06); c.restore(); }
  },
  // Wirbelwind: kreist und zieht heran
  wirbel: {
    u(e, dt) { e.frei = Math.max(0, (e.frei || 0) - dt); const a = G.ft * (e.v || 1.5) + e.x0; e.x = e.x0 + Math.cos(a) * (e.r || 110); e.y = e.y0 + 40 + Math.sin(a) * 34; for (const p of G.P) { const dx = e.x - p.x, dy = e.y - 50 - p.y + 50; if (!p.bub && !p.ko && p.dash <= 0 && p.mode === 'foot' && Math.abs(dx) < 240 && Math.abs(dy) < 170) { p.x += Math.sign(dx) * 74 * dt * (1 - Math.abs(dx) / 260); if (Math.random() < dt * 9) part({ x: p.x, y: p.y - rand(20, 90), vx: dx * 1.6, vy: -40, l: .5, r: 5, c: '#e6ecfa', k: 'puff' }); } } foe(e, 32, 84); },
    d(c, e, t) { shadow(c, e.x, e.y, 34, 300); c.save(); c.translate(e.x, e.y); c.rotate(Math.sin(t * 5 + e.x0) * .08); gspr(c, ['t1', 't2', 't3', 't2'][Math.floor(t * 9 + e.x0) & 3], 0, 0, 1.12); c.restore(); }
  },
  bolt: { u(e) { const u = ((G.ft / e.T + (e.ph || 0)) % 1 + 1) % 1; e.w = u > .5 && u < .84 ? (u - .5) / .34 : 0; e.z = u >= .84 && u < .93; if (e.z && !e.was && Math.abs(e.x - G.P[0].x) < 800) { Sound.play('zap'); shake(3); } e.was = e.z; if (e.z) for (const p of G.P) if (Math.abs(p.x - e.x) < 36 && p.y > e.y - 400 && !p.innen) hurt(p, Math.sign(p.x - e.x) || 1); }, d(c, e, t) { if (G.P.every(p => p.innen && e.x > p.innen.x0 && e.x < p.innen.x1)) return; if (e.w) { c.save(); const g = lg(c, 0, e.y - 380, 0, e.y, 'rgba(255,225,74,0)', 'rgba(255,225,74,.55)'); c.globalAlpha = .3 + e.w * .6; c.fillStyle = g; c.fillRect(e.x - 30, e.y - 380, 60, 382); c.strokeStyle = '#ffe14a'; c.lineWidth = 4; c.stroke(el(e.x, e.y, 34, 8)); c.restore(); } wisp(c, 'blitz', e.x + (e.w ? Math.sin(t * 60) * 2.5 : 0), e.y - 410 + Math.sin(t * 2 + e.x0) * 6, 1, t, { s: 1.1 }); if (e.z) { glow(c, e.x, e.y - 40, 150, '#fff2a0', 1); bolt(c, e.x, e.y - 370, e.y, 8, Math.floor(t * 30)); } } }
});

// ---------- Captain Grummel ----------
const PZ = { v0: .84, v1: .87, v3: .72, v4: .81, h1: 1.12, h2: 1.04, s0: 1.1, s1: 1.1, s2: 1.08, lieb: .84 };      // gleicht aus, dass Grummel nicht in jedem Bild gleich groß gemalt ist
const CGK = 2.3, HAND = [170, -92];      // Zeichenpunkte → Welteinheiten; Faust im Angriff
function drawBoss(c, b, t) { // b.pose: Bild aus dem Bogen, b.f: Blickrichtung (Bilder schauen nach rechts)
  const fr = b.fr || 0, sz = b.sz || 1, sq = b.sq || 0, n = b.pose || 'i' + (Math.floor(t * 5) & 3); c.save(); c.translate(b.x + (b.sh ? Math.sin(t * 70) * b.sh : 0), b.y); c.scale(sz * (1 + sq * .28), sz * (1 - sq * .32)); if (b.tl) c.rotate(b.tl);
  if (b.flash > 0 && Math.sin(t * 60) > 0) c.globalAlpha = .5; if (n === 'r2' || n === 'r3') glow(c, 0, -130, 230 + Math.sin(t * 20) * 26, '#ffc62f', .6); if (fr > .5) glow(c, 0, -130, 250, '#fff2c0', .5 * fr);
  const kranz = vorn => { if (b.st === 'dizzy' || b.st === 'ouch') for (let i = 0; i < 5; i++) { const q = t * 4 + i * TAU / 5; if (Math.sin(q) > 0 === !!vorn) put(c, 'star', Math.cos(q) * 118, -276 + Math.sin(q) * 22, Math.floor(t * 12 + i * 3) % 12, 1.05); } };      // Sterne kreisen um die Mütze, hinten verdeckt
  kranz(0); const Z = (k, a) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; const d = k.endsWith('-') ? -1 : 1; c.scale((k === 'lieb' ? 1 : b.f || 1) * d, 1); gspr(c, k.replace('-', ''), 0, 0, CGK * (PZ[k.replace('-', '')] || 1)); c.restore(); }; if (b.dreh8 !== undefined) gwirbel(c, b, t); else if (b.bild) { c.save(); c.scale(b.blick || 1, 1); put(c, b.bild.slice(0, -1), 0, 0, +b.bild.slice(-1)); c.restore(); } else if (b.dw && fr <= 0) { const i = ((Math.round(b.dw * 8) % 8) + 8) % 8; put(c, 'gdreh', 0, 0, i); } else Z(n, fr >= 1 ? 0 : 1); Z('lieb', fr);
  if (b.st === 'mag' && b.t < 1.5) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.globalAlpha = .75 * u; c.strokeStyle = '#ffd25e'; c.lineWidth = 5; c.beginPath(); c.arc((b.f || 1) * 148, -96, 150 * (1 - u) + 20, .2 * Math.PI, .8 * Math.PI); c.stroke(); c.globalAlpha = 1; }
  kranz(1);
  c.restore();
  if (b.arena) gnachher(c, b, t); if (b.finale) sternBild(c, b, t);
}
// Beim Abwechseln hat jedes Kind eigene Levelzonen. Die Herzen bleiben in
// der passenden Arena, Geschosse und laufende Angriffe kommen nicht mit.
function bossPause() {
  const b = G.boss;
  if (!b) return;
  if (b.st !== 'flucht') b.arena.rest = { hp: b.hp, beute: b.beute };
  G.boss = null;
  G.wallL = G.wallR = 0;
  G.hail = [];
  UI.boss(0, true);
}
function bossZone() {
  if (G.wallL) return G.boss.arena;
  const x = Math.max(0, ...G.P.map(p => p.bub || p.ko ? 0 : p.x)), z = zoneAt(x);
  if (!G.boss && G.L.flucht && x >= G.L.flucht && x < G.L.bossX) {
    // Nach einer Fahne oder einem Wechsel wieder vor den Kindern herlaufen.
    const gy = G.L.raw(G.L.bossX);
    G.boss = { st: 'flucht', hp: 1, max: GR().bossherz, t: 1, x: x + 220, y: gy - 210, gy, sz: .65 };
    UI.boss(1);
  }
  return z;
}
function mkBoss() {
  const arena = G.zone, x = arena.x + 650, gy = G.L.raw(x), finale = arena.x === G.L.bossX;
  G.wallL = arena.x + 40;
  G.wallR = arena.x + 1260;
  for (const q of G.P) if (q.x < G.wallL - 60 && !q.bub && !q.ko) bubble(q, G.wallL + 70, gy - 130);
  const max = GR().bossherz, alt = G.boss;
  G.boss = { arena, finale, x: alt?.x ?? x, y: alt?.y ?? gy - 800, gy, st: 'intro', t: 0,
    hp: max, max, n: 0, look: 0, sq: 0, fr: 0, sz: alt?.sz ?? 1, f: -1, pose: 'i0',
    beute: 0, ...arena.rest };
  G.hail = [];
  UI.boss(finale && !arena.rest ? 1 : G.boss.hp);
  if (finale) UI.hint((arena.rest ? '' : 'Grummel lädt sich auf! ') + 'Spring über die Welle und auf den großen Stern!');
}
function fluchtStart(b) {
  // Der Rückweg durch die erste Arena bleibt offen, auch nach einem K. o.
  G.L.flucht = b.arena.x;
  b.arena.mode = 'foot';
  b.arena.karte = null;
  G.wallL = G.wallR = 0;
  G.hail = [];
  for (const e of G.L.ents) if (e.verstaerkung) e.dead = 1;
  b.st = 'flucht'; b.t = 0; b.dw = 0; b.f = 1;
  Sound.play('geyser');
  UI.hint('Grummel flieht und will neue Kraft holen! Hinterher!');
}
function fluchtStep(b, dt) {
  const vorn = Math.max(G.L.flucht, ...G.P.map(p => p.ko || p.bub ? 0 : p.x));
  const ziel = Math.min(G.L.bossX + 340, G.cam.x + VW - 105, vorn + Math.min(VW * .34, 385));
  b.t += dt; b.staunt = Math.max(0, (b.staunt || 0) - dt); staunen(b, vorn);
  // Alle paar Sekunden geht ihm die Puste aus: Dann sackt er herunter und lässt sich einholen.
  b.puste = (b.puste ?? 4) - dt; if (b.puste < -2.8) b.puste = rand(3.5, 5); const matt = b.puste < 0 && b.x < G.L.bossX - 500, boden = G.L.raw(b.x);
  if (matt && !b.matt) pop(b.x, b.y - 130, 'Puuuh …', '#fff', 30, 1.2); b.matt = matt; b.klau = Math.max(0, (b.klau || 0) - dt);
  if (b.klau <= 0) for (const q of G.P) if (!q.bub && !q.ko && q.vy > 0 && Math.abs(q.x - b.x) < 88 && q.y > b.y - 170 && q.y < b.y - 20) {
    b.klau = 2.5; b.puste = 4; q.vy = -760; q.st = 0; q.gr = false; q.on = null; q.dj = true; b.sq = .5; addStars(q, 5); Sound.play('bosshit'); pop(b.x, b.y - 150, '+5', '#ffe14a', 44, 0, 'star'); burst(b.x, b.y - 90, 20, ['#ffe14a', '#fff'], { k: 'star', v: 380 });
  }
  const v = clamp((ziel - b.x) * 7, 0, 900) * (matt ? .06 : b.staunt > 0 ? .55 : 1);
  b.x += v * dt;
  b.y = lerp(b.y, matt && boden < 1e8 ? boden - 70 : b.gy - 245 - Math.abs(Math.sin(b.t * 6)) * 65, 1 - Math.exp(-(matt ? 4 : 7) * dt));
  b.sz = lerp(b.sz, .62, 1 - Math.exp(-4 * dt));
  b.f = v > 45 ? 1 : -1;
  b.pose = b.staunt > 0 ? b.still ? 'gw' + Math.floor(b.t * 6) % 3 : 'v1' : v > 45 ? 'm' + Math.floor(b.t * 12) % 5 : 'i' + Math.floor(b.t * 5) % 4;
  b.flash = Math.max(0, (b.flash || 0) - dt);
  b.sq = Math.sin(b.t * 12) * .12;
  if (Math.random() < dt * 22) part({ x: b.x - 65, y: b.y - rand(10, 78), vx: -110, vy: 60, l: .45, k: 'star', r: rand(4, 9), w: 6, c: pick(['#fff', '#ffd23e']) });
}

// Finale: Grummel lädt seine Faust auf und schickt Bodenwellen los.
// Der große Stern lässt sich wie eine Spuckkugel zurückspringen.
function sternDuell(b, p, dt, fly, go) {
  const mitte = b.arena.x + 650, rage = b.max - b.hp, ez = GR().boss;
  if (b.st === 'laden') {
    if (!b.c) {
      b.c = 1; b.f = p.x < mitte ? -1 : 1; b.n++;
      b.wellen = []; b.nachwelle = false;
      Sound.play('zap');
    }
    const u = sat(b.t / (1.45 * ez));
    fly(mitte - b.f * 418, b.gy - 174, 4);
    b.pose = 'r' + Math.min(3, Math.floor(u * 4));
    b.sh = u * 5;
    b.seite = b.f;
    if (u >= 1) go(['stern', 'feld', 'kugel', 'pust'][rage] && b.hp > 1 ? ['stern', 'feld', 'kugel', 'pust'][rage] : b.max > 1 ? 'zap' : 'stern');      // vor jedem Stern ein anderer Angriff, vor dem letzten drei Blitze
  } else if (b.st === 'stern') {
    const doppelt = rage >= (stufe() < 2 ? 2 : 0), zange = rage >= [9, 3, 2, 1][stufe()];      // zange: die zweite Welle kommt von der anderen Seite
    b.zange = zange; b.nachwelle = doppelt && b.t > .6 * ez && b.t <= 1.5 * ez;
    b.pose = b.t < .5 ? 'a3' : 'i' + Math.floor(G.ft * 5) % 4;
    if (!b.c && (!b.abwehr || b.t > .8) || (doppelt && b.c === 1 && b.t > 1.5 * ez)) {
      b.c++;
      const s = zange && b.c === 2 ? -b.f : b.f, x = s < 0 ? G.wallR + 80 : G.wallL - 80;
      b.wellen.push({ f: s, x, x0: x, y: b.gy, weit: 1410, v: (475 + rage * 24) / ez });
      Sound.play('boom'); shake(6);
    }
    for (const w of b.wellen) if (!w.dead) E.woge.u(w, dt);
    if (!b.stern && b.t > 1.25 * ez) {
      const x = mitte + b.f * (rage % 2 ? -190 : 270);
      b.stern = { x, y: b.gy - 64 };
      burst(x, b.stern.y, 12, ['#ffe14a', '#fff'], { k: 'star' });
    }
    const s = b.stern;
    if (s && rage) { // von Runde zu Runde lebhafter: erst rutscht der Stern hin und her, dann hüpft er auch
      s.mx ??= s.x; s.t = (s.t || 0) + dt; s.x = s.mx + Math.sin(s.t * 1.7) * [0, 70, 110, 140, 150][Math.min(4, rage)] * (stufe() ? 1 : .5); s.y = b.gy - 64 - (rage > 1 ? Math.abs(Math.sin(s.t * 2.4)) * (stufe() ? 90 : 40) : 0);
    }
    if (s) for (const q of G.P) if (drauf(q, s.x, s.y, 50)) {
      s.x0 = s.x; s.y0 = s.y;
      b.wellen = [];
      go('zurueck'); Sound.play('throw');
      return;
    }
    if (b.t > (doppelt ? 4.7 : 3.8) * ez) {
      b.stern = null;
      UI.hint('Spring von oben auf den großen Stern!');
      go('laden');
    }
  } else if (b.st === 'zurueck') {
    const s = b.stern, u = sat(b.t / .6);
    b.pose = 'h1';
    s.x = lerp(s.x0, b.x, u);
    s.y = lerp(s.y0, b.y - 115, u) - Math.sin(Math.PI * u) * 130;
    if (Math.random() < dt * 42) part({ x:s.x, y:s.y, k:'star', r:8, l:.32, c:'#ffe14a', w:8 });
    if (u >= 1) {
      burst(s.x, s.y, 26, ['#fff', '#ffe14a', '#bcd6ff'], { k: 'star', v: 480 });
      if (b.hp === 1 && b.max > 1 && !b.abwehr) { // Beim letzten Herz schlägt er den Stern einmal zurück: noch ein Ballwechsel!
        b.abwehr = 1; b.stern = null; b.wellen = []; b.nachwelle = false; b.sq = .5; shake(12); Sound.play('boom'); pop(b.x, b.y - 190, 'Abgewehrt! Noch mal!', '#ffe14a', 46); go('stern'); return;
      }
      b.stern = null;
      bossTreffer(b);
      if (b.hp <= 0) bossOver();
      else go('ouch');
    }
  }
}
function sternBild(c, b, t) {
  c.save();
  if ((b.st === 'laden' && b.c) || (b.st === 'stern' && (b.nachwelle || b.abwehr && !b.c))) {
    const x = (b.st === 'stern' && b.zange && b.c ? -b.f : b.f) < 0 ? G.wallR : G.wallL;
    glow(c, x, b.gy - 30, 120, '#ff4455', .85);
    schrift(c, '!', x, b.gy - 40, 74, '#fff');
  }
  for (const w of b.wellen || []) if (!w.dead) {
    glow(c, w.x, w.y - 22, 96, '#63ccff', .9);
    E.woge.d(c, w, t);
  }
  const s = b.stern;
  if (s) {
    glow(c, s.x, s.y, 124, '#ffd23e', .9);
    put(c, 'star', s.x, s.y, 0, 2.7 + Math.sin(t * 7) * .16);
    if (b.st === 'stern') {
      c.translate(s.x, s.y - 100 + 7 * Math.sin(t * 6));
      toon(c, [[pl(-11,-28,11,-28,11,-4,25,-4,0,20,-25,-4,-11,-4), '#fff']], 4);
    }
  }
  c.restore();
}
function bossTreffer(b) {
  UI.boss(--b.hp);
  b.ouch = 1.2; b.flash = .8; b.sq = .7;
  Sound.play('bosshit'); shake(16); G.stop = .1;
}
const RUNDE = ['zap', 'aim', 'huepf', 'kugel', 'pust', 'wirbel', 'feld', 'mag'];      // die neuen Angriffe stehen in grummel.js
// Zu Beginn die feste Reihe zum Lernen, ab dem zweiten Treffer gemischt: jeder Angriff einmal je Runde, nie zweimal derselbe. Dazu kommen die drei Wirbel.
function angriff(b, rage) {
  const n = b.n++; if (rage < 2) return b.vor = RUNDE[n % RUNDE.length];
  if (!b.sack?.length) { do b.sack = [...RUNDE, 'klon'].map(a => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map(a => a[1]); while (b.sack[0] === b.vor); }
  return b.vor = b.sack.shift();
}
// Ab Schwer zieht der Magnet nicht nur: ein Blitz zielt dabei auf den Boden, auf dem das Kind gerade steht.
function magnetblitz(b, p, dt, rage) {
  if (stufe() < 2 || rage < 1) return;
  if (b.t < .3) { b.z = null; return; }
  if (!b.z && b.t < .5) b.z = { x: clamp(p.x, G.wallL, G.wallR), t: 0 };
  if (!b.z) return;
  b.z.t += dt; const u = b.z.t / 1.25, z = u >= .8 && u < 1; b.z.w = u < .8 ? u / .8 : 0; b.z.f = z;
  if (z && !b.z.on) { b.z.on = 1; Sound.play('zap'); Sound.play('thunder'); shake(8); }
  if (z) for (const q of G.P) if (Math.abs(q.x - b.z.x) < 44) hurt(q, Math.sign(q.x - b.z.x) || 1);
  if (u >= 1) b.z = null;
}
function bossStep(dt) {
  const b = G.boss;
  if (!b) return;
  if (b.st === 'flucht') return fluchtStep(b, dt);
  const T = G.P.filter(p => !p.ko && !p.bub);
  // Solange alle ausruhen, darf der Magnet keine weiteren Sterne abziehen.
  if (!T.length && b.hp > 0) return;
  // Erst anfliegen, dann dasselbe Kind angreifen. Die nächste Runde beginnt
  // beim Bruder, damit sich auch Blitze und Steine auf beide verteilen.
  const nr = b.st === 'hover' ? b.n : Math.max(0, b.n - 1);
  const ziel = b.finale ? b.n : nr + Math.floor(nr / RUNDE.length);
  const p = T[ziel % 2] || T[0] || G.P[0], rage = b.max - b.hp, ez = GR().boss;
  b.t += dt; b.sq = lerp(b.sq, 0, 1 - Math.exp(-8 * dt)); b.ouch = Math.max(0, (b.ouch || 0) - dt); b.flash = Math.max(0, (b.flash || 0) - dt); b.sh = 0; b.tl = lerp(b.tl || 0, 0, .1); b.bild = b.dreh8 = undefined; b.pfeile = null; const go = s => { gaufraeumen(b); if (s !== 'dizzy' && s !== 'ouch') b.weit = !!GRUHE[s]; b.st = s; b.t = 0; b.c = 0; }, ox = b.x;
  const fly = (tx, ty, k = 2.2) => { b.x = lerp(b.x, clamp(tx, G.wallL + 110, G.wallR - 110), 1 - Math.exp(-k * dt)); b.y = lerp(b.y, ty, 1 - Math.exp(-k * dt)); }; let sz = 1; const treff = q => Math.abs(q.x - b.x) < 128 && q.vy > 0 && q.y > b.y - 290 && q.y < b.y - 50, seq = (s, v) => s[Math.floor(G.ft * v) % s.length];
  if (['hover', 'zap', 'mag'].includes(b.st) || GRUHE[b.st] && b.st !== 'klon') for (const q of G.P) if (treff(q) && !q.bub && !q.ko) { q.vy = -620; q.st = 0; q.dj = true; q.gr = false; q.on = null; b.sq = .35; Sound.play('boing'); }      // schwebend federt er nur
  if (!b.finale && !['zap', 'mag', 'wirbel', 'kugel', 'pust', 'huepf'].includes(b.st) && Math.abs(p.x - b.x) > 60) b.f = p.x > b.x ? 1 : -1;
  b.dw = 0;      // Drehung um die eigene Achse in ganzen Umdrehungen, gemalt in acht Ansichten (gdreh)
  switch (b.st) {
    case 'kugel': case 'pust': case 'feld': case 'huepf': case 'klon': GA[b.st](b, p, dt, { fly, go, rage, ez }); if (b.finale && b.st === 'stern') b.f = b.seite; if (G.boss !== b || b.st === 'flucht') return; break;
    case 'laden': case 'stern': case 'zurueck': sternDuell(b, p, dt, fly, go); break;
    case 'intro': if (b.finale && !b.arena.rest) { const n = Math.min(b.max, 1 + Math.floor(b.t / 1.7 * b.max)); if (n > (b.voll || 1)) { b.voll = n; UI.boss(n); Sound.tone({ f: 260 + n * 70, f2: 330 + n * 70, t: .16, v: .09, type: 'square', lp: 1600 }); burst(b.x, b.y - 110, 10, ['#ffd25e', '#fff'], { k: 'glow', v: 300 }); } } b.pose = seq(['i0', 'i1', 'i2', 'i3'], 5); if (b.t < 1.5) b.dw = 3 * (1 - (1 - b.t / 1.5) ** 2) + .01; fly(b.arena.x + 650, b.gy - 180, 1.6); if (b.t > .9 && !b.said) { b.said = 1; Sound.play('thunder'); shake(12); if (!b.finale) pop(b.x, b.y - 300, 'HAR HAR!', '#fff', 34); } if (b.t > 1.9) go(b.finale ? 'laden' : 'hover'); break;
    case 'hover': fly(p.x + Math.sin(G.ft * 1.6) * 190, b.gy - 188 + Math.sin(G.ft * 2.4) * 16, 1.5 + rage * .15); b.tl = lerp(b.tl, clamp((p.x - b.x) / 1500, -.1, .1), .1); { const v = (b.x - ox) / Math.max(dt, .0005), r = v > 0 ? 1 : -1; if (Math.abs(v) > 90) { if (b.fr0 !== r) { if (b.fr0) b.dreh = .34; b.fr0 = r; } b.f = r; } b.dreh = Math.max(0, (b.dreh || 0) - dt); if (b.dreh > 0) { const u = b.dreh / .34; b.dw = .001 + (b.f < 0 ? 1 - u : u) * .5; } b.pose = Math.abs(v) > 90 ? seq(['m0', 'm1', 'm2', 'm3', 'm4'], 10) : seq(['i0', 'i1', 'i2', 'i3'], 5); } if (b.t > (1.05 - rage * .07) * ez) go(angriff(b, rage)); break;
    case 'zap': { // Blitzhand: Streifen am Boden warnt, dann schlägt es ein
      const N = b.finale ? 3 : 2 + Math.min(3, Math.ceil(rage * .7)), per = b.finale ? Math.max(1.05, 1.15 * ez) : 1.0 * ez - rage * .06; fly(b.x, b.gy - 196, 2); const i = Math.floor(b.t / per); if (i >= N) { b.z = null; if (b.finale) b.f = b.seite; go(b.finale ? 'stern' : 'hover'); break; } if (b.c !== i + 1) { b.c = i + 1; b.z = { x: clamp(p.x + p.vx * .25, G.wallL, G.wallR), t: 0 }; b.f = b.z.x > b.x ? 1 : -1; } b.z.t += dt; const u = b.z.t / per; b.pose = u < .3 ? 'a0' : u < .56 ? 'a1' : u < .72 ? 'a2' : u < .9 ? 'a3' : 'a1'; b.z.w = u < .72 ? u / .72 : 0; const z = u >= .72 && u < .9; if (z && !b.z.on) { b.z.on = 1; Sound.play('zap'); Sound.play('thunder'); shake(8); } b.z.f = z; if (z) for (const q of G.P) if (Math.abs(q.x - b.z.x) < 44) hurt(q, Math.sign(q.x - b.z.x) || 1); break; }
    case 'mag': { // Magnet: zieht Steine, Sterne und Spieler an, dann fliegen die Steine zurück
      magnetblitz(b, p, dt, rage); fly(b.x, b.gy - 196, 2); if (b.t < .1) b.f = p.x > b.x ? 1 : -1; const hx = b.x + b.f * 150, hy = b.y - 96, n = 3 + rage, wt = (b.t - 1.5) % .3; b.pose = b.t < .5 ? 'c0' : b.t < 1.1 ? 'c1' : b.t < 1.5 ? 'c2' : b.t > 1.5 + n * .3 ? 'i0' : wt < .14 ? 'a2' : 'c3'; if (b.t < 1.5) { if (Math.random() < dt * 26) { const x = clamp(hx + rand(-260, 260), G.wallL, G.wallR); part({ x, y: b.gy - 6, vx: (hx - x) * 1.7, vy: (hy - b.gy) * 1.7, l: .58, k: 'stein', r: rand(9, 15), w: rand(-6, 6) }); } for (const q of T) if (q.dash <= 0) q.x = clamp(q.x + Math.sign(b.x - q.x) * 95 * dt * (Math.abs(b.x - q.x) > 60 ? 1 : 0), G.wallL, G.wallR); if (b.t > .3 + b.c * .22 && b.c < 4) { b.c++; Sound.tone({ f: 180 + b.c * 60, f2: 420, t: .2, v: .08, type: 'triangle' }); if (G.stars > 0) { G.stars--; b.beute++; UI.hud(); part({ x: p.x, y: p.y - 60, vx: (hx - p.x) * 1.7, vy: (hy - p.y + 60) * 1.7, l: .58, k: 'star', r: 9, c: '#ffd23e', w: 8 }); } } } else { const i = Math.floor((b.t - 1.5) / .3); if (i < n && b.w !== b.n * 20 + i) { b.w = b.n * 20 + i; b.sq = .25; Sound.play('throw'); G.hail.push({ x: hx, y: hy, vx: clamp((p.x - hx + rand(-170, 170)) / 1.0, -430, 430), vy: -300, n: 0, r: 0 }); } if (b.t > 2.2 + n * .3) go('hover'); } break; }
    case 'aim': b.pose = ['r0', 'r1', 'r2', 'r3'][Math.min(3, Math.floor(b.t / .3))]; fly(p.x, b.gy - 212, b.t < .8 ? 5 : .1); b.sh = b.t > .6 ? 5 : 0; if (Math.random() < dt * 30) { const a = rand(0, TAU); part({ x: b.x + Math.cos(a) * 170, y: b.y - 110 + Math.sin(a) * 130, vx: -Math.cos(a) * 330, vy: -Math.sin(a) * 250, l: .42, r: 6, c: '#ffd25e', k: 'glow' }); } if (b.t > 1.3 * ez) go('slam'); break;
    case 'slam': b.pose = 'r3'; b.v = (b.c ? b.v : 0) + 5200 * dt; b.c = 1; b.y += b.v * dt; b.sq = -.3; for (const q of G.P) if (Math.abs(q.x - b.x) < 100 && q.y > b.y - 150 && q.y - 80 < b.y) hurt(q, Math.sign(q.x - b.x) || 1); if (b.y >= b.gy) { b.y = b.gy; b.sq = .9; Sound.play('boom'); shake(20); staub(b); go('dizzy'); b.lang = 0; } break;
    case 'wirbel': // als Wirbelsturm quer durch die Arena – drüberspringen (nur der Fuß trifft) oder auf eine Wolke retten
      b.pose = b.t < .35 ? 's0' : b.t < .7 ? 's1' : b.t < 1.1 ? 's2' : 's3'; if (b.t < 1.25) { if (!b.c) { b.c = 1; b.dir = p.x > b.arena.x + 650 ? 1 : -1; b.f = b.dir; } fly(b.dir > 0 ? Math.max(G.wallL, G.cam.x + 190) : Math.min(G.wallR, G.cam.x + VW - 190), b.gy, 4.2); b.sh = b.t > .7 ? 4 : 0; if (b.t > .55) b.dw = b.dir * ((b.t - .55) / .7) ** 2 * 3 + .001; if (b.t > 1.05) { if (b.t - dt <= 1.05) b.sq = .5; b.dreh8 = 2 - b.dir * (12.24 + (b.t - 1.05) * 24); } } else { b.dreh8 = 2 - b.dir * (12.24 + (b.t - 1.05) * 24); b.y = b.gy; b.vv = lerp(b.vv || 0, 470 + rage * 30, 1 - Math.exp(-3 * dt)); b.x += b.dir * b.vv * dt / (ez * 1.1); b.tl = b.dir * .1 + Math.sin(G.ft * 22) * .07; if (Math.random() < dt * 40) part({ x: b.x - b.dir * 30, y: b.gy - rand(0, 20), vx: -b.dir * rand(40, 200), vy: rand(-160, -20), l: .6, r: rand(9, 18), c: pick(['#fff', '#d5dcf0']), k: 'puff' }); if (b.dir > 0 ? b.x > G.wallR - 110 : b.x < G.wallL + 110) { b.vv = 0; b.sq = .6; Sound.play('boom'); shake(14); staub(b); go('dizzy'); b.lang = 1.3; } } if (b.t > .9) for (const q of G.P) if (Math.abs(q.x - b.x) < 52 && q.y > b.y - 78 && q.y - 80 < b.y) hurt(q, b.dir); break;
    case 'dizzy': b.pose = b.t > (3.2 + b.lang - rage * .2) * ez - .5 ? seq(['h1', 'h2'], 9) : seq(['gd0', 'gd1'], 3); b.y = b.gy; sz = 1; b.tl = Math.sin(b.t * 5) * .07; { const len = (3.2 + (b.lang || 0) - rage * .2) * ez; for (const q of T) { const k = q.croc; if (treff(q) || (q.dash > 0 && Math.abs(q.x - b.x) < 130 && q.y > b.y - 200) || (k && Math.abs(k.x - b.x) < 110 && k.y > b.y - 230)) { bossTreffer(b); q.vy = -820; q.st = 0; q.gr = false; q.on = null; q.dj = true; q.inv = Math.max(q.inv, 1); if (k) k.t = Math.max(k.t, .43); burst(b.x, b.y - 150, 26, ['#fff', '#ffe14a', '#bcd6ff'], { k: 'star', v: 480 }); pop(b.x, b.y - 455, pick(['Autsch!', 'Aua!', 'Uff!']), '#ffe14a', 44); if (b.beute) { addStars(q, b.beute); b.beute = 0; } if (b.hp === 1) { fluchtStart(b); return; } go('ouch'); return; } } if (b.t > len) go('hover'); } break;
    case 'ouch':
      if (b.t >= .2 && b.t < .95) b.dw = 3 * (1 - (1 - b.t / .95) ** 2) + .001;
      b.pose = b.t < .2 ? 'v1' : seq(['gd0', 'gd1'], 5);
      fly(b.x + Math.sin(b.t * 30) * 20, b.gy - 200, 3);
      if (b.t > 1.2) {
        if (GR().bosskisten.includes(rage)) {
          const x = b.arena.x + (rage % 2 ? 220 : 1080), y = b.gy - 240;
          G.L.ents.push({ type: 'ballon', gut: stufe() < 2 ? 1 : 0, x, y, x0: x, y0: y });
        }
        if (!b.finale && rage % 2 === 0) {
          // Stehen beide Kinder an den Rändern, bleibt Platz in der Mitte.
          const abstand = x => Math.min(...T.map(q => Math.abs(q.x - x)));
          const x = [G.wallL + 150, G.wallR - 150, b.arena.x + 650].reduce((a, x) => abstand(a) >= abstand(x) ? a : x);
          G.L.ents.push({ type: 'wisp', verstaerkung: true, x, y: b.gy, x0: x, y0: b.gy, g: 1 });
          burst(x, b.gy - 40, 12, ['#fff', '#d5dcf0'], { k: 'puff', v: 160 });
        }
        go(b.finale ? 'laden' : 'hover');
      }
      break;
    case 'sad': // weint: die Bäche kommen gemalt aus den Augen, von ihrem Ende fallen Tropfen auf den Boden
      b.pose = b.t < 2.9 ? seq(['gw0', 'gw1', 'gw2', 'gw1', 'gw2', 'gw1'], 7) : 'gw3'; fly(G.L.bossX + 650, b.gy - 70, 2); if (b.pose !== 'gw3' && Math.random() < dt * 16) { const l = Math.random() < .5; part({ x: b.x + b.f * (l ? -47 : 100), y: b.y - 84, vx: b.f * (l ? -1 : 1) * rand(5, 45), vy: rand(20, 90), g: 900, l: .52, r: rand(5, 7.5), c: '#8fd4ff', k: 'spray' }); } if (b.t > 3.4) { b.fr = Math.min(1, b.fr + dt * 7); if (!b.sun) { b.sun = 1; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = rand(120, 340); part({ x: b.x + Math.cos(a) * 60, y: b.y - 130 + Math.sin(a) * 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rand(.5, .9), r: rand(20, 34), c: '#fff', k: 'puff' }); } setBG('boss2'); Sound.play('win'); Music.play('titel'); pop(b.x, b.y - 330, 'Spielen???', '#ffe14a', 104, 4.2); } } if (b.t > 7.8) go('friend'); break;
    case 'friend': b.fr = 1; fly(G.L.bossX + 650 + Math.sin(G.ft) * 90, b.gy - 60 + Math.sin(G.ft * 2) * 22, 2); if (b.t > .8 && G.st === 'play') { G.goal = { x: b.x, y: b.y - 260 }; goalWin(); } break;
  }
  b.sz = lerp(b.sz, sz, 1 - Math.exp(-7 * dt)); b.look = b.x - ox;
  for (const h of G.hail) { h.vy += 1300 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += dt * 6; if (h.y > b.gy - 18) { h.y = b.gy - 18; h.vy = -430 / (h.n + 1); h.n++; Sound.play('pop'); } for (const q of T) { if (h.n < 3 && drauf(q, h.x, h.y, 30)) { h.n = 9; break; } if (h.n < 3 && near(q, { x: h.x, y: h.y + 18 }, 16, 34)) { hurt(q, Math.sign(q.x - h.x) || 1); h.n = 9; } if (q.croc && Math.hypot(q.croc.x - h.x, q.croc.y - h.y) < 44) h.n = 9; } if (h.n > 2) { burst(h.x, h.y, 6, ['#ffd25e', '#8b8478']); h.x = -1e5; } } G.hail = G.hail.filter(h => h.x > 0);
}
const staub = b => { for (const s of [-1, 1]) for (let i = 0; i < 12; i++) part({ x: b.x + s * rand(40, 120), y: b.gy - 6, vx: s * rand(150, 480), vy: rand(-160, 0), g: 100, l: .7, r: rand(12, 22), c: '#fff', k: 'puff' }); };
function bossOver() { const b = G.boss; b.st = 'sad'; b.t = 0; b.z = null; G.hail = []; UI.boss(0); pop(b.x, b.y - 290, 'Buhuu!', '#bfe4ff', 32); for (const e of G.L.ents) if (e.type === 'wisp' && e.x > G.L.bossX && !e.dead) { e.dead = 1; part({ x: e.x, y: e.y - 24, vy: -90, l: 2.2, k: 'happy' }); } Music.hot = 0; }
