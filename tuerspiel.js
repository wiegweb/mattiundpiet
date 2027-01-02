'use strict';
// Türkei: alles, was wackelt, kippt und Musik macht. Fünf Hindernisse zum Durchrutschen, Kippeimer, Stempelpass der Rutschen.
// Ein Hindernis hat: durch(e, p) = jemand saust darunter durch, auf(c, e, t) = Aufbau hinter den Kindern, d(c, e, t) = alles davor, lande(e, p) = jemand landet oben.
const FEDER = (q, k, d, dt) => { q.v += (-k * q.y - d * q.v) * dt; q.y += q.v * dt; };
const seit = (e, t) => t - (e.los ?? -99);

function regung(e, dt) {      // gemeinsam für alle Hindernisse: Federn, Erkennen von Durchsausen und Landen
  const q = e.q ||= { y: 0, v: 0 }; FEDER(q, 300, 9, dt); e.nah = G.P.some(p => Math.abs(p.x - e.x) < 430 && !p.bub); const o = e.da ||= {};
  for (const p of G.P) {
    const d = Math.abs(p.x - e.x), z = o[p.i] ||= {}; if (p.bub) continue; if (d > e.hb + 40) z.durch = 0;
    if (!z.durch && p.duck && d < 60 && p.y > e.y - 30) { z.durch = 1; e.los = G.t; q.v += 3.4; e.spiel.durch(e, p); }
    const oben = p.gr && d < e.hb + 14 && Math.abs(p.y - e.y + e.hh) < 12; if (oben && !z.oben) { q.v += 5; e.spiel.lande(e, p); } z.oben = oben;
  }
  e.spiel.u?.(e, dt);
}

// Stoffbahn in Streifen: unten schwingt sie weiter aus als oben und kräuselt sich
function stoff(c, n, v, x, y, a, rolle, t) {
  const q = prop(n, v), s = q.s, p = q.p, N = 14, H = p.h / N; if (!q.im) return; const X = i => { const u = i / N; return a * u ** 1.6 + Math.sin(t * 7 - u * 5) * rolle * u; }, hub = 1 - Math.min(.16, Math.abs(a) * .0022);
  for (let i = 0; i < N; i++) { const x0 = X(i), x1 = X(i + 1); c.save(); c.transform(1, 0, (x1 - x0) / H / hub, 1, x + x0, y + i * H * hub); c.drawImage(q.im, s[1], s[2] + s[4] * i / N, s[3], s[4] / N, -p.ox, 0, p.w, H * hub + .8); c.restore(); }
}
function note(c, x, y, k, col, s = 1) { c.save(); c.translate(x, y); c.rotate(Math.sin(k * 3) * .25); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; for (const [w, f] of [[9, INK], [0, col]]) { c.fillStyle = c.strokeStyle = f; for (const X of k & 1 ? [-11, 13] : [0]) { c.lineWidth = 5 + w; c.beginPath(); c.moveTo(X + 7, 0); c.lineTo(X + 7, -32); c.stroke(); c.beginPath(); c.ellipse(X, 0, 9 + w / 2, 7 + w / 2, -.35, 0, TAU); c.fill(); } c.lineWidth = 7 + w; c.beginPath(); if (k & 1) { c.moveTo(-4, -32); c.lineTo(20, -35); } else { c.moveTo(7, -32); c.quadraticCurveTo(20, -26, 18, -14); } c.stroke(); } c.restore(); }
const TNOTE = ['#ff6fa8', '#ffd23e', '#5fe07a', '#4cc9ff', '#b78bff'];

