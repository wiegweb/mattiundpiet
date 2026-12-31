// ============ Nachtspinne: Fadenschwung, Fadenschuss und Spürsinn ============
// Eigene Figur des Spiels. Matti leuchtet türkis, Piet gelbgrün.
const FADEN = { matti: '#2ff4ff', piet: '#c8ff1e' };
const MITTE = e => e.y - (['hover', 'flitz'].includes(e.type) ? 4 : 46);      // Körpermitte eines Gegners
const Nacht = {
  W: 3, HAND: 125,      // Tempo des Schwungs, Höhe der Hand über den Füßen
  // ---------- Fadenschwung: Springen halten. Zweimal je Sprung, danach erst wieder nach dem Landen ----------
  bereit(p) { return kann(p, 'faden') && !p.fs && (p.fz || 0) < 2 && !p.flos && p.vy > 0 && !p.sturz && !p.lenk && !p.kran && Math.min(G.L.ground(p.x, G.t), G.L.ground(p.x + p.f * 150, G.t)) - p.y > 105; },
  start(p) {
    // Der Faden hängt oberhalb des Bildrands: je tiefer man springt, desto länger ist er und desto flacher der Bogen
    const r = clamp(p.y - G.cam.y + 130, 520, 1000), A = Math.min(Math.asin(330 / r), Math.acos(1 - 95 / r));
    p.fz = (p.fz || 0) + 1; p.fs = { t: 0, f: p.f, r, A, x: p.x + p.f * Math.sin(A) * r, y: p.y - Math.cos(A) * r }; p.rot = p.rv = 0; p.cut = false; p.schirm = 0;
    Sound.hiss({ f: 900, f2: 2600, t: .22, v: .2 }); Sound.tone({ f: 520, f2: 880, t: .16, v: .06, type: 'triangle' }); burst(p.x + p.f * 20, p.y - this.HAND * SIZE[p.who], 7, [FADEN[p.who], '#fff'], { k: 'star', v: 160 });
  },
  schwung(p, dt) { // Pendel um den Punkt über dem Bild; Wände und Boden beenden es ganz normal
    const s = p.fs, vor = s.t; s.t += dt; const a = -s.A * Math.cos(this.W * s.t), X = s.x + s.f * Math.sin(a) * s.r, Y = s.y + Math.cos(a) * s.r; s.a = a / s.A;
    p.vx = (X - p.x) / dt; p.vy = (Y - p.y) / dt; if (Math.abs(p.vx) > 1500 || Math.abs(p.vy) > 1500) { p.fs = null; p.vx = p.f * 345; p.vy = 0; return; }
    if (Math.random() < .5) part({ x: p.x + rand(-14, 14), y: p.y - rand(10, 90), l: .35, r: rand(2, 5), c: FADEN[p.who], k: 'glow' });
    if (a > s.A * .74) this.los(p, 1); else if (!p.pad.j && vor > .1) this.los(p, a > 0);
  },
  los(p, gut) { const f = p.fs.f; p.fs = null; p.flos = 1; p.fsprung = .5; p.vx = f * Math.min(Math.abs(p.vx), gut ? 470 : 345); p.vy = gut ? -600 : Math.min(p.vy, 200); p.schwung = 1; if (gut) { Sound.play('trick'); burst(p.x, p.y - 60, 8, [FADEN[p.who], '#fff'], { k: 'star', v: 200 }); } },
  // ---------- Heldenlandung: aus großer Höhe oder nach dem Schwung in die tiefe Hocke, eine Hand am Boden ----------
  landung(p) {
    if (!kann(p, 'faden') || !zuFuss(p) || p.y - (p.gipfel ?? p.y) < (p.fz ? 200 : 330)) return;
    p.hl = .001; p.sq = .12; shake(5); Sound.tone({ f: 150, f2: 60, t: .2, v: .16 }); dust(p.x - 40, p.y, 7); dust(p.x + 40, p.y, 7); burst(p.x + p.f * 34, p.y - 8, 8, [FADEN[p.who], '#fff'], { k: 'star', v: 220 });
  },
  // ---------- Fadenschuss: Krafttaste zweimal schnell. Wickelt den nächsten Gegner ein; ist keiner da, holt der Faden Sterne ----------
  schuss(p) {
    const weit = 620, hand = [p.x + p.f * 30, p.y - 82 * SIZE[p.who]]; let ziel = null, d0 = 1e9;
    for (const e of G.act) { if (e.dead || e.frei > 0 || !STAMPFBAR.includes(e.type)) continue; const dx = (e.x - p.x) * p.f, dy = e.y - p.y, d = Math.hypot(dx, dy); if (dx > -30 && d < weit && Math.abs(dy) < 330 && d < d0) { d0 = d; ziel = e; } }
    const st = ziel ? [] : G.nstars.filter(s => !s.got && !(s.nur && p.innen !== s.nur) && (s.x - p.x) * p.f > 0 && Math.hypot(s.x - p.x, (s.yy ?? s.y) - p.y + 52) < 460).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 5);
    p.fd = { t: 0, e: ziel, st, x: ziel ? ziel.x : st.length ? st[st.length - 1].x : hand[0] + p.f * 330, y: ziel ? MITTE(ziel) : st.length ? st[st.length - 1].yy ?? st[st.length - 1].y : hand[1] - 70 };
    p.dash = p.nach = 0; p.thr = 0; Sound.play('throw'); Sound.tone({ f: 1200, f2: 420, t: .2, v: .07, type: 'triangle' });
  },
  schritt(p, dt) { // jeden Schritt zu Fuß, vor Sprint und Croc
    const pad = p.pad; p.gipfel = p.gr || p.on ? p.y : Math.min(p.gipfel ?? p.y, p.y); if (p.gr || p.on) { p.fz = 0; p.fs = null; }
    if (p.hl) { p.hl += dt; if (!p.gr || p.duck || p.dash > 0 || p.hurt > 0 || p.hl > (Math.abs(p.vx) > 60 ? .3 : .7)) p.hl = 0; }      // Bild nur: laufen und springen geht sofort weiter
    if (!pad.j) p.flos = 0; if (p.fsprung > 0) p.fsprung = p.gr ? 0 : p.fsprung - dt; if (p.fs && (p.hurt > 0 || !kann(p, 'faden'))) p.fs = null;
    const neu = pad.sp < (p.nsp ?? 9); p.nsp = pad.sp; p.ntz = (p.ntz ?? 9) + dt; p.ncd = Math.max(0, (p.ncd || 0) - dt);
    const art = ['schuss', 'bruell', 'strahl'].find(k => kann(p, k)); if (neu && art) { if (p.ntz <= DOPPEL && p.ncd <= 0 && p.hurt <= 0 && !p.fs) { pad.sp = 9; p.ntz = 9; p.ncd = 1; p.dcd = Math.max(p.dcd, .6); if (art === 'schuss') this.schuss(p); else if (art === 'bruell') Dino.bruell(p); else Feuer.strahl(p); } else p.ntz = p.dcd > 0 ? 9 : 0; }      // nur mit geladener Kraft
    const q = p.fd; if (q) { q.t += dt; if (q.e && q.t < .16) { q.x = q.e.x; q.y = MITTE(q.e); }
      if (q.t >= .14 && !q.da) { q.da = 1; if (q.e && !q.e.dead) { burst(q.x, q.y, 14, [FADEN[p.who], '#fff'], { k: 'star', v: 240 }); treffer(q.e, p, 9); } for (const s of q.st) if (!s.got) takeStar(s, p); } if (q.t > .42) p.fd = null; }
  },
  // ---------- Spürsinn: kurz bevor es gefährlich wird, werden Gegner und Geschosse einen Moment langsam ----------
  spueren(dt) {
    G.sinn = Math.max(0, (G.sinn || 0) - dt); for (const p of G.P) { p.scd = Math.max(0, (p.scd || 0) - dt); p.sinn = Math.max(0, (p.sinn || 0) - dt); if (!kann(p, 'sinn') || p.scd > 0 || p.bub || p.ko || p.hurt > 0 || p.stark > 0 || G.st !== 'play') continue;
      const b = G.boss, nah = e => Math.abs(e.x - p.x) < 285 && Math.abs(e.y - p.y) < 210, e = G.act?.find(e => !e.dead && !e.gut && !(e.frei > 0) && ZAEH.has(e.type) && nah(e)) || (b && !b.fr && !['intro', 'dizzy', 'ouch', 'sad', 'friend', 'flucht'].includes(b.st) && Math.abs(b.x - p.x) < 320 && b);
      if (e) { p.scd = 5; p.sinn = G.sinn = 1.1; p.sx0 = Math.sign(e.x - p.x) || 1; Sound.tone({ f: 988, f2: 1319, t: .14, v: .06, type: 'triangle' }); Sound.tone({ f: 1319, t: .16, v: .04, type: 'triangle', at: .1 }); } }
    if (G.sinn > 0) G.zl = Math.min(G.zl, .45);
  },
  // ---------- Bilder ----------
  linie(c, f, x0, y0, x1, y1, b = 0) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + b; for (const [w, k] of [[7.5, INK], [4.4, f], [1.6, '#fff']]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); } },
  faden(c, o) { const z = SIZE[o.who], x = (o.fa[0] - o.x) / z, y = (o.fa[1] - o.y) / z + this.HAND; this.linie(c, FADEN[o.who], 0, -this.HAND, x * 1.5, y * 1.5 - this.HAND); },      // läuft weiter bis über den Bildrand
  davor(c, p, t) { // Schuss und Warnung, über den Figuren
    const f = FADEN[p.who], z = SIZE[p.who], q = p.fd; if (q) { const u = sat(q.t / .14), hx = p.x + p.f * 48 * z, hy = p.y - (p.gr ? 80 : 88) * z; c.save(); c.globalAlpha *= 1 - sat((q.t - .26) / .16); this.linie(c, f, hx, hy, lerp(hx, q.x, u), lerp(hy, q.y, u), -34 * (1 - u) + 10 * Math.sin(q.t * 40)); if (q.da && q.e) for (let i = 0; i < 3; i++) { for (const [w, k] of [[6.5, INK], [3.6, f]]) { c.strokeStyle = k; c.lineWidth = w; c.stroke(el(q.x, q.y - 22 + i * 22, 40, 11, -.25 + i * .2)); } } c.restore(); }
    if (p.sinn > 0 && !p.bub && !p.ko) { const a = Math.min(1, p.sinn * 4), Y = p.y - (p.duck ? 92 : 142) * z; c.save(); c.globalAlpha *= a; for (let i = -1; i <= 1; i++) { const w = i * .62, r0 = 20 + 3 * Math.sin(t * 22), P = []; for (let k = 0; k <= 4; k++) { const r = r0 + k * 8, s = (k % 2 ? 5 : -5) * (k && k < 4 ? 1 : 0); P.push(p.x + Math.sin(w) * r + Math.cos(w) * s, Y + 14 - Math.cos(w) * r + Math.sin(w) * s); } ln(c, INK, 8, ...P); ln(c, '#ffe14a', 4, ...P); } const X = p.x + p.sx0 * (74 + 6 * Math.sin(t * 14)), y = p.y - 62 * z, s = p.sx0; const d = new Path2D(); d.moveTo(X + 20 * s, y); d.lineTo(X - 6 * s, y - 17); d.lineTo(X - 6 * s, y + 17); d.closePath(); c.fillStyle = f; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.fill(d); c.stroke(d); c.restore(); }
  }
};
