// ============ Atlantikstrand: bemalte Bunker, Spraydosen, Rettungstürme ============
const LACK = ['#ff4560', '#ffd23e', '#3fb8ff', '#7fe83a', '#ff62b0', '#a67bff', '#ff8a3c'];
const drin = (p, e) => !p.bub && e.gross ? e.gross.raeume.some(([a, b, , h]) => p.x > e.ox + a - 30 && p.x < e.ox + b + 26 && p.y > e.oy - h + 34) : !p.bub && p.x > e.ox - 30 && p.x < e.ox + e.bw + 26 && p.y > e.oy - e.bh + 34;       // steht im Bunkerraum
function vorderseite(e, unten) { // Umriss der bemalten Wand
  if (e.gross) { const q = new Path2D(); for (const [x, y, w, h, ecke] of e.gross.teile) q.addPath(vorderseite({ rot: 0, ox: e.ox + x, oy: e.oy - y, bw: w, bh: h, ecke }, y ? 4 : unten)); return q; }
  const s = Math.sin(e.rot), k = Math.cos(e.rot), P = (u, v) => [e.ox + u * k + v * s, e.oy - u * s + v * k], w = e.bw, h = e.bh, c = e.ecke; return pl(...P(0, unten), ...P(0, -h), ...P(w - c, -h), ...P(w, -h + c * .62), ...P(w, unten));
}
function bunkerBild(c, e, t) { // grau, bunt oder gerade mitten im Sprühen
  if (e.mal < 1) put(c, 'g_' + e.n, e.ox, e.oy); if (e.mal <= 0) return; if (e.mal >= 1) { put(c, 'b_' + (e.bild || e.n), e.ox, e.oy); return; }
  const x = kante(e), y0 = e.oy - e.bh - 130, y1 = e.oy + 20, p = new Path2D(); p.moveTo(e.ox - 120, y0); for (let y = y0; y <= y1; y += 12) p.lineTo(x + Math.sin(y * .09 + t * 9) * 9 + Math.sin(y * .23) * 7, y); p.lineTo(e.ox - 120, y1); c.save(); c.clip(p); put(c, 'b_' + (e.bild || e.n), e.ox, e.oy); c.restore();
}
const kante = e => e.ox - 60 + (e.bw + 90) * ease(e.mal);
function bemalen(e) { if (e.malt || !e.grau) return; e.malt = 1; e.mal = .001; G.malZeit = G.t + 2; $('tipp').classList.remove('an'); Sound.hiss({ f: 5200, f2: 7600, t: 1.25, v: .3 }); Sound.play('item'); }
function bunkerVorn(c, e, t) { // Wand vor den Figuren: blendet aus, sobald jemand hineingeht
  if (e.raum && e.a > .01) { c.save(); c.clip(vorderseite(e, -4)); c.globalAlpha = e.a; bunkerBild(c, e, t); c.restore(); }
  if (e.malt && e.mal < 1) spraydose(c, e, t);
}
function spraydose(c, e, t) { const x = kante(e) + 16, y = e.oy - e.bh * (.5 + .34 * Math.sin(t * 17)) - Math.sin(e.rot) * (x - e.ox); glow(c, x, y, 90, '#fff2b0', .7); put(c, 'dose', x, y + 30, 0, 1.05, 1, -1.1 + Math.sin(t * 17) * .2); }
function bunkerNass(c, e, t) { // Rampe steht im Wasser: Wand vor der See, unten Gischt
  const L = G.L, k = Math.cos(e.rot), x0 = e.ox - e.bh * Math.sin(e.rot) - 6, x1 = e.ox + e.bw * k + 6, W0 = x => L.ground(x, t) + 74 + Math.sin(x / 31 + t * 2.2) * 5, p = new Path2D(); p.moveTo(x0, e.oy - 500); for (let x = x0; x <= x1 + 12; x += 12) p.lineTo(x, W0(x)); p.lineTo(x1 + 12, e.oy - 500); p.closePath();
  c.save(); c.clip(p); c.save(); c.clip(vorderseite(e, 0)); bunkerBild(c, e, t); c.restore(); c.restore();
  const l = x => { const u = x - e.ox, y = W0(x), a = e.oy - e.bh * k - (u + e.bh * Math.sin(e.rot)) * Math.tan(e.rot); return y > a; }; for (const [col, w, dy] of [['rgba(10,53,80,.55)', 9, 5], ['rgba(190,245,240,.9)', 10, 1], ['#fff', 5, -1]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); let on = 0; for (let x = x0; x <= x1 - 4; x += 10) { if (l(x)) { on ? c.lineTo(x, W0(x) + dy) : c.moveTo(x, W0(x) + dy); on = 1; } } c.stroke(); }
  c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const x = x1 - 14 + Math.sin(t * 3 + i * 2) * 12, r = 7 + 5 * Math.sin(t * 5 + i * 1.7); dot(c, x + (i - 3) * 6, W0(x) + 4 - Math.abs(Math.sin(t * 2.4 + i)) * 10, Math.max(2, r), Math.max(2, r * .7)); } if (e.malt && e.mal < 1) spraydose(c, e, t);
}
Object.assign(E, {
  bunker: {
    u(e, dt) {
      if (e.raum) { const in_ = G.P.some(p => drin(p, e)); e.a = lerp(e.a, in_ ? 0 : 1, 1 - Math.exp(-(in_ ? 13 : 6) * dt)); if (in_ && !e.da) { e.da = 1; if (e.gruss) pop(e.ox + e.bw / 2, e.oy - e.bh - 34, e.gruss, '#8ff0ff', 32); }
        for (const p of G.P) for (const [a, b, h] of e.gross ? e.gross.decken : [[0, e.bw - e.ecke, e.bh]]) if (drin(p, e) && p.x > e.ox + a && p.x < e.ox + b && p.vy < 0 && p.y - 100 < e.oy - h + 16 && p.y - 60 > e.oy - h) { p.vy = 90; if (p.st) p.st = 0; p.sq = .16; Sound.play('land'); } }      // Decke
      if (e.malt && e.mal < 1) {
        e.mal = Math.min(1, e.mal + dt / 1.25); const x = kante(e); for (let i = 0; i < 3; i++) part({ x: x + rand(-8, 14), y: e.oy - rand(10, e.bh) - Math.sin(e.rot) * (x - e.ox), vx: rand(-60, 120), vy: rand(-90, 60), g: 160, l: rand(.4, .9), r: rand(3, 8), c: pick(LACK), k: pick(['puff', 'puff', 'dot']) });
        if (e.mal >= 1) { const n = G.L.ents.filter(q => q.type === 'bunker' && q.grau && q.malt && q.mal >= 1).length, N = G.L.malen, p = G.P[0]; addStars(p, 5); Sound.play('trick'); Sound.play('check'); shake(5); for (let i = 0; i < 4; i++) burst(e.ox + e.bw * (.15 + i * .23), e.oy - e.bh * .8, 10, LACK, { k: 'star', v: 360, up: 160 }); pop(e.x, e.oy - e.bh - 175, `${n}/${N}`, '#ffe14a', 36); if (n === N) { addStars(p, 15); setTimeout(() => { if (G.st !== 'play') return; Sound.play('win'); pop(G.P[0].x, G.P[0].y - 210, '+15', '#ff8ad0', 42); burst(G.P[0].x, G.P[0].y - 120, 40, LACK, { k: 'star', v: 520 }); }, 1100); } }
      }
    },
    d(c, e, t) { bunkerBild(c, e, t); if (e.raum && e.a < .99) { const P = vorderseite(e, 30); c.save(); c.globalAlpha = 1 - e.a; c.clip(P); c.fillStyle = '#4b4868'; c.fill(P); put(c, 'i_' + e.n, e.ox, e.oy); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(P); c.restore(); if (e.n === 'doppel') { c.save(); c.globalAlpha = 1 - e.a; c.beginPath(); c.rect(e.ox + 470, e.oy - 190, 76, 184); c.clip(); put(c, 'i_doppel', e.ox, e.oy); c.restore(); } } }      // hinter der Mittelmauer stoßen zwei Bunker aneinander: der Raum geht durch
  },
  innen: { u() { }, d(c, e) { const b = e.b; if (b.a < .99) { c.globalAlpha = 1 - b.a; if (b.n === 'doppel') { c.fillStyle = '#20234a'; c.fillRect(b.ox + 500, b.oy - 186, 16, 186); } put(c, 'v_' + b.n, b.ox, b.oy); c.globalAlpha = 1; } } },      // Decken, Leiter und Mauern vor dem Boden
  dose: { u(e) { const y = e.y - 34; for (const p of G.P) if (!p.bub && !p.ko && (Math.hypot(e.x - p.x, y - p.y + 54) < 74 || (p.croc && Math.hypot(e.x - p.croc.x, y - p.croc.y) < 52))) { e.dead = 1; burst(e.x, y, 22, LACK, { k: 'star', v: 320 }); bemalen(e.b); return; } }, d(c, e, t) { const y = e.y - 6 + Math.sin(t * 3 + e.x0) * 6; glow(c, e.x, y - 32, 100, '#ffd0ec', .9); rays(c, e.x, y - 32, 78, t * 12, .8); put(c, 'dose', e.x, y, 0, .96, 1, Math.sin(t * 4) * .16); } },
  turm: { u() { }, d(c, e, t) { // Rettungsturm mit Flagge
    put(c, 'turm', e.x, e.y + 5); const X = e.x + 73, Y = e.y - 378; for (const [a, b, col] of [[0, 21, '#e8283a'], [21, 42, '#ffd23e']]) { const P = new Path2D(), f = i => Math.sin(t * 6 - i * .8) * i * .9; P.moveTo(X, Y + a); for (let i = 1; i <= 7; i++) P.lineTo(X + i * 9, Y + a + f(i)); for (let i = 7; i >= 0; i--) P.lineTo(X + i * 9, Y + b + f(i)); P.closePath(); toon(c, [[P, col]], 2.6); } } },
  wache: { // Wolkenwisp auf dem Turm: wirft Rettungsringe die Düne hinunter
    u(e, dt) { if (e.frei > 0) e.frei -= dt; const p = G.P[0], nah = p.x < e.x + 60 && p.x > e.x - 980 && G.st === 'play'; e.c = (e.c ?? 1) - (nah ? dt : 0); e.hoch = e.c < .55 ? 1 : 0; if (e.c <= 0) { e.c = GR().ring; e.wirf = .3; Sound.play('throw'); G.L.ents.push({ type: 'rolle', x: e.x - 46, y: e.y - 40, x0: e.x, y0: e.y, vx: -230, vy: -190, r: 0 }); } e.wirf = Math.max(0, (e.wirf || 0) - dt); foe(e, 30, 60); },
    d(c, e, t) { const y = e.y - 40 + Math.sin(t * 3) * 3; if (e.frei > 0 && Math.floor(t * 20) % 2) return; wisp(c, wart(e), e.x, y, -1, t, { seed: e.x0, schnell: e.wirf > 0 }); if (e.hoch) put(c, 'reif', e.x - 4, y - 62 - (.55 - e.c) * 14, 0, .86, 1, Math.sin(t * 26) * .12); } },
  rolle: { // rollender Rettungsring
    u(e, dt) { const L = G.L, g = L.ground(e.x, G.t), s = L.ground(e.x + 12, G.t) - L.ground(e.x - 12, G.t); e.vy += 1500 * dt; e.y += e.vy * dt; if (e.y >= g && e.y < g + 80) { e.y = g; if (e.vy > 260) { e.vy *= -.34; dust(e.x, e.y, 3); } else e.vy = 0; if (isFinite(s)) e.vx += clamp(s / 24, -1, 1) * 620 * dt; } e.vx = clamp(e.vx, -345, -170); e.x += e.vx * dt; e.r += e.vx * dt / 33; e.l = (e.l || 0) + dt; if (Math.random() < .25 && e.y >= g - 2) dust(e.x + 14, e.y, 1, -.6); if (e.l > 9 || e.y > G.cam.y + VH + 300) { e.dead = 1; return; } bounceOn(e, 30, 60, 960, p => { e.dead = 1; addStars(p, 1); burst(e.x, e.y - 30, 14, ['#ff4a5a', '#fff', '#ffe14a'], { k: 'star', v: 280 }); pop(e.x, e.y - 90, '+1', '#fff', 28); }); if (!e.dead) { haz(e, 17, 46); const k = G.P.find(p => p.croc && Math.abs(p.croc.x - e.x) < 48 && Math.abs(p.croc.y - e.y + 32) < 50); if (k && !e.dead) { e.dead = 1; Sound.play('pop'); addStars(k, 1); burst(e.x, e.y - 30, 12, ['#ff4a5a', '#fff'], { v: 300 }); } } },
    d(c, e) { shadow(c, e.x, e.y - 2, 26); put(c, 'reif', e.x, e.y - 33, 0, 1, 1, e.r); } },
  badeturm: { // schwimmender Rettungsturm: drunter durch oder oben drüber
    u(e) { const L = G.L, t = G.t; e.y = L.ground(e.x, t); e.k = clamp((L.ground(e.x + 80, t) - L.ground(e.x - 80, t)) / 160, -.14, .14); e.q.y = e.y - 119; for (const p of G.P) { if (p.bub || p.ko || p.on === e.q) continue; const b = L.ground(p.x, t); if (Math.abs(p.x - e.x) < 86 && p.y > b - 100 && p.y - (p.duck ? 52 : p.h) < b - 70) { if (p.dash > 0) { if (!e.durch) { e.durch = 1; Sound.play('crate'); burst(p.x, p.y - 60, 14, ['#ff4a5a', '#fff'], { v: 340 }); } } else hurt(p, -1, KLEIN); } else if (!e.ok && p.duck && Math.abs(p.x - e.x) < 30) { e.ok = 1; addStars(p, 2); pop(e.x, e.y - 170, '+2', '#8ff0ff', 30); Sound.play('trick'); } } },
    d(c, e, t) { put(c, 'badeturm', e.x, e.y - 5, 0, 1, 1, Math.atan(e.k || 0)); glow(c, e.x, e.y - 92, 70, '#ff7a6a', .25 + .25 * Math.sin(t * 6)); } },
  camp: { u() { }, d(c, e) { shadow(c, e.x, e.y - 2, 112); put(c, 'camp', e.x, e.y + 3, e.v); } },      // Wohnwagen und Campervan: seitlich zu, oben begehbar (Dach kommt aus levels.js)
  iglu: { u(e, dt) { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-7 * dt)); bounceOn(e, 48, 88, 1080); }, d(c, e) { shadow(c, e.x, e.y - 2, 80); c.save(); c.translate(e.x, e.y + 2); c.scale(1 + (e.sq || 0) * .12, 1 - (e.sq || 0) * .3); put(c, 'iglu', 0, 0, e.v); c.restore(); } },
  sbrett: { u(e) { haz(e, e.v === 2 ? 34 : 18, e.v === 2 ? 66 : 92); }, d(c, e, t) { glow(c, e.x, e.y - 60, 96, '#ff2f3c', .28 + .2 * Math.sin(t * 5 + e.x0)); put(c, 'sbrett', e.x, e.y + 3, e.v, 1, 1, Math.sin(t * 2 + e.x0) * .025); } },      // Surfbrett im Sand
  tipp: { u(e) { if (G.P.some(p => !p.bub && !p.ko && p.x > e.x)) { e.dead = 1; for (const k of e.txt === 'kraft' ? G.P.map(p => p.who) : [e.txt]) UI.karteZeigen(k); } }, d() { } }
});