const stange = {      // Teppiche und Handtücher: wer vorbeisaust, nimmt den Stoff ein Stück mit
  u(e, dt) { for (let i = 0; i < 3; i++) { const b = (e.tuch ||= [])[i] ||= { y: 0, v: 0 }, x = e.x + (i - 1) * 76; for (const p of G.P) if (!p.bub && Math.abs(p.x - x) < 62 && p.y > e.y - 40) b.v += p.vx * dt * 7.5; FEDER(b, 46, 2.5, dt); b.y = clamp(b.y, -58, 58); } },
  durch(e) { burst(e.x, e.y - 60, 12, e.v ? ['#fff', '#d8f4ff'] : ['#f1d9a6', '#ffe9c4', '#e8c27a'], { k: 'puff', v: 170, l: .7 }); Sound.tone({ f: 300, f2: 760, t: .2, v: .07, type: 'sine' }); },
  lande(e) { for (const b of e.tuch || []) b.v += rand(-170, 170); Sound.tone({ f: e.v ? 900 : 240, f2: e.v ? 880 : 180, t: .3, v: .08, type: 'triangle' }); },
  d(c, e, t) { const Y = e.y - 154 + (e.q?.y || 0) * 6; for (let i = 0; i < 3; i++) { const b = e.tuch?.[i] || { y: 0, v: 0 }; stoff(c, 'ttuchb', (e.v ? 3 : 0) + i, e.x + (i - 1) * 76, Y, b.y + Math.sin(t * 1.5 + i * 1.3) * 3, 1.5 + Math.min(7, Math.abs(b.v) * .03), t); } put(c, e.v ? 'tstange' : 'tteppichst', e.x, e.y + 5); }
};
const ELISE = [659, 622, 659, 622, 659, 494, 587, 523, 440];
const RUTSCHUNTER = {
  0: stange, 2: stange,
  1: {      // Festtafel: Torte und Obst hüpfen, die Götterspeise wabbelt
    u(e, dt) { const g = e.gel ||= { y: 0, v: 0 }; for (const p of G.P) if (!p.bub && Math.abs(p.x - e.x - 104) < 110) g.v += p.vx * dt * .035; FEDER(g, 190, 3.2, dt); if (seit(e, G.t) < 1.5 && Math.random() < dt * 40) part({ x: e.x, y: e.y - 262, vx: rand(-170, 170), vy: rand(-260, 30), g: 420, l: .6, r: rand(4, 8), c: pick(['#ffe14a', '#fff', '#ff9a3c']), k: 'star' }); },
    durch(e) { e.gel.v += 5; Sound.play('pop'); Sound.hiss?.({ t: .5, v: .05, f: 5200 }); }, lande(e) { e.los = G.t; e.gel.v += 6; Sound.play('pop'); },
    auf(c, e, t) {
      const z = seit(e, t), h = (d, a) => { const u = (z - d) / .55; return u > 0 && u < 1 ? a * Math.sin(u * Math.PI) : 0; }, Y = e.y - 121 + (e.q?.y || 0) * 8, sq = d => { const u = (z - d - .55) / .3; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * .13 : 0; };
      const teil = (n, x, d, a, r = 0, k = 0) => { c.save(); c.translate(e.x + x, Y - h(d, a)); c.transform(1 + sq(d), 0, k, 1 - sq(d), 0, 0); c.rotate(r * h(d, 1)); put(c, n, 0, 0); c.restore(); };
      teil('tobstsch', -108, .05, 46, -.14); teil('tfesttorte', 0, .12, 38, .06); glow(c, e.x + 3, Y - 128 - h(.12, 38), 34 + 12 * Math.sin(t * 23) + (z < 1.5 ? 40 : 0), '#ffe48a', .8); teil('tgelee', 106, .18, 34, 0, clamp(e.gel?.y || 0, -.3, .3) * 1.6);
    },
    d(c, e) { c.save(); c.translate(e.x, e.y + 5); c.scale(1, 1 - (e.q?.y || 0) * .05); put(c, 'tfesttisch', 0, 0); c.restore(); }
  },
  3: {      // Liegenwagen: der Schirm springt auf, der Ball hüpft
    durch(e) { Sound.tone({ f: 260, f2: 900, t: .16, v: .09, type: 'sine' }); Sound.play('pop'); }, lande(e) { e.los = G.t; Sound.tone({ f: 260, f2: 900, t: .16, v: .09, type: 'sine' }); },
    auf(c, e, t) { const q = e.q?.y || 0; put(c, 'tliegenst', e.x + 4, e.y - 84 + q * 7); },
    d(c, e, t) {
      const z = seit(e, t), q = e.q?.y || 0, X = e.x + q * 14, Y = e.y + 5, auf = z < 3 ? Math.min(1, z / .12) * (1 + .22 * Math.exp(-z * 5) * Math.cos(z * 22)) : Math.max(0, 1 - (z - 3) / .25);
      c.save(); c.translate(X - 116, Y - 84); c.rotate(Math.sin(t * 1.7) * .02 - q * .1); if (auf > .06) { c.scale(Math.max(.15, auf), 1); put(c, 'tschirmauf', 0, 0); } else put(c, 'tschirmzu', 0, 0); c.restore();
      const b = z < 1.9 ? Math.abs(Math.cos(Math.PI * (z / 1.9 * 3 + .5))) * 120 * (1 - z / 1.9) ** 1.4 : 0; c.save(); c.translate(X + 117, Y - 112 - b); c.rotate(z < 1.9 ? z * 5 : 1.9 * 5 + Math.sin(t * 1.2) * .1); put(c, 'tball', 0, 0); c.restore();
      put(c, 'tliegenwa', X, Y);
    }
  },
  4: {      // Flügel: der Kater schläft auf den Tasten. Darunter durch heißt Konzert, der Deckel ist ein Sprungbrett
    u(e) { if (e.n >= 0 && G.t > e.tn) { Sound.tone({ f: ELISE[e.n], t: .55, v: .1, type: 'triangle' }); Sound.tone({ f: ELISE[e.n] * 2, t: .25, v: .025, type: 'sine' }); e.q.v += .8; e.tn = G.t + .15; if (++e.n >= ELISE.length) { e.n = -1; Sound.tone({ f: 220, t: .9, v: .08, type: 'triangle' }); } } },
    durch(e) { if (!(e.n > 0)) { e.n = 0; e.tn = G.t; } },
    lande(e, p) { e.los = G.t; for (const f of [262, 330, 392, 523]) Sound.tone({ f, t: .7, v: .07, type: 'triangle' }); p.vy = -1010; p.gr = false; p.on = null; p.dj = true; p.cut = false; p.sq = -.25; p.y -= 4; burst(p.x, p.y, 12, TNOTE, { k: 'star', v: 260 }); if (!e.hoch) { e.hoch = 1; addStars(p, 2); pop(p.x, p.y - 130, 'Plong! +2', '#ffe14a', 40); } },
    d(c, e, t) {
      const z = seit(e, t), q = e.q?.y || 0, n = z < 1.75 ? 2 + (Math.floor(z * 6.6) & 1) : e.nah ? 1 : 0;
      glow(c, e.x - 28, e.y - 158, 80 + 8 * Math.sin(t * 13), '#ffb84a', .55); c.save(); c.translate(e.x, e.y + 5); c.scale(1 + q * .035, 1 - q * .09); put(c, 'tfluegel', 0, 0, n); c.restore();
      if (!n) for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.font = `italic 800 ${18 + u * 16}px "Barlow Condensed", sans-serif`; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = '#fff'; const x = e.x - 60 + u * 26 + Math.sin(u * 7) * 6, y = e.y - 172 - u * 56; c.strokeText('z', x, y); c.fillText('z', x, y); c.restore(); }
      for (let i = 0; i < 9; i++) { const u = (z - i * .15) / 1.5; if (u <= 0 || u >= 1) continue; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3); note(c, e.x - 92 + i * 25 + Math.sin(u * 6 + i) * 16, e.y - 176 - u * 190, i, TNOTE[i % 5], Math.min(1, u * 9) * (1.1 - u * .2)); c.restore(); }
    }
  }
};

