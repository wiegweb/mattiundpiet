// ============ Zähe Wolkenwesen: Rumpel stampft, Hopsi springt umher, Kuller rollt ============
// Ablauf bei allen dreien: ruhen (GR().ruhe Sekunden) → sichtbar ausholen → Angriff → landen → wieder ruhen. GR().zaeh Treffer nötig, am Boden wie in der Luft.
const WESEN = { rumpel: { b: 'r', rx: 44, ry: 100, stern: 8 }, hopsi: { b: 'h', rx: 36, ry: 86, stern: 6 }, kuller: { b: 'u', rx: 42, ry: 90, stern: 6 } };
{
  const HART = ['crate', 'cone', 'barrier', 'cactus', 'lavastein', 'sbrett', 'camp', 'iglu', 'parasol', 'geyser', 'fire', 'spuck', 'turm', 'badeturm', 'sperre', 'bunker', 'innen'];
  const breit = q => q.type === 'bunker' ? q.bw / 2 + 70 : q.type === 'camp' ? 165 : q.type === 'sperre' ? 120 : q.type === 'turm' || q.type === 'badeturm' ? 170 : 74;
  // Wie weit geht es von e.x aus höchstens in Richtung dir? Hält vor Löchern, Stufen und Hindernissen
  const platz = (e, dir, weit) => { let g0 = e.y; const im = G.L.ents.filter(q => !q.dead && q !== e && HART.includes(q.type) && Math.abs(q.x - e.x) < weit + 700); for (let d = 12; d <= weit; d += 12) { const x = e.x + dir * d, g = G.L.raw(x); if (g === Infinity || G.L.raw(x + dir * 46) === Infinity || Math.abs(g - g0) > 16 || Math.abs(x - e.x0) > 330 || im.some(q => Math.abs(q.x - x) < breit(q) && Math.abs(q.x - x) < Math.abs(q.x - e.x))) return d - 12; g0 = g; } return weit; };
  const wahl = (e, dir, weit) => { const a = platz(e, dir, weit); if (a >= Math.min(weit, 110)) return dir * a; const b = platz(e, -dir, weit); return b > a ? -dir * b : dir * a; };
  const staub1 = (e, n, v) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) part({ x: e.x + s * rand(16, 44), y: e.y - 5, vx: s * rand(v * .3, v), vy: rand(-90, 0), g: 100, l: .5, r: rand(7, 14), c: pick(['#fff', '#e6ecfa', '#c9cfe0']), k: 'puff' }); };
  const los = {
    rumpel(e, d) { const zx = wahl(e, Math.sign(d) || -1, Math.min(170, Math.abs(d) + 20)); Object.assign(e, { zx: e.x + zx, ax: e.x, ay: e.y, h: 205, dauer: 1.05 }); Sound.play('jump'); },
    hopsi(e, d) { e.n = (e.n || 0) + 1; const vor = hash(e.x0 + e.n * 3.7) < .66 ? 1 : -1, zx = wahl(e, (Math.sign(d) || -1) * vor, 235); Object.assign(e, { zx: e.x + zx, ax: e.x, ay: e.y, h: 150, dauer: .95 }); e.f = Math.sign(zx) || e.f; Sound.play('boing'); },
    kuller(e, d) { const zx = wahl(e, Math.sign(d) || -1, 430); Object.assign(e, { zx: e.x + zx, ax: e.x, ay: e.y, h: 0, dauer: Math.max(.35, Math.abs(zx) / 300) }); e.f = Math.sign(zx) || e.f; Sound.play('throw'); }
  };
  const geh = (e, z, T) => { e.z = z; e.zt = e.zT = T; };
  const u = (e, dt) => {
    const W = WESEN[e.type], gr = GR(); e.hp = e.hp ?? gr.zaeh; e.zaeh = gr.zaeh; e.frei = Math.max(0, (e.frei || 0) - dt); if (!e.z) geh(e, 'ruh', .9 + hash(e.x0)); e.f = e.f || -1;
    const p = G.P.reduce((a, q) => Math.abs(q.x - e.x) < Math.abs(a.x - e.x) ? q : a), d = p.x - e.x; e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-9 * dt));
    if (e.getroffen) { e.getroffen = 0; e.y = G.L.ground(e.x, G.t) === Infinity ? e.ay ?? e.y : G.L.ground(e.x, G.t); geh(e, 'au', .95); }
    e.zt -= dt;
    switch (e.z) {
      case 'ruh': e.f = Math.sign(d) || e.f; if (e.zt <= 0) { if (Math.abs(d) < 620 && Math.abs(p.y - e.y) < 330 && G.st === 'play') { geh(e, 'aus', .75); Sound.tone({ f: e.type === 'rumpel' ? 110 : 200, f2: e.type === 'rumpel' ? 190 : 480, t: .6, v: .07, type: 'triangle' }); } else e.zt = 0; } break;
      case 'aus': if (e.type === 'kuller' && Math.random() < dt * 22) part({ x: e.x - e.f * 30, y: e.y - 6, vx: -e.f * rand(60, 200), vy: rand(-80, -10), l: .4, r: rand(5, 10), c: '#fff', k: 'puff' }); if (e.zt <= 0) { los[e.type](e, d); geh(e, 'flug', e.dauer); } break;
      case 'flug': {
        const k = clamp(1 - e.zt / e.zT, 0, 1), g = G.L.ground(e.zx, G.t); e.x = lerp(e.ax, e.zx, k);
        if (e.type === 'kuller') { const b = G.L.ground(e.x, G.t); if (b < Infinity) e.y = b; e.dr = (e.dr || 0) + (e.zx - e.ax) / e.zT * dt / 48; if (Math.random() < dt * 20) part({ x: e.x - e.f * 34, y: e.y - 4, vx: -e.f * 60, vy: rand(-70, 0), l: .4, r: rand(5, 9), c: '#dff1ff', k: 'puff' }); }
        else { const s = e.type === 'rumpel' ? (k < .62 ? 1 - (1 - k / .62) ** 2 : 1 - ((k - .62) / .38) ** 2.4) : 4 * k * (1 - k); e.y = lerp(e.ay, g < Infinity ? g : e.ay, k) - e.h * s; }      // Rumpel steigt langsam und kracht schnell herunter
        if (e.zt <= 0) { const b = G.L.ground(e.x, G.t); if (b < Infinity) e.y = b; e.sq = 1; if (e.type === 'rumpel') { Sound.play('boom'); if (Math.abs(d) < 900) shake(9); staub1(e, 8, 380); e.welle = 0; } else { Sound.play('stomp'); staub1(e, 4, 180); } geh(e, 'land', e.type === 'kuller' ? .6 : .5); } break; }
      default: if (e.zt <= 0) { if (e.z === 'au') geh(e, 'aus', .75); else geh(e, 'ruh', gr.ruhe); }
    }
    if (e.welle !== undefined) { e.welle += 250 * dt; for (const s of [-1, 1]) { const x = e.x + s * (46 + e.welle), g = G.L.ground(x, G.t); if (Math.abs(g - e.y) > 40) continue; for (const q of G.P) if (q.gr && Math.abs(q.x - x) < 20 && Math.abs(q.y - g) < 22) hurt(q, s); } if (e.welle > 210) e.welle = undefined; }
    foe(e, W.rx, W.ry);
  };
  const welle = (c, e) => { const a = 1 - e.welle / 230; for (const s of [-1, 1]) { const x = e.x + s * (46 + e.welle), g = G.L.ground(x, G.t); if (Math.abs(g - e.y) > 40) continue; c.save(); c.translate(x, g + 2); c.scale(s, .55 + .45 * a); toon(c, [[pa('M-34 0 C-22 -6 -14 -34 8 -38 C20 -40 24 -30 16 -27 C8 -25 10 -10 26 0Z'), '#ffe14a'], [pa('M-24 0 C-14 -6 -8 -22 4 -27 C2 -16 6 -6 14 0Z'), '#fff', 1]], 2.6); c.restore(); } };
  const d = (c, e, t) => {
    const W = WESEN[e.type], z = e.z || 'ruh', n = 'wz_' + W.b + { ruh: 0, aus: 1, flug: 2, land: 3, au: 4 }[z], g = G.L.ground(e.x, t); if (e.welle !== undefined) welle(c, e); shadow(c, e.x, (g < Infinity ? g : e.y) - 2, z === 'flug' && e.type !== 'kuller' ? 34 : 50);
    if (z === 'flug' && e.type === 'rumpel' && g < Infinity) { const a = .4 + .4 * Math.sin(t * 26); c.save(); c.globalAlpha = a; c.strokeStyle = '#ff5a3a'; c.lineWidth = 4; c.stroke(el(e.zx, G.L.ground(e.zx, t), 58, 11)); c.restore(); }
    c.save(); if (z === 'flug' && e.type === 'kuller') { c.translate(e.x, e.y - 50); c.rotate(e.dr || 0); c.scale(e.f, 1); gmid(c, n, 0, 0, 1); }
    else { const a = z === 'ruh' ? Math.sin(t * 2.6 + e.x0) * .022 : 0, j = z === 'aus' ? Math.sin(t * 55) * 2 * (1 - e.zt / e.zT) : 0, q = (e.sq || 0) * .2 + (z === 'aus' ? .1 * (1 - e.zt / e.zT) : 0) - a; c.translate(e.x + j, e.y + 3); c.scale(e.f * (1 + q * .6), 1 - q); if (z === 'aus') glow(c, 0, -52, 96, '#ffe14a', .5); if (e.frei > 0 && Math.sin(t * 40) > .3) c.globalAlpha = .62; gspr(c, n, 0, 0, 1); }
    c.restore();
    if (e.hp < e.zaeh || Math.abs(G.P[0].x - e.x) < 430) for (let i = 0; i < e.zaeh; i++) { const x = e.x + (i - (e.zaeh - 1) / 2) * 21, y = e.y - W.ry - 38; toon(c, [[el(x, y, 7.5, 7.5), i < e.hp ? '#ff5a5f' : 'rgba(255,255,255,.55)']], 2.4); }      // übrige Treffer
  };
  for (const k in WESEN) E[k] = { u, d };
  // Besiegt: wird zur freundlichen weißen Wolke und schwebt winkend davon
  E.lieb = { u(e, dt) { e.t = (e.t || 0) + dt; const g = G.L.ground(e.x, G.t); if (g < Infinity && e.y < g) e.y = Math.min(g, e.y + 600 * dt); if (e.t > 1.6) e.dead = 1; }, d(c, e) { c.save(); c.globalAlpha = clamp((1.6 - (e.t || 0)) * 1.25, 0, 1); c.translate(e.x, e.y); c.scale(e.f || 1, 1); gspr(c, 'wz_' + e.b + 5, 0, 0, 1); c.restore(); } };
}