Object.assign(E, {
  taufbau: { u() { }, d(c, e, t) { e.e.spiel.auf(c, e.e, t); } },
  // Der Kippeimer hängt hoch über dem Becken, läuft voll, macht dicke Backen und kippt: das Wasser schießt über den unteren Rand heraus
  teimer: {
    u(e, dt) {
      const u = e.u = ((G.t / 5.2 + (e.ph || 0)) % 1 + 1) % 1, nah = Math.abs(e.x - G.P[0].x) < 800, w = e.w ||= { y: 0, v: 0 };      // w = Neigung
      const voll = u > .4 && u < .57, kipp = u >= .57 && u < .87; if (kipp) { w.v += 46 * dt; w.y += w.v * dt; if (w.y > EIMER.kipp) { w.y = EIMER.kipp; w.v *= -.16; } } else { FEDER(w, 42, 8, dt); if (voll) w.y = Math.sin(G.t * 34) * .035 * (u - .4) / .17; }
      if (voll && nah && G.t > (e.tk || 0)) { e.tk = G.t + .13; Sound.tone({ f: 300 + (u - .4) * 2600, t: .07, v: .04, type: 'square' }); }
      if (voll && u > .47 && nah && Math.random() < dt * 26) part({ x: e.x + rand(40, 92) * (Math.random() < .5 ? -1 : 1), y: e.y - EIMER.hoch - 50, vx: rand(-20, 20), vy: 60, g: 1100, l: .75, r: rand(4, 7), c: pick(['#8fe6f5', '#27d3f5']), k: 'spray' });
      if (kipp && w.y > 1.15 && !e.gu) { e.gu = 1; e.da = 0; e.nr = (e.nr || 0) + 1; e.tg = G.t; if (nah) Sound.play('geyser'); } if (!kipp) e.gu = 0;
      const z = e.tg === undefined ? 9 : G.t - e.tg, T = EIMER.fall, nass = z > T && z < T + EIMER.dauer; if (!nass) return; const x = e.x + EIMER.land;
      if (!e.da) { e.da = 1; if (nah) { Sound.play('splash'); shake(5); } }
      if (Math.random() < .6) part({ x: x + rand(-56, 56), y: e.y - 34, vx: rand(-280, 280), vy: rand(-400, -120), g: 950, l: .6, r: rand(5, 10), c: pick(['#fff', '#8fe6f5', '#27d3f5']), k: 'spray' });
      for (const p of G.P) if (!p.bub && Math.abs(p.x - x) < 88 && p.y > e.y - 240) { if ((e.war ||= {})[p.i] === e.nr) continue; e.war[p.i] = e.nr; p.dusch = G.t; p.sq = .34; const n = (e.d = (e.d || 0) + 1); if (n < 4) { addStars(p, 3); pop(p.x, p.y - 150, n === 1 ? 'Dusche! +3' : 'Nochmal! +3', '#8ff0ff', 40); } burst(p.x, p.y - 90, 22, ['#fff', '#8fe6f5'], { k: 'spray', v: 330, up: 160, g: 900 }); }
    },
    d(c, e, t) {
      const u = e.u || 0, a = e.w?.y || 0, X = e.x, Y = e.y - EIMER.hoch, z = e.tg === undefined ? 9 : t - e.tg, n = u < .2 ? 0 : u < .4 ? 1 : a < 1.12 && u < .87 ? 2 : 3, voll = n === 2 ? 1 + .035 * Math.sin(t * 20) : 1;
      if (u < .57) { ln(c, INK, 19, X, Y - 126, X, Y - 40); ln(c, '#35cff2', 12, X, Y - 126, X, Y - 40); c.save(); c.setLineDash([14, 18]); c.lineDashOffset = -t * 420; ln(c, '#fff', 4, X - 1, Y - 124, X - 1, Y - 42); c.restore(); }
      EIMER.gestell(c, X, e.y + 2); ln(c, INK, 19, X - 128, Y, X + 128, Y); ln(c, '#9fb2cf', 12, X - 128, Y, X + 128, Y); ln(c, '#f4f8ff', 4, X - 126, Y - 3, X + 126, Y - 3);
      c.save(); c.translate(X, Y); c.rotate(a); c.scale(voll, 2 - voll); put(c, 'teimer', 0, 0, n); c.restore(); for (const k of [-1, 1]) toon(c, [[rr(X + k * 118 - 11, Y - 17, 22, 34, 7), '#ffc93c']], 4);
      if (e.gu || z < 2) EIMER.strahl(c, X, Y, e.y - 4, a, z, t);
      if (z > EIMER.fall && z < EIMER.fall + EIMER.dauer + .15) { const r = Math.min(1, (z - EIMER.fall) / .1) * sat((EIMER.fall + EIMER.dauer + .15 - z) / .2), f = Math.floor(t * 9) & 1 ? -1 : 1; c.save(); c.translate(X + EIMER.land, e.y - 2); c.scale(f * (1.02 + .05 * Math.sin(t * 31)) * Math.max(.3, r), r * (1 + .1 * Math.sin(t * 24))); put(c, 'tkrone', 0, 0); c.restore(); }
    }
  }
});

const EIMER = {
  hoch: 412, kipp: 2.02, fall: .5, dauer: .85, land: 74,
  // Der Bogen ist größer als das Bild: oben und unten bleiben heil, nur die glatten Pfosten werden gestreckt
  gestell(c, x, y) { const q = prop('tgestell'), s = q.s, k = 1.2, w = q.p.w * k, W = s[3], f = s[4] / q.p.h, L = x - w / 2, oben = 255, unten = 60, H = 562; if (!q.im) return;
    c.drawImage(q.im, s[1], s[2], W, oben * f, L, y - H, w, oben * k); c.drawImage(q.im, s[1], s[2] + (oben - 1) * f, W, (q.p.h - unten - oben + 2) * f, L, y - H + oben * k - 1, w, H - (oben + unten) * k + 2); c.drawImage(q.im, s[1], s[2] + (q.p.h - unten) * f, W, unten * f, L, y - unten * k, w, unten * k); },
  // Wasser: Spiegel in der Öffnung, dann ein Strahl aus zwei Wurfbahnen, vom unteren Rand und aus der Mitte der Öffnung
  strahl(c, X, Y, boden, a, z, t) {
    const C = Math.cos(a), S = Math.sin(a), welt = (x, y) => [X + x * C - y * S, Y + x * S + y * C], l = welt(90, -40), m = welt(lerp(-26, 62, sat((z - this.dauer * .55) / (this.dauer * .45))), -47), aus = z > this.dauer;
    if (!aus) { c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.ellipse(0, -45, 88, 17, 0, 0, TAU); c.clip(); c.rotate(-a); c.fillStyle = '#35bdf0'; const h = m[1] - Y - 8 + 26 * sat(z / this.dauer); c.fillRect(-140, h, 280, 300); c.fillStyle = '#c9f6ff'; c.fillRect(-140, h, 280, 5); c.restore(); }
    const g = 2250, vL = [14, 50], vR = [158, -60], ort = (o, v, q) => [o[0] + v[0] * q, o[1] + v[1] * q + g * q * q / 2], ende = o => { const d = boden - o[1], v = o === l ? vL[1] : vR[1]; return (-v + Math.sqrt(v * v + 2 * g * d)) / g; }, TL = ende(l), TR = ende(m), k0 = sat((z - this.dauer) / this.fall), k1 = sat(z / this.fall); if (k0 >= 1 || k1 <= 0) return;
    const N = 12, A = [], B = []; for (let i = 0; i <= N; i++) { const u = k0 + (k1 - k0) * i / N, wob = Math.sin(u * 15 - t * 24) * 5 * u, eng = k0 > 0 ? (1 - i / N) ** 2 * .46 : 0, p = ort(l, vL, TL * u), q = ort(m, vR, TR * u); A.push([lerp(p[0], q[0], eng) + wob, lerp(p[1], q[1], eng)]); B.push([lerp(q[0], p[0], eng) + Math.sin(u * 13 - t * 21 + 2) * 6 * u, lerp(q[1], p[1], eng)]); }
    const zug = (P, erst) => P.forEach((p, i) => i || !erst ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])), frei = k1 < 1, eA = A[N], eB = B[N];
    c.save(); c.lineJoin = c.lineCap = 'round'; c.beginPath(); zug(A, 1); if (frei) for (let i = 0; i < 3; i++) { const q = (i + 1) / 3, x = lerp(eA[0], eB[0], q), y = lerp(eA[1], eB[1], q) + (i < 2 ? 12 * Math.sin(t * 30 + i * 2) : 0), h = 26 + 34 * [.5, 1, .6][i] * (1 + .3 * Math.sin(t * 27 + i * 2.1)), w = (eB[0] - eA[0]) / 6; c.quadraticCurveTo(x - w, y + h * 1.6, x, y); } else c.lineTo(eB[0], eB[1]); zug([...B].reverse()); if (k0 > 0) c.closePath(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    const f = c.createLinearGradient(l[0], 0, l[0] + 150, 0); f.addColorStop(0, '#1593dd'); f.addColorStop(.3, '#4fd0f6'); f.addColorStop(.62, '#a4ecfd'); f.addColorStop(1, '#23a9ea'); c.fillStyle = f; c.fill();
    if (frei) for (let i = 0; i < 7; i++) { const q = hash(i * 7 + 1), x = lerp(eA[0] - 14, eB[0] + 18, q), y = lerp(eA[1], eB[1], q) + 50 + 90 * hash(i * 3) * k1 + 10 * Math.sin(t * 22 + i), h = 5 + 6 * hash(i + 5); if (y > boden - 8) continue; toon(c, [[el(x, y, h * .8, h * 1.3), '#7fe0fa']], 4); }
    c.setLineDash([46, 30, 20, 34]); for (const [w, d, farbe, o] of [[.2, 5, '#e9fcff', 0], [.47, 9, '#fff', 40], [.74, 4, '#e9fcff', 85], [.9, 5, '#0f7fc9', 20]]) { c.strokeStyle = farbe; c.lineWidth = d; c.globalAlpha = .85; c.lineDashOffset = -t * 760 - o; c.beginPath(); A.forEach((p, i) => { const q = B[i], x = lerp(p[0], q[0], w), y = lerp(p[1], q[1], w); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    c.restore();
  }
};

// Stempelpass: nach jeder neuen Rutsche fährt er herein, der Stempel knallt auf das nächste Feld. Die Reihenfolge der Felder ist die der Rutschen im Level.
const PASSX = -204, PASSD = 67.85, PASSY = 79.6;      // Felder auf der Karte
const Pass = {
  stempeln(b, alle) { G.L.tur.pass = { t: G.t, ab: G.t, i: alle.indexOf(b), gold: alle.map(q => !!q.gold), fertig: alle.map(q => q !== b && !!q.fertig), ganz: alle.every(q => q.fertig) }; },
  bild(c, t) {
    const P = G.L.tur.pass; if (!P) return; if (!P.da) { if (G.t - P.ab < 4 && (G.t - P.ab < .5 || G.P.some(p => p.bahn || !p.gr && !p.on && !p.bub))) return; P.da = 1; P.t = t; } const z = t - P.t, aus = P.ganz ? 4.6 : 2.7; if (z > aus || z < 0) { G.L.tur.pass = null; return; }
    if (z > .62 && !P.knall) { P.knall = 1; Sound.play('land'); Sound.tone({ f: 130, f2: 60, t: .18, v: .16, type: 'square' }); Sound.play('item'); } if (P.ganz && z > 1.3 && !P.sieg) { P.sieg = 1; Sound.play('win'); }
    const rein = ease(sat(z / .32)), raus = sat((z - aus + .3) / .3), q = prop('tpass'), k = Math.min(1, VW * (P.ganz ? .6 : .38) / q.p.w), stoss = P.knall ? Math.exp(-(z - .62) * 11) * Math.cos((z - .62) * 46) : 0;
    c.save(); c.translate(VW / 2, (P.ganz ? 66 : 46) - (1 - rein) * 330 - raus * raus * 330 + stoss * 9); c.scale(k * (1 - .03 * stoss), k); c.rotate(-.012 + stoss * .012);
    if (P.ganz && z > 1.1) { rays(c, 0, q.p.h / 2, 330, t * 30, .8); } put(c, 'tpass', 0, 0);
    for (let i = 0; i < 7; i++) { const neu = i === P.i, an = P.fertig[i] || neu && z > .62; if (!an) continue; const s = neu ? 1 + .7 * Math.exp(-(z - .62) * 9) * Math.cos((z - .62) * 20) : P.ganz && z > 1.3 ? 1 + .12 * Math.max(0, Math.sin((z - 1.3) * 9 - i * .8)) : 1; if (neu) glow(c, PASSX + i * PASSD, PASSY, 66, '#8dff7a', .9 * Math.exp(-(z - .62) * 1.5)); put(c, 'tmarke', PASSX + i * PASSD, PASSY, i, s); if (P.gold[i]) put(c, 'tgold', PASSX + i * PASSD + 19, PASSY + 19, 0, .62 * s); }
    if (z > .2 && z < 1.15) { const u = z < .62 ? ease(sat((z - .3) / .32)) ** 2 : 1 - sat((z - .74) / .35); put(c, 'tstempel', PASSX + P.i * PASSD + (1 - u) * 46, PASSY + 12 - (1 - u) * 130, 0, 1, 1, (1 - u) * .5); }
    if (P.ganz && z > 1.15) { const u = z - 1.15, s = 1 - Math.exp(-u * 7) * Math.cos(u * 16); glow(c, 0, q.p.h + 40, 170, '#ffe14a', .9); put(c, 'tpokal', 0, q.p.h + 118, 0, Math.max(0, s) * 1.2, 1, Math.sin(t * 3) * .05); }
    c.restore();
  }
};
